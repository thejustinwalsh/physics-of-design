---
name: design-theory
description: Fit the first useful action on screen, audit color and measure responsive React layouts with the installed Design Theory SDK.
---

Start with the brief. Identify the first **complete usable action**, not just the hero or button. Design for the user's actual window height as well as width. Preserve expressiveness and content.

When the brief requires an action before scrolling, run the installed fold solver on the first real render and again after changes. Use the supplied browser measurements if present. For example, if the harness writes first/fold.json, run:

    node node_modules/@design-theory/spatial/lib/cli.js fold < first/fold.json

Input is {revision,observations:[{id,height,top,bottom,crossAxisFits,controls:[]}]}. Use viewport-relative row bounds at scroll origin, available height, and optional insetTop/insetBottom. Give each normal, long-copy and resized case a unique id. Use current source identity for revision. Wait for fonts. Check the actual screenshot for occlusion and verify the whole row is reachable.

Read slack in px. If negative, supply actual adjustable dimensions as controls [{id,current,min,influence,cost}]. Use influence 1 for artwork stacked above, 0 beside, or the count for repeated gaps. Higher positive cost protects a dimension. Choose meaningful minima. Solve again. Apply feasible values as responsive CSS. For reflow, move the action earlier, change flex direction or redistribute the graphic. Never clip content or shrink hit targets. Recheck the new measurements including changed text. A prediction cannot pass verification.

For static opaque text colors use solveRole(ink,paper,4.5) from @design-theory/spatial/palette at build time. Check returned hex and pass on each actual surface. For changing headlines use fitText from /type after font load when natural wrapping is insufficient. Keep stable controls during dragging, keyboard and reduced motion. Use CSS for fixed rules. No runtime dependency is required. Report measured changes and remaining failures. Avoid unrelated package exploration.
