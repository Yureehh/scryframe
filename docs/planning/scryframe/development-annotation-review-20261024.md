# SCF-088 — revisione dei dodici fotogrammi di sviluppo

Consegna del 2026-10-24. Rivisti i dodici frame Ghent già esposti, senza accedere
alla seconda registrazione, scaricare artwork o cambiare modelli/soglie.
L'estensione conserva il modello originale e il banco da 500; il
[pilota Magic respinto](training-pilot-results-20261024.md) resta separato.

## Annotazioni effettive

Inventariate **226 regioni di facce**, di cui 105 ignorate perché parziali, coperte
o con geometria incerta. Non sono box esaustivi: le parti nascoste e le carte nelle
mani non sono ricostruite. Le annotazioni sono dell'assistente, revisionate dallo
stesso assistente, senza verifica umana indipendente o accettazione del proprietario.

Esportati **117 punti** su superfici chiare, escludendo centri sovrapposti o in
regioni ignorate. Il formato upstream è `completeness: points`.

| Dominio | Punti | Facce | Istanze nominate |
| --- | ---: | ---: | ---: |
| Tavolo | 82 | 53 | 10 |
| Decklist broadcast | 28 | 28 | 23 |
| Interviste/inquadrature senza tavolo | 7 | 0 | 0 |

Totale: 81 facce, 14 dorsi, 22 negativi; 33 istanze nominate su 28 identità.
Conoscere il nome non implica leggibilità: conservata quella delle verifiche
precedenti; dove non valutata rimane nulla. Le identità irrisolte restano Unknown.
Nessuna proposta del riconoscitore ha precompilato le bozze.

La revisione dopo l'inferenza ha ritirato **6000/B029, “Boreal Druid”**: titolo non
sufficientemente supportato. Rimane Unknown, senza sostituirlo con la predizione.
Le generazioni intermedie sono invalidate; la corrente è `source-reviewed-v6` e
non costituisce verità cieca.

## Risultati esplorativi

Eseguito `cardvision evaluate hover` sui 117 punti congelati, con modello originale,
banco 500, detector, soglie e rotation retry invariati; poi riprodotta la funzione
`guardHoverSelection` della build privata installata. Dopo il ritiro di B029 si
riutilizzano i risultati grezzi: ID, coordinate e tipi dei 117 punti sono identici.

| Esito dopo il controllo delle ambiguità | Tavolo | Decklist | Fuori gioco |
| --- | ---: | ---: | ---: |
| Nome corretto fra quelli annotati | 7 | 8 | 0 |
| Nome errato fra quelli annotati | 0 | 2 | 0 |
| Predizione mostrata, verità Unknown | 22 | 3 | 0 |
| Nessuna predizione mostrata | 52 | 15 | 7 |
| Selezione ambigua soppressa | 1 | 0 | 0 |

Errori: Forest → Badgermole Cub ed Endurance → Ravenous Daggertooth nella decklist
a 6000 s. I box coprono le carte bersaglio (IoU dei rettangoli annotati 0,8815 e
0,9178): non sono evidenze di selezione del vicino. Entrambe le identità corrette
sono presenti nel banco. La causa fra differenza di artwork e comportamento
dell'embedding resta da isolare; nessuna regola per carta o nuova soglia introdotta.

**Non è un miglioramento “14 → 15” sul benchmark originale:** le posizioni sono
diverse. Una sola registrazione, molte identità fisiche sconosciute, nessuna misura
continua dei falsi tooltip: niente precisione finale, richiamo di tutte le carte o
prestazioni browser certificati. Non si usano come garanzie gli intervalli upstream
che assumono eventi indipendenti.

## Evidenze e verifiche

Radice privata:
`/Users/yureeh/scryframe-research/ghent-exhaustive-development-review-20261024`.

- `source-reviewed-v6/manifests/development-points.jsonl`: SHA-256
  `af3031bd7ea639423084230968628cfa35cc2f248ef31fc66362fe029ea33f1f`.
- Nella stessa generazione: `review-report.json`, `guard-replay.json`,
  `error-diagnosis.json`, `bank-coverage-proof.json`, `evidence-reuse.json`.
- Ricette conservate fuori Git; `source-reviewed-v2`–`v5` esplicitamente invalidate.
- 321 regioni: schema box upstream, coordinate finite nei limiti, quadrilateri
  strettamente convessi/orari e ID distinti controllati. Export: 12 righe valide,
  nessun problema. Prove negative: ID sconosciuto e riga duplicata respinti.
- Inferenza exit 0, replay completo di 117 eventi. Nessun nuovo test nativo browser.
- I tre file delle annotazioni del proprietario corrispondono al checkpoint
  preservato. Il manifest originale conserva lo SHA-256
  `e115e37eba48d2e7982ada5697baf0907f37ad4c7f24ce8def1c4fb0eb8cdc62`.

La prima validazione si è fermata su un vecchio punto appena fuori dal contorno:
tolleranza documentata di 8 pixel per associare la precedente verifica, senza
espandere il box. La prima fixture ostile era incoerente con lo schema e non
raggiungeva il controllo ID: corretta la fixture, verificati entrambi i rifiuti.
L'ispezione del banco usa il suo campo effettivo `cardId`, non `id`.

## Seguito

SCF-088 resta aperta: ampliare le identità fisiche verificabili e definire intervalli
continui negativi prima di proporre criteri di versione. Le decklist non sostituiscono
questi dati. SCF-100 mantiene aperta la selezione affidabile nelle pile. Nessun nuovo
training, accesso riservato o pubblicazione deriva da questa consegna.
