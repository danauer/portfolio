/**
 * Line drawings of interface parts for a pixel field to go around: charts, figures, knobs, sliders and outlined buttons,
 * one dot thick. The dots along a line stay at rest when the pattern lights up those around them, so it can't be seen
 * until then.
 *
 * They pack together like bricks in a grid that starts at the top left and tapers off to the right and below.
 */
import { clamp01, mix, Pen, type Rect } from './pixel-screens/pen';

/** A line drawing: how strong each of its cells is, 0–1. */
interface Shape {
  w: number;
  h: number;
  lines: Float32Array;
}

const LINE = 1;
const SOFT = 0.85;
const FAINT = 0.6;

function drawing(w: number, h: number, draw: (pen: Pen) => void): Shape {
  const pen = new Pen(w, h);
  draw(pen);
  return { w, h, lines: pen.grid };
}

/** A smooth line through points given as heights from 0 at the bottom to 1 at the top. Returns the row it's on in each column. */
function curve(pen: Pen, x: number, y: number, w: number, h: number, points: number[], level: number) {
  const rows: number[] = [];
  let last: number | null = null;
  for (let i = 0; i < w; i++) {
    const p = (i / (w - 1)) * (points.length - 1);
    const k = Math.min(Math.floor(p), points.length - 2);
    const ease = (1 - Math.cos((p - k) * Math.PI)) / 2;
    const row = y + Math.round((1 - mix(points[k], points[k + 1], ease)) * (h - 1));
    // Steep parts are joined up, with no two dots side by side.
    const from: number = last === null || last === row ? row : last < row ? last + 1 : last - 1;
    pen.fill(x + i, Math.min(from, row), 1, Math.abs(from - row) + 1, level);
    rows.push(row);
    last = row;
  }
  return rows;
}

/* Which strokes each digit has, as a clock shows them: top, upper right, lower right, bottom, lower left, upper left, middle. */
const STROKES = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
const STROKE: Record<string, [number, number, number, number]> = {
  a: [0, 0, 5, 1], b: [4, 0, 1, 5], c: [4, 4, 1, 5], d: [0, 8, 5, 1], e: [0, 4, 1, 5], f: [0, 0, 1, 5], g: [0, 4, 5, 1],
};
/** Digits nine cells tall, in lines like everything else. */
function digits(pen: Pen, x: number, y: number, value: string) {
  for (const char of value) {
    if (char === ',') pen.fill(x, y + 8, 1, 2, LINE);
    else for (const stroke of STROKES[Number(char)]) {
      const [a, b, w, h] = STROKE[stroke];
      pen.fill(x + a, y + b, w, h, LINE);
    }
    x += char === ',' ? 3 : 7;
  }
}

const handle = (pen: Pen, x: number, y: number) => pen.fill(x - 1, y - 1, 3, 3, LINE);

/** Two or three lines over some dates, with a day picked out and the first two marked on it. */
const chart = (w: number, day: number, sets: number[][]) =>
  drawing(w, 29, (pen) => {
    const x = Math.round(day * (w - 1));
    for (let j = 0; j < 26; j += 2) pen.dot(x, j, FAINT);
    const bands = sets.length > 2 ? [[1, 15], [11, 7], [20, 6]] : [[1, 16], [14, 11]];
    sets.forEach((points, n) => {
      const rows = curve(pen, 0, bands[n][0], w, bands[n][1], points, [LINE, SOFT, FAINT][n]);
      if (n < 2) handle(pen, x, rows[x]);
    });
    const dates = Math.floor(w / 13);
    for (let i = 0; i < dates; i++) pen.fill(Math.round((i * (w - 3)) / (dates - 1)), 28, 3, 1, FAINT);
  });

const UP = ['..#..', '.#.#.', '#...#'];
const DOWN = ['#...#', '.#.#.', '..#..'];

/** A figure that's going up or down, over its line. */
const trend = (w: number, value: string, up: boolean, label: number[], points: number[]) =>
  drawing(w, 29, (pen) => {
    pen.words(0, 0, label, SOFT);
    pen.shape(0, 7, up ? UP : DOWN, LINE);
    digits(pen, 8, 4, value);
    curve(pen, 0, 17, w, 12, points, LINE);
  });

