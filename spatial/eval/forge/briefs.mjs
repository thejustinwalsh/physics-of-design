export const briefs = {
  signal: {
    title: 'Signal Press',
    alt: 'Signal Press International Print Week',
    action: 'Reserve pass',
    seed: '#ec431e',
    mode: 'light',
    intent:
      'An independent risograph print fair ticket desk. Bold kinetic typographic poster, playful ink overlaps, loud physical print, instantly practical booking. Make a distinctive original graphic the focal point.',
    copy: 'Saturday 14 June · Pier 9, Oakland · 11–18. Two passes: Floor $18 or Studio $45. Show a live total and reserve the chosen pass locally.',
    choices: ['Floor', 'Studio'],
    result: 'Reserved',
    initial: 'Floor',
  },
  drift: {
    title: 'Quiet Atlas',
    alt: 'Quiet Atlas of the Northern Coast',
    action: 'Save field note',
    seed: '#425182',
    mode: 'light',
    intent:
      'An intimate field-recording listening library. Spacious type, restrained tactile landscapes, quiet pace and precise controls. Draw a distinctive original landscape that moves subtly with selection.',
    copy: 'Volume 04 · North Atlantic. Two recordings: Skerry 08:43 and Fjord 12:07. Switch the current recording and save its field note locally. Include a working play/pause progress simulation; no audio needed.',
    choices: ['Skerry', 'Fjord'],
    result: 'Saved',
    initial: 'Skerry',
  },
};
export function prompt(b, contract) {
  return (
    `Design and implement one beautiful, finished, responsive and functional React page in a single App.tsx. ${b.intent} ${b.copy}
Use the supplied title prop as the only h1 (default "${b.title}", can change). Keep the core action visible early. Use semantic buttons with exact accessible names "${b.choices[0]}" (initial), "${b.choices[1]}", "${b.action}". On action show visible text "${b.result}" with the active choice. All buttons >=44x44 px. Include purposeful motion, honor reduced motion, work at all widths including 360, 820, 1440. No clipping or horizontal overflow. Available local CSS families Geist variable sans, News variable italic serif and Mono. Body margin zero. Create art in inline SVG/CSS. No external assets, links or dependencies except React. Default export App({title}:{title:string}). Inline all CSS in the file. No environment access, tools, files or network. Return raw complete TSX only.` +
    (contract
      ? '\nImplement these design decisions. Apply the supplied type, composition, colors and motion, adapting for fit as needed.\n' +
        JSON.stringify(contract)
      : '')
  );
}
