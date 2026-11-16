# Inventario dei parametri effettivi

Sorgenti: `apps/scryframe-extension/src/`, manifest statico e release privata
Modern `932fe4bf31d4c9e7` (stessi pesi e criteri nelle tre pool). Questo inventario
distingue i parametri operativi dai contratti del modello e dai limiti di sicurezza:
non sono tutti cursori da esporre all'utente. Aggiornamento 2026-10-30: i valori
attuali sotto includono il recupero locale e la candidata Endstep; la sua promozione
è registrata nel [rapporto dedicato](endstep-recovery-20261030.md). V9 è storico. [Incremento reattività e inventario Pauper](pauper-and-latency-20261030.md):
hover 120 ms, report/pannello 100 ms e cache immagini limitata; modelli e soglie invariati.

## Interazione e tempi

| Parametro | Valore | Riesame |
| --- | --- | --- |
| Hover deliberato | 120 ms | Valore corrente, confermato nel sorgente |
| Movimento ammesso durante hover | 6 pixel CSS dall'ancora | Conservato; superarlo invalida subito il bersaglio |
| Intervallo minimo invio puntatore | 100 ms | Conservato; non è il tempo necessario per mostrare una carta |
| Aggiornamento puntatore fermo | 100 ms | Ridotta attesa prima della prossima acquisizione consentita |
| Acquisizione diretta / analisi | almeno 500 ms fra richieste, una in corso | Massimo 2 richieste/s, nessuna coda |
| Lettura stato del pannello | 100 ms | Riduce l'attesa di presentazione; non aumenta le acquisizioni video |
| Freschezza massima | 2.000 ms dall'acquisizione | Invariante: non mantenere predizioni scadute come live |
| Pin | nessuna scadenza temporale | Riferimento intenzionale; Stop/cambio sessione lo puliscono |
| Puntatore/focus sull'anteprima | conserva il riferimento durante lettura | Viene indicato quando non è più live |
| Escape | nasconde la carta corrente | Non intercetta i clic del player |
| Pausa | inferenza sospesa, cattura attiva | Stop termina la cattura |
| Attesa fotogramma geometrico | 3.000 ms | Fallimento controllato |
| Avvio cattura | 15.000 ms | Stop resta disponibile |
| Inizializzazione modelli | 30.000 ms | Backend reale o errore, nessun Ready fittizio |
| Analisi worker | 10.000 ms | Risultati oltre 2 s comunque scartati |
| Disposizione worker | 500 ms | Poi terminazione |
| Ticket popup | 60.000 ms | Vincolato a scheda/documento/finestra/revisione |
| Attesa contesto pannello | 20 controlli, 50 ms fra controlli | Non aggira i vincoli del contesto |
| Immagine Scryfall | timeout 15.000 ms | Retry esplicito, niente loop |

## Riconoscimento e detector

| Parametro | Valore | Conseguenza |
| --- | --- | --- |
| Similarità tau | 0,70 | Non è una probabilità; 0,68/0,70/0,72 già confrontati globalmente |
| Margine delta | 0,05 | Separazione dal concorrente di identità diversa |
| Rotation retry | attivo | Tentativo aggiuntivo reale, non semplice post-filtro |
| Gruppi identità | gruppi del banco, display best-printing | Stampe equivalenti non competono come carte diverse |
| Filtro formato | prima della ricerca e dell'accettazione | Nessun fallback fuori pool |
| Detector score | 0,30 | Rimane invariato per riconoscimento/selezione |
| Score minimo SOLO contorni | 0,70 | Meno rumore visivo; può omettere bordi di vere carte |
| NMS detector | IoU 0,45, greedy, class-agnostic | Elimina duplicati; non stabilisce l'ordine delle pile |
| Proposte massime | 80 | Limite upstream |
| Crop minimo | 24 px su entrambi i lati | Evita ritagli senza dettaglio utile |
| Classi detector | face=0, back=1 | I dorsi non ricevono contorni faccia |
| Input detector | 640×384, BGR, NCHW, scala 0–255 | Contratto dei pesi, non un'opzione UX |
| Letterbox | alto/sinistra, pad 114, bilineare, rapporto minimo | Contratto del decoder |
| Ritaglio riconoscitore | truncate, full128, 128×128, centerMask=false | Carta intera rilevata, non solo artwork |
| Embedding | 128 dimensioni, pesi FP32 | Cambiare dimensione richiede un modello compatibile |
| Banco | 16 viste, aggregazione mean, vettori FP16 | Rigenerare se cambia il riconoscitore/preprocessing |
| Analisi | larghezza 720–1920 px | Ridimensionamento prima della pipeline |
| Backend | WebGPU, fallback WASM; 1 thread WASM | Va verificato per browser, non dedotto dal marchio |
| Selezione hover upstream | accepted-nms; NMS hover predefinita 0,30 | La guardia Scryframe esamina tutti i box faccia al punto prima di accettare |
| Continuità upstream | pipeline resettata a ogni analisi | I parametri temporali upstream non equivalgono a stabilizzazione attiva Scryframe |
| Ambiguità spaziale | più box al punto → astensione | Nessun ordine dedotto da score, dimensione o nome |
| Finestre per faccia assente | 50%×25%, poi 25%×25% del frame sorgente | Centrate sul puntatore, massimo due, bordi interni troncati rifiutati |
| Recupero con crop respinto | una rotazione detector di 90° antiorari | Solo una faccia globale già riconosciuta ma Unknown; selezioni ambigue escluse |
| Corrispondenza geometrica dopo rotazione | IoU ≥0,5 col box originale, intersezione nulla con tutte le altre proposte | Non è similarità, non stabilisce l'ordine delle pile |
| Massimo chiamate pipeline/frame | 3 se faccia assente, 2 se crop respinto | Nessuna coda; Stop, limiti pixel e freschezza invariati |


