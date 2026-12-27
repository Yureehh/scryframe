# Scryframe — pagina, teaser e costi di acquisizione

17 novembre 2026. Il proprietario riavvia SCF-114/060/149, approva una pagina
statica senza dipendenze e conferma il permesso promozionale per il Paupergeddon
indicato. Nessun invio allo store o pubblicazione del video è autorizzato da questo lotto.

## SCF-060: presentazione concreta, senza un nuovo sito comune

[Pagina e istruzioni](../../../apps/web/projects/scryframe/README.md): HTML/CSS,
font e logo esistenti, installazione reale 1.0.2, controlli, limiti, supporto,
privacy, Ko-fi e indice delle evidenze Lyceum. Non ci sono dati inventati,
dashboard simulati, nuovi servizi o dipendenze dell'estensione dalla pagina.

Entrambi i diagrammi Bento già accettati sono incorporati come immagini
light/dark, con collegamenti ai sorgenti draw.io. Nessuna geometria del diagramma
è stata modificata. Il testo distingue la baseline disegnata 1.0.1 dall'aggiunta
di recupero inclinato della 1.0.2.

Verificati tutti i collegamenti/asset HTML locali, logo/font/diagrammi caricati
nel browser, layout osservato a 735 px e iframe reale a 390 px, senza overflow
orizzontale (clientWidth = scrollWidth). Il primo tentativo di override della
viewport non cambiava la larghezza effettiva: non è stato contato come prova mobile.
Il teaser locale è opzionale: senza il file esterno, restano messaggio e link
all'esempio originale. Nessun autoplay o media remoto incorporato.

Limiti: pagina locale, non deployata; i link Markdown aprono i documenti del
repository, non una nuova UI Lyceum. Il futuro sito comune dovrà conservare o
rimappare i percorsi degli asset. È il perimetro statico approvato, non Next.js.

## SCF-149: teaser tabletop breve

Prodotti MP4 e GIF di **12 secondi a velocità originale**, senza audio/musica,
chat, webcam o nomi del player broadcast. Tre didascalie spiegano scelta formato,
hover e anteprima. Il campo proviene da
<https://www.youtube.com/watch?v=EuZlxIa26AI>, sezione richiesta 6:31:00–6:31:12.
Il proprietario conferma il permesso promozionale: è una dichiarazione del
proprietario, non una verifica legale indipendente.

È un **teaser illustrativo**, non una registrazione della UI né una misura dei
tempi di risposta. Il tentativo QuickTime non ha aperto i controlli di registrazione;
Screenshot.app è andato in timeout. Non sono state fabbricate anteprime per
sostituire una registrazione mancante. La richiesta più recente propone una GIF
semplice; l'accettazione di questo formato ridotto resta al proprietario.

File esterni a Git, sotto `/Users/yureeh/scryframe-research/final-batch-20261117/`:

| File | Dimensione | SHA-256 |
| --- | ---: | --- |
| `scryframe-tabletop-teaser.mp4` | 833.820 byte | `7f2df6df7bce38b661d529d18ac5332c4c99b14c6c96415eab9e62d7fec1f068` |
| `scryframe-tabletop-teaser.gif` | 6.119.767 byte | `cddf03e76290017f0f2aee34716d905f2e46f3b4d11a4028c5cb0bfdb26ab531` |

Provenienza e ricetta: `teaser-provenance.json`, `teaser.filter` e file di testo
nella stessa cartella. Il sorgente video scaricato è 955.157 byte, entro il limite
operativo di 64 MiB e la riserva di 8 GiB (39 GiB osservati). Nessun nuovo artwork
di riferimento, modello o dataset acquisito. Il GIF usa 8 fps, senza accelerazione;
il MP4 è 960×800, H.264/yuv420p. Il media non è stato caricato pubblicamente.

## SCF-114: confronto con l'API effettiva

Conservato il primo esperimento `getDisplayMedia` come controllo esplorativo,
**non** come prova del trasporto dell'estensione. La consegna usa invece una
build QA temporanea in Chrome con `chrome.tabCapture.getMediaStreamId` consumato
nel documento offscreen. Riutilizza il `freshFrame` compilato dalla produzione,
`captureVideoSource`, `RuntimeHost`, worker e asset invariati. Il test parte solo
con un gesto esplicito sulla fixture localhost esatta; nessun host aggiuntivo.

