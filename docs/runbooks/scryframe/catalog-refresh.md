# Refresh del catalogo — SCF-078

Comando del manutentore locale: nessun bulk viene scaricato dal browser, nessun
servizio o job Codex viene creato. Invocare all'avvio del workflow di manutenzione:
controlla una scadenza di 30 giorni dall'ultima verifica riuscita; se il Mac era
spento, una singola esecuzione recupera il controllo, senza accodare mesi arretrati.
Sul Mac del proprietario è configurato il LaunchAgent locale
`com.strixia.scryframe.catalog-refresh`: controlla ogni 86.400 secondi e al caricamento.
Il coordinatore effettua richieste solo se sono trascorsi 30 giorni. Il job non
accende il Mac e non esegue catch-up sovrapposti.

Dalla root Strixia, per lo snapshot privato attuale:

```bash
uv run --locked --all-packages python -m strixia_scryframe.refresh \
  --state /Users/yureeh/scryframe-research/maintenance-20261026/catalog-refresh \
  --cache /Users/yureeh/scryframe-research/all-cards-20261022 \
  --inventory /Users/yureeh/scryframe-research/modern-complete-inventory-20261025-reviewed
```

Aggiungere `--manual` per forzare il controllo, per esempio all'uscita di un set.
I parametri cache/inventory inizializzano il registro; le chiamate successive
seguono le generazioni registrate in `state.json`. Non reindirizzare quel registro
per cambiare il banco dell'estensione.

Il percorso riusa `bulk.acquire_snapshot` con refresh condizionale e relativi
limiti, timeout, retry e verifica SHA-256. Un lock locale impedisce sovrapposizioni;
la sostituzione del registro è atomica. `checks/` conserva ricevute e differenze
per ID di riferimento: aggiunti, rimossi e cambiati (inclusi URL immagine e timestamp image_updated_at cambiati, anche a URL invariato).
Le generazioni vecchie restano intatte. Snapshot identici non accumulano nuove
copie del bulk: viene conservata la ricevuta e rimossa solo la directory temporanea
di questa invocazione. Errori/interruzioni conservano l'ultimo successo e il
messaggio di errore; ripetere lo stesso comando dopo aver risolto la causa.

Un catalogo con deficit viene respinto. Questa fase verifica metadati e hash,
non scarica immagini né dimostra che i byte di un'immagine remota siano invariati.
Gli artwork nuovi/modificati richiedono il workflow di acquisizione autorizzato,
verifica dei byte e ricostruzione del banco. `bank_promotion_required` resta vero
anche dopo controlli invariati successivi: il refresh non promuove modelli, banco
o catalogo runtime e non certifica la compatibilità di un release nuovo.
La promozione coerente e il rollback rimangono SCF-112.

## Verifica effettiva del 26 ottobre

Il comando sopra ha restituito `not_due`, usando lo snapshot controllato il
21 ottobre; nessuna richiesta di rete o immagine acquisita. Test con metadati
fittizi coprono limite di 30 giorni, manuale, diff, esecuzione concorrente,
interruzione, input alterato, catalogo incompleto e conservazione della generazione.
Prima esecuzione LaunchAgent verificata: runs=1, last exit code=0, log not_due,
nessun errore.

Successivamente il refresh manuale reale è terminato con codice 0: snapshot
all_cards del 26 ottobre, 60.182 riferimenti e 23.376 identità logiche, zero deficit.
Diff rispetto alla generazione congelata: 7 aggiunti, 21 modificati e 1 rimosso.
`bank_promotion_required=true`; la build browser rimane sulla generazione verificata
da 60.176 riferimenti. Nessun artwork scaricato o banco ricostruito automaticamente.
Stato e ricevuta in ricerca esterna `maintenance-20261026/catalog-refresh/state.json`
e `maintenance-20261026/manual-refresh-20261026.log`. La nuova generazione e quella
precedente sono conservate; la futura promozione resta SCF-112.

## Configurazione su un altro Mac

Generare un nuovo plist con lo script esistente (rifiuta file già presenti):

```bash
uv run --locked --all-packages python scripts/scryframe/configure_catalog_refresh.py \
  --output "$HOME/Library/LaunchAgents/com.strixia.scryframe.catalog-refresh.plist" \
  --state /percorso/esterno/manutenzione \
  --cache /percorso/esterno/snapshot \
  --inventory /percorso/esterno/inventario
launchctl bootstrap "gui/$(id -u)" "$HOME/Library/LaunchAgents/com.strixia.scryframe.catalog-refresh.plist"
launchctl print "gui/$(id -u)/com.strixia.scryframe.catalog-refresh"
```

I tre percorsi esterni devono essere quelli reali; snapshot e inventario devono
esistere. Lo script fissa i percorsi assoluti di uv e della checkout: se vengono
spostati, rigenerare la configurazione dopo aver scaricato il job esistente.
Per disabilitarlo, senza cancellare dati o ricevute:

```bash
launchctl bootout "gui/$(id -u)/com.strixia.scryframe.catalog-refresh"
```

Log nel percorso state: launchd.log e launchd-error.log. Nessun KeepAlive o ciclo
aggressivo di retry. La configurazione periodica è macOS; il comando manuale e
il lock sono verificati su macOS, non viene dichiarata una schedulazione Windows.
