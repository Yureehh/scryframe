# Ricostruire un archivio locale di revisione

Eseguire dalla root, poi dalla directory indicata. Usare destinazioni nuove;
non sostituire la build installata e non caricare gli ZIP sullo store.
I modelli e i banchi sono input privati preesistenti, non vengono scaricati.

```bash
uv run --locked --all-packages pytest packages/python/strixia_scryframe/tests/test_extension_archive.py -q
cd apps/scryframe-extension
npm ci
npm test
node build-private.mjs /Users/yureeh/scryframe-research/cardvision /Users/yureeh/scryframe-research/release-finalization-20261112/release-inputs /Users/yureeh/scryframe-research/NEW-REVIEW --formats
cd ../..
uv run --locked --all-packages python scripts/scryframe/archive_extension.py /Users/yureeh/scryframe-research/NEW-REVIEW /Users/yureeh/scryframe-research/NEW-REVIEW.zip
```

Ripetere con una seconda destinazione, stessi sorgenti/input/runtime e confrontare
SHA-256 degli ZIP. private-build.json resta fuori dall'archivio; conservarlo
privatamente per ricostruire gli input. build-info.json registra sorgenti/upstream e
release, distributionApproved=false. Un archivio riproducibile non concede diritti
sugli asset né autorizza pubblicazione. Conservare il pacchetto completo precedente
verificato per il ripristino; l’archiviazione non modifica le installazioni browser. Conservare versioni Node,
Python, zlib e lock: compressioni di runtime diversi possono produrre byte diversi.


Aggiornamento 1 novembre: l'archiviatore accetta i dieci formati implementati,
con un tetto aggregato finito di 1 GiB di input sigillati. La build a dieci pool
usa 766.511.006 byte; il nuovo ZIP di revisione ne usa 361.684.828. Le prove e
l'hash esatto sono in [SCF-118](../../planning/scryframe/browser-regression-20261101.md).
Per ricostruire quel pacchetto usare gli input verificati
`/Users/yureeh/scryframe-research/remaining-formats-20261031-v1/release-inputs` al
posto del vecchio input a tre formati. Nuove destinazioni esterne, nessun download
né diritto di distribuzione implicito. Conservare la build precedente per rollback.


## Riprodurre la confezione inviata il 16 novembre

I comandi sopra assemblano i sorgenti correnti, non garantiscono l’hash di un
pacchetto storico. Per la 1.0.2 già inviata usare il commit congelato più l’overlay
sorgente esatto, gli input e le versioni registrati nel
[rapporto del 16 novembre](../../planning/scryframe/followup-20261116.md). Non
ricostruire o sovrascrivere lo ZIP approvato durante la revisione Google.
Le cifre del 1 novembre sopra restano evidenza di quella generazione precedente.

## Aggiornamento privato e ritorno alla generazione precedente

[Ciclo realmente eseguito il 16 novembre](../../planning/scryframe/update-rollback-20261116.md).
Questa procedura è per installazioni non pacchettizzate, non per forzare un
downgrade della versione store.

1. Preparare il nuovo pacchetto in una directory esterna nuova. Verificare tutti
   i file contro la sua ricevuta: percorsi relativi sicuri, dimensioni e SHA-256,
   identità delle configurazioni dei formati. L’archiviatore sopra esegue questi
   controlli prima di produrre uno ZIP; un file mancante o diverso blocca l’output.
2. Conservare integralmente la directory precedente e la sua ricevuta. Non copiare
   singolarmente banco, modello o catalogo dentro una generazione installata.
3. Premere Stop e disattivare **la sola installazione privata** nel gestore.
   Non modificare l’installazione proveniente dallo store.
4. Sostituire il percorso privato con l’intera directory nuova già verificata,
   conservando la precedente. Se l’operazione si interrompe, lasciare l’estensione
   disattivata e ripristinare la directory completa; non avviare una copia parziale.
5. Riattivare e premere Reload: nella prova la sola riattivazione conservava la
   vecchia versione nel gestore. Controllare versione, catalogo, una vera anteprima
   e Stop prima di considerare attiva la nuova consegna.
6. Per rollback, ripetere Stop/disattivazione, ripristinare l’intera generazione
   precedente, riattivare/Reload e verificare nuovamente. Annotare entrambi i
   release ID e l’esito; non eliminare il controllo prima dell’accettazione.
