/**
 * A board of design system parts laid out like bricks: navigation, type, buttons, tabs, a score, metrics, sentiment and
 * a date range. Its variants are the systems, which differ in their logo, corners, buttons and wording, and in the
 * accent. The type brick is left empty for real text. One thing moves at a time, as if someone were using it.
 */
import { eyes } from './firstlook';
import { logo as gamespotLogo } from './gamespot';
import { clamp01, LEVEL, mix, OPEN, Pen, settle, type Rect, type Screen } from './pen';

interface System {
  /** Corners of the bricks and of the controls, in cells. */
  brick: number;
  control: number;
  /** Buttons are filled, or only outlined. */
  filled: boolean;
  /** How long the words are: navigation, the metrics' names, the sentiment's title and the two saved ranges. */
  nav: number[];
  metrics: number[][];
  title: number[];
  ranges: number[][];
  logo(pen: Pen, x: number, y: number, t: number): void;
}

export const CREATORS = ['...######', '...######', '...######', '######...', '######...', '######...', '...######', '...######', '...######'];

/** A mark in the accent, then the name. */
const marked = (mark: string[], name: string) => (pen: Pen, x: number, y: number) => {
  pen.accent(() => pen.shape(x, y + Math.floor((13 - mark.length) / 2), mark, LEVEL.strong));
  pen.text(x + mark[0].length + 4, y + 4, name, LEVEL.strong);
};

const SYSTEMS: Record<string, System> = {
  gamespot: {
    brick: 2, control: 1, filled: true,
    nav: [6, 10, 9], metrics: [[10, 13], [8, 8], [14, 11]], title: [13, 16], ranges: [[4, 7], [11, 9]],
    logo: (pen, x, y, t) => gamespotLogo(pen, x, y, t, true),
  },
  'comic-vine': {
    brick: 0, control: 1, filled: false,
    nav: [9, 14, 9], metrics: [[6, 7], [7, 8], [5, 17]], title: [9, 14], ranges: [[14, 6], [9, 12]],
    logo(pen, x, y) {
      pen.accent(() => pen.text(x, y + 1, 'COMIC', LEVEL.strong));
      pen.text(x + 6, y + 7, 'VINE', LEVEL.strong);
    },
  },
  firstlook: {
    brick: 3, control: 2, filled: true,
    nav: [12, 10, 13], metrics: [[11, 11], [7, 11], [6, 4, 6, 10]], title: [13, 14], ranges: [[8, 9], [12, 2]],
    logo(pen, x, y, t) {
      pen.accent(() => pen.round(x - 1, y + 1, 15, 10, 3, LEVEL.strong, null));
      eyes(pen, x, y + 2, Math.floor(t / 2.4) % 3, t);
      pen.text(x + 18, y + 4, 'FIRSTLOOK.GG', LEVEL.strong);
    },
  },
  creators: {
    brick: 3, control: 2, filled: true,
    nav: [14, 8, 11], metrics: [[11, 11], [7, 11], [6, 4, 6, 10]], title: [7, 14], ranges: [[10, 13], [7, 6]],
    logo: marked(CREATORS, 'CREATORS.GG'),
  },
};

/** The figures, in two sets that take turns. */
const METRICS = [
  { value: [717, 742], change: ['+24%', '+3%'], points: [[0.2, 0.15, 0.4, 0.3, 0.65, 0.8, 0.8], [0.15, 0.4, 0.3, 0.65, 0.8, 0.8, 0.95]] },
  { value: [56789, 61204], change: ['-34%', '+8%'], points: [[0.75, 0.8, 0.55, 0.65, 0.25, 0.1, 0.1], [0.8, 0.55, 0.65, 0.25, 0.1, 0.1, 0.45]] },
  { value: [3231, 3390], change: ['+12%', '+5%'], points: [[0.1, 0.3, 0.25, 0.5, 0.45, 0.7, 0.9], [0.3, 0.25, 0.5, 0.45, 0.7, 0.9, 0.85]] },
];
const FEELINGS = [431, 143, 96, 64];
const SCORES = [9, 7, 8];
// Two saved ranges, in a month of 31 days that starts on a Friday.
const RANGES = [[18, 24], [4, 8]];
const FIRST = 5;

