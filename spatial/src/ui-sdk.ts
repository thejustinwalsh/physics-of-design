import type { createAgent } from '@ui-sdk/react/agent';
import { measureFold } from './fold.js';
type Bridge = Pick<ReturnType<typeof createAgent>, 'snapshot' | 'act'>;
export type UIProbe = {
  label: string;
  value: string;
  expect: () => boolean | Promise<boolean>;
};
/** Test-only search/form probe. Grant access only to a known non-mutating input.
 * The app decides what the value should reveal. Always restore the prior value. */
export async function probeInput(agent: Bridge, probe: UIProbe) {
  const items = agent
    .snapshot()
    .filter(
      (c) =>
        !c.offPage && c.label === probe.label && c.actions.includes('setValue'),
    );
  if (
    items.length !== 1 ||
    items[0].component !== 'input' ||
    typeof items[0].value !== 'string'
  )
    throw Error('Expected one live UI SDK text input');
  const { ref, value } = items[0];
  const set = async (text: string) => {
    const result = await agent.act({
      steps: [{ ref, action: 'setValue', args: [text] }],
    });
    if (!result.ok) throw Error('UI SDK refused the input change');
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
    if (
      !agent
        .snapshot()
        .some((c) => c.ref === ref && c.value === text && !c.offPage)
    )
      throw Error('Input state did not settle');
  };
  try {
    await set(probe.value);
    return (await probe.expect()) === true;
  } finally {
    await set(value);
  }
}
export async function observeAction(input: {
  id: string;
  row: HTMLElement;
  action: HTMLElement;
  targets: HTMLElement[];
  insetTop?: number;
  insetBottom?: number;
  probe?: UIProbe & { agent: Bridge };
}) {
  const { row, action, id, targets, probe } = input;
  const doc = row.ownerDocument;
  await doc.fonts.ready;
  const search = probe ? await probeInput(probe.agent, probe) : undefined;
  const reading = measureFold(
    row,
    {
      id,
      controls: [],
      insetTop: input.insetTop,
      insetBottom: input.insetBottom,
    },
    action,
  );
  if (!reading || !reading.atOrigin || !targets.length)
    throw Error('Measure a live action and controls at scroll origin');
  const minTarget = Math.min(
    ...[action, ...targets].map((el) => {
      if (!el.isConnected || el.ownerDocument !== doc)
        throw Error('Detached or foreign target');
      const { width, height } = el.getBoundingClientRect();
      return Math.min(width, height);
    }),
  );
  const box = action.getBoundingClientRect();
  const clear = [0.1, 0.9].every((x) =>
    [0.15, 0.85].every((y) =>
      action.contains(
        doc.elementFromPoint(
          box.left + x * box.width,
          box.top + y * box.height,
        ),
      ),
    ),
  );
  const style = doc.defaultView!.getComputedStyle(action);
  const { controls, ...geometry } = reading.observation;
  const root = doc.documentElement;
  return {
    ...geometry,
    reach: reading.reachable && !reading.clipped && clear,
    search,
    minTarget,
    overflow: Math.max(0, root.scrollWidth - root.clientWidth),
    fg: style.color,
    bg: style.backgroundImage === 'none' ? style.backgroundColor : undefined,
  };
}
