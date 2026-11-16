# SCF-108 — terre di Urza su Endstep

Segnalazione del proprietario: Urza's Power Plant e Urza's Tower non vengono
riconosciute nel video Endstep fornito come screenshot. Prova privata su questo
esempio, non validazione generale di Endstep. Nessun nuovo footage, riferimento,
training, soglia, permesso o pubblicazione. La storia rimane aperta.

## Diagnosi e distinzione dei percorsi

Originale `codex-clipboard-5770baca-e6ea-444b-a89b-a825f426db50.png`,
2042×1298. Coordinate annotate sulla visualizzazione 1963×1248 e riportate alle
dimensioni originali. Hash e configurazione sono in `baseline-v1.json` esterno.

Il confronto usa **Modern**. Il proprietario non ricorda il formato selezionato.
Nei cataloghi installati Plant/Tower/Mine hanno rispettivamente 14/14/16 riferimenti
Modern, ma nessuno in Pioneer e Standard. Questo è un dato della snapshot, non
una nuova verifica della legalità corrente. Non si aggira il filtro usando Modern
quando un altro formato è stato selezionato.

- **Tower:** il difetto non si riproduce al punto centrale dello screenshot.
  Worker WebGPU corrente: nome corretto, similarità 0,972, margine 0,253.
  Formato sbagliato, un punto diverso e variazioni temporali restano spiegazioni
  possibili dell'esperienza riferita; nessuna è dichiarata causa confermata.
- **Plant:** fallimento riprodotto nel worker WebGPU. Un box quasi quadrato copre
  soprattutto l'illustrazione della carta ruotata. Il confronto propone Plant ma
  resta a 0,671, sotto tau 0,70; il recupero locale esistente non parte perché
  una faccia è già presente. Il ritaglio manuale completo identifica Plant.
- La pipeline CPU produce due box in parte sovrapposti su Plant. Quella WebGPU
  ne produce uno al punto verificato: l'ambiguità CPU non viene dichiarata causa
  del fallimento browser. Resize/interpolazione diversi possono cambiare le
  proposte; nessuna deduplicazione basata sull'identità è stata introdotta.
- Ruotare prima del **detector** il fotogramma di 90° recupera la faccia completa.
  Ruotare solo l'embedding, già previsto dal runtime, non può ricostruire i pixel
  persi da un ritaglio errato. I tentativi locali non ruotati non risolvono il caso.

Il controllo preliminare della terra più a sinistra era etichettato per errore
Urza's Cave; il modello propone Crystal Grotto. Quel nome preliminare non è truth
verificata e non entra nelle misure di correttezza o nel confronto browser.

## Correzione circoscritta

Se il passaggio globale ha **esattamente una faccia sotto il puntatore**, il suo
crop è stato effettivamente riconosciuto e l'esito resta Unknown, il worker prova
una sola nuova localizzazione su un fotogramma ruotato di 90° antiorari.

- Stessa sorgente originale, detector, embedding, banco, soglie e runtime.
- Puntatore e contorno vengono trasformati e poi riportati nelle coordinate originali.
- Le selezioni già corrette e quelle globalmente ambigue non entrano nel tentativo.
- Anche il secondo passaggio deve avere una sola faccia sotto il puntatore e una
  predizione accettata. L'identità non viene usata per risolvere l'ordine nelle pile.
- Il box riportato deve avere **IoU almeno 0,5** con quello iniziale e non intersecare
  nessun'altra proposta originale. È un vincolo geometrico, non una nuova soglia
  di similarità o una prova assoluta dell'ordine delle superfici.
- Un recupero valido sostituisce il vecchio contorno del bersaglio, senza duplicarlo.
- Stessi limiti di pixel e freschezza di due secondi. Nessuna coda o secondo worker.
  Stop sopprime il risultato anche durante questa elaborazione.
- Le due finestre locali dei casi senza alcuna faccia rimangono separate e invariate.
  Il massimo resta tre chiamate alla pipeline per frame: globale + due finestre
  quando assente, oppure globale + una rotazione quando identificazione respinta.

## Regressione reale

Piano congelato `regression-plan-v1.json`: **36 punti per variante**, dai tre
screenshot precedenti, dall'esempio borderless e da Endstep. Le etichette storiche
irrisolte restano tali; non si calcola precisione da questo campione esposto.
Il worker prodotto dal builder privato gira nel browser integrato su loopback,
backend **WebGPU/WebGPU**. Nessun hook diagnostico entra nella build candidata.

