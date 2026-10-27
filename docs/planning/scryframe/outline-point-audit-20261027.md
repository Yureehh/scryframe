# SCF-100 — rilevamento ai punti annotati, 2026-10-27

Analisi dei box grezzi già prodotti dal detector originale, separata dalle identità
accettate. Nessuna nuova annotazione, acquisizione o inferenza; dati esclusivamente
di sviluppo Ghent. Ricetta e risultati privati:
`/Users/yureeh/scryframe-research/outline-point-audit-20261027`.

## Metodo e risultati

Per ogni punto annotato si contano i box che lo contengono, con gli stessi limiti
inclusivi usati dalla guardia di selezione. I manifest e le evidenze hanno hash
registrati. Più box significano ambiguità geometrica, non un ordine dimostrato
delle carte. Questi sono risultati ai punti campionati: non misurano recall di
tutte le carte visibili, precisione di tutti i box o frequenza per minuto.

| Campione | Punti faccia senza box / un box / più box | Punti non-carta dentro almeno un box |
| --- | --- | --- |
| Storico 106 | 1 / 43 / 4 | 3 su 58 |
| Revisionato 117 | 3 / 77 / 1 | 6 su 36 |
| Negativi semplici 160 | Nessun punto faccia | 0 su 160 |
| Negativi difficili 158 | Nessun punto faccia | 30 su 158 |

Nel sottoinsieme tabletop revisionato ci sono 53 punti faccia: 1 senza box,
51 con un solo box, 1 con più box. I 29 punti non-carta tabletop includono
6 punti dentro un box. I 30 punti negativi difficili dentro box sono tutti
sul playmat stampato (30 su 78 punti playmat; 0 su 80 punti mazzo con sleeve).
I campioni condividono registrazione/frame: non sommare le righe come osservazioni
indipendenti. Un punto etichettato non-carta dentro un box segnala un contorno
potenzialmente fuorviante in quella posizione; non dimostra che l'intero box sia
un falso positivo, perché un box può includere sfondo intorno a una carta reale.

## Conseguenze per la v1

La soglia del riconoscitore a 0,70 elimina i nomi mostrati nei 158 negativi
difficili, ma non elimina i box del detector: contorni e riconoscimento hanno
errori distinti. Non nascondere tutte le facce Unknown per mascherare il problema,
non indovinare identità o ordine delle pile e non aggiungere esclusioni per carta
o coordinate di questo tavolo. Il comando mostra/nascondi resta disponibile.

Il criterio di SCF-100 che chiede misure di rilevamento ora dispone di questa
evidenza limitata. Non dimostra separazione generale delle pile o contorni
perfetti; la storia conserva i propri criteri e lo stato sulla board.
