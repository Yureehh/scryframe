# Altri sei formati — inventari e proposta di acquisizione

Accettazione del 1 novembre: il proprietario autorizza la chiusura delle consegne
complete. SCF-145 accettata dopo verifica della consegna privata di tutti i sette
formati aggiuntivi, conservando i limiti Premodern e i gate di distribuzione.
Le attese di review datate sotto descrivono il passaggio precedente.

31 ottobre 2026. Il proprietario richiede di completare tutti i formati prima di
chiudere SCF-145. Pauper è [integrato privatamente](pauper-integration-20261031.md);
il proprietario ha ora approvato manifest e budget dei sei formati restanti.

## Inventari congelati

Fonte: bulk locale Scryfall del 22 ottobre, SHA-256
`412be1d5daa8567db77d02471083d2e1b72f9f52a5905d0f7a18a151d9d95ee7`.
Legal/banned/restricted sono metadati distinti; la pool non è un validatore di mazzi.
Per ogni identità selezionata si conservano anche le vecchie stampe inglesi.

| Formato | Carte | Token | Riferimenti | Riutilizzo esatto disponibile | Input da acquisire |
| --- | ---: | ---: | ---: | ---: | ---: |
| Legacy | 32.128 | 759 | 79.254 | 64.443 | 14.811 |
| Vintage | 32.128 | 759 | 79.254 | 64.443 | 14.811 |
| Commander | 32.198 | 760 | 79.384 | 64.443 | 14.941 |
| Historic | 16.078 | 519 | 49.004 | 43.789 | 5.215 |
| Premodern | 5.408 | 44 | 17.628 | 12.318 | 5.310 |
| Duel Commander | 32.198 | 760 | 79.384 | 64.443 | 14.941 |

Tutti gli inventari hanno zero deficit di metadati. Le righe si sovrappongono:
il totale da acquisire è **17.893 input immagine unici**, per 17.891 ID visivi,
non la somma delle sei colonne. La selezione non deriva dai risultati del modello.

Historic comprende stampe inglesi paper e Arena, incluse identità ribilanciate
distinte per ID; nessun accorpamento per nome. Non rende affidabile il riconoscimento
Arena. Le altre pool mantengono la politica paper inglese.

Il primo confronto si è fermato su Historic: 33 gruppi visivi hanno scelto una
stampa rappresentativa diversa includendo Arena. Conservato l'errore, verificati
gli hash e ripresi gli inventari immutabili già prodotti. Questi input non sono
conteggiati come riutilizzo esatto. Due ID nuovi hanno rappresentanti diversi fra
formati: il manifest usa chiavi di acquisizione distinte. Non associare un vecchio
vettore a un'altra immagine soltanto perché coincide l'ID del gruppo.

## Budget approvato

Accettazione esplicita del proprietario: «Approvo manifest e budget dei sei
formati». Il JSON della proposta resta immutato; un'attestazione separata lega
l'approvazione al suo hash e al manifest derivato per il downloader esistente.

Stima dalle dimensioni effettive del lotto Pauper: circa **2,09 GiB** di immagini.
Tetti proposti per l'intero lotto, non per formato:

- 17.893 input, 3 GiB totali, 3 MiB per immagine.
- 8 GiB temporanei, almeno 8 GiB liberi, massimo quattro trasferimenti.
- Quattro ore cumulative per acquisizione/costruzione/verifica/pulizia: è un
  limite, non una previsione di durata. Contare anche tentativi falliti e retry.
- Eliminare originali e derivati dopo la verifica dei banchi; conservare URL,
  hash, associazioni e ricette. Nessun training o pubblicazione.

Proposta privata:
`/Users/yureeh/scryframe-research/remaining-formats-20261031-v1/acquisition-proposal-v1.json`.
SHA-256 `6f2b70864f7abf02a4422c90ef78d0544d8604770fd3ea2c9c4097bc46072563`.
Manifest input `new-references.jsonl`, SHA-256
`7ae301fec1ed86f8952ad1e81520a9dc251d8c4233b4405c9d029bb76e161937`.
Gli inventari completi, i rispettivi hash e i log sono nella stessa directory.

## Ordine dopo accettazione

1. Acquisire una volta gli input condivisi con downloader, limiti e ripresa esistenti.
2. Costruire solo i vettori mancanti con il riconoscitore originale; separare i
   rappresentanti diversi e verificare ogni binding fino alla stampa/faccia.
3. Preparare Legacy/Vintage, poi Commander, Premodern, Duel Commander e Historic.
   Riutilizzare i vettori comuni, mantenendo legalità e release proprie.
4. Adeguare i limiti finiti misurati: le pool da circa 79 mila riferimenti superano
   il vecchio cap di proiezione a 61 mila. Non alzare tutti i limiti indiscriminatamente.
5. Verificare restricted Vintage e limiti delle restrizioni relative al ruolo
   commander/companion; non etichettare restricted come banned.
6. Confrontare i risultati, poi provare selezione/caricamento/immagine/Stop nei
   browser. Conservare rollback e soglie; non promuovere confusioni inspiegate.

La manutenzione mensile/manuale resta necessaria: questo inventario non certifica
le liste di legalità correnti né tutte le regole specifiche dei formati.

## Esecuzione approvata

Acquisizione completata: 17.893 input, 1.854.337.046 byte addebitati inclusi i
tentativi, entro 3 GiB. Il builder originale ha calcolato il solo delta; i
vettori esistenti mantengono associazioni esatte a stampa, superficie, URL e hash.
Tutti i sei banchi sono completi e verificati. Le immagini sono state eliminate
dopo la verifica; restano URL, hash, associazioni e ricette.

