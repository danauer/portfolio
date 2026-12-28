/** What a screen draws with: a grid of cells, one dot each, where a dot has a brightness from 0 to 1 and one of two inks. */

/** How bright each part of an interface is. */
export const LEVEL = { surface: 0.2, sidebar: 0.08, card: 0, edge: 0.3, frame: 0.55, faint: 0.36, text: 0.62, strong: 1 };

/** Seconds a window takes to open, row by row. A screen's own animation starts after it. */
export const OPEN = 0.9;

export interface Screen {
  /** Draws the screen as it stands `t` seconds in. `variant` is the canvas's data-variant, for a screen with several,
   *  and `hover` its data-hover. */
  paint(pen: Pen, t: number, variant: string, hover: string): void;
  /** The moment shown when reduced motion is on. */
  still: number;
  /** A strip rather than a window: it can be any height, is simply there rather than opening, and starts over at 0
   *  when its variant changes. */
  strip?: boolean;
  /** Areas left empty for real content, in cells. The box gets each one's place as --name-x, -y, -w and -h. */
  slots?(cols: number, rows: number): Record<string, Rect>;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const clamp01 = (n: number) => Math.min(Math.max(n, 0), 1);
/** Eases out: quick at first, then settling. */
export const settle = (n: number) => 1 - (1 - clamp01(n)) ** 3;
export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;

/* Characters three cells wide and five tall, each row's cells as bits. */
const GLYPHS: Record<string, number[]> = {
  0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [7, 1, 7, 4, 7], 3: [7, 1, 7, 1, 7], 4: [5, 5, 7, 1, 1],
  5: [7, 4, 7, 1, 7], 6: [7, 4, 7, 5, 7], 7: [7, 1, 1, 1, 1], 8: [7, 5, 7, 5, 7], 9: [7, 5, 7, 1, 7],
  A: [2, 5, 7, 5, 5], E: [7, 4, 6, 4, 7], G: [7, 4, 5, 5, 7], M: [5, 7, 7, 5, 5], N: [6, 5, 5, 5, 5],
  O: [7, 5, 5, 5, 7], P: [7, 5, 7, 4, 4], S: [7, 4, 7, 1, 7], T: [7, 2, 2, 2, 2], V: [5, 5, 5, 5, 2],
  B: [6, 5, 6, 5, 6], C: [7, 4, 4, 4, 7], F: [7, 4, 6, 4, 4], K: [5, 5, 6, 5, 5], L: [4, 4, 4, 4, 7],
  R: [6, 5, 6, 5, 5], Y: [5, 5, 2, 2, 2],
  '-': [0, 0, 7, 0, 0], '+': [0, 2, 7, 2, 0], '%': [5, 1, 2, 4, 5],
};
/* The narrow ones, a single cell wide. */
const NARROW: Record<string, number[]> = { '.': [0, 0, 0, 0, 1], ',': [0, 0, 0, 1, 1], ':': [0, 1, 0, 1, 0], I: [1, 1, 1, 1, 1] };

export class Pen {
  readonly grid: Float32Array<ArrayBuffer>;
  /** Which ink each dot takes: 0 for the text color, 1 for the accent, and 2 or 3 for a second or third. */
  readonly inks: Uint8Array<ArrayBuffer>;
  private ink = 0;
  private bounds: [number, number, number, number];

  constructor(
    readonly cols: number,
    readonly rows: number,
    /** The ink is dark, on a light page. */
    readonly dark = false,
  ) {
    this.grid = new Float32Array(cols * rows);
    this.inks = new Uint8Array(cols * rows);
    this.bounds = [0, 0, cols, rows];
  }

  dot(x: number, y: number, level: number) {
    const [x0, y0, x1, y1] = this.bounds;
    if (x < x0 || y < y0 || x >= x1 || y >= y1) return;
    this.grid[y * this.cols + x] = level;
    this.inks[y * this.cols + x] = this.ink;
  }

  fill(x: number, y: number, w: number, h: number, level: number) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.dot(i, j, level);
  }

  /** An outline with its corners rounded off by a cell. */
  box(x: number, y: number, w: number, h: number, edge: number, inside: number) {
    this.fill(x + 1, y + 1, w - 2, h - 2, inside);
    this.fill(x + 1, y, w - 2, 1, edge);
    this.fill(x + 1, y + h - 1, w - 2, 1, edge);
    this.fill(x, y + 1, 1, h - 2, edge);
    this.fill(x + w - 1, y + 1, 1, h - 2, edge);
  }

