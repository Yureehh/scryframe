# Desktop browsers

Scryframe **1.0.2 is published** on the [Chrome Web Store](https://chromewebstore.google.com/detail/scryframe/mlmogdcgfhbhanmnhimogapcipponohj), verified 17 November 2026.
Installation availability and verified recognition are different claims.

The 1.0.1 release refreshed all ten catalog pools and has Brave/macOS checks.
Version 1.0.2 adds the accepted bounded tilted-card recovery. Its executable and
asset bytes match the tested private candidate; store publication is verified,
and a separate Chrome/macOS store-install/Start/Stop check passed. That check
did not verify hover-to-preview; no new Windows test is claimed.
The owner subsequently confirmed a correct preview and Stop from the 1.0.2
store installation. Browser/OS versions were not supplied; this is a separate
[owner-reported check](../../docs/planning/scryframe/followup-20261116.md), not an expanded automated browser matrix.
A separate private Firefox build has macOS checks, including a real Twitch live
preview, but its publication is postponed. Earlier checks below remain tied to
their tested builds. Safari is outside the planned product scope by owner decision.

| Browser | Installation today | Evidence and limits |
| --- | --- | --- |
| Chrome | Public Chrome Web Store package | macOS functional evidence; Windows not directly verified. Owner reports the 1.0.1 store-install check succeeded, without specifying that test's browser/OS. |
| Brave | Chrome Web Store package | macOS functional evidence; Windows smoke test reported by the owner, versions unknown. |
| Edge | Chrome Web Store route; allow extensions from other stores if Edge requests it | Bounded macOS test, including a correct YouTube preview. Windows not verified. No separate Edge Add-ons listing. |
| Firefox | Postponed; private temporary developer installation only | 1.0.1 on Firefox 160.0/macOS: fixture previews, controls, 110% zoom, direct video, tab fallback and a correct Twitch live preview verified. Video-only fullscreen hides the sidebar; exit restores the preview. Windows and YouTube on this build untested. Mozilla lint found oversized JSON files that need packaging changes before submission. No signed public XPI or Mozilla listing. |
| Opera | Opera documents installation of Chrome Web Store extensions | Scryframe installation and recognition untested. Sidebar/capture APIs still need a real check; Chromium alone does not establish compatibility. No Opera download was performed. |
| Safari | Not supported or planned | Excluded by the owner on 13 November. No installable Scryframe package. |

Sources: [Opera installation FAQ](https://help.opera.com/en/faq/),
[Mozilla temporary installation](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/),
[Mozilla signing and distribution](https://extensionworkshop.com/documentation/publish/signing-and-distribution-overview/),
[Safari packaging](https://developer.apple.com/documentation/safariservices/packaging-a-web-extension-for-safari).
Checked 12 November 2026. No instructions require disabling signature checks or browser security.

## Report a browser problem

Use [GitHub Issues](https://github.com/Yureehh/oracle_suite/issues) or
email **yureefabbri@gmail.com**. Include browser/OS versions, Scryframe version,
selected format and the action that failed. Screenshots and public video links
are optional; do not share private browsing data. A failed preview does not by
itself identify whether the cause was capture, detection, catalog coverage or matching.

## Port release checklist

Each additional browser channel needs its own reviewed artifact and hash,
notices, privacy statements, signing/account setup and explicit publication
authorization. Keep unsupported and unrun cases visible. A Firefox ZIP that is
small enough for Mozilla is not an approved Mozilla release.

Detailed technical evidence: [desktop compatibility report](../../docs/planning/scryframe/desktop-compatibility-20261111.md).
