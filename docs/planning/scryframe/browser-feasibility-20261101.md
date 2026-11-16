# SCF-065 — confini browser e prove necessarie

Revisione delle fonti ufficiali e del Mac locale, 1 novembre 2026. Questa consegna
è la mappa di fattibilità; non certifica i port né autorizza distribuzione.
[Stato e matrice](browser-roadmap-20261101.md), [misura packaging](browser-packaging-review-20261101.md).

| Aspetto | Chrome/Brave ed Edge | Firefox | Safari macOS |
| --- | --- | --- | --- |
| Background | Service worker MV3 esistente | Background scripts/event page distinto | Verificare il contesto nella prova Safari; non copiare offscreen Chromium |
| Anteprima | sidePanel verificata in Chrome/Brave; avvio Edge bloccato dal binding della finestra | sidebarAction aperta dal gesto nella prova sintetica | Finestra separata approvata; ciclo chiusura/Stop da provare |
| Pixel diretti | Video leggibile in contesto isolato, CORS rispettato | Due frame sintetici passati nel worker ONNX/WASM | Sorgente preparata, prova nativa ancora da eseguire |
| Fallback stream | tabCapture/getMediaStreamId e offscreen verificati in Chrome/Brave | Nessun equivalente già dimostrato: percorso e consenso da scegliere dopo prova | Nessun equivalente già dimostrato: verificare prima delle integrazioni |
| Screenshot | Non è il fallback stream esistente | captureVisibleTab produce un'immagine del viewport; non dimostra uno stream e include overlay | Non assumere che API screenshot e stream siano intercambiabili |
| Inferenza | Runtime originale locale; nessun nuovo modello per Edge | Piccolo grafo posseduto verificato nativamente su WASM; Magic e WebGPU non provati | Worker/WASM/CSP e backend da verificare nativamente |
| Pacchetto | Primo canale Chrome Web Store; Edge Add-ons separato | Manifest e firma AMO propri; ZIP attuale oltre 200 MB | Contenitore/progetto Safari e distribuzione Apple propri |

## Fonti e conseguenze

