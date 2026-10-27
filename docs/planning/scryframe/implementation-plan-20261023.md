# Scryframe — piano di implementazione approvato, 2026-10-23

Direzione approvata dal proprietario: estensione privata utile sulle riprese tabletop,
poi copertura Modern → Standard → Pioneer. Il primo incremento autorizzato è A,
senza contorni. La [board](kanban.md) rimane l'unica autorità per stati e dipendenze;
nessuna consegna parziale chiude SCF-088 o SCF-100.

## Ordine e criteri di passaggio

| Incremento | Ambito e criteri osservabili |
| --- | --- |
| A — SCF-100 | Pixel di un video accessibile nel runtime offscreen/worker esistente; rilevamento, embedding, ricerca e anteprima reali in Chrome e Brave. Ripiego tab senza contorni quando il video non è leggibile. Nessun secondo motore, permesso aggiunto o cambio soglie. |
| B — SCF-100 | Coordinate video/fotogramma/CSS, contorni discreti per facce rilevate anche Unknown, bersaglio evidenziato e comando accessibile nella barra. Carte adiacenti/sovrapposte/ruotate, dadi, zoom, scrolling, resize e fullscreen verificati. Nessuna deduzione delle carte nascoste o dell'ordine dalla sola confidenza/dimensione. |
| C — catalogo | Circa 500 identità Oracle/face distinte, un riferimento inglese per identità, associazioni alle stampe conservate. Liste Modern documentate più campione deterministico non selezionato sugli errori osservati. Normali e Sagas singole. Manifest congelato prima del download e budget sottoposto a revisione. |
| D — SCF-088 | Nuove annotazioni da campionamento congelato prima delle predizioni; condizioni difficili e intervalli negativi. Confronti globali col vero rotation retry, Unknown espliciti, precisione/copertura/falsi tooltip/tempi/memoria; broadcast separato da carte fisiche. |
| E — SCF-089–094 | Inizializzazione trainabile verificata, ambiente Mac esterno fissato, forward/backward/update/finiteness/salvataggio/ripristino/export prima CPU poi MPS. Recupero provato prima di lavori lunghi. |
| F — SCF-095–098 | Esperimento riconoscitore Magic obbligatorio prima della beta ampia. MobileNetV3-Small/128 invariati, trainer e sintetici upstream. Detector fisso nel primo confronto; training detector solo se giustificato da localizzazione. Banco specifico e parità ONNX per candidato. |
| Espansione/beta | Modern progressivo, poi Standard e Pioneer, formati come metadati deduplicati; MTGA/MTGO/Endstep valutati separatamente. Aggiornamento/rollback dell'insieme modello-banco-catalogo, sessioni lunghe, sicurezza/accessibilità/diritti e pubblicazione approvata. |

## Contratto A

La lettura viene eseguita dal background con `scripting.executeScript` nel mondo
isolato e sul documento esatto della sessione. I messaggi del content script
restano solo geometrici; nessun ponte con JavaScript della pagina.

Ogni fotogramma è associato a scheda/documento/sessione/generazione geometrica/
sequenza. Un solo fotogramma pendente, acquisizioni al massimo 2 Hz, freschezza
massima due secondi dall'acquisizione. PNG senza perdita, ridimensionamento
proporzionale entro 1920×1080, massimo 8 MiB immagine/12 MiB messaggio; controlli
sia sull'header sia sulle dimensioni decodificate. Risultati scaduti e sessioni
obsolete non vengono mostrati. Nessuna persistenza o trasmissione remota di frame.

A conserva attiva la cattura della scheda per geometria/ciclo di vita/ripiego:
non rappresenta ancora un risparmio misurato delle risorse di cattura.
La [consegna A](direct-video-runtime-20261023.md) distingue codice, prove e limiti.

## Sicurezza dei futuri contorni — B

Solo la sorgente video diretta verificata può avere contorni. Devono essere
invalidati dopo seek, cambio sorgente/geometria, navigazione, pausa, Stop o scadenza.
Se la sorgente diretta fallisce mentre ci sono contorni, rimuovere i contorni e
sospendere il riconoscimento. Solo una nuova attivazione può usare tab capture
senza contorni: nessun passaggio silenzioso su pixel potenzialmente contaminati.
La prova isolata precedente non certifica questa integrazione.

## Catalogo e valutazione — C/D

Prima di anticipare le storie di espansione, aggiornare le dipendenze sulla board.
Congelare fonti, criterio e selezione di 500 identità prima dell'acquisizione;
presentare quantità, spazio stimato e limite totale. Massimo 3 MiB per immagine,
riserva disco 2 GiB. Misurare caricamento/memoria/ricerca prima di cambiare limiti
agli asset. Varianti artistiche in generazioni distinte; 500 riferimenti non sono
l'intero Modern. Cancellare originali e derivati dopo verifica, conservando URL,
hash, provenienza e ricette. Nessuna acquisizione massiva è autorizzata implicitamente.

Preservare il controllo originale 64 e il candidato separato 66. Distinguere
catalogo mancante, mancata rilevazione, bersaglio errato, riconoscimento e astensione.
Non forzare nomi quando la fonte è illeggibile. Conservare l'obiettivo provvisorio
95% di precisione fra predizioni mostrate su carte leggibili; congelare copertura,
latenza e falsi tooltip dopo misure di sviluppo e revisione del proprietario.

La seconda registrazione resta chiusa fino a candidato/protocollo congelati e
verifica dell'indipendenza. Il Modern storico non certifica da solo quello attuale.

## Lineage e promozione — E/F

Verificare prima checkpoint CardVision compatibili e con provenienza; nessun
contatto all'autore senza autorizzazione separata. In assenza di checkpoint usare
l'inizializzazione ImageNet supportata upstream, descrivendo un nuovo riconoscitore
Magic, non la continuazione esatta dell'ONNX. Conservare i modelli Riftbound
originali immutati come controllo. Il rilascio ONNX non è un checkpoint trainabile.

Dati autorizzati, partizioni per registrazione e valutazione dedicata su identità
non viste. Non dichiarare resume esatto quando vengono ricaricati soltanto pesi.
Il candidato viene promosso solo con miglioramento della copertura e criteri
congelati di precisione/prestazioni/regressione rispettati. Il training può
concludersi con un candidato respinto. Nessun training parte implicitamente ora.

## Regole di consegna

Per ogni incremento: ambito limitato, test mirati, evidenza effettiva e limiti.
TypeScript strict/build/test estensione; locked uv sync, Ruff check/format, mypy e
pytest per modifiche sostanziali. Verificare input ostili/eccessivi, sessioni vecchie,
Stop durante elaborazione e fallimenti sorgente. Solo accettazione del proprietario
porta una storia a Done. Nessuna pubblicazione Git, backend o telemetria aggiuntiva.
