import { orbitStudy } from './orbit-study.mjs';
import { pressStudy } from './press-study.mjs';
import { signalStudy } from './signal-study.mjs';
import { skillStudy } from './skill-study.mjs';
import { readFile, writeFile, copyFile } from 'node:fs/promises';
import katex from 'katex';
const tex = (formula) =>
  katex.renderToString(formula, {
    displayMode: true,
    throwOnError: true,
    trust: false,
  });
const equation = (id, text) =>
  '<div class="equation">' + tex(text) + '<small>(' + id + ')</small></div>';
const link = (href, caption) =>
  '<a class="next" href="./' + href + '.html">' + caption + ' ↗</a>';
const source =
  'https://github.com/thejustinwalsh/physics-of-design/tree/feat/spatial-sdk/spatial';
const nav = [
  ['theory', 'Theory'],
  ['evidence', 'Evidence'],
  ['guide', 'Guide'],
  ['docs', 'API'],
];
const header = (key) =>
  '<header class="library-head"><a class="logo" href="./">Design <b>Theory</b></a><nav>' +
  nav
    .map(
      ([url, label]) =>
        '<a ' +
        (key === url ? 'aria-current="page"' : '') +
        ' href="./' +
        url +
        '.html">' +
        label +
        '</a>',
    )
    .join('') +
  '</nav></header>';
const intro = (issue, title, text) =>
  '<div class="chapter"><small>' +
  issue +
  '</small><h1>' +
  title +
  '</h1><p>' +
  text +
  '</p></div>';
const control = (id, label, min, max, value, step = 1) =>
  '<label class="dial">' +
  label +
  '<output id="' +
  id +
  '-out">' +
  value +
  (id === 'angle' || id === 'hue'
    ? '°'
    : id === 'measure'
      ? '%'
      : id === 'ratio'
        ? '×'
        : ' px') +
  '</output><input id="' +
  id +
  '" type="range" min="' +
  min +
  '" max="' +
  max +
  '" step="' +
  step +
  '" value="' +
  value +
  '"></label>';
const node = (i, name, kind, title, body, formula, visual, url) =>
  '<section class="lemma"><article><small>' +
  i +
  ' / ' +
  name +
  ' · ' +
  kind +
  '</small><h2>' +
  title +
  '</h2><p>' +
  body +
  '</p>' +
  equation(i, formula) +
  '<a href="' +
  url +
  '">Inspect the implementation ↗</a></article><aside>' +
  visual +
  '</aside></section>';
