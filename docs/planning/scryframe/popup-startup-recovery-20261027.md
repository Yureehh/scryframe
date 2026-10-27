# Avvio dal popup e verifica della build V9

## Problema osservato

La V7 ha riconosciuto Oko nel formato Modern e Reflection nel formato Pioneer
anche in Brave, con immagine, pin, flip e Stop. Su Standard, invece, Start ha
lasciato il popup in attesa; dopo la chiusura il pannello mostrava Capture off.
L'avvio dipendeva da una continuazione nel popup dopo `sidePanel.open()`: la
distruzione del popup poteva perdere la richiesta destinata al background.

La V8 invia subito la richiesta autenticata, ma nella prova Brave rifiutava
l'avvio anche con il pannello visibile. Il suo nuovo controllo pretendeva che
`getContexts()` restituisse sempre l'ID della finestra del pannello. I valori
effettivamente restituiti in quella prova non sono stati recuperati: non si
dichiara dimostrata la causa specifica `windowId: -1` sul browser dell'utente.

## Correzione e protezioni

Il popup apre il pannello nel gesto dell'utente e inoltra subito nonce/formato.
Il background attende al massimo venti controlli locali, separati da 50 ms,
poi ricontrolla scheda, documento, finestra, scadenza e revisione prima della
cattura. Nessun permesso, soglia o modello cambia.

La V9 conserva il controllo sul contesto SIDE_PANEL e sull'URL esatto di
`panel.html`. Un contesto senza ID finestra è accettabile solo insieme all'evento
browser `sidePanel.onOpened` della finestra bersaglio e della scheda, quando
specificata. L'evento di chiusura rimuove l'autorità e annulla un avvio pendente
nella stessa finestra. Un pannello di un'altra finestra non autorizza la cattura.
Un worker riavviato senza evidenza sufficiente rifiuta l'avvio: non deduce
l'associazione da un contesto anonimo.

Riferimenti primari: [contratto dei contesti runtime](https://chromium.googlesource.com/chromium/src/+/HEAD/extensions/common/api/runtime.json)
e [API sidePanel](https://developer.chrome.com/docs/extensions/reference/api/sidePanel).

## Verifica effettiva

- Test RED sulla richiesta persa quando la promessa di apertura non ritorna.
- Test RED sul contesto senza finestra, poi corretto con evento browser valido.
- 192 test dell'estensione passati, build TypeScript inclusa: assenza del pannello,
  URL/finestra errati, evento mancante, apertura tardiva, chiusura durante attesa,
  ticket obsoleto e cambio scheda/documento restano coperti.
- Controlli repository: uv sync, Ruff check/format e mypy passati; pytest
  **503 passed, 10 skipped, 259,67 s**. La suite Python precede l'ultima modifica
  esclusivamente TypeScript; i 192 test dell'estensione la seguono.
- V9: tutti i 69 file sigillati verificati per dimensione e SHA-256.
- Chrome **156.0.8078.48 arm64**, versione letta da `chrome://version`:
  Standard/Forest con immagine, link, pin e Stop; Pioneer/Reflection con pin,
  flip verso Fable e Stop; Modern/Oko con immagine, «Banned in Modern» e Stop.
  Capture off osservato dopo ogni prova. Nessuna cattura lasciata attiva.
- Brave **1.98.60 / Chromium 156.0.8078.48 arm64**, versione letta da
  `brave://version`: stesse tre prove superate nella V9 caricata dal proprietario.
  Forest con immagine e pin; Reflection riconosciuta, pin e flip verso Fable;
  Oko con «Banned in Modern». Ogni Stop mostra Capture off e rimuove l'anteprima.

Le tre prove usano video sintetici contenenti immagini di riferimento reali:
verificano integrazione, selettore e anteprime, non l'accuratezza tabletop.
Nessuna soglia è stata adattata alle tre carte.

## Stato installazione e lavoro residuo

Chrome e Brave: V9 `pkdgikfamgeldfamajjhapjkffggkhhg` attiva e verificata.
Il proprietario ha caricato V9 in Brave e richiesto esplicitamente la rimozione
di tutte le vecchie installazioni dai browser. Nove versioni precedenti/prove
sono state rimosse da Brave, verificando ogni ID: rimane un solo Scryframe.
I pacchetti esterni di ripristino sono conservati.

Chrome: dopo conferma del proprietario, rimosse le quattro vecchie installazioni
V7, V6, source proof e capture proof. Ogni ID è stato verificato assente dopo
la conferma di rimozione; ricerca Scryframe finale con una sola V9 attiva.
Screenshot privato `v9-chrome-clean-installations.png`. Le altre estensioni non
sono state modificate. I pacchetti esterni necessari al ripristino restano conservati.

Pacchetto privato: `/Users/yureeh/scryframe-research/maintenance-20261026/browser-format-popup-candidate-v9`.
Ricevuta e screenshot: `maintenance-20261026/v9-native-validation-20261027.json`
nella cartella di ricerca esterna. Modelli, banchi e baseline di ripristino
rimangono invariati. Il gate nativo SCF-144 è soddisfatto nell'ambito delle
tre pool e delle fixture private; non implica accuratezza tabletop né pubblicazione.
