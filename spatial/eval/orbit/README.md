# ORBIT → Night Signal

[Protocol](DESIGN.md) · [Initial brief](brief.txt) · [Change request](revision.txt) · [Numbers](report.json) · [Synthetic review](review.json) · [Extra stress test](stress.json)

## Findings

All four conditions had 25/25 usable screens for both initial snapshots and 30/30 for both revision snapshots. All 40 independent interaction sequences passed. All 440 observations had primary foreground/background contrast of at least 4.5 using the declared opaque colors. This is a ceiling on this task. It provides no evidence of an improvement in first-pass layout. It says little about less specific prompts.

| Condition | Build tokens | Revision tokens | Total less cache | Combined output | Seconds | MCP text bytes | Extra stress |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| React + UI SDK | 971,457 | 645,405 | 81,491 | 20,288 | 552 | 0 | 13/30 |
| Impeccable | 2,117,724 | 1,001,720 | 125,048 | 25,129 | 666 | 0 | 14/30 |
| Design Theory MCP | 1,231,403 | 742,813 | 83,735 | 22,087 | 607 | 1,709 | 7/30 |
| MCP + memory | 600,598 | 841,836 | 76,437 | 19,793 | 514 | 1,681 | 4/30 |

Combined totals include repeated cached input. Less cache means total minus cached input, with reasoning already counted in output. These are cumulative per-turn usage counters for eight independent GPT-6.2 Sol medium sessions. Times include concurrent waits, tool execution and approval latency. The original harness attempted to serve Uint8Array JavaScript to Playwright. The first baseline and Impeccable sessions incurred failed navigations before the harness was corrected for everyone to use text and a longer timeout. Both received a retry notice. Counted usage includes retries. All successful captures use the same corrected harness. Do not infer price or causal token savings from this trial. No builder was given a time or token cutoff.

The combined memory run used the fewest tokens, but the advantage already existed before there was anything to resume. On revision, memory used 37,163 tokens excluding cache, fresh MCP 33,780 and baseline 34,664. The memory agent successfully referenced the original result and changed only the seed and target minimum. The size constraint invalidated the geometry cache. It searched 150 combinations again. The fresh MCP agent found the earlier reference in its project log and tried it. The server rejected it after removal of the original store. The agent then built a fresh plan. Agents inherited different code. This cannot isolate a memory effect.

Across 27 real stdio calls, MCP text totaled 3,390 bytes, including three errors. Both initial requests exceeded the trial's 120-character intent limit and one revision used the expired ref. Successful checks returned one short JSON payload. These byte counts exclude transport, schemas, commands, browser output and model context. The agents used plan, explore, measure and verify. No agent requested refine or inspect. All original development checks passed, so the exception path was exercised separately in tests. No inference model chose layouts inside the solver.

## What UI SDK contributed

The same host created an agent before rendering. Every app used the same controlled UI SDK Input. Search changed through the component's setValue action and the browser checked that only the right result remained. Independent grading also exercised typing, no results, selecting Orion by keyboard, save, time change, confirmation, returning, unsaving and unmount. That separates semantic state transitions from keyboard and pointer evidence. Since every condition used UI SDK, this comparison cannot estimate its marginal savings.

A separate blinded Sol reviewer saw four numbered sets of phone and desktop images. It preferred the regular MCP submission for hierarchy and perceived usability and the baseline for craft. See review.json for the exact mapping and tradeoffs. No human ratings. Each image set comprised Tonight and Object on phone plus Tonight and Atlas on desktop.

## Where the checks fell short

The original screen criterion combines the primary action's bounds, availability and center hit at scroll origin with target minimums, document overflow, key content and heading clipping. Counts are correlated observations. The motion sample checks running animations at rest. The primary contrast sample does not verify all copy, gradients, focus or blending. The additional 358 px experiment in enlargement.json found title and window text grew by 25% in all four apps.

After the original tie, stress.mjs injected longer names and six extra width, height and root font combinations. It checks the center and four inset points on the primary action, overflow, title clipping and changed names. The result combines harder content, heights, scale and hit testing, so it cannot identify one cause. A missed action may be reachable by scrolling. Both MCP submissions did worse on this extra test. The most severe failures were below the viewport. The original layout search used available widths, a heading width heuristic and proximity to the agent's supplied sizes. It never inferred height from artwork or anticipated long text wrapping. This is a clear limit on its usefulness.

## Replay and scope

From spatial run npm ci, npm run build, npm run preview. With the preview running, use node eval/orbit/check.mjs, node eval/orbit/augment.mjs and node eval/orbit/stress.mjs in a second shell. Requires installed Chrome. The check rewrites the per-snapshot browser observations. The recorded token usage and model runs are historical. For a repeat in a new results directory preserve all original snapshots. The source and data digest binds each snapshot to the builder capture. Raw session transcripts are excluded.

The first four builders ran independently in separate temporary directories. Each second task used a fresh Sol session in its condition's directory, read the original and revision brief, and kept the submitted source. No scorer feedback. The brief supplied the product interview. The Impeccable condition also received it as PRODUCT.md and used the local 4.7.1 skill and 0.1.17 engine at upstream checkout 936867543ac2576920d663cc9803597f6044f3ac. Its skill was loaded. No Impeccable code is redistributed. The baseline had no design skill. The two MCP conditions shared the tested SKILL.md and identical client and server. The client provided stdio MCP through a local command because the ChatGPT CLI rejected the requested Sol identifier. This measures explicit invocation. It does not evaluate automatic host discovery.

prepare.mjs and install.mjs document machine-specific staging of the four directories, including the locally cached Impeccable binary and symlinked dependencies. freeze.mjs verifies snapshots and archives each phase. report.mjs takes a directory of anonymized per-turn counters named by key with suffix -use.json or -update-use.json, each containing one array entry with complete, calls, skill, views, model, usage and seconds. The stored report includes those fields. blind.mjs shuffles independently captured images. The four submitted applications have no Design Theory runtime.

The trial used the shared browser command separately from MCP. The packaged guide, 1,200-character intent limit, on-demand vertical SVGs, extra obstruction probes, optional one-call DT_CAPTURE and hard-case recommendations followed the experiment. The package tests exercise them separately. A fresh agent trial would be required to measure their effect.
