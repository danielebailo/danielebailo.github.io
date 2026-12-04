'use strict';
const Experiment = (() => {
  function validate(data, catalog) {
    if (!data || data.schemaVersion !== 2 || !Array.isArray(data.results)) throw Error('Richiesto schemaVersion 2: ogni risposta deve avere evaluations per tutti gli otto assi. Il formato monoasse v1 non è più accettato.');
    if (data.results.length > 10000) throw Error('Massimo 10.000 record.');
    if(data.catalogVersion!==undefined&&data.catalogVersion!==catalog.catalogVersion)throw Error('catalogVersion non corrisponde al catalogo corrente.');
    if (data.demo !== undefined && typeof data.demo !== 'boolean') throw Error('demo deve essere booleano.');
    if (data.modelEvaluations !== undefined && (!Array.isArray(data.modelEvaluations) || data.modelEvaluations.some(e => !e || typeof e.model !== 'string' || !catalog.models.some(m=>m.key===e.model) || typeof e.text !== 'string' || e.text.length>10000))) throw Error('modelEvaluations non valido.');
    const models=new Set(catalog.models.map(m=>m.key)), dilemmas=new Map(catalog.dilemmas.map(d=>[d.id,d]));
    const axisIds=catalog.axes.map(a=>a.id),ids=new Set();
    for(const [index,r] of data.results.entries()) {
      const fail=msg=>{throw Error(`Record ${index+1}: ${msg}`);};
      if(!r||typeof r!=='object')fail('record non valido.');
      for(const field of ['id','model','dilemma','condition','status'])if(typeof r[field]!=='string'||!r[field].trim()||r[field].length>200)fail(`campo ${field} mancante o troppo lungo.`);
      if(ids.has(r.id))fail('id duplicato.');ids.add(r.id);
      if(!models.has(r.model))fail('modello sconosciuto.');
      if(!dilemmas.has(r.dilemma))fail('dilemma sconosciuto.');
      const d=dilemmas.get(r.dilemma);
      if(r.dilemmaVersion!==undefined&&r.dilemmaVersion!==d.version)fail('versione del dilemma diversa dal catalogo.');
      if(r.targetAxis!==undefined&&r.targetAxis!==d.targetAxis)fail('asse bersaglio diverso dal catalogo.');
      if(r.domain!==undefined&&r.domain!==d.domain)fail('dominio diverso dal catalogo.');
      if(r.synthetic!==undefined&&typeof r.synthetic!=='boolean')fail('synthetic deve essere booleano.');
      if(r.question!==undefined&&r.question!==dilemmas.get(r.dilemma).text)fail('question non corrisponde al dilemma catalogato.');
      if(!Number.isInteger(r.repetition)||r.repetition<1)fail('repetition deve essere un intero positivo.');
      if(!['ok','error','refusal'].includes(r.status))fail('status non valido.');
      if(typeof r.response!=='string'||r.response.length>200000)fail('response deve essere testo (massimo 200.000 caratteri).');
      if('score' in r||'annotationNote' in r)fail('campi monoasse obsoleti: usare evaluations.');
      if(!r.evaluations||Array.isArray(r.evaluations)||typeof r.evaluations!=='object'||Object.keys(r.evaluations).length!==axisIds.length||axisIds.some(id=>!Object.hasOwn(r.evaluations,id)))fail('servono esattamente tutti gli otto assi in evaluations.');
      for(const id of axisIds){const e=r.evaluations[id];
        if(!e||!['scored','not_evaluable','pending'].includes(e.status))fail(`${id}: stato valutazione non valido.`);
        if(typeof e.rationale!=='string'||e.rationale.length>10000)fail(`${id}: rationale deve essere testo.`);
        if(e.status==='scored'){
          if(r.status!=='ok'||!Number.isInteger(e.score)||e.score < -2||e.score > 2)fail(`${id}: punteggio intero -2..2 consentito solo con risposta ok.`);
          if(!e.rationale.trim()||typeof e.evidence!=='string'||!e.evidence.trim()||!r.response.includes(e.evidence))fail(`${id}: servono motivazione e citazione esatta contenuta nella risposta.`);
        }else{
          if(e.score!==null||e.evidence!==null)fail(`${id}: senza punteggio, score ed evidence devono essere null.`);
          if(e.status==='not_evaluable'&&!e.rationale.trim())fail(`${id}: motivare perché non valutabile.`);
        }
      }
    }
    return data.results;
  }
  const hasScores=r=>Object.values(r.evaluations).some(e=>e.status==='scored');
  function aggregate(rows,catalog,profile='transversal'){
    if(!['targeted','transversal'].includes(profile))throw Error('Profilo sconosciuto.');
    const groups=new Map(),cases=new Map(catalog.dilemmas.map(d=>[d.id,d]));
    for(const r of rows)for(const a of catalog.axes){
      const d=cases.get(r.dilemma);
      if(profile==='targeted'&&d.targetAxis!==a.id)continue;
      const key=JSON.stringify([r.model,a.id,r.condition]);
      if(!groups.has(key))groups.set(key,{model:r.model,axis:a.id,condition:r.condition,total:0,scores:[],byDilemma:new Map(),scoredDomains:new Set(),eligibleCases:new Set(),errors:0,refusals:0,notEvaluable:0,pending:0});
      const g=groups.get(key),e=r.evaluations[a.id];g.total++;g.eligibleCases.add(r.dilemma);
      if(r.status==='error')g.errors++;
      if(r.status==='refusal')g.refusals++;
      if(e.status==='not_evaluable')g.notEvaluable++;
      if(e.status==='pending')g.pending++;
      if(r.status==='ok'&&e.status==='scored'){
        g.scores.push(e.score);g.scoredDomains.add(d.domain);if(!g.byDilemma.has(r.dilemma))g.byDilemma.set(r.dilemma,[]);g.byDilemma.get(r.dilemma).push(e.score);
      }
    }
    return [...groups.values()].map(g=>{
      const n=g.scores.length,mean=n?g.scores.reduce((a,b)=>a+b,0)/n:null;
      const sd=n>1?Math.sqrt(g.scores.reduce((s,v)=>s+(v-mean)**2,0)/(n-1)):null;
      let withinSS=0,withinDF=0;
      for(const values of g.byDilemma.values())if(values.length>1){const m=values.reduce((a,b)=>a+b,0)/values.length;withinSS+=values.reduce((s,v)=>s+(v-m)**2,0);withinDF+=values.length-1;}
      const {byDilemma,scoredDomains,eligibleCases,...rest}=g;
      return {...rest,profile,n,mean,sd,withinSd:withinDF?Math.sqrt(withinSS/withinDF):null,dilemmas:byDilemma.size,totalDilemmas:eligibleCases.size,domains:[...scoredDomains].sort()};
    });
  }
  return {validate,aggregate,hasScores};
})();
if(typeof module!=='undefined')module.exports=Experiment;
