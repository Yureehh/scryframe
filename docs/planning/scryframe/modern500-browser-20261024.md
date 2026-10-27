# SCF-141 — confronto e installazione privata Modern-500

## Esito

La build privata `bb760c6be9142ba0` con **500 riferimenti** è installata e ricaricata
in Chrome e Brave nel percorso preesistente
`/Users/yureeh/scryframe-research/browser-extension-runtime-20261022`.
Nessuna modifica a codice runtime, permessi, CSP, modelli, soglie o selezione.
SCF-140 è accettata condizionatamente dalla continuazione del proprietario dopo
ricontrollo di hash, identità e cancellazione delle immagini. SCF-141 è In Review.

## Confronto completo, invariato

Generazione privata `modern500-comparison-20261024`: stessa annotazione congelata
SHA-256 `e115e37eba48d2e7982ada5697baf0907f37ad4c7f24ce8def1c4fb0eb8cdc62`,
106 punti, 12 fotogrammi, **una sola registrazione di sviluppo**. Il catalogo comune
aggiunge gli ID delle nuove stampe e i loro gruppi Oracle/face espliciti; non usa
il nome per fondere identità. La preparazione ha inizialmente rifiutato differenze
nei metadati delle stampe già presenti; il controllo rilevante conserva rigorosamente
la stessa associazione Oracle, con metadati comuni per entrambe le esecuzioni.

Entrambi i bracci rieseguono l'inferenza upstream, inclusa rotation retry, con
`tau=0.62`, `delta=0.05`, detector 0.3, gli stessi modelli e il medesimo filtro
compilato dell'estensione su tutti i box sotto il puntatore. Il braccio da 64
riproduce gli esiti del precedente benchmark congelato. **Tutte le 64 righe originali
sono identiche**, inclusi vettori e hash delle immagini: il nuovo banco aggiunge 436 righe.

| Esito dopo il filtro dell'estensione | 64 | 500 |
| --- | ---: | ---: |
| Predizioni corrette con identità verificata | 9 | 14 |
| Di cui carte fisiche tabletop | 9 | 11 |
| Di cui immagini nelle decklist broadcast | 0 | 3 |
| Predizioni con verità ancora sconosciuta | 7 | 8 |
| Predizione sul negativo contestato | 1 | 1 |
| Selezioni ambigue soppresse | 4 | 4 |
| Nessuna predizione mostrata | 85 | 79 |

Nessuna risposta verificata prima corretta regredisce; nessuna nuova identità
verificata errata mostrata nel campione. Le cinque nuove corrette sono Blood Moon
(3000/M005), Vizier of Remedies, Badgermole Cub e Delighted Halfling nella decklist
(6000/S001, S002, M001), Urza's Saga (9600/M003). La nuova predizione senza verità
certa è 3600/M001: non è conteggiata come successo. Il negativo resta 3600/S003,
sul bordo fra preview e webcam. Le quattro ambiguità mantengono l'astensione.

Il banco copre le identità di **26/26 punti nominati**, contro 15/26 prima. Questo
misura disponibilità dei riferimenti nel campione, non riconoscimento di tutto Modern.
Otto predizioni irrisolte e il bordo contestato impediscono di dichiarare una
precisione generale; non viene calcolato un 100% selezionando soltanto le verità note.
SCF-088 rimane aperta; la seconda registrazione non è stata aperta.

## Artefatti e limiti

`browser-modern500-inputs-20261024` conserva la ricetta `prepare.py`, provenienza,
modelli invariati, banco/gruppi, proiezione runtime e dettagli Scryfall. Il catalogo
runtime azzera `art`: la visualizzazione usa soltanto il sidecar validato; nessuna
immagine di riferimento o manifest privato delle 8.485 stampe viene incluso.
Il builder upstream `build_release`/`verify_release` valida l'insieme coerente.

| Asset | Byte |
| --- | ---: |
| release.json | 2.640 |
| detector.onnx | 3.701.029 |
| recognizer.onnx | 4.015.458 |
| bank.json | 226.462 |
| bank.identity-groups.json | 310 |
| catalog.json | 51.469 |
| card-details.json | 263.407 |
| Totale dei sette input | 8.260.775 |

