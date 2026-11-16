# Twitch live — diagnosi del puntamento, 28 ottobre 2026

Segnalazione del proprietario: live Twitch non funzionanti, anche MTGO; possibile
interferenza con Untapped su mythicmaria. Nessuna issue o PR Twitch trovata nelle
ricerche read-only del repository. Nessun nuovo modello, soglia o download di media.

## Riproduzione osservata

Ispezione DOM in browser integrato, non una certificazione nativa Chrome/Brave:
mythicmaria ha effettuato un raid verso diarioplaninauta durante la visita; il player
osservato era quindi quello di diarioplaninauta. Seconda live scelta dai risultati
visibili della categoria Magic: d00mwake, titolo relativo al testing Pioneer MTGO.
Non chiamare entrambe le osservazioni prove dello stesso canale o di Untapped.

Su entrambi i player, elementsFromPoint al centro del video restituisce prima:
iframe.extension-view__iframe (origine https://supervisor.ext-twitch.tv), poi
contenitori overlay e infine VIDEO. Il frame visibile copre tutto il rettangolo
video con pointer-events:auto; il video di d00mwake è pronto (readyState 4,
1920×1080), object-fit:contain, object-position:50% 50%. Gli ancestor osservati del
primo player hanno trasformazioni none/identità. I soli dati letti sono metadati
DOM/geometria, senza src completi/token, pixel o contenuti interni degli iframe.

## Catena causale

1. L'iframe overlay intercetta gli eventi; pointermove interni non propagano al
   documento superiore per il normale isolamento dei browsing context.
2. Quando un evento raggiunge il documento superiore, content.ts/report rifiuta
   comunque qualunque iframe nell'hit stack con reason=embedded e sample=null.
3. background inoltra il campione nullo, quindi non ottiene un punto valido da
   elaborare. L'attivazione e i modelli pronti non significano inferenza sul bersaglio.
4. captureVideoSource applica lo stesso rifiuto prima del canvas. Rimuovere solo
   uno dei due controlli non risolve puntamento/cattura e indebolisce un contratto
   intenzionale sui player cross-origin.

Il guard è già presente nel content committato; il diff WIP cambia lì soltanto il
ritardo hover. La riproduzione DOM riguarda gli iframe prima di quel ritardo:
non si attribuisce il difetto alla recente ottimizzazione. Nessuno stash dell'ampio
lavoro in corso o delle annotazioni. I test iframe attuali confermano un rifiuto
intenzionale, quindi non vanno semplicemente invertiti per farli passare.

## Scelta UX richiesta

Proposta senza nuovi permessi: solo durante una sessione Scryframe, priorità al
puntatore sul video disabilitando l'hit-test dei soli iframe overlay Twitch
identificati sul player; immagini overlay visibili, contenuto iframe non letto.
Ripristino a Stop/cleanup, e possibilità di tornare a Untapped mettendo in pausa.
I frame generici e i veri player incorporati restano protetti. Nessuna rimozione
dell'estensione Twitch o richiesta di accesso cross-origin.

Questo cambia temporaneamente l'interattività di altri overlay: il proprietario
ha approvato esplicitamente «Sì: priorità a Scryframe durante la sessione».
Implementazione e verifica sono registrate nel [seguito](twitch-live-fix-20261028.md).
Alternativa: mantenere gli overlay interattivi e guidare l'utente a nasconderli
con i controlli Twitch. Non promettere entrambi gli hover simultanei.

## Verifica necessaria dopo la scelta

Fixture con iframe overlay e video: blocco originale, passaggio del puntatore
nella modalità approvata, ripristino dello stile precedente (anche !important),
frame aggiunti/rimossi, Pause/Resume/Stop/reiniezione, sender/sessioni obsolete.
Non toccare iframe esterni al player o origini non Twitch. Confermare che
captureVideoSource continui a rifiutare frame generici e canvas tainted.
Poi build privata e prova reale Twitch su Chrome/Brave: puntamento, frame,
inferenza/unknown/anteprima e Stop. Nessun claim di accuratezza MTGO o lettura di
ogni carta; il limite del detector sulle carte in mano resta separato in SCF-108.