Otto coppie alternate, prime due escluse; una sola analisi in corso, richieste
distanziate di 500 ms, limite totale 60 secondi. Stesso fotogramma tabletop
1280×720 in pausa, puntatore normalizzato, banco Pauper da 23.928 riferimenti,
WebGPU detector/recognizer e soglie 0,70/0,05. La cattura scheda è vincolata alla
viewport CSS 1470×802 come nel percorso di produzione.

| Mediana, 6 campioni per sorgente dopo warm-up | Video diretto | Scheda |
| --- | ---: | ---: |
| Decodifica PNG / lettura frame offscreen | 24,9 ms | 1,1 ms |
| Inferenza e recuperi del worker | 59,9 ms | 254,9 ms |
| Totale richiesta background → risposta | 156,6 ms | 257,3 ms |

Le mediane delle componenti non vanno sommate come se appartenessero allo stesso
campione. Il totale include messaggi e, per il diretto, acquisizione/PNG via
script isolato. Sono misure Chrome su questa fixture, non hover→immagine,
prestazioni Brave/Windows, percentili di sessioni lunghe o promessa per ogni sito.

Tutte le 16 risposte concordano su `Mage Hunters' Onslaught`. Il bersaglio aveva
un'etichetta esplorativa Candy Trail non confermata; il controllo su PNG restituisce
invece Lembas. La verità non è stata rietichettata sulla base del modello. È una
**segnalazione di possibile falso riconoscimento**, non 16 successi corretti.
La concordanza vale solo fra i due percorsi della stessa prova. Seguito in
SCF-123: verificare identità e differenze dei pixel/crop fra video e PNG, senza
abbassare le soglie o correggere silenziosamente le annotazioni.

Decisione: mantenere video diretto dove accessibile per isolamento dei pixel e
contorni sicuri, con cattura scheda dove già supportata senza contorni. Non
sostituire la sorgente soltanto sulla base del costo di lettura del frame.
Restano valide le precedenti prove di taint/CORS, geometria e fallback; non è
stata ripetuta un'intera matrice browser. La cattura QA è terminata e la sua
installazione è stata rimossa; build quotidiana e schede del proprietario ripristinate.

Le prime prove dell'harness hanno fallito per viewport cambiata dalla barra di
condivisione e video parzialmente fuori vista: corretto il campionamento della
geometria della fixture, senza cambiare i controlli di produzione. Un altro
tentativo QA non esponeva la ricevuta perché rifiutava anche la propria pagina
extension-tab; corretta solo la diagnostica, mantenendo ID e URL esatti. Nessuno
di questi tentativi falliti è contato come confronto riuscito.

Ricevuta completa: `capture-extension-comparison.json`. Harness, manifesto e
fonti riutilizzate restano nella cartella privata del lotto per riproduzione;
non vengono distribuiti come una seconda estensione del prodotto.

## Miglioramento di latenza mantenuto

Una sola modifica nel runtime: la conversione base64→byte usa un ciclo diretto
invece di una callback per ogni byte. Formato PNG, dimensioni, byte, validazione,
freschezza, una sola elaborazione, messaggi, Stop e selezione non cambiano.

Sul PNG esistente da 2.485.200 byte: 24 coppie alternate, prime quattro escluse.
Nel browser Chromium del controllo, conversione mediana **96,8 → 5,7 ms**;
in Node **109,8 → 3,5 ms**. Ogni byte è uguale; tutti i PNG browser sono stati
decodificati a 1920×1080 e rilasciati. Non è una misura dell'intera anteprima.

Verificata l'identità SHA-256 del worker e di tutti i 70 asset di runtime fra
controllo e build ottimizzata. I modelli, banchi, dettagli e soglie restano identici;
nessun miglioramento di accuratezza viene dedotto dalla riduzione della latenza.
Build privata `browser-optimized` installata il 18 novembre in Chrome e Brave;
nessuna pubblicazione. Versione numerica 1.0.2, distinta dal binario dello store.

## Verifiche

- `npm test`: build TypeScript strict e **263 test passati**.
- `uv sync --locked --all-packages --extra learning`: passato.
- Ruff check e format check: passati.
- mypy: passato.
- pytest: **539 passati, 10 saltati**, 275 secondi.
- Collegamenti/asset pagina, immagini caricate, layout 390/735 px: verificati.
- Confronto byte del worker e 70 asset: passato.

## Tentativo di migliorare il riconoscimento: respinto

Provato separatamente un candidato che confronta sempre tutte e quattro le
orientazioni, invece di provare le rotazioni soltanto dopo il rifiuto dell'upright.
Stessi modelli, banchi, tau e margine; checkout upstream intatto. Non integrato
nel codice del prodotto o nelle installazioni quotidiane.

