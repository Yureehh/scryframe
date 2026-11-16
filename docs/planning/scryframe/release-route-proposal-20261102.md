# Percorso 121 → 051 → 122 — proposta del 2 novembre 2026

Il 2 novembre 2026 il proprietario approva esplicitamente: «Approvo il gate
funzionale per la prima uscita». Il percorso raccomandato sotto diventa quindi
l'ambito corrente di SCF-121. Le dipendenze e le accettazioni dei risultati restano
sulla board; questa scelta non autorizza distribuzione o pubblicazione.
[Gate e dossier concreti](release-functional-gate-20261102.md).

## Decisione approvata per 121

L'ambito precedente richiedeva una valutazione quantitativa finale indipendente,
con criteri di copertura/falsi tooltip/latency congelati prima del test. Abbiamo
un candidato privato e riscontri utili; non un risultato finale del 95%.
Ghent e gli screenshot già usati sono sviluppo, non un nuovo test indipendente.

**Percorso raccomandato per la prima uscita 1.0.0:** beta pubblica con limiti
dichiarati e senza promesse quantitative di accuratezza o copertura universale.
Ridurre esplicitamente 121 al gate funzionale della prima uscita: freeze del
pacchetto esatto, prova breve tabletop Chrome/Brave, anteprima corretta, passaggio
fra carte, pin/pausa/Stop, cambio pagina e nessun risultato di altre sessioni;
privacy e sicurezza restano bloccanti. Riutilizzare i test ancora validi e il
feedback del proprietario; 105/120 mantengono la rispettiva accettazione, 108
mantiene i limiti MTGO/Endstep. Il numero 1.0.0 non diventa una certificazione ML.
Prima di pubblicizzare percentuali o maggiore copertura servirà la valutazione
quantitativa indipendente, registrata anche nel seguito di manutenzione 123.
Nessun training, nuovo download o accesso riservato per questo percorso.

**Alternativa:** mantenere integralmente 121 quantitativa prima della prima uscita.
Servono candidato/protocollo/split accettati, criteri numerici di utilità scelti
su sviluppo e acquisizione separata permissionata. È già disponibile la
[proposta di 60 frame PTMSH](current-modern-sources-20261025.md): sei finestre,
128 MiB media/192 MiB PNG/512 MiB staging, 2 GiB liberi e dieci minuti massimi.
Non è approvata; entrambi i round sono un solo evento. Il campionamento non viene
cambiato osservando le predizioni e nessuna accuratezza sull'intero Modern viene
dedotta da quel singolo evento. Nessun pixel riservato aperto in questo lotto.

## 051: decisione sul pacchetto concreto

Il vecchio archivio di revisione Chrome/Brave mantiene hash
`481ee60cfce0590fd160fa14574cba855aed857a11f4c0548e454dfe8e0bb3d2`:
361.684.828 byte, dieci pool, `distributionApproved: false`. La candidata Edge
corretta è un'altra build e non sostituisce implicitamente questo freeze.
Scegliere e verificare il pacchetto finale prima di chiedere autorizzazione.

L'autorizzazione deve elencare codice Apache originale, runtime/notices, pesi
upstream, embedding/metadati Magic, font e identità grafica, con i rispettivi
hash/termini. I diritti di terzi restano distinti. Email e canale già scelti:
yureefabbri@gmail.com; Chrome Web Store pubblico e ricercabile. Nessuna nuova
scelta della licenza di Strixia o Pokémon.

### Riesame delle policy effettuato

Il lettore web restituisce ancora HTTP 403 per Scryfall; le due pagine ufficiali
sono invece leggibili nel normale browser e sono state rilette il 2 novembre.
[Regole API/immagini](https://scryfall.com/docs/api): valore aggiunto, assenza di
paywall/endorsement, immagini integre e attribuzione; URL API con header corretti.
[Formati immagine](https://scryfall.com/docs/api/images): usare gli URL correnti,
incluse alternative WebP, senza inventare i percorsi. Nessuna collezione di
artwork o clip viene inclusa nel pacchetto. Questo riesame risolve la precedente
lacuna di accesso, non costituisce un'autorizzazione generale sui derivati.

Riletta la [Fan Content Policy Wizards](https://company.wizards.com/en/legal/fancontentpolicy):
gratuità, natura non ufficiale, diritti di terzi e avviso prescritto restano nel
controllo del pacchetto. Il NOTICE dei modelli distingue il contributo autore
dalle inizializzazioni/dati ereditati: il dossier 051 deve conservare questa
distinzione, senza sostituirla con «tutto è Apache».

## 122: preparazione e invio

1. Congelare un solo archivio finale riproducibile dopo le prove interessate dai
   cambiamenti, conservando rollback e sigilli.
2. Rendere disponibile una privacy policy pubblica effettiva e verificare il suo
   URL. Lo [store](https://developer.chrome.com/docs/webstore/program-policies/privacy)
   richiede informative corrispondenti al trattamento e un link nel dashboard.
3. Preparare descrizione, screenshot autorizzati, contatti, permessi e limiti;
   dichiarare solo browser/OS effettivamente verificati. Windows resta da provare
   sul PC del proprietario; Edge/Firefox/Safari non diventano supportati dallo ZIP.
4. Ottenere approvazione per hash/artefatti/canale sotto 051; poi inviare dal suo
   account store autorizzato. Account, termini, eventuali pagamenti e pubblicazione
   non sono stati eseguiti da questa preparazione.
5. Registrare esito della revisione e verificare installazione/aggiornamento prima
   di segnare pubblicato. Un upload riuscito non equivale a pubblicazione accettata.
