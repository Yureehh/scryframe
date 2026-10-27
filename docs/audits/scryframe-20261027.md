# Scryframe — audit globale Ponytail prima della prima uscita

Data: 27 ottobre 2026. Sorgente auditata: `c746e0e63287791275c5975ef18a3768698fb4d6`,
working tree pulito dopo 20 commit locali (18 gruppi funzionali + due correzioni
di tooling). Il piano di rilascio e questo report sono documentazione successiva.
Nessun push o pubblicazione. Questo audit non modifica il codice esaminato.

## Cosa fa il progetto e carico assunto

Scryframe acquisisce video su attivazione, esegue detector/embedding/matching
localmente e mostra una carta Scryfall nella sidebar. Python prepara snapshot,
identità, riferimenti, banchi ed evidenze fuori Git; i trainer restano separati.
Carico assunto: una sessione per istanza browser, massimo due acquisizioni/s,
una inferenza in volo, circa 60 mila riferimenti Modern. Non un servizio multiutente.

## Da correggere prima del pacchetto pubblico

### 1. La ricevuta della build non identifica il codice Scryframe

- Cosa fa: `apps/scryframe-extension/build-private.mjs:85–96` sigilla i file finali
  e registra revisione upstream, dipendenze e nomi degli input esbuild.
- Problema: manca il commit/dirty state del codice Scryframe. Due sorgenti diverse
  dichiarano entrambi 1.0.0 e lo stesso upstream; gli hash degli output non dicono
  quale sorgente ricostruire. Il campo inputs contiene inoltre percorsi locali
  (anche assoluti), inadatti a una ricevuta da distribuire senza revisione.
- Correzione minima: SCF-115 registra commit, dirty state e hash dei sorgenti/input
  necessari; distingue ricevuta privata e metadati pubblici, senza percorsi privati.
- Se rinviato: un difetto degli utenti non è riconducibile con certezza alla
  sorgente della release. È un blocco di riproducibilità pubblica, non dell'inferenza privata.

## Da correggere nel prossimo incremento di packaging

### 2. Un errore del builder lascia una destinazione incompleta occupata

- Cosa fa: `build-private.mjs:59–65` crea output/assets/legal prima delle copie.
- Problema riprodotto: eseguito il vero builder copiato in scratch, con gli input
  originali in sola lettura e `dist/manifest.json` mancante. Exit 1/ENOENT, ma la
  cartella candidate resta con assets/legal. Un secondo tentativo sullo stesso
  percorso incontra EEXIST anziché ripartire. Nessuna cartella originaria toccata.
- Correzione minima: pubblicare solo dopo completamento o rimuovere soltanto la
  directory riservata da questa invocazione in caso di fallimento; testare anche
  destinazione già esistente e failure dopo una copia.
- Se rinviato: pulizia manuale e rischio di confondere un output parziale con il
  candidato. La mancanza di private-build.json non deve essere scambiata per verifica.

Ricevuta della riproduzione: `/tmp/scf-builder-failure-20261027.json`; directory
temporanee eliminate dopo il controllo, nessun modello eseguito o file installato.

### 3. Il controllo “fuori dal repository” sbaglia con nomi che iniziano per due punti

- Cosa fa: `build-private.mjs:12–13` usa `rel.startsWith('..')` per stabilire
  se un percorso sia esterno.
- Problema riprodotto: root `/repo`, destinazione `/repo/..release`: relative
  produce `..release`, e inside restituisce false anche se la cartella è dentro
  la root. Il guard può quindi permettere di scrivere artefatti privati nel repo.
- Correzione minima: distinguere esattamente `..` e `..` seguito dal separatore;
  preservare la canonicalizzazione dei parent e verificare entrambi gli OS.
- Se rinviato: un percorso locale insolito aggira la regola di igiene dei dati.
  Non è un percorso di esecuzione remota dalla pagina web.

### 4. Il builder privato costruisce male i percorsi Windows

- Cosa fa: `build-private.mjs:11` ricava l'ultimo segmento con split('/').
- Problema riprodotto con node:path.win32: `C:\research\scryframe-release`
  diventa `C:\research\C:\research\scryframe-release` perché il separatore
  Windows non è `/`. La matrice CI attuale non esegue questo builder.
- Correzione minima: usare basename(resolve(outputArg)) e testare le semantiche
  posix/win32, più un test CLI del packager con input fittizi.
- Se rinviato: un manutentore Windows non può preparare il pacchetto così.
  Non dimostra un difetto dell'estensione Windows installata da un archivio Mac.

## Semplificazione consigliata, senza refactor del runtime

### 5. Le istruzioni accumulano decisioni storiche contraddittorie

- Cosa sono: 640 righe fra i quattro AGENTS Scryframe, con note cronologiche
  come geometry-only, nessuna inferenza e calibrazione aperta, poi superate.
