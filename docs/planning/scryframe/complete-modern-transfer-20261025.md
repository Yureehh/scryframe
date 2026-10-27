# SCF-143 — primo incremento: trasporto HTTPS riutilizzato

SCF-142 è accettata. Il proprietario approva acquisizione privata e budget
[vincolati al manifest](complete-modern-inventory-20261025.md), chiedendo tempi
misurati migliori della proiezione del vecchio lotto. SCF-143 resta aperta:
nessun lotto completo o nuovo banco è ancora pronto/installato.

## Causa e modifica

Il downloader esistente ricreava l'opener urllib a ogni immagine. La libreria standard
usata forza `Connection: close`: nessun riuso della connessione TLS. Il vecchio loop
aggiunge inoltre 125 ms per immagine, ma questo da solo non spiega i 1.005,61 secondi
misurati sul precedente lotto da 500. La fibra locale non elimina handshake e
latenza di 60.000 richieste separate.

Aggiunto `PersistentImages` nello stesso `acquire_reference_batch.py`, e parametro
opzionale `client` al download esistente. Un client per worker riusa HTTPS via
`http.client`; nessuna libreria/dependency nuova, nessuna modifica al riconoscitore.
Redirect validati prima della richiesta successiva, limiti di byte/contenuto e retry
esistenti mantenuti. Risposte parziali/errore chiudono la connessione.
Il percorso CLI pilota resta compatibile: questa consegna non pretende che la
nuova acquisizione completa abbia già un'orchestrazione riprendibile.

