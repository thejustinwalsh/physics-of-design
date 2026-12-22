export type Pair = [string, string];
export type Project = {
  id: string;
  title: string;
  task: string;
  first?: Pair;
  final: Pair;
  selector: string;
  action: string;
  method: string;
  metric: string;
  study: string;
};
const direct = {
  study: 'direct',
  method:
    'A used React alone. B used Design Theory over MCP to check colors, then measured spacing for the revision. Both builders saw their own screenshots.',
  metric: 'Main action in view · 5 screens',
};
export const projects: Project[] = [
  {
    ...direct,
    id: 'signal',
    title: 'Signal Press',
    task: 'Choose Studio and reserve a $45 pass. Can you see the total and the button together?',
    action: 'Reserve pass',
    selector: '[aria-label="Reserve pass"]',
    first: ['case-signal-first-bare', 'case-signal-first'],
    final: ['case-signal-final-bare', 'case-signal-final'],
  },
  {
    ...direct,
    id: 'drift',
    title: 'Quiet Atlas',
    task: 'Play Fjord, write a note and save it. Which layout keeps the controls in reach?',
    action: 'Save note',
    selector: '[aria-label="Save field note"]',
    first: ['case-drift-first-bare', 'case-drift-first'],
    final: ['case-drift-final-bare', 'case-drift-final'],
  },
  {
    id: 'workshop',
    title: 'Print Workshop',
    study: 'press',
    task: 'Shift the ink plates, then book the 12:30 workshop. How much of the print stays in view?',
    action: '12:30 booking',
    selector: '[data-testid="book-b"]',
    first: ['press-sienna-first', 'press-cobalt-first'],
    final: ['press-sienna', 'press-cobalt'],
    method:
      'A used React alone. B used the Design Theory SDK and skill for color and layout. Both had browser access. The later manual repair is excluded.',
    metric: 'Bookable row in view · 10 screens',
  },
  {
    id: 'orbit',
    title: 'Night Signal',
    study: 'orbit',
    task: 'Find Orion, save it and plan a session. Can you move between screens with one hand?',
    action: 'Main action',
    selector: '[data-testid="primary"]',
    final: ['orbit-ariel-revision-final', 'orbit-io-revision-final'],
    method:
      'Both used React and UI SDK. B also used Design Theory over MCP and recalled earlier design decisions. Both show the revised club brief.',
    metric: 'Extra stress checks passed · 30 screens',
  },
  {
    id: 'festival',
    title: 'Festival Timetable',
    study: 'signal',
    task: 'Find Soft Circuit and save the set. How quickly can you find it in your saved lineup?',
    action: 'Saved filter',
    selector: '[data-testid="saved"]',
    final: ['signal-river', 'signal-glass'],
    method:
      'A used React alone. B used the Design Theory skill and checked colors with the SDK. Both submitted once without browser feedback.',
    metric: 'Sets in view · phone, tablet, desktop',
  },
];
export const devices = ['Phone', 'Tablet', 'Desktop'];
export const viewports = [
  [360, 740],
  [820, 1024],
  [1440, 900],
];
export const replaySizes = [...viewports, [320, 568], [1024, 768], [844, 390]];

export const comparisonPage = (id: string) => 'compare-' + id + '.html';
export const comparisonFor = (path: string) =>
  projects.find((p) => path.endsWith('/' + comparisonPage(p.id)));
