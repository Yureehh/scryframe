<img src="../../apps/scryframe-extension/static/icons/icon-128.png" width="96" height="96" alt="Scryframe logo">

# Scryframe

Scryframe is a free, unofficial Magic: The Gathering card-recognition companion
within Strixia. Activate it on a supported video, hover a visible card and view its
full Scryfall image beside the video. Recognition runs locally; gameplay frames
are not uploaded.

**Scryframe is designed for Magic gameplay videos and live streams across supported players.**
**MTG Arena is not supported and is excluded from product requirements.**
It is not a deferred requirement, release gate or planned training target.
An outline means a possible card was detected; it does not mean that card was recognized.

For Arena streams on Twitch, prefer the dedicated
[Untapped.gg Twitch overlay](https://articles.mtga.untapped.gg/set-up-untappedgg-twitch-extension-for-mtg-arena-marvel-snap/)
when the broadcaster has enabled it. It provides interactive card tooltips and
requires setup by the broadcaster; it is not available on every stream or video.
This is a practical recommendation, not a measured accuracy comparison or an
affiliation with Untapped.gg. Pause or Stop Scryframe to interact with that overlay.

**Update — 27 December 2026:** 1.1.0 (faster, lighter, toolbar Stop) is submitted to
the Chrome Web Store and awaits Google's review; until it is approved the store
serves the previous version. 1.2.0 (card lists as of 27 December 2026, same
models and permissions) is prepared on the `card-refresh` branch and not
submitted. Its package passed the start/stop/restart flow in Chrome for Testing
on macOS; Windows was not tested. See [CHANGELOG.md](../../CHANGELOG.md).

**Current status — 2026-11-17:** **1.0.2 is publicly available** on the
[Chrome Web Store](https://chromewebstore.google.com/detail/scryframe/mlmogdcgfhbhanmnhimogapcipponohj),
with version and Add to Chrome verified on 17 November. Earlier functional
checks cover Chrome and Brave on macOS in their recorded build scopes. The owner also reports a successful Brave Windows smoke test;
OS/browser versions were not recorded. Other Windows browsers remain unverified.
The owner accepted the 1.0.1 store-install check. A separate 1.0.2 QA check
verified store installation, Start and Stop; hover-to-preview was not verified.
The owner subsequently confirmed a correct preview and Stop from the 1.0.2
store installation. Browser/OS versions were not supplied; this is a separate
[owner-reported check](../../docs/planning/scryframe/followup-20261116.md), not an expanded automated browser matrix.
The 1.0.1 update refreshes all ten pools and has been checked privately in Brave
on macOS. Version 1.0.2 adds the accepted bounded tilted-card recovery, with
unchanged models, banks and thresholds. Google approved and published the update;
its executable bytes match the tested private candidate. [Current artifact and checks](../../docs/planning/scryframe/followup-20261116.md).
Firefox is postponed; Safari is outside the planned scope.
See the [browser matrix](BROWSERS.md) for installation routes and actual evidence.
Tabletop and MTGO still have missed cards, uncertain overlaps and intermittent
recognition. Borderless/alternate treatments and partially visible cards can also
fail; they are not automatically excluded from the catalog. The experimental
artwork/geometric fallback is not installed in the everyday build.

See the [public privacy policy](PRIVACY-public.md) and
[license/provenance inventory](LICENSES.md). The policy is published in this Strixia folder.

See [installation, controls, support and known limitations](SUPPORT.md), the
[current browser evidence](../../docs/planning/scryframe/native-matrix-followup-20261030.md)
and the [board](../../docs/planning/scryframe/kanban.md) for actual status.

## Support development

If Scryframe is useful to you, you can [support Yureeh / Strixia on Ko-fi](https://ko-fi.com/yureeh).
Contributions are optional. All Scryframe features remain free, with no paid perks.
The external payment page is opened only when you follow the link.

[Come funziona: esperienza utente e flusso interno](../../docs/architecture/scryframe/README.md) ·
[Pagina statica locale per Strixia](../../apps/web/projects/scryframe/README.md) ·
[Recap e richieste ancora aperte](../../docs/planning/scryframe/recap-20261113.md)

## Recognition technology

Scryframe uses local computer-vision models: a detector finds possible cards,
an embedding model describes each crop, and reference matching proposes an identity.
It does not use an LLM or generative AI to invent card names, images or rules text.
Displayed images and card metadata come from Scryfall; uncertain inputs may be
rejected. The models are Raymond Yang’s (JuicyKaraageTCG)
[TabletopCV](https://tabletop.cv) (formerly RiftSight Vision) work, reused
with the required credits and notices. Model weights, Magic artwork and source
code have separate rights; see [credits and licenses](LICENSES.md).

Development used AI assistance. That development history is separate from how
recognition works; icon provenance remains recorded in the rights inventory.

[Install and use Scryframe](SUPPORT.md) · [Browser availability](BROWSERS.md) ·
[Research evidence in Lyceum](../lyceum/scryframe.md) ·
[Creator kit and feedback](CREATOR-KIT.md)

## Current v1 contract

- Choose Modern, Standard, Pioneer, Pauper, Legacy, Vintage, Commander, Historic,
  Premodern or Duel Commander before Start. Each uses its own frozen
  catalog/bank; the selected format matters. Banned identities remain searchable
  with a format-specific label. This does not establish complete recognition of
  every card or artwork in that format. Restricted Vintage cards and commander-only
  Duel restrictions have distinct labels; this is not a deck-legality checker.
  Choosing the wrong format can cause false matches: the Premodern diagnostic
  found three on cards outside its pool. Historic remains a catalog pool; it does not add an
  Arena client-support requirement. See the [private format delivery](../../docs/planning/scryframe/remaining-formats-20261031.md).
- Hover a spatially unambiguous exposed surface for about 120 ms. Show one full
  card image and a Scryfall link; pin, pause, Stop and direct-video outlines use
  compact controls. Candidate lists are deferred.
- Original CardVision detector/recognizer remain the installed baseline. Further
  training requires demonstrated need and a separate scope/budget. Models,
  banks and catalog generations must remain compatible.
- The catalog uses English visual references. Other languages have no recognition
  guarantee. Split/Adventure cards retain one full image; supported double-faced
  cards offer a face switch. Weekly/manual new-set refresh is a maintainer
  pipeline delivered in reviewed releases.
- No account, telemetry, cloud inference or gameplay upload. Accepted previews
  fetch images from Scryfall. No AI badge is required in the ordinary interface;
  documentation preserves local-processing disclosures and upstream credits.
- Chrome Web Store publication, redistribution rights, Windows evidence and
  browser ports remain separate gates. A private version number is not a public
  release or universal compatibility claim.

The [approved beta plan](../../docs/planning/scryframe/implementation-plan-beta-20261025.md)
and subsequent owner decisions supersede earlier scope proposals. The sections
below define requirements and retained design context, not additional delivered
features. Current task state belongs to the board alone.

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
Pro Tour-style broadcasts, and MTGO are the current product focus. Arena is excluded
from product scope; earlier experiments remain historical evidence, not future work. Endstep is evaluated
separately in the manual digital-client tests. Public broadcast availability does not grant
permission to retain footage or extracted frames for research.

Chrome and Brave are the first browsers, using one Manifest V3 implementation.
Edge has a bounded macOS test; Opera remains untested. Firefox is postponed and
Safari is outside the planned scope. Any future port retains independent
feasibility, porting and release gates. See the [current browser matrix](BROWSERS.md).
Shared APIs do not establish compatibility;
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
[TabletopCV (formerly RiftSight Vision)](https://github.com/ryangswe/tabletopcv)
([tabletop.cv](https://tabletop.cv)) and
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
The complete notice was verified against that source on 2 November 2026 and
is included in the release credits, linked from the extension footer. Including
the notice does not establish that a downloadable extension or derived weights
are authorized by that policy.

> Scryframe is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.
