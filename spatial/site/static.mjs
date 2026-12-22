import { pages } from './pages.mjs';
import { readFile, writeFile } from 'node:fs/promises';
import { codeToTokens } from '@pierre/highlights';
import { Marked } from 'marked';
import { folio, runs } from './syntax.mjs';

const labels = {
  json: 'JSON',
  sh: 'Shell',
  ts: 'TypeScript',
  tsx: 'TSX',
  css: 'CSS',
};
export function tokenize({ lang, source }) {
  if (!labels[lang]) throw Error('Unsupported sample language ' + lang);
  return {
    label: labels[lang],
    parts: runs(codeToTokens(source, { lang, theme: folio }), source),
  };
}
const escape = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export async function staticExamples() {
  const samples = JSON.parse(await readFile('site/samples.json', 'utf8'));
  const markdown = new Marked({
    renderer: {
      code({ text, lang }) {
        const { label, parts } = tokenize({ source: text, lang });
        const html = parts
          .map(
            ([role, content]) =>
              '<span class="tk-' + role + '">' + escape(content) + '</span>',
          )
          .join('');
        return (
          '<div class="folio"><div class="bar"><span>' +
          label +
          '</span><button type="button" aria-label="Copy ' +
          label +
          ' code">Copy code</button></div><pre><code>' +
          html +
          '</code></pre></div>'
        );
      },
    },
  });
  await pages(markdown, samples);
  return Object.fromEntries(
    Object.entries(samples).map(([key, sample]) => [key, tokenize(sample)]),
  );
}
