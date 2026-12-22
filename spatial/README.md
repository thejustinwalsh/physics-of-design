# Design Theory · Spatial SDK

Use Design Theory in an existing React app, a different web framework or a build script. Install the downloaded archive with `npm install ./design-theory-spatial-0.1.0.tgz`. The core and CLI work without React or UI SDK. Generated CSS needs no client library. Browser measurement requires a DOM. Pure calculations can take measurements from other renderers, including React Native, which needs its own measurement adapter.

### Default agent setup

Design Theory is the toolkit. MCP connects an agent to its six tools. Memory saves named decisions locally. The “MCP + memory” trial used an earlier version of this workflow.

For Codex run `npx design-theory init` once from the project containing the installed package. It adds the MCP server to .codex/config.toml, a routing rule to AGENTS.md and the skill to .agents/skills/design-theory. It preserves existing instructions and stops on conflicting entries. No global settings change. Open a new Codex session in the trusted project. Run `npx design-theory doctor` to check the files and `codex mcp get design-theory` to check client discovery. Neither check proves model adoption. Look for a real design_plan call in the session.

Ask for the design in ordinary language. For example, “Build a responsive museum ticket page with a warm red accent and a clear booking action.” Later ask “Keep the ticket layout and change the accent to violet.” The project instructions direct the agent to reopen the same surface. Other MCP clients can use the stdio command below and the packaged skill. For SDK-only use, skip init.

### Plain React

Use React 19.2 for the optional hooks. This example keeps the same button mounted across reflows. Define each arrangement in your own CSS. For example, use a flex row for wide and a column for stacked.

```tsx
import { useRef } from 'react'
import { useArrangement } from '@design-theory/spatial/react'

function Task({ title, save }: { title: string, save: () => void }) {
  const ref = useRef<HTMLElement>(null)
  useArrangement(ref, title, ['wide', 'stacked'], 48)
  return <section ref={ref}>
    <h1 data-measure>{title}</h1>
    <button data-action onClick={save}>Save</button>
  </section>
}
```

The hook sets data-arrangement to the first measured fit. Style [data-arrangement="wide"] and [data-arrangement="stacked"] on the section. Allow scrolling, set a minimum target size in CSS and avoid transitions on measured dimensions. Mark a fixed bottom bar inside the root with data-bottom-bar. Change the identity argument when content or task changes. Use data-reach to distinguish fit at scroll origin, projected while scrolled, disabled for an inactive action, and scroll when no fit was found. Test the final task in a browser, including keyboard input and zoom.

For other frameworks, pass one observation per rendered arrangement in preference order to chooseArrangement from /layout. Include id, height, top, bottom, crossAxisFits, overflow in px, smallest control dimension as minTarget and clear from action hit tests. Pass the minimum allowed target as the second argument. The MCP design_explore tool accepts the same arrangements with a plan ref. A null choice calls for reflow or scrolling.

Only the optional /ui-sdk input probe uses @ui-sdk/react and @ui-sdk/core (tested with 0.1.0-beta.26).

## Build-time workflow for agents

The CLI generates decisions on the developer machine. Run it after installing the tarball. Plain exported variables require no browser library. Load the included skills/design-theory/SKILL.md for the workflow.

```sh
npx design-theory theme "Poppy meadow" --css > theme.css
npx design-theory theme "oklch(65% .18 310)" --dark --high > audit.json
echo '{"options":[{"id":"pair","columns":[126,126],"gap":12},{"id":"stack","columns":[0]}],"widths":[263,264]}' | npx design-theory layout
echo '{"scenarios":["phone"],"checks":["fits"],"revision":"r2","receipts":[]}' | npx design-theory verify
```

The last command intentionally exits 1 because evidence is missing. Invalid requests exit 2. For changing inputs, the runtime entry points below are available independently.

## Compact MCP workflow

After installing the archive, start the stdio server from the app directory. Connect a local MCP client with command node and argument node_modules/@design-theory/spatial/lib/mcp.js. The installed binary is design-theory-mcp. No account or model required. The server offers six tools and a guide at design://guide. Only load details for the current task.

```sh
export DT_BROWSER='{"sources":["App.tsx","data.json"],"required":["phone/atlas"],"search":["phone/atlas"]}'
npx design-theory-mcp
```

The server stores local decisions under .design-theory in the project on first use. Set DT_STORE to a private directory for a custom location or :memory: for a disposable session. The store includes design intent and geometry. Keep it out of version control. Omit DT_BROWSER if you only need planning. The host chooses trusted paths. Tools cannot select a URL, script or command. To enable one-call capture, set DT_CAPTURE to a trusted local Node runner such as browser.mjs. The server will execute that file with one stage argument on each design_measure request. Use only with reviewed project code.

