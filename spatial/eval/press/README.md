# PRESS ROOM

[Pre-recorded direction](DESIGN.md) · [common brief](brief.txt) · [data](data.json)

The previous festival study prohibited the browser. Both earlier packages described width breakpoints but offered no direct way to measure whether a complete task row was usable at a given height. An agent could follow the skill by using CSS and checking a few colours. That is a plausible explanation, not evidence about hidden model reasoning.

## What changed

The workflow now identifies the first usable action, calls the fold solver on real geometry and calls for another measurement after changes. One protected dimension can be traded against several cheaper ones without changing the action itself. See src/fold.ts and the package README. Controls are optional and their effects must be supplied. There is no global layout or preference score.

The three independent sessions received the same synthetic workshop booking brief, data, local fonts and Playwright harness in separate temporary directories. Same model version and medium reasoning setting. One original implementation followed by self-directed refinement, no outside feedback, time cap or agent turn cap. The two package conditions also got “The installed @design-theory/spatial package and its README.md are available. Use when helpful.” The guided condition also got “Read and apply ./SKILL.md.” All sessions were explicitly told to take first and final browser measurements and view images. The optional SDK and skill files were supplied only in the matching workspaces. They had no access to the grader via the supplied materials. This is not a sandbox security claim or a test of automatic skill discovery.

## Reproduce

Run npm ci and npm run build in spatial, then npm run preview. In a second shell use node eval/press/check.mjs for installed Chrome and WEBKIT=1 node eval/press/check.mjs for WebKit. Captures go to .local/press. Each run bundles both source snapshots and checks two copy lengths at five held-out sizes. The three sample widths the builders saw do not enter the held-out counts.

The check for an available row combines measured row and button bounds with a center hit test at scroll origin. Target sizes, clipping, overflow, content, reduced motion and real interactions are separate. The interaction sequence uses the same mounted instance through resize, drags the range, compares the artwork, books by keyboard and returns. The reported holdout result is conditional on the exact content and window. Engine observations are repeats of a design, not independent votes.

Timing includes build and measurement waits while sessions ran concurrently. Total tokens include repeated cached input. Reasoning is included in output. Excluding cached reads is useful for understanding the difference but does not estimate price. Raw conversations are excluded. Store cumulative numerical usage only.

## Results

In each browser, fully visible usable rows went from 5 to 6 in React, 5 to 9 in the optional SDK condition and 8 to 9 with the explicit skill. All denominators are ten. All three missed on the short phone with long text. The other React misses were tablet cases. The 120 observations covered six immutable snapshots. All 12 interaction sequences passed. The reduced-motion check samples running animations at rest. It does not characterize every transition or prove accessibility. The title test checks content and clipping. It cannot assess line-break artistry.

| Session | Total tokens | Cached input | Total less cached input | Seconds | Capture runs |
| --- | ---: | ---: | ---: | ---: | ---: |
| React | 522,100 | 486,675 | 35,425 | 248 | 3 |
| Optional SDK | 450,348 | 415,044 | 35,304 | 255 | 2 |
| Explicit skill | 849,927 | 802,860 | 47,067 | 319 | 3 |

All three GPT-6.2 Sol builders also performed independent Playwright checks. Capture runs count the supplied command only. Tool calls count session-level tool requests which can contain multiple shell commands. Each builder inspected images. Only the explicit skill session read the README. It called solveRole on five pairs and ran fold on first geometry, a weighted exploration and two revisions. It compared a 64 px movable caption with a gap that could shrink from 19 to 12 px at five times the cost. The actual edit moved the caption below the slots. This records use, without claiming that the projection dictated the edit. No submitted component imports the SDK. The experiment tests explicit instruction. Optional availability alone did not produce use. No evidence here supports token savings.

A condition-blind Sol reviewer saw six numbered screenshots at 390 and 1600 px, with a random draw that happened to retain the condition order. It ranked craft React, guided, optional. For texture and booking clarity it ranked optional, React, guided. It preferred React overall. It praised the guided typography and criticized the distance between its price and booking panel. This is one synthetic judgment. Humans did not rate these.

## What shipped after the run

The tested skill is preserved in tested-skill.md. The package supplied to both SDK sessions contained projectFold and inspectFolds. Its README was the previous version without fold instructions. The live measureFold adapter, planStack helper, new documentation and instructions about shortest heights and threshold probes followed launch. They were absent from the treatment. The later workflow needs another independent trial.

The separate repair recomposes the guided source, uses the same stylesheet and chooses DOM order from measured block heights. A reflow result still allows natural scrolling. At 320 × 640 the original long title row ended at 686.14 px in Chrome, the repair at 488.06 px. Run REPAIR=1 node eval/press/check.mjs and repeat with WEBKIT=1. The repair is outside the comparison. Chrome passed all ten scenarios on the exported helper. WebKit passed the earlier inline version, then stalled creating a page after the screen locked during the exported-helper rerun. Its interrupted result has zero observations and counts as unverified.

With the preview running, CHROME=1 npm run verify runs the ordered Spatial checks. CHROMIUM_ONLY=1 explicitly limits that lane to Chromium. The browser receipts used by the evidence page come from separate check.mjs commands. Keep them and the builder observations separate. Source hashes protect the snapshots. Browser replay does not regenerate agent sessions or token counts.

The final example finds the first enabled slot dynamically. Its WebKit error receipt is from the preceding exported-helper attempt. The final version has Chrome evidence only. Run node eval/press/boundaries.mjs to repeat a post-trial stress check. In Chrome, 17 height changes across the CSS thresholds produced two order changes, retained the edited range value and kept the row in view without horizontal overflow.
