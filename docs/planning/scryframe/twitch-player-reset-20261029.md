# SCF-108/118 — reset del player e riscontro utente

## Stato effettivo

Aggiornamento dopo lo sblocco del Mac: **Reload Brave completato**, conferma UI
«Reloaded», scheda tecnica chiusa senza modificare le pagine del proprietario.
Chrome era già sulla build pulita. La prova ORB separata è stata approvata ed
eseguita: [risultati e immagini eliminate](artwork-geometry-results-20261029.md).
I blocchi di sblocco/acquisizione descritti sotto sono storici; la prova live
Brave e il problema di riconoscimento Arena restano aperti.

Il proprietario segnala che Twitch MTGO e Arena non producono anteprime utili,
anche senza clic e con hover/contorni visibili. La segnalazione mantiene il bug
aperto: le osservazioni native transitorie del rapporto precedente non sono un
pass. SCF-020/106/119 sono invece accettate esplicitamente e passano a Done.

## Difetto riprodotto e correzione limitata

In `content.ts` il MutationObserver su stile/classe/hidden del video e dei suoi
antenati chiamava sempre `invalidate()`. Anche una modifica puramente estetica
incrementava la generazione geometrica e riavviava il dwell. Il background
propaga la generazione al documento offscreen, che cancella il riconoscimento
e rifiuta i risultati della generazione precedente. Se gli eventi si ripetono,
un lavoro valido può essere interrotto continuamente. Questo difetto è provato
con fixture; non è ancora osservato causalmente nella live del proprietario.

L'observer ora ricontrolla il puntamento e la geometria con il percorso esistente.
Un rettangolo cambiato continua a invalidare; mapping non supportati invalidano
anche la generazione, così un risultato in volo non può ridisegnare vecchi
contorni. Un campione nullo rimuove subito i contorni. Nessun nuovo protocollo,
permesso, soglia, modello, download o caricamento dei fotogrammi.

Regressione aggiunta in `tests/content.test.mjs`: una mutazione cosmetica non
incrementa la generazione, mentre uno spostamento reale sì. Prima della patch
fallisce con 3 generazioni invece di 2; dopo passa. Il secondo controllo conserva
l'invalidazione per trasformazioni non supportate. Revisione manuale mirata per
non includere le modifiche preesistenti della branch; nessun refactoring, commit
o push.

## Build ed esecuzione

Candidata sigillata esterna: `recognition-recovery-20261029/browser-player-mutations-v2`.
74 file verificati; rispetto a `browser-start-diagnostics` cambia soltanto
`content.js`, oltre alla ricevuta di provenienza. Manifest, modelli, cataloghi,
banche e soglie sono invariati. Installata atomicamente nel percorso V10 privato
esistente; rollback `maintenance-20261026/browser-v10-before-player-mutations-20261029`.
**Reload Chrome/Brave e prova live non completati.** Non dichiarare il bug risolto.

La traccia diagnostica temporanea contiene soltanto metadati locali, senza pixel,
URL o rete. I quattro file originali della build quotidiana sono stati ripristinati
e tutti i 74 sigilli verificati prima dell'installazione della candidata pulita.
La copia strumentata separata `browser-live-trace` non è una build distribuibile;
non è stata installata. Nessuna traccia è attiva nella build quotidiana.

Nel profilo Chrome QA, aperto separatamente, il selettore macOS lascia Select
disabilitato sulla directory corretta, anche selezionandola dalla cartella padre.
Tentativo annullato senza installare l'estensione. Le azioni da tastiera native
non hanno sempre effetto e un tentativo ha restituito noWindowsAvailable; le
azioni AX successive hanno consentito di chiudere il selettore. Brave è passato
su una pagina di accesso del proprietario: nessuna interazione con quella pagina,
nessun riavvio e nessuna cattura avviata in questo seguito.

## Verifiche effettive e limiti

- Build TypeScript strict e 219 test estensione passati.
- Sync locked, Ruff check/format e mypy passati.
- Pytest completo con basetemp esterna nuova: 516 passati, 10 saltati, 288,02 s.
- Board: 97 ID unici con link e dipendenze validi/aciclici; 63 Done, 4 In Progress,
  0 In Review, 30 Backlog.
- Il primo comando npm dalla root ha prodotto ENOENT perché package.json è nella
  cartella dell'estensione; ripetuto da quella cartella. Nessun file sorgente
  modificato dal comando fallito.
- Durante il rafforzamento del test della trasformazione, un'asserzione sull'ultimo
  messaggio non teneva conto del callback asincrono della geometria: corretta per
  verificare i nuovi messaggi nell'ordine d'emissione, poi suite completa verde.

Ricevute/log nel research root: `player-mutations-installation.json`,
`board-owner-acceptance.json`, `live-trace-restored.json`, `checks/live-player-*.log`,
`checks/live-content-extension-final-v2.log`.