1. Start design_plan with a stable surface slug, intent and seed. Reopen by surface and only changed values. Use fresh with a full brief for a deliberate reset. Supply a ref instead of surface to use an exact result. Unnamed calls require an explicit ref for reuse. Named memory tracks the latest plan or exploration. It never restores a verification pass. Optional mode, widths, minimum column width (column), heading size (title), gap and target size (min) are editable. A ref and changed fields resume a prior brief.
2. If a handoff was restored, use it directly. Otherwise call design_explore with ref and optional change. It enumerates padding, gaps, heading sizes and feasible one-to-three-column flex layouts, ordered by proximity to the supplied preferences. It uses a four-em heading allowance as a heuristic. Verify actual line breaks. A null handoff means no candidate met these constraints.
3. The plan reports browser support. For external, use independent browser checks and disclose that MCP verification is unavailable. For receipts or capture, your browser runner writes first/metrics.json and final/metrics.json. Pass ref and stage to design_measure. The server consumes those observations. Without DT_CAPTURE it reads existing files. With DT_CAPTURE it requires a fresh file and unchanged sources. Save each returned reference.
4. For a failing measurement use design_refine with ref and optional cases. Each case supplies id and controls as in the fold solver below. For a new decision use change instead. Re-render before checking again.
5. Call design_verify with the current measurement ref. Missing, duplicate, unexpected or stale cases, incomplete checks and unknown primary contrast cannot pass. Checks cover measured fit, reach, minimum target, horizontal overflow, declared UI probes and primary foreground/background at 4.5 to 1.
6. Use design_inspect with ref and section plan, alternatives, palette, failures, rows, drawing or history. Use offset and limit for detail. An SVG of five vertical spans is available at design://drawing/{hash}/0 using the reference without its dt: prefix.

### UI SDK browser adapter

Create the UI SDK agent before rendering. Limit it to safe test actions. In the browser harness, observeAction uses the mounted controls and a UI SDK input probe. It restores the previous value after checking the rendered effect. Use a synchronous controlled input or wait for app readiness. Also test real keyboard and pointer events. This example assumes the expected result has a stable test id.

```ts
import { createAgent } from '@ui-sdk/react/agent'
import { observeAction } from '@design-theory/spatial/ui-sdk'

const agent = createAgent({
  allow: step => step.label === 'Search sky' && step.action === 'setValue'
})
// Mount the app here, then open its atlas at scroll origin.
const row = await observeAction({
  id: 'phone/atlas', row: resultRow, action: openButton,
  targets: [searchField, openButton],
  probe: {
    agent, label: 'Search sky', value: 'Orion',
    expect: () => Boolean(document.querySelector('[data-testid="pick-b"]'))
  }
})
```

Write JSON with revision, min and rows containing those observations. The revision is the lowercase SHA-256 of the source bytes concatenated in DT_BROWSER.sources order. Include every input that affects rendering. Case ids must match the configured matrix exactly. A receipt is a trusted local runner's report. It cannot attest to an untrusted producer or prove aesthetic quality. Gradients and transparent action backgrounds require further checks. See the [ORBIT runner and measured trial](https://github.com/thejustinwalsh/physics-of-design/tree/feat/spatial-sdk/spatial/eval/orbit).

## Theme generator

```ts
import { createTheme, themeCSS, auditTheme } from '@design-theory/spatial/theme'
const light = createTheme('Poppy meadow')
const dark = createTheme('Poppy meadow', {mode:'dark', contrast:7})
const css = themeCSS(light) + themeCSS(dark, '[data-theme="dark"]')
const edited = auditTheme({...light.tokens, action:'#ca3719'})
```

CSS colors are mapped to opaque sRGB. Phrases use a small local word dictionary for primary and secondary hues. Unknown phrases use a deterministic hash. Set harmony to analogous, complementary or triadic to override the second hue. Chroma accepts a multiplier from 0 to 2. The search compares rounded sRGB candidates using OKLab distance. Keep text and muted on canvas or surface. Use onAction on action and hover. Use an offset focus ring so its adjacent color is the surface or canvas. A theme is a set of variables. Apply them to CSS properties and verify the actual rendering. Inspect theme.before, checks and corrections. Audit values are scoped to the declared pairs and exclude alpha, imagery and gradients.

## A · Layout

