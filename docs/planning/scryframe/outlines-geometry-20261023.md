# SCF-100 — geometria nativa e recupero del pannello, 2026-10-23

Incremento autorizzato dal proprietario dopo i primi contorni Chrome/Brave.
Non chiude SCF-100 e non modifica modelli, banco a 64, soglie, permessi o CSP.

## Prove effettive

Fixture privata esterna: `/Users/yureeh/scryframe-research/outlines-geometry-qa-20261023`.
Riutilizza soltanto il video silenzioso di otto secondi con il fotogramma Ghent già
esposto allo sviluppo. Puntatore programmato sul bersaglio noto M005; non è una
prova di hover umano, filmato dinamico o accuratezza indipendente. La fixture
calcola il puntatore attraverso contain/cover, senza modificare l'estensione.

| Caso | Chrome | Brave |
| --- | --- | --- |
| Ridimensionamento CSS e bande nere, 640×500 contain | Contorni allineati e carta attesa | Contorni allineati; stato di riconoscimento osservato |
| Ritaglio 640×500 cover | Contorni allineati e carta attesa | Contorni allineati e anteprima completa |
| Zoom pagina 110% | Contorni riallineati dopo invalidazione | Contorni riallineati e anteprima completa |
| Fullscreen del video con pannello aperto | Contorni visibili; transitorio di stato fallito | Contorni e anteprima completa dopo cambio geometria |
| Stop/close | Condivisione, pannello e contorni rimossi | Condivisione, pannello e contorni rimossi |

Questi sono casi della fixture su questo Mac, non una matrice completa di siti,
fullscreen del sistema operativo, monitor, trasformazioni o interazione reale.
Lo zoom delle pagine è stato ripristinato al 100%, le schede finali create per la
prova chiuse e il server loopback 8152/8153 terminato. Le altre schede sono preservate.
Durante il coordinamento Brave è cambiato su una scheda non di prova: il tentativo
è stato escluso e il fullscreen verificato successivamente su una nuova fixture.

## Continuità: due campioni limitati

La pagina campiona ogni 100 ms la presenza dell'host dei contorni. Non può leggere
lo Shadow DOM chiuso; questa misura non verifica ciascun box, identità o latenza.

| Campione Chrome | Durata | Host presente | Host assente | Massima assenza |
| --- | --- | --- | --- | --- |
| Riproduzione in loop, geometria iniziale fissa | 20.001 s | 16.900 s | 3.101 s | 0.901 s |
| Video fermo, cover e zoom 110%, geometria fissa | 20.002 s | 20.002 s | 0 s | 0 s |

Le invalidazioni al loop sono una possibile causa delle interruzioni: il confronto
non ne dimostra da solo la causalità e non certifica continuità in partite reali.
I campioni intermedi letterbox/cover hanno cambiato geometria prima del termine:
restano evidenza di transizione, esclusi da confronti a geometria fissa. Il limite
di freschezza resta due secondi; nessuna estensione artificiale della durata.

## Difetto riprodotto e correzione

Durante il passaggio fullscreen Chrome il pannello ha mostrato temporaneamente
Connection unavailable con Stop disabilitato, poi è tornato a uno stato valido.
`refresh()` cancellava la sessione locale a ogni risposta non valida/errore.
Questo impediva di richiedere Stop per una cattura già nota e permetteva al comando
close di considerare inesistente la sessione. Il controllo in background resta
comunque vincolato alla sessione esatta; nessuna nuova autorità viene concessa.

Correzione circoscritta a `src/panel.ts`: rimuovere la predizione, conservare la
sessione nota e Stop, disabilitare temporaneamente pausa e contorni, mostrare uno
stato fallito esplicito. La successiva risposta valida ripristina i controlli.
Quando non è mai stata ricevuta una sessione, resta necessario il pulsante toolbar.
La causa della lettura transitoria fallita e il recupero iniziale restano da indagare;
non si dichiara eliminato ogni transitorio fullscreen.

Regressioni in `tests/panel.test.mjs`: risposta nulla dopo una sessione valida,
Stop/close vincolato a quella sessione e ripristino dopo errore del canale.
Il nuovo controllo Stop è fallito prima del fix (true anziché false); dopo il fix
la suite completa passa. L'errore è forzato nei test, non tramite override nativo.

## Verifiche e build

- `npm test`: TypeScript/build e **155 test passati**.
- `uv sync --locked --all-packages --extra learning`: passato.
- Ruff check e format: passati, 270 file già formattati.
- mypy: passato, 115 sorgenti.
- pytest: **433 passati, 10 saltati**, 467.45 s; skip preesistenti.
- Un primo comando di modifica ha usato un percorso relativo al root nella directory
  dell'estensione: FileNotFoundError, nessuna modifica applicata. Il comando è stato
  corretto con percorso assoluto e build/test rieseguiti; nessun esito fallito è
  presentato come verde.

Log estensione `/tmp/scryframe-geometry-tests.log`, red test
`/tmp/scryframe-panel-stop-red.log`, pytest `/tmp/scryframe-geometry-python.log`.
Build sigillata esterna `browser-extension-geometry-reviewed-20261023`, release
invariata `ebf9277e1a5194ee`, 39 input upstream, distribuzione non approvata.
Rispetto alla precedente build installata cambia soltanto `panel.js`; manifest
hash aggiornato e tutti i file verificati. Backup dei due file sostituiti in
`browser-extension-before-stop-fix-20261023`. Chrome e Brave ricaricati dalla copia
normale `browser-extension-runtime-20261022`; nessun override di test installato.

## Cosa resta

SCF-100 rimane In Progress: selezione delle superfici visibili nelle pile,
continuità/latenza su movimento reale e ulteriori casi di scroll/ridimensionamento
finestra/player. Rettangoli del detector non sono quadrilateri precisi delle carte.
La lettura iniziale/transitoria del pannello va ancora diagnosticata; la correzione
consegnata preserva Stop quando la sessione è già nota. Nessuna revisione indipendente
del codice o pubblicazione Git in questo incremento.

Prossimo incremento: isolare le interruzioni di acquisizione/stato con eventi e tempi
misurati, quindi verificare la selezione nelle pile sull'intero insieme di sviluppo,
senza regole specifiche per una carta o scelta basata solo sulla confidenza.


## Priorità aggiornata dal proprietario

Il proprietario rinvia l'ottimizzazione delle interruzioni a SCF-110: il precedente
ordine di approfondire subito la continuità è superato. Il prototipo privato può
proseguire con selezione spaziale e catalogo; queste misure restano una limitazione
nota, non un difetto dichiarato risolto. Freschezza, isolamento della sorgente e
arresto rimangono requisiti attuali.
