# From a spacing request to browser measurements

The request was “Editable tight typography on warm paper, violet, scarlet.” The original MCP run on abfe233 produced a 56px title and a 20px layout gap. Nothing in that handoff specified how to set the type. The same request now produces −0.0389em tracking, 0.975 line height and 12px of space before the paragraph while preserving the 20px layout gap. Each search considered 125 arrangements and kept 75. See the [paired handoffs and browser readings](./typography.json).

## What changes when the brief changes

The CLI, MCP and React adapter use [the same calculation](../src/rhythm.ts). The size and weight target comes from the [research factors](../../src/factors.ts). We use log₂(title/body) to modulate the heading gap and log₂(measure/62) to adjust body leading. The tight and spacious offsets are tuning choices. Exact values override them. Palette changes can reuse a layout, and changing density forces a new search. The search estimates minimum heading room. The browser tests the real words at each candidate size.

On the cover, the art direction pins Newsreader Italic at weight 430, a 16px paragraph and a 38ch maximum measure. In Chrome at 390 × 900, “Wildflowers of the Northern Hemisphere” occupied two lines in every direction.

| Direction | Heading | Tracking | Heading leading | Gap |
| --- | ---: | ---: | ---: | ---: |
| Tight | 38px | −0.0313em | 0.975 | 12px |
| Balanced | 36px | −0.0064em | 1.04 | 15px |
| Spacious | 34px | +0.0186em | 1.105 | 19px |

## Reproduce

Build the package and start the preview. In a second terminal run `node test/press-type.mjs` with Chrome installed. Set SITE if the server uses a different port. The [test](../test/press-type.mjs) runs all three directions with two names and 72 consecutive W characters at seven widths from 320 to 2000px. The row identifier combines width and zero-based title index. The cover can exceed two lines at the minimum size to preserve content. The local file `.local/press-type.json` includes full measurements.

The browser reads the rendered text blocks, viewport overflow and setup link. The MCP server checks those measurements against each plan and rejects a deliberately changed line height. Separate checks cover keyboard input, switching ink and exporting CSS. These are engineering tests. The original agent comparisons remain in [the evaluation records](./orbit). No model selected the tuning values or graded these covers.
