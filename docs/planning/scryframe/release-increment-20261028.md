# Esito corrente — chiusura tecnica del 28 ottobre 2026

Il proprietario ha accettato esplicitamente SCF-115/116/117 il 28 ottobre 2026: le tre storie sono Done.
Questa sezione supera le note intermedie sotto. Il proprietario approva Apache-2.0
per il codice originale, attribuzione Yureeh / https://github.com/Yureehh; diritti
riservati sui propri materiali originali restanti, diritti di terzi invariati e
nessuna esclusività dichiarata sui materiali generati da AI. LICENSE/NOTICE sono
presenti nei tre ambiti Scryframe; il bundle conserva anche i testi di terzi.
Nessuna licenza assegnata alla suite o a Pokémon. Nessuna pubblicazione.

## Pacchetto finale SCF-115

Due build `scryframe-1.0.0-responsive-final-20261028` e
`scryframe-1.0.0-responsive-rebuild-20261028` sotto la root research esterna.
73 file sigillati, 74 nello ZIP; 94.533.150 byte, SHA-256 identico:
`178e4276247258faa35ea61ca449c88aef25c2d3af086b540155d557d4c54b1f`.
Il percorso installato browser-format-popup-candidate-v10-1.0.0 coincide con tutti
i 73 sigilli. Mantiene versione 1.0.0 e ID anaphmhhobakompfinpjahfpjlglamej.
V10 originale conservata in maintenance-20261026/browser-v10-before-responsive-20261028.
Sorgenti dirty registrati con hash; nessun falso claim di build da commit pulito.

Reload nativo completato in Chrome e Brave. Entrambi mostrano Thundering Falls,
immagine Scryfall e Stop confermato con Capture off. Chrome ha anche mostrato
Dragon's Rage Channeler; in Brave il cambio al secondo bersaglio non ha prodotto
un'anteprima stabile nella prova comandata, quindi non è segnato passato.
La fixture usa un video locale derivato dallo screenshot fornito e pulsanti che
emettono coordinate controllate: prova della pipeline reale, non di tutti i player
né della qualità dell'hover umano. Le altre schede del proprietario sono preservate.

## Inventario SCF-116

Codice originale, contributi upstream, pesi, banchi, font, icona e immagini sono
separati nell'inventario. La trasformazione CardVision di focus è dichiarata nel
modulo modificato durante build e qui: non è un modello riaddestrato né una modifica
silenziosa del checkout. I NOTICE rimangono integri. Apache originale è ora approvata;
le precedenti note di decisione pendente sono storico. I termini dei checkpoint
iniziali/dati e la distribuzione di pesi/banchi restano questioni esplicite per
SCF-051, non vengono dichiarati risolti da questa licenza sul codice.
Le policy API/images Scryfall restano non integralmente riverificate: HTTP 403.
La Fan Content Policy ufficiale Wizards è stata riletta, senza dedurne un'autorizzazione
generale su dati/modelli. Questo inventario non è approvazione legale allo store.

## Privacy SCF-117

Ispezione nativa DevTools del pannello Chrome: caricamento di dieci risorse locali,
poi richieste immagine solo a cards.scryfall.io e URL blob locali nella sessione
osservata. Headers della richiesta Dragon's Rage Channeler: GET, nessun Cookie o
Referer; Origin è l'estensione, non il sito del video. Local storage mostra soltanto
la chiave format=modern. Screenshot privati chrome-panel-network.png e
chrome-local-storage.png nella cartella mtgo-worker-qa-20261028. CSP/manifest e
validazione input/asset/sessioni sono verificati in sorgente e nei test.
Nessun nuovo permesso, host permanente, upload, telemetria o salvataggio dei frame.
Stop verificato in entrambi; nessuna cattura lasciata attiva. Le tracce native non
coprono ogni sottocontesto, browser/sito/fallimento: SCF-118 e i gate pubblici restano
aperti. Non promettere sicurezza assoluta. Nessun updater remoto da simulare.

## Modifica misurata SCF-110 e limite MTGO SCF-108

La pipeline riconosce solo la faccia univoca sotto il puntatore; rilevazioni originali
restano disponibili per contorni e guardia sulle sovrapposizioni. Più facce sotto
il puntatore restano ambigue. Pesi, banca, tau .70, margine .05 e rotation retry
rimangono invariati. Si evita il matching di tutte le altre facce a ogni richiesta.
La trasformazione build è vincolata allo SHA-256 del pipeline.ts originale
4777d8109b6cbf8df3c6f00f4d4b733be1b1cc8afff39b61cfcf92524785a7d1;
fallisce se upstream cambia. Nessun file upstream è modificato sul disco.

