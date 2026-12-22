# Design Theory companion

## Delivery and limits

The product is Design Theory. The TypeScript package is @design-theory/spatial. The docs use React, compiled StyleX for the page frame, ordinary CSS for poster styles and @ui-sdk/react beta.26 for sliders, switches and segmented controls. The site adapts the upstream poster and control examples into a new standalone build. It is not a fork of the entire Next.js app. See site/NOTICE.txt. The full original checkout is under artifacts/vercel-ui outside version control.

| Behavior | What ships | Boundary |
| --- | --- | --- |
| A | Ordered column and rail feasibility and affine gap projection | Authored alternatives, no global packing optimizer |
| B | Descending measured type fit and font-aware React hook | Mounted plain horizontal text, independent width, no native adapter |
| C | Slack, next transition and current relative rectangles | Caller refreshes after geometry changes |
| D | OKLab nearest-candidate search, OKLCH gamut mapping, role audits and theme export | Heuristic phrase dictionary or stable hash, opaque sRGB only |
| E | Scalar decision graph and selective reuse | One in-memory path per instance, no learned selector |
| F | Scenario gate with missing, stale, unknown and failure states | Requires real caller measurements, site demo uses variable-width text probes |
| Motion | Local reveal progress with reduced motion and cleanup | Authored botanical illustration and CSS transitions are site-specific |

## Execution trail

The recorded brief is DESIGN.md. The toolkit context inspection read SHA256 2ddfada79f7903515218b31019d4f7d52d2d8f31d3feaab76600741b4391ea2b. No respondent, SemIf, or human preference evidence. The SDK extracts gap projection from src/flow-gap.ts and color math from src/color.ts of the parent toolkit. The product calls the shipped functions in the live specimens. The radial seed positions use a golden angle as drawing geometry. They are not a preference prior.

Run npm ci, npm run check, npm test, npm run build, then npm run preview. Run CHROME=1 node test/site.mjs on machines with installed Chrome and Playwright WebKit, or omit CHROME to use bundled Chromium. CHROME=1 npm run eval replays committed builder outputs against the current package. The site tests use actual pointer, keyboard, exports, agent actions, revised input and disposal. The package tarball is assembled locally with npm pack. No registry publication.

## Paired build

Two independent, concurrent Codex CLI 0.164.0 invocations, same default model setting and medium effort, ephemeral sessions, same scaffold and prompt in eval/prompt.txt. The companion arm alone received its archive, README and one instruction to use it. No model identifier was emitted by the JSON event stream. No claim about a specific backend or a controlled model comparison. Inputs and raw usage summaries are in eval/samples. Each submitted one build. No human judges. The evaluator was written after generation and is not preregistered.

| Measurement | UI SDK | UI SDK plus companion |
| --- | ---: | ---: |
| Wall time | 96.937 s | 83.021 s |
| Reported input tokens | 183493 | 248766 |
| Cached input subset | 170045 | 232000 |
| Uncached input | 13448 | 16766 |
| Output | 4538 | 3480 |
| Layout, width containment, text contrast and saved switch, each | 64/64 | 64/64 |
| Exact type size on first pass | 41/64 | 56/64 |
| Same builds after tuning the fitter | 41/64 | 64/64 |

The companion used more total tokens, including more uncached input plus output. No broad cost or quality win is established. Both were evaluated at eight widths including 543, 544 and 545, four names and color pairs, two engines. The type oracle sweeps whole sizes in the real heading, with the authored line-height ratio and two-line limit. Each builder chose its own styling. Measurements compare against its own feasible maximum. The baseline reported a WebKit ResizeObserver notification during replay. The first companion implementation counted text range overhang as layout overflow. The revised implementation uses scroll extent and line boxes. This was tuned on these cases. See eval/first.json and eval/results.json separately. Neither the new theme generator nor later agent skill was available to the evaluated builders.

## CSS boundary

Use native container queries, clamp, color-mix, OKLCH and reduced-motion media queries when the rule is already known. The useful extra work is searching feasible combinations, testing measured line breaks, tracing dependencies, and generating evidence or static CSS. No service is required. For static output the CLI stays on the development machine. Browser hooks execute JavaScript. The site runs the library so visitors can vary the inputs.

The color checks use WCAG contrast against declared surfaces, including focused and hovered controls. ARIA supplies control semantics. A ratio is insufficient to verify accessible state communication. Check visible focus, keyboard routes, size, color-independent indicators and real composited pixels separately.

