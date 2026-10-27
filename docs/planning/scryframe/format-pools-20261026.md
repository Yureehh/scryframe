# SCF-144 — pool e release per formato

Implementati tre insiemi compatibili con il loader CardVision originale, popup
formato/Avvia e instradamento della sessione. La nuova build a tre formati non è
ancora installata né verificata nativamente. Nessuna accuratezza Standard/Pioneer
o chiusura di SCF-109 segue dai test deterministici.

## Fonte e risultato

`strixia_scryframe.formats` verifica SHA-256 della proiezione, parent e binding;
conserva i riferimenti di ogni superficie, senza unire i nomi. La policy include
bandite e token con appartenenze ereditate dai generatori già nell'inventario.
Output esclusivo e deterministico; nessuna immagine o dipendenza ML.

| Formato | Carte logiche | Token logici | Riferimenti |
| --- | ---: | ---: | ---: |
| Modern | 22.770 | 606 | 60.176 |
| Standard | 5.177 | 223 | 16.636 |
| Pioneer | 15.117 | 490 | 40.982 |

La ricetta privata consuma subito le pool e seleziona le righe del banco esistente.
Ogni vettore, modello, soglia 0,70/0,05 e rotation retry rimane invariato. Le pool
sono fisicamente separate prima della ricerca; non è un filtro del solo vincitore.
Il loader upstream non espone un filtro dinamico: si riusano release indipendenti
per evitare una modifica al motore. Il costo in disco è misurabile; solo una pool
verrà caricata nella sessione, non tre motori contemporaneamente.

Tutti e tre gli input sono accettati da `loadReleaseData` del commit fissato,
con controllo ORT 1.29.0, hash/size, banco, catalogo e gruppi:

- Modern: `932fe4bf31d4c9e7`.
- Standard: `930f98c1de491dd6`.
- Pioneer: `42efc4f81655a34c`.

Questa è verifica di compatibilità degli artefatti, non inferenza browser né
accuratezza Standard/Pioneer. Non riutilizzare automaticamente il claim di
calibrazione Modern per gli altri domini.

## Runtime e packaging

Il validatore runtime ammette soltanto le tre root locali esplicite
`assets/modern`, `assets/standard`, `assets/pioneer`; ogni insieme mantiene sette
file fissati, limiti finiti e hash. Configurazioni precedenti `assets/` restano
compatibili. Il worker carica release e dettagli dalla stessa root, senza fallback
al Modern. Nuovi test rifiutano root remote, traversal, formati futuri e file misti.

Il builder esistente aggiunge l'opzione `--formats`; verifica i tre insiemi,
richiede modelli identici, esporta i pin per formato e sigilla ricorsivamente tutti
i file. Il limite 80 MiB rimane per insieme; il package contiene tre insiemi ma il
runtime ne deve selezionare uno prima di Start. Non si caricano tre banchi per poi
ignorare il filtro. Il percorso precedente del builder rimane disponibile.

## Evidenze private e tentativi corretti

Directory `/Users/yureeh/scryframe-research/maintenance-20261026`:

- `format-pools-v2.json`: usa la proiezione v2 effettivamente associata al banco.
- `prepare-format-releases.py`: selezione senza download/re-embedding.
- `format-release-inputs-v3/`: input e provenienza delle tre release.
- `verify-format-releases.mjs` e `format-release-validation.json`: loader reale.
- `browser-format-candidate/`: package preparato, non installato e senza popup.

La prima pool era stata esportata dalla proiezione storica con ID hash, anziché
quella v2 con ID printing:surface: il confronto con il banco l'ha rifiutata prima
di produrre release. Un primo controllo dei gruppi assumeva erroneamente che
includessero i singleton: corretto leggendo `identity.ts`, preservando gruppi e
representative interi e contando separatamente le identità singole. Infine il
loader ha rifiutato ID release calcolati sulla ricetta: ora sono generati dalla
funzione upstream `releaseIdOf`, senza modificare il contratto o il validatore.
Nessun tentativo rifiutato è stato installato o dichiarato compatibile.
Un comando npm dalla root, priva di package.json, non ha eseguito test; verifiche
rieseguite con `npm --prefix apps/scryframe-extension test`.

## Popup e sessione

Popup compatto con scelta Modern/Standard/Pioneer e Avvia; preferenza locale senza
nuovi permessi. L'apertura prepara un ticket a uso singolo, valido 60 secondi e
legato a scheda, finestra e documento. Solo Avvia apre il pannello e richiede la
cattura. Cambio scheda/documento, scadenza o Stop invalidano la richiesta; il
formato deve avere una configurazione locale valida e non può prendere in prestito
il banco di un altro formato. Ogni nuova sessione ricrea il runtime selezionato.

