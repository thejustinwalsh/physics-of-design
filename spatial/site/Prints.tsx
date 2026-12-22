import { loadType } from './fonts';
import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { Plate } from './Plate';
import { flowers, type Edition } from './print-data';

const params = new URLSearchParams(location.search);
const initial: Edition = {
  index: Math.max(
    0,
    flowers.findIndex((f) => f.name === params.get('print')),
  ),
  artFirst: params.has('art'),
  long: params.has('long'),
  draft: params.has('draft'),
  guides: params.has('guides'),
};

function Prints() {
  const [edition, set] = useState(initial);
  return <Plate edition={edition} onChange={set} />;
}
void loadType(document).then(() =>
  createRoot(document.querySelector('#root')!).render(<Prints />),
);
