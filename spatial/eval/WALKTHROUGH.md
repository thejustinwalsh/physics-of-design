# Night Garden walkthrough

The homepage follows a field guide cover from the original brief to a color revision and a quiet edition. Start in the [cover planner](../site/cover-plans.mjs), [live decision rules](../site/cover.ts) or [React example](../site/Press.tsx).

## Who chooses what

The author supplies the briefs, seed colors, paper pairings, Newsreader face, layout alternatives, motion timings and target of two lines. The build runs the installed stdio protocol locally with a fresh server for each brief, using one temporary project. No model inference runs on the site. Each server reads the prior project state. The site bundles the resulting handoffs and references. Temporary project files are discarded.

| Brief | MCP work | Visible result |
| --- | --- | --- |
| Original | design_plan and design_explore search combinations of padding, gap and title size | Warm ink, a dark plum cover and tight type |
| Go violet | design_plan receives only a surface and a new seed. It restores the previous geometry in a new session. | The palette changes. The type and layout can stay. |
| Quiet edition | New type settings invalidate the layout. The planner searches again. | A wider setting, stacked flower and still petals |

The first search kept 120 of 125 candidates at the five requested widths. These counts describe a geometry filter. The browser separately measures the actual cover. It uses createDecisions to reuse independent choices. The layout rule tries a split with 215px of text, 180px of artwork and a 20px gap, then falls back to a stack. The type fitter tries real sizes for the rendered words and available width. The color solver checks the solid edition tag. Motion uses a CSS reveal with a reduced-motion override. The timings and placements are authored examples, and the layout count does not include motion alternatives.

The live checks cover line count and containment, the edition tag color pair, cover geometry and the computed petal animation duration. They do not measure contrast over every pixel of the flower or device frame rates. Save brief stores the visitor’s direction in local browser storage. It is independent of the project the build used. Restore applies the direction to the current window and measures again.

## Reproduce

Run the package build and preview. Run `node test/walkthrough.mjs` with Chrome installed and SITE set to the preview origin if it differs from the default. The test creates its own MCP sessions and matches their references to the site. It changes the palette, checks reuse, transitions between running and still states, saves a split layout, reloads at phone width, restores and expects a stack. A long unbroken title must fail the two-line target while retaining the text. It runs the three example directions and a split request across twelve widths. The complete `npm run verify` lane also exercises the font matrix, touch drags, keyboard input and disposal.
