# Browser desktop: stato e prossime prove — 1 novembre 2026

## Decisione di prodotto

Arena è esclusa dai requisiti di Scryframe: non è una consegna rinviata, un gate
per le uscite successive o un obiettivo di training da completare. L'ambito è
riprese tabletop, MTGO ed Endstep con evidenze separate. Le precedenti prove Arena
restano storico. Historic è una pool di catalogo già richiesta e non implica
supporto al client Arena; non si cancellano banchi o dati per questa decisione.

Questa revisione prepara le storie browser esistenti, senza cambiare stati,
dipendenze o accettazioni. Non installa browser/toolchain, non avvia download e
non modifica la build privata. [Board](kanban.md), [epic E09](epics/e09.md).

Seguito autorizzato dal proprietario: tutte le attività eseguibili sul Mac.
[Mappa API/permessi e toolchain](browser-feasibility-20261101.md) consegnata per
065; prova runtime separata 125 eseguita nativamente su Firefox/WASM con due frame
sintetici, sidebar e Stop. Edge installa la build, ma Start è bloccato dal binding
sicuro della sidebar alla finestra: [diagnosi e seguito](browser-feasibility-20261101.md#seguito-nativo-dopo-lo-sblocco--1-novembre-2026).
Nessuna nuova compatibilità o chiusura manuale implicita.

## Matrice attuale

| Browser / OS | Evidenza disponibile | Cosa manca |
| --- | --- | --- |
| Chrome macOS | Build privata completa; ultima prova 156.0.8078.74, macOS 26.7.1; locale, percorsi YouTube/Twitch e Stop documentati | Feedback tabletop/MTGO/Endstep nelle storie manuali; nessuna promessa universale |
| Brave macOS | Build privata completa; 1.98.60 / Chromium 156.0.8078.48; locale, YouTube/VOD Twitch, live tecnica e Stop | Stesse prove manuali; la diretta in pausa torneo non certifica riconoscimento tabletop |
| Chrome / Brave Windows | Nessuna verifica nativa corrente | Installazione, modelli/banco, acquisizione, anteprima e cleanup su un PC Windows reale |
| Edge macOS | 156.0.4314.58: installazione/popup riusciti; Start bloccato prima della cattura | Attestazione sicura della finestra sidebar e verifica chiusura, poi riconoscimento reale/Stop |
| Edge Windows | Nessuna prova nativa | Correzione verificata sul Mac, poi prova propria Windows |
| Firefox macOS | 159.0: due frame sintetici diretti, isolamento contorni, rifiuto cross-origin, grafo ONNX/WASM, sidebar e Stop | Puntatore/interruzione nativa durante lavoro attivo, port Magic e player reali; non è un port pronto all'uso |
| Firefox Windows | Nessuna prova nativa | Port funzionante prima, poi verifica specifica Windows |
| Safari macOS | Sorgente di prova preparata; finestra separata già approvata | Prova nativa, percorso pixel/inferenza, toolchain e pacchetto Safari |
| Safari Windows | Escluso | Nessun Safari moderno mantenuto da Apple per Windows |

Fonti delle prove: [regressione tecnica corrente](browser-regression-20261101.md)
e [prova Firefox/pulizia Safari](firefox-source-proof-20261027.md).
Firefox di test è stato nuovamente rimosso come richiesto dal proprietario, con
profili preservati. Il seguito nativo conferma il solo percorso sintetico e il
piccolo grafo locale; tempi encode/trasporto/decode 30/4 ms (44/8 ms nella prima
prova del 27 ottobre). Non sono misure dell'intero riconoscimento.

## Firefox: lavoro concreto, non semplice riconfezionamento

La build corrente usa service worker, offscreen e sidePanel Chromium. La prova
Firefox usa un background diverso e ONNX/WASM nel worker, ma non include il
runtime Magic completo.
Mozilla documenta background e sidebar differenti: il supporto al manifest
`background.service_worker` non è quello di Chrome e la UI usa `sidebarAction`.
Rivalutare il percorso di cattura e il consenso effettivo; un video accessibile
non dimostra il fallback per un player cross-origin.

C'è un secondo gate già verificabile: lo ZIP corrente pesa **361.684.828 byte**,
mentre AMO accetta pacchetti fino a **200 MB**. Quindi non si può presentare lo
ZIP Chromium attuale come pacchetto Firefox pubblicabile. Prima della consegna
127 serve una scelta misurata sul packaging: valutare deduplicazione/compressione
senza perdita degli asset; se insufficiente, proporre separatamente eventuali
dati scaricabili per formato con hash e limiti. Nessuna nuova rete, hosting,
quantizzazione o riduzione della copertura viene decisa implicitamente qui.

[Misura completata del packaging](browser-packaging-review-20261101.md): tutti i
123 file sigillati verificati; anche deduplicando ogni copia esatta il payload
teorico resta 290.797.212 byte. La sola deduplicazione non risolve il limite AMO;
nessuna modifica ai contenuti o al runtime è stata promossa.

La seconda misura nello stesso rapporto verifica tutte le righe dei dieci banchi:
82.336 contenuti distinti su 525.427 righe. Condivisione locale con indici e
modelli/cataloghi condivisi stima un payload da 159.219.081 byte, ancora senza
loader o pacchetto implementati. È una proposta concreta da rivedere, non motivo
per dichiarare il problema AMO risolto o introdurre scaricamenti remoti.

1. **SCF-125:** completare la fattibilità con piccolo grafo ONNX locale, worker,
   sidebar e Stop; provare video diretto e comportamento di rifiuto/fallback dove
   non leggibile. Definire permessi e differenze UX prima del port completo.
2. **SCF-126:** collegare il runtime esistente e una pool verificata; conservare
   soglie, geometria, messaggi autenticati, freschezza e anteprima. Poi verificare
   il set di formati distribuito e i relativi limiti reali, senza duplicare il ML.
3. **SCF-127:** pacchetto entro i limiti AMO, firme/sorgenti richieste, installazione
   e test tabletop/MTGO/Endstep, compreso Windows nella relativa cella 131.
4. **SCF-132:** revisione e autorizzazione del canale Firefox, distinta da Chrome.

Fonti ufficiali rilette oggi:
[background Firefox](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/background),
[sidebar e altre differenze](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Chrome_incompatibilities),
[limite pacchetto e submission AMO](https://extensionworkshop.com/documentation/publish/submitting-an-add-on/).
Il percorso MDN API/tabCapture non è stato recuperabile: non viene usato come prova
positiva o negativa di disponibilità. Nessuna API mancante viene mascherata da un wrapper.

## Ordine raccomandato

1. **Prima di dichiarare Windows supportato:** breve pass nativo Chrome/Brave su
   Windows, raccolto come evidenza parziale in SCF-131. Serve un PC/tester disponibile o un ambiente locale
   autorizzato; i test Node su CI non certificano tabCapture, GPU o permessi nativi.
   In assenza di prova, pubblicizzare soltanto le combinazioni effettivamente verificate.
   Il proprietario conferma di avere un PC Windows: [procedura sul pacchetto esatto](../../runbooks/scryframe/windows-smoke-test.md)
   pronta; nessuna prova nativa ancora registrata.
2. **SCF-124, Edge:** verifica piccola della stessa build, come primo ampliamento
   Chromium. Microsoft richiede di controllare le API usate e provare il sideload;
   il motore condiviso non basta. Nessun fork salvo incompatibilità dimostrata.
3. **SCF-125 → 126 → 127, Firefox:** completare il lavoro sopra. È il prossimo vero
   port; non serve un nuovo modello o banco per il solo cambio browser.
4. **SCF-128 → 129 → 130, Safari macOS:** risolvere toolchain, acquisizione e runtime
   nella prova prima di investire nel port. La toolchain selezionata oggi è solo
   `/Library/Developer/CommandLineTools`; non è una prova di compilazione Safari.
   La documentazione Apple ora chiama il tool `safari-web-extension-packager`;
   il preflight fallisce anche con quel nome, oltre al precedente converter.
   Conservare la scelta già approvata della piccola finestra separata se necessaria.
5. **SCF-131/132:** registrare risultato e release per ciascuna combinazione, senza
   far dipendere l'uscita Chromium dal completamento di tutti i port.

Le singole celle della matrice 131 possono essere preparate e provate prima dei
port. La chiusura dell'intera storia conserva le dipendenze attuali da 124, 127 e
130; una prova Windows Chromium non chiude da sola SCF-131. Nessuna modifica
implicita al grafo o al gate di pubblicazione 132.

Fonti: [porting Edge](https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/port-chrome-extension),
[Safari Web Extensions](https://developer.apple.com/documentation/safariservices/safari-web-extensions),
[Safari e Windows](https://support.apple.com/en-us/102665).
Opera, Vivaldi, Arc, derivati Firefox, Linux e browser mobili non sono ulteriori
requisiti di questo lotto. Si aggiungono soltanto con domanda reale e prove proprie.

## Una matrice breve riutilizzata, non campagne duplicate

Per ogni browser/OS dichiarato: versione precisa e hash build, installazione,
scelta formato e primo avvio, inferenza/immagine/link di carte verificate, passaggio
fra carte e pin, pausa/ripresa, Stop, navigazione/seek/fullscreen, pagina non
supportata, fallimento modello e assenza di predizioni della sessione precedente.
YouTube e Twitch live/VOD con tabletop/MTGO; Endstep ha una cella separata.
Permessi e richieste di rete devono corrispondere alle informative.

Riutilizzare regressioni deterministiche e fixture; fare almeno un percorso
end-to-end su browser reale per ogni combinazione dichiarata. Mantenere distinguibili
Pass, Fail, Non provato e Non supportato. Non moltiplicare test prolungati: crash,
Stop inefficace, problemi privacy/sicurezza e flussi ordinari inutilizzabili bloccano;
astensioni prudenti e casi difficili documentati non impongono perfezione.

Questa pagina non cambia SCF-118, consegnata per la sola matrice Chromium/macOS;
non chiude 125 o pubblicizza nuove compatibilità. Le prove manuali 105/108/120
restano aperte e i diritti del pacchetto restano un gate separato.
