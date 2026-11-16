# SCF-118 — regressione tecnica privata, 1 novembre 2026

Accettazione del proprietario registrata dopo la richiesta di chiudere le consegne
complete e proseguire: ambito tecnico privato accettato, limiti sotto conservati.
Nessuna nuova prova browser è dedotta dall'atto di chiusura.

## Ambito e risultato

Consegna tecnica separata dalle prove manuali SCF-105/108/120, come richiesto dal
proprietario. Arena esclusa dalla v1. Rapidità attuale accettata; profilazione
completa SCF-110 rinviata. Nessuna nuova soglia, modello, permesso o pubblicazione.
La matrice è delimitata alle prove sotto: non certifica siti/browser universali.

Build privata 1.0.0, dieci pool. Stesso percorso installato in Chrome QA e Brave,
123 file sigillati; cambiano soltanto background.js, popup.js e popup-protocol.js.
Tutti gli asset e il manifest sono byte-identici al controllo. Ripristino conservato
in `release-readiness-20261101-v1/rollback-installed`. Receipt finale SHA-256:
`940d5c9c3ea4282d7f48158392cb2367e992dd3858600da95d7860f6d94db347`.

Versioni lette dalle pagine interne dei browser realmente in esecuzione:
Chrome **156.0.8078.74**; Brave **1.98.60 / Chromium 156.0.8078.48**;
macOS **26.7.1 (25G241)**, arm64. Nessuna prova Windows dedotta da queste versioni.

## Difetto riprodotto e correzione

Il popup originale preparava un nonce monouso con scadenza a 60 secondi, ma non
conosceva né mostrava quella scadenza. Start rimaneva abilitato. La prova nativa
Chrome a **87.800 ms** restituisce pagina cambiata/cattura non disponibile, senza
avviare una cattura. Un avvio precedente a 26.912 ms riesce. Le osservazioni
storiche oltre i 60 secondi sono coerenti; da sole non spiegano ogni errore passato.

Correzione minima del percorso esistente:

- la risposta di preparazione include scadenza, finestra e documento, validati;
- solo mentre il popup esiste, rinnovo della preparazione ogni 20 secondi;
- stesso tab/finestra/documento dell'apertura iniziale, formato scelto conservato;
- durante il rinnovo Start è disabilitato; nessuna richiesta di cattura;
- avvio e chiusura cancellano il timer; un fallimento non genera retry infiniti;
- se un timer è stato ritardato oltre la scadenza, il click prepara nuovamente ma
  non avvia automaticamente: serve un nuovo gesto Start;
- il background mantiene scadenza 60 s, nonce monouso, revisione, documento,
  contesto esatto del pannello e controlli prima della cattura. Nessuno storage
  aggiunto, nessun token persistente o messaggio dal mondo JavaScript della pagina.

Il test di rinnovo fallisce sul vecchio comportamento (una preparazione invece di
quattro); dopo la correzione passano rinnovo, selezione conservata, timer ritardato,
cambio tab/finestra/documento, chiusura con risposta pendente e errori. I test
background continuano a rifiutare nonce scaduti, riuso e contesti non autorizzati.
La sospensione del worker non è stata osservata direttamente: non viene dichiarata
causa provata degli altri episodi storici, né si promette assenza di ogni errore.

Prove native dopo il fix, pannello/inspector chiusi all'apertura del popup:
**112.119 ms in Chrome** e **83.929 ms in Brave**, entrambe avviate correttamente.
Le prove intermedie intorno a 55 s non sono presentate come prove oltre scadenza.

## Matrice effettiva

| Caso | Chrome QA | Brave | Interpretazione |
| --- | --- | --- | --- |
| Reload build corretta | Pass | Pass | Stessa installazione 1.0.0, nessun nuovo permesso |
| Popup aperto oltre 60 s → Start | Pass, 112.119 ms | Pass, 83.929 ms | Verifica nativa della correzione, non solo mock |
| Player locale, immagine/link Forest | Pass | Pass | Inferenza reale, non semplice presenza di box |
| Pausa/ripresa e Stop locale | Pass | Pass | Pausa dichiara cattura accesa; Stop conferma Capture off |
| Stop durante caricamento | Pass in questa sessione | Test deterministici; Stop locale osservato | Nessuna certificazione nativa di ogni race |
| Navigazione | Cattura chiusa andando a chrome://version | Pagine cambiate solo dopo Stop | I test coprono navigazione/risultati obsoleti nei due ruoli |
| Pagina interna non supportata | Start disabilitato | Start disabilitato | Messaggio comprensibile, nessun aggiramento |
| Twitch VOD MTGO | Evidenza conservata del 30 ottobre, stesso percorso inference | Nuova prova: Ygra visibile, poi Buried Alive con immagine/link/pin, Stop | Puntamenti e istanti diversi; non due nomi per la stessa carta |
| YouTube VOD MTGO | Evidenza conservata Thought-Knot Seer del 30 ottobre | Nuova prova Thought-Knot Seer, immagine/link e Stop; modalità cinema, zoom sito preesistente 90% | Tentativi iniziali sullo sfondo/layout variato esclusi dai fallimenti ML |
| Twitch live | Avvio, direct video, astensione e Stop | Avvio, direct video, astensione e Stop | bazaarcoverage in pausa “Round 11 starting soon”; nessuna carta corretta dichiarata |
| Zoom/fullscreen/contain/cover | Prove geometriche precedenti conservate | Prove geometriche precedenti conservate | Rendering/coordinate non modificati dal fix; non tutta la matrice siti ritestata |
| Player HTML5 personalizzato | Fixture locale verificata | Fixture locale verificata | Non certifica ogni player di terzi |
| Hover dentro iframe | Non supportato | Non supportato | Guardie e prova sorgente cross-origin conservate; nessun nuovo host grant |
| WebGPU indisponibile / WASM | Prova nativa precedente + test correnti | Prova nativa precedente + test correnti | Nessuna ripetizione forzata dei backend invariati |
| Asset mancanti/corrotti, sessione vecchia, Stop in volo | Test deterministici passati | Stessa implementazione e test | Nessun test hardware-failure nativo inventato |
| YouTube live | Non provato in questo lotto | Non provato in questo lotto | Nessuna compatibilità live universale pubblicizzata |
| DRM, revoca browser o guasto dispositivo reale | Non provocato | Non provocato | Stato non supportato/errore previsto; controlli automatici distinti dai pass nativi |
| Windows / Firefox / Safari | Non provato | Non applicabile a questa build | Port e OS separati nel backlog |

