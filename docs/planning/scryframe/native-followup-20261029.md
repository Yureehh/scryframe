# SCF-108/118 — seguito delle prove native

Aggiorna, senza cancellare il tentativo precedente, il
[rapporto di recupero](recognition-recovery-20261029.md). Stessa build privata
installata, modelli originali, banco e soglie invariati. Le prove precedono il
piccolo incremento diagnostico descritto sotto. Nessuna immagine reference
acquisita, training, nuovo permesso o pubblicazione.

## Brave: recupero locale confermato

Su Brave 156.1.98.60, nuova scheda locale e pannello inizialmente chiuso:
Start → caricamento modelli → sorgente video diretta → Restore Balance → Brainsurge
→ Stop/Capture off. Le immagini Scryfall sono visibili e coerenti con i due bersagli
MTGO in mano. La successiva navigazione nella stessa scheda e un secondo avvio
con pannello già aperto sono riusciti.

La fixture compatta è separata dalla precedente: `compact-fixture.html` contiene
lo stesso video MP4, con elemento video alto al massimo 300 CSS pixel. Rende i
bersagli raggiungibili dall'input nativo, senza cambiare risoluzione della sorgente,
modello o coordinate nel worker. Non è una modifica alla UX del prodotto.

Ricevuta e immagini private sotto
`/Users/yureeh/scryframe-research/recognition-recovery-20261029`:
`brave-local-recovery-validation.json`, `brave-restore-balance.png`,
`brave-brainsurge.png`. La vecchia fixture e i suoi hash sono preservati.

Correzione dell'interpretazione precedente: l'albero accessibilità può riportare
«Unable to play media» anche mentre lo screenshot mostra il video. Quel testo,
da solo, non dimostra un errore di decodifica. La precedente scheda vuota e gli
errori di Start restano osservazioni reali; non è stata però isolata la loro causa.
L'ipotesi del riuso del pannello non è confermata: anche un avvio con pannello
già aperto è riuscito. Non è stata applicata una patch speculativa al controllo
di autorizzazione della cattura.

## Twitch: acquisizione verificata, continuità ancora da provare

Tutte le prove sono su nuove schede dell'assistente; nessun accesso, messaggio,
follow o sottoscrizione effettuato. Nessuna ripresa scaricata o dataset creato.

| Player visitato | Esito osservato | Cosa non dimostra |
| --- | --- | --- |
| d00mwake | Canale offline durante questa prova | Nessuna evidenza live |
| IsThatTrueHero, live Arena | Avvio riuscito, sorgente diretta e contorni; i bersagli provati restano non identificati | Nessuna correzione del matching Arena |
| hypperttv, live MTGO Standard | Avvio e sorgente diretta riusciti; l'accessibilità della sidebar mostra transitoriamente Mightform Harmonizer, Shipwreck Marsh e Llanowar Elves durante la visione | Non è una misura di accuratezza né una prova stabile di tutte e tre le corrispondenze |

Per Shipwreck Marsh il punto è stato scelto su una carta visibile coerente, ma
lo screenshot salvato successivamente mostra già Unknown e un tavolo cambiato:
non usarlo come prova visiva positiva. È conservato con il nome esplicito
`brave-twitch-after-transient-preview.png`. La precedente comunicazione in chat
va quindi letta come osservazione di un'anteprima transitoria, non come pass
completo della live. Restano astensioni e risultati intermittenti.

La riproduzione nativa ha un limite aggiuntivo: il drag usato per muovere il
puntatore cambia anche lo stato Play/Pause del player Twitch; l'albero mostra
alternativamente i comandi Play e Pause dopo tali azioni. Una prova manuale senza
clic è necessaria per separare questo effetto dell'automazione dalla continuità
del riconoscimento. Non si attribuisce il fenomeno a un bug del modello o della
cattura senza ulteriore evidenza. Nessuna soglia abbassata per ottenere un pass.

