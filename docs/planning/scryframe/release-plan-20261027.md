# Scryframe 1.0.0 — percorso minimo verso Chrome Web Store

Aggiornamento 1 novembre: Arena è esclusa dai requisiti del prodotto, anche futuri.
MTGO e tabletop sono il focus corrente; Endstep ha prove separate. Per browser e
OS fa fede il [piano aggiornato](browser-roadmap-20261101.md).

Aggiornamento 28 ottobre: SCF-115/116/117 accettate Done; delle 37 voci residue,
8 sono consegne, 6 contenitori e 23 successive/condizionali. Il lotto corrente è
nella [checklist condivisa](viewer-checklist-20261028.md); stato soltanto sulla board.
I conteggi a 40 e gli undici deliverable descrivono il piano prima di queste chiusure.

## Decisioni e stato

Il proprietario seleziona Chrome Web Store pubblico e ricercabile come primo canale,
Chrome/Brave iniziali, versione 1.0.0 e contatto yureefabbri@gmail.com.
Nessun port aggiuntivo, nuovo training o prova prestazionale prolungata blocca
la prima uscita. Non sono autorizzati push, pagamenti/account o invii allo store
come effetto collaterale della pulizia e dell'audit.

[SCF-088/100 sono accettate nel perimetro privato](v10-private-closure-20261027.md).
Il banco, le immagini e i modelli mantengono gate di distribuzione distinti.
Il numero 1.0.0 non certifica il 95% né supporto universale.

## Perché il vecchio totale era 40

La board conserva gli ID, senza cancellare evidenze o inventare chiusure:

| Tipo | Numero | Trattamento |
| --- | --- | --- |
| Consegne per la prima uscita | 11 | Corsia attiva della board |
| Contenitori/revisioni di ambito | 6 | Nessuna duplicazione di implementazione |
| Espansioni, condizionali e post-v1 | 23 | Fuori dal percorso di prima uscita |

SCF-137 non richiede più un chooser: l'hover è già implementato in SCF-100.
Conserva soltanto la revisione UX durante SCF-120. SCF-020/041/050 sono riepiloghi
da accettare sulle prove dei figli; SCF-031 è condizionale al training; SCF-060
riguarda la successiva presentazione Strixia. Nessuno diventa Done per rinvio.

## Ordine di esecuzione proposto

### Lotto 1 — confezionamento e provenienza, SCF-115

1. Correggere percorso Windows e controllo di appartenenza dell'output.
2. Rendere il fallimento del builder pulito, preservando destinazioni preesistenti.
3. Registrare commit/dirty state del codice Scryframe e hash degli input locali;
   produrre un archivio pubblico senza ricevute o percorsi privati.
4. Aggiungere test CLI con input fittizi per successi/fallimenti e rollback.

Done: archivio completo, hash e procedura ripetibile; nessun dato privato/asset
non approvato pubblicato. Esiti e gap del [Ponytail audit](../../audits/scryframe-20261027.md)
sono il punto di partenza, non una nuova architettura.

### Lotto 2 — licenza, crediti e privacy, SCF-116/117

Concludere il [dialogo sulle scelte](../../../products/scryframe/release-decisions.md);
verificare licenze/notices effettivi dei modelli e componenti distribuiti, immagini
e banco. Preparare disclaimer ufficiale, attribuzioni e privacy policy coerenti
con una traccia di rete effettiva. Testare messaggi ostili, CSP e permessi sul
pacchetto destinato allo store. Nessun cambio di licenza della root.

Done: inventario con decisione esplicita per ogni artefatto, crediti conservati,
richieste immagine dichiarate, nessun upload di frame o codice remoto.

### Lotto 3 — prove utenti e condizioni supportate, SCF-105/106/118/120

Il proprietario e i tester provano YouTube/Twitch e le bifacciali. Campione breve
di casi ordinari, Stop/ripresa, navigazione, unknown ed errore; niente settimane
di ottimizzazione degli edge case. Consolidare 137 nella revisione del vero hover.
Verificare Windows prima di pubblicizzare quella combinazione; la CI Node da sola
non è una prova del browser. Correggere blocchi riproducibili; documentare gli
altri limiti e i player non supportati. La distribuzione ai tester richiede
comunque la precedente decisione sui diritti degli artefatti.

Done: matrice con versioni/esiti reali, difetti bloccanti risolti, feedback UX
accettato. Non conteggiare test non eseguiti come passati.

### Lotto 4 — documentazione e verifica pubblica, SCF-119/121

Istruzioni installazione/Stop, limiti, supporto/rimozioni e policy pubblica.
Congelare candidato e criteri prima del test quantitativo; usare solo fonti e
budget approvati, conservando indipendenza e Unknown. Il 95% resta obiettivo: un
risultato insufficiente richiede una decisione di prodotto o un miglioramento,
non una percentuale inventata. SCF-088 privata non viene riaperta per questo.

Done: documentazione accessibile e claim corrispondenti alle prove. Materiale
insufficiente viene dichiarato come gap preciso, senza scaricare altro implicitamente.

### Lotto 5 — approvazione artefatti e invio, SCF-051/122

Rivedere pacchetto esatto, screenshot, permessi e dichiarazioni della scheda.
Concludere i gate rimasti, poi inviare tramite l'account sviluppatore autorizzato.
La revisione dello store è un esito esterno; non promettere disponibilità immediata.
Brave usa la stessa pagina Chrome Web Store.

## Cosa non aggiungiamo alla v1

Training o geometria aggiuntiva senza evidenza, ulteriori formati non verificati,
certificazioni di player non provati, updater completo, profiling/soak prolungati, Firefox,
Safari, Edge o dashboard Strixia/Lyceum. Queste storie conservano ID e ambito per
quando avranno un consumatore o un problema reale. Stop, freschezza e sicurezza
non sono fra i tagli.

## Verifica di questa revisione

Solo documentazione e dipendenze di pianificazione. 97 ID unici preservati,
nessuna storia futura promossa a Done. Controllare target/assenza di cicli e link
prima del commit. Prossimo incremento raccomandato: il Lotto 1, non altri modelli.
