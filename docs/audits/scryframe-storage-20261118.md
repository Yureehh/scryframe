# SSD — inventario e pulizia del 18 novembre 2026

Misure del volume macOS Data con `df`, confrontate con gli ingombri `du`.
All'inizio: **84%, circa 34 GiB liberi**. Dopo la pulizia: **circa 73–74%,
54 GiB liberi**. Le normali scritture concorrenti del Mac fanno variare la misura;
il 70% esatto non è stato raggiunto. Per arrivarci occorrono indicativamente altri
6–8 GiB effettivamente liberati.

APFS condivide spazio fra volumi e può condividere blocchi fra copie. Non sommare
misure di cartelle annidate e non trattare tutti i byte logici come spazio fisico
immediatamente recuperabile. Alcune cartelle Apple protette non sono leggibili:
non sono stati cambiati permessi per forzarne la scansione.

## Operazioni concluse

| Operazione | Riduzione logica circa | Verifica |
| --- | ---: | --- |
| Nove copie espanse di bulk/selezioni Scryfall | 8,97 GiB netti | Gzip esistente o creato; flusso espanso identico per hash e byte prima della rimozione. |
| 51 inventari/cataloghi intermedi | 4,07 GiB netti | Compressione e hash; conservati manifest e ricette. |
| Quattro directory di vecchie fixture pytest Scryframe | 1,40 GiB | Percorsi espliciti; niente label, fonte o report di ricerca eliminato. |
| Cache HTTP/code browser più vecchie di sette giorni | 3,59 GiB | Soltanto file nelle directory di cache, con ricontrollo della data prima dell'eliminazione. |
| Download pip/Homebrew e cache npx di promptfoo | 2,67 GiB | Nessun file cambiato nelle ultime 24 ore; applicazioni/ambienti/configurazioni conservati. |
| Directory estratta Chromium 1.0.1 | 0,73 GiB | Tutti i file confrontati con lo ZIP conservato; ricevuta privata copiata e verificata. |
| `uv cache prune` | 507,1 MiB riportati dal tool | Rimozione gestita da uv, senza cancellare gli ambienti installati. |

Le colonne non costituiscono una promessa di risparmio fisico additivo: file
condivisi o collegati possono essere contati da più misuratori. Il risultato
fisico osservato è l'aumento di circa 20 GiB dello spazio disponibile.

Ricevute private: `audit-cleanup-20261118/` sotto la ricerca Scryframe.
`disk-inventory-after.json` contiene la misura finale dettagliata e i percorsi;
i manifest `*-cleanup.json` registrano cosa è stato rimosso. L'archiviazione dei
metadati è reversibile; cache e fixture si rigenerano. Non sono stati svuotati il
Cestino, le chat Codex, i profili browser o cartelle personali.

## Cosa rimane sul Mac

Ingombri approssimativi in GiB, rilevati dopo la pulizia. Le righe con un genitore
e un figlio si sovrappongono: non vanno sommate.

