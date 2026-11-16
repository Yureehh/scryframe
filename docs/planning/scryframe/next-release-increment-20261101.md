# Prossimo lotto verso la prima uscita — 1 novembre 2026

Il proprietario accetta la rapidità attuale, esclude Arena dai requisiti del prodotto e richiede di
risolvere SCF-118 lasciando aperte SCF-105/108/120 per le proprie prove manuali.
La board conserva stati e dipendenze; questo documento definisce ordine e consegne.
Nessun download, training, nuovo permesso, invio esterno o pubblicazione impliciti.

Seguito del 1 novembre: il proprietario autorizza la chiusura delle consegne
complete. SCF-118/145 accettate dopo controllo delle prove; 105/108/120 restano
aperte. I passi sotto conservano il percorso di esecuzione e le evidenze, senza
riaprire 118 né considerare eseguiti i suoi casi esplicitamente non provati.

## 1. SCF-118: completare la regressione tecnica

**Consegna:** avvio e arresto affidabili nelle condizioni dichiarate, matrice
tecnica aggiornata e limiti espliciti. La qualità del riconoscimento reale resta
in SCF-105/108; non si duplicano quelle campagne per chiudere la parte tecnica.

1. Conservare build, configurazione, sigilli e ripristino attuali; riprodurre il
   rifiuto di Start con pannello chiuso/aperto e popup immediato/inattivo.
2. Distinguere scadenza del ticket, perdita dello stato del service worker,
   cambio documento/scheda, pannello non autorizzato e errore di cattura.
   La scadenza a 60 secondi è verificata; non basta a spiegare ogni episodio.
3. Riprodurre ciascun difetto confermato in un test esistente, correggere la
   causa e mantenere gesto esplicito, binding al documento, nonce monouso,
   Stop e controlli degli origin. Nessun allargamento dei permessi.
4. Completare le celle tecniche Chrome/Brave su video locale, YouTube/Twitch,
   navigazione, zoom/fullscreen e pagine vietate; riusare le prove ancora valide
   di fallback, asset corrotti e risultati obsoleti. Iframe/protetti non supportati
   restano dichiarati tali, senza aggiramenti.
5. Ricostruire, sigillare, confrontare asset/modelli invariati, conservare rollback
   e verificare Reload e Stop. Registrare versioni realmente in esecuzione.

**Accettazione:** nessun difetto di avvio riproducibile lasciato senza diagnosi o
correzione; celle con Pass/Fail/Non provato/Non supportato, senza trasformare
questi ultimi in Pass. Nessuna cattura residua o risultato di sessioni precedenti.
Windows e altri browser richiedono le proprie prove e non vengono certificati qui.

**Verifica:** `npm test` nella directory dell'estensione, test mirati RED→GREEN,
prove native con artefatti esterni, controlli root previsti per modifiche sostanziali.
La dipendenza di chiusura dalla campagna manuale SCF-105 viene separata per
eseguire la richiesta del proprietario; la verifica tecnica non chiude la 105.

## 2. Rapidità e test manuali, in parallelo

- **SCF-110:** rapidità v1 accettata. Profilazione completa hover→immagine/memoria
  rinviata a dopo i feedback, senza dichiararla eseguita. Nessun timer o soglia
  cambia soltanto per produrre altri benchmark.
- **SCF-105:** prove tabletop del proprietario su video/live rappresentativi.
- **SCF-108:** feedback MTGO ed Endstep; Arena esclusa dai requisiti, senza un seguito richiesto. I risultati Arena
  precedenti restano come esperimenti storici, senza altre acquisizioni o training.
- **SCF-120:** raccolta del feedback della prova privata; condivisione agli amici
  subordinata ai diritti del pacchetto. Non si inventano tester o accettazioni.
- **SCF-145:** consegna privata dei formati verificata e accettata il 1 novembre.
  Historic resta una pool di metadati; non costituisce supporto Arena.

## 3. Contenitori SCF-041/050 e revisione SCF-137

Preparare un unico elenco di evidenze, lacune e decisioni, senza nuovo codice:

| Record | Condizione per la chiusura |
| --- | --- |
| SCF-041 | Accettazione delle prove tabletop 105, con 106 e baseline 020 già consegnate |
| SCF-137 | Riscontro sull'hover già implementato nella 120; nessun chooser nuovo |
| SCF-050 | Esiti dei figli di release, prova utenti e valutazione pubblica soddisfatti |

Gli aggregati non diventano Done per la sola preparazione di questa checklist.
Nessuna nuova implementazione duplicata dei figli già accettati.

## 4. Preparare SCF-121: protocollo finale, prima dei dati riservati

1. Elencare build e hash, modelli, banchi, soglie e dominio tabletop dichiarato.
2. Inventariare le annotazioni e i gruppi indipendenti effettivamente disponibili,
   mantenendo chiusi i dati riservati finché candidato e protocollo non sono congelati.
3. Proporre criteri osservabili per copertura utile, errori mostrati, falsi tooltip
   e latenza. Il 95% resta un obiettivo pubblico non raggiunto per dichiarazione.
4. Presentare campioni/permessi mancanti; non riusare screenshot già esplorati come
   test indipendente e non far diventare il feedback UX una misura di accuratezza.

**Consegna anticipabile:** protocollo e inventario delle lacune. Esecuzione e
accettazione finale aspettano le dipendenze e le decisioni reali.

## 5. Preparare SCF-051 e SCF-122: dossier e scheda store

1. Inventariare il pacchetto esatto: codice Apache originale, codice upstream,
   pesi, banchi, metadati, font, icona, disclaimer e provenienza.
2. Distinguere diritti verificati, autorizzazioni private e questioni ancora aperte
   sulla distribuzione; non estendere Apache alle immagini o ai diritti di terzi.
3. Preparare testi Chrome Web Store, privacy, limiti, supporto email/Issues e
   checklist di installazione senza pubblicare o aprire account.
4. Produrre il pacchetto finale solo quando build e contenuti sono congelati.
   La decisione finale identifica hash e canale; l'invio resta un'azione separata.

**Gate:** nessuna diffusione a tester o pubblicazione dal semplice avanzamento
delle prove tecniche. Crediti upstream e descrizione sobria dello sviluppo restano
fedeli al lavoro svolto, senza percentuali inventate sull'uso dell'AI.

## 6. Dopo la prima uscita

Portabilità desktop con prove proprie; training mirato dai difetti raccolti;
manutenzione/aggiornamento atomico e profilazione se necessari; integrazione
Strixia/Lyceum con release e risultati reali. Le storie restano distinte e non
vengono cancellate o marcate Done perché rinviate.
