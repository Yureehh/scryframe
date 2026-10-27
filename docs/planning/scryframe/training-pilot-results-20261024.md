# Primo pilota Magic — training valido, candidato respinto

Consegna del 2026-10-24. Il [piano](training-pilot-plan-20261024.md) autorizzato è
stato eseguito per ambiente, dati sintetici, riconoscitore, export e confronto pilota.
**Il candidato non viene promosso:** peggiora il controllo Riftbound sul benchmark
reale e sui crop sintetici. L'estensione conserva il modello precedente e il banco
da 500, build `bb760c6be9142ba0`, verificati nuovamente tramite hash.

SCF-095 e SCF-097 sono consegne tecniche per revisione, non accettazioni del
proprietario. SCF-088/100 restano aperte e SCF-098 finale non è completata.
Non sono state aggiunte annotazioni esaustive dei 12 fotogrammi: rimangono 106
punti congelati, 26 nominati su 17 identità e 22 facce senza identità verificata.
Il prossimo lavoro sui dati deve colmare questa lacuna senza attribuire alle
predizioni la funzione di verità. Nessuna accuratezza finale del Modern è certificata.

## Esperimento effettivo — SCF-095

MobileNetV3-Small, embedding 128, inizializzazione ImageNet verificata; non è una
continuazione esatta dell'ONNX Riftbound, i cui checkpoint addestrabili non sono
stati trovati nei canali controllati. Detector originale immutato.

- Mac M2, 8 GiB, ambiente esterno con lock upstream invariato e patch delimitata.
- 450 identità train, 25 unseen-development, 25 unseen sintetiche riservate.
- Cinque epoche, batch 16, workers=0, seed 2406, due thread CPU, MPS senza fallback.
- 5.652 righe e 353 passi per epoca: 4.000 art, 1.200 crop compositi, 452 negativi
  da sfondi propri. Nessun filmato reale nel training, niente coppie o boost per carta.
- 400 crop di sviluppo delle 25 identità escluse usati nella selezione best.
  Il set seen reale è assente: il suo zero di log non è una misura di accuratezza.

| Epoca | Loss media | Top-1 unseen-development |
| --- | ---: | ---: |
| Prima del training | — | 14,00% |
| 1 | 17,1162 | 25,00% |
| 2 | 13,7628 | 45,25% |
| 3 | 10,2921 | 73,25% |
| 4 | 7,5001 | 85,00% |
| 5, selezionata | 5,7642 | 86,50% |

Questa curva mostra apprendimento sullo sviluppo sintetico. Non confronta ancora
quel numero con il modello Riftbound e non misura il riconoscimento reale.

Durata del trainer: 1.034,41 s; supervisore incluso audit/setup: 1.060,05 s,
**17 min 40 s**, entro due ore. Output prima della pulizia: 743.823.114 byte,
entro 2 GiB. Picco RSS del processo: 1.152.237.568 byte. Massimo driver MPS
osservato ai punti di log: 2.323.709.952 byte, **non** una misura esaustiva del picco
GPU; non sommare questi valori come se fossero memoria fisica disgiunta.

Cinque snapshot completi e best/last verificati con loader ristretto, valori finiti,
contatori e legame a config/dati/sorgente/runtime. Recupero esatto dimostrato al
confine di epoca con workers=0 e medesimi dispositivo/thread/runtime; non in mezzo
all'epoca o cambiando l'orizzonte del learning rate.

## Export e banco — SCF-097

| Artefatto | SHA-256 |
| --- | --- |
| Recognizer FP32 | `16d091748e439a79fa552d2363bb64517b4948f4e44af8170ea3b98db71a062a` |
| Banco nuovo, versione 2 | `0a4f18aadca99c126b13de6e1ec55002afc479e1fd0075d4dc7997b5711dfb8b` |
| Gruppi | `9614fa66d607429731edb42dc7b8cd99c6000b39b491061b34b150a455e71ac8` |

Il banco è ricostruito con il nuovo encoder: 500 righe finite/unitarie, 128 dimensioni,
medesime stampe inglesi e hash immagini. Nessuna riga del banco precedente è
riutilizzata in uno spazio di embedding diverso. Builder/bank consumer/art round trip
upstream passati. Il manifest privato candidato `fa2ff1d1dfbe7bc6` supera
`verify_release`; una copia con banco alterato viene rifiutata. Il controllo
specifico Scryframe lega inoltre `bank.model` allo SHA-256 esatto del riconoscitore:
due coppie coerenti passano e due combinazioni fra modello/banco incompatibili
vengono rifiutate. Catalogo runtime
con `art=null`, dettagli Scryfall coerenti, nessuna immagine inclusa o installazione.