Confronto browser Chrome/WebGPU, stesso screenshot e Modern 60.176, sei richieste
sequenziali per versione: controllo 504/539/384/358/351/349 ms; focus
180/77/94/89/99/114 ms nel confronto registrato. È tempo richiesta/risposta worker,
non hover→immagine né statistica di accuratezza. Confermati Thundering Falls e
Dragon's Rage Channeler; Bauble e Bolt restano Unknown. Tre punti negativi sullo
sfondo restano Unknown nella prova successiva. Nessuna generalizzazione da un frame.
Hover deliberato ridotto 350→200 ms; tolleranza 6 CSS px, freschezza 2 s, limite
2 acquisizioni/s e Stop invariati. Test temporali aggiornati prima della modifica,
falliti al punto di consegna atteso, poi passati.

Recupero locale provato e respinto: più lavoro senza recuperare le due carte nella
prova browser. Codice e test specifici dell'approccio respinto rimossi. Diagnostica
aggiuntiva detector al 5%: nessun box su Bauble, Bolt etichettato come dorso .248;
nessuna soglia ridotta nella build consegnata. L'assenza in mano resta un limite di
localizzazione digitale, non dichiarato risolto o giustificato come carta fuori banca.

Controlli finali: uv sync locked/learning, Ruff check/format, mypy passati; suite
repository 510 pass/10 skip con basetemp esterna nuova (288,92 s); estensione strict
build + 201 pass dopo l'ultima modifica hover. Nessun nuovo training/download di
artwork o accesso ai test riservati. Nessun commit/push effettuato in questo lotto.

---

## Cronologia dell'incremento (superata dove indicato sopra)

# Incremento di rilascio e diagnosi MTGO — 28 ottobre 2026

Ambito autorizzato: SCF-115, SCF-116, SCF-117; successiva segnalazione MTGO e
responsività. Stato soltanto sulla board. Nessuna pubblicazione o nuova licenza.

## SCF-115: consegna verificata

Il builder esistente ora registra commit, stato dirty e hash dei sorgenti propri,
oltre agli input effettivi esbuild e ai precedenti sigilli dei modelli/cataloghi.
Corregge il controllo dei percorsi con prefisso `..`, usa basename/separatori
portabili e rimuove solo la destinazione nuova che possiede in caso di fallimento.
Una destinazione preesistente non viene modificata.

`archive_extension.py` produce uno ZIP deterministico dai soli file sigillati;
esclude private-build.json, aggiunge build-info.json con metadati selezionati,
verifica byte/hash durante la lettura e pubblica il file senza sovrascrittura.
Rifiuta symlink, traversal, file non dichiarati e un insieme oltre 512 MiB.
Nessuna dipendenza aggiuntiva, firma, chiave o approvazione alla distribuzione.

Due build reali esterne: `release-review-a-20261028` e `release-review-b-20261028`,
sotto /Users/yureeh/scryframe-research. Stessi input format-release-inputs-v4;
CardVision b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc.
70 file sigillati, 71 nello ZIP; 94.527.775 byte per archivio.
Entrambi SHA-256:
`0ace157fbd48a1ea175e7fcaf5521948fd2c0386c9f01f9b3f699025f06f068a`.
Commit base 5223eaa58c9fc0cf41a1c8111b1df134c47624ef, dirty=true registrato
onestamente; i singoli hash permettono di identificare i sorgenti dell'incremento.
Nessun percorso /Users/yureeh/ nei file testuali dello ZIP.
Tutti i JavaScript comuni alla V10 installata sono byte-identici: nessuna nuova
installazione o cattura eseguita in questo incremento. La V10 resta il ripristino.
Windows non è stato eseguito nativamente; identità ZIP verificata su questo Mac
con Python 3.12.13/zlib 1.2.12, non promessa fra versioni diverse di compressione.

Verifiche: tre test CLI passano; sette test archivio passano; build TypeScript e
199 test estensione passano. Comandi ripetibili nel runbook collegato sotto.

## SCF-116: inventario, non autorizzazione

Aggiunto legal/scryframe-CREDITS.txt alla build, mantenendo integralmente NOTICE,
licenze modelli/CardVision, ONNX Runtime e OFL del font. Kenbunshoku è riferimento,
non una copia integrale distribuita. Nessuna licenza attribuita al codice originale.
L'inventario prodotto distingue codice, pesi, banca, immagini, font e icona.