const NAV = 17;
const TOP = 64;
const BUTTONS = 34;
const METRIC = 36;
const DATES = 66;
const GAP = 3;

type Bricks = Record<'nav' | 'type', Rect> & Partial<Record<'buttons' | 'tabs' | 'score' | 'metrics' | 'sentiment' | 'dates', Rect>>;

/** Where the bricks go: three columns, two, or one on a phone. HomeSystems.astro sets the heights to match. */
function bricks(cols: number): Bricks {
  const nav = { x: 0, y: 0, w: cols, h: NAV };
  const y = NAV + GAP;
  if (cols >= 200) {
    const w = Math.floor((cols - 2 * GAP) / 3);
    const [x2, x3] = [w + GAP, 2 * (w + GAP)];
    const last = cols - x3;
    const y2 = y + TOP + GAP;
    return {
      nav,
      type: { x: 0, y, w, h: TOP },
      buttons: { x: x2, y, w, h: BUTTONS },
      tabs: { x: x2, y: y + BUTTONS + GAP, w, h: TOP - BUTTONS - GAP },
      score: { x: x3, y, w: last, h: TOP },
      metrics: { x: 0, y: y2, w: x3 - GAP, h: METRIC },
      sentiment: { x: 0, y: y2 + METRIC + GAP, w: x3 - GAP, h: DATES - METRIC - GAP },
      dates: { x: x3, y: y2, w: last, h: DATES },
    };
  }
  if (cols >= 144) {
    const w = Math.floor((cols - GAP) / 2);
    const x2 = w + GAP;
    const right = cols - x2;
    const y2 = y + TOP + GAP;
    const y3 = y2 + METRIC + GAP;
    return {
      nav,
      type: { x: 0, y, w, h: TOP },
      buttons: { x: x2, y, w: right, h: BUTTONS },
      tabs: { x: x2, y: y + BUTTONS + GAP, w: right, h: TOP - BUTTONS - GAP },
      metrics: { x: 0, y: y2, w: cols, h: METRIC },
      dates: { x: 0, y: y3, w, h: DATES },
      score: { x: x2, y: y3, w: right, h: METRIC },
      sentiment: { x: x2, y: y3 + METRIC + GAP, w: right, h: DATES - METRIC - GAP },
    };
  }
  const type = 44;
  const y2 = y + type + GAP;
  const y3 = y2 + BUTTONS + GAP;
  const y4 = y3 + METRIC + GAP;
  return {
    nav,
    type: { x: 0, y, w: cols, h: type },
    buttons: { x: 0, y: y2, w: cols, h: BUTTONS },
    metrics: { x: 0, y: y3, w: cols, h: METRIC },
    dates: { x: 0, y: y4, w: cols, h: DATES },
    score: { x: 0, y: y4 + DATES + GAP, w: cols, h: METRIC },
  };
}

/** Which of `count` things is chosen when the choice moves on every `every` seconds, the one before, and how long since. */
function beat(since: number, every: number, offset: number, count: number) {
  const n = Math.max(0, Math.floor((since - offset) / every));
  return { now: n % count, before: n ? (n - 1) % count : 0, into: n ? since - offset - n * every : 9 };
}

const thousands = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
const sum = (values: number[], gap = 2) => values.reduce((total, value) => total + value + gap, -gap);

