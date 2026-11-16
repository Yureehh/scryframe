# SCF-108 — prossimo confronto artwork, da approvare

## Perché serve

Il [pilota geometrico](artwork-geometry-results-20261029.md) trova corrispondenze
utili ma contiene soltanto tre punti negativi. Un candidato errato raggiunge 12
inlier: non basta adottare il minimo upstream di 8. La nuova [live Arena](native-matrix-followup-20261030.md)
mostra inoltre identità presenti nel catalogo installato ma assenti dal pilota.
Non si propone l'installazione di un fallback parziale chiamandolo completo.

## Confronto proposto

Riutilizzare indice ORB e banco artwork esistenti, senza immagini di riferimento,
download o training. Lo stesso controllo full-card resta immutato.

1. Conservare i 23 punti dei tre screenshot come sviluppo già esposto.
2. Aggiungere i **318 punti not-card già revisionati** nei manifest
   `ghent-hard-negatives-20261025/manifests/negative-points-reviewed.jsonl` e
   `ghent-temporal-negatives-20261025/manifests/negative-points-reviewed.jsonl`.
   Sono disponibili tutti gli 80 frame sorgente: hash verificati. Una registrazione
   sola, punti temporalmente correlati; nessuna stima indipendente di accuratezza.
3. Riutilizzare le tre viste diagnostiche congelate. Separare il percorso che
   richiede una faccia localizzata dai ritagli negativi 80×80 forzati attorno ai
   punti: questi ultimi stressano il matcher ma non simulano un'attivazione reale.
4. Confrontare la fusione upstream descrittiva con una sola regola esplorativa
   congelata prima dei nuovi negativi: prima identità con almeno 24 inlier,
   inlier/match almeno 0,35 e vantaggio di almeno 12 inlier sulla seconda identità.
   Non è una probabilità o una soglia di rilascio validata; serve a mettere alla
   prova un'ipotesi più prudente. Nessuna ricerca di soglie dopo il risultato.
5. Tenere separate assenze di riferimento, Unknown e localizzazioni ambigue;
   non usare il riconoscimento per dedurre l'ordine delle carte sovrapposte.
6. Riportare recuperi, falsi abbinamenti, astensioni e costo aggiuntivo. Un nuovo
   falso positivo o un costo eccessivo può respingere il candidato.

## Limiti e consegna

Budget proposto: massimo **10 minuti wall-clock**, zero byte scaricati,
10 MiB di output metadati; nessuna copia di immagini o accesso al VOD riservato.
Originali e annotazioni restano intatti. Nessuna modifica della build quotidiana,
nuovo permesso, training o pubblicazione.

Manifest privato `native-matrix-20261030/broader-artwork-proposal-v1.json`, SHA-256
`a8553a9c76f15565564f51731b3c91e931f6bfad8009006900f869cddf05a028`.
Fissa hash di indice, banco, manifest e frame, criteri e budget. **Non ancora
autorizzato o eseguito**; il precedente job ORB è concluso, non viene riavviato
con un nuovo budget implicito.

Consegna: rapporto riproducibile e decisione successiva. Anche un esito favorevole
non autorizza una promozione browser o l'acquisizione dell'intero catalogo artwork:
restano da misurare copertura, estrazione automatica della vista e latenza browser.
