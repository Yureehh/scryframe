# Scryframe — audit del codice e pulizia verificata, 18 novembre 2026

Scryframe riconosce carte nei video attraverso rilevamento, embedding e confronto
con riferimenti locali. Il browser mostra un'immagine richiesta a Scryfall soltanto
per il risultato accettato. Carico assunto: un utente, una sessione, un fotogramma
in elaborazione, dieci cataloghi disponibili ma un formato selezionato.

Questo rapporto riguarda i sorgenti di Scryframe e i percorsi di costruzione e
manutenzione. Non è un audit del codice Pokémon, una certificazione di sicurezza,
un test di penetrazione o una nuova misura di accuratezza dei modelli.

## Esito e interventi

Non sono emersi nuovi difetti bloccanti confermati nei flussi esaminati.
Sono state mantenute due modifiche circoscritte: evitare scritture DOM ripetute
nei contorni e rendere il refresh compatibile con i metadati archiviati in gzip.
Nessun cambio di modello, banco, soglia, permesso, dipendenza o protocollo pubblico.

### 1. Scritture inutili sui contorni — corretto

- **Dove:** `apps/scryframe-extension/src/outline-view.ts`, metodo `highlight`.
- **Cosa succedeva:** ogni evento del puntatore riscriveva bordo e ombra di ogni
  contorno, anche restando sulla medesima superficie. Con 80 contorni e 10.000
  aggiornamenti sono state contate 1.600.000 assegnazioni di stile.
- **Modifica minima:** ogni contorno conserva il proprio stato di evidenziazione;
  bordo e ombra cambiano soltanto quando cambia quello stato. Il primo disegno
  inizializza comunque tutti gli stili; ambiguità e uscita rimuovono l'evidenziazione.
- **Verifica:** lo stesso workload ora conta zero scritture dopo l'inizializzazione.
  Una regressione verifica anche il passaggio a una zona sovrapposta. Non è una
  misura della latenza hover→immagine né del rendering nativo.

Ricetta privata: `audit-cleanup-20261118/outline-workload.mjs`. I tempi illustrativi
Node osservati in una singola esecuzione sono 44,33 e 8,51 ms; non sono usati per
promettere una percentuale di accelerazione nel browser.

### 2. Refresh e archiviazione dei dati — compatibilità consegnata

- **Dove:** `packages/python/strixia_scryframe/src/strixia_scryframe/bulk.py`
  e `refresh.py`.
- **Situazione concreta:** il LaunchAgent esistente usa il vecchio stato di
  manutenzione. Rimuovere i JSONL espansi senza adeguare il lettore avrebbe
  interrotto quel lavoro. La verifica è stata fatta prima di concludere la pulizia.
- **Modifica minima:** se manca il JSONL normale, il controllo della cache bulk
  legge il gzip, conta i byte espansi e verifica lo SHA-256 originario. Il refresh
  legge direttamente identità/riferimenti compressi mantenendo parser, limiti
  di riga e hash dei manifest. I file normali continuano ad avere precedenza.
- **Verifica:** cinque nuovi casi coprono cache archiviata, digest errato, limite
  espanso, inventario compresso e inventario alterato. La lettura degli input
  reali del manutentore ha verificato 60.182 riferimenti e l'hash dello snapshot,
  senza richieste di rete né ripristino dei JSONL. LaunchAgent non modificato.

Il nuovo lettore non rende automaticamente ogni vecchio comando compatibile con
il gzip: le riproduzioni storiche che aprono direttamente `source.jsonl`,
`catalog.json` o altri input richiedono il ripristino documentato nel
[runbook di archiviazione](../runbooks/scryframe/cold-storage.md).

## Mappa dei controlli svolti

| Area | Percorso controllato | Evidenza e limite |
| --- | --- | --- |
| Avvio e autorizzazione | popup → ticket → background → offscreen | Identità del contesto, scheda/documento/sessione, ticket temporaneo e revisioni; test di avvio annullato e target cambiato. |
| Messaggi | `messages.ts`, protocolli popup/panel/runtime | Tipi, campi ammessi, numeri finiti, limiti e mittenti specifici. Nessun bridge di comandi dalla pagina. |
| Stop e navigazione | `background.ts`, `offscreen.ts`, `runtime-host.ts` | Invalidazione delle generazioni, stream/worker fermati, risposte tardive ignorate. Test per Stop durante caricamento e analisi. |
| Video e PNG | `video-source.ts`, offscreen | Lettura isolata, accessi cross-origin rifiutati, PNG e dimensioni limitati, header e dimensioni decodificate confrontati, bitmap/frame rilasciati. |
| Geometria | `content.ts`, `geometry.ts`, `outlines.ts`, `local-recovery.ts` | Coordinate riportate nello stesso spazio; clipping, rotazioni, zoom/fit supportati e casi ambigui coperti da fixture. Non estende le trasformazioni supportate. |
| Inferenza | worker → CardVision → selezione | Una analisi in corso, focus sotto il puntatore, recuperi sequenziali limitati, freschezza di due secondi. Non risolve pile tramite identità/confidenza. |
| Asset | `runtime-protocol.ts`, `runtime-assets.ts`, shared storage | Percorsi locali ammessi, byte e hash verificati, ID/versioni coerenti. Ripristino di generazioni complete e input corrotti coperti. |
| Immagini e UI | `card-image.ts`, `panel.ts` | Host Scryfall specifico, niente credenziali/referrer, timeout, limite 3 MiB, cache di quattro immagini, cancellazione e URL blob rilasciati. Test pin, flip e risposte obsolete. |
| Iniezione HTML | ricerche sugli entrypoint e lettura del rendering | Nessun `innerHTML`, `eval` o inserimento HTML da metadati nei sorgenti runtime esaminati; testi assegnati con API DOM. |
| Overlay | content/OutlineView | Contorni solo con sorgente diretta; fallimento dopo esposizione sospende il riconoscimento. Priorità iframe Twitch circoscritta alla sessione, con ripristino. |
| Cataloghi | parser/normalizzazione, inventari, proiezioni e refresh | Identità, facce e stampe distinte; JSON duplicato/non finito rifiutato; output esclusivi, sigilli e differenze mantenuti. Test package completi. |
| Acquisizione | bulk e downloader riferimenti | Host HTTPS limitati, redirect controllati, budget e riserve, retry finiti, ripresa e pubblicazione verificate. Nessun nuovo download eseguito. |
| Packaging | builder privato, adattamento focus, archiviatore, shared package | Commit upstream fissato, modifica build-time vincolata all'hash, output esterno esclusivo, sigilli e controllo degli extra prima dell'archivio. Nessun nuovo ZIP pubblico. |
| Ricerca | partizioni/accounting e fixture correlate | Unknown distinto da errore, riservato non aperto, assenza di nuove predizioni usate come verità. Non è una nuova valutazione statistica. |
| Dipendenze | lockfile npm dell'estensione | `npm audit --json`: zero advisory segnalate. Non copre tutte le vulnerabilità future né equivale a una scansione binaria dei modelli. |

