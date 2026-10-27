# SCF-088 — proposta di protocollo Modern-500 r0

**Proposta per revisione, non accettata, non installata.** Non autorizza training,
acquisizioni, apertura della registrazione riservata o pubblicazione.
La [scelta manuale live SCF-137](live-overlap-choice-proposal-20261025.md) resta una
decisione separata e non viene iniziata da questo protocollo.

## Versione e scelta proposta

R0 è la validazione del prototipo con **500 riferimenti inglesi**, layout normal e
Sagas a faccia singola, su gioco fisico tabletop Modern. Non è copertura completa
del Modern, delle stampe o dei layout; Standard/Pioneer e l'espansione successiva
restano nella roadmap. Lingua e artwork del video si rendicontano separatamente.

Mantenere il riconoscitore Riftbound originale, detector e banco attuali. Il candidato
Magic è respinto. Per la prossima validazione propongo due bracci congelati:

| Braccio | Tau | Margine | Rotation retry | Uso |
|---|---:|---:|---|---|
| Controllo | 0,62 | 0,05 | sì | Configurazione installata, immutata |
| Candidato proposto | 0,70 | 0,05 | sì | Solo futura valutazione dopo accettazione |

0,70 è il tau meno restrittivo fra i bracci 0,70/0,75 che hanno prodotto gli stessi
esiti nello sviluppo. Non c'è evidenza per preferire 0,75 o aumentare anche il margine.
La proposta viene dai sei confronti globali con retry effettivo, non da regole per carta.

Nel campione [V15](readability-review-20261025.md), sui 30 punti fisici nominati,
leggibili e in banco, il controllo mostra 19 corretti/un errato; il candidato
18 corretti/zero errati. Copertura corretta 63,33%→60%. Sul totale dei 117 punti,
39 corretti/tre errati→36/un errato. Il controllo originale da 106 perde una
Urza's Saga corretta con la soglia proposta: regressione visibile e da accettare
nel tradeoff, non cancellata dal confronto successivo.

Sono risultati di sviluppo di un solo evento, con annotazione successiva alle
predizioni. Il 100% sui soli 18 corretti fisici mostrati non è una garanzia pubblica.
Nessuna nuova soglia viene applicata al browser per il solo fatto di questa proposta.

## Criteri proposti, da accettare prima del test

- **Precisione:** obiettivo già concordato di almeno 95% sulle predizioni mostrate
  di facce fisiche leggibili. Nomi errati su token o carte fuori banco non vengono
  scusati come semplici mancanze di catalogo. Giudizi mostrati ancora non risolvibili
  restano espliciti, con limiti ottimistico/pessimistico descrittivi, mai successi.
- **Copertura corretta:** proposta di almeno 50% delle facce fisiche leggibili e
  supportate dal banco, non ottenibile astenendosi quasi ovunque. È una scelta di
  prodotto da accettare, non una soglia già dimostrata fuori dallo sviluppo.
  Pubblicare anche copertura sull'intero catalogo osservato, mancanze del banco,
  ambiguità e casi non raggiunti; non mostrare solo il denominatore favorevole.
- **Falsi tooltip:** nessun peggioramento rispetto al controllo sugli stessi percorsi
  temporali predefiniti. Riportare anche numero assoluto, tempo e criterio di
  raggruppamento degli episodi. Un nome su dorso o sfondo è errato. I 318 negativi
  attuali campionati sugli stessi 80 frame non sono minuti indipendenti di uso reale.
- **Freschezza/sicurezza:** nessun risultato di scheda, documento o sessione sbagliati;
  scadenza attuale di due secondi, Stop e isolamento dei contorni restano invarianti.
- **Prestazioni:** nel prototipo privato nessun nuovo limite bloccante di latenza
  o memoria, coerentemente con il rinvio delle ottimizzazioni. Riportare comunque
  tempi e risorse. Prima della beta restano SCF-110/111: percorso completo, Brave,
  sessioni lunghe e limiti pubblici accettati. Il p95 Chrome di 236 ms del solo
  worker non è una promessa hover o misura della memoria dell'estensione.

Le decklist broadcast sono una coorte separata, non negativi. I loro errori rimangono
nel resoconto complessivo anche se il criterio primario è tabletop. Carte illeggibili,
facce parziali e Unknown non spariscono: ricevono conteggi separati. Sopra un dado
si valuta la carta sottostante solo se identificabile, senza interpretare il dado.

