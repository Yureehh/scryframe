# Preparazione dei gate di uscita — 1 novembre 2026

**Aggiornamento 2 novembre:** il proprietario ha approvato il percorso funzionale
per la prima beta, che supera il requisito quantitativo pre-store sotto proposto.
[Decisione, gate corrente e dossier](release-functional-gate-20261102.md).
La rilettura Scryfall nel browser è ora riuscita; nessun nuovo nulla osta sui derivati.
Le sezioni seguenti conservano la proposta precedente, non gli stati correnti.

Preparazione documentale anticipata, senza apertura di pixel/etichette riservati,
nuove acquisizioni, training, invii o pubblicazione. Stati e dipendenze restano
sulla [board](kanban.md). [Ordine operativo](next-release-increment-20261101.md).

## Contenitori: cosa possiamo realmente chiudere

| Record | Evidenze già disponibili | Ultimo passo necessario |
| --- | --- | --- |
| SCF-041 | Baseline 020 accettata; pipeline/contorni 100, anteprima 101, controlli 102, cleanup 104 e stati 106 consegnati | Esito e accettazione delle prove tabletop 105; scegliere esempi utili e documentare i limiti |
| SCF-137 | Hover deliberato consegnato; superficie esposta usata senza dedurre ordine da confidenza/identità | Riscontro UX nella 120: selezione utile nelle sovrapposizioni ordinarie; nessun nuovo chooser richiesto |
| SCF-050 | Archivio 115, licenze 116, privacy 117, matrice tecnica 118 e supporto 119 accettati | Prova utenti 120 e valutazione 121; nessuna replica delle implementazioni dei figli |

I contenitori non certificano port browser, training o profilazione rinviati. Una
mancata lettura difficile non diventa automaticamente un blocco; crash, Stop
inefficace, risultati di altre sessioni e problemi di privacy/sicurezza sì.

## SCF-121: protocollo da congelare prima del test finale

**Dominio v1:** tabletop, Modern come primo dominio quantitativo. MTGO/Endstep
hanno evidenze e feedback separati. Arena esclusa. I dieci banchi non dimostrano
accuratezza in dieci formati; il formato selezionato deve corrispondere al video.

**Candidato:** build privata 1.0.0, dieci pool; receipt e sigilli esterni in
`release-readiness-20261101-v1/installation.json`. YOLOX-Nano e MobileNetV3-Small
128D originali, tau 0,70/margine 0,05, rotation retry e selezione invariati.
Congelare l'hash dell'archivio finale e dei dettagli, non solo il numero 1.0.0.

**Inventario disponibile, senza ispezione dei dati riservati:**

| Gruppo | Utilizzo consentito in questo lotto | Limite |
| --- | --- | --- |
| Ghent 2897999610 | Sviluppo già esposto, annotazioni e confronti esistenti | Non è un test indipendente; frame adiacenti restano correlati |
| Modern storico 2862619311 | Solo metadati/permesso già registrati; riservato | Indipendenza non stabilita, non certifica il Modern corrente |
| PTMSH, YouTube xRqMTyZJRC0 e 1h7VeuQ2hyM | Metadati e proposta di sei finestre già preparati | Un solo evento, non due gruppi; budget/split/protocollo di acquisizione non ancora approvati |
| Screenshot MTGO/Endstep del proprietario | Regressioni di sviluppo conosciute | Selezionati da errori già osservati; mai test finale |

L'ultimo freeze delle partizioni consegnato ha `final_test_ready: false` e
`final-test.jsonl` vuoto. I due nuovi URL non cambiano tale stato da soli.
[Proposta sorgenti e budget esistente](current-modern-sources-20261025.md);
[accesso e riproduzione](../../runbooks/scryframe/partitions.md).

**Procedura proposta:**

1. Accettare il candidato dopo 105/118 e scegliere i gruppi di test, senza usarli
   per aggiustare soglie. Confermare budget già proposto prima di acquisire pixel.
2. Congelare campionamento indipendente dalle predizioni, bersagli e negativi;
   annotare tutte le facce visibili, leggibilità e Unknown prima dell'inferenza.
3. Eseguire il percorso browser reale con timestamp di acquisizione, matching e
   immagine visibile; censire astensioni, mancate rilevazioni, carta errata e falsi
   tooltip sullo sfondo separatamente. Nessun upload automatico.
