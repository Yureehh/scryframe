# SCF-100 — integrazione iniziale dei contorni, 2026-10-23

Il proprietario ha autorizzato il seguito del piano e i contorni sicuri sul percorso
video diretto. SCF-100 resta In Progress: questa consegna collega rilevazioni,
rendering e controlli; non certifica recupero generale delle pile o tutta la matrice
geometrica/siti. SCF-088 resta aperta. SCF-078 ora specifica refresh mensile del
database e trigger manuale per nuovi set, ancora Backlog e senza automazioni avviate.

## Ambito implementato

Il worker CardVision restituisce anche i box delle facce rilevate, compresi quelli
senza identità accettata, normalizzati al fotogramma. Massimo 128 box, quattro
coordinate finite e limitate, dimensioni positive; output eccessivo/malformato
fallisce esplicitamente. La selezione usa ancora tutti i raw face hit prima dei
filtri di riconoscimento: i limiti dei contorni non alterano il guard delle ambiguità.

RuntimeHost valida i risultati e restituisce insieme predizione e box. Offscreen
espone solo contorni diretti ancora freschi, con sessione, generazione geometrica,
sequenza, geometria video ed expiry assoluta di due secondi dall'acquisizione.
Il background invia al documento esatto. Il content script accetta solo il sender
extension/background atteso, binding e generazione correnti, payload limitati e
sequenze ammissibili. Nessun ponte di messaggi con il mondo JavaScript della pagina.

`outline-view.ts` disegna rettangoli discreti senza testo/identità nel top layer
popover manuale, con Shadow DOM chiuso, aria-hidden e pointer-events:none. I box
sono proiettati da coordinate video normalizzate in CSS, con letterboxing/cover e
clipping. Il contorno sotto il puntatore è più forte solo se una singola regione
contiene il punto; la confidenza di riconoscimento non inventa l'ordine di una pila.
Sono box assiali del detector, non quadrilateri precisi della superficie delle carte.

Un comando mostra/nascondi nella barra compatta ha tooltip, nome accessibile e stato
pressed. Nessun titolo/logo/pannello diagnostico aggiuntivo. Pausa, Stop e chiusura
conservano i controlli esistenti. Un'invalidazione geometrica/seek/cambio sorgente
rimuove i contorni; anche layout shift osservati al report successivo forzano una
nuova generazione. Un timeout li rimuove alla scadenza anche senza nuovi messaggi.

Il content script è ora un bundle IIFE con esbuild già installato, così validator
e geometria sono riusati senza import runtime incompatibili con executeScript.
Non sono stati aggiunti permessi o dipendenze, né modificati modelli/banco/soglie.

## Protezione dalla contaminazione

Il rendering avviene solo sul percorso diretto: le decorazioni DOM non sono pixel
dell'elemento video. Se il background ha potenzialmente esposto contorni e perde
la sorgente, rimuove le decorazioni e sospende il riconoscimento. Offscreen mantiene
anche un latch di esposizione per tutta la sessione: protegge da un service worker
che si risveglia senza lo stato del background. Dopo esposizione, perfino un
successivo tentativo di fallback tab viene bloccato finché non si riattiva la
sessione, anche se i contorni sono stati nascosti nel frattempo. È più prudente
della sola verifica di visibilità, e non altera il fallback delle nuove sessioni.

Il pannello dice di fermare e riavviare; Resume è disabilitato, Stop resta disponibile.
La nuova attivazione rimuove eventuali nodi precedenti e può usare tab capture senza
contorni se il video non è accessibile. Nessuna analisi silenziosa di pixel decorati.
Un errore di decodifica dopo esposizione applica lo stesso blocco.

## Verifiche automatiche

`npm test`: strict TypeScript/build e **153 test passati**. Nuova copertura su:
box Unknown/back e clipping, input eccessivi/non finiti/HTML, envelope/binding,
contain/cover/viewport, rendering non interattivo e highlight univoco, generazioni
obsolete, rimozione con geometria/Stop, controllo dal pannello, output worker ostile,
esposizione seguita da perdita sorgente e impossibilità di riprendere senza restart.

La prima esecuzione falliva su un vecchio mock `FrameAnalysis.frame={}`: il contratto
upstream reale contiene width/height, ora necessarie per normalizzare. Il mock è
stato corretto, senza indebolire il validatore. Le suite successive passano.

Locked uv sync, Ruff check/format e mypy passati. Full pytest con basetemp esclusivo
`/tmp/scryframe-outlines-pytest-20261023`: **433 passati, 10 saltati**, 288.79 secondi.
I salti Pillow restano quelli dell'ambiente leggero; nessun download di artwork CI.

## Prova nativa Chrome

Artefatti privati sotto
`/Users/yureeh/scryframe-research/outlines-runtime-qa-20261023`.
Fixture loopback 8150/8151: stesso frame Ghent 2400s già trattenuto, in video
silenzioso ripetuto, puntatore scriptato sul punto annotato M005. Non è test cieco
né una misura di accuratezza o rilevamento di tutte le carte.