**44 punti per braccio, 88 analisi:** 43 punti di sviluppo esistenti fra screenshot
tabletop, MTGO e fotogramma originale, più un bersaglio a bassa risoluzione con
identità lasciata non verificata. Negativi inclusi; registrazione riservata chiusa.
Nessun esito/nome cambiato; mediana descrittiva **108,8 → 140,9 ms**. Non è una
campagna statistica e non include warm-up controllato fra tutti i casi: è
sufficiente per non mantenere un tentativo senza alcun recupero osservato.

Decisione: **scartato**. Vexing Bauble, Springleaf Drum e altri bersagli difficili
restano irrisolti; nessuna promessa di riconoscimento perfetto. Il miglioramento
consegnato riguarda i costi della decodifica, non un aumento dimostrato di accuratezza.
Ricetta `rotation-probe-build.mjs` e ricevuta `rotation-comparison.json` private.

## Stato di consegna

SCF-060/114 consegnate per revisione nei perimetri descritti. SCF-149 consegna la
GIF/MP4 illustrativa richiesta, con il limite esplicito rispetto al trailer della
UI originariamente previsto. Il proprietario può accettare questo perimetro
ridotto oppure mantenere aperta la registrazione dell'interazione reale.
Nessuna storia passa Done senza la sua accettazione.

Rimangono invariati store 1.0.2, permessi, soglie e dati storici. Le build quotidiane
private Chrome/Brave includono ora la conversione PNG ottimizzata. Nessun push,
nuova release pubblica, pubblicazione video o invio allo store eseguito.


## Ripresa e verifiche del 18 novembre

Installazione privata ottimizzata attiva in Chrome (profilo Juri) e Brave, ID
`cjdmohhmfbadoecfpjjifmjjibnhchfh`. Vecchia generazione
`dmeniglbdggmeeckedecajnlbjpflphl` conservata disattivata per il ripristino.
Verificati i 127 file sigillati della candidata. In entrambi i browser osservati
immagine completa di Cryogen Relic, link Scryfall, pin e Stop nelle prove del lotto.
Catture terminate; chiuse soltanto le schede di prova. Lo store non è stato modificato.
Ricevuta privata: `native-promotion-20261118.json`.

Due avvii Chrome sulla fixture in pausa avevano fallito con errore recuperabile;
il video in riproduzione ha permesso la prova. La causa non è stata stabilita: non
è una garanzia che basti avviare il video su ogni player. Seguito in SCF-123.
Nella ripresa pomeridiana il video ritagliato senza controlli non ha prodotto
un'anteprima; la fixture originale ha poi mostrato Cryogen Relic nell'albero
accessibile. La cattura immagine successiva mostrava già lo stato vuoto, seguito
da un cambio geometria: questi screenshot non costituiscono una demo UI riuscita
né una misura hover→immagine. Non vengono montati come un successo artificiale.
Stop e chiusura sono stati riconfermati.

La prova di registrazione per passaggi non ha quindi sostituito il teaser
illustrativo: SCF-149 mantiene il limite dichiarato e richiede revisione del
perimetro ridotto. La copia temporanea del codice pubblico preparata per questa
prova non è mai stata installata ed è stata eliminata dopo verifica del suo
inventario; ZIP originale e ricevuta conservati.

Pagina locale verificata anche con media assente e poi ripristinato. Anteprima
salvata in `page-review.jpg`. La condivisione dei soli asset immutabili e identici
fra build privata e controllo ha liberato circa 703 MiB osservati, senza rimuovere
ricerca, annotazioni o ripristino (`candidate-asset-reuse.json`).


## Sostituzione del teaser dopo il feedback del proprietario

Il primo teaser non mostrava l'estensione. Consegnata ora una demo effettiva di
dieci secondi con le catture reali hover/loading, immagine completa Cryogen Relic
e Stop. Montaggio per passaggi con stacchi, non registrazione continua né misura
hover→immagine. Nessuna anteprima fabbricata; fonte, crop, hash e ricetta nella
ricevuta privata `ui-demo-provenance.json`. La build privata è distinta dallo store.

Risolto anche il player vuoto nel browser della chat: WebM VP9 preferito, MP4 come
alternativa; metadati H.264 caricati in precedenza non garantivano immagini visibili.
Rimosso il pulsante supplementare su richiesta, conservati i controlli standard.
La pagina locale presenta la nuova demo; il vecchio teaser e la cronologia delle
prove fallite restano conservati. SCF-149 rimane In Review fino all'accettazione.