function theory() {
  return (
    '<div class="frontispiece">' +
    intro(
      'I / The theory',
      'A calculus of<br><em>living form.</em>',
      'Design Theory gives coding agents and React developers a way to compare choices. A larger heading changes the line count. A brighter pigment changes which text can sit on it. What still fits when one choice changes?',
    ) +
    '<figure class="spiral"><svg viewBox="-220 -220 440 440" aria-label="Sunflower seed arrangement at the selected divergence angle" role="img" id="phyllotaxis"></svg>' +
    control('angle', 'Divergence angle', 132, 143, 137.508, 0.001) +
    '<button id="golden">Restore golden angle ↺</button></figure></div>' +
    '<div class="axiom"><small>Plate I · Drawing geometry</small>' +
    equation('i', String.raw`r_n=c\sqrt n,\quad \theta_n=n\pi(3-\sqrt5)`) +
    '<p>One turn is divided by the square of the golden ratio. Each seed advances about 137.508°. Move the angle toward 135° and the spiral falls into eight spokes. Watch the gaps between neighboring seeds as you move between the two angles.</p></div>' +
    node(
      '01',
      'Spacing',
      'SDK',
      'The price of a gap.',
      'An action ends at 328 px, past a 312 px edge. Two gaps precede it. Each pixel removed from both gaps moves the action two pixels. Drag the edge to find the point where even the smallest permitted gap fails.',
      String.raw`e(g)=e_0+k(g-g_0)\leq W`,
      '<div class="gap-plot"><div class="gap-edge"></div><div class="gap-content"><i></i><i></i><i>Save</i></div></div>' +
        control('extent', 'Container width', 280, 350, 312) +
        '<p id="gap-note" aria-live="polite"></p>',
      source.replace('/tree/', '/blob/') + '/src/flow-gap.ts',
    ) +
    node(
      '02',
      'Typography',
      'SDK',
      'The discontinuous line.',
      'A line break is a jump. Choose a spacing direction. For each candidate size, the browser measures the title with its new tracking and leading. Keep the largest size that fits in two lines. When the minimum runs out of room, the title wraps.',
      String.raw`s^*=\max\{s\in S:w_s\le W,\;\ell_s\le2\}`,
      '<div class="type-frame"><div id="trial">The secret life of seeds</div></div>' +
        control('measure', 'Available measure', 45, 100, 89) +
        '<label>Spacing <select id="type-direction"><option>Tight</option><option selected>Balanced</option><option>Spacious</option></select></label><output id="type-note"></output><!--type-trial-->',
      source.replace('/tree/', '/blob/') + '/src/type.ts',
    ) +
    node(
      '03',
      'Color',
      'SDK',
      'The nearest viable ink.',
      'The solver searches candidate lightness values in OKLCH and reduces chroma at the sRGB boundary. It tests contrast after rounding, then compares viable colors using Euclidean distance in OKLab. Luminance Y here is relative sRGB luminance.',
      String.raw`R=\frac{Y_{\max}+0.05}{Y_{\min}+0.05}`,
      '<div class="ink-trial"><i aria-hidden="true"></i><em>Ink</em></div>' +
        control('hue', 'Hue', 0, 359, 39) +
        '<output id="color-note"></output>',
      source.replace('/tree/', '/blob/') + '/src/theme.ts',
    ) +
    '<div class="axiom"><small>04 / Color distance · SDK</small>' +
    equation(
      '04',
      String.raw`\Delta E_{\rm OK}=\sqrt{(\Delta L)^2+(\Delta a)^2+(\Delta b)^2}`,
    ) +
    '<p>What makes one repair gentler than another? Compare each candidate with the starting color in OKLab. Among the sampled colors that satisfy the role constraints, the solver keeps the one with the shortest distance. The seed itself stays available as a decorative color.</p></div>' +
    '<div class="axiom music" id="intervals"><small>Open question · A study to try</small>' +
    equation('ii', String.raw`I(a,b)=\log_2\!\left(\frac ab\right)`) +
    '<p>Double both dimensions and the interval stays the same. Could the intervals we hear in music also help us see hierarchy? Try a heading at a major third above the body, then move it a little either way. At what point does the page feel different?</p><div class="interval-lab"><div class="interval-text"><strong>The night garden</strong><p>At dusk the first petals open. By midnight the pale flowers have drawn moths from the far side of the orchard.</p></div><div>' +
    control('ratio', 'Heading / body', 1, 2, 1.25, 0.01) +
    '<output id="interval-value"></output><div class="presets"><button data-ratio="1.2">6∶5</button><button data-ratio="1.25">5∶4</button><button data-ratio="1.5">3∶2</button></div><a id="recipe" download="interval-study.json">Download settings ↓</a></div></div></div><section class="reading invitation"><small>Invitation to replicate</small><h2>What would change <em>your mind?</em></h2><p>Try this with a designer, a coding agent or both. Ask the agent to generate pairs of pages with the same words, typeface, measure and line breaks. Give one set musical landmarks such as 5∶4. Let a model without musical landmarks choose the other set from a continuous range. Keep the source of each option hidden and shuffle the order.</p><p>Ask readers which version makes the hierarchy clearer. Record preference separately from reading errors and from an agent’s predictions. Repeat with unseen projects, other scripts and enlarged text. Does any advantage survive?</p><p>We leave musical ratios out of the shipped solver. What else might explain an apparent preference? Share counterexamples too, with the brief, font rights, widths and measurements someone else would need to reproduce them.</p><a href="https://github.com/thejustinwalsh/physics-of-design/blob/feat/spatial-sdk/physics_of_design_white_paper.md">Read the working paper ↗</a> · <a href="https://github.com/thejustinwalsh/physics-of-design/issues">Discuss a replication ↗</a></section>' +
    link('evidence', 'Read the agent study')
  );
}
export async function pages(markdown, samples) {
  const shell = await readFile('site/index.html', 'utf8');
  const code = ({ lang, source }) =>
    markdown.parse('```' + lang + '\n' + source + '\n```');
  const write = async (key, label, content, script = 'copy') => {
    const html = shell
      .replace(
        /<title>.*?<\/title>/,
        '<title>' + label + ' · Design Theory</title>',
      )
      .replace('src="./app.js"', 'src="./' + script + '.js"')
      .replace(
        '</head>',
        (key === 'proof'
          ? '<script type="module" src="./copy.js"></script>'
          : key === 'theory'
            ? '<link rel="stylesheet" href="./math.css">'
            : '') + '</head>',
      )
      .replace(
        '<div id="root"></div>',
        () =>
          '<main class="book-page ' +
          key +
          '">' +
          header(key) +
          content +
          '<footer><a href="./">← Home</a><a href="' +
          source +
          '">View source ↗</a><a href="./NOTICE.txt">Credits</a></footer></main>',
      );
    await writeFile('dist/' + key + '.html', html);
  };
  const mathCSS = (
    await readFile('node_modules/katex/dist/katex.min.css', 'utf8')
  ).replace(
    /src:url\(fonts\/([\w-]+\.woff2)\)[^}]+/g,
    'src:url($1) format("woff2")',
  );
  for (const [, file] of mathCSS.matchAll(/url\(([\w-]+\.woff2)\)/g))
    await copyFile(
      'node_modules/katex/dist/fonts/' + file,
      'dist/' + file.replace('_', '-'),
    );
  await writeFile(
    'dist/math.css',
    mathCSS.replaceAll('url(KaTeX_', 'url(KaTeX-'),
  );
  await copyFile('node_modules/katex/LICENSE', 'dist/LICENSE-math.txt');
  await write('theory', 'Theory', theory(), 'theory');
  await write(
    'docs',
    'API reference',
    '<article class="manual">' +
      (await markdown.parse(await readFile('README.md', 'utf8'))) +
      '</article>' +
      link('guide', 'Build with an agent'),
  );
  await write(
    'guide',
    'Guide',
    intro(
      'III / Field guide',
      'From a seed to<br><em>shipped CSS.</em>',
      'Connect your coding agent through MCP. Give it real copy, a brand color and the screens to check. Save the decisions with your code.',
    ) +
      '<article class="manual guide-body"><h2>01 / Install locally</h2><p>Start in your project root. <a href="./design-theory-spatial-0.1.0.tgz" download>Download the package</a> into your project directory, then run this command. The second command configures Codex for this project and adds the skill. Skip it if you only want the SDK. In a React 19.2 app you can also use the hooks. Try the <a href="./night-signal.html">plain React demo</a> with no UI SDK installed.</p>' +
      (await code(samples.install)) +
      '<h2>02 / Start with the real screen</h2><p>Open a new Codex session in your project. Identify the screen, its primary action and a piece of real content that often breaks. Include your brand color and the narrowest screen you support. The agent uses design_plan to name the surface and design_explore to calculate options. After a color change, it can recover the same layout by name. See the <a href="./agent.txt">skill</a> and <a href="./docs.html">setup checks</a>.</p><p>For a standalone CSS export, run these commands. A phrase uses a local dictionary or a stable fallback. A CSS color gives direct control.</p>' +
      (await code({
        lang: 'sh',
        source:
          'npx design-theory theme "Poppy meadow" > audit.json\nnpx design-theory theme "Poppy meadow" --css > theme.css',
      })) +
      '<p>Import the stylesheet in your app. Use the roles on their tested backgrounds. The exported CSS runs without a library.</p>' +
      (await code({
        lang: 'css',
        source:
          '.study {\n  background: var(--dt-surface);\n  color: var(--dt-text);\n}\n.study button {\n  background: var(--dt-action);\n  color: var(--dt-on-action);\n}\n.study button:focus-visible {\n  outline: 3px solid var(--dt-focus);\n  outline-offset: 4px;\n}',
      })) +
      '<h2>03 / Measure what changes</h2><p>Use CSS container queries for known breakpoints. Ask the agent to measure where the content stops fitting. For changing titles, choose tight, balanced or spacious. The React hook tries each size with its own letter spacing, line height and weight. Apply the resulting styles to the title, paragraph and gap. Keep the heading width independent of the text size.</p>' +
      (await code(samples.type)) +
      '<h2>04 / Check the primary action</h2><p>Ask the agent to measure the bottom of the button on a short phone. If it ends at 774 px on a 740 px screen, recover 34 px. Give the agent the padding and gaps it can change, with a minimum for each. It can calculate a set of reductions, apply them in CSS and measure again. When the gaps cannot cover the difference, move the artwork after the action.</p><h2>05 / Verify the handoff</h2><p>Recheck overflow, the Save switch and contrast after changing text and width. Pass current measurements to the gate. A stale or missing result blocks acceptance. The <a href="./proof.html">proof page</a> lets you run the two original panels side by side.</p>' +
      (await code(samples.verify)) +
      '</article>' +
      link('docs', 'Browse all entry points'),
  );
  await copyFile('skills/design-theory/SKILL.md', 'dist/agent.txt');
  await write('evidence', 'Agent evaluations', await evidence(), 'evidence');
  await write('proof', 'Proof', await proof(code), 'proof');
}

