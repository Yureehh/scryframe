# SCF-108/118 — seguito della matrice nativa

Build privata invariata, release `932fe4bf31d4c9e7`; tutti i 74 sigilli verificati.
Nessuna integrazione artwork, nuova soglia, acquisizione di riferimenti, modifica
applicativa o pubblicazione. Il [pilota geometrico](artwork-geometry-results-20261029.md)
resta separato. Stati della board invariati.

## Twitch live, Chrome

aspiringspike è offline in questa prova. Dalla categoria Magic è stata scelta
therealkilladub, live Standard Event, con Standard nel popup. Scheda dedicata,
audio silenziato, nessuna interazione con account o chat.

| Controllo | Esito osservato | Limite |
| --- | --- | --- |
| Primo Start | Page changed or capture unavailable | Nessun log di stadio; causa non isolata |
| Secondo Start sulla stessa pagina | Sessione avviata, modelli pronti, sorgente direct video e contorni | Non prova che il primo errore sia risolto |
| Puntamento Arena compatta | Card not identified | Nessuna nuova diagnosi del crop o identità corretta |
| Pausa | Paused, Resume recognition selezionato, cattura ancora accesa dichiarata | Solo questa sessione/browser |
| Ripresa | Pause recognition non selezionato, Move over a card | Non implica identità riconosciuta |
| Stop | Capture off e titolo toolbar stopped | Pannello e scheda di prova poi chiusi |

I movimenti nativi iniziali finiscono fuori dal video o sullo sfondo: non contano
come mancate letture di carte. I successivi mostrano puntamento diretto e Unknown;
senza traccia crop/punteggio non si attribuisce la causa dal solo messaggio.
Nessun ingresso QA installato per questa prova.

## Catalogo: evitare una falsa diagnosi

Meticulous Archive, Riverpyre Verge, Aven Interrupter, Pinnacle Starcage,
The Theorist, Jace Beleren e Skycoach Conductor sono nel catalogo Standard
installato. L'ultima è **Skycoach Conductor // All Aboard**: la verifica preliminare
per nome esatto la indicava assente, ma era un errore del controllo, corretto
prima di proporre modifiche. Il bulk esistente conferma l'identità combinata;
nessun download eseguito.

Nessuna delle sei identità è nel pilota artwork da 500. Installarlo non
risolverebbe da solo questa live. La presenza nel catalogo full-card non certifica
che il suo artwork e ritaglio vengano riconosciuti.

## Brave e verifiche offline

Brave risulta in esecuzione, ma due letture AX e una richiesta di screenshot
terminano in timeout. Nessuna cattura, modifica o riavvio Brave in questo seguito.
Non si deduce che il Mac sia bloccato: Chrome risponde. La precedente conferma
Reload Brave resta valida come caricamento, non come nuovo pass live.

`npm test` rieseguito nella cartella estensione: TypeScript strict/build e
**219 test passati, zero fallimenti**, 7.292,95 ms per la suite Node. Nessuna
nuova modifica applicativa: suite Python completa non ripetuta senza necessità.
Nessun risultato utente inventato e nessuna storia spostata a Done.

## Evidenze private e lavoro residuo

Directory `/Users/yureeh/scryframe-research/native-matrix-20261030`:
`verification.json`, `extension-tests.log`, `chrome-start-errors.txt`,
`chrome-arena-stop.png`, `arena-catalog-presence-v2.json`,
`skycoach-source-review.json`. La verifica preliminare per nome esatto è conservata
ma esplicitamente superata. Nessun video o corpus di fotogrammi salvato.

Restano: causa riproducibile dell'avvio intermittente, identità corrette su Arena,
prova live Brave e celle YouTube/iframe non coperte dalla build corrente. Le prove
del proprietario SCF-105/120 restano distinte dai controlli tecnici SCF-118.
L'accettazione del pilota e l'eventuale promozione artwork sono gate separati;
nessuna modifica del modello segue automaticamente da questi controlli.

Preparato il [confronto con negativi più vari](artwork-negative-gate-20261030.md):
318 punti revisionati, 80 frame esistenti con hash verificati, nessun download.
È una proposta di nuovo budget, non un esperimento già eseguito o una promozione.

## Seguito: Start temporizzato e due identità su Twitch VOD

Chrome effettivamente in esecuzione: **156.0.8078.48**, macOS **26.7.1 (25G241)**,
letti da `chrome://version`. Il bundle installato riporta invece 156.0.8078.74:
non viene usato per attribuire queste prove a una versione non ancora in esecuzione.
Nessun riavvio; versione Brave in esecuzione non nuovamente verificata.

Nessuna modifica applicativa dopo le prove sopra. La console del service worker
si apre, ma paste/Return non producono messaggi o esecuzione osservabile. Chiusa
senza strumentare la build; nessuna causa viene dedotta da una console vuota.

