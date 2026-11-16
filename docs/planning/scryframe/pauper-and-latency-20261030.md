# Pauper e reattività — consegna del 30 ottobre 2026

Seguito del 31 ottobre: [acquisizione ripresa, banco completo verificato e artwork
eliminati](pauper-bank-20261030.md). La sezione di acquisizione sotto conserva la
prima consegna fermata dal 403; non è lo stato finale del job.

Il proprietario autorizza Pauper, prova breve della build e riduzione della latenza
UX. Questo incremento riguarda SCF-145, SCF-110 e le prove di SCF-118/120. Nessuna
nuova soglia, training, pubblicazione o accettazione automatica delle storie.

## Pauper: manifest approvato, acquisizione fermata dal CDN

Riutilizzato `strixia_scryframe.inventory.freeze_inventory`, con `--format pauper`;
Modern rimane il default e conserva la propria ricetta. Sono accettati soltanto
Modern e Pauper in questo incremento. Facce, stampe inglesi, illustrazioni,
relazioni token/meld, metadati di legalità e output esclusivi restano gli stessi.
Nessuna dipendenza ML nel workspace. I test verificano anche indipendenza
all'ordine, riferimento condiviso identico e rifiuto dei formati non implementati.

Sorgente locale: snapshot bulk del 22 ottobre, SHA-256
`412be1d5daa8567db77d02471083d2e1b72f9f52a5905d0f7a18a151d9d95ee7`.
Non è una nuova verifica delle legalità al 30 ottobre.

| Voce | Risultato |
| --- | ---: |
| Identità carta | 10.956 |
| Identità token correlate | 197 |
| Identità complessive | 11.153 |
| Stampe inglesi | 33.249 |
| Riferimenti visivi candidati | 23.725 |
| Riferimenti comuni al Modern verificato | 19.458 |
| Riferimenti nuovi | 4.267 |
| Deficit di metadati | 0 |

Le 2.370 identità esterne al Modern includono token, diversamente dai precedenti
conteggi delle sole carte. Il riuso è verificato per ID, firma visiva, stampa scelta
e URL; il successivo merge dovrà verificare anche binding e hash del modello/banco.
Nessun riconoscimento universale è dedotto dalla completezza dei metadati.

Il proprietario approva esplicitamente manifest e budget:
`pauper-and-latency-20261030-v1/pauper-acquisition-proposal-v1.json`, SHA-256
`63105e5c5395211621e51f4a4f9d75cfe96b4d9af5a8f84cd1753d92faf65292`.
Stima 448.423.381 byte (~428 MiB), ricavata dalla media Modern precedente, non
garanzia. Tetti: 1 GiB immagini totali, 3 MiB ciascuna, 3 GiB temporanei, almeno
4 GiB liberi, 7.200 secondi cumulativi e quattro trasferimenti concorrenti.
Il downloader esistente impone almeno 8 GiB liberi: conservato quel vincolo più
prudente, senza aumentare spesa o volume. Originali e derivati immagine vengono
eliminati soltanto dopo costruzione verificata.

La proiezione del delta contiene esattamente i 4.267 nuovi riferimenti approvati;
la derivazione è vincolata agli hash del manifest completo e della lista delta.
Riutilizzati downloader, checkpoint e proiezione CardVision esistenti.
**Le prime quattro GET hanno ricevuto HTTP 403 Forbidden da ScryfallEdgeCDN.**
Il job si è fermato senza pubblicare: zero immagini salvate, nessun banco Pauper
costruito o voce aggiunta al menu. Un controllo HEAD ha risposto anch'esso 403;
HEAD non prova da solo il comportamento GET e non si deduce un blocco permanente.
Nessun tentativo su host alternativi o aggiramento della risposta.

Il checkpoint addebita conservativamente 37.748.748 byte di prenotazioni fallite,
non byte di immagini ricevute, e 0,568 secondi del downloader. Conservato il log
della singola diagnostica HEAD, senza body immagine; includerla nel bilancio di
ripresa. Manifest e approvazione restano validi per il medesimo delta: riprendere
soltanto dopo che l'accesso autorizzato al CDN funziona, rispettando il budget residuo.

Ricette e risultati privati in
`/Users/yureeh/scryframe-research/pauper-and-latency-20261030-v1/`:
`prepare-pauper-review.py`, `prepare-approved-delta.py`, `pauper-owner-approval.json`,
`delta-projection/projection.json`, `acquisition.log`, `acquisition-failure.json`.
Inventario completo: `/Users/yureeh/scryframe-research/pauper-inventory-20261030-v1`.
Nessuna immagine di riferimento acquisita da questo job.

## Reattività: attese ridotte e riuso temporaneo delle immagini

Il riconoscitore non viene accelerato con cambi di architettura o precisione.
Si rimuovono attese attorno al percorso esistente:

| Parametro | Prima | Dopo |
| --- | ---: | ---: |
| Hover stabile | 200 ms | 120 ms |
| Report del puntatore fermo | 500 ms | 100 ms |
| Lettura stato del pannello | 200 ms | 100 ms |
| Immagini riutilizzabili in memoria | soltanto ultimo download | quattro immagini validate per sessione |

