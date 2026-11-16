# Lotto prove utenti — 28 ottobre 2026

SCF-105/118/120 condividono questa checklist. La board è l'unica autorità di stato.
Avvio anticipato approvato: preparare la beta non autorizza ancora a inoltrare
pesi/banchi agli amici. Prima prova del proprietario; successiva condivisione solo
dopo verifica dei diritti del pacchetto esatto. Nessun frame viene acquisito per
ricerca come effetto collaterale della visione o del feedback.

## Una prova breve, tre tipi di evidenza

Usare la build privata 1.0.0, annotando anche il nome/hash del pacchetto: il solo
numero 1.0.0 non distingue gli incrementi privati. Annotare browser/versione,
OS, formato e tipo di player. Esito consentito: Pass, Fail, Non provato,
Non supportato; non trasformare un caso non provato in successo.

| Caso | Chrome | Brave | Note/riproduzione |
| --- | --- | --- | --- |
| YouTube registrazione: avvio e prima anteprima | Non provato | Non provato | |
| Twitch live/VOD: hover fra carte diverse | Non provato | Non provato | |
| Player HTML5/custom e iframe | Non provato | Non provato | |
| Pin/unpin, pausa/ripresa, Stop | Non provato | Non provato | |
| Seek, camera cut, fullscreen e cambio pagina | Non provato | Non provato | |
| Bifacciali e cambio faccia | Non provato | Non provato | |
| Carte adiacenti, sovrapposizioni, dado sopra | Non provato | Non provato | |
| Unknown, immagine indisponibile e pagina vietata | Non provato | Non provato | |

Per ogni difetto: azione, atteso, osservato, build e condizioni. URL/screenshot
sono facoltativi e vanno revisionati prima di condividerli. Niente raccolta
automatica, account Scryframe, download di video o upload di gameplay.

SCF-105 usa la matrice siti/player; SCF-118 i casi di regressione; SCF-120 il
feedback sull'utilità e la comprensibilità. SCF-137 valuta qui l'hover già esistente,
non introduce un chooser. Non richiedere settimane di stress test.

## Parte tecnica dell'assistente — SCF-118

Riutilizzare le evidenze di runtime-delivery-20261022, runtime-recovery-20261022, controls-lifecycle-20261023,
v10-private-closure-20261027 e release-increment-20261028 senza contarle come nuove
prove. La suite corrente copre inizializzazione fallita, fallback/asset corrotti,
risposte/sessioni obsolete, Stop durante caricamento/elaborazione e perdita sorgente.
I test con worker simulati non equivalgono a prove native di tutti i backend.
Ripetere soltanto le verifiche interessate dalle nuove modifiche, registrando comando,
versione, esito e limiti. Windows rimane non verificato fino a una prova effettiva.

### Seguito tecnico del 29 ottobre

Le prove dell'assistente non compilano al posto tuo la matrice di utilità/UX sopra.
[Evidenze native aggiornate](native-followup-20261029.md):

| Controllo tecnico | Evidenza | Limite |
| --- | --- | --- |
| Carte MTGO in mano su video locale | Chrome e Brave: Restore Balance, Brainsurge, immagine/link presenti e Stop | Non è ancora tutta la mano o ogni player |
| Avvio Twitch live | Brave: avvio e sorgente diretta su Arena e MTGO | Precedenti errori intermittenti non isolati |
| Identità su Twitch live | Anteprime transitorie osservate nella sidebar MTGO; Arena provata resta Unknown | Stabile corrispondenza visiva e fluidità manuale da confermare; drag dell'automazione cambia Play/Pause |
| Build con diagnostica Start | 217 test/strict build; 74 file sigillati; Reload Chrome/Brave osservato | I log distinguono lo stadio, non risolvono la causa intermittente |

Nessun nuovo Pass per pin, bifacciali, fullscreen, iframe, YouTube o Windows viene
dedotto da questi controlli. SCF-020 è stata poi accettata dal proprietario il
29 ottobre; non richiede un'altra campagna per rieseguire esperimenti già conclusi.

### Seguito tecnico del 30 ottobre

[Matrice nativa aggiornata](native-matrix-followup-20261030.md): live Arena
Chrome con primo Start fallito e secondo riuscito, sorgente diretta e Unknown;
pausa/ripresa/Stop verificati. Nessun pass di identificazione Arena. Brave in timeout,
nessuna cattura avviata. 219 test estensione rieseguiti e passati. Questi risultati
integrano la parte tecnica, senza compilare il feedback UX del proprietario.

Ulteriore prova nella stessa [matrice](native-matrix-followup-20261030.md): Twitch
VOD MTGO mostra correttamente Ygra e Phyrexian Tower in mano, immagini/link e pin;
navigazione interrompe la cattura, riavvio e Stop verificati. Start a 36,3 secondi
con pannello chiuso riesce: ipotesi di sospensione non confermata. Nessun pass
generale di stabilità, live, Arena, Brave o feedback utente.

Seguito YouTube sulla stessa build: Thought-Knot Seer nella mano MTGO, immagine e
link corretti, Stop verificato. Pagina interna Chrome rifiutata con Start
disabilitato. [Ricevute e limiti nella matrice](native-matrix-followup-20261030.md).
Brave ancora in timeout; nessuna compatibilità generale o chiusura implicita.

Blocchi: crash, Stop inefficace, risultati di una vecchia sessione, violazioni di
sicurezza/privacy e flussi ordinari inutilizzabili. Mancate letture difficili e
astensioni prudenti restano limiti documentati. MTGO rimane in SCF-108; misure
complete hover→immagine in SCF-110. Nessuna riapertura automatica della 088 privata.

## Le 37 voci residue all'avvio

| Gruppo | Conteggio | ID e trattamento |
| --- | ---: | --- |
| Consegne store | 8 | 105/106/118/119/120/121/051/122: tre avviate, dipendenze di chiusura conservate |
| Contenitori/revisioni | 6 | 020/041/050 riassumono figli; 137 UX nella 120; 031 training condizionale; 060 Strixia |
| Training mirato dopo feedback | 2 | 096/098: esperimento previsto dopo diagnosi, piano dati/budget separato; sostituzione modelli condizionale ai risultati |
| Formati/digitale | 2 | 145/108: non bloccano tabletop |
| Prestazioni/artefatti/opzioni | 5 | 110–114: misure prima delle modifiche; nessun soak lungo per la v1 |
| Manutenzione release | 1 | 123: successiva alla pubblicazione |
| Fattibilità/port browser e OS | 10 | 065, 124–132: prove per ogni port, non repackaging dichiarato compatibile |
| Strixia/Lyceum | 3 | 133–135: dopo artefatti reali, nessun backend nuovo |

Nessun rinvio diventa Done e nessun ID viene eliminato. Review finale e 106 sono
il lotto immediato; 119 documentazione/supporto; 121 valutazione pubblica; 051/122
approvazione e pubblicazione. Solo accettazione del proprietario chiude una storia.