async function evidence() {
  const { totals } = JSON.parse(
    await readFile('eval/direct/results/run.json', 'utf8'),
  );
  const number = (x) => x.toLocaleString('en-US');
  const direct =
    '<section class="reading" id="direct"><h2>Can you reach the button?</h2><p>Sol built Signal Press and Quiet Atlas twice from scratch, once alone and once with Design Theory. Both builders saw their own screenshots and browser measurements before one revision. We checked the main action at five sizes per app, including two unseen layouts with longer titles.</p>' +
    ['bare', 'guided']
      .map((arm) => {
        const get = (stage) =>
          totals.find((t) => t.arm === arm && t.stage === stage);
        return (
          '<p><strong>' +
          (arm === 'bare' ? 'Sol alone' : 'Sol with MCP') +
          '</strong> · ' +
          get('first').visible +
          ' of 10 actions fully in view on the first pass, ' +
          get('final').visible +
          ' of 10 after revision. ' +
          number(get('both').lessCache) +
          ' tokens excluding cached input.</p>'
        );
      })
      .join('') +
    '<p>Both builders passed the interaction checks. The agent with MCP made 16 calls. Six failed, including both initial layout requests. It used contrast checks before coding and spacing projections during revision. The two projects give us specific repairs to inspect. A wider comparison needs more independent builds.</p><p><a href="./cases.html">Compare with and without Design Theory ↗</a> · <a href="' +
    source +
    '/eval/direct">Inspect the study and usage ↗</a></p></section>';

  const runs = await Promise.all(
    ['first', 'results'].map(async (file) =>
      JSON.parse(await readFile('eval/' + file + '.json')),
    ),
  );
  const aggregate = (rows, arm) =>
    rows
      .filter((r) => r.arm === arm)
      .flatMap((r) => r.scenarios.map((s) => ({ ...s, engine: r.engine })));
  const first = aggregate(runs[0], 'base'),
    plus = aggregate(runs[0], 'plus'),
    after = aggregate(runs[1], 'plus');
  const id = (s) => [s.name, s.width, s.engine].join('/');
  const n = first.length;
  for (const rows of [first, plus, after, aggregate(runs[1], 'base')]) {
    if (
      n !== 64 ||
      rows.length !== n ||
      rows.some(
        (s, i) => id(s) !== id(first[i]) || s.type !== (s.best === s.size),
      )
    )
      throw Error('Unmatched eval receipt');
  }
  const count = (rows) => rows.filter((s) => s.type).length;
  const format = (x) => x.toLocaleString('en-US');
  const chart = (title, rows, tone) =>
    '<figure class="sun" data-arm="' +
    tone +
    '"><figcaption>' +
    title +
    '</figcaption><svg aria-hidden="true" viewBox="-150 -150 300 300">' +
    rows
      .map((s, i) => {
        const ring = i < 24 ? 0 : 1,
          k = ring ? i - 24 : i,
          a = (360 * k) / (ring ? 40 : 24);
        return (
          '<g transform="rotate(' +
          a +
          ') translate(0 ' +
          (ring ? -93 : -48) +
          ') scale(' +
          (ring ? 0.91 : 0.75) +
          ')"><path style="--i:' +
          i +
          '" class="floret ' +
          (s.type ? 'fit' : 'miss') +
          '" d="M0 0 Q-14 -31 0 -54 Q14 -31 0 0"/></g>'
        );
      })
      .join('') +
    '<circle r="40" fill="currentColor"/><text text-anchor="middle" y="2">' +
    count(rows) +
    '</text><text class="denom" text-anchor="middle" y="19">of ' +
    n +
    '</text></svg><strong>' +
    count(rows) +
    ' exact fits</strong><span>' +
    (n - count(rows)) +
    ' misses</span></figure>';
  const [base, addon] = ['base', 'plus'].map((arm) =>
    runs[0].find((row) => row.arm === arm),
  );
  const usage = (r) => r.usage[0];
  const metrics = [
    ['Elapsed time', (r) => r.elapsedMs / 1000, ' s'],
    ['Input tokens', (r) => usage(r).input_tokens, ''],
    ['Cached input', (r) => usage(r).cached_input_tokens, ''],
    [
      'Uncached input',
      (r) => usage(r).input_tokens - usage(r).cached_input_tokens,
      '',
    ],
    ['Output tokens', (r) => usage(r).output_tokens, ''],
  ];
  const rows = metrics
    .map(
      ([name, get, unit]) =>
        '<div class="metric"><strong>' +
        name +
        '</strong>' +
        [base, addon]
          .map(
            (r, i) =>
              '<div><span>' +
              (i ? 'With companion' : 'UI SDK') +
              '</span><div><i style="width:' +
              (get(r) / Math.max(get(base), get(addon))) * 100 +
              '%"></i></div><output>' +
              format(get(r)) +
              unit +
              '</output></div>',
          )
          .join('') +
        '</div>',
    )
    .join('');
  const parity = ['layout', 'inside', 'contrast', 'saved'].every((k) =>
    [...first, ...plus].every((s) => s[k]),
  );
  if (!parity) throw Error('Update comparison copy for new failures');
  const title = intro(
    'II / Agent evaluations',
    String(count(first)) + ' to ' + count(plus) + '<br><em>exact fits.</em>',
    'Two isolated Codex sessions built the same botanical specimen panel. Both used UI SDK. One also received Design Theory and its README. We tested each panel with four names, eight widths and two browser engines.',
  );
  return (
    title +
    '<a class="study-jump" href="#direct">New · Two apps with direct MCP access ↓</a> <br><a class="study-jump" href="#orbit">Four night sky apps ↓</a> <br><a class="study-jump" href="#press">Study 04 · A print workshop in three editions ↓</a> <br><a class="study-jump" href="#signal">Study 03 · Three live festival timetables ↓</a> <br><a class="study-jump" href="#skill">Study 02 · Does the skill help? ↓</a>' +
    direct +
    '<section class="garden" id="fits"><div class="flowers">' +
    chart('UI SDK alone', first, 'base') +
    chart('With Design Theory', plus, 'plus') +
    chart('After tuning', after, 'replay') +
    '</div><p>Each petal represents one case. Filled petals mark the largest whole-pixel title that fit in two lines. An outline marks a miss.</p></section>' +
    '<section class="reading"><h2>What changed?</h2><p>The companion hit the target in ' +
    (count(plus) - count(first)) +
    ' more cases on the first pass. Both builds passed all 64 checks each for layout, containment, contrast and saved state. They used different styling, so each title was graded against its own largest fitting size.</p><p>The first fitter counted glyph overhang as overflow. We switched to checking the block’s scroll extent and replayed the same cases. The third flower shows the replay on those same 64 cases.</p>' +
    '<details><summary>Inspect all 64 cases</summary><p>Each cell shows chosen size / target size in pixels. A cross marks a miss.</p><div class="case-list">' +
    [...new Set(first.map((s) => s.engine))]
      .map((engine) =>
        [...new Set(first.map((s) => s.name))]
          .map(
            (name) =>
              '<table><caption>' +
              engine +
              ' · ' +
              name +
              '</caption><thead><tr><th>Width</th><th>UI SDK</th><th>With</th><th>Tuned</th></tr></thead><tbody>' +
              first
                .map((s, i) =>
                  s.engine === engine && s.name === name
                    ? '<tr><th>' +
                      s.width +
                      '</th>' +
                      [s, plus[i], after[i]]
                        .map(
                          (x) =>
                            '<td>' +
                            (x.type ? '' : '× ') +
                            x.size +
                            '/' +
                            x.best +
                            '</td>',
                        )
                        .join('') +
                      '</tr>'
                    : '',
                )
                .join('') +
              '</tbody></table>',
          )
          .join(''),
      )
      .join('') +
    '</div></details></section>' +
    '<section class="costs"><div><small>Recorded usage</small><h2>Faster once.<br><em>More tokens.</em></h2><p>The companion run finished ' +
    ((base.elapsedMs - addon.elapsedMs) / 1000).toFixed(1) +
    ' seconds sooner and wrote fewer tokens. Extra input outweighed that saving. Cached input is part of the input total.</p></div><div>' +
    rows +
    '</div></section>' +
    '<section class="reading"><h2>How we ran it</h2><p>We compared the chosen font size to a browser search in each of the 64 cases. Both sessions used the same CLI defaults and reasoning setting. The event logs did not identify the backend model. Scoring was written after generation. The theme generator and agent skill came later.</p><p><a href="./brief.txt">Original prompt</a> · <a href="./first.txt">First run</a> · <a href="./results.txt">Tuned replay</a> · <a href="' +
    source +
    '/eval">Evaluation source ↗</a></p><h2>Which result travels?</h2><p>Give both agents a different brief. Freeze your checks before either build, keep one set of titles completely unseen, and publish both successes and failures. Would the fitter still help with Arabic, or with a variable font at 200% text size?</p></section>' +
    (await skillStudy()) +
    (await signalStudy()) +
    (await pressStudy()) +
    (await orbitStudy()) +
    link('proof', 'Try the actual panels')
  );
}
async function proof(code) {
  return (
    intro(
      'II.1 / Live proof',
      'The edge of<br><em>the frame.</em>',
      'Both original agent submissions run here with the current package. Resize the panels through the 544 px boundary. Save a specimen, change the name, and check whether it stays saved.',
    ) +
    '<div class="proof-controls"><label>Specimen name<input id="species" maxlength="100" value="Pale purple coneflower"></label>' +
    control('frame', 'Panel width', 320, 900, 544) +
    '<div class="presets">' +
    [320, 543, 544, 768]
      .map((w) => '<button data-w="' + w + '">' + w + ' px</button>')
      .join('') +
    '</div></div>' +
    '<section class="compare">' +
    ['base', 'plus']
      .map(
        (key, i) =>
          '<article><h3>' +
          (i ? 'With Design Theory' : 'UI SDK alone') +
          '</h3><div class="panel"><iframe width="544" height="600" title="' +
          (i ? 'Companion' : 'Baseline') +
          ' panel" src="./' +
          key +
          '.html"></iframe></div><output aria-live="polite"></output></article>',
      )
      .join('') +
    '</section>' +
    '<article class="manual guide-body"><h2>Read the measurements</h2><p>Each panel has its own viewport. Wide examples scale down to fit the page. The numbers come from the unscaled heading and the positions of the art and text in your browser. Both panels have their own Save switch. These readings do not change the recorded evaluation.</p><h2>Reproduce the study</h2><p>From the <a href="' +
    source +
    '">spatial directory</a> with Node and Playwright browsers installed, replay the two saved submissions against the current package. This overwrites the local replay results. No new model calls are required.</p>' +
    (await code({ lang: 'sh', source: 'npm ci\nnpm run eval' })) +
    '</article>' +
    link('guide', 'Use Design Theory')
  );
}
