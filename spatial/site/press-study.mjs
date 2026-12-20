import { readFile, writeFile, copyFile } from 'node:fs/promises';
import { compile, arms } from '../eval/press/build.mjs';
const load = async (name) =>
  JSON.parse(await readFile('eval/press/' + name + '.json'));
const number = (n) => n.toLocaleString('en-US');
export async function pressStudy() {
  const usage = await load('usage'),
    builders = await load('builder-observations');
  const engines = await Promise.all(['chromium', 'webkit'].map(load));
  const repair = await compile('cobalt', 'repair');
  const followup = (
    await Promise.all(['repair-chromium', 'repair-webkit'].map(load))
  ).flat();
  const verified = followup.filter(
    (r) =>
      r.hash === repair.hash &&
      r.cases.length === 10 &&
      r.cases.every(
        (c) => c.action && c.content && !c.overflow && c.minTarget >= 44,
      ) &&
      r.flow &&
      Object.values(r.flow).every(Boolean) &&
      !r.errors.length,
  );
  if (!verified.length) throw Error('Measure the follow-up before publication');
  const entries = [];
  for (const key of arms) {
    const r = usage[key],
      t = r.tokens;
    const scores = [[], []];
    for (const stage of ['first', 'final']) {
      const { hash } = await compile(key, stage);
      if (builders[key][stage].fold.revision !== hash)
        throw Error('Builder receipt mismatch');
      engines.forEach((engine, i) => {
        const run = engine.find((x) => x.key === key && x.stage === stage);
        if (
          !run ||
          run.hash !== hash ||
          run.errors.length ||
          !run.flow ||
          !Object.values(run.flow).every(Boolean) ||
          run.cases.length !== 10 ||
          run.cases.some(
            (c) =>
              !c.content ||
              c.minTarget < 44 ||
              c.overflow ||
              (c.id.endsWith('-long') && !c.reducedAtRest),
          )
        )
          throw Error('Review PRESS ROOM evidence');
        scores[i].push(run.cases.filter((c) => c.action).length);
      });
    }
    const base = 'press-' + key;
    await copyFile('eval/press/' + key + '.png', 'dist/' + base + '.png');
    const metrics = [
      ['Chrome', scores[0].join(' → ') + ' / 10'],
      ['WebKit', scores[1].join(' → ') + ' / 10'],
      ['Fold calls', r.foldCalls],
      ['Color pairs', r.colorPairs],
      ['Total tokens', number(t.total_tokens)],
      ['Cached input', number(t.cached_input_tokens)],
      ['Output', number(t.output_tokens)],
      ['Time', Math.round(r.elapsedSeconds) + ' s'],
    ];
    entries.push(
      '<article><a href="./' +
        base +
        '.html"><img width="390" height="844" loading="lazy" alt="Open ' +
        r.condition +
        ' booking screen" src="./' +
        base +
        '.png"><strong>' +
        r.condition +
        ' ↗</strong></a><dl>' +
        metrics
          .map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>')
          .join('') +
        '</dl><a href="./' +
        base +
        '-first.html">First draft ↗</a></article>',
    );
  }
  await writeFile(
    'dist/press-data.txt',
    JSON.stringify(
      {
        usage,
        builders,
        chrome: engines[0],
        webkit: engines[1],
        followup: verified,
      },
      null,
      2,
    ),
  );
  await copyFile('eval/press/brief.txt', 'dist/press-brief.txt');
  await copyFile('eval/press/tested-skill.md', 'dist/press-skill.txt');
  return (
    '<section class="signal-study" id="press"><small>Study 04 / Browser access</small><h2>Can I book a seat<br><em>without scrolling?</em></h2><p>Three independent Sol sessions built a two-ink print workshop. Each could inspect its work in Chrome, change the layout and measure again. Open a print to shift its ink plate and reserve a fictional seat.</p><p>Each arrow shows how often the complete 12:30 row fit with an actionable button, from first draft to final submission. Five new windows, two titles, ten tests per browser.</p><div class="lineup">' +
    entries.join('') +
    '</div><div class="reading"><h2>What changed?</h2><p>All three solved their six practice cases. Only the agent explicitly given the skill ran Design Theory. It tested five ink and paper pairs and ran four layout checks. Moving a caption below the list recovered 64 pixels on the phone. The optional SDK agent never opened the README. Each submission shipped without the SDK runtime.</p><p>The guided run had the strongest first draft on this measure. Its final result tied the optional run and used the most tokens, even after excluding cached input. All three handled dragging, keyboard input, booking and returning. One run per condition cannot establish a general advantage.</p><h2>Which print worked?</h2><p>A separate Sol reviewer saw shuffled phone and desktop images with no condition labels. It favored React alone for the cohesive illustration and controls, and the optional build for print texture and booking clarity. The guided version had bold type but separated the price from the booking panel on desktop. No human votes were collected.</p><h2>The short phone</h2><p>Every submission missed at 320 × 640 with longer copy. In the guided build the row ended 46 pixels below the screen. A separate follow-up uses measured block heights to move booking before the artwork only when needed. It passed all ten cases in ' +
    (verified.length === 2
      ? 'Chrome and WebKit'
      : 'Chrome. WebKit verification is pending for this revision') +
    '. This repair uses the SDK at runtime and is excluded from the comparison.</p><p><a href="./press-cobalt.html?long">Try long copy</a> · <a href="./press-cobalt-repair.html?long">Try the repair</a></p><p><a href="./press-brief.txt">Brief</a> · <a href="./press-skill.txt">Tested skill</a> · <a href="./press-data.txt">Measurements and usage</a> · <a href="https://github.com/thejustinwalsh/physics-of-design/tree/feat/spatial-sdk/spatial/eval/press">Source and method ↗</a></p></div></section>'
  );
}
