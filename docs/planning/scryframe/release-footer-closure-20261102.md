# Chiusura feedback/gate funzionale e footer — 2 novembre 2026

**Aggiornamento corrente:** [SCF-051 accettata, privacy pubblicata e ZIP caricato](store-submission-20261102.md). Bozza creata: testi, icona, due immagini, privacy e istruzioni salvati; certificazioni finali pendenti, nessun invio/pubblicazione dell’estensione. Le note preparatorie sotto restano storiche.

**Seguito corrente:** [chiusura funzionale 105/108/137/041 approvata](v1-functional-acceptance-20261102.md),
seguito quantitativo in 123. Account store registrato e pagato dal proprietario;
Yureeh, non-trader ed email verificata confermati nel dashboard. Due immagini
1280×800 preparate come esempi UI etichettati, senza artwork Magic.
Approvazioni esatte per policy pubblica e pacchetto/immagini ancora pendenti;
nessun upload o invio. Le indicazioni keep-open successive sono storiche.

**Freeze di preparazione successivo:** corretto l'avviso ufficiale mancante e
aggiunto il link discreto Credits nel footer. ZIP
`/Users/yureeh/scryframe-research/release-notices-20261102-v1/scryframe-1.0.0-review.zip`,
361.686.232 byte, SHA-256
`277325058606a4b35f00e043eaa5a853cf84a258edcd18a72800fb9e92a3c62f`.
Questo è il pacchetto corrente sottoposto alla decisione 051, non ancora
distribuito/promosso. Il precedente wording resta installato nei browser:
Brave Windows è riuscito secondo il proprietario, con versioni non note.
Confronto byte per byte: cambiano soltanto panel.html e il file crediti, più
build-info; tutti gli eseguibili e gli asset ML identici. 249 test estensione
passati. [Review e verifiche](../../audits/scryframe-windows-release-20261102.md).
Testi store, istruzioni, privacy proposta e icona sono pronti privatamente in
`release-notices-20261102-v1/store-handoff/`. Nessun duplicato dello ZIP nel dossier.
uv/Ruff/mypy passati; suite root 532 passati/10 saltati più un test Pokémon
fallito per output già presente, poi passato isolatamente con destinazione nuova.
Nessuna modifica Pokémon. Copia completa della candidata eliminata dopo verifica
di tutti i 123 file nel ZIP, preservando receipt e confronto esterni (~731 MiB).
I freeze e gli hash precedenti sotto restano storici.

**Correzione successiva richiesta dal proprietario:** il footer descrive i video
e le live Magic in generale, senza limitarli a tabletop/MTGO/Endstep: “For Magic
videos and live streams. MTG Arena isn’t supported — try Untapped.gg.” Il link
apre la guida ufficiale dell’overlay Twitch; tooltip sulla necessità di attivazione
da parte dello streamer. Nessun supporto universale promesso. README e bozza store
allineati; 249 test passati, Reload Chrome QA/Brave confermato. Modificati soltanto
HTML/CSS e receipt nell’installazione; runtime e asset identici.
Freeze corrente: `release-footer-20261102-v1/wording/scryframe-1.0.0-review.zip`,
361,686,060 byte, SHA-256
`b8c2ff2679b58793732ee985a752ab0f4b20e0d5f998dbb641ff1ae194911667`.
`distributionApproved: false`. La copia temporanea completa è stata eliminata
dopo verifica contro installazione e ZIP. I testi/hash precedenti sotto sono storici.


Il proprietario mantiene SCF-105/108 in esecuzione e chiede di concludere 120/121
dopo gli ultimi interventi limitati. Questa è l'accettazione condizionata delle
consegne verificate sotto: nessuna nuova prova manuale o percentuale inventata.
Le prove tabletop estese e MTGO/Endstep restano aperte; Arena esclusa.

## SCF-120 e 121: perimetro concluso

120 consolida il giro di feedback del proprietario: anteprima immagine-first,
controlli compatti, pin/pausa/Stop e rapidità a 120 ms/cache accettata. Le correzioni
provocate dai suoi riscontri hanno evidenze nelle storie consegnate. Non richiede
un gruppo aggiuntivo di amici prima della v1; nessuna condivisione di pesi/banchi
agli amici o raccolta automatica di feedback effettuata.

121 conclude il gate funzionale della beta pubblica approvato, basato sulle
evidenze disponibili e sul controllo del candidato esatto. La richiesta corrente
separa esplicitamente questo gate dalla conclusione di 105 e del contenitore 041:
la dipendenza di 121 è aggiornata sulla board a 088/118/120. Il contenitore 041 e
le prove manuali non vengono dichiarati conclusi. 050 viene consegnato in review
come riepilogo dei figli, senza inventare long soak o aggiornamenti automatici.

La validazione quantitativa indipendente rimane necessaria prima di percentuali
pubblicizzate, nel seguito 123. Nessun perfezionamento dei casi difficili, training,
nuovo dato o test riservato è stato avviato.

## Nota nella sidebar e build verificata

