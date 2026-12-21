import { chromium, webkit } from 'playwright';
import { build } from 'esbuild';
import assert from 'node:assert/strict';
import { workflow } from '../lib/workflow.js';
const { outputFiles } = await build({
  stdin: {
    resolveDir: process.cwd(),
    loader: 'tsx',
    contents: `
import { createRoot } from 'react-dom/client'
import {useState} from 'react'
import {Input} from '@ui-sdk/react/input'
import {createAgent} from '@ui-sdk/react/agent'
import {observeAction,probeInput} from './lib/ui-sdk.js'
const agent=createAgent({allow:s=>s.action==='setValue'&&s.label==='Search sky'})
function App(){
const [q,set]=useState('')
return <main><Input aria-label="Search sky" value={q} onValueChange={set}/><div id="row"><button>{q==='Orion'?'Nebula':'All objects'}</button></div></main>
}
createRoot(document.querySelector('#app')).render(<App/>)
window.agent=agent
window.read=async()=>observeAction({id:'phone',row:document.querySelector('#row'),action:document.querySelector('button'),targets:[document.querySelector('input')],probe:{agent,label:'Search sky',value:'Orion',expect:()=>document.querySelector('button').textContent==='Nebula'}})
window.reject=async()=>probeInput(agent,{label:'Search sky',value:'Orion',expect(){throw Error('sample')}})
`,
  },
  bundle: true,
  jsx: 'automatic',
  write: false,
  define: { 'process.env.NODE_ENV': '"production"' },
});
for (const engine of process.env.CHROMIUM_ONLY
  ? [chromium]
  : [chromium, webkit]) {
  const b = await engine.launch(
    engine === chromium ? { channel: 'chrome' } : {},
  );
  try {
    const page = await b.newPage({ viewport: { width: 360, height: 700 } });
    await page.setContent(
      '<style>body{margin:0}button,input{box-sizing:border-box;width:120px;height:48px;color:white;background:black}</style><div id="app"></div>',
    );
    await page.addScriptTag({ content: outputFiles[0].text });
    const field = page.getByLabel('Search sky');
    await field.pressSequentially('abc');
    const data = await page.evaluate(() => window.read());
    assert.equal(data.search, true);
    assert.equal(await field.inputValue(), 'abc');
    const run = workflow(undefined, {
      required: ['phone'],
      search: ['phone'],
      revision: () => 'rev1',
      read: () => ({ revision: 'rev1', min: 48, rows: [data] }),
    });
    const { ref } = run('design_plan', {
      intent: 'Sky chart',
      seed: 'midnight',
    });
    const result = run('design_measure', { ref });
    assert.equal(result.pass, true);
    assert.equal(run('design_verify', { ref: result.ref }).passed, 1);
    await assert.rejects(
      page.evaluate(() => window.reject()),
      /sample/,
    );
    assert.equal(await field.inputValue(), 'abc');
    await page.evaluate(
      () =>
        (document.querySelector('button').style.backgroundImage =
          'linear-gradient(white,black)'),
    );
    const gradient = await page.evaluate(() => window.read());
    assert.equal(gradient.bg, undefined);
    await page.evaluate(() => {
      const cover = document.createElement('div');
      const b = document.querySelector('button').getBoundingClientRect();
      cover.style.cssText =
        'position:fixed;left:0;right:0;height:12px;background:navy;top:' +
        (b.bottom - 12) +
        'px';
      document.body.appendChild(cover);
    });
    assert.equal((await page.evaluate(() => window.read())).reach, false);
    console.log(
      engine.name(),
      'UI SDK input, restore on success and failure, reach, receipt and gradient unknown passed',
    );
  } finally {
    await b.close();
  }
}
