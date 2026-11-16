# SCF-020 — revisione del contenitore della baseline

Revisione richiesta dal proprietario come passo successivo ai singoli incrementi.
Questa consegna riunisce prove già prodotte: non aggiunge un altro evaluator,
campione, training o criterio di accuratezza. Stato e dipendenze soltanto sulla
[board](kanban.md#scf-020); l'accettazione del proprietario resta necessaria.

## Criteri ed evidenze effettive

| Requisito del contenitore | Evidenza controllata | Limite conservato |
| --- | --- | --- |
| Footage tabletop utilizzabile privatamente | SCF-080/081, attestazioni e provenienza Ghent collegate nei manifest | Non autorizza training o redistribuzione; la disponibilità pubblica non è un permesso |
| Partizioni e assenza di uso del riservato | SCF-083: quattro output con hash corrispondenti; train e final-test vuoti, `final_test_ready:false` | Non esiste un test finale indipendente pronto; nessun pixel riservato aperto in questa revisione |
| Baseline originale reale | SCF-086: tre accounting da 106 eventi su 12 frame con eventi identici; nove hash della ricevuta originale verificati | Campione Ghent correlato, molte identità Unknown, precisione rappresentativa non stimabile |
| Metodo e errori distinti | Report evaluator originale: sei corretti, due astensioni, cinque riferimenti mancanti, un nome su non-carta, 57 soppressioni su non-carta e 35 truth Unknown | Le categorie coprono i 106 punti, non tutte le carte presenti o tutto il Modern |
| Confronto dei miglioramenti senza riscrivere il controllo | SCF-087 e confronto 500/completo: modelli originali mantenuti; varianti e regressioni dichiarate | I benchmark condividono frame/gruppo; non sommare i conteggi come osservazioni indipendenti |
| Decisione della versione privata | SCF-088 accettata: tau 0,70, margine 0,05, rotation retry e modelli originali | Il 95% resta un obiettivo pubblico in SCF-121, non un risultato ottenuto |

La baseline iniziale usava il banco da 64. Il banco completo e il confronto
0,68/0,70/0,72 sono generazioni successive, non un ricalcolo retroattivo della
baseline originale. La griglia conserva i quattro workload di sviluppo e tutti
i dodici run; i dodici hash di input congelati sono stati nuovamente verificati.
Nel revisionato a 0,70 restano 58 corretti (37 tabletop, 21 broadcast), zero
errati con truth nota e nove nomi mostrati con truth Unknown. Nel controllo storico
resta un errore noto. Questi conteggi non certificano precisione o copertura generale.

## Verifica ripetibile

Ricevuta privata:
`/Users/yureeh/scryframe-research/scf020-parent-review-20261029.json`.
Sono stati confrontati SHA-256 di 25 file contro ricevute e protocolli preesistenti,
verificati gli eventi uguali dei tre accounting originali e confermati train/test
vuoti. Non è stata rieseguita inferenza, decodificato footage o modificata truth.

Fonti versionate:

- [Completamento evaluator](evaluation-completion-20261022.md).
- [Partizioni e riserva non aperta](partition-delivery-20261022.md).
- [Decisione baseline](recognition-decision-20261022.md).
- [Confronto 500/completo](complete-modern-comparison-20261025.md).
- [Confronto globale delle soglie e chiusura privata](threshold-comparison-20261027.md).

Esito: il contenitore dispone delle prove richieste per la baseline privata ed è
consegnabile in review. Non aspetta riconoscimento Arena perfetto, un nuovo training
o SCF-121 per documentare gli esperimenti già eseguiti. Non chiude i problemi live
in SCF-105/108/118 e non autorizza beta agli amici o pubblicazione.