```ts
import {createLayout} from '@design-theory/spatial/layout'
const plan = createLayout([
  {id:'split',columns:[260,220],gap:16},
  {id:'stack',columns:[220]}
])
const split = plan(500).choice?.id === 'split'
```

Pass the usable content width. Author the minimum column sizes in preference order. A nonzero rail consumes one extra gap. Handle a null choice with reflow or scrolling. The React hook useWidth(ref) from @design-theory/spatial/react returns the observed content width, initially zero. projectFlowGap from the same layout entry projects spacing against measured regions with fixed wrapping.

### Keep the first action in reach

Use measureFold(row, {id:'phone', controls:[]}, button) from /layout at scroll origin after fonts settle. It reads the union of the row and nested button, viewport offsets and clipping ancestors, then checks the button center. Hidden or detached inputs return null. Measure again after copy, size or topology changes. A center hit cannot establish accessibility or detect every overlay.

For offline planning, pipe the same observation shape to the CLI. Use one revision per measured source. The process returns a report even when a layout needs reflow. Inspect pass and each result.

```sh
echo '{"revision":"r1","observations":[{"id":"phone","height":640,"top":600,"bottom":670,"crossAxisFits":true,"controls":[{"id":"art","current":200,"min":100,"influence":1},{"id":"gap","current":24,"min":8,"influence":2,"cost":2}]}]}' | npx design-theory fold
```

The usable end is height minus insetBottom. Slack equals that end minus the target bottom. A deficit of 30 px above can be recovered by reducing art by 10 px and each of two gaps by 10 px. projectFold minimizes the sum of cost times squared reductions subject to the measured deficit and each control’s lower bound. Unsaturated reductions are proportional to influence divided by cost. A dimension beside the action has zero vertical influence. Costs express author preferences. They are not learned constants.

A negative top margin relative to insetTop, cross-axis failure, a target taller than its frame or insufficient capacity requires changing layout. Keep the hit area intact. For nonlinear cases like a new line break, render a different arrangement and measure it separately. inspectFolds reports pass only for input measurements that already fit. Projected values are suggestions, never a pass. The CLI receives geometry only, so callers must check hit testing and clipping in their renderer.

