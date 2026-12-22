import type { RhythmOptions } from '../src/type';
declare const __PRINT_PLAN__: {
  input: { column: number; type: RhythmOptions };
  plan: {
    ref: string;
    colors: { text: string; action: string; onAction: string };
    min: number;
  };
  result: {
    ref: string;
    tested: number;
    viable: number;
    handoff: { title: number; pad: number; gap: number };
  };
};
export const prints = __PRINT_PLAN__;
export const devices = [
  ['Phone', 390, 844],
  ['iPad', 820, 1180],
  ['Desktop', 1440, 900],
] as const;
export const flowers = [
  {
    name: 'Cosmos',
    latin: 'Cosmos bipinnatus',
    hue: 29,
    open: 88,
    paper: '#45203a',
    line: '#fcac89',
    copy: 'A study in burnt orange. Fine veins fan out from a dark centre, catching the last of the light.',
  },
  {
    name: 'Dahlia',
    latin: 'Dahlia pinnata',
    hue: 354,
    open: 100,
    paper: '#213e31',
    line: '#e5edd0',
    copy: 'A study in carmine. Concentric layers of petals curl inward against a ground of deep moss.',
  },
  {
    name: 'Aster',
    latin: 'Aster amellus',
    hue: 301,
    open: 72,
    paper: '#282046',
    line: '#e5cafa',
    copy: 'A study in violet. A ring of slender petals opens around a constellation of tiny gold seeds.',
  },
];
export const printTitle = (name: string, long: boolean) =>
  long ? name + ' in the last light of summer' : name;

export type Mode = 'Triptych' | 'Spread' | 'Portrait' | 'Pocket' | 'Facing';
export type Edition = {
  index: number;
  artFirst: boolean;
  long: boolean;
  guides: boolean;
  draft: boolean;
};
export type Trial = {
  id: Mode;
  art: number;
  artWidth: number;
  size: number;
  lines: number;
  slack: number;
  clear: boolean;
  overflow: number;
  minTarget: number;
  crossAxisFits: boolean;
  top: number;
  bottom: number;
  height: number;
  pass: boolean;
  gap: number;
};
export type Report = {
  edition: Edition;
  trials: Trial[];
  current: Trial;
  ratio: number;
  width: number;
  height: number;
  alternative: Trial;
  tracking: number;
  attempts: number;
  pass: boolean;
};
