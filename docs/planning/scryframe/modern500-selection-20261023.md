# SCF-139 — selezione Modern da 500 identità

Congelamento del catalogo: **2026-10-23**. Primo incremento del piano approvato;
acquisizione e installazione rimangono SCF-140/141. Nessun artwork scaricato.

## Risultato e revisione

- 37 eventi Modern Challenge/Showcase, **1.154 liste pubblicate**, nessun duplicato event/player.
- Finestra: 2026-09-23–2026-10-22 inclusi, 30 giorni completi prima del congelamento; non è servita l'estensione a 90 giorni.
- 892 identità supportate osservate; pool Modern ammissibile di 21.819 identità sul bulk già disponibile.
- **450 identità per frequenza nelle liste + 50 di varietà**, tutte distinte.
- 499 normali e una Saga a faccia singola, Urza's Saga; un riferimento inglese ordinario per identità.
- 8.485 associazioni a stampe conservate nel manifest privato. Tutte le 64 identità del banco originale rientrano naturalmente nella selezione; non sono state forzate.
- Tre nomi non risolti sul bulk congelato: Fire-Brained Scheme, Kavaero, Mind-Bitten, Temple Trap. Altri 49 nomi sono noti ma non ammissibili al supporto iniziale, inclusi layout bifronte, Adventure e Classi; elenco completo nel manifest/revisione.

Elenco completo leggibile, con link Scryfall:
`/Users/yureeh/scryframe-research/modern500-review-20261023.md`.
Manifest machine-readable e due piccoli input per gli strumenti successivi:
`/Users/yureeh/scryframe-research/modern500-selection-20261023/`.

Questi numeri descrivono i metadati del catalogo, non le carte riconosciute né la
copertura di tutte le partite Modern. La frequenza include main deck e sideboard
delle sole liste pubblicate: non misura la popolarità delle stampe o tutto il meta tabletop.

## Fonti e metodo

Indice ufficiale: https://www.mtgo.com/decklists, archivi settembre/ottobre 2026.
Le 37 pagine effettive, date e hash sono conservate in
`/Users/yureeh/scryframe-research/modern500-sources-20261023/sources.json`;
12.716.450 byte di HTML eventi, nessuna esecuzione JavaScript o automazione browser.
Il piccolo acquirer monouso, i log e il suo hash sono nella stessa generazione.
Richieste sequenziali con pausa, timeout 30 s, massimo tre tentativi e 8 MiB/pagina;
redirect ammessi solo all'origine ufficiale. Nessun dato di navigazione dell'utente.

Il selettore in `strixia_scryframe.metagame` legge l'assegnazione JSON incorporata,
verifica formato Modern, tipo Challenge, data, identificativo e integrità sorgente.
Liste identiche dello stesso evento/giocatore contano una volta; conflitti vengono
rifiutati. Le quantità delle sezioni vengono sommate; la presenza conta una volta
per identità/lista, anche se la carta appare sia main sia side.

Ranking: numero di liste decrescente, quantità totale decrescente, Oracle ID
crescente. Quota varietà: SHA-256 di `scryframe-modern-500-v1\n<Oracle ID>:0`
sul restante pool supportato. Nessun risultato del modello guida la selezione.
Una stampa preferita minimizza promo/full-art/textless/frame effects, poi data di
uscita e printing ID, come la politica riproducibile esistente; non è presentata
come stampa più usata. Le altre stampe nel bulk restano associate anche se non
sono immagini ammissibili. Le facce di layout esclusi servono soltanto a distinguere
nomi noti ma non supportati da nomi non risolti; non diventano riferimenti.

Bulk Default Cards già disponibile, 119.115 record, snapshot 2026-10-21:
`bulk-20261021-verified/source.jsonl`, SHA-256
`66eee0010ecb6fe85cf9a23fff15e0bef3e0acaf3dddf8e504adc3063fa97f17`.
La legalità è quella dello snapshot, non una certificazione aggiornata in tempo reale.

## Budget concreto proposto: richiede accettazione prima delle immagini

- 500 immagini, massimo 3 MiB ciascuna.
- **128 MiB complessivi**, senza aumento automatico.
- **2 GiB liberi** da ricontrollare e preservare durante l'acquisizione.
- Stima: circa **49,8 MiB** a partire dal precedente lotto verificato di 60 immagini
  (6.269.342 byte, media 104.489). Non è una misura delle nuove immagini, né una
  promessa sul tempo di completamento.
- Se i limiti impediscono il completamento, fallire esplicitamente; non chiamare
  completo un banco parziale e non sostituire silenziosamente carte/stampe.
- Eliminare originali e derivati dopo la costruzione verificata del banco; conservare
  URL, hash, provenienza e ricette. Distribuzione non approvata.

L'exporter canonico attuale esclude Sagas: SCF-140 deve introdurre il percorso
esplicito concordato, preservando il default normale e la verifica CardVision.
Il manifest completo delle stampe pesa circa 13,2 MiB e resta un artefatto privato:
non deve entrare come tale nel browser. SCF-141 prepara soltanto i dati runtime
necessari e misura i loro limiti reali.

## Riproducibilità e verifiche

Comando eseguito dalla root, ripetuto con una seconda destinazione nuova:

```sh
uv run --locked --all-packages python -m strixia_scryframe.metagame \
  /Users/yureeh/scryframe-research/bulk-20261021-verified/source.jsonl \
  /Users/yureeh/scryframe-research/modern500-sources-20261023/sources.json \
  --output /Users/yureeh/scryframe-research/modern500-selection-20261023
```

`selection-manifest.json`, `names.json` e `selection.json` sono identici byte per
byte alla generazione `modern500-selection-repeat-20261023`.
Hash manifest: `777603c4163e48716b96532bb54ed43d2ef37398723fb9551e1a7b120b4d1701`.

Sei test mirati coprono JSON senza esecuzione script, ordine delle sorgenti,
deduplicazione e conflitti, ranking presenza/quantità, varietà e stampe, layout
esclusi, pool insufficiente, esatte 500/450 identità, input alterati e pubblicazione
esclusiva. Primo test rosso: modulo non ancora implementato; controlli intermedi
hanno segnalato import Ruff e variabili riusate incompatibili con mypy, corretti
prima dell'esecuzione verificata. Nessun controllo fallito viene conteggiato come passato.

Eseguiti: uv sync locked; Ruff check/format; mypy strict su 117 sorgenti;
**439 test root passati, 10 skip preesistenti**; sei test mirati rieseguiti dopo
l'ultimo chiarimento della classificazione dei nomi; **155 test estensione** con
build TypeScript. Log: `/tmp/scf139-pytest.log`, `/tmp/scf139-extension.log`.
No verifica browser necessaria: questa consegna non modifica il runtime installato.

## Stato e prossima consegna

SCF-139 è In Review, non Done. SCF-140/141 sono Backlog, con gate espliciti.
Il browser continua a usare il banco da 64; nessuna installazione del 66.
Dopo accettazione del manifest e del budget, SCF-140 adegua gli strumenti e
costruisce il banco. Il confronto verrà poi eseguito sull'intero sviluppo, non
soltanto sul fotogramma Ugin. Nessun accesso alla registrazione riservata,
addestramento o pubblicazione in questo incremento.

### Accettazione del proprietario — 2026-10-24

Il proprietario ha risposto «Approvo selezione e budget: procedi con SCF-140».
SCF-139 è quindi Done e l'acquisizione autorizzata mantiene tutti i limiti sopra.
Il manifest congelato non viene riscritto: i suoi flag descrivono il momento della
selezione, mentre questa accettazione successiva è registrata qui e sulla board.