  /** A box whose corners take a radius: 0 is square, and half its height makes a pill. */
  round(x: number, y: number, w: number, h: number, r: number, edge: number, inside: number | null) {
    const within = (i: number, j: number) =>
      i >= 0 && j >= 0 && i < w && j < h && Math.hypot(Math.max(r - i - 0.5, i + 0.5 - w + r, 0), Math.max(r - j - 0.5, j + 0.5 - h + r, 0)) <= Math.max(r - 0.4, 0);
    for (let j = 0; j < h; j++) {
      const corner = j < r || j >= h - r;
      for (let i = 0; i < w; i++) {
        // Away from the corners it's plain: an edge around an inside.
        const plain = !corner || (i >= r && i < w - r);
        if (!plain && !within(i, j)) continue;
        const rim = i === 0 || j === 0 || i === w - 1 || j === h - 1 || (!plain && !(within(i - 1, j) && within(i + 1, j) && within(i, j - 1) && within(i, j + 1)));
        if (rim) this.dot(x + i, y + j, edge);
        else if (inside !== null) this.dot(x + i, y + j, inside);
      }
    }
  }

  /** Runs `draw` in the accent ink, or another of the three accents. */
  accent(draw: () => void, which = 1) {
    this.ink = which;
    draw();
    this.ink = 0;
  }

  /** The levels that come out white and black, whichever way round the theme is. */
  get white() {
    return this.dark ? 0 : LEVEL.strong;
  }
  get black() {
    return this.dark ? LEVEL.strong : 0;
  }

  /** Fills an oval. */
  oval(cx: number, cy: number, rx: number, ry: number, level: number) {
    for (let j = Math.floor(cy - ry); j <= cy + ry; j++)
      for (let i = Math.floor(cx - rx); i <= cx + rx; i++) if (Math.hypot((i - cx) / rx, (j - cy) / ry) <= 1) this.dot(i, j, level);
  }

  /** The window itself. */
  window(surface = LEVEL.surface) {
    this.box(0, 0, this.cols, this.rows, LEVEL.frame, surface);
  }

  /** Words, as runs of dots with a gap between them. */
  words(x: number, y: number, lengths: number[], level: number, h = 1) {
    for (const length of lengths) {
      this.fill(x, y, length, h, level);
      x += length + 2;
    }
  }

  /** Real characters, five cells tall at a scale of 1. Returns how wide they came out. */
  text(x: number, y: number, value: string, level: number, gap = 1, scale = 1) {
    let at = x;
    for (const char of value) {
      const width = char in NARROW ? 1 : 3;
      (NARROW[char] ?? GLYPHS[char] ?? []).forEach((bits, row) => {
        for (let b = 0; b < width; b++) if (bits & (1 << (width - 1 - b))) this.fill(at + b * scale, y + row * scale, scale, scale, level);
      });
      at += (width + gap) * scale;
    }
    return at - gap * scale - x;
  }

  static textWidth(value: string, gap = 1) {
    return [...value].reduce((sum, char) => sum + (char in NARROW ? 1 : 3) + gap, -gap);
  }

  /** A shape made of strings, where # is a dot. */
  shape(x: number, y: number, rows: string[], level: number) {
    rows.forEach((row, j) => [...row].forEach((c, i) => c === '#' && this.dot(x + i, y + j, level)));
  }

  disc(cx: number, cy: number, r: number, level: number) {
    for (let j = Math.floor(cy - r); j <= cy + r; j++)
      for (let i = Math.floor(cx - r); i <= cx + r; i++) if (Math.hypot(i - cx, j - cy) <= r + 0.3) this.dot(i, j, level);
  }

  /** A one-dot circle, or the part of it from `from` to `to` in turns clockwise from the top. */
  ring(cx: number, cy: number, r: number, level: number, from = 0, to = 1) {
    for (let j = Math.floor(cy - r - 1); j <= cy + r + 1; j++) {
      for (let i = Math.floor(cx - r - 1); i <= cx + r + 1; i++) {
        if (Math.abs(Math.hypot(i - cx, j - cy) - r) >= 0.5) continue;
        const turn = (Math.atan2(i - cx, cy - j) / (2 * Math.PI) + 1) % 1;
        if (to - from >= 1 || (turn - from + 2) % 1 <= to - from) this.dot(i, j, level);
      }
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, level: number) {
    const steps = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let s = 0; s <= steps; s++) this.dot(Math.round(mix(x0, x1, s / steps)), Math.round(mix(y0, y1, s / steps)), level);
  }

  /** Fills an area from a function of the cell and its place in the area (0-1 across and down). Null leaves a cell be. */
  shade(x: number, y: number, w: number, h: number, level: (u: number, v: number, i: number, j: number) => number | null) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const value = level((i + 0.5) / w, (j + 0.5) / h, i, j);
        if (value !== null) this.dot(x + i, y + j, clamp01(value));
      }
    }
  }

  /** Runs `draw` with everything outside an area left alone. */
  clip(x: number, y: number, w: number, h: number, draw: () => void) {
    const before = this.bounds;
    this.bounds = [Math.max(x, before[0]), Math.max(y, before[1]), Math.min(x + w, before[2]), Math.min(y + h, before[3])];
    draw();
    this.bounds = before;
  }
}