/** Just a line, as small as a button. */
const sparkline = (w: number, points: number[]) => drawing(w, 11, (pen) => void curve(pen, 0, 0, w, 11, points, LINE));

/** A figure over its line. */
const figure = (w: number, value: string, label: number[], points: number[]) =>
  drawing(w, 29, (pen) => {
    pen.words(0, 0, label, SOFT);
    digits(pen, 0, 4, value);
    curve(pen, 0, 18, w, 11, points, LINE);
  });

/** A knob turned to `turn` (0–1), over its name. */
const knob = (turn: number, name: number) =>
  drawing(25, 29, (pen) => {
    const from = 0.625; // the arc's open at the bottom
    pen.ring(12, 12, 12, FAINT, from, from + 0.75);
    pen.ring(12, 12, 12, LINE, from, from + 0.75 * turn);
    const angle = (from + 0.75 * turn) * 2 * Math.PI;
    pen.line(12 + 3 * Math.sin(angle), 12 - 3 * Math.cos(angle), 12 + 9 * Math.sin(angle), 12 - 9 * Math.cos(angle), LINE);
    pen.fill(12 - Math.floor(name / 2), 27, name, 1, SOFT);
  });

/** A slider under its name and value. A wavy one shakes. */
const slider = (w: number, at: number, name: number, wavy = false) =>
  drawing(w, 9, (pen) => {
    pen.fill(0, 1, name, 1, SOFT);
    pen.fill(w - 5, 1, 5, 1, SOFT);
    const x = Math.round(at * (w - 1));
    for (let i = 0; i < w; i++) if (Math.abs(i - x) > 2) pen.dot(i, 7 + (wavy ? [0, -1, 0, 1][i % 4] : 0), i < x ? LINE : FAINT);
    handle(pen, x, 7);
  });

/** Two upright sliders. */
const faders = (levels: number[]) =>
  drawing(13, 29, (pen) =>
    levels.forEach((level, n) => {
      const x = 1 + n * 10;
      const y = Math.round((1 - level) * 26) + 1;
      for (let j = 0; j < 29; j++) if (Math.abs(j - y) > 2) pen.dot(x, j, j > y ? LINE : FAINT);
      handle(pen, x, y);
    }),
  );

/** Words in an outline: a button or a filter. */
const outlined = (w: number, words: number[]) =>
  drawing(w, 11, (pen) => {
    pen.round(0, 0, w, 11, 2, LINE, null);
    pen.words(5, 5, words, SOFT);
  });

/** Two circles that overlap. */
const venn = (w: number) =>
  drawing(w, 29, (pen) => {
    pen.ring(14, 14, 14, LINE);
    pen.ring(w - 15, 14, 14, SOFT);
  });

