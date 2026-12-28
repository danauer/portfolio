/**
 * FirstLook's Community Activity view: a guide steps through the week's seven days, then a new week's figures sweep in
 * from the left. The sidebar goes when it's narrow, and the lower cards when it's short.
 */
import { clamp01, LEVEL, mix, OPEN, settle, type Pen, type Screen } from './pen';

const DAY = 1.1; // seconds the guide rests on each day
const SWEEP = 1.8; // seconds for a week's figures to sweep in
const WEEK = SWEEP + 7 * DAY + 0.6;

interface Week {
  /** Signals per day (0–1), from the most to the least prominent line. */
  signals: number[][];
  /** Shares of negative, mixed, positive and very positive, adding up to 1, and where the marker sits. */
  sentiment: number[];
  marker: number;
  stats: { value: number; up: boolean; points: number[] }[];
}

const WEEKS: Week[] = [
  {
    signals: [
      [0.58, 0.97, 0.89, 0.78, 0.61, 0.3, 0.72],
      [0.34, 0.52, 0.38, 0.44, 0.5, 0.6, 0.46],
      [0.02, 0.08, 0.22, 0.1, 0.02, 0.14, 0.06],
    ],
    sentiment: [0.08, 0.22, 0.38, 0.32],
    marker: 0.56,
    stats: [
      { value: 22, up: false, points: [0.65, 0, 0.4, 0.4, 0.4, 0.52, 0.52] },
      { value: 136, up: false, points: [0.7, 0, 0.5, 0.76, 0.74, 1, 0.64] },
      { value: 207, up: true, points: [0.1, 0.1, 0.18, 0.3, 1, 0.42, 0.5] },
    ],
  },
  {
    signals: [
      [0.72, 0.5, 0.62, 0.95, 0.9, 0.7, 0.82],
      [0.3, 0.62, 0.42, 0.5, 0.62, 0.36, 0.5],
      [0.06, 0.12, 0.24, 0.16, 0.02, 0.08, 0.2],
    ],
    sentiment: [0.05, 0.14, 0.43, 0.38],
    marker: 0.67,
    stats: [
      { value: 41, up: true, points: [0.3, 0.42, 0.36, 0.6, 0.72, 0.7, 0.96] },
      { value: 188, up: true, points: [0.4, 0.34, 0.62, 0.9, 0.78, 0.6, 0.86] },
      { value: 264, up: true, points: [0.3, 0.5, 0.44, 0.62, 0.58, 0.8, 1] },
    ],
  },
  {
    signals: [
      [0.82, 0.6, 0.4, 0.46, 0.7, 0.92, 0.84],
      [0.5, 0.34, 0.56, 0.66, 0.46, 0.5, 0.58],
      [0.2, 0.1, 0.16, 0.3, 0.12, 0.2, 0.06],
    ],
    sentiment: [0.13, 0.27, 0.34, 0.26],
    marker: 0.47,
    stats: [
      { value: 35, up: false, points: [0.9, 0.7, 0.76, 0.5, 0.3, 0.42, 0.36] },
      { value: 152, up: false, points: [0.8, 1, 0.9, 0.56, 0.4, 0.48, 0.3] },
      { value: 231, up: false, points: [0.95, 0.7, 0.5, 0.56, 0.3, 0.34, 0.44] },
    ],
  },
];

