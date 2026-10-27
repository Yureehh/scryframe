# Scryframe

Scryframe is a planned, free, unofficial Magic: The Gathering card-recognition
companion within Strixia. It identifies cards in supported gameplay videos using
local computer vision. **Current status: private experimental local hover recognition and full Scryfall
card previews run in tested Chrome/Brave development builds. Stable/pinned previews,
pause/Stop and cleanup have real evidence; calibration, safe detection outlines and
general stack recovery remain unfinished. Initial direct-source outlines now have
[Chrome development evidence](../../docs/planning/scryframe/outlines-runtime-20261023.md);
full browser/geometry/continuity acceptance remains open. Public distribution is not approved.
See the [current delivery](../../docs/planning/scryframe/image-first-20261023.md)
and [closure order](../../docs/planning/scryframe/closure-plan-20261023.md).**

## Current v1 contract — 2026-10-26

Owner update: v1 targets Modern, Standard and Pioneer selectors. All three pools
are present in the frozen metadata. Per-format releases, session routing and a
compact selector are implemented in a separate private candidate; native checks
and installation of that candidate remain open. The active private build uses
the verified complete Modern bank, not the new metadata-only refresh generation.
Vintage, Historic and other formats follow separately. See the
[verified maintenance/format update](../../docs/planning/scryframe/maintenance-formats-20261026.md).

The [approved beta plan](../../docs/planning/scryframe/implementation-plan-beta-20261025.md)
supersedes older planned scope below. Original CardVision detector/recognizer remain
the baseline; further training requires demonstrated need and a separate budget.
Complete Modern legal+banned English visual variants and related physical tokens
are being inventoried, not already installed. Other languages remain deferred.
Physical surfaces and logical faces stay distinct; split/Adventure use one full
image, DFC has an accessible flip, meld keeps distinct parent identities.

Before capture, the popup offers the supported format and Start; only covered
formats are enabled. Hard format filtering retains banned identities with a discreet
format-specific status. Stable hover (350 ms within 6 CSS px) selects only a spatially
unambiguous exposed surface, without intercepting player clicks. Candidate chooser
and alternatives are deferred, not required for v1. One full-card preview, pin,
pause/Stop and safe outlines remain the core UX. Monthly/manual new-set refresh is
a maintainer pipeline, delivered in reviewed compatible releases.

Public beta targets Chrome Web Store and real Chrome/Brave tests on macOS/Windows;
none of those future results or publication rights are implied by this scope.
No AI branding or code-generation disclaimer is required in ordinary UI; privacy,
local ML processing, Scryfall network requests and upstream credits remain truthful.

## Product contract

The user activates recognition for the current tab using the extension action,
hovers a visible card and receives an unobtrusive card preview with its name,
available metadata and a Scryfall link. Subtle outlines show reliably detected
face-up cards, including cards whose identity remains unknown; the hovered card
receives a stronger highlight. Escape dismisses the preview; stopping recognition
ends capture and releases resources immediately.

### Viewing experience — owner clarification, 2026-10-22

The detection goal is every visible face-up tabletop card within supported
conditions, including rotated and partly occluded cards. This is a recall target,
not a guarantee: an outline means a card was detected, not that its identity is
known. Measure missed cards and false outlines separately from recognition errors.
Face-down cards and background objects must not acquire fabricated identities.

Crowded-board evaluation must include stacked/fanned lands, overlapping cards,
adjacent touching edges, repeated identical artwork and mixed rotations. Distinguish
separate visible card instances rather than merging a stack into one card or
splitting one card into several. Hover should select the card whose exposed surface
is under the pointer, not a neighboring card merely because its bounding box also
contains that point. A thin visible strip may establish a boundary without enough
information to identify the card; keep identity unknown. Do not infer fully hidden
cards or reconstruct stack contents. Evaluate missed/merged/duplicate outlines and
wrong-instance hover selection separately, including pointer movement across edges.

Hover selects the card beneath the pointer. Show its full image, name, mana cost,
type, available rules text and Scryfall link after identity acceptance or an explicit
user selection labeled as manual. A detected but unresolved card has a quiet unknown
state, with a candidate chooser when plausible alternatives exist. Avoid flickering identities,
obstructing player controls or keeping old outlines after seeking/camera changes.

A die, bead or other marker resting on a card should not prevent selecting the
underlying card when its detection/recognition is reliable. This already has one
private baseline example. Do not implement dice/marker detection or an object-to-card
association feature for this experience: use the underlying card's hover geometry.
Do not read marker values or infer counter types, game meaning or rules effects.
When overlapping card targets are ambiguous, do not invent an underlying identity.
A Magic token card is a separate card face, not an attached marker; identifying it
depends on separately supported token catalog coverage.

The owner approved stable previews, pin/unpin, unobtrusive placement, quick controls
and freshness as UX requirements. Stabilize the selected card without retaining a
stale live result. Pinning keeps an explicitly marked reference preview readable;
it does not keep an old detection attached to the current scene. Clear live
outlines/selection on seeks, camera cuts and invalid geometry. Provide Escape
dismissal, outline visibility and quick pause/stop controls without blocking player
interaction. Stop/navigation clears session selections and pinned previews.

