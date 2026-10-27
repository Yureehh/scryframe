# SCF-137 — proposta del primo incremento di scelta manuale live

**Proposta da approvare, non implementata.** Il componente sintetico SCF-138 ha già
mostrato il concetto; non autorizza implicitamente la sua integrazione live.

## Problema e risultato

SCF-100 mostra contorni sul percorso video diretto e blocca le selezioni in cui
più box contengono il puntatore. Le prove reali sulle pile mostrano perché:
accettare il nome della carta dietro non stabilisce quale superficie sia davanti.
I box attuali non contengono un ordine di occlusione affidabile.

Come spettatore voglio scegliere esplicitamente una delle istanze ambigue, così
posso ottenere una carta utile senza ricevere automaticamente quella sbagliata.
Il primo incremento permette la **scelta dell'istanza**, mantenendo le soglie
esistenti per decidere se mostrarne un'identità. Non è recupero automatico dei
contorni né la futura scelta fra identità alternative della stessa carta.

## Incremento proposto

1. Conservare guardia automatica, inferenza e runtime CardVision. Nei casi ambigui,
   preparare fino a quattro opzioni dai box effettivamente sotto il puntatore,
   con ritagli locali temporanei e associazione al risultato corrente. Non usare
   confidenza, dimensione o identità per dichiarare quale carta sia davanti.
2. Nel pannello esistente mostrare il comando discreto per scegliere l'istanza e
   miniature locali, senza percentuali o nomi forzati. Una sola anteprima principale.
   Se le opzioni superano il limite, mantenere l'astensione e invitare a spostarsi
   su una porzione esposta; non troncare silenziosamente le possibilità.
3. La scelta esplicita può risolvere l'ambiguità spaziale, ma non rende accettabile
   un'identità sotto soglia. Mostrare la solita immagine Scryfall soltanto se la
   selezione ha un'identità accettata; altrimenti conservare Unknown.
4. Collegare ogni opzione a scheda, documento, sessione, geometria e fotogramma.
   Scadenza massima attuale di due secondi; invalidare su seek/cambio scena,
   movimento incompatibile, navigazione, pausa e Stop. Nessuna carta scelta da un
   elenco che abbia cambiato istanza durante il click. Verificare stabilità prima
   di accettare la UX; non introdurre un tracker generale come scorciatoia.
5. Conservare pin/unpin e controlli accessibili; mantenere i contorni esclusi dai
   pixel analizzati. Ritagli solo in memoria, con dimensioni e numero limitati,
   mai inviati a Scryfall o persistiti. Nessun nuovo permesso o bridge della pagina.

Il trasporto dei ritagli è un cambiamento rispetto ai soli metadati di riconoscimento
attuali: servono validatori e limiti espliciti, non una stringa immagine arbitraria.
Limiti iniziali: quattro miniature PNG, ciascuna entro 128×180 pixel e 64 KiB,
preservando le proporzioni; 256 KiB decodificati e 384 KiB di messaggio JSON
complessivi. Verificare dimensioni dichiarate e realmente decodificate. Nel pannello
usare Blob URL posseduti dall'estensione, revocati su scadenza/sostituzione/Stop;
non ampliare la CSP a immagini inline arbitrarie. Superare un limite produce
indisponibilità esplicita della scelta, mai selezione automatica di un'altra carta.
Nessun nuovo modello, banca di immagini, servizio o API pubblica.

## Verifica e criterio di consegna

- Riprodurre due carte adiacenti, sovrapposte, identiche, ruotate e con dado sopra,
  partendo dalle fixture già autorizzate; poi un caso Ghent già esposto.
- Provare scelta corretta esplicita, Unknown della scelta non riconosciuta e
  scadenza durante puntamento/click; nessun fallback automatico sul vicino.
- Testare messaggi ostili, indici fuori limite, risultati di vecchie sessioni,
  miniature sovradimensionate, interruzione e pulizia. Pagina non autorizzata
  incapace di esercitare il nuovo comando.
- Build strict, test dell'estensione, verifiche repository richieste e prove
  native Chrome/Brave del flusso effettivamente consegnato.

Le opzioni e la scelta devono restare comprensibili con tastiera e nomi accessibili.
Un proof tecnico che richieda click più rapidi della naturale interazione non
soddisfa il requisito di stabilità: riportare il limite e correggerlo prima della
consegna. Nessuna dichiarazione di z-order automatico, supporto a tutti i siti o
chiusura completa di SCF-137/100 per la sola prima parte.

La board resta invariata fino alla decisione del proprietario. Approvare questa
proposta autorizza solo il suddetto incremento privato, non training, nuove
acquisizioni, contatto con l'autore, pubblicazione o chiusure automatiche.
