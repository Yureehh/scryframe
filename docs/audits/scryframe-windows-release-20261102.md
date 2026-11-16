# Scryframe — review mirata Windows e preparazione store

2 novembre 2026. Metodo ponytail-review, una sola sessione di riconoscimento,
un frame in elaborazione, massimo due acquisizioni/s e una pool attiva fra dieci.
Review dei percorsi connessi al pacchetto privato corrente, non una nuova verifica
globale di tutto Strixia o una prova nativa Windows eseguita dall'agente.

## Cosa è stato controllato

Il proprietario riferisce «su windows va tutto» dopo la checklist Brave. Windows,
Brave e Chromium hanno versioni non note; hash sul PC e dettagli delle singole
carte/azioni non sono stati raccolti. È il riscontro complessivo richiesto per la
v1, non una matrice Windows/driver completa. Chrome Windows resta non verificato.

Riletto il percorso di caricamento e i suoi chiamanti: build-private, runtime-config,
format-runtime, runtime-assets, runtime-host, inference-worker e offscreen.
Esaminati mapping CSS/video, invalidazione del puntatore/DPR, caricamento immagini,
cache/sessione, Stop e test connessi. Riletto il loader CardVision fissato
`b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc`: tenta WebGPU, poi WASM, verificando
la forma degli output e liberando la sessione fallita. Riutilizzate le evidenze
native macOS precedenti; nessun nuovo pass nativo di fallback dichiarato.

## Esiti effettivi

| Controllo | Esito |
| --- | --- |
| `npm test` nella cartella estensione | Build TypeScript strict riuscita; 249 passati, 0 falliti, 0 saltati |
| Hash del freeze wording 1.0.0 | `b8c2ff2679b58793732ee985a752ab0f4b20e0d5f998dbb641ff1ae194911667`, identico al pacchetto consegnato |
| ZIP e percorsi Windows | 124 membri unici anche ignorando maiuscole/minuscole; nessun path traversal, nome riservato Windows, separatore errato o suffisso ambiguo; percorso relativo più lungo 46 caratteri |
| Asset dei dieci formati | Tutti i file dichiarati presenti con dimensioni/hash corrispondenti; release ID coerenti e radici separate |
| Collegamenti locali | Entrypoint del manifest presenti; 35 import statici relativi risolti; nessun percorso assoluto di sviluppo nel codice JS/MJS distribuito |
| Fallimenti e isolamento | Suite esistente copre asset corrotti/mancanti, worker in errore, Stop durante caricamento/analisi, sessioni sostituite, output eccessivi e scaduti, pin/cache e limiti dei messaggi |
| Geometria | Test esistenti coprono coordinate video/cattura distinte, letterboxing, cover, geometria scaduta, zoom/fullscreen e invalidazione; non è una nuova prova multimonitor Windows |

Log test esterno: `/tmp/scryframe-windows-review-tests-20261102.log`.
Il controllo iniziale dei nomi ha cercato `manifest.mjs` e `runtime.ts`, che non
esistono: il manifest sorgente è `static/manifest.json` e il ciclo worker è in
`runtime-host.ts`. Riesaminati i percorsi reali; nessuna build mancante dedotta
dalla ricerca iniziale.

## Rilievo di rilascio corretto

**Mancava l'avviso ufficiale nei crediti raggiungibili dall'interfaccia.** Il README
prescriveva l'inserimento futuro, mentre la bozza store affermava già di conservarlo.
Non è un guasto Windows, ma una lacuna concreta della preparazione pubblica.
Recuperato l'avviso dalla fonte ufficiale corrente e sostituito soltanto il titolo;
aggiunto ai crediti e al README. Un link statico Credits nel footer apre il file
locale in una nuova scheda, senza nuovi permessi o un pannello permanente.
Il build normale ora copia quel file, come già faceva il build privato.
Il test esistente del pannello controlla che il link punti a crediti realmente
inclusi e contenenti l'avviso; tutti i 249 test passano dopo la correzione.

Nuova candidata esterna `release-notices-20261102-v1/scryframe-1.0.0-review.zip`:
361.686.232 byte, SHA-256
`277325058606a4b35f00e043eaa5a853cf84a258edcd18a72800fb9e92a3c62f`.
Confronto per file: cambiano soltanto panel.html e legal/scryframe-CREDITS.txt,
oltre al receipt pubblico. JavaScript, modelli, pool, CSS e permessi identici al
freeze provato dal proprietario. CRC ZIP e notice nel bundle verificati.
Installazioni Mac e Windows non aggiornate; il link nuovo è verificato in build
e nei test, non viene dichiarata una nuova prova nativa del footer.

Nessun nuovo difetto del riconoscimento confermato nel perimetro letto. Non è
dimostrata assenza assoluta di bug. Nessuna ottimizzazione speculativa introdotta.

**Verdetto: proseguire con il dossier 051 e la preparazione 122.** La review tecnica
non autorizza pubblicazione o attribuisce diritti su artefatti di terzi.

**Non verificati:** esecuzione nativa da parte dell'agente su Windows, tutte le
GPU/driver/DPI o tutti i siti, Chrome Windows, port Firefox/Safari, sessioni lunghe
e accuratezza ML indipendente. uv sync locked, Ruff check/format (386 file) e
mypy (141 sorgenti) passati. Suite root: 532 passati, 10 saltati e un fallimento
in test_real_cli_and_exclusive_output (Pokémon): FileExistsError su un output
già esistente sotto tmp/pokemon-controlled-learning/runner-cli-pytest-0-… .
Ripetuto quel solo test con una basetemp nuova: 1 passato in 7,82 s. Nessun dato
preesistente eliminato e nessun sorgente Pokémon modificato. Sono quindi passati
tutti i 533 test eseguiti, contando la ripetizione isolata, non un secondo run
integrale. Log: /tmp/scryframe-release-root-20261102.log e
/tmp/scryframe-release-root-retry-20261102.log.

Il runtime di riconoscimento non è cambiato: la correzione riguarda avviso e
accesso ai crediti. Copia completa temporanea della candidata rimossa dopo
verifica dei 123 file nel ZIP, conservando private-build.json e il confronto:
circa 731 MiB di duplicati eliminati. Nessun artwork scaricato o training avviato.