Un test ha riprodotto un secondo Start accodato che poteva riavviare la cattura
dopo la chiusura del pannello. Una revisione della cattura invalida ora anche le
richieste accodate; il caso passa senza introdurre un secondo motore.

Restano prove native Chrome/Brave del popup, inclusa la durata del gesto utente
durante l'apertura del pannello, e presentazione discreta di data catalogo/stato
bandita. Nessuna cattura prima di Avvia. SCF-109 mantiene il proprio gate.

## Verifica finale del primo incremento

166 test estensione passati (build TypeScript inclusa); 158 test Scryframe passati,
10 skip; Ruff check/format e mypy strict verdi, 138 sorgenti. Log
`/tmp/scf144-{extension-increment,ruff,format,mypy,package}-20261026.log`.
Il fallimento Pokémon già riprodotto nel giro root SCF-078 resta separato e non
viene corretto o dichiarato risolto da queste modifiche.

Package a tre formati: 60 file sigillati, 209.535.969 byte verificati. Smoke del
builder singolo: 46 file, 125.475.146 byte verificati; la copia di smoke è stata
rimossa dopo la ricevuta. Config runtime generate passano il validatore reale.
`format-package-validation.json` registra entrambi i risultati. Rimosse soltanto
le due directory di tentativi rifiutati e la copia di smoke, conservando la ricetta,
i risultati e gli input v3 (`format-scratch-cleanup.json`). I byte logici delle
copie hardlink non sono una misura dello spazio fisico liberato.
Le build attive del proprietario e i controlli originali non sono stati modificati.

## Verifica successiva: popup

175 test estensione passati, build TypeScript strict inclusa; log
`/tmp/scf144-popup-tests-20261026.log`. La nuova build privata
`maintenance-20261026/browser-format-popup-candidate-v2` contiene 65 file sigillati,
209.544.807 byte, tutti ricontrollati per dimensione e SHA-256. Non è installata.
Il suffisso v2 distingue la build che include la protezione contro Start dopo Stop.
La prova visiva del popup con Pioneer è una fixture con API simulate, non una
prova di cattura nativa (`maintenance-20261026/popup-pioneer.png`).

Nel giro repository: sync, Ruff check/format e mypy passati; pytest 501 passati,
10 skip e due fallimenti Pokémon. Il caso CLI falliva per una destinazione
temporanea preesistente e passa con basetemp nuovo (1 passato); il caso matrix
continua a riportare 24 casi contro 12 attesi. Nessun sorgente Pokémon modificato.
Non si dichiara verde la suite root. Log `/tmp/scf144-popup-*-20261026.log` e
`/tmp/scf144-runner-recheck-20261026.log`.

## Tipografia richiesta dal proprietario

Popup e sidebar usano Plus Jakarta Sans variabile, incorporato localmente
(176.288 byte), con licenza OFL e provenienza nel package. CSP ammette font solo
da self; nessuna richiesta a Google Fonts. L'anteprima popup è stata controllata
visivamente nella fixture e 175 test passano, build strict inclusa
(`/tmp/scf-font-tests-20261026.log`). La nuova generazione privata
`maintenance-20261026/browser-format-popup-candidate-v3` include il font e la
licenza; tutti gli hash sono verificati. Non è installata e non modifica i modelli.
Le build attive nei browser mantengono il font precedente fino all'aggiornamento.
Anteprima: `maintenance-20261026/popup-jakarta.png`.

## Prove native del selettore e correzione preferenza

La build v3 è stata caricata soltanto in Chrome: Pioneer/Avvia avvia realmente
la cattura, Stop raggiunge Capture off; aprire il popup non avvia un flusso.
Riaprendo il popup, però, il formato era tornato a Modern. Il salvataggio era dopo
la risposta asincrona di avvio, quando il pannello poteva aver già chiuso il popup.
Ora la preferenza si salva sincronicamente prima di aprire il pannello, senza
anticipare l'autorizzazione alla cattura. La preferenza resta tale anche se l'avvio
fallisce: non viene usata come prova di una sessione attiva.

La generazione corretta `browser-format-popup-candidate-v4`, ID
`imfkfcidlljkdcolbcemkbhbcihdeiei`, contiene 69 file con hash ricontrollati.
176 test passati, inclusa apertura pannello che non restituisce il controllo al
popup; log `/tmp/scf144-format-preference-tests-20261026.log`.

- Chrome v4: scelta Standard, Avvia, anteprima Forest con link Scryfall, Stop e
  riapertura con Standard ancora selezionato verificati.
- Brave v4: scelta Pioneer, Avvia, Stop e riapertura con Pioneer ancora selezionato
  verificati. Il bersaglio Forest è rimasto senza un'anteprima confermata: non
  dichiarare riconoscimento Pioneer verificato da questa prova.