/** A smooth curve through evenly spaced values that never overshoots them (a monotone cubic), at u from 0 to 1. */
function curve(values: number[], u: number) {
  const last = values.length - 1;
  const x = Math.min(Math.max(u, 0), 1) * last;
  const i = Math.min(Math.floor(x), last - 1);
  const slope = (k: number) => values[k + 1] - values[k];
  const tangent = (k: number) => {
    if (k === 0 || k === last) return 0;
    const [a, b] = [slope(k - 1), slope(k)];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const f = x - i;
  const [f2, f3] = [f * f, f * f * f];
  return (
    values[i] * (2 * f3 - 3 * f2 + 1) + tangent(i) * (f3 - 2 * f2 + f) + values[i + 1] * (3 * f2 - 2 * f3) + tangent(i + 1) * (f3 - f2)
  );
}

/** FirstLook's mark: a pair of eyes, 13 × 8, looking left to right (0–2) and blinking now and then. */
export function eyes(pen: Pen, x: number, y: number, look: number, t: number, level = LEVEL.strong) {
  for (const left of [x, x + 7]) {
    if (t % 5.3 > 5.1) {
      pen.fill(left, y + 4, 6, 1, level);
      continue;
    }
    pen.fill(left + 1, y, 4, 8, level);
    pen.fill(left, y + 1, 6, 6, level);
    pen.fill(left + 1 + look, y + 2, 2, 4, 0);
  }
}

export const firstlook: Screen = {
  // The first week with its figures in, and the guide partway along.
  still: OPEN + SWEEP + DAY * 3.5,
  paint(pen: Pen, t: number) {
    const { cols, rows } = pen;

    // Where the loop is: this week and the one it replaces, and how far across the new figures have swept.
    const since = Math.max(0, t - OPEN);
    const turn = Math.floor(since / WEEK);
    const into = since - turn * WEEK;
    const week = WEEKS[turn % WEEKS.length];
    const before = turn > 0 ? WEEKS[(turn - 1) % WEEKS.length] : null;
    const sweep = clamp01(into / SWEEP);
    const settled = settle(sweep);
    const day = into < SWEEP ? -1 : Math.min(6, Math.floor((into - SWEEP) / DAY));
    const ease = (from: number, to: number) => mix(from, to, settled);

    // The window.
    pen.window();

    // The logo's eyes follow the guide across the week.
    const look = day < 0 ? (into < SWEEP * 0.6 ? 0 : 1) : Math.round((day / 6) * 2);

    let x0 = 1;
    const sidebar = cols >= 108;
    if (sidebar) {
      const w = 30;
      pen.fill(1, 1, w, rows - 2, LEVEL.sidebar);
      pen.fill(w + 1, 1, 1, rows - 2, LEVEL.edge);
      eyes(pen, 5, 4, look, t);
      const groups = [[[9], [6, 5], [12]], [[11], [5, 7], [8], [10]], [[7], [9]]];
      let y = 18;
      let item = 0;
      for (const group of groups) {
        if (y + 4 + group.length * 6 > rows - 9) break;
        pen.words(5, y, [8], LEVEL.faint);
        y += 4;
        for (const lengths of group) {
          // The items arrive one by one once the window is open.
          if (t > OPEN + item * 0.09) {
            const active = item === 1;
            if (active) pen.box(3, y - 1, w - 4, 5, LEVEL.frame, 0.22);
            const level = active ? LEVEL.strong : LEVEL.text;
            pen.fill(5, y, 3, 3, level);
            pen.dot(6, y + 1, 0);
            pen.words(11, y + 1, lengths, level);
          }
          y += 6;
          item++;
        }
        y += 2;
      }
      // Whoever's signed in, at the foot.
      pen.fill(3, rows - 9, w - 4, 1, LEVEL.edge);
      pen.fill(6, rows - 7, 3, 5, LEVEL.text);
      pen.fill(5, rows - 6, 5, 3, LEVEL.text);
      pen.words(13, rows - 6, [9], LEVEL.text);
      pen.words(13, rows - 4, [6], LEVEL.faint);
      x0 = w + 2;
    }

    // The top bar: the page's name, and the date range, which flickers as the week changes.
    const x1 = cols - 1;
    if (sidebar) {
      pen.fill(x0 + 4, 4, 3, 3, LEVEL.text);
      pen.dot(x0 + 5, 5, 0);
      pen.words(x0 + 10, 5, [14], LEVEL.text);
    } else {
      eyes(pen, 4, 2, look, t);
    }
    pen.box(x1 - 29, 2, 27, 7, LEVEL.frame, 0);
    const changing = into < SWEEP * 0.5 && Math.floor(into * 10) % 2 === 0;
    pen.words(x1 - 26, 5, [4, 2 + (turn % 3), 5], changing ? LEVEL.faint : LEVEL.strong);
    pen.dot(x1 - 7, 5, LEVEL.text);
    pen.dot(x1 - 6, 6, LEVEL.text);
    pen.dot(x1 - 5, 5, LEVEL.text);
    pen.fill(x0, 11, x1 - x0, 1, LEVEL.edge);

    // The page: a title, the sentiment bar, the week's signals, then three smaller figures.
    const pad = cols >= 130 ? 7 : 4;
    const left = x0 + pad;
    const width = x1 - pad - left;
    let y = 14;
    if (rows >= 74) {
      pen.words(left, y, [18, 13], LEVEL.strong, 2);
      y += 5;
    }

    const sentimentRows = 12;
    pen.box(left, y, width, sentimentRows, LEVEL.edge, LEVEL.card);
    pen.words(left + 3, y + 3, [13, 9], LEVEL.text);
    pen.words(left + 29, y + 3, [10], LEVEL.strong);
    const barWidth = width - 6;
    const barLevels = [0.3, 0.45, 1, 0.65];
    const grow = before ? 1 : settled;
    let edge = 0;
    week.sentiment.forEach((share, i) => {
      const from = Math.round(edge * barWidth);
      edge += before ? ease(before.sentiment[i], share) : share;
      const to = Math.min(Math.round(edge * barWidth) - (i < 3 ? 1 : 0), Math.round(grow * barWidth));
      // The bar's ends are rounded off.
      for (let x = from; x < to; x++) {
        const end = x === 0 || x === barWidth - 1;
        pen.fill(left + 3 + x, y + 6 + (end ? 1 : 0), 1, end ? 1 : 3, barLevels[i]);
      }
    });
    const marker = left + 3 + Math.round((before ? ease(before.marker, week.marker) : settled * week.marker) * barWidth);
    pen.fill(marker - 1, y + 6, 3, 3, 0);
    pen.fill(marker, y + 5, 1, 5, LEVEL.strong);
    y += sentimentRows + 2;

    /** Draws one line across `w` cells from the bottom up, taking the new week's values up to the sweep. */
    const line = (x: number, bottom: number, w: number, h: number, now: number[], then: number[] | null, level: number, area = false) => {
      const head = Math.floor(sweep * (w + 1));
      let last: number | null = null;
      for (let i = 0; i < w; i++) {
        const values = i < head ? now : then;
        if (i === head) last = null;
        if (!values) break;
        const row = bottom - Math.round(curve(values, i / (w - 1)) * (h - 1));
        // Fill the steep parts, so the line has no gaps.
        const from: number = last === null ? row : last < row ? last + 1 : last > row ? last - 1 : row;
        if (area) for (let j = row + 1; j <= bottom; j++) pen.dot(x + i, j, 0.5 * (1 - (0.7 * (j - row)) / (bottom - row + 1)));
        pen.fill(x + i, Math.min(from, row), 1, Math.abs(from - row) + 1, level);
        last = row;
      }
    };

    const showStats = rows - y >= 40;
    const statRows = showStats ? Math.min(22, Math.round((rows - y) * 0.38)) : 0;
    const chartRows = rows - y - 4 - (showStats ? statRows + 2 : 0);
    if (chartRows >= 12) {
      pen.box(left, y, width, chartRows, LEVEL.edge, LEVEL.card);
      // A short chart does without its heading, to leave the lines some height.
      const heading = chartRows >= 20;
      if (heading) pen.words(left + 3, y + 3, [10, 6, 9], LEVEL.text);
      const plot = { x: left + 5, w: width - 10, top: y + (heading ? 6 : 2), bottom: y + chartRows - 6 };
      const dayX = (d: number) => plot.x + Math.round((d / 6) * (plot.w - 1));
      for (let d = 0; d < 7; d++) pen.fill(dayX(d) - 1, plot.bottom + 2, 3, 1, d === day ? LEVEL.strong : LEVEL.faint);
      // The guide, dotted at every other cell.
      if (day >= 0) for (let j = plot.top; j <= plot.bottom; j += 2) pen.dot(dayX(day), j, LEVEL.faint);
      const h = plot.bottom - plot.top;
      const levels = [1, 0.6, 0.4];
      for (let s = 2; s >= 0; s--) line(plot.x, plot.bottom, plot.w, h, week.signals[s], before && before.signals[s], levels[s]);
      if (day >= 0) {
        week.signals.forEach((values, s) => {
          if (s < 2) pen.fill(dayX(day) - 1, plot.bottom - Math.round(values[day] * (h - 1)) - 1, 3, 3, levels[s]);
        });
      }
      y += chartRows + 2;
    }

    if (showStats) {
      const count = width >= 84 ? 3 : 2;
      const w = Math.floor((width - (count - 1) * 2) / count);
      for (let c = 0; c < count; c++) {
        const x = left + c * (w + 2);
        // The last card takes up any cells left over.
        const cardWidth = c === count - 1 ? left + width - x : w;
        const stat = week.stats[c];
        pen.box(x, y, cardWidth, statRows, LEVEL.edge, LEVEL.card);
        pen.words(x + 3, y + 2, [[8, 6], [9], [7, 6]][c], LEVEL.text);
        // A double chevron, up or down, then the figure.
        for (const k of [0, 2]) {
          const tip = y + 5 + k + (stat.up ? 0 : 1);
          const wing = y + 5 + k + (stat.up ? 1 : 0);
          pen.dot(x + 4, tip, LEVEL.text);
          pen.dot(x + 3, wing, LEVEL.text);
          pen.dot(x + 5, wing, LEVEL.text);
        }
        const value = Math.round(ease(before ? before.stats[c].value : 0, stat.value));
        pen.text(x + 8, y + 4, String(value), LEVEL.strong);
        const sparkRows = statRows - 11;
        if (sparkRows >= 4) line(x + 3, y + statRows - 3, cardWidth - 6, sparkRows, stat.points, before && before.stats[c].points, 0.85, true);
      }
    }
  },
};