| Percorso | GiB | Significato / trattamento |
| --- | ---: | --- |
| `~/scryframe-research` | 16,08 | Ricerca rimasta, build corrente, ZIP, modelli, vettori, fonti compresse, dati/label. Non è tutta cache. |
| `~/dev/oracle_suite/tmp` | 11,59 | Principalmente esperimenti/ambienti Pokémon. Primo candidato per un inventario dedicato, non cancellato in un audit Scryframe. |
| `~/dev/oracle_suite/artifacts` | 3,24 | Artefatti della suite; dati sperimentali, non cache indiscriminata. |
| `~/dev/data_reply` | 7,70 | Altri progetti; non modificati. |
| `~/dev/oracle_bets` | 1,25 | Altro progetto; non modificato. |
| `~/Library/Caches` | 7,29 | Totale delle cache ancora accessibili; include righe figlie sotto. Non tutto eliminabile durante l'uso. |
| `~/Library/Caches/com.openai.codex` | 2,03 | Quasi interamente un installer Sparkle; updater attivo rilevato, quindi conservato. Ricontrollare dopo un normale riavvio/aggiornamento completato. |
| `~/Library/Caches/Codex` | 0,31 | Cache browser incorporate rimaste, molte recenti. Non è la cronologia delle chat. |
| `~/.codex` | 3,27 | Totale configurazione, sessioni, plugin, runtime e stato. Non cancellare in blocco. |
| `~/.codex/sessions` | 1,27 | Cronologia delle chat, conservata. |
| `~/.codex/archived_sessions` | 0,17 | Chat archiviate, conservate. |
| `~/.codex/plugins` | 0,65 | Plugin e skill effettivamente usati, conservati. |
| `~/.codex/.tmp` | 0,28 | Checkout temporanei di marketplace/plugin; da distinguere dagli strumenti in uso. |
| `~/.codex/cache` | 0,08 | Cache Codex vera e propria; risparmio modesto. |
| `~/.cache/codex-runtimes` | 1,83 | Runtime degli strumenti Codex, in parte in uso. Non cancellati durante la sessione. |
| `~/.cache/uv` | 1,09 | Cache Python rimasta dopo prune; cancellazione ulteriore richiede nuovi download. |
| `~/.cache/huggingface` | 0,45 | Modelli cached, non necessariamente materiale Scryfall. Conservati. |
| `~/.npm` | 0,41 | Cache npm rimasta; rimosso il grande lotto npx promptfoo, non il resto degli strumenti. |
| `~/Library/Caches/BraveSoftware` | 1,66 | Cache browser prevalentemente recente; profili/estensioni non rimossi. |
| `~/Library/Caches/Google` | 0,60 | Cache Chrome recente rimasta. |
| `~/Library/Caches/com.brave.Browser` | 0,60 | Download di aggiornamento Brave; non eliminato mentre il browser è in uso. |
| `~/Library/Caches/Firefox` | 0,32 | Cache temporanea residua, nessun port pubblicato. |
| `~/Library/Caches/aws` | 0,52 | Include language server usati dagli strumenti: nome cache non significa dati inutili. |
| `~/Library/Application Support/Code` | 4,58 | VS Code: WebStorage circa 2,53, impostazioni/estensioni e VSIX. Separare cache da dati dei plugin prima di pulire. |
| `~/.vscode/extensions` | 2,77 | Estensioni installate; da verificare quali versioni siano ancora necessarie. |
| `~/Library/Application Support/Notion` | 2,40 | Cache e stato dell'app mescolati; evitare cancellazione dell'intero profilo. |
| `~/Library/Application Support/Claude` | 2,32 | Cache, strumenti e stato locale; conservati. |
| `~/Library/Application Support/Microsoft` | 3,30 | Include Teams e componenti Edge/Updater. Non sono tutti duplicati eliminabili. |
| `~/Library/Containers/com.microsoft.teams2` | 3,22 | Stato Teams; distinguere dalla cartella Microsoft precedente. |
| `~/Library/Containers/com.docker.docker` | 1,53 | Potenziali immagini/volumi Docker, non cache da cancellare alla cieca. |

Ulteriori ingombri osservati prima delle ultime operazioni, non cancellati:

- `~/Library/Application Support/BraveSoftware`: circa 6,58 GiB di profilo/browser.
- `~/Library/Application Support/Google/Chrome`: circa 4,42 GiB di profili.
- `/private/var/folders`: circa 4,61 GiB, cache e temporanei di macOS/app;
  alcune aree non accessibili e alcuni lavori ancora attivi.
- `/Applications`: circa 13,40 GiB complessivi. Docker circa 2,39; ChatGPT 1,87;
  Adobe Acrobat 1,66; Chrome 1,44; Teams 1,08; VS Code 0,94 GiB.
  Nessuna applicazione personale disinstallata in questo lotto.

## Prossima riduzione sensata

Per il 70% esatto, il contenuto più promettente da esaminare è `oracle_suite/tmp`
(11,59 GiB, principalmente Pokémon), seguito da vecchi installer ormai inattivi
e versioni inutilizzate di estensioni VS Code. Non cancellare dati unici o strumenti
attivi per raggiungere un numero rotondo. La cache ricresce con l'uso: non è un
obiettivo permanente che si possa garantire con una singola pulizia.

## Ripristino e funzionamento

Il [runbook](../runbooks/scryframe/cold-storage.md) spiega come recuperare gli input
storici. Il refresh corrente legge direttamente i gzip mantenendo i sigilli.
Tutti i 127 file della build Scryframe quotidiana corrispondono ancora alla ricevuta;
nessun modello, banco installato o riferimento grafico della UI è stato eliminato.

L'elenco e le dimensioni sono dati del Mac, non contenuti da pubblicare nello store.
Questo documento non è stato inviato né pubblicato su GitHub.
