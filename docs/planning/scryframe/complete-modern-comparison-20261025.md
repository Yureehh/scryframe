# Modern completo: confronto e build privata — 2026-10-25

Consegna parziale di [SCF-107](epics/e07.md#scf-107), dopo l'accettazione di
SCF-143. Stato corrente esclusivamente sulla [board](kanban.md#scf-107).
Il catalogo completo è acquisito e verificato; questa verifica riguarda il suo
comportamento nel riconoscimento. Nessuna pubblicazione, training o nuova acquisizione.

## Esperimento riproducibile

Ricette, comandi, manifest congelati, log e risultati sono fuori Git:
`/Users/yureeh/scryframe-research/modern-complete-comparison-20261025`.
`prepare_run.py`, `protocol.json` ed `execution.json` registrano gli otto comandi
reali dell'evaluator CardVision, tutti conclusi con codice zero. Replay con la
stessa guardia installata che considera tutte le rilevazioni prima del filtraggio.

Confronto principale: banco da 500 contro 60.176 riferimenti, stessi modelli
Riftbound, soglia 0,62, margine 0,05, rotation retry attivo. Il catalogo comune
riconcilia stampa/superficie con identità Oracle; hash SHA-256
`4dda9433d7443e4ad8cf2cfe2982e657f090080a9d11f31e4edcc953abcbd230`.
Tutte le associazioni delle 500 voci originali sono conservate.

Il confronto aggiuntivo globale 0,70/0,05 è separato, con ricetta e quattro
esecuzioni reali in `modern-complete-tau070-20261025`. Non è una modifica del
controllo installato. Il rotation retry viene rieseguito realmente; non si tratta
di filtrare a posteriori le sole predizioni già accettate a 0,62.

| Campione | 500, 0,62 | Completo, 0,62 | Completo, 0,70 |
| --- | --- | --- | --- |
| Controllo 106 punti: corretti / errati / mostrati con verità Unknown | 14 / 0 / 8 | 18 / 4 / 16 | 18 / 1 / 16 |
| Revisionato 117 punti: corretti / errati / mostrati con verità Unknown | 39 / 3 / 0 | 58 / 1 / 10 | 58 / 0 / 9 |
| Negativi semplici, 160 punti: nomi mostrati | 0 | 0 | 0 |
| Negativi difficili, 158 punti: nomi mostrati | 0 | 17 | 0 |

Nel controllo da 106 punti rimangono quattro selezioni ambigue in ogni braccio;
il controllo da 500 mostra anche un nome su una regione etichettata non-carta.
Nel campione revisionato rimane una selezione ambigua. A 0,70 i 58 corretti
comprendono 37 bersagli tabletop e 21 immagini broadcast: non confondere i domini.

I campioni provengono tutti da Ghent, con punti/frame condivisi e annotazioni di
sviluppo successive al baseline. Non sommarli come osservazioni indipendenti.
Unknown non significa corretto. Nessun accesso alla registrazione riservata o nuova
annotazione derivata dai suggerimenti del modello. Questi numeri non dimostrano
precisione generale del Modern né il raggiungimento dell'obiettivo pubblico del 95%.

## Regressioni e decisione tecnica

A 0,62 il banco completo introduce 17 falsi nomi sui negativi difficili,
prevalentemente il playmat stampato riconosciuto come Path to Exile. Introduce
anche confusioni broadcast e una nuova confusione fisica rispetto al controllo.
Non promuovere questo insieme soltanto perché contiene più carte.

Il candidato globale 0,70 elimina quelle 17 risposte senza perdere nessuno dei
58 corretti del campione revisionato. Rimane un errore nel controllo storico:
Grafdigger's Cage broadcast a 6600 s/S002 viene indicata come Sunpetal Grove.
Una Violent Outburst di leggibilità incerta, prima corretta, ora si astiene;
i JSON comparativi conservano anche questa regressione. Le nove risposte Unknown
revisionate e le sedici del controllo storico richiedono cautela, non un conteggio
ottimistico. Nessuna esclusione ad hoc di identità o cambiamento del detector.

Raccomandazione: usare il completo 0,70 come candidato privato per le ultime
prove browser, conservando integralmente il controllo da 500. Il proprietario ha approvato questo candidato privato, subordinato alle ultime
prove Chrome/Brave. La chiusura della storia resta distinta dalla preparazione dei file.

## Asset e protezioni

Il primo insieme completo occupa 78.499.601 byte nei sette asset (circa 74,86 MiB):
modelli 3.701.029 e 4.015.458; banco 27.200.018; gruppi 5.432.045;
catalogo 7.529.948; dettagli Scryfall 30.618.449; release 2.654 byte.
Il catalogo distribuito nel candidato non contiene artwork incorporati.

Il limite JSON precedente di 1 MiB impediva il caricamento. Il test con le
misure reali ha fallito prima della correzione. Builder e validatore condividono
ora limiti finiti: release 1 MiB, ciascun modello 16 MiB, banco 32 MiB,
gruppi 8 MiB, catalogo 8 MiB, dettagli 32 MiB; somma massima 80 MiB.
Test coprono ogni limite esatto/+1 e la somma esatta/+1. Restano URL locali esatti,
SHA-256, timeout, assenza di credenziali/referrer e divieto di redirect.
Nessun nuovo permesso o codice eseguibile remoto.

Build esterne:

- `browser-modern-complete-candidate-20261025`: release `0bfaf3cbcd2af518`, 0,62.
- `browser-modern-complete070-candidate-20261025`: release `2b42ed326543567a`, 0,70.
- Controllo installato `browser-extension-runtime-20261022`: release
  `bb760c6be9142ba0`, 500 riferimenti, invariato e verificato nuovamente.

Il primo tentativo di confezionamento 0,70 è stato rifiutato correttamente da
CardVision: `bank: the file records tau 0.62, accept.tau is 0.7`.
La nuova generazione `browser-modern-complete070-inputs-20261025-v2` usa il writer
upstream per aggiornare solo versione/header/soglia e il legame hash dei gruppi.
Le 60.176 entry sono identiche. Banco SHA-256
`4599e3c27a5dd9d658f635eed2524777d68dba02512e9beb261f1e05ca525cec`;
gruppi `9d7f834e5b6f87655a8b481274ec095812f1cd0b3917cc7c5b00caf6d83a8150`.
Tutti i 46 file sigillati della build 0,70 e del controllo installato sono stati
verificati per byte e SHA-256. Il tentativo fallito non è usato come input.

## Evidenza browser disponibile

Evidenze native in `browser-modern-complete-qa-20261025`, fuori Git.
Sul candidato completo 0,62:

- Chrome: Ugin's Labyrinth, immagine completa, link corretto e pin; Stop ha rimosso
  il documento offscreen. La prova Guide of Souls non si è stabilizzata; un
  successivo riavvio ha riprodotto il limite di connessione già noto in SCF-110.
- Brave: Ugin's Labyrinth, Ragavan e Forest con immagini e link; apertura effettiva
  della pagina Scryfall di Ugin, pin e Stop verificati. Fixture deliberatamente
  scelta per integrazione, non valutazione indipendente dell'accuratezza.
- Candidato temporaneo disattivato in entrambi; originale riabilitato e schede
  di gestione chiuse. Nessuna cattura lasciata attiva.

Misura tecnica Brave 1.97.59 / Chromium 155.1.97.59, asset locali già caldi:
inizializzazione reale RuntimeHost 1.905,3 ms, detector e recognizer WebGPU;
lettura banco/gruppi 439 ms; dodici ricerche con mediana 9,3 ms e massimo 26,9 ms.
Vettori 30.810.112 byte; heap della sola pagina diagnostica 49.218.612 byte,
esclusi worker e GPU. Due campioni RSS del renderer durante la visione:
444.320 e 460.512 KiB. Non sono picco, consumo totale o prova di assenza di leak.
Le query sono vettori del banco: questa è una misura della ricerca, non della
latenza hover o dell'accuratezza. `brave-benchmark.json` esplicita il metodo.

## Verifiche e lavoro residuo

Eseguite sulle modifiche sostanziali: `uv sync --locked --all-packages --extra learning`,
Ruff check/format, mypy (131 sorgenti), pytest (491 passati, 10 saltati),
build TypeScript strict e 156 test estensione passati. Log in
`/tmp/scf107-pytest-20261025.log` e `/tmp/scf107-extension-tests-20261025.log`.
Il pytest usa una directory temporanea nuova, senza sovrascrivere gli output Pokémon.

Il proprietario ha approvato la promozione privata 0,70 dopo le verifiche native.
I due file diagnostici della build 0,62 sono stati archiviati e rimossi;
i 46 file sigillati restano invariati (`diagnostic-cleanup.json`). Board verificata:
96 ID unici, link e dipendenze esistenti, grafo aciclico.

La prima prova live Chrome del candidato 0,70 (`pgncchgeecnmcfpededcaipiladlimin`)
ha attivato il percorso video diretto ma non ha prodotto anteprime verificabili sui
tre punti della fixture. Stop/chiusura hanno arrestato la cattura; il candidato è
stato disattivato e l'originale riattivato, come in `chrome070-restore.txt`.
Non contare il caricamento della build come prova riuscita di riconoscimento.
Preparata una pagina diagnostica temporanea separata, con lo stesso video già
conservato e il worker di produzione, per distinguere inferenza e percorso live.
Non è ancora eseguita; il browser è tornato sotto il controllo del proprietario.

Restano: diagnosi e risoluzione di questa mancata anteprima, verifica nativa del
candidato coerente 0,70 su entrambi i browser, prove multicarta Chrome e promozione
privata condizionata ai risultati. Rimuovere i tre file temporanei della diagnostica
0,70 dopo il suo uso e verificare nuovamente il sigillo della build. Non chiudere SCF-107 per il solo confronto offline.
SCF-088 conserva protocollo/calibrazione; SCF-109 conserva presentazione multifaccia;
SCF-110 conserva interruzioni/riavvio e sessioni lunghe. Nessun rilascio pubblico.


## Diagnosi del percorso live — 2026-10-26

Il worker di produzione del candidato 0,70 è stato eseguito in Chrome sulla stessa
scena già conservata, senza cattura di altre schede né upload: sei analisi reali,
Ugin/Ragavan/Forest a larghezza 1920 e 1084, tutte `match` corretti per identità.
WebGPU per entrambi i modelli; inizializzazione calda 2.403,5 ms, analisi da
653,6 a 889,2 ms. `chrome070-worker.txt` conserva i risultati. Non è una misura
end-to-end o un nuovo benchmark indipendente.

La strumentazione temporanea di offscreen/pannello mostra risultati live `match`
ancora freschi a 1.080–1.687 ms dall'acquisizione. Il pannello riceve effettivamente
Ugin, ma una lettura ha solo 86 ms residui (`chrome070-panel-timing.txt`): il
caricamento dell'immagine può essere cancellato alla scadenza prima di mostrarla.
Non attribuire quindi l'intero difetto al modello o al limite dei due secondi.
Tutta la strumentazione è stata rimossa e i 46 file della build pulita verificati.

Due correzioni circoscritte, senza cambiare modelli, soglie, permessi o freschezza:

- Un aggiornamento identico del puntatore non supera più il fotogramma già in
  acquisizione. La chiave include sessione/documento/generazione, geometria,
  dimensioni e posizione; esclude il solo tempo video che avanza normalmente.
  Gli aggiornamenti con bersaglio diverso vengono ancora inoltrati e invalidano
  l'acquisizione precedente. Le verifiche esatte della sequenza sul fotogramma
  rimangono attive. Test fallito prima, poi passato anche sul cambio bersaglio.
- Il pannello conserva un solo download/Blob immagine nella sessione, entro il
  limite esistente di 3 MiB. La scadenza nasconde comunque la predizione; una nuova
  predizione fresca della stessa immagine riusa il download invece di ricominciarlo.
  Cambio immagine/sessione, Stop e unload annullano il download. Errori ritentabili;
  un completamento tardivo non ricrea un'anteprima scaduta o di un'altra carta.
  Test fallito prima; coperti scadenza, riuso, cambio carta/sessione, Stop e retry.

Build aggiornata coerentemente nello stesso percorso del candidato; le generazioni
precedenti restano archiviate. `pointer-fix-build-replacement.json` e
`preview-fix-build-replacement-20261026.json` registrano i cambi: background e
pannello, nessuna modifica del worker o degli asset. Nessun file diagnostico incluso.
Build TypeScript strict e 159 test estensione passati. Prima della modifica al
pannello, controlli repository tutti verdi (491 passati/10 saltati); seconda suite
completa conclusa sul pannello aggiornato: 491 passati e 10 saltati in 362,01 s;
uv sync, Ruff check/format e mypy passati. Log `/tmp/scf107-preview-*-20261026.log`.
Le ultime prove live Chrome/Brave e la promozione restano da completare: non
confondere queste correzioni testate con una verifica nativa finale già riuscita.


## Verifica nativa Chrome conclusa — 2026-10-26

Con la build pulita aggiornata, Chrome 154.0.8037.100 ha mostrato le immagini complete
Scryfall di Ugin's Labyrinth, Ragavan e Forest sul video continuo della fixture.
Screenshot salvati e ispezionati visivamente, non soltanto nomi nei messaggi.
Pin verificato su Ugin; apertura effettiva del link di Forest:
`https://scryfall.com/card/ecl/278/forest?utm_source=api`.
Stop ha chiuso il documento offscreen; dopo ricarica della gestione estensioni
resta soltanto il service worker. Candidato disattivato e controllo originale da
500 riabilitato in attesa della promozione coordinata. Schede di prova chiuse.

Evidenze: `chrome070-{ugin,ragavan,forest}-final.png`, relativi AX,
`chrome070-link-final.txt`, `chrome070-after-stop-refreshed.txt` e
`native-chrome070-verification-20261026.json`, nel percorso QA esterno.
I tre screenshot mostrano correttamente le carte complete; nessun risultato
rappresenta una nuova misura di accuratezza. Sono rimasti intervalli senza anteprima;
non è stato misurato il tempo alla prima anteprima né dimostrata una causa unica.
La continuità/ottimizzazione rimane distinta da questa prova di integrazione.

Durante la verifica il testo AX di Chrome ha talvolta conservato valori precedenti
(es. href Ragavan mentre il link effettivo apriva Forest, oppure stato del pin).
Per questi punti sono stati verificati screenshot, destinazione reale e gestione
ricaricata: non classificare il solo AX obsoleto come un errore applicativo.

Il proprietario ha autorizzato l'ultima prova Brave e la promozione privata.
Il candidato corretto è stato caricato in Brave, ma una scheda estranea ha preso
il focus durante la preparazione. Nessuna cattura è stata avviata. Il candidato è
stato disattivato, l'originale è rimasto attivo e la sola gestione di prova è stata
chiusa. Non sono state usate né salvate schermate di accesso personali come evidenza.
La prova finale Brave non è ancora eseguita e la promozione resta condizionata
al suo completamento; SCF-107 conserva lo stato In Progress.


### Gestione Brave non disponibile

Nel tentativo successivo sia la pagina dettagli del candidato sia la gestione
principale Brave sono rimaste vuote anche dopo ricarica. Screenshot nativo
conferma che non manca soltanto il testo AX: il contenuto della gestione non è
visibile. Nessuna cattura o modifica degli interruttori in questo tentativo;
chiusa solo la scheda di prova. L'ultimo stato verificato rimane candidato spento
/originale attivo; non è stato ricontrollato tramite la pagina vuota.
Un reinserimento di indirizzo dopo interruzione ha inizialmente generato una
ricerca; corretto selezionando esplicitamente la barra prima della navigazione.
Richiesto al proprietario un riavvio quando non ci sia lavoro non salvato:
non chiudere automaticamente le sue schede. Evidenza strutturata esterna in
`brave070-manager-block-20261026.json`. La promozione rimane non eseguita.


### Riavvio autorizzato e ripristino verificato — 2026-10-26

Il proprietario ha autorizzato il riavvio senza lavoro non salvato. Uscita effettiva
verificata, riapertura dell'app ufficiale e ripristino automatico delle sei schede
preesistenti. La gestione estensioni è tornata visibile: il riavvio ha risolto
il blocco della pagina vuota.

Il candidato 0,70 è stato abilitato e il controllo da 500 disabilitato per la prova
locale, ma durante l'avvio il browser è tornato sotto il controllo del proprietario.
Nessuna prova finale di cattura o promozione viene quindi dichiarata riuscita.
Dopo esplicita autorizzazione a completare soltanto il ripristino, verificati nella
gestione: originale `annaojgggfkammmiekkklffpjkgjnadi` attivo, candidato 0,70
`pgncchgeecnmcfpededcaipiladlimin` spento e vecchio completo 0,62 spento.
Nessuna vista offscreen elencata per Scryframe; chiusa soltanto la nostra gestione.
Non sono state salvate schermate o contenuti delle schede personali.

Evidenze esterne: `brave070-restart-20261026.json` e
`brave070-restored-after-restart-20261026.txt` nella directory QA.
SCF-107 resta In Progress: rimangono verifica finale Brave e promozione privata.


### Tentativo nativo autorizzato — 2026-10-26

Il proprietario autorizza cinque minuti per entrambe le verifiche. Il collegamento
CUA restituisce l'inventario e legge inizialmente Chrome, ma scade su Brave
(percorso ufficiale e bundle ID) e poi sulle azioni della scheda locale Chrome.
I timeout azzerano il contesto del tool. Nessun comando di attivazione cattura,
installazione o interruttore estensione è stato tentato. L'eventuale nuova scheda
locale non è verificata; non inviare clic di pulizia senza leggere lo stato.

Non è dimostrato se il Mac sia bloccato o il browser non risponda: chiesta una
verifica manuale al proprietario. Nessuna prova nativa o promozione aggiuntiva
è dichiarata passata. Evidenza esterna:
`browser-modern-complete-qa-20261025/native-control-timeouts-20261026.json`.


Il proprietario ha confermato che il Mac era bloccato e lo ha sbloccato. Nei tentativi
successivi l'inventario CUA rileva entrambi i browser in esecuzione, ma getApp scade
ancora (Brave percorso ufficiale, Chrome percorso ufficiale e bundle ID). Nessuna
azione UI inviata in questi tentativi. Lo sblocco dichiarato non ha quindi ripristinato
il controllo nativo; causa ulteriore non determinata. Evidenza esterna separata
`native-control-after-unlock-20261026.json`. Non ripetere clic o avvii senza stato.

### Prova Brave completata e promozione privata — 2026-10-26

Dopo la conferma del proprietario, l'uscita di Brave è stata verificata e il browser
riaperto normalmente. La gestione estensioni è tornata visibile. Disattivato il
controllo da 500, attivato soltanto il candidato completo 0,70 già autorizzato e
avviata la sola fixture loopback `127.0.0.1:8157/integration.html`.

La pipeline reale ha restituito Ugin's Labyrinth, Ragavan e Forest: AX ha mostrato
le tre immagini Full card e i rispettivi link Scryfall. I risultati sono
intermittenti; gli screenshot salvati dopo Ugin/Forest mostrano lo stato successivo
senza carta, quindi non costituiscono prova visiva di persistenza. Il pin è stato
tentato ma l'anteprima è scaduta: non dichiarare superata quella verifica. Stabilità
e prestazioni restano il lavoro esplicitamente differito in SCF-110.
Stop ha rimosso la condivisione della scheda e raggiunto Capture off/Ready when
you are, con Stop disabilitato. Chiuse soltanto le schede video/gestione della prova.
Non sono state acquisite schede personali né aperte registrazioni riservate.

Le prove multi-carta/immagini/link/Stop richieste da SCF-107 sono completate in
Chrome (evidenza precedente) e Brave. Eseguita la promozione privata già approvata:
`pgncchgeecnmcfpededcaipiladlimin` attivo in entrambi, controllo da 500
`annaojgggfkammmiekkklffpjkgjnadi` conservato e spento, completo 0,62 e candidato
bifacciali spenti. Ricevute gestione effettiva nella ricerca esterna:
`maintenance-20261026/{brave,chrome}-complete070-active.txt`.
Nessuna cattura lasciata attiva; nessuna pubblicazione o accuratezza finale.
SCF-107 è consegnata In Review, senza accettazione owner implicita.

Il nuovo refresh metadati da 60.182 riferimenti non è il banco installato:
la promozione qui riguarda esclusivamente la generazione congelata da 60.176,
release `2b42ed326543567a`, tau 0,70/delta 0,05. Il candidato a tre formati e la
verifica di cambio faccia SCF-109 rimangono separati.
