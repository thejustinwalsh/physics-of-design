---
name: design-theory
description: Generate audited light and dark CSS themes, plan content-based layout changes, fit live text and check renderer evidence with @design-theory/spatial.
---

Use the existing brief and real content. Record the seed, text, fonts, modes, device constraints and intended contrast. Ask only for material missing direction. Start with CSS for fixed styles, known container thresholds and fluid bounds. Use the CLI for offline decisions. Only import runtime hooks for changing inputs.

- For a palette, run the installed design-theory theme "phrase or CSS color" and inspect source.method and failing checks. Generate again with --dark for dark surfaces and --high for a 7 to 1 text minimum. Use --css for plain variables. Preserve the seed separately from repaired roles. Test readable labels, offset focus, visible non-color cues, keyboard behavior and actual painted backgrounds.
- For layout, pipe JSON with options and widths to design-theory layout. Order options by preference. Check both sides of each boundary. Null means no mode fits. Change constraints or allow flow. Never freeze the previous viewport.
- For a changing plain text heading, use useType and useWidth from @design-theory/spatial/react. Measure after loading the actual fonts. Recheck changed words, enlargement, reduced motion and disposal in each renderer. Respect intentional wraps. Keep controls stationary through gestures.
- For dependent choices, instantiate createDecisions once per session. Supply scalar dependencies, including the source version if rules depend on it. Never reuse stale renderer evidence.
- To gate a build, pipe scenarios, checks, revision and receipts to design-theory verify. Require the current revision and complete true checks for each scenario. Record actual geometry from the browser, with provenance. Never invent readings.

See the package README for examples. A palette check covers declared opaque pairs. A model choice or a pass on a fixture is never proof of aesthetic quality.
