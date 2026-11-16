# Consegna del lotto prove utenti — 28 ottobre 2026

## Review e SCF-106

[Review conclusiva del diff](../../audits/scryframe-diff-20261028.md): due problemi
riprodotti e corretti, traccia dei cinque rilievi del precedente audit e limiti.
SCF-106 distingue caricamento, attesa geometria, astensione, ambiguità, errore runtime,
errore riconoscimento e perdita sorgente. Messaggi brevi nella sola area vuota;
nessuna diagnosi inventata di carta assente, nessun nuovo permesso/protocollo.
Errori persistenti non restano nascosti dal pin/lettura; normale pin, freschezza,
Stop e pausa mantengono i propri comportamenti. Il caso errore dopo cambio tab ha
una regressione dedicata.

Evidenze: /tmp/scf-user-batch-panel-red.log, /tmp/scf-paused-error-red.log,
/tmp/scf-user-batch-archive-red.log; finale /tmp/scf-viewer-final-extension.log:
204 pass e strict build. /tmp/scf-viewer-root-20261028.log: uv sync/Ruff/mypy pass,
514 pass/10 skip. Test archivio: 11 pass. I log temporanei non sono prove durevoli:
i test e la descrizione della riproduzione restano versionati.

Candidata privata finale: scryframe-1.0.0-viewer-states-final-20261028 sotto la root
research esterna. Nessuna sostituzione della build quotidiana Chrome/Brave in questo
lotto; il proprietario può continuare a provare la responsive 1.0.0 già installata.
La nuova candidata mantiene modelli, banche, tau .70, margine .05 e hover 200 ms.
Un tentativo di builder dalla root è fallito con MODULE_NOT_FOUND (entrypoint
relativo alla directory dell'app); ripetuto con cwd apps/scryframe-extension,
completato correttamente. Nessuna cartella parziale prodotta dal tentativo errato.

## SCF-119

[Guida locale pronta](../../../products/scryframe/SUPPORT.md) e template
.github/ISSUE_TEMPLATE/scryframe-bug.md. GitHub API 28 ottobre: repository pubblico,
has_issues=true, https://github.com/Yureehh/oracle_suite/issues. Nessuna issue o
email inviata, template non ancora pubblicato perché non c'è push. Contatto già
approvato: yureefabbri@gmail.com. Nessun URL o diagnostica raccolto automaticamente.

Guida seguita nativamente su nuovo profilo Chrome senza account: caricamento cartella,
avvio sul video locale, caricamento modello, stato hover, Stop confermato, Reload
confermato, rimozione della sola copia QA e chiusura finestra. ID temporaneo
jbfkebfhplkmapblcecoiidljjmgoiog; nessuna modifica all'ID quotidiano. Screenshot
privato: /Users/yureeh/scryframe-research/mtgo-worker-qa-20261028/chrome-clean-profile-stop.png.
Non estendere questa prova a Brave/profili Windows, cache di altri siti o store.

Simulazione documentale di rimozione, senza azioni esterne: richiesta fittizia su
un'icona di un pacchetto QA → identificare build/canale/materiale → verificare
provenienza e chiedere chiarimenti → sospendere il link controllato se necessario →
preparare pacchetto corretto con nuovo hash e ripetere le verifiche → annotare la
decisione e rispondere privatamente. Non dedurre un diritto reale dal caso fittizio;
nessuna promessa di revoca remota o cancellazione delle copie già installate.
Nessun recapito sensibile va in issue pubblica.

## Prove utenti e lavoro successivo

[Checklist condivisa](viewer-checklist-20261028.md): SCF-105/118/120 avviate con
responsabilità distinte e dipendenze di chiusura conservate. Matrice dei nuovi test
utente interamente Non provato. La beta agli amici attende diritti del pacchetto;
le prove del proprietario non autorizzano redistribuzione degli asset.

SCF-118: suite runtime/assets/worker/panel corrente passata, riutilizzo esplicito
delle prove native storiche di fallback/Stop. Nessuna nuova verifica completa della
matrice siti/player viene dichiarata. Windows resta non verificato. SCF-121 resta
validazione pubblica, separata dalla calibrazione privata chiusa.

Il prospetto delle 37 voci è nella checklist: 8 consegne, 6 contenitori/revisioni,
23 attività successive/condizionali. SCF-106/119 sono consegnate In Review, non Done.
Solo l'accettazione del proprietario le chiude. Gli aggiornamenti di board e gli
ambiti storici rimangono consultabili, nessuna voce cancellata per ridurre il totale.