Cache LRU limitata a quattro blob di massimo 3 MiB ciascuno, quindi 12 MiB di
contenuto nella cache. Non è un limite alla memoria totale del pannello.
Nessuna persistenza su SSD, prefetch o richiesta speculativa; cache pulita a Stop,
cambio sessione e chiusura del pannello. Restano validazione origine, limiti di
byte/dimensioni, timeout, omissione credenziali/referrer e rifiuto redirect.
Risposte o decode tardivi non possono ripopolare una sessione precedente.

Invariati: tolleranza hover 6 px, acquisizione massima 2/s, singolo frame in corso,
nessuna coda aggiuntiva, freschezza 2 secondi, modelli/banchi, tau 0,70 e margine
0,05. Le letture pannello continuano ad avere una sola richiesta pendente.
Questo incremento anticipato di SCF-110 è autorizzato dal feedback del proprietario;
non dichiara completata la profilazione di inferenza/caricamento del banco.

### Misure effettive e loro limite

Confronto deterministico del content script compilato prima/dopo in VM V8:
25 cambi di bersaglio, distribuiti nelle fasi del timer, con limite acquisizione
500 ms conservato. Modelli, acquisizione e rete hanno costo zero nella prova:
**non è una misura hover→immagine nel browser reale**.

| Attesa fino a un report ammissibile al limite di acquisizione | Prima | Dopo |
| --- | ---: | ---: |
| Media sui 25 casi | 321,6 ms | 171,2 ms |
| Mediana | 200 ms | 120 ms |
| 95° percentile del workload deterministico | 630 ms | 330 ms |
| Massimo | 650 ms | 350 ms |

Ricetta `measure-scheduling.mjs`, risultato `scheduling-measurement.json` nella
cartella privata. Il ritardo del pannello configurato passa da un massimo nominale
di 200 a 100 ms, senza includere blocchi del thread o tempo del messaggio.
La prova A→B→A riproduce tre fetch prima della cache e due dopo. I test verificano
anche eviction, cambio sessione, Stop e download tardivo; non si inventa un risparmio
in millisecondi per Scryfall senza misurarlo su una connessione reale.

## Build e controlli

Build privata prodotta con il builder esistente e i tre set di asset invariati.
Rispetto all'installazione precedente cambiano soltanto `content.js` e `panel.js`;
verificati tutti i 74 sigilli di file. Backup dei due eseguibili e della provenienza
precedente in `rollback-code/`. La build attiva rimane
`maintenance-20261026/browser-format-popup-candidate-v10-1.0.0`, stessa identità,
versione 1.0.0 e release Modern `932fe4bf31d4c9e7`. La copia temporanea del
pacchetto è stata rimossa dopo il confronto byte/hash; sigilli e ricetta restano
in `candidate-build-manifest.json` e `private-build.log`, senza duplicare gli asset.

Reload confermato dalla gestione estensioni in Chrome e Brave. Avvio, preparazione
dei modelli e Stop osservati sulla sola fixture MTGO locale esistente; nessuna
cattura lasciata attiva e schede di prova chiuse. Il puntatore nativo automatizzato
lascia il documento e invalida il bersaglio: nessuna anteprima completa confermata
in questa prova. Il puntamento programmato della fixture è dichiarato come tale,
non contato come hover umano. Il breve video di prova genera seek nel loop; una
seconda variante lo ferma, senza cambiare la build per favorire la prova.
Non sono nuove prove di correttezza YouTube/Twitch live o Arena.

- Build TypeScript strict e **223 test estensione passati**.
- `uv sync --locked --all-packages --extra learning`: passato.
- Ruff check e format: passati, 367 file formattati verificati.
- mypy: passato, 141 sorgenti.
- pytest completo: **517 passati, 10 skip**, 448,78 secondi. Gli skip restano
  quelli delle dipendenze immagine opzionali, non risultati passati del decoder.

I primi test cache erano rossi (tre richieste invece di due), poi verdi. Due test
hover conservavano l'attesa precedente di 199 ms: aggiornati a 119+1 ms, mantenendo
la verifica prima/dopo la scadenza e i casi pausa/geometria. Tentativi iniziali di
comandi dalla directory sbagliata o con nomi di file ipotizzati sono falliti senza
modifiche; i comandi corretti sono stati rieseguiti. Nessun esito positivo dedotto
da quei fallimenti. Nessun test quantitativo pubblico, training, port o pubblicazione.

## Prossimo controllo utile

Il proprietario può provare la build già ricaricata: passaggio fra due o tre carte,
ritorno sulla prima, hover rapido e tremolio ordinario. Raccogliere se 120 ms provoca
aperture involontarie, oltre a quanto è più rapida. Il confronto strumentato reale
hover→immagine resta aperto in SCF-110; non è promessa di “real time”.
SCF-105/118/120 e la parte digitale SCF-108 restano aperte: non sostituire le loro
prove con i test dei timer. SCF-145 resta aperta per ripresa acquisizione, banco,
confronto e abilitazione delle pool verificate. Nessuna nuova storia Done.
