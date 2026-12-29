/**
 * Fanbyte's FFXIV calendar: a week of events in lanes beside the sidebar, with a line marking now. The choice moves from
 * event to event, and each one's details slide in from the right with a countdown running. The sidebar goes when it's
 * narrow, and the lower lanes when it's short.
 */
import { pictures } from './art';
import { LEVEL, OPEN, settle, type Pen, type Screen } from './pen';

const TURN = 4.5; // seconds on each event

/* The face mark, and the name beside it. */
const MARK = [
  '#############',
  '#############',
  '###.#####.###',
  '##...###...##',
  '###.#####.###',
  '#############',
  '...###.###...',
  '....#...#....',
  '###...#...###',
  '####.###.####',
  '#############',
  '#############',
];

const LETTERS = {
  f: ['.##', '#..', '###', '#..', '#..', '#..', '#..', '...', '...'],
  a: ['...', '...', '##.', '..#', '###', '#.#', '###', '...', '...'],
  n: ['...', '...', '##.', '#.#', '#.#', '#.#', '#.#', '...', '...'],
  b: ['#..', '#..', '##.', '#.#', '#.#', '#.#', '##.', '...', '...'],
  y: ['...', '...', '#.#', '#.#', '#.#', '#.#', '.##', '..#', '##.'],
  t: ['.#.', '.#.', '###', '.#.', '.#.', '.#.', '.##', '...', '...'],
  e: ['...', '...', '.#.', '#.#', '###', '#..', '.##', '...', '...'],
};

function logo(pen: Pen, x: number, y: number) {
  pen.shape(x, y, MARK, LEVEL.strong);
  [...'fanbyte'].forEach((letter, i) => pen.shape(x + 16 + i * 4, y + 2, LETTERS[letter as keyof typeof LETTERS], LEVEL.strong));
}

/* A marker for each group of events, as the calendar has. */
const MARKERS = {
  special: ['..#..', '.###.', '#####', '.###.', '.#.#.'],
  daily: ['####.', '####.', '####.', '####.', '.....'],
  weekly: ['.##..', '####.', '####.', '.##..', '.....'],
};

/** Each lane's events, as [first day, days long] on a week that starts at 0. */
const GROUPS: { marker: keyof typeof MARKERS; title: number[]; lanes: { events: [number, number][]; name: number[] }[] }[] = [
  {
    marker: 'special',
    title: [7, 6],
    lanes: [
      { events: [[0, 2.3]], name: [5, 9, 5] },
      { events: [[0, 7]], name: [6, 5, 5] },
    ],
  },
  {
    marker: 'daily',
    title: [7],
    lanes: [[4, 8], [5, 7, 4], [6, 9], [4, 7], [6, 6]].map((name) => ({
      events: Array.from({ length: 7 }, (_, day): [number, number] => [day, 1]),
      name,
    })),
  },
  {
    marker: 'weekly',
    title: [8],
    lanes: [[9, 3], [6, 10], [5, 7, 8], [4, 7], [6, 9, 6], [10, 4]].map((name, i) => ({
      events: (i === 3 ? [[0, 7]] : [[0, 1.1], [1.1, 5.9]]) as [number, number][],
      name,
    })),
  },
];

/** The events chosen in turn, as [group, lane, event], with what their details say. */
const CHOICES = [
  { at: [1, 1, 3], art: 4, title: [[5, 7], [4, 3]], left: 7 * 3600 + 912, copy: [[5, 7, 6], [9, 5, 4], [7, 8], [4, 6, 5]] },
  { at: [0, 0, 0], art: 3, title: [[9, 5], [6]], left: 41 * 3600 + 2250, copy: [[8, 4, 7], [6, 9], [5, 5, 8], [10]] },
  { at: [2, 1, 1], art: 0, title: [[6], [10]], left: 76 * 3600 + 133, copy: [[4, 9, 5], [7, 7], [9, 4, 3], [6, 5]] },
  { at: [1, 3, 3], art: 2, title: [[4, 7], [6]], left: 2 * 3600 + 1570, copy: [[6, 6, 6], [8, 5], [4, 10], [5, 7, 4]] },
];

const two = (n: number) => String(n).padStart(2, '0');