Footer semantico separato dall'area scorrevole: “For tabletop, MTGO and Endstep
videos and live streams.” Nessun pannello diagnostico, banner o placeholder adv.
In tema chiaro/scuro e larghezze 230/360/520 px non copre la carta; quando l'altezza
è ridotta scorre l'area della carta e la nota rimane nel margine inferiore.
La prova di layout usa una carta fittizia, senza inferenza.

Build privata 1.0.0 ricostruita con gli input esistenti, installazione sigillata
ricontrollata e Reload effettivo Chrome QA/Brave. Rispetto al freeze precedente
cambiano HTML/CSS/crediti e i due JS della correzione sidebar Edge già accettata
in 124. Modelli, banchi, soglie, manifest, permessi e origini di rete invariati.

| Verifica locale effettiva | Chrome QA | Brave |
| --- | --- | --- |
| Start e lettura video | Pass | Pass |
| Inferenza/immagine/link su bersaglio controllato | Restore Balance | Firewild Borderpost in mano |
| Pin e pausa con riferimento conservato | Pass | Pass |
| Stop, Capture off, anteprima rimossa | Pass | Pass |
| Footer presente e pannello chiudibile | Pass | Pass |

Sono prove della fixture MTGO esistente, non nuove prove su Twitch/YouTube o
tabletop. Le evidenze precedenti di geometria e siti restano datate come tali.
Entrambi i browser registrano gli avvisi ONNX Runtime sull'assegnazione di alcuni
nodi alla CPU: letti e conservati, inferenza riuscita; nessun crash dedotto da
questi warning e nessuna modifica dei provider per nasconderli.
Catture spente, chiuse soltanto le schede create per le prove, server fermati.

ZIP: `/Users/yureeh/scryframe-research/release-footer-20261102-v1/scryframe-1.0.0-review.zip`.
361.685.922 byte, 124 membri; SHA-256
`deb1c723461204ddd19739532e5e8704bde891764b1b8511ad6a507b5e860920`.
123 file distribuiti sigillati più receipt pubblico, senza receipt privato o artwork.
`distributionApproved: false`. Questo freeze sostituisce quello del 1 novembre
per la preparazione 051/122, conservato come controllo/rollback.
Inventario di ogni file/hash: `release-footer-20261102-v1/artifact-inventory.json`.

249 test estensione/strict build passati. uv sync locked, Ruff check/format e mypy
passati; nuova suite root: 533 passati, 10 saltati (289,98 s). Board: 97 ID unici,
link/dipendenze validi e grafo aciclico. Eliminata la copia temporanea completa
della candidata dopo confronto con installazione e ZIP, evitando circa 731 MiB
di duplicati; rollback dei sei file modificati conservato. CSS/testo soltanto nel nuovo incremento:
nessun test che replichi la stringa aggiunto; test pannello esistenti e prove visive
usati come verifica. I controlli repository e la ricevuta finale sono nella stessa
cartella esterna. Nessun commit, push o pubblicazione.

## Crediti, modelli e spazio pubblicitario

Crediti principali: Raymond Yang / JuicyKaraageTCG, CardVision / RiftSight Vision;
Kenbunshoku riferimento browser, Scryfall dati/anteprime. Descrizione tecnica:
reti neurali locali di visione artificiale per rilevamento e matching. Non generano
immagini o testi delle carte. Una sola nota sul supporto AI allo sviluppo resta
nei crediti; nessun badge o banner, nessuna falsa misura “AI minima”. Provenienza
del concept dell'icona e notices obbligatori restano integri.

Trovato nel browser l'[annuncio originale del 19 ottobre](https://x.com/JuicyKaraageTCG/status/2112277308597780715):
modelli/toolkit open source e guida per creare modelli/estensioni per il proprio
gioco. Conferma l'intento di riuso; non contiene il presunto grant illimitato su
qualsiasi materiale di terzi. Il riferimento vincolante per gli artefatti rimane
LICENSE/NOTICE/PROVENANCE della release fissata, già conservato nel bundle.
Nessun autore contattato e nessun accesso a un account X.

