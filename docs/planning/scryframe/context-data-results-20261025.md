# SCF-088 — lotto di contesto Ghent approvato

Il [lotto autorizzato](context-data-increment-20261024.md) è acquisito e verificato:
80 frame a 1 fps nelle quattro finestre fissate, tutti 1920×1080. È materiale dello
stesso gruppo di sviluppo Ghent, non un nuovo test indipendente.

## Acquisizione e conservazione

Generazione privata: `/Users/yureeh/scryframe-research/ghent-context-20261024`.
CardVision rimane al commit `b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc`;
si riutilizzano `download_video` e `VideoReader`, senza scaricare il VOD intero.

- Il controllo delle tracce ha respinto il primo tentativo: l'opzione per togliere
  l'audio era applicata al postprocessore invece che al downloader ffmpeg. Nessun
  frame estratto; la clip temporanea è stata eliminata.
- Correzione limitata alla ricetta esterna: argomenti di output del downloader
  `-an` e limite byte; timeout e retry limitati. Nessuna modifica del checkout upstream.
- Il primo tentativo è addebitato prudenzialmente per tutti i 64 MiB consentiti,
  perché la dimensione effettiva non era stata registrata prima della rimozione.
  Il secondo usa 27.142.186 byte: totale contabilizzato 94.251.050, sotto 128 MiB.
- I PNG sorgente occupano 135.065.759 byte. Acquisizione e recupero: 164,14 secondi,
  sotto i dieci minuti approvati; riserva disco e tetti di staging rispettati.
- Verificati timestamp richiesti/decodificati, dimensioni, decodifica e SHA-256 di
  tutti gli 80 file. Le quattro clip senza audio sono eliminate dopo verifica.
  Conservati i frame permissionati; eliminati 49 ritagli/fogli di revisione,
  10.903.240 byte. Nessuna immagine di riferimento acquisita.

Ricette, protocollo e prove sono esterni: `plan.json`, `review-protocol.json`,
`attempt-2/acquisition.json`, `recovery.json`, `derived-cleanup.json` e
`delivery-verification.json`. I log non conservano URL media firmati.

## Annotazioni: risultato e correzioni

I 24 bersagli erano congelati prima della revisione del nuovo contesto. L'export
valido è **source-reviewed-v11**: stessi 117 punti, coordinate, tipi e leggibilità.
Manifest SHA-256:
`643072fba78f6e74c581acf5dc333ee6714b73d2ae06c9ee9ec43a06b7561b0e`.

- 16 punti prima Unknown hanno ora un nome sostenuto dalla fonte: 55 punti con nome,
  43 identità distinte nell'intero campione.
- Sei bersagli mostrano token Cat Warrior/Eldrazi Spawn: titolo registrato come
  osservazione, identità lasciata Unknown nel catalogo supportato. Nessun falso
  Oracle ID o supporto ai token dichiarato.
- Due bersagli restano irrisolti: 1200/B010 e B014. Nessun nome dedotto dal mazzo.
- Le 16 identità assegnate sono già nel banco: nessuna acquisizione aggiuntiva.

La prima bozza aveva tre letture sbagliate: Malevolent Rumble invece di Ancient
Stirrings, Writhing Chrysalis invece di Violent Outburst e Spawning Bed invece di
Springleaf Drum. La revisione del fotogramma completo, delle immagini broadcast con
titolo e del testo fisico le ha corrette. V9 non supera lo schema degli attributi;
V10 e il suo confronto sono invalidati e conservati solo per audit. Usare V11 e
`global-comparison-v11`, con gli ancoraggi in `source-review-quality.json`.

Non è verità indipendente: nessun prefill, ma predizioni precedenti erano già state
viste e la revisione finale della fonte è successiva al primo confronto. Non
promuovere questi dati a test cieco o a leggibilità verificata. I nuovi 80 frame
servono da contesto alle etichette dei dodici frame originali; non sono 80 frame
con annotazione esaustiva né un nuovo benchmark temporale.

## Confronto globale senza cambiare il modello

Riapplicate tutte le sei regole globali già fissate ai risultati dei 117 punti.
Le righe delle predizioni sono identiche byte per byte: nessuna nuova inferenza o
modifica a detector, recognizer, banco, rotation retry o selezione. Il benchmark
originale dei 106 punti resta immutato e non viene sommato come campione indipendente.

| Tau / margine | Corretti | Errati | Mostrati con verità Unknown | Non mostrati | Ambigui |
|---|---:|---:|---:|---:|---:|
| 0,62 / 0,05 attuale | 30 | 3 | 9 | 74 | 1 |
| 0,62 / 0,10 | 30 | 2 | 9 | 75 | 1 |
| 0,70 / 0,05 | 28 | 1 | 8 | 79 | 1 |
| 0,70 / 0,10 | 28 | 1 | 8 | 79 | 1 |
| 0,75 / 0,05 | 28 | 1 | 8 | 79 | 1 |
| 0,75 / 0,10 | 28 | 1 | 8 | 79 | 1 |

Configurazione attuale: sul tavolo 22 corretti, un errato e sei mostrati Unknown;
sulle decklist broadcast otto corretti, due errati e tre mostrati Unknown.
Le nuove etichette rendono giudicabili undici predizioni già corrette, non producono
un miglioramento del modello. Restano i tre errori noti: Eldrazi Temple→Path of
Peril sul tavolo, Forest→Badgermole Cub ed Endurance→Ravenous Daggertooth sulle decklist.

Nessuna soglia promossa. Tau ≥0,70 perde Violent Outburst e Misty Rainforest nel
campione da 117; il precedente confronto da 106 perdeva anche una Urza's Saga
corretta con tutte le alternative. I nove nomi mostrati ancora Unknown, la
leggibilità non valutata e l'assenza di un denominatore temporale per i falsi
tooltip impediscono una certificazione del 95%.

## Verifica e seguito

Validatore upstream, sei replay globali, integrità degli 80 frame, budget,
pulizia e conservazione superati. Tre file originali del proprietario sono identici
al checkpoint; modello, banco e release installati conservano gli hash precedenti.
In questo incremento il repository cambia solo nella documentazione: non sono
ripetute le suite Python/TypeScript o prove native browser. Nessun training,
accesso alla registrazione riservata, installazione o pubblicazione.

SCF-088 e SCF-100 restano aperte. Il prossimo incremento utile è revisionare i nove
risultati mostrati ancora Unknown e definire evidenza temporale sui negativi prima
di congelare criteri/soglie di versione; per SCF-100 resta distinta la selezione
della superficie visibile nelle pile. Nessuna chiusura o autorizzazione successiva
è dedotta dall'approvazione di questo lotto.
