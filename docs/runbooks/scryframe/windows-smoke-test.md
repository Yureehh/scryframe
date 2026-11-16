# Prova privata Brave su Windows

Questa pagina conserva il pacchetto e la prova del 2 novembre, non le istruzioni
per scegliere la versione pubblica corrente. Per installare oggi usare la
[guida di supporto](../../../products/scryframe/SUPPORT.md); Safari è escluso e
Firefox è rinviato. Le successive release non ereditano nuove prove Windows.

## Esito raccolto — 2 novembre 2026

Il proprietario riferisce: «su windows va tutto». La prova Brave Windows è
quindi **riuscita secondo il riscontro complessivo del proprietario** e soddisfa
il controllo Windows scelto per la v1. Versioni Windows/Brave/Chromium non note,
come confermato nella risposta successiva; nomi delle carte e risultati dei singoli
passaggi non raccolti. Non inventare questi dettagli né una prova nativa dell'agente.
L'hash del file ricevuto sul PC non è stato confermato separatamente.

Il pacchetto consegnato sotto è stato riesaminato sul Mac: hash esatto, dieci
set di asset sigillati, nomi/maiuscole e import locali verificati; build strict e
249 test estensione passati. [Review mirata e limiti](../../audits/scryframe-windows-release-20261102.md).
Non emergono nuovi blocchi nel perimetro esaminato. Gli altri browser Windows
restano non verificati e SCF-131 conserva la matrice futura.

## Protocollo conservato per ripetere la prova

Il 2 novembre 2026 il proprietario sceglie **una sola prova Windows: Brave**.
È il controllo Windows richiesto per la prima beta, senza una seconda campagna
Chrome. Il riscontro complessivo è registrato sopra; i dettagli non sono raccolti.
Chrome Windows resta non verificato; Firefox e Safari richiedono i propri port.
Un pass Brave non certifica gli altri browser e non chiude tutta SCF-131.
Nessuna condivisione con terzi o pubblicazione è autorizzata.

Il successivo freeze `release-notices-20261102-v1` aggiunge avviso e link Credits
per la preparazione pubblica: non è installato e non sostituisce il pacchetto
effettivamente provato sotto. Tutti i suoi byte JS/modelli/banchi sono identici;
non richiedere una nuova campagna Windows solo per i crediti. Il suo hash è nel
[dossier corrente](../../planning/scryframe/release-footer-closure-20261102.md).

## Pacchetto esatto

Trasferire sul proprio PC lo ZIP già verificato:
`/Users/yureeh/scryframe-research/release-footer-20261102-v1/wording/scryframe-1.0.0-review.zip`.
Versione privata 1.0.0, dieci formati; ZIP 361.686.060 byte (circa 345 MiB),
766.527.455 byte estratti (circa 731 MiB). Non usare gli ZIP dei freeze precedenti.
SHA-256: `b8c2ff2679b58793732ee985a752ab0f4b20e0d5f998dbb641ff1ae194911667`.
Il trasferimento sul proprio PC può avvenire via USB o con il proprio metodo
privato abituale; non serve caricare il pacchetto su un servizio pubblico.

In PowerShell, nella cartella dello ZIP:

```powershell
Get-FileHash .\scryframe-1.0.0-review.zip -Algorithm SHA256
Test-Path .\scryframe-1.0.0-review
```

Il digest deve coincidere e `Test-Path` deve restituire `False`. Se la cartella
esiste, scegliere una nuova destinazione senza cancellarla o sovrascriverla.

```powershell
Expand-Archive -LiteralPath .\scryframe-1.0.0-review.zip -DestinationPath .\scryframe-1.0.0-review
```

Non serve eseguire installer, dare privilegi amministratore o disattivare
protezioni. Conservare la cartella finché l'estensione resta installata.

## Installazione e controllo breve

1. Annotare Windows (`winver`) e Brave (`brave://version`, inclusa la versione
   Chromium), senza condividere percorsi del profilo personale.
2. In `brave://extensions`, attivare Developer mode e
   Carica estensione non pacchettizzata. Selezionare la cartella con `manifest.json`.
   Deve apparire Scryframe 1.0.0; non tenere due installazioni concorrenti attive.
   La build richiede Chromium 142 o successivo: non ridurre il requisito per installarla.
3. Aprire un video tabletop o MTGO leggibile su YouTube/Twitch, scegliere il
   formato corretto nel popup di Scryframe e premere Start. Arena è esclusa;
   niente download di riprese. Per il controllo minimo basta un video leggibile;
   se disponibile, aggiungere una breve prova Twitch live, senza attendere una
   diretta per completare il resto.

| Controllo breve, circa 5–10 minuti in totale | Brave Windows |
| --- | --- |
| Installazione, selettore formato e Start | Non dettagliato |
| Hover senza clic: immagine corretta di almeno due carte distinte | Non dettagliato |
| Passaggio fra carte, link Scryfall e pin/unpin | Non dettagliato |
| Pausa/ripresa e Stop: cattura spenta, nessuna nuova anteprima | Non dettagliato |
| Seek/fullscreen e cambio pagina: nessun risultato della pagina precedente | Non dettagliato |
| Pagina interna `brave://extensions`: Start disabilitato con spiegazione | Non dettagliato |

Riutilizzare la [checklist condivisa](../../planning/scryframe/viewer-checklist-20261028.md)
solo per i player effettivamente provati; gli altri restano Non provato.
Un contorno non conta come identità corretta e una pausa torneo senza carte non
prova il riconoscimento live. Per ogni esito: hash ZIP, browser/versione, OS,
formato, player, carte mostrate e Pass / Fail / Non provato / Non supportato.
Per un difetto: azione, atteso, osservato. URL/screenshot facoltativi, nessun invio
automatico. Crash, Stop inefficace e problemi privacy bloccano; niente stress test lungo.

Da restituire nella chat, anche copiando questo modello:

```text
Build: 1.0.0, ZIP b8c2ff2679b5… (hash completo controllato: sì/no)
Windows / Brave / Chromium: …
Formato / sito / video o live: …
Carte mostrate correttamente: … e …
Pin, pausa/ripresa, Stop: …
Seek/fullscreen, cambio pagina, pagina interna: …
Problemi: nessuno / azione, atteso, osservato
Non provato: …
```

Una carta difficile mancata non equivale a un blocco dell'intera build. Se invece
non compare alcuna anteprima su carte ordinarie, riportarlo come fallimento e
conservare formato e contesto, senza abbassare soglie o cambiare le protezioni.

## Dopo la prova

Premere Stop e verificare cattura spenta. Si può mantenere la build per le prove
personali; per eliminarla usare Rimuovi prima di cancellare la cartella. Non
cambiare soglie o manifest per far passare un caso. Riportare gli esiti nella chat
o nella checklist prima di dichiarare Windows verificato.

Le istruzioni PowerShell non sono state eseguite su Windows dal Mac. Il pacchetto
ha hash e manifest ricontrollati il 2 novembre e prove macOS; l'esito Windows
è quello riferito dal proprietario sopra, senza dettagli per singolo passo.
Il pacchetto non è ancora pubblicato sullo store.
