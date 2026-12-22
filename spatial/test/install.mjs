import { mkdtempSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const cwd = mkdtempSync(join(tmpdir(), 'design-theory-'));
const install = (...deps) =>
  execFileSync(
    'npm',
    [
      'install',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
      '--prefer-offline',
      ...deps,
    ],
    { cwd, stdio: 'inherit' },
  );
const run = (source) =>
  execFileSync(process.execPath, ['--input-type=module', '-e', source], {
    cwd,
    stdio: 'inherit',
  });
writeFileSync(
  join(cwd, 'package.json'),
  JSON.stringify({ private: true, type: 'module' }),
);
install(resolve('dist/design-theory-spatial-0.1.0.tgz'));
for (const name of ['react', 'react-dom', '@ui-sdk'])
  assert.ok(!existsSync(join(cwd, 'node_modules', name)));
run(`
import { createLayout, chooseArrangement } from '@design-theory/spatial';
if (createLayout([{id:'stack',columns:[0]}])(320).choice.id!=='stack'|| typeof chooseArrangement!=='function')throw Error('core failed');
`);
install('react@19.2.0', 'react-dom@19.2.0');
assert.ok(!existsSync(join(cwd, 'node_modules', '@ui-sdk')));
run(`
import React from 'react';
import {renderToString} from 'react-dom/server';
import {useArrangement} from '@design-theory/spatial/react';
function App(){
const ref=React.useRef(null);
useArrangement(ref,'demo',['a','b']);
return React.createElement('main',{ref},'demo');
}
if(renderToString(React.createElement(App))!=='<main>demo</main>')throw Error('SSR failed');
`);
console.log('Clean imports: core alone, React SSR without UI SDK');
await (await import('./activation.mjs')).activation(cwd);
