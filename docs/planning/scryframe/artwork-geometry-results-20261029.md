# SCF-108 — esito del pilota ORB/RANSAC

## Risultato e decisione

ORB trova dettagli coerenti con Vexing Bauble e alcune rappresentazioni Arena
che il confronto embedding respinge. È un risultato utile per preparare un
fallback, non una correzione installata: **Arena resta parzialmente non supportata
nella build quotidiana**. Modelli, banco installato, soglie e permessi invariati.

Non promuovere la fusione predefinita come soluzione pronta. Con peso 0,1, Vexing
Bauble rimane sotto la soglia descrittiva e Ferocity of the Hunt non diventa prima.
Anche «almeno 8 inlier» sarebbe insufficiente: un candidato errato raggiunge 12.
Servono discriminazione e negativi prima di scegliere una regola separata;
nessun abbassamento della soglia globale full-card.

## Input e riproducibilità

Il proprietario ha approvato la [proposta vincolata all'hash](artwork-geometry-proposal-20261029.md).
L'acquisitore esistente ha scaricato gli stessi 500 riferimenti: **39.216.831 byte**,
ogni SHA-256 uguale alla prima generazione. Nessuna nuova immagine selezionata
per far riuscire un esempio.

CardVision al commit `b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc`, OpenCV 5.0.0,
CPU. Configurazione risolta congelata prima dell'acquisizione: ORB, 300 feature
per riferimento, lato 320, 500 feature query, omografia/RANSAC, seed 0,
top 5 embedding più top 5 voto. Nessuna modifica upstream o dipendenza nuova.

Indice: 500 riferimenti, 149.956 keypoint, circa 8,1 MB JSON, SHA-256
`f1bd89c7e4e6a2c9c7bd08076b0b2de4dd183f7c7fa2da379b5c71fb9d9025cc`.
Ricostruzione identica byte per byte; apertura con hash fissato e verifica di
compatibilità banco/artV passate per tutti i riferimenti.

I 23 punti già dichiarati sui tre screenshot producono una localizzazione ambigua
saltata e 22 bersagli con tre viste ciascuno: **66 query correlate**, non osservazioni
indipendenti. Restano separate carta intera e due finestre diagnostiche congelate:
non sono un localizzatore automatico dell'arte. Stingercoil Vamprager rimane una
trascrizione incerta, non verità verificata.

## Esempi misurati

Gli inlier sono corrispondenze compatibili con l'omografia, non probabilità.

| Bersaglio | Vista | Riscontro e limite |
| --- | --- | --- |
| Vexing Bauble | Box originale, già parziale | 49 inlier corretti; embedding 0,529 e fusione 0,629: ancora respinta dalla regola descrittiva. |
| Gideon the Oathless | Interno compatto diagnostico | 29 inlier corretti; fusione ancora respinta. Estrazione automatica di questa vista non dimostrata. |
| Ferocity of the Hunt | Finestra arte diagnostica | 39 inlier corretti; il voto trova la carta fuori dai primi candidati embedding. La fusione mantiene un altro nome al primo posto. |
| Theoretical Necromancer | Interno compatto diagnostico | 20 inlier corretti contro 12 di Forging the Anchor, errata. Un fit da solo non basta. |
| Massacre Girl, Most Wanted | Interno compatto diagnostico | 48 inlier corretti contro 11 di un rivale errato; l'embedding di questa vista era già accettato. |
| Springleaf Drum | Tutte le viste | Nessun recupero: il riferimento selezionato ha un'altra illustrazione. |

Confronto descrittivo sullo stesso banco artwork da 500, a 0,70/0,05: 13 query
accettate senza geometria, 18 con fusione, nessuna nuova accettazione errata tra
le identità verificate del campione. Sono query, non carte distinte né una stima
di precisione pubblica. I tre punti negativi, nelle tre viste, restano respinti;
non bastano a validare il fallback sull'intero catalogo. Il punteggio fuso ha
significato diverso dalla similarità: queste soglie non sono calibrate per esso.

Passaggio geometrico CPU: mediana **397,1 ms**, massimo **652,8 ms** sulle 66 query.
Comprende voto sull'indice e fit, esclude detector, embedding, acquisizione e
immagine Scryfall. Runner completo 38,05 s; costruzioni e primo tentativo fallito
restano entro il budget cumulativo di 20 minuti. Nessuna promessa di latenza browser.

## Errori e pulizia

Il primo runner si ferma prima delle predizioni: tenta di serializzare un box
tupla come dataclass. Corretta soltanto la serializzazione nel runner esterno;
stessi input, configurazione e orologio di budget. Log fallito conservato.

Dopo verifica dell'indice e del confronto, eliminate esattamente le 500 immagini
riacquisite, 39.216.831 byte. Nessuna copia derivata creata; zero artwork rimasti
nella nuova generazione. Conservati indice, banco, URL, hash, ricetta e screenshot
originali del proprietario. Nessun accesso al VOD riservato, training o pubblicazione.

## Build quotidiana e seguito

Brave conferma «Reloaded» sulla build pulita esistente; Chrome era già ricaricato.
Nessuna strumentazione QA rimane nella build quotidiana. Conferma il caricamento,
non un nuovo pass live Arena o dell'hover umano.
Le 42 voci della sua sezione Errors sono soltanto avvisi ORT
`VerifyEachNodeIsAssignedToAnEp`, non eccezioni applicative; conservate senza
cancellarle. Schede tecniche chiuse, pagine personali preservate.

Il seguito proposto è una regola geometrica distinta, confrontata con negativi
più vari prima di proporne la promozione privata. Conservare Stop, freschezza e
astensione; considerare costo del voto e copertura dell'illustrazione. Non
installare automaticamente il pilota da 500 come fallback completo Modern/Standard.
SCF-108 e SCF-118 restano aperte.

## Evidenze private e verifiche

Directory `/Users/yureeh/scryframe-research/recognition-recovery-20261029`:

- `orb-ransac-approval-v1.json`, `orb-acquisition-verification-v1.json`.
- `orb-ransac-frozen-inputs-v1.json`, `orb-ransac-pilot-config-v1.json`,
  `orb-pinned-config-v1.json`, `orb-catalog-v1.json`.
- `orb-index-v1.json`, `orb-index-verification-v1.json`, `orb-comparison-v1.json`.
- `orb_pilot_v1.py`, `checks/orb-acquisition-v1.log`, `checks/orb-build-v1.log`,
  `checks/orb-pilot-v1.log`, `checks/orb-pilot-v2.log`, `orb-cleanup-v1.json`.
- `brave-clean-reloaded-20261029.png`.
- `orb-final-verification-v1.json`, `brave-runtime-warnings-after-reload.txt`.

Nessuna nuova modifica applicativa in questo incremento. Le verifiche runtime
precedenti restano quelle del [rapporto Twitch](twitch-player-reset-20261029.md):
219 test estensione e controlli repository, 516 test Python passati, 10 saltati.
Non sono suite rieseguite per questo solo esperimento esterno.
