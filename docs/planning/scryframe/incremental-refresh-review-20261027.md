# Refresh incrementale: preflight metadati, 2026-10-27

Il refresh mensile/manuale SCF-078 è implementato. Questo preflight prepara la
successiva promozione di un banco coerente, senza avviare SCF-112, modificarne
le dipendenze o acquisire artwork. SCF-112 richiede ancora SCF-041; nessuna
implementazione anticipata o generazione dei nuovi embedding da questa nota.

## Inventario verificato

Confronto fra la generazione attiva da 60.176 riferimenti e quella metadata
del refresh manuale del 26 ottobre da 60.182. Verificati gli hash dei file
references.jsonl rispetto ai rispettivi manifest e i conteggi della ricevuta.

| Operazione candidata | Riferimenti |
| --- | ---: |
| Invariati, candidati al riuso dei vettori | 60.154 |
| Nuovi da acquisire/verificare | 7 |
| Esistenti con URL immagine diverso | 21 |
| Rimossi dalla nuova generazione | 1 |

Nei 21 riferimenti modificati il campo della riga diverso è image_url. Non
assumiamo che siano byte o pixel identici: occorre confrontare i nuovi file
con gli hash dell'acquisizione precedente. Per riusare un vettore devono restare
identici modello, preprocessing e legame con la superficie fisica; i nuovi
riferimenti richiedono il builder upstream esistente. Nessun secondo builder.

Manifest privato:
`/Users/yureeh/scryframe-research/incremental-refresh-review-20261027/manifest.json`
SHA-256 `772c8e3936097f17609ebe840355caef38f608c9ba09ab717d26125ac0b960d4`. Contiene ID, URL precedenti/nuovi, hash delle fonti e
condizioni di riuso. Gli ID del catalogo sono distinti dagli ID printing:surface
CardVision; il preflight registra entrambi senza join per nome.

## Budget proposto per un futuro incremento autorizzato

Massimo 28 riferimenti, 3 MiB ciascuno, 84 MiB complessivi contando anche byte
dei tentativi falliti, massimo 84 tentativi di rete totali; nessun aumento
automatico. Massimo 512 MiB temporanei, 256 MiB di nuovi output di release,
2 GiB liberi di riserva e 10 minuti cumulativi. Un limite superato interrompe
il lavoro lasciando attivo l'insieme precedente. Questi sono tetti proposti,
non una previsione di durata o un'autorizzazione al download.

Dopo le dipendenze e l'approvazione dell'incremento: usare downloader/builder
esistenti, riunire solo vettori verificati, rigenerare catalogo/dettagli/gruppi e
pool dei tre formati; confrontare con la release corrente. Installare solo
l'insieme completo verificato, preservando il ripristino ed eliminando le immagini
originali/derivate dopo verifica. Nessuna promozione automatica del solo metadata.
