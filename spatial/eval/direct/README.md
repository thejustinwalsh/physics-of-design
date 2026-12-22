# Creative agent with direct measurement tools

[Protocol](DESIGN.md) · [Usage, calls, order and geometry](results/run.json) · [Submitted sources](results) · [Capture harness](../forge/capture.mjs)

Two synthetic briefs, Signal Press and Quiet Atlas. Four independent first builds, one revision apiece. GPT-6.1 Sol at medium effort worked in fresh sessions. Each revision saw only its own source and the same feedback policy at 360 × 740, 820 × 1024 and 1440 × 900. Longer titles at 320 × 658 and 1024 × 768 stayed hidden from the builders. The direct arm was explicitly instructed to invoke MCP. This tests assisted use, not spontaneous discovery. No automated aesthetic reviewer. Only the owner judges visual preference.

| Condition | First visible | Revised visible | Functional | Input | Cached input | Output | Uncached input + output |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Bare | 4/10 | 5/10 | 20/20 | 90,904 | 62,464 | 27,314 | 55,754 |
| Direct | 4/10 | 7/10 | 20/20 | 566,197 | 531,214 | 30,965 | 65,948 |

Direct used **18.3% more** uncached input plus output. The counts include tool retries. This measure does not estimate billable cost. Viewports share the same underlying builds. Two extra visible actions on revision are an observation across two briefs. Both arms missed cases at 320px.

Six of 16 calls failed. Both first layout requests failed to produce a handoff. The direct builder checked color pairs, then revised from its own screenshots and spacing projections. In Atlas it used #66706a on the tested paper after #66716a fell short. The revision read measurements from the first capture. The external harness checked the revised renders. Results precede changes to batching, diagnostics and projection handling. Preserve them as recorded.

## Review the frozen builds

From spatial with dependencies and Chrome installed, run the following commands. Serve only the generated gallery. Review the designs before reading the order key in run.json. The gallery verifies source hashes and saves any picks locally.

```sh
npm run build
node eval/direct/gallery.mjs
python3 -m http.server 4328 --bind 127.0.0.1 --directory .local/review
```

In another shell run `node eval/direct/check.mjs http://127.0.0.1:4328/`. To generate a new study use a new absolute folder, the Codex CLI with access to Sol and the same browser setup. These commands invoke the model and consume tokens. A fresh report defaults to that folder. The archived report stays intact.

```sh
study="$(pwd)/.local/new-direct"
sh eval/direct/pair.sh "$study" bare
sh eval/direct/pair.sh "$study" guided
node eval/direct/report.mjs "$study"
node eval/direct/gallery.mjs "$study/report"
```

## Replay across five briefs

The public Apps gallery adds a retrospective check across four archived studies. The [pair list](../../site/field-projects.ts) identifies the selected builds, buttons and build stages. A is the baseline from each study. B uses the direct MCP workflow for Signal Press and Quiet Atlas, the explicit skill for Print Workshop and Festival Timetable, and MCP with memory for Night Signal. Both Night Signal arms use UI SDK. The workshop comparison excludes the later repair. Festival has first submissions only.

At scroll origin with reduced motion, test whether the specified button is entirely on screen, enabled, unclipped and hit at its center and four inset corners. Each browser checks ten submissions at six viewport sizes with the original copy. [Recorded measurements](app-replay.json) include engine versions and bundle digests. Chrome and WebKit agreed on all 60 checks per engine. A passed 16 of 30, B passed 22 of 30. Three of the six additional passes came from Print Workshop. The same builds recur across sizes and the assistance varies across studies. Keep visual preference and the original study outcomes separate from this descriptive count.

With the built preview on port 4177 and Chrome and Playwright WebKit installed, run from spatial with a Node version that supports TypeScript stripping.

```sh
node test/field.mjs
node eval/direct/compare.mjs
```

Set SITE to override the preview URL. To intentionally refresh the replay, run the comparison with `--record` against the local build, review the diff and rebuild the site. The original submissions and reports stay untouched.