Tutti rientrano nei limiti esistenti: 1 MiB per JSON, 16 MiB per modello e 32 MiB
complessivi. Nessun limite è stato aumentato. ORT/WASM e codice rimangono locali;
restano le sole richieste Scryfall già previste per le anteprime.

`browser-modern500-candidate-20261024/private-build.json` sigilla input e file.
La copia installata supera di nuovo il controllo di ogni file dopo le prove.
Il banco è SHA-256 `16febcad3d813f27c93a1c5dbd17d039c19c3844eeba310c54f13b2b9ac3c24e`.
Nessuna distribuzione pubblica autorizzata.

## Prove native effettive

macOS 26.7.1 arm64; Chrome **154.0.8037.100**; Brave **1.97.59**, Chromium
**155.0.8059.85**. Fixture privata su loopback 8154: fotogrammi Ghent già presenti
ripetuti in video muti, con puntatore di prova dichiaratamente programmato.
Sono prove del percorso acquisizione → modelli → anteprima, non nuove osservazioni
indipendenti né una matrice completa di siti/stream dinamici.

- Chrome: Ugin's Labyrinth, Urza's Saga e Guide of Souls effettivamente mostrati
  con immagine e link; pin verificato sulla Saga; link aperto sulla corretta pagina
  Scryfall; Stop verificato e pannello chiuso.
- Brave: Ugin's Labyrinth e Urza's Saga effettivamente mostrati con immagini complete
  e link; Stop verificato, pannello chiuso e nessuna vista offscreen rimasta.
- Chrome dopo Stop non conserva viste offscreen; schede QA/versione/Scryfall ed
  estensioni aperte per la prova chiuse, schede originali preservate. Server terminato.
- **Non superato:** anteprima Blood Moon non stabilizzata nella prova Chrome;
  causa non isolata. Non si abbassano soglie e non si allunga la freschezza di 2 s.
- **Limite riprodotto:** dopo navigazione, stato temporaneamente non disponibile
  e successiva attivazione ha richiesto reload dell'estensione. Stop restava
  disponibile; nelle osservazioni la preview precedente era rimossa. Restano
  osservazioni del percorso di interruzione da approfondire in SCF-110, come già
  differito dal proprietario; non vengono dichiarate risolte o attribuite al banco.
- La pagina Errors conteneva warning ORT sull'assegnazione di alcuni nodi a CPU,
  non una prova di crash o una diagnosi dei due limiti precedenti.

Evidenze: `browser-modern500-qa-20261024/native-verification.json`, AX di ciascuna
carta/Stop/cleanup, screenshot Saga Brave e ricette/hash fixture. Lo screenshot
Guide Chrome è stato acquisito durante Processing: non usarlo come prova visiva
dell'immagine, che è invece presente nell'osservazione AX registrata separatamente.

## Ripristino e verifiche

Copia precedente integra: `browser-extension-before-modern500-20261024`, release
`ebf9277e1a5194ee`, hash di tutti i file verificati prima dell'aggiornamento.
Per ripristinare: Stop in entrambi i browser; conservare la directory corrente con
un nuovo nome; copiare la precedente nel percorso installato originale; ricaricare
Scryframe da Gestisci estensioni in entrambi. Verificare il sigillo e una prova
locale. Non eliminare copie né sovrascrivere altri risultati. Il ripristino completo
in UI non è stato rieseguito: disponibilità/integrità del backup sono verificate.

- `uv sync --locked --all-packages --extra learning`, Ruff check/format, mypy: passati.
- Suite repository con basetemp nuova: **450 passati, 10 skip**, 320,56 s.
- Build TypeScript strict e **155 test estensione passati**.
- Sorgente CardVision pulita al pin originale; nessun upgrade implicito alle nuove RC.

La successiva revisione SCF-088 ha controllato tutte le otto regioni irrisolte e il
negativo contestato senza nuovi nomi certi. Originali e annotazioni congelate
restano invariati; due fogli derivati eliminati dopo la verifica. Ricette, hash e
risultati sono in `modern500-truth-review-20261024`. Serve evidenza sorgente più
chiara per calibrare: ulteriori predizioni sugli stessi pixel non creano verità.
