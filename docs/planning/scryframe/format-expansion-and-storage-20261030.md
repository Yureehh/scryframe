# SCF-145 — altri formati e spazio di ricerca

Richiesta del proprietario: aggiungere Vintage, Pauper, Historic, Commander,
Legacy, Premodern e Duel Commander; controllare se la cartella di ricerca è ancora necessaria e rimuovere i
dati inutilizzati. Questa consegna prepara l'espansione con dati locali verificati;
non abilita pool incomplete nel menu e non autorizza nuove acquisizioni massive.

## Formati e ordine proposto

1. **Pauper**, utile per tabletop/MTGO/Endstep: prima espansione più contenuta.
2. **Legacy e Vintage**, condividendo i nuovi riferimenti quando coincidono.
   Vintage richiede un'etichetta restricted distinta da banned.
3. **Commander**: stessa strategia di riuso, ma identità e carte aggiuntive proprie.
4. **Premodern**, confermato dal proprietario, nel percorso tabletop/MTGO.
5. **Duel Commander**, richiesto dal proprietario, con pool e legalità proprie;
   non trattarlo come alias di Commander o applicare le restrizioni Vintage.
6. **Historic, Timeless e Brawl** dopo la priorità cartacea. Un catalogo Arena più
   completo non risolve da solo la resa delle carte compatte del client.

Il proprietario ha confermato **Historic e Commander come due formati distinti**.
Historic e Premodern rientrano nell'espansione richiesta; il proprietario ha
confermato anche Premodern e Duel Commander. Brawl e Timeless restano suggerimenti
successivi. Nessuno dei nuovi formati è già abilitato.
La conferma della scelta non sostituisce il gate sul manifest e sul budget.
Modern, Standard e Pioneer restano le sole pool installate/verificate.

