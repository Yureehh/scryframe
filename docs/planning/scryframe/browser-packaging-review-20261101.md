# Packaging browser: misura del pacchetto privato — 1 novembre 2026

Preparazione per SCF-127, non consegna del port Firefox. Nessuna modifica al
runtime, ai formati, ai permessi o alla build installata; nessuna acquisizione.

## Input e risultato

Archivio privato `scryframe-1.0.0-review.zip`, SHA-256
`481ee60cfce0590fd160fa14574cba855aed857a11f4c0548e454dfe8e0bb3d2`.
Esattamente 124 voci: 123 file sigillati e `build-info.json` pubblico. Verificati
contenuto, dimensione e SHA-256 di ogni file contro il receipt della build.
Il receipt privato non è incluso nello ZIP.

| Misura | Byte |
| --- | ---: |
| ZIP completo | 361.684.828 |
| Contenuti non compressi | 766.523.132 |
| Payload compresso, prima degli header ZIP | 361.669.244 |
| Massimo risparmio teorico eliminando copie byte-identiche | 70.872.032 |
| Payload teorico dopo tale deduplicazione | 290.797.212 |

Il limite [AMO di 200 MB](https://extensionworkshop.com/documentation/publish/submitting-an-add-on/)
non viene raggiunto neppure da questo limite inferiore teorico. Non è stato
costruito un archivio deduplicato installabile. Il calcolo include anche copie di
LICENSE/NOTICE: non autorizza a rimuovere attribuzioni o notices obbligatori.

## Dove sono i byte

Somma dei payload ZIP delle dieci pool, MB decimali arrotondati:

| Categoria | MB compressi |
| --- | ---: |
| Banchi di embedding | 157,35 |
| Dettagli delle carte | 77,17 |
| Riconoscitori ONNX, dieci copie identiche | 37,17 |
| Detector ONNX, dieci copie identiche | 33,33 |
| Cataloghi | 24,31 |
| Gruppi di identità | 21,72 |
| Runtime, UI, licenze e provenienza | 10,61 |

Le sei famiglie di duplicati esatti sono riconoscitore, detector, due coppie di
cataloghi e due famiglie di testi legali. Release e dettagli mantengono distinzioni
di formato. Nessuna equivalenza fra vettori quasi uguali viene assunta.

La semplice eliminazione delle copie identiche non risolve il packaging Firefox.
Prima di implementare una nuova rappresentazione, misurare la condivisione esatta
di righe fra banchi/metadati e verificare il loader. Oggi la config richiede sette
asset sotto la propria root: un alias non è trasparente per validatore e fetch
sigillato. Non cambiare precisione, copertura, soglie o disponibilità offline per
rientrare nel limite senza una decisione esplicita. Eventuali download per formato
restano una proposta separata; il canale Chrome non dipende dal port.

## Riproduzione

Sul medesimo ZIP, senza estrarlo:

```python
from collections import defaultdict
from hashlib import sha256
from zipfile import ZipFile

groups = defaultdict(list)
with ZipFile("scryframe-1.0.0-review.zip") as archive:
    entries = archive.infolist()
    for entry in entries:
        groups[(sha256(archive.read(entry)).hexdigest(), entry.file_size)].append(
            entry.compress_size
        )
    payload = sum(entry.compress_size for entry in entries)
    saved = sum(sum(sizes[1:]) for sizes in groups.values())
    assert len(entries) == 124
    assert payload == 361_669_244
    assert saved == 70_872_032
    assert payload - saved == 290_797_212
```

Ricevuta privata completa:
`/Users/yureeh/scryframe-research/browser-packaging-review-20261101-v1/measurement.json`.
Nessuna copia aggiuntiva di pacchetto/artwork, nuova prova browser o pubblicazione.

## Seconda misura: condivisione esatta delle righe, non solo dei file

Esperimento successivo in memoria sulle dieci pool installate:

| Misura | Risultato |
| --- | ---: |
| Righe complessive nei dieci banchi | 525.427 |
| Righe distinte per contenuto esatto | 82.336 |
| Rappresentazione condivisa più indici di formato, non compressa | 38.567.283 byte |
| Stessa rappresentazione, payload DEFLATE livello 9 | 25.758.092 byte |
| Payload teorico del pacchetto con banchi/modelli/cataloghi condivisi | 159.219.081 byte |

Confrontati tutti i campi delle righe, inclusi `cardId`, `artV` e vettore;
verificata la ricostruzione di ciascuna sequenza di righe nell'ordine originale.
Header comuni identici, conteggi e versioni distinti conservati per formato.
Non è una quantizzazione né una media degli embedding: i valori non cambiano.
Non è stata verificata identità byte per byte della serializzazione JSON di un
nuovo file ricostruito; l'asserzione riguarda contenuti e ordine delle righe.

Il totale teorico sostituisce il payload dei banchi con quello condiviso e
sottrae le copie esatte di modelli/cataloghi; conserva tutti i testi legali.
Non include nuovi header ZIP, indici di risorse o codice del futuro loader.
Il margine teorico sotto 200.000.000 byte è circa 40,8 MB, non una garanzia AMO.
Nessun nuovo banco compatibile col runtime, ZIP installabile o promozione prodotta.

**Proposta da discutere prima dell'integrazione:** storage locale condiviso con
indici per formato e verifiche di integrità, mantenendo tutte le pool e i vettori
originali. Il runtime attuale non lo legge: richiede una modifica esplicita e
testata a builder/loader/validatori. Questa misura evita di assumere che servano
hosting o download per formato, ma non approva tale architettura o un nuovo hash.

Receipt privato `mac-browser-proofs-20261101-v1/shared-bank-storage-measurement.json`:
hash dei dieci input, conteggi e asserzioni eseguite. La rappresentazione è stata
compressa in memoria; nessuna copia aggiuntiva dei banchi è stata salvata su SSD.

## Prossimo incremento — 9 novembre 2026

**SCF-126, Firefox:** gli otto test della prova isolata passano nuovamente
(`node --test tests/firefox-runtime-proof.test.mjs`, dalla directory
dell'estensione). La proposta è aprire la sidebar con l'azione dell'utente,
leggere soltanto i video accessibili della scheda attivata e fermare
immediatamente la sessione con Stop o alla navigazione. Se la lettura è
bloccata, mostrare uno stato esplicito: questa prima versione Firefox non
promette il fallback Chromium di cattura della scheda. Nessun accesso
permanente a tutti i siti. La prova con il grafo sintetico non dimostra
ancora il riconoscimento delle carte nel port.

**SCF-127, Firefox:** Mozilla documenta ancora il limite di 200 MB. Dopo il
via libera al flusso Firefox, verificare un pacchetto locale con righe
condivise e controllare che ricostruisca tutti i banchi nell'ordine originale.
Misurare lo ZIP effettivo, poi provare anteprima, link, pausa e Stop con i
modelli reali prima di proporre una pubblicazione separata.

**SCF-128, Safari:** su macOS 26.7.1 con Safari 26.6.2, `xcode-select -p`
indica i soli Command Line Tools e `xcrun --find safari-web-extension-packager`
non trova il packager. La finestra separata è già approvata come opzione UX.
La prova locale attende la decisione sul toolchain: nessuna installazione
di Xcode o apertura di un account Apple eseguita.
