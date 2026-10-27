# SCF-064 — inizializzazione addestrabile: verifica delle fonti

Verifica del 2026-10-24, sola lettura. Nessun peso scaricato, training, contatto con
l'autore o upgrade dell'ambiente. Prosegue il piano approvato dopo il banco Modern-500.
SCF-064 è In Review: la disponibilità pubblica controllata e il contratto del trainer
sono documentati; ambiente, acquisizione dei pesi e budget appartengono agli incrementi successivi.

## Che cosa è stato effettivamente controllato

- [API delle release CardVision](https://api.github.com/repos/ryangswe/riftsight-vision/releases?per_page=20):
  cinque release restituite. v0.1.0 contiene otto asset: detector/recognizer ONNX,
  banco, catalogo, regole, gruppi, manifest e checksum. Nessun `.pt`, `.pth` o
  `.safetensors` negli asset enumerati. Le quattro RC 0.2 non hanno asset binari aggiunti.
- [Repository Hugging Face One Piece](https://huggingface.co/JuicyKaraageNo1/kenbunshoku-onepiece),
  [metadata API](https://huggingface.co/api/models/JuicyKaraageNo1/kenbunshoku-onepiece):
  revisione `5526f531863381745780f4377f1cae767077ca77`, undici file enumerati,
  detector e riconoscitore soltanto ONNX. Licenza dichiarata nei metadata: Apache-2.0;
  non è un'approvazione della distribuzione di artwork o nuovi output Magic.
- [Note delle release recenti](https://github.com/ryangswe/riftsight-vision/releases):
  v0.2.0rc4 mantiene i modelli della release `201478a00d6ef6ba`. Non si aggiorna
  il codice installato per il solo fatto che esistono RC più recenti.

Le risposte JSON complete, hash e il piccolo comando di acquisizione metadata
(max 1 MiB/fonte, timeout 20 s) sono conservati fuori Git in
`/Users/yureeh/scryframe-research/checkpoint-availability-20261024`.
La pagina HTML Hugging Face non era disponibile nel tool web; la sua API pubblica
ha risposto correttamente e fornisce il riferimento alla revisione e l'elenco file.
Non si conclude che non esista un checkpoint altrove o privatamente: non è stato
individuato nei due canali pubblici controllati. Nessun autore è stato contattato.

## Compatibilità nel codice fissato

Fonte locale pulita al pin `b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc`:

- [model.py](https://github.com/ryangswe/riftsight-vision/blob/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/cardvision/train_recognizer/model.py):
  MobileNetV3-Small, proiezione/normalizzazione a 128 dimensioni; `read_start`
  verifica tutte le chiavi e forme dei tensori, e registra SHA-256. Caricamento
  PyTorch ristretto o safetensors; un ONNX non è uno degli input del trainer.
- [Guida upstream](https://github.com/ryangswe/riftsight-vision/blob/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/docs/adapt-your-game.md):
  `init="imagenet"` è il default; accetta anche `best.pt`/`last.pt` compatibili
  o l'export `.safetensors`. `init="random"` è un controllo tecnico, non la
  scelta iniziale per l'esperimento Magic.
- [loop.py](https://github.com/ryangswe/riftsight-vision/blob/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/cardvision/train_recognizer/loop.py):
  il checkpoint salva encoder, classi, epoca, punteggi e config. Non salva lo stato
  completo optimizer/scheduler/RNG. Il warm start dei pesi **non è ripresa esatta**
  di una sessione interrotta. SCF-094 deve risolvere/verificare il recupero prima
  di un lavoro lungo, senza attribuire al codice una funzionalità che non possiede.

Non sono stati eseguiti import/addestramento Torch o prove MPS in questa verifica.
Sono contratti del sorgente, non compatibilità runtime dimostrata.

## Percorso raccomandato, già previsto dal piano approvato

1. Conservare i modelli Riftbound originali e il banco da 500 come controllo immutato.
2. In assenza di un checkpoint compatibile fornito successivamente, usare il default
   upstream ImageNet per il primo riconoscitore Magic. Sarà un nuovo encoder Magic
   con backbone inizializzato da ImageNet, non la continuazione esatta dell'ONNX Riftbound.
3. Prima del download, fissare versione torchvision, URL/checksum dei pesi,
   provenienza e limiti in SCF-089/090. Nessun checksum di un file mai acquisito
   viene inventato qui; i diritti di pubblicazione restano una revisione distinta.
4. Validare CPU/MPS e checkpoint/export; poi definire dataset e budget separati.
   Ricostruire il banco per ogni encoder: gli embedding del modello originale
   non sono riutilizzabili con uno spazio appreso diverso.
5. Confrontare il candidato sul protocollo congelato. Detector fisso finché non
   esiste evidenza di errori ricorrenti di localizzazione. COCO è il possibile
   avvio upstream del detector, non un checkpoint del riconoscitore.

Nessuna conversione ONNX→checkpoint o architettura alternativa viene introdotta.
L'assenza dei checkpoint nei canali controllati non blocca il percorso ImageNet;
impedisce invece di promettere il fine-tuning diretto dei pesi rilasciati.
