# SCF-088 — prima misura del worker nel browser

Misura del componente esistente, senza modificare o reinstallare l'estensione.
Non è una misura del percorso completo cattura→puntatore→anteprima.

## Workload congelato

Directory privata: `/Users/yureeh/scryframe-research/browser-worker-benchmark-20261025`.
Serviti in sola lettura gli stessi byte di `inference-worker.js`, configurazione,
modelli e banco della build installata `bb760c6be9142ba0`, con verifica degli hash.
Tre PNG permissionati già presenti, 1920×1080: Ghent 600/1200/8400 s e punti
Devourer of Destiny/Flooded Strand/Sowing Mycospawn. Nessun nuovo frame acquisito.

Pagina di prova su loopback, percorso casuale, nessun directory listing, risorse
ammesse esplicitamente e CSP self-only. Nessuna richiesta a Scryfall o a terzi,
upload di pixel, cattura, audio o nuovo permesso. Il POST locale salva soltanto
tempi, esiti, backend e conteggi; i frame vengono solo letti dal browser.

Un worker nuovo, tre warmup esclusi, 30 analisi sequenziali su tre scene ripetute;
nessuna coda o concorrenza. Il test del componente non applica il pacing di cattura
a 2 Hz. PNG già decodificati prima della misura dell'analisi; la nuova inizializzazione
include il caricamento degli asset. Non è un profilo browser freddo o un benchmark
di molti video/siti indipendenti.

## Chrome: risultato effettivo

Chrome major 154 dalla UA; bundle installato 154.0.8037.100. Mac arm64, macOS 26.7.1.
Contesto sicuro/cross-origin-isolated; runtime originale, **500 riferimenti** e
**WebGPU per detector e recognizer**.

| Misura | Risultato |
|---|---:|
| Inizializzazione del nuovo worker | 3.534 ms |
| Mediana delle 30 analisi | 125 ms |
| P95, nearest rank | 236 ms |
| Minimo / massimo | 95 / 307 ms |
| Risposta di dispose | 6 ms |

Tutte le 30 richieste producono un match: dieci per ciascuna delle tre identità.
È una verifica del workload, non una nuova stima di accuratezza. La pagina nativa
ha mostrato il completamento e i backend; esito confermato nell'albero accessibile.
La scheda temporanea Chrome è stata chiusa, lasciando la scheda precedente.

La mediana nel report è la media dei due valori centrali; il piccolo riepilogo UI
usava il quantile nearest-rank anche per p50 (124,62 ms). Non sono due esecuzioni.

## Memoria e limiti

Heap della pagina: circa 9,7 MB prima, 13,0 MB dopo. Non include tutta la memoria
WASM, worker o GPU e non misura la liberazione della memoria del modello.
RSS aggregata dei processi Chrome al risultato: circa 945 MB, contro circa 273 MB
prima della prova; include processi condivisi, GPU e altre attività, non è il picco
o il consumo esclusivo dell'estensione. Non si deduce una perdita o stabilità
nelle sessioni lunghe da questi due campioni.

I tempi non comprendono acquisizione, trasporto PNG, attesa del prossimo campione,
ricezione del puntatore, fetch dell'immagine Scryfall o rendering del pannello.
Non diventano una promessa di latenza hover o una soglia di rilascio.

## Brave: misura non eseguita

Il controllo nativo è stato interrotto da attività dell'utente prima dell'apertura
della scheda di prova. Nessun risultato Brave è attribuito a questo benchmark;
non è un errore di compatibilità e non annulla le precedenti prove funzionali.
Nessuna interazione ulteriore con le schede dell'utente.

Il server posseduto dal benchmark è stato arrestato intenzionalmente con SIGINT:
exit 130 del server, chiusura nel finally e porta verificata chiusa. Il worker Chrome
aveva già concluso con successo. Nessun server di annotazione toccato.

Evidenze: `protocol.json`, `chrome.json`, `summary.json`, `brave-pending.json` e
`server-stopped.json`. Restano da misurare Brave, percorso completo e memoria di
sessione. Nessuna soglia/modello/permesso/installazione o stato della board cambia.
