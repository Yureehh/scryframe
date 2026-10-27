# SCF-109 — anteprima delle superfici fisiche

Incremento implementato e verificato nell'estensione nativa in Chrome e Brave,
con la candidata separata a tre formati v4. Consegnato In Review; la build attiva
approvata rimane quella Modern completa. La promozione SCF-107 è stata completata
separatamente; non implica accettazione di questa storia.
Le dipendenze dirette di SCF-109 (143, 012, 101) sono già accettate; questa consegna
non ne cambia i gate e non modifica i browser del proprietario.

## Comportamento

La faccia riconosciuta mantiene ID, immagine e collegamento Scryfall originali.
`parentId` collega le varianti a una carta logica; soltanto due superfici fisiche
producono `otherFace`. Il pulsante sotto l'immagine mostra la superficie opposta,
con tooltip e nome accessibile. Funziona anche sull'anteprima fissata e non viene
azzerato dal polling della stessa predizione. Rimane una sola immagine grande.

Split, Adventure e componenti sulla stessa superficie mantengono l'immagine intera,
senza un retro inventato. Parti e risultati meld mantengono parent distinti;
le loro relazioni esistenti nell'inventario non vengono trasformate in un retro.
I token pertinenti usano lo stesso percorso; nessun rilevamento di dadi o emblemi.
Il comando cambia una consultazione, non afferma che la faccia opposta sia sul tavolo.

Cambio faccia annulla il download precedente e libera l'object URL; i completamenti
in ritardo non ripristinano l'immagine precedente. Stop, cambio sessione e chiusura
mantengono la pulizia esistente. Retro noto ma privo di immagine: stato esplicito,
nessun URL ricostruito o artwork sostitutivo. URL, dimensioni, timeout e privacy dei
download rimangono quelli già previsti; nessun nuovo permesso o richiesta di frame.

## Artefatti e compatibilità

Adattatore standard-library `strixia_scryframe.preview.attach_preview_faces`,
consumato dalla ricetta privata:
`/Users/yureeh/scryframe-research/modern-preview-details-20261026/prepare.py`.
Legge il catalogo congelato e i dettagli già verificati; nessuna immagine acquisita.
Le sorgenti e l'output sono legati da SHA-256 in `preparation.json`.

- 60.176 riferimenti validati dal validatore TypeScript realmente usato dal worker.
- 23.376 parent logici; 2.444 riferimenti con superficie opposta, nessuna URL mancante.
- Tutti gli otto campi precedenti invariati semanticamente, stesso ordine delle righe.
- Dettagli: 34.310.741 byte, SHA-256
  `d985375bbb53382f68181bc3c0971b6c06f786a0bc62daf31c4bc18a557b39c6`.
- Solo il limite dettagli passa da 32 a 36 MiB, misurato; totale ancora 80 MiB.
  Il set candidato è di 82.191.891 byte e passa i limiti finiti.
- Vecchi dettagli a otto campi ancora accettati. Nuovi campi opzionali validati;
  origini estranee, proprietà extra e dati eccessivi vengono rifiutati.

Build separata, non installata:
`/Users/yureeh/scryframe-research/browser-physical-face-candidate-20261026`.
Riusa release modello/banco/catalogo `2b42ed326543567a`, con nuovi dettagli fissati
nel config e sigillo della build. Nessuna nuova inferenza, soglia o peso.
Tutti i 46 file sigillati verificati; anche i 46 file di ciascuno dei controlli
completo 0,70 e originale 500 sono rimasti identici ai rispettivi sigilli.
Input privati: `browser-physical-face-inputs-20261026/preparation.json`.
Nessun artwork o binario aggiunto a Git; nessuna autorizzazione alla distribuzione.

## Verifiche effettive

Prima dell'implementazione: fallimenti attesi del validatore/controllo flip,
modulo Python ancora assente e limite dettagli insufficiente alla generazione reale.
Log `/tmp/scf109-{red,python-red,limits-red}-20261026.log`.

Dopo l'implementazione:

- `npm test` (build TypeScript strict inclusa): 164 test passati.
- `uv sync --locked --all-packages --extra learning`: passato.
- Ruff check/format-check: passati, 318 file formattati.
- mypy strict: passato, 133 sorgenti.
- pytest repository: 494 passati, 10 saltati, 335,90 secondi.
- Build privata con il builder esistente: completata, upstream pulito al commit fissato.

Log `/tmp/scf109-*-20261026.log` e
`modern-preview-details-20261026/runtime-validation.json`.
Un primo comando npm è stato eseguito per errore alla root, priva di package.json;
nessun test avviato da quel comando. Rieseguito nella directory dell'estensione.
Un primo aggiornamento HTML usava il percorso relativo dalla directory sbagliata:
nessun file modificato da quel tentativo, corretto con percorso assoluto.
Due annotazioni dei test Python sono state corrette dopo errori mypy; nessuna
esclusione o soppressione introdotta.

Fixture del pannello compilato nel browser integrato, con API simulate e immagini
geometriche proprie: apertura della faccia osservata, pin, cambio faccia, tooltip
aggiornato e Stop verificati. Nessuna richiesta esterna consentita dalla fixture.
Assenza di overflow orizzontale osservata a larghezza effettiva di 266 CSS px;
il browser non ha applicato i 230 px richiesti, quindi 230 non è una misura ottenuta.
Screenshot `browser-modern-complete-qa-20261025/physical-face-fixture/preview-pinned-reverse.png`.
Questa prova UI non sostituisce Chrome/Brave, tab capture o riconoscimento reale.

## Restante per la consegna della storia

- [Revisione locale circoscritta](physical-face-review-20261026.md) eseguita, senza
  difetti bloccanti individuati; non è una ricevuta indipendente CE.
- Esercitare la build privata separata in Chrome e Brave, senza sostituire i controlli
  prima delle verifiche. Confermare faccia, flip/pin, link, dati mancanti e Stop.
- Distinguere il test UI della bifacciale da un risultato di accuratezza tabletop.
- Accettazione del proprietario prima di Done; nessuna pubblicazione implicita.

Questa lista registrava i gate prima delle prove successive. Le verifiche native
completate sono descritte nell'ultima sezione; rimane l'accettazione owner.


### Tentativo nativo autorizzato — 2026-10-26

Il proprietario autorizza cinque minuti per entrambe le verifiche. Il collegamento
CUA restituisce l'inventario e legge inizialmente Chrome, ma scade su Brave
(percorso ufficiale e bundle ID) e poi sulle azioni della scheda locale Chrome.
I timeout azzerano il contesto del tool. Nessun comando di attivazione cattura,
installazione o interruttore estensione è stato tentato. L'eventuale nuova scheda
locale non è verificata; non inviare clic di pulizia senza leggere lo stato.

Non è dimostrato se il Mac sia bloccato o il browser non risponda: chiesta una
verifica manuale al proprietario. Nessuna prova nativa o promozione aggiuntiva
è dichiarata passata. Evidenza esterna:
`browser-modern-complete-qa-20261025/native-control-timeouts-20261026.json`.


Il proprietario ha confermato che il Mac era bloccato e lo ha sbloccato. Nei tentativi
successivi l'inventario CUA rileva entrambi i browser in esecuzione, ma getApp scade
ancora (Brave percorso ufficiale, Chrome percorso ufficiale e bundle ID). Nessuna
azione UI inviata in questi tentativi. Lo sblocco dichiarato non ha quindi ripristinato
il controllo nativo; causa ulteriore non determinata. Evidenza esterna separata
`native-control-after-unlock-20261026.json`. Non ripetere clic o avvii senza stato.

## Progresso nativo successivo — 2026-10-26

Il candidato separato è stato caricato in Chrome con ID
`ocaikhkajjchifcpeojkjhcgabeamabo`, dopo verifica dei 46 hash del package.
Sul video locale la pipeline reale ha mostrato Ugin's Labyrinth con immagine
Scryfall e contorni; screenshot `maintenance-20261026/scf109-chrome-ugin.png`.
Stop ha rimosso la condivisione e la vista offscreen. Gli avvisi ORT letti erano
assegnazioni di alcune operazioni shape alla CPU, non un errore di inizializzazione.