Pubblicità: spazio tecnicamente utilizzabile in futuro, ma nessuna funzione adv
approvata o inserita nella v1. La [policy store](https://developer.chrome.com/docs/webstore/program-policies/ads)
impone regole proprie (incluso il divieto attuale di AdSense nelle estensioni);
la [Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy)
prevede pubblicità/sponsor a condizioni specifiche. Una futura proposta dovrà
riesaminare privacy, accesso gratuito, sponsor e UX, senza introdurre tracking
come effetto collaterale del footer.

<a id="scf-051--riesame-del-freeze-corrente"></a>

## SCF-051 — riesame del freeze corrente

La successiva correzione dei crediti in testa al dossier sostituisce il freeze
wording per la decisione di distribuzione. Conserva tutti i byte runtime/asset
verificati sotto; aggiunge l'avviso e il link locale. ZIP corrente SHA-256
`277325058606a4b35f00e043eaa5a853cf84a258edcd18a72800fb9e92a3c62f`.
La decisione del proprietario deve riferirsi a questo pacchetto, ancora privato;
nessuna approvazione dei diritti di terzi è dedotta dai test.

Riesame locale del 2 novembre sullo ZIP **wording** identificato in testa a questo
documento, non sul precedente freeze del footer. Ricalcolati SHA-256, dimensioni
e manifest direttamente dall'archivio: versione 1.0.0, Chromium minimo 142,
124 membri e 766.527.455 byte estratti. Nessuna copia completa aggiuntiva creata.
Il receipt dichiara ancora `distributionApproved: false` e dieci generazioni di
formato. Questo è un controllo dell'archivio; non è un nuovo test Windows.
Confrontati anche i 123 file distribuiti con l'installazione Mac: hash identici.
Il primo confronto indiscriminato si è fermato su `build-info.json`, perché il
packager aggiunge quel receipt pubblico soltanto nello ZIP. Separato il receipt
dal payload, il confronto completo è passato: nessun file runtime mancante.
Inventario del riesame conservato fuori Git in
`release-footer-20261102-v1/wording/windows-brave-handoff-20261102.json`.

| Elemento effettivamente nel pacchetto | Esito del riesame e passo successivo |
| --- | --- |
| Codice originale Scryframe e relativi LICENSE/NOTICE | Apache-2.0 e attribuzione Yureeh già approvati; testi presenti. Nessuna nuova licenza della suite. |
| CardVision, due modelli ONNX originali, provenance/notices upstream | LICENSE/NOTICE/PROVENANCE/TRADEMARK presenti. Il grant upstream distingue il contributo dell'autore dai diritti di terzi; il tweet non amplia tale grant. Conservare la decisione di distribuzione dei pesi, non sostituirla con il controllo tecnico. |
| Banchi/cataloghi/dettagli dei dieci formati | Presenti nel freeze; niente raccolta di artwork originali. La decisione di distribuzione dei banchi Magic resta distinta da quella sul codice e sui modelli. |
| ONNX Runtime Web e font locale | LICENSE/ThirdPartyNotices ONNX Runtime e OFL/provenienza del font presenti. Nessun caricamento remoto di script. |
| Icona, crediti e immagini mostrate | Icona approvata e crediti presenti; provenienza dell'icona conservata. Le anteprime runtime restano richieste Scryfall, con crediti nella carta. Gli screenshot pubblici vanno scelti separatamente. |
| Permessi e rete | Manifest con activeTab/scripting/tabCapture/offscreen/sidePanel, senza host permission permanenti. CSP limita connect-src a self e cards.scryfall.io. Non sostituisce l'audit comportamentale già consegnato in 117. |

**Seguito Windows:** il proprietario riferisce «su windows va tutto», con versioni
Windows/Brave non note. Il controllo breve scelto per la v1 è soddisfatto nei
limiti del riscontro complessivo, senza inventare dettagli dei singoli passi.
[Review successiva](../../audits/scryframe-windows-release-20261102.md): build strict
e 249 test passati, ZIP/asset/import ricontrollati; nessun nuovo blocco confermato.

**Prossima sequenza concreta:** concludere la decisione 051 sugli artefatti/canale;
completare account sviluppatore,
URL pubblico della privacy dentro Strixia e screenshot nella preparazione 122;
quindi ottenere l'autorizzazione all'invio e verificare il risultato dello store.
Il test Brave riuscito è la prova Windows scelta per la v1: Chrome Windows resta
non verificato, senza blocco aggiuntivo per una seconda campagna. I port futuri
non diventano disponibili per analogia. [Guida aggiornata](../../runbooks/scryframe/windows-smoke-test.md).

## 051/122: decisioni e cose ancora da fare

- Codice originale Apache-2.0 e attribuzione Yureeh già approvati; non riaperti.
- Account sviluppatore store: il proprietario deve ancora registrarlo. Nessuna
  creazione, accettazione di termini o pagamento svolto dall'agente.
- Privacy e documentazione restano in `products/scryframe/` dentro Strixia, come
  richiesto: README, policy, licenze, supporto e crediti. Nessun nuovo sito/backend.
  Il link della policy andrà verificato dopo pubblicazione documentale autorizzata;
  l'esistenza locale della cartella non rende il suo URL pubblico disponibile.
- Pesi/banchi: contributo autore licenziato distinto da inizializzazioni/dati/arte
  di terzi, come nel NOTICE. Non sono risolti da un generico sì a pubblicare o dal
  tweet. Conservare decisione e basi della distribuzione per ogni artefatto.
- Servono screenshot store autorizzati e l'autorizzazione dell'hash/canale esatto,
  poi 122 può eseguire l'invio e verificarne l'esito reale. Nessun upload eseguito.

Le limitazioni pubbliche restano esplicite: macOS Chrome/Brave verificati,
Brave Windows riuscito secondo il proprietario (versioni non note), altri browser
Windows non verificati, port Firefox/Safari separati, letture intermittenti e astensione.
