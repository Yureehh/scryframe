# Scryframe — installazione e supporto

Scryframe è un progetto indipendente e non ufficiale. **La versione 1.0.1 è
pubblica sul [Chrome Web Store](https://chromewebstore.google.com/detail/scryframe/mlmogdcgfhbhanmnhimogapcipponohj).**
La 1.0.2 è stata inviata a Google il 16 novembre; la sua pubblicazione non è
ancora confermata. La build privata resta distinta dalla versione dello store.
[Disponibilità per browser e prove effettive](BROWSERS.md): Chrome/Brave sono il
primo percorso; gli altri browser conservano i limiti e i canali indicati.

Il popup rinnova soltanto la verifica della stessa pagina mentre è aperto; la
cattura richiede sempre Start. Se la pagina cambia, riaprire il popup.

## Installare e avviare

1. Per la versione pubblica, usare il link Chrome Web Store sopra. Per una build
   privata approvata, ricevere dal manutentore una cartella completa e conservarla
   in un percorso stabile; i passi 2–3 riguardano soltanto questa installazione privata.
2. Aprire `chrome://extensions` in Chrome oppure `brave://extensions` in Brave.
3. Abilitare Developer mode, scegliere Load unpacked e selezionare la cartella
   che contiene manifest.json. Non concedere permessi aggiuntivi suggeriti da terzi.
4. Aprire una pagina con video, premere Scryframe nella barra, scegliere il formato
   e premere Start. Il primo caricamento dei modelli può richiedere più tempo.
5. Tenere il puntatore su una parte esposta della carta per circa 120 ms. Il formato
   limita il catalogo confrontato; non garantisce di riconoscere tutte le carte.

Il video viene elaborato localmente. L'immagine della carta viene richiesta a
Scryfall; non vengono caricati fotogrammi. Nessun account Scryframe è richiesto.

## Controlli

- **Pin:** mantiene la carta visualizzata; premere ancora per tornare al risultato
  corrente. Il pin non è una conferma che la carta sia ancora nel video.
- **Pausa:** sospende il riconoscimento, ma la cattura resta accesa. Ripremere per riprendere.
- **Stop:** termina la cattura. La chiusura tramite la X di Scryframe richiede prima Stop.
- **Contorni:** disponibili solo sul percorso video diretto verificato. Non tutte
  le carte visibili vengono necessariamente rilevate.
- **Cambio faccia:** compare solo quando la carta dispone di una seconda immagine supportata.
- **Open on Scryfall:** apre la pagina originale; richiede rete, come le immagini.

Durante una sessione attiva il puntatore
passa attraverso gli overlay Twitch del video per raggiungere Scryframe. Gli
overlay rimangono visibili, ma il loro hover (incluso Untapped) non risponde:
premere Pausa o Stop per restituire loro l'interazione. Non vengono letti i
contenuti degli iframe e non vengono cambiati gli altri player incorporati.

Se l'accesso al video cambia o il riconoscimento fallisce, premere Stop e avviare
nuovamente dalla barra. Se Stop non viene confermato, riprovare dalla barra; come
ultima risorsa disabilitare Scryframe nella pagina delle estensioni.

## Aggiornare, ripristinare e rimuovere

La versione dello store viene aggiornata dal browser tramite il proprio canale.
Per una build privata verificata, premere Stop, sostituire la cartella con il
pacchetto completo fornito dal manutentore e premere Reload nella pagina delle
estensioni. Non mescolare singoli modelli, cataloghi o banchi di versioni diverse.
Conservare il pacchetto precedente per il ripristino e usare la stessa procedura.
Non c'è un updater remoto di modelli/banchi né un comando remoto di disattivazione.

Per rimuovere: premere Stop, aprire la pagina delle estensioni e scegliere Remove.
Solo dopo la rimozione si può eliminare la cartella privata. Per azzerare la
preferenza di formato, rimuovere e reinstallare la build; le immagini non formano
una raccolta salvata da Scryframe. Eventuali cache HTTP restano gestite dal browser:
non cancellare cronologia o dati di altri siti per risolvere un problema di Scryframe.

## Limiti noti

**Il focus è sulle riprese tabletop e su MTGO, con Endstep verificato separatamente.**
**Arena non è supportata ed è esclusa dai requisiti del prodotto**, anche futuri.
Per le live Arena su Twitch,
preferire l’[overlay dedicato Untapped.gg](https://articles.mtga.untapped.gg/set-up-untappedgg-twitch-extension-for-mtg-arena-marvel-snap/)
quando lo streamer lo ha attivato: richiede configurazione da parte sua e non è
presente su ogni canale o video. Premere Pausa o Stop per usarlo mentre Scryframe
è aperto. Non è un confronto quantitativo di accuratezza né un’affiliazione.

Tabletop e MTGO restano in verifica; anche le carte borderless o con trattamenti
alternativi possono non essere riconosciute. Questo non significa che siano
escluse dal catalogo. Il recupero locale ha riconosciuto Restore Balance e Brainsurge in
mano nelle prove locali Chrome/Brave; non garantisce tutte le carte in mano. Le
precedenti segnalazioni su Mishra's Bauble e Lightning Bolt non sono ancora
ricontrollate con questo incremento. Una prova tecnica guidata su Twitch MTGO
ha mostrato Spell Pierce in mano e Flooded Strand sul campo; la continuità
dell’hover reale rimane da verificare. Il fallback artwork è ancora sperimentale
e non installato. Una carta non identificata non implica che manchi dal
catalogo. Carte piccole, sovrapposte, riflessi, tagli, lingue e artwork diversi possono
produrre astensioni o errori. Non vengono dedotte carte completamente nascoste.

DRM, pagine interne del browser, iframe e rendering non accessibili possono impedire
cattura o puntamento. Non vengono aggirate queste restrizioni. Immagini Scryfall
possono fallire per motivi di rete: usare il comando di riprova mostrato sul pannello.
Nessuna promessa di accuratezza universale o sicurezza assoluta.

## Segnalare un problema

[GitHub Issues](https://github.com/Yureehh/oracle_suite/issues) è pubblico: usare il
template Scryframe, indicando build, browser/versione, OS, formato, passi,
risultato atteso e osservato. Evitare dati personali, URL privati e diagnostica
sensibile; screenshot e link sono facoltativi. Non allegare pesi, banchi o video.

Per segnalazioni private o senza account GitHub: **yureefabbri@gmail.com**.
Nessuna segnalazione viene inviata automaticamente; il feedback non viene
convertito automaticamente in dati di addestramento. Non è garantito un tempo di risposta.

Se il manutentore chiede la diagnostica di un avvio fallito, aprire la pagina delle
estensioni → Details di Scryframe → Inspect views / service worker → Console.
Riportare soltanto l'eventuale messaggio `Scryframe start failed: authorized preview
unavailable` oppure `Scryframe start failed: capture initialization`. Questi due
messaggi non contengono URL o dati del video. Non copiare tutta la console: altri
messaggi possono contenere informazioni private. La diagnostica resta facoltativa.

## Richieste sui diritti e rimozioni

Scrivere privatamente allo stesso indirizzo indicando materiale, versione/canale,
URL se disponibile, diritto rivendicato e recapito per chiarimenti. Non pubblicare
prove personali o documenti sensibili in un'issue. Il manutentore identifica
l'artefatto, valuta la richiesta e decide la sospensione, correzione o rimozione dai
canali controllati; conserva un registro privato minimo della decisione e verifica
il pacchetto sostitutivo prima di redistribuirlo. Se manca evidenza, chiede chiarimenti.

Non può cancellare da remoto copie già installate né contenuti ospitati da terzi.
Le richieste allo store seguono anche le procedure del relativo gestore. Modelli,
immagini, marchi e componenti di terzi conservano i rispettivi diritti: vedere
[licenze e provenienza](LICENSES.md) e [privacy](PRIVACY.md).
