# Desktop browsers

**Update — 27 December 2026:** 1.1.0 (faster, lighter, toolbar Stop) is submitted to
the Chrome Web Store and awaits Google's review; until it is approved the store
serves the previous version. 1.2.0 (card lists as of 27 December 2026, same
models and permissions) is prepared on the `card-refresh` branch and not
submitted. Its package passed the start/stop/restart flow in Chrome for Testing
on macOS; Windows was not tested. See [CHANGELOG.md](../../CHANGELOG.md).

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
| Firefox | Prepared, not published; private temporary installation only | 1.2.0 on Firefox 162.0.2/macOS, driven by an automated test: ten formats load, start/stop/restart, paused video, scrolling, in-site navigation, zoomed-player notice, fullscreen, popup and sidebar pass; YouTube and live Twitch name cards without sign-in. Same names as Chrome on two test frames in nine formats; one wrong guess differs in Historic. Mozilla lint: 0 errors, 12 warnings. Earlier 1.0.1 checks on Firefox 160.0 included human use on Twitch. Windows untested. No signed public XPI or Mozilla listing. |
| Opera | Opera documents installation of Chrome Web Store extensions | Scryframe installation and recognition untested. Sidebar/capture APIs still need a real check; Chromium alone does not establish compatibility. No Opera download was performed. |
| Safari | Not supported or planned | Excluded by the owner on 13 November. No installable Scryframe package. |

Sources: [Opera installation FAQ](https://help.opera.com/en/faq/),
[Mozilla temporary installation](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/),
[Mozilla signing and distribution](https://extensionworkshop.com/documentation/publish/signing-and-distribution-overview/),
[Safari packaging](https://developer.apple.com/documentation/safariservices/packaging-a-web-extension-for-safari).
Checked 12 November 2026. No instructions require disabling signature checks or browser security.

## Report a browser problem

Use [GitHub Issues](https://github.com/Yureehh/scryframe/issues) or
email **yureefabbri@gmail.com**. Include browser/OS versions, Scryframe version,
selected format and the action that failed. Screenshots and public video links
are optional; do not share private browsing data. A failed preview does not by
itself identify whether the cause was capture, detection, catalog coverage or matching.

## Additional stores — owner decision, 17 November 2026

The current public route is the Chrome Web Store for Chrome and Brave; Edge can
also install from it. No separate Edge Add-ons listing is required for that route.
Firefox is still unpublished: validator errors/warnings, final package alignment,
Mozilla account/channel setup and signing remain under SCF-132, on hold until the
first promotional phase and an owner decision to resume. Acceptance of the
private Firefox work and current matrix does not imply a signed public Firefox build
or successful tests of unrun browser/OS combinations. Opera remains untested;
Safari remains excluded.

Sources checked 17 November: [Edge installation](https://support.microsoft.com/en-us/edge/add-turn-off-or-remove-extensions-in-microsoft-edge),
[Brave installation](https://support.brave.app/hc/en-us/articles/360017909112-How-can-I-add-extensions-to-Brave),
[Mozilla submission](https://extensionworkshop.com/documentation/publish/submitting-an-add-on/).

## Port release checklist

Each additional browser channel needs its own reviewed artifact and hash,
notices, privacy statements, signing/account setup and explicit publication
authorization. Keep unsupported and unrun cases visible. A Firefox ZIP that is
small enough for Mozilla is not an approved Mozilla release.

Detailed technical evidence: [desktop compatibility report](../../docs/planning/scryframe/desktop-compatibility-20261111.md).
