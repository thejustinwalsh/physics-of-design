#!/usr/bin/env node
import {
  McpServer,
  ResourceTemplate,
} from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  existsSync,
  readFileSync,
  mkdirSync,
  renameSync,
  writeFileSync,
} from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { statSync } from 'node:fs';
import { drawing, type Slice } from './drawing.js';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import type { RequestHandlerExtra } from '@modelcontextprotocol/sdk/shared/protocol.js';
import type {
  ServerRequest,
  ServerNotification,
} from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import {
  workflow,
  memoryStore,
  digest,
  explore,
  type Selection,
  type Plan,
  tools,
  receipt,
  type Tool,
  type Store,
  type Adapter,
} from './workflow.js';

const root = process.cwd();
const path = process.env.DT_STORE ?? '.design-theory';
function disk(dir: string): Store {
  function write(p: string, value: string) {
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    if (!existsSync(join(dir, '.gitignore'))) {
      try {
        writeFileSync(join(dir, '.gitignore'), '*\n', {
          flag: 'wx',
          mode: 0o600,
        });
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e;
      }
    }
    const tmp = p + '.' + randomUUID();
    writeFileSync(tmp, value, { mode: 0o600, flag: 'wx' });
    renameSync(tmp, p);
  }
  const head = (key: string) =>
    join(dir, 'surface-' + createHash('sha256').update(key).digest('hex'));
  function file(key: string) {
    if (!/^dt:[a-f0-9]{24}$/.test(key)) throw Error('Invalid reference');
    return join(dir, key.slice(3) + '.json');
  }
  return {
    latest(key) {
      const p = head(key);
      return existsSync(p) ? readFileSync(p, 'utf8') : undefined;
    },
    remember(key, ref) {
      write(head(key), ref);
    },
    get(key) {
      const p = file(key);
      if (!existsSync(p)) return;
      return JSON.parse(readFileSync(p, 'utf8'));
    },
    put(key, data) {
      write(file(key), JSON.stringify(data));
    },
  };
}
// Only trusted launch configuration selects files. Tool arguments never name paths or programs.
function browser(): Adapter | undefined {
  if (!process.env.DT_BROWSER) return;
  const conf = z
    .object({
      sources: z.array(z.string().min(1)).min(1),
      required: z.array(z.string()).min(1),
      search: z.array(z.string()).optional(),
      typography: z
        .array(z.string())
        .min(1)
        .refine((v) => new Set(v).size === v.length)
        .optional(),
    })
    .strict()
    .parse(JSON.parse(process.env.DT_BROWSER));
  return {
    ...conf,
    revision() {
      const h = createHash('sha256');
      for (const file of conf.sources)
        h.update(readFileSync(resolve(root, file)));
      return h.digest('hex');
    },
    read(stage) {
      return receipt.parse(
        JSON.parse(readFileSync(join(root, stage, 'metrics.json'), 'utf8')),
      );
    },
  };
}
const adapter = browser();
const store =
  path && path !== ':memory:' ? disk(resolve(root, path)) : memoryStore();
const run = workflow(store, adapter);
const creative = process.env.DT_SYSTEM_ONE
  ? await import(pathToFileURL(resolve(root, process.env.DT_SYSTEM_ONE)).href)
  : undefined;
