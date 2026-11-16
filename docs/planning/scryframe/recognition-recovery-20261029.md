# Recupero MTGO, diagnosi Arena e pilota artwork — 29 ottobre 2026

Ambito autorizzato: piano di recupero in SCF-108, tre screenshot forniti dal
proprietario, secondo passaggio locale e pilota artwork separato. Nessun training,
pubblicazione, ampliamento Vintage, nuovo permesso o upload dei fotogrammi.
Stato e dipendenze restano soltanto sulla [board](kanban.md#scf-108).

**Seguito:** la [verifica successiva](native-followup-20261029.md) conferma Restore
Balance e Brainsurge anche in Brave e documenta Start riusciti. Gli errori del primo
tentativo sotto restano storici; la causa intermittente non è dichiarata risolta.
La cattura live Twitch è verificata, le anteprime restano transitorie. Il testo AX
«Unable to play media» da solo non provava un errore effettivo di riproduzione.

## Esito concreto

Il recupero locale è implementato nel worker esistente. Nel confronto dei worker
reali WebGPU sui 23 bersagli dichiarati, il controllo mostra tre identità e il
candidato sette, tutte corrispondenti ai rispettivi nomi verificati. Non perde i
tre riconoscimenti precedenti; i tre punti negativi restano Unknown. È un piccolo
campione diagnostico, non una stima dell'accuratezza generale.

Chrome ha mostrato realmente Restore Balance e Brainsurge nella sidebar, leggendo
un video locale derivato dallo screenshot MTGO. Stop ha portato a Capture off.
Brave ha ricaricato la stessa build, ma non ha completato la prova di riconoscimento:
vedere i fallimenti nativi sotto. Non dichiarare verificata la correzione nativa
su entrambi i browser o su Twitch/YouTube live.

Il banco artwork da 500 riferimenti è costruito e verificato, ma **non installato**.
Alcuni esempi migliorano offline; gli esiti non giustificano ancora un fallback
automatico. Vexing Bauble e Springleaf Drum restano irrisolti. Le 500 immagini
scaricate e le due copie derivate per ispezione sono state eliminate.

## Riproduzione e cause distinte

Materiale privato: `/Users/yureeh/scryframe-research/recognition-recovery-20261029`.
`targets.json` conserva punti/nome atteso; `screenshot-provenance.json` hash e copie
dei tre originali; `configuration.json` fissa release, asset e configurazione.
Unknown resta esplicito. La trascrizione Theoretical Neomancer è stata corretta in
Theoretical Necromancer; Stingercoil Vamprager resta una lettura incerta, non truth.

| Bersaglio | Evidenza e limite confermato |
| --- | --- |
| Vexing Bauble, tabletop | Il detector localizza un box di circa 94×71 pixel sulla parte alta della carta, non la carta intera. Nel controllo CPU il miglior nome è Cavalry Master, similarità 0,547 e margine 0,012: correttamente respinto. Non è una mancanza del catalogo. |
| Springleaf Drum, tabletop | Box circa 105×146; nel controllo CPU Bladebrand è primo a 0,713 ma margine 0,022: respinto. Il pilota artwork usa inoltre un'altra illustrazione rispetto a quella visibile, quindi non permette di attribuire tutto il fallimento all'encoder. |
| Restore Balance, Firewild Borderpost in mano, Brainsurge, MTGO | Nessun box sul bersaglio nel fotogramma completo; il secondo passaggio locale recupera localizzazione e identità. Nessuna regola specifica per la zona della mano. |
| Minsc & Boo, MTGO | Localizzazione recuperabile, ma identità fuori dal catalogo Modern. Non si amplia implicitamente a Vintage e non si conta come errore di riconoscimento di una carta presente. |
| Bonecrusher Giant // Stomp | Presente con nome combinato, già riconosciuta dal controllo. Nessuna identità duplicata o rinomina per far tornare il test. |
| Arena | Le facce testate sono rilevate, ma i ritagli compatti non superano il matching full-card corrente. Un contorno non certifica l'identità. Il pilota artwork mostra che la rappresentazione conta, senza provare un unico motivo per tutti gli errori. |
| Forest tabletop | Più superfici sotto il puntatore: resta ambigua. La confidenza dell'identità non viene usata per inventare l'ordine della pila. |

I risultati CPU (`baseline.jsonl`, `local-probe.jsonl`) e browser
(`browser-comparison.json`) restano distinti: Street Wraith e Fieldmist Borderpost,
per esempio, non hanno esiti identici. Non è stata dimostrata parità CPU/WebGPU.

## Correzione locale

`src/local-recovery.ts` calcola al massimo due finestre, 50% e 25%, centrate sul
puntatore e traslate entro la sorgente. Il worker conserva temporaneamente i pixel
prima del ridimensionamento globale; non ingrandisce un'immagine già impoverita.

Il retry parte soltanto se nessuna faccia grezza contiene il puntatore nel primo
passaggio. Non modifica una selezione già ambigua. Un box che tocca il bordo interno
del ritaglio viene respinto; il bordo reale della sorgente non viene confuso con un
taglio artificiale. Le coordinate e i contorni recuperati tornano nello spazio
dell'intera sorgente. Un'unica faccia localizzata ma non riconosciuta resta Unknown.

Riutilizza pipeline, rotation retry, banco e modelli originali, tau 0,70/margine
0,05. Massimo tre analisi totali, nessuna coda aggiunta. Stop durante il retry non
pubblica risultati; il controllo esistente di freschezza a due secondi rimane
autoritativo. Il worker evita un ulteriore tentativo quando il budget è già esaurito.
Allocazione sorgente limitata a 16.777.216 pixel, includendo l'arrotondamento.

Nessuna modifica al messaggio pubblico del worker, nessuna nuova superficie di
messaggistica dalla pagina. L'origine locale è ricostruibile nelle prove private;
la futura distinzione wire full-card/artwork non viene dichiarata implementata.

### Confronto browser

| Variante | Identità mostrate sui 23 punti |
| --- | --- |
| Controllo | Bonecrusher Giant // Stomp, Violent Outburst, Firewild Borderpost sul campo |
| Recupero locale | Le tre precedenti, Restore Balance, Firewild Borderpost in mano, Brainsurge e Forest sul campo |

Tempi del singolo worker nel passaggio registrato: controllo 59–280 ms, candidato
71–270 ms. Non sono hover→immagine né un benchmark statistico; il retry aggiunge
lavoro sui mancati rilevamenti. Non si promette riconoscimento in tempo reale.

## Pilota artwork separato

Approvazione esplicita del manifest `artwork-proposal-v2.json`, SHA-256
`937210d5b51dd28f52883f44234671e952ec3c5d58827823e28c290d3c4d127b`:
500 riferimenti inglesi, 128 MiB totali, 3 MiB ciascuno e 2 GiB liberi di riserva.
Il manifest precedente con deficit è conservato come tentativo non valido, non
come input approvato. La selezione usa il bulk all-languages già locale, trattenendo
soltanto riferimenti inglesi e gli URL `art_crop` forniti da Scryfall.

`prepare_artwork_pilot.py` seleziona i bersagli e completa deterministicamente le
500 identità dal catalogo. Downloader e builder esistenti ricevono una modalità
artwork esplicita, legata all'hash approvato. Nessun secondo servizio di acquisizione
o motore di inferenza. Provenienza, URL, stampa, faccia e illustrazione restano distinti.

Acquisizione effettiva: 39.216.831 byte (37,4 MiB), 500 riferimenti validati. Banco:
500 vettori finiti, normalizzati, di 128 dimensioni; 226.460 byte; SHA-256
`c6cbc353c6f99e6b31174af751579d7b87e2d17996604e01572380b4abd30b06`.
CardVision fissato a `b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc`, riconoscitore
originale `a65ee03103893c39f8a0bbde9b3d18b8540130205df7883c4467b2673c47fd3b`.
Costruzione misurata: 46,89 s, ONNX Runtime CPU 1.23.2. Nessun nuovo modello Magic.

Il confronto appaiato usa **497 riferimenti di stampa comuni**, non 500: tre stampe
artwork non hanno corrispondente nel banco full-card congelato. Il primo tentativo
si è fermato con KeyError su quella mappatura; la ripresa dichiara l'intersezione
e conserva le tre esclusioni in `paired-row-mapping.json`, senza inventare vettori.

`query-recipe.json` fissa tre query diagnostiche: box intero, finestra sintetica
normal-art e finestra sintetica compact-interior. Le due finestre geometriche non
sono un localizzatore dell'illustrazione e non sono state inserite nel prodotto.
0,70/0,05 è soltanto un punto di confronto descrittivo per il pilota, non una
calibrazione del nuovo banco; il default del builder non autorizza l'accettazione.

| Esempio | Evidenza offline artwork |
| --- | --- |
| Grim Repriser, Arena | Box intero corretto 0,707/0,275; compact-interior 0,882/0,449. |
| Massacre Girl, Arena | Box intero 0,563, respinto; compact-interior corretto 0,758/0,291. |
| Greater Gargadon, MTGO | Box intero corretto 0,827/0,321. |
| Vexing Bauble | Nome corretto primo ma circa 0,529/0,054 sul box; resta sotto soglia. |
| Springleaf Drum | Illustrazione selezionata diversa da quella ripresa: fallimento non risolto. |
| Altri esempi Arena | Gideon e Ferocity restano errati/respinti; Theoretical Necromancer non supera similarità/margine. |

I tre negativi rimangono sotto 0,70 nelle query provate. Esistono però query errate
vicine a 0,689: abbassare la soglia sui soli recuperi sarebbe una scelta distorta.
Campione piccolo e selezionato, nessun criterio pubblico o fallback generale provato.
Passo successivo proposto dal piano: prova geometrica ORB/RANSAC separata sui
fallimenti residui e revisione della copertura artwork, prima di decidere training
o ampliamento. Nessuna acquisizione ulteriore è implicita.

`artwork-cleanup.json` registra 500 originali eliminati, zero immagini reference
residue e due copie derivate eliminate. Restano banco, manifest, ricette, hash e
gli screenshot forniti dal proprietario per questo debugging privato.

## Installazione e prove native

Build privata coerente in
`/Users/yureeh/scryframe-research/maintenance-20261026/browser-format-popup-candidate-v10-1.0.0`;
copia di ripristino in `browser-v10-before-local-recovery-20261029`, stesso parent.
Asset artwork assenti; modelli, banco completo e soglie invariati. Reload osservato
in entrambi i browser. Chrome: anteprime effettive di Restore Balance e Brainsurge,
immagini e link Scryfall presenti, Stop verificato. Evidenze private:
`chrome-restore-balance.png` e `chrome-brainsurge.png`. Versioni installate lette
dai bundle: Chrome 156.0.8078.48, Brave 156.1.98.60 (`browser-versions.json`).

Limiti nativi osservati, mantenuti in SCF-118:

- Chrome ha richiesto riapertura del popup dopo un primo errore di pagina cambiata;
  l'avvio successivo e il riconoscimento sono riusciti.
- Brave: prima fixture canvas.captureStream non riproducibile; sostituita con un
  MP4 locale derivato dallo stesso screenshot. Una scheda è rimasta vuota; una
  nuova scheda ha caricato il video, ma due avvii hanno restituito «Page changed or
  capture unavailable». Nessuna anteprima corretta verificata in questo tentativo.
  Non è stata isolata la causa dell'avvio: non attribuirla al detector o al sito.
- Nessuna nuova prova riuscita su Twitch live/YouTube: la verifica locale non la
  sostituisce. La segnalazione complessiva resta aperta.

Entrambi lasciati senza cattura; chiuse soltanto le schede native create per la
prova, preservando quelle del proprietario. Nessun intervento sui suoi accessi.

## Verifiche e riproducibilità

- `uv sync --locked --all-packages --extra learning`: passato.
- `uv run --locked --all-packages ruff check .`: passato.
- `uv run --locked --all-packages ruff format --check .`: passato, 356 file.
- `uv run --locked --all-packages mypy`: passato, 141 sorgenti; controlli strict
  espliciti dei tre script artwork passati.
- `uv run --locked --all-packages pytest`: 516 passati, 10 saltati, 263,83 s.
- Build TypeScript strict e test estensione: 215 passati. Coprono finestre/bordi,
  coordinate, ambiguità, numero massimo di passaggi, budget esaurito e Stop durante
  il retry; acquisizione coperta con hash errato, budget esaurito e pulizia atomica.
- Revisione manuale mirata dei soli helper, retry, selettore e gate artwork.
  Nessun refactoring dei file già modificati da altri incrementi; niente commit/push.
- Board: 97 ID unici, link e dipendenze esistenti, grafo aciclico; 60 Done,
  4 In Progress, 2 In Review e 31 Backlog. SCF-108 anticipata con autorizzazione,
  nessuna consegna parziale segnata Done.

Entrypoint versionati: `prepare_artwork_pilot.py --help`,
`acquire_reference_batch.py --help`, `build_reference_bank.py --help` sotto
`scripts/scryframe/`. Acquisizione e costruzione richiedono l'interprete CardVision
esterno; non si aggiungono dipendenze CV al workspace. Non rieseguire i download
per riprodurre soltanto i risultati già registrati.

Script e dati del confronto privato sono `diagnose.py`, `local_probe.py`,
`paired_artwork.py`, `qa.js`, `browser-comparison.json`, `artwork-comparison.json`;
`evidence-sha256.json` ne fissa gli hash. `baseline` punta alla copia precedente,
non alla directory installata ora aggiornata; `browser-final` conserva il pacchetto
sigillato del candidato. Modelli, immagini e benchmark privati restano fuori Git.

Restano da completare: avvio nativo Brave, prova reale su live/VOD, localizzazione
tabletop incompleta, copertura delle varianti nel pilota e discriminazione artwork
prima di qualsiasi promozione. Nessuna chiusura automatica di SCF-108.
