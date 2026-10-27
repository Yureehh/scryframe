# Scryframe — baseline Modern e beta pubblica

Piano del 2026-10-25, autorizzato dal proprietario con l'avvio del goal
«iniza ad implementare il piano». È il riferimento corrente per il lavoro futuro;
i piani precedenti conservano evidenze e decisioni storiche, non obblighi superati.
La board resta l'unica autorità per stato, priorità, dimensioni e dipendenze.

## Obiettivo e decisioni

Beta gratuita Chrome Web Store, Chrome/Brave su macOS/Windows, inizialmente tabletop
Modern. Prima una build concreta per i test UX del proprietario e dei suoi amici;
la pubblicazione richiede revisione degli artefatti e autorizzazione finale distinta.
Modelli Riftbound originali, MobileNetV3-Small/128 e YOLOX-Nano; nessun training
obbligatorio. Il pilota Magic respinto resta un esperimento concluso, non un modello
da installare o un motivo per consumare altro test riservato.

Tutto il Modern cartaceo con riferimenti inglesi, comprese carte oggi bandite,
varianti visive distinte e token pertinenti. Nessun filtro per stile delle immagini.
Conservare tutte le stampe nei metadati ma non ripetere inutilmente riferimenti
equivalenti. Non promettere riconoscimento di altre lingue: il modello vede tutta
la carta, non solo l'artwork. Le prove su lingue diverse richiedono esempi permissionati.

UX: una sola anteprima completa Scryfall, pin, pausa, Stop, contorni discreti quando
sicuri, hover deliberato; casi estremi possono astenersi. Niente account, audio,
telemetria, frame salvati/caricati, backend o dipendenze training nello workspace.

## Ordine e consegne

1. Allineare brief/board/istruzioni. Non riaprire Done o dichiarare implementate
   funzionalità soltanto discusse. Rimuovere training e chooser dal percorso obbligato.
2. **SCF-142:** manifest offline Modern completo: parent/facce/stampe, varianti,
   token, pool e ban, provenienza, deficit e budget. Nessun artwork scaricato.
3. **SCF-143:** acquisire i riferimenti accettati con downloader esistente, creare
   banco/metadata compatibili con il riconoscitore originale; verificare e pulire.
4. **SCF-107:** confrontare 500/completo, adeguare limiti finiti degli asset alle
   dimensioni reali, preparare build privata coerente e rollback, Chrome/Brave.
5. **SCF-109:** preview di facce multiple/split/token, mantenendo faccia osservata
   e una carta logica. Nessuna necessità di aver già completato tutto l'MVP.
6. **SCF-144:** scelta formato e Avvia nel popup, filtro rigido, messaggi validati.
7. **SCF-137/100:** hover deliberato e criteri spaziali v1. Non confondere scelta
   di istanza, identità o z-order; chooser e alternative restano post-v1.
8. **SCF-088:** confrontare .62/.05 e .70/.05 sul nuovo banco, retry reale invariato;
   congelare regola e protocollo di versione. SCF-121 possiede il test finale.
9. **SCF-105/106/118:** player e stati comprensibili, matrice macOS/Windows.
10. E08: pacchetto, documentazione, diritti, beta con tester, preparazione store.

SCF-098 è condizionale a un nuovo candidato da promuovere; la beta può usare la
baseline accettata. SCF-114 misura eventualmente sorgenti già esistenti. Le dipendenze
delle consegne runtime già accettate non richiedono retroattivamente l'intera SCF-100.

## Manifest e acquisizione

Riutilizzare il bulk locale congelato; hash dei byte e della ricetta, nessuna
selezione guidata dalle predizioni. Distinguere carta, superficie fisica, faccia
logica, stampa e illustrazione. Non usare nomi come chiavi né deduplicare soltanto
per illustration_id: bordo, frame e trattamenti possono essere diversi.

Una bifacciale ha superfici separate. Split/Adventure con immagine unica conservano
le componenti senza creare un retro. Meld collega parent distinti e risultato;
non collassare le parti in un unico Oracle ID. Token ammessi dalle relazioni delle
carte selezionate, con identità/caratteristiche proprie; emblemi/checklist/dorsi esclusi.
Pool token derivata dalle carte collegate, non dalle legalità proprie dei token.

Contare immagini e deficit prima dell'acquisizione. Proposta da sottoporre col
manifest: 8 GiB di immagini totali, 3 MiB/immagine, 60.000 riferimenti,
16 GiB temporanei, 8 GiB liberi di riserva, 24 ore cumulative. Nessun download
massivo prima dell'approvazione del manifest/budget; nessun incremento automatico.
Tentativi falliti consumano i limiti. Riutilizzare downloader/builder esistenti,
elaborazione per lotti e pubblicazione completa atomica. Mancanze esplicite, niente
banco parziale chiamato completo. Eliminare artwork originali/derivati dopo lavoro
verificato, conservare fonti/hash/ricette. Originali gameplay/etichette non si cancellano.

## Runtime e UX

Modelli e banchi 64/66/500 restano controlli; nuovo banco legato all'hash del modello.
JSON e modelli hanno dimensioni massime finite, pin esatti e verifica completa;
gli attuali limiti JSON da 1 MiB non vanno semplicemente rimossi. Nuovi metadati
Scryframe in sidecar compatibili, non un nuovo database/backend.