Parità del FP32:

- Export upstream su 16 tensori fissati: coseno minimo circa `0.99999999999957`,
  requisito `0.9999`.
- 20 input reali/riferimenti/limite: coseno minimo `0.9999999009`, errore assoluto
  massimo `1.09e-5` rispetto a Torch.
- ONNX Runtime Web 1.29.0 **WASM in Node v26.0.0**, un thread, sugli stessi 20 input:
  coseno minimo `0.9999999997`, errore massimo `5.90e-6` rispetto al runtime nativo.

È una prova del motore WASM e del formato, non una nuova prova Chrome/Brave,
WebGPU, UI o streaming. Il candidato respinto non è stato installato nei browser.

La variante FP16W passa i tensori casuali del controllo upstream, ma fallisce
il controllo aggiuntivo sul crop limite alto un pixel prima del resize:
coseno `0.996399`, inferiore a `0.999`. È esclusa dagli artefatti utilizzabili;
nessuna tolleranza è stata allargata. Manifest e confronto usano soltanto FP32.

## Confronto reale congelato

Stessi 106 punti / 12 fotogrammi Ghent, stesso catalogo di 500 riferimenti,
`tau=0.62`, `delta=0.05`, rotation retry e guardia spaziale dell'estensione.
Il controllo è il banco **500**, non quello da 64. I 224 box e score del detector
sono identici: i cambiamenti vengono dal riconoscitore/retrieval/accettazione.

| Esito dopo la guardia | Riftbound + 500 | Magic pilota + 500 |
| --- | ---: | ---: |
| Corrette verificate | 14 | 12 |
| Corrette fisiche tabletop | 11 | 8 |
| Corrette decklist broadcast | 3 | 4 |
| Identità note errate | 0 | 2 |
| Mostrate con verità sconosciuta | 8 | 8 |
| Mostrata sul negativo contestato | 1 | 1 |
| Ambiguità soppresse | 4 | 4 |
| Nessuna predizione mostrata | 79 | 79 |

Tre risposte corrette regrediscono ad astensione: Guide of Souls e Basking Broodscale
al secondo 1200, Urza's Saga al secondo 9600. La nuova corretta è Leyline of Abundance
nella decklist al secondo 6000. Nuovi errori: Forest → Fear of Missing Out, 2400/M006;
Grafdigger's Cage → Otawara, Soaring City, 6600/S002, preview broadcast.
Le otto verità sconosciute restano fuori da affermazioni di precisione, anche se
alcune predizioni cambiano. Il negativo sul bordo preview/webcam resta contestato.
Non si cambiano etichette perché il candidato è in disaccordo.

Una sola registrazione di sviluppo, campionamento costruito e verità sparse:
nessuna frequenza d'errore d'uso reale o intervallo di confidenza indipendente può
essere dedotto da questi conteggi. La seconda registrazione rimane chiusa.

## Trasferimento sintetico dopo congelamento

Crop quasi interi, lato minimo 48 px, orientamento entro 15° dal quarto di giro,
normalizzati geometricamente tramite le etichette. Detector e selezione del puntatore
sono esclusi da questa diagnostica. Entrambi i modelli usano il proprio banco da
500 e la stessa regola d'accettazione, inclusa rotation retry.

| Coorte / modello | Top-1 corretti | Mostrati corretti | Mostrati errati | Astensioni |
| --- | ---: | ---: | ---: | ---: |
| Seen: Riftbound | 538/550 | 512 | 1 | 37 |
| Seen: Magic | 515/550 | 475 | 4 | 71 |
| Unseen riservato: Riftbound | 426/435 | 403 | 2 | 30 |
| Unseen riservato: Magic | 383/435 | 342 | 10 | 83 |

Seen copre 314 identità train, unseen tutte le 25 riservate. Non sono osservazioni
reali indipendenti. Anche il top-1 peggiora: abbassare le soglie non risolve quel
divario e può aggiungere errori. I tempi CPU misurati del riconoscimento in batch
sono diagnostici, non latenza hover/browser: 1,238/1,374 s su seen e 0,951/1,161 s
su unseen, rispettivamente controllo/candidato, senza includere lettura immagini.

