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
