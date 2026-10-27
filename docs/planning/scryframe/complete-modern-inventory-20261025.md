# SCF-142 — inventario Modern completo, prima delle immagini

Ambito: [piano beta autorizzato](implementation-plan-beta-20261025.md), solo SCF-142.
Il banco installato resta da 500, con modelli originali e soglie .62/.05 invariati.
Nessuna acquisizione immagini, training, contatto esterno o pubblicazione.

## Risultato da revisionare

Fonte: bulk locale `all-cards-20261022/source.jsonl`, 2.977.742.954 byte,
SHA-256 `412be1d5daa8567db77d02471083d2e1b72f9f52a5905d0f7a18a151d9d95ee7`.
Le legalità rappresentano quello snapshot, non un aggiornamento automatico odierno.

Generazione corrente esterna:
`/Users/yureeh/scryframe-research/modern-complete-inventory-20261025-reviewed`.
Le generazioni senza suffisso `reviewed` sono intermedie superate: non usarle per
acquisizione né come prova di completezza delle varianti.

| Voce | Conteggio |
| --- | ---: |
| Identità Oracle Modern, legali e bandite | 22.770 |
| Di cui bandite | 52 |
| Identità token collegate | 606 |
| Identità totali | 23.376 |
| Stampe inglesi paper associate | 77.321 |
| Riferimenti visivi candidati | 60.176 |
| Deficit metadati | 0 |

Non sono 60.176 carte diverse: le varianti e le superfici fisiche aggiungono
riferimenti alle identità logiche. Token selezionati dai collegamenti dei generatori,
non dalle legalità proprie; emblemi e segnapunti esclusi. Nessun filtro stilistico
rimuove gli artwork alternativi delle stampe inglesi. Giapponese rinviato.

I gruppi usano illustrazione e presentazione: frame/bordo, trattamenti promozionali,
flavor text e testo specifico delle facce. Stesso artwork non implica stessa immagine.
Set/collector marks non creano da soli un nuovo gruppo; tutte le associazioni alle
stampe rimangono. Senza illustration ID si mantiene un riferimento prudente per
stampa. Disponibilità, formato e validità dei byte immagini restano da verificare.

Le pool sono l'unione deterministica delle appartenenze alle stampe. Le legalità
per stampa rimangono nel manifest: non confondere la legalità della stampa
rappresentativa con quella di ogni edizione. Modern è l'unica copertura iniziale
prevista nel browser; gli altri metadati non equivalgono a formati già supportati.

## Correzioni dimostrate

- Una prova iniziale duplicava le reversibili senza Oracle ID principale: corretto
  usando l'Oracle condiviso esplicito sulle facce, senza confronto dei nomi.
- La revisione indipendente ha riprodotto grouping erroneo di flavor text/timbri
  e pool dipendenti dall'ultima stampa. Due nuovi test fallivano prima della correzione;
  ora conserviamo i trattamenti/testi e l'unione delle pool con legalità per stampa.
- Serializzazione streaming e minimo ID mantenuto durante la lettura evitano copie
  complete dei file serializzati e scansioni quadratiche delle stampe di una carta.

## Budget da approvare, non applicato

Il tetto inizialmente proposto di 60.000 riferimenti è insufficiente di 176;
non riduciamo il catalogo per rispettarlo. Proposta concreta da revisionare:

- **61.000 riferimenti massimi**, per acquisire gli esatti **60.176** del manifest.
- **8 GiB** complessivi di immagini, **3 MiB per immagine**; i tentativi falliti
  consumano il budget, nessun aumento automatico.
- **16 GiB temporanei**, **8 GiB liberi di riserva**.
- **48 ore cumulative** per il lavoro, invece delle 24 inizialmente ipotizzate;
  implementare contabilizzazione/ripresa prima di avviare il lotto lungo.
- Eliminare originali/derivati dopo costruzione verificata; mantenere URL, hash,
  ricette e artefatti privati. Nessuna distribuzione implicita.

