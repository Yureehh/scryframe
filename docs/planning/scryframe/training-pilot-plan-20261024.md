# Scryframe — piano dati e primo esperimento Magic

Data: 2026-10-24. Consegna di pianificazione, non esecuzione. Stati e dipendenze
restano nella [board](kanban.md). Nessuna acquisizione, installazione o sessione
di training viene autorizzata implicitamente da questo documento.

## Punto di partenza e risultato atteso

Il [banco da 500](modern500-bank-20261024.md) è costruito e le immagini sono state
eliminate. Il [confronto e l'installazione privata](modern500-browser-20261024.md)
sono consegnati per revisione: 9→14 predizioni corrette verificate sui 106 punti di
sviluppo, senza cambiare i modelli. Non sono una stima di accuratezza generale.
SCF-141 e la [verifica checkpoint SCF-064](checkpoint-availability-20261024.md)
attendono accettazione; questa pianificazione non li chiude.

L'esperimento proposto misura se un riconoscitore Magic migliora il controllo
Riftbound sullo stesso protocollo. Detector e pipeline di selezione rimangono fissi.
Il primo pilota usa soltanto scene sintetiche: Ghent resta sviluppo, la seconda
registrazione resta riservata e nessuna delle due viene usata per il training.
Le attestazioni disponibili coprono conservazione/annotazione, non autorizzano
implicitamente addestramento o redistribuzione dei filmati.

Controlli da conservare immutati:

- CardVision: `b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc`.
- Recognizer ONNX: `a65ee03103893c39f8a0bbde9b3d18b8540130205df7883c4467b2673c47fd3b`.
- Detector ONNX: `dd9dc32b74756d83316bf8347784f09fad69d6f54c55384c1d093cb312727185`.
- Banco 500: `16febcad3d813f27c93a1c5dbd17d039c19c3844eeba310c54f13b2b9ac3c24e`.
- Build privata installata: `bb760c6be9142ba0`; rollback precedente conservato.

## 1. Inizializzazione e ambiente — SCF-089/090

Non sono stati trovati checkpoint addestrabili nei canali pubblici enumerati da
SCF-064. In assenza di nuovi input verificati, usare l'inizializzazione ImageNet
supportata dal trainer: MobileNetV3-Small, proiezione a 128 dimensioni. È un nuovo
encoder Magic con backbone ImageNet, non un fine-tuning esatto dell'ONNX Riftbound.
Verificare URL, licenza/provenienza e checksum completo del peso acquisito; registrare
separatamente backbone preaddestrato e proiezione inizializzata casualmente.
Nessun contatto automatico con l'autore o conversione ONNX→checkpoint.

Preflight letto sul Mac il 2026-10-24: Apple M2 arm64, 8 GiB RAM, macOS 26.7.1
(build 25G241), circa 67 GiB liberi sul volume di ricerca, uv 0.7.5. Ricontrollare
prima dell'esecuzione. La disponibilità MPS e le operazioni Torch restano da provare.

Conservare l'ambiente di inferenza esistente e creare una nuova venv esterna.
Usare CPython 3.10.17 e il lock training del pin upstream come primo tentativo:
Torch 2.14.1, torchvision 0.29.1, ONNX/ONNX Runtime 1.23.2. Queste sono versioni
prescritte dal lock, non installazioni già riuscite. Nessun YOLOX nel primo blocco.
Se mancano wheel compatibili, documentare il conflitto prima di proporre altri pin.

Comandi previsti, **non eseguiti**; la directory di destinazione deve essere nuova:

```sh
cd /Users/yureeh/scryframe-research/cardvision
uv venv --python 3.10.17 /Users/yureeh/scryframe-research/cardvision-training-20261024
uv pip install --python /Users/yureeh/scryframe-research/cardvision-training-20261024/bin/python -r requirements-lock-train.txt
uv pip install --python /Users/yureeh/scryframe-research/cardvision-training-20261024/bin/python setuptools==80.9.0
uv pip install --python /Users/yureeh/scryframe-research/cardvision-training-20261024/bin/python --no-deps --no-build-isolation -e .
```

Prima dell'installazione registrare hash del lock, indice e piano delle dipendenze;
verificare anche i build tool richiesti dal sorgente. Congelare le versioni risolte
senza modificare il lock Strixia. Niente download nascosto dei pesi al primo import:
preparare e verificare la cache del singolo peso prima di inizializzare il modello.

## 2. Compatibilità e recupero — SCF-091/092/094

Usare immagini procedurali proprie, senza artwork, per una prova tecnica breve.

1. CPU: forward, loss finita, backward, gradienti finiti e cambiamento dei pesi dopo
   optimizer step; salvataggio, ricaricamento ed export ONNX.
2. MPS: ripetere lo stesso workload con stesso stato iniziale e dati. Registrare
   operazioni non supportate; nessun fallback globale silenzioso su CPU.
3. Confrontare loss, embedding, throughput e memoria su 20 aggiornamenti misurati,
   dopo riscaldamento separato. Non richiedere identità bit per bit fra dispositivi.
4. Fissare prima della prova le tolleranze numeriche del controllo: proposta iniziale
   `atol=1e-3`, `rtol=1e-2` per forward/loss ed embedding normalizzati con coseno
   almeno 0.999 dopo ricaricamento/export sullo stesso input. Divergenze si investigano;
   non si allargano automaticamente le tolleranze per ottenere un passaggio.
5. Provare recupero contro esecuzione ininterrotta sullo stesso dispositivo:
   encoder, testa di training, optimizer, scheduler, RNG e ordine dei campioni.
   L'upstream salva solo parte dello stato: il suo warm start non prova ripresa esatta.

Un eventuale adattamento del checkpoint sarà una modifica minima in checkout di
ricerca separato, con patch/hash registrati e test mirati. Nessuna modifica silenziosa
al pin pulito. Un recupero limitato ai pesi va dichiarato nuovo run di continuazione;
il gate SCF-094 resta aperto finché il contratto di recupero non è dimostrato.
Nessun lavoro lungo prima di quel gate.

## 3. Dati sintetici e annotazioni — SCF-093/088

### Partizione delle identità

Congelare un manifest sul catalogo già approvato, ordinando gli Oracle/face ID tramite
SHA-256 con seed `scryframe-magic-pilot-v1`:

- 450 identità ammesse al training.
- 25 identità mai viste per sviluppo sintetico e scelta del candidato.
- 25 identità mai viste per verifica sintetica riservata, aperta dopo il congelamento.

Questo split è distinto dalle quote **450 metagame + 50 varietà** della selezione
catalogo: entrambe le coorti devono poter comparire nei tre insiemi, con composizione
riportata. Tutte le 50 identità escluse devono mancare da classi, positivi, negativi,
memoria di training e carte usate come contesto nelle scene. Il banco di riferimento
in valutazione può contenere tutte le 500: è riconoscimento per retrieval.

Riutilizzare `make-composites` e `validation.composites` del trainer fissato:
compositi train costruiti solo dalle 450 identità, compositi sviluppo dalle 25 dedicate;
le 25 riservate restano fuori da ogni percorso letto dal trainer. Passare esplicitamente
tutte le 50 a `validation.unseen_cards` e verificare i pool effettivi prima del run.
Non basta rimuovere le etichette mantenendo immagini escluse negli sfondi.

Prima 32 scene da ispezionare, poi proposta di 1.500 scene train, 150 unseen-dev,
150 unseen riservate e 150 scene diagnostiche seen con seed separati. Sfondo proprio
procedurale; nessun nuovo dataset di texture. La CLI supporta `--split train|val`,
non `--split test`: per la verifica riservata usare `val` con percorso/seed separati.
Controllare duplicati esatti e percettivi; scene sintetiche diverse non equivalgono
a registrazioni reali indipendenti. Se manca una validazione seen nel trainer, indicarla
come assente, senza interpretare il suo eventuale zero di log come risultato misurato.

### Riferimenti e diritti

Le immagini delle 500 carte non sono più presenti: occorre autorizzare una nuova
acquisizione delle stesse stampe prima di generare dati. Conservare scelta, URL,
hash e ricetta; non scegliere nuovi artwork dopo aver visto gli errori. La possibilità
di addestrare privatamente e quella di distribuire immagini/pesi/banco rimangono
revisioni distinte. Eliminare originali, crop e scene derivate dopo esperimento,
export e ricostruzione del banco verificati; niente immagini in Git.

### Annotazioni reali

Le annotazioni sono verità di confronto: istanza/contorno visibile, leggibilità,
identità verificabile, occlusione e regioni negative. Non sono nomi suggeriti dal modello.
Conservare gli originali del proprietario e scrivere nuove generazioni esterne.
Completare prima i 12 fotogrammi Ghent già esposti: tutte le facce visibili e i casi
negativi, con Unknown quando non leggibili. Congelare le aggiunte prima delle nuove
predizioni; dichiarare che questi fotogrammi sono già stati esposti nello sviluppo.
Un nuovo campionamento video richiede un successivo protocollo e budget separati.

Ghent non diventa training dopo essere stato usato per sviluppo. Il Modern storico
riservato non certifica da solo il Modern corrente; servirà materiale indipendente
corrente prima di dichiarazioni finali. SCF-088 congela il protocollo di una versione,
non resta aperta indefinitamente per ogni futura espansione.

## 4. Pilota, export e confronto — SCF-095/097/098

Dopo i gate precedenti, proporre un solo run iniziale: seed/config congelati,
5 epoche, `epoch.base=4000`, batch iniziale 16, workers 0. Provare batch 32 o un worker
solo nel preflight, prima del congelamento, se memoria/throughput lo giustificano.
Mantenere loss, architettura, AdamW e warmup upstream; niente coppie speciali per
Ugin/Saga, soglie per carta o ricerca estesa degli iperparametri.

Questi valori sono proposte, non un config eseguibile verificato. La CLI non ha
`--batch`, `--steps` o ripresa esatta: batch e dimensione epoca appartengono al TOML.
L'output di ogni comando deve essere una directory nuova. Conservare stato completo,
manifest, seed, device, dipendenze, durata/memoria, fallimenti e hash degli artefatti.

Ricostruire tutti i 500 embedding per il nuovo encoder e provare parità ONNX.
Confrontare inizialmente modelli con le stesse soglie correnti 0.62/0.05, rotation retry,
detector e selezione. Un'eventuale ricalibrazione segue come confronto separato e
dichiarato: non serve a nascondere regressioni del primo confronto.

Usare tutto il benchmark di sviluppo congelato, separando carte fisiche e decklist
broadcast, errori di detection, istanza, catalogo, identità, astensioni e Unknown.
Riportare anche latenza/memoria e distribuzione per identità, senza trattare punti
correlati come campioni indipendenti. Nessuna promozione con regressioni note non
spiegate; il candidato può essere respinto. Il test sintetico riservato misura solo
trasferimento sintetico. SCF-098 finale resta subordinata a protocollo SCF-088 e
materiale reale sufficiente: il pilota non chiude anticipatamente quella storia.

## Budget proposti e autorizzazioni separate

| Blocco | Limiti proposti | Gate prima dell'esecuzione |
| --- | --- | --- |
| Ambiente e smoke CPU/MPS | Download dipendenze ≤3 GiB; ambiente/cache ≤8 GiB; un peso ImageNet ≤32 MiB; 45 minuti di prove dopo setup | Accettazione SCF-064 e autorizzazione SCF-089–092 con questi limiti |
| Riferimenti e scene | 500 immagini, ≤128 MiB totali e ≤3 MiB ciascuna; preview 32 scene ≤128 MiB, corpus complessivo ≤4 GiB | Manifest delle partizioni, provenienza e budget accettati; preview verificata prima di scalare |
| Pilota riconoscitore | Un run, massimo 5 epoche e 2 ore; output ≤2 GiB | CPU/MPS, recupero, dati e config accettati; autorizzazione del run |

Per il training proporre una riserva libera di 10 GiB, più prudente del minimo
2 GiB già approvato per i soli riferimenti; ricontrollarla prima di ogni fase.
I tetti sono protezioni proposte, non stime di durata garantite. Se incompatibili
con dipendenze o workload, fermarsi e presentare le misure; niente aumenti automatici,
job notturni impliciti o download che superano il tetto prima del controllo.
Se scade il budget di tempo, salvare in modo verificabile e dichiarare il run interrotto.

## Prima consegna eseguibile e verifica del piano

Il prossimo incremento è SCF-089/090, quindi le prove SCF-091/092; il lavoro su
recupero e dati segue senza avviare automaticamente il training. Il proprietario
approva i limiti del primo blocco prima di download/installazione. Nessun nuovo
permesso browser, backend, upload di fotogrammi o pubblicazione.

Questa consegna modifica solo documentazione: verificare link locali, unicità degli
ID e grafo delle dipendenze; nessun risultato Torch/MPS o test di codice è attribuito
al piano. Negli incrementi di codice eseguire i controlli richiesti dal repository
oltre alle prove tecniche del singolo gate.

Fonti tecniche: [audit checkpoint](checkpoint-availability-20261024.md),
[trainer upstream al pin](https://github.com/ryangswe/riftsight-vision/tree/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/cardvision/train_recognizer),
[compositi upstream al pin](https://github.com/ryangswe/riftsight-vision/blob/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/cardvision/composites/commands.py),
[partizioni reali](partition-delivery-20261022.md).
