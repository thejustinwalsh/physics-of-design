import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  lstatSync,
  existsSync,
} from 'node:fs';
import { dirname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const skill = '.agents/skills/design-theory/SKILL.md';
const config = '.codex/config.toml';
const route =
  'For UI creation, redesign, responsive fixes, typography or color work, use the design-theory skill. Start with design_plan before editing, then design_explore unless the plan restores a handoff. Use the same surface name for revisions. Verify rendered changes. Skip unrelated tasks. If MCP is unavailable, report the fallback.';
const packageRoot = fileURLToPath(new URL('../', import.meta.url));
const mark = 'Design Theory MCP';
const rule = '<!-- ' + mark + ' -->\n' + route + '\n<!-- /' + mark + ' -->';
const installed = readFileSync(
  resolve(packageRoot, 'skills/design-theory/SKILL.md'),
  'utf8',
);

// Codex can start from a nested folder. Stop at the first project boundary.
export function serverConfig(entry: string) {
  const launch = `const fs=require('node:fs'),p=require('node:path');let d=process.cwd();while(!fs.existsSync(p.join(d,'.codex/config.toml'))){if(fs.existsSync(p.join(d,'.git'))||p.dirname(d)===d)throw Error('Open the configured project');d=p.dirname(d)}process.chdir(d);import(require('node:url').pathToFileURL(p.join(d,${JSON.stringify(entry)})).href)`;
  return (
    '[mcp_servers.design-theory]\ncommand = "node"\nargs = ' +
    JSON.stringify(['-e', launch]) +
    '\n'
  );
}

function current(file: string) {
  let part = resolve(file);
  while (part !== process.cwd()) {
    const info = lstatSync(part, { throwIfNoEntry: false });
    if (info?.isSymbolicLink())
      throw Error('Review symlink before setup: ' + file);
    if (part === dirname(part)) throw Error('Expected a project file');
    part = dirname(part);
  }
  return existsSync(file) ? readFileSync(file, 'utf8') : '';
}
export function setup(check: boolean) {
  const entry = relative(process.cwd(), resolve(packageRoot, 'lib/mcp.js'))
    .split(sep)
    .join('/');
  if (entry.startsWith('..') || !existsSync(entry))
    throw Error('Run in the project containing the installed package');
  const server = serverConfig(entry);
  const changes = new Map<string, string>();
  for (const [file, body] of [
    [config, server],
    ['AGENTS.md', rule],
    [skill, installed],
  ]) {
    const old = current(file);
    if (file === skill) {
      if (old === body) continue;
      if (old)
        throw Error('Existing design-theory skill differs. Merge it manually.');
    } else {
      if (old.includes(body)) continue;
      if (file === config && /mcp_servers[."'\s]+design[-_]theory\b/i.test(old))
        throw Error(
          'Existing Design Theory server configuration differs. Merge it manually.',
        );
      if (file === 'AGENTS.md' && old.includes('<!-- ' + mark))
        throw Error(
          'Existing Design Theory instructions differ. Merge them manually.',
        );
    }
    changes.set(
      file,
      (old ? old.trimEnd() + '\n\n' : '') + body.trimEnd() + '\n',
    );
  }
  if (!check)
    for (const [file, data] of changes) {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, data);
    }
  return {
    ready: !check || !changes.size,
    [check ? 'missing' : 'updated']: [...changes.keys()],
    next: check
      ? 'Check the connection in your MCP client.'
      : 'Open a new Codex session in the trusted project.',
  };
}
