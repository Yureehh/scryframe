# Aggiornamento completo e verifica privata — 12 novembre 2026

La richiesta del proprietario «aggiorna ogni formato» estende il refresh a tutte
le dieci pool. **1.0.1 pubblicata sul Chrome Web Store**, confermata il 13 novembre
nel dashboard autenticato (Package → Published 1.0.1) e nella pagina pubblica
(Version 1.0.1, Updated 13 November 2026, Add to Chrome). Il pacchetto è quello
approvato e verificato in Brave; il proprietario conferma la prova dell’installazione
dallo store e accetta SCF-122. Nessun nuovo upload, permesso o modifica dopo l’approvazione Google.
Le note del 12 novembre sotto conservano la cronologia dell’invio.

## Cataloghi e provenienza

Snapshot Scryfall del 12 novembre, 551.901 record; SHA-256 del JSONL:
`b98b6b8d7a7491e7eb7c41c3a49d04bdc2aaa593fd402c691686e0c03b17c96f`.
Le identità sotto includono i token correlati. I riferimenti sono superfici
visive inglesi, non altrettante carte distinte.

| Formato | Identità | Riferimenti | Release ID |
| --- | ---: | ---: | --- |
| Modern | 23.681 | 61.012 | `e015eda54f41e5e7` |
| Standard | 5.707 | 17.250 | `66358aa93cf3a220` |
| Pioneer | 15.913 | 41.728 | `394563c82ab00939` |
| Pauper | 11.263 | 23.928 | `2d5a0dc03fc6985e` |
| Legacy | 33.367 | 80.457 | `88355814992d4709` |
| Vintage | 33.367 | 80.457 | `68357122c5236297` |
| Commander | 33.498 | 80.647 | `b24b6b086cfcf09e` |
| Historic | 16.973 | 50.010 | `e0256331532d0440` |
| Premodern | 5.452 | 17.684 | `3736e755da93067a` |
| Duel Commander | 33.438 | 80.587 | `00158bfb591bc825` |

Acquisite 1.722 immagini nuove condivise fra le pool: 144.883.272 byte, sotto il
tetto di 256 MiB. Riutilizzati soltanto vettori con provenienza compatibile;
le voci riutilizzate sono identiche byte per byte. Tutti i nuovi vettori sono
finiti, normalizzati e di 128 dimensioni; tutte le release passano il loader
semantico upstream. Modelli originali e soglie 0,70/0,05 invariati, nessun training.

Le 1.722 immagini sono state eliminate dopo la verifica: zero percorsi immagine
residui nei due output di acquisizione. Conservati URL, hash, ricette e manifest.
Il dettaglio privato resta in
`/Users/yureeh/scryframe-research/release-finalization-20261112`.

## Confronto e prova Brave

Quattro workload Ghent già esposti confrontati prima/dopo con lo stesso modello,
rotation retry e guardia di ambiguità: **zero cambiamenti di esito/identità**.
Il controllo conserva un errore già noto; i target senza verità verificata non
diventano corretti per assunzione. Non è una nuova stima di accuratezza pubblica,
né una validazione indipendente o della latenza browser.

Brave 1.99.55 / Chromium 157.0.8103.39 arm64, macOS 26.7.1 (25G241):

- Modern: Firewild Borderpost e Brainsurge, immagini e link corretti.
- Pauper: Firewild Borderpost e Forest; Brainsurge resta Unknown correttamente
  perché assente dalla pool Pauper. Nessuna identità sulla regione negativa.
- Tabletop: Ugin’s Labyrinth, contorni e pulsante mostra/nascondi verificati.
- Pin conserva la carta durante il cambio bersaglio; unpin, pausa/ripresa e Stop
  funzionano. Stop rimuove l'indicatore di condivisione della scheda.
- Video cross-origin non leggibile: fallback su cattura scheda, anteprima reale
  Firewild Borderpost e contorni disabilitati. Nessun aggiramento CORS.
- Link con icona tazza apre la pagina pubblica Ko-fi Yureeh. Nessuna transazione.

Le fixture usano video locali già conservati e puntatori controllati: non
sostituiscono una nuova prova umana su Twitch/YouTube. La cattura è terminata,
le schede di prova chiuse e i due server loopback arrestati.

