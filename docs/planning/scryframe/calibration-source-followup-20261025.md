# SCF-088 — nomi mostrati e prima prova temporale sui negativi

Seguito del [lotto di contesto](context-data-results-20261025.md), senza nuove
acquisizioni. Modello installato, banco da 500, soglie e selezione restano invariati.

## Nove identità riviste sulla fonte

Generazione esterna:
`/Users/yureeh/scryframe-research/ghent-displayed-unknown-review-20261025`.
La revisione usa i dodici frame già esposti, rotazioni dei ritagli e i nomi stampati
nel bulk multilingue esistente. Nessuna nuova immagine Scryfall scaricata.

| Frame / punto | Identità sostenuta dalla fonte | Supporto |
|---|---|---|
| 600 / B006 | Devourer of Destiny | Titolo francese, stessa illustrazione di 1200/B011 già nominata |
| 1200 / B010 | Sowing Mycospawn | Titolo francese «Myco-engeance féconde» e metadati locali |
| 1200 / B014 | Haywire Mite | Titolo francese «Puce détraquée» e metadati locali |
| 3000 / B009 | Disruptor Flute | Titolo francese «Flûte du perturbateur» |
| 6000 / B024 | Shang-Chi, Master of Kung Fu | Titolo inglese nella decklist broadcast |
| 6000 / B027 | Ouroboroid | Titolo inglese nella decklist broadcast |
| 6000 / B029 | Formidable Speaker | Titolo inglese nella decklist broadcast |
| 6600 / B015 | Grafdigger's Cage | Titolo francese «Cage du fossoyeur de graf» |
| 8400 / B005 | Sowing Mycospawn | Titolo italiano «Micoprogenie Disseminante», stessa illustrazione di 1200/B010 |

V12 conserva tutti i 117 punti e passa il validatore upstream. Ora ci sono 64 punti
con nome e 50 identità distinte; nomi, lingue, Oracle ID, hash e provenienza sono
in `title-mapping.json`, `protocol.json` e `source-reviewed-v12/review-report.json`.
Manifest: `e6894d4770e748c602fdff120726346b6c165e16856ff7fd273cd30eee142e17`.

Non è un test cieco: le predizioni erano state viste, i nomi sono assistiti dalla
fonte e non revisionati indipendentemente da una persona. Nessun prefill o copia
automatica dei suggerimenti; coordinate, tipi e leggibilità restano invariati.
Il precedente tentativo di nominare B029 come Boreal Druid resta ritirato: il titolo
documentato è Formidable Speaker. Nessuna modifica retroattiva delle generazioni.

## Stesse predizioni, accounting più completo

Riapplicati i sei bracci globali alle identiche righe di predizione del campione
da 117. Non occorre rieseguire il modello per una sola revisione delle etichette.

| Tau / margine | Corretti | Errati | Mostrati Unknown | Non mostrati | Ambigui |
|---|---:|---:|---:|---:|---:|
| 0,62 / 0,05 attuale | 39 | 3 | 0 | 74 | 1 |
| 0,62 / 0,10 | 39 | 2 | 0 | 75 | 1 |
| 0,70 / 0,05 | 36 | 1 | 0 | 79 | 1 |
| 0,70 / 0,10 | 36 | 1 | 0 | 79 | 1 |
| 0,75 / 0,05 | 36 | 1 | 0 | 79 | 1 |
| 0,75 / 0,10 | 36 | 1 | 0 | 79 | 1 |

Sul tavolo: 28 corretti, un errato, 52 non mostrati e un ambiguo; sulle decklist:
11 corretti, due errati e 15 non mostrati; sette punti non di gioco non mostrano nulla.
I nove nomi appena revisionati corrispondono a predizioni già corrette: nessun
miglioramento del modello deriva da questa revisione.

Nessuna soglia promossa. Il margine 0,10 evita un errore broadcast in questo campione,
ma perde una Urza's Saga corretta nel controllo originale da 106 punti. Tau ≥0,70
perde tre corretti nei 117: Violent Outburst, Misty Rainforest e Grafdigger's Cage.
I due campioni condividono frame e gruppo; non sono osservazioni indipendenti.

## Negativi temporali: esecuzione effettiva

Generazione esterna:
`/Users/yureeh/scryframe-research/ghent-temporal-negatives-20261025`.
Usati solo gli 80 frame già autorizzati: quattro finestre di venti secondi, 1 Hz.
Prima dell'inferenza fissati due punti per finestra: tavolo vuoto e banner broadcast.
Tutti i 160 punti sono stati controllati sulla fonte; una mano occasionale resta
un negativo, non una carta nascosta inferita.

Il primo manifest è stato respinto dal validatore per cinque metadati sorgente
obbligatori mancanti, prima dell'inferenza. La versione corretta conserva punti e
etichette, supera il validatore e viene congelata prima dell'esecuzione.

Un'esecuzione del valutatore CardVision fissato, con modelli/banco/soglie originali
e rotation retry attivo, ha elaborato 80 frame e 160 punti. Anche dopo il replay
del controllo installato delle ambiguità: **0 nomi mostrati su 160 negativi**,
80 sul tavolo e 80 sul banner. Exit code 0; durata locale del comando 13,32 secondi,
non una promessa di latenza browser.

Sono otto percorsi separati di puntatore fermo, su 80 secondi unici di video;
due condizioni per frame non raddoppiano il video indipendente. Campionamento a
1 Hz, sfondi semplici e un solo evento: non misura le transizioni fra campioni,
i falsi tooltip di una sessione browser, pile o negativi difficili. Nessun intervallo
di confidenza o tasso generale per minuto è dedotto da questo risultato.

## Limiti e prossima decisione

Tutte le predizioni mostrate del campione hanno ora un nome di sviluppo; questo
non significa che tutte le carte visibili siano identificate o leggibili.
SCF-088 richiede ancora classificazione della leggibilità, negativi difficili e
criteri di versione accettati. SCF-100 mantiene il lavoro distinto sulle superfici
visibili nelle pile. Il candidato di training respinto non viene promosso.

Controlli effettivi: validazione dei due export, sei replay completi, inferenza
sugli 80 frame e replay dei 160 negativi, hash/provenienza e pulizia dei derivati.
Originali del proprietario, benchmark da 106 e asset installati preservati.
Nessun training, nuovo download, accesso riservato, modifica browser o pubblicazione.
Il repository cambia solo nei documenti: suite Python/TypeScript e prove native
non ripetute. Stati e approvazione restano sulla board, senza nuovi Done.