Un'ipotesi verificata era la perdita del ticket in memoria durante la sospensione
del worker: Chrome [documenta l'inattività e la perdita delle variabili globali](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle).
Le prove non la confermano:

- Primo tentativo con attesa: il click arriva oltre i 60 secondi. È un ticket
  scaduto, non prova di un difetto di sospensione.
- Un avvio a 44 secondi riesce, ma il pannello era già aperto e poteva tenere
  attivo il worker con i suoi aggiornamenti: controllo limitato.
- Prova unica senza ritardi fra misura e click, pannello e inspector chiusi:
  **Start a 36.290 ms riuscito**. Non si è osservata direttamente una terminazione
  del worker, quindi non si dichiara risolto né provato quel difetto.
- Selezione Modern e Start in una sequenza unica: **3.436 ms**, avvio riuscito.
  I ritardi dei comandi automatici possono far scadere il ticket: distinguere
  questi tentativi dagli errori di avvio di un utente ordinario.

Nel VOD pubblico aspiringspike `2913929608`, selezionato per visione tecnica,
la posizione iniziale 1h30 mostra una rassegna di carte, non una partita: nessun
pass MTGO da quella scena. Navigando a 2h20 la sessione si arresta correttamente
(Capture off e badge stopped); il nuovo avvio Modern riesce.

**Due identità verificate visivamente nella mano MTGO:** Ygra, Eater of All e
Phyrexian Tower. Carta sotto il puntatore, immagine completa e link Scryfall
corrispondono nelle rispettive prove UI. Un tentativo mirava alla posizione
precedente di Buried Alive: la mano era cambiata e lì si trovava Phyrexian Tower,
correttamente mostrata. Non si presenta come Buried Alive riconosciuta né come
carta vicina selezionata erroneamente.

I comandi nativi possono cambiare Play/Pause. Un primo tentativo di pausa non
aveva fermato il video; il risultato successivamente scomparso non certifica
stabilità o un errore su fotogramma fisso. Il controllo Play è verificato nella
prova di Phyrexian Tower. Il pin mantiene quella carta quando il puntatore passa
nel pannello; poi unpin e Stop eseguiti. Pannello e scheda di prova chiusi.

Nessun download di video, corpus di frame, etichetta di ricerca o nuovo input di
training. Le immagini UI sono prove private del flusso, non un dataset. Nessun
pass live, Arena o Brave viene dedotto da queste due letture in un VOD.

Ricevuta `native-matrix-20261030/vod-and-start-verification.json`, prove UI
`chrome-mtgo-vod-ygra-confirmed.png` e `chrome-mtgo-vod-second-card.png`;
`chrome-mtgo-vod-pin.txt`, `popup-idle-one-call.json`, `popup-modern-fast-start.json`.
Le osservazioni preliminari con nomi file Ygra ma senza anteprima confermata sono
superate: usare soltanto i file confirmed e la ricevuta. Verificati nuovamente i
74 sigilli della build installata, nessuna modifica a modelli, soglie o permessi.
Il confronto artwork con 318 negativi resta in attesa di approvazione.

## Seguito: YouTube e pagina interna non supportata

Stessa release `932fe4bf31d4c9e7`, 74 file nuovamente verificati, nessuna modifica
applicativa. In Chrome 156.0.8078.48, video pubblico Aspiringspike
`zTSizIYZDkw`, posizione iniziale 1800 s, formato Modern: Start riesce in una
sequenza di 1.312 ms. Audio silenziato soltanto sulla scheda di prova.

I primi click dell'automazione non mantengono un puntamento valido: messaggi
outside/unavailable, senza anteprima. Non contano come fallimenti del modello.
Un breve drag all'interno del video produce un campione direct video e mostra
**Thought-Knot Seer nella mano MTGO**, coerente visivamente con la carta sotto
il puntatore. Immagine completa e link Scryfall presenti. Nessun ingresso QA,
download di video o nuova annotazione di ricerca.

Stop verificato: Capture off e titolo toolbar stopped. Pannello e scheda di
prova chiusi. Sulla pagina interna `chrome://extensions`, il popup mantiene Start
disabilitato e indica Open a video page to use Scryframe: nessuna cattura avviata.
Il successivo tentativo Brave restituisce ancora timeout prima di interagire.
Non si riavvia il browser e non si dichiara un nuovo pass Brave.

Ricevuta `native-matrix-20261030/youtube-verification.json`, prove
`chrome-youtube-thought-knot-seer.png`, `chrome-youtube-thought-knot-seer.txt`,
`chrome-restricted-page.txt`. È una prova di percorso su un video/una carta,
non una metrica, una promessa di latenza o compatibilità universale YouTube.
Le storie restano aperte: Arena, Brave live e feedback del proprietario non sono
completati. Il nuovo budget artwork, la condivisione agli amici e la pubblicazione
non vengono autorizzati dalle continuazioni automatiche del goal.
