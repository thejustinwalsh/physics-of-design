// Record actual local tool calls for the public walkthrough. Each session starts
// a fresh server on the same temporary project. No model or remote API required.
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
export async function coverPlans() {
  const cwd = await mkdtemp(join(tmpdir(), 'cover-mcp-'));
  const surface = 'night-garden';
  const brief =
    'Make a night garden field guide. Set tight type over a glowing orange flower. Let it open slowly.';
  async function session(change) {
    const client = new Client({ name: 'cover-walkthrough', version: '1' });
    try {
      await client.connect(
        new StdioClientTransport({
          command: process.execPath,
          args: [resolve('lib/mcp.js')],
          cwd,
          env: { DT_STORE: '.design-theory' },
        }),
      );
      const run = async (name, args) => {
        const result = await client.callTool({ name, arguments: args });
        if (result.isError) throw Error(result.content[0].text);
        return JSON.parse(result.content[0].text);
      };
      const input = { surface, ...change };
      const plan = await run('design_plan', input);
      const result = plan.handoff
        ? plan
        : await run('design_explore', { ref: plan.ref });
      if (!result.handoff) throw Error('Cover plan does not fit');
      return {
        input,
        ref: result.ref,
        tested: result.tested,
        viable: result.viable,
        restored: !!(plan.resumed && result.reusedLayout),
        handoff: result.handoff,
        colors: plan.colors,
      };
    } finally {
      await client.close();
    }
  }
  try {
    const original = await session({
      intent: brief,
      mode: 'dark',
      seed: '#ff7040',
      column: 220,
      gap: 20,
      widths: [320, 390, 768, 1024, 1440],
      title: 56,
      type: { weight: 430, body: 16, measureCh: 38 },
    });
    const violet = await session({ seed: '#b8a1ff' });
    const quiet = await session({
      intent:
        'Use spacious type. Put the flower above the title. Keep it still.',
      seed: '#ffd43b',
      type: { density: 'spacious' },
    });
    if (!violet.restored || quiet.restored || !original.colors || !quiet.colors)
      throw Error('Check named decision reuse');
    return [original, violet, quiet];
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
}

export const printBrief = {
  surface: 'night-garden-prints',
  intent:
    'Compose the three original Cosmos, Dahlia and Aster prints as an expressive Night Garden print edition. Keep a large italic title, the botanical art and full download action in view across phone, iPad and desktop, even when a title gets longer.',
  seed: '#ff7443',
  mode: 'dark',
  column: 320,
  gap: 24,
  widths: [390, 820, 1440],
  title: 96,
  type: {
    density: 'tight',
    weight: 450,
    body: 17,
    measureCh: 40,
  },
};
export async function drawingPlan(input) {
  const client = new Client({ name: input.surface, version: '1' });
  try {
    await client.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: [resolve('lib/mcp.js')],
        env: { DT_STORE: ':memory:' },
      }),
    );
    async function call(name, args) {
      const out = await client.callTool({ name, arguments: args });
      if (out.isError) throw Error(out.content[0].text);
      return JSON.parse(out.content[0].text);
    }
    const plan = await call('design_plan', input);
    const result = await call('design_explore', { ref: plan.ref });
    if (!result.handoff) throw Error('No plan for ' + input.surface);
    return { input, plan, result };
  } finally {
    await client.close();
  }
}
export const printPlan = () => drawingPlan(printBrief);