Questa prova non contiene una carta bifacciale e non certifica il cambio faccia.
Ragavan ha prodotto il link ma senza un'anteprima stabile verificata; Forest non
è confermata in questa specifica build. Il candidato è stato disattivato e resta
conservato. La successiva promozione SCF-107 riguarda l'altro candidato completo
0,70, non questa build. Restano verifica nativa del cambio faccia in entrambi i
browser e accettazione owner; SCF-109 rimane In Progress.

## Verifica nativa completata: pipeline reale e flip

Usata la candidata v4 `imfkfcidlljkdcolbcemkbhbcihdeiei`, già installata in entrambi
i browser e con i dettagli fisici preparati da questa storia. Stessi modelli
originali, tau 0,70/delta 0,05, pool Pioneer; nessuna risposta del worker simulata.
Il nuovo package v5 con data/nota bandita non è necessario per questo test e non
è stato installato: Select del chooser Chrome è rimasto disabilitato, operazione
annullata. La v4 non è stata modificata in luogo.

Fixture privata `physical-reference-video-20261026/`, servita dal loopback già
esistente. Usa il modulo compilato `loadCardImage` con origini, timeout e massimo
3 MiB già previsti per ciascuna delle due immagini Scryfall. Decode con limite
4096 px, object URL rilasciati; soltanto immagini decodificate in memoria durante
la prova. Il canvas 1280×720 preserva proporzioni e immagine intera, crediti inclusi,
e fornisce uno stream video a cinque frame/s; la pagina emette il puntatore al
centro come nella fixture esistente. Al pagehide cancella timer e tracce. Nessun
file artwork originale/derivato salvato; restano ricetta, metadati e screenshot UI
privati. Non è footage indipendente né una nuova valutazione tabletop.

Bersaglio dalla generazione approvata:
`24c0d87b-0049-4beb-b9cb-6f813b7aa7dc:0`, Fable of the Mirror-Breaker /
Reflection of Kiki-Jiki, stampa NEO/141. Nessuna assunzione manuale sulla legalità:
lo snapshot verificato la include nella pool Pioneer senza nota bandita.

Esiti osservati:

- Chrome: il fronte Saga mostrato direttamente è rimasto non identificato; non è
  stato abbassato alcun parametro per farlo passare. Passando il video al retro,
  il modello ha riconosciuto Reflection, con immagine e link NEO/141.
- Pin è diventato Unpin/stato premuto. Flip ha caricato Fable mentre il video
  continuava a mostrare Reflection; il pulsante è diventato Show Reflection.
  Il ritorno al retro ha caricato la sua immagine. Stop ha tolto condivisione,
  anteprima e pin, raggiungendo Capture off con Stop disabilitato.
- Brave: stesso riconoscimento reale del retro, pin, fronte consultato, ritorno
  al retro, unpin con nuova anteprima live di Reflection e Stop verificati.
- La faccia consultata non viene dichiarata la faccia presente nel video. La
  mancata identificazione del fronte resta un limite del riconoscimento, non una
  prova che il mapping o il comando flip siano errati.

Screenshot privati `maintenance-20261026/physical-face-{chrome,brave}-pinned-flip.png`.
I file sono stati verificati visivamente: mostrano Reflection nel video e Fable
fissata nella sidebar. Nessuna promessa di riconoscimento universale delle Sagas.
Missing image/risposte tardive e gli altri layout sono coperti dai test dichiarati
in precedenza, senza inventare ulteriori prove native.

Entrambe le catture arrestate; video e pannelli di prova chiusi, inclusa la prova
preparatoria nel browser integrato. Candidata v4 spenta e completo approvato
`pgncchgeecnmcfpededcaipiladlimin` riattivato in entrambi. Ricevute
`maintenance-20261026/{chrome,brave}-restored-after-physical-face.txt`.
SCF-109 consegnata In Review; l'installazione predefinita delle nuove funzioni
rimane separata dalla verifica e dall'accettazione della storia.
