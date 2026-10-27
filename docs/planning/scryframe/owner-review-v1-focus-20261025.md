# Accettazione delle consegne e priorità v1

Decisione del proprietario, 2026-10-25:
«Puoi chiudere tutto cio che è in review e ritieni finito».
Il proprietario chiede inoltre di privilegiare la v1 utile rispetto al
perfezionamento dei casi difficili. Questa accettazione condizionata si applica
alle undici consegne verificate sotto, non al completamento dell'intero prodotto.

| Storie accettate | Evidenza e ambito chiuso |
| --- | --- |
| SCF-064 | [Audit checkpoint](checkpoint-availability-20261024.md): canali pubblici enumerati e contratto trainer verificati, nessun checkpoint addestrabile individuato. Non afferma che non possa esistere altrove. |
| SCF-141 | [Banco/browser](modern500-browser-20261024.md): confronto, build privata coerente da 500, prove Chrome/Brave e backup integro. Interruzioni già rinviate restano documentate in SCF-110; rollback UI completo non rieseguito. |
| SCF-089/090 | [Fondazione](training-foundation-20261024.md): inizializzazione ImageNet verificata, ambiente esterno fissato per il riconoscitore. Nessun YOLOX training o diritto di pubblicazione implicito. |
| SCF-030/091/092 | Stessa fondazione: operazioni CPU/MPS, aggiornamenti, checkpoint/export e confronto del workload effettivamente eseguiti per il riconoscitore selezionato. Non preflight del detector. |
| SCF-094 | Recupero completo dimostrato al confine di epoca, workers=0, stesso runtime/dispositivo/configurazione. Non ripresa esatta a metà epoca o fra dispositivi. |
| SCF-093 | [Dati](training-data-20261024.md): 1.950 scene, split delle identità, controllo del leakage e provenienza. Sintetici non dichiarati equivalenti a tornei reali. |
| SCF-095/097 | [Pilota/export](training-pilot-results-20261024.md): cinque epoche, checkpoint, banco candidato, parità FP32 e confronto. Esperimento concluso con candidato respinto; FP16W escluso. Nessuna sostituzione del modello installato. |

Controllati nuovamente gli artefatti JSON di checkpoint, decisione, ambiente/dati e
pulizia; gli hash di detector, riconoscitore, banco e catalogo installati coincidono
con il manifest privato da 500. Le prove di esecuzione e browser citate sono quelle
delle rispettive consegne, non nuove prove effettuate per questa chiusura.

## Priorità della v1

- Conservare il modello originale e il banco da 500 come configurazione corrente.
- Non bloccare la v1 sul riconoscimento perfetto di carte piccolissime, riflessi,
  occlusioni forti o pile difficili: mantenere Unknown/astensione e limiti espliciti.
- SCF-088 e SCF-100 rimangono aperte: serve ancora una decisione concreta sul
  protocollo della versione e sul minimo ambito spaziale da accettare per v1.
- La soglia candidata 0,70/0,05 non è installata né approvata da questa indicazione
  generale; nel browser resta 0,62/0,05. Non attribuire al piccolo campione una
  certificazione di accuratezza generale.
- SCF-137 resta una proposta: scelta manuale delle istanze nei casi ambigui di
  SCF-100. Il proprietario ne chiede una spiegazione, non ne autorizza ancora
  l'implementazione. Può essere rinviata tramite successiva decisione esplicita
  sul percorso v1; nessuna dipendenza cambia silenziosamente.
- Sicurezza dei messaggi, freschezza, Stop, privacy e revisione dei diritti di
  pubblicazione restano requisiti. Nessuna nuova acquisizione/training/release.

## Aggiornamento delle fonti sui modelli offerti

Riletti il 2026-10-25 i metadati pubblici, senza scaricare pesi:

- [Release CardVision](https://github.com/ryangswe/riftsight-vision/releases): sette
  record enumerati dall'API, inclusi v0.2.0 e v0.3.0rc1. Solo v0.1.0 presenta
  asset binari nell'elenco: detector/recognizer ONNX, banco/catalogo/regole/gruppi,
  manifest e checksum. Nessun checkpoint trainer negli asset enumerati.
- [One Piece](https://huggingface.co/JuicyKaraageNo1/kenbunshoku-onepiece): revisione
  `5526f531863381745780f4377f1cae767077ca77`, undici file enumerati, modelli ONNX;
  nessun `.pt`, `.pth` o `.safetensors`. Non scaricati o provati su Magic.

Il tool web non ha aperto le API; recupero JSON riuscito con urllib standard,
User-Agent applicativo, timeout 20 s e limite 1 MiB per risposta. Nessun upgrade
del sorgente fissato o contatto con l'autore. I checkpoint Magic prodotti dal
nostro pilota esistono privatamente e permettono continuazioni future; il candidato
attuale resta respinto e un altro training richiede un piano separato.

Solo documentazione/stati cambiati: verificare collegamenti, ID, grafo e diff;
nessuna nuova suite di training/browser richiesta da questo aggiornamento.