- [Chrome tabCapture](https://developer.chrome.com/docs/extensions/reference/api/tabCapture):
  gesto dell'estensione, vincoli del consumer dello stream; non applicare questi
  contratti a Firefox/Safari senza prova. Mantenere video-only, Stop e contesto esatto.
- [API Edge](https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/api-support):
  la tabella corrente include action, scripting, offscreen, sidePanel e tabCapture
  su Mac/Windows. Il [porting](https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/port-chrome-extension)
  richiede comunque sideload e test; non serve un fork prima di una incompatibilità.
- [Background Mozilla](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/background)
  e [sidebarAction](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/sidebarAction):
  differenze da risolvere nella prova, senza wrapper che fingano offscreen/sidePanel.
- [Screenshot Firefox](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/tabs/captureVisibleTab):
  activeTab è ammesso dalle versioni recenti, ma acquisisce anche contenuti sensibili
  del viewport. Non introdurlo silenziosamente per superare CORS o leggere pagine vietate;
  gli overlay richiederebbero una nuova analisi di contaminazione.
- [Packaging Safari](https://developer.apple.com/documentation/safariservices/packaging-a-web-extension-for-safari):
  il tool attuale si chiama `safari-web-extension-packager`, precedentemente
  `safari-web-extension-converter`. Genera un progetto Xcode e segnala manifest non
  supportati; conversione non equivale a funzionamento. Usare risorse copiate per
  non alterare la build sorgente; nessun account o firma creati implicitamente.

Se serve getDisplayMedia con scelta della superficie, proporre prima la differenza
di consenso e UX. Non acquisire schermi/finestre estranei al video per fingere il
percorso tab-only. Pagina non leggibile significa rifiuto comprensibile, senza
bypass DRM/CORS, nuovi host permanenti o messaggi privilegiati dal mondo della pagina.

## Preflight locale e confini delle prove

- Firefox 159.0 riutilizzato temporaneamente dall'app di test precedentemente
  rimossa: firma valida e notarizzazione Apple ricontrollate. La precedente prova
  nativa riguarda solo due frame sintetici; la nuova prova runtime è separata.
- Edge 156.0.4314.58: pacchetto dalla API ufficiale Microsoft, 435.787.916 byte,
  SHA-256 `bfa2f3cac6c9ec13773b79d54f13b016bf40966f8584990e4a4975ae27975263`;
  hash, firma installer, firma app e notarizzazione verificati. Estratto senza
  eseguire installer/script; non è un pass del browser o del runtime.
- Safari installato 26.6.2; toolchain selezionata `/Library/Developer/CommandLineTools`.
  `xcrun --find` fallisce per entrambi i nomi packager/converter. Serve una toolchain
  adatta prima del test dell'estensione. Non installare Xcode di grandi dimensioni
  né cambiare impostazioni di sicurezza come conseguenza automatica di questa mappa.
- Il primo tentativo di avvio Firefox è stato fermato dal Mac bloccato: richiesto
  sblocco al proprietario. Non conteggiare questo limite dell'ambiente come difetto
  dell'estensione, né il build/test Node come esecuzione nativa.

## Gate dei prossimi incrementi

125: fixture, grafico ONNX posseduto, sidebar/worker, Stop, navigazione e rifiuto
cross-origin su Firefox reale. 126: port del runtime solo dopo scelte/prova accettate.
127: installazione, packaging AMO e player reali. 124: stessa build privata in Edge,
con preview corretta e Stop. 128: disponibilità toolchain, poi prova Safari prima
del port 129/130. La preparazione anticipata non chiude dipendenze manuali o storie.

131 raccoglie solo celle browser/OS realmente eseguite; Windows resta la prova sul
PC del proprietario. 132 e lo store iniziale mantengono autorizzazioni distinte.
Safari Windows e Arena esclusi; Linux/mobile e altri browser non aggiunti.

Evidenze private sotto `mac-browser-proofs-20261101-v1`: sorgente Apple riletta,
receipt del pacchetto Edge e preflight. Nessun artwork, nuovo checkpoint, training,
account, invio allo store o nuova compatibilità dichiarata.

## Incremento tecnico 125 e verifiche finali

Sorgente separata in `apps/scryframe-extension/proofs/firefox-runtime/`: riusa
acquisizione e validatore della prova diretta; worker dedicato, grafo posseduto
`Add(x,x)` da 130 byte verificato per hash, ORT Web 1.29.0/WASM, sidebar e Stop.
Compilazione strict; build in cartella esterna nuova, senza sovrascrittura.
Nessuna modifica al runtime quotidiano e nessun asset Magic duplicato nella prova.

Sei nuovi test verificano origine esatta, autenticazione sidebar, sequenza/busy,
Stop durante inizializzazione/elaborazione, navigazione/timeout/errore worker,
manifest effettivamente costruito e rifiuto di sovrascrivere output esistenti.
La suite completa estensione passa: **240 test**, build TypeScript inclusa.
Node esegue anche il grafo ONNX reale nella suite esistente; ciò non certifica
il suo funzionamento dentro Firefox.

Root: uv sync locked, Ruff check/format e mypy passati; **533 pytest passati,
10 saltati**. Il primo controllo format ha trovato una riga lunga nel precedente
report packaging: corretta e riverificata. Il primo pytest aveva 532 passati e
una collisione con un output Pokémon preesistente: conservato, nessuna modifica
a Pokémon. Ripetizione riuscita usando un nome univoco anche nell'ultimo segmento
di `--basetemp`, quello utilizzato dal test per nominare il proprio output.

Due tentativi nativi riportano Mac bloccato; sblocco richiesto al proprietario.
Non sono stati avviati server fixture, catture, finestre di test, nuovi profili o
sessioni di riconoscimento. Firefox temporaneo è tornato al precedente percorso
recuperabile nel Cestino; app non aggiunta ad Applications, profili preservati.
Edge verificato resta solo nella cartella esterna per la prova successiva;
installer e staging appena creati eliminati. Safari non è stato modificato.

SCF-065 consegnata per review; SCF-125 resta In Progress. 124/128 restano preparate
con lacune native esplicite. I controlli su Windows, il test finale quantitativo,
i gate dei diritti e la pubblicazione non vengono chiusi da questo incremento.

## Seguito nativo dopo lo sblocco — 1 novembre 2026

Questo seguito sostituisce il precedente esito «Mac bloccato» per le sole prove
elencate qui. Le ricevute precedenti restano conservate. Il proprietario ha
approvato l'accettazione dei termini Firefox al momento della richiesta;
diagnostica e crash report erano disattivati. Nessun account, importazione o
cambio del browser predefinito.

### Firefox 159.0, macOS arm64

Caricata temporaneamente la prova `firefox-runtime`, ID
`scryframe-runtime-proof@strixia.local`. Gesto esplicito sulla fixture posseduta
`127.0.0.1:8128`: sidebar aperta, worker locale inizializzato con ORT Web 1.29.0,
grafo ONNX `Add(x,x)` da 130 byte e hash verificato.

Esito osservato nella sidebar: `phase: complete`, `backend: wasm`,
`tensorVerified: true`, `frames: 2`,
`sameSourcePixelsThroughExtensionWorker: true`,
`crossOriginPixelReadBlocked: true`, `workerTerminated: true`.
I due tempi encode/trasporto/decode osservati erano 30 e 4 ms: due campioni
sintetici, non latenza di riconoscimento Magic né benchmark del browser.
Il pulsante Stop ha poi prodotto `phase: stopped`; nessun worker rimasto attivo.

I test deterministici coprono Stop durante inizializzazione/elaborazione,
navigazione, timeout ed errore worker. Queste corse non sono state riprodotte
nativamente: non attribuire loro un pass manuale. Restano da provare il puntatore
nel ciclo runtime e l'interruzione nativa durante un lavoro attivo prima della
chiusura completa di 125. Non sono stati portati modello/banco Magic, anteprima
Scryfall, player reali, fallback stream o WebGPU. Il percorso dimostrato è il
video direttamente leggibile; non equivale a `tabCapture` generico.

Rimossa l'estensione temporanea: `Temporary Extensions (0)` verificato. Firefox
chiuso e app restituita al precedente percorso recuperabile nel Cestino;
profili preservati. Evidenze private: `firefox-runtime-pass.png`,
`firefox-runtime-pass-ax.txt`, `firefox-runtime-stopped.png` e
`firefox-extension-removed-ax.txt` nella cartella delle prove Mac.

### Edge 156.0.4314.58, macOS arm64

Installata la stessa build privata 1.0.0 a dieci pool, senza duplicarne gli asset:
`maintenance-20261026/browser-format-popup-candidate-v10-1.0.0`.
Installazione e popup funzionano; Start fallisce sulla fixture MTGO locale con
`Scryframe start failed: authorized preview unavailable`. La sidebar visibile
rimane `Capture off`; nessuna anteprima o cattura riuscita viene dichiarata.

Nel worker dell'estensione, `runtime.getContexts(SIDE_PANEL)` riporta il documento
esatto `panel.html`, ma `windowId: -1` e `tabId: -1`. Le proprietà `onOpened` e
`onClosed` esistono; nella riproduzione con inspector mantenuto aperto non si
osserva l'evento `onOpened` dal listener diagnostico dell'estensione. Di conseguenza
`popupPanelReady()` non può attestare la finestra. È una incompatibilità osservata
su questa configurazione, non la prova che gli eventi manchino in ogni Edge.

Non rimuovere il vincolo sulla finestra né accettare qualunque sidebar con ID -1.
Il prossimo incremento 124 deve provare un'attestazione dal documento `panel.html`
autenticato, legata al ticket popup/finestra e al documento corrente. Deve anche
dimostrare che chiudere la sidebar interrompe la sessione se gli eventi browser
non arrivano. Prima misurare le API nel contesto panel; non assumere che
`windows.getCurrent()` o `onClosed` risolvano già il problema. Nessuna modifica
del protocollo o della build quotidiana è stata applicata in questa diagnosi.

Rimossa soltanto l'installazione Scryframe di prova, pin rimosso con essa,
Developer mode riportata a off; schede e inspector creati per il test chiusi.
Altre estensioni e profili non modificati. App Edge firmata conservata nella
cartella esterna per la correzione successiva; installer/staging già eliminati.
Evidenze: `edge-start-blocked.png`, `edge-start-blocked-ax.txt`,
`edge-capture-off-ax.txt`, `edge-cleanup-ax.txt`.

### Confini e seguito

I server loopback 8128/8129 e 8167 sono stati arrestati dopo le prove. I file
sigillati della build Chrome/Brave rimangono invariati. Nessun training, nuovo
artwork, pubblicazione o download di modelli. Le prove manuali 105/108/120 restano
aperte. 125 conserva i controlli nativi residui sopra elencati; 124 registra il
blocco riproducibile prima di qualunque dichiarazione di supporto. Safari resta
fermo alla toolchain, Windows alla checklist sul PC del proprietario.
