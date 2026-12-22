// Recompose Sol's two sections without editing either original file.
export function repair(source) {
  const start = source.indexOf('<section className="poster"');
  const mid = source.indexOf('<section className="booking"');
  const end = source.indexOf('</section>', mid) + '</section>'.length;
  if (start < 0 || mid < start || end < mid)
    throw Error('Recheck repair against Sol source');
  const poster = source
    .slice(start, mid)
    .trim()
    .replace('<section ', '<section key="poster" ');
  const booking = source
    .slice(mid, end)
    .replace('<section ', '<section key="booking" ');
  return (
    "import { useBookingPriority } from './adapt';\n" +
    (
      source.slice(0, start) +
      '{first ? [booking, poster] : [poster, booking]}' +
      source.slice(end)
    )
      .replace(
        '  return (\n    <div className="press">',
        '  const {ref,first}=useBookingPriority();\n  const poster=' +
          poster +
          ';\n  const booking=' +
          booking +
          ';\n  return (\n    <div className="press">',
      )
      .replace('<div className="grid">', '<div className="grid" ref={ref}>')
      .replace('.booking { order:-1; }', '')
  );
}
