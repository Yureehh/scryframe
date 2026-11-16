# SCF-113 — confronto geometrico e decisione per la release

## Decisione

**Mantenere disattivata la geometria nella candidata per i creator.** Il confronto
più ampio non trova nuovi falsi match nei negativi esposti, ma restano copertura
parziale, ritagli diagnostici e assenza di parità con il browser. Non si aggiungono
OpenCV/WASM, permessi, training o una nuova soglia al percorso installato.

## Esperimento eseguito

Riutilizzati l'indice ORB da 500 riferimenti e il riconoscitore originali fissati
nel [pilota](artwork-geometry-results-20261029.md). Nessun nuovo download,
immagine derivata o accesso alla registrazione riservata. La richiesta attuale
autorizza l'esecuzione della precedente [proposta sui negativi](artwork-negative-gate-20261030.md).

Verificati hash dell'indice, banco, due manifest e 80 frame. I 318 punti not-card
sono di sviluppo e provengono da una sola registrazione Ghent; non sono 318
osservazioni indipendenti. Le tre viste sono quelle congelate nel pilota, non un
localizzatore automatico di artwork. Regola esplorativa invariata: almeno 24
inlier, rapporto inlier/match almeno 0,35 e vantaggio di 12 inlier.

| Percorso | Query correlate | Accettazioni embedding | Fusione descrittiva | Regola geometrica |
| --- | ---: | ---: | ---: | ---: |
| Crop 80×80 forzato sui punti negativi | 954 | 0 | 0 | 0 |
| Sola faccia individuata sotto il punto negativo | 90 | 0 | 0 | 0 |

Massimo di 14 inlier sui crop forzati, 13 sui crop detector-gated. Il test non
misura il comportamento di un fallback completo né la precisione sui positivi.
Il riuso dei 66 risultati positivi/negativi precedenti con la stessa regola
produce, per esempio, due viste accettate per Vexing Bauble e nessuna per
Springleaf Drum, il cui artwork non coincide con il riferimento. Mantenerli come
sviluppo già esposto; le identità incerte non diventano verità dal modello.

Runner completo riuscito: **183,31 s**, 1.044 query, output 1.380.004 byte.
Il primo tentativo fallisce nel runner esterno perché usa `id` invece del campo
upstream `cardId`; corretto soltanto il nome del campo. Il clock cumulativo da
600 s include il tentativo fallito. Nessuna modifica upstream o di soglie.

## Perché non integrarlo adesso

La prova CPU usa `ransac.model=homography`. Il build OpenCV.js fissato upstream
espone `estimateAffine2D`, senza `findHomography`/`perspectiveTransform`; il runtime
browser rifiuta questa combinazione. Occorrerebbe un esperimento affine distinto
o un nuovo build WASM con parità verificata. Il costo del vecchio passaggio
geometrico CPU era mediano 397 ms, massimo 653 ms, escluso il resto della pipeline.
Non si presenta questo costo come latenza misurata nel browser.

## Riproducibilità e limiti

Generazione privata `release-finalization-20261112`: runner `geometric_negatives.py`,
clock, log di entrambi i tentativi e `geometric-negative-results.json`. Gli hash
degli input sono vincolati alla proposta SHA-256
`a8553a9c76f15565564f51731b3c91e931f6bfad8009006900f869cddf05a028`.
Nessun risultato o indice privato viene copiato in Git.

La storia è una valutazione, non un obbligo di integrare la geometria. Questa
consegna propone la non adozione per la release; l'accettazione resta al proprietario.
