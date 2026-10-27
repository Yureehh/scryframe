# Firefox — prova sorgente e limiti, 2026-10-27

Il proprietario ha completato il primo avvio e richiesto di provare, poi
disinstallare Firefox. Eseguita la prova temporanea su Firefox 159.0, macOS arm64,
sulla sola fixture sintetica 320×180 a `http://127.0.0.1:8128/`.

## Risultati effettivi

- Manifest MV3 con background scripts caricato e background Running.
- Azione esplicita sulla fixture: due PNG acquisiti nel contesto isolato,
  trasportati e decodificati nell'estensione con controllo document/sessione.
- Hash dei pixel identico prima/dopo il contorno DOM: nessuna contaminazione.
- Accesso al video cross-origin privo di CORS bloccato.
- Tempi osservati del solo percorso encode/trasporto/decode: 44 e 8 ms.
  Due campioni sintetici non costituiscono un benchmark browser.

JSON e screenshot privati:
`/Users/yureeh/scryframe-research/firefox-source-proof-20261027/native-result.json`
e `native-result.png`. Nessun frame di gameplay, modello o artwork acquisito.

La prima interazione nativa per coordinate non trovava la finestra; il caricamento
è poi riuscito usando i controlli accessibili e il campo percorso del selettore.
Non è un errore dell'estensione e non è stato contato come compatibilità.

## Pulizia

Uscita Firefox confermata, app di test rimossa dalla cartella esterna e spostata
nel Cestino recuperabile `Scryframe-Firefox-test-20261027.app`. Installer DMG già
rimosso dopo verifica firma/notarizzazione. Profili personali non cancellati.
Server sintetico 8128/8129 arrestato al termine; nessuna cattura lasciata attiva.

## Cosa resta

Questa prova dimostra il percorso diretto sul video accessibile: non include
ONNX, banco completo, sidebar, player reali, fallback generico o Windows.
SCF-125 resta parziale; SCF-126/127 restano lavoro futuro, senza supporto dichiarato.

Safari: approvata una finestra separata per l'anteprima; pacchetto sorgente di
prova preparato, non eseguito. Il convertitore Safari non è disponibile nella
sola installazione Command Line Tools corrente: serve il toolchain Xcode prima
della prova nativa. Nessuna installazione grande o modifica delle protezioni
Safari eseguita. Safari Windows escluso: Apple non distribuisce Safari moderno
per Windows ([Apple](https://support.apple.com/en-us/102665)).

La matrice CI Node/build/test Linux, macOS e Windows è preparata ma non eseguita
su GitHub: non è prova nativa dei browser e non è stata pubblicata.
