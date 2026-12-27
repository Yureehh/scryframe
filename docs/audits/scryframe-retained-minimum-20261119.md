# Scryframe research — seconda pulizia, 19 novembre 2026

Il proprietario autorizza la rimozione del materiale non necessario, conservando
ciò che serve all'estensione e alla manutenzione. La ricerca passa da circa
**16,08 a 11,51 GiB** (`du`). Il volume Data risulta al **68%, con circa 66 GiB
liberi** dopo l'operazione. APFS/hard link e scritture concorrenti impediscono di
attribuire il risparmio fisico sommando le dimensioni logiche delle copie.

## Eliminato o ritirato

- Due ambienti Python esterni ricostruibili: `cardvision-training-20261024` e
  `cardvision/.venv`. Conservati prima della rimozione `uv pip freeze` e
  `pyvenv.cfg`. Il checkout del toolkit e l'ambiente principale della suite restano.
- Ripulite 26 vecchie build completamente verificabili: dati duplicati eliminati
  solo dopo confronto SHA-256 con una copia canonica conservata. Codice compilato,
  font/crediti e ricevute conservati in piccoli ZIP verificati.
- Ripulite altre otto copie storiche parziali. I vecchi sigilli erano già diversi
  o i file mancavano: non sono stati dichiarati validi. I file effettivamente
  presenti sono stati inventariati con nuovi hash; codice archiviato e dati
  eliminati soltanto se identici a una copia canonica conservata.
- Asset unici lasciati in posizione. Le vecchie directory sono marcate
  `RETIRED-build.json`: non caricarle come estensioni funzionanti.

Riferimenti canonici confrontati: la build quotidiana e i due insiemi di input
release conservati (novembre 2026). Nessun nuovo download, training o pubblicazione.

Le ricevute e gli ZIP del codice sono sotto
`/Users/yureeh/scryframe-research/retained-minimum-20261119/` (circa 14 MiB).
`environments.json`, `retired-builds.json` e `partial-builds-pruned.json` registrano
percorsi, rimozioni e dati mantenuti. La riduzione logica dei file selezionati è
maggiore del risparmio fisico: molte copie condividevano già i blocchi.

## Conservato e verificato

- Tutti i **127 file della build quotidiana** corrispondono ancora ai sigilli.
- I tre collegamenti ai media della pagina di presentazione risolvono file esistenti.
- Stato, snapshot compressi e inventario del refresh mensile conservati.
- ZIP pubblico 1.0.2 e input necessari per nuove release conservati.
- Modelli originali, banchi, annotazioni, permessi, risultati unici e ricette conservati.
- Nessuna modifica a Chrome/Brave, al pacchetto dello store o all'ambiente Python
  principale del repository.

Non sono state ripetute prove native o la suite di test del codice: non è stato
modificato codice di prodotto. La verifica riguarda sigilli, copie archiviate,
asset mantenuti, collegamenti e stato dei dati.

## Prima di riprendere ricerca o ricostruire i banchi

I vecchi comandi che indicano gli interpreti eliminati richiedono ricreare
l'ambiente. Usare la versione registrata nel rispettivo `pyvenv.cfg`, quindi
installare il corrispondente file `*-packages.txt` con `uv pip install --python`.
I riferimenti editable puntano ai checkout conservati. Non usare il Python della
suite per installare PyTorch/ONNX o ampliare implicitamente il workspace comune.

Per riprodurre vecchie build, recuperare il piccolo ZIP di codice e gli asset
originali identificati dai sigilli, poi ricostruire e verificare l'intera generazione.
Un archivio di codice ritirato da solo non è un'estensione completa. L'eventuale
ripresa del training resta soggetta al piano/budget separato già concordato.

[Ripristino dei metadati compressi](../runbooks/scryframe/cold-storage.md).

## Quando il prodotto sarà finalizzato

Il pacchetto installato dallo store è autonomo. Le build caricate da cartella,
la presentazione locale e il refresh attuale dipendono ancora da percorsi della
ricerca: non cancellare l'intera directory prima di spostare/verificare quei
consumatori. Un rilascio pubblico non elimina la necessità di manutenzione.

L'archivio minimo deve mantenere codice/lock/pin, modelli e banchi approvati,
metadati/provenienza e licenze, ricevute/checksum, un pacchetto di ripristino e le
ricette di aggiornamento. Temporanei, build di prova e ambienti ricostruibili
possono essere rimossi; risultati unici e annotazioni non diventano cache perché
il prodotto è stato pubblicato. Un'eventuale ulteriore eliminazione della ricerca
storica va distinta dalla chiusura tecnica della release.