Il NOTICE upstream limita il grant al contributo dell'autore: non risolve i termini
dei checkpoint iniziali COCO/ImageNet, di artwork o riprese. Questi punti non sono
cancellati dall'affermazione generica di disponibilità open source. La scelta
Apache per il codice originale e la revisione dei singoli artefatti restano aperte.
Il proprietario ha chiesto chiarimento sul copyright: nessuna approvazione inferita.
Le pagine API/images Scryfall hanno restituito HTTP 403 durante la verifica web;
non vengono dichiarate policy correnti integralmente ricontrollate.

## SCF-117: verifica statica e test, tracce native mancanti

Manifest privato: activeTab, scripting, tabCapture, offscreen, sidePanel; nessun
host permanente, storage permission, cookies/history/nativeMessaging. CSP permette
script/worker/font locali e connessione a self/cards.scryfall.io, non codice remoto.
La preferenza del formato usa localStorage del popup: è conservazione locale di
una preferenza, non assenza assoluta di storage. Non contiene frame o URL visitati.

Immagini: URL HTTPS Scryfall vincolati, credenziali omesse, nessun referrer,
redirect rifiutati, 3 MiB, timeout 15 s; immagini in memoria, non archivio artwork.
Asset runtime: URL locali, dimensioni/hash e compatibilità verificati. Messaggi:
ruoli/sender, documento/sessione/generazione e validatori; Stop e freschezza
rimangono attivi. Pausa non ferma la cattura, Stop sì.

199 test comprendono messaggi malformati/obsoleti, immagini, asset, lifecycle e
cleanup. Questo non sostituisce una traccia Network/Storage reale dei contesti
popup/panel/offscreen/worker: tale controllo finale resta aperto. Nessun updater
remoto esiste in questa build, quindi non si inventa una prova di update fallito.

## Segnalazione MTGO: riproduzione, non fix promosso

Usato soltanto lo screenshot fornito dal proprietario, senza nuove riprese o
artwork scaricati. Inferenza upstream originale, banco Modern completo 0,70/0,05.
Sul frame completo il detector manca Mishra's Bauble e Lightning Bolt in mano;
Thundering Falls viene localizzata e riconosciuta. L'assenza delle altre due è
quindi prima del matching, non evidenza della necessità di un nuovo embedding.
Ridimensionare tutto il frame da 720 a 2016 px non risolve, perché l'ingresso del
detector rimane fisso. Isolando la fascia della mano, il detector trova tutte e
3 (score .895/.838/.330), senza cambiare soglia. Una finestra generica centrata
sul puntatore a metà frame recupera Lightning Bolt ma non Bauble: non è una
soluzione generale già pronta. Vietato codificare coordinate MTGO o i tre nomi.
Risultato completo esterno: mtgo-user-diagnostic-20261028.jsonl.

Latenza: 350 ms hover, refresh puntatore 500 ms, limiti acquisizione/analisi 500 ms,
poll panel 200 ms, inferenza e immagine. Non sommare questi numeri come misura
end-to-end: le fasi possono sovrapporsi. La pipeline corrente riconosce tutte le
facce prima di rispondere al puntatore; è un sospetto da profilare sul banco pieno.
Nessuna promessa real-time, soglia abbassata o ottimizzazione non misurata.
Prossimo incremento: misurare hover→preview per fase nel browser, poi confrontare
riconoscimento prioritario della faccia richiesta e recupero locale senza perdere
la guardia sulle sovrapposizioni o contaminare i contorni.

Runbook: [archive di revisione](../../runbooks/scryframe/review-archive.md).

## Controlli repository

`uv sync --locked --all-packages --extra learning`, Ruff check/format e mypy
(140 sorgenti) completati. Suite globale: 509 pass, 10 skip, un fallimento
Pokémon in test_real_cli_and_exclusive_output: FileExistsError nella destinazione
runner-cli-pytest-109-test_real_cli_and_exclusive_ou0 già presente sotto tmp/.
Non eliminati dati precedenti. Ripetizione isolata dello stesso test: 1 pass in
8,24 s. Non riportare una suite globale interamente verde: il primo esito resta
registrato in /tmp/scf-root-checks-20261028.log. `git diff --check` passa;
97 ID board unici verificati. Nessun commit/push o modifica runtime in questo lotto.
