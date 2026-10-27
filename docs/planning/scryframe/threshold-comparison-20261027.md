# SCF-088 — confronto globale 0,68 / 0,70 / 0,72

Confronto richiesto dal goal corrente sui parametri della ricerca. Protocollo
congelato prima delle predizioni, stessi quattro campioni di sviluppo Ghent, banco
completo da 60.176 riferimenti, modelli originali, margine 0,05 e rotation retry
realmente rieseguito. Nessun training, acquisizione, annotazione nuova, dato
riservato o modifica della build installata.

Ricetta, hash di manifest/modelli/banco/catalogo, comandi, log ed eventi privati:
`/Users/yureeh/scryframe-research/threshold-comparison-20261027`.
Dodici run concluse con codice zero in 273,06 s. Header delle evidenze verificati
contro i tre valori tau e il rotation retry attivo. Input congelati invariati;
0,70 riproduce esattamente gli eventi e gli esiti dei quattro campioni precedenti.

| Campione | tau 0,68 | tau 0,70 | tau 0,72 |
| --- | --- | --- | --- |
| Storico 106: corretti / errati / mostrati con truth Unknown | 18 / 2 / 16 | 18 / 1 / 16 | 18 / 1 / 15 |
| Revisionato 117: corretti / errati / mostrati con truth Unknown | 58 / 0 / 9 | 58 / 0 / 9 | 58 / 0 / 9 |
| Negativi semplici 160: nomi mostrati | 0 | 0 | 0 |
| Negativi difficili 158: nomi mostrati | 0 | 0 | 0 |

I campioni condividono la registrazione e parte dei frame: non sommarli come
osservazioni indipendenti. I 58 corretti includono 37 target tabletop e 21
immagini broadcast. Unknown non è né una risposta corretta né una dimostrazione
di errore. Non sono dati per certificare il 95% sul Modern o su altri formati.

## Decisione minima

Mantenere la configurazione privata approvata 0,70/0,05:

- 0,68 aggiunge una risposta errata nel controllo storico, Urza's Saga indicata
  come Farewell, senza recuperare ulteriori corretti verificati.
- 0,72 conserva corretti ed errore noto; rimuove una risposta Overgrown Tomb con
  truth Unknown. Non sappiamo se quella soppressione migliori l'esperienza.
  Cambia anche la stampa selezionata di Elegant Parlor, senza cambiare l'identità
  Oracle corretta: la differenza è conservata negli eventi, non contata come errore.
- Nessuna ragione osservata per variare ora il margine o addestrare pesi soltanto
  perché esiste un'altra manopola. I parametri e i costi restano spiegati in
  [ricerca e soglie](search-parameters-20261026.md).

Non promuovere un valore perché più alto. La regola privata rimane fissata per
le prossime prove UX; una modifica futura richiede un confronto globale e
regressioni esplicite. La calibrazione degli altri formati e i criteri pubblici
non sono dimostrati da questo confronto Modern. Il proprietario ha accettato
il 2026-10-27 la chiusura di SCF-088 per la calibrazione privata; criteri e
validazione pubblica restano in SCF-121.

I risultati non misurano latenza browser o continuità video. Il costo di ciascuna
run è registrato solo come costo del job locale. Per il problema distinto dei
contorni, vedere [audit ai punti annotati](outline-point-audit-20261027.md).
