# Prima uscita 1.0.0: gate funzionale e dossier

**Seguito successivo nella stessa giornata:** il proprietario separa la chiusura
120/121 dalle prove manuali 105/108. Gli ultimi controlli sono passati e il nuovo
[freeze con footer](release-footer-closure-20261102.md) è quello corrente per 051.
Il contenuto sotto conserva il precedente stato del gate e hash, ora superati.
Non dedurre una distribuzione approvata dal completamento funzionale.

Il proprietario approva il percorso funzionale il 2 novembre 2026:
[decisione e ambito](release-route-proposal-20261102.md). Beta pubblica gratuita,
senza percentuali di accuratezza promesse. La validazione quantitativa indipendente
resta necessaria prima di tali claim, nel seguito SCF-123. Nessun dato riservato
aperto, nuovo campionamento, training o pubblicazione effettuato.

## SCF-121: candidato e criteri osservabili

Un solo candidato Chrome/Brave, distinto dalla nuova build Edge:

- ZIP: `/Users/yureeh/scryframe-research/release-readiness-20261101-v1/scryframe-1.0.0-review.zip`.
- SHA-256: `481ee60cfce0590fd160fa14574cba855aed857a11f4c0548e454dfe8e0bb3d2`.
- 361.684.828 byte; 123 file distribuiti più `build-info.json`.
- Controllo del 2 novembre: tutti i file distribuiti identici all'installazione
  Chrome/Brave verificata il 1 novembre. Non è una nuova prova nativa di quei browser.
- YOLOX-Nano e MobileNetV3-Small 128D originali, tau 0,70/margine 0,05;
  dieci pool congelate. Nessuna modifica a modelli, soglie o cataloghi in questo lotto.
- `distributionApproved: false`; rollback esistente preservato.

| Criterio | Evidenza | Esito / lavoro mancante |
| --- | --- | --- |
| Pacchetto coerente, asset locali e notices | Sigillo ricontrollato il 2 novembre; inventario per file esterno | Pass tecnico |
| Start, anteprima completa/link, pausa/ripresa e Stop | [Matrice Chrome/Brave del 1 novembre](browser-regression-20261101.md), stesso pacchetto | Pass nei casi descritti, non ogni sito |
| Pin, navigazione, sessioni vecchie e fallimenti | Evidenze native e test distinti nella matrice; consegne 102/104/118 accettate | Nessun pass nativo inventato per le race coperte solo dai test |
| Rapidità utile alla v1 | Accettazione qualitativa del proprietario, hover 120 ms/cache | Accettata; nessun percentile misurato dichiarato |
| Tabletop reale: prima carta, passaggio fra carte e sovrapposizione ordinaria | Sviluppo precedente disponibile; SCF-105/120 esplicitamente mantenute aperte | Serve riscontro/accettazione conclusiva del proprietario; le prove MTGO non lo sostituiscono |
| Privacy e sicurezza | 117/118 accettate; frame locali, Stop e confini di messaggio | Restano bloccanti eventuali regressioni, non esiste garanzia di sicurezza assoluta |
| Affermazioni pubbliche e supporto | [Bozza store](chrome-web-store-draft-20261102.md), limiti e contatti | Preparati; URL privacy pubblico e immagini store ancora da finalizzare |

Crash, Stop inefficace, risultati di altre sessioni, esposizione di dati e flussi
ordinari inutilizzabili bloccano. Astensioni prudenti, carte difficili e letture
intermittenti documentate non richiedono perfezione per la beta. Arena esclusa.
Il numero 1.0.0 non certifica accuratezza ML o compatibilità universale.

SCF-121 è in esecuzione: il gate è preparato, non dichiarato interamente passato.
SCF-041 richiede ancora la 105; SCF-050 richiede anche la 120/121. Nessuna dipendenza
rimossa per far tornare i conteggi. Le prove Windows restano sulla checklist del
PC del proprietario; la prima scheda pubblica dichiara soltanto macOS verificato.