export const systems: Screen = {
  still: OPEN + 3.5,
  slots: (cols) => ({ type: bricks(cols).type }),
  paint(pen, t, variant) {
    const system = SYSTEMS[variant] ?? SYSTEMS.gamespot;
    const { cols } = pen;
    const at = bricks(cols);
    const since = Math.max(0, t - OPEN);

    const brick = (r: Rect | undefined, caption: number, draw: (x: number, y: number, w: number, r: Rect) => void) => {
      if (!r) return;
      pen.round(r.x, r.y, r.w, r.h, system.brick, 0.42, 0);
      if (caption) pen.words(r.x + 5, r.y + 4, [caption], LEVEL.faint);
      draw(r.x + 5, r.y + 4, r.w - 10, r);
    };
    /** A button, or a pill when it's one of a set: filled with the accent when it's chosen, outlined when it's not. */
    const button = (x: number, y: number, words: number[], h: number, on: number) => {
      const w = sum(words) + 8;
      const r = Math.min(system.control, Math.floor(h / 2));
      const middle = y + Math.floor(h / 2);
      if (on) {
        pen.accent(() => pen.round(x, y, w, h, r, on, system.filled ? on : 0));
        if (system.filled) pen.words(x + 4, middle, words, 0);
        else pen.accent(() => pen.words(x + 4, middle, words, on));
      } else {
        pen.round(x, y, w, h, r, LEVEL.edge, 0);
        pen.words(x + 4, middle, words, LEVEL.text);
      }
      return w;
    };
    /** Words in a row with a line under the chosen one, which slides along to the next. */
    const tabs = (x: number, y: number, lengths: number[], gap: number, under: number, every: number, offset: number) => {
      const { now, before, into } = beat(since, every, offset, lengths.length);
      const left = (i: number) => x + sum(lengths.slice(0, i), gap) + gap;
      lengths.forEach((length, i) => pen.fill(left(i), y, length, 1, i === now ? LEVEL.strong : LEVEL.text));
      const go = settle(into / 0.5);
      const from = Math.round(mix(left(before), left(now), go));
      pen.accent(() => pen.fill(from, y + under, Math.round(mix(lengths[before], lengths[now], go)), 1, LEVEL.strong));
    };

    // Navigation: the logo, three pages and the tools.
    brick(at.nav, 0, (_x, _y, _w, r) => {
      system.logo(pen, 5, 2, t);
      if (cols >= 144) tabs(cols >= 200 ? 88 : 76, 8, system.nav, 6, 3, 6.4, 3.2);
      const right = r.w - 7;
      pen.ring(right - 1, 7, 2, LEVEL.strong);
      pen.dot(right + 1, 9, LEVEL.strong);
      pen.dot(right + 2, 10, LEVEL.strong);
      if (cols < 144) return;
      pen.shape(right - 14, 5, ['..#..', '.###.', '.###.', '#####', '.....', '..#..'], LEVEL.text);
      if (cols >= 170) pen.disc(right - 21, 8, 2, LEVEL.text);
    });

    // Type is real text, which HomeSystems.astro sets inside this frame.
    pen.round(at.type.x, at.type.y, at.type.w, at.type.h, system.brick, 0.42, 0);

    // Buttons: the first is pressed now and then, and the second follows and unfollows.
    brick(at.buttons, 9, (x, y, w) => {
      const pressed = since % 6.4 > 1.4 && since % 6.4 < 1.6;
      const first = button(x, y + 5, [3, 8], 9, pressed ? 0.55 : 1);
      const following = Math.floor((since + 1.6) / 6.4) % 2 === 1;
      const x2 = x + first + 3;
      if (following) button(x2, y + 5, [3, 13], 9, 1);
      else button(x2, y + 5, [3, 9], 9, 0);
      const r = Math.min(system.control, 4);
      const wide = Math.min(36, w - 24);
      pen.round(x, y + 17, wide, 9, r, system.filled ? 0.4 : LEVEL.frame, system.filled ? 0.4 : 0);
      pen.words(x + 4, y + 21, [5, 4, 11].slice(0, wide < 32 ? 2 : 3), LEVEL.strong);
      pen.shape(x + wide - 6, y + 19, ['#..', '.#.', '..#', '.#.', '#..'], LEVEL.strong);
      // Two round ones: a comment, and a like that lands after the follow.
      pen.disc(x + wide + 7, y + 21, 4, 0.28);
      pen.shape(x + wide + 5, y + 21, ['#.#.#'], LEVEL.strong);
      const liked = Math.floor((since + 0.8) / 6.4) % 2 === 1;
      const heart = () => {
        pen.disc(x + wide + 18, y + 21, 4, liked ? 1 : 0.28);
        pen.shape(x + wide + 16, y + 19, ['##.##', '#####', '.###.', '..#..'], liked ? 0 : LEVEL.strong);
      };
      if (liked) pen.accent(heart);
      else heart();
      if (w >= wide + 38) pen.text(x + wide + 25, y + 19, liked ? '185' : '184', LEVEL.text);
    });

    // Tabs over a row of filters.
    brick(at.tabs, 6, (x, y, w) => {
      tabs(x, y + 6, [10, 9, 11], 6, 3, 6.4, 1.2);
      const chosen = beat(since, 6.4, 4.2, 3).now;
      let left = x;
      for (const [i, length] of [5, 11, 9].entries()) {
        if (left + length + 8 > x + w) break;
        left += button(left, y + 12, [length], 8, i === chosen ? 1 : 0) + 2;
      }
    });

    // A review score, whose ring fills clockwise.
    brick(at.score, 8, (x, _y, w, r) => {
      const { now, into } = beat(since, 9.6, 0, SCORES.length);
      const filled = settle(((since < 9.6 ? since : into) - 0.4) / 1.6);
      const score = SCORES[now];
      const radius = r.h >= 60 ? 19 : 12;
      const cx = x + Math.floor(w / 2);
      const cy = r.y + Math.floor(r.h / 2) - (r.h >= 60 ? 2 : 1);
      const scale = r.h >= 60 ? 3 : 2;
      for (const k of [0, 1]) {
        pen.ring(cx, cy, radius - k, 0.22);
        pen.accent(() => pen.ring(cx, cy, radius - k, LEVEL.strong, 0, (score / 10) * filled));
      }
      pen.text(cx - Math.floor((3 * scale) / 2), cy - Math.floor((5 * scale) / 2), String(Math.round(score * filled)), LEVEL.strong, 1, scale);
      const verdict = [12, 7, 9][now];
      pen.words(cx - Math.floor(verdict / 2), cy + radius + (r.h >= 60 ? 6 : 3), [verdict], LEVEL.text);
    });

    // Three figures over their lines, the first in the accent. New figures sweep in from the left.
    brick(at.metrics, 11, (x, y, w, r) => {
      const { now, into } = beat(since, 9.6, 5.4, 2);
      const fresh = since < 5.4;
      const sweep = clamp01((fresh ? since - 0.3 : into) / 1.6);
      const count = w >= 120 ? 3 : 2;
      const each = Math.floor((w - (count - 1) * 6) / count);
      const shown = METRICS.slice(0, count);
      // The figures are all one size: the larger if the longest fits, each with its change if there's room beside it.
      const longest = Math.max(...shown.map((metric) => Pen.textWidth(thousands(metric.value[now]))));
      const scale = longest * 2 <= each ? 2 : 1;
      const changes = longest * scale + 18 <= each;
      shown.forEach((metric, m) => {
        const left = x + m * (each + 6);
        pen.words(left, y + 4, system.metrics[m], LEVEL.text);
        const value = thousands(Math.round(mix(fresh ? 0 : metric.value[1 - now], metric.value[now], settle(sweep))));
        const width = pen.text(left, y + 7, value, LEVEL.strong, 1, scale);
        if (changes) pen.text(left + width + 3, y + 7 + (scale - 1) * 5, metric.change[now], LEVEL.text);
        const bottom = r.y + r.h - 5;
        const tall = 9;
        const line = (points: number[], from: number, to: number) => {
          let last: number | null = null;
          for (let i = from; i < to; i++) {
            const p = (i / (each - 1)) * (points.length - 1);
            const k = Math.min(Math.floor(p), points.length - 2);
            const row = bottom - Math.round(mix(points[k], points[k + 1], p - k) * tall);
            for (let j = row + 1; j <= bottom; j++) pen.dot(left + i, j, 0.3 * (1 - (0.6 * (j - row)) / (bottom - row + 1)));
            const start: number = last === null ? row : last < row ? last + 1 : last > row ? last - 1 : row;
            pen.fill(left + i, Math.min(start, row), 1, Math.abs(start - row) + 1, m ? 0.75 : LEVEL.strong);
            last = row;
          }
        };
        const head = Math.round(sweep * each);
        const both = () => {
          line(metric.points[now], 0, head);
          if (!fresh && head < each) line(metric.points[1 - now], head, each);
        };
        if (m) both();
        else pen.accent(both);
      });
    });

    // How people feel, one kind picked out at a time.
    brick(at.sentiment, 13, (x, y, w) => {
      const { now } = beat(since, 4.8, 3.6, FEELINGS.length);
      const total = FEELINGS.reduce((a, b) => a + b);
      const grow = Math.round(settle((since - 0.5) / 1.4) * w);
      pen.fill(x, y + 4, system.title[0], 1, LEVEL.strong);
      pen.fill(x + system.title[0] + 2, y + 4, system.title[1], 1, LEVEL.strong);
      const share = `${Math.round((FEELINGS[now] / total) * 100)}%`;
      pen.text(x + w - 3 - (share.length - 1) * 4, y, share, LEVEL.text);
      let edge = 0;
      FEELINGS.forEach((count, i) => {
        const from = Math.round((edge / total) * w);
        edge += count;
        const to = Math.min(Math.round((edge / total) * w) - (i < 3 ? 1 : 0), grow);
        const bar = () => pen.fill(x + from, y + 7, to - from, 4, i === now ? 1 : [0.45, 0.35, 0.27, 0.2][i]);
        if (to <= from) return;
        if (i === now) pen.accent(bar);
        else bar();
      });
      let left = x;
      for (const [i, count] of FEELINGS.entries()) {
        const label = [11, 15, 6, 11][i];
        const digits = String(count).length * 4 - 1;
        const width = label + digits + 11;
        if (left + width > x + w) break;
        const on = i === now;
        const key = () => pen.round(left, y + 13, width, 9, Math.min(system.control, 4), on ? LEVEL.strong : LEVEL.edge, 0);
        if (on) pen.accent(key);
        else key();
        pen.words(left + 4, y + 17, [label], on ? LEVEL.strong : LEVEL.text);
        pen.text(left + label + 7, y + 15, String(count), on ? LEVEL.strong : LEVEL.text);
        left += width + 2;
      }
    });

    // A month, where one saved range fills in day by day, then the other.
    brick(at.dates, 10, (x, y, w) => {
      const { now, into } = beat(since, 9.6, 7.8, 2);
      const [from, to] = RANGES[now];
      const reached = Math.min(to, from - 1 + Math.ceil(((since < 7.8 ? since - 0.8 : into) / 0.9) * (to - from + 1)));
      const first = button(x, y + 4, system.ranges[0], 8, now === 0 ? 1 : 0);
      if (first + sum(system.ranges[1]) + 10 <= w) button(x + first + 2, y + 4, system.ranges[1], 8, now === 1 ? 1 : 0);
      const pitch = Math.floor((w + 6) / 7);
      const left = x + Math.floor((w - pitch * 7) / 2);
      for (let d = 0; d < 7; d++) pen.fill(left + d * pitch + Math.floor(pitch / 2) - 1, y + 15, 2, 1, LEVEL.faint);
      for (let day = 1; day <= 31; day++) {
        const cell = FIRST + day - 1;
        const cx = left + (cell % 7) * pitch;
        const cy = y + 18 + Math.floor(cell / 7) * 7;
        const within = day >= from && day <= reached;
        const end = within && (day === from || day === reached);
        if (end) pen.accent(() => pen.round(cx, cy, pitch, 7, Math.min(system.control, 2), 0.5, 0.5));
        else if (within) pen.fill(cx, cy, pitch, 7, 0.2);
        const digits = String(day);
        pen.text(cx + Math.round((pitch - digits.length * 4 + 1) / 2), cy + 1, digits, within ? LEVEL.strong : 0.5);
      }
    });
  },
};
