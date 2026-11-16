# Compatibilità desktop — incremento dell'11 novembre 2026

Ambito originario: Chrome, Brave, Edge, Firefox, Safari e Opera desktop.
Decisione del 13 novembre: Firefox rinviato; Safari escluso dal perimetro previsto.
Conserviamo prove, preflight e ID senza dichiarare i port pubblicati. Le righe
Safari sotto documentano l’assenza di supporto, non una futura consegna promessa.
Decisione del 12 novembre: il proprietario accetta SCF-126 nel perimetro delle
fixture native e rinvia Safari. Siti pubblici, zoom/fullscreen, Windows e
distribuzione Firefox restano in SCF-127.
Nessuna modifica del pacchetto Chrome Web Store pubblicato, nuova acquisizione
di artwork, training, permesso persistente sui siti o pubblicazione di port.
Arena resta esclusa.

## Firefox — SCF-126 accettata e preparazione SCF-127

Il builder privato accetta `--firefox`. Conserva il riconoscitore, detector,
le dieci pool, soglie, selezione, validatori dei messaggi e UI esistenti.
Il background è una pagina evento MV3; la sidebar ospita il contesto di
riconoscimento e il worker, senza API `offscreen` o `tabCapture` Chromium.
Start richiede il popup e un ticket monouso legato a scheda/documento/finestra;
la porta della sidebar mantiene il legame con la sessione. Stop, navigazione
e disconnessione invalidano i risultati e terminano il worker.

Sono implementati il video diretto e un fallback Firefox tramite
[`captureVisibleTab`](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/tabs/captureVisibleTab),
disponibile con `activeTab` da Firefox 126. Prima e dopo la cattura vengono
ricontrollati scheda attiva, finestra, documento e viewport. PNG e dimensioni
restano limitati; il worker ritaglia soltanto la regione video validata.
La provenienza `tab` è distinta da `video` e non produce contorni. Dopo che
contorni sono stati esposti, un guasto della sorgente impone pausa e riavvio,
senza passaggio silenzioso a pixel potenzialmente contaminati.
Nessun `getDisplayMedia`, cattura schermo/finestra o nuovo permesso necessario.
Il 12 novembre questo percorso ha prodotto una vera anteprima nella prova nativa
cross-origin descritta sotto. Le prove sui siti pubblici restano separate.

Le API di apertura e chiusura della sidebar vengono isolate dal percorso Chrome.
La validazione accetta soltanto il mittente della pagina background Firefox
esatta; non vengono accettati messaggi della pagina web o un bridge `postMessage`.
Le richieste delle immagini Scryfall restano invariate e senza credenziali.

### Banchi condivisi

Nel solo pacchetto Firefox, asset identici sono memorizzati una volta e le righe
dei banchi sono condivise con indici per formato. Header, ordine, duplicati,
serializzazione compatta/indentata e footer originali vengono ricostruiti.
Il loader controlla hash/dimensioni dei file fisici, ricostruisce il file virtuale
e ricontrolla il suo hash originale prima di passarlo a CardVision.
Nessuna quantizzazione, nuova soglia o rinuncia al funzionamento locale.

