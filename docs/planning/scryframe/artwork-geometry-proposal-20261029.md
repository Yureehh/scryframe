# SCF-108 — prova geometrica sull’illustrazione

## Decisione approvata per l'esperimento privato

Esperimento eseguito: [risultati, limiti e pulizia](artwork-geometry-results-20261029.md).
Indice verificato e immagini eliminate; nessuna promozione nella build quotidiana.

Il proprietario ha risposto «Approvo la prova e la riacquisizione limitata» alla
proposta con hash `ed2675329e2235373531e3db366c0be5932ca45ce5561f8d7fb43ac22b09f134`.
Ricevuta esterna `recognition-recovery-20261029/orb-ransac-approval-v1.json`, vincolata
anche al manifest originale dei 500 riferimenti. Il file di proposta congelato
resta immutato; questa accettazione autorizza acquisizione e prova, non promozione.

La live Arena yellowhat, Standard, ha consegnato un risultato fresco ma respinto
sulla rappresentazione compatta di Liliana the Faultless, presente nella pool.
L'esempio osservato propone Solemn Simulacrum a 0,582 / margine 0,014. La live MTGO
aspiringspike ha invece mostrato correttamente Spell Pierce in mano e Flooded
Strand sul campo. Input controllato dell'estensione, non prova dell'hover umano.
Nessuna soglia cambiata. Non è una misura di accuratezza né un pass generale Twitch.

Il precedente pilota con embedding artwork recupera alcune carte ma non basta a
promuovere un fallback. Il piano approvato prevede, in questo caso, una prova
separata ORB/RANSAC upstream prima di decidere un altro training. Questo incremento
prepara quella prova, senza integrare nuovi asset nella build quotidiana.

## Manifest e budget accettati prima dei download

Riutilizzare esattamente le 500 identità e gli URL art_crop inglesi del manifest
`recognition-recovery-20261029/artwork-proposal-v2.json`, SHA-256
`937210d5b51dd28f52883f44234671e952ec3c5d58827823e28c290d3c4d127b`.
Le 500 immagini precedenti sono state eliminate dopo la verifica del banco:
39.216.831 byte scaricati, zero immagini rimaste. L'approvazione di quel job non
viene interpretata come autorizzazione a una nuova acquisizione.

Proposta privata esterna `artwork-geometry-proposal-v1.json`, SHA-256
`ed2675329e2235373531e3db366c0be5932ca45ce5561f8d7fb43ac22b09f134`:

- Massimo 500 riferimenti, 128 MiB di traffico, 3 MiB per immagine.
- Riserva di 2 GiB liberi, massimo 256 MiB di immagini temporanee.
- Esperimento CPU limitato a 20 minuti; nessun training, dipendenza nuova o video acquisito.
- Nuovi file in una generazione esterna; nessuna sovrascrittura dei banchi originali.
- Confrontare gli hash acquisiti con la prima generazione e riportare differenze.
- Eliminare originali e derivati dopo costruzione e verifica dell'indice.

## Esecuzione dopo l'accettazione

1. Riutilizzare l'acquisitore esistente e le sue verifiche, con una nuova ricevuta
   di autorizzazione vincolata alla proposta. Nessun secondo downloader.
2. Usare CardVision al commit `b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc`:
   `build-features`, `GeometricStage` e il banco artwork già verificato. Controllare
   corrispondenza fra ogni artV, stampa, immagine e riga; non ignorare assenze.
3. Congelare la configurazione prima del confronto: default ORB upstream (300
   feature reference e lato 320), omografia/RANSAC e seed upstream; embeddingTopK
   5 più voteTopN 5, per non dipendere soltanto dai candidati embedding già errati.
   Registrare l'intera configurazione risolta e la versione OpenCV.
4. Confrontare sui 23 punti esistenti dei tre screenshot forniti dal proprietario:
   carta intera, embedding artwork, corrispondenze geometriche. Registrare box,
   correttezza verificabile, candidati, match/inlier, geometria, tempi e negativi.
   Mantenere Unknown dove la verità o la localizzazione non sono affidabili.
5. Non riusare 0,70/0,05 come soglie calibrate dei punteggi fusi: upstream documenta
   che la fusione cambia il significato del punteggio. Separare il risultato
   diagnostico dalla scelta di una regola di accettazione.
6. Consegnare recuperi, confusioni e fallimenti; nessuna promozione automatica,
   nessuna copertura completa da un pilota di 500 e nessuna integrazione browser
   implicita. Se non migliora, consegnare il risultato negativo.

La stampa Springleaf Drum del pilota ha un'illustrazione diversa da quella nello
screenshot: non dichiararla recuperata senza il riferimento visivo corretto. La
riacquisizione dello stesso manifest non elimina questo limite. Nessun accesso al
VOD riservato, nuova annotazione di terze parti o nuova registrazione.

## Preflight già eseguito, senza download

OpenCV 5.0.0 è presente nell'ambiente esterno CardVision. I 63 test upstream
`tests/test_geometric.py`, basati su carte/modelli toy generati localmente, passano
in 16,13 s. Nessun sorgente upstream modificato. Questo verifica il percorso CPU
locale; non prova parità con OpenCV Web/WASM né prestazioni sull'intero catalogo.
Log privato: `recognition-recovery-20261029/checks/orb-upstream-preflight.log`.
