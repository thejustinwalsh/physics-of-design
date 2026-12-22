import { keys, steps, compile, read } from '../eval/orbit/build.mjs';
import { copyFile, writeFile } from 'node:fs/promises';
const n = (v) => v.toLocaleString('en-US');
export async function orbitStudy() {
  const report = read('report'),
    stress = read('stress'),
    enlargement = read('enlargement'),
    review = read('review');
  const cards = [];
  for (const key of keys) {
    const result = report[key];
    for (const step of steps)
      for (const stage of ['first', 'final']) {
        const { hash } = await compile(key, step, stage);
        const r = read('runs/' + key + '/' + step + '/' + stage + '-check');
        const summary = result[step][stage];
        if (
          r.hash !== hash ||
          r.errors.length ||
          r.cases.length !== summary.count ||
          r.cases.filter((x) => x.pass).length !== summary.passed ||
          r.flows.filter((f) => f.pass).length !== summary.flows ||
          summary.passed !== summary.count ||
          summary.flows !== summary.flowCount
        )
          throw Error('Recheck ORBIT trial');
        if (
          step === 'revision' &&
          stage === 'final' &&
          (stress.records[key].hash !== hash || enlargement[key].hash !== hash)
        )
          throw Error('ORBIT stress checks stale');
      }
    await copyFile(
      'eval/orbit/runs/' + key + '/phone.png',
      'dist/orbit-' + key + '.png',
    );
    const prefix = './orbit-' + key;
    const data = [
      [
        'Extra stress',
        stress.records[key].cases.filter((x) => x.pass).length + ' / 30',
      ],
      ['Build', n(result.initial.usage.total_tokens)],
      ['Revision', n(result.revision.usage.total_tokens)],
      ['Total tokens', n(result.total)],
      ['Less cached', n(result.excludingCache)],
      ['MCP calls', result.initial.mcpCalls + result.revision.mcpCalls],
      [
        'Time',
        Math.round(result.initial.seconds + result.revision.seconds) + ' s',
      ],
    ];
    cards.push(
      '<article><a href="' +
        prefix +
        '-revision-final.html"><img width="430" height="932" loading="lazy" alt="Open ' +
        (key === 'io' ? 'Design Theory MCP + memory' : result.label) +
        ' Night Signal app" src="' +
        prefix +
        '.png"><strong>' +
        (key === 'io' ? 'Design Theory MCP + memory' : result.label) +
        ' ↗</strong></a><dl>' +
        data
          .map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>')
          .join('') +
        '</dl><a href="' +
        prefix +
        '-initial-final.html">Original app ↗</a></article>',
    );
  }
  await writeFile(
    'dist/orbit-results.txt',
    JSON.stringify({ report, stress, enlargement, review }, null, 2),
  );
  for (const f of ['brief', 'revision'])
    await copyFile('eval/orbit/' + f + '.txt', 'dist/orbit-' + f + '.txt');
  return (
    '<section class="signal-study" id="orbit"><small>Study 05 / UI SDK + MCP</small><h2>One night sky.<br><em>Four ways to read it.</em></h2><p>Four Sol agents built an astronomy app. Four fresh sessions inherited the code, changed the brand, lengthened the names and enlarged the controls. Open an app, search for Orion, save it and plan a session. All use the same UI SDK search behavior.</p><p>All four passed the original checks. The extra stress row counts usable screens in a later test with longer names, short windows and text up to 200%. Higher is better. All token counts include cached input except the row marked “Less cached”.</p><div class="lineup orbit-lineup">' +
    cards.join('') +
    '</div><div class="reading"><h2>Where the tie broke</h2><p>Across both drafts of every build and revision, all 440 screen checks and 40 interaction flows passed. The extra test found actions below the fold or partially covered. Impeccable kept 14 of 30 in view, the baseline 13, MCP 7 and MCP with memory 4. Scrolling was still allowed.</p><h2>What the tools did</h2><p>Both MCP builders searched layouts, chose color roles and checked browser receipts. The memory run resumed its original parameters. The new target size required another search. Memory had the lowest combined token count but a more expensive revision than the baseline. A harness timeout affected the first baseline and Impeccable sessions. Each condition started its revision from its own first build.</p><h2>A second pass in React</h2><p>We took the memory build’s artwork and rebuilt the interface in plain React. The hook tries three CSS arrangements against the available height and actual text. The main action stayed reachable in all 30 stress cases in Chrome. We made this repair by hand after the trial. The four original builds above retain their original scores.</p><p><a href="./night-signal.html">Open Night Signal ↗</a> · <a href="./night-signal.html?long">Long titles</a> · <a href="./night-signal-results.txt">Browser measurements</a></p><h2>Which would you take outside?</h2><p>A separate Sol reviewer judged 16 shuffled screenshots. It favored MCP without memory for task clarity and the baseline for visual craft. These are synthetic preferences. No human observers rated the work.</p><p><a href="./orbit-brief.txt">Brief</a> · <a href="./orbit-revision.txt">Change request</a> · <a href="./orbit-results.txt">Results and review</a> · <a href="https://github.com/thejustinwalsh/physics-of-design/tree/feat/spatial-sdk/spatial/eval/orbit">All drafts and method ↗</a></p></div></section>'
  );
}
