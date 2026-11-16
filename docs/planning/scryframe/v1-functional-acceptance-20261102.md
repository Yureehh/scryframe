# Chiusura funzionale v1 e preparazione store — 2 novembre 2026

**Aggiornamento corrente:** [SCF-051 accettata, privacy pubblicata e ZIP caricato](store-submission-20261102.md). Bozza creata: testi, icona, due immagini, privacy e istruzioni salvati; certificazioni finali pendenti, nessun invio/pubblicazione dell’estensione. Le note preparatorie sotto restano storiche.

Il proprietario approva esplicitamente la chiusura funzionale di 105/108 e del
contenitore 041, conservando il seguito quantitativo/esteso in 123. Chiede inoltre
di chiudere le consegne finite. Questo soddisfa il perimetro v1 scelto, senza
inventare una nuova prova, percentuale o compatibilità universale.

## Consegne accettate

| Storia | Base concreta della chiusura | Limite conservato |
| --- | --- | --- |
| 105 | Matrice funzionale 118, baseline tabletop 020, comportamento integrato 100–104 e riscontri del proprietario; accettazione esplicita del percorso funzionale | Nessun pass riconoscimento tabletop live dedotto da una pausa torneo, né nuova campagna indipendente o matrice completa siti/OS |
| 108 | Recupero locale MTGO, correzioni borderless ed Endstep, prove native MTGO YouTube/Twitch VOD e feedback del proprietario | Errori di lettura, sovrapposizioni e artwork parziali restano; Arena esclusa; pilota artwork/geometrico non promosso |
| 137 | Hover attuale 120 ms/6 CSS px, velocità e UX già accettate in 120, controlli/pin/stabilità consegnati; 71 test mirati content/panel passati in questo seguito | Nessun chooser, ordine inventato delle pile o intercettazione dei click del player |
| 041 | Figli 105/106 accettati e percorso originale 020 selezionato, con runtime/capture/preview/lifecycle già accettati | MVP funzionale della prima beta, non detector perfetto, modello nuovo o supporto a ogni browser |

Evidenze riutilizzate, con le rispettive date e limiti:
[matrice 118](browser-regression-20261101.md),
[baseline](baseline-parent-review-20261029.md),
[MTGO](recognition-recovery-20261029.md),
[borderless](borderless-recovery-20261030.md),
[Endstep](endstep-recovery-20261030.md),
[feedback e gate](release-footer-closure-20261102.md),
[Brave Windows](../../runbooks/scryframe/windows-smoke-test.md).
Il test Windows è un riscontro complessivo del proprietario, versioni non note.

## Seguito 123

Prima di pubblicizzare percentuali: protocollo congelato, campioni autorizzati
indipendenti, split per registrazione e precisione/copertura/latenza per dominio.
Conservare qui anche le celle player/OS non verificate, i difetti riproducibili
emersi dai tester e le richieste sui diritti. La prima beta non richiede il
completamento dell'updater 112; quest'ultimo diventa prerequisito quando viene
effettivamente distribuito un updater. Nessuna nuova acquisizione o training.

## Store: lavoro effettivo

Account sviluppatore yureefabbri@gmail.com: registrazione e pagamento completati
dal proprietario, conferma visibile nel dashboard. Dichiarazione non-trader
scelta e autorizzata dal proprietario; salvataggio confermato dal servizio.
Nome pubblico Yureeh salvato. Email yureefabbri@gmail.com verificata: il servizio
mostra «Your contact email address has now been verified». Nessuna credenziale o recapito postale inventato,
nessun nuovo membro/service account o accesso delegato.

Due immagini 1280×800 preparate fuori Git, catturate dal rendering del vero
HTML/CSS di pannello/popup con un esempio originale fittizio esplicitamente
etichettato. Non sono output di riconoscimento, gameplay o artwork Magic, e
non costituiscono evidenza ML. Provenienza e sorgenti in
`release-notices-20261102-v1/store-visuals/`; JPEG in store-handoff.

La candidata 1.0.0 rimane SHA-256
`277325058606a4b35f00e043eaa5a853cf84a258edcd18a72800fb9e92a3c62f`.
Policy pubblica pronta nel prodotto Strixia; URL pubblico da verificare solo
dopo autorizzazione della pubblicazione documentale. 051/122 mantengono decisione
per artefatto, upload e invio separati; nessuna pubblicazione dalla sola chiusura
delle quattro storie funzionali.

## Controlli di coerenza finali

Board verificata: 97 ID unici, link alle schede validi, dipendenze esistenti e
grafo aciclico; 75 Done, 1 In Progress (122), 1 In Review (051), 20 Backlog.
71 test mirati content/panel passati, senza modifiche runtime in questo seguito.
Il dashboard non contiene ancora un item Scryframe caricato; nessun upload,
invio o pubblicazione eseguito. La verifica dell’email non autorizza tali azioni.
