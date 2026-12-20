import { createRoot } from 'react-dom/client';
import Base from '../eval/samples/base.tsx';
import Plus from '../eval/samples/plus.tsx';
const App = location.pathname.endsWith('/base.html') ? Base : Plus;
const root = createRoot(document.querySelector('#root'));
window.showSpecimen = (name) =>
  root.render(<App name={name} paper="#f9f1da" ink="#d58f22" />);
window.showSpecimen('Pale purple coneflower');
