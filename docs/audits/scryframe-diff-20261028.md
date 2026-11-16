# Scryframe — review conclusiva del diff, 28 ottobre 2026

## Cosa cambia

Review manuale Ponytail delle modifiche non committate dopo l'audit globale
(c746e0e63287791275c5975ef18a3768698fb4d6), su base corrente
5223eaa58c9fc0cf41a1c8111b1df134c47624ef. Il focus riduce il lavoro di embedding
alle facce univoche sotto il puntatore; hover a 200 ms. Builder/archivio registrano
provenienza e preservano destinazioni occupate. Licenze e privacy distinguono
codice originale, contributi e asset di terzi. Carico: una sessione, un frame in volo,
2 acquisizioni/s, circa 60 mila riferimenti Modern. Nessun audit multi-agente o
cross-model viene dichiarato; questa non è una certificazione del codice intero.

Letti diff, caller e test pertinenti di pipeline/worker/focus, content dwell,
panel/render/image lifecycle, runtime e protocolli, builder e archivio Python,
LICENSE/NOTICE/CREDITS e privacy. Confrontato il pipeline upstream fissato, inclusi
splitByClass, aabb/coordinate, ricomposizione dei box e selection guard. I box raw
rimangono nel risultato; due facce sotto il puntatore non diventano una previsione
forzata. Pesi, banco, soglie e retry non cambiano.

## Problemi riprodotti e corretti

1. **Un pin o la lettura possono nascondere un errore persistente.** Il render
   manteneva l'immagine prima di valutare runtime failed o perdita sorgente.
   Ora caricamento/errore runtime, recognition failed e perdita definitiva della
   sorgente invalidano l'anteprima; Stop rimane disponibile. Un errore runtime
   dopo cambio scheda non viene più presentato come normale pausa.
   Test RED: pin/loading mostrava ancora il preview; tab paused/failed mostrava
   “Ready when you return”. Test GREEN: pin/lettura, errori e pausa coperti.
   Pin durante normale seek, pausa e nuove predizioni resta invariato.
2. **Una ricevuta JSON con oggetti di tipo errato produce traceback.** Con root=[],
   source=[], files=[null] o source.files=[null], il packager chiamava .get su liste
   o None. Ora rifiuta questi oggetti con ValueError prima della creazione del file.
   Quattro regressioni RED AttributeError, poi GREEN; nessun output o temporaneo
   residuo. È robustezza del tool locale, non un accesso remoto dalla pagina.

Nessun altro difetto bloccante individuato nel perimetro letto. Nessuna astrazione,
dipendenza o ottimizzazione non misurata aggiunta. Questa frase non garantisce
assenza di bug o massima efficienza.

## Riconciliazione dell'audit precedente

| Rilievo del 27 ottobre | Esito e prova |
| --- | --- |
| 1 Provenienza del codice assente | SCF-115 Done: source commit/dirty/hash e whitelist pubblica; test archivio esclude percorsi privati |
| 2 Output incompleto dopo errore | SCF-115 Done: catch rimuove solo output riservato; test CLI failure e output occupato |
| 3 Nomi ..release dentro repo | SCF-115 Done: separatore/segmento esatto; test CLI inside repo |
| 4 Percorsi Windows nel builder | basename/sep sostituiscono split('/'); nessuna prova browser/build nativa Windows dichiarata |
| 5 Istruzioni storiche accumulate | Rinviato: housekeeping documentale in SCF-123, senza cancellare provenienza; le regole correnti e la board prevalgono |

## Verifiche e limiti

Estensione: build TypeScript strict e **204 test passati**; archivio **11 passati**.
Repository: uv sync locked/all-packages/learning, Ruff check/format, mypy passati;
**514 passati, 10 skipped** (324,18 s), basetemp esterna nuova. La modifica finale
sul messaggio errore durante pausa è coperta dal successivo npm test completo;
non cambia sorgenti Python dopo il run root.

Prova nativa guida in nuovo profilo Chrome “Scryframe QA 20261028”, senza account:
Load unpacked → 1.0.0 → Start su video locale → Preparing recognition → Move over
a card / Looking at this card → Stop/Capture off → Reload/Reloaded → Remove.
La copia QA è rimossa e la sua finestra chiusa. Il profilo locale vuoto resta
identificabile per eventuali altre prove; profilo Juri e installazioni quotidiane
non modificati. Gli altri componenti preinstallati automaticamente nel nuovo profilo
non sono stati disattivati: è un profilo nuovo, non una prova di isolamento assoluto.
Il pacchetto di questa prova precede solo l'ultima correzione del testo in tab pausa;
il candidato finale è ricostruito separatamente e non viene dichiarato provato
nativamente su tutte le condizioni. Nessuna nuova anteprima corretta viene contata
in questa sessione come risultato ML.

Non verificati qui: tutti i siti/OS, Windows/Firefox/Safari, rete in ogni contesto,
qualità MTGO completa, latenza hover→immagine, soak, diritti di pubblicazione o
advisory nuovi delle dipendenze. SCF-105/118/120, SCF-108/110 e SCF-051 mantengono
questi limiti. Nessun push, messaggio esterno, nuovo download o training.

**Verdetto:** adatta a proseguire la prova privata con i limiti dichiarati;
non pronta per invio pubblico. Nessuna pretesa di codice “perfetto” o sicurezza assoluta.
