# SCF-100 — chiusura privata e candidata 1.0.0

Il proprietario richiede di chiudere SCF-100 e promuovere V10 come 1.0.0.
Autorizza inoltre esplicitamente verifiche e promozione locale in Chrome/Brave.
La chiusura riguarda selezione/contorni nel perimetro privato concordato, con
intermittenza e pile irrisolte accettate come limiti, non riconoscimento perfetto.

## Build e verifiche effettive

Build esterna `maintenance-20261026/browser-format-popup-candidate-v10-1.0.0`
nel research root, ID locale `anaphmhhobakompfinpjahfpjlglamej`. Manifest 1.0.0,
69 file sigillati verificati, modelli/banchi originali invariati per i tre formati.
Il builder privato assegna 1.0.0 e una descrizione breve; il normale build senza
modelli resta una capture proof separata. Il numero 1.0.0 non autorizza distribuzione.

196 test estensione e build TypeScript strict passati. Il primo `npm test` era
stato invocato dalla root senza package.json (exit 254): rieseguito nella directory
dell'estensione, tutti passati. Il precedente controllo root dello stesso giorno
ha concluso sync/Ruff/format/mypy e 503 pytest passati, 10 skipped; dopo di esso
questo incremento modifica solo version/description nel builder e documentazione.

Su Chrome 156 e Brave 1.98.60/Chromium 156 macOS arm64, la stessa fixture sintetica
con immagini in memoria ha verificato:

- Ragavan affiancato ad Ugin: immagine e link coerenti.
- Regione condivisa della pila: Overlapping cards, senza identità forzata.
- Parte esposta della carta davanti: Ragavan.
- Segnalino sopra Ugin: Ugin, senza interpretare il segnalino.
- Toggle contorni mostra/nascondi e ritorno alla visualizzazione.
- Stop: Capture off, nessuna condivisione rimasta.

La V9 è stata disattivata e poi rimossa dalle installazioni di entrambi i browser;
pacchetto esterno conservato per rollback. Solo Scryframe 1.0.0 resta installata.
Schede di prova/gestione chiuse; schede personali e altre estensioni non modificate.
Ricevuta e hash screenshot: `maintenance-20261026/v10-native-validation-20261027.json`.

## Contorni e UX

Filtro visuale del detector 0,70, soglia di detection per riconoscimento ancora
0,30; tau 0,70/margine 0,05 invariati. Sul campione playmat congelato, i punti
coperti da box scendono da 30 a zero; sui punti fisici revisionati da 52 a 50,
sui broadcast da 26 a 17. Sono misure ai punti di sviluppo, non precisione
di tutti i box o garanzia su altri tavoli. Protocollo/hash/report privati in
`outline-score-review-20261027`. Nessuna scorciatoia specifica per carta.

Pannello aggiornato ogni 200 ms, senza aumentare i due frame/s; caricamento e
fallimento hanno messaggi veritieri. Hover ancora 350 ms/6 px e freschezza 2 s.
L'[inventario](parameter-inventory-20261027.md) distingue ogni limite e contesto.

## Limiti conservati

Le prove su zoom/fullscreen/geometria e sorgente separata sono conservate nelle
consegne precedenti. Queste ultime prove sono sintetiche, non accuratezza reale.
Carta posteriore parzialmente esposta può restare Unknown; nessuna inferenza di
z-order, nessun recupero di carte completamente nascoste. Trasformazioni/player
non supportati restano esclusi; contorni solo con sorgente diretta verificata.
Interruzioni/prestazioni prolungate restano SCF-110. La scelta manuale prevista
storicamente da SCF-137 non viene dichiarata implementata da questa chiusura.

## Revisione e pubblicazione

Code review: skipped (ce-code-review unavailable). Il percorso della skill
esclude file untracked non staged: l'intera estensione è attualmente untracked;
nessuno staging autorizzato è stato eseguito per forzare il gate. Controllo manuale
mirato di builder/validatori/outlines/consumer e test eseguito; nessuna revisione
indipendente completata viene dichiarata. Nessun commit/push o invio allo store.

La promozione locale è verificata. `distributionApproved:false` rimane nel
manifest di provenienza: SCF-116/117/119/121 e autorizzazioni dei singoli artefatti
restano gate di distribuzione. La richiesta del proprietario stabilisce 1.0.0 come
versione candidata al mercato, non risolve automaticamente questi gate.
