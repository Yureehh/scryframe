# Audit di preparazione release — 12 novembre 2026

Seguito del 13 novembre: pubblicazione Chromium 1.0.1 confermata nel dashboard
e nella pagina pubblica; prove Firefox 1.0.1 macOS registrate nel
[rapporto di consegna](../planning/scryframe/release-finalization-20261112.md).
Firefox poi rinviato dal proprietario; Safari escluso. Il validatore Mozilla
segnala problemi di confezionamento ancora aperti, senza modificare l’artefatto
Chromium approvato. Le osservazioni del 12 novembre sotto sono datate.

Il repository contiene simulazione/training Pokémon, registri e artefatti Core,
adattatori Scryframe e l'estensione. Carico assunto: job locali di un ricercatore
e un singolo spettatore per istanza del browser, con passaggi ripetuti fra carte
e sessioni. Non è un servizio multiutente da dimensionare.

## Rilievi riprodotti e corretti

1. `verify_baseline_models.py` e `build_reference_bank.py` accettavano destinazioni
   dentro Git, facilitando l'inclusione accidentale di modelli/banchi privati.
   Rifiuto aggiunto prima di import ML, download o staging. I due test CLI fallivano
   prima con errore di import invece di fermarsi al confine; ora passano senza rete.
2. `prepare_artwork_pilot.py` risolveva la foglia della destinazione symlink prima
   della creazione esclusiva. Un test dimostra la creazione indesiderata del target;
   ora viene risolto il solo parent e `open("x")` rifiuta la symlink preesistente.
3. Due test CLI Pokémon usavano nomi pytest riciclabili per output persistenti
   sotto `tmp/pokemon-controlled-learning`. Il precedente fallimento root aveva
   mostrato `FileExistsError` su un vecchio output. Una fixture ora riserva un
   contenitore univoco e lo ripulisce; resta il test della seconda invocazione
   che deve rifiutare la stessa destinazione.

Questi difetti riguardano strumenti/test di ricerca; non dimostrano un accesso
remoto al computer attraverso l'estensione.

## Memoria, cache e confini del runtime

La revisione connessa di panel, background, content script, worker, host, sorgenti,
protocolli e loader non ha trovato un contenitore illimitato nel percorso ordinario:

- Quattro immagini validate, massimo 3 MiB ciascuna; cache solo in memoria per
  sessione, una richiesta pendente, svuotamento su Stop/cambio sessione/pagehide.
- Object URL revocati al cambio immagine e nella pulizia; download interrotti e
  risposte tardive non possono ripopolare una sessione terminata.
- Un'analisi alla volta, acquisizione non più frequente di 500 ms, inizializzazione
  limitata a 30 s, analisi a 10 s, disposizione del worker a 500 ms.
- Messaggi legati a mittente, sessione, documento, geometria e sequenza; niente
  bridge JavaScript della pagina o upload dei fotogrammi.
- RPC Firefox al solo proprietario, massimo 16 richieste e timeout 15 s.
- Asset locali con dimensioni/hash verificati; immagini da origini Scryfall
  ristrette, senza credenziali. Nessun updater di codice remoto.

I test esistenti coprono espulsione LRU, riuso, cambio sessione, risposte tardive,
Stop, sostituzione worker e perdita dei canali. Sono prove di comportamento e
limiti espliciti, non una misura nativa di memoria GPU o una garanzia di assenza
di leak in ogni driver. La velocità della v1 resta accettata dal proprietario.

## Artefatti e browser

Riesecuzione mirata successiva: 56 test di panel/runtime passati dalla cartella
dell'estensione. Un primo comando dalla radice non risolveva `src/panel.ts`;
corretto il working directory, nessuna modifica al prodotto necessaria.
Le misure native di cattura sono rinviate dal proprietario il 12 novembre;
nessuna strumentazione è stata installata e non ci sono nuovi tempi da riportare.

- Ricalcolati hash/dimensioni dei 70 asset delle dieci pool: coincidono con il
  receipt pubblico 1.0.0, 722.996.942 byte complessivi prima della deduplicazione.
- Il vecchio snapshot è del 21 ottobre. Il bulk del 12 novembre è stato acquisito
  con autorizzazione separata, massimo 512 MiB compressi/6 GiB espansi e riserva
  8 GiB. Il successivo refresh autorizzato di tutte le dieci pool ha acquisito
  1.722 immagini condivise, verificato i banchi e cancellato le immagini.
  Conteggi/hash e prova Brave sono nel [rapporto di consegna](../planning/scryframe/release-finalization-20261112.md).
- La nuova candidata viene identificata come 1.0.1; 1.0.0 resta la versione
  pubblicata e il rollback. Non vengono riutilizzate versioni per uno store update.
- [Disponibilità browser](../../products/scryframe/BROWSERS.md): Firefox ha il
  port privato accettato, non una release firmata; Safari rinviato; Opera non
  eseguito. Nessuna dichiarazione universale per analogia con Chromium.