Copy aggiornato: «Your format. In focus.», «Watching», «Card library · Nov 12,
2026». «Buy me a coffee» è visibile nel popup e nel footer della sidebar, senza
aggiungere richieste di rete automatiche o permessi.

## Pacchetti e pubblicazione

| Pacchetto privato | Byte ZIP | SHA-256 |
| --- | ---: | --- |
| Chromium 1.0.1 | 366.466.859 | `e6183c7ea6b78be86649b31dcf8ef23da4b70eca7dcb2567ed5be51e8e33ea36` |
| Firefox 1.0.1 | 165.510.444 | `1fc2ecaa649a36a96deb8db214e0504fd7e553bb7b3b5de0cfc01e33c658d5ac` |

Due archivi per ciascun browser generati separatamente sono identici. Firefox è sotto
200 MB grazie alla condivisione dei vettori, senza cambiarli; non è firmato,
pubblicato o provato nativamente in questa nuova generazione. L'accettazione
precedente SCF-126 resta limitata alle sue fixture/versioni.

Controllo offline successivo tramite il vero `sharedAssetReader`: tutti i 70
file virtuali ricostruiti corrispondono ai pin originali; tutte le dieci famiglie
passano il loader semantico upstream e hanno dettagli associati agli ID del banco.
Il confronto dei receipt Firefox conferma che background, content script,
offscreen, worker e loader restano invariati; cambiano manifest/versione,
copy/stile popup/panel e dati/configurazione dei nuovi cataloghi. Questo delimita
il rischio dell'aggiornamento senza trasformarlo in una prova nativa.

Preparato e provato un kit sorgente Firefox per il reviewer: 151 file,
1.180.489 byte, SHA-256
`49da9a61e2237406acfeb66d7e022629d251429dd9e116c4c5722ec03b9e9d15`.
Ricostruzione isolata con Node 26.0.0/npm 11.12.1: tutti i **110 file payload**
sono identici al pacchetto Firefox originale. Sono distinti i metadati di
provenienza `build-info.json` e il receipt privato, perché il Git temporaneo
è una fixture di build, non il commit storico del progetto. Origine originale,
stato dirty e hash dei sorgenti sono conservati esplicitamente.

La prima ricostruzione era fallita con `ENOENT` sul LICENSE del modello: il
recupero dei soli 70 asset runtime ometteva i quattro avvisi originali richiesti
dal builder. Le istruzioni/helper ora verificano e ripristinano anche quelli;
la ricostruzione corretta passa. Sorgenti browser CardVision fissati e i loro
LICENSE/NOTICE sono inclusi per la revisione; nessun nuovo vendoring nel monorepo.
Nessuna firma, creazione account o pubblicazione Mozilla. Dopo la verifica
sono stati rimossi entrambi i set di asset ricostruiti, la build di confronto,
node_modules/dist e il Git della fixture; restano ZIP sorgente e receipt.
Lo strumento di ricostruzione rifiuta output dentro i sorgenti o il pacchetto originale,
anche tramite symlink del parent: tre casi negativi verificati prima delle
scritture. La versione finale è stata eseguita anche sul percorso valido,
ricostruendo nuovamente i 70 asset e i quattro avvisi, poi rimossi. Nessuna
strumentazione o modifica di codice è stata installata nei browser.

### Firefox 1.0.1 — verifica nativa conclusa il 13 novembre

Firefox 160.0 temporaneo da archivio Mozilla ufficiale, checksum SHA-512
corrispondente e firma verificata con `codesign`, su macOS 26.7.1.
Il proprietario autorizza l'accettazione Terms of Use/Privacy Notice; Continue
premuto con diagnostica e crash report disattivati. Nessun account, importazione
o cambio del browser predefinito. Installata temporaneamente la build sopra
identificata, senza modificare lo ZIP inviato a Google.

