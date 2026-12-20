# Design Theory · Spatial SDK

Independent UI SDK companion. Compose the headless functions in React or use the framework-free exports. There is no service, model or global stylesheet. Use the included archive with npm install ./design-theory-spatial-0.1.0.tgz and @ui-sdk/react and @ui-sdk/core 0.1.0-beta.26. React 19.2 or compatible required for hooks.

## Build-time workflow for agents

The CLI generates decisions on the developer machine. Run it after installing the tarball. Plain exported variables require no browser library. Load the included skills/design-theory/SKILL.md for the workflow.

```sh
npx design-theory theme "Poppy meadow" --css > theme.css
npx design-theory theme "oklch(65% .18 310)" --dark --high > audit.json
echo '{"options":[{"id":"pair","columns":[126,126],"gap":12},{"id":"stack","columns":[0]}],"widths":[263,264]}' | npx design-theory layout
echo '{"scenarios":["phone"],"checks":["fits"],"revision":"r2","receipts":[]}' | npx design-theory verify
```

The last command intentionally exits 1 because evidence is missing. Invalid requests exit 2. For changing inputs, the runtime entry points below are available independently.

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

## B · Type

```tsx
import {useType} from '@design-theory/spatial/react'
import {useRef} from 'react'
function Heading({text}:{text:string}){
 const ref = useRef<HTMLHeadingElement>(null)
 const fit = useType(ref,text,{min:18,max:64,lines:2})
 return <h2 ref={ref} style={{fontSize:fit?.size,overflowWrap:'anywhere'}}>{text}</h2>
}
```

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
