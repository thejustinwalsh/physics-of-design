---
name: design-theory
description: Plan responsive changes, fit live text, generate accessible color roles and validate measured outcomes with @design-theory/spatial.
---

Use the existing brief and real content. Ask only about missing constraints that change a decision. Prefer CSS for known breakpoints and static styles. For a narrow implementation, use the matching signature below. Read a specific declaration in node_modules/@design-theory/spatial/lib only if needed. Avoid directory inventories and unrelated modules.

Import named functions from @design-theory/spatial plus the indicated path.

- /layout and /debug — createLayout([{id,columns,rail?,gap?}]) returns a reusable resolver in preference order. Construct once. inspectLayout(resolve,usableWidth) returns {choice,shrinkBy,growBy,next}. choice?.id is the selected mode. A nonzero rail adds a gap. Null choice requires reflow. Check both sides of transitions. inspectBounds(frame,child) reads live rectangles. Read again after movement.
- /type — wait for the actual fonts, then fitText(block,{min,max,lines}) returns {size,fit} without changing the element. Apply the px size. Keep natural wrapping on failure. Recheck changed content and text scaling. React hooks useType and useWidth live in /react.
- /palette — solveRole(ink,paper,minimum) returns {hex,ratio,pass} for opaque sRGB hex. Apply only passing roles. Check actual backgrounds. For offline themes use design-theory theme "phrase or color" with --css, --dark or --high. Retain the original seed. Inspect unrecognized phrases and failing checks.
- /decisions — createDecisions({key:{depends:[...],choose:values=>scalar}}) per session. graph.run(inputs).values exposes resolved nodes. Depend on the smallest meaningful scalars including rule version. Recreate when rules change.
- /verify — createVerification(scenarios,checks)(revision,receipts).pass needs current, complete true readings. Duplicate ids throw. Fail closed on malformed evidence. Always measure again after a relevant change. Keep live evidence out of decision caches.

Test keyboard and continuous input, stable controls, focus and non-color cues, motion preferences and disposal in the target renderers. Label synthetic fixtures. A passing measurement cannot establish preference.
