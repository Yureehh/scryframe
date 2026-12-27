# Scryframe — creator kit

Updated 17 November 2026. Public version verified: **1.0.2**, including the
refreshed catalogs and bounded tilted-card recovery. Dashboard and public page
show the released version and Add to Chrome. The earlier 1.0.1 store-install
smoke check was accepted by the owner. A separate 1.0.2 QA check verified store
installation, Start and Stop, with hover-to-preview unverified.
The owner subsequently confirmed a correct preview and Stop from the 1.0.2
store installation. Browser/OS versions were not supplied; this is a separate
[owner-reported check](../../docs/planning/scryframe/followup-20261116.md), not an expanded automated browser matrix.
This is a draft for the owner
to share, not a record of messages sent to creators.

## Link and short description

[Install from the Chrome Web Store](https://chromewebstore.google.com/detail/scryframe/mlmogdcgfhbhanmnhimogapcipponohj).
Chrome and Brave are the primary browsers; other browsers have their own
[installation and testing limits](BROWSERS.md).

**Hover a card. Keep watching.**

Scryframe is a free, unofficial Magic card-recognition companion for gameplay
videos and live streams. Start it on your video tab, choose a format, and hover
a visible card to see its full image and Scryfall page beside the video.
Pin the preview, pause recognition, or stop the session with compact controls.

Recognition runs locally using TabletopCV (formerly RiftSight Vision) computer-vision models. Gameplay
frames are not recorded or uploaded. Card previews contact Scryfall, which
receives your IP address and the requested card. No account or telemetry.

## Message draft

Hi! I made Scryframe, a free browser companion that helps viewers look up Magic
cards while watching gameplay videos or live streams. Hover a visible card and
its full preview appears beside the video, with a Scryfall link. Recognition runs
locally, with no gameplay uploads. Tabletop, MTGO and Endstep videos are the main
focus; MTG Arena is outside its scope. It is a public beta, so cards can be missed
or left unidentified. If you try it, I'd love feedback on whether it makes your
viewing experience easier.

Install: https://chromewebstore.google.com/detail/scryframe/mlmogdcgfhbhanmnhimogapcipponohj

## What to say accurately

- Supported page/player access varies. DRM, protected pages, inaccessible players,
  small cards, overlaps and unfamiliar appearances can prevent recognition.
- Format selection narrows the reference pool. Including a card in the catalog
  does not guarantee recognition of every artwork or video condition.
- No published accuracy percentage or promise of complete Modern/Pauper recognition.
- MTG Arena is excluded; viewers can consider the separate Untapped.gg extension.
  Scryframe is not affiliated with Untapped.gg.
- Do not advertise Firefox, Safari or Opera as fully supported from Chromium tests.
- [TabletopCV](https://tabletop.cv) (formerly RiftSight Vision,
  [source](https://github.com/ryangswe/tabletopcv)): Raymond Yang / JuicyKaraageTCG. Kenbunshoku is
  the browser implementation reference. Card data and images come from Scryfall.
  See [credits and rights inventory](LICENSES.md); none implies endorsement.

## Feedback and contact

Include Scryframe version, browser/OS, selected format, the action and what happened.
Public video URLs and screenshots are optional; never send private browsing data.

[GitHub Issues](https://github.com/Yureehh/oracle_suite/issues), or
**yureefabbri@gmail.com** for private support and rights requests.
Optional support: [Ko-fi / Yureeh](https://ko-fi.com/yureeh); all features remain free.

The [privacy policy](PRIVACY-public.md), [installation/support guide](SUPPORT.md)
and [product README](README.md) contain the detailed behavior and limitations.

Scryframe is unofficial Fan Content permitted under the Fan Content Policy.
Not approved/endorsed by Wizards. Portions of the materials used are property
of Wizards of the Coast. ©Wizards of the Coast LLC.
