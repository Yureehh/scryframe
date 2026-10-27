# Fondazione training Magic — esecuzione del 2026-10-24

Il proprietario ha autorizzato l'esecuzione del [piano pilota](training-pilot-plan-20261024.md)
con «ok perfetto implementa tutto». Questa consegna copre inizializzazione, ambiente,
prove CPU/MPS e recupero. Dati sintetici e pilota seguono i loro gate tecnici e budget;
nessun risultato di accuratezza Magic o promozione del modello è implicito.
Solo l'accettazione del proprietario chiude le storie consegnate In Review.

## Ambiente realmente installato — SCF-089/090

Mac Apple M2, arm64, 8 GiB RAM, macOS 26.7.1 build 25G241.

- Sorgente originale pulito: `b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc`.
- Venv nuova: `/Users/yureeh/scryframe-research/cardvision-training-20261024`.
- CPython 3.10.17; lock upstream invariato: Torch 2.14.1, torchvision 0.29.1,
  ONNX/ONNX Runtime 1.23.2. Nessun YOLOX installato.
- 41 wheel dipendenze/build tool, 229.355.753 byte compressi complessivi:
  URL, dimensioni e SHA-256 PyPI registrati prima dell'installazione con hash obbligatori.
- Installazione editable locale con setuptools 80.9.0; `uv pip check`: tutte le
  42 distribuzioni installate compatibili. Venv inizialmente circa 847 MiB.
- Inventario esterno delle 42 distribuzioni e 172 file di licenza/notice conservati.
  Nessuna dipendenza training aggiunta allo workspace Strixia.