/** Everything there is to show, in the order it's handed out. */
const shapes = (): Shape[] => [
  knob(0.62, 9),
  chart(61, 0.35, [[0.35, 0.95, 1, 0.8, 0.65, 0.1, 0.7], [0.1, 0.8, 0.2, 0.5, 0.75, 1, 0.5], [0, 0.3, 1, 0.5, 0, 0.8, 0.4]]),
  trend(31, '22', false, [8, 6], [0.9, 0, 0.55, 0.6, 0.6, 0.75]),
  slider(55, 0.68, 7),
  sparkline(31, [0.1, 0.4, 0.2, 0.7, 0.5, 1]),
  chart(41, 0.4, [[0.1, 0.7, 1, 0.4, 0.6], [0.8, 0.3, 0, 0.6, 1]]),
  drawing(15, 9, (pen) => { // a switch
    pen.round(0, 0, 15, 9, 4, LINE, null);
    pen.ring(10, 4, 2, LINE);
  }),
  trend(31, '136', true, [9], [0.7, 0, 0.55, 0.65, 0.6, 1, 0.6]),
  outlined(25, [4, 9]),
  chart(51, 0.82, [[0.6, 0.2, 0, 0.5, 0.9, 1], [0.2, 0.6, 1, 0.5, 0.3, 0], [0.5, 0, 0.4, 1, 0.6, 0.8]]),
  sparkline(21, [0.8, 1, 0.3, 0.5, 0]),
  drawing(65, 9, (pen) => { // a journey, with today marked
    pen.words(0, 0, [12, 9], SOFT);
    let x = 0;
    for (const [length, level] of [[8, FAINT], [14, SOFT], [22, LINE], [17, SOFT]]) {
      pen.fill(x, 6, length, 1, level);
      x += length + 1;
    }
    pen.fill(40, 4, 1, 5, LINE);
  }),
  knob(0.3, 7),
  figure(41, '56,789', [7, 11], [1, 0.95, 0.6, 0.7, 0.15, 0, 0]),
  outlined(35, [15, 8]),
  chart(61, 0.6, [[0, 0.2, 0.9, 0.6, 0.7, 1], [0.9, 1, 0.3, 0, 0.2, 0.4], [0.2, 0.6, 0.3, 1, 0.7, 0]]),
  drawing(11, 11, (pen) => { // search
    pen.ring(4, 4, 4, LINE);
    pen.line(8, 8, 10, 10, LINE);
  }),
  trend(31, '207', true, [7, 6], [0, 0.05, 0.2, 1, 0.35, 0.5]),
  sparkline(51, [0.2, 0, 0.5, 0.4, 0.9, 0.6, 1]),
  faders([0.55, 0.8]),
  chart(51, 0.2, [[1, 0.6, 0.7, 0.2, 0, 0.3], [0, 0.4, 0.3, 0.9, 1, 0.6]]),
  drawing(45, 7, (pen) => { // tabs
    pen.words(0, 0, [10], LINE);
    pen.words(16, 0, [11, 11], SOFT);
    pen.fill(0, 4, 10, 1, LINE);
  }),
  sparkline(31, [1, 0.7, 0.8, 0.2, 0.3, 0]),
  drawing(29, 29, (pen) => { // a score
    pen.ring(14, 14, 14, FAINT);
    pen.ring(14, 14, 14, LINE, 0, 0.9);
    digits(pen, 12, 10, '9');
  }),
  chart(41, 0.75, [[0.5, 0, 0.3, 1, 0.8], [0.4, 1, 0.7, 0, 0.3]]),
  slider(45, 0.5, 9, true),
  sparkline(21, [0, 0.6, 0.3, 1]),
  knob(0.85, 11),
  figure(31, '717', [11, 11], [0.2, 0.05, 0.45, 0.35, 0.8, 1]),
  venn(45),
  drawing(35, 11, (pen) => { // a menu
    pen.round(0, 0, 35, 11, 2, LINE, null);
    pen.words(5, 5, [6, 9], SOFT);
    pen.shape(26, 4, ['#...#', '.#.#.', '..#..'], LINE);
  }),
  sparkline(41, [0.5, 1, 0.6, 0.1, 0, 0.4, 0.3]),
  slider(55, 0.8, 8),
  outlined(25, [15]),
  faders([0.3, 0.45]),
];

/* The grid's columns are narrow, so a shape takes as many as it needs, and its rows are as tall as a button. */
const COLUMN = 10;
const ROW = 17;
const GAP = 5;
const MARGIN = 3; // kept clear around the areas to avoid

const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
/** Something between 0 and 1 that's always the same for a place. */
const chance = (i: number, j: number) => Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1;

/** A place on the grid with the columns and rows it takes up, the shape that's there now, and how much of the pattern it
 *  holds back (0–1). */
export interface Spot {
  i: number;
  j: number;
  across: number;
  down: number;
  shape: number;
  strength: number;
}

/** Everything's in cells from the top left. */
export class Silhouettes {
  private static shapes: (Shape & { across: number; down: number })[];
  readonly spots: Spot[] = [];
  private next = 0;
  private left: number;
  private top: number;

