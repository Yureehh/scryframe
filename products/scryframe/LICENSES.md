# Scryframe license and upstream attribution inventory

Audited 2026-10-20. This inventory grants no license to Strixia's original code.
The root has no approved open-source license. No upstream code or binary has been
copied into this repository by M0; required redistribution texts will be included
alongside the actual components selected later, rather than creating a misleading
NOTICE for an unbuilt distribution.

| Component | Audited revision / version | License evidence and restriction | Intended use |
| --- | --- | --- | --- |
| Raymond Yang's CardVision | `b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc` | Apache-2.0 code/docs; LICENSE, NOTICE, PROVENANCE.md and TRADEMARK.md distinguish other rights | Separate pinned research checkout; use CLI and catalog/runtime contracts |
| Raymond Yang's Kenbunshoku | `8a319d72ccf381836aaa8517c69b1a4756770f74` | Apache-2.0 code; LICENSE, NOTICE, THIRD_PARTY_LICENSES.txt and release-legal contain distribution obligations | Selective later adaptation, with modification log and retained notices |
| Kenbunshoku's vendored CardVision browser runtime | `9e59fee44750e1da7314355768a83ef4d8172f37` | Own vendor metadata/notices; older than audited CardVision main | Preserve compatibility until a tested runtime update; do not mix schemas blindly |
| One Piece example models | HF `5526f531863381745780f4377f1cae767077ca77`, release B2.1 | Model card/LICENSE Apache-2.0 for creator's contribution; underlying artwork, footage and initialization rights remain separate | Private Experiment A candidate after artifact review; never reuse its One Piece bank for Magic |
| CardVision annotation manifests | Same CardVision pin | LICENSE-DATA: CC BY 4.0 for annotations only, credits required; video rights excluded | Tool/schema reference; no automatic footage acquisition |
| YOLOX | `6ddff4824372906469a7fae2dc3206c7aa4bbaee` | Apache-2.0 code; COCO checkpoint/image terms separate | External detector training/export only |
| torchvision / PyTorch | Training lock: `0.29.1` / `2.14.1` | BSD-family code notices; ImageNet initialization does not inherit unrestricted rights from code license | External research only |
| ONNX Runtime Web | Kenbunshoku lock: `1.29.0` | MIT and packaged third-party notices; inspect actual npm/WASM distribution before bundling | Extension inference, bundled executable files |
| OpenCV / optional OpenCV.js | Training lock: `5.0.0.93`; browser build separately pinned | Apache-2.0 plus build-dependent third-party notices | Optional geometric stage only after measured benefit |
| Pillow / NumPy / ONNX | Training lock: `12.3.0` / `2.2.6` / `1.23.2` | HPND-family / BSD-family / Apache-2.0; verify exact installed distributions | External research; no M1 runtime dependency |
| Scryfall metadata/images | Snapshot-specific | API/image policies; card artwork and text rights remain with their owners | Local metadata/catalog; separate image permission and display review |
| Plus Jakarta Sans (upright variable font) | Google Fonts `8b0a1d0f5983c89bc2b93f1b5fb55f9e252744b5`, `ofl/plusjakartasans` | SIL Open Font License 1.1; copyright 2020 The Plus Jakarta Sans Project Authors | Unmodified local UI font; license retained in `fonts/OFL.txt` in normal/private builds; no remote font requests |
| Gameplay candidates | Twitch 2897999610 / 2862619311 | Owner attestations for retention/annotation recorded externally; training and distribution unapproved | Private development frames retained; reserved source unopened |

This is the relevant-component inventory, not a completed transitive SBOM. Before
installation/distribution, resolve every actual Python/npm/build dependency from
the chosen locks, retain its exact license text and copyright, record hashes and
audit exceptions. Do not infer all files in a repository share its root license.
Training dependencies are not automatically bundled extension dependencies.

## Source evidence

