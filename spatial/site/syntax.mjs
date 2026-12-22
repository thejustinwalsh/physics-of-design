// One Pierre theme. The named colors resolve on paper or on the inverse leaf surface.
export const folio = {
  name: 'Folio',
  appearance: 'light',
  cssVariables: { prefix: '--folio-' },
  style: {
    background: 'paper',
    foreground: 'foreground',
    syntax: {
      keyword: 'berry',
      'keyword.control': 'berry',
      'keyword.operator': 'poppy',
      operator: 'poppy',
      punctuation: 'muted',
      comment: 'muted',
      'comment.doc': 'muted',
      variable: 'foreground',
      'variable.member': 'lake',
      'variable.parameter': 'foreground',
      'variable.css': 'lake',
      'variable.builtin': 'berry',
      property: 'lake',
      'property.css': 'lake',
      'property.custom': 'lake',
      attribute: 'lake',
      selector: 'berry',
      'selector.pseudo': 'berry',
      function: 'violet',
      'function.call': 'violet',
      'function.method': 'violet',
      string: 'leaf',
      'string.escape': 'poppy',
      color: 'leaf',
      'constant.color': 'leaf',
      number: 'poppy',
      constant: 'poppy',
      boolean: 'poppy',
      type: 'lake',
      constructor: 'violet',
      tag: 'berry',
      'tag.jsx': 'berry',
      'tag.component': 'violet',
      namespace: 'violet',
    },
  },
};
// Keep only the scope and exact source. The React renderer never interprets input as markup.
export function runs(result, source) {
  const parts = [];
  for (const [i, line] of result.tokens.entries()) {
    if (i) parts.push(['foreground', '\n']);
    for (const { color, content } of line) {
      const role =
        /^var\(--folio-([a-z]+)\)$/.exec(color ?? '')?.[1] ?? 'foreground';
      parts.push([role, content]);
    }
  }
  if (parts.map((p) => p[1]).join('') !== source)
    throw Error('Highlighting altered the source');
  return parts;
}