Il precedente lotto da 500 ha acquisito 54.092.796 byte in 1.005,61 secondi.
La semplice proiezione a 60.176 dà **6,06 GiB e 33,62 ore di acquisizione**,
prima del builder: stima da un campione diverso, non promessa di dimensione/durata.
I limiti fermano il lavoro se insufficienti; nessun banco parziale chiamato completo.
Il manifest conserva la proposta iniziale non approvata da 60.000/24 ore; questa
revisione propone l'emendamento concreto. L'accettazione del proprietario dovrà
essere registrata separatamente e vincolata all'hash del manifest prima della rete.

Il gate deriva esplicitamente dal piano beta, sezione “Manifest e acquisizione”:
«Nessun download massivo prima dell'approvazione del manifest/budget».

## Verifica

Comando: `uv run --locked --all-packages python -m strixia_scryframe.inventory
/Users/yureeh/scryframe-research/all-cards-20261022/source.jsonl --output NUOVA_GENERAZIONE_ESTERNA`.
File esclusivi e pubblicazione atomica: destinazioni esistenti/concorrenza non
sovrascrivono un risultato. Sorgente modificata fra le tre letture rifiutata.
Prove e hash della generazione corrente vengono registrati al termine dei controlli.


## Esito delle verifiche e accettazione

- Due esecuzioni della versione corretta producono tutti e quattro i file identici,
  incluso il manifest (`modern-complete-inventory-20261025-reviewed-replay`).
- Manifest SHA-256: `203b2001900d5d34a42ac87b8cbe42961d12c601906c8b4483bce0359cf7ee90`.
- Identità: `cb698731af07c037133fb236993adb09f3d77bfde9aacb4f6d0580bf1c19e910`.
- Riferimenti: `56caba2c504d42db0f314e4b4c6645cca7ad2eedb27fa43b17858d2ec0efe8e1`.
- Verificati tutti i 60.176 collegamenti stampa/superficie/parent, lingua inglese,
  URL Scryfall e appartenenza Modern. Nessun parent di fallback privo di Oracle ID
  nel risultato reale. I quattro file occupano 209.736.586 byte.
- Due run: 60,34 e 64,03 secondi; massimo RSS 803.012.608/801.226.752 byte sul
  workload locale. Non sono benchmark del browser o del riconoscitore.
- `uv sync --locked --all-packages --extra learning`, Ruff check/format e mypy:
  passati; 126 sorgenti verificati. Suite completa finale: **471 passati, 10 skip**
  in 248,70 s. I dieci skip richiedono Pillow nell'ambiente isolato, non toccato qui.
- **10 test inventario** passati, incluse regressioni rosse prima delle correzioni,
  destinazione file/symlink esistente e due pubblicazioni concorrenti.
- Build TypeScript strict e **155 test estensione** passati; hash di banco/modelli/
  release installati ancora identici al controllo. Nessuna nuova verifica UI richiesta
  da questo incremento senza modifiche runtime.
- Board: 96 ID unici, tutti i target/anchor esistenti e grafo aciclico.

Controlli indipendenti di semplificazione: nessuna modifica necessaria per riuso,
qualità o test; applicate due riduzioni di lavoro/memoria e rimosse tre note ridondanti.
La revisione logica indipendente ha trovato i due difetti sopra, ora riprodotti e
corretti. Il wrapper completo CE non ha potuto circoscrivere i nuovi file untracked
senza includere lavoro precedente: receipt `status: failed` in
`/tmp/compound-engineering-501/ce-code-review/20261025-130608-74156742/review.json`.
Non viene dichiarato un completamento della full spine CE.
Code review: skipped (ce-code-review unavailable) — impossibile delimitare lo scope
nel helper con file nuovi non staged; lettura logica indipendente e regressioni reali
effettuate, senza alterare index o lavoro non pertinente.

Il proprietario ha risposto «Approvo tutto» alla proposta completa e ha richiesto
misure/ottimizzazione del trasferimento. SCF-142 è accettata. Approvazione privata in
`modern-complete-owner-approval-20261025.json`, legata all'hash della proposta e del
manifest. SCF-143 può procedere entro i limiti approvati; nessun aumento automatico.