Chrome mostra contorni deboli sulle facce rilevate e contorno più forte sul bersaglio,
insieme all'immagine Scryfall di Ugin's Labyrinth. Mostra/nascondi cambia sia aria-pressed
sia il numero di host DOM (1/0). Il confronto di un campione video 320×180 restituisce
lo stesso SHA256 prima e dopo i contorni:
`6c0e80dcddb51ece2ea3c24ee6d3daa38b4b3c1f85a63b84be4e0832243edbf8`.
È evidenza sul video di questa fixture, non su tutte le pipeline protette/iframe.

Il primo screenshot non conteneva contorni; una diagnostica temporanea nel solo
background compilato mostrava successivamente `drawn:true` e host presente. Non è
stata rilassata la freschezza né cambiata l'inferenza. L'intermittenza va misurata,
non coperta estendendo artificialmente l'età dei box. Tale diagnostica cambia solo
il titolo dell'azione, non dati/modelli/rendering; la copia compilata normale è
stata ripristinata. Screenshot diagnostico mantenuto come tale, non build di rilascio.

Il cambio del video a un'altra origine senza CORS rimuove i box, sospende il
riconoscimento e mostra "Restart Scryframe" con Resume disabilitato. Stop/close
rimuove cattura e pannello. `chrome-source-failure.*` documenta l'esito effettivo.

## Artefatti e limiti

Build normale con questi sorgenti:
`/Users/yureeh/scryframe-research/browser-extension-outlines-reviewed-20261023`;
backup installazione precedente:
`/Users/yureeh/scryframe-research/browser-extension-before-outlines-20261023`.
Entrambi contengono manifest/hash e non hanno approvazione alla distribuzione.
Il banco rimane 64; l'owner ha autorizzato la futura promozione del 66 ma non è stata
mescolata a questa modifica. Gli originali dei due riferimenti erano già eliminati.

Restano: prova nativa Brave, fullscreen/zoom/resize e sorgenti diverse, misura della
continuità dei contorni/latency, scene cut e casi reali difficili. Non viene dichiarata
una verifica completa dell'ordine delle carte sovrapposte o di tutti i confini.
Quando un solo bersaglio visibile e riconoscibile è affidabile lo si mostra già;
la presenza di due box concorrenti richiede evidenza di superficie o scelta manuale,
non soltanto un'identità accettata. Il chooser resta SCF-137.


## Verifica del ripristino normale

Dopo la diagnostica, Chrome ha ricaricato la copia normale e mostrato nuovamente
contorni reali (host presente) e link alla carta riconosciuta: `chrome-normal-outlines.*`.
Gli hash di tutti i file installati corrispondono al manifest della build normale.
Nessuna diagnostica temporanea rimane su disco. Rimane esplicita la necessità
di misurare le finestre senza contorni/anteprima; l'ultima cattura può mostrare
caricamento immagine o nessun box fra risultati freschi, non una continuità garantita.
Stop/close ha rimosso host, pannello e condivisione della scheda.
La verifica Brave è stata richiesta al proprietario per coordinare l'uso del browser,
ma non è stata ancora eseguita. Non viene dedotta dal test Chrome.

La sessione Chrome è stata fermata, la scheda temporanea chiusa e il server della
fixture 8150/8151 terminato. Nessuna cattura o diagnostica è lasciata attiva.


## Brave — controllo nativo completato

Dopo l'autorizzazione del proprietario, Brave ha ricaricato la build normale
`browser-extension-runtime-20261022` e processato lo stesso video di sviluppo
con i modelli originali. Il titolo dell'azione riportava `direct video`; host DOM
presente, contorni sulle facce e anteprima completa di Ugin's Labyrinth con link
Scryfall sono documentati in `brave-outlines.*`.

Mostra/nascondi ha modificato lo stato pressed e l'host 1 → 0 → 1
(`brave-hidden.txt`, `brave-shown.txt`). L'hash del campione video prima e dopo
i contorni è identico all'interno di Brave:
`0877ada7f4446afcd01c78b94f7713032a43fa7e7d47fbe1c7db7826ed31e58a`
(`brave-before.txt`, `brave-after-hash.txt`). Il confronto è interno al browser:
non si pretende uguaglianza bit per bit con la decodifica Chrome.

Al cambio verso il video cross-origin senza CORS, i contorni sono stati rimossi,
il riconoscimento sospeso, Resume disabilitato e Stop mantenuto disponibile
(`brave-source-failure.*`). Stop/close ha rimosso pannello e condivisione; host
restava 0 (`brave-stopped.txt`). La scheda creata per il test è stata chiusa e
il server loopback 8150/8151 terminato. Nessuna modifica alle altre schede.

Questo supera i precedenti riferimenti a Brave ancora non eseguito per il presente
incremento. Non chiude SCF-100: matrice geometrica/fullscreen, continuità misurata
e selezione delle superfici in stack rimangono da completare. Nessuna modifica
al codice è stata necessaria durante questo controllo.