Altri casi: Standard Brawl e Alchemy hanno pool proprie; Draft/Sealed e Cube
richiedono la selezione dei set o della lista del Cube, non una semplice voce con
una pool universale. Non aggiungere Explorer come duplicato storico di Pioneer:
la [comunicazione ufficiale Arena 2026](https://magic.wizards.com/en/news/mtg-arena/state-of-the-formats-2026)
ne documenta il cambio di nome. La [lista Wizards](https://magic.wizards.com/en/formats)
è il riferimento per distinguere formati, varianti e modi di giocare.

## Inventario offline eseguito

Un passaggio streaming sul bulk già conservato, senza download o pixel:
`/Users/yureeh/scryframe-research/format-expansion-review-20261030/inventory.py`.
Output `coverage-v1.json`, con hash del sorgente. La snapshot è quella già
acquisita il 22 ottobre, non una nuova certificazione delle legalità al 30 ottobre.

Policy: identità inglesi, legal/banned/restricted, giochi paper per i formati
cartacei e arena per quelli Arena. Token esclusi da questi conteggi. Identità
Oracle/printing risolte con il helper esistente, senza merge per nome.

| Formato | Identità nella snapshot | Già nell'inventario identità Modern | Identità esterne da coprire |
| --- | ---: | ---: | ---: |
| Pauper | 10.956 | 8.592 | 2.364 |
| Legacy | 32.128 | 22.770 | 9.358 |
| Vintage | 32.128 | 22.770 | 9.358 |
| Commander | 32.198 | 22.770 | 9.428 |
| Historic | 16.078 | 14.339 | 1.739 |
| Timeless | 16.078 | 14.339 | 1.739 |
| Brawl | 16.078 | 14.339 | 1.739 |
| Premodern | 5.408 | 942 | 4.466 |

Questi sono conteggi di **identità**, non quantità di immagini da scaricare.
Un'identità già rappresentata può ancora richiedere artwork/facce/layout non
coperti; lingue, rebalance digitali e trattamenti non sono automaticamente
intercambiabili. Le identità mancanti fra formati si sovrappongono: non sommare
le colonne per definire il budget. Vintage ha 52 identità restricted nella snapshot.
Le viste digitali e le legalità delle varianti Commander richiedono controlli propri.

## Piccoli incrementi della storia esistente

**A. Manifest e budget del delta Pauper.** Parametrizzare il selettore esistente
oggi centrato su Modern, preservando la ricetta Modern originale. Congelare
identità, superfici, varianti inglesi, token correlati ed esclusioni. Confrontare
le firme visive con il banco canonico; contare separatamente riferimenti riusabili
e nuovi. Presentare numero, URL/hash, stima byte, spazio temporaneo e riserva
prima di qualsiasi acquisizione. Nessun nuovo downloader.

**B. Costruzione compatibile.** Dopo approvazione del manifest/budget, acquisire
soltanto il delta, costruire gli embedding con il modello attuale e verificarli.
Non addestrare per il solo fatto di aggiungere carte. Un riferimento comune si
acquisisce/elabora una sola volta; le pool vengono derivate dalla generazione
canonica, senza duplicare la raccolta di artwork per ciascun formato. Eliminare
originali e derivati immagine dopo il lavoro verificato, secondo la policy attuale.

**C. Runtime e UI.** Estendere l'elenco finito in `popup-protocol.ts`, il menu,
le release di formato e il builder oggi limitato a tre formati. Conservare
validazione di messaggi, vincoli mittente, filtro prima del matching, formato della
sessione e Stop. Abilitare soltanto le pool realmente complete e compatibili.
Rappresentare legal/banned/restricted senza etichettare una restrizione come bando;
nessun fallback silenzioso verso Modern. Verificare limiti reali di asset/dettagli:
32 MiB banco e 36 MiB dettagli non si aumentano alla cieca.

**D. Prova breve e consegna.** Confronto col controllo sui benchmark già esposti,
fixture per duplicati/identità/bandi/restrizioni e asset incompatibili, prova
Chrome/Brave con più carte della pool, immagini/link e Stop. Pacchetto privato
ripristinabile; accettazione owner e pubblicazione restano distinte.
Ripetere poi il delta per Legacy/Vintage, Commander, Premodern, Duel Commander e Historic,
riusando i riferimenti.

## Prossimo lotto proposto — 30 ottobre

Nessuna nuova storia duplicata e nessun cambio automatico di stato. La board resta
l'autorità; le attività sotto sono incrementi delle storie esistenti.

| Ordine | Storia / incremento | Consegna verificabile |
| --- | --- | --- |
| 1 | SCF-145 A: delta Pauper, solo metadati | Manifest deterministico di identità/facce/varianti e riferimenti riusabili o mancanti; budget concreto prima delle immagini. Nessun formato parziale nel menu. |
| 2 | SCF-105 / SCF-118, con riscontri SCF-108 | Una sola checklist breve sulla build attuale: tabletop e MTGO, più carte, anteprime reali su YouTube/Twitch, pin, pausa e Stop. Riutilizzare prove valide; separare screenshot/worker da interazione live. |
| 3 | SCF-120 / revisione SCF-137 | Feedback del proprietario su velocità percepita, hover e selezione nelle sovrapposizioni ordinarie; correggere blocchi riproducibili. Condivisione con amici soltanto dopo verifica diritti del pacchetto. |
| 4 | SCF-041 | Riesaminare il contenitore MVP quando le prove tabletop di SCF-105 sono accettate. Non dipende dall'intera espansione dei formati o dalla soluzione Arena. |
| 5 | SCF-121, poi SCF-050 → SCF-051 → SCF-122 | Candidato e protocollo pubblico congelati, valutazione con limiti espliciti, review beta, approvazione degli artefatti/canale e invio allo store separato. |

SCF-108 rimane aperta per i limiti digitali: le correzioni MTGO/Endstep e borderless
hanno evidenze locali, ma non stabiliscono riconoscimento universale su live.
Arena è documentata come non affidabile; il pilota artwork non è installato.
La nuova prova ORB sui negativi ha un proprio budget ancora non approvato:
non la si avvia come effetto collaterale del lotto.

Il delta Pauper può essere preparato mentre il proprietario prova la build attuale:
sono lavori indipendenti, non una richiesta di agenti paralleli. La prima uscita
Chrome/Brave non attende tutti i formati, altri port, training o nuove ottimizzazioni.
Finché mancano esiti reali o accettazione, le storie restano aperte; un contenitore
non viene chiuso per il solo fatto di averne letto i figli.

## Perché la cartella esterna resta necessaria

`/Users/yureeh/scryframe-research` è **ancora attiva**. Contiene:

- la cartella unpacked installata nei due browser, non una copia di archivio;
- i modelli upstream e l'ambiente CardVision isolato usati nelle ultime correzioni;
- banchi/cataloghi canonici, sorgenti bulk e ricette per l'espansione;
- annotazioni del proprietario, prove di sviluppo, log e provenienza;
- codice precedente per il rollback e risultati di ricerca da preservare.

Cancellarla interamente romperebbe l'estensione e la riproducibilità. Non è un
secondo progetto applicativo: il codice originale è nel repository; dati e
strumenti pesanti restano fuori dal workspace per l'isolamento previsto dall'ADR.
La misura iniziale `du` è circa 25,8 GiB, ma APFS può condividere blocchi e `du`
non misura il risparmio fisico delle copie clone.

## Pulizia autorizzata nel perimetro inutilizzato

Eliminate sette directory di temporanei pytest concluse, senza processi attivi,
preservando log e risultati fuori dai temporanei. Percorsi esatti e verifica:
`test-temp-cleanup-proposal.json` e `test-temp-cleanup-result.json` nella directory
privata di questa consegna. Non sono annotazioni o checkpoint di training reali.

Asset dei pacchetti obsoleti: solo file dichiarati nei manifest di build, grandi
almeno 1 MiB, sotto `assets/` oppure runtime WASM, con dimensione e SHA-256
identici. Copie APFS tramite `cp -c` e sostituzione atomica dopo controllo hash.
Inode indipendenti e prova su byte sintetici che una modifica al clone non alteri
il sorgente. La build attiva non viene sostituita; codice, vecchi pacchetti e
metadati restano leggibili ai percorsi precedenti. Nessun hardlink condiviso fra
file modificabili, né cancellazione di immagini, annotazioni o modelli unici.

I comandi di preparazione hanno inizialmente cercato nomi/glob di file non presenti;
nessuna modifica: i consumatori reali sono `format-runtime.ts`, `popup-protocol.ts`
e `strixia_scryframe/formats.py`, poi letti direttamente. Nessuna causa o copertura
è stata inferita da quei comandi falliti.

### Risultato misurato della pulizia

| Operazione | Spazio libero recuperato durante l'operazione |
| --- | ---: |
| Temporanei pytest conclusi | 2.279.780.352 byte (2,12 GiB) |
| Asset identici di vecchi pacchetti, copie APFS indipendenti | 7.200.505.856 byte (6,71 GiB) |
| Totale delle due misure | 9.480.286.208 byte (8,83 GiB) |

761 file dei vecchi pacchetti sono stati sostituiti con copie clone verificate,
senza cambiare i contenuti. Nessun errore o scadenza del limite operativo.
La verifica finale dei 74 sigilli dimensione/SHA-256 della build attiva è passata.
Evidenze private: `cow-cleanup-result.json`, `cow-journal.jsonl` e
`storage-final.json` nella directory di questa consegna.

Alla lettura finale risultano **61.963.206.656 byte liberi (57,71 GiB)** e circa
**74,72% occupato** nel contenitore APFS. Il libero è aumentato complessivamente
di 9,87 GiB dalla prima lettura, ma altre attività e il recupero differito APFS
possono influire: il risparmio attribuito alle operazioni resta la somma misurata
di 8,83 GiB. L'obiettivo precedente di scendere sotto il 70% non è raggiunto;
non si cancellano dati unici o la build installata per forzarlo.

### Policy da mantenere

- Una build installata e rollback verificato; evitare nuove copie fisiche degli
  stessi asset quando il filesystem consente clone indipendenti e verificati.
- Conservare i log dei test; rimuovere i loro temporanei solo a processi conclusi.
- Nessuna pulizia per prefisso generico di `.pt`, immagini o `tmp`: distinguere
  fixture rigenerabili, annotazioni e checkpoint reali.
- Misurare il recupero con lo spazio libero APFS prima/dopo, non sommando `du`.
- Non scaricare tutte le immagini di un formato per poi rifare il lavoro per
  un altro: acquisire il delta di riferimenti unici con il suo budget approvato.
