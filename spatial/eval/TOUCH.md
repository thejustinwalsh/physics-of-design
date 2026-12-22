# Touch input on the botanical controls

The shared Range uses @ui-sdk/react/slider 0.1.0-beta.26. Its control takes pointer capture and follows one pointer. A press whose target is inside the thumb preserves the grab offset. A track press moves directly to that position.

On a54a425, starting 17 CSS pixels to the right and 16 below the center of the 17px Bloom thumb changed 40% to 45% before motion. The numeric value jumped in both runs. The decorated sliders also had tick marks overlapping the bottom four pixels of the drag area. A finger starting 22px below center on Frame width hit the decoration and moved the page 208px in one trace.

The control and the thumb now have a 48px touch height. The thumb’s transparent 48px square belongs to the thumb, so near misses preserve the offset. The ticks cannot receive input. UI SDK continues to own capture, cancellation, keyboard adjustment and the underlying range input. Native range controls on the theory and proof pages have separate styling.

## Regression coverage

Run `node test/touch.mjs` with Chrome and the built preview running. Set SITE to override the preview URL. The test sends browser touch input through the Chrome DevTools Protocol, including direction changes and up to 90px of vertical travel outside the rail. It checks values, thumb placement, pointer capture and release, geometry, cancellation and immediate reuse, keyboard steps, the flower transform, scrolling outside the slider and removal during a drag. The four controls run at 390, 768 and 320 CSS pixels with reduced motion on the last pass. The log is written to .local/touch.json. The earlier site test used a mouse and checked geometry and keyboard behavior.

## Cost of moving the flower

The new code updates the transforms of three SVG groups directly. The previous code changed a CSS variable inherited throughout the flower. Two runs per build in Chrome on the same Mac used a 390 × 800 mobile viewport, device scale 2 and reduced motion. After setting the thumb to 10%, we sent 40 touch moves to 90% and back to 10%. The order was original, revised, revised, original. Each recorded 81 style recalculations and 40 layouts.

| Build | Total style recalculation per drag | Main thread task time per drag |
| --- | --- | --- |
| a54a425 | 147.43ms, 131.34ms | 307.60ms, 280.33ms |
| Revised | 7.98ms, 7.89ms | 168.04ms, 148.86ms |

These are deltas from Chrome Performance.getMetrics. Touch emulation exercises browser input routing. Physical iOS touch latency and Safari frame rates remain unmeasured.