| Punto | Build precedente | Candidata | Tempo worker candidata |
| --- | --- | --- | --- |
| Endstep, Plant | Unknown | Urza's Power Plant | 180 ms |
| Endstep, Tower | Urza's Tower | Urza's Tower | 119 ms |
| Endstep, Mine | Urza's Mine | Urza's Mine | 217 ms |
| Endstep, Island | Island | Island | 62 ms |
| Endstep, Generous Ent | Generous Ent | Generous Ent | 70 ms |
| MTGO precedente, Fieldmist Borderpost | Unknown | Fieldmist Borderpost | 241 ms |

Solo due dei 36 esiti cambiano, entrambi verso il nome corretto nei punti indicati.
Gli altri 34 restano invariati; i cinque punti negativi sono Unknown in entrambe
le varianti. Nessuna nuova confusione osservata in questo confronto limitato.
Tempi da singole misure, esclusi dwell, cattura, trasporto e immagine Scryfall:
non sono un benchmark realtime né prova di stabilità su una live.

## Codice, test e review

Modificati soltanto worker, helper geometrici del recupero locale e rispettivi test.
Il test worker aggiunto è stato eseguito rosso prima della modifica. Copre recupero,
puntatore/box dopo rotazione, ambiguità locale, box di un'altra superficie,
budget scaduto e Stop durante il nuovo tentativo. Il test geometrico verifica
che il box corretto non inglobi un vicino. Il guard delle ambiguità globali resta
coperto dai test precedenti. **Build strict e 221 test estensione passano.**

Review manuale mirata alla modifica e ai consumatori: nessun refactoring del lavoro
preesistente, nuova dipendenza o modifica del protocollo di produzione. Il worker
temporaneo usato per leggere i box grezzi è separato e non distribuibile; le sue
tracce non vengono trattate come evidenza di un'anteprima corretta. La candidata
confrontata usa il protocollo normale.

Directory privata: `/Users/yureeh/scryframe-research/endstep-diagnosis-20261030`.
`baseline-v1.json`, `browser-baseline.json`, `browser-raw-results.json`,
`local-probe-v1.json`, `rotation-probe-v1.json`, `browser-regression-v1.json`,
`regression-summary-v1.json` e `browser-candidate/private-build.json` permettono
la riproduzione. Nessun crop o riferimento artistico è stato scaricato/salvato.
Gli screenshot originali e le annotazioni del proprietario restano intatti.

Un comando iniziale per aggiungere il test usava un percorso relativo alla root
mentre la directory corrente era quella dell'estensione: il file non esisteva,
nessuna scrittura; rieseguito sul percorso assoluto. La console browser non esponeva
i log del worker: nessuna diagnosi è stata dedotta dai log vuoti; la sola prova
locale temporanea ha poi reso visibili i box nel proprio risultato diagnostico.

## Limiti residui

Una doppia proposta globale continua ad astenersi. La correzione non unisce
automaticamente duplicati, non riconosce carte nascoste e può rifiutare espansioni
che intersecano altre proposte. Tower non viene dichiarata “bug risolto” perché
riesce già nella riproduzione; per il retest utilizzare Modern. Una prova sullo
screenshot non certifica la live originale, il sito Endstep direttamente o tutte
le lingue/artwork. Arena conserva i limiti già documentati.

## Consegna finale

Controlli eseguiti: `uv sync --locked --all-packages --extra learning`, Ruff check,
Ruff format e mypy (141 sorgenti) passati; pytest **516 passati, 10 skip**, 260,88 s,
con basename temporaneo univoco per non riusare output esclusivi Pokémon.
TypeScript strict/build e **221 test dell'estensione** passati. Link locali e
`git diff --check` verificati. I parametri di recupero e i valori correnti
hover/polling/contorni sono sincronizzati nell'[inventario](parameter-inventory-20261027.md).

Modelli, banchi e cataloghi dei tre formati rimangono identici. Il pacchetto
quotidiano è aggiornato nei soli `inference-worker.js` e `local-recovery.js`,
oltre alla provenienza. Copie precedenti dei due file e della provenienza in
`rollback-code`; tutti i **74 sigilli verificati** prima e dopo.
**Reload confermato in Chrome (profilo abituale) e Brave** con testo nativo
`Reloaded`. Il profilo QA Chrome, che non contiene Scryframe, non è stato modificato;
la sua finestra vuota aperta durante il controllo è stata chiusa.

Schede tecniche, pagina di confronto e server loopback chiusi. Nessuna cattura
avviata o mantenuta durante il Reload. Restano separati il retest del proprietario
sul video originale e la verifica generale dei siti/browser; nessun Done automatico,
commit, push o pubblicazione. La causa del mancato Tower nella live rimane non
riprodotta: non si presenta come risolta una causa non confermata.
