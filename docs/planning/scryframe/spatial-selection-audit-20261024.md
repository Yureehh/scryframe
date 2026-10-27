# SCF-100 — contorni e selezione con il banco corrente

Diagnosi del 2026-10-24, successiva alla
[revisione dei dodici frame](development-annotation-review-20261024.md).
Nessuna modifica dell'estensione, del modello o delle soglie; nessun nuovo download.

## Contorni su dodici frame

Riutilizzate le 224 proposte face della vera inferenza originale/500. Associazione
uno a uno tramite `greedy_match` e geometria del pin CardVision, senza usare i nomi
predetti per decidere quale istanza corrisponde a quale box.

| Superfici annotate non ignorate | Quantità | Associate con IoU dei rettangoli ≥0,5 |
| --- | ---: | ---: |
| Tavolo | 82 | 81 |
| Anteprime broadcast | 9 | 7 |
| Decklist broadcast | 30 | 27 |

Sono risultati sul sottoinsieme annotato, **non richiamo globale del detector**:
105 regioni di facce sono ignorate e le annotazioni non sono esaustive o verificate
indipendentemente. Non si calcolano AP o precisione da queste etichette parziali.

Delle proposte non associate, 8 ricadono prevalentemente in regioni esplicitamente
non-card: grafica/accessori sul tappeto e due confezioni nell'intervista a 4200 s.
Altre 101 restano non assegnate, senza essere dichiarate falsi positivi: possono
includere superfici ignorate, webcam e altre carte. Nessuna proposta non assegnata
ha IoU ≥0,5 con una faccia già associata; questo non dimostra assenza generale di
duplicati. I quadrilateri e i rettangoli circoscritti hanno sovrapposizioni diverse.

## Le pile non si risolvono ampliando il banco

Rieseguiti gli stessi dodici punti già dichiarati nel precedente diagnostico:
tre coppie visibili in due frame, ora con il banco installato da 500. Nessuna nuova
identità usata come verità. L'associazione agli ingombri manuali mantiene il criterio
precedente IoU ≥0,5 e distacco ≥0,10; gli ingombri posteriori sono approssimativi,
non geometria esatta delle parti nascoste.

| Esito | Upstream prima del controllo | Controllo installato |
| --- | ---: | ---: |
| Istanza associata correttamente | 2 | 2 |
| Vicino errato | 2 | 0 |
| Ambiguità | 0 | 6 |
| Nessuna predizione | 8 | 4 |

Il controllo impedisce ancora le due selezioni del vicino. **Non recupera
automaticamente la carta superiore.** Il banco da 500 non modifica questo risultato:
non è quindi giustificato cercare un'altra soglia o ordinare per dimensione/confidenza
per dichiarare risolto il problema. Non ci sono prove temporali dei confini da queste
immagini statiche; i limiti di continuità già rinviati a SCF-110 restano rinviati.

## Evidenza riproducibile e seguito

Radice esterna:
`/Users/yureeh/scryframe-research/ghent-exhaustive-development-review-20261024`.

- `spatial-audit.py` e `source-reviewed-v6/spatial-audit-v2/report.json`:
  controlli elementari di IoU/associazione passati, 12 frame e 224 proposte.
- `stack-current500.py`, `stack-current500/protocol.json`, `evidence.jsonl`,
  `replay.mjs`, `result.json`: inferenza exit 0 e replay dei 12 punti con la funzione
  della build installata. Nessuna nuova prova nativa Chrome/Brave.
- Primo tentativo dell'audit fermato prima dei conteggi: il timestamp registrato
  è un float intero, incompatibile con `:05d`; verificata l'integralità prima di
  convertirlo, scritto il risultato in una nuova generazione.

SCF-100 resta aperta. Prima di sostituire l'astensione serve un metodo che dimostri
quale superficie è sotto il puntatore, oppure la scelta manuale esplicita prevista
da SCF-137, con identità e istanze separate e senza dichiararla recupero automatico.
I falsi contorni sui ritagli broadcast restano un limite: nascondere tutte le carte
Unknown contraddirebbe la richiesta di mostrarne comunque i contorni.

## Lettura del testo e contesto già disponibile — SCF-088

Provata fuori dall'estensione la lettura locale `VNRecognizeTextRequest`, revisione
3 del framework macOS Vision, senza correzione linguistica o dizionario di carte.
Il testo procedurale proprio “Scryframe Test 123” viene letto; su tre istanze fisiche
Unknown, ciascuna in quattro rotazioni e ingrandita 3×, non viene estratta alcuna
parola. Non ne segue che ogni carta sia illeggibile per una persona, né che l'OCR
sia una soluzione al riconoscimento. Nessuna identità viene assegnata dall'OCR.

Una comparazione visiva separata trova corrispondenza tra 600/B001 e l'illustrazione
con titolo broadcast Kozilek's Command a 3600 s. È soltanto un finding da rivedere,
con provenienza in `source-text-probe/visual-findings.json`: il manifest dei 117
punti resta invariato. Le altre due istanze non vengono nominate per somiglianza.
Eliminate le 14 immagini derivate della prova (2.093.107 byte); restano ricetta,
osservazioni, hash e il solo fixture procedurale proprio.

Verificati inoltre gli hash di **72 fotogrammi temporali già conservati**, nelle
sei finestre del precedente pilota. Nessun nuovo download o accesso riservato.
`context-review-plan.json` fissa la successiva revisione di 19 punti fisici Unknown
che hanno contesto disponibile; 1200/2400/3600/5400 s non hanno finestre in quel lotto.
Una prima panoramica a contatti delle cinque finestre di gioco non autorizza a
propagare automaticamente le etichette: ci sono mani, spostamenti e carte ruotate.
La revisione individuale dei bersagli resta da eseguire, senza prefill dei nomi.

L'URL Melee 470109 leggibile nell'intervista è stato tentato come fonte di decklist:
il recupero ha restituito HTTP 403, e le due ricerche pubbliche mirate non hanno
restituito risultati. Nessun aggiramento, contatto o elenco ricostruito per supposizione.
Questo non impedisce la revisione del materiale locale già autorizzato.
