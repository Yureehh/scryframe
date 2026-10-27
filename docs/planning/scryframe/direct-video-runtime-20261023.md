# SCF-100 — incremento A: video diretto nel runtime, 2026-10-23

Il proprietario ha approvato il [piano ordinato](implementation-plan-20261023.md)
e l'implementazione A senza contorni. Questo incremento è consegnato per revisione;
SCF-100 rimane In Progress, così come SCF-088. Nessun'altra storia viene chiusa.

## Implementazione

- `src/video-source.ts`: funzione autosufficiente serializzata da `executeScript`,
  eseguita nel mondo ISOLATED, scheda/documento esatti. Verifica video sotto il
  puntatore, viewport, geometria, readiness, seek, object-fit/position, bordi,
  padding e trasformazioni; nessun accesso attraverso iframe non autorizzati.
- `background.ts`: negozia acquisizione solo col runtime pronto e libero, limita
  a un fotogramma pendente e massimo 2 Hz. Controlla sessione/documento/geometria/
  sequenza dopo la lettura. Input malformato o lettura negata selezionano il ripiego
  tab per la stessa geometria; una nuova geometria può riprovare il percorso diretto.
- `messages.ts`: sorgente tab/video e messaggio interno `video-frame` strettamente
  validati. Nessun pixel/URL viene accettato dai messaggi della pagina/content script.
- `offscreen.ts`: decodifica PNG, verifica dimensioni effettive, costruisce VideoFrame,
  mappa il puntatore nelle coordinate sorgente ridimensionate e usa lo stesso
  RuntimeHost/worker CardVision. Un risultato vecchio non sopravvive a cambio
  puntatore/geometria, pausa, Stop o nuova sessione. Bitmap/fotogrammi vengono chiusi.
- `content.ts`: un cambio di elemento video forza una nuova generazione geometrica;
  il content script continua a inviare soltanto geometria.

PNG senza perdita entro 1920×1080 proporzionali, 8 MiB binari e 12 MiB di messaggio.
Il validatore controlla base64, firma PNG e IHDR prima del decoder; il decoder deve
confermare le dimensioni. Freschezza due secondi dall'acquisizione, incluso tempo
prima dell'arrivo all'offscreen. Anche lo stato di elaborazione smette di essere
mostrato quando scade; nessuna coda di frame viene accumulata.

La cattura della scheda resta attiva per geometria/ciclo di vita/ripiego. Non è
una dimostrazione di riduzione di CPU/memoria. Nessun contorno, permesso nuovo,
backend, upload, training o modifica delle soglie. Il ripiego automatico è sicuro
solo finché non ci sono contorni: B deve introdurre la sospensione esplicita quando
una sorgente con contorni fallisce.

## Artefatti privati e ripristino

Build finale riproducibile (sorgenti già compilati con `npm test`):

```bash
cd /Users/yureeh/dev/oracle_suite/apps/scryframe-extension
node build-private.mjs \
  /Users/yureeh/scryframe-research/cardvision \
  /Users/yureeh/scryframe-research/browser-live-inputs-20261022 \
  /Users/yureeh/scryframe-research/browser-extension-direct-a-complete-20261023
```

Il comando rifiuta un output esistente; per ripeterlo scegliere un nuovo percorso.
Upstream invariato `b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc`, release
`ebf9277e1a5194ee`, modelli Riftbound originali e banco 64 invariati. Il candidato
66 non è installato. `private-build.json` contiene hash/file/input/versioni e
`distributionApproved=false`.

La directory già installata `browser-extension-runtime-20261022` è aggiornata;
backup integrale prima della modifica: `browser-extension-before-direct-a-20261023`,
entrambi sotto `/Users/yureeh/scryframe-research`. Per rollback, fermare la sessione,
ripristinare i file dal backup e ricaricare l'estensione in entrambi i browser.
Nessuna identità/chiave o impostazione di permesso è cambiata.

## Evidenza e controlli

Fixture ed evidenze solo esterne:
`/Users/yureeh/scryframe-research/direct-video-runtime-qa-20261023`.
Stesso video silenzioso di sviluppo già trattenuto: otto secondi che ripetono il
frame Ghent 2400s, puntatore scriptato sul punto M005 già annotato. Non è una nuova
registrazione, un test cieco, un benchmark di accuratezza o una prova di hover umano.

Chrome e Brave hanno mostrato la sorgente `direct video` nel titolo diagnostico
dell'azione e l'immagine completa di Ugin's Labyrinth con link Scryfall. I file
`chrome-direct-match.*` e `brave-direct-match.*` documentano il percorso reale
acquisizione → detector → embedding → ricerca → anteprima con i modelli originali.