## SCF-051: inventario effettivo, senza nulla osta implicito

Inventario completo di ogni file/hash, compresi i dieci release manifest:
`/Users/yureeh/scryframe-research/browser-fixes-20261102-v1/store-artifact-inventory.json`.
È metadato privato di revisione; il pacchetto esclude il receipt con percorsi privati,
artwork sorgenti, video e frame di ricerca.

| Artefatto incluso | Termini e verifica | Decisione residua |
| --- | --- | --- |
| Codice originale Scryframe | Apache-2.0 approvata, Yureeh; LICENSE/NOTICE presenti | Conservare ambito, non estenderlo a Strixia/Pokémon |
| Runtime CardVision | Commit `b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc`; LICENSE/NOTICE presenti | Obblighi del codice distinti dai pesi |
| Detector | SHA-256 `dd9dc32b74756d83316bf8347784f09fad69d6f54c55384c1d093cb312727185` | NOTICE concede il contributo autore, esclude i diritti di terzi; riesame dei checkpoint/dati ereditati prima della condivisione |
| Riconoscitore | SHA-256 `a65ee03103893c39f8a0bbde9b3d18b8540130205df7883c4467b2673c47fd3b` | Stessa distinzione, inizializzazione ImageNet e immagini Riftbound |
| Dieci banchi Magic, gruppi, cataloghi e dettagli | Release/hash nel receipt; derivati propri da riferimenti inglesi | Decisione esplicita sui derivati Magic e metadati; Apache sul codice non la sostituisce |
| ONNX Runtime Web 1.29.0 | LICENSE MIT e ThirdPartyNotices presenti | Conservare i testi nella distribuzione |
| Plus Jakarta Sans | Font locale, OFL e provenienza presenti | Conservare OFL |
| Icona e crediti | Icona approvata, provenienza assistita da AI; diritti originali limitati all'effettiva titolarità | Nessuna pretesa sui marchi/artwork di terzi |
| Anteprime Scryfall | Non incluse: caricate integre a runtime con crediti | Informativa rete e policy immagini, nessun proxy/collezione |

I NOTICE upstream sono stati letti nel bundle esatto: non sono un divieto generale
inventato, ma distinguono espressamente il grant dell'autore dai materiali di terzi.
Il riesame Scryfall API/images è riuscito nel browser normale il 2 novembre, dopo
HTTP 403 del lettore web. Nessun autore o avente diritto contattato.

Canale scelto: Chrome Web Store pubblico e ricercabile. Contatto confermato:
yureefabbri@gmail.com. Il dossier è preparato, non approvato per la distribuzione.
La decisione deve legare questo hash al canale e conservare le questioni sui diritti
effettivamente risolte o ancora aperte; un sì del proprietario non crea diritti di terzi.

## SCF-122: cosa manca prima dell'invio

1. Concludere 105/120, gate 121 e revisione dei contenitori 041/050.
2. Chiudere la decisione per artefatto 051; non caricare lo ZIP prima.
3. Pubblicare una privacy policy leggibile e verificarne l'URL reale. La pagina
   GitHub proposta `dev/products/scryframe/PRIVACY.md` ha restituito 404 il
   2 novembre: non è un link valido da inserire nello store. Nessun push implicito.
4. Preparare almeno uno screenshot autorizzato del prodotto, senza schede o dati
   personali; niente riuso automatico di screenshot broadcast di terzi.
5. Usare l'account sviluppatore del proprietario, confermare i campi del dashboard,
   poi autorizzare l'invio esatto. Registrazione, termini e pagamenti non eseguiti.
6. Registrare revisione store e prova installazione/aggiornamento. Una bozza o un
   upload non equivale a prodotto pubblicato; lo store assegna una propria identità.

La [bozza pronta da rivedere](chrome-web-store-draft-20261102.md) contiene testi,
permessi e note al revisore. Non contiene URL store inventati o certificazioni
privacy selezionate senza esaminare i campi reali.