Build V3 locale: ZIP 159.284.977 byte, SHA-256
`4b0db95123f93deaec45bd91d86b986f9d373c60b2aadbc5b2db0763845b2cf2`, sotto il
[limite AMO di 200 MB](https://extensionworkshop.com/documentation/publish/submitting-an-add-on/).
Questa misura non è un'approvazione Mozilla. Lo stesso ZIP è stato installato
come estensione temporanea e provato nativamente il 12 novembre.
Directory esterna `firefox-desktop-20261111-v3`, ZIP omonimo e ricevuta privata
fuori Git. Ricostruzione verificata su tutti i 70 file originali delle dieci pool;
nessun hash originale diverso. Le revisioni preparatorie V1/V2 non vanno usate.
Due archiviazioni indipendenti hanno prodotto lo stesso hash ZIP. Eliminati
V1/V2, ZIP duplicati e installer Firefox creati da questo incremento: circa
1,29 GB recuperati, senza toccare ricerca preesistente o profili browser.

Comandi dalla directory dell'estensione:

```sh
npm test
node build-private.mjs UPSTREAM_FISSATO DIECI_POOL OUTPUT_ESTERNO_NUOVO --firefox
```

L'archiviatore già esistente produce ZIP deterministici dal receipt sigillato;
non inventare un secondo archiver. Nessun caricamento AMO autorizzato.
Il manifest richiede Firefox 159 o successivo, limite iniziale coerente con
la precedente prova nativa, non un'affermazione di compatibilità con tutte
le versioni successive. La nuova installazione temporanea ufficiale è Firefox
160.0; il proprietario autorizza l'accettazione dei termini al passaggio effettivo,
poi Continue viene confermato. Diagnostica e crash report disattivati.
Il selettore inizialmente bloccato è stato superato scegliendo lo ZIP V3 dalla
cartella di ricerca; `about:debugging` ha confermato l'installazione temporanea.

### Prove native — 12 novembre 2026

Firefox **160.0**, macOS **26.7.1**, ZIP V3 con l'hash sopra. Il percorso reale
usa i modelli originali, i banchi locali e il worker di produzione, senza modelli
simulati. I pulsanti della fixture emettono un puntatore sintetico sulle carte:
questa prova integra il runtime, ma non certifica l'hover umano sui siti pubblici
né l'accuratezza su materiale indipendente.

| Prova | Esito osservato |
| --- | --- |
| Video MTGO diretto | Immagini complete e link corretti di Thundering Falls e Dragon’s Rage Channeler |
| Mishra’s Bauble nella stessa scena | Astensione: Card not identified; nessuna soglia modificata |
| Video tabletop Ghent già disponibile | Anteprima corretta di Ugin’s Labyrinth e contorni sul video diretto |
| Pin/unpin | Carta appuntata conservata al cambio bersaglio; unpin libera l'anteprima |
| Pausa/ripresa | Stato e pulsante coerenti; selezione nuovamente disponibile |
| Link Scryfall | Apertura della pagina corretta |
| Cambio scheda e ritorno | Paused/Ready when you return sulla scheda vuota; al ritorno nuova anteprima Ugin corretta |
| Video cross-origin senza CORS (porte locali 8179/8180) | Fallback alla cattura scheda; Thundering Falls corretta; contorni disattivati |
| Stop e nuovo Start | Capture off e Stop disabilitato; sessione riavviabile senza riavviare Firefox |

Un precedente passaggio durante l'uso dei DevTools aveva mostrato la sessione
arrestata al ritorno. La riproduzione controllata con una scheda vuota non lo
conferma; nessuna correzione speculativa. Un test integrato aggiunto copre
pausa/ripresa sullo stesso runtime e terminazione del worker a Stop. La precedente
voce in Other Workers non prova una perdita: il debugger aveva anche mostrato
un errore interno `noSuchActor` nel recuperare i worker.

Al termine della prova V3 restavano in SCF-127: siti/player pubblici, hover umano, zoom/fullscreen, cambio
formato nella build Firefox e regressione nativa dei fallimenti. Windows, firma
e distribuzione AMO non verificati. Sessioni arrestate e Firefox chiuso al termine.
App temporanea spostata nel Cestino dopo uscita confermata; profili e
artefatti V3 conservati. Nessuna rimozione delle app o dei dati preesistenti.

### Controlli e revisione effettivi

- Build TypeScript strict e **256 test estensione passati**. I test nuovi coprono
  due sidebar, instradamento al solo proprietario, tab/documento cambiati durante
  cattura, ritaglio del video, assenza di contorni sul fallback e pausa/ripresa
  dopo il cambio scheda sullo stesso runtime.
- Revisione indipendente: corretto il broadcast alle sidebar; risolti tre rilievi
  su Stop dopo errore di stato, perdita del solo canale runtime e chiusura precoce.
  Il follow-up non trova nuovi blocchi; cinque test mirati ripetuti dal revisore.
- `uv sync`, Ruff check/format e mypy passati. pytest root: 532 passati, 10 skip,
  un fallimento Pokémon per `FileExistsError` su un vecchio output temporaneo.
  Lo stesso test ripetuto isolatamente con basetemp nuovo passa (14,79 secondi).
  Nessuna modifica Pokémon. La suite root completa non è dichiarata tutta verde.
- Nessun commit, push, pubblicazione di port o sostituzione delle installazioni
  Chrome/Brave. Nessun artwork acquisito per questo incremento.

## Opera — parte documentale di SCF-131

Opera non è stato scaricato, installato o eseguito.

| Confine usato da Scryframe | Fonte/risultato | Limite |
| --- | --- | --- |
| Installazione dal Chrome Web Store | [FAQ ufficiale Opera](https://help.opera.com/en/faq/) | Possibilità generale, non installazione Scryframe provata |
| Manifest V3 | [Nota ufficiale MV3](https://blogs.opera.com/news/2025/09/mv2-extensions-opera/) | Non conferma ogni chiave del nostro manifest |
| Sidebar | [API ufficiali Opera](https://help.opera.com/en/extensions/apis/) elencano `sidebarAction`; [MDN](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Chrome_incompatibilities) distingue `sidebar_action` da `side_panel` | `chrome.sidePanel.open/close/onClosed` della build corrente non confermati |
| Cattura e offscreen | L'elenco ufficiale menziona desktop capture, non documenta il flusso preciso `tabCapture.getMediaStreamId` + `offscreen` | Assenza nell'elenco non prova assenza nel browser; nessun Pass |
| Worker, WebGPU e WASM | Runtime locale e fallback WASM esistono nel codice condiviso | Inizializzazione e inferenza Opera non eseguite |
| Messaggi, privilegi e CSP | Revisione statica dei confini condivisi; nessun nuovo host access | Nessuna prova nativa Opera/OS |

Conclusione: **verifica documentale parziale, compatibilità non confermata**.
Non dichiarare il prodotto supportato su Opera soltanto perché usa Chromium.
Non cambiare manifest o distribuire un port sulla sola base di documentazione
che include API storiche. Un futuro riscontro deve includere versione browser/OS,
installazione, anteprima reale, link e Stop, senza dati di navigazione obbligatori.

## Safari — preflight SCF-128

Mac locale: macOS 26.7.1, Safari 26.6.2. `xcode-select -p` punta a
`/Library/Developer/CommandLineTools`; `xcrun --find` non trova né
`safari-web-extension-packager` né `safari-web-extension-converter`.

La [procedura Apple locale](https://developer.apple.com/documentation/safariservices/packaging-a-web-extension-for-safari)
richiede il packager con Xcode. L'alternativa
[App Store Connect](https://developer.apple.com/documentation/safariservices/packaging-and-distributing-safari-web-extensions-with-app-store-connect)
richiede un account iscritto all'Apple Developer Program. Nessuna installazione
importante, iscrizione, firma o modifica delle protezioni eseguita.

Finestra separata dell'estensione già approvata come alternativa UX alla sidebar.
Prima del port, provare avvio esplicito, video diretto, worker/ONNX locale,
Stop, chiusura finestra e navigazione su fixture posseduta. Non assumere che
la conversione del manifest risolva cattura, permessi o isolamento del runtime.
Il 12 novembre il proprietario rinvia Safari: nessuna installazione Xcode.
SCF-128 resta da completare; SCF-129/130 dipendono dalla prova. Safari Windows escluso.

## Matrice reale e distribuzione

| Browser | macOS | Windows |
| --- | --- | --- |
| Chrome | Evidenze v1 esistenti; port non necessario | Non verificato direttamente |
| Brave | 1.0.1 privata verificata il 12 novembre: Modern/Pauper/tabletop, controlli e fallback cross-origin; Brave 1.99.55 su macOS 26.7.1 | Smoke test v1 riuscito riferito dal proprietario; versioni ignote; nuova 1.0.1 non riprovata |
| Edge | Prova delimitata SCF-124, anteprima YouTube confermata dal proprietario | Non verificato |
| Firefox | 1.0.1 su Firefox 160.0/macOS 26.7.1: MTGO/tabletop, Twitch live, controlli, zoom 110%, fullscreen/ripresa, cambio formato e fallback verificati; SCF-127 ancora aperta per i residui | Non verificato |
| Safari | Escluso dal perimetro; nessun pacchetto | Non disponibile |
| Opera | Sola verifica documentale parziale | Sola verifica documentale parziale |

La matrice non trasferisce un Pass fra browser o sistemi operativi. SCF-132
richiede approvazione separata per ciascun canale; nessun port in questo lotto
viene pubblicato automaticamente. SCF-122 resta aperta per la prova d'installazione
Chrome Web Store riservata al proprietario.

Il [refresh 1.0.1](release-finalization-20261112.md) produce anche uno ZIP Firefox
da 165.510.444 byte, non firmato né pubblicato. La nuova generazione non eredita
automaticamente la prova nativa della precedente. Il pacchetto Chromium è stato
autorizzato e inviato alla revisione Google; pubblicazione della 1.0.1 non ancora
verificata.

Il [seguito nativo del 13 novembre](release-finalization-20261112.md#firefox-101--verifica-nativa-conclusa-il-13-novembre)
verifica realmente la nuova generazione Firefox: Twitch live mostra Key to the
Side-Door, le fixture Modern/Pauper e tabletop mostrano carte corrette, zoom,
controlli e navigazione funzionano. Il fullscreen del solo video nasconde la
sidebar, che torna utilizzabile uscendo; Windows, YouTube 1.0.1 e Network nativo
rimangono non eseguiti. App temporanea e installer rimossi; nessuna pubblicazione.

### SCF-132 — stato per canale

| Canale | Artefatto e preparazione | Cosa manca |
| --- | --- | --- |
| Chrome Web Store / Chrome e Brave | 1.0.1, ZIP/hash approvati, pubblicazione verificata il 13 novembre; proprietario conferma prova dallo store e accetta SCF-122 | Nessun blocco al canale corrente; i riscontri non certificano browser/OS non provati |
| Edge tramite Chrome Web Store | Usa il pacchetto Chromium esistente, non un port distinto | Nessuna nuova prova della 1.0.1 in Edge; eventuale Edge Add-ons è un canale separato non autorizzato |
| Mozilla / Firefox | ZIP 1.0.1 da 165.510.444 byte riproducibile; 70 file virtuali e dieci release verificati, kit sorgente e istruzioni riprodotti; verifiche native macOS del 13 novembre | Rinviato dal proprietario: JSON troppo grandi/warning del linter, casi residui 127/131, account, firma e autorizzazione del canale |
| Safari | Nessun pacchetto installabile | Escluso dal proprietario il 13 novembre; nessun port pianificato |
| Opera | Documentazione d'installazione CWS, nessun download eseguito | Prova reale delle API e installazione; nessun canale Opera separato autorizzato |

Il refresh Firefox modifica dati/configurazione e copy/stile, oltre alla versione;
il confronto dei receipt conserva identici background, content, offscreen,
worker e loader. Non è una prova che tutti i nuovi dati funzionino su ogni player.
Non richiedere un account o un'autorizzazione alla pubblicazione finché i controlli
del port selezionato non rendono il risultato concretamente revisionabile.

### Validatore Mozilla — 13 novembre, seguito rinviato

Eseguito `addons-linter` **10.15.0** sullo ZIP Firefox 1.0.1 esatto, con dipendenze
installate fuori dal repository e script d’installazione disattivati.
Esito reale: exit 1, **22 errori FILE_TOO_LARGE e 12 warning**. I 22 errori sono
JSON condivisi oltre il limite di parsing da 5 MB indicato dal validatore: lo
ZIP sotto 200 MB e il funzionamento nativo non bastano per l’invio Mozilla.
Un futuro incremento dovrà suddividere i dati mantenendo i byte virtuali e i pin
originali, poi ripetere linter, ricostruzione e prove. Non rinominare i file per
nasconderli al validatore.

Nove warning indicano API Chromium nei rami condivisi, per le quali i guard
Firefox e le chiamate opzionali devono restare espliciti. Gli altri tre riguardano
Function/import dinamici nel runtime ONNX e nel worker: richiedono revisione
specifica con CSP e provenienza upstream, non sono una prova di exploit né
un’autorizzazione ad allargare la CSP. Nessun warning è stato soppresso.

Report completo esterno: `release-finalization-20261112/mozilla-lint-1.0.1.json`.
Conservati lockfile dello strumento e receipt, rimosso il suo node_modules dopo
la verifica. Firefox è rinviato prima di qualsiasi modifica al formato degli
asset, nuovo artefatto o invio. Chromium 1.0.1 resta invariata e pubblicata.
Il [linter è lo strumento Mozilla usato da web-ext](https://extensionworkshop.com/documentation/develop/getting-started-with-web-ext/#check-your-code);
il suo risultato non sostituisce la revisione dello store.
