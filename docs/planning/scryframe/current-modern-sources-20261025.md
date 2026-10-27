# Fonti aggiuntive Modern e proposta di campionamento

Data: 2026-10-25. Ambito: SCF-080/083/088, metadati soltanto.
Nessuna acquisizione di video o frame, inferenza o transizione della board.

## Fonti e permessi

Il proprietario ha fornito questi URL in risposta alla richiesta di registrazioni
con permesso di conservazione e annotazione privata. Registriamo la sua attestazione;
non ne deduciamo permesso di training, redistribuzione o pubblicazione.

| Fonte | Titolo nei metadati | Durata | Caricamento |
| --- | --- | --- | --- |
| [xRqMTyZJRC0](https://www.youtube.com/watch?v=xRqMTyZJRC0) | Round 16 / Rei Hirayama vs. Mattia Oneto / Modern / PTMSH | 51:31 | 2026-07-18 |
| [1h7VeuQ2hyM](https://www.youtube.com/watch?v=1h7VeuQ2hyM) | Round 4 / Anthony Pepe vs. Toni Portolan / Modern / PTMSH | 44:27 | 2026-07-18 |

Entrambi sono pubblicati da Play MTG e rimandano nella descrizione allo stesso
[Pro Tour Magic: The Gathering — Marvel Super Heroes](https://magic.gg/events/pro-tour-magic-the-gathering-marvel-super-heroes).
Quindi sono **un solo gruppo evento**, distinto da Ghent nei metadati: non due
gruppi indipendenti. Tenerli insieme nelle partizioni, anche se contengono round e
giocatori diversi. La data di caricamento non viene usata come data esatta dei match.
Il confronto dei pixel per duplicati/riuso resta da eseguire dopo acquisizione
autorizzata. Il VOD storico `2862619311` rimane riservato e non aperto.

## Proposta separata di acquisizione, non ancora approvata

Sei finestre di dieci secondi, a 1 fps: **massimo 60 frame**. Le descrizioni
elencano gli inizi delle partite; prendiamo i primi tre capitoli partita di ciascun
video e iniziamo 60 secondi dopo, prima di guardare immagini o predizioni.
Questo criterio evita la selezione basata sui risultati ma non garantisce tavoli
affollati o scene utilizzabili: eventuali transizioni restano rendicontate.

| Video | Finestre in secondi, fine esclusa |
| --- | --- |
| Round 16 | 98–108, 437–447, 1088–1098 |
| Round 4 | 119–129, 797–807, 1832–1842 |

Budget proposto: 128 MiB complessivi di media, massimo 24 MiB per clip,
192 MiB di PNG, 512 MiB di staging e riserva di 2 GiB liberi. Massimo 1920×1080,
dieci minuti complessivi. Il limite aggregato prevale sulla somma dei singoli
massimali; anche tentativi falliti consumano il budget. Nessun audio o ripiego sul
video intero. Riutilizzare downloader/reader fissati; verificare i frame e poi
eliminare le clip. Nessun aumento o campionamento sostitutivo automatico.

Proposta: conservare il gruppo come materiale riservato, senza consumarlo per
sviluppo. Prima di accedere ai pixel servono accettazione del
[protocollo candidato](calibration-protocol-proposal-20261025.md), dello split e
di questo budget; congelare modello, banco, regola e scoring. Annotare il censimento
delle facce visibili e Unknown prima delle predizioni. Non basta questo campione
per dichiarare copertura di tutto Modern o validazione pubblica.

## Verifica effettiva e riproduzione

Directory privata:
`/Users/yureeh/scryframe-research/current-modern-source-review-20261025`.
`sources.json` contiene metadati selezionati, provenienza e ambito del permesso;
`sampling-budget-proposal.json` lega l'hash delle fonti, le sei finestre e i limiti,
con `owner_accepted: false` ed `executable: false`.

Lettura con yt-dlp già installato, versione 2026.08.19, client web e
`extract_info(url, download=False, process=False)`, timeout socket 12 s e retry zero.
Esclusi URL firmati e dati dei formati dai record. La ricerca web degli ID non
aveva risultati; il primo tentativo yt-dlp senza `process=False` si fermava su
«Requested format is not available». Saltare la selezione del formato ha restituito
i metadati senza scaricare media. Verificati sei intervalli entro le durate e 60
frame massimi. Nessun modello, soglia, build o permesso browser modificato.

## Revisione parallela del campione già esposto

Completata la lettura delle 13 regioni clear escluse dall'export: in tutti i casi
il centro è sulla superficie visibile della carta anteriore, ma ricade anche nel
poligono ignorato della carta sottostante, che ne include l'estensione nascosta.
È un limite dell'annotazione/esportazione, non una prova di ordine automatico nel
runtime. Non modificate guardia delle ambiguità, etichette o benchmark da 117 punti.
Nessuna nuova identità assegnata da questa revisione.

Evidenze private in
`/Users/yureeh/scryframe-research/clear-center-exclusion-review-20261025`:
`protocol.json`, `source-review.json` e `image-cleanup.json`. Hash delle 13 immagini
derivate e delle fonti verificati; eliminate le sole derivate (1.883.673 byte),
preservando fonti, ricetta e annotazioni del proprietario. La revisione resta
assistita e successiva alle predizioni, non verità cieca o test indipendente.
