import { createHighlighter } from '@pierre/highlights/core';
import css from '@pierre/highlights/langs/css';
import { folio, runs } from './syntax.mjs';
const instance = createHighlighter({ langs: [css], themes: [folio] });
export async function highlight(source: string) {
  const highlighter = await instance;
  return runs(
    highlighter.codeToTokens(source, { lang: 'css', theme: folio }),
    source,
  );
}