For a vertical flex stack, planStack({start, preceding, gap, target}) compares the original order with placing the action block first. Supply the stack’s document offset, previous block height, fixed gap and target observation relative to its own block. Preserve DOM and keyboard order together. A reflow result means neither unmodified order works. Always measure the result. See the [workshop example](https://github.com/thejustinwalsh/physics-of-design/tree/feat/spatial-sdk/spatial/eval/press).

## B · Type

```tsx
import { useType } from '@design-theory/spatial/react'
import { typeStyles } from '@design-theory/spatial/type'
import { useRef } from 'react'

function Story({ title, text }: { title: string, text: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const fit = useType(ref, title, {
    min: 18, max: 72, lines: 2,
    rhythm: { density: 'spacious', weight: 550 }
  })
  const css = fit?.rhythm && typeStyles(fit.rhythm)
  return <section style={{ display: 'flex', flexDirection: 'column', ...css?.group }}>
    <h2 ref={ref} style={{ margin: 0, overflowWrap: 'anywhere', ...css?.title }}>{title}</h2>
    <p style={{ margin: 0, ...css?.body }}>{text}</p>
  </section>
}
```

Send `{"title":56,"type":{"density":"tight"}}` to `design-theory type` on stdin or set `type` on `design_plan`. The default is balanced. Choose spacious for looser tracking, more leading, shorter lines and a larger heading gap. Explicit values win. Use px for title, body and gap, em for trackingEm and bodyTrackingEm, ratios for leading and bodyLeading, ch for measureCh. Set type to {} to clear overrides on a revision.

`typeRhythm(title, options, lines)` uses size, weight and the log ratio of title to body. The direction offsets are editable heuristics. Apply `typeStyles(handoff.type)` for a planned size. For responsive fits pass the original options as rhythm so the hook recalculates spacing for every candidate. Set maxHeight in px to constrain the heading. Use typographyCSS for static output. Supply fonts in the app.

To verify adjacent heading and paragraph siblings, include case IDs in both DT_BROWSER.required and DT_BROWSER.typography. After fonts settle attach `readTypography(heading, paragraph)` as row.type. Checks cover tracking, leading, gap, heading weight, body size and clipping at the rendered title size. Check line targets and prose width in the application.

Use a block with an independent width and plain horizontal text. Use relative tracking. Pass a fourth identity string when externally changing font settings. Keep natural wrapping when fit is false. fitText(element,options) in /type reads a temporary DOM probe. createType(options)(width,size=>({lines,width})) accepts your renderer. Recheck actual output after font load.

## C · Diagnostics

inspectLayout(plan,width) from /debug returns shrinkBy (slack until losing this mode), growBy (distance to the next preferred mode), next and alternatives. inspectBounds(frame,child) reads live border boxes in viewport pixels, returning null for unavailable elements. Sample again after movement.

## D · Color

```ts
import {solveRole, contrastRatio, swatch} from '@design-theory/spatial/palette'
const ink = solveRole('#fa7243','#fff',4.5)
if(ink.pass) console.log(ink.hex,ink.ratio)
```

Opaque sRGB hex only. swatch(lightness,chroma,hueDegrees) maps OKLCH to sRGB by reducing chroma. solveRole searches lightness in both directions, rechecks rounded values and reports impossible requests. Check each role on its actual background.

## E · Replay

```ts
import {createDecisions} from '@design-theory/spatial/decisions'
const graph=createDecisions({
  mode:{depends:['width'],choose:({width})=>Number(width)<500?'stack':'split'}
})
graph.run({width:600})
graph.run({width:600}) // reused includes mode
```

Supply scalar inputs, explicit dependencies and pure functions. One path per instance, reset with clear(). Recreate the graph when rules change.

## F · Evidence

```ts
import {createVerification} from '@design-theory/spatial/verify'
const check=createVerification(['phone'],['fits'])
check('r2',[{id:'phone',revision:'r2',checks:{fits:true}}])
```

Provide your own renderer readings and revision identity. Missing, stale, unknown and failed readings block a pass. Every scenario ID must be declared. Extra receipts block release and appear in unexpected. Duplicate IDs throw. To check a subset, filter receipts explicitly first. This gate does not measure by itself.

## Motion

observeGrowth(element,progress=>{}, {once:true}) from /motion returns a cleanup function. The React hook useGrowth(ref,once=true) writes --growth between zero and one. Reduced motion immediately resolves to one. Disable CSS animation separately with prefers-reduced-motion.

## Development

Run npm ci, npm run check, npm test, npm run build and npm run preview. The standalone site adapts Vercel Labs UI SDK documentation examples. See site/NOTICE.txt. This library is independent of Vercel.

### Direct calculations in MCP

The agent chooses the design. Six tools plan, explore, measure, refine, verify and inspect. The server needs no inference process or weights. It loads the original research equations on demand in Node. The browser package and generated styles stay independent.

Run `design_plan` with intent, mode and seed. Supply viewport widths in `widths`. Set `column` only for a hard minimum column width. The default `min` control target is 44 CSS px. Batch calculations with `design_explore` using the plan ref.

```json
{
  "ref": "<plan ref>",
  "change": { "type": { "density": "tight" } },
  "pairs": [{ "fg": "#98745a", "bg": "#f7f3ea", "min": 4.5 }],
  "space": [{ "width": 360, "height": 740, "before": 328, "action": 56, "after": 24 }],
  "cadence": { "gaps": [8, 16, 8, 16, 8, 32], "period": 2 }
}
```

This leaves 332 px for art and reports the departure at index 5. The first period defines the expected sequence. Entropy describes the observed quarter-octave bins. No aesthetic penalty follows. A single calculation without a plan change returns the calculation directly. In a batch the keys identify each result. Measured arrangements must describe the same task and viewport. With cases and change together, `design_refine` returns a projection against the original receipt and a separate unverified next plan. A reflow proposal reports the remaining shortfall after exhausting editable spacing.

For specialized calculations, send only ref and `math`. First request `{"topic":"crop"}` for its input schema. Then add `input` to that object. Pass `{"receipt":"pod:1","pointer":"/candidates/0/objectPosition"}` as math to read a single value. These references last only in the current server session. Keep the project plan ref separately. The [research map](https://github.com/thejustinwalsh/physics-of-design/blob/feat/spatial-sdk/spatial/RESEARCH.md) covers each topic.

In a checkout build with `npm ci && npm run build` from spatial. For optional text measurement set `DT_FIT` to the absolute path of `spatial/fit-host.mjs` in the trusted MCP host with Chrome installed. Call `design_explore` with ref and `fit` alone. For example, use `{"text":"Night Garden","face":"News","widths":[280,600],"min":20,"max":96,"lines":2,"maxHeight":150}`. News is italic Newsreader and Geist is the sans. These reference fonts cover the local specimens. Use your own renderer and loaded fonts for production. The host returns the font hash, Chrome version, selected sizes and nearest rejected samples. Null size means no size passed. Run the actual browser checks after applying the values.
