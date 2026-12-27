# Metadati Scryfall archiviati sul Mac

Il 18 novembre 2026 il proprietario ha autorizzato una pulizia approfondita.
I grandi JSONL Scryfall e alcuni inventari/cataloghi intermedi sono ora conservati
come gzip verificati. Le copie espanse sono state eliminate solo dopo confronto
SHA-256 e numero di byte del flusso decompresso.

Manifest privati e strumenti una tantum:
`/Users/yureeh/scryframe-research/audit-cleanup-20261118/`.

- `cold-storage.json`: nove copie di `source.jsonl`.
- `catalog-cold-storage.json`: 51 inventari/cataloghi generati.
- `restore_metadata.py`: ripristino esclusivo di un percorso presente nei manifest.
- `restore-check.json`: ripristino reale verificato e rifiuto della sovrascrittura.
- `active-maintenance-read-check.json`: lettura del cache/inventario attivo senza rete.

## Uso corrente

Il refresh mensile/manuale legge gli inventari gzip quando manca il JSONL e
verifica gli hash originari. Anche la verifica della cache bulk può leggere il
contenuto espanso direttamente dal gzip, con il limite di byte previsto. Il
LaunchAgent esistente non è stato modificato né eseguito manualmente per scaricare
nuovi dati. Nessun artwork è stato acquisito durante la pulizia.

Gli asset dell'estensione e le sue installazioni non sono stati compressi.
Annotazioni, permessi, hash, fonti, checkpoint, vettori e ricette sono conservati.

## Riprodurre un vecchio comando

Gli strumenti storici che aprono direttamente un file normale non sono stati tutti
modificati per accettare gzip. Prima di usarli ripristinare il percorso necessario:

```bash
python3 /Users/yureeh/scryframe-research/audit-cleanup-20261118/restore_metadata.py /PERCORSO/ORIGINALE/PRESENTE/NEL/MANIFEST
```

Il programma rifiuta percorsi non elencati e destinazioni occupate. Decomprime
in uno staging, verifica dimensione/hash e pubblica senza sovrascrivere. Serve
spazio sufficiente per la dimensione espansa riportata nel manifest. Il gzip resta
conservato. Non scaricare uno snapshot attuale per sostituire silenziosamente
quello storico: i contenuti non sarebbero necessariamente uguali.

La vecchia directory estratta `release-finalization-20261112/chromium-1.0.1` è
stata eliminata dopo confronto di tutti i file con il suo ZIP conservato. Per
ripristinarla, estrarre lo ZIP in una nuova directory e recuperare la ricevuta
privata da `archived-1.0.1-private-build.json`; confrontare le impronte in
`old-unpacked-build-cleanup.json`. Non sostituire la build installata corrente.

Le directory di fixture pytest e le cache eliminate sono ricostruibili, non
archivi da ripristinare. Le ricevute della pulizia elencano i percorsi esatti.
