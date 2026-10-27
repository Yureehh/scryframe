# V1 a tre formati e manutenzione — direzione del proprietario

La richiesta corrente amplia la v1 a Modern, Standard e Pioneer. Vintage,
Historic e altri formati restano espansioni successive. Questa nota aggiorna il
precedente piano Modern-only senza dichiarare nuovi formati già implementati.

## Evidenza offline

Audit del bulk congelato all-cards, senza nuove immagini:

| Pool | Identità | Assenti dai parent del catalogo completo |
| --- | ---: | ---: |
| Modern | 22.770 | 0 |
| Standard | 5.177 | 0 |
| Pioneer | 15.117 | 0 |

Conteggi riferiti allo snapshot e alla policy legal/banned/restricted dell'audit;
non dimostrano supporto completo dei formati nel browser. Ricetta e risultato in
`/Users/yureeh/scryframe-research/maintenance-20261026/format-coverage.{py,json}`.
Fonte SHA-256 `412be1d5daa8567db77d02471083d2e1b72f9f52a5905d0f7a18a151d9d95ee7`.
SCF-144 deve filtrare prima della ricerca e del margine, mantenere le associazioni
alle facce e ai token e vincolare il formato alla sessione. Nessun nuovo artwork
necessario per le pool verificate in questo snapshot.

## Refresh

SCF-078 ora ha un coordinatore locale e test; [comandi e limiti](../../runbooks/scryframe/catalog-refresh.md).
Il trigger locale macOS è installato e la prima esecuzione è riuscita (not_due).
La prova manuale live è passata: 7 riferimenti aggiunti, 21 modificati, 1 rimosso;
60.182 riferimenti, 23.376 identità e zero deficit nella nuova generazione.
SCF-078 è consegnata In Review; SCF-112 rimane aperta.
Nessun catalogo generato viene automaticamente promosso nel browser.

## Pulizia verificata

Rimossi 36.858 file rigenerabili di test completati, 9.075.884.848 byte logici.
L'aumento di spazio libero osservato in quel passaggio è 9.195.552.768 byte;
non sommare dimensioni logiche e spazio fisico APFS come se fossero equivalenti.
`uv cache prune` ha inoltre riportato 3,8 GiB di cache eliminata.
Conservati annotazioni, registrazioni, checkpoint utili, ambienti, generazioni
pubblicate e build di ripristino. Cache npm e browser attivi preservati.
Piano e ricevuta: `maintenance-20261026/cleanup-plan.json` e `cleanup-result.json`
nella ricerca esterna. Nessun file personale eliminato per supposizione.

## Ordine corrente

Completare SCF-107/109 con evidenza nativa prima della promozione; proseguire
SCF-078 e SCF-144; chiudere SCF-088/100 soltanto per criteri v1 effettivamente
soddisfatti. Il blocco del controllo UI non impedisce il lavoro offline.
Nessun nuovo training, permesso browser o pubblicazione autorizzato implicitamente.

## Verifiche del coordinatore

Sette test mirati passati: sei refresh e uno configurazione LaunchAgent.
La suite repository ha riportato 498 passati, 10 skip e un fallimento Pokémon
`test_real_matrix_wall_deadline_and_exclusive_destination`: planned_cases=24,
atteso=12. Riprodotto isolatamente; nessun sorgente Pokémon modificato qui.
Questa esecuzione completa precede l'ultimo caso timestamp e il test LaunchAgent;
le verifiche successive del package coprono il codice finale. Non si dichiara
la root suite verde. Log `/tmp/scf078-*-20261026.log`.

Verifica finale del codice consegnato: package Scryframe 156 passati/10 skip;
estensione 164 passati con build TypeScript strict. Ruff check/format e mypy
passati (136 sorgenti). Board: 96 ID unici e link alle epic esistenti.
Ricevuta del job installato: ricerca esterna `maintenance-20261026/refresh-agent-20261026.json`.
Brave è tornato leggibile nativamente, ma l'attività del proprietario ha bloccato
l'apertura della scheda di prova prima di qualsiasi modifica all'estensione.
Nessuna nuova cattura, promozione o verifica nativa è dichiarata; chiesto uno
slot indisturbato mentre il lavoro offline continua. Questa era la situazione al
primo incremento; gli esiti successivi sono registrati sotto.

## Prove native e consegne successive

Riavvio Brave completato e uscita effettiva verificata: la gestione estensioni è
tornata disponibile. Sul solo video locale il completo 0,70 ha mostrato Ugin,
Ragavan e Forest con immagini/link; Stop ha tolto la condivisione e portato a
Capture off. Le anteprime sono intermittenti: i due screenshot di Ugin/Forest
sono caduti dopo la scadenza, quindi non provano una visualizzazione persistente.
Il controllo pin non ha prodotto una conferma stabile e resta da riprodurre;
non è certificato da questa prova. Nessuna nuova prova di accuratezza.

Promozione privata già autorizzata completata in entrambi i browser: completo
0,70 attivo, controllo da 500 e altri candidati spenti; catture arrestate. La nuova
build formato/Avvia resta separata e non installata. Vedere
[SCF-107](complete-modern-comparison-20261025.md) e
[SCF-144](format-pools-20261026.md). Nessuna chiusura delle bifacciali o della
calibrazione; nessuna pubblicazione.

## Ulteriore pulizia cache — 2026-10-27

Eseguiti npm cache clean --force (cache scaricabile di circa 1,6 GiB), pip cache
purge (344 file, 97,4 MB riportati) e uv cache prune (1 file). Nessun pacchetto
installato, ambiente, sorgente, annotazione, registrazione o modello rimosso.
Disponibili circa 61 GiB dopo il controllo; il recupero fisico APFS non è
misurato esattamente. Cestino non letto: macOS nega accesso; nessun bypass.
Ricevuta privata `maintenance-20261026/cache-cleanup-20261027.json`.

## Pacchetti superati dopo installazione V9 — 2026-10-27

Dopo la verifica V9 in Chrome/Brave e l'inventario delle installazioni, eliminati
i pacchetti V3, V4, V5 e V8 non più registrati. Verificati prima i 69 file
sigillati di ciascuno e conservato il rispettivo `private-build.json`.
Rimossi 280 file, **839.157.272 byte logici**; non si equipara questa misura
allo spazio fisico APFS recuperato. I 69 file V9 sono stati ricontrollati dopo
la pulizia. Conservati V9, V6/V7 ancora presenti nell'inventario Chrome,
controlli originali completo/500, annotazioni, modelli e dati riproducibili.

Ricevuta privata:
`maintenance-20261026/obsolete-package-manifests-20261027/cleanup.json`.
Il controllo disco successivo mostra circa 56 GiB liberi: il Mac è in uso,
quindi non si ricava il guadagno fisico dalla differenza con misure precedenti.

Ricontrollato il LaunchAgent registrato: usa ancora il cache bulk di circa
3,2 GiB `.scf-bulk-37c255xy`, necessario alla manutenzione; non è uno staging
orfano da eliminare. `state.json` punta alla nuova generazione verificata,
senza errori e con promozione del banco ancora separata. Nessuna immagine o
dataset nuovo acquisito da questa pulizia.
