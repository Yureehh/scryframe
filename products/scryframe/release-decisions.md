# Licenza, crediti e comunicazione — discussione di rilascio

27 ottobre 2026. Questa pagina registra decisioni e proposte; non assegna licenze
e non concede diritti su asset di terzi. Primo canale selezionato: Chrome Web Store
pubblico e ricercabile, supporto/rimozioni: yureefabbri@gmail.com.

## Codice originale

Risposta del proprietario: «Valutiamo Apache-2.0 per Scryframe». Non equivale
all'approvazione di un file LICENSE e non cambia la licenza di Strixia/Pokémon.

Proposta: Apache-2.0 soltanto per il codice originale dei tre ambiti Scryframe
(extension, package Python, scripts), con elenco di confini ed esclusione esplicita
di immagini, modelli, dati, embedding, marchi e asset sotto licenze proprie.
È una licenza permissiva: ammette anche fork e riuso commerciale del codice.
Non garantisce credito in primo piano né può sostituire i diritti sui materiali.
Conservare licenze/NOTICE e indicare le modifiche richieste è distinto dalla
visibilità volontaria dei crediti ([testo Apache](https://www.apache.org/licenses/LICENSE-2.0.html)).

Da decidere: vuoi concedere questo riuso del solo codice? Se sì, serve confermare
anche come attribuire il copyright originale (nome/persona o entità scelta),
senza inventare titolari. Nessuna licenza aggiunta in questo incremento.

## Crediti dei modelli e del software

Proposta di testo principale:

“Scryframe si basa sul lavoro di Raymond Yang / JuicyKaraageTCG: CardVision /
RiftSight Vision per i modelli e il toolkit; Kenbunshoku come riferimento per
l'esperienza browser. Il riconoscimento viene eseguito localmente.”

Riferimenti e revisioni effettive sono in [LICENSES.md](LICENSES.md). La build
attuale usa la coppia Riftbound originale: YOLOX-Nano e MobileNetV3-Small con
embedding 128D. Il banco Magic è un artefatto separato. Non affermare che il
modello sia addestrato da noi, sia una generica AI cloud o sia privo di limiti.

La build copia LICENSE/NOTICE upstream, notices ONNX Runtime e SIL OFL del font.
L'inventario pubblico deve nominare anche Scryfall, gli artisti e Wizards nei
rispettivi ambiti e conservare integralmente i crediti delle immagini.
L'autorizzazione sui modelli non autorizza automaticamente gli artwork o il banco.
Non contattare autori o terzi senza istruzione esplicita.

## Uso dell'AI nello sviluppo

Il proprietario preferisce una nota minima, con priorità ai crediti dei modelli.
Testo proposto: “Realizzato con il supporto di strumenti AI nello sviluppo.”
Non aggiungere un badge o un pannello invasivo. Non dire “dosi minime” o “solo
il codice”: l'entità del contributo non è misurata e il concept dell'icona è
AI-assisted. La [provenienza dell'icona](../../apps/scryframe-extension/static/icons/README.md)
resta accurata nel file tecnico; non viene cancellata o riscritta per marketing.
Nessun claim di artwork delle carte generato da AI: le anteprime vengono da Scryfall.

## Pubblicazione

Rivedere policy Wizards/Scryfall correnti, disclaimer ufficiale esatto e diritti
per ciascun artefatto. Il progetto gratuito/unofficial non è una prova generale
di autorizzazione. [Inventory e gate aperti](LICENSES.md#unresolved-rights-and-release-gates).
Le approvazioni ancora necessarie devono riguardare documenti/artefatti concreti,
non una domanda generica “posso pubblicare?”. Nessun invio effettuato.