- Problema concreto: chi legge il primo vincolo può proporre di reimplementare
  o bloccare funzionalità già approvate; il contesto necessario viene ripetuto
  a ogni sessione. Le pagine d'ingresso avevano lo stesso problema, ora corretto.
- Correzione minima: conservare in AGENTS solo regole correnti e link; spostare
  le approvazioni storiche nella documentazione già versionata. Non eliminare
  provenienza o vincoli di sicurezza mentre si accorcia.
- Se rinviato: ulteriore confusione operativa e costo di lettura. Nessun vantaggio
  giustifica cambiare ora l'architettura o riscrivere il runtime funzionante.

Nessuna stima inventata di righe risparmiate: 640 è il conteggio attuale, non
la quantità da cancellare. Nessuna dipendenza aggiuntiva proposta.

## Verifiche effettuate

- uv sync locked/all-packages/learning, Ruff check e format: passati.
- mypy strict: nessun problema nei 138 file controllati.
- pytest workspace: 503 passati, 10 skipped, 251,93 s.
- I test decoder che richiedono Pillow sono stati eseguiti nell'ambiente isolato
  CardVision: 34 test_reference_batch passati, nessuno skipped. L'interprete
  esterno 3.10 non cambia la baseline 3.12 del package Strixia.
- npm test/build strict: 196 passati. Piccola fixture ONNX WASM reale inclusa.
- npm audit sul lock corrente: zero vulnerabilità note riportate nel database npm,
  70 dipendenze nel report. Non è una prova di assenza di vulnerabilità sconosciute.
- Tutti i commit attraversano hook merge-conflict, large-file, JSON/YAML/TOML,
  private-key e formatter applicabili. Nessun bypass dei controlli di sicurezza.
- Ripristinati byte della patch/notices modificati dai normalizzatori; esclusioni
  mirate preservano diff context e testi upstream. Unica eccezione di dimensione:
  master logo revisionato da 802 KiB. `git apply --check` sul pin upstream passa.
- Scansione dei nuovi file per formati comuni di chiavi private/token: nessuna
  corrispondenza. Nessun dataset/checkpoint/banco reale nei commit; ONNX toy di test
  e icona/font dichiarati sono gli asset intenzionali.
- Le precedenti prove native della 1.0.0 Chrome/Brave restano in
  [consegna privata](../planning/scryframe/v10-private-closure-20261027.md).
  Non ripetute o ricontate come nuovi campioni in questo audit.

## Copertura e confini di fiducia letti

Letti i percorsi principali background → offscreen → worker → matching → panel,
validatori e sender/document/session binding, popup gesture/nonce, acquisizione
isolata PNG, geometria/contorni, scadenza, Stop/dispose, URL e fetch delle immagini,
CSP/manifest, runtime assets e builder, package e lock, CI e test pertinenti.
Nessun eval, bridge privilegiato page postMessage, externally_connectable,
nativeMessaging o permesso permanente a tutti gli host nel prodotto esaminato.

Letti normalizzazione/identità/face/group/format, catalogo bulk/retry/hash/no-clobber,
acquisizione riferimenti e resume/budget, banca/provenienza, refresh/LaunchAgent,
partizioni e selezione metagame. Appoggio sul toolkit upstream conservato.
Le garanzie sono circoscritte al codice e alle prove osservate: non promettono
che un'estensione sia “cybersecurity proof”.

Non letto ogni riga dei rapporti cronologici né ogni funzione del trainer esterno;
nessun nuovo training, benchmark prolungato, test riservato, fuzzing, pen-test
nativo, analisi binaria ONNX/WASM, scanner CodeQL/Semgrep o nuova prova browser
Windows/Safari. Python di ricerca rimane Mac-first: fcntl/LaunchAgent non vengono
presentati come runtime Windows dell'estensione. Non verificati tutti gli ambienti
Python esterni contro advisory; non fanno parte del pacchetto browser.

## Gate di uscita distinti dai difetti di codice

Diritti per modelli/banco/immagini, disclaimer Wizards, attribuzione Scryfall,
licenza originale, privacy policy pubblica e claim corrispondenti alle prove
restano SCF-116/117/119/121. Apache-2.0 è in valutazione, non già assegnata.
Il concept dell'icona è AI-assisted e la provenienza rimane integra; una formula
“solo codice/minima AI” non è dimostrata. Il contatto e il canale sono stati scelti.

## Verdetto

Buona base per la prova privata e per preparare il rilascio, non ancora pronta
per l'invio pubblico. Prima correggere il packager con test e provenienza, poi
concludere diritti/crediti/privacy e le verifiche utenti circoscritte. Nessuna
evidenza in questo audit richiede un nuovo modello o un refactor generale.
