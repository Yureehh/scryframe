# SCF-108 — Spider-Sense e recupero locale su MTGO

Segnalazione del proprietario sul nuovo screenshot MTGO, senza acquisizione di
video o immagini Scryfall. Nessun training, nuovo permesso, modifica del catalogo,
delle soglie o promozione del pilota artwork. SCF-108 resta In Progress.

## Diagnosi ripetibile

Originale: `codex-clipboard-79997366-f582-40b3-bb48-3eaa35d96cad.png`, 1208×1068.
Hash e percorso sono nel rapporto privato `diagnosis-v1.json`. La scritta della
registrazione indica Pioneer: il confronto usa il banco Pioneer installato;
il formato effettivamente selezionato dal proprietario non è noto. Spider-Sense
è comunque presente nei cataloghi Modern, Pioneer e Standard, con quattro
riferimenti visivi per catalogo.

Il detector sul frame intero non produce una faccia sotto il puntatore di
Spider-Sense. Anche le finestre attuali 50%×50% e 25%×25% non la recuperano.
Un ritaglio manuale della carta produce invece il nome corretto, similarità
0,878 e margine 0,173. Il ritaglio manuale è un controllo diagnostico: non viene
usato come localizzatore del prodotto.

Questo dimostra un limite di localizzazione per questo esempio, non l'assenza
nel banco né l'incapacità generale di riconoscere illustrazioni borderless.
Le due finestre cambiano il contesto/scala presentato al detector; non è stata
isolata una proprietà interna della rete che spieghi tutte le carte alternative.
Il caso Elspeth non è verificato: manca il relativo screenshot/identità esatta.

## Modifica minima

`localWindows` conserva due tentativi, centrati sul puntatore e traslati entro la
sorgente: **50% larghezza × 25% altezza**, poi **25% × 25%**. Il primo conserva
più contesto orizzontale senza l'intera colonna verticale di carte sovrapposte.
Nessuna coordinata MTGO o nome di carta entra nel codice.

La chiamata resta nello stesso worker, soltanto quando manca una faccia nel
passaggio globale. Restano controlli di taglio ai bordi interni, ambiguità,
proiezione delle coordinate, massimo due tentativi, budget di freschezza,
Stop e soglie 0,70/0,05. Una faccia già localizzata non viene sostituita per
ottenere un'identità più conveniente.

Confronto CPU su **30 punti di quattro screenshot esposti di sviluppo**: i 23
punti precedenti e sette nel nuovo screenshot. Solo due esiti cambiano:
Spider-Sense e Agatha's Soul Cauldron vengono recuperate. Gli altri 28 esiti
restano uguali; i quattro punti negativi restano Unknown. Questo è un controllo
limitato di regressione, non una stima di accuratezza o copertura generale.

| Bersaglio nuovo | Prima | Candidata CPU | Similarità / margine candidata |
| --- | --- | --- | --- |
| Spider-Sense | Nessuna faccia | Nome corretto | 0,914 / 0,250 |
| Agatha's Soul Cauldron | Nessuna faccia | Nome corretto | 0,782 / 0,132 |
| Quantum Riddler | Nome corretto | Invariato | Passaggio globale |
| Ashiok, Dream Render | Nome corretto | Invariato | Passaggio globale |
| Ral, Crackling Wit | Nome corretto | Invariato | Passaggio globale |
| Torch the Tower | Recuperata localmente | Invariato | Secondo tentativo |
| Sfondo bianco | Unknown | Unknown | Nessuna identità inventata |

## Worker reale nel browser

Confronto separato in una pagina diagnostica loopback nel browser integrato,
con lo stesso `inference-worker.js` prodotto dal builder privato, asset Pioneer
sigillati e backend **WebGPU/WebGPU**. Nessun hook inserito nell'estensione.

| Bersaglio | Worker precedente | Worker candidato | Tempo osservato prima → dopo |
| --- | --- | --- | --- |
| Spider-Sense | Unknown | Spider-Sense | 118 → 92 ms |
| Agatha's Soul Cauldron | Unknown | Agatha's Soul Cauldron | 93 → 74 ms |
| Quantum Riddler | Quantum Riddler | Quantum Riddler | 68 → 53 ms |
| Ral, Crackling Wit | Ral, Crackling Wit | Ral, Crackling Wit | 65 → 59 ms |
| Sfondo | Unknown | Unknown | 84 → 86 ms |

