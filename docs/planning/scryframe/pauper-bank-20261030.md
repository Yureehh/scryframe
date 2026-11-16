# SCF-145 — ripresa acquisizione Pauper e banco privato

Avvio 30 ottobre; costruzione e pulizia verificate il **31 ottobre 2026**.

Il proprietario ha disattivato la VPN e chiesto di riprendere. La stessa richiesta
GET con downloader, origine e manifest invariati ora riesce: nessun aggiramento,
nuova dipendenza, ampliamento del budget o cambio di soglia.

## Acquisizione completata

- 4.267 riferimenti inglesi nuovi, tutti presenti e hash-verificati.
- 534.768.732 byte di immagini (~510 MiB).
- 572.517.480 byte addebitati, incluse le prenotazioni conservative dei quattro
  tentativi falliti prima della ripresa: entro il tetto di 1 GiB.
- 388,709 secondi cumulativi fino al termine acquisizione, inclusa la diagnostica
  HEAD precedentemente registrata. Il limite condiviso con il builder è 7.200 s.
- 4.171 immagini highres_scan e 96 lowres: nessuna viene descritta come alta
  qualità quando Scryfall la dichiara a bassa risoluzione.
- Nuova decodifica verificata dal downloader esistente; controllo indipendente
  su hash, byte, identità, faccia e stampa di tutte le immagini salvate.

Budget e manifest sono quelli [approvati nel primo incremento](pauper-and-latency-20261030.md).
Il tetto per immagine resta 3 MiB, i temporanei 3 GiB; il downloader mantiene
il proprio minimo più prudente di 8 GiB liberi. Nessun aumento automatico.

## Banco completo verificato

Il builder CardVision fissato ha elaborato soltanto i 4.267 nuovi riferimenti con
riconoscitore originale, full128 e 16 viste, su CPU. È costruzione di embedding,
non training: nessun peso è cambiato. Fase embedding: 435,588 secondi.

Banco completo in `pauper-and-latency-20261030-v1/pauper-bank/`:

| Voce | Risultato |
| --- | ---: |
| Riferimenti | 23.725 |
| Identità logiche | 11.153 (10.956 carte + 197 token) |
| Vettori Modern riutilizzati invariati | 19.458 |
| Nuovi vettori | 4.267 |
| Dimensione vettori | 128 |
| Banco JSON | 10.724.165 byte (~10,23 MiB) |

Verificati con i consumer upstream: copertura esatta di ID e binding, vettori
finiti e normalizzati, modello/preprocessing coerenti, gruppi d'identità e relativi
hash. I vettori riutilizzati restano identici; nessuna immagine comune riscaricata.
Tau del banco composto 0,70, come il controllo installato; il delta grezzo conserva
la propria provenienza tecnica e non è una release promossa. Non è una nuova
calibrazione Pauper né una misura di accuratezza sul gameplay.

SHA-256 banco completo:
`e7559c31b49e45d80b66f07eb1ec1001f96f0e5cf9c1cded0a4ce5000d91e82f`.
Gruppi:
`248e4b0929589f5e53822dcac80b6c9bc78b8de5e81908b43542503780c3ebc1`.

## Artwork eliminati

Dopo la verifica completa, eliminate tutte le 4.267 immagini da entrambe le
posizioni del job (8.534 percorsi hardlink, 534.768.732 byte unici). Nessun derivato
immagine persistente prodotto. URL, hash, identità, ricette, checkpoint e modelli
restano disponibili; zero percorsi immagine residui del lotto.

La prima pulizia è stata bloccata prima di cancellare file: wrapper e helper
provavano ad acquisire due volte lo stesso lock non bloccante. Corretto il helper
per richiedere l'esecuzione tramite il wrapper, che conserva il lock e il limite
di tempo per l'intera operazione; ripetuta con successo. Nessuna protezione rimossa.

Tempo cumulativo nel registro, inclusi tentativi falliti, diagnostica, costruzione,
merge e pulizia: **872,850 secondi (~14,55 minuti)**, entro 7.200 secondi.

## Evidenze

Directory privata `/Users/yureeh/scryframe-research/pauper-and-latency-20261030-v1/`:
`resume-owner-20261030.json`, `acquisition-resume-probe.log`,
`acquisition-resume-full.log`, `acquisition-resume-verification.json`,
`reuse-bank-preflight.json`, `delta-bank-build.log`, `merge-pauper-bank.py`,
`pauper-bank-merge.log`, `pauper-bank/provenance.json`, `image-cleanup-intent.json`,
`image-cleanup.json` e `pauper-final-verification.json`.
Il manifesto dell'acquisizione verificata ha SHA-256
`df64a1ae6393559892e96698662d6367e3992f2b0ab721e12f562fe72f21a647`.

Controlli mirati riutilizzati: 33 test passati e 10 skip nell'ambiente leggero;
35 test passati nell'ambiente CardVision con decoder disponibile. Nessun codice
applicativo cambiato in questa ripresa; i precedenti controlli completi della
suite non vengono presentati come nuovamente eseguiti.

## Passo successivo

[Integrazione successiva del 31 ottobre](pauper-integration-20261031.md): confronto,
dettagli/facce, release e selettore completati; anteprima, pin e Stop verificati in
Chrome/Brave. Pauper è disponibile privatamente. Nessuna accuratezza generale o
pubblicazione implicita. Il proprietario mantiene SCF-145 aperta fino ai sette
formati; [inventari e proposta degli altri sei](remaining-formats-20261031.md).