Stop verificato dopo entrambe le live. Chiuse soltanto le due schede di prova
create in questo seguito; schede del proprietario preservate, cattura spenta.
Chrome non è stato modificato: conserva la build già verificata nel rapporto
precedente. Non si ripete una vasta matrice né si dichiara eseguito un test YouTube
in questo seguito.

## Stato e seguito concreto

Il recupero locale ha ora evidenza effettiva su Chrome e Brave. SCF-108 resta
aperta per Arena, parziali/artwork e validazione del dominio digitale; il pilota
artwork non è promosso. SCF-118 conserva Start intermittente e la verifica manuale
della continuità Twitch. Le due prove non chiudono la matrice siti/OS.

SCF-020 ha una consegna distinta in
[revisione del contenitore baseline](baseline-parent-review-20261029.md), con
verifica di 25 hash e senza nuova inferenza. SCF-106/119 restano consegne già
pronte in review; SCF-105/120 richiedono il feedback del proprietario. Nessun
Done nuovo viene dedotto dal semplice proseguimento del goal.

## Diagnostica minima per il prossimo avvio fallito

Due soli messaggi costanti nella console del service worker distinguono pannello
autorizzato non disponibile e inizializzazione della cattura fallita. Nessun URL,
stream ID, errore grezzo del browser o fotogramma è copiato nel log. Nessun nuovo
protocollo, permesso, pannello o retry automatico. Arresti volontari e pagine
vietate non producono il secondo messaggio. Non è una correzione della causa
intermittente ancora sconosciuta.

Due regressioni sono fallite prima della modifica e passate dopo: assenza del
pannello autorizzato; errore di cattura contenente un URL/token fittizio che non
deve essere riportato. Build TypeScript strict e **217 test estensione passati**.
Modifica manualmente revisionata nei soli due rami del background e nei test;
nessuna semplificazione dei file con lavoro preesistente o modifica di autorizzazioni.

Pacchetto sigillato `browser-start-diagnostics`, 74 file verificati. Tutti gli
asset e il manifest sono identici alla build precedente; soltanto il codice e la
provenienza del nuovo build cambiano. Installazione atomica nel percorso V10
quotidiano, copia precedente conservata in
`maintenance-20261026/browser-v10-before-start-diagnostics-20261029`.
Reload osservato in Chrome e Brave, senza avviare una nuova cattura; ricevuta
`start-diagnostics-reload-verification.json`. Le anteprime sopra sono state provate
prima dell'aggiunta dei log; nessuna nuova accuratezza viene dedotta dal solo Reload.

Il primo comando preparatorio usava un percorso relativo alla root dalla directory
dell'app e ha prodotto FileNotFoundError: ripetuto con root assoluta, nessun sorgente
alterato dal tentativo. Il primo pytest completo ha concluso con 515 pass, 10 skip
e un fallimento Pokémon: output CLI già presente, FileExistsError. Nessun output
preesistente cancellato né codice Pokémon modificato; ripresa completa con basetemp
esterna nuova: **516 passati, 10 saltati, 269,12 s**. Sync locked, Ruff check/format
(359 file) e mypy strict (141 sorgenti) passati. Ricevuta e log finali conservati
nel research root in `recognition-recovery-20261029/followup-checks.json` e `checks/`.

Verificati anche hash delle evidenze/build, consistenza dei 97 ID della board,
link, dipendenze e assenza di cicli; `git diff --check`. I risultati del rapporto
precedente restano distinti dai nuovi controlli.

## Riscontro successivo del proprietario — 2026-10-29

Il proprietario accetta esplicitamente SCF-020, SCF-106 e SCF-119: la board le
porta a Done. Segnala contemporaneamente che, nella prova manuale senza clic,
MTGO e Arena su Twitch non mostrano anteprime utili pur rilevando il puntamento.
Questo riscontro prevale su qualsiasi lettura ottimistica delle osservazioni
transitorie sopra. SCF-108/118 restano aperte e prioritarie; nessun pass Twitch.
