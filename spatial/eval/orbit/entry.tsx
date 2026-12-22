import { createRoot } from 'react-dom/client';
import { createAgent } from '@ui-sdk/react/agent';
import App from './App';
import data from './data.json';
const agent = createAgent();
const root = createRoot(document.querySelector('#app')!);
Object.assign(window, { agent, dispose: () => root.unmount() });
root.render(<App {...data} />);
