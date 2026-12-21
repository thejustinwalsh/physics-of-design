#!/usr/bin/env node
import { createTheme, themeCSS, type ThemeOptions } from './theme.js';
import { createLayout, inspectFolds } from './layout.js';
import { inspectLayout } from './debug.js';
import { createVerification } from './verify.js';
const [command, ...args] = process.argv.slice(2);
const read = async () => {
  let body = '';
  for await (const c of process.stdin) body += c;
  return JSON.parse(body);
};
try {
  if (command === 'init' || command === 'doctor') {
    if (args.length)
      throw Error('Run design-theory init or doctor in the project directory');
    const { setup } = await import('./setup.js');
    const result = setup(command === 'doctor');
    console.log(JSON.stringify(result));
    if (!result.ready) process.exitCode = 1;
  } else if (command === 'type') {
    const { typeRhythm, typeStyles, textDirection } =
      await import('./rhythm.js');
    const { rhythmSchema } = await import('./workflow.js');
    const { z } = await import('zod');
    const { title, intent, lines, type } = z
      .object({
        title: z.number().positive(),
        intent: z.string().optional(),
        lines: z.number().int().positive().optional(),
        type: rhythmSchema.optional(),
      })
      .strict()
      .parse(await read());
    const result = typeRhythm(
      title,
      { density: textDirection(intent ?? ''), ...type },
      lines,
    );
    console.log(JSON.stringify({ type: result, styles: typeStyles(result) }));
  } else if (command === 'theme') {
    const [seed, ...flags] = args;
    if (!seed || flags.some((k) => !['--dark', '--css', '--high'].includes(k)))
      throw Error(
        'Usage: design-theory theme "seed" [--css] [--dark] [--high]',
      );
    const opts: ThemeOptions = {
      mode: flags.includes('--dark') ? 'dark' : 'light',
      contrast: flags.includes('--high') ? 7 : 4.5,
    };
    const theme = createTheme(seed, opts);
    console.log(
      flags.includes('--css') ? themeCSS(theme) : JSON.stringify(theme),
    );
  } else if (command === 'layout') {
    const { options, widths } = await read();
    const plan = createLayout(options);
    console.log(
      JSON.stringify(widths.map((width: number) => inspectLayout(plan, width))),
    );
  } else if (command === 'fold') {
    console.log(JSON.stringify(inspectFolds(await read())));
  } else if (command === 'verify') {
    const { scenarios, checks, revision, receipts } = await read();
    const result = createVerification(scenarios, checks)(revision, receipts);
    console.log(JSON.stringify(result));
    if (!result.pass) process.exitCode = 1;
  } else
    throw Error(
      'Use init, doctor, theme "seed" [--css] [--dark] [--high], type, layout, fold or verify (JSON stdin)',
    );
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 2;
}
