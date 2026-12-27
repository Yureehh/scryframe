# Chrome Web Store — testo e cronologia della scheda

## Modifica del 23 novembre 2026 — data fuori dal popup

Il proprietario richiede di spostare la data del catalogo dal popup alla scheda
store. Rimossi etichetta e codice di presentazione dal popup; conservati i
controlli di provenienza e uniformità dello snapshot nel builder. La modifica
del popup richiede una nuova versione del pacchetto; la 1.0.3 già pubblicata
non viene modificata da un aggiornamento della sola descrizione.

Riga inserita dopo il paragrafo dei formati, senza cambiare i testi storici:

> Card catalog updated: November 12, 2026.

Data verificata nei dieci `preparation.json` della generazione distribuita.
Non sostituirla con la data di una semplice verifica dei metadati: deve descrivere
il catalogo effettivamente incluso nella release. Descrizione salvata e inviata
a Google il 23 novembre: osservato «Status: Pending review», con la nuova riga
presente nel testo. Pubblicazione automatica selezionata. Nessun nuovo ZIP
caricato: la rimozione del popup resta una modifica sorgente per il prossimo
pacchetto, non una modifica della 1.0.3 installata. Build strict e 264 test
estensione passati; `git diff --check` superato. Nessuna nuova prova nativa della
sessione completa o aggiornamento dei banchi eseguito.

## Aggiornamento corrente — 18 novembre 2026

Il proprietario autorizza la rifinitura della scheda. Aggiornati testo, due immagini
con UI reale e riquadri promozionali. Ricevuta di invio Google osservata; stato
Pending review. Nessun nuovo ZIP o modifica della versione 1.0.2. Trailer in attesa
della conferma del modulo YouTube, non caricato. [Rapporto e inventario](store-refresh-20261118.md).

### Descrizione inviata il 18 novembre

Read the cards while you watch.

Hover a Magic card in a gameplay video to see its full image beside the player, with a link to Scryfall. Scryframe is built for tabletop broadcasts, MTGO and Endstep videos and live streams, including supported players on YouTube and Twitch.

Pick the format you are watching, press Start and point at a visible card. Keep a preview pinned, open its Scryfall page, pause recognition or stop whenever you want. Card outlines are available where the video can be read directly.

Choose from Modern, Standard, Pioneer, Pauper, Legacy, Vintage, Commander, Historic, Premodern and Duel Commander. The catalogs use English reference images. Having a card or printing in the selected pool does not guarantee recognition.

Scryframe is free and needs no account. Recognition runs on your device using computer-vision models. There is no telemetry, and gameplay frames are not uploaded. Card previews load from Scryfall, which receives your IP address and the requested card.

This is a public beta. Small or obscured cards, overlaps, glare and unfamiliar artwork can be missed or left unidentified. Protected pages and some embedded players will not work. MTG Arena is not supported; for Arena streams, try the Untapped.gg overlay when enabled by the broadcaster.

Built on CardVision / RiftSight Vision by Raymond Yang (JuicyKaraageTCG), with Kenbunshoku as a browser implementation reference. Card data and previews come from Scryfall. Scryframe is independent and is not endorsed by Scryfall, Wizards of the Coast or the upstream authors.

Support and rights requests: yureefabbri@gmail.com
Optional support for Yureeh / Strixia: https://ko-fi.com/yureeh
All features stay free. Tips unlock no perks.

Scryframe is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.

## Cronologia precedente

## Descrizione aggiornata — 13 novembre 2026

Richiesta del proprietario: testo più naturale e centrato sull’uso. Descrizione
salvata e inviata a Google; osservata la ricevuta «Your extension was submitted
for review». Pubblicazione automatica selezionata; visibilità del nuovo testo
non ancora confermata. Nessun nuovo ZIP, versione o permesso. La 1.0.1 pubblicata
resta il pacchetto accettato; questo è un aggiornamento dei soli metadati.
La cronologia delle prove per browser/versione resta nei rapporti collegati.

### Verifica pubblica successiva — 13 novembre

Pagina pubblica ricaricata in Chrome, Overview espanso: rimane visibile il testo
precedente «Scryframe helps you identify…», non l'apertura nuova. La 1.0.1 resta
pubblicata; il nuovo copy non è ancora confermato pubblico. Nel dashboard osservati
«Status: Pending review» e il testo nuovo già salvato. Nessun invio duplicato,
nuovo ZIP o modifica della recensione. SCF-148 conserva l'attesa di propagazione/revisione.

### Testo inviato

Read the cards while you watch.

Scryframe helps you look up Magic cards in gameplay videos and live streams, including YouTube and Twitch. Pick a format, press Start and hover over a card. Its full image appears beside the video, with a link to Scryfall.

Keep a preview pinned while the game moves on. Pause recognition or stop at any time. Where supported, card outlines help you find a target. Tabletop, MTGO and Endstep videos are the main focus. MTG Arena isn't supported.

Scryframe is free and needs no account. Recognition runs locally using computer-vision models, with no telemetry or gameplay uploads. Card images load from Scryfall, which receives your IP address and the card requested.

