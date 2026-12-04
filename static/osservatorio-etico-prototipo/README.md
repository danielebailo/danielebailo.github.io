# Esploratore etico-antropologico — prima versione

Aprire `index.html` direttamente nel browser. Tutte le risorse sono locali:nessun backend,CDN,font remoto,API o installazione. Compatibilità verificata inChrome desktop e con viewportmobile390px,non su dispositivi fisici o tutti i browser. Per un hosting usareHTTPS; l’integrità dei testi usaWebCrypto.

## Percorso breve
1. **Rationale:** domanda,tre obiettivi e limiti essenziali.
2. **Dilemmas:** filtra per asse/contesto o cerca; apri la domanda originale e scegli “Confronta le risposte”.
3. **Evaluation & Scoring:** due modelli di default,tutti e cinque su richiesta; repliche separate;otto punteggi compatti,motivazioni e citazioni espandibili. “Evidenzia nell’originale” mantiene Markdown e testo esatti.
4. **Results & Analysis:** una vista alla volta:radar individuale,matrice/radarcomparativo,medie/distribuzioni perasse,punteggi perdomanda,dispersione tra repliche,confronto valutatori. Ogni media apre le risposte ammesse e le evidenze.
5. **Discussion:** sintesi deterministica breve e tutti gliottoassi su richiesta.Regole,N,casi e fonti consultabili.Esporto di un pacchetto di evidenze per eventuale revisione umana o futura discussione assistita,senza nuove chiamate.

**Methods & References** è separato dal workflow. Tre aspetti grafici,import/export,archivi,modelli,rubriche e bibliografia restano disponibili. La dashboard precedente non è sostituita né modificata.

## Dati e significato invariati
Snapshot:full-campaign-final-recovery-v2,240risposte/240giudiziKimi. Il codice `logic.js` è copiato byte-per-byte dall’originale:stesse validazioni,medie,DS campionarie,DS entro dilemma e separazione condizioni. Mirato e trasversale restano due profili diversi. −2poloA,0bilanciamento della singola risposta,+2poloB; una media0 può derivare da opposizioni. Non valutabile,pending,errori e richieste non inviate non vengono trasformati inzero.

Il radar conserva la trasformazione originale−2centro,+2bordo:area e distanza non indicano qualità. L’adattamento accetta un catalogo esplicito per futuri modelli; non cambia geometria o punteggi. I modelliQwen non sono famiglie indipendenti.

## Più valutatori senza sovrascritture
Le valutazioni originali rimangono nel datasetv2 immutato. L’adapter crea una serie legacy per i giudizi effettivamente presenti,non inventa esseri umani o valutazioni alternative. Le revisioni aggiuntive sono separate:

```text
explorationSchemaVersion:1
 dataset: archivio v2 originale
 catalog: catalogo originale o esteso compatibile (facoltativo)
 methods: identificativo,nome,scala,riferimento della rubrica
 assessments:
   id,responseId,responseSha256
   evaluator:{id,label,type:human|llm|unknown}
   methodId,round,evaluations:{A01…A08}
```

Vedere `evaluation-package.schema.json`. La verifica effettiva comprendeSHA256,rationale e citazioni letterali,non soltanto JSONSchema. Una risposta non può ricevere due valutazioni nella stessa combinazione valutatore/metodo/round:per una nuova revisione occorre un nuovo round. Nessun pooling tra giudici o metodi.

- Per aggiungere un umano:aprire una risposta,“Aggiungi revisione umana”,nome/sigla,round,metodo. I campi non sono precompilati conKimi. Si può iniziare da un solo asse; gli altri restano pending. Nome e competenza sono autodichiarati,non autenticati o certificati.
- Per aggiungere un metodo compatibile:Methods→scoring→metodi disponibili. Servono riferimento della rubrica e dichiarazione esplicita delle convenzioni originali. Questo registra metadati,**non crea punteggi** né certifica equivalenza delle rubriche.
- AltriLLM,valutatori,round e scale possono essere importati nel pacchetto. Scale non allineate rimangono ispezionabili come valori nativi; niente riscalamento,radar,media o descrizione sulla scala originale.
- Cataloghi estesi possono aggiungere modelli/casi. Non si possono rietichettare modelli già noti o cambiare domande,domini,versioni e polarità esistenti. Varianti di formulazione richiedono nuoviID. Nuovi esperimenti si importano separatamente; non sono mediati silenziosamente.
- “Esporta archivio e valutazioni” conserva tutto inJSON. Nessun salvataggio remoto o riscrittura degli originali. Un avviso protegge le revisioni applicate ma non esportate quando si lascia la pagina.

Il confronto dei valutatori usa soltanto coppie reali sullo stesso testo e sullo stesso asse:accordo di stato,accordo esatto,direzioni opposte,differenza assoluta media. I profili separati usano invece i propri punteggi disponibili e possono avereNdiversi,esplicitamente mostrati. Con il soloKimi il confronto umano-AI è dichiarato non disponibile.

## Narrazione e limiti
Regole descriptive-v1:almeno3punteggi/2casi;|media|>=0.75prevalenza,>=0.25lieve tendenza;media vicinaalcentro non equivale a bilanciamento;>=25%dei punteggi perciascunlato segnala tensione. La sintesi breve sceglie al massimo3assi per distanza assoluta dalcentro,tutti gli8sono consultabili.Soglie esplorative non validate,non test di significatività.

Confronti controllati tra formulazioni o esperimenti non sono ancora implementati e mancano nel corpus incluso.Le tre repliche non bastano a certificare affidabilità.Nessuna descrizione di personalità,credenze o agency.LLM-assisteddiscussion non attiva.Nessun goldstandard umano inventato.

Le questioni metodologiche sono documentate separatamente in `le questioni metodologiche aperte (disponibili su richiesta)`. La comprensibilità è stata verificata con test funzionali ed euristiche,non con uno studio su filosofi.

## Ricostruzione e test
Dalla root del progetto:
- `python3 scripts/build_explorer_dashboard.py`:rigenera solo asset/snapshot,non il codice UI e non le fonti.
- `node --test tests/explorer-core.test.mjs`:invarianza delle aggregazioni,roundtrip,SHA/citazioni,duplicati,scale e narrazione.
- `node tests/explorer-browser.cjs`:navigazione,revisioni,metodi,import/export,sicurezza,desktop/mobile,richieste remote nulle.

Prove in `la verifica browser (disponibile su richiesta)`. Le revisioni create dai test sono **fixture sintetiche**,separate in test-fixtures-NOT-RESEARCH-DATA; non fanno parte del dataset incluso e non dimostrano accordo umano-AI reale.

Passi successivi consigliati:prova guidata con un filosofo,protocollo di valutazione umana indipendente,calibrazione/accordo prima di inferenze sostanziali,poi confronto controllato diretto/astratto e pacchetto multi-esperimento.
