import { readFile, copyFile, writeFile } from 'node:fs/promises';
import { signal } from '../eval/sol/build.mjs';
const load = async (name) =>
  JSON.parse(await readFile('eval/sol/' + name + '.json', 'utf8'));
const n = (x) => x.toLocaleString('en-US');
export async function signalStudy() {
  const hashes = await signal();
  const usage = await load('usage'),
    chrome = await load('chrome'),
    webkit = await load('webkit');
  const entries = [];
  for (const [key, r] of Object.entries(usage)) {
    const runs = [chrome, webkit].map((results) =>
      results.find((x) => x.key === key),
    );
    if (
      runs.some(
        (x) =>
          x.hash !== hashes[key] ||
          x.errors.length ||
          x.checks.length !== 38 ||
          !x.checks.every((c) => c.pass),
      )
    )
      throw Error('Recheck SIGNAL evidence before publishing');
    await copyFile('eval/sol/' + key + '.png', 'dist/signal-' + key + '.png');
    const tokens = r.tokens;
    const counts = ['390', '768', '1440'].map(
      (w) => runs[0].geometry.find((g) => g.name === w).visibleRows,
    );
    entries.push(
      '<article><a href="./signal-' +
        key +
        '.html"><img width="390" height="880" loading="lazy" alt="Open ' +
        r.condition +
        ' festival schedule" src="./signal-' +
        key +
        '.png"><strong>' +
        r.condition +
        ' ↗</strong></a><dl>' +
        [
          ['Total tokens', n(tokens.total_tokens)],
          ['Cached input', n(tokens.cached_input_tokens)],
          ['Output', n(tokens.output_tokens)],
          ['Time', Math.round(r.elapsedSeconds) + ' s'],
          ['Tool calls', r.calls],
          ['Rows in view', counts.join(' / ')],
        ]
          .map(
            ([label, val]) =>
              '<div><dt>' + label + '</dt><dd>' + val + '</dd></div>',
          )
          .join('') +
        '</dl></article>',
    );
  }
  await writeFile(
    'dist/signal-data.txt',
    JSON.stringify({ usage, chrome, webkit }, null, 2),
  );
  await copyFile('eval/sol/brief.txt', 'dist/signal-brief.txt');
  return (
    '<section class="signal-study" id="signal"><small>Study 03 / Composition</small><h2>One night in Detroit.<br><em>Three running orders.</em></h2><p>Three fresh sessions of the same coding model designed a festival timetable. Each received the same brief, fonts and eight fictional performances. Open a schedule to change artists, build a shortlist or find a set.</p><div class="lineup">' +
    entries.join('') +
    '</div><p>Rows in view counts fully visible sets before scrolling in Chrome at 390 × 880, 768 × 980 and 1440 × 980. Token totals include cached input. Each builder submitted once.</p><div class="reading"><h2>What actually ran?</h2><p>Only the revised skill led to SDK use. That agent called the color solver in two development commands. The README agent read the docs and used ordinary CSS. All three shipped without the companion runtime.</p><p>Every build passed 38 checks in each of Chrome and WebKit. On the phone, the first React-only row ended 40 pixels below the screen. The other two designs fit one complete row. With a much longer artist name, none did. The functional checks missed a meaningful difference in how quickly an attendee could act.</p><h2>Which would you use?</h2><p>A separate AI reviewer saw shuffled screenshots without condition labels. It preferred the bright green sleeve and wider search field on mobile, then the orange waveform and outlined save controls on desktop. It ranked the revised skill second on mobile and third on desktop. No people voted.</p><p>The revised instructions used 109% more total tokens than the README run. After excluding cached reads the gap was 20%. With one build per condition, we cannot attribute the difference to the instructions alone.</p><p><a href="./signal-brief.txt">Original brief</a> · <a href="./signal-data.txt">Measurements and usage</a></p></div></section>'
  );
}