- [WCAG text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- [WCAG non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
- [Use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)
- [ARIA authoring practices](https://www.w3.org/WAI/ARIA/apg/)
- [CSS Color 4](https://www.w3.org/TR/css-color-4/)
- [Vercel Labs UI SDK](https://github.com/vercel-labs/ui/tree/c6507be6c850ecf69147101ec01d8b8aeff181c6)

## Verification on December 20

TypeScript checks and nine package tests passed. Browser evidence in eval/site.json covers 12 engine and width combinations on installed Chrome and WebKit. Widths were 320, 390, 768, 1024, 1440 and 2000 CSS pixels. Pointer drags and keyboard steps ran at 390, 768 and 1440. Reduced motion ran at 320 and 768. These are browser viewports, not physical device results. The UI SDK agent bridge set the phrase and bloom controls. This tests action plumbing, not autonomous design selection. A clean consumer installed the downloaded archive and generated CSS.

The parent toolkit verification completed all 28 headless stages with stable sources. 27 stages passed. The default Mac Chromium headless shell stalled on an isolated animation frame. The installed Chrome launcher selection used a Node preload. That preload caused one native-source identity unit fixture with a deliberately invalid synthetic package.json to fail before its assertion. Without the preload, the fixture alone and all 550 unit tests passed. The combined run remains failed. No new native-device evidence.

Run node test/size.mjs after building to reproduce eval/size.json. Imports were individually bundled and minified with esbuild, with React external for hooks. Gzip sizes include 394 bytes for contrastRatio, 1327 for useType and 37291 for createTheme. The full page script including React, UI SDK and demos is 170830 bytes gzipped. Network payloads also include CSS, HTML and local fonts.

## Documentation and reproduction update

The landing page now leads to Theory, Evidence, Proof, Guide and API. The original panel trial remains unchanged. Theory typesets the actual log interval, spacing, type and color relationships alongside a botanical illustration. The interval download records real computed heading and body values, the viewport and ratio. It records no preference. The page invites a held-out comparison against smooth priors.

Pierre Highlights generates static examples during the build. The editable CSS example loads its lexer on demand. The build rejects eager highlighter imports. The updated initial bundle measurement is in eval/current-size.json. The KaTeX fonts, math layout and theme are served locally. No hosted syntax or math service is required.

The standalone package passed its type checks and nine unit tests. The six-route suite checks 320, 768 and 1280 px in installed Chrome and WebKit. The separate homepage suite also covers 390, 1024, 1440 and 2000 px, keyboard and pointer input, multiple color roles, stale evidence, motion preferences and teardown. See eval/pages.json and eval/current-site.json. Run npm run build, npm run preview and then CHROME=1 npm run test:pages and CHROME=1 npm run test:site.

## A–F evidence boundary

| Pair | Executable task | Still open |
| --- | --- | --- |
| A and C | Ordered rail and column layouts with next-upgrade and spare-width diagnostics | Does inspection change a final composition, and is it worth more than CSS for known boundaries? |
| B and D | Real reflow across edits, two-line type fit and measured opaque color contrast | Native parity, complex scripts, gradients, theme preference and designer rankings |
| E and F | Counted selection across changing dependencies with fresh and broken release receipts | Remote selector savings and end-to-end reliability with production renderer data |

The matched study tests whether explicit instructions add value to package access. It cannot isolate the marginal contribution of each module. A separate ablation would need to remove each capability in turn. Neither study establishes a universal aesthetic optimum.

### Current parent toolkit run

The ordered headless lane finished with stable inputs and **21 of 28** stages passing. See eval/parent-checks.json. The unit suite passed all 550 tests. WebKit live inspection and the Arabic typography editor each timed out in the ordered run. Both tests passed in both engines separately. Expo Web passed 60 checks before the Relay WebKit interaction timed out. Vela, materials, gallery interactions and a typography probe stalled in WebKit. Stalled test processes were stopped to let later stages run. The Vela rerun also stalled. The screen was locked during part of this work. Its effect on browser scheduling was not isolated. This is a failed parent verification run. Native parity and production release readiness remain unverified.

### Matched instruction trial

Six of nine pairs completed across three cohorts. Both conditions passed all 138 scored checks and executed the relevant package functions. Guided runs processed 1,318,722 reported tokens in 627.61 seconds against 855,108 in 493.05 seconds with the README alone. Two pairs saved tokens. The complete pairs have unequal coverage across tasks. Cache reads account for most tokens. Two excluded attempts to produce a baseline recorded another 745,739 tokens across seven launches. See eval/skill for the paired measurements, execution counts, missing runs and instructions.

A post-hoc extra-device probe exposed a gate that ignored undeclared devices. The SDK and CLI now report unexpected scenario IDs and block approval. Ten unit tests pass after the fix. The new skill draft remains unevaluated and is excluded from the packaged skill.

The final extra-device replay in Node matched both original submission hashes and both blocked the failed receipt. The separate final evidence page check verified counts and horizontal fit in both browsers at 320, 768 and 1280 px. Earlier full browser receipts remain historical. Additional reruns of the offline replay and homepage stalled in WebKit after the verification change. No stalled check was counted as a pass.

### Full composition follow-up

The [SIGNAL study](eval/sol/README.md) compares React alone, optional SDK with README, and optional SDK with the revised skill. It supersedes the earlier note that the draft was untested. The draft remains outside the shipped package. Only the guided session used the library, running the color solver at build time. All three achieved functional parity. The README submission used the fewest reported tokens, and the guided one used the most. The blind synthetic reviewer preferred different submissions on mobile and desktop. The earlier directed tasks and this composition trial have different baselines, agents, and token accounting. Keep their results separate.

### Browser-assisted composition

[PRESS ROOM](eval/press/README.md) adds first and final captures, a height constraint and unseen viewport checks to a fresh Sol trial. The explicitly invoked skill produced actual layout and palette tool use. Its first draft fit 8 of 10 cases in each browser. Both other drafts fit 5. After browser feedback it tied the optional SDK submission at 9 and consumed the most tokens. A blind synthetic reviewer preferred React alone overall. The separate runtime repair and later skill refinements are excluded from that comparison. The study records the interrupted WebKit check on the final repair separately.

### ORBIT and the UI SDK bridge

[The four-condition ORBIT trial](eval/orbit/README.md) compares a common React and UI SDK baseline with Impeccable, Design Theory MCP and MCP with retained choices. The original checks reached a ceiling. A separate stress test exposed worse reach in both Design Theory submissions. Compact messages and actual state replay worked. The memory revision consumed more tokens than the baseline revision. No general quality or token advantage was established.
