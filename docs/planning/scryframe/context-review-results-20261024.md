# SCF-088 — contesto temporale e confronto globale delle soglie

Consegna del 2026-10-24, dopo la [revisione dei dodici frame](development-annotation-review-20261024.md)
e l'[audit spaziale](spatial-selection-audit-20261024.md). Nessuna modifica di modello,
banco o soglie installate; nessun nuovo recupero di filmati.

## Identità sostenute dalla fonte

Verificati gli hash dei 72 frame temporali esistenti. Esaminati 19 bersagli fisici
Unknown con trittici a −2/0/+2 secondi, panoramiche e controlli individuali orientati.
Le regioni fisse non sono tracce: nessuna propagazione automatica delle etichette.

| Frame / punto | Identità | Evidenza |
| --- | --- | --- |
| 600 / B014 | Eldrazi Temple | Lettura del titolo nel ritaglio |
| 6600 / B010 | Malevolent Rumble | Artwork/titolo broadcast a 6600 s |
| 8400 / B007 | Forest | Lettura del titolo nel ritaglio |
| 9600 / B004 | Malevolent Rumble | Artwork/titolo broadcast a 6600 s |
| 9600 / B005 | Blade of the Bloodchief | Artwork/titolo broadcast a 9600 s |
| 9600 / B006 | Basking Broodscale | Artwork/titolo broadcast a 1200 s |

La leggibilità non valutata resta nulla: un'identità sostenuta da un altro momento
non implica leggibilità del titolo nel frame. Gli altri **13 bersagli restano
Unknown**. Scartata l'ipotesi Sacred Foundry per 3000/B005: l'artwork non corrisponde
alla fonte di confronto e il titolo non è stabilito affidabilmente. 600/B001 riceve
separatamente Kozilek's Command nell'inventario, senza aggiungere un punto.

Generazione corrente esterna `source-reviewed-v8`: **117 punti invariati** per ID,
coordinate, tipo e leggibilità; 39 istanze nominate su 32 identità. Sono annotazioni
di sviluppo dell'assistente, assistite dalla fonte e successive al benchmark,
senza verifica umana indipendente. V6 resta storico; v7 è incompleto e invalidato.
I 106 punti originali non cambiano.

SHA-256 del nuovo manifest:
`cbeeb1ac584fe5afda4a2111a9a3ff1c2be1cb5e7fe0afed617ab111ba79eda2`.

## Risultati chiariti, senza miglioramento del modello

Riutilizzate le stesse predizioni grezze e il controllo installato delle ambiguità.
Fra le sei nuove etichette: quattro predizioni corrette, una errata, una non mostrata.

| Esito | Tavolo | Decklist | Fuori gioco |
| --- | ---: | ---: | ---: |
| Corretto fra le identità nominate | 11 | 8 | 0 |
| Errato fra le identità nominate | 1 | 2 | 0 |
| Mostrato con verità Unknown | 17 | 3 | 0 |
| Non mostrato | 52 | 15 | 7 |
| Ambiguo | 1 | 0 | 0 |

600/B014 mostra Path of Peril al posto di Eldrazi Temple. Una sola rilevazione al
puntatore; IoU poligono/box 0,9268, similarity 0,692321, margin 0,100205. Il riferimento
corretto è nel banco: errore d'identità con buona localizzazione, non scelta del
vicino. Artwork ed embedding restano cause da isolare, senza regole per carta.

## Stessa griglia globale, due campioni completi

Ripresi i sei bracci già fissati il 2026-10-23: tau 0,62/0,70/0,75 × delta 0,05/0,10.
Modello originale/banco 500 fissi. Due controlli riutilizzano evidenza immutabile;
gli altri dieci bracci eseguono realmente `evaluate hover`, incluso il rotation retry
dipendente dalla soglia, e il controllo delle ambiguità. Nessun semplice filtro
a posteriori dei punteggi di default.

| Tau / delta | Corretti: 106 originali | Corretti: 117 rivisti | Errati nominati: 117 | Mostrati Unknown: 117 |
| --- | ---: | ---: | ---: | ---: |
| 0,62 / 0,05 | 14 | 19 | 3 | 20 |
| 0,62 / 0,10 | 13 | 19 | 2 | 20 |
| 0,70 / 0,05 | 13 | 18 | 1 | 18 |
| 0,70 / 0,10 | 13 | 18 | 1 | 18 |
| 0,75 / 0,05 | 13 | 18 | 1 | 18 |
| 0,75 / 0,10 | 13 | 18 | 1 | 18 |

Sul benchmark originale ogni alternativa perde la corretta Urza's Saga a 9600/M003.
Tau ≥0,70 sopprime il nuovo errore fisico e l'errore Endurance sulla decklist, ma
perde anche Misty Rainforest a 6000/B018. Forest → Badgermole Cub rimane errato.
Delta 0,10 da solo non elimina l'errore fisico. Il negativo di confine originale
resta disputato e conteggiato separatamente nei file, senza riclassificarlo.

**Nessuna regola selezionata o installata.** Le cifre non certificano il 95%, non
hanno intervalli indipendenti con un solo gruppo e non misurano falsi tooltip nel
tempo. I due campioni condividono frame e istanze: non sommarli come indipendenti.

## Verifiche, pulizia e prossimo gate

Radice privata:
`/Users/yureeh/scryframe-research/ghent-exhaustive-development-review-20261024`.

- `source-reviewed-v8/context-review-report.json`, `new-physical-error.json` e
  `guard-replay.json`: revisione, diagnosi e replay completo.
- `threshold-comparison/protocol.json` e `results.json`: tutti i 12 bracci,
  comandi/hash, domini e regressioni puntuali. Nessun braccio omesso.
- Validatore upstream senza problemi; invarianza dei 117 punti e manifest originale
  verificati. Nessun nuovo test nativo browser o cambiamento delle API del runtime.
- Primo export fermato sulla chiave opzionale `readable`, assente sui non-face:
  corretto il confronto rispettando la presenza facoltativa, rigenerato in v8 e
  ripetuti validazione/replay. Il replay sulla v7 incompleta non è un test passato.
- Eliminati 31 ritagli/panoramiche (33.126.792 byte), con hash in
  `context-derived-cleanup.json`; fonti e annotazioni originali preservate.

SCF-088 resta aperta. Il prossimo [lotto di contesto proposto](context-data-increment-20261024.md)
copre quattro momenti privi di finestre e 24 altri punti Unknown: approvazione
richiesta prima del recupero, nessun download avviato. Nessun accesso alla fonte
riservata, training aggiuntivo o pubblicazione.