Per il futuro conteggio temporale un episodio inizia quando una predizione errata
è effettivamente mostrata come live; termina con identità cambiata, astensione,
uscita dal bersaglio, Stop o scadenza. Separare predizioni errate del worker da
tooltip effettivamente visibili. Un riferimento pin intenzionalmente conservato
non è una nuova predizione live, ma deve continuare a rispettare il proprio stato
di riferimento e la pulizia prevista. Registrare durata e frequenza di campionamento;
nessuna inferenza su ciò che è avvenuto fra due campioni non osservati.

## Campionamento e prevenzione dei bias

Il campione attuale esporta 81 punti faccia da 121 facce non ignorate. Fra le 40
non esportate, 27 hanno condizione occluded e 13 clear con centro in sovrapposizione
o regione ignorata. Quindi non basta usare la curva attuale come copertura di
tutto il tavolo: le selezioni ambigue sono sottorappresentate.

Nel nuovo protocollo annotare il censimento delle facce eleggibili, con superfici
visibili e punti bersaglio verificati; non scegliere solo centri riconosciuti bene
o fuori dalle sovrapposizioni. Mantenere gli ignore ammessi per porzioni troppo
occluse/tagliate e rendicontarli, senza indovinare estensioni nascoste. Ambiguità
su una faccia eleggibile conta come mancata copertura, non come successo.

Congelare tempi, percorsi del puntatore e quote prima delle predizioni. Rispondere
alla leggibilità prima di vedere nomi del modello; passaggio sulle identità separato.
Nessun tuning per carta, camera o timestamp. Suddividere per gruppo di registrazione/
evento, non per frame; verificare duplicati e riuso dei filmati.

Raccomandazione per una successiva beta: almeno tre gruppi di eventi indipendenti
di Modern corrente, con distribuzione di sleeve, dimensioni, riflessi e tavoli.
È una proposta di disegno, non un corpus già disponibile o un nuovo budget approvato.
URL permissionati, campionamento, volumi e tempi devono ancora essere forniti e
congelati prima delle acquisizioni. Riportare numerosità e intervalli per gruppi
quando applicabili, senza usare frame correlati come osservazioni indipendenti.

## Gate del materiale riservato

1. Il proprietario accetta dominio, braccio candidato e tradeoff di copertura.
2. Sono registrate fonti, permessi e revisione preliminare di indipendenza; un
   uploader comune non prova indipendenza. Duplicati scoperti nel controllo
   successivo non diventano un test valido o un'occasione per modificare le soglie.
3. Sono accettati campionamento e budget separati; nessuna nuova acquisizione implicita.
4. Si congelano hash di modello/banco/catalogo, regola e protocollo di scoring.
5. Si esegue il test senza ricalibrare sui suoi risultati. Un fallimento si riporta;
   una modifica successiva richiede una nuova versione e materiale non consumato.

Il VOD `2862619311` resta chiuso e classificato Modern storico fino al 2015.
Non sostituisce la validazione del Modern corrente e la sua indipendenza resta
non verificata. Accettare questo documento non è di per sé permesso di aprirlo:
serve il gate di split/accesso già previsto da SCF-083.

## Artefatti e verifica effettiva

Directory privata:
`/Users/yureeh/scryframe-research/calibration-protocol-proposal-20261025`.
`control.accept.json` e `candidate.accept.json` sono letti con successo dal reader
upstream `load_accept`; hanno solo tau, delta e rotationRetry, senza schema parallelo.
`protocol.json` lega gli hash reali degli asset installati e delle etichette V15,
registra il confronto, la regressione del controllo da 106 e i gate non soddisfatti.
`owner_accepted` ed `executable_test_ready` sono entrambi false.

Verificati anche i 93 collegamenti board→storia→board, heading unici e grafo senza
cicli, senza transizioni di stato. Ripetuti i controlli richiesti sul worktree
corrente: `uv sync --locked --all-packages --extra learning`, Ruff check/format
(301 file), mypy (123 file) e pytest: **461 passati, dieci skip** in 267,62 s.
Gli skip usano il decoder Pillow dell'ambiente isolato, assente dal workspace
leggero. Build TypeScript strict e **155 test dell'estensione passati**.
La build normale rimane model-free; gli hash degli asset privati restano invariati.

Non eseguiti training, acquisizioni, inferenza aggiuntiva, installazione o test
riservato. SCF-088 resta aperta fino alla decisione sul protocollo e ai suoi
prerequisiti, senza dichiarare il prodotto completo.
