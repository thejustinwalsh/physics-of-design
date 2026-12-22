# SIGNAL · first-submission composition study

The authored [brief](brief.txt) and [data](data.json) were frozen before the builders started. See [design record](DESIGN.md). Each builder received an empty React component and a local build command. All had the same requested coding model and medium reasoning setting, with fresh conversations in separate temporary directories. They had no browser access or follow-up corrections. These were independent contexts on the same machine, not a filesystem isolation guarantee.

The control used the brief alone. The second and third received the same optional package and README. Both prompts added “The installed @design-theory/spatial package and its ./README.md are available. Use when helpful.” The third also added “Read and apply ./SKILL.md.” That file was the [proposed workflow](../skill/proposed-instructions.md). No example solutions were supplied. A CLI launch rejected the requested model before generating anything. All three measured submissions used the same agent runner.

Usage is the final cumulative turn record. Total includes cached input. Reasoning is included in output. Do not add either subset again. Durations are observed times with overlapping execution. No price extrapolation. A single sample per condition cannot separate treatment effects from sampling variance. Submissions and task-level results are preserved separately from any subsequent fixes.

## Reproduce the browser checks

From spatial, build the package and run the local preview on port 4177. Run CHROME=1 node eval/sol/check.mjs for installed Chrome. Set WEBKIT=1 for Playwright WebKit. The harness bundles the original TSX, injects the same local font faces and records exported SDK invocations during the test. It emits JSON per engine and screenshots in .local/signal. The routine checks a sequence of widths within the same mounted app, keyboard selection, search, filters, persistence and teardown. The long-name edit runs at 320 px with reduced motion. Compare equivalent tasks only. A group of viewport checks is not multiple independent designs.

The contrast probe reads solid computed foreground and background colors for the feature only. It cannot infer color from an illustration or a translucent layer. An unresolved reading must be reviewed separately. Box clipping and target dimensions are geometric indicators. They do not certify accessibility. The reduced-motion check only samples running animations after settling. The original artwork has no external asset dependencies.

## Results

| Condition | Submission | Total tokens | Cached input | Uncached input + output | Seconds | Calls |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| React | river | 132,716 | 109,883 | 22,833 | 174.5 | 5 |
| SDK + README | pulse | 119,684 | 99,566 | 20,118 | 177.0 | 4 |
| SDK + revised skill | glass | 250,452 | 226,221 | 24,231 | 220.5 | 9 |

All three completed 38 of 38 functional checks per browser in Chrome and WebKit. Raw [usage](usage.json), [Chrome](chrome.json) and [WebKit](webkit.json) measurements are retained. Calls in the usage table count agent tool calls. Browser receipts separately count SDK functions. Both eligible sessions consulted the README. Only the guided session invoked the SDK, through two development commands calling solveRole on candidate opaque colors. None bundled the library into their submission. Reading instructions alone does not establish use of a solver.

The original grader incorrectly associated show s5 with the artist from s6 and treated visible glyph overhang as clipping. We corrected it to derive the name from the fixture and check actual clipping ancestors. The stationary search check and initial row visibility measurements were added after first rendering. No builder changed its submission in response. The first-row numbers are exploratory, excluded from the pass count. The schedule started below a practical threshold in all three designs with the long title. A useful future constraint is enough vertical space for at least one complete actionable row before scrolling at a declared minimum viewport height, after accounting for the real header, controls and type measurements. Test it against a held-out brief before generalizing.

An independent synthetic reviewer saw six randomly numbered mobile and desktop images without condition labels, code or measurements. The mobile order was pulse, glass, river. The green topographic artwork, wide search field and compact details worked best. Desktop order was river, pulse, glass. The orange waveform and cream schedule made the selection and save controls most recognizable. The reviewer found the guided entry's oversized masthead, subdued artwork and squeezed search field less effective. These are synthetic observations, not attendee votes.

The revised skill prompted real offline color work but did not demonstrate an advantage in correctness, visual preference or token use. Do not promote it on this evidence. A future trial should give builders access to the same renderer and measure whether targeted diagnostics improve the result after one feedback cycle.

Use CHROME=1 node eval/sol/page.mjs to check the comparison page in both browsers. The site build checks the submitted source hashes against the two sets of browser receipts.