Metadati dei sei formati verificati dal validatore reale dell'estensione:
nessun dettaglio invalido. Vintage e Duel Commander conservano separatamente
restricted e banned. Le fonti ufficiali descrivono le restrizioni Duel come
divieti del ruolo comandante: [Duel Commander](https://www.duelcommander.org/banlist/)
e [MTGO](https://www.mtgo.com/news/duel-commander-banned-lists).
Questa visualizzazione non convalida il mazzo né tutte le eccezioni companion.

Verifiche finali: TypeScript strict e 229 test estensione; uv sync, Ruff,
formattazione, mypy; suite completa 531 passati/10 saltati. Il primo pytest aveva
incontrato un output Pokémon già esistente: ripetizione in una directory nuova
riuscita, senza cancellare il precedente output o modificare Pokémon.

## Consegna e revisione — 1 novembre 2026

La build privata 1.0.0 include le dieci pool: le quattro precedenti più Legacy,
Vintage, Commander, Historic, Premodern e Duel Commander. I conteggi restano
quelli della tabella iniziale. Le quattro pool precedenti sono identiche byte per
byte; tutti i vettori riutilizzati restano invariati. Modelli, tau 0,70, margine
0,05 e rotation retry non cambiano. Nessun training.

| Pool | Release ID | Versione banco |
| --- | --- | ---: |
| Legacy | `e3ee8af2dfb03d16` | 6 |
| Vintage | `6619003f2e9961e6` | 7 |
| Commander | `43c018abf0e1ba53` | 8 |
| Historic | `68a4f5fbd273d249` | 9 |
| Premodern | `d4fba05f041d1076` | 10 |
| Duel Commander | `4e1aa581d4f3d559` | 11 |

Legacy/Vintage condividono la copertura visiva, ma richiedono release distinte
per risolvere correttamente formato e dettagli nella sidebar. Il packager rifiuta
ID duplicati. Tutte le release passano il loader upstream. Il delta contiene
17.893 vettori finiti e normalizzati, senza immagini illeggibili, segnaposto o
coppie sospette segnalate dai controlli upstream. Questo non misura accuratezza.

La pool maggiore occupa 106.080.267 byte per i sette asset runtime. I tetti
verificati sono: banco 40 MiB, gruppi 8 MiB, catalogo 12 MiB, dettagli 48 MiB,
totale 112 MiB. Manifest e modelli mantengono i tetti precedenti. Hash e dimensioni
esatte restano obbligatori; i test coprono il superamento dei limiti. Il pacchetto
ha 123 file sigillati, nessuna immagine di riferimento e nessun nuovo permesso.

### Confronto e limiti

Sei worker reali hanno processato cinque screenshot già disponibili, 36 punti
per pool: 216 risultati, nessun errore runtime, nessun match sui 30 punti negativi.
Legacy/Vintage/Commander/Duel producono 19 match ciascuno allineati alle etichette
diagnostiche, Historic 13, Premodern 5 allineati e 3 errati. Non è una misura
indipendente della precisione: sono scene di sviluppo ripetute fra pool.

I tre errori Premodern riguardano carte esterne a quella pool:

| Bersaglio MTGO fuori Premodern | Match errato Premodern |
| --- | --- |
| Restore Balance | Wall of Wonder |
| Brainsurge | Annul |
| Fieldmist Borderpost | Nantuko Monastery |

Gli stessi punti sono riconosciuti dalle pool più ampie che contengono le identità.
Il filtro riduce i candidati ma non garantisce astensione su ogni carta esterna.
Il limite resta esplicito nella prova privata; nessuna soglia viene modificata né
risultato escluso. Historic non risolve i ritagli compatti di Arena. Le astensioni
tabletop note non diventano risultati corretti.

Nel singolo replay WebGPU l'inizializzazione varia da circa 1,21 a 2,53 secondi;
non è latenza hover→immagine né un benchmark di memoria o Windows.

### Browser, ripristino e pulizia

Chrome QA e Brave hanno completato sei prove ciascuno: selezione, avvio, Forest
riconosciuta, immagine completa, link e Stop. Sono dodici prove sulla fixture
video MTGO locale con bersaglio controllato, non nuove prove live spontanee.
I badge restricted/commander-only hanno test deterministici, senza nuova verifica
nativa di tutte le carte interessate. Un primo avvio Chrome è stato rifiutato;
riaprendo il popup è riuscito. La causa non è isolata e resta in SCF-118.

Build attiva sotto `maintenance-20261026/browser-format-popup-candidate-v10-1.0.0`;
rollback delle quattro pool in `remaining-formats-20261031-v1/rollback-installed`.
Reload verificato nel profilo **Chrome QA** e in Brave; nessun nuovo Reload nel
profilo personale Chrome è implicito. Modern ripristinato come ultima scelta,
catture arrestate, pannelli e schede di prova chiusi, server loopback fermato.

Eliminate 17.893 immagini uniche / 35.786 percorsi hardlink, pari a
1.851.191.317 byte di artwork; nessun derivato immagine creato. Metadati e modelli
preservati. Il primo tentativo di pulizia si è fermato prima della cancellazione:
`hashlib.file_digest` è assente nel Python isolato. Ripetizione con hash a blocchi
riuscita. Il lotto occupa circa 3,4 GiB dopo pulizia. Il research root è ancora
usato e non va eliminato integralmente.

Evidenze private nella directory del lotto: `composition-summary.json`,
`release-validation.json`, `worker-comparison.json`, `comparison-summary.json`,
`native-results.json`, `native-final-preferences.json`, `image-cleanup.json` e
`private-installation-verified.json`. Nessun push o pubblicazione.
**SCF-145 In Review**, accettazione del proprietario ancora necessaria.
Gli altri cinque ambiti aperti non sono chiusi da queste prove locali.
