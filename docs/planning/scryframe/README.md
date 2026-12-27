[Pulizia della ricerca e archivio minimo — 19 novembre](../../audits/scryframe-retained-minimum-20261119.md):
build quotidiana, aggiornamenti, demo e dati unici conservati; vecchi ambienti e copie ritirati.

[Audit del codice e pulizia SSD — 18 novembre](../../audits/scryframe-deep-audit-20261118.md):
contorni, metadati compressi, verifiche e [inventario spazio](../../audits/scryframe-storage-20261118.md).

[Chiusura delle consegne e scheda Google — 18 novembre](store-refresh-20261118.md):
060/114/149 accettate, 93 Done. Restano distribuzione 132 sospesa e manutenzione 123.
Metadati e nuove immagini inviati a Google, Pending review; pacchetto 1.0.2 invariato.
Trailer [pubblicato Non in elenco](https://youtu.be/RHq_BEUeHAw) e incluso nel nuovo invio Google. Stato canonico sulla [board](kanban.md).

[Chiusure funzionali e priorità del 17 novembre](roadmap.md): perimetri accettati nelle schede; store aggiuntivi sospesi nella [board](kanban.md).

[Consegna e pubblicazione della 1.0.2 — verificata il 17 novembre](followup-20261116.md).

[Seguito 16 novembre: aggiornamento/ripristino verificato](update-rollback-20261116.md).
146/147/112 accettate; candidato privato attivo in Chrome/Brave.
Copy pubblico osservato e 148 accettata. Stato corrente sulla board.

[Recap 11–13 novembre, residui e ordine approvato](recap-20261113.md).
[Funzionamento e diagrammi della 1.0.1](../../architecture/scryframe/README.md).

---
title: "feat: Scryframe tabletop-first backlog and engineering foundation"
date: 2026-10-20
type: feat
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-plan-bootstrap
execution: code
---

Historical entry point (2026-11-13):
[Refresh di tutte le dieci pool, 1.0.1 pubblicata, cataloghi e verifiche](release-finalization-20261112.md),
[audit del repository e dei limiti runtime](../../audits/scryframe-release-20261112.md),
[esperimento geometrico](geometric-release-review-20261112.md),
[browser e disponibilità reale](../../../products/scryframe/BROWSERS.md),
[ricerca Scryframe in Lyceum](../../../products/lyceum/scryframe.md).
La 1.0.1 è pubblicata: dashboard e pagina pubblica verificati il 13 novembre.
Il proprietario conferma la prova dallo store e accetta SCF-122. Firefox 126
accettata nelle fixture e seguito 127 rinviato; Safari escluso, Opera non eseguito. Training sospeso;
SCF-123 è continuativa post rilascio. Stati correnti e dipendenze sono solo sulla
[board per macroaree](kanban.md#situazione-e-macroaree--12-novembre-2026).

Historical entry point (2026-11-02, chiusura funzionale):
[105/108/137/041 accettate e contatto publisher verificato](v1-functional-acceptance-20261102.md).
76 Done, 1 In Progress, 0 In Review, 20 Backlog.
[051 accettata, privacy pubblica e ZIP caricato](store-submission-20261102.md);
**Pending review** Google dal 3 novembre; invio confermato, non ancora pubblicato.
 [tutte le storie per macroaree](kanban.md#situazione-e-macroaree--12-novembre-2026),
[ordine operativo](roadmap.md#percorso-corrente--2-novembre-2026),
[sola prova Brave Windows con pacchetto esatto](../../runbooks/scryframe/windows-smoke-test.md).
Le note successive conservano i passi precedenti; gli stati correnti sono soltanto sulla board.

Earlier entry point (2026-11-02): [gate funzionale approvato e dossier](release-functional-gate-20261102.md),
[prove Edge/Firefox concluse nel loro ambito](browser-fixes-20261102.md),
[bozza store](chrome-web-store-draft-20261102.md). Stati e accettazioni sulla [board](kanban.md).

Previous entry point (2026-11-01): [piano verso la prima uscita](next-release-increment-20261101.md),
[regressione tecnica 118](browser-regression-20261101.md),
[contenitori e dossier di uscita](release-gates-preparation-20261101.md).
Arena è esclusa dai requisiti del prodotto; le prove manuali 105/108/120 rimangono aperte.
[Matrice browser e seguito Firefox/Edge/Safari/Windows](browser-roadmap-20261101.md).
[Misura packaging Firefox](browser-packaging-review-20261101.md) e
[prova privata Windows pronta](../../runbooks/scryframe/windows-smoke-test.md).
[Mappa browser 065 e incremento runtime Firefox 125](browser-feasibility-20261101.md):
verifiche offline concluse, prove native in attesa dello sblocco del Mac.

Previous entry point (2026-10-31): [Pauper integrato e provato nei browser](pauper-integration-20261031.md),
[inventari e budget degli altri sei formati](remaining-formats-20261031.md),
[banco Pauper e pulizia completati](pauper-bank-20261030.md),
[Pauper e reattività](pauper-and-latency-20261030.md),
[seguito nativo e lavoro residuo](native-followup-20261029.md),
[revisione baseline](baseline-parent-review-20261029.md),
[riconoscimento MTGO/Arena e pilota artwork](recognition-recovery-20261029.md), [viewer checklist](viewer-checklist-20261028.md),
[current delivery/review](viewer-delivery-20261028.md), [Chrome Web Store release plan](release-plan-20261027.md),
[board](kanban.md), [private 1.0.0 evidence](v10-private-closure-20261027.md),
and [license/credits discussion](../../../products/scryframe/release-decisions.md).
Historical M0 proposals below do not override accepted decisions or delivered work.


# Scryframe — tabletop-first story backlog and engineering foundation

Inventario completo [SCF-142 accettato](complete-modern-inventory-20261025.md);
SCF-143 è accettata; [SCF-107 confronta e prepara la build completa](complete-modern-comparison-20261025.md).
Stato corrente solo sulla board.

## Goal capsule

Deliver a scientifically evaluated local card-recognition companion for tabletop
Magic tournament broadcasts. Chrome/Brave are the released route; Edge retains its bounded evidence, Firefox
is postponed and Safari is excluded by the latest owner decision. Tabletop and
MTGO/Endstep remain the focus; Arena is excluded.

The owner authorized this **documentation-only backlog expansion** on 2026-10-20:
87 records across ten epics, including retained original IDs and split parent scope
records. The owner subsequently accepted M0 and ADR 0004 and authorized
SCF-010/066/067/068, then the SCF-069/070/072 browser-hardening batch (now owner-accepted with the
final native recheck still unrun). SCF-071/073/074 are the next authorized batch. Live acquisition, training, contact, commits and publication
remain outside that batch. See [current delivery evidence](validation.md#first-runtime-batch).

The [product brief](../../../products/scryframe/README.md) owns product requirements;
the [board](kanban.md) alone owns task state/priority/size/dependency IDs. Epic cards
own bounded story scope, steps, acceptance and actual evidence. The earlier M0 audit
is retained below; [validation](validation.md) distinguishes its delivered checks
from this backlog expansion and future unrun work.

## Current delivery snapshot

**Piano corrente autorizzato:** [baseline Modern e beta pubblica](implementation-plan-beta-20261025.md).
L'avvio del goal il 2026-10-25 autorizza il percorso ordinato, iniziando da SCF-142:
inventario completo offline, facce/varianti/token e budget; download massivi e
pubblicazione conservano i loro gate. Training/chooser non sono requisiti della beta.
Le consegne e i piani datati sotto restano storico, non istruzioni concorrenti.

[Accettazione del proprietario e priorità v1, 2026-10-25](owner-review-v1-focus-20261025.md):
le undici consegne In Review sono accettate nei rispettivi ambiti verificati.
Il pilota negativo è chiuso senza promuovere il candidato; SCF-088/100 restano
aperte. V1 utile prima della perfezione sui casi difficili, senza deroghe a sicurezza
o pubblicazione. I riferimenti storici a review pendenti sotto precedono questa decisione.

[Technical completion, 2026-10-22](technical-completion-20261022.md) supersedes the
earlier same-day status audit: reviewed/active bounded technical deliveries have
been verified and closed, and browser-owned preview replaces the page-overlay
lock. The board alone owns current counts/state. [Private browser model initialization is delivered](runtime-delivery-20261022.md)
with owner acceptance. [Private experimental live hover and card details](live-recognition-20261022.md)
now have local-video Chrome/Brave evidence; full outlines, calibration and site coverage remain open.

The [2026-10-22 evidence/status audit](status-audit-20261022.md) lists all 90 records,
all Done qualifications and the difference between diagnostic, fixture and real
browser functionality. Counts/states remain authoritative only in the board.
No live recognition-enabled browser MVP or complete automatic stack recovery exists.

[Piano di implementazione approvato](implementation-plan-20261023.md): percorso
video diretto, poi contorni sicuri, catalogo rappresentativo e calibrazione, quindi
esperimento di adattamento Magic prima della beta ampia.

[Modern-500 reference bank delivery](modern500-bank-20261024.md): exact frozen
500-entry candidate and image cleanup verified. [Paired comparison and native
Chrome/Brave installation](modern500-browser-20261024.md) are now delivered for review.
[Trainable initialization availability](checkpoint-availability-20261024.md) is also
reviewable; no training or reserved-source access follows implicitly.

[Piano dati e training pilota, 2026-10-24](training-pilot-plan-20261024.md):
inizializzazione ImageNet, ambiente Mac isolato, prove CPU/MPS e recupero,
partizioni sintetiche e budget separati. Esecuzione e risultati sono documentati sotto.

[Fondazione training eseguita](training-foundation-20261024.md): ambiente esterno
installato, prove CPU/MPS/export e recupero al termine di un’epoca verificati.
[Corpus sintetico verificato](training-data-20261024.md);
[pilota Magic concluso e candidato respinto](training-pilot-results-20261024.md).
Modello installato invariato; immagini temporanee eliminate.

[Revisione dei dodici frame di sviluppo](development-annotation-review-20261024.md):
inventario parziale e 117 nuovi punti, separati dal benchmark originale;
due confusioni sulle decklist e molte identità fisiche ancora Unknown.
Nessuna calibrazione finale o accettazione automatica delle storie.

[Audit spaziale e pile con il banco corrente](spatial-selection-audit-20261024.md):
separate localizzazione, falsi contorni e ordine delle istanze; il controllo attuale
evita i due vicini errati, senza dichiarare recupero automatico della carta superiore.

[Revisione temporale e griglia globale](context-review-results-20261024.md): sei
identità fisiche aggiunte ai 117 punti, un nuovo errore chiarito e confronto delle
sei regole su entrambi i campioni completi. Nessuna soglia promossa. Il
[successivo lotto di contesto](context-data-increment-20261024.md) è stato approvato:
[80 frame verificati e revisione V11](context-data-results-20261025.md), con 16
nuovi punti nominati, sei token fuori catalogo e due bersagli ancora irrisolti.
Bozze errate invalidate; nessuna modifica del modello o chiusura automatica.

[Seguito delle identità mostrate e negativi temporali](calibration-source-followup-20261025.md):
i nove nomi mostrati ancora Unknown sono documentati sulla fonte; 64 punti nominati,
50 identità, 39 corretti/tre errati nel campione da 117. Prima prova su 80 frame
già acquisiti: nessun nome mostrato su 160 punti negativi campionati a 1 Hz.
Nessuna calibrazione finale o dichiarazione di accuratezza generale.

[Audit del piano e confronto ampliato del pilota](pilot-expanded-audit-20261025.md):
con le etichette V12 il candidato Magic resta peggiore (36 corretti/otto errati
contro 39/tre), con detector identico. Altri 158 punti negativi su dorsi/playmat
non mostrano nomi. Audit esplicito di consegne, 43 leggibilità ancora da valutare
e gate aperti; nessun nuovo training, promozione o Done.

[Revisione della leggibilità e inventario delle esclusioni](readability-review-20261025.md):
revisionati tutti i 43 giudizi fisici mancanti e i cinque broadcast, conservando
sette dubbi e sei no nell'export finale. Identità/token/faccia fuori banco sono
separati. Restano i gate di revisione e protocollo, non più i 43 giudizi mancanti.

[Prima misura nativa del worker in Chrome](worker-browser-measurement-20261025.md):
30 analisi su tre scene, WebGPU, mediana 125 ms/p95 236 ms; il percorso completo
e Brave restano non misurati. [Proposta di scelta manuale live](live-overlap-choice-proposal-20261025.md)
per le pile: richiede approvazione separata, nessuna modifica della guardia automatica.

[Proposta di protocollo Modern-500 r0](calibration-protocol-proposal-20261025.md):
controllo installato invariato, candidato 0,70/0,05 solo per futura validazione,
target e denominatori espliciti, campionamento da correggere e gate del test
riservato. Due regole validate dal reader upstream; nessun test o cambio soglia avviato.

## Start here

[Due nuove fonti Modern e budget proposto](current-modern-sources-20261025.md):
round 4 e 16 dello stesso Pro Tour, quindi un solo gruppo evento distinto da Ghent
nei metadati. Sessanta frame proposti, ancora senza acquisizione o accesso al test;
completata anche la revisione dei 13 centri esclusi dal campione di sviluppo.

[Diagnostica dei centri visibili nelle pile](visible-foreground-diagnostic-20261025.md):
13 punti separati, sei ambigui, due senza anteprima, un corretto annotato e quattro
mostrati Unknown. Benchmark originale, guardia, modelli e soglie invariati.
Il seguito sulle sorgenti risolve sei identità: gli stessi risultati contano ora
cinque corretti, sei ambigui e due senza anteprima; tre verità restano Unknown.

1. Read the [board](kanban.md) to select the next candidate, then open its epic card.
2. Read only the relevant [roadmap](roadmap.md), [research](research.md),
   [learning](learning.md) and technical specifications linked by that card.
3. Inspect actual source/inputs and discuss the bounded design before requesting
   story-specific implementation authorization. A listed future file is not evidence it exists.

[SCF-061](epics/e01.md#scf-061) records this planning delivery independently of the
original M0 review. No GitHub issue/project, model, dataset, package or extension is
created by this documentation change. The first runtime batch is recorded separately in validation; no recognition or
browser compatibility is inferred from the backlog.

## Epic map

| Epic | Scope cards | Outcome |
| --- | --- | --- |
| E01 | [Foundation and feasibility](epics/e01.md) | Product/architecture/checkpoint/browser evidence and review workflow |
| E02 | [Early browser capture proof](epics/e02.md) | Synthetic video, geometry, trust and cleanup proven without ML |
| E03 | [Scryfall catalog and references](epics/e03.md) | Deterministic identities, selected references and compatible bank |
| E04 | [Tabletop dataset and baseline](epics/e04.md) | Permissioned grouped evaluation of unchanged models |
| E05 | [Targeted training and export](epics/e05.md) | Conditional CPU/MPS-verified training and measured exports |
| E06 | [Usable recognition companion](epics/e06.md) | Real tabletop hover/preview and honest failure states |
| E07 | [Coverage performance and maintenance](epics/e07.md) | Measured expansion, resource behavior, updates and rollback |
| E08 | [Beta and public release](epics/e08.md) | Reviewed build, notices/privacy/rights and explicit publication |
| E09 | [Other desktop browsers](epics/e09.md) | Independent Edge/Firefox/Safari proof, port and release evidence |
| E10 | [Strixia integration](epics/e10.md) | Real product/results presentation without a new backend |

## Workflow

| State | Meaning |
| --- | --- |
| Backlog | Scope captured; no implementation authorization |
| Ready for Discussion | Candidate for focused design/research discussion |
| Ready for Approval | Bounded design, exact affected files, inputs, risks and acceptance are agreed |
| In Progress | Owner authorized this story or an explicit bounded batch |
| On Hold | Owner explicitly deferred active work; resume at owner request |
| In Review | Delivery/checks recorded, waiting for owner review |
| Done | Owner explicitly accepted the delivered result |
| Blocked | A concrete unresolved dependency prevents approved work |

Only the board stores mutable state/priority/size/dependency IDs. Future missing
prerequisites leave stories Backlog rather than automatically Blocked. A dependency
is not authorization. Parent records aggregate child evidence and cannot be used as
approval for one giant implementation. Explicit selected-branch rules in the board
allow a sufficient unchanged model and independently released desktop ports without
falsely marking unrun training/ports Done.

Each card includes actor/outcome, bounded deliverable, three to six implementation/
review steps, prerequisite owner inputs, acceptance/failure cases, verification,
learning, risks/decisions and actual delivery/review evidence. Component paths are
proposed ownership, narrowed to exact files when that story becomes approvable.
Do not re-ask settled tabletop-first/early-capture/desktop scope choices; investigate
repository/source facts first and ask only material unresolved owner decisions.

Before implementation explain why now, the smallest approach, alternatives, affected
files, dependencies/inputs/rights, tests and relevant learning concepts. After delivery
record actual changes, commands/results, source/artifact versions, failures and
remaining limits in its card, then move the board entry to In Review. Owner acceptance
alone moves it to Done. Conditional experiments can be rejected or declared not needed
by an explicit route decision; they never acquire invented results.

Use the established main/dev/task-branch and version/commit rules in
[CONTRIBUTING](../../../CONTRIBUTING.md#commits-and-versions). This backlog task keeps
its existing checkout, makes no commit/push/merge, and preserves unrelated work.
Future story work selects its task branch and owned paths under that policy; no
publication, spending, dataset/model distribution or provider contact is implicit.

---

## Product contract

### Problem frame and requirements

Small tabletop cards can be hard to read in tournament video. A useful companion must identify the
card under the pointer without uploading video, while making uncertainty and
capture limitations visible. A detector benchmark alone does not establish that
the browser interaction is reliable.

**Product and privacy**

- R1. Explicit activation, responsive hover preview, Scryfall link and immediate stop.
- R2. Local inference, transient tab pixels, no audio/accounts/tracking/frame uploads.
- R3. Tested Chrome/Brave first, then independently verified Edge/Firefox/Safari desktop ports with honest unsupported-surface behavior.

**Data and research**

- R4. Versioned Scryfall bulk ingestion preserving printing, Oracle, face and art identities.
- R5. Bounded English single-face recognition catalog with explicit exclusions.
- R6. Unchanged zero-training baseline before Magic training and optional geometry.
- R7. Tabletop-first grouped splits/evaluation, development-only calibration and locked final uncertainty; digital reported separately.
- R8. Reproducible source/data/model/environment hashes and private derived artifacts.

**Integration and release**

- R9. Lightweight Python adapter, isolated upstream ML environment, standalone extension.
- R10. Preserve Strixia domains, established ADRs, Core/worker contracts and unrelated work.
- R11. Per-artifact license/provenance/permission review and complete release notices.
- R12. Later Lyceum/website views consume real producer evidence without new tracking services.

### Success criteria and scope boundary

M0 succeeds when its A–H evidence is reviewable; the current backlog delivery adds
complete epic cards, a valid dependency graph and explicit gates. Neither establishes
recognition accuracy, training feasibility or browser support. M0 acceptance and ADR
approval remain separate from the request to expand the backlog.

First-release targets and deferred features are canonical in the product brief.
Release precision target is 95%, not a result. Coverage/latency thresholds await
development measurements and must be frozen before final-test access. No account,
cloud/backend, generic framework or extension scaffolding is justified by M0.

---

## A. Repository audit

Inspected checkout HEAD `57225ce671b4ad29b3da943ae0476dce14433c18`, branch
`codex/pka-081-scalable-mac-campaign`, on 2026-10-20. This is not `dev`; M0 does not
switch or merge branches. Pre-existing changes in Pokémon README, E08 card, board
and research remain untouched.

Read root README/AGENTS/CONTRIBUTING/CHANGELOG, pyproject and CI, architecture overview/
boundaries, ADRs 0001/0003, Python/testing/research/documentation conventions and
scoped Core/worker/web/Lyceum instructions. Inspected actual Core source/tests and
worker source/tests; web and Lyceum have no running implementation.

| Existing component | Actual capability | Scryframe disposition |
| --- | --- | --- |
| uv workspace | Explicit Core/Agon members, explicit mypy/pytest paths, Python 3.12 | Add Scryframe only with its first consumer; update every discovery list and lock |
| Core RunStore | SQLite JSON configs, hashes, attempts, idempotent submit, fenced completion | Potential later small summaries; no M1 dependency |
| Core Artifacts | In-memory bytes, hash checks, immutable `game-<index>.json` files | Incompatible with streamed bulk/checkpoint storage; leave unchanged |
| Local worker | Champions teams, Node simulator, game/set limits and recovery | No generic training reuse; leave unchanged |
| Agon research | Producer-owned metadata/checkpoint lineage | Follow research principles; do not import Pokémon schemas |
| Web/API/Lyceum | Documentation placeholders | No Next.js/FastAPI/database service for Scryframe |
| CI | Python 3.12, uv 0.7.5, Node 26.0.0, pinned simulator, Python checks | Existing Python job can discover M1 tests; add extension checks only when runnable |

Core evidence: `packages/python/strixia_core/src/strixia_core/{runs,artifacts}.py`,
their tests and `apps/worker/local.py` / `apps/worker/tests/test_local.py`.
No real workflow justifies generalizing these APIs now. `RunStore.record_game`
and integer task slots are not a model registry; use producer manifests until a
compatible consumer exists.

---

## B. Proposed architecture

KTD1. **Domain ownership.** Propose [ADR 0004](../../decisions/0004-scryframe.md).
Scryframe is an independent CV product. No code enters Agon; Core never imports it.

KTD2. **Upstream reuse.** Keep CardVision pinned outside the workspace and invoke its
existing pipeline. Selectively adapt Kenbunshoku during M4. A full fork or rewritten
recognizer would add cost without baseline evidence.

KTD3. **Producer-owned evidence.** Keep immutable data/model files and manifests with
Scryframe runs. Existing Core's artifact API cannot stream them; no Core change or
parallel experiment service is proposed.

KTD4. **Strict projection plus rich sidecar.** CardVision rejects unknown catalog keys.
Preserve Scryfall semantics separately, emit its exact catalog contract and verify
identity grouping against the pinned parser. Avoid names as identity keys.

KTD5. **Capture trust boundary.** Generic tab capture owns pixels in extension contexts.
The upstream page-embedded compute/postMessage arrangement cannot be opened to
arbitrary websites by broadening hosts.

KTD6. **Measure before changing models or representation.** Preserve YOLOX-Nano,
MobileNetV3-Small, 128-dimensional matching, tau/margin abstention and upstream
preprocessing initially. The existing bank already encodes fp16 vectors; benchmark
it before adding quantization, shards or approximate search.

Proposed placement, created only when consumed:

| Path | Owner and first consumer |
| --- | --- |
| `products/scryframe/` | Current canonical product/privacy/license/provenance requirements |
| `docs/planning/scryframe/` | Current audit, plan, board, data/browser design |
| `docs/runbooks/scryframe/` | Current proposed setup, later verified execution guidance |
| `packages/python/strixia_scryframe/` | U1 normalizer/export CLI, fixtures and tests |
| `apps/scryframe-extension/` | U6 first runnable capture slice, then inference/UI |
| `scripts/scryframe/` | Only if a real upstream orchestration command needs it |

### High-level technical design

```mermaid
flowchart TB
  S[Scryfall bulk snapshot] --> P[Python normalization and strict catalog projection]
  P --> C[External pinned CardVision environment]
  V[Permissioned grouped recordings] --> C
  C --> A[Private hashed models banks and evaluations]
  A --> G{Per-artifact technical and rights gates}
  G --> E[Standalone MV3 extension]
  A --> L[Future Lyceum reads actual metadata]
```

The extension's [browser design](browser-design.md) supplies capture lifecycle and
coordinate protocols; the [ingestion specification](ingestion.md) supplies the
snapshot/normalization flow. Neither needs a Strixia server.

---

## C. Upstream and licensing findings

The [upstream source audit](upstream-audit.md) records immutable source links,
schemas, devices, checkpoints, tests and reuse decisions. The
[license inventory](../../../products/scryframe/LICENSES.md) distinguishes code,
labels, pretrained weights, images and distribution notices.

Pinned sources: CardVision `b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc`,
Kenbunshoku `8a319d72ccf381836aaa8517c69b1a4756770f74`, its older browser runtime
`9e59fee44750e1da7314355768a83ef4d8172f37`, and HF One Piece models
`5526f531863381745780f4377f1cae767077ca77`. No binary checksum was independently
verified because no model binary was downloaded.

Use CardVision's original published Riftbound model pair as the primary unchanged
Experiment A baseline; One Piece B2.1 is an optional additional arm after review.
Both use a new Magic bank, never the original game's bank. Preserve baseline
thresholds as a named arm; any development calibration is a separate reported arm.

Material gaps: released ONNX is not trainer initialization; exact optimizer/RNG
resume is not provided by weights-only restart. Upstream historical weights depend
on unavailable private training inputs. Reproducible baseline evaluation is feasible
in principle; reconstructing historical training is not established.

Scryfall now publishes gzip JSONL and has announced WebP key migrations. These
change M1's contract. See [policy evidence](policy-and-capture-audit.md), verified
2026-10-20 from official pages and a small live bulk manifest. Some web-tool fetches
returned 403; ordinary identified HTTPS text requests succeeded. No restriction was
bypassed, and no bulk data, image or video was fetched.

---

## D–F. Development, ingestion and browser specifications

- [Mac development and compatibility plan](../../runbooks/scryframe/mac-development.md):
  hardware observed, isolated setup commands, version gaps, CPU/MPS and export gates.
- [Scryfall ingestion specification](ingestion.md): identity schema, current JSONL
  source, deterministic generations, retry/cache/restart and image strategy.
- [Browser extension design](browser-design.md): trusted contexts, permissions,
  capture states, coordinate mapping, preview and browser evidence matrix.
- [Model/dataset provenance and publication checklist](../../../products/scryframe/provenance.md):
  required actual artifact records, privacy and licensing gates.

---

## G. Original unit traceability and current story scope

The original U1–U8 labels below are retained for existing links and milestone history.
Their detailed current implementation scope lives only in the linked epic cards;
state and exact dependency IDs live only in the board. The [roadmap](roadmap.md)
replaces the former strict M0→M6 serial reading with independent early capture and
recognition tracks. M0's repository/upstream audit above remains dated evidence.

### U1. M1a — offline metadata normalizer and export consumer

[SCF-010](epics/e03.md#scf-010) remains the fixture-only src package/CLI increment.
It adds explicit workspace/test/type discovery with real consumer tests; no network,
image/model acquisition or CV dependency. See [ingestion](ingestion.md) for the schema,
identity, determinism and no-clobber publication contract.

### U2. M1b — bounded bulk acquisition and refresh

[SCF-011](epics/e03.md#scf-011) adds current gzip JSONL discovery/transport, verified
cache/restart and failure handling. Live acquisition/storage approval is separate.

### U3. M1c — CardVision adaptation and catalog freeze

[SCF-012](epics/e03.md#scf-012) proves the strict projection with the pinned consumer;
E03 adds selected references, safe refresh and a compatible Magic bank.

### U4. M2 — unchanged Magic video baseline

[SCF-020](epics/e04.md#scf-020) aggregates real permissioned **tabletop** evaluation,
with independent recording groups, explicit detection/recognition/unknown outcomes,
measured performance and owner-reviewed training/criteria decisions. Digital is a
separate secondary story, not a required six-group prerequisite or substitute for
physical deployment evidence. Pilot size follows permitted source diversity and
interval requirements; no sample count is asserted sufficient in advance.

### U5. M3 — Mac training, initialization and export gates

[SCF-030](epics/e05.md#scf-030) and [SCF-031](epics/e05.md#scf-031) aggregate only an
explicitly selected training route. The initialization gap, actual CPU/MPS operations,
checkpoint recovery, component-specific training, ONNX/bank parity and comparison
are separate bounded stories. A sufficient unchanged baseline bypasses training.

### U6. M4 — capture proof, then extension MVP

[SCF-040](epics/e02.md#scf-040) is now the **early synthetic** capture proof independent
of models/data/training. [SCF-041](epics/e06.md#scf-041) is later real tabletop
recognition integration using the accepted baseline or trained artifact set.
Firefox/Safari require independent feasibility/port stories in E09; no browser support
is inferred from shared APIs, and mobile remains deferred.

### U7. M5 — measured beta and publication review

[SCF-050](epics/e08.md#scf-050) aggregates measured beta preparation;
[SCF-051](epics/e08.md#scf-051) is the separate per-artifact/channel owner decision.
E07/E08 cover performance, soak, safe updates/rollback, legal/privacy/security,
reproducible build, viewer beta, locked browser evaluation and authorized publication.
Geometry/direct capture remain conditional, independently evaluated experiments.

### U8. M6 — real Strixia presentation

[SCF-060](epics/e10.md#scf-060) aggregates actual product-page and Lyceum consumers,
real approved release/evaluation links and standalone-operation verification. No new
website/tracker/backend is created merely to satisfy a planning placeholder.

---

## Verification contract and definition of done

The commands below are existing root checks; future-package commands are explicitly
planned. No normal CI test downloads card artwork, recordings or model datasets.

```sh
uv sync --locked --all-packages --extra learning
uv run --locked --all-packages ruff check .
uv run --locked --all-packages ruff format --check .
uv run --locked --all-packages mypy
uv run --locked --all-packages pytest
```

After U1 exists: targeted `uv run --locked --all-packages pytest
packages/python/strixia_scryframe/tests` and `uv build --package strixia-scryframe`.
Update/review the lock intentionally when adding the member; `--locked` must never
hide stale metadata. Preserve unrelated changes when using any autofixing hook.

M0 verification covers document links, source pins, scope/diff review and actual
reported repository checks. Runtime tests are regression checks of existing code,
not proof of proposed Scryframe functionality. Evidence appears in [validation](validation.md).
M0 stays In Review until owner acceptance. Later units stop on unmet dependencies,
record failures exactly, and never call a planned command a passing test.

---

## H. Open decisions and assumptions

**Next owner review:** M0 and proposed ADR 0004 remain unaccepted. Review those and
the pilot conditions before selecting a bounded catalog or synthetic-capture story.
The authorized backlog expansion does not itself start SCF-010 or the browser proof.

Reversible defaults for later review: `default_cards` source, explicit selected
English normal-card IDs/set list, initial 500-entry experimental cap, one browser
session, stop on navigation, pause on tab switch, Chrome 121 provisional minimum
(upstream floor), no geometry or remote executable assets. The cap and browser
floor are proposals, not owner-approved product requirements.

Before U2 approve acquisition/storage budget. Before M2 select permissioned tabletop footage
and catalog coverage. Before M3 resolve trainable initialization and full-state vs
weights-only continuation. Before expanding iframe support decide whether explicit
optional embedded-origin grants are acceptable based on a failed least-privilege
proof. Before publication approve original code licensing, artifact rights, contact
and release channel. None of these later questions blocks fixture-only U1.


## Backlog acceptance checklist

- Every board record has exactly one linked epic heading, with all original SCF IDs retained.
- Every new record has one ID from SCF-061 onward; IDs are stable across reordering.
- Dependencies reference real IDs, have no cycles and preserve selected-model/port branches.
- Every card supplies actor/outcome, bounded steps, inputs, acceptance/failures, verification,
  learning, risks/decisions and honest delivery/review evidence.
- All ten agreed epic outcomes and original M0–M6 outcomes are traceable.
- State lives only in the board; M0/ADR acceptance and runtime/publication approval are not inferred.
- Scope/product/ADR/browser/runbook language agrees on tabletop-first, early synthetic
  capture and independently tested desktop ports; unrelated work and runtime remain unchanged.
- Actual documentation and repository checks are recorded in [validation](validation.md).


## Prossimo lotto — 1 novembre 2026

[Piano dettagliato](next-release-increment-20261101.md): completare la regressione
tecnica 118, conservare le prove manuali 105/108/120, preparare contenitori e gate
121/051/122. Rapidità v1 accettata; Arena esclusa, senza rimuovere la pool Historic.