For uncertain recognition, offer a compact list of plausible candidate cards for
the user to choose from, initially at most three. Label it "Possible matches";
embedding similarity is not a probability. Do not automatically assert the first
candidate as identified, and retain "None of these / Unknown" when candidates are
wrong or the correct card is absent. Keep alternatives stable while the user is
interacting. A choice updates the preview with an explicit manual-selection state
and applies only to the current card target/session; do not carry it onto another
card or silently train from it. No correction telemetry or persistence is implied.
Report automatic recognition results separately from user-assisted selections.
These requirements extend the backlog; they are not implemented functionality or
authorization to bypass existing story dependencies and runtime review gates.

Tabletop tournament streams and recordings, including Regional Championship and
Pro Tour-style broadcasts, are the primary acceptance domain. Digital gameplay is
secondary and is evaluated separately. Public broadcast availability does not grant
permission to retain footage or extracted frames for research.

Chrome and Brave are the first browsers, using one Manifest V3 implementation.
The full desktop roadmap includes Edge, Firefox and Safari through independent
feasibility, porting and release gates. Shared APIs do not establish compatibility;
advertise only actually tested browser/version/OS combinations. Mobile is deferred.
Prioritize YouTube, Twitch and HTML5/custom players, then tested embedded players.
Actual compatibility must be established separately for each browser and surface.
Protected pages, DRM and inaccessible pointer/capture surfaces must report an
honest unsupported state. Never bypass website or browser security.

The owner-selected pilot catalog is uncapped current-snapshot Modern-legal English
single-faced normal cards. Standard/Pioneer follow later. This metadata selection
does not establish footage coverage or the browser bank size. Reference-image acquisition is English-only for the current minor batch; Japanese
coverage is deferred by the owner. Frozen English/Japanese metadata is retained
for audit but unused by this pilot. Delete downloaded reference originals and derived
image copies after their work is completed and verified, retaining provenance. Preserve printing, underlying card, face and illustration
identities separately. An abstention is a valid outcome. A matching image must not
be described as proof of an exact printing when the pixels cannot distinguish it.

No account, telemetry, tracking, cloud inference or gameplay-frame upload. Process
frames transiently in local memory; do not record audio or save captured frames.
Tab capture can include visible chat and other page content, so activation must
disclose that the current tab's pixels enter local processing. Card-image/model
requests are separate, disclosed network activity.

## First release and deferred scope

A candidate first release is a standalone unpacked extension with a reviewed
catalog/model/bank combination, start/stop controls, hover preview, Scryfall links,
failure states, clean navigation handling, accessibility checks and recorded
Chrome/Brave results. It needs no Strixia backend. Public distribution is a
separate rights and release decision; local technical readiness does not grant it.

The provisional objective is at least 95% precision among displayed readable-card
predictions in the supported tabletop domain, with useful coverage. Coverage, hover latency,
false-positive frequency and memory limits must be frozen from development
evidence before final testing. These are targets, with no achieved metrics yet.

Defer unusual layouts, all historical printings, direct-video capture optimization,
geometric refinement, website/Lyceum views and additional platforms until their
dependencies pass. Playing agents, hidden-hand prediction, rules adjudication,
decks, prices, collections, accounts, cloud inference, static-image scanning and
native/mobile applications are outside the initial product.

## Ownership and evidence

Canonical requirements live here; engineering evidence and task status live in the
[planning workflow and M0 audit](../../docs/planning/scryframe/README.md) and
[board](../../docs/planning/scryframe/kanban.md). The
[accepted ADR](../../docs/decisions/0004-scryframe.md) records ownership and isolation.
Only owner acceptance closes a milestone; downstream dependencies alone do not
authorize implementation.

The owner selected tabletop-first scope, early synthetic capture proof and major
desktop-browser expansion on 2026-10-20. Capture feasibility is tested independently
of ML. First measure unchanged models with a Magic reference bank; train only
components whose observed errors justify it. Released ONNX files are not proven
trainable checkpoints. The owner subsequently accepted M0/ADR 0004 and authorized SCF-010/066/067/068.
That bounded batch does not authorize other application stories, data/model
acquisition, training or distribution.

Credit Raymond Yang (JuicyKaraageTCG), creator of
[RiftSight Vision / CardVision](https://github.com/ryangswe/riftsight-vision) and
[Kenbunshoku](https://github.com/ryangswe/kenbunshoku), for the underlying research
and implementation reference. Card data and image locations are provided by
[Scryfall](https://scryfall.com); Scryframe has no affiliation with these projects,
Scryfall or Wizards of the Coast. See the [license inventory](LICENSES.md),
[privacy design](PRIVACY.md) and [provenance/publication gates](provenance.md).

## Required unofficial-content notice

The release must reproduce the exact notice in section 2 of the
[official Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy),
replacing only its title placeholder with `Scryframe`. Do not substitute a
paraphrase or describe notice inclusion as permission for training or distribution.
The complete notice must be verified against that source and included in the
extension's visible legal UI before release. This planning document does not assert
that a downloadable extension or derived weights are authorized by that policy.