export const fanbyte: Screen = {
  still: OPEN + 3,
  paint(pen, t) {
    const { cols, rows } = pen;
    const since = Math.max(0, t - OPEN);
    const turn = Math.floor(since / TURN);
    const into = since - turn * TURN;
    const choice = CHOICES[turn % CHOICES.length];
    pen.window(0.05);

    let x0 = 1;
    const sidebar = cols >= 124;
    if (sidebar) {
      const w = 46;
      pen.fill(1, 1, w, rows - 2, LEVEL.surface);
      pen.fill(w + 1, 1, 1, rows - 2, LEVEL.edge);
      logo(pen, 3, 2);
      pen.fill(1, 15, w, 1, LEVEL.edge);
      // Search.
      pen.box(3, 18, w - 4, 7, LEVEL.frame, 0);
      pen.ring(7, 21, 1.4, LEVEL.strong);
      pen.dot(9, 23, LEVEL.strong);
      pen.words(12, 21, [6], LEVEL.strong);
      pen.words(22, 21, [5, 7], LEVEL.faint);
      // The game's sections, the calendar's first.
      let y = 29;
      for (const [i, name] of [[4, 8], [4, 8], [3, 6]].entries()) {
        pen.box(3, y, w - 4, 7, LEVEL.edge, i === 0 ? LEVEL.frame : 0);
        pen.words(6, y + 3, name, i === 0 ? LEVEL.strong : LEVEL.text);
        pen.shape(w - 6, y + 3, ['#.#', '.#.'], LEVEL.text);
        y += 8;
      }
      // What the page is, and ways to follow it.
      if (rows >= 90) {
        y += 3;
        pen.words(3, y, [9, 14], LEVEL.strong, 3);
        y += 6;
        for (const line of [[6, 9, 5, 7], [8, 4, 11, 5], [5, 7, 9], [10, 6, 8], [7, 9]]) {
          if (y > rows - 24) break;
          pen.words(3, y, line, LEVEL.text);
          y += 3;
        }
        [[7], [7], [6]].forEach((name, i) => {
          const top = rows - 22 + i * 7;
          pen.box(3, top, w - 4, 6, LEVEL.frame, 0.22);
          pen.words(Math.floor(3 + (w - 4 - name[0]) / 2), top + 3, name, LEVEL.strong);
        });
      }
      x0 = w + 2;
    }
    const width = cols - 1 - x0;
    // The calendar is darker than the sidebar, so its events stand out.
    pen.fill(x0, 1, width, rows - 2, 0);

    // The toolbar: which events, and by day, week or month.
    let y = 3;
    if (sidebar) {
      pen.box(x0 + 3, y, 17, 7, LEVEL.edge, LEVEL.surface);
      pen.box(x0 + 5, y + 2, 3, 3, LEVEL.strong, 0);
      pen.words(x0 + 10, y + 3, [6], LEVEL.text);
    } else {
      logo(pen, 4, 0);
    }
    const tabs = cols - (sidebar ? Math.round(width / 2) + 19 : 42);
    // A very narrow window has room for the logo alone.
    for (const [i, length] of (sidebar || tabs >= 48 ? [3, 4, 5] : []).entries()) {
      const at = tabs + i * 13;
      pen.box(at, y, 14, 7, LEVEL.edge, i === 1 ? LEVEL.frame : 0);
      pen.words(at + 7 - Math.ceil(length / 2), y + 3, [length], i === 1 ? LEVEL.strong : LEVEL.text);
    }
    y = 13;
    pen.fill(x0, y, width, 1, LEVEL.edge);

    // The week.
    y += 3;
    pen.text(x0 + 4, y + 1, 'APR 8-14', LEVEL.strong);
    for (const [i, shape] of [['..#', '.#.', '#..', '.#.', '..#'], ['#..', '.#.', '..#', '.#.', '#..']].entries()) {
      pen.box(cols - 17 + i * 8, y, 7, 7, LEVEL.edge, LEVEL.surface);
      pen.shape(cols - 15 + i * 8, y + 1, shape, LEVEL.text);
    }
    y += 9;
    pen.fill(x0, y, width, 1, LEVEL.edge);

    // The days, ruled down to the foot, and today picked out.
    const days = width >= 96 ? 7 : 5;
    const left = x0 + 1;
    const day = (width - 1) / days;
    const dayX = (d: number) => left + Math.round(d * day);
    const today = 3;
    for (let d = 0; d < days; d++) {
      if (d) pen.fill(dayX(d), y + 1, 1, rows - y - 2, LEVEL.surface);
      pen.text(dayX(d) + 3, y + 3, String(8 + d), d === today ? LEVEL.strong : LEVEL.text);
      pen.words(dayX(d) + 3, y + 10, [3], d === today ? LEVEL.strong : LEVEL.faint);
    }
    y += 14;
    // Now creeps through today.
    const now = dayX(today) + Math.round(day * (0.25 + 0.5 * ((since / 60) % 1)));
    pen.fill(now, y - 13, 1, rows - y + 12, LEVEL.strong);

    // The lanes.
    let lane = 0;
    const chosen = choice.at;
    for (const [g, group] of GROUPS.entries()) {
      if (y + 13 > rows) break;
      pen.shape(x0 + 3, y, MARKERS[group.marker], LEVEL.strong);
      pen.words(x0 + 10, y + 2, group.title, LEVEL.strong);
      y += 7;
      for (const [l, { events, name }] of group.lanes.entries()) {
        if (y + 6 > rows - 1) break;
        // They sweep in from the left, a lane at a time.
        const swept = settle((since - lane * 0.08) / 0.7);
        const edge = x0 + Math.round(width * swept);
        lane++;
        events.forEach(([from, length], e) => {
          const at = dayX(from) + 1;
          if (from >= days) return;
          const w = Math.min(dayX(from + length), cols - 1) - at;
          const active = g === chosen[0] && l === chosen[1] && e === Math.min(chosen[2], events.length - 1) && into > 0.3;
          pen.clip(x0, y, edge - x0, 5, () => {
            pen.round(at, y, w, 5, 1, active ? LEVEL.strong : LEVEL.faint, active ? LEVEL.strong : LEVEL.edge);
            // As much of the name as fits.
            let room = w - 4;
            const fits = name.filter((n) => (room -= n + 2) >= -2);
            pen.words(at + 2, y + 2, fits.length ? fits : [Math.max(0, w - 4)], active ? 0 : LEVEL.strong);
          });
        });
        y += 6;
      }
      y += 3;
    }

    // The chosen event's details, which slide in and out again before the next.
    if (cols < 108) return;
    const panel = 33;
    const shown = settle((into - 0.5) / 0.5) * (1 - settle((into - TURN + 0.35) / 0.35));
    if (shown <= 0) return;
    const at = cols - 1 - Math.round(panel * shown);
    pen.clip(x0, 14, width, rows - 15, () => {
      pen.fill(at, 14, panel, rows - 15, LEVEL.surface);
      pen.fill(at, 14, 1, rows - 15, LEVEL.strong);
      pen.box(at + panel - 10, 17, 7, 7, LEVEL.edge, 0);
      pen.shape(at + panel - 8, 19, ['#.#', '.#.', '#.#'], LEVEL.strong);
      let top = 27;
      const tallness = Math.min(20, Math.round(rows * 0.2));
      pen.shade(at + 4, top, panel - 7, tallness, (u, v) => pictures[choice.art](u, v, (panel - 7) / tallness, t));
      top += tallness + 3;
      for (const line of choice.title) {
        pen.words(at + 4, top, line, LEVEL.strong, 2);
        top += 4;
      }
      // How long it has left.
      const remaining = Math.max(0, choice.left - Math.floor(into));
      const clock = `${two(Math.floor(remaining / 3600))}:${two(Math.floor(remaining / 60) % 60)}:${two(remaining % 60)}`;
      top += 2;
      pen.ring(at + 6, top + 2, 2, LEVEL.strong);
      pen.fill(at + 6, top + 1, 1, 2, LEVEL.strong);
      pen.text(at + 11, top, clock, LEVEL.strong);
      top += 8;
      pen.fill(at + 4, top, panel - 7, 1, LEVEL.edge);
      top += 3;
      // What it is, then guides to it.
      choice.copy.forEach((line, i) => {
        if (into > 0.9 + i * 0.1 && top + i * 3 < rows - 2) pen.words(at + 4, top + i * 3, line, LEVEL.text);
      });
      top += choice.copy.length * 3 + 3;
      for (const [i, length] of [18, 14, 21].entries()) {
        if (top + i * 4 + 2 >= rows - 1 || into < 1.4 + i * 0.1) break;
        pen.fill(at + 4, top + i * 4, 1, 1, LEVEL.strong);
        pen.words(at + 7, top + i * 4, [length], LEVEL.strong);
      }
    });
  },
};
