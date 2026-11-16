# Twitch live — priorità del puntatore, 28 ottobre 2026

## Problema e autorizzazione

[Diagnosi riprodotta](twitch-live-diagnosis-20261028.md): iframe supervisor esteso
sul player Twitch, prima del video nell'hit-test; eventi interni non propagati al
documento top. Content e cattura diretta rifiutano intenzionalmente iframe generici.
Il proprietario approva esplicitamente la priorità a Scryframe durante la sessione.
Nessun ticket di record; ricerche GitHub Twitch read-only senza risultati pertinenti.

## Correzione

Solo su hostname twitch.tv/www.twitch.tv, solo iframe.extension-view__iframe dentro
.extensions-video-overlay-size-container, con origine HTTPS esatta
supervisor.ext-twitch.tv e antenato .video-player contenente un video, il content
script imposta pointer-events:none!important durante la sessione autenticata.
Nessuna rimozione o lettura di contenuti cross-origin, bridge page-world o permesso
aggiuntivo. I normali iframe rimangono bloccati da content e captureVideoSource.

Gli overlay restano visibili. Pause restituisce l'hover a Untapped/altri overlay;
Resume riapplica la priorità Scryframe e richiede nuovo dwell. Stop, pagehide,
reiniezione e invalidazione runtime ripristinano valore e priorità inline originari.
Se la pagina ha successivamente scritto un valore diverso, cleanup non lo sovrascrive.
Observer per iframe dinamici viene scollegato durante pausa e cleanup; le mappe
rilasciano i frame rimossi. La regola CSS, se Twitch la cambierà, dovrà essere
rivalutata; non estendere silenziosamente la selezione a tutti gli iframe.

Protocollo solo interno: reset-hover ora include paused:boolean, sender background
esatto, sessione corrente e documentId del messaggio tabs; input malformati/obsoleti
non cambiano interazione. Valori ML e geometria non modificati. Scope fix-owned:
content.ts/background.ts, relativi test, guida e queste evidenze; nessun refactor
sui file della precedente consegna. HEAD di partenza
5223eaa58c9fc0cf41a1c8111b1df134c47624ef, working tree già dirty: preservato,
nessuno stash/commit/push del lavoro precedente.

## Test effettivi

- RED prima della correzione: iframe mantiene auto e blocca il campione; observer
  per il ripristino non esiste. Poi GREEN.
- Test content: binding autenticato, host e origine esatti, presenza del player,
  hover, Pause/Resume/Stop, valore/!important originari, frame dinamici/rimozione,
  pagehide e rispetto di una successiva modifica della pagina.
- RED invalidazione contesto: sendMessage lancia sincronicamente e lascia gli
  stili modificati. Poi GREEN con cleanup anche su eccezione sincrona.
- Test background: pausa/ripresa inoltrano paused con sessione e documentId esatti.
- Test iframe generici/canvas tainted, messaggi ostili, stale state, Stop e worker
  continuano a passare. TypeScript strict e **208 test estensione passati**.
- Controlli root: uv sync locked/all-packages/learning, Ruff check/format e mypy
  passati; pytest **514 passati, 10 skipped**, 360,65 s, basetemp esterna nuova.

Log privati: /tmp/scf-twitch-red.log, /tmp/scf-twitch-context-red.log,
/tmp/scf-twitch-final-extension.log. I test rimangono versionati, i log temporanei
non sono il solo mezzo di riproduzione.

## Build e verifica nativa

Candidata privata completa: /Users/yureeh/scryframe-research/scryframe-1.0.0-twitch-priority-final-20261028.
73 sigilli verificati e copia coerente predisposta nel percorso già installato
maintenance-20261026/browser-format-popup-candidate-v10-1.0.0. Versione 1.0.0,
modelli e tre banche invariati; distributionApproved=false.
Rollback precedente completo conservato in maintenance-20261026/browser-v10-before-twitch-20261028.

Aggiornamento nativo del 29 ottobre: Reload completato in Chrome 156.0.8078.48 e
Brave 156.1.98.60, sulla medesima installazione privata. In Brave verificati
puntamento sul video diretto, Pause e Stop; nessuna nuova anteprima identificata
verificata. In Chrome verificati avvio (al secondo tentativo dopo un errore
recuperabile), Pause/Resume e Stop. Il proprietario segnala ancora anteprima vuota
durante il proprio hover: il problema complessivo **rimane aperto**.

Diagnostica read-only sulla scheda Chrome d00mwake: il supervisor dell'overlay
principale ha effettivamente pointer-events:none; il secondo supervisor, non
selezionato dalla regola, ha dimensioni 0×0. Non estendere la regola per questo
secondo iframe. La live osservata mostra Arena, non MTGO, anche se il titolo
menziona un qualifier MTGO. Non contarla come prova MTGO.

Nella sessione Chrome successivamente riavviata sono stati osservati realmente
sorgente video diretta, stato «Looking at this card…», contorni su più carte e
«Card not identified». Questo dimostra acquisizione e analisi, non un'identificazione
corretta. Il bersaglio al centro di una Forest mostrata da Arena rimane Unknown;
non è stato misurato qui se il limite sia crop, embedding o soglia. Non attribuire
automaticamente l'esito al catalogo o al detector. Il precedente stato toolbar
«pointer left top document», letto dopo il ritorno alla chat, da solo non prova
che il puntatore fosse assente durante il tentativo del proprietario.

I modelli sono risultati ready su WebGPU, con 40.982 riferimenti Pioneer.
Un campionamento temporaneo di 15 stati del pannello mostrava ready/geometria
valida ma idle; non permette di stabilire da solo se l'analisi non partisse o il
risultato venisse invalidato. Usati inspector locali e letture di stato, senza
nuovi endpoint, permessi, upload o conservazione di fotogrammi. La sospensione
diagnostica del debugger non costituisce una prova di latenza del prodotto.

Entrambe le catture sono infine arrestate; Chrome conferma «Capture off», Stop
disabilitato e fine della condivisione della scheda. Nessuna chiusura della storia:
restano da riprodurre il tentativo fallito con tempi di acquisizione/analisi/
invalidazione e da verificare una vera live MTGO con anteprima corretta. Le prove
Arena non dimostrano compatibilità digitale generale; SCF-108 resta pertinente.

## Qualità e stato

Review manuale mirata dei file del fix: controllati confini di origine/sender,
restauro stili, observer e code, senza riordinare il resto del branch. Non eseguita
una nuova review globale o cross-model. Nessun framework/helper generico aggiunto.
L'ampio working tree rimane non committato; nessuna pubblicazione da ce-debug.
SCF-105/118/120 mantengono gli stati: questo è un fix nel lotto in esecuzione,
non accettazione di una storia. Verifiche native parziali e residue esplicitate sopra.
