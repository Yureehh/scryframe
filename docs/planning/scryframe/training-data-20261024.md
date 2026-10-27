# SCF-093 — dati sintetici del pilota Magic

Consegna privata del 2026-10-24 per revisione. Il proprietario ha autorizzato
l'esecuzione del [piano](training-pilot-plan-20261024.md) entro i limiti dichiarati.
Non è una validazione del Modern reale né un'autorizzazione alla distribuzione.

## Input, separazione e provenienza

La selezione resta quella accettata: 500 identità Oracle/face, una stampa inglese
per identità. La nuova acquisizione delle stesse immagini totalizza 54.092.796 byte;
**tutti i 500 hash coincidono** con la generazione originale. Nessuna stampa cambiata
dopo aver osservato gli errori. Originali e derivati sono rimasti temporanei durante
l'esperimento; dopo confronto/export/banco verificati sono stati cancellati, conservando
URL, hash e ricette: vedere il [risultato](training-pilot-results-20261024.md). Nessuna immagine è nel repository.

Lo split deterministico `scryframe-magic-pilot-v1` usa Oracle/face e conserva
associazioni alle stampe: 450 train, 25 unseen-development, 25 unseen-locked.
Non coincide con le quote metagame/varietà della selezione catalogo.
Il [tool di congelamento](../../../scripts/scryframe/freeze_training_split.py)
è coperto da prove su ordine delle fonti, duplicati, dimensioni e facce non supportate.

Le 50 identità escluse non entrano in positivi, classi, negativi o memoria di training,
né negli occlusori o nel contesto delle scene train. I loro riferimenti possono essere
usati in retrieval di valutazione, senza gradienti né aggiornamenti delle statistiche.
La correzione dell'occlusore è documentata nella [fondazione](training-foundation-20261024.md).

## Generazione effettiva

Riutilizzato il generatore CardVision al pin già verificato, un worker, sfondi
procedurali propri, nessuna texture scaricata. Preview di 32 scene: circa 4,8 MiB,
controllo strutturale senza problemi e geometria campionata dall'upstream.
Ispezionati il contact sheet di tutte le 32 scene train e la scena 00010 a risoluzione
intera: carte separate, sovrapposte, ruotate, sleeve/riflessi e grafica broadcast.
Alcune condizioni sono artificiali e molto forti: conserviamo la distribuzione upstream
per questo primo pilota, senza dichiararla rappresentativa dei tornei reali.

| Coorte | Scene | Seed | Split generatore | Identità ammesse |
| --- | ---: | ---: | --- | ---: |
| Training | 1.500 | 2402 | train | 450 |
| Unseen sviluppo | 150 | 2403 | val | 25 |
| Unseen riservato | 150 | 2404 | val | 25 |
| Seen diagnostico | 150 | 2405 | val | 450 |

Totale: **1.950 scene**, circa **295,53 MiB** inclusi i manifest di verifica,
entro il limite di 4 GiB; riserva libera di 10 GiB rispettata.
Tutte le identità previste compaiono nelle rispettive generazioni; nessun ID estraneo.
I controlli strutturali upstream passano su ogni coorte. Le prove geometriche sono
campionate fino a 400 facce per coorte, non una revisione visiva esaustiva.

Audit dei file: zero immagini identiche e zero coppie fra partizioni segnalate dal
pHash DCT a 63 bit con distanza Hamming ≤4. Il controllo non prova assenza di ogni
somiglianza semantica: i set condividono un generatore e famiglie di sfondo.
Nessuna immagine riservata è stata vista manualmente né valutata da un modello.
La verifica riservata avverrà soltanto dopo il congelamento del candidato.

## Input realmente letti dal trainer

L'audit del percorso upstream, prima degli aggiornamenti, ha verificato:

- 450 classi, 450 riferimenti nella memoria del trainer e 450 artwork ammessi agli occlusori.
- 5.148 crop compositi train; nessuna delle 50 identità escluse.
- 400 crop unseen-development, comprendenti tutte le 25 identità dedicate.
- 256 negativi procedurali senza carte, tramite
  [l'interfaccia extra_sources esistente](../../../scripts/scryframe/training_sources.py).
- Nessun positivo o negativo da filmati reali; nessuna validazione reale seen.

Il segmento negativo usa sfondi propri per esercitare la loss negativa anche in
assenza di filmati autorizzati per il training. Non aggiunge classi o una nuova
pipeline di riconoscimento. Non equivale a supervisionare dadi o tutti i dorsi reali.
Il trainer registra lo zero del set seen vuoto: non va riportato come accuratezza
reale misurata. Ghent resta sviluppo; la seconda registrazione resta riservata.

## Pilota e artefatti

Il pilota SCF-095 usa 5 epoche, batch 16, workers=0, 5.652 righe / 353 passi per
epoca, seed 2406. Architettura e loss upstream, niente coppie/boost per carte specifiche.
Soglie invariate; modello installato e banco originale preservati.
La selezione best usa solo unseen-development; nessuna installazione automatica
segue dal completamento del training. Il supervisore impone 2 ore, 2 GiB di output
con margine e la riserva libera prevista, preservando gli snapshot delle epoche concluse.

Radice privata: `/Users/yureeh/scryframe-research/training-pilot-20261024`.
Artefatti: `references/references.json`, `identity-partitions.json`, `catalogs/`,
`generate-corpus.py`, `synthetic-preview/manifest.json`, `synthetic-corpus/report.json`,
`synthetic-corpus/image-hashes.json`, `synthetic-corpus/duplicate-review.json`,
`data-ready.json`, `pilot.toml`, `comparison-protocol-v2.json`,
`pilot-run/source-audit.json`, `pilot-worker.py`, `supervise-pilot.py`.
Sono dati/ricette del pilota privato, non un dataset pubblicabile.