Popup essenziale: formato precedente preselezionato, Avvia, informativa breve e
privacy. Nessuna cattura prima di Avvia. Comando solo dal popup autorizzato e
vincolato alla scheda; annullare avvio se documento/scheda cambiano. Formato congelato
per sessione, cambio mediante Stop/nuova attivazione. Solo formati realmente coperti
abilitati; gli altri saranno aggiunti dopo Modern senza promesse parziali nascoste.
Nessun fallback fuori pool; bandite riconoscibili con avviso relativo al formato e
data catalogo. Token seguono le pool dei generatori. Unknown: aiuto discreto
«Non riconosciuta · verifica il formato», senza attribuire una causa certa.

Hover: 350 ms entro 6 pixel CSS dal punto iniziale, senza intercettare clic;
timer non azzerato da un nuovo frame. Bersaglio unico sotto il punto selezionabile
anche se posteriore; NMS di presentazione non dimostra z-order. Più box ancora
compatibili: astensione. Invalidare su uscita, movimento oltre raggio, seek,
geometria/documento, pausa o Stop; nessuna carta totalmente nascosta inferita.

Una sola immagine grande; bifacciali con faccia riconosciuta e comando accessibile
per girarla, anche se pinnata. Split/Adventure: immagine completa. Raggruppare le
varianti della stessa carta per l'accettazione senza perdere la faccia osservata.
Nessuna probabilità inventata. Il pin conserva un riferimento, non geometria live.
Due secondi massimi di freschezza, un frame in volo, massimo due richieste/s.
Contorni solo su sorgente diretta sicura; perdita con contorni attivi rimuove e
sospende, senza analizzare la scheda contaminata come fallback silenzioso.

## Verifica e beta

Test deterministici: ordine input, identità/varianti/facce, token/meld, URL/metadati
mancanti, esclusività/concorrenza, budget, integrità, gruppi/margini, pool vuote,
formato sbagliato, messaggi ostili/vecchi, avvio/Stop e pulizia. Fixtures proprie,
mai artwork reale nella CI. Controlli sostanziali: uv sync locked/all-packages/learning,
Ruff check/format-check, mypy, pytest; npm test dell'estensione (build strict inclusa).

Confronto intero sviluppo sul banco completo, stesso modello/retry; niente regole
per carta. Separare errori di catalogo/artwork, detector/crop, istanza, riconoscimento,
accettazione. Ghent resta sviluppo. I due YouTube PTMSH sono un gruppo evento unico:
pixel ancora riservati fino a protocollo/split/budget accettati. Non ritoccare le
soglie dopo il test finale. Il 95% resta obiettivo, non garanzia o numero già ottenuto.

Quattro celle reali: macOS/Windows × Chrome/Brave; player locale, YouTube e Twitch,
più almeno un HTML5 generico e limiti iframe/protetti. Versioni e risultati effettivi,
nessuna deduzione fra OS/browser. Sessione iniziale 30 minuti/OS e dieci start/Stop,
non certificazione di molte ore. Risorsa Windows mancante è gate esterno: completare
il lavoro indipendente senza inventare test. UX ordinaria soddisfacente, hard case
astenersi; niente requisito di riconoscimento perfetto.

Preparare pacchetto store riproducibile, identità propria, notices, inventario diritti,
privacy/permessi, contatto/supporto/takedown, screenshot autorizzati e limiti. Nessun
artwork di riferimento/filmato incluso. Niente badge AI o disclaimer sul codice
assistito nella normale UI; descrivere onestamente riconoscimento locale e richieste
Scryfall. Usare disclaimer ufficiale Wizards corrente e crediti senza rimozioni.
Account, pagamenti, contatto pubblico e invio/pubblicazione richiedono il proprietario;
preparare prima il risultato concreto. Nessun commit/push/licenza root impliciti.

Aggiornamenti: pipeline locale rileva scadenza a 30 giorni e supporta trigger manuale
nuovi set, diff, banco compatibile, regressione e rollback. Distribuzione dati tramite
nuova release store, non bulk/artwork nei browser. Nessuna pubblicazione automatica.

Fine-tuning, conversione ONNX (eventuale prova di due ore), geometria avanzata e
embedding più grandi sono fuori dal percorso critico. Altro training richiede
errori attribuiti e piano/budget separati. Nessun backend, altro port o Lyceum prima
dei relativi consumer. Ogni incremento riporta prove, limiti e stato reale.


## Emendamento approvato dopo inventario — 2026-10-25

Il proprietario accetta SCF-142 e approva il manifest corretto da 60.176 riferimenti,
con tetto 61.000 e 48 ore cumulative massime; restano 8 GiB immagini, 3 MiB/immagine,
16 GiB temporanei e 8 GiB liberi. Questi sono limiti, non tempi attesi né un aumento
automatico. La proposta iniziale 60.000/24 ore sopra resta storica. Richiesta esplicita
di misurare/correggere il trasporto seriale prima del lotto lungo; riusare tool
esistenti e connessioni, rispettare errori e Retry-After. Manifest/proposta/approvazione
sono vincolati da hash nella ricerca esterna; nessuna pubblicazione autorizzata.
