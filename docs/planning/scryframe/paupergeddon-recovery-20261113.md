# Recupero Paupergeddon — confronto privato del 13 novembre

Consegna SCF-146, distinta dalla **1.0.1 pubblicata**. Nessun nuovo pacchetto
inviato allo store o promosso come build quotidiana. Stato sulla [board](kanban.md#scf-146).

## Problema, controllo e modifica

Il proprietario segnala poche identificazioni sullo screenshot Paupergeddon e
conferma il formato Pauper. Non è quindi attribuito a una scelta Modern errata.
La diagnosi conserva modelli originali, banco Pauper da 23.928 riferimenti,
tau 0,70, margine 0,05 e i recuperi già distribuiti come controllo.

Su carte inclinate il box rettangolare può includere molto sfondo. Ruotare
soltanto il crop già troncato non ripristina i pixel mancanti; un quarto di giro
di rilevazione non risolve ogni inclinazione. Il candidato propone al massimo
due viste locali inclinate usando l'aspetto della faccia rilevata, **solo dopo**
il fallimento del percorso esistente e con una sola faccia sotto il puntatore.
Riusa detector, riconoscitore e matching: nessuna nuova architettura o dipendenza.

Il quadrilatero riproiettato deve rimanere sulla superficie originaria, non
essere troncato dalla finestra e non aumentare la sovrapposizione con le superfici
vicine. Stop e scadenza impediscono ulteriori tentativi; offscreen scarta le
risposte obsolete. I contorni originari non vengono ridisegnati con il nuovo fit.
Non è segmentazione delle pile, riconoscimento dall'artwork o fine-tuning.

## Confronti effettivi

Chrome su Mac (bundle installato 157.0.8103.78; versione del processo non riletta
in About); vero worker della build privata, backend osservati
WebGPU/WebGPU. Le fixture passano frame e puntatori al worker; da sole non
dimostrano il funzionamento di cattura, hover e sidebar nell'estensione.
Tutti i dati restano fuori Git, sotto
`/Users/yureeh/scryframe-research/paupergeddon-20261113-v1`.

| Campione | Punti | Baseline → candidato | Limiti |
| --- | ---: | --- | --- |
| Screenshot Paupergeddon fornito | 14 | 6 → 7 match; recuperata Golgari Rot Farm. Gli altri esiti restano invariati. | Include già contorni Scryframe. Cauldron Familiar, Mountain inclinata e carta sotto il dado restano Unknown. |
| Precedente riproduzione MTGO | 11 | 8 → 8 match, stesse identità; Minsc & Boo, Greater Gargadon e negativo restano Unknown. | Non prova ogni carta in mano o ogni sovrapposizione MTGO. |
| Precedente screenshot tabletop | 5 | 0 → 1 match, Street Wraith recuperata. Forest resta ambiguous, negativo Unknown. | Vexing Bauble e Springleaf Drum restano Unknown. |
| Frame pulito del video originale | 13 | Stessi 8 match, due superfici non identificate e tre negativi Unknown. | Identità non verificabili restano verità ignota; non tutte le predizioni vengono contate come corrette. |

Sono **43 punti esplorativi**, correlati e scelti per la diagnosi; non un nuovo
test indipendente, una precisione o la copertura del formato. Nessuna nuova
identità sui negativi scelti e nessuna regressione di esito nei confronti
eseguiti. Non estendere questa osservazione a tutti i playmat o a ogni video.

### Frame originale pulito

Fonte: [Paupergeddon Spring 2026 Day 2](https://www.youtube.com/watch?v=EuZlxIa26AI),
seek richiesto a 23.460 secondi (6:31:00), come esempio indicato dal proprietario.
Un solo PNG 1920×1080, 2.485.200 byte, SHA-256
`ad3c66776ebc8931014d1f52297d35cfe602098147b44091cc141ef86e3decd1`.
Nessuna intera registrazione acquisita, nessun accesso al materiale riservato.
Non è lo stesso incontro Emanuele Mayer dello screenshot: la finestra è Round 14,
Jame Truffaz contro Leonardo Priami. Non presentarlo come replica esatta del tavolo.

Tredici bersagli congelati prima delle nuove predizioni, comprese regioni negative.
La prima etichetta visiva «Candy Trail» è risultata dubbia all'ingrandimento:
conservato il manifest originale e registrata l'incertezza, senza cambiarla in
«Lembas» sulla sola base della predizione comune. Nessuna precisione calcolata.

L'estrattore già installato ha emesso avvisi su Python 3.10 deprecato e runtime
JavaScript non trovato, ma ha restituito i metadati e il singolo frame con codice 0.
Nessun aggiornamento incontrollato dell'ambiente o cookie del browser acquisito.

### Estensione reale sul player

Caricato temporaneamente il candidato con etichetta «Scryframe Pauper QA», ID
`dmeniglbdggmeeckedecajnlbjpflphl`, per distinguerlo dall'originale. Modificati
soltanto nome/titolo nel manifest del test; worker, modelli, banchi e permessi
restano quelli del candidato confrontato. Nessuna sostituzione della build originale.

Sul video YouTube originale, formato Pauper, il percorso diretto ha mostrato
**immagine completa e link Scryfall di Cryogen Relic**. Questo verifica davvero
acquisizione → inferenza → anteprima nel candidato Chrome, non soltanto contorni.
Il video era in pausa intorno a 6:32; l'hover nativo è stato prodotto con un breve
drag, non viene presentato come prova umana naturale o misura hover→immagine.
Non è una dimostrazione che il nuovo ramo inclinato fosse necessario per questa carta.

Stop osservato: Capture off, pulsante Stop disabilitato e anteprima rimossa.
Candidato disattivato, originale 1.0.1 ancora attivo; chiuse le sole schede di
prova. Il controllo Brave successivo è riportato sotto.

### Verifica Brave del 16 novembre

Sul medesimo video originale, formato Pauper, il candidato ha mostrato la carta
completa **Cryogen Relic** e il relativo link Scryfall. Il titolo dell’azione
conferma `direct video`. Un breve drag nativo ha prodotto il puntatore: non è
una misura di latenza né prova che questa carta richiedesse il recupero inclinato.
La versione Brave non è stata riletta in About; sistema macOS.

Stop ha rimosso l’anteprima, mostrato Capture off e disabilitato il comando.
Il gestore estensioni riportava due avvisi ONNX Runtime sull’assegnazione di alcuni
nodi alla CPU: l’inferenza ha comunque prodotto l’anteprima; non sono stati nascosti
né descritti come crash. Candidato disattivato, versione store 1.0.1
`mlmogdcgfhbhanmnhimogapcipponohj` ancora attiva. Chiuse solo le schede di prova;
manifest diagnostico ripristinato byte per byte. Evidenza privata:
`/Users/yureeh/scryframe-research/followup-20261116/brave-native.json`.
Nessuna promozione, pubblicazione o nuova garanzia di copertura.

## Test e review del perimetro

Prova red precedente: test del worker attende il tentativo inclinato, che manca
nel controllo pre-fix. Green e regressioni conservate in ricerca esterna.
Copertura nuova: limiti delle finestre, coordinate inverse, rigetto dei bordi
artificiali, sovrapposizione effettiva del quadrilatero, tentativi limitati,
ambiguità, scadenza e Stop durante il recupero. Nessuna soglia abbassata.

Verifiche ripetute in questo lotto:

- `npm test`: build TypeScript strict, **260 passati**, zero fallimenti.
- `uv sync --locked --all-packages --extra learning`: passato.
- Ruff check e format check: passati, 398 file verificati dal format check.
- mypy: passato, 142 file sorgente.
- `uv run --locked --all-packages pytest`: **539 passati, 10 skip**, 277,74 s.

Riesame locale di worker, recupero, chiamante offscreen e test: il ramo rimane
locale e sequenziale, non sceglie l'ordine delle carte tramite identità, e le
risposte scadute sono rifiutate dal chiamante. Nessun rilievo bloccante riprodotto
nel perimetro letto. Non è un nuovo audit globale o una garanzia di assenza di bug.

## Decisione da revisionare

Il candidato è pronto per la **revisione privata del miglioramento circoscritto**:
due recuperi aggiuntivi nelle riproduzioni e nessun cambio nei restanti esiti
comparati. I mancati riconoscimenti nominati restano difetti documentati; questo
incremento non promette di risolverli tutti. Mantenere il controllo originale.

Prima di una distribuzione successiva: accettazione del proprietario e freeze del nuovo artefatto.
La prova funzionale Brave è ora eseguita; non sostituisce una valutazione ampia. Valutazione quantitativa ampia
e condizioni non provate restano in SCF-123; non si pubblicizza una percentuale.

## Accettazione e pacchetto congelato — 16 novembre

Il proprietario accetta SCF-146 nel perimetro circoscritto: Done. Il candidato è
archiviato privatamente in `followup-20261116/scryframe-paupergeddon-private.zip`,
366.468.758 byte, SHA-256
`03c47d2920847b46bca1d4900fbbf766af0b150433548d1c02cf134cb1967923`.
L’archiviatore ha verificato i 128 file distribuiti. È un candidato privato ancora
etichettato 1.0.1, non un aggiornamento pubblico sostitutivo: installazione quotidiana
e pubblicazione restano decisioni separate. Nessuna immagine di gameplay inclusa.

### Promozione privata approvata ed eseguita

Il proprietario risponde «Installa il candidato privato». Prima dell’attivazione
verificati hash dello ZIP e corrispondenza byte per byte di tutti i file installati.
Confronto con lo ZIP pubblico: stessi 128 percorsi, cambiati solo
`inference-worker.js`, `local-recovery.js` e `build-info.json`; manifest, modelli,
banchi e cataloghi identici. Il primo controllo automatico del diff aveva omesso
il file local-recovery.js separatamente distribuito: aspettativa corretta dopo
ispezione, nessuna modifica al pacchetto per farlo passare.

In Chrome Juri e Brave il candidato `dmeniglbdggmeeckedecajnlbjpflphl` è ora attivo,
ricaricato e denominato Scryframe. Controllo precedente Chrome
`anaphmhhobakompfinpjahfpjlglamej` e installazione store Brave
`mlmogdcgfhbhanmnhimogapcipponohj` conservati disattivati, QA rollback disattivata.
Chiuse soltanto le schede di gestione create per la promozione; nessuna cattura
avviata in questa operazione. La versione dello store resta la 1.0.1 originale.
Ricevute private `package-diff.json` e `private-promotion.json` nel followup del
16 novembre. Nessuna nuova pubblicazione o rivendicazione di riconoscimento completo.
