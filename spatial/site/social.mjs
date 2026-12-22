import { readFile, writeFile, readdir, copyFile } from 'node:fs/promises';
import { projects, comparisonPage, comparisonFor } from './field-projects.ts';

// Headings are set on two lines. A short caption travels with the artwork
// when a client hides the description or displays just the image.
const pages = {
  index: [
    'Design',
    'Theory',
    'Design tools for coding agents',
    'Measure headlines, repair colors and check whether real actions fit. Keep the design decisions with your code.',
    'cover',
    30,
    '#30152a',
  ],
  guide: [
    'Field',
    'guide',
    'From a seed to shipped CSS',
    'Connect Design Theory over MCP, build a palette from a phrase and check your first screen in the browser.',
    'stem',
    350,
    '#14382a',
  ],
  docs: [
    'API',
    'reference',
    'TypeScript · React · MCP',
    'Explore the APIs for typography, layout, contrast, motion, measurement and decision replay.',
    'grid',
    308,
    '#221b41',
  ],
  theory: [
    'Design',
    'equations',
    'Intervals, rhythm and motion',
    'Explore the geometry of type and spacing. Change the ratios and test the ideas behind Design Theory.',
    'spiral',
    48,
    '#faf0d9',
  ],
  evidence: [
    'Agent',
    'evaluations',
    'Trials, tokens and results',
    'See the briefs, compare independent agent builds and inspect their browser checks, failures and token use.',
    'rings',
    24,
    '#3d1125',
  ],
  proof: [
    'Live',
    'proof',
    'Two builds at the same width',
    'Resize two live botanical specimens and see how the original agent submissions handle type, contrast and layout.',
    'split',
    315,
    '#281b42',
  ],
  prints: [
    'Night',
    'Garden',
    'Botanical print collection',
    'Explore Cosmos, Dahlia and Aster. Choose a botanical print and download the original vector artwork.',
    'bouquet',
    28,
    '#30142a',
  ],
  cases: [
    'Five apps.',
    'Two ways.',
    'With and without Design Theory',
    'Try five pairs of live apps across phone, tablet and desktop. Compare the designs and see which actions stay in reach.',
    'split',
    35,
    '#18352d',
  ],
  base: [
    'Botanical',
    'specimen',
    'Baseline panel',
    'Inspect the original botanical label from the baseline submission. Try the two builds together in Live proof.',
    'stem',
    319,
    '#f8ebd4',
  ],
  plus: [
    'Botanical',
    'specimen',
    'Design Theory panel',
    'Inspect the botanical label built with the SDK. Try the two builds together in Live proof.',
    'stem',
    303,
    '#272043',
  ],
};
const styles = {
  signal: [32, '#332018'],
  drift: [135, '#15342b'],
  workshop: [30, '#19235c'],
  orbit: [300, '#21193d'],
  festival: [353, '#401931'],
};
const names = {
  signal: ['Signal', 'Press'],
  drift: ['Quiet', 'Atlas'],
  workshop: ['Print', 'Workshop'],
  orbit: ['Night', 'Signal'],
  festival: ['Festival', 'Timetable'],
};
const studies = Object.fromEntries(
  await Promise.all(
    ['orbit/report', 'press/usage', 'sol/usage'].map(async (path) => [
      path.split('/')[0],
      JSON.parse(await readFile('eval/' + path + '.json')),
    ]),
  ),
);
function edition(slug) {
  const comparison = comparisonFor('/' + slug + '.html');
  if (comparison)
    return [
      comparison.id,
      'A / B · With and without Design Theory',
      ...comparison.final,
    ];
  if (slug === 'night-signal') return ['orbit', 'React · Observing club', slug];
  const [study, arm, version, pass] = slug.split('-');
  if (study === 'case')
    return [
      arm,
      (pass === 'bare' ? 'React alone' : 'Design Theory MCP') +
        ' · ' +
        (version === 'first' ? 'First pass' : 'Revision'),
      slug,
    ];
  if (study === 'orbit')
    return [
      'orbit',
      studies.orbit[arm].label +
        ' · ' +
        (pass === 'first' ? 'First pass' : 'Final'),
      slug,
    ];
  if (study === 'press')
    return [
      'workshop',
      version === 'repair'
        ? 'Layout repair'
        : studies.press[arm].condition +
          ' · ' +
          (version ? 'First pass' : 'Final'),
      slug,
    ];
  if (study === 'signal') return ['festival', studies.sol[arm].condition, slug];
  throw Error('Define the link preview for ' + slug);
}
export function card(slug) {
  if (pages[slug]) {
    const [first, last, caption, description, art, hue, paper] = pages[slug];
    return {
      slug,
      first,
      last,
      caption,
      description,
      art,
      hue,
      paper,
      shots: [],
      title:
        slug === 'index'
          ? 'Design Theory — ' + caption
          : first +
            ' ' +
            last +
            ' · ' +
            (art === 'stem' && slug !== 'guide' ? caption + ' · ' : '') +
            'Design Theory',
    };
  }
  const [id, caption, ...shots] = edition(slug);
  const [hue, paper] = styles[id];
  const [first, last] = slug.includes('-initial-')
    ? ['Orbit', 'Planner']
    : names[id];
  const name = slug.includes('-initial-') ? 'Orbit' : first + ' ' + last;
  const task = projects.find((p) => p.id === id).task;
  return {
    slug,
    first,
    last,
    caption,
    description:
      (shots.length === 2 ? 'Compare both live builds. ' : '') + task,
    art: 'app',
    hue,
    paper,
    shots,
    title:
      name +
      ' · ' +
      (shots.length === 2 ? 'Compare builds' : caption) +
      ' · Design Theory',
  };
}