Una misura per punto e variante, senza pretesa di benchmark prestazionale.
Questi tempi escludono dwell, cattura, trasporto e caricamento dell'immagine
Scryfall. La prova dimostra riconoscimento e proiezione dei contorni del worker;
non sostituisce la verifica completa dell'hover su una live Chrome/Brave.
Non risolve i box già troppo estesi di Quantum/Ral né ogni pila o carta borderless.

## Verifiche ed evidenze

Directory privata: `/Users/yureeh/scryframe-research/borderless-diagnosis-20261030`.

- `probe.py`, `diagnosis-v1.json`: controllo originale, box/crop/hash e riferimenti.
- `local-context-probe.py`, `local-context-v1.json`: confronto di finestre diagnostiche.
- `compare-windows.py`, `window-comparison-v1.json`: 30 punti, controllo e candidate.
- `browser-worker-results.json`: dieci risultati osservati del worker reale.
- `browser-candidate/private-build.json`: candidata e provenienza; tutti gli asset
  modello/banco/catalogo dei tre formati sono identici alla build precedente.
- Cambiano solo `local-recovery.js` e il worker che lo incorpora, oltre al
  manifest di provenienza del pacchetto; nessuna autorizzazione alla pubblicazione.

Il test delle finestre è stato aggiornato prima della modifica e osservato rosso
per l'altezza della prima regione. Dopo la modifica, build TypeScript strict e
219 test dell'estensione passano. I controlli Stop durante il recupero, tentativi
limitati, scadenza, ambiguità e bordi restano coperti dalla suite esistente.

Due script di diagnosi/verifica hanno richiesto correzioni prima delle misure:
`analysis_frame` restituisce un ndarray, non un oggetto con `.rgb`; `files` nel
manifest di build è una lista, non una mappa. Un comando di modifica iniziale
usava la directory dell'estensione con percorsi relativi alla root: FileNotFound,
nessuna scrittura, poi rieseguito dalla root. Nessuno di questi errori di tooling
è stato trattato come difetto del prodotto o prova passata.

## Documentazione e limiti

README root/prodotto/estensione includono il logo approvato e dichiarano il focus
**tabletop e MTGO**. Arena è esplicitamente inaffidabile per l'uso ordinario.
Il riferimento a Untapped.gg rimanda alla guida ufficiale del suo overlay Twitch:
richiede attivazione da parte dello streamer, non funziona su ogni video e non
costituisce un confronto quantitativo di accuratezza. Pausa/Stop restituiscono
l'interazione agli overlay Twitch.

Nessuna immagine scaricata, nessun crop salvato, nessuna modifica alle annotazioni
del proprietario o accesso alle registrazioni riservate. Nessun cambio automatico
in Done. La prova artwork con negativi più ampi resta soggetta al proprio gate.

## Consegna locale e controlli finali

La build quotidiana è stata aggiornata soltanto nei due file eseguibili indicati
e nella provenienza, conservando i file precedenti in `rollback-code`. Tutti i
74 sigilli sono stati ricontrollati prima/dopo. **Reload Chrome e Brave confermati**
dal testo nativo `Reloaded`; schede tecniche chiuse, nessuna cattura avviata.
La pagina diagnostica è stata chiusa e il relativo server loopback arrestato.
`final-verification.json` e `chrome-reload.txt` / `brave-reload.txt` conservano gli esiti.

- `uv sync --locked --all-packages --extra learning`: passato.
- Ruff check e format: passati, 364 file già formattati.
- mypy: passato, 141 sorgenti.
- pytest completo: 515 passati, 10 skip e un fallimento per `FileExistsError`
  nel test Pokémon `test_real_cli_and_exclusive_output`. La cartella preesistente
  deriva dal riuso del basename `pytest`; nessun file precedente cancellato.
  Rerun del solo test con basename univoco: **1 passato, 8,80 s**.
- Build strict e test estensione: **219 passati, zero fallimenti**.
- Link locali delle pagine modificate e logo PNG 128×128 RGBA: verificati.
- `git diff --check`: passato. Nessun commit, push o pubblicazione.

Review manuale mirata: una sola espressione geometrica, commento e aspettativa del
test esistente; letti i consumatori e i test di Stop/scadenza/ambiguità. Nessun
refactoring o review estesa al lavoro preesistente nel branch. Non sono emersi
nuovi blocchi nel perimetro; resta il limite di regressione su soli screenshot
esposti e manca il nuovo controllo end-to-end su video reale per questa modifica.
La prova positiva nel browser integrato non viene dichiarata prova live Chrome/Brave.