L'analisi precedente sugli screenshot Arena rimane valida: facce rilevate ma
matching su carta intera respinto; il pilota artwork ha recuperi parziali e non
è promosso. Non si abbassano le soglie per nascondere il problema. Il prossimo
controllo deve distinguere nella live: crop e punteggio rifiutati, ambiguità,
risultato valido cancellato da un cambio di contesto, oppure risultato scaduto.
Servono il canale e il formato effettivi della prova; nessun nuovo dataset.

## Seguito: due live reali e input controllato nell'estensione

Il proprietario autorizza a scegliere altri canali. Su Chrome 156.0.8078.48:

- **aspiringspike, Modern/MTGO:** avvio, lettura diretta del video, Spell Pierce in
  mano e Flooded Strand sul campo, immagini corrette visivamente. Esempi osservati:
  Spell Pierce 0,909 / margine 0,266; Flooded Strand 0,876 / 0,125. Il recupero
  locale interviene anche quando il detector sul fotogramma completo non trova
  la carta in mano. Restano letture respinte; nessuna metrica aggregata inventata.
- **yellowhat, Standard/Arena:** sorgente diretta e acquisizione funzionano. Su
  Liliana the Faultless compatta, presente nella pool, il modello propone invece
  Solemn Simulacrum a 0,582 / 0,014 e si astiene. Risultato di 242 ms dall'acquisizione,
  senza cambio di sessione o geometria. In questo caso il trasporto non è il blocco.
  Altri punti provati finiscono sullo sfondo dopo cambi del tavolo e non contano
  come fallimenti di carte correttamente localizzate.

Il movimento nativo fallisce con noWindowsAvailable, mentre AX permette i pulsanti.
Per separare il limite dello strumento dalla pipeline, la sola build diagnostica
aggiunge pulsanti QA nella sidebar. Richiamano un ingresso di test nell'isolated
world dell'estensione: stessi report, acquisizione, validatori, worker e anteprima;
nessun ponte con il JavaScript della pagina, nuovo permesso, rete diagnostica o
persistenza dei fotogrammi. Non costituisce prova dell'hover umano reale. La chat
è stata chiusa soltanto sulla scheda di prova per stabilizzare l'albero AX.

La prima traccia era troncata dall'albero AX: resa compatta. Una prima preparazione
dell'helper lo collocava fuori dalla closure interna: corretto prima del suo
caricamento, originale preservato. Un suggerimento Chrome sul salvataggio dei
fotogrammi è stato chiuso senza salvare tramite quel comando.

Stop verificato dopo entrambi i canali; scheda Twitch di prova chiusa. Rimossi i
cinque file strumentati, verificati tutti i 74 sigilli e **Reload della build pulita
completato in Chrome**. Nessun hook QA rimane nella pagina chiusa. La scheda errori
mostra soltanto avvisi ORT di assegnazione di alcuni nodi a CPU; non sono eccezioni
applicative e non sono stati cancellati per mascherarli.

**Brave:** nuova scheda tecnica aperta senza interagire con le pagine personali.
Il tentativo di Reload si ferma con conferma esplicita dello strumento «Mac is
locked»: serve lo sblocco manuale per concluderlo. Nessuna prova live Brave in
questo seguito e nessun riavvio del browser. La build su disco è pulita e pronta.

Ricevuta privata `live-guided-verification-20261029.json`, metadati
`chrome-twitch-{mtgo,field,arena}-guided.txt`, evidenze UI MTGO
`chrome-twitch-{spell-pierce,flooded-strand}-guided.png`. Nessun dataset di training
creato. Limiti e dati del precedente rapporto restano preservati.

Il seguito più piccolo per il matching è la
[prova geometrica proposta](artwork-geometry-proposal-20261029.md), con gate
separato per riacquisire le immagini eliminate; nessun nuovo download avviato.
SCF-108/118 restano aperte, contatori della board invariati.

## Verifica successiva del puntamento

Una prova diagnostica esterna, costruita sullo stesso harness di
`recognition-lifecycle.test.mjs`, conferma che un cambio di un pixel durante
l'inferenza rifiuta il risultato vecchio, mentre un refresh fermo successivo lo
mostra. Non si attribuisce quindi a quel controllo un blocco permanente di tutte
le carte. La tolleranza di 6 px conserva il dwell nel content script, non rende
intercambiabili i risultati calcolati su posizioni differenti. Non è stata
indebolita la protezione né esteso il protocollo worker per ottimizzare questo
caso; l'eventuale miglioramento misurato rimane in SCF-110.

Log e riproduzione privati: `checks/pointer-refresh-diagnostic.log` e
`pointer-refresh-diagnostic.mjs`, un test passato. Non sono nuovi risultati di
accuratezza o prove dell'hover umano. Il successivo tentativo di leggere Brave
conferma ancora esplicitamente il Mac bloccato. Il gate ORB rimane in attesa;
nessun download, nuovo training, nuova promozione o cambio di stato della board.
