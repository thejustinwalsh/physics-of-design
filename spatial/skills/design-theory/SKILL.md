---
name: design-theory
description: Fit the first useful action on screen, audit color and measure responsive web layouts with the installed Design Theory SDK.
---

Start with the brief. Identify the first **complete usable action**, not just the hero or button. Design for the user's actual window height as well as width. Preserve expressiveness and content.

When the Design Theory MCP server is connected, start with design_plan using intent and seed. Supply only relevant changes on a saved ref. Run design_explore for layout proposals. A handoff uses ordered widths and column counts, padding, gap and title size in CSS px. Keep the art direction. A null handoff calls for different constraints.

Use the existing stack. Core math and generated CSS are framework-independent. In React DOM use useArrangement from /react for live reflow only when needed. Mark the primary data-action and any fixed data-bottom-bar. Supply authored modes in preference order and a changing task identity. For measured alternatives, call design_explore with ref and arrangements (id, height, top, bottom, crossAxisFits, overflow in px, minTarget in px, clear from hit tests). Render each mode separately first. A null choice needs reflow or scrolling. UI SDK is optional.

Capture first and final renders through the project browser adapter. If design_measure advertises automatic capture, skip the separate browser command. Use design_measure with the plan or layout ref and stage. Inspect exceptions only. Use design_refine with a measurement ref and adjustable cases for geometric failures, then render again. Run design_verify on the latest measurement ref. For detail request one design_inspect section by ref. A five-case vertical diagram is available at design://drawing/{hash}/0 using the part after dt:. Preserve the final ref for revisions. Avoid pasting screenshots or receipts that add no evidence. Skip redundant CLI checks.

Without MCP, when the brief requires an action before scrolling, run the installed fold solver on the first real render and again after changes. Use the supplied browser measurements if present. For example, if the harness writes first/fold.json, run:

    node node_modules/@design-theory/spatial/lib/cli.js fold < first/fold.json

Input is {revision,observations:[{id,height,top,bottom,crossAxisFits,controls:[]}]}. Use viewport-relative row bounds at scroll origin, available height, and optional insetTop/insetBottom. Give each normal, long-copy and resized case a unique id. Use current source identity for revision. Wait for fonts. Check the actual screenshot for occlusion and verify the whole row is reachable.

Read slack in px. If negative, supply actual adjustable dimensions as controls [{id,current,min,influence,cost}]. Use influence 1 for artwork stacked above, 0 beside, or the count for repeated gaps. Higher positive cost protects a dimension. Choose meaningful minima. Solve again. Apply feasible values as responsive CSS. For reflow, move the action earlier, change flex direction or redistribute the graphic. Never clip content or shrink hit targets. Recheck the new measurements including changed text. A prediction cannot pass verification.

For static opaque text colors use solveRole(ink,paper,4.5) from @design-theory/spatial/palette at build time. Check returned hex and pass on each actual surface. For changing headlines use fitText from /type after font load when natural wrapping is insufficient. Keep stable controls during dragging, keyboard and reduced motion. Use CSS for fixed rules. No runtime dependency is required. Report measured changes and remaining failures. Avoid unrelated package exploration.

Before declaring completion, include a landscape window, long content at 150% and 200% text, and the full task flow. Test the shortest supported height per layout. Use observeAction from /ui-sdk for UI SDK form probes and partial button obstruction. A fixed navigation bar can cover the bottom of a control with positive slack. If a screen cannot fit, preserve scrolling and disclose the exception.

Probe the shortest supported window with your longest title, both sides of layout boundaries and a landscape tablet. When a taller screen passes, also test one line-height below the measured cutoff. For a vertical flex stack, planStack({start,preceding,gap,target}) from /layout compares the original and action-first orders. Use document offsets for start, measured height for preceding and row bounds relative to its own block for target. Keep reading and focus order together. If both orders fail, allow scrolling and report it. In the live DOM, use measureFold(row,{id,controls:[]},button) from /layout to check clipping, scroll origin and center hits. Retain the final receipt. Inspect full images only for visual judgment and failures.

For a theme, run design-theory theme "seed" with --dark or --high when appropriate. Check source.method, failing checks and painted backgrounds before exporting --css. For width-only layout decisions use design-theory layout with options and widths. Null means reflow. For repeated decisions reuse createDecisions with explicit dependencies. For release checks run design-theory verify with scenarios, checks, revision and receipts. Reject stale results.