Inizializzazione scelta: ImageNet tramite enum upstream MobileNetV3-Small,
10.306.551 byte, SHA-256
`047dcff4addef86ea5bc2eff13c9614dc11f47ab1160d0a71a25e7db994f4e1f`.
Controllato il prefisso ufficiale nel filename; conservato il checksum completo
acquisito. Cache preparata esplicitamente, senza download nascosto nel training.
Il nuovo encoder avrà proiezione/BN proprie: non è continuazione dell'ONNX Riftbound.
Diritti di distribuzione dei pesi derivati restano una revisione distinta; vedere
[l'inventario licenze](../../../products/scryframe/LICENSES.md).

## Prove reali — SCF-091/092 e aggregato SCF-030

Lo script [training_preflight.py](../../../scripts/scryframe/training_preflight.py)
riutilizza Encoder, ArcFace, loss contrastiva/negative, Step, AdamW, scheduler ed
export upstream. Input: tensori procedurali propri, quattro identità, batch 8 con
sei positivi e due negativi; nessuna carta Magic. Due aggiornamenti di riscaldamento
seguiti da venti misurati. Nessun fallback MPS abilitato.

| Verifica | CPU | MPS |
| --- | --- | --- |
| Forward/backward, gradienti/pesi/loss finiti, aggiornamento | Passata | Passata |
| Salvataggio/ricaricamento encoder ed export ONNX FP32/FP16W | Passata | Passata |
| Secondi per aggiornamento misurato | 0,3341 | 0,0700 |
| Picco RSS processo | 539.656.192 byte | 976.945.152 byte |

Differenza massima degli embedding iniziali CPU/MPS: `8.94e-8`; massima differenza
di loss sulle 22 operazioni: `5.72e-6`. Le tolleranze fissate sono rispettate.
Export verificato anche alle soglie upstream più strette: coseno almeno 0.9999
FP32 e 0.999 FP16W. Queste misure riguardano il workload tecnico, non la velocità
completa della pipeline Magic. Il throughput include le sincronizzazioni del passo,
non il successivo controllo di finitezza di ogni parametro.

Una seconda prova con inizializzazione ImageNet, banco di 450 tensori e batch 16
ha completato su MPS refresh del banco e un aggiornamento upstream in 13,59 s,
con 1.189.101.568 byte allocati dal driver MPS al momento della misura.
È compatibilità del carico, non un benchmark di training completo o memoria di picco GPU.

## Recupero e contaminazione delle identità — SCF-094

Il checkpoint upstream originale non conserva testa/optimizer/scheduler/RNG.
La [patch delimitata](../../../scripts/scryframe/patches/README.md) opera nella copia
esterna `/Users/yureeh/scryframe-research/cardvision-training-source-20261024`,
lasciando il sorgente di inferenza pulito al pin originale.

La ripresa supportata è al termine di un'epoca, con `workers=0`, medesimi config,
dati, sorgente e dispositivo. Conserva encoder, ArcFace, optimizer/scheduler,
memoria del trainer, contatore, RNG Python/NumPy/Torch/MPS, curva e selezione best.
Snapshot nuovi pubblicati esclusivamente/atomicamente; caricamento ristretto
`weights_only=True`. Una porzione incompleta dell'epoca viene rifatta.

La prima prova ha riprodotto un rifiuto del loader ristretto: lo scheduler conservava
uno scalare NumPy. Il formato ora normalizza gli scalari senza indebolire il loader.
Le prove CPU e MPS confrontano il trainer interrotto dopo l'epoca 1 e ripreso fino
all'epoca 2 con un run continuo: stessi parametri, optimizer, RNG, memoria, loss,
scheduler e selezione. Config/schedule diversi e sovrascrittura sono rifiutati.

È stato inoltre individuato un leakage upstream: `TrainingSet` sceglieva l'artwork
degli occlusori da tutti i riferimenti, compresi quelli esclusi. Il pool ora contiene
solo le classi di training; i riferimenti esclusi restano disponibili al retrieval
di valutazione. Una prova specifica verifica questa separazione.

Evidenze eseguite nell'ambiente esterno:

- Trainer/recupero: **18 test passati**, 178,52 s.
- Recupero finale e regressione dataset, inclusa esclusione occlusori: **20 passati**,
  55,87 s.
- Recupero finale: **4 test passati**, 57,86 s, incluso mantenimento del best
  precedente quando l’epoca successiva peggiora.
- `git apply --check` della patch sul pin originale: passata.

La patch include test e conserva LICENSE/NOTICE e documenti legali upstream.
Il suo hash e quello del lock sono registrati in `training-source.json` e
`initial-state.json` esterni. Nessuna ripresa esatta su un altro dispositivo,
con più worker o in mezzo a un'epoca viene dichiarata.

## Preparazione dati — SCF-093 consegnata per revisione

[freeze_training_split.py](../../../scripts/scryframe/freeze_training_split.py) ha
prodotto un manifest 450 train / 25 unseen-development / 25 unseen-locked,
indipendente dall'ordine delle fonti e dalle predizioni. Le quote sono separate
dalle 450 metagame / 50 varietà del catalogo. Nessuna registrazione reale nel training.

Le stesse 500 immagini sono state riacquisite entro 128 MiB/3 MiB per immagine:
tutti i 500 hash coincidono con la generazione approvata. La preview sintetica è stata verificata prima del corpus, e l’audit dei pool
ha confermato l’esclusione delle identità riservate; vedere la
[consegna dati](training-data-20261024.md). Originali e derivati sono rimasti temporanei durante il pilota; dopo il confronto
sono stati eliminati, conservando provenienza e ricette: vedere il
[risultato e la pulizia](training-pilot-results-20261024.md).
Ghent rimane sviluppo; seconda registrazione riservata e non aperta.

## Verifiche workspace e limiti della consegna

Eseguiti: `uv sync --locked --all-packages --extra learning`, Ruff check e format,
mypy workspace (123 file) e controllo esplicito dei tre nuovi script.
Pytest workspace finale: **461 passati, 10 skipped**, 253,23 s. I dieci skip sono i test
immagini opzionali già esclusi senza Pillow nello workspace; non sono prove training.
Estensione: build TypeScript e **155 test passati**. Undici nuovi test leggeri coprono
split, duplicati, esclusività degli output e rifiuto del sorgente non revisionato.

Queste verifiche non provano accuratezza, calibrazione o nuovi comportamenti browser.
Modello/banco installati, soglie, permessi e secondo VOD non sono cambiati.
SCF-088/100 restano aperte; SCF-064/141 non vengono accettate automaticamente.

Evidenze private: `/Users/yureeh/scryframe-research/training-pilot-20261024`:
`wheel-inputs.json`, `environment.freeze.txt`, `dependency-inventory.json`,
`imagenet-provenance.json`, `cpu-v2/report.json`, `mps-v2/report.json`,
`device-comparison-v2.json`, `full-bank-smoke.json`, `recovery-regression.log`,
`recovery-final.log`, `training-source-v2.json`, `identity-partitions.json`.
La revisione finale vincola il recupero anche alle versioni runtime (OpenCV incluso):
quattro prove passate in 56,20 s, compreso il rifiuto di un runtime diverso.
