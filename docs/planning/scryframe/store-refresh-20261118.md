# Chiusura del lotto e aggiornamento della scheda Google — 18 novembre 2026

Il proprietario accetta 060/114/149 e autorizza l'aggiornamento della scheda
Google. Board verificata: 93 Done, nessuna In Progress/In Review/Backlog;
132 On Hold e 123 continuativa restano le due voci operative. Le sei schede
training/Safari rimangono fuori perimetro, non vengono falsamente completate.

## Scheda Chrome Web Store

Dashboard autenticato: 1.0.2 Published — public. La copia web indicizzata mostra
ancora una pagina di quattro giorni prima; non usata come stato corrente.

Descrizione aggiornata: istruzioni, dieci formati, immagini inglesi, elaborazione
locale, richieste Scryfall, limiti, Arena esclusa, crediti e avviso Wizards intatto.
Due schermate reali sostituiscono la carta fittizia e il vecchio selettore; aggiunti
riquadri promozionali 440×280 e 1400×560. PNG RGB senza alpha, dimensioni verificate.
I sei file UI popup/sidebar catturati sono identici al pacchetto pubblico 1.0.2.
Artista e copyright della carta intera conservati. Nessuna percentuale o promessa
di compatibilità universale. Nessun ZIP, permesso o dichiarazione privacy cambiato.

Il proprietario autorizza la rimozione delle due vecchie immagini al messaggio
«si», dopo l'avviso non annullabile del dashboard; copie originali conservate in
`release-notices-20261102-v1/store-handoff/`.

Testo, fonti grafiche, ricette e hash sono nella cartella privata
`final-batch-20261117/store-refresh-20261118/`, inventario `asset-inventory.json`.
Le immagini e i media non vengono aggiunti a Git.

## Trailer

Il proprietario indica il canale <https://www.youtube.com/@jurifabbri538>.
Il dashboard conferma che è il canale dell'account collegato. Il modulo d'invio
chiede l'accordo ai Terms of Service/Community Guidelines: il proprietario conferma
«si confermo», incluso il pubblico generale e non appositamente per bambini.
Visibilità autorizzata Non in elenco; nessuna monetizzazione.
L'artefatto è `scryframe-full-procedure-v3-10s.mp4`, con provenienza nel manifest
`full-procedure-provenance.json`. È un montaggio dichiarato, non uno screencast
continuo o una misura di latenza. Titolo e descrizione preparati, crediti conservati.

## Verifica locale

- Board: 101 ID unici, dipendenze esistenti e grafo aciclico; 93 Done.
- Quattro immagini nelle dimensioni previste, PNG truecolor senza alpha.
- UI catturata confrontata con i sei file del pacchetto pubblico: identica.
- `git diff --check`: passato. Nessuna modifica funzionale del runtime in questo incremento.

## Primo invio e impedimento temporaneo (superati)

Aggiornamento dei soli metadati **inviato il 18 novembre**. Osservata la ricevuta
«Your extension was submitted for review», poi lo stato **Pending review**.
Pubblicazione automatica selezionata; non è ancora confermata la nuova scheda
pubblica. Nessun ZIP caricato: la versione del pacchetto resta 1.0.2.
Ricevuta privata `submission-receipt.json`, prova visiva `google-submitted.png`.

Il proprietario conferma termini e audience. Il trailer non è ancora stato
caricato: YouTube Studio resta senza contenuto visibile dopo il tentativo di
aprire Select files, mentre la scheda Google continua a rispondere. Ricarica
normale, ricarica senza cache, nuova navigazione all'upload ufficiale e
ricollegamento del controllo non hanno ripristinato il modulo. Nessun file
selezionato, nessun video o ID creato: non è un upload fallito da duplicare.
Richiesto al proprietario il solo clic manuale su Select files; nessuna nuova
autorizzazione su termini/pubblico richiesta. Campo video dello store ancora
vuoto. Il link verrà aggiunto soltanto dopo un caricamento realmente verificato;
l'invio Google corrente Pending review rimane intatto.


### Ripresa dopo l'autorizzazione YouTube

Il modulo è poi tornato visibile; la diagnostica temporanea è stata chiusa.
Il pulsante Select files resta però senza effetto tramite input nativo AX e
tastiera; un tentativo con coordinate ha restituito noWindowsAvailable.
Ricollegamento della finestra e Raise non hanno aperto il selettore. La causa
non è stata attribuita a rete, account o browser senza evidenza. Richiesto al
proprietario soltanto il clic manuale su Select files. Non sono stati selezionati
file né creati video; termini, pubblico e destinazione sono già autorizzati e
non vanno nuovamente richiesti per questa stessa operazione.


## Esito finale verificato — 18 novembre

Il nuovo tentativo ha aperto correttamente il selettore: caricato una sola volta
il trailer, completati elaborazione e controlli YouTube («No issues found»).
Titolo, descrizione con provenienza e crediti, miniatura dal video e audience
«No, it's not made for kids» salvati. Osservata la conferma «Video published»
con visibilità **Unlisted**: <https://youtu.be/RHq_BEUeHAw>.
La descrizione dichiara il montaggio e i tempi di inizializzazione tagliati;
non presenta il video come screencast continuo o benchmark.

Il primo invio Google è stato riportato a bozza tramite Cancel review per
aggiungere il trailer. Dopo il refresh del modulo, il campo Global promo video
è stato compilato, salvato («Item saved») e reinviato insieme a descrizione,
due screenshot e due riquadri promozionali. Osservata nuovamente la ricevuta
«Your extension was submitted for review», quindi **Pending review**, con URL
video presente nel campo. Pubblicazione automatica selezionata. La precedente
1.0.2 rimane pubblica; non è stato caricato alcun nuovo ZIP.

Prova visiva privata: `store-refresh-20261118/google-trailer-submitted.png`;
ricevuta aggiornata in `submission-receipt.json`. Il blocco YouTube descritto
sopra è storico e risolto. Resta soltanto l'esito della revisione Google.