export function publicBase(
  value = process.env.SITE_URL || 'http://127.0.0.1:4177/',
) {
  const url = new URL(value);
  if (
    !['https:', 'http:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  )
    throw Error('Expected an HTTP(S) site base URL');
  if (!url.pathname.endsWith('/')) url.pathname += '/';
  return url;
}
const escape = (value) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
export function metadata(html, data, file, base) {
  const { slug, title, description, first, last, caption, shots } = data;
  if (
    ![first, last, title, description, caption].every(
      (text) => text && !/\b(undefined|null)\b/.test(text),
    )
  )
    throw Error('Incomplete social copy for ' + slug);
  const href = new URL(slug === 'index' ? './' : slug + '.html', base).href;
  const image = new URL(file, base).href;
  const alt =
    first +
    ' ' +
    last +
    '. ' +
    caption +
    '. ' +
    (shots.length === 2
      ? 'Two live app designs side by side.'
      : shots.length
        ? 'The app screen framed by Night Garden petals.'
        : 'Botanical artwork from Design Theory.');
  const og = {
    type: 'website',
    site_name: 'Design Theory',
    title,
    description,
    url: href,
    image,
    'image:width': '1200',
    'image:height': '630',
    'image:type': 'image/png',
    'image:alt': alt,
  };
  const twitter = {
    card: 'summary_large_image',
    title,
    description,
    image,
    'image:alt': alt,
  };
  const tags = [
    '<link rel="canonical" href="' + escape(href) + '">',
    '<meta name="description" content="' + escape(description) + '">',
    ...Object.entries(og).map(
      ([k, v]) => '<meta property="og:' + k + '" content="' + escape(v) + '">',
    ),
    ...Object.entries(twitter).map(
      ([k, v]) => '<meta name="twitter:' + k + '" content="' + escape(v) + '">',
    ),
  ];
  // Several frozen builds read document.title as their visible app name.
  return html
    .replace(/<meta name="description"[^>]*>/g, '')
    .replace(
      /<title>.*?<\/title>/,
      (original) =>
        (slug === 'cases' || slug.startsWith('compare-')
          ? '<title>' + escape(title) + '</title>'
          : original) +
        '\n' +
        tags.join('\n') +
        '\n',
    );
}
export async function socialPages() {
  for (const p of projects)
    await copyFile('dist/cases.html', 'dist/' + comparisonPage(p.id));
  return (await readdir('dist'))
    .filter((f) => f.endsWith('.html'))
    .sort()
    .map((file) => card(file.slice(0, -5)));
}
