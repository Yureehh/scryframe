# Scryframe synthetic browser proof (SCF-071/073/074)

This runbook requires an unlocked Mac and real Chrome/Brave windows.
Do not substitute Node mocks, installed bundle versions or an assumed successful
run for native evidence. This is a capture/geometry proof, with no Magic artwork,
model, bank or recognition accuracy claim.

## Prepare

From the repository root:

```bash
npm --prefix apps/scryframe-extension ci --ignore-scripts
npm --prefix apps/scryframe-extension test
fixture_root="$(mktemp -d /tmp/scryframe-browser-proof.XXXXXX)"
uv run --locked --all-packages python scripts/scryframe/capture_fixture/generate.py \
  --output "$fixture_root/player"
printf '%s\n' "$fixture_root/player"
uv run --locked --all-packages python -m http.server 8765 --bind 127.0.0.1 \
  --directory "$fixture_root/player"
```

In a second terminal, substitute the printed directory for the placeholder:

```bash
uv run --locked --all-packages python -m http.server 8766 --bind 127.0.0.1 \
  --directory /tmp/scryframe-browser-proof.XXXXXX/player
```

The generator requires the already installed FFmpeg; it creates new outputs
exclusively and never overwrites another fixture. Serve only that generated
directory, never the repository. Stop both servers with Ctrl-C afterward.

Load `apps/scryframe-extension/dist` as an unpacked extension in each browser
through its extension-management UI. Reload the unpacked extension after changes.
Record the actual running browser version, OS, display scale and built-file hashes.
Do not alter unrelated extensions, browser protection settings or site permissions.
Activate capture only on `http://127.0.0.1:8765/`.

## Per-browser procedure

1. Start capture with the extension action. Confirm one video and zero audio tracks
   in its title. Pause the fixture at 0 seconds, move over red, and compare the
   intrinsic point with x=40–120, y=100–220. Check the outside-player distractor.
2. Exercise 100/125/150% page zoom, both player widths, scrolling, native window
   resize and fullscreen entry/exit. Old coordinates must clear; a fresh point must
   match the displayed fixture rectangle. Restore the original window and zoom.
3. Cycle Geometry through letterbox/crop/transform. Letterbox bars abstain; centered
   contain/cover coordinates agree with the source; rotation reports unsupported.
4. Confirm the browser-owned Scryframe side panel opens beside the video. Expand
   Diagnostics: actual capture dimensions must match the reduced viewport and
   geometry must become ready. Opening/closing must not leave stale coordinates.
   No page overlay or Alt+Shift+O shortcut exists in this build.
5. Press panel Stop; sharing must end and state must become Capture off. Restart
   through the toolbar, then close the panel: sharing must end again. Repeat a
   toolbar Stop. An unsupported/missing panel API must never prevent stopping an
   already live capture or start a new invisible capture. Delayed startup/status
   response races are also automated regressions, not assumed native simulations.
6. Start a new session. Move from the top player into the **same-origin iframe**,
   then the **cross-origin iframe**. Test border/interior, direct movement, focus,
   pointer exit and return. Both iframe interiors are deliberately unsupported
   under this top-frame-only implementation. The prior top-player point must clear.
   Pixel availability and hover availability are separate results.
7. Seek and play/pause, switch tabs and return, stop/restart, refresh/navigate, and
   close the captured tab. Confirm honest paused/error/stopped state and clean
   resource release. For worker recovery use only Scryframe's Stop control in
   Chrome's serviceworker-internals UI; never unregister workers or stop others.
8. Activate a restricted browser page; capture must fail visibly. Do not bypass
   protected content or weaken browser security. Record denial/revocation only
   if an actual supported browser flow provides it; mocks are separate evidence.
9. Inspect extension-owned network/storage activity during activation, hover,
   overlay and cleanup. There must be no frame uploads, telemetry or persistence.
   The fixture's local video fetch is page activity. Do not save browsing history,
   unrelated URLs or captured pixels as test evidence. A source/CSP inspection
   alone is not a network trace.
10. Stop capture and confirm no offscreen view remains in extension details.
    Record pass/fail/unsupported/unrun per cell with actual observations and hashes.

## Historical evidence matrix — previous overlay/iframe build