| Prova effettiva | Risultato osservato |
| --- | --- |
| Fixture MTGO, Modern | Immagini complete e URL Scryfall corretti di Firewild Borderpost, Brainsurge e Forest. |
| Pin/unpin e pausa/ripresa | Brainsurge resta fissata cambiando bersaglio; pausa dichiarata con cattura ancora attiva, ripresa funzionante. |
| Zoom pagina 110% | Valore verificato nel menu Firefox; Firewild identificata dopo il cambio geometrico. |
| Fullscreen finestra browser | Firewild identificata; ritorno alla finestra normale senza anteprima obsoleta. |
| Fixture tabletop | Ugin’s Labyrinth identificata con immagine completa e link. |
| Fullscreen del solo video | Sidebar nascosta dal browser; dopo Escape e nuovo bersaglio Ugin torna riconosciuta. Non equivale ad avere l’anteprima visibile durante quel fullscreen. |
| Sfondo negativo | «Card not identified», nessuna immagine inventata. |
| Video cross-origin senza CORS | Firewild identificata tramite cattura scheda; contorni disattivati e comando non disponibile. |
| Cambio Modern → Pauper | Firewild identificata; Brainsurge, esterna alla pool Pauper, restituisce Unknown. |
| Twitch live pubblico | Su [CptWalnut](https://www.twitch.tv/cptwalnut), Modern MTGO, anteprima e link corretti di Key to the Side-Door. Il primo tentativo sulla piccola Otawara non viene identificato; non tutte le carte passano. |
| Cambio scheda e navigazione | Altra scheda: selezione sospesa e anteprima rimossa. Navigazione dalla live ad `about:blank`: Capture off, Stop disabilitato, nessuna carta precedente. |
| Stop e rimozione | Stop svuota l’anteprima; osservato Temporary Extensions (0), poi Firefox non in esecuzione. |

La live è stata vista senza salvare riprese/fotogrammi. Il movimento nativo del
puntatore è stato prodotto con un breve drag sul player; non viene presentato
come test dell’hover naturale dell’utente o misura di latenza. Il canale d00mwake
era offline e il VOD riservato agli abbonati: nessuna restrizione aggirata.
YouTube sulla nuova 1.0.1, Firefox Windows, sessioni prolungate e ispezione Network
nativa Firefox restano non eseguiti. Non dedurre il backend dall’assenza di errori.
Le verifiche statiche e precedenti restano distinte da questi risultati nativi.

Evidenza privata: `firefox-native-review/native-checkpoint.json` sotto la cartella
esterna del lotto. Rimossi app temporanea (551.418.844 byte logici) e installer
(165.955.382 byte); profili conservati, server loopback 8181/8182 arrestati.
Brave non usato. Nessuna firma o pubblicazione Mozilla; account/canale e decisione
sull’esatto artefatto restano in SCF-132. SCF-127 resta aperta per il riesame delle
prove e dei casi residui, senza dichiarare compatibilità Windows.

Il proprietario decide poi «posticipiamo firefox, e escludiamo safari»:
127 torna Backlog, 128–130 Non pianificate. Prima del rinvio è stato eseguito
il validatore Mozilla 10.15.0: 22 errori per JSON troppo grandi e 12 warning;
[dettaglio e seguito](desktop-compatibility-20261111.md#validatore-mozilla--13-novembre-seguito-rinviato).
Non è stata iniziata alcuna correzione al formato degli asset e non è stata
promessa una data Mozilla. Tool temporaneo rimosso, receipt conservati.

Preparato anche il [kit per i creator](../../../products/scryframe/CREATOR-KIT.md):
testo condivisibile, link, limiti e feedback volontario. Nessun messaggio inviato.

La build attiva mantiene il percorso storico dell'installazione Brave per
conservarne l'ID. La versione effettiva nel manifest è 1.0.1. Conservati il
rollback precedente e lo ZIP pubblico 1.0.0. La distribuzione del nuovo hash
è stata autorizzata dal proprietario sul nuovo hash il 12 novembre. Dopo la
verifica Google completata dal proprietario, upload ed elaborazione sono
terminati. La pagina Package conferma Draft 1.0.1, Published 1.0.0 e gli stessi
cinque permessi. Descrizione salvata con versione e verifiche browser precise;
ricevuta finale **«Your extension was submitted for review»** osservata.
Pubblicazione automatica dopo approvazione selezionata. Nessun push Git,
ritiro della 1.0.0 o nuovo permesso; disponibilità pubblica 1.0.1 non ancora verificata.

Controllo del 13 novembre: la pagina già aperta mostra Pending review, ma il
ricaricamento richiede nuovamente «Verify that it’s you». Non trattare la pagina
precedente come un nuovo esito autenticato. Le ricerche email collegate non
restituiscono messaggi corrispondenti, senza dimostrare l’assenza di una risposta
su altri account. Richiesta verifica personale al proprietario; nessun nuovo
upload o invio, nessuna interazione con password o vault.

Dopo il nuovo accesso completato dal proprietario, dashboard e scheda pubblica
confermano la pubblicazione **1.0.1**, senza ulteriori azioni di invio. Il contatto,
la privacy, le certificazioni e i cinque permessi restano quelli approvati.
Il testo pubblico mantiene i limiti e non promette accuratezza al 100%.

Verifiche conclusive: `uv sync --locked --all-packages --extra learning`, Ruff
check/format e mypy (142 moduli) passati; suite root finale **539 passati,
10 saltati** in 252,33 s; build strict e **256 test estensione** passati.
Controllati anche i 97 ID unici della board e i link del rapporto.

## Pulizia e limiti residui

Eliminati 2.692 file sigillati corrispondenti ai receipt di 50 vecchie build:
5.567.773.641 byte logici. Conservati receipt/provenienza, cartelle con link
entranti, file modificati, build attiva e rollback. Rimossa soltanto l'app
Firefox temporanea della prova e la copia Edge inutilizzata sotto la cartella
dei vecchi test; profili e resto del Cestino conservati. Chrome, Brave e Safari
non sono stati disinstallati.

APFS condivide molti blocchi delle copie: lo spazio fisico non coincide con
la somma dei file cancellati. La prima misura dopo la pulizia riporta 167 GiB
usati, 35 GiB disponibili, 83% (prima: 168/34 GiB, 84%); una successiva misura
durante le verifiche torna a 168/34 GiB, 84%. Non attribuiamo quindi 5,57 GB
di spazio fisico recuperato alla cancellazione. Il 70% non è raggiunto;
non sono stati cancellati dataset, annotazioni o ambienti di ricerca necessari.

Rimangono distinti: profilo completo SCF-110, soak SCF-111, confronto temporale
diretto/tab SCF-114 e verifica completa del ripristino SCF-112. Le prove funzionali
qui descritte e l'audit dei limiti non li rendono automaticamente completati.
Safari rinviato; Opera non eseguito; distribuzione dei port ancora separata.

Il proprietario ha poi rinviato le misure native («Rimandiamo le misure, continuo
a usare Brave»): 110/114 restano nel backlog. La sola preparazione diagnostica
fuori Git non è stata installata. I 56 test mirati di cache/panel/runtime sono
passati; non equivalgono a un soak o a tempi hover→immagine misurati.

Per Strixia/Lyceum sono collegati prodotto, installazione, privacy, crediti,
matrice browser e indice delle valutazioni autentiche. `apps/web` e Lyceum non
hanno una UI eseguibile: la documentazione non viene chiamata sito/dashboard.
Il proprietario conferma «Sì: documentazione ora, pagine web col sito Strixia».
Le consegne documentali 133–135 sono state accettate dal proprietario insieme
a SCF-113 («Accetto le quattro consegne: Done»); sito e dashboard restano
nel contenitore futuro 060. Nessun nuovo frontend, backend o servizio di tracking.

L'estensione dell'audit alle dipendenze ha inoltre rilevato tre pacchetti Python
con advisory note: corrette soltanto le versioni di filelock, setuptools e
virtualenv nel lockfile. La scansione finale delle 4 dipendenze dirette e 46
transitive Python non segnala advisory; per npm non ne segnala sulle 4 dirette e
66 transitive esaminate. Copertura e limiti sono nel rapporto di audit. Nessuna
modifica allo ZIP browser già inviato. Dopo il sync finale: Ruff/mypy passati,
suite completa **539 passati e 10 saltati** in 260,47 s.

La [review di sicurezza e risorse](../../audits/scryframe-release-20261112.md)
riporta correzioni, verifiche e limiti dell'audit. Nessuna promessa di riconoscere
il 100% delle carte o certificazione di sicurezza universale.
