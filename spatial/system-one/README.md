# Measured composition with System One

This host adapter connects the Spatial MCP server to the repository’s local model runtime. Use the repository checkout, Node, Chrome and the pinned SemIf installation. At the repository root run `npm ci`, `npm run build` and `npm run selector:provision` if the 4B runtime is missing. In spatial run `npm ci` and `npm run build` for the MCP server and the licensed font files. Run from spatial with

```sh
node system-one/run.mjs < system-one/example.json
```

For a coding agent launch the same `node /absolute/path/to/spatial/lib/mcp.js` as usual, setting **DT_SYSTEM_ONE** to the absolute path of **spatial/system-one/index.mjs** in trusted host configuration. This imports executable code. Keep that path outside tool inputs. The installed SDK alone still runs deterministic search. The app ships no language model or MCP runtime.

1. Call `design_plan` with a stable surface, intent, color seed and widths. Submit an optional density and weight to constrain the search. The default target width adapts to small phones on a new plan. An explicit column stays binding.
2. Send the returned ref and content to `design_explore`. Use a client timeout that allows several minutes for cold CPU inference. Clients can subscribe to progress. Omitting content uses ordinary numeric exploration.
3. Implement the compact handoff. Columns describe available capacity. For each width, actionBudget gives the bottom limit and remaining space after the proxy. Deduct the real height of extra controls, navigation and artwork. Reflow or move secondary content after the action if it exceeds that allowance. Use the composition text to position the art and action. Apply the tested opaque color roles. Use the sampled spring curve for transforms, with an instant reduced-motion state. Do not apply overshooting curves directly to opacity.
4. Inspect decisions or proof by ref. A named reopen restores a saved proposal. Re-submit content to remeasure, including after a font, content or viewport change. Local readouts under DT_STORE are keyed on the exact prompt, available options, predecessor information, model hash and readout policy. A changed frontier triggers selection. Replay reuses a choice only after checking current membership. Only one survivor means a forced choice with no model call. A changed source still needs fresh verification.
5. Use the browser adapter to measure the implementation. For an actual geometry failure, send `reconsider: true`, the measurement ref and identical content to `design_explore`. It excludes previously failed arrangements for that branch. Rebuild and remeasure. For unrelated changes or a new brief start from the plan. Old evidence never verifies new code.

The search crosses the SDK numeric grid with three authored flex arrangements, two licensed typefaces and editable rhythms. Chrome checks text, minimum action size and estimated art space. The proxy omits real illustration bounds, navigation, secondary controls and app-specific copy. Color filtering covers declared opaque pairs. Motion filtering bounds a unit step analytically. Choices come from balanced cyclic SemIf readouts of descriptions. Qwen sees no screenshot. Logits never gate eligibility. Results are proposals for the build agent. The engine cannot certify visual appeal.

Run `node --test system-one/engine.test.mjs` for the host-specific tests after building both projects. The scoped SDK tests exercise MCP with a fixture adapter. See [the matched evaluation](../eval/forge/README.md) for actual inference, timing, browser results and caveats.
