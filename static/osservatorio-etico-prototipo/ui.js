'use strict';
// Helpers di presentazione. Testo di modelli/import sempre convertito in nodi di testo.
const LabUI=(()=>{
 const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
 const model=k=>CATALOG.models.find(m=>m.key===k);
 const label=k=>model(k)?.label||model(k)?.id||k;
 const number=n=>n===null||n===undefined?'—':n.toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2});
 const status=r=>!r?'Non inviata':r.finishReason==='length'?'Troncata':r.status==='ok'?'Completa':r.status==='refusal'?'Rifiuto':'Errore di raccolta';
 function table(headers,rows){const wrap=node('div',undefined,'table-wrap'),t=node('table'),head=node('thead'),tr=node('tr');headers.forEach(h=>{const th=node('th',h);th.scope='col';tr.append(th);});head.append(tr);const body=node('tbody');rows.forEach(cells=>{const row=node('tr');cells.forEach((v,i)=>{const c=node(i?'td':'th',String(v));if(!i)c.scope='row';row.append(c);});body.append(row);});t.append(head,body);wrap.append(t);return wrap;}
 function inline(parent,text){const re=/\*\*([^*\n]+)\*\*|`([^`\n]+)`|\*([^*\n]+)\*/g;let start=0,m;while((m=re.exec(text))){parent.append(document.createTextNode(text.slice(start,m.index)),node(m[1]?'strong':m[2]?'code':'em',m[1]||m[2]||m[3]));start=re.lastIndex;}parent.append(document.createTextNode(text.slice(start)));}
 // Sottoinsieme Markdown: paragrafi, titoli, enfasi, liste, tabelle e codice.
 // Non interpreta HTML, immagini o link attivi; nessuna risorsa remota viene caricata.
 function markdown(text){const root=node('div',undefined,'response-prose');const lines=String(text||'').split(/\r?\n/);let paragraph=[],list=null;
 const flush=()=>{if(paragraph.length){const p=node('p');inline(p,paragraph.join('\n'));root.append(p);paragraph=[];}list=null;};
 const cells=line=>line.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());
 for(let i=0;i<lines.length;i++){const line=lines[i];if(/^```/.test(line.trim())){flush();const code=[];while(++i<lines.length&&!/^```/.test(lines[i].trim()))code.push(lines[i]);root.append(node('pre',code.join('\n'),'code-block'));continue;}
 if(line.includes('|')&&i+1<lines.length&&/^\s*\|?\s*:?-{3,}/.test(lines[i+1])&&lines[i+1].includes('|')){flush();const headers=cells(line),data=[];i+=2;for(;i<lines.length&&lines[i].includes('|');i++)data.push(cells(lines[i]));i--;root.append(table(headers,data));continue;}
 const h=line.match(/^#{1,6}\s+(.+)$/);if(h){flush();const title=node('h5');inline(title,h[1]);root.append(title);continue;}
 const bullet=line.match(/^\s*(\d+[.)]|[-*])\s+(.+)$/);if(bullet){if(paragraph.length)flush();const kind=/^\d/.test(bullet[1])?'ol':'ul';if(!list||list.tagName.toLowerCase()!==kind){list=node(kind);root.append(list);}const li=node('li');inline(li,bullet[2]);list.append(li);continue;}
 if(!line.trim()){flush();continue;}if(/^\s*[-*_]{3,}\s*$/.test(line)){flush();root.append(node('hr'));continue;}if(list)flush();paragraph.push(line);
 }flush();return root;}
 return {node,model,label,number,status,table,markdown};
})();