- Gli avvii mostrano brevemente Connection unavailable prima dello stato operativo:
  comportamento osservato, non corretto da questo incremento.
- Nessun campione indipendente di accuratezza Standard/Pioneer, cambio faccia
  nativo o prova completa di tutti i tre formati segue da questi smoke.

Screenshot `format-standard-chrome.png`, `format-standard-remembered-chrome.png`
e `format-pioneer-remembered-brave.png` nella directory maintenance esterna.
La verifica visiva dei file può cadere dopo la scadenza dell'anteprima: non
scambiare il nome AX dell'immagine per prova di persistenza.

Entrambe le catture sono state arrestate e i pannelli chiusi; candidata v4 spenta
e completo Modern 0,70 riattivato in Chrome/Brave. Ricevute
`{chrome,brave}-restored-after-format-v4.txt`. V3 rimane registrata e spenta solo
in Chrome. Data catalogo/stato bandita e i gate nativi residui restano aperti:
SCF-144 mantiene In Progress, senza promozione automatica.

Eliminate le tre precedenti build mai installate (`browser-format-candidate`,
`browser-format-popup-candidate`, `browser-format-popup-candidate-v2`) dopo verifica
dei sigilli e conservazione delle ricevute. 628.789.156 byte logici rimossi;
nessun claim di uguale spazio fisico APFS. Ricevuta
`obsolete-format-packages-cleanup-20261026.json`; input, build registrate e
ripristini conservati. Le sezioni precedenti descrivono le generazioni storiche.

## Data catalogo e carte bandite

La v5 aggiunge la data dello snapshot al popup e una nota soltanto per le carte
bandite nel formato della release caricata. Le bandite restano nel banco per
partite storiche; nessuna lista di divieti è scritta a mano. La nota segue la
carta mostrata, anche fissata; Stop la elimina. Campi precedenti e faccia opposta
restano identici. Nessuna stringa di stato viene interpretata come HTML.

Ricetta esterna `prepare-format-releases-with-status.py`, output immutabile
`format-release-inputs-v4`. Verificati legami hash fra inventario, proiezione,
pool e snapshot originale; data `2026-10-21`, non la data di esecuzione o quella
del refresh non promosso. La v5 non incorpora nuove carte dal refresh.

| Formato | Riferimenti | Con nota bandita | Byte dettagli |
| --- | ---: | ---: | ---: |
| Modern | 60.176 | 336 | 34.318.133 |
| Standard | 16.636 | 37 | 9.452.430 |
| Pioneer | 40.982 | 191 | 23.813.909 |

Tutte le righe passano il validatore realmente usato dal worker. Questi sono
riferimenti, non conteggi di identità bandite. Modelli, vettori, soglie e gruppi
invariati; limiti asset esistenti sufficienti. I metadati di build sono letti con
un limite di 64 KiB; date impossibili, snapshot discordanti e file eccessivi sono
stati rifiutati prima di creare l'output. Ricevute `catalog-info-validation-20261026.json`
e `format-metadata-negative-checks-20261026.json`.

177 test estensione passati, build strict inclusa. Giro repository corrente:
sync, Ruff check/format, mypy strict passati; pytest 503 passati/10 skip in
249,52 secondi. Questo giro è verde; i fallimenti Pokémon delle esecuzioni
precedenti restano storici e non sono stati corretti modificando codice Pokémon.
Log `/tmp/scf144-catalog-info-tests-20261026.log` e
`/tmp/scf144-info-{sync,ruff,format,mypy,pytest}-20261026.log`.

`browser-format-popup-candidate-v5` è sigillata, 69 file verificati; il secondo
build di smoke con il lettore limitato ha prodotto payload identici ed è stato
eliminato dopo verifica (`catalog-info-build-smoke-validation.json`). Anteprima
nel browser integrato `popup-catalog-date.png`: fixture con API simulate, non
un test nativo della v5. Il primo reload aveva riusato il JS precedente; una URL
di modulo nuova nella sola fixture ha confermato il nuovo testo.

La v5 non è installata: dopo il riavvio normale di Chrome, Load unpacked ha aperto
la directory corretta ma Select è rimasto disabilitato sia dentro la cartella sia
selezionandola dal parent. Operazione annullata, nessuna installazione dichiarata.
La verifica bifacciali prosegue con la v4 già installata, che contiene lo stesso
codice di flip e gli stessi modelli/dettagli delle facce, senza la nuova nota.

## Dicitura formato — 2026-10-27

