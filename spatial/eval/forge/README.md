# Does a local design selector improve a React build?

Historical pilot. Its selector was retired. Use revision `df8abe0` for the original runtime and [the direct study](../direct/README.md) for the current protocol.

**This pilot found no reliable preference advantage or token savings.** The engine made real decisions and replayed them successfully. It also encouraged putting artwork ahead of the task on phones. Bare Sol delivered both revised primary actions within the 740px phone viewport. Neither assisted build did.

[Open the offline comparison](results/index.html) · [Scored runs, usage and blind critiques](results/run.json) · [Signal decisions](results/signal-path.json) · [Atlas decisions](results/drift-path.json) · [Repair](results/followup.json) · [Protocol](DESIGN.md) · [Briefs](briefs.mjs)

### Preference

GPT-6.1 Sol medium authored each version independently. Both arms received the same React instructions and one revision with their own code, browser observations and screenshots. Assisted builders also received a JSON design contract from MCP on both turns. The harness invoked MCP, so these results measure the value of the supplied decisions. They do not measure agent tool discovery. Sol 6.2 was unavailable for this account. All scored turns ran with 6.1. Model availability probes are excluded.

A fresh GPT-6 Astra session saw six anonymous screenshots per vote, one brief, no code, no model identities and no metrics. We randomized which submission appeared first and repeated each comparison in reverse. Agreement across both orders was required. These are synthetic judgments from one reviewer model. Two matched briefs cannot establish general preference, and the revisions are dependent on the initial builds.

| Brief | Initial | After one revision | Phone action bottom, bare → guided after revision |
| --- | --- | --- | --- |
| Signal Press | Guided | Split | 647 → 774 px |
| Quiet Atlas | Split | Bare | 682 → 830 px |

Astra liked Signal’s consistent illustration across devices. It flagged the phone crop and delayed booking. For the revised Atlas it preferred the bare version’s tactile landscape, tablet typography and grouping of listening controls. Both split votes favored the second submission in each order. Position sensitivity is material.

### Tokens and elapsed time

| Work | Input including cache | Cached | Output | Input less cache + output | Session seconds |
| --- | ---: | ---: | ---: | ---: | ---: |
| Bare first | 35,409 | 25,088 | 13,932 | 24,253 | 296 |
| Guided first | 35,957 | 25,088 | 13,385 | 24,254 | 284 |
| Bare revision | 55,478 | 33,280 | 15,606 | 37,804 | 342 |
| Guided revision | 55,615 | 25,088 | 15,197 | 45,724 | 333 |
| Bare combined | 90,887 | 58,368 | 29,538 | 62,057 | 638 |
| Guided combined | 91,572 | 50,176 | 28,582 | 69,978 | 616 |
| Eight blind reviews | 187,403 | 112,256 | 1,108 | 76,255 | 200 |

Codex turn counters include host context and image inputs. Output already includes reasoning. Total Sol tokens including cache were 120,425 bare and 120,154 guided, a difference of 271. The 8,192-token cache advantage for bare reverses that result when cached input is excluded. There is no credible efficiency win. Elapsed times sum authoring subprocesses, including waits. Concurrent runs, host cache and model service latency prevent a controlled speed or price comparison. Both arms used the same fixed number of attempts.

Local inference is additional. SemIf on Qwen3.5-4B Q4_K_M consumed 3,075 and 2,756 prompt tokens across 29 cyclic readout passes for ten actual choices, with no generated text. The local tokenizer differs from Sol’s. Cold exploration took 219.3 and 274.5 seconds. Fresh MCP processes remeasured both paths in 4.5 and 7.8 seconds, reproduced both handoffs and consumed zero model tokens. Reuse does not eliminate sending the handoff to a builder.

### What actually ran

The authored search grammar offers three compositions, three headline voices, editable rhythms, three color harmonies and three motion responses. The toolkit derived the numeric grid, calculated typography, filtered opaque color roles, bounded analytic spring responses and rendered Chrome text and action proxies. System One saw short descriptions of viable options and chose composition, type, rhythm, palette and motion in sequence. The small model never judged a screenshot or verified eligibility. The builder authored the React code and artwork. The supplied light modes, color seeds, 88px target, column width and the grammar itself were experiment inputs. The comparison measures that whole intervention. It cannot isolate the value of inference over an identical deterministic selector.

Signal kept 270/270 proxy configurations, Atlas 90/90. Atlas had an explicit spacious type constraint. The proxy underestimated the real amount of content around the primary action. A separate controlled test rejected 660 of 675 candidates when only 160px was available, leaving a single arrangement family. An unbreakable string rejected all 675. All four guided snapshots matched the requested headline family, weight and size at all three primary widths. All four included the supplied motion curve in source. The Atlas save control used the action color as ink, so its background did not match that role. These checks do not establish fidelity for every design instruction.

Each arm passed 20/20 Chrome checks across two builds, two stages and five sizes. The checks included touch or keyboard activation, selecting the second option, confirming its name, a changing total or progress with play/pause, minimum button size, document overflow, title presence and running CSS animations after reduced motion. We held out 320 and 1024px and a longer title. The final action fit above the fold in 6/10 bare and 4/10 guided cases. Fold position was reported separately. The checks do not cover reload persistence, every artwork crop, contrast over imagery, native or Safari.

During authoring, the capture script labeled all headings as clipped when scroll dimensions exceeded their boxes, even with visible overflow. Both sides saw this warning. The audit reran each frozen source with a corrected distinction between excess extent and clipping on the heading. The checked-in capture code contains the correction. Treat the first-pass warning as a shared confound.

### Separate follow-up

The [repair script](apply.mjs) applies a case-specific mapping to a separate Signal copy. MCP measured a 34px phone deficit, excluded the prior composition and selected a diptych with five more decisions and 2,868 local input tokens. The spacing solver projected reductions across five declared controls. Applying them and remeasuring put the button bottom at 739px, leaving one pixel. The phone improvement came from spacing changes. The split composition applied on larger screens. Only the original 360px case was certified by MCP. Longer headings at the two held-out sizes still needed scrolling. Neither this repair nor the subsequent action-height fields added to the handoff entered the scored comparison.

### Reproduction

Build both projects and provision the local runtime following [the host guide](../../system-one/README.md). Start in spatial. The following runs use the signed-in Codex account, Chrome and the local model. All study paths are under a new temporary directory. Submissions, order keys and review texts vary between runs.

```sh
run=$(mktemp -d)
node eval/forge/model.mjs "$run" build bare
node eval/forge/refine.mjs "$run" bare
node eval/forge/select.mjs "$run"
sh eval/forge/queue.sh "$run"
sh eval/forge/review.sh "$run"
node eval/forge/audit.mjs "$run"
node eval/forge/select.mjs "$run" replay
```

For this study's measured geometry failure, run `node eval/forge/reconsider.mjs "$run"` then `node eval/forge/apply.mjs "$run"`. The latter expects the particular Signal markup and selected diptych. Other builds need their own implementation mapping. Generate results with `node eval/forge/report.mjs "$run"` and `node eval/forge/gallery.mjs "$run/results"`. Use `node eval/forge/check.mjs` to verify the committed gallery and frozen source hashes.