The lock-related checkpoint was followed by native testing after unlock on
2026-10-21. Results below refer to that historical overlay/iframe build, with detailed
coordinates, hashes, failures and limits in
[the native resumption record](../../planning/scryframe/validation.md#native-resumption-after-mac-unlock--2026-10-21).
An unrun subcase is not a pass. Earlier broader Chrome observations remain historical.

| Case | Chrome | Brave |
| --- | --- | --- |
| Install / explicit start / video-only tracks | Pass, current installed build reloaded | Pass, local unpacked build |
| Target hover / outside-player selection | Pass for observed geometry path | Pass for observed geometry path |
| Zoom / scroll / widths / native resize | 125/150%, scroll, both widths and small native resize observed | 125/150%, scroll/widths pass; short native height abstains and recovers on restore |
| Fullscreen entry / exit | Pass, including mapped point | Pass, including mapped point |
| Contain / cover / unsupported transform | Pass / pass / expected unsupported | Pass |
| Overlay over target / delayed reply / transition | Preview/fullscreen safe abstention pass; delayed reply Node-only | Preview/fullscreen safe abstention pass; delayed reply Node-only |
| Overlay hide remains blocked / stop removes it | Pass | Pass |
| Same-origin iframe hover limitation | Expected unsupported state observed | Expected unsupported state observed |
| Cross-origin iframe hover limitation | Expected unsupported state observed | Expected unsupported state observed |
| Inactive-tab pause / return | Return refreshes existing capture after worker stop | Return refreshes live capture geometry |
| Navigation / tab close / stream end | Stop/restart, refresh and captured-tab closure pass; independent device failure skipped: no exposed native flow; automated track-end tests separate | Refresh and captured-tab closure cleanup pass; independent device failure skipped: no exposed native flow; automated track-end tests separate |
| Worker stop / wake / existing stream reconciliation | Pass, targeted worker Stop and return | Pass, targeted worker Stop and return |
| Restricted page / actual denial if available | Restricted-page error passes; denial/revocation skipped: no available dialog/indicator action | Restricted-page error passes; denial/revocation skipped: no available dialog/indicator action |
| Network / storage inspection / final resource cleanup | Worker start/hover/overlay/stop log empty; offscreen hover log empty; origin storage inspected; cleanup observed | Worker start/hover/overlay/stop and offscreen hover logs empty; origin stores inspected; cleanup observed |

Actual runtime versions: Chrome 154.0.8037.100; Brave 1.97.59 / Chromium
155.0.8059.85; both arm64 on macOS 26.7.1 (25G241). Bundle metadata listed
earlier was not runtime evidence. This test installed only the locally reviewed
Scryframe build in Brave and pinned its action; existing browser protections and
unrelated extension settings were unchanged.

Concurrent browser use caused one automation toolbar click on an unrelated tab.
Reloading Scryframe immediately terminated it. For remaining automation, verify the
active URL is the local fixture and the sharing state matches the intended
start/stop action immediately before clicking. Abort when either changes; never
use an unguarded toolbar action while the desktop owner switches tabs.

For each executed cell append date, running browser/OS/display, source/build hashes,
fixture hash, observed action title and point, expected outcome, actual outcome,
cleanup evidence and limitation. Use text/metadata rather than recorded frames.
Retain explicit skips and unsupported conditions when assessing SCF-074; neither is a native pass.


### Completion checkpoint

The [SCF-074 completion run](../../planning/scryframe/validation.md#scf-074-completion-run--2026-10-21)
supersedes the earlier open cells above: Chrome zoom/width/contain/cover/rotation and
overlay fullscreen were exercised; both worker Network logs and origin storage were
inspected. Brave short-window geometry abstains and recovers after restoration.
Native denial/revocation and independent device failures have explicit skip reasons;
automated cases remain separate evidence. SCF-074 is closed at this bounded scope
under the owner's completion instruction, not a general browser/site certification.

## Current side-panel completion — 2026-10-22

The [technical completion](../../planning/scryframe/technical-completion-20261022.md)
records the newer panel architecture, native Chrome/Brave startup/geometry/close
checks, recovered Chrome resize bug and automated race fixes. The old overlay
matrix above is preserved as history, not instructions to exercise removed code.
Unavailable native denial/revocation/device-failure flows are retired as N/A on
these tested flows, not passes; rejection/track-end/timeout regression tests remain.
Future actual failures/new browser flows reopen specific cases, not all-site testing.


## Experimental local recognition continuation

The private live route and exact seven-file build inputs/metadata regeneration
recipe are in [live delivery](../../planning/scryframe/live-recognition-20261022.md).
Use a fresh external output for each build, never overwrite research inputs.
Normal dist remains capture-only. On an activated supported top-frame video,
hover selects a current accepted unambiguous prediction; optional Scryfall image
loading requires clicking the disclosed image control. If geometry waits, play
the video to request a new measurement, or Stop/restart. A held reading preview
is labeled reference-only after expiry. Stop clears both live and reference UI.

No broad website, calibrated accuracy, capture-safe outlines, automatic stack
recovery or pinning support follows from the local integration check.

## Prova UX privata corrente — 2026-10-27

Questa sezione supera le istruzioni storiche di avvio/immagine sopra. Su Chrome
è installata la generazione privata V7 a tre formati; Brave resta sulla precedente
generazione completa verificata finché il caricamento del nuovo pacchetto non è
riuscito e verificato. Non usare il risultato Chrome come prova Brave.

1. Aprire una scheda con un video e il popup Scryframe. Scegliere Modern, Standard
   o Pioneer, poi Start. Sulle pagine interne del browser Start resta disabilitato.
2. Tenere il puntatore su una superficie visibile della carta per almeno 350 ms;
   inferenza e download dell'immagine richiedono ulteriore tempo. Piccoli movimenti
   entro 6 pixel CSS sono tollerati; spostamenti maggiori fanno ripartire l'attesa.
3. Controllare che l'immagine corrisponda alla carta. I contorni indicano box del
   detector, anche senza identità; non garantiscono che ogni box sia una carta.
   Nei casi ambigui non viene inventato l'ordine delle carte nella pila.
4. Pin mantiene l'anteprima; Unpin torna al riconoscimento. Il comando gira-carta
   appare solo quando esiste una controfaccia fisica nota e funziona anche con Pin.
   Split/Adventure usano la loro immagine fisica completa, senza retro inventato.
5. Pause sospende il riconoscimento ma lascia attiva la cattura. Stop termina
   la cattura e pulisce l'anteprima; la chiusura del pannello arresta la sessione.
6. Verificare più carte e il passaggio tra bersagli, un cambio formato dopo Stop,
   i controlli del player e l'assenza di anteprime di sessioni precedenti. Annotare
   browser/versione, formato e sintomo; non salvare video o screenshot personali
   implicitamente e non usare i filmati riservati come prove di sviluppo.

La data nel popup è quella del catalogo effettivamente incluso nella build,
non l'ultima interrogazione dell'API. «Banned in Modern/Standard/Pioneer» riguarda
quel formato e quella generazione. Il refresh metadata crea un aggiornamento
candidato: non promuove automaticamente modelli, embedding o banco installato.

Le anteprime nel filmato Ghent di sviluppo restano intermittenti. La V7 ha prove
native Chrome su Modern/Ugin, pin, pausa/ripresa e Stop; Pioneer/Reflection con
flip verso Fable; Standard/Forest su video di riferimento intero. Il risultato
Standard sul filmato Ghent non si è stabilizzato in questa esecuzione. Le prove
sulla V6 sono documentate separatamente. Non dichiarare una prova Brave V7 o
accuratezza generale da queste verifiche.

Aggiornamento successivo del 2026-10-27: Chrome usa ora V9, con prove native
Modern/Oko, Standard/Forest e Pioneer/Reflection, flip, pin e Stop. V7 è stata
caricata anche in Brave, ma il problema di avvio Standard ha richiesto un'altra
correzione. Successivamente V9 è stata caricata e verificata anche in Brave,
con le stesse tre pool, immagine/pin, flip Pioneer e Stop. V8 non è promossa.
Consultare lo [stato e le istruzioni correnti](../../planning/scryframe/popup-startup-recovery-20261027.md)
prima di usare o ripristinare una build. Le prove precedenti restano storico.
