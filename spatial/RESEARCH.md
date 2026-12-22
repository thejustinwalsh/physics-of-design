# Which design calculations survived?

The [original proposal](../physics_of_design_white_paper.md) asked whether repeated ratios could predict preference and whether keeping related choices editable would help a designer. The [early study](../docs/system-report.md) found no mechanical winner. Four runs per condition averaged 16,168 tokens with guidance, 18,993 with smooth proposals and 19,563 with musical proposals. There was no human preference result. The default is smooth. A caller can supply peaks for a particular brief.

The [research ledger](../docs/research-ledger.md) and [factor engine](../docs/factor-engine.md) distinguish evidence, constraints and hypotheses. The package imports the original pure functions through [the Node adapter](math.mjs). Use a plan ref with design_explore and a math object containing just the topic to see one schema. Add input to calculate. A receipt points to the rest of the result within the session.

| Topic | What an agent gets | What to check next |
| --- | --- | --- |
| intervals | Size candidates in log₂ units and the source of the curve | Inspect type at adjacent widths and font weights |
| layout | Arrangements including bento placement under authored priorities | Test reading order and reach with real content |
| composition | Alignment and spatial grouping relations | Compare visual order with semantic order |
| component | Feasible arrangements, dimensions, radius and baseline evidence | Check actual controls, text metrics and hit areas |
| pressure | Sensitivity to a local edit under the stated objectives | Inspect individual factors and retry across discontinuities |
| palette | Perceptual palette analysis | Check final foreground and background pairs in every state |
| crop | Candidate focal positions and crop penalties | Inspect the subject and overlaid text at each aspect ratio |
| light | Diffuse and specular terms at a sample | Check performance and contrast in the rendered scene |
| material | Surface relationships under the supplied assumptions | Inspect texture, viewing angle and adjacent surfaces |
| motion | Damping, overshoot, bounds and settling | Test interaction, interruption and reduced motion |
| platform | Apple guideline checks with unknowns preserved | Verify device behavior and accessibility in the native renderer |
| prose | Reading and structure diagnostics | Ask a reader to complete the intended task |

## How this page uses the work

- The [cover](site/cover-plans.mjs) makes real local planning calls at build time, then records revisions. The page uses browser measurements for the current title. See [type measurement](../docs/typography-measurement.md).
- The [print collection](site/compose-prints.ts) compares two authored priorities in the live DOM. The MCP plan supplies spacing, headline ceiling, type direction and action colors. Each trial measures the poster, fits the text, applies the preferred layout, then projects a deficit across the artwork and two gaps if necessary. The browser checks the result again. The [test](test/prints.mjs) compares actual geometry with the MCP projection and verifies eight viewports in two engines. First layout means the same authored poster before fitting. It is not a control in the agent study.
- The ink demo solves a foreground role and rechecks the final encoded pair. See [color equations](../docs/color-equation-review.md).
- [Build](build.mjs) samples a damped response over 550ms into a CSS easing curve. Its parameters are art direction. [Motion analysis](../docs/energy-motion-review.md) also covers bounds. The [choice review](../docs/choice-effectiveness-review.md) explains how a dominant fixed term can conceal useful differences between alternatives.
- [Gap rhythm](src/relations.ts) reports repetition, ordered departures and local variation. Zero gaps have their own bin. High entropy or deliberate tension carries no automatic penalty.

## What earned its place

[Press Room](eval/press/README.md) measured usable action placement after revisions. [The new comparison](eval/direct/README.md) separates first-pass and revised results. These studies support testing the fold and checking rendered text. They leave artistic quality, generalization and token savings open. The specialist topics are available for targeted use. They have not each undergone a controlled design comparison.