Su richiesta del proprietario, il pannello mostra `Banned in Modern`,
`Banned in Standard` oppure `Banned in Pioneer`, ricavando il formato dalla
release effettivamente caricata e dalla configurazione locale inclusa nella build.
Nessuna modifica alla classificazione delle carte o alle soglie. Test estensione:
179 passati, inclusi nome del formato, pin e pulizia dopo Stop per tutte le pool.
Build privata coerente preparata in
`/Users/yureeh/scryframe-research/maintenance-20261026/browser-format-popup-candidate-v6`.
La preparazione non equivale a installazione: le generazioni già registrate nei
browser non sono state modificate. Nessun cambio di stato della board.

### Verifica nativa V6 — 2026-10-27

Chrome ha caricato V6 (`mlbjlankjndoknnoppkniegcleeejebj`); il precedente
completo `pgncchgeecnmcfpededcaipiladlimin` è disattivato. Sul video locale
di riferimento, i modelli reali hanno riconosciuto Oko e mostrato immagine, link
e `Banned in Modern`; pin e Stop verificati. Nessuna cattura attiva dopo Stop.
Screenshot: `maintenance-20261026/v6-chrome-ban-modern.png` nel research root.
Brave non ha caricato V6: il selettore mantiene Select disabilitato dentro la
cartella e selezionandola dalla directory superiore, anche dopo riapertura.
Operazione annullata; V5 disattivata, precedente completo pgn riattivato.
Il risultato Chrome non certifica Brave né accuratezza tabletop indipendente.
Le verifiche V6 Standard/Pioneer e la promozione Brave restano aperte.

### Completamento matrice Chrome V6 — 2026-10-27

Verificati tutti i 69 hash della build. Dopo Modern/Oko, avviata Pioneer:
Reflection riconosciuta con modelli reali, pin attivo, cambio anteprima a Fable
con video ancora su Reflection, Stop pulisce anteprima e cattura. Avviata poi
Standard sul video Ghent già esposto: Forest riconosciuta, immagine e link
Scryfall corretti, pin e Stop verificati. Il popup ricordava Pioneer prima del
cambio a Standard. Screenshot privati `v6-chrome-pioneer-flip.png` e
`v6-chrome-standard-forest.png`; ricevuta `v6-native-validation-20261027.json`.
Chrome resta su V6, senza cattura. Nessuna nuova stima di accuratezza deriva da
queste prove. Brave: ulteriore tentativo tramite incolla nel campo GoTo mantiene
Select disabilitato; annullato. Completo pgn attivo, V5 disattiva, nessuna cattura.
Il blocco Brave non dimostra un difetto del pacchetto né una verifica V6 riuscita.

### Matrice Chrome V7 completata — 2026-10-27

La build con hover deliberato è stata verificata anche su Pioneer: Reflection
riconosciuta realmente, pin, flip verso Fable, Stop e pulizia. Su Standard, la
preferenza viene ricordata; Forest nel video di riferimento intero è riconosciuta
con immagine, link ECL/278, pin e Stop. Questo non viene usato come sostituto
dell'accuratezza tabletop: Forest nel filmato Ghent non si è stabilizzata in
questa esecuzione V7, mentre era stata osservata sulla V6. Limite registrato,
nessuna soglia cambiata. I 69 file V7 sono ancora identici ai loro hash dopo le prove.

Screenshot privati `v7-chrome-pioneer-flip.png` e
`v7-chrome-standard-reference-forest.png`; ricevuta aggiornata
`maintenance-20261026/v7-native-validation-20261027.json`. Fixture chiuse dopo
Stop, nessuna cattura rimasta. Chiusa anche la precedente fixture bifacciali
Brave, rilasciandone immagini e MediaStream in memoria, senza toccare altre schede.

Brave mantiene il completo pgn attivo e V5 disattiva. Il selettore nativo
resta bloccato anche nella vista a icone, poi ripristinata a elenco. Caricamento
annullato. Richiesta una verifica manuale della cartella V7 (sostituisce la vecchia
richiesta V6). SCF-144 resta aperta: il risultato Chrome non certifica Brave V7.

### Aggiornamento successivo — V9, 2026-10-27

Il proprietario ha caricato V7 in Brave: Modern/Oko e Pioneer/Reflection con flip
hanno funzionato; Standard ha riprodotto un problema di avvio. Dopo le correzioni,
la V9 supera tutte e tre le prove in Chrome e 192 test dell'estensione.
[Problema, protezioni, installazioni effettive e gate Brave](popup-startup-recovery-20261027.md).
Questo aggiornamento sostituisce lo stato di installazione V7 riportato sopra;
non cambia pool, modelli o soglie. Successivamente il proprietario ha caricato V9
in Brave: anche lì sono passate tutte e tre le prove, incluso flip/pin/Stop.
Le nove vecchie installazioni Brave sono state rimosse su richiesta esplicita.
