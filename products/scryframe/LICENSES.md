# Stato di distribuzione — 16 novembre 2026

Il codice originale nei tre sottoalberi indicati sotto è coperto dai LICENSE/NOTICE
Apache-2.0 approvati. La 1.0.1 è pubblicata; il proprietario ha autorizzato l’esatto
ZIP 1.0.2 e Google ne ha confermato l’invio alla revisione. Non è ancora osservata
la pubblicazione dell’aggiornamento. [Identità degli artefatti e gate](../../docs/planning/scryframe/followup-20261116.md).

Le sezioni datate conservano inventario e valutazioni storiche, comprese le
restrizioni. «Privato» o «nessuna distribuzione approvata» nei vecchi resoconti non
annullano le successive approvazioni dei singoli pacchetti, né queste approvazioni
creano diritti su artwork, marchi o altri materiali di terzi. Nessuna nuova licenza
è assegnata alla suite o a Pokémon.

# Decisione corrente — 28 ottobre 2026

Codice originale di Scryframe: Apache-2.0, copyright 2026 Yureeh
(https://github.com/Yureehh), soltanto nei tre ambiti con LICENSE/NOTICE locali.
Documentazione e identità grafica originali: diritti riservati nei limiti applicabili.
Diritti di terzi invariati; nessuna esclusività sui materiali generati da AI.
La decisione del proprietario supera le precedenti note «licenza da decidere»
per il solo codice originale, non i gate su pesi, banche, dati o pubblicazione.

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

## Inventario del pacchetto di revisione — 2026-10-28

Bundle locale, non approvato per la distribuzione: due costruzioni verificate in
[SCF-115](../../docs/planning/scryframe/release-increment-20261028.md).

| Componente | Revisione / provenienza | Disposizione |
| --- | --- | --- |
| Codice originale Scryframe | commit base 5223eaa + hash sorgenti dirty nel receipt | Apache-2.0 per il codice originale, Yureeh; eccezioni nel NOTICE locale |
| CardVision browser | b6ab0dbe8d22d3a4d7ec06e4b4957ed94d1353bc, 39 input esbuild complessivi | Apache-2.0 per il contributo upstream; LICENSE/NOTICE conservati |
| Kenbunshoku | 8a319d72ccf381836aaa8517c69b1a4756770f74 | Riferimento implementativo accreditato, non clone integrale nel bundle |
| Detector originale | SHA-256 dd9dc32b74756d83316bf8347784f09fad69d6f54c55384c1d093cb312727185 | NOTICE modelli mantenuto; contributo autore distinto da checkpoint/dati ereditati |
| Recognizer originale | SHA-256 a65ee03103893c39f8a0bbde9b3d18b8540130205df7883c4467b2673c47fd3b | Come sopra; non modello Magic addestrato da noi |
| Banchi Magic / cataloghi | Modern 932fe4bf31d4c9e7, Standard 930f98c1de491dd6, Pioneer 42efc4f81655a34c | Derivati privati, non licenziati automaticamente dal codice Apache |
| ONNX Runtime Web | 1.29.0, lock npm e input bundle | MIT e ThirdPartyNotices preservati, inclusi componenti del bundle npm precompilato |
| Plus Jakarta Sans | font locale, SIL OFL 1.1 | Testo OFL conservato in fonts/ |
| Icona Scryframe | static/icons/README.md e hash sorgenti | Concept assistito da AI; distinta da artwork e marchi MTG |
| Anteprime Scryfall | richieste runtime, non collezione di immagini nel pacchetto | Crediti artisti/copyright preservati, autorizzazioni immagini separate |

`legal/scryframe-CREDITS.txt` riporta autore/modelli e strumenti; non sostituisce i
NOTICE originali. Il NOTICE CardVision segnala espressamente che checkpoint iniziali
e materiali di training di terzi non sono interamente coperti dal grant dell'autore.
L'inventario non risolve tale questione con un'assunzione. Le immagini di riferimento
eliminate nelle acquisizioni precedenti non vengono ripristinate da questa build.


## Dossier di revisione a dieci pool — 1 novembre 2026

[Preparazione della decisione per artefatto](../../docs/planning/scryframe/release-gates-preparation-20261101.md)
e [pacchetto tecnico verificato](../../docs/planning/scryframe/browser-regression-20261101.md).
La build privata conserva modelli e manifest invariati, notices e font locali;
contiene dieci pool. Il nuovo ZIP verificato ha SHA-256
`481ee60cfce0590fd160fa14574cba855aed857a11f4c0548e454dfe8e0bb3d2`.
È un archivio di revisione con `distributionApproved: false`, non un'autorizzazione
a condivisione o store. Nessuna immagine di riferimento o ripresa inclusa.
La rilettura corrente delle pagine API/images Scryfall è ancora impedita da HTTP
403; policy Wizards rilette senza dedurne un grant generale su pesi/banchi derivati.


## Riesame corrente — 2 novembre 2026

Le pagine ufficiali Scryfall API/images sono state lette nel normale browser;
HTTP 403 riguarda il lettore web e non è più una lacuna del riesame. Le note
precedenti restano storiche. [Dossier del pacchetto esatto e questioni residue](../../docs/planning/scryframe/release-functional-gate-20261102.md).
Il grant upstream resta distinto dai materiali di terzi, come dichiarano
LICENSE/NOTICE/PROVENANCE effettivamente inclusi. Nessuna distribuzione approvata.


## Diagrammi architetturali — 13 novembre 2026

Le anteprime SVG dei due diagrammi incorporano Instrument Sans e IBM Plex Mono
(OFL-1.1) e icone Lucide da `lucide-static@1.57.0` (ISC e avvisi MIT per le derivate Feather). Testi delle licenze in
`docs/architecture/scryframe/licenses/`; nessun font o pacchetto viene aggiunto
al runtime dell'estensione. Le sorgenti draw.io e il contenuto originale dei
diagrammi seguono i diritti della documentazione Scryframe, non una nuova licenza
repository-wide. L'uso di questi asset non cambia i diritti di modelli o artwork.
