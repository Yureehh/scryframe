# Edge e fattibilità Firefox — 2 novembre 2026

Il proprietario accetta SCF-065 e autorizza il seguito 124/125, poi la preparazione
di 121/051/122. Nessuna pubblicazione o nuova acquisizione autorizzata implicitamente.
Stati e dipendenze restano sulla [board](kanban.md).

Accettazione esplicita successiva del 2 novembre: «chiudi pure quelle in review».
SCF-124/125 accettate nei perimetri consegnati, mantenendo gli skip sotto. Nessun
port Magic Firefox, verifica Windows, chiusura del contenitore 041 o pubblicazione
dedotto da questa decisione.

## SCF-124: correzione Edge

Edge 156.0.4314.58, macOS 26.7.1 arm64. La prova isolata senza modelli conferma
che il documento sidebar ottiene il proprio ID finestra con `windows.getCurrent()`;
il sender del port ha ID/URL propri dell'estensione e nessun `tab`, ma non offre
un documentId. La X del browser distrugge il canale: contatore disconnect 0→1
verificato alla riapertura. Non assumiamo un documentId assente o eventi mancanti.

Correzione nel runtime condiviso: `panel.html` apre un port nominato, autenticato
con ID/URL esatti e assenza di tab. Comunica soltanto il proprio ID finestra valido.
Il background richiede anche il contesto SIDE_PANEL esatto e il ticket popup
monouso, legato a scheda/documento/finestra e scadenza. Una seconda connessione
non può sostituire quella attiva. La disconnessione cancella lo startup e ferma
soltanto la cattura posseduta da quel port; Stop e i normali eventi Chrome restano.
Nessun host, permesso, messaggio dal mondo pagina o backend aggiunto.

La diagnosi precedente resta in [fattibilità](browser-feasibility-20261101.md).
La [documentazione windows](https://developer.chrome.com/docs/extensions/reference/api/windows)
distingue la finestra del documento da quella attiva del service worker;
il [canale runtime](https://developer.chrome.com/docs/extensions/reference/api/runtime)
resta interno all'estensione. I risultati Edge sono osservazioni native, non
deduzioni dalla sola documentazione Chrome.

### Verifiche native

- Candidata privata completa: `browser-fixes-20261102-v1/edge-candidate`, 1.0.0,
  dieci pool, ID Edge `pageaoakfcfkkfifpiphfjiphcdaaonm`. Stessi modelli, soglie,
  banchi e dettagli; release Modern `932fe4bf31d4c9e7`.
- Fixture MTGO revisionata, interazione controllata tramite pulsanti bersaglio:
  Restore Balance e Firewild Borderpost in mano mostrati con immagine/link corretti.
- X del browser: titolo «Tab content shared» rimosso; nuovo Start riuscito.
  Stop esplicito: `Capture off`, comandi disabilitati e nessuna anteprima obsoleta.
- YouTube: video pubblico Cardmarket `Yjr6luw_2D8`, circa 10:09, Modern. Avvio
  reale riuscito. Il proprietario conferma l'anteprima corretta di Case of the
  Uneaten Feast con hover manuale. L'automazione non manteneva un hover affidabile:
  non presentiamo la conferma umana come risultato automatico. Solo lettura/inferenza
  effimera: nessun video, crop o screenshot della ripresa acquisito nel dataset.
- Cattura YouTube arrestata; schede locali/YouTube e gestione create per il test
  chiuse. Sonda senza modelli rimossa e Developer mode ripristinata a off.
  La sola candidata Scryframe resta installata in Edge per prove private.

Windows ed Edge/Twitch live non sono verificati da questo pass. Le prove manuali
105/108/120 restano aperte; non dichiariamo compatibilità universale o store Edge.
La build quotidiana Chrome/Brave rimane invariata: questa candidata non la sostituisce.

## SCF-125: prova Firefox completata nel suo ambito tecnico

Firefox 159.0, stesso Mac. Nuova accettazione Terms/Privacy autorizzata dal
proprietario al momento del prompt; diagnostica/crash report disattivati, nessun
account, importazione o browser predefinito.

La prova separata ora aspetta un puntatore reale sulla sola fixture posseduta
320×180 prima di processare i due frame. Registra coordinate normalizzate e pixel,
ignora eventi sintetici e punti esterni; il listener scade dopo 20 secondi o al
cambio documento. Stop termina subito il worker; il callback tardivo non può
avviare i frame e il listener residuo viene rimosso dal click o dal deadline.
Non è il protocollo del port Magic, né una modifica al riconoscitore installato.

Esito nativo:

- Click al centro: x=0,5, y≈0,50037, pixelX=160, pixelY≈90,067.
- Due frame nel worker, ORT Web 1.29.0/WASM e grafo posseduto `Add(x,x)`;
  `tensorVerified`, pixel invariati sotto contorno DOM e rifiuto cross-origin.
- Stop mentre il worker è attivo in attesa del puntatore: `stopped` e
  `workerTerminated: true`; click successivo senza riavvio o frame.
- Ricaricamento/cambio del documento fixture durante la stessa attesa:
  `stopped` e worker terminato. Le corse durante il calcolo e l'inizializzazione
  hanno regressioni deterministiche; non vengono dichiarate prove native GPU.
- Estensione rimossa (`Temporary Extensions (0)`), Firefox chiuso e app tornata
  al precedente percorso recuperabile nel Cestino. Profili preservati.

Il percorso provato è video direttamente leggibile + sidebar + WASM. Port Magic,
player reali, stream alternativo, WebGPU e packaging AMO restano 126/127; nessuna
compatibilità Firefox del prodotto completo viene pubblicizzata.

## Test, revisione e artefatti

Regressione Edge fallita prima del fix, poi verde. Test coprono finestra diversa,
sender falsi/content script, payload invalidi, contesto assente, connessione
duplicata, Stop nello startup e risultati tardivi. La sidebar viene testata per
attestazione finestra, pagehide e richiesta Stop limitata alla sessione corrente.
La prova Firefox copre puntatore sintetico/esterno, normalizzazione, timeout e
cleanup oltre alle corse worker già presenti.

Build strict e **249 test estensione passati**. Root: uv sync locked, Ruff check,
Ruff format, mypy passati; **533 pytest passati, 10 saltati**. Il primo nuovo test
del puntatore aveva un errore nel mock dell'export CJS: corretto il test, poi
rieseguita tutta la suite. Nessuna modifica Python o Pokémon in questo lotto.

Revisione mirata di autenticazione, proprietà della sessione, startup/Stop e
connessioni duplicate effettuata sul fix. Nessuna semplificazione globale dei
file già modificati: avrebbe coinvolto lavoro precedente. Nessun commit/push.
Evidenze, sorgente della sonda, receipt e log fuori Git:
`/Users/yureeh/scryframe-research/browser-fixes-20261102-v1`.

051 conserva il gate di distribuzione per artefatto; 121 il gate del protocollo.
Nessun dato riservato usato, artwork riacquisito, training o submission eseguita.
