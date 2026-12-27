# Come funziona Scryframe 1.0.1

Questa descrizione riguarda il pacchetto Chromium pubblicato il 13 novembre 2026,
non tutti i sorgenti sperimentali presenti nel working tree. Il [recap](../../planning/scryframe/recap-20261113.md)
collega richieste, evidenze, accettazioni e lavoro residuo.

Entrambi gli schemi sono incorporati nella
[pagina statica locale Scryframe per Strixia](../../../apps/web/projects/scryframe/README.md),
con anteprime light/dark e sorgenti modificabili. Questa presentazione non
aggiunge dipendenze di runtime o una dashboard Lyceum.

## Esperienza utente

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="user-experience-dark.svg">
  <img src="user-experience-light.svg" alt="Dal video alla carta: scelta del formato, avvio, hover, anteprima o astensione e controlli della sessione.">
</picture>

[Sorgente modificabile](user-experience.drawio).

Si apre un video compatibile, si sceglie il formato nel popup e si preme Start.
L'estensione apre una sidebar con un'anteprima alla volta. Dopo circa 120 ms di
puntatore stabile sopra una superficie esposta, tenta l'identificazione. Un
contorno è una possibile rilevazione, non la conferma del nome. Un bersaglio
ambiguo o non riconosciuto resta tale, senza inventare carte nascoste.

Pin conserva una carta come riferimento mentre cambia il tavolo. Unpin torna
alla selezione corrente. Pausa interrompe il riconoscimento ma mantiene la
cattura; Stop e chiusura del pannello terminano la sessione. Il collegamento
Scryfall apre la pagina della carta. Le bifacciali supportate permettono il
cambio faccia; Split e Adventure mantengono l'immagine della superficie fisica.
La UI non interpreta dadi o contatori: può riconoscere la carta sottostante
quando il rilevamento lo consente.

## Flusso interno

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="recognition-flow-dark.svg">
  <img src="recognition-flow-light.svg" alt="Flusso Chromium: sessione autorizzata, pixel locali, worker con detector e riconoscitore, confronto nel banco e anteprima Scryfall.">
</picture>

[Sorgente modificabile](recognition-flow.drawio).

### Preparazione offline

Il manutentore acquisisce i metadati bulk Scryfall e conserva snapshot, hash e
provenienza. Identità Oracle, facce, stampe e illustrazioni restano distinte.
Per una carta ammessa nella pool sono utilizzabili riferimenti di stampe inglesi
anche precedenti all'edizione che l'ha resa legale; l'edizione non diventa una
nuova classe da riconoscere. Le immagini vengono elaborate dal builder CardVision
fissato e cancellate dopo la verifica; si conservano vettori, ricette e associazioni.

I dieci formati sono Modern, Standard, Pioneer, Pauper, Legacy, Vintage, Commander,
Historic, Premodern e Duel Commander. Le carte bandite rimangono ricercabili per
partite storiche con etichetta specifica del formato; non è un arbitro di legalità
dei mazzi. Il comando mensile/manuale controlla i metadati, non promuove da solo
nuove immagini o banchi. Il browser riceve cataloghi aggiornati tramite release
verificate: non scarica il bulk né allena modelli.

### Attivazione e acquisizione

Il popup ottiene un ticket della scheda corrente. Il background valida avvio,
documento e sessione, apre il pannello e coordina cattura e documento offscreen.
Il content script nel mondo isolato misura puntatore e geometria: non riceve
comandi privilegiati dal JavaScript della pagina.

Il percorso diretto legge un video HTML accessibile e trasporta un PNG temporaneo
con dimensioni e byte limitati; altrimenti è disponibile la cattura video della
scheda, senza audio. Offscreen decodifica e verifica il frame e lo passa a un worker
dedicato. Coordinate CSS, video e regione elaborata vengono convertite tenendo
conto delle geometrie supportate. Nessun bypass CORS o DRM.

I contorni si disegnano solo sul percorso video diretto: la pagina non entra nei
pixel del video. Se quel percorso si perde dopo avere esposto contorni, vengono
rimossi e il riconoscimento si sospende; serve un nuovo avvio prima di usare il
fallback scheda senza contorni. Non si passa silenziosamente a pixel contaminati.
Su Twitch, durante la sessione attiva gli iframe degli overlay concordati lasciano
passare il puntatore; pausa/Stop ripristinano la loro interazione.