Scryfall distingue il limite dell'API dai file `*.scryfall.io`, che non hanno quel
limite numerico. Usiamo quattro connessioni come primo valore misurato, rispettando
errori e Retry-After; nessuna interrogazione individuale del catalogo tramite API.
Fonte: [FAQ ufficiale sull'accesso](https://scryfall.com/docs/faqs/i-m-having-trouble-accessing-the-scryfall-api-or-i-m-blocked-17).

## Misure reali

Stesse otto immagini del manifest, in ordine di reference ID:

| Trasporto diagnostico | Immagini | Tempo |
| --- | ---: | ---: |
| Download esistente urllib, senza sleep esterno | 8 | 8,855 s |
| HTTPS riutilizzato sequenziale | 8 | 2,414 s |
| Quattro connessioni, riuso per worker | 8 | 1,901 s |

Le 24 copie hanno hash identici fra i bracci, sono decodificate e poi eliminate.
I bracci successivi possono beneficiare di cache/CDN/TLS già caldi: non è una
stima rigorosa del tempo necessario per tutte le 60.176 immagini.

Il **download esistente con il nuovo client**, eseguito nell'ambiente CardVision
Python 3.10.17, ha poi acquisito **32 riferimenti in 1,892 s**, 3.551.708 byte,
con quattro worker. Decodifica e hash verificati, tutte le 32 copie eliminate.
Nessun nuovo modello/banco o dati gameplay coinvolti.

Artefatti esterni:

- `modern-complete-transport-probe-20261025/report.json`: diagnostica iniziale.
- `modern-complete-keepalive-proof-20261025/report.json`: consumer reale del nuovo client.
- Manifest approvato SHA-256: `203b2001900d5d34a42ac87b8cbe42961d12c601906c8b4483bce0359cf7ee90`.
- Downloader SHA-256 alla prova reale: `1e7b4cf7b54ccf7dc126543758786605969911b77f7774a76be7a48848671a26`.

Il budget del prossimo job deve includere i probe: **408 MiB conservativamente
addebitati** (120 + 288 MiB, incluse riserve massime per retry), pur avendo ricevuto
solo 6.074.153 byte di immagini. Nessuna immagine residua nei due output.
Le 48 ore approvate rimangono un tetto e non un tempo previsto.

## Verifica e seguito

Nuovi test rossi prima della modifica, poi verdi: connessione riusata, rifiuto
origine ostile, redirect ostile prima di seguirlo, risposta oltre limite e
Retry-After eccessivo con connessione chiusa e nessun file pubblicato.
Suite downloader nell'ambiente isolato: **38 passati**, inclusi i dieci decoder
che la root leggera salta per assenza di Pillow. Typecheck mirato passato.

Per completare SCF-143 restano:

1. Consumo di manifest/approvazione hash-verificati, incluse superfici/bandite/token.
2. Workspace riprendibile con checkpoint, budget globale e addebito dei tentativi,
   massimo quattro trasferimenti attivi e pubblicazione solo a copertura esatta.
3. Proiezione CardVision con gruppi espliciti parent/printing, ID entro i 64 caratteri
   upstream e conservazione della superficie osservata nei sidecar.
4. Builder originale, controllo di tutti i vettori e consumer round trip; cleanup
   di tutte le immagini soltanto dopo costruzione verificata.

Nessuna chiusura parziale di SCF-143. SCF-107 confronterà e installerà il banco;
SCF-109 completerà le preview dei layout, senza chiamare già supportata la UI.

Controlli finali dopo il nuovo trasporto: Ruff check/format e mypy passati
(127 sorgenti); suite completa **475 passati,10 skip** in241,90s. Le10 prove
Pillow saltate nella root passano nell'ambiente isolato (38/38 test downloader).
Il conto iniziale vincolato all'approvazione è salvato in
`modern-complete-budget-opening-20261025.json`:408 MiB e600 secondi addebitati
conservativamente ai probe, non numeri di consumo o durata misurati. Il job
riprendibile deve importarli prima di prenotare altro budget. Questo non riduce
la selezione o aumenta i limiti autorizzati.

## Incremento successivo: checkpoint e lotto completo

`acquire_reference_batch.py --inventory ...` riusa lo stesso download/decoder con
quattro connessioni e checkpoint SQLite locale. Ogni trasferimento prenota prima
fino a tre tentativi; rimborsa solo la parte dimostrata inutilizzata, mentre
fallimenti/interruzioni rimangono addebitati. Le copie temporanee vengono verificate
prima del link esclusivo nel workspace. Un lock impedisce due writer concorrenti.

I gruppi sono da massimo512 nuovi riferimenti; `--until-complete` continua solo
se il conteggio avanza. Ogni invocazione prenota un massimo di dieci minuti dal
conto cumulativo, con deadline di processo; un crash conserva la prenotazione.
Input e approvazione modificati vengono rifiutati. Il vecchio percorso pilota da
500 rimane invariato. Solo la copertura esatta pubblica una nuova generazione
con file verificati: una pausa a64/128 non viene chiamata banco completo.

Due esecuzioni reali hanno raggiunto64 e poi128 riferimenti senza riscaricare i
primi; segue il lotto completo sullo stesso workspace. Il processo attivo va
verificato sul relativo handle di esecuzione, non dedotto dal solo database.
Immagini mantenute fino alla costruzione e verifica del banco; tutte le hardlink
copie dei riferimenti e gli eventuali staging registrati sono nel piano di cleanup.

Proiezione corrente: `modern-complete-projection-20261025-v2`, consumata dal
CardVision fissato.60.176 righe,23.376 gruppi parent verificati uno per uno;
non60.176 identità diverse (il metodo upstream `identities()` restituisce una
mappa per riferimento, quindi si contano i valori distinti). Le500 vecchie voci
mantengono gli ID `stampa:faccia`; se l'hash immagine coincide, il builder estende
il banco originale senza cambiare il vettore. La superficie osservata resta nel
sidecar anche quando l'accettazione raggruppa le varianti dello stesso parent.
Il primo export con ID digest è superato perché avrebbe cambiato i seed delle
viste deterministiche, rendendo meno pulito il confronto.


## Acquisizione completa verificata

Il processo è terminato con esito0: **60.176/60.176 riferimenti**, tutti inglesi,
6.323.957.198 byte di immagini (**5,890 GiB**), in3.517,14 secondi di processo
(**58,62 minuti**). Spesa con l'addebito conservativo dei probe:6.751.776.206 byte,
entro8 GiB; nessun tentativo fallito o ancora prenotato nel checkpoint finale.
58.533highres_scan e1.643lowres, tutti decodificati entro i limiti.
I60.176 tentativi contano il ciclo retry dei download, non eventuali hop redirect.

Manifest dei riferimenti SHA-256:
`da1be0e2657d7bf8703c44751d285f6338414fe214ff72ba5474d2e63c510d8d`.
Verifica privata: `modern-complete-acquisition-verification-20261025.json`.
La sorgente acquirer esatta è archiviata per hash in
`complete-source-snapshots-20261025/acquire-fc156462f86bd2b2d9a47dede558a48beb94a81108a7d665dcc5fed376302744.py`.

Al momento di questa osservazione il calcolo era ancora in corso, con modello
originale e base500. L'esito finale e la pulizia sono documentati sotto;
nessun nuovo banco è stato installato.

Controlli della nuova orchestrazione: Ruff check/format e mypy passati (131sorgenti).
Prima suite:490passati,10skip e collisione con output Pokémon preesistente.
Caso isolato su basetemp nuova:1passato. Suite completa con basetemp univoca:
**491passati,10skip in248,08s**. Nessun output Pokémon cancellato/modificato.
Ambiente CardVision/Pillow:52test downloader/budget/contratti passati; estensione:
build strict e155test passati. La prova separata su quattro riferimenti (token,
seconda superficie,lowres,ordinaria) produce vettori128D finiti/unitari con artV
corretto, senza copie di immagini e senza misure di accuratezza gameplay.

## Banco completo verificato e pulizia

Il processo completo è terminato con **exit code 0**. Generazione privata:
`/Users/yureeh/scryframe-research/modern-complete-bank-20261025`.

| Controllo | Esito effettivo |
| --- | --- |
| Riferimenti / identità logiche | 60.176 / 23.376 |
| Vettori | 128 dimensioni, tutti finiti e unitari entro la tolleranza upstream |
| Controllo precedente | Tutte le 500 righe identiche, nessuna ri-embedding |
| Associazioni / immagini | Copertura esatta, artV e roundtrip upstream superati |
| Immagini illeggibili / segnaposto / condivise fra identità | Zero |
| Banco / gruppi / catalogo proiettato | 27.200.018 / 5.432.045 / 12.042.471 byte |
| Calcolo embedding | 6.255,56 s, circa 104,26 minuti, CPU |
| Builder completo, incluse verifiche | 6.700,00 s, circa 111,67 minuti |
| Clock cumulativo con probe addebitati | 10.817,14 s, circa 180,29 minuti, entro 48 ore |

SHA-256 banco:
`ff47bd40ef2f1b2ca4e462e48322f855ceae7f341d1b422ddb51e91484deb62f`.
SHA-256 gruppi:
`5e4d32e61b5d85447c68a7eb31af688beced405e1b53c04d213a550d0dfd11ae`.
Modello originale, pin CardVision e preprocessing full128/16 viste invariati.
Le durate sono misure di questo job, non promesse di prestazioni browser.

La verifica delle somiglianze segnala una coppia: le superfici alternate SLD 1966
Peacewalker Colossus e SLD 1968 Smuggler's Copter, coseno 0,99015. L'ispezione dei
pixel conferma due vere carte con lo stesso template grafico beige e testi diversi,
non un dorso generico o placeholder. Entrambe rimangono nel banco con Oracle ID
distinti; nessuna esclusione o soglia per carta. Questa è una confusione potenziale
da rendicontare nel confronto, non una prova di errore o correttezza sul gameplay.

**Pulizia completata dopo la verifica:** eliminate 120.352 path hardlink dalle due
directory immagini del job, corrispondenti a 60.176 file unici e 6.323.957.198 byte.
Verificati zero file immagine residui nei due percorsi e nessuno staging aggiuntivo
registrato. Restano manifest, URL/hash, checkpoint e ricette, banco e metadati.
Originali gameplay, annotazioni del proprietario e controlli non sono stati rimossi.
Banco, recognizer e release attualmente installati sono invariati per hash.

Evidenze esterne: `modern-complete-bank-verification-20261025.json`,
`modern-complete-bank-suspect-review-20261025.json`,
`modern-complete-image-cleanup-intent-20261025.json` e
`modern-complete-image-cleanup-20261025.json`. Il precedente report con
`images_deleted: false` descrive l'istante prima della pulizia, non lo stato corrente.
L'audit degli input del confronto conserva i manifest da 106/117 punti e i negativi
160/158, tutti Ghent e sovrapposti: non osservazioni indipendenti aggiuntive.

SCF-143 è consegnata per revisione del proprietario. **Nessun banco nuovo installato,
training o pubblicazione.** Prima della build privata SCF-107 restano il confronto
500/completo e limiti asset finiti adeguati alle dimensioni reali; gli attuali limiti
JSON da 1 MiB non bastano. Non riacquisire immagini eliminate tramite resume:
un futuro lavoro che le richieda deve avere una nuova acquisizione autorizzata.
