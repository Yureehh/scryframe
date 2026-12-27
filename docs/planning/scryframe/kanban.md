# Scryframe story board

Created: 2026-10-20. This is the sole authority for task state, priority, size and
**dependency IDs**. [Epic cards](README.md#epic-map) own story scope and evidence;
[roadmap](roadmap.md) owns execution order; the [product brief](../../../products/scryframe/README.md)
owns product requirements. Only owner acceptance moves In Review to Done.

The owner accepted M0 and ADR 0004 on 2026-10-20 and explicitly authorized
SCF-010, SCF-066, SCF-067 and SCF-068, all subsequently accepted. The owner
accepted SCF-069/070/072 on 2026-10-21 with the final native recheck still unrun,
and authorized SCF-071/073/074. The approved
pilot defaults (SCF-063) suffice for fictional fixtures; Modern-only selection is now explicit for SCF-075; permissioned footage remains
a prerequisite of SCF-080/081.
Further artwork/model/footage acquisition, training, contact, Git publication
and release rights remain separate.

P0 = foundation/first proofs; P1 = useful tabletop companion and reviewed release;
P2 = expansion/ports/integration. These describe value and dependencies, not a date or
permission. S/M are bounded scope; L/refine identifies parent records, never giant
implementation tasks. Numeric story order is not execution order.

**Dependency expressions:** comma means all required; an explicit OR/selected-branch
annotation overrides that default. All referenced IDs remain real graph nodes. A
not-needed branch requires the recorded owner route decision, not a fabricated Done.
Parents depend on child evidence; children never depend on their aggregate parent.
Missing future prerequisites leave cards Backlog, not automatically Blocked or On Hold.

- SCF-097 needs the component(s) selected in SCF-087: SCF-095 and/or SCF-096. The
  decision records why any unrun component is not needed.
- SCF-041 needs SCF-105/106 plus **SCF-020 OR SCF-031**, using the owner-selected
  accepted artifact route. SCF-099 can integrate the verified baseline while training
  remains unselected; no training is a capture prerequisite.
- SCF-132 reviews/releases **one selected port at a time**: Edge SCF-124 or Firefox
  SCF-127 (postponed), plus the corresponding cells of SCF-131 and a fresh
  per-port publication decision under SCF-051's policy. An unfinished port does not
  gate another approved port or the initial Chromium release.

Each ID has a board anchor for direct card-to-board navigation. IDs reflect creation
order: original milestone IDs were preserved, and split stories begin at SCF-061.
Dependencies determine execution order; numerical order does not.

<a id="situazione-e-macroaree--12-novembre-2026"></a>

## Situazione e macroaree — 18 novembre 2026

[Recap delle richieste dall’11 novembre](recap-20261113.md). Il nuovo bug di
riconoscimento, copy e trailer sono consegne 146–149, non chiusure implicite di 123.

**101 record: 93 Done, 0 In Progress, 0 In Review, 1 On Hold, 0 Backlog, 1 Post rilascio, 6 Non pianificate.**
Restano due voci operative: distribuzione aggiuntiva 132 On Hold e manutenzione
continuativa 123. Le sei schede training/Safari fuori perimetro restano conservate
come non pianificate, senza dichiarare lavoro mai eseguito. Il riordino ha conservato ID, priorità e dipendenze;
051 è accettata per il pacchetto esatto e 122 è conclusa dopo la prova dallo store. Le tabelle di
stato sotto sono i record canonici; questa mappa li
raggruppa per scopo, indipendentemente dal vecchio numero o epic.

| Macroarea | Done | In Progress | In Review | On Hold | Backlog | Seguito |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Rilascio, licenze e supporto | 12 | 0 | 0 | 0 | 0 | 1.0.2 pubblicata; demo completa locale di dieci secondi accettata, upload separato. |
| Riconoscimento e UX | 14 | 0 | 0 | 0 | 0 | Perimetro funzionale v1 accettato; regressioni e nuove valutazioni in 123. |
| Cataloghi, formati e riferimenti | 17 | 0 | 0 | 0 | 0 | Dieci pool aggiornate al 12 novembre, immagini eliminate. |
| Valutazione e modelli | 19 | 0 | 0 | 0 | 0 | 031/096/098 sospese; nessun nuovo training. |
| Fondazione, cattura e sicurezza | 15 | 0 | 0 | 0 | 0 | Fondazione e cattura consegnate nei perimetri verificati. |
| Prestazioni e manutenzione tecnica | 5 | 0 | 0 | 0 | 0 | 110/111 accettate per la v1; 114 ha un confronto misurato Chrome; nessuna promessa universale. |
| Browser e sistemi operativi | 6 | 0 | 0 | 1 | 0 | 127 privato e 131 matrice accettate; 132 store aggiuntivi On Hold, Firefox non pubblicato. |
| Strixia e Lyceum | 5 | 0 | 0 | 0 | 0 | 060 consegna pagina statica con diagrammi; sito comune/dashboard restano futuri. |

Le tre voci di training sospese, le tre Safari escluse e la voce continuativa post rilascio sono
separate dai conteggi della tabella per macroarea.

Consegna corrente: [verifiche finali, pulizia e 1.0.2 pubblicata](followup-20261116.md).
La 1.0.2 è pubblicata: dashboard e pagina pubblica verificati il 17 novembre.
Il candidato accettato resta attivo privatamente, senza sostituzioni automatiche
delle installazioni del proprietario. La precedente osservazione Pending review
è superata dall’esito successivo.
Decisione del 16 novembre: mantenere i dati locali. Il 18 novembre il proprietario
autorizza una nuova pulizia approfondita: metadati archiviati in gzip verificati,
cache e fixture ricostruibili rimosse; ricerca e build corrente conservate.
[Audit e interventi](../../audits/scryframe-deep-audit-20261118.md) ·
[Inventario SSD](../../audits/scryframe-storage-20261118.md).
Il proprietario rinvia le misure native 110/114 il 12 novembre («Rimandiamo le
misure, continuo a usare Brave»). Preparazione conservata; build installata intatta.
Le prove aggiuntive non chiudono automaticamente profilazione, soak, rollback o
distribuzione dei port. Le accettazioni precedenti restano legate ai loro artefatti.

### Ordine operativo corrente

Decisione del 17 novembre: chiudere 110/111/127/131 nei perimetri funzionali
indicati sotto; nessuna nuova misura dichiarata. 132 resta On Hold per gli store
non pronti fino alla prima promozione e scelta del canale. 114 è soltanto il
confronto misurato fra le due catture già implementate, non un percorso mancante.
060 attende il sito comune. Trailer 149 e ulteriori rifiniture del copy vengono
per ultimi; il copy già accettato/pubblicato non è riaperto implicitamente.

Il lotto 147/146/148 e il ripristino 112 sono accettati. Il trailer 149 è
rinviato dal proprietario. Nell’ambito della manutenzione 123, la 1.0.2 è stata
inviata a Google dopo autorizzazione esplicita sull’esatto ZIP e pubblicata,
come verificato il 17 novembre. Gli eseguibili sono quelli del
candidato privato approvato.
[Artefatto e gate rimasti](followup-20261116.md). Le decisioni datate sotto sono
cronologia e non riaprono storie accettate.

Decisione del proprietario del 12 novembre: SCF-126 accettata nel perimetro
delle fixture native; SCF-127 conserva siti pubblici, zoom/fullscreen, Windows e
distribuzione. Safari rinviato: SCF-128 torna nel backlog, preflight conservato;
SCF-129/130 non vengono avviate e Xcode non viene installato.

Decisione successiva del 13 novembre: «posticipiamo firefox, e escludiamo safari».
127 torna Backlog con le nuove prove macOS conservate; 128–130 diventano Non
pianificate, senza Done fittizi. 131 certifica soltanto le combinazioni davvero
pubblicizzate; Firefox è un ramo futuro e Safari non è più una dipendenza.
La 1.0.1 risulta Published nel dashboard e nella pagina pubblica, con Add to Chrome;
122 è accettata dopo la prova del proprietario dell’installazione dallo store.

1. Il proprietario conferma il successo della [prova breve Brave Windows](../../runbooks/scryframe/windows-smoke-test.md),
   senza versioni OS/browser o dettagli dei singoli passi. La
   [review mirata](../../audits/scryframe-windows-release-20261102.md) non trova nuovi
   blocchi. Gli altri browser Windows non richiedono una seconda campagna per la
   v1, ma restano non verificati; Firefox/Safari non diventano port completati.
2. **SCF-051 accettata:** pacchetto esatto, due immagini e canale pubblico approvati.
   Codice Apache, contatto e canale sono già scelti; non riaprire queste decisioni.
   [Freeze corrente e punti residui](release-footer-closure-20261102.md#scf-051--riesame-del-freeze-corrente).
3. **SCF-122:** preparare/inviare soltanto dopo autorizzazione degli artefatti,
   registrazione dell'account e completamento della scheda/privacy pubblica.
   Nessun push, upload o pubblicazione è autorizzato da questo riordino.
4. **105/108/137/041 concluse:** il proprietario approva il perimetro funzionale v1;
   [accettazione e limiti](v1-functional-acceptance-20261102.md). Valutazioni quantitative
   e celle estese restano in 123, senza claim numerici o pass inventati.
5. Port desktop, miglioramenti misurati e integrazione Strixia seguono i propri
   prerequisiti. Arena è esclusa dai requisiti, anche futuri.

105/108/137/041 e 050 sono accettate dal proprietario. 120/121 sono concluse nel perimetro della prima
beta funzionale; non attestano un test indipendente di accuratezza o una prova
con amici mai eseguita. Il 95% resta un obiettivo, non un risultato pubblicizzato.

## In Progress

Nessuna storia. 060/114/149 accettate il 18 novembre; il seguito operativo resta in 123.

## On Hold

Il 17 novembre il proprietario rinvia gli store aggiuntivi quando non sono già
pronti: ripresa dopo la prima promozione pubblica/influencer e una nuova scelta
del canale. La 1.0.2 è già pubblica sul Chrome Web Store. Chrome/Brave usano quel
canale; Edge può installare da lì senza una scheda Edge Add-ons separata.
Firefox non è pubblicato: i blocchi del validatore, l’allineamento della futura
build, account/canale, firma e invio restano qui. Opera non è validato nativamente;
non viene scaricato né pubblicizzato come supportato. Safari resta escluso.

| ID | User story / scope record | Epic | Priority | Size | Dependencies |
| --- | --- | --- | --- | --- | --- |
| <a id="scf-132"></a>[SCF-132](epics/e09.md#scf-132) | Release each additional desktop port after separate review | E09 | P2 | M | SCF-051, SCF-124 OR SCF-127 (selected port), SCF-131 (relevant cells) |

## In Review

Nessuna storia: il proprietario accetta le consegne con «metti tutte le task in done».

## Done

### Accettazione del proprietario — 18 novembre 2026

Il proprietario accetta 060, 114 e 149 e chiede di chiudere le consegne, lasciando
le voci sospese. La pagina è locale con entrambi gli schemi e copy rivisto; 114
consegna il confronto misurato, senza promessa universale; 149 consegna il nuovo
montaggio di dieci secondi, con video in loop, popup Pauper/Start e anteprima reale.
Non è una ripresa continua né un benchmark. Pubblicazione della pagina, hosting
del trailer e nuova build restano distinti dalla chiusura delle storie.
[Evidenze](final-static-demo-performance-20261117.md) · [Demo](trailer-20261113.md).

| ID | User story / scope record | Epic | Priority | Size | Dependencies |
| --- | --- | --- | --- | --- | --- |
| <a id="scf-060"></a>[SCF-060](epics/e10.md#scf-060) | Complete real Strixia and Lyceum presentation | E10 | P2 | L/refine | SCF-133, SCF-134, SCF-135 |
| <a id="scf-114"></a>[SCF-114](epics/e07.md#scf-114) | Evaluate direct-video capture as a measured optimization | E07 | P2 | M | SCF-040, SCF-110 |
| <a id="scf-149"></a>[SCF-149](epics/e08.md#scf-149) | Prepare an honest silent gameplay trailer | E08 | P1 | M | SCF-122 |

### Accettazione funzionale del proprietario — 17 novembre 2026

Il proprietario chiede di chiudere 110/111 e accetta 127/131 per l’uso attuale.
Il perimetro accettato è: reattività e sessioni v1 dai riscontri/prove esistenti,
port Firefox privato macOS verificato e matrice con limiti espliciti. Non sono
stati eseguiti una profilazione completa, un soak lungo o tutte le celle browser/OS;
non si certificano prestazioni o compatibilità universali. Le precedenti richieste
più estese sono conservate nelle schede come storico; eventuali regressioni o
nuove misure vengono trattate in 123. Validazione e firma per uno store Firefox
restano nell’attività 132 On Hold, non vengono dichiarate concluse dalla 127.

| ID | User story / scope record | Epic | Priority | Size | Dependencies |
| --- | --- | --- | --- | --- | --- |
| <a id="scf-110"></a>[SCF-110](epics/e07.md#scf-110) | Accept v1 responsiveness from functional evidence and owner feedback | E07 | P1 | M | SCF-041 |
| <a id="scf-111"></a>[SCF-111](epics/e07.md#scf-111) | Accept v1 session behavior from functional evidence | E07 | P1 | M | SCF-110 |
| <a id="scf-127"></a>[SCF-127](epics/e09.md#scf-127) | Accept the tested private Firefox macOS port | E09 | P2 | M | SCF-126, SCF-116 |
| <a id="scf-131"></a>[SCF-131](epics/e09.md#scf-131) | Publish the current evidence-based browser matrix | E09 | P2 | M | SCF-124, SCF-127 (only if Firefox selected) |

### SCF-148 accettata — 16 novembre 2026

Il proprietario conferma «Accetto SCF-148» dopo la verifica della nuova descrizione
pubblica. Nessun nuovo ZIP o invio necessario per questa consegna.

| ID | User story / scope record | Epic | Priority | Size | Dependencies |
| --- | --- | --- | --- | --- | --- |
| <a id="scf-148"></a>[SCF-148](epics/e08.md#scf-148) | Verify the submitted natural store description is public | E08 | P1 | S | SCF-122 |

### SCF-112 accettata — 16 novembre 2026

Il proprietario conferma «Accetto SCF-112» dopo il ciclo reale e le prove dei
fallimenti. [Rapporto](update-rollback-20261116.md). Approva inoltre l’installazione
quotidiana privata del candidato Paupergeddon: attivo e ricaricato in Chrome/Brave,
controlli precedenti conservati disattivati. Nessuna nuova pubblicazione.

| ID | User story / scope record | Epic | Priority | Size | Dependencies |
| --- | --- | --- | --- | --- | --- |
| <a id="scf-112"></a>[SCF-112](epics/e07.md#scf-112) | Update and roll back model catalog and bank as one set | E07 | P1 | M | SCF-099, SCF-041 |

### Accettazione del proprietario — 16 novembre 2026

«Accetto entrambe nel perimetro descritto»: 147 consegna recap e diagrammi;
146 consegna il recupero circoscritto, con prova Brave successiva. Non significa
riconoscimento completo né autorizzazione a pubblicare un nuovo pacchetto.

| ID | User story / scope record | Epic | Priority | Size | Dependencies |
| --- | --- | --- | --- | --- | --- |
| <a id="scf-146"></a>[SCF-146](epics/e07.md#scf-146) | Verify the Paupergeddon recognition recovery against released behavior | E07 | P1 | M | SCF-108, SCF-122 |
| <a id="scf-147"></a>[SCF-147](epics/e10.md#scf-147) | Reconcile owner requests and explain the published application with two diagrams | E10 | P1 | M | SCF-122, SCF-133, SCF-134, SCF-135 |

### Rilascio accettato il 13 novembre — SCF-122

Dashboard e pagina pubblica confermano 1.0.1; il proprietario riferisce
«Prova dallo store riuscita, accetto SCF-122» in risposta alla verifica di
versione, avvio, anteprima e Stop. Riscontro del proprietario, non una nuova
campagna strumentata dell’agente; browser/OS della prova non specificati.
[Evidenze e hash approvato](store-submission-20261102.md#stato-corrente--13-novembre-2026).

| ID | User story / scope record | Epic | Priority | Size | Dependencies |
| --- | --- | --- | --- | --- | --- |
| <a id="scf-122"></a>[SCF-122](epics/e08.md#scf-122) | Publish only the approved Chromium release artifacts | E08 | P1 | M | SCF-051 |

### Consegne accettate il 12 novembre — geometria e integrazione documentale

Il proprietario accetta esplicitamente SCF-113/133/134/135: «Accetto le quattro
consegne: Done». 113 conclude l’esperimento senza promuovere il fallback;
133–135 sono documentali, con sito/dashboard conservati in 060.

| ID | User story / scope record | Epic | Priority | Size | Dependencies |
| --- | --- | --- | --- | --- | --- |
| <a id="scf-113"></a>[SCF-113](epics/e07.md#scf-113) | Evaluate geometric verification only for residual errors | E07 | P2 | M | SCF-087, SCF-041 |
| <a id="scf-133"></a>[SCF-133](epics/e10.md#scf-133) | Present the real Scryframe product and releases | E10 | P2 | S | SCF-051 (public 1.0.0 verified; remaining SCF-122 owner install is independent) |
| <a id="scf-134"></a>[SCF-134](epics/e10.md#scf-134) | Expose actual Scryframe experiment evidence in Lyceum | E10 | P2 | M | SCF-121 |
| <a id="scf-135"></a>[SCF-135](epics/e10.md#scf-135) | Verify the extension stays independent of Strixia services | E10 | P2 | S | SCF-133, SCF-134 |


### Rilascio, licenze e supporto — 9

| ID | User story / scope record | Epic | Priority | Size | Dependencies |
| --- | --- | --- | --- | --- | --- |
| <a id="scf-051"></a>[SCF-051](epics/e08.md#scf-051) | Authorize each artifact and public release channel | E08 | P1 | S | SCF-050 |
| <a id="scf-050"></a>[SCF-050](epics/e08.md#scf-050) | Complete measured Chromium beta preparation | E08 | P1 | L/refine | SCF-115, SCF-116, SCF-117, SCF-118, SCF-119, SCF-120, SCF-121 |
| <a id="scf-120"></a>[SCF-120](epics/e08.md#scf-120) | Conduct a bounded tabletop viewer beta | E08 | P1 | M | SCF-115, SCF-116, SCF-117, SCF-118, SCF-119 (baseline route; SCF-098 only for a new trained candidate) |
| <a id="scf-121"></a>[SCF-121](epics/e08.md#scf-121) | Verify the functional gate for the first public beta | E08 | P1 | M | SCF-088, SCF-118, SCF-120 (owner-approved first-beta functional route) |
| <a id="scf-118"></a>[SCF-118](epics/e08.md#scf-118) | Run the Chromium website and failure regression matrix | E08 | P1 | M | SCF-106, SCF-104 (technical matrix independent of manual SCF-105; bounded stop/restart; no long soak) |
| <a id="scf-119"></a>[SCF-119](epics/e08.md#scf-119) | Prepare installation support and takedown procedures | E08 | P1 | S | SCF-115, SCF-116 |
| <a id="scf-115"></a>[SCF-115](epics/e08.md#scf-115) | Produce a reproducible unpacked extension archive | E08 | P1 | M | SCF-041 |
| <a id="scf-116"></a>[SCF-116](epics/e08.md#scf-116) | Complete attribution notices and artifact rights inventory | E08 | P1 | M | SCF-062, SCF-085, SCF-077, SCF-080 |
| <a id="scf-117"></a>[SCF-117](epics/e08.md#scf-117) | Audit extension privacy permissions and trust boundaries | E08 | P1 | M | SCF-104, SCF-099 (bundled v1; remote updater deferred) |

### Riconoscimento e UX — 13

| ID | User story / scope record | Epic | Priority | Size | Dependencies |
| --- | --- | --- | --- | --- | --- |
| <a id="scf-108"></a>[SCF-108](epics/e07.md#scf-108) | Validate digital gameplay as a separate secondary domain | E07 | P1 | M | SCF-041 |
| <a id="scf-105"></a>[SCF-105](epics/e06.md#scf-105) | Test tabletop recognition across live and recorded players | E06 | P1 | M | SCF-101, SCF-102, SCF-104, SCF-100 |
| <a id="scf-106"></a>[SCF-106](epics/e06.md#scf-106) | Explain unsupported and unknown conditions in the product | E06 | P1 | S | SCF-073, SCF-105 |
| <a id="scf-100"></a>[SCF-100](epics/e06.md#scf-100) | Select the hovered detection and abstain on uncertainty | E06 | P1 | M | SCF-099, SCF-068, SCF-088 (accepted private route) |
| <a id="scf-144"></a>[SCF-144](epics/e06.md#scf-144) | Choose a supported format before capture and filter its reference pool | E06 | P1 | M | SCF-107, SCF-109 |
| <a id="scf-102"></a>[SCF-102](epics/e06.md#scf-102) | Support stable pinned previews and accessible quick controls | E06 | P1 | M | SCF-101 |
| <a id="scf-104"></a>[SCF-104](epics/e06.md#scf-104) | Integrate recognition with capture session cleanup | E06 | P1 | M | SCF-100, SCF-072, SCF-103 |
| <a id="scf-101"></a>[SCF-101](epics/e06.md#scf-101) | Render safe full-card details and Scryfall links | E06 | P1 | S | SCF-100, SCF-077 |
| <a id="scf-103"></a>[SCF-103](epics/e06.md#scf-103) | Recover initialization network and backend failures | E06 | P1 | M | SCF-099 |
| <a id="scf-099"></a>[SCF-099](epics/e06.md#scf-099) | Load a coherent local ONNX runtime and artifact set | E06 | P1 | M | SCF-040, SCF-085 |
| <a id="scf-138"></a>[SCF-138](epics/e06.md#scf-138) | Prove overlap choices and preview controls in an owned fixture | E06 | P1 | M | SCF-066 |
| <a id="scf-041"></a>[SCF-041](epics/e06.md#scf-041) | Complete the tabletop recognition extension MVP | E06 | P1 | L/refine | SCF-105, SCF-106, SCF-020 OR SCF-031 (selected route) |
| <a id="scf-137"></a>[SCF-137](epics/e06.md#scf-137) | Review delivered deliberate-hover UX in SCF-120; no duplicate implementation | E06 | P1 | M | SCF-100, SCF-101 |

### Cataloghi, formati e riferimenti — 17

| ID | User story / scope record | Epic | Priority | Size | Dependencies |
| --- | --- | --- | --- | --- | --- |
| <a id="scf-145"></a>[SCF-145](epics/e07.md#scf-145) | Expand pools to Pauper, Legacy, Vintage, Commander, Historic, Premodern and Duel Commander | E07 | P2 | M | SCF-144, SCF-078 |
| <a id="scf-078"></a>[SCF-078](epics/e03.md#scf-078) | Refresh card data monthly and manually for new sets | E03 | P1 | S | SCF-077 |
| <a id="scf-107"></a>[SCF-107](epics/e07.md#scf-107) | Compare and install the complete Modern catalog generation | E07 | P1 | M | SCF-143, SCF-141 |
| <a id="scf-109"></a>[SCF-109](epics/e07.md#scf-109) | Support physical faces, split layouts and related token previews | E07 | P1 | M | SCF-143, SCF-012, SCF-101 |
| <a id="scf-143"></a>[SCF-143](epics/e03.md#scf-143) | Acquire and build the approved complete Modern reference generation | E03 | P1 | M | SCF-142, SCF-077, SCF-079 |
| <a id="scf-142"></a>[SCF-142](epics/e03.md#scf-142) | Freeze the complete Modern metadata inventory and acquisition proposal | E03 | P1 | M | SCF-011, SCF-012, SCF-141 |
| <a id="scf-141"></a>[SCF-141](epics/e07.md#scf-141) | Compare the 500 bank and install a coherent private build | E07 | P1 | M | SCF-140, SCF-099, SCF-084 |
| <a id="scf-140"></a>[SCF-140](epics/e03.md#scf-140) | Acquire bounded English references and build the 500-identity bank | E03 | P1 | M | SCF-139, SCF-077, SCF-079 |
| <a id="scf-139"></a>[SCF-139](epics/e03.md#scf-139) | Freeze 450 Modern metagame identities and 50 seeded variety identities | E03 | P1 | M | SCF-011, SCF-012, SCF-075 |
| <a id="scf-010"></a>[SCF-010](epics/e03.md#scf-010) | Normalize authored Scryfall JSONL and export metadata | E03 | P0 | M | SCF-000, SCF-062, SCF-063 |
| <a id="scf-011"></a>[SCF-011](epics/e03.md#scf-011) | Acquire and refresh bounded Scryfall bulk snapshots | E03 | P0 | M | SCF-010 |
| <a id="scf-075"></a>[SCF-075](epics/e03.md#scf-075) | Select the initial tournament-relevant catalog | E03 | P0 | S | SCF-010, SCF-063 |
| <a id="scf-076"></a>[SCF-076](epics/e03.md#scf-076) | Prepare the isolated pinned inference environment | E03 | P0 | M | SCF-062 |
| <a id="scf-077"></a>[SCF-077](epics/e03.md#scf-077) | Acquire authorized reference images safely | E03 | P0 | M | SCF-011, SCF-075 |
| <a id="scf-012"></a>[SCF-012](epics/e03.md#scf-012) | Verify the strict CardVision catalog consumer | E03 | P0 | S | SCF-010, SCF-011, SCF-075, SCF-076 |
| <a id="scf-136"></a>[SCF-136](epics/e03.md#scf-136) | Extend Modern references to English/Japanese with full-card preprocessing | E03 | P0 | M | SCF-011, SCF-075, SCF-012 |
| <a id="scf-079"></a>[SCF-079](epics/e03.md#scf-079) | Build and version a Magic reference bank | E03 | P0 | M | SCF-012, SCF-077, SCF-085 |

### Valutazione e modelli — 19

| ID | User story / scope record | Epic | Priority | Size | Dependencies |
| --- | --- | --- | --- | --- | --- |
| <a id="scf-020"></a>[SCF-020](epics/e04.md#scf-020) | Complete the unchanged tabletop recognition baseline | E04 | P0 | L/refine | SCF-086, SCF-087, SCF-088 |
| <a id="scf-088"></a>[SCF-088](epics/e04.md#scf-088) | Freeze the private development baseline; public validation in SCF-121 | E04 | P0 | S | SCF-087 |
| <a id="scf-095"></a>[SCF-095](epics/e05.md#scf-095) | Run the mandatory Magic recognizer experiment before broad beta | E05 | P1 | M | SCF-030, SCF-093, SCF-094 |
| <a id="scf-097"></a>[SCF-097](epics/e05.md#scf-097) | Export selected candidates and rebuild compatible banks | E05 | P1 | M | SCF-095 / SCF-096 (selected component(s); SCF-087 decision) |
| <a id="scf-093"></a>[SCF-093](epics/e05.md#scf-093) | Adapt upstream synthetic scenes to tabletop conditions | E05 | P1 | M | SCF-082, SCF-083, SCF-090, SCF-077 |
| <a id="scf-089"></a>[SCF-089](epics/e05.md#scf-089) | Approve trainable initialization and experiment lineage | E05 | P1 | S | SCF-064, SCF-087 |
| <a id="scf-090"></a>[SCF-090](epics/e05.md#scf-090) | Lock the separate Mac training environment | E05 | P1 | M | SCF-076, SCF-089 |
| <a id="scf-091"></a>[SCF-091](epics/e05.md#scf-091) | Prove a CPU training step and checkpoint export | E05 | P1 | S | SCF-090 |
| <a id="scf-092"></a>[SCF-092](epics/e05.md#scf-092) | Validate MPS operations and compare measured CPU cost | E05 | P1 | M | SCF-091 |
| <a id="scf-094"></a>[SCF-094](epics/e05.md#scf-094) | Prove checkpoint recovery before long training | E05 | P1 | M | SCF-091 |
| <a id="scf-030"></a>[SCF-030](epics/e05.md#scf-030) | Complete Mac CPU MPS and checkpoint export preflight | E05 | P1 | L/refine | SCF-090, SCF-091, SCF-092 |
| <a id="scf-083"></a>[SCF-083](epics/e04.md#scf-083) | Freeze recording-group splits and prevent leakage | E04 | P0 | S | SCF-082 |
| <a id="scf-087"></a>[SCF-087](epics/e04.md#scf-087) | Choose the smallest evidence-based recognition improvement | E04 | P0 | S | SCF-086 |
| <a id="scf-082"></a>[SCF-082](epics/e04.md#scf-082) | Annotate tabletop cards and uncertain identities | E04 | P0 | M | SCF-081, SCF-012 |
| <a id="scf-084"></a>[SCF-084](epics/e04.md#scf-084) | Implement grouped recognition evaluation and outcome accounting | E04 | P0 | M | SCF-082 (development-only route; see above) |
| <a id="scf-086"></a>[SCF-086](epics/e04.md#scf-086) | Run unchanged models on real tabletop frames | E04 | P0 | M | SCF-079, SCF-084, SCF-085 |
| <a id="scf-085"></a>[SCF-085](epics/e04.md#scf-085) | Verify and acquire unchanged baseline model artifacts | E04 | P0 | S | SCF-076 |
| <a id="scf-080"></a>[SCF-080](epics/e04.md#scf-080) | Record gameplay footage permissions and provenance | E04 | P0 | S | SCF-063 |
| <a id="scf-081"></a>[SCF-081](epics/e04.md#scf-081) | Curate representative tabletop recording groups | E04 | P0 | S | SCF-080, SCF-075 |

### Fondazione, cattura e sicurezza — 15

| ID | User story / scope record | Epic | Priority | Size | Dependencies |
| --- | --- | --- | --- | --- | --- |
| <a id="scf-064"></a>[SCF-064](epics/e01.md#scf-064) | Resolve trainable checkpoint availability and rights | E01 | P0 | S | SCF-000 |
| <a id="scf-000"></a>[SCF-000](epics/e01.md#scf-000) | Review the M0 audit and engineering foundation | E01 | P0 | S | None |
| <a id="scf-062"></a>[SCF-062](epics/e01.md#scf-062) | Review independent Scryframe ownership and isolation | E01 | P0 | S | SCF-000 |
| <a id="scf-063"></a>[SCF-063](epics/e01.md#scf-063) | Freeze the first supported tabletop viewing conditions | E01 | P0 | S | SCF-000 |
| <a id="scf-066"></a>[SCF-066](epics/e02.md#scf-066) | Create a deterministic synthetic video-player fixture | E02 | P0 | S | SCF-062, SCF-063 |
| <a id="scf-067"></a>[SCF-067](epics/e02.md#scf-067) | Activate video-only Chromium tab capture | E02 | P0 | M | SCF-066 |
| <a id="scf-068"></a>[SCF-068](epics/e02.md#scf-068) | Bind hover coordinates to the gameplay surface | E02 | P0 | S | SCF-067 |
| <a id="scf-069"></a>[SCF-069](epics/e02.md#scf-069) | Keep mapping correct through zoom fullscreen and resize | E02 | P0 | S | SCF-068 |
| <a id="scf-070"></a>[SCF-070](epics/e02.md#scf-070) | Validate extension messages and keep pixels private | E02 | P0 | S | SCF-067 |
| <a id="scf-072"></a>[SCF-072](epics/e02.md#scf-072) | Reconcile capture lifecycle and release resources | E02 | P0 | M | SCF-067, SCF-070 |
| <a id="scf-071"></a>[SCF-071](epics/e02.md#scf-071) | Prevent extension overlays entering recognition samples | E02 | P0 | M | SCF-068, SCF-070 |
| <a id="scf-073"></a>[SCF-073](epics/e02.md#scf-073) | Expose embedded-player hover limitations honestly | E02 | P0 | S | SCF-068, SCF-070 |
| <a id="scf-074"></a>[SCF-074](epics/e02.md#scf-074) | Verify the synthetic capture proof in Chrome and Brave | E02 | P0 | M | SCF-069, SCF-071, SCF-072, SCF-073 |
| <a id="scf-061"></a>[SCF-061](epics/e01.md#scf-061) | Deliver the full tabletop-first story backlog | E01 | P0 | S | None |
| <a id="scf-040"></a>[SCF-040](epics/e02.md#scf-040) | Complete the capture geometry and security proof | E02 | P0 | L/refine | SCF-074 |

### Browser e sistemi operativi — 4

| ID | User story / scope record | Epic | Priority | Size | Dependencies |
| --- | --- | --- | --- | --- | --- |
| <a id="scf-126"></a>[SCF-126](epics/e09.md#scf-126) | Port the companion to proven Firefox boundaries | E09 | P2 | M | SCF-125, SCF-041 |
| <a id="scf-124"></a>[SCF-124](epics/e09.md#scf-124) | Verify Edge using the existing Chromium implementation | E09 | P2 | M | SCF-041, SCF-065 |
| <a id="scf-125"></a>[SCF-125](epics/e09.md#scf-125) | Prove Firefox capture and inference context feasibility | E09 | P2 | M | SCF-065, SCF-040 |
| <a id="scf-065"></a>[SCF-065](epics/e01.md#scf-065) | Map desktop browser capture and packaging feasibility | E01 | P0 | S | SCF-062 |

## Blocked

Nessuna storia.

## Backlog

Nessuna storia: 114, 060 e 149 accettate il 18 novembre. Gli store aggiuntivi
rimangono in 132 On Hold; manutenzione e feedback restano in 123.

## Post rilascio

18 novembre: descrizione e quattro asset della scheda inviati a Google; stato
Pending review, nessun nuovo pacchetto. Trailer [YouTube Non in elenco](https://youtu.be/RHq_BEUeHAw)
pubblicato e incluso nell’invio finale; precedente revisione riportata a bozza per aggiungerlo. [Ricevuta e seguito](store-refresh-20261118.md).

18 novembre: audit e pulizia richiesti dal proprietario; ottimizzazione dei contorni
verificata nei sorgenti e compatibilità gzip per non interrompere il refresh.
Verifiche finali: 264 test estensione e 544 test repository passati, 10 saltati. Nessun
nuovo pacchetto o aggiornamento installato automaticamente.

Attività continuativa, non una funzionalità da completare una volta per tutte.
Qui confluiscono feedback, correzioni, richieste sui diritti e valutazioni estese.
Seguito del 17 novembre: possibile falso riconoscimento nella sorgente video a
720p e identità esplorativa Candy Trail/Lembas da verificare, senza correggere
le annotazioni dalla sola predizione. Prova di tutte le rotazioni respinta: 44
punti per braccio, nessun esito migliorato, più latenza. Ottimizzazione lossless
PNG installata il 18 novembre nelle build private Chrome/Brave; store invariato.
Avvio su video in pausa e cambi geometria durante la demo restano da diagnosticare
in 123; non contati come prove riuscite. [Evidenze](final-static-demo-performance-20261117.md).

| ID | User story / scope record | Epic | Priority | Size | Dependencies |
| --- | --- | --- | --- | --- | --- |
| <a id="scf-123"></a>[SCF-123](epics/e08.md#scf-123) | Maintain releases and respond to defects or rights requests | E08 | P2 | S | SCF-122, SCF-119 (SCF-112 only for updater releases) |

## Non pianificate — training sospeso e Safari escluso

Decisione del proprietario del 12 novembre: training condizionale rimosso dal
percorso attuale. Conserviamo ID, esperimenti e dipendenze; non è lavoro completato.
Un'eventuale ripresa richiederà un problema documentato e un nuovo piano.
Il 13 novembre il proprietario esclude inoltre Safari dal perimetro previsto:
conserviamo preflight e ID, senza dichiarare un port o una distribuzione completati.

| ID | User story / scope record | Epic | Priority | Size | Dependencies |
| --- | --- | --- | --- | --- | --- |
| <a id="scf-031"></a>[SCF-031](epics/e05.md#scf-031) | Complete bounded Magic training and comparison | E05 | P1 | L/refine | SCF-097, SCF-098 |
| <a id="scf-096"></a>[SCF-096](epics/e05.md#scf-096) | Fine-tune the detector when localization errors justify it | E05 | P1 | M | SCF-030, SCF-093, SCF-094 |
| <a id="scf-098"></a>[SCF-098](epics/e05.md#scf-098) | Compare the frozen candidate to the unchanged baseline | E05 | P1 | M | SCF-097, SCF-084, SCF-088 |
| <a id="scf-128"></a>[SCF-128](epics/e09.md#scf-128) | Prove Safari capture runtime and packaging feasibility | E09 | P2 | M | SCF-065, SCF-040 |
| <a id="scf-129"></a>[SCF-129](epics/e09.md#scf-129) | Port and package the proven Safari companion | E09 | P2 | M | SCF-128, SCF-041 |
| <a id="scf-130"></a>[SCF-130](epics/e09.md#scf-130) | Validate Safari tabletop behavior and distribution requirements | E09 | P2 | M | SCF-129, SCF-116 |

<details>
<summary>Storico delle decisioni ed evidenze precedenti al riordino</summary>

Le note seguenti conservano la cronologia. Diciture come “corrente”, vecchi
conteggi, richieste di review e sequenze precedenti valgono alla data indicata;
non prevalgono sulle tabelle e sull'ordine operativo aggiornati sopra.

## Direzione corrente — 2 novembre 2026

Seguito corrente: il proprietario mantiene 105/108 in progress e accetta la
conclusione di 120/121 dopo gli ultimi controlli. Footer e build verificati:
[consegna e chiusura condizionata soddisfatta](release-footer-closure-20261102.md).
121 usa 088/118/120 nel percorso funzionale approvato; 105/041 restano aperte
come prove più ampie, senza accettazione inventata. 050 successivamente accettata dal proprietario, 051
preparazione del rilascio; nessuna distribuzione o pubblicazione autorizzata.
La direzione precedente sotto resta storica dove richiede ancora 120 aperta.

Rapidità accettata per la v1; Arena esclusa dai requisiti del prodotto, senza un seguito obbligatorio. SCF-105/108/120 restano aperte per le
prove del proprietario (108: MTGO/Endstep). Il proprietario autorizza tutte le
attività eseguibili sul Mac: 065, 124 e 125 ora accettate nei rispettivi ambiti
consegnati. La prova Firefox è tecnica e separata dal port Magic 126; nessuna
chiusura dei contenitori tabletop o autorizzazione di distribuzione implicita. La parte tecnica di SCF-118 non dipende
più dalla chiusura manuale della 105: separazione richiesta dal proprietario,
senza rinunciare a Stop, freschezza, sicurezza o evidenza sui browser dichiarati.
SCF-110 torna nel backlog: profilazione rinviata, non dichiarata completata.
Il proprietario autorizza ora la chiusura delle consegne complete: SCF-118 e
SCF-145 sono accettate dopo verifica delle evidenze, nei rispettivi ambiti privati.
SCF-118 conserva la matrice delimitata e la correzione del popup scaduto;
[Prove browser aggiornate](browser-fixes-20261102.md): Edge ha superato avvio,
anteprime locali, Stop e hover YouTube confermato dal proprietario. Firefox ha
completato la prova sintetica ONNX/WASM/sidebar, puntatore e cleanup ed è stato
rimosso. Windows resta da verificare, Safari da provare/portare; il prodotto Magic
Firefox non è ancora disponibile. Le due consegne Mac sono accettate il 2 novembre.
Il proprietario dispone di un PC Windows: [checklist privata pronta](../../runbooks/scryframe/windows-smoke-test.md).
[Misura packaging Firefox](browser-packaging-review-20261101.md) completata come
preparazione, senza chiusura anticipata di 125/127/131.
Nessuna nuova compatibilità o pubblicazione è implicita. [Piano dettagliato del prossimo lotto](next-release-increment-20261101.md).
[Matrice e correzioni 118](browser-regression-20261101.md).
[Contenitori e preparazione 121/051/122](release-gates-preparation-20261101.md):
nessuna esecuzione del test finale, accettazione dei genitori o pubblicazione.


## Incremento Pauper e reattività — 2026-10-30

**Stato corrente: 71 Done, 3 In Progress, 0 In Review, 23 Backlog.**

2 novembre: approvato il gate funzionale della prima beta per SCF-121, senza
claim numerici di accuratezza; valutazione indipendente prima di tali claim in
SCF-123. 121 e dossier 051 avviati in preparazione, mantenendo dipendenze di
chiusura e manuali 105/108/120 aperte. [Ambito, evidenze e passi mancanti](release-functional-gate-20261102.md).
Nessuna distribuzione o pubblicazione; 122 conserva l'invio reale allo store.
Il proprietario autorizza il lotto Pauper, prova build e ottimizzazione della latenza.
SCF-145 parte dal delta Pauper, manifest/budget accettati esplicitamente.
[Completamento del 31 ottobre](pauper-bank-20261030.md): acquisizione ripresa dopo
la disattivazione della VPN, banco completo verificato e artwork eliminati.
[Pauper integrato](pauper-integration-20261031.md): selettore, release, immagine,
pin e Stop verificati in Chrome/Brave. Il proprietario conferma il 31 ottobre che
la rapidità a 120 ms/cache è accettabile per la v1; restano da misurare le altre
parti di SCF-110. Richiede tutti i sette formati prima di chiudere SCF-145,
senza scorporo: [inventari e budget dei sei restanti](remaining-formats-20261031.md).
Il proprietario successivamente approva manifest e budget dei sei formati:
17.893 input, 3 GiB immagini, 8 GiB temporanei/riserva e quattro ore cumulative,
con pulizia dopo verifica. Ora i sei banchi sono completi, le immagini eliminate e
la build privata a dieci pool ha passato 12 prove locali Chrome QA/Brave.
[Consegna e limiti dei formati](remaining-formats-20261031.md): SCF-145 è
accettata nel perimetro privato. Nessun training o pubblicazione.

### Revisione e criteri residui delle sei storie del lotto — 1 novembre

| Storia | Consegnato | Cosa manca per chiudere |
| --- | --- | --- |
| SCF-145 | Tutte le sette pool aggiuntive integrate; banchi, confronto, 12 prove locali e pulizia completati | Accettata; limite dei falsi match Premodern su carte fuori pool conservato |
| SCF-110 | Timer/cache, misure del coordinamento e caricamento worker; rapidità v1 accettata dal proprietario | Profilo delle fasi, hover→immagine e memoria rinviati nel backlog; non blocca la v1 |
| SCF-108 | Recupero locale MTGO/borderless/Endstep; controllo di regressione invariato | Esito digitale reale MTGO/Endstep; Arena esclusa dai requisiti e fallback artwork non promosso |
| SCF-105 | Pipeline e fixture locali reali; evidenze precedenti conservate | Completare le celle tabletop/live/VOD della checklist sui player reali |
| SCF-118 | Test deterministici, dieci pool, prove locali in Chrome QA/Brave | Accettata con skip espliciti; nessuna certificazione Windows o riconoscimento universale |
| SCF-120 | Feedback del proprietario e miglioramento della reattività accettato | Consolidare l'esito della prova tabletop; nessun test di amici o permesso di condivisione inventato |

Nessuna storia parziale viene chiusa solo per ridurre il conteggio. Non occorre
ripetere i controlli già validi delle parti rimaste invariate.
SCF-110 anticipa il solo incremento di reattività rispetto alla chiusura SCF-041; le altre dipendenze e i
criteri restano validi. [Consegna, misure e limiti](pauper-and-latency-20261030.md).
Build aggiornata e Reload Chrome/Brave confermati; nessuna nuova accettazione Done.

## Lotto prove utenti — 2026-10-28

Segnalazione Twitch live: [fix del puntamento](twitch-live-fix-20261028.md),
208 test passati; Reload Chrome/Brave completati, acquisizione/contorni verificati
su live Arena ma nessuna nuova identità corretta confermata. Il proprietario
segnala ancora anteprima vuota: bug complessivo aperto. Nessun cambio di stato.

**Stato al 29 ottobre: 63 Done, 4 In Progress, 0 In Review, 30 Backlog.**
[Seguito prioritario Twitch: reset cosmetici corretti, prova live ancora aperta](twitch-player-reset-20261029.md).
[Pilota geometrico completato](artwork-geometry-results-20261029.md): riscontri
utili ma nessuna promozione del fallback; immagini eliminate, Reload Brave concluso.
Nessun cambio di stato per SCF-108/118.
Avvio del lotto: 60 Done, 3 In Progress, 34 Backlog; SCF-106/119 poi consegnate in review. Le sezioni
operative sotto sono canoniche; i conteggi datati precedenti sono storico.
Review del diff e SCF-106 sono a carico dell'assistente; SCF-119 usa email e
GitHub Issues. Nessun cambiamento implicito alle soglie o autorizzazione allo store.
[Checklist unica e ripartizione tecnica](viewer-checklist-20261028.md).
Il supporto pubblico e i limiti sono nella [guida](../../../products/scryframe/SUPPORT.md).

## Chiusura consegne verificate — 2026-10-27

**Stato al 27 ottobre: 57 Done, 40 Backlog; nessuna In Progress o In Review.**

In esecuzione dell'autorizzazione condizionata del proprietario «Procedi con le 4
aperte, chiudendo quelle che possono essere chiuse», verificati gli ambiti e le
prove effettive: SCF-078/107/109 passano a Done. Questa accettazione delegata
riguarda rispettivamente metadata refresh mensile/manuale, confronto e installazione
privata del banco completo, mapping/controlli delle anteprime fisiche; non certifica
accuratezza finale, aggiornamento automatico degli embedding, tutte le bifacciali
in gameplay o la nuova build multi-formato su Brave. Il suo gate resta SCF-144.
SCF-088/100 restano In Progress; il nuovo hover ha prove sorgente e Chrome ma non
chiude i criteri spaziali né la futura validazione cross-browser.

Ultima verifica SCF-144: [V9, avvio e tre formati in Chrome](popup-startup-recovery-20261027.md).
192 test dell'estensione passati; V9 ora installata/verificata anche in Brave.
La precedente V8 rifiutava l'avvio Standard e non viene promossa. In base alla
medesima autorizzazione condizionata a chiudere le consegne verificate, SCF-144
passa a Done per le tre pool private, avvio/Stop, preferenza, immagini e flip.
La pulizia delle vecchie installazioni richiesta successivamente è completata
in Brave e Chrome; non certifica accuratezza tabletop o release.

## Aggiornamento operativo — 2026-10-26

Il proprietario richiede Modern/Standard/Pioneer nella v1, refresh mensile/manuale
e pulizia dei residui rigenerabili. [Evidenze e limiti](maintenance-formats-20261026.md).
SCF-078 In Review: coordinatore, test e trigger macOS verificati, refresh manuale
live passato (7 aggiunti/21 modificati/1 rimosso; 60.182 riferimenti). Nessuna
promozione automatica. SCF-144 mantiene il proprio gate nativo e ora include le tre pool.
[Primo incremento SCF-144](format-pools-20261026.md): pool, release e packaging
verificabili; popup e binding di sessione implementati, 176 test passati. Avvio,
Stop e memoria formato verificati in Chrome/Brave; riconoscimento Standard
osservato in Chrome, Pioneer verificato su video sintetico di Reflection nei due
browser, senza validazione tabletop del formato. SCF-144 resta aperta per i
criteri residui; [soglie e prossimo confronto](search-parameters-20261026.md).
SCF-107 In Review dopo prove Brave e
promozione privata 0,70 autorizzata in Chrome/Brave; controllo da 500 preservato.
SCF-109 In Review dopo riconoscimento reale e flip/pin/Stop in Chrome/Brave su
video sintetico di riferimento; fronte Saga non identificato, nessun claim
tabletop. SCF-144 ora ha anche data catalogo/nota bandita nella v5 non installata:
177 test estensione e 503 test repository passati, 10 skip. Nessun nuovo Done
o rilascio pubblico.

## Piano operativo corrente — 2026-10-25

Il [piano beta autorizzato](implementation-plan-beta-20261025.md) governa i prossimi
incrementi. SCF-142 è accettata; l'acquisizione approvata SCF-143 ha prodotto il
banco completo verificato e ripulito, accettato dal proprietario. SCF-144 aggiunge formato/Avvia
senza cattura anticipata.
Modern completo include bandite, varianti inglesi, facce e token collegati.
Training e SCF-098 sono condizionali alla promozione di un nuovo candidato:
SCF-120 può usare la baseline originale accettata. Nessuna nuova acquisizione o
pubblicazione implicita. Le note datate precedenti restano evidenza storica.
SCF-101/104 Done si riferiscono al percorso runtime già accettato di SCF-100;
non certificano i successivi contorni/pile dell'intera storia.

## Accettazione delle consegne e priorità v1 — 2026-10-25

Il proprietario autorizza la chiusura delle consegne In Review ritenute complete.
[Revisione e ambiti accettati](owner-review-v1-focus-20261025.md):
SCF-030/064/089/090/091/092/093/094/095/097/141 passano a Done.
Il candidato Magic resta respinto: chiusura dell'esperimento, non promozione.
SCF-088/100 rimangono In Progress; nessuna soglia o dipendenza cambiata.
Priorità alla v1 utile, senza pretendere perfezione sui casi difficili; SCF-137
resta proposta da spiegare/decidere, non implementazione autorizzata.
I riferimenti alle undici review pendenti nelle note datate successive sono storici
rispetto a questa accettazione. La tabella degli stati è l'autorità corrente.

## Technical completion and route decision — 2026-10-22

The owner's instruction to verify, finish and close these technical stories is
conditional acceptance of the verified bounded outcomes. The eight review stories,
four active stories and capture aggregate SCF-040 are now closed against
[the completion evidence](technical-completion-20261022.md). The earlier status audit
remains historical. No final-test, reliable recognition or public release is implied.

SCF-084 depends on SCF-082 for its frozen **development-only tooling** route. SCF-083
continues to gate training and final evaluation; it is not marked Done. Browser
integration may use the verified baseline before final accuracy certification.
SCF-067/072/074 unavailable native denial/device-failure flows are retired as
not-applicable on these browsers, not passed; their automated failure gates remain.
SCF-071's session-wide overlay lock is superseded by the browser-owned side panel.

## Esecuzione fondazione training — 2026-10-24

Il proprietario ha autorizzato il piano pilota completo entro i budget proposti.
[Ambiente, CPU/MPS e recupero](training-foundation-20261024.md) sono consegnati
per revisione; [SCF-093 è consegnata](training-data-20261024.md) e SCF-095
è ora [concluso con candidato respinto](training-pilot-results-20261024.md).
SCF-095/097 sono consegnate per revisione, con modello installato invariato. Nessun nuovo Done,
nessuna accettazione implicita di SCF-064/141 e nessuna promozione del modello.

SCF-088 prosegue con [dodici frame rivisti e 117 punti separati](development-annotation-review-20261024.md).
L'export è parziale e di sviluppo; identità fisiche irrisolte e calibrazione restano
aperte. Nessuna transizione di stato deriva da questa nuova evidenza.

La [revisione temporale successiva](context-review-results-20261024.md) aggiunge
sei identità sostenute dalla fonte e confronta tutti i bracci globali su 106/117
punti: ogni alternativa perde un corretto del controllo originale. Nessuna soglia
installata. Il [nuovo lotto di contesto](context-data-increment-20261024.md) è stato
approvato e [acquisito con revisione separata](context-data-results-20261025.md):
80 frame verificati, 16 nuovi punti nominati, nessuna transizione di stato.

Il [seguito sui nomi mostrati](calibration-source-followup-20261025.md) completa la
revisione dei nove Unknown visualizzati; prima inferenza sugli 80 frame esistenti
con 160 punti negativi preannotati, nessun nome mostrato. SCF-088/100 restano aperte;
nessun nuovo Done o aggiornamento dei modelli/soglie.

Il [confronto ampliato del pilota](pilot-expanded-audit-20261025.md) mantiene
il candidato respinto sui 117 punti V12 e aggiunge 158 negativi dorsi/playmat
senza nomi mostrati. La coda delle 43 leggibilità mancanti è preparata, non
etichettata; accettazioni e stati non cambiano.

La [revisione successiva della leggibilità](readability-review-20261025.md) completa
i 43 giudizi fisici e i cinque broadcast: nessun null fra gli 81 punti faccia,
sette maybe e sei no preservati. L'audit distingue 105 facce ignorate da 159 regioni
ignorate totali. Nessuna soglia promossa, accettazione o transizione di stato.

La [misura del worker Chrome](worker-browser-measurement-20261025.md) aggiunge
tempi effettivi del componente; Brave rinviato per attività dell'utente, senza
fallimento di compatibilità dichiarato. La [scelta manuale live proposta](live-overlap-choice-proposal-20261025.md)
non è implementata e non cambia stato/dipendenze di SCF-137 o SCF-100.

La [proposta di protocollo SCF-088](calibration-protocol-proposal-20261025.md)
prepara controllo/candidato validi per il reader upstream e i tradeoff da accettare.
Soglie installate e partizioni riservate restano immutate; nessuna transizione di stato.

## Pianificazione del prossimo incremento — 2026-10-24

Il [piano dati e training pilota](training-pilot-plan-20261024.md) dettaglia
SCF-089–098 e le annotazioni SCF-088. Nessuno stato o dipendenza cambia con
questa consegna; installazioni, acquisizioni e training mantengono gate separati.

## Ready for Discussion

None.

The owner accepted SCF-011/075/076 and authorized the next ordered batch on
2026-10-22. The pilot follows
the owner-selected uncapped Modern-only metadata route. Local acquisition and
isolated inference setup do not authorize publication. The next ordered image/model
and private evaluation work is now authorized, subject to its documented rights and
resource gates.


### Accettazione esplicita SCF-088 — 2026-10-27

Il proprietario approva: «Approvo la chiusura della calibrazione privata;
validazione pubblica in SCF-121». SCF-088 passa a Done con tau 0,70, margine
0,05, modelli originali e rotation retry invariati. Il benchmark e i suoi limiti
restano conservati: non certificano il 95% pubblico o tutti i formati.
SCF-121 mantiene il congelamento dei criteri pubblici e la valutazione quantitativa
prima della pubblicazione; SCF-100 resta aperta per il proprio ambito tecnico.
Vedi [decisione e confronto](threshold-comparison-20261027.md) e
[inventario dei parametri](parameter-inventory-20261027.md).

### SCF-100 accettata e V10 promossa localmente — 2026-10-27

Il proprietario richiede la chiusura e la versione 1.0.0, poi autorizza esplicitamente
le verifiche/promozione locale. [Consegna effettiva](v10-private-closure-20261027.md):
196 test e strict build passati, 69 file verificati; Chrome/Brave mostrano due
identità, astengono nelle pile ambigue, riconoscono sotto segnalino, commutano
contorni e terminano la cattura con Stop. SCF-100 passa a Done nel perimetro
privato concordato; limiti del detector, intermittenza e retro delle pile conservati.
La sola 1.0.0 è installata nei due browser; V9 conservata fuori browser per rollback.
Nessuna pubblicazione, compatibilità Firefox/Safari/Windows o accuratezza finale
è implicata. I gate pubblici e i port restano nelle rispettive storie aperte.

## Ready for Approval

None.


## Annotazioni precedenti sulle attività in corso



Il proprietario avvia SCF-105/118/120 il 28 ottobre 2026: prove personali,
regressione tecnica e preparazione della beta procedono insieme. Le dipendenze
di chiusura restano valide; SCF-120 non autorizza ancora a condividere pesi/banchi.
SCF-108 viene anticipata dal proprietario per il recupero locale MTGO e il pilota
artwork approvato: [diagnosi, correzione ed esperimento](recognition-recovery-20261029.md).
SCF-041 resta una dipendenza di chiusura; questo incremento non certifica il dominio
digitale né chiude SCF-108/110.

Historical evidence below is superseded by the explicit closure record.

Latest evidence: [two-reference temporal comparison](calibration-pilot-20261023.md).
Historical comparison: the separate 66 bank was not deployed. Current scope and
acceptance are recorded below; SCF-100 subsequently closed under the private scope recorded below.

Owner requested overfitting controls. [Whole-workload evidence](broad-development-check-20261023.md)
now checks all 106 existing points; broaden truth before further card-specific
experiments. States remain unchanged.

[Broader verified labels and retry-aware grid](broad-labels-thresholds-20261023.md)
now cover 26 named face points across 17 identities; unknown truth remains explicit.
Owner approved the separate [direct-video extension proof](outline-source-proof-20261023.md)
for SCF-100. This does not complete production outlines or authorize deployment.


## Evidence links storici — 2026-10-22

[Technical completion](technical-completion-20261022.md) records closure of the
previous review/active batch. [Runtime delivery](runtime-delivery-20261022.md)
records SCF-099's current review evidence. The earlier [status audit](status-audit-20261022.md)
is a historical pre-completion snapshot, not the current queue. All current task
states are in the tables above. The bank remains 64 rows, and geometric recovery
remains offline; initialization is not live hovered-card recognition.

## Historical scope and acceptance notes

The original IDs SCF-000/010/011/012/020/030/031/040/041/050/051/060 are retained.
SCF-020/030/031/040/041/050/060 are aggregate review records with independently
reviewable child stories. The earlier M4-labelled SCF-040 capture proof now runs
before model training, as explicitly selected by the owner. M1–M6 retain their
original outcomes; they are no longer a mandatory serial chain.

Original M0 delivery evidence is retained in [validation](validation.md). The new
SCF-061 planning delivery was originally reviewed independently; accepting it did not accept
M0, ADR 0004, any runtime milestone or a publication request. No additional browser,
model, dataset or performance evidence is created by planning stories.

Historical expanded-development checkpoint (2026-10-22, before technical completion):
SCF-082/084/086 were still In Progress at that point.
Twelve additional Ghent frames and 106 blind point labels were processed through
unchanged models and the 62-entry bank. Actual all-point accounting now exists;
unknown displayed truth remains explicit, not a precision claim. No independent
split, exhaustive box coverage or sufficient named physical cohort is claimed.
Next strengthen physical-card truth, then review split/calibration prerequisites.
See E04 and the tabletop-pilot runbook for evidence and per-slice outcomes.

## Owner acceptance and current execution — 2026-10-22

The owner explicitly requested closing accepted work and then approved the balanced
batch. SCF-099 is accepted as Done for private model initialization only; live
recognition remains future work. The five-dot browser icon was also approved:
16/32/48/128 px transparent assets, normal/private packaging and 82 extension tests
passed. The installed private build was refreshed: Chrome shows the icon; Brave visual
refresh remains unverified (cached S placeholder), with packaged assets checked.

The approved batch is SCF-087, SCF-103 and SCF-083, delivered separately. It does
not authorize training, publication, mass reference downloads or test-set access.
Review evidence: [recognition decision](recognition-decision-20261022.md),
[runtime recovery](runtime-recovery-20261022.md) and
[partition delivery](partition-delivery-20261022.md). New deliveries require
owner acceptance before moving In Review to Done.

SCF-083 freezes development/reserved assignments with empty train/final-test files;
it does not certify independent final-test material. SCF-088 remains Backlog:
twelve displayed identities and 34 physical-face point identities are unknown;
selected points cannot establish a false-tooltip rate per minute. No threshold
change or SCF-100 dependency waiver follows from this batch. SCF-103's failure and
fallback scope is reviewable; native cold/warm timings and memory soak remain
unmeasured and are explicitly retained in its delivery record.

[Balanced batch verification and review limits](balanced-batch-20261022.md).

## Owner acceptance of balanced batch and panel polish — 2026-10-22

The owner explicitly requested moving the reviewed work to Done. SCF-087,
SCF-103 and SCF-083 are accepted against their linked bounded deliveries. This
accepts the unchanged-model/conservative-overlap route, failure recovery checks
and development/reserved partition freeze. It does not certify source independence,
calibrated accuracy or a usable final-test partition. Their recorded gaps remain.
The subsequent logo/panel/badge polish is also accepted as delivered (89 extension
tests; native Chrome check). Brave reload/visual refresh remains unverified.

Next priority is the existing recognition path: SCF-088 development evidence and
operating-point review, then SCF-100, SCF-101/102/137, SCF-104 and the local viewing
check in SCF-105. This priority note plans the next batch; it does not authorize
training, mass downloads, reserved-source access or waive dependencies. Numeric
backlog size includes parent scope records, conditional training, future desktop
ports, release operations and Strixia integration; it is not a count of equally
sized features required before the first useful private recognition build.

## Approved private live-recognition experiment — 2026-10-22

After an Italian explanation of the calibration/integration sequencing problem,
the owner explicitly approved the private experimental route. SCF-100 may connect
live hover using unchanged original thresholds before SCF-088 is complete.
SCF-088 remains open for calibration/release criteria; no accuracy certification
or final-test access follows. SCF-101 is authorized for the experimental companion.
Keep ambiguity/expiry, explicit experimental UI and no automatic artwork requests.
Full SCF-100 outline/stack recovery criteria are not silently completed by this slice.


### Private live increment evidence — 2026-10-22

[Delivery](live-recognition-20261022.md): SCF-101 is reviewable for safe details in
the approved experimental route. SCF-100 retains unfinished outline/stack-boundary
scope; SCF-088 retains missing calibration evidence. No story moves to Done here.
No reserved footage, training, new reference acquisition, publication or host grants.


### Conditional owner closure and continuation — 2026-10-22

The owner is leaving and explicitly authorizes closing fully verified deliveries
and proceeding with the next bounded stories. SCF-101 passed the repeat 103-test
check and is conditionally accepted as Done for the private route. SCF-100/088
remain unfinished; no silent closure of outlines/calibration. Next authorized work
is SCF-104 lifecycle verification and SCF-102 real preview pin/dismiss/control UX,
then preparation of player checks. Existing permission/data/publication limits hold.


### Verified controls/lifecycle continuation — 2026-10-23

The owner's conditional acceptance closes SCF-104 after the integrated lifecycle
checks: 120 extension tests pass, including actual offscreen+host interruption,
restart, expiry and resource cleanup with deterministic worker replies. Native
real-model sessions stopped/restarted cleanly. SCF-102 remains In Progress:
pin/unpin/Escape/pause and fixed-footer UX are implemented and native core
Chrome/Brave checks passed. Outline controls and complete accessibility checks
remain explicit unfinished scope.
See [controls delivery](controls-lifecycle-20261023.md). No outline, calibration
or release gate is silently waived.

### Image-first continuation — 2026-10-23

The owner requested full automatic Scryfall art, compact icon controls and removal
of visible diagnostic/privacy clutter. See [current delivery](image-first-20261023.md) for implementation,
125 extension checks, full workspace results, actual Chrome image evidence and the
identity-transform correction reproduced on Twitch. SCF-088/100/102 remain open
for the named unmet criteria; no partial story is promoted to Done.

Owner follow-up UI is implemented in the same delivery record: one header row with
pin, pause/resume, Stop and close; no info button; tooltips and accessible labels;
private extension renamed Scryframe. Native Chrome confirms close stops capture
before closing the whole panel. This is SCF-102 progress, not completion of its
remaining outline/accessibility/Brave acceptance criteria.

### Closure order and outline ownership — owner approved 2026-10-23

Execute SCF-102 controls/accessibility checks, then SCF-088 development truth and
calibration, then SCF-100 safe outlines/spatial reliability. The owner explicitly
approved moving the future outline visibility control from SCF-102 into SCF-100;
that requirement is retained there. See [bounded closure steps](closure-plan-20261023.md).
No story is marked Done merely by separating this dependency.

SCF-102 closure (2026-10-23): owner conditional closure authorization applies after
native Chrome/Brave checks and the owner's explicit confirmation that VoiceOver
announced the pin control clearly. Future outline controls were explicitly moved
to SCF-100 by owner approval. This closes the private preview/control scope, not
calibration, safe outlines, all stacks or public-release accessibility certification.
See image-first-20261023.md for evidence and limitations.


### Approved implementation order — 2026-10-23

The owner approved the [ordered implementation plan](implementation-plan-20261023.md):
SCF-100 direct video without outlines first, then safe outlines/geometry, representative
500-identity Modern catalog, SCF-088 calibration, verified initialization/Mac preflight
and the required recognizer experiment before broad beta. SCF-120 now explicitly
depends on that experiment/export/comparison; model promotion remains conditional,
and detector training remains evidence-driven. Subsequent Standard/Pioneer expansion
and publication keep their separate gates. No acquisition/training authorization
is inferred. SCF-088/100 stay In Progress; no partial story closes.

Increment A has [implementation and verification evidence](direct-video-runtime-20261023.md).
It does not deliver safe outlines or complete SCF-100.


Owner follow-up (2026-10-23): SCF-078 now explicitly includes a monthly database
refresh plus an on-demand new-set trigger. This is backlog scope, not a running
automation. Atomic compatible catalog/bank promotion and rollback remain SCF-112.


SCF-100 now has an [initial outline integration](outlines-runtime-20261023.md),
including a compact toggle and session-latched source-loss safety. Chrome fixture
evidence is delivered; remaining matrix/stack work keeps the story In Progress.
No partial story was moved to Done.


SCF-100 native Brave follow-up now has actual direct-outline, control, source-loss
and cleanup evidence in the same delivery record. This clears that initial browser
check; SCF-100 remains In Progress for geometry, continuity and visible-stack work.


Aggiornamento SCF-100, 2026-10-23: [geometria nativa e Stop](outlines-geometry-20261023.md)
con casi Chrome/Brave effettivi e correzione sessione del pannello. Stato invariato
In Progress: pile, continuità dinamica e ulteriori geometrie/letture transitorie
non sono completate. Nessun altro stato modificato.


Owner direction, 2026-10-23: outline interruptions/latency optimization are deferred
to [SCF-110](epics/e07.md#scf-110), without blocking the private prototype or
SCF-100 on performance polish. Existing measurements and unresolved causes remain
recorded; no claim of a fixed interruption defect. Freshness, safe source handling
and Stop remain current requirements. Next priority is useful spatial selection,
then the approved 66-bank promotion and representative Modern catalog preparation.
No story state, dependency or publication gate changes.


Owner priority correction, 2026-10-23: skip the intermediate installation of the
66-reference diagnostic bank. Prepare the representative approximately 500-identity
Modern generation directly; retain 64 as unchanged control and 66 as completed
comparison evidence only. This supersedes the previous 66-promotion next-step note.
Freeze selection and acquisition budget before new images; no mass download or
accuracy claim follows from this prioritization. States/dependencies unchanged.


Owner-approved Modern-500 increment (2026-10-23): SCF-139 begins with official
MTGO metadata only; SCF-140 awaits acceptance of the concrete selection/budget;
SCF-141 awaits a verified bank and paired comparison. No artwork acquisition,
training or 66-bank installation follows from creating these records. SCF-107
remains the broader expansion parent; its future MVP dependency does not block
the bounded initial catalog. No existing story is reopened or marked Done.


SCF-139 delivered for owner review: [frozen Modern-500 selection](modern500-selection-20261023.md).
37 official events, 1,154 published lists, 450/50 unique identity cohorts and
byte-identical regeneration. No artwork downloaded or new bank installed.
SCF-140 remains Backlog until concrete selection/budget acceptance.

Owner acceptance (2026-10-24): SCF-139 is Done. The owner approved the frozen
500-identity selection and SCF-140 acquisition: 128 MiB total, 3 MiB/image,
2 GiB free reserve; delete image originals/derivatives after verified bank work.
SCF-140 is In Progress; no SCF-141 installation or distribution approval is implied.

SCF-140 delivered for review: [verified Modern-500 bank and cleanup](modern500-bank-20261024.md).
Exactly 500 references/identities, unchanged baseline recognizer, consumer checks
passed, 500 images deleted. SCF-141 remains Backlog; browser still uses 64.

Owner conditional acceptance/continuation (2026-10-24): recheck SCF-140 hashes,
500 identities/details and image cleanup; all passed. SCF-140 is Done under
the owner's instruction to proceed if verified. SCF-141 is authorized/In Progress:
paired unchanged benchmark, then promotion only if no unexplained significant
regression, sealed private build/rollback and focused Chrome/Brave checks.

SCF-141 is In Review: [500-bank comparison/private installation](modern500-browser-20261024.md),
with unchanged security/thresholds, sealed rollback and actual multi-card browser
evidence. SCF-064 is In Review after [public checkpoint/source verification](checkpoint-availability-20261024.md).
SCF-088 reviewed all eight unresolved displayed targets and disputed boundary:
no guessed labels added; clearer source truth is still required. SCF-110 retains
Blood Moon stability and navigation/restart observations without claiming a fix.


## Accettazione inventario completo — 2026-10-25

Il proprietario accetta SCF-142 e autorizza SCF-143: 60.176 riferimenti candidati,
limite 61.000, 8 GiB totali/3 MiB per immagine, 16 GiB temporanei, 8 GiB liberi,
48 ore cumulative massime; eliminazione immagini dopo verifica. L'approvazione
è vincolata a manifest/proposta con hash nella ricerca esterna. Le 48 ore sono
un tetto, non un'attesa imposta: misurare e correggere il trasporto lento prima
del lotto completo. [Inventario e verifica](complete-modern-inventory-20261025.md).
Alla registrazione dell'approvazione: SCF-142 Done, SCF-143 In Progress.
Nessuna installazione del nuovo banco o
pubblicazione segue automaticamente dall'acquisizione privata.

SCF-143: [riuso HTTPS misurato e verificato](complete-modern-transfer-20261025.md).
Il consumer aggiornato acquisisce/decodifica 32 riferimenti in1,892s con4 worker;
immagini temporanee eliminate. In questa prima prova il lotto completo non era ancora
avviato; checkpoint, budget cumulativo e builder erano ancora da completare.

SCF-143: acquisizione completa verificata60.176/60.176,5,890GiB in58,62min;
[esito e verifiche](complete-modern-transfer-20261025.md#acquisizione-completa-verificata).
L'osservazione precedente aveva ancora calcolo e pulizia pendenti. Esito finale:
60.176 vettori validi, 23.376 identità logiche, 500 righe originali identiche e
zero artwork residui nei due percorsi del job. SCF-143 passa a In Review;
nessuna installazione del nuovo banco o chiusura automatica.

## Accettazione SCF-143 e avvio SCF-107 — 2026-10-25

Il proprietario conferma «Accetto SCF-143, prosegui con SCF-107». SCF-143 Done;
SCF-107 In Progress: confronto 500/completo con stessi modelli e soglie, limiti
asset finiti, build privata coerente e rollback, prove Chrome/Brave. Nessuna
nuova acquisizione di artwork, training o pubblicazione.


## Confronto SCF-107 — 2026-10-25

[Confronto completo e build private](complete-modern-comparison-20261025.md):
500/completo a soglie invariate, più candidato globale 0,70 separato.
Il completo 0,62 introduce falsi nomi sul playmat; 0,70 li elimina nel campione
negativo conservando i 58 corretti revisionati. Unknown e un errore storico restano.
Build coerente 0,70 verificata; controllo installato da 500 invariato.
SCF-107 resta In Progress per prove native e promozione privata; nessun nuovo Done.


Il proprietario approva il candidato privato completo 0,70 («Approvo il candidato
privato a 0,70»), subordinato alle ultime prove Chrome/Brave e conservando il
controllo da 500 per il ripristino. Non è accettazione finale di SCF-107 né
autorizzazione alla pubblicazione. Build candidata: `2b42ed326543567a`.


## Seguito SCF-107 — 2026-10-26

Worker completo 0,70 verificato in Chrome su tre identità e due risoluzioni;
[diagnosi e correzioni live](complete-modern-comparison-20261025.md#diagnosi-del-percorso-live--2026-10-26)
per aggiornamenti del puntatore e download immagine cancellati alla scadenza.
159 test estensione passati; nessuna nuova soglia, acquisizione, pubblicazione
oppure chiusura automatica. Prova nativa finale e promozione privata ancora aperte.


Verifica finale Chrome della build 0,70 eseguita: tre immagini reali, pin, link
Scryfall aperto e Stop con rimozione offscreen. 491 test repository passati/10
saltati, 159 test estensione, Ruff/mypy/build verdi. Brave: candidato corretto
caricato ma prova di cattura non avviata per cambio scheda; candidato ora spento,
controllo originale attivo. Promozione approvata ma ancora non eseguita; SCF-107
resta In Progress fino alla prova Brave. Nessun nuovo Done.


Riavvio Brave autorizzato eseguito: gestione estensioni ripristinata. Prova finale
interrotta da attività del proprietario; successivo ripristino esplicitamente
autorizzato e verificato: controllo 500 attivo, candidati completi spenti, nessuna
vista offscreen elencata. SCF-107 resta In Progress; promozione non eseguita.


## Anteprime di superfici fisiche — 2026-10-26

SCF-109 avviata sulle dipendenze già accettate SCF-143/012/101 mentre la verifica
nativa SCF-107 resta aperta. [Incremento offline e UI](physical-face-preview-20261026.md):
parent logico esplicito, faccia osservata preservata e comando per girare le vere
bifacciali. Nessuna modifica delle installazioni o accettazione automatica.

Revisione locale SCF-109 completata: nessun difetto bloccante individuato; aggiunta
prova del worker per preservare la faccia osservata e rifiutare URL del retro non
autorizzati. [Copertura e limiti](physical-face-review-20261026.md). Prove native
ancora aperte, nessun cambio di stato o delle build installate.

</details>