This is a public beta. Small or obscured cards, overlaps and unfamiliar artwork can be missed or left unidentified. Protected pages and some embedded players won't work. Choose the matching format: having a card in the reference pool doesn't guarantee recognition.

Built on CardVision / RiftSight Vision by Raymond Yang (JuicyKaraageTCG), with Kenbunshoku as a browser implementation reference. Card data and previews come from Scryfall. Scryframe is independent and is not endorsed by Scryfall, Wizards of the Coast or the upstream authors.

Support and rights requests: yureefabbri@gmail.com
Optional support for Yureeh / Strixia: https://ko-fi.com/yureeh
All features stay free. Tips unlock no perks.

Scryframe is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.

### Recensioni

La [FAQ ufficiale Google](https://developer.chrome.com/docs/webstore/program-policies/spam-faq)
vieta recensioni/voti del proprio prodotto, anche tramite altri account o
persone affiliate. Nessuna recensione pubblicata dall’agente. Feedback e
recensioni di utenti indipendenti devono restare spontanei e senza incentivi.

## Bozza e preparazione originarie del 2 novembre (storico)


**Aggiornamento corrente:** [SCF-051 accettata, privacy pubblicata e ZIP caricato](store-submission-20261102.md). Bozza creata: testi, icona, due immagini, privacy e istruzioni salvati; certificazioni finali pendenti, nessun invio/pubblicazione dell’estensione. Le note preparatorie sotto restano storiche.

Preparazione SCF-122, nessun invio. [Freeze aggiornato e decisioni del proprietario](release-footer-closure-20261102.md). [Pacchetto, criteri e gate](release-functional-gate-20261102.md).
Seguito corrente: candidata con Credits e avviso ufficiale,
`release-notices-20261102-v1/scryframe-1.0.0-review.zip`, SHA-256
`277325058606a4b35f00e043eaa5a853cf84a258edcd18a72800fb9e92a3c62f`.
Handoff privato completo dei testi e dell'icona nella sottocartella store-handoff;
nessuna pubblicazione, screenshot privato o aggiornamento browser implicito.
Testi inglesi coerenti con l'interfaccia attuale. Pubblico e ricercabile, gratuito.

## Scheda proposta

**Name:** Scryframe

**Short description:** Identify Magic cards in gameplay videos and live streams. Local recognition, full-card previews and Scryfall links.

**Detailed description:**

Scryframe helps you identify Magic cards in gameplay videos and live streams
across supported players. Choose the format, start Scryframe on your video tab, and hold the
pointer over a visible card. Accepted matches appear as a full-card preview
beside the video, with a link to Scryfall.

Pin a preview, pause recognition, hide outlines where available, or stop the
session using the compact controls. Recognition runs on your device. Gameplay
frames are not recorded or uploaded. Card previews are requested from Scryfall;
these requests expose your IP address and the requested card to its image service.
No account or telemetry is required.

Version 1.0.0 is a public beta. The current build has been tested in Chrome and
Brave on macOS, with an additional owner-reported smoke test on Brave for Windows.
Supported capture and pointer access depend on the page and
player. Protected pages and inaccessible embedded players may not work. Small,
overlapping, obscured or unfamiliar card appearances may be missed or left
unidentified. Select the matching format: a catalog pool is not a guarantee that
every card or artwork will be identified. MTG Arena is outside the product scope.

Based on CardVision / RiftSight Vision by Raymond Yang / JuicyKaraageTCG, with
Kenbunshoku as a browser implementation reference. Card data and previews are
provided by Scryfall. Scryframe uses local computer-vision models for detection and image matching.
Scryframe is independent and is not endorsed by Scryfall,
Wizards of the Coast or the upstream authors.

Support and rights requests: yureefabbri@gmail.com.

**Avviso Wizards:** inserire integralmente il disclaimer prescritto già conservato
nel [README del prodotto](../../../products/scryframe/README.md), senza
parafrasi e senza scambiare la policy fan content per una licenza di ogni artefatto.

## Singolo scopo e permessi

**Single purpose:** Identify visible Magic cards in a user-activated gameplay video
tab and display the corresponding card preview and Scryfall link.

| Manifest permission | Justification draft |
| --- | --- |
| activeTab | Access only the tab explicitly activated by the user for this recognition session. |
| scripting | Run isolated pointer/video geometry and accessible-video capture logic in that authorized tab. No page-world privileged message bridge. |
| tabCapture | Obtain video-only pixels from the activated tab when needed; no audio, recording or frame uploads. |
| offscreen | Consume the active capture stream and coordinate local inference in an extension-owned document. |
| sidePanel | Display one card preview and session controls beside the page, outside the captured tab pixels. |

**Remote code:** No. Scripts, workers, WASM, models and banks are bundled. Scryfall
requests retrieve card images, not executable code. No persistent host permission.

**Data use explanation draft:** Tab/video pixels are processed transiently and
locally after explicit activation. Scryframe does not transmit gameplay frames,
browsing URLs, audio or account data to its developer. The selected format stays
in extension localStorage. Up to four validated card images are cached in memory
for the session and cleared on Stop/session end. Scryfall image requests disclose
the requested card and network IP to that provider, without page referrer or
credentials. Email or Issues reports are voluntary and must not include private
content unless the user deliberately chooses to share it.

Rivedere le categorie e certificazioni effettive nel dashboard: non selezionare
alla cieca «nessun dato» solo perché l'inferenza è locale. Verificare coerenza con
il pacchetto e l'informativa prima di firmare le dichiarazioni.

## Istruzioni al revisore — testo pronto per il dashboard

No account, credentials, payment or backend is required to use Scryframe.
Use an ordinary HTTPS video page with clearly visible Magic cards, such as a
tabletop or Magic Online gameplay video on YouTube or Twitch. MTG Arena is not
supported. Browser-restricted pages cannot be captured.

1. Open the extension action on the video tab, select the game's format and
   press Start. Allow the local models to initialize.
2. Hold the pointer over an exposed card without clicking. An accepted match
   displays its full image in the side panel and an Open on Scryfall link.
   An outline alone does not mean the card was identified; uncertain cards
   may remain unidentified. Try another clear card when necessary.
3. Pin/unpin the image and pause/resume recognition using the header controls.
   Pause keeps capture active. Stop or closing the panel ends the session.
4. Check that stopping removes the preview and that a new page does not keep
   recognition results from the previous session.

The package includes the executable code, models and reference banks. Card
previews need network access to cards.scryfall.io. No gameplay frames are
uploaded. No test account or access to the developer's research files is needed.

Prima dell'invio aggiungere un URL pubblico ancora accessibile per la prova e
due esempi di carte/formato verificati su quel video, oppure una demo propria
autorizzata. Non riutilizzare in automatico frame o registrazioni private.

## Handoff di invio — ordine e responsabilità

| Passo | Materiale pronto / azione ancora necessaria |
| --- | --- |
| Riesame tecnico | [Review Windows/pacchetto](../../audits/scryframe-windows-release-20261102.md), 249 test passati; riscontro Brave Windows positivo, versioni non note |
| Autorizzazione 051 | [Freeze corrente e inventario](release-footer-closure-20261102.md#scf-051--riesame-del-freeze-corrente); decisione finale su pesi e banchi/canale ancora da registrare |
| Account sviluppatore | Registrazione e pagamento completati dal proprietario; non-trader autorizzato e salvato, nome pubblico Yureeh. Email yureefabbri@gmail.com verificata nel dashboard |
| Privacy | Testo in products/scryframe, come scelto; autorizzare la pubblicazione documentale e verificare l'URL effettivo prima di inserirlo nel dashboard |
| Scheda e immagini | Testi/permessi/istruzioni sopra, icona esistente; due immagini 1280×800 preparate, etichettate come esempi UI con carta fittizia, in attesa di accettazione. Video di prova ancora da verificare |
| Upload e revisione | Solo dopo i passi precedenti: autorizzazione del file/canale esatto, upload, controllo campi reali e invio alla revisione; nessuna operazione effettuata ora |
| Disponibilità pubblica | Verificare esito reale della revisione e installazione dallo store, registrare URL/identità dello store e differenze rispetto all'installazione unpacked |

La preparazione 122 può procedere prima della decisione finale, ma non l'upload.
Il pacchetto da sottoporre alla decisione è il nuovo ZIP notices da 361.686.232 byte
e SHA-256 `277325058606a4b35f00e043eaa5a853cf84a258edcd18a72800fb9e92a3c62f`.
Il precedente wording resta quello provato dal proprietario su Brave Windows;
cambiano soltanto footer/crediti e receipt, senza modifica del runtime.
Non riutilizzare i vecchi hash dei dossier storici. Cambiare il flag del receipt
non risolve da solo le questioni di distribuzione.

## Asset e campi ancora da completare

- Icona esistente 128×128 approvata; hash nel dossier ZIP.
- Due immagini 1280×800 preparate: preview-1280x800.jpg e formats-1280x800.jpg
  in store-handoff. Rendering dell’HTML/CSS corrente e carta originale fittizia,
  esplicitamente etichettati come esempi UI, non risultati ML. Sorgenti e
  provenienza in store-visuals; accettazione prima dell’upload.
- Privacy: [testo pubblico proposto](../../../products/scryframe/PRIVACY-public.md)
  da approvare e ospitare. La policy rimane nella cartella Scryframe di Strixia, come richiesto. Nessun
  URL pubblico verificato disponibile.
- Supporto email confermato; GitHub Issues già verificato nella 119, da ricontrollare
  prima dell'invio. Lingua inglese; categoria da scegliere fra quelle reali del dashboard.
- Disponibilità dei paesi ancora da confermare nel dashboard. Account già
  registrato e pagato dal proprietario; non richiede nuove funzioni nell’estensione.

Riferimenti ufficiali riletti il 2 novembre:
[listing e asset](https://developer.chrome.com/docs/webstore/cws-dashboard-listing),
[privacy e permessi](https://developer.chrome.com/docs/webstore/cws-dashboard-privacy),
[upload e revisione](https://developer.chrome.com/docs/webstore/publish).
Lo ZIP è sotto il limite tecnico di 2 GB; questo non promette l'accettazione.