- [CardVision LICENSE and adjacent legal files](https://github.com/ryangswe/riftsight-vision/tree/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc).
- [CardVision provenance register](https://github.com/ryangswe/riftsight-vision/blob/b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc/PROVENANCE.md): pretrained sources, hashes, private intermediate training and unrebuildable historical weights.
- [Kenbunshoku distribution notices](https://github.com/ryangswe/kenbunshoku/tree/8a319d72ccf381836aaa8517c69b1a4756770f74/release-legal).
- [Pinned HF model card](https://huggingface.co/JuicyKaraageNo1/kenbunshoku-onepiece/blob/5526f531863381745780f4377f1cae767077ca77/README.md). HF NOTICE/PROVENANCE paths returned 404 during audit; do not pretend those files accompany the weights. Reconcile the supplied LICENSE/model card with Kenbunshoku's release-legal copies before use.

## Unresolved rights and release gates

Apache-2.0 notices do not license Magic artwork, third-party gameplay or all
derivatives of COCO/ImageNet initialization. Permission for reference preprocessing,
synthetic training, model/bank publication and image redistribution must be assessed
per artifact. Keep embeddings/checkpoints private pending documented review.

The [Wizards Fan Content Policy](https://company.wizards.com/en/legal/fancontentpolicy)
(page date November 15, 2017) and [General Terms](https://company.wizards.com/en/legal/terms)
(December 10, 2025) were reviewed. Their interaction with downloadable fan software,
training and derived artifacts is unresolved. Do not interpret free access as a
complete rights grant. Recheck policies at publication; preserve the publisher's
exact required notice, avoid its logos and implied endorsement.

Scryfall requires attribution, free access and intact image credits. Do not use its
logo without permission or republish/proxy its database as the product. Its URLs
are not evidence that Scryframe may redistribute the images.

A real monitored contact address is required before release. Proposed takedown
procedure: receive the artifact/source/rights complaint privately, acknowledge it,
disable affected distribution while reviewing, record action and communicate the
outcome. Do not invent an email address, contact owners, or publish private claims.


## First runtime batch — development inputs

2026-10-21: original fixture adapter, generator/player and capture proof contain no
vendored CardVision/Kenbunshoku source, artwork, model or embedding bank. Their
upstream concepts and references remain credited in the product/audit documents.
No license is assigned to original Scryframe code by this implementation.

The extension lock records TypeScript 7.0.2 and its platform compiler packages under
Apache-2.0; @types/chrome 0.3.5, @types/filesystem 0.0.36, @types/filewriter 0.0.33
and @types/har-format 1.2.16 carry MIT metadata. These are development inputs, not
runtime dependencies bundled by the current copy/compile build. Exact lock and
installed package license files remain the source for future release notices. No
production bundle containing external library code is approved by this inventory.
FFmpeg 7.1.3 is an already installed local fixture encoder; neither it nor generated
media is redistributed by this change. Binary/build-feature license obligations
must be reviewed if a future release bundles that tool.


Local inference setup inventory (SCF-076, 2026-10-21): the pinned CardVision
checkout and 29 installed Python distributions remain outside Strixia at
`/Users/yureeh/scryframe-research`. `inference-license-inventory-20261021.json`
records installed versions, declared license metadata and hashes of supplied
license/NOTICE files. This is provenance for local execution, not a completed
per-artifact redistribution review. No upstream code, weights or artwork is bundled
by this setup. Keep publication gates in force for future extension/model releases.


2026-10-22 private acquisition evidence: unchanged CardVision v0.1.0 release
201478a00d6ef6ba model bytes were verified with their LICENSE/NOTICE/PROVENANCE/
TRADEMARK files retained outside Git. It licenses the author's contribution, not
unrestricted use of inherited weights/data or Magic artwork. The English reference
pilot retained image credits/URLs/hashes and deleted all 60 images after verified
bank work. Model and bank distribution remain unapproved. Metadata-only VOD
inspection used yt-dlp 2026.8.19 (upstream ISC/MIT and dependencies have separate
notices); it is not added to the main workspace or bundled in the extension.

## Browser runtime increment — 2026-10-22

Private builds bundle selected CardVision browser sources from the audited commit
and retain its LICENSE/NOTICE plus model-specific notices. No full runtime source
is vendored into the workspace. `onnxruntime-web`1.29.0 is pinned in the extension
lockfile (MIT); the exact npm package lacks full license/notice files, so the
[versioned LICENSE](https://github.com/microsoft/onnxruntime/blob/v1.29.0/LICENSE)
and [third-party inventory](https://github.com/microsoft/onnxruntime/blob/v1.29.0/ThirdPartyNotices.txt)
are preserved in apps/scryframe-extension/legal and copied into private builds,
alongside esbuild's linked dependency comments. esbuild0.28.2 is a build-only MIT
dependency; exact transitive versions/integrities are in package-lock.json.
These obligations do not select a license for Scryframe original code or approve
model/bank/artwork redistribution. Public release still needs per-artifact review.

## Private training foundation — 2026-10-24

The owner authorized the bounded private pilot. The separate training environment
uses the unchanged upstream training lock; 41 dependency/build-tool wheels have
recorded URLs, byte sizes and full PyPI SHA-256 hashes. The external
`training-pilot-20261024/dependency-inventory.json` inventories 42 installed
distributions, with 172 retained license/notice files. This is installation evidence,
not a finding that every dataset or model can be redistributed.

The scoped CardVision modification in `scripts/scryframe/patches/` retains upstream
Apache-2.0 LICENSE/NOTICE and associated legal/provenance documents. It implements
epoch-boundary recovery and held-out occluder isolation; no original repository-wide
license is assigned. Raymond Yang / JuicyKaraageTCG remains credited as upstream author.

Torchvision 0.29.1's `MobileNet_V3_Small_Weights.IMAGENET1K_V1` was acquired from
its fixed official URL for private initialization, 10,306,551 bytes, SHA-256
`047dcff4addef86ea5bc2eff13c9614dc11f47ab1160d0a71a25e7db994f4e1f`.
The filename's published hash prefix was checked; the complete acquired hash is
recorded externally. Torchvision's installed pretrained-model disclaimer explicitly
separates checkpoint/dataset terms from its BSD code license. No unrestricted
ImageNet-derived checkpoint publication right is asserted. Magic artwork and
trained/bank outputs retain their separate publication gates.