- ORB CPU usa omografia; il WASM upstream attestato espone il fit affine, non
  l'omografia. Il solo confronto CPU non autorizza l'integrazione nel browser.

## Verifiche e limiti

### Dipendenze: advisory verificate e correzione del lockfile

La scansione delle versioni risolte ha rilevato advisory in tre pacchetti Python
del workspace. La correzione cambia soltanto nove righe del lockfile (nove
rimosse, nove aggiunte), mantenendo invariati i manifest e le altre versioni:

| Pacchetto | Prima | Versione finale | Fonte della correzione |
| --- | --- | --- | --- |
| filelock | 4.1.1 | 4.2.1 | [Advisory upstream](https://github.com/tox-dev/filelock/security/advisories/GHSA-2g95-wg33-c5x2), insieme alle altre advisory OSV della versione risolta |
| setuptools | 84.0.0 | 84.1.0 | [Advisory upstream](https://github.com/pypa/setuptools/security/advisories/GHSA-xmj3-9gf7-h52w) |
| virtualenv | 21.14.7 | 21.14.13 | [Prima correzione upstream](https://github.com/pypa/virtualenv/security/advisories/GHSA-394h-qwmc-48pf) e [regressione successiva](https://github.com/pypa/virtualenv/security/advisories/GHSA-cx6f-vjhg-g3cc) |

La prima selezione 21.14.9 di virtualenv risolveva le advisory originarie ma
presentava due segnalazioni ulteriori, rilevate dalla scansione ripetuta.
La 21.14.13 esiste nel registro e non restituisce advisory note nel controllo
OSV eseguito; non è stato scelto un upgrade generale all'ultima release.

Il risultato finale copre quattro dipendenze dirette e 46 pacchetti transitivi
del lock Python verificati nel registro: nessuna advisory nota alle versioni
finali. Per npm copre quattro dirette e 66 transitive del lock; nessuna advisory
nota, anche secondo `npm audit` completo. Non è una garanzia di sicurezza futura.

Rimangono segnali informativi di provenienza: un publisher umano elencato per
`@types/chrome` e binari nel repository upstream ONNX Runtime. Non dimostrano
codice malevolo; versioni/integrità sono fissate. I due script install-time
rilevati nel lock npm sono esbuild (binario nativo di build) e protobufjs
(controllo dello schema di versione); non sono stati aggiunti o eseguiti nuovi
script dal refresh. L'installazione pulita con `--ignore-scripts` non è stata provata.

Le ACL dei publisher PyPI e l'esecuzione di script per wheel/sdist non sono
valutabili dal collector. `gh auth status` termina con exit 1: nessun tentativo
di modificare credenziali. I dati di registro/advisory e la copertura effettiva
sono conservati nei report `supply-python-final.md` e `supply-extension.md`
nella generazione privata. Gli ambienti CardVision/training esterni restano
fissati e non sono stati aggiornati da questo controllo.

Questi pacchetti Python non sono inclusi nello ZIP browser. L'hash della 1.0.1
inviata a Google è stato ricontrollato e resta identico; nessun nuovo upload,
modello, banco, soglia o permesso deriva dalla correzione del lockfile.

Build strict e 256 test estensione passati dopo le modifiche di copy/versione.
Test mirati dei confini di output e degli inventari Standard/Pioneer passati.
I log e gli input della nuova esecuzione sono conservati nella generazione
privata `release-finalization-20261112`. La prima suite completa ha incontrato
un fallimento temporale del recovery Pokémon sotto carico concorrente; la prova
isolata e la successiva suite completa (538 passati, 10 saltati) sono passate,
senza aumentare i limiti. Dopo l'ulteriore test del limite 85.000, i 16 test
mirati di proiezione/formati/preview passano. L'ultima suite completa dopo quel
test termina con **539 passati e 10 saltati**, 252,33 s. Ruff e mypy (142 moduli) passano.
La nuova 1.0.1 ha anche prove native Brave di anteprime, controllo delle sessioni
e fallback cross-origin; due archivi Chromium separati hanno lo stesso SHA-256.
La suite completa successiva alla correzione finale delle tre dipendenze Python
passa con 539 test e 10 skip in 260,47 s; Ruff e mypy passano. La ricostruzione
sorgente Firefox riproduce tutti i 110 file payload, con tre verifiche negative
dei confini di output dello strumento di ricostruzione. Non viene scambiata per una nuova
prova nativa Firefox.

Audit esteso a Core (SQLite/artifact store), worker, ingestione/inventari/archivi,
entrypoint e configurazioni CI. Nessun rilievo concreto di SQL injection, scrittura
di archivi fuori destinazione o pubblicazione di frame nei percorsi esaminati.

Non letti integralmente tutti i moduli di meccaniche/training Pokémon; non eseguiti
tutti i recovery reali né una scansione degli ambienti di training esterni. Non
verificati tutti i driver GPU, ogni sito o lo stato store con questo audit.
La verifica Brave non viene estesa automaticamente ad altri browser/OS.
Non è una certificazione di sicurezza o di codice «perfetto».
