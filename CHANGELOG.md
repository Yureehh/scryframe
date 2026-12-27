# Changelog

Scryframe entries only. Dates are release dates on the Chrome Web Store; an
entry without a date has not been published.

## 1.2.0 — not published

### Changed
- Card lists follow Scryfall as of 27 December 2026 (before: 12 November 2026).
  Between 30 and 185 printings are added per format; no existing card is
  removed or re-embedded, so earlier recognition results stay the same.
- Rules text, artist credits and banned or restricted marks of existing cards
  follow Scryfall where they changed. Banned cards stay recognisable.
- Models and recognition settings are unchanged.

### Firefox (prepared, not published)
- The Firefox add-on is built from the same code at 1.2.0. Its large data files
  are stored gzip-compressed, to fit Mozilla's 250 MiB limit on unpacked files, and are
  verified by hash before and after unpacking. Only the WebAssembly runtime is shipped.
  The build fails if the package would exceed Mozilla's size limits.
- Firefox uses WebAssembly for recognition: measured 2–3 times faster there than WebGPU.
- `restore-assets.mjs` and `products/scryframe/FIREFOX-BUILD.md` let a reviewer
  rebuild the package from source.

## 1.1.0 — not published

### Fixed
- A request the recognition engine refuses is answered at once. Before, it
  cost a 10 second wait and stopped recognition until Scryframe was restarted.
- One failed message no longer disconnects Scryframe from the page.
- Scrolling chat or comments no longer resets recognition; only a moved video does.
- The panel no longer flashes "Connection unavailable" on a single lost update.
- Pages can no longer stop Scryframe by sending it a DOM event.

### Changed
- The toolbar popup shows when Scryframe is on and has a Stop button.
- The panel explains why a video cannot be read (embedded from another site,
  or zoomed, rotated or cropped by the player).
- The card name stays visible while its image loads or cannot load, and is
  announced to screen readers.
- Outlines stay while the pointer moves towards a card.
- Plain wording in the panel, popup and toolbar tooltip.
- Secondary text meets 4.5:1 contrast on the light theme.
- Less background work: a resting pointer on a paused video is re-checked once
  a second instead of twice, repeated "nothing here" messages are dropped, the
  tooltip is updated only when it changes, and a hidden panel does not poll.
- Credits name TabletopCV (formerly RiftSight Vision) with links.
- A paused video is read once: the answer stays while the pointer rests on
  the card, instead of the same frame being analysed again every second.
- The card appears sooner: the pointer has to rest 60 ms instead of 120 ms,
  and the panel is told as soon as a result is ready.
- Videos inside custom players that use an open shadow root are found.

### Build
- The version is written once, in `apps/scryframe-extension/package.json`.
- The store build refuses a missing or stale `dist/`.

## 1.0.3 — published

The version on the Chrome Web Store when this repository was split out of
`oracle_suite`. Ten formats, YOLOX-Nano detector and MobileNetV3-Small
recogniser from TabletopCV at commit `b6ab0dbe`.
