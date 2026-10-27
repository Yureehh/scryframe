# SCF-100/137 — scelta spaziale in video controllato

27 ottobre 2026, Chrome, build privata V7, formato Modern, modelli originali e
banco completo invariati, tau 0,70/delta 0,05. Nessun training o nuova regola
per carta/tavolo. Sorgente sintetica con due immagini Scryfall decodificate
soltanto in memoria attraverso lo stesso loader con limiti di origine, byte e
timeout del pannello. Massimo due richieste da 3 MiB ciascuna; nessun file artwork
o video salvato. Screenshot QA privati conservati separatamente dalla fixture.

Ricetta/metadata: `browser-modern-complete-qa-20261025/stack-reference-video-20261027`
nel research root. Ricevuta con hash file: `maintenance-20261026/stack-native-validation-20261027.json`.

## Esiti osservati con la pipeline reale

| Situazione e bersaglio | Esito |
| --- | --- |
| Carte distinte affiancate, sinistra | Immagine di Ugin's Labyrinth |
| Carte distinte affiancate, destra | Immagine di Ragavan, Nimble Pilferer |
| Sovrapposte, porzione esposta della carta davanti | Immagine corretta di Ragavan |
| Sovrapposte, porzione esposta della carta posteriore | Card not identified; nessun recupero dichiarato |
| Sovrapposte, regione condivisa dai box | Overlapping cards; nessuna identità forzata |
| Puntatore sopra segnalino disegnato su Ugin | Immagine corretta di Ugin; nessuna interpretazione del segnalino |
| Due copie separate di Ugin, sinistra/destra | Immagine corretta in entrambi i casi; screenshot con due box distinti e highlight destro |
| Stop | Capture off, anteprima rimossa e condivisione terminata |

La scelta avviene per il punto sotto il cursore, non attribuendo z-order dalla
confidenza o dal nome. La carta posteriore non viene riconosciuta in questo
scenario pur essendo parzialmente visibile: limite esplicito del modello/crop,
non caso segnato riuscito. Le copie ripetute restano due istanze visibili,
anche quando condividono identità e immagine. I clic sui pulsanti della pagina
hanno continuato a funzionare senza essere intercettati dall'estensione.

La fixture è stata chiusa dopo Stop: stop dei MediaStream/timer della pagina,
abort dei fetch e rilascio delle immagini in memoria. Nessuna cattura lasciata
attiva. `node --check fixture.js` passato, nessuna modifica del codice prodotto
richiesta dalla prova.

## Limiti

Questa è integrazione su riferimenti sintetici noti, non accuratezza tabletop
o garanzia di recupero di pile reali. Puntatore della fixture scriptato; il gate
350 ms è verificato deterministicamente nei test, non misurato da questo video.
Nessuna prova Brave V7: il selettore resta bloccato anche nella vista a icone;
vista elenco ripristinata e caricamento annullato, precedente completo pgn attivo.
Le misure sui veri punti Ghent sono separate in
[audit dei contorni](outline-point-audit-20261027.md).
SCF-100/137 non vengono chiuse automaticamente da questa prova parziale.
