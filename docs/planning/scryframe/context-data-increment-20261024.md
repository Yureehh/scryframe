# SCF-088 — proposta del prossimo lotto di contesto

**Lotto approvato dal proprietario il 2026-10-24 e acquisito.**
[Risultati e verifiche](context-data-results-20261025.md). Il piano pilota già autorizzato richiede
protocollo e budget separati prima di un nuovo campionamento video. Le 72 immagini
temporali esistenti coprono solo cinque dei dieci frame di gioco dell'inventario;
la loro revisione non può fornire contesto ai frame 1200/2400/3600/5400 s.

## Scopo e campionamento congelato

Fonte: Ghent, Twitch VOD 2897999610, già attestata dal proprietario per conservazione
e annotazione private. Stesso gruppo di sviluppo, mai training o test finale.
Non si accede alla seconda registrazione riservata.

Quattro finestre, fissate prima di nuovi risultati: [1190,1210), [2390,2410),
[3590,3610), [5390,5410) secondi. Un fotogramma al secondo, **80 frame al massimo**.
Conservare qualità/risoluzione effettivamente disponibili fino a 1920×1080, senza
scambiare un ingrandimento per maggior dettaglio della fonte.

L'obiettivo è leggere titoli e seguire l'esposizione delle carte nei 24 bersagli
Unknown che non avevano contesto nel precedente lotto; non garantisce di risolverli.
Non scegliere istanti perché il modello vi riconosce bene una carta. Un nome presente
in una decklist o suggerito dal modello non diventa da solo un'etichetta.

## Limiti approvati

- Media: massimo 64 MiB per clip e **128 MiB complessivi**; vale il primo limite
  raggiunto, senza ampliamenti automatici o fallback all'intero VOD.
- Frame PNG: massimo 80 e **256 MiB complessivi**; output/staging totale ≤512 MiB.
- Riserva disco: 2 GiB; durata massima complessiva del recupero 10 minuti.
- Riutilizzare l'estrattore esistente con timeout/retry limitati; niente audio.
- Generazione esterna nuova e output esclusivi; registrare sorgente, tempi,
  risoluzione, checksum e fallimenti. Eliminare le clip dopo verifica dei frame.
- Nessuna immagine di riferimento, nuovo modello, training, permesso browser,
  servizio remoto o pubblicazione. Originali/annotazioni precedenti preservati.

## Consegna e verifica

1. Verificare accessibilità e budget prima del recupero; se il VOD non è più
   disponibile, riportarlo senza sostituire silenziosamente la fonte.
2. Acquisire solo le quattro finestre, verificare numero/tempi/dimensioni/hash;
   fermarsi su limiti o fonte incompleta, senza chiamare completo un lotto parziale.
3. Annotare separatamente senza prefill; usare titoli o corrispondenze visive alla
   fonte documentate, conservando Unknown e la leggibilità non valutata.
4. Congelare le aggiunte prima di inferenza e applicare confronti globali con il
   controllo attuale. Non modificare le soglie per singole carte.
5. Consegnare etichette, provenienza, accounting e limiti; nessuna chiusura automatica
   di SCF-088 o dichiarazione di validazione finale da un solo evento.

Le finestre precedenti restano utilizzabili, ma ripetere inferenza sugli stessi
pixel non aggiunge verità alle identità tuttora incerte. Questo lotto è una prova
del contesto mancante, non un'autorizzazione a raccogliere il Modern intero.