Il trace manuale ha privilegiato gli entrypoint, i confini di fiducia, i percorsi
asincroni e gli strumenti che possono cancellare/pubblicare output. Non implica
una rilettura riga per riga di tutte le dipendenze o di ogni test/proof storico.

## Ottimizzazioni e cancellazioni volutamente escluse

- Non abbassare tau 0,70 o margine 0,05: più risultati non significa più risultati
  corretti. Nessuna nuova promozione di soglie o recuperi di riconoscimento.
- Non riaprire training o matching geometrico da un audit del codice.
- Conservare le guardie su sessione, freschezza, URL e dimensioni: non sono bloat.
- Conservare prove browser rinviate e strumenti di riproduzione; non sono codice
  morto soltanto perché non entrano nel pacchetto Chromium corrente.
- Non introdurre un nuovo sistema di tracking, cache persistenti o dipendenze.
- Il miglioramento base64 precedente rimane nel working tree e nella build privata
  già installata; i suoi numeri restano nel rapporto del 17 novembre, non sono
  una nuova misura di questo audit.

## Verifiche

- Baseline completa: `uv sync --locked --all-packages --extra learning`, Ruff,
  format check e mypy superati; **539 test passati, 10 saltati** prima dei nuovi
  cinque casi Python.
- Estensione dopo la modifica: `npm test`, build strict e **264 test passati**.
- Compatibilità gzip: **38 test bulk/refresh passati**, inclusi i cinque nuovi casi.
- Package Scryframe prima della modifica gzip: 194 passati e 10 saltati.
- Controlli Ruff/format/mypy ripetuti dopo le modifiche: passati.
- Suite root finale dopo la modifica gzip: **544 passati, 10 saltati**, in 274,42 s.
- `git diff --check`: passato al controllo corrente.
- Build quotidiana `final-batch-20261117/browser-optimized`: tutti i **127 file**
  corrispondono ancora ai sigilli dopo la pulizia. Nessuna sostituzione installata.

Nessun commit, push, nuova pubblicazione o nuova installazione browser. Le modifiche
precedenti del working tree sono conservate. L'ottimizzazione dei contorni è pronta
nei sorgenti e nella build di test; non è automaticamente nella versione dello store
né nella build privata quotidiana. La compatibilità gzip è invece usata dal comando
Python locale del manutentore tramite il workspace.

## Limiti residui

Restano possibili mancati riconoscimenti, in particolare con carte piccole,
inclinate, sovrapposte o poco leggibili. L'audit non genera nuovi risultati ML e
non dimostra di riconoscere tutte le carte. Arena e Safari restano esclusi;
Firefox distribuito resta rinviato, Opera ha soltanto verifica documentale.

Non ripetuti in questo lotto: prove native Chrome/Brave, Windows, sessioni lunghe,
misure end-to-end, scansione SAST esterna e test di penetrazione. Non è stato
riletto il risultato della revisione Google: questo audit non usa uno stato
store presunto per aggiornare le evidenze di pubblicazione.

**Verdetto:** nessun nuovo blocco confermato nei percorsi esaminati. Correzioni
piccole e verificate; niente dichiarazione di codice perfetto o sicurezza assoluta.
Il residuo operativo è nella manutenzione SCF-123, non una chiusura fittizia di bug
non ancora riprodotti.

[Inventario SSD e pulizia](scryframe-storage-20261118.md).


## Impedimenti osservati durante i comandi

- Il primo `npm audit` avviato dalla root ha restituito `ENOLOCK`: nessun lockfile
  creato. Rieseguito nella directory dell'estensione usando quello esistente,
  con zero advisory segnalate.
- Un comando una tantum di verifica della vecchia build aveva una parentesi in
  eccesso (`SyntaxError`): nessuna istruzione eseguita. Corretto e rieseguito con
  confronto completo prima della rimozione.
- `du` ha segnalato `Operation not permitted` per alcune cache Apple protette:
  inventario parziale in quelle aree, nessun aggiramento delle protezioni.
