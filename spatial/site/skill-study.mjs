import { readFile, copyFile } from 'node:fs/promises';
const n = (value) =>
  value.toLocaleString('en-US', { maximumFractionDigits: 1 });
export async function skillStudy() {
  const file = 'eval/skill/benchmark.json';
  const { baseline, guided, rows, pairs, excluded, singleAttemptPairs } =
    JSON.parse(await readFile(file));
  if (
    pairs.length + excluded.length !== 9 ||
    !pairs.length ||
    rows.length !== pairs.length * 2 ||
    baseline.completed !== pairs.length ||
    guided.completed !== pairs.length
  )
    throw Error('Missing matched observations');
  const table = ['inspector', 'headline', 'release']
    .map((task, i) => {
      const title = [
        'Responsive inspector',
        'Changing headline',
        'Preview release',
      ][i];
      const entries = rows.filter((r) => r.name === task);
      const metrics = ['without_skill', 'with_skill']
        .map((arm, j) => {
          const runs = entries.filter((r) => r.arm === arm);
          if (!runs.length) return '<p>No completed pair.</p>';
          const sum = (key) => runs.reduce((s, r) => s + r[key], 0);
          const all = runs.filter((r) => r.passed === r.checks).length;
          return (
            '<div class="study-row"><span>' +
            (j ? 'With skill' : 'README') +
            '</span><strong>' +
            all +
            '/' +
            runs.length +
            '</strong><span>' +
            n(sum('passed')) +
            '/' +
            n(sum('checks')) +
            '</span><span>' +
            n(sum('total')) +
            '</span></div>'
          );
        })
        .join('');
      return (
        '<article><h3>' +
        title +
        '</h3><div class="study-row"><span>Guide</span><span>Tasks</span><span>Checks</span><span>Tokens</span></div>' +
        metrics +
        '</article>'
      );
    })
    .join('');
  const bars = [
    ['total', 'All reported tokens'],
    ['read', 'Cache reads'],
    ['input', 'Input outside cache'],
    ['output', 'Output tokens'],
    ['seconds', 'Elapsed seconds'],
  ]
    .map(
      ([key, label]) =>
        '<div class="metric"><strong>' +
        label +
        '</strong>' +
        [baseline, guided]
          .map(
            (d, i) =>
              '<div><span>' +
              (i ? 'With skill' : 'README') +
              '</span><div><i style="width:' +
              (100 * d[key]) / Math.max(1, baseline[key], guided[key]) +
              '%"></i></div><output>' +
              n(d[key]) +
              '</output></div>',
          )
          .join('') +
        '</div>',
    )
    .join('');
  const losses = excluded.flatMap((e) => e.unsuccessful ?? []);
  const lossNote = losses.length
    ? '<p>Outside these pairs, ' +
      n(losses.reduce((s, r) => s + r.attempts, 0)) +
      ' interrupted launches recorded ' +
      n(losses.reduce((s, r) => s + r.total, 0)) +
      ' tokens without a graded submission. That work is excluded from the comparison above. The download lists each omitted pair.</p>'
    : '';
  const lower = pairs.filter((p) => p.tokenDelta < 0).length;
  const better = pairs.filter((p) => p.passDelta > 0).length;
  const worse = pairs.filter((p) => p.passDelta < 0).length;
  await copyFile(file, 'dist/skill-results.txt');
  await copyFile('skills/design-theory/evals/evals.json', 'dist/tasks.txt');
  return (
    '<section id="skill" class="costs study"><div><small>Study 02 / Instructions</small><h2>What does a<br><em>skill add?</em></h2><p>We scheduled nine pairs across three coding agents and three briefs. We could grade both submissions in ' +
    pairs.length +
    ' pairs. Each started fresh with the same package and README. One run in each pair also received a request to read the skill. We observed that read in ' +
    guided.readSkill +
    ' of ' +
    pairs.length +
    ' matched guided runs.</p><p>The README group completed ' +
    baseline.allPassed +
    ' of ' +
    pairs.length +
    ' tasks without a miss. The guided group completed ' +
    guided.allPassed +
    '. The skill arm passed more checks in ' +
    better +
    ' pairs, fewer in ' +
    worse +
    ' and used fewer tokens in ' +
    lower +
    '.</p></div><div>' +
    bars +
    '</div></section><section class="reading breakdown"><h2>Where did it help?</h2><p>Each task counts once per agent. To pass, every check must hold in both Chrome and WebKit. Repeating a check in two browsers gives us two observations of the same code.</p>' +
    table +
    lossNote +
    '<h2>An unexpected device</h2><p>After reading the release submissions, we added a failed watch measurement beside three passing device receipts. The README submission approved the release. The guided one blocked it. The verification function had silently ignored unlisted devices. It now reports them and blocks release. This follow-up is separate from the original scores.</p>' +
    '<p>Both builders finished on the first launch in ' +
    singleAttemptPairs.length +
    ' pairs. Across matched tasks, the README group needed ' +
    baseline.attempts +
    ' launches and the guided group needed ' +
    guided.attempts +
    '. The totals include retries. We counted only reported steps, so interrupted generations can be undercounted.</p><p>We checked fractional widths, font readiness, the largest fitting title, actual contrast, repeated choices and stale evidence. The receipts record which SDK functions executed during grading.</p><p>Totals include context processed again on later tool calls. Cache reads are included once. Queueing and denied shell commands affect these runs. One submission per condition cannot settle the value of a skill, its automatic discovery or a designer’s preference.</p><p><a href="./tasks.txt">Three briefs</a> · <a href="./skill-results.txt">Matched measurements</a> · <a href="https://agentskills.io/skill-creation/evaluating-skills">Evaluation method ↗</a></p></section>'
  );
}
