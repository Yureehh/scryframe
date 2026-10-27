# SCF-088 — leggibilità, identità e regioni escluse

Seguito dell'[audit del pilota](pilot-expanded-audit-20261025.md). La coda dei 43
punti fisici è stata revisionata; non sono più giudizi mancanti. Sette risposte
restano dubbie, senza trasformarle in certezza o eliminarle dal resoconto.

## Metodo e generazione valida

La [regola upstream al pin](https://github.com/ryangswe/riftsight-vision/blob/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/labeler/FORMAT.md)
separa nome e leggibilità: conoscere una carta dal contesto o da un frammento della
figura non dimostra che sia leggibile dal ritaglio. La revisione usa due rotazioni
dei pixel originali, senza nomi o predizioni aggiunti alle immagini, e tre risposte:
yes, maybe e no. L'ingrandimento non viene considerato dettaglio nuovo.

Il revisore è l'assistente, che aveva già visto predizioni e nomi: **revisione di
sviluppo successiva alle predizioni, non cieca o indipendente**. Non selezionare
un criterio di rilascio dal solo valore percentuale ottenuto qui.

Directory privata: `/Users/yureeh/scryframe-research/ghent-readability-review-20261025`.
Le 43 risposte sono congelate prima del nuovo conteggio: **35 yes, sette maybe e un
no**. I dieci giudizi fisici preesistenti non cambiano. Sono poi revisionati i cinque
giudizi ancora mancanti sulle decklist broadcast, tutti yes.

Generazione finale: **source-reviewed-v15-final**, manifest SHA-256
`9466ad9b31603da805ae2f5a097fdff7aacc6ce2389a9537e4ec9b4c7a856f46`.
Le 81 facce esportate hanno ora 68 yes, sette maybe e sei no: sul tavolo 40/7/6,
sulle decklist 28/0/0. Nessun null residuo fra questi punti; le regioni non esportate
non ricevono automaticamente gli stessi giudizi.

V13 è respinta dal validatore per una spiegazione troppo lunga in un attributo;
V14 usa codici brevi e mantiene le motivazioni nel sidecar. La prima proiezione V15
dei metadati dei box ometteva attributi preesistenti: è invalidata. La generazione
finale conserva condizioni, geometrie, ignore e box non interessati; manifest e
giudizi restano identici. Le generazioni del proprietario non sono modificate.

## Passaggio separato sulle identità

Dopo la leggibilità, cinque titoli leggibili aggiungono nomi: Elegant Parlor e
Ragavan a 3000 s, Boseiju a 8400 s, Nature's Rhythm e Duskwatch Recruiter sulla
decklist a 6000 s. Ora ci sono **69 punti nominati e 52 identità distinte**.

Dieci punti mostrano token Cat Warrior/Eldrazi Spawn. Il titolo osservato è
registrato, ma non viene inventato un Oracle ID o aggiunto supporto ai token.
Due facce restano Unknown, una no e una maybe. Duskwatch Recruiter è nominata come
faccia frontale attraverso i metadati bulk già presenti, ma resta **fuori banco**:
il suo layout transform non appartiene al catalogo supportato. Nessuna immagine
nuova scaricata e nessuna seconda faccia nascosta inferita.

## Conteggi riproducibili e tradeoff

`final-accounting.json` riusa esattamente selezioni e predizioni già registrate.
Modello, banco, detector, rotation retry, soglie e installazione non cambiano.
Sui 117 punti totali il controllo conserva 39 corretti, tre errati, 74 non mostrati
e un ambiguo. Non si nascondono questi totali filtrando la leggibilità.

Per la curva seguente il denominatore è dichiarato: **57 punti nominati, yes e
presenti nel banco**; non le 81 facce, tutti i frame o tutte le carte del Modern.
La faccia trasformabile e i dieci token sono rendicontati fuori dominio, non
attribuiti al riconoscitore come riferimenti disponibili.

| Tau / margine | Corretti / errati mostrati | Precisione condizionata | Copertura delle predizioni mostrate | Copertura corretta |
|---|---|---:|---:|---:|
| 0,62 / 0,05 attuale | 30 / 3 | 90,91% | 57,89% | 52,63% |
| 0,62 / 0,10 | 30 / 2 | 93,75% | 56,14% | 52,63% |
| 0,70 / 0,05 | 28 / 1 | 96,55% | 50,88% | 49,12% |
| 0,70 / 0,10 | 28 / 1 | 96,55% | 50,88% | 49,12% |
| 0,75 / 0,05 | 28 / 1 | 96,55% | 50,88% | 49,12% |
| 0,75 / 0,10 | 28 / 1 | 96,55% | 50,88% | 49,12% |

Con la regola attuale, i 30 punti fisici eleggibili danno 19 corretti/un errato,
nove non mostrati e un ambiguo. I 27 eleggibili sulle decklist danno 11 corretti/due
errati e 14 non mostrati. Sono domini distinti dello stesso evento, non gruppi
indipendenti. Il 96,55% descrittivo non certifica l'obiettivo pubblico del 95%.
Nessuna soglia promossa: restano anche le regressioni nel controllo da 106 punti.

Il candidato Magic rimane respinto. Con le identità aggiunte, le sue stesse
predizioni contano 36 corretti, nove errati noti e tre mostrati su token non
supportati ancora senza Oracle ID. Questi ultimi non diventano successi o Unknown
indifferenziati: sono nomi di carte ordinarie mostrati sui tre Cat Warrior.
Il nuovo errato giudicabile è Boseiju→Hall of Storm Giants a 8400/B004;
non è un nuovo run o peggioramento dei pesi.

## Inventario delle regioni ignorate

L'inventario contiene **321 regioni**: 121 facce non ignorate, 105 facce ignorate,
18 dorsi e 77 regioni non-card. Di queste ultime, 23 sono mantenute e 54 ignorate.
Quindi le regioni ignorate totali sono **159**, non 105; 105 è il solo sottoinsieme
delle facce.

- Facce ignorate: 61 geometrie parziali, 32 occluse e 12 tagliate dal frame.
- Non-card ignorati: 40 fuori dominio e 14 regioni della mano incerte.
- Esportati 81 punti faccia: non sono un censimento di tutte le 121 facce non ignorate.

Queste esclusioni restano visibili. Non sono vere carte completamente nascoste
ricostruite, negativi certi, prove di recall esaustivo o pile correttamente risolte.
Servono ancora revisione dell'inventario e prove delle superfici visibili per SCF-100.

## Verifica e seguito

Validazione upstream delle nuove generazioni, conservazione di identità/coordinate
e giudizi precedenti, controllo dei metadati dei box, sei conteggi globali, verifica
degli hash e pulizia dei dodici fogli di revisione. Conservati frame originali,
ricette e provenienza; nessun nuovo modello, training, download, accesso riservato
o aggiornamento dell'estensione. Le suite del codice non sono ripetute per queste
sole modifiche documentali nel repository.

La leggibilità dei punti esportati non è più il blocco di SCF-088. Rimangono
revisione indipendente, diversità delle fonti, definizione/accettazione del protocollo
di versione e misure browser per i criteri prestazionali. Le prove sui negativi
rimangono campionate su un solo evento. Le undici consegne In Review non sono
accettate automaticamente; SCF-088/100 restano aperte.
