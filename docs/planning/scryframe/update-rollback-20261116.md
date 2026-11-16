# Aggiornamento e ripristino — 16 novembre 2026

SCF-112 accettata dal proprietario il 16 novembre: «Accetto SCF-112». Nessun nuovo updater, download, permesso,
installazione store sostituita o pubblicazione. Il percorso resta un pacchetto
completo con codice e asset locali: gli aggiornamenti pubblici passano dallo store;
il ripristino qui verificato riguarda copie private non pacchettizzate.

## Cosa è stato verificato

Le due generazioni conservate sono state rilette integralmente contro i rispettivi
`private-build.json`, senza fidarsi della sola esistenza della directory:

| Generazione | Release Modern | File sigillati | Byte verificati |
| --- | --- | ---: | ---: |
| Precedente 1.0.0 | `932fe4bf31d4c9e7` | 123 | 766.514.007 |
| Pubblicata 1.0.1 | `e015eda54f41e5e7` | 127 | 780.682.573 |

Le ricevute legano le dieci configurazioni ai rispettivi sette asset per formato;
il descrittore di release include modello, banco, catalogo, preprocessing e soglie.
Il loader ammette solo i percorsi locali fissati e confronta dimensioni/hash.
Nessun vettore, soglia o modello è stato modificato per questa prova.

### Ciclo nativo effettivo

Brave su macOS, versione non riletta in About. Installazione QA distinta,
ID `cjalfllgegljpdjpddpomfanhnblobep`, stesso percorso e ID durante tutto il ciclo.
Copie tramite hardlink per non duplicare circa 1,5 GB; il manifest diagnostico
è stato scollegato prima di cambiarne nome/titolo. Originali invariati.

1. 1.0.0: popup con catalogo del 21 ottobre; Start, video diretto, immagine
   completa Cryogen Relic e link corretto; Stop osservato.
2. Stop e disattivazione QA; scambio delle directory complete già verificate.
   Riattivazione e **Reload esplicito**: il gestore conferma 1.0.1, popup del
   12 novembre, stessa anteprima e Stop riusciti.
3. Nuovo Stop/disattivazione; ritorno alla generazione precedente completa.
   Reload conferma 1.0.0 e vecchio catalogo; anteprima e Stop nuovamente riusciti.

Fonte: YouTube Paupergeddon, seek richiesto 6:31, formato Modern in questa prova
tecnica. Hover prodotto da un breve drag nativo: non misura la latenza naturale.
La QA finisce disattivata e le schede di prova sono chiuse; installazione store
1.0.1 non modificata. Il cambio non viene dichiarato atomico mentre l’estensione
è attiva: la disattivazione copre anche l’intervallo fra le due rinomine.

### Fallimenti deterministici

Due prove aggiunte a `tests/runtime.test.mjs`, sul vero `pinnedFetch`:

- insieme completo precedente → aggiornamento parziale respinto → modello della
  vecchia generazione nel nuovo insieme respinto → banco troncato respinto →
  nuovo insieme completo → insieme precedente completo nuovamente caricato;
- stream interrotto: errore propagato, reader cancellato e successivo caricamento
  esplicito riuscito, senza retry nascosti.

Tutti i caricamenti della fixture restano nell’origine locale dell’estensione.
I loader ricreati non hanno un banco persistente da riusare; è il controllo del
ricaricamento senza cache applicativa, non una cancellazione della cache globale
del browser. La prova già esistente `local asset failures stay local and bound`
verifica 404, fallimento del trasporto e nessuna richiesta remota alternativa.
Non è stata disconnessa la rete del proprietario. Le immagini Scryfall nuove
richiedono comunque rete; questo non influisce sulla compatibilità degli asset ML.

## Comandi ed evidenze

- `npm test` da `apps/scryframe-extension`: build strict, **262 passati**.
- `uv run --locked --all-packages pytest packages/python/strixia_scryframe/tests/test_extension_archive.py -q`:
  **13 passati**, incluse integrità ed esclusività dell’archivio.
- Il primo `npm test` dalla root ha fallito con ENOENT perché lì non esiste
  package.json; rilanciato dalla directory corretta, senza modifiche per aggirarlo.
- Nessuna modifica Python o al runtime di produzione in questo incremento;
  i controlli completi root del 13 novembre non sono spacciati per nuove esecuzioni.

Ricevute private in `/Users/yureeh/scryframe-research/followup-20261116/`:
`release-pins-verification.json`, `native-rollback.json` e log dei test.
La revisione non certifica downgrade dello store, ogni browser o cache OS, né
introduce un servizio di aggiornamento. L’accettazione del proprietario chiude
questa storia nel perimetro descritto. Procedura operativa nel [runbook](../../runbooks/scryframe/review-archive.md).