const withContent = tools.design_explore.schema.extend({
  reconsider: z.boolean().optional(),
  content: z
    .object({
      heading: z.string().trim().min(1).max(240),
      copy: z.string().trim().min(1).max(1200),
      action: z.string().trim().min(1).max(120),
      heights: z.array(z.number().positive().max(10000)).max(32).optional(),
    })
    .strict()
    .optional(),
});
async function select(
  raw: unknown,
  signal: AbortSignal,
  progress: (message: string) => void,
) {
  const { ref, content, change, arrangements, reconsider } =
    withContent.parse(raw);
  if (!content) return run('design_explore', raw);
  if (!creative || arrangements || change)
    throw Error(
      'Use a configured selector and a separate design_plan for changes',
    );
  const plan = run('design_inspect', { ref, section: 'plan' }) as Plan;
  const prev = store.get(ref)!;
  const grid = explore(plan);
  if (!grid.viable)
    throw Error('No viable grid. Reduce column or title and retry.');
  if (content.heights && content.heights.length !== plan.widths.length)
    throw Error('One height per width required');
  let rejected: string[] = [];
  if (reconsider) {
    const gate = run('design_verify', { ref }) as { pass: boolean };
    const issues = run('design_inspect', {
      ref,
      section: 'failures',
      limit: 24,
    }) as { failed?: string[] }[];
    if (
      gate.pass ||
      !prev.selection ||
      digest(content) !== digest(prev.selection.evidence.content) ||
      !issues.some((x) =>
        x.failed?.some((k) => ['fit', 'overflow', 'reach'].includes(k)),
      )
    )
      throw Error(
        'Reconsider requires matching content and a measured geometry failure',
      );
    rejected = prev.selection.decisions
      .filter((d) => d.stage === 'composition')
      .map((d) => d.selected);
    if (!rejected.length) throw Error('No previous composition');
    rejected.push(...(prev.selection.evidence.excluded ?? []));
  }
  const selection: Selection = await creative.choose({
    plan,
    content,
    grid: grid.alternatives,
    signal,
    progress,
    rejected,
  });
  if (
    !selection.palette.pass ||
    !selection.evidence.viable ||
    !selection.decisions.length ||
    selection.decisions.some(
      (d) => d.stage === 'composition' && rejected.includes(d.selected),
    )
  )
    throw Error('Infeasible selection');
  signal.throwIfAborted();
  const next = {
    plan,
    surface: prev.surface,
    parent: ref,
    palette: selection.palette,
    selection,
  };
  const key = 'dt:' + digest(next).slice(0, 24);
  store.put(key, next);
  if (
    prev.surface &&
    store.latest(prev.surface) === (prev.measurement ? prev.parent : ref)
  )
    store.remember(prev.surface, key);
  return {
    ref: key,
    selected: true,
    handoff: selection.handoff,
    proof: {
      tested: selection.evidence.tested,
      viable: selection.evidence.viable,
    },
    decisions: selection.decisions.map((d) => [d.stage, d.selected, d.source]),
  };
}
const runner = process.env.DT_CAPTURE;
let active = false;
async function capture(args: unknown, signal: AbortSignal) {
  if (!runner || !adapter) throw Error('No trusted capture adapter configured');
  const { ref, stage } = tools.design_measure.schema.parse(args);
  run('design_inspect', { ref, section: 'plan' });
  if (active) throw Error('Capture already running');
  active = true;
  try {
    const rev = adapter.revision();
    const file = join(root, stage, 'metrics.json');
    const previous = statSync(file, {
      bigint: true,
      throwIfNoEntry: false,
    })?.mtimeNs;
    const env = Object.fromEntries(
      [
        'PATH',
        'HOME',
        'TMPDIR',
        'TEMP',
        'SystemRoot',
        'PLAYWRIGHT_BROWSERS_PATH',
      ].map((k) => [k, process.env[k]]),
    );
    try {
      await promisify(execFile)(
        process.execPath,
        [resolve(root, runner), stage],
        { cwd: root, env, signal, maxBuffer: 1024 * 1024 },
      );
    } catch {
      throw Error(
        'Browser runner failed. Check the configured capture script and stage.',
      );
    }
    if (
      previous ===
        statSync(file, { bigint: true, throwIfNoEntry: false })?.mtimeNs ||
      rev !== adapter.revision()
    )
      throw Error('Expected fresh capture from unchanged sources');
  } finally {
    active = false;
  }
}
const server = new McpServer(
  { name: 'design-theory', version: '0.1.0' },
  {
    instructions:
      'For UI creation, redesign, responsive layout, color or typography, start design_plan with a stable surface. Use design_explore unless a handoff was restored. Skip unrelated tasks.' +
      (creative
        ? ' For new or changed copy, supply content to design_explore for System One. Inspect decisions or proof on demand.'
        : '') +
      (!adapter
        ? ' Browser adapter absent. Check the rendered UI independently.'
        : ' Measure before verification.'),
  },
);
server.registerResource(
  'guide',
  'design://guide',
  {
    mimeType: 'text/markdown',
    description: 'Short workflow and renderer contract',
  },
  (uri) => ({
    contents: [
      {
        uri: uri.href,
        mimeType: 'text/markdown',
        text: readFileSync(
          fileURLToPath(
            new URL('../skills/design-theory/SKILL.md', import.meta.url),
          ),
          'utf8',
        ),
      },
    ],
  }),
);
server.registerResource(
  'vertical spans',
  new ResourceTemplate('design://drawing/{hash}/{offset}', { list: undefined }),
  {
    mimeType: 'image/svg+xml',
    description:
      'Measured action spans, five per page. Use ref without dt: and a zero-based offset.',
  },
  (uri, vars) => {
    const rows = run('design_inspect', {
      ref: 'dt:' + vars.hash,
      section: 'drawing',
      offset: Number(vars.offset),
      limit: 5,
    }) as Slice[];
    return {
      contents: [
        {
          uri: uri.href,
          mimeType: 'image/svg+xml',
          blob: Buffer.from(drawing(rows)).toString('base64'),
        },
      ],
    };
  },
);
for (const name of Object.keys(tools) as Tool[]) {
  const spec = tools[name];
  server.registerTool(
    name,
    {
      description:
        creative && name === 'design_explore'
          ? 'Supply ref and content (heading, copy, action, optional heights aligned to widths) for System One composition, type, color and motion. Use reconsider with a failed measurement ref to exclude its layout.'
          : !adapter && (name === 'design_measure' || name === 'design_verify')
            ? 'Unavailable without DT_BROWSER. Use independent browser checks.'
            : name === 'design_measure' && runner
              ? 'Run the host-configured browser capture for first or final and return fresh exceptions by ref.'
              : spec.description,
      inputSchema:
        creative && name === 'design_explore' ? withContent : spec.schema,
      annotations: { openWorldHint: false, destructiveHint: false },
    },
    async (
      args: unknown,
      extra: RequestHandlerExtra<ServerRequest, ServerNotification>,
    ) => {
      let n = 0;
      const progress = (message: string) => {
        const progressToken = extra._meta?.progressToken;
        if (progressToken !== undefined)
          void extra
            .sendNotification({
              method: 'notifications/progress',
              params: { progressToken, progress: ++n, message },
            })
            .catch(() => {});
      };
      try {
        if (runner && name === 'design_measure')
          await capture(args, extra.signal);
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify(
                name === 'design_plan'
                  ? {
                      ...(run(name, args) as object),
                      browser: !adapter
                        ? 'external'
                        : runner
                          ? 'capture'
                          : 'receipts',
                    }
                  : name === 'design_explore'
                    ? await select(args, extra.signal, progress)
                    : run(name, args),
              ),
            },
          ],
        };
      } catch (e) {
        return {
          isError: true,
          content: [
            {
              type: 'text' as const,
              text:
                e instanceof z.ZodError
                  ? e.issues
                      .slice(0, 3)
                      .map((i) => i.path.join('.') + ' ' + i.message)
                      .join(', ')
                  : e instanceof Error
                    ? e.message.slice(0, 180)
                    : 'Invalid request',
            },
          ],
        };
      }
    },
  );
}
await server.connect(new StdioServerTransport());