  /** Lays the grid out clear of the areas in `avoid`, in line with the first one's left edge. It starts at the top, or
   *  under that area when there's no room over it. */
  constructor(
    readonly cols: number,
    readonly rows: number,
    avoid: Rect[] = [],
  ) {
    // A shape can run a cell into the gap under it.
    Silhouettes.shapes ??= shapes().map((shape) => ({ ...shape, across: Math.ceil((shape.w + GAP) / COLUMN), down: Math.ceil((shape.h + GAP - 1) / ROW) }));
    const text = avoid[0];
    this.left = Math.max(2, Math.round(text?.x ?? 8));
    this.top = Math.max(this.left, 5);
    if (text && text.y < this.top + 2 * ROW) this.top = Math.ceil(text.y + text.h) + 6;

    // The rows over the text get shorter on the way down to it.
    const wide = cols - this.left;
    const tall = text && text.y > this.top ? text.y - this.top : rows - this.top;
    const taken = new Set<string>();
    /** How far along the taper a place reaches. */
    const along = (i: number, j: number, across: number, down: number) => ((i + across) * COLUMN) / wide + (0.7 * (j + down - 1) * ROW) / tall;
    const fits = (i: number, j: number, across: number, down: number) => {
      const area = { x: this.left + i * COLUMN, y: this.top + j * ROW, w: across * COLUMN - GAP, h: down * ROW - GAP };
      if (area.x + area.w > cols - 2 || area.y + area.h > rows - 2 || along(i, j, across, down) > 0.95) return false;
      const clear = { x: area.x - MARGIN, y: area.y - MARGIN, w: area.w + 2 * MARGIN, h: area.h + 2 * MARGIN };
      if (avoid.some((other) => overlap(clear, other))) return false;
      for (let a = 0; a < across; a++) for (let d = 0; d < down; d++) if (taken.has(`${i + a},${j + d}`)) return false;
      return true;
    };
    for (let j = 0; j * ROW < rows - this.top; j++) {
      for (let i = 0; i * COLUMN < wide; i++) {
        if (taken.has(`${i},${j}`)) continue;
        // More and more places are left empty toward the end.
        if (chance(i, j) < 0.8 * (along(i, j, 1, 1) - 0.55)) {
          i++;
          continue;
        }
        const shape = this.pick(i, j, (each) => fits(i, j, each.across, each.down));
        if (shape < 0) continue;
        const { across, down } = Silhouettes.shapes[shape];
        for (let a = 0; a < across; a++) for (let d = 0; d < down; d++) taken.add(`${i + a},${j + d}`);
        this.spots.push({ i, j, across, down, shape, strength: 1 - 0.35 * clamp01((along(i, j, across / 2, down) - 0.45) / 0.45) });
      }
    }
  }

  /** The next shape that suits a place: one that isn't showing at all, or else isn't showing nearby. -1 if there's none. */
  private pick(i: number, j: number, suits: (shape: { across: number; down: number }) => boolean) {
    const all = Silhouettes.shapes;
    const order = all.map((_, k) => (this.next + k) % all.length).filter((k) => suits(all[k]));
    const showing = new Set(this.spots.map(({ shape }) => shape));
    const near = new Set(this.spots.filter((spot) => Math.abs(spot.i - i) < 9 && Math.abs(spot.j - j) < 3).map(({ shape }) => shape));
    const found = order.find((k) => !showing.has(k)) ?? order.find((k) => !near.has(k)) ?? -1;
    if (found >= 0) this.next = found + 1;
    return found;
  }

  /** Where a spot's shape goes: at the left of its place, halfway down. */
  place({ i, j, down, shape }: Spot): Rect {
    const { w, h } = Silhouettes.shapes[shape];
    return {
      x: this.left + i * COLUMN,
      y: this.top + j * ROW + Math.max(0, Math.floor((down * ROW - GAP - h) / 2)),
      w,
      h,
    };
  }

  /** Gives a spot another shape that takes up as much of the grid, if there's one to spare. Returns whether there was. */
  change(spot: Spot) {
    const found = this.pick(spot.i, spot.j, ({ across, down }) => across === spot.across && down === spot.down);
    if (found >= 0) spot.shape = found;
    return found >= 0;
  }

  /** How much of the pattern each cell holds back, 0–255, row by row from the bottom as WebGL has them. */
  cells(): Uint8Array<ArrayBuffer> {
    const cells = new Uint8Array(this.cols * this.rows);
    for (const spot of this.spots) {
      const { x, y, w } = this.place(spot);
      Silhouettes.shapes[spot.shape].lines.forEach((line, k) => {
        if (line) cells[(this.rows - 1 - y - Math.floor(k / w)) * this.cols + x + (k % w)] = Math.round(255 * spot.strength * line);
      });
    }
    return cells;
  }
}
