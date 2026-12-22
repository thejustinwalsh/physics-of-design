export type Slice = {
  id: string;
  viewport: [number, number];
  action: [number, number];
  slack: number;
};
const escape = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
/** Vertical coordinates only. A bar represents a measured span, never inferred width. */
export function drawing(rows: Slice[]) {
  const content = rows
    .map(({ id, viewport, action, slack }, i) => {
      const [top, bottom] = action,
        h = viewport[1],
        low = Math.min(0, top),
        high = Math.max(h, bottom);
      const y = (v: number) => 44 + (220 * (v - low)) / (high - low);
      const ink = top < 0 || slack < 0 ? '#b33825' : '#076749';
      return (
        '<g transform="translate(' +
        i * 245 +
        ' 0)"><title>' +
        escape(id) +
        '</title><text x="14" y="22">' +
        escape(id.slice(0, 26)) +
        '</text><path d="M50 ' +
        y(0) +
        'V' +
        y(h) +
        '" stroke="#25302b" stroke-width="2"/><path d="M35 ' +
        y(0) +
        'H78M35 ' +
        y(h) +
        'H78" stroke="#25302b"/><path d="M50 ' +
        y(top) +
        'V' +
        y(bottom) +
        '" stroke="' +
        ink +
        '" stroke-width="12"/><text x="88" y="72">H ' +
        h.toFixed(1) +
        '</text><text x="88" y="104">Top ' +
        top.toFixed(1) +
        '</text><text x="88" y="126">End ' +
        bottom.toFixed(1) +
        '</text><text x="88" y="166" fill="' +
        ink +
        '">Slack ' +
        slack.toFixed(1) +
        '</text><text x="88" y="250">CSS px</text></g>'
      );
    })
    .join('');
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    Math.max(1, rows.length) * 245 +
    '" height="288" font-family="monospace" font-size="13" fill="#25302b"><rect width="100%" height="100%" fill="#faf9f0"/>' +
    content +
    '</svg>'
  );
}
