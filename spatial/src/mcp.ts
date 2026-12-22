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
import { z } from 'zod';
import {
  workflow,
  tools,
  receipt,
  type Plan,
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
const run = workflow(
  path && path !== ':memory:' ? disk(resolve(root, path)) : undefined,
  adapter,
);
const fitter = process.env.DT_FIT
  ? await import(pathToFileURL(resolve(root, process.env.DT_FIT)).href)
  : undefined;
const fitSpec = z
  .object({
    text: z.string().trim().min(1).max(240),
    face: z.enum(['Geist', 'News']),
    widths: z.array(z.number().positive().max(8192)).min(1).max(10),
    min: z.number().int().min(8).max(240),
    max: z.number().int().min(8).max(240),
    lines: z.number().int().min(1).max(12),
    maxHeight: z.number().positive().optional(),
  })
  .strict();
const mathSpec = z
  .object({
    topic: z
      .enum([
        'intervals',
        'motion',
        'crop',
        'light',
        'material',
        'component',
        'platform',
        'layout',
        'composition',
        'pressure',
        'prose',
        'palette',
      ])
      .optional(),
    input: z.record(z.string(), z.unknown()).optional(),
    receipt: z
      .string()
      .regex(/^pod:\d+$/)
      .optional(),
    pointer: z.string().max(256).optional(),
  })
  .strict();
const exploration = tools.design_explore.schema.extend({
  math: mathSpec.optional(),
  ...(fitter ? { fit: fitSpec.optional() } : {}),
});
async function explore(args: unknown, signal: AbortSignal) {
  const parsed = exploration.parse(args);
  if (!parsed.math && !('fit' in parsed)) return run('design_explore', args);
  const plan = run('design_inspect', {
    ref: parsed.ref,
    section: 'plan',
  }) as Plan;
  if (Object.keys(parsed).length !== 2)
    throw Error('Use math or fit alone with ref');
  if (parsed.math) {
    const { calculate } = await import(
      new URL('./math.js', import.meta.url).href
    );
    return calculate(parsed.math);
  }
  const fit = fitSpec.parse('fit' in parsed ? parsed.fit : null);
  if (fit.min > fit.max) throw Error('Use min <= max');
  return fitter.fit(
    {
      ...fit,
      rhythm: { weight: fit.face === 'News' ? 430 : 500, ...plan.type },
    },
    signal,
  );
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
        name === 'design_explore'
          ? spec.description +
            ' Or math.topic for one schema, then math.input. Read details via math.receipt + pointer.' +
            (fitter ? ' Or fit text in Chrome at content widths.' : '')
          : !adapter && (name === 'design_measure' || name === 'design_verify')
            ? 'Unavailable without DT_BROWSER. Use independent browser checks.'
            : name === 'design_measure' && runner
              ? 'Run the host-configured browser capture for first or final and return fresh exceptions by ref.'
              : spec.description,
      inputSchema: name === 'design_explore' ? exploration : spec.schema,
      annotations: { openWorldHint: false, destructiveHint: false },
    },
    async (args: unknown, extra: { signal: AbortSignal }) => {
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
                    ? await explore(args, extra.signal)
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
