# Parametri di riconoscimento: cosa sappiamo e cosa cambiare

0,70 è il punto operativo privato approvato, non un ottimo dimostrato. Il
[confronto sul banco completo](complete-modern-comparison-20261025.md) giustifica
il passaggio da 0,62 a 0,70 sullo sviluppo disponibile: 17 falsi nomi sui negativi
difficili eliminati e 58 corretti revisionati conservati. Rimangono un errore
broadcast storico, Unknown e una regressione in astensione. Campioni correlati
da Ghent non dimostrano accuratezza generale o soglie ottimali.

Alzare ancora tau rende più difficile accettare una corrispondenza: può ridurre
errori ma anche far sparire carte corrette. Con rotation retry, una soglia diversa
può attivare un secondo tentativo prima non eseguito: occorre rieseguire il percorso
reale, non filtrare soltanto i risultati precedenti. Non è training dei pesi.

## Valori effettivi della release privata

Fonte: `browser-modern-complete070-inputs-20261025-v2/release.json`, release
`2b42ed326543567a`, hash modelli nel [confronto](complete-modern-comparison-20261025.md).

| Parametro | Valore | Effetto e costo della modifica |
| --- | --- | --- |
| Similarità tau | 0,70 | Soglia di accettazione, non probabilità di correttezza |
| Margine delta | 0,05 | Distanza richiesta dal concorrente dopo i gruppi d'identità; alzarlo aumenta le astensioni sulle carte simili |
| Rotation retry | Attivo | Altro tentativo di orientamento se il primo non è accettato; costa inferenza |
| Confidenza detector | 0,30 | Decide quali proposte di carta passano; più bassa può aumentare richiamo e falsi box |
| NMS IoU | 0,45, class-agnostic | Soppressione di box duplicati; può incidere sulle pile, senza risolverne l'ordine |
| Proposte massime | 80 | Limite del detector; aumentarlo richiede misurare tavoli affollati e costo |
| Ritaglio minimo | 24 px | Esclude ritagli troppo piccoli; non crea dettagli mancanti |
| Preprocessing | full128, 128×128, centerMask=false | Input della carta rilevata, non estrazione universale del solo artwork |
| Embedding | 128 dimensioni | Contratto del modello; non si aumenta un parametro per ottenere più informazione |
| Larghezza analisi | 720–1920 px | Risoluzione e costo; non confondere latenza con confidenza |

Le nuove pool filtrano prima della ricerca. Cambiando concorrenti possono cambiare
vincitore e margine, anche con vettori e soglie identici. Nessuna calibrazione
Modern è automaticamente una calibrazione Standard/Pioneer.

## Prossimo esperimento minimo — SCF-088

Prima congelare il protocollo e le annotazioni aggiuntive disponibili, separando
tabletop e immagini broadcast e preservando Unknown. Confrontare 0,68/0,70/0,72
con delta 0,05 fisso, stesso modello/banco per formato e rotation retry reale.
Misurare corretti, errati, copertura, astensioni e falsi tooltip; nessun criterio
per singola carta. Variare delta soltanto se le confusioni rimaste dimostrano
un problema di margine. Detector e preprocessing restano invariati in quel confronto.

Non aprire registrazioni riservate, acquisire altri dati o promuovere una soglia
soltanto perché più alta. Il candidato deve offrire un compromesso osservato e
accettato; eventuale fine-tuning dei pesi resta un esperimento distinto e condizionale.
Nessuna nuova griglia o misura è dichiarata eseguita da questa nota.

## Confronto eseguito — 2026-10-27

La griglia proposta sopra è stata eseguita su tutti i quattro campioni di
sviluppo, con retry reale e input invariati: [risultati e decisione](threshold-comparison-20261027.md).
0,68 aggiunge un errore senza più corretti; 0,72 non elimina l'errore noto né
aggiunge corretti. Manteniamo 0,70/0,05 senza dichiararlo ottimo universale.