## Geometria, contorni e trasporto

| Parametro | Valore |
| --- | --- |
| Sorgente diretta massima | 1920×1080, riduzione proporzionale |
| Formato transitorio | PNG senza perdita |
| Payload immagine / messaggio | 8 MiB / 12 MiB |
| PNG minimo verificabile | 33 byte; header e dimensioni dichiarate/decodificate confrontate |
| Viewport | massimo 8192 per lato e 16.777.216 pixel |
| Coordinate/dimensioni di protocollo | limite 32768 dove previsto dai validatori |
| Tolleranza rapporto cattura/viewport | 2% |
| Tolleranza video object-fit fill | 1%; altrimenti contain/cover |
| Tolleranza rettangolo CSS | 0,5 px |
| Posizione video supportata | object-position 50% 50%; niente bordi/padding sul video |
| Trasformazioni | none o matrice identità; pinch/visual viewport spostato esclusi |
| Iframe | hover interno cross-origin non supportato dal percorso top-frame |
| Numero contorni trasportati | massimo 128; coordinate normalizzate 0–1 |
| Bordi | 1 px discreto, 2 px sul solo bersaglio univoco; raggio 3 px |
| Overlay | non interattivo, solo sorgente diretta verificata |
| Perdita sorgente dopo contorni | rimozione contorni e pausa; niente fallback silenzioso contaminato |

## Asset, privacy e presentazione

| Parametro | Valore |
| --- | --- |
| Immagine visibile | massimo 3 MiB, JPEG/PNG/WebP; dimensioni decodificate ≤4096 per lato |
| Cache immagini | quattro immagini validate per sessione, massimo 12 MiB di blob; solo RAM, pulita a Stop/cambio sessione/chiusura |
| Origini immagini/link | cards.scryfall.io / scryfall.com, HTTPS, URL massimo 2048 caratteri |
| Richiesta immagine | niente credenziali/referrer, redirect rifiutati, no-store |
| Asset release | 1 MiB manifest; 16 MiB per modello; banco 40 MiB; gruppi 8 MiB; catalogo 12 MiB; dettagli 48 MiB; incremento sei formati del 31 ottobre |
| Totale asset per pool | massimo 112 MiB, hash SHA-256 e dimensioni esatte; una pool caricata per sessione |
| Riferimenti/dettagli | massimo 100.000 voci nei rispettivi consumatori |
| Stringhe metadata | 500 caratteri per campi brevi; Oracle text 10.000 |
| Sessione | token massimo 128 caratteri; messaggi con campi esatti e mittente verificato |
| Font | Plus Jakarta Sans locale, corpo 14 px / interlinea 1,5 |
| Sidebar | minimo 230 px; contenuto con padding 16 px; immagine proporzionata |
| Pulsanti / icone | 34×34 px / 18×18 px; focus visibile e tooltip |
| Immagine carta | intera, senza testo duplicato; raggio visivo 12 px |
| Refresh metadata | dopo 30 giorni; trigger locale ogni 86.400 s, oppure manuale |
| Promozione nuovi asset | separata dal refresh metadata; nessun aggiornamento parziale silenzioso |

I limiti di byte, origine, sessione e freschezza non vengono allentati per rendere
il prodotto più permissivo. La valutazione UX riguarda soprattutto hover, attesa
di presentazione, stabilità, contorni e chiarezza degli stati. Le soglie dei pesi
e le trasformazioni supportate richiedono evidenze specifiche, non gusto grafico.
