# Scryframe — audit del piano e confronto ampliato del pilota

Seguito del [piano autorizzato](training-pilot-plan-20261024.md) e delle
[etichette V12](calibration-source-followup-20261025.md). Nessun nuovo training,
download o aggiornamento dell'estensione.

## Confronto del candidato Magic sui 117 punti revisionati

Il primo confronto congelato da 106 punti resta invariato: candidato respinto,
12 corretti contro 14 del controllo. Il confronto aggiuntivo usa tutti i 117 punti
di V12, con 64 punti nominati e 50 identità, per capire meglio il trasferimento.
Sono gli stessi dodici frame esposti dello stesso evento, non un nuovo test finale.

Prima dell'esecuzione congelati manifest, modelli, banco e protocollo nella nuova
directory privata:
`/Users/yureeh/scryframe-research/training-pilot-20261024/expanded-review-20261025`.
Usati il candidato FP32 verificato e il suo banco da 500; FP16W resta escluso.
Detector, soglie 0,62/0,05, rotation retry e controllo delle ambiguità sono invariati.

| Esito dopo il controllo installato | Riftbound / 500 | Candidato Magic / 500 |
|---|---:|---:|
| Corretto | 39 | 36 |
| Identità errata | 3 | 8 |
| Mostrato con verità Unknown | 0 | 4 |
| Non mostrato | 74 | 68 |
| Ambiguo | 1 | 1 |

Sul tavolo: controllo 28 corretti/un errato; candidato 24 corretti/quattro errati
e quattro mostrati Unknown. Sulle decklist: controllo 11 corretti/due errati;
candidato 12 corretti/quattro errati. I sette punti non di gioco non mostrano nomi
con nessuno dei due modelli.

Il candidato perde cinque predizioni corrette del controllo: Guide of Souls,
Sowing Mycospawn, Voice of Victory, Eldrazi Temple e Misty Rainforest. Recupera due
corretti sulle decklist, Leyline of Abundance e Verdant Catacombs, e introduce sette
errori giudicabili prima assenti. Non si scelgono regole speciali per queste carte.

Le **224 rilevazioni del detector coincidono** per indice, box, score ed etichetta.
La differenza osservata appartiene al percorso riconoscitore/retrieval/accettazione,
non a una modifica della localizzazione. Questo non dimostra quale scelta di training
sia la causa: inizializzazione ImageNet, pochi aggiornamenti e divario sintetico/reale
rimangono ipotesi da separare prima di un altro run.

**Decisione invariata: non promuovere il candidato.** Gli output aggiuntivi sono
`protocol.json`, `command.json`, `execution.json`, `guard-replay.json` e
`paired-comparison.json`; nessun asset installato viene sostituito. Gli intervalli
binomiali stampati automaticamente dall'upstream assumono eventi indipendenti e non
vengono usati: un solo gruppo non consente incertezza fra registrazioni.

## Seconda prova sui negativi temporali già acquisiti

Directory privata: `/Users/yureeh/scryframe-research/ghent-hard-negatives-20261025`.
Stessi 80 frame, quattro finestre e 1 Hz della prova precedente; punti fissati prima
delle predizioni sui dorsi dei mazzi imbustati e sulla grafica stampata del playmat.

La revisione della fonte ha trovato vere carte sopra il punto del playmat a 5390 e
5391 secondi: entrambe le posizioni sono escluse **prima** dell'inferenza. I punti
non sono spostati per ottenere negativi più facili. Restano 158 query: 80 su mazzi
coperti/sleeve/mano e 78 sulla grafica del playmat.

Un'esecuzione CardVision col modello installato, poi il controllo delle ambiguità,
produce **zero nomi mostrati su 158 negativi**. Exit code 0; comando locale 17,74 s,
non un benchmark browser. Nessun nome di una carta nascosta è inferito dalla mano
o dal dorso. Non è prova su tutti i dorsi, accessori o condizioni di gioco.

Insieme alla prova precedente ci sono 318 query su quattro tipi di sfondo, ma sempre
gli stessi 80 frame e lo stesso gruppo: non 318 osservazioni indipendenti né un tasso
generale di falsi tooltip per minuto. Le otto immagini di revisione di questo lotto
sono eliminate dopo verifica, conservando sorgenti, hash, etichette e ricette.

## Audit dei requisiti del piano autorizzato

| Requisito | Evidenza effettiva | Esito e limite |
|---|---|---|
| Inizializzazione e ambiente separato | Provenienza ImageNet, lock/freeze esterni, ambiente inferenza conservato | Consegnato per revisione; non un checkpoint addestrabile Riftbound |
| CPU/MPS, optimizer, salvataggio/export e confronto di 20 step | Preflight e recupero CPU/MPS della fondazione | Consegnato; nessuna prova di detector training implicita |
| Ripresa completa prima del run lungo | Patch separata e test di stato/RNG/ordine | Consegnato, limitato ai confini di epoca documentati |
| Split 450/25/25 e assenza di artwork esclusi negli occlusori | Manifest, controlli dei pool e test upstream | Consegnato; test sintetico riservato ora consumato |
| Preview, scene, un run di cinque epoche entro budget | Report dati, cinque snapshot, supervisione terminata exit 0 | Consegnato; nessuna autorizzazione a un secondo run |
| FP32 ONNX, banco compatibile e parità | Export, native/WASM, binding modello-banco | Consegnato; FP16W fallito ed escluso |
| Confronto globale e rifiuto delle regressioni | 106 punti congelati e seguito esplorativo su 117 | Eseguito; candidato respinto in entrambi |
| Pulizia artwork e derivati | Report di 9.127 file rimossi, ulteriori cleanup dei ritagli | Eseguita; originali permissionati e provenienza conservati |
| Inventario/annotazioni dei 12 frame | Bozze con regioni e 117 punti validati | Parziale: regioni ignorate e geometrie non esaustive non provano tutti i contorni |
| Leggibilità e calibrazione SCF-088 | 64 punti nominati, sei regole globali, negativi campionati | Incompleto: 43 punti fisici esportati hanno leggibilità ancora non valutata |
| Protocollo di versione accettato e verifica reale finale | Nessun test reale riservato aperto | Gate ancora aperto; il pilota sintetico non sostituisce questa verifica |
| Accettazione delle consegne | Undici record In Review sulla board | Decisione del proprietario, non dedotta dall'autorizzazione a eseguire |

La coda esterna `ghent-hard-negatives-20261025/readability-review-queue.json`
identifica esattamente i 43 punti fisici da revisionare, con quad, sorgente, hash e
dimensioni in pixel. Non include nomi o predizioni, non assegna etichette e non
trasforma la correttezza del modello in leggibilità. La precedente esposizione
dei dati impedisce comunque di chiamarla revisione cieca indipendente.

Il prossimo lavoro eseguibile è revisionare questa coda e l'inventario delle regioni
ignorate, mantenendo Unknown dove la fonte non basta. Poi proporre un protocollo di
versione concreto per la decisione del proprietario. Nuovi run, acquisizioni e accesso
riservato restano fuori dall'autorizzazione corrente. L'obiettivo non è dichiarato
completo e SCF-088/100 non vengono chiuse.
