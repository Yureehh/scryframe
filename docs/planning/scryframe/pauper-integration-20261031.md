# Pauper — integrazione privata e verifica

31 ottobre 2026. Incremento di SCF-145; non chiude l'espansione agli altri sei
formati né autorizza una distribuzione pubblica.

## Consegna

Pauper è disponibile nel selettore della build privata 1.0.0. La pool contiene
23.725 riferimenti per 10.956 carte e 197 identità token. Dettagli Scryfall,
facce alternative, bandite e release sono legati agli stessi ID e hash del banco.
Release Pauper: `3a611b5b41257a03`; snapshot del catalogo: 21 ottobre, bulk del 22.
Non è una verifica della legalità odierna.

Il builder esistente accetta la quarta pool soltanto quando la sua cartella è
presente e completa. I vecchi input a tre pool restano validi. Configurazioni,
messaggi e percorsi accettano esplicitamente Pauper; niente percorsi arbitrari,
nuovi permessi, nuove dipendenze o download di immagini in questo incremento.
La pool non disponibile viene disabilitata prima di Start.

Modelli, soglie 0,70/0,05, rotation retry e selezione spaziale restano invariati.
I file dei banchi Modern/Standard/Pioneer sono identici al controllo. Nel worker
compilato cambia soltanto l'enumerazione finita dei percorsi asset ammessi.
Le immagini di riferimento Pauper erano già state eliminate dopo la costruzione.

## Confronto riproducibile

I worker reali sono stati eseguiti in WebGPU nel browser integrato, usando i cinque
screenshot già disponibili: tabletop, Arena, MTGO, borderless ed Endstep.

- 36 punti appaiati Modern/Pioneer: nessun cambiamento di identità o astensione.
- 17 punti MTGO/Endstep con Pauper: 10 match; gli altri restano Unknown.
- I tre Urza, Island, Generous Ent, Firewild/Fieldmist Borderpost sono riconosciuti.
- Restore Balance, Bonecrusher Giant e Brainsurge restano Unknown nella pool
  Pauper: non si cerca silenziosamente fuori formato.
- Nessun match sui negativi del confronto. Campione piccolo e già esposto allo
  sviluppo: non è una misura di accuratezza generale o un test finale.
- Vexing Bauble/Springleaf Drum tabletop e i bersagli Arena restano irrisolti;
  l'espansione Pauper non viene descritta come una loro correzione.

Caricamento misurato del worker Pauper: 1.693 e 2.699 ms in due avvii. Sono tempi
di inizializzazione del worker, non hover→immagine. Le misure degli altri banchi
variano durante i controlli concorrenti: nessuna regressione o accelerazione viene
attribuita al catalogo da questo solo ordine di esecuzione. Il valore heap della
pagina non misura la memoria del worker/GPU e non costituisce un picco RAM.

## Prove native

macOS 26.7.1, Apple M2, 8 GiB RAM. Versioni delle applicazioni installate:
Chrome 156.0.8078.74; Brave 156.1.98.60.

Entrambi hanno selezionato Pauper, avviato la cattura video locale, mostrato
Firewild Borderpost con immagine completa e link Scryfall, applicato il pin e
superato Stop con rimozione dell'anteprima e cattura spenta. Chrome è stato provato
nel profilo dedicato Scryframe QA 20261028. La fixture usa bersagli dichiarati
che inviano il punto tramite evento; non è una prova di hover spontaneo su Twitch.

Un primo avvio Chrome è stato rifiutato con il messaggio di cattura indisponibile;
le interazioni successive non avevano effetti finché il proprietario ha chiarito
di aver spento il computer. Dopo la riapertura, avvio e riconoscimento sono passati.
Non si attribuisce retroattivamente la prima causa al computer spento senza prova.
Un indice AX scaduto durante Stop Brave è stato rifiutato prima dell'azione;
riletti i controlli, Stop è passato. Nessuna cattura è rimasta attiva a fine prova.

## Verifiche e provenienza

- Build TypeScript strict e 225 test estensione passati.
- `uv sync --locked --all-packages --extra learning` passato.
- Ruff check/format e mypy strict passati.
- Test completi repository: 524 passati, 10 skip; controlli mirati inventario/pool:
  17 passati. Nessun download di dataset richiesto dai test.
- 81 file del pacchetto verificati rispetto a dimensioni e SHA-256.

Ricette, risultati e screenshot privati:
`/Users/yureeh/scryframe-research/pauper-integration-20261031-v1/`.
File principali: `preparation-summary.json`, `worker-comparison.json`,
`comparison-summary.json`, `system.json`, `chrome-pauper-preview.txt/png`,
`brave-pauper-preview.txt`, log dei controlli.

Pacchetto aggiornato nel percorso già installato
`maintenance-20261026/browser-format-popup-candidate-v10-1.0.0`, mantenendo
l'identità dell'estensione. Ripristino indipendente APFS in
`pauper-integration-20261031-v1/rollback-installed`. Nessuna pubblicazione.

## Accettazioni e lavoro aperto

Il proprietario conferma che hover a 120 ms e cache immagini sono abbastanza
rapidi per la v1. Questo accetta la reattività osservata; non trasforma i tempi
dei timer in una misura completa della latenza, né chiude la profilazione SCF-110.

Il proprietario richiede di completare tutti i sette formati prima di chiudere
SCF-145: nessuno scorporo Pauper e nessun nuovo ID. Restano aperte le prove
tabletop/siti SCF-105/118, il dominio digitale SCF-108 e il completamento della
beta SCF-120. Non si inventano esiti di tester, siti o sistemi operativi.
