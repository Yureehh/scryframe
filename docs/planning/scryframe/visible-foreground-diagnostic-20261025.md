# Centri visibili nelle pile: diagnostica separata

Data: 2026-10-25. Incremento di sviluppo SCF-088/100 su materiale già esposto.
Nessuna nuova acquisizione, soglia, modifica del runtime o accettazione automatica.

## Problema verificato

La [revisione delle esclusioni](current-modern-sources-20261025.md) ha controllato
13 centri clear non esportati: tutti sulla superficie visibile della carta
anteriore, dentro anche al poligono ignorato della carta sottostante. Quel poligono
include parti nascoste. Non basta quindi scartare ogni centro dentro qualunque
ignore per costruire un campione rappresentativo delle carte visibili nelle pile.

Non cambia la regola del prodotto: i box del detector non provano quale carta sia
sopra. L'errore di campionamento non autorizza a togliere la guardia delle ambiguità.

## Incremento eseguito

Creato un manifest diagnostico separato: 13 punti in nove frame, senza aggiungerli
al benchmark da 117 o modificare quello originale da 106. Ogni punto corrisponde
a un centro esplicitamente verificato; nessuna eccezione globale agli ignore.
Identità e leggibilità sono copiate dalle annotazioni esistenti, senza nuove
deduzioni dai risultati: quattro punti con identità nota, nove Unknown.
Il campione è assistito, successivo alle predizioni e proveniente da un solo evento.

Manifest congelato e validato con `validate_manifests` CardVision prima della nuova
inferenza. Riutilizzati l'evaluator upstream fissato, il detector originale,
riconoscitore originale, banco da 500, regola 0,62/0,05 e rotation retry attivo.
Successivamente riprodotta la guardia effettivamente installata
`guardHoverSelection`, usando tutte le proposte di faccia sotto il puntatore.

| Esito dopo la guardia installata | Punti |
| --- | ---: |
| Selezione ambigua | 6 |
| Nessuna anteprima | 2 |
| Identità corretta rispetto alla verità annotata | 1 |
| Identità mostrata, verità ancora Unknown | 4 |

L'unico corretto è Ugin's Labyrinth a 600 s; il giudizio preesistente di leggibilità
è **no** e rimane tale. Non è un nuovo successo nel denominatore primario delle
carte leggibili. I quattro nomi mostrati su verità Unknown non sono corretti
presunti: Plains, Ancient Stirrings, Arid Mesa ed Eldrazi Temple richiederebbero
verifica della fonte distinta dai suggerimenti del modello.

La sola carta con identità nota e leggibilità yes in questo lotto, Sacred Foundry
a 3600 s, resta ambigua. Questo misura il limite attuale sulle pile; non dimostra
che usare la previsione automatica bloccata sarebbe corretto.

## Evidenze e limiti

Artefatti privati:
`/Users/yureeh/scryframe-research/clear-center-exclusion-review-20261025`.
Ricetta `evaluate-reviewed-centers.py`; sotto `point-diagnostic/`: manifest,
`label-freeze.json`, `command.json`, log, evidenza upstream, `replay.mjs`,
`guard-replay.json` e `verification.json`.

Comando effettivo:

```bash
/Users/yureeh/scryframe-research/cardvision/.venv/bin/python /Users/yureeh/scryframe-research/clear-center-exclusion-review-20261025/evaluate-reviewed-centers.py
/opt/homebrew/bin/node /Users/yureeh/scryframe-research/clear-center-exclusion-review-20261025/point-diagnostic/replay.mjs
```

Evaluator terminato con codice zero in 2,31 s; è durata della diagnostica offline,
non latenza browser. Replay e controlli dei conteggi passati. Verificati invariati
hash delle etichette originali da 106/117, dei box sorgente e degli asset privati
installati. Nessuna nuova immagine derivata: frame letti tramite link alle fonti
esistenti. Le 13 immagini della precedente revisione sono già state eliminate.

Non ripetuta la suite completa del repository: nessun codice del workspace è
cambiato in questo incremento, soltanto documentazione e ricette esterne eseguite.
Restano valide come evidenza precedente, non rieseguita qui, le verifiche riportate
nel [protocollo proposto](calibration-protocol-proposal-20261025.md).

Il prossimo miglioramento concreto è la
[scelta manuale dell'istanza](live-overlap-choice-proposal-20261025.md), ancora
soggetta alla sua approvazione separata. Non abbassare le soglie né scegliere
l'ordine dai box per ottenere più risultati. SCF-088/100 restano aperte; le nuove
fonti riservate non sono state aperte e non è stato avviato altro training.

## Seguito: sei identità verificate sulle sorgenti

Una revisione distinta delle nove facce Unknown ha identificato:
Plains (1200/B003, testo di terra base e mana bianco), Elegant Parlor
(2400/B002), Ancient Stirrings (2400/B009), Arid Mesa (2400/B010),
Eldrazi Temple (8400/B010) e Boseiju, Who Endures (9600/B008).
Per queste ultime cinque sono leggibili titolo e/o testo nel ritaglio.
Nessuna identità o stampa assegnata alle tre ancora dubbie:
600/B018, 5400/B020 e 6600/B013.

Le sei nuove etichette hanno leggibilità yes; i quattro giudizi preesistenti,
compresi i tre no, rimangono invariati. I suggerimenti precedenti erano già stati
visti: le schede di revisione non mostravano nomi del modello ma il passaggio
resta assistito e non indipendente. Non dedurre precisione pubblica da questo lotto.

Il nuovo manifest separato ha 13 punti, dieci identità note e tre Unknown.
Replay sulle **identiche predizioni**, senza nuova inferenza:
cinque corretti, sei ambigui, due senza anteprima. I quattro precedenti risultati
mostrati Unknown sono ora verificati corretti; Elegant Parlor e Boseiju restano
ambigui. Nessun errore noto fra quelli mostrati, ma la selezione e la numerosità
non permettono una stima generale di accuratezza o copertura.

Ricetta e artefatti in
`/Users/yureeh/scryframe-research/clear-center-exclusion-review-20261025/identity-source-review`:
`protocol.json`, `freeze-review.py`, `reviewed-points/source-review.json`, manifest,
replay ed evidenza collegata senza copie o modifiche, `verification.json`.
Validazione upstream del manifest, sei sole modifiche deliberate, coordinate e
predizioni byte-identiche verificate. Eliminate le nove schede temporanee dopo
verifica (5.422.040 byte); conservate sorgenti, hash e annotazioni originali.

Questo seguito non modifica il benchmark originale, il runtime o le soglie, né
autorizza scelta manuale live, acquisizione riservata o altro training.