Sul VOD Twitch il primo click dell'automazione può cambiare Play/Pause e non
mantenere subito l'hover. Le successive osservazioni sono basate sulla carta
visibile: Buried Alive non viene descritta come Ygra. Il pin viene confermato
Unpin/pressed. La sola stringa AX “Unable to play media” non è un errore quando
il video è visibilmente riprodotto. Le osservazioni fuori bersaglio non diventano
errori del modello e le anteprime scadute non diventano screenshot confermati.

Fonti delle prove riutilizzate: [matrice precedente](native-matrix-followup-20261030.md),
[geometria](outlines-geometry-20261023.md),
[recupero runtime](runtime-recovery-20261022.md),
[prova di isolamento](outline-source-proof-20261023.md).
Nessun claim di accuratezza finale o prova tabletop live utile da una pausa torneo.
Quelle verifiche rimangono nelle tre storie manuali esplicitamente aperte.

## Archivio di revisione aggiornato

Il vecchio archiviatore rifiutava questa build: accettava solo Modern/Standard/
Pioneer e massimo 512 MiB, mentre il pacchetto attuale occupa **766.511.006 byte**.
La whitelist usa ora i formati già esistenti del catalogo e il tetto finito è
**1 GiB**. Nessuna modifica ai limiti dei singoli asset o ai protocolli browser.
Test RED→GREEN sui dieci ID di release e sul limite esatto/oltre limite; invariati
hash, percorsi vietati, symlink, esclusione di file extra e output esclusivo.

Due ZIP costruiti dallo stesso input verificato risultano identici:
**361.684.828 byte**, 124 membri, SHA-256
`481ee60cfce0590fd160fa14574cba855aed857a11f4c0548e454dfe8e0bb3d2`.
`private-build.json` escluso, `build-info.json` senza percorsi /Users/,
`distributionApproved: false`. Il receipt non viene trasformato in autorizzazione
alla condivisione. [Dossier e gate successivi](release-gates-preparation-20261101.md).

## Verifiche e ripristino

`npm test`: TypeScript strict/build e **234 test passati**. uv sync locked, Ruff
check/format e mypy passati. Test archivio **13 passati**. Un primo pytest root
prima della modifica dell'archiviatore: **531 passati, 10 saltati**. La successiva
suite ha una collisione con un output Pokémon preesistente (`runner-cli-pytest-final-...`),
non un difetto Scryframe: 532 passati, uno fallito su FileExistsError. Non cancellato
l'output e non modificato Pokémon; nuova esecuzione con nome basetemp univoco.
Il nuovo giro completo con destinazione univoca passa: **533 test passati, 10 saltati**,
257,58 s. La collisione non è stata nascosta cancellando output o modificando il test.

Evidenze private in `/Users/yureeh/scryframe-research/release-readiness-20261101-v1`:
receipt installazione/ripristino, prove popup prima/dopo, screenshot Chrome locale,
Brave Twitch/YouTube, risultati/log dei test e ricevute ZIP. La prima ricevuta AX
Ygra presa dopo la scadenza non contiene un'anteprima: usare la successiva prova
pinned di Buried Alive e quella YouTube, non inventare un pass da quel file.

Tutte le catture confermate spente prima della chiusura; chiuse solo le schede e i
pannelli creati per le prove, server 8167 arrestato. Dopo la chiusura dell'unica
finestra QA Chrome il tool restituisce noWindowsAvailable: non è un fallimento di
Stop, già osservato Capture off prima della chiusura. Nessun riavvio, nuovo dato
riservato, cambiamento delle soglie, training, Git push o pubblicazione.

La consegna può essere revisionata nel suo ambito tecnico, con skip espliciti.
Solo l'accettazione del proprietario la porta a Done. Restano aperti il feedback
manuale 105/108/120 e le autorizzazioni concrete 121/051/122; non si promettono
letture in ogni live, un port Windows o assenza assoluta di difetti.