### Rilevamento, selezione e riconoscimento

Il runtime usa ONNX Runtime Web 1.29.0, preferendo WebGPU con fallback WASM.
Asset, dimensioni e SHA-256 vengono verificati prima dell'uso. I modelli installati
restano quelli originali CardVision di Raymond Yang / JuicyKaraageTCG:

- **YOLOX-Nano**, classi face/back, input 640×384, soglia detector 0,30,
  NMS IoU 0,45, massimo 80 proposte e crop minimo 24 pixel.
- **MobileNetV3-Small**, carta intera ridotta a 128×128, embedding normalizzato
  di 128 dimensioni. Non usa soltanto l'illustrazione e non legge il nome con un LLM.

Il detector analizza la scena; l'adattamento di focus limita gli embedding alla
faccia univoca sotto il puntatore. Le sovrapposizioni non vengono risolte scegliendo
semplicemente il nome più convincente. Mancata rilevazione e mancato riconoscimento
sono errori distinti. Il recupero locale per rilevazioni assenti e il retry di
localizzazione a quarto di giro riusano la stessa pipeline, con guardie sui bordi
e sulle superfici vicine. Il riconoscitore può provare orientamenti diversi.

La ricerca confronta i vettori con il banco del formato e raggruppa riferimenti
della stessa identità fisica/logica. Tau **0,70** e margine **0,05** decidono se
accettare o astenersi. Non sono probabilità di correttezza. Non c'è un modello
Magic fine-tuned promosso né un fallback artwork/geometrico installato.

### Anteprima, rete e fine sessione

Un match valido risolve dettagli e URL dal catalogo locale. Il pannello richiede
automaticamente l'immagine completa da `cards.scryfall.io`, con limiti e controlli
di URL/contenuto. Scryfall riceve IP e immagine richiesta, non frame o URL della
partita. Cache in memoria: quattro immagini, massimo 3 MiB ciascuna, una richiesta
pendente; non è una raccolta artwork persistente. Ko-fi si apre soltanto su clic.

Una sola analisi è in corso e le acquisizioni sono distanziate almeno 500 ms.
Il limite di freschezza è due secondi dall'acquisizione: sessione, documento,
geometria, sequenza e bersaglio impediscono l'uso di risposte obsolete. Questi sono
limiti operativi, non una promessa di latenza di 120 ms. Stop termina stream e
worker, annulla richieste e svuota cache/anteprima; le risposte tardive non riaprono
la sessione. Pin è un riferimento esplicito, non un rilevamento vivo nel tavolo.

## Estensione distribuita nella 1.0.2

Il recupero inclinato del 13 novembre prova al massimo due viste locali dopo
il fallimento del percorso già distribuito. Conserva modelli e soglie e verifica
la superficie riproiettata. Ha recuperato Golgari Rot Farm nel campione
Paupergeddon, non tutte le carte; non modifica ancora i contorni esposti.
La sua diagnosi e le regressioni appartengono a SCF-146, non al diagramma della 1.0.1.
Il 17 novembre il pacchetto 1.0.2 che include questo recupero risulta pubblicato;
i diagrammi sopra restano la descrizione della baseline 1.0.1.
[Artefatto e verifica di pubblicazione](../../planning/scryframe/followup-20261116.md).

## Verifica e manutenzione dei diagrammi

Ogni `.drawio` contiene coppie di colori light/dark. Renderizzare con la skill
Bento, ispezionare entrambe le anteprime e conservare `overlap check: clean`.
Le icone Lucide sono ISC, con avvisi MIT per le derivate Feather; Instrument Sans e IBM Plex Mono sono OFL-1.1.
Le licenze dei font incorporati e delle icone sono conservate nella cartella
`licenses/`. Diagrammi e descrizione non modificano permessi o comportamento.

Cambiare il flusso soltanto quando la corrispondente release è effettivamente
distribuita. [Browser verificati](../../../products/scryframe/BROWSERS.md) e
[privacy](../../../products/scryframe/PRIVACY-public.md) mantengono i limiti specifici.
