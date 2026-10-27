# SCF-105 — bounded player-check preparation

This is the next execution checklist, not a completed story or site-support claim.
SCF-100/102/137 dependencies remain open. The current private route is experimental,
with unchanged original models/settings and 64 references; calibration remains
SCF-088. Tests must distinguish player/capture behaviour from recognition accuracy.

## Small next pass

1. Record browser version and installed `private-build.json` hash, selected player,
   viewport/zoom and whether the player is top-frame or embedded.
2. Activate only the intended player tab; check truthful loading/ready/unsupported.
3. Hover a readable supported physical card, an unknown and an overlapping area.
   Record displayed/unknown/ambiguous, without treating a guess as truth.
4. Play/pause/seek, move away, pin/unpin, Escape, switch tabs and return. Pinned
   references remain visibly detached; live selection must refresh or abstain.
5. Navigate or Stop. Verify capture indication disappears, preview clears and a
   new activation creates only one current session. Stop must remain visible.

Use normal native browser UI. No remote debug bridge, page-world pixel/message
privilege, broad host grants, external model code, uploads or frame recording.
Do not inspect the reserved second VOD merely to complete this matrix. Twitch
viewing may use the permitted Ghent example; annotations/accuracy evidence must
still follow frozen development rules. An unavailable/deleted/login-gated video
is an unavailable cell, not permission to bypass restrictions or invent results.

| Surface | Current recognition evidence | Remaining check |
| --- | --- | --- |
| Chrome local retained Ghent video | Real inference/details, controls, 150% page zoom and cleanup | Additional real pointer/temporal scenarios |
| Brave local retained Ghent video | Real inference/details, pin/pause/Escape and pinned navigation cleanup | Enlarged layout and broader keyboard matrix |
| Twitch Ghent VOD 2897999610 | Research source permission exists; browser player integration unrun | Availability, top-frame geometry, seek/live-like layout and cleanup |
| YouTube | No current recognition proof | Owned/permitted representative tabletop player |
| Third-party custom HTML5 player | No current recognition proof | Top-frame video, controls and layout changes |
| Cross-origin embedded player | Top-frame hover explicitly unsupported | Honest no-hover state, no request for extra site privileges |
| Fullscreen playback | Earlier synthetic coordinate evidence only | Real recognition controls, fresh geometry and dismissal |
| Protected/restricted page | Restricted toolbar handling exists | Truthful unavailability; no bypass |

## Remaining decisions

Do not draw live card outlines into tab-captured pixels until SCF-100 has a measured
exclusion strategy. The browser-owned panel already keeps previews out of capture;
it does not solve page-outline contamination. Prepare a synthetic contamination
probe and concrete capture/exclusion tradeoff for owner discussion rather than
silently weakening the origin/message boundary or replacing tab capture.

Calibration next needs independently verified readable physical development targets
and negative viewing intervals, not extra correlated frame counts or lower
thresholds. New artwork/bank expansion and any training remain separate bounded
acquisition/rights/experiment decisions.