La fixture alternativa carica lo stesso video da un'altra origine loopback senza
CORS: entrambi i browser hanno riportato `tab capture`, senza aggirare il divieto
canvas. Brave ha mostrato il link alla carta riconosciuta; Chrome ha mostrato
elaborazione, senza una previsione accettata documentata in questa prova di ripiego.
Non viene dichiarata equivalenza di accuratezza/latency fra sorgenti. `*-fallback*`
registra gli esiti; Stop ha rimosso cattura e anteprima. La successiva correzione
sulla scadenza dello stato processing è coperta dai test e dalla build finale.
La build con questa protezione ha ripetuto il match diretto in Chrome e Brave
(`*-final-direct.*`) e lo Stop/close (`*-final-stopped.txt`). Un ultimo controllo
di regressione assicura anche che iniziare un nuovo frame non prolunghi la
freschezza della carta precedente; questa correzione finale è verificata
automaticamente, senza ripetere la matrice nativa.

- `npm test`: TypeScript strict/build e **143 test passati** (prima 129).
- Copertura aggiunta: envelope PNG ostili/eccessivi, geometria/taint/iframe,
  ridimensionamento, esecuzione autosufficiente, decoder con dimensioni discordanti,
  scadenza, binding/sessioni/sequence obsolete, pausa/Stop/geometria durante decode,
  ROI/coordinate del messaggio al worker nei test con runtime simulato, gate 2 Hz,
  singola acquisizione pendente e ripiego memorizzato.
- Locked `uv sync --all-packages --extra learning`, Ruff check/format e mypy passati.
  **433 pytest passati, 10 saltati** in 338.65 s, basetemp esclusivo
  `/tmp/scryframe-direct-a-pytest-20261023`. I salti dei decoder Pillow restano
  quelli intenzionali dell'ambiente leggero. Dopo l'ultima modifica limitata alla
  freschezza TypeScript è stata ripetuta la suite estensione, ancora 143/143.
- Board: 90 ID unici, link delle storie validi, dipendenze esistenti e grafo aciclico;
  conteggi invariati: 36 Done, 2 In Progress, 52 Backlog.

Due comandi iniziali usavano un percorso relativo con prefisso del repository da
un working directory già nel sottoprogetto: creazione test/modifica titolo fallite
con FileNotFoundError/no such file. Ripetuti con percorsi corretti; nessun file
parziale o test fallito nascosto. Brave è stato lasciato indisturbato quando il
proprietario ha cambiato scheda; il controllo finale è ripreso dopo il suo consenso.

## Limiti e prossimo incremento

La prova end-to-end è su un solo frame di sviluppo conosciuto. Prestazioni a 1080p
rumoroso, memoria prolungata, piattaforme reali, video in iframe, trasformazioni e
matrice zoom/fullscreen non sono certificati da questo incremento. Un'acquisizione
che supera il budget o viene superata da una nuova sequenza può essere scartata;
servono misure prima di ottimizzarla. Il ripiego Chrome non ha un match dimostrato
in questa sessione. Nessuna pretesa di sicurezza assoluta.

Prossimo incremento B: restituire dal worker rilevazioni limitate e fresche,
conversioni geometriche verificate, contorni solo su sorgente diretta, comando
accessibile nella barra e rimozione/sospensione sicura dopo invalidazione. Conservare
l'astensione sulle sovrapposizioni ambigue: non è recupero generale dei confini.


## Chiusura della sessione di prova

Chrome ha ricaricato anche la correzione finale contro l'estensione della vecchia
anteprima (`chrome-complete-reloaded.txt`). In Brave la ripetizione del match e
Stop sono riusciti; l'ulteriore reload dopo questa sola correzione TTL è rimasto
non eseguito perché il proprietario usava altre schede. Nessuna interazione è
proseguita su quelle schede. La correzione è nel build installato su disco e nei
143 test; il suo ultimo reload nativo Brave non viene dichiarato verificato.

Tutte le sessioni di cattura sono state fermate e le schede fixture create dal
agente sono state chiuse. I server loopback 8130/8131 sono terminati.
`verification.json` registra hash dei sorgenti, evidenze e distinzione fra prove
native e ultima verifica automatica. Modelli, annotazioni originali, banco 64/66
e seconda registrazione riservata sono invariati. Nessuna immagine di riferimento
è stata acquisita; screenshot e video QA restano privati fuori Git.
