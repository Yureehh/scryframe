# Scryframe 1.0.3 — correzioni e aggiornamento Google

20 novembre 2026. Il proprietario richiede di correggere i due difetti della
[review](../../audits/repository-review-20261120.md) e caricare l'aggiornamento
su Google, completando autonomamente i passaggi necessari. Questa autorizzazione
copre l'invio della release; non autorizza training, nuovi download di cataloghi
o pubblicazione Git dell'intera suite.

## Correzioni locali

- Il refresh ricava il formato dalla ricetta dell'inventario verificato, lo
  conserva nella nuova generazione e rifiuta ricette sconosciute prima
  dell'acquisizione. Il confronto Pauper non diventa più Modern.
- Il launcher Pokémon scarta anche i checkpoint che sollevano
  `pickle.UnpicklingError`, conservando `weights_only=True` e i controlli
  sull'identità dell'esperimento. Un test usa un archivio Torch realmente troncato
  e intercetta il lancio del processo: nessuna campagna viene eseguita.

Entrambe sono correzioni di strumenti Python, non codice incluso nell'estensione.
Pokémon resta in pausa. Il refresh continua ad aggiornare un inventario per stato;
non ricostruisce né promuove automaticamente tutti i banchi nel browser.

## Contenuto della candidata browser

La versione passa da 1.0.2 a 1.0.3. Include le ottimizzazioni già presenti nei
sorgenti: decodifica PNG con ciclo byte-identico e aggiornamento degli stili dei
contorni soltanto quando cambia la selezione.

Confronto completo con lo ZIP 1.0.2: differiscono soltanto `content.js`,
`offscreen.js`, `outline-view.js`, `video-source.js`, `manifest.json` e
`build-info.json`. Tutti i modelli, dieci cataloghi/banchi, worker di inferenza,
permessi, CSP e documenti legali sono invariati. Nessuna nuova soglia o promessa
di accuratezza.

| Artefatto | Valore verificato |
| --- | --- |
| Versione | 1.0.3 |
| ZIP | 366.468.913 byte |
| SHA-256 | `9fe8c64828641b70fec0602d31d2f83216fb968d5d1cabb095f6254db0aad0fc` |
| Riproducibilità | Due build e due ZIP indipendenti, hash identici |
| Contenuto ZIP | 128 file; sigilli e integrità ZIP verificati |
| Input | Generazione completa invariata del 12 novembre |

File privati sotto `/Users/yureeh/scryframe-research/release-1.0.3-20261120/`.
Lo ZIP canonico è `scryframe-1.0.3.zip`; `verification.json` conserva il confronto.
La seconda build e il secondo ZIP sono stati eliminati dopo la verifica per
evitare copie ingombranti. La 1.0.2 per rollback e la build quotidiana restano
conservate e non sono state sostituite.

## Verifica

I quattro nuovi casi di regressione sono stati eseguiti prima delle correzioni:
tutti fallivano per i difetti attesi. Dopo le correzioni, i 27 test refresh/campagna
passano. Nessun test avvia il training di ricerca.

`npm test` passa con build strict e 264 test. Una fixture sintetica nel browser
in-app carica gli esatti moduli compilati della candidata: bytes PNG identici,
decodifica nativa ImageBitmap/VideoFrame, disegno popover dei contorni, cambio
highlight e pulizia verificati. Stream della fixture fermato e server loopback
arrestato. Questa è una prova browser nativa dei moduli cambiati, non una prova
Chrome/Brave della sessione completa né una misura di riconoscimento di carte.
Ricevuta: `native-smoke-result.json`.

La prima fixture non produceva un nuovo frame dopo `canvas.captureStream`,
lasciando `video.play()` in attesa. Corretta la sola fixture per richiedere un
fotogramma, con timeout finito; nessuna modifica al runtime dell'estensione.

Controlli completi conclusi: `uv sync --locked --all-packages --extra learning`,
Ruff lint/format, mypy strict e **548 test Python passati, 10 saltati**, in
349,19 secondi. I dieci skip riguardano il decoder Pillow nell'ambiente isolato,
non sono nuove prove passate. `git diff --check` passa.

Review `ce-code-review` del diff tracciato rispetto a HEAD completata, percorso
lite determinato da 93 righe eseguibili non-test e assenza di classi che richiedano
il percorso completo. Nessun rilievo azionabile residuo. Ricevuta privata nel
percorso registrato in `code-review-receipt.json`. Nessuna review indipendente o
nuova prova completa Chrome/Brave dichiarata; l'invio Google è un gate distinto.

## Stato Google

**Caricata e inviata: Pending review, 20 novembre 2026.** Il proprietario ha
completato personalmente la verifica Google nel profilo Chrome «Juri». Caricato
lo ZIP esatto sopra, osservata la bozza 1.0.3 con gli stessi cinque permessi
della 1.0.2 e concluso l'invio già autorizzato. Google ha confermato «Your
extension was submitted for review»; il dashboard riporta «Pending review».
Pubblicazione automatica dopo approvazione selezionata. La 1.0.2 resta la versione
pubblicata osservata: l'invio non equivale all'approvazione della 1.0.3.

Conservati descrizione «Read the cards while you watch.», trailer YouTube e
immagini già presenti nel dashboard, senza ulteriori modifiche della scheda.
Ricevute private: `submission-state.json`, `google-submitted-1.0.3.jpg` e
`google-pending-review-1.0.3.jpg` nella cartella della release. Nessun tentativo di
aggirare l'autenticazione o estrarre credenziali dai profili.