4. Riportare precisione fra predizioni mostrate leggibili, copertura rispetto ai
   bersagli leggibili, falsi tooltip per tempo osservato, latenza e risorse con
   limiti della misura. Una sola scena o identità ripetuta non aggiunge gruppi.
5. Valutare i criteri congelati; se fallisce, tornare allo sviluppo e conservare
   nuovi dati indipendenti per un successivo test, senza tarare sul test fallito.

**Criteri:** il 95% rimane l'obiettivo di precisione pubblico, non un risultato.
Copertura minima utile, limite dei falsi tooltip e latenza pubblicizzata devono
essere scelti sui dati di sviluppo prima del test. La rapidità v1 è accettata
qualitativamente dal proprietario; non viene trasformata in una misura numerica.
Nessun test prolungato richiesto: bastano workload brevi definiti e limiti espliciti.
Se si vuole pubblicare una beta senza un claim quantitativo, l'eventuale riduzione
dell'ambito della 121 va decisa esplicitamente, non dedotta dalla fretta di uscire.

## SCF-051/122: dossier e scheda store da completare

| Artefatto | Evidenza corrente | Stato per distribuzione |
| --- | --- | --- |
| Codice originale app/package/scripts | LICENSE/NOTICE Apache-2.0, Yureeh / github.com/Yureehh | Scelta approvata; conservare confini e notices |
| Runtime CardVision | Commit b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc, LICENSE/NOTICE nel bundle | Contributo software distinto da pesi/dati; verificare bundle finale |
| Detector/riconoscitore originali | Hash e provenienza in LICENSES.md e release locali | Esaminare termini esatti e inizializzazioni; nessuna autorizzazione generale inventata |
| Banchi Magic e metadati | Dieci release versionate con hash; nessun artwork sorgente incluso | Gate sui derivati e uso dati distinto dalla licenza del codice |
| ONNX Runtime / font | MIT + ThirdPartyNotices / SIL OFL conservati | Verificare presenza nell'archivio esatto |
| Icona/documentazione | Materiali originali con diritti riservati nei limiti applicabili; concept assistito da AI documentato | Non rivendicare diritti di terzi o esclusività inesistente |
| Immagini Scryfall | Caricate a runtime, nessuna collezione di artwork nell'archivio | Preservare crediti, URL e policy; nessuna licenza dedotta dall'URL |
| Video/frame di ricerca | Fuori dal bundle e da Git | Esclusi dalla distribuzione |

Riferimenti locali: [licenze](../../../products/scryframe/LICENSES.md),
[decisioni](../../../products/scryframe/release-decisions.md),
[privacy](../../../products/scryframe/PRIVACY.md), [supporto](../../../products/scryframe/SUPPORT.md).
La Fan Content Policy e i Terms Wizards sono stati riletti il 1 novembre; il
loro ambito per pesi/banchi/software resta da valutare per il pacchetto concreto.
Scryfall API/images restituiscono ancora HTTP 403 al tool web: non dichiariamo
completato il riesame corrente di quelle due pagine.

**Scheda proposta, non inviata:** nome Scryframe, versione 1.0.0; riconoscimento
locale nei video tabletop e MTGO, anteprima completa e link Scryfall, formati
selezionabili, avvio esplicito e Stop. Gratuito, nessun account/telemetria/upload
frame; richieste di immagini a Scryfall dichiarate. Arena esclusa; astensioni,
sovrapposizioni, formati errati e superfici protette documentati. Niente promessa
universale, “100% accurate” o “real time”. Crediti Raymond Yang / JuicyKaraageTCG,
CardVision e riferimento Kenbunshoku; nota sobria sul supporto AI allo sviluppo.

Prima dell'invio servono URL pubblico effettivo della privacy, screenshot
approvati, account store, hash esatto e autorizzazione del pacchetto/canale. Supporto
email confermato: yureefabbri@gmail.com; Issues pubblico già verificato nella 119.
Non apriamo account, non accettiamo termini e non inviamo allo store in questo lotto.

La documentazione [Chrome Web Store](https://developer.chrome.com/docs/webstore/publish)
conferma il limite ZIP di 2 GB e la revisione distinta dalla pubblicazione.
Il bundle installato indica circa 731 MB non compressi: misurare lo ZIP esatto,
non assumere né un problema dimensionale né un'approvazione dello store.
[Wizards Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy)
e [Terms](https://company.wizards.com/en/legal/terms) sono fonti, non un parere di
nulla osta per qualsiasi derivato. Nessun terzo viene contattato automaticamente.