Il checkpoint/config sono stati congelati prima di aprire il riservato sintetico.
Questo set è ora consumato: se guida una successiva modifica, è un benchmark di
regressione e non un nuovo test finale. Nessun test reale riservato è stato aperto.

## Decisione e seguito

Aggiornamento separato: il [confronto esplorativo ampliato sui 117 punti V12](pilot-expanded-audit-20261025.md)
conferma il rifiuto, 36 corretti/otto errati contro 39/tre del controllo.
Il confronto congelato da 106 e i risultati originali sotto restano invariati.

**Mantenere Riftbound + banco 500.** Il pilota è tecnicamente valido e scientificamente
negativo per la promozione. Non dimostra che altro training sia inutile, né che
ogni espansione del catalogo richieda sostituire il modello. Cinque epoche da ImageNet
non equivalgono all'inizializzazione CardVision addestrata su carte.

Prima di un altro run: completare/revisionare l'inventario delle facce nei 12 frame
esposti, separare limiti di crop/istanza/artwork/riconoscimento e formulare un confronto
globale. Verificare eventuali checkpoint addestrabili forniti dal proprietario;
contattare l'autore richiede autorizzazione separata. Nessun run più lungo, nuove
immagini o uso dei filmati per training sono avviati automaticamente.

## Verifiche, correzioni e pulizia

Workspace: uv sync locked, Ruff check/format, mypy **123 file**, pytest **461 passati /
10 skip**; estensione build strict e **155 test passati**.
Upstream finale: **2.556 test passati, 7 skip, 800 sotto-test passati**, 710,46 s.
Gli skip riguardano YOLOX non installato e il confronto/build browser upstream
senza il suo node_modules; non sono validazioni di detector training o WebGPU.

Il primo giro completo upstream aveva un fallimento storico: la loss letterale
`16.801116943359375` dipendeva dall'inclusione di artwork riservati negli occlusori.
Verificato sul sorgente originale: test passato, 40,03 s. Con il pool corretto,
aggiornato soltanto quel riferimento a `16.824283599853516`, mantenendo tolleranza,
classi, maschere, sampler ed equivalenza bit per bit delle modalità d'identità.
Due test mirati passati, 58,99 s; poi tutta la suite finale verde.
Nessun codice di training o peso è cambiato dopo il pilota: la patch del produttore
è archiviata separatamente dalla revisione del test.

Un tentativo di rilancio era partito dalla cartella Strixia con l'interprete training:
uscita 4, `ModuleNotFoundError: strixia_agon`, senza test eseguiti. Rilanciato dal
checkout CardVision. Il primo script di parità sui crop aveva inoltre trattato
coordinate pixel come normalizzate; corretto il chiamante e ripetuta la verifica.
Il confronto di riconoscimento usa sempre il percorso upstream corretto.

Dopo le verifiche eliminati **9.127 file temporanei, 1.034.423.900 byte**:
500 immagini di riferimento, compositi, crop, contact sheet e fixture tensoriale
derivata. Zero immagini Magic residue nei percorsi di lavoro previsti. Conservati
URL/hash/identità/artisti, ricette, etichette, checkpoint/banchi privati e risultati.
Nessuna annotazione del proprietario o frame originale di gameplay è stato eliminato.
Una nuova esecuzione richiede acquisizione autorizzata e rigenerazione in nuove
directory. Le ricette/hash rilevano cambiamenti delle fonti; se i byte originali
non sono più recuperabili, non si promette riproduzione esatta e serve un nuovo snapshot.

Evidenze: `/Users/yureeh/scryframe-research/training-pilot-20261024`, in particolare
`model-dataset-provenance.json`, `promotion-decision.json`, `pilot-supervision.json`,
`checkpoint-validation.json`, `candidate-freeze.json`, `trained-export/`,
`trained-bank/`, `private-candidate-assets/verification.json`, `comparison/guard-replay.json`,
`synthetic-transfer.json`, `parity-crops-v4/report.json`, `wasm-parity-v2.json`,
`upstream-final-tests.log`, `model-bank-binding-check.json`,
`image-cleanup-plan.json`, `image-cleanup.json`.
