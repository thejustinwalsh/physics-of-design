---
name: design-theory
description: Plan responsive layout and color, then check measured reach on each screen with Design Theory MCP.
---

Use the local MCP client below. It returns one short result per call. Keep refs, avoid reading server code or raw receipts. The design is yours. Use the numbers where appropriate. No runtime imports.

1. Start with node dt.mjs plan '{"intent":"brief design direction","seed":"#d6ff38","column":275,"title":42,"gap":16,"min":44}' using your values. Defaults to dark and widths [360,820,1440]. For revisions reuse the last ref when available, e.g. node dt.mjs plan '{"ref":"dt:…","seed":"#ff715c","min":48}'. If no ref survives, make a fresh plan.
2. Run node dt.mjs explore '{"ref":"dt:…"}' for a flex layout handoff, optional change object overrides plan fields. Columns correspond to widths. Treat as a starting point. Keep your own visual identity.
3. After node browser.mjs first run node dt.mjs measure '{"ref":"dt:…","stage":"first"}'. Use the measurement ref for node dt.mjs refine '{"ref":"dt:…"}' on exceptions. For a precise fix add "cases":[{"id":"phone/atlas","controls":[{"id":"art","current":160,"min":90,"influence":1,"cost":1}]}] using actual dimensions. Higher cost protects a control. Reflow when insufficient. Check phone in particular. Contrast unknown means inspect the painted surface.
4. After final render repeat measure with stage final then node dt.mjs verify '{"ref":"dt:…"}' on its new ref. Report remaining issues. Save last ref in your response. Inspect only as needed via node dt.mjs inspect '{"ref":"dt:…","section":"failures"}' or section plan, palette, alternatives, rows, drawing or history. No need to paste large output.
