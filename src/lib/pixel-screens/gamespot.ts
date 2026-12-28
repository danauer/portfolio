/**
 * GameSpot's reviews page: a featured review whose score fills in around its ring, over the latest reviews. The feature
 * moves along the row beneath it, one review at a time.
 */
import { pictures } from './art';
import { clamp01, LEVEL, OPEN, settle, type Pen, type Screen } from './pen';

const TURN = 6.5; // seconds on each review
const SWEEP = 1.3; // seconds for its picture to sweep in

const REVIEWS = [
  { score: 9, art: 0, title: [[11, 6], [9, 12]], copy: [[8, 4, 11, 6], [5, 9, 7, 8], [10, 6, 9]] },
  { score: 7, art: 1, title: [[8, 10], [13]], copy: [[6, 9, 5, 9], [11, 4, 12], [7, 8]] },
  { score: 8, art: 2, title: [[14, 5], [8, 7]], copy: [[9, 6, 12], [4, 10, 6, 7], [12, 5, 6]] },
  { score: 9, art: 3, title: [[7, 7, 6], [15]], copy: [[5, 11, 9], [8, 7, 4, 8], [6, 11]] },
];

/** The logo: eight letters in a chain of circles, with the burst behind the O. 65 × 13, or one circle when it's tight. */
export function logo(pen: Pen, x: number, y: number, t: number, whole: boolean, level = LEVEL.strong) {
  if (!whole) {
    pen.ring(x + 4, y + 4, 4, level);
    pen.text(x + 3, y + 2, 'G', level);
    return;
  }
  const cy = y + 6;
  const spot = x + 4 + 6 * 8;
  // The burst's points go in and out by a dot.
  for (let k = 0; k < 14; k++) {
    const angle = ((k + 0.5) / 14) * 2 * Math.PI;
    if (Math.abs(Math.cos(angle)) > 0.85) continue;
    const reach = 5.6 + ((k + Math.floor(t * 2.5)) % 2);
    pen.line(spot + Math.cos(angle) * 5, cy + Math.sin(angle) * 5, spot + Math.cos(angle) * reach, cy + Math.sin(angle) * reach, LEVEL.strong);
  }
  [...'GAMESPOT'].forEach((letter, i) => {
    pen.ring(x + 4 + i * 8, cy, 4, i === 6 ? LEVEL.text : LEVEL.faint);
    pen.text(x + 3 + i * 8, cy - 2, letter, LEVEL.strong);
  });
}

/** A score in its ring, which fills clockwise. */
function score(pen: Pen, cx: number, cy: number, r: number, value: number, filled: number) {
  pen.disc(cx, cy, r, 0);
  pen.ring(cx, cy, r, LEVEL.edge);
  pen.ring(cx, cy, r, LEVEL.strong, 0, (value / 10) * filled);
  pen.text(cx - 1, cy - 2, String(Math.round(value * filled)), LEVEL.strong);
}

export const gamespot: Screen = {
  still: OPEN + 4,
  paint(pen, t) {
    const { cols, rows } = pen;
    const since = Math.max(0, t - OPEN);
    const turn = Math.floor(since / TURN);
    const into = since - turn * TURN;
    const now = turn % REVIEWS.length;
    const review = REVIEWS[now];
    const before = turn > 0 ? REVIEWS[(turn - 1) % REVIEWS.length] : null;
    const sweep = clamp01(into / SWEEP);
    const filled = settle((into - 0.3) / 1.5);
    const wide = cols >= 108;
    pen.window(0.12);

    // Navigation, with Reviews chosen.
    const bar = wide ? 15 : 11;
    pen.fill(1, 1, cols - 2, bar - 1, 0);
    pen.fill(1, bar, cols - 2, 1, LEVEL.edge);
    logo(pen, 4, 1, t, wide);
    let x = wide ? 76 : 18;
    const middle = Math.floor(bar / 2);
    for (const [i, length] of [6, 5, 8, 6, 5].entries()) {
      if (x + length > cols - (wide ? 24 : 12)) break;
      pen.words(x, middle, [length], i === 2 ? LEVEL.strong : LEVEL.text);
      if (i === 2) pen.fill(x - 1, bar, length + 2, 1, LEVEL.strong);
      x += length + 4;
    }
    if (wide) pen.words(cols - 19, middle, [8], LEVEL.text);
    pen.ring(cols - 7, middle - 1, 2, LEVEL.text);
    pen.dot(cols - 5, middle + 1, LEVEL.text);
    pen.dot(cols - 4, middle + 2, LEVEL.text);

    const left = cols >= 130 ? 8 : 4;
    const width = cols - left * 2;
    let y = bar + 4;
    if (rows >= 66) {
      pen.words(left, y, [9, 13], LEVEL.strong, 2);
      y += 5;
    }

    // The feature, and the row of cards beneath it when there's the height.
    const cards = wide ? 4 : 3;
    const cardWidth = Math.floor((width - (cards - 1) * 3) / cards);
    const thumb = Math.max(11, Math.min(20, Math.round(cardWidth * 0.5)));
    const showCards = rows - y - thumb - 13 >= 24;
    const height = rows - y - 4 - (showCards ? thumb + 7 : 0);
    const imageWidth = wide ? Math.round(width * 0.62) : width;
    const imageHeight = wide ? height : height - 7;
    const head = Math.floor(sweep * (imageWidth + 1));
    const aspect = imageWidth / imageHeight;
    if (wide) pen.box(left, y, width, height, LEVEL.edge, LEVEL.card);
    pen.shade(left, y, imageWidth, imageHeight, (u, v, i) => {
      const shown = i < head ? review : before;
      return shown ? pictures[shown.art](u, v, aspect, t) : 0;
    });

    const words = (at: number, top: number, lines: number[][], level: number, h: number, pitch: number, delay: number) => {
      lines.forEach((line, i) => {
        if (into > delay + i * 0.12 && top + i * pitch + h <= y + height - 1) pen.words(at, top + i * pitch, line, level, h);
      });
    };
    if (wide) {
      const panel = left + imageWidth + 4;
      score(pen, panel + 6, y + 9, 6, review.score, filled);
      const fits = (at: number, lines: number[][]) =>
        lines.map((line) => line.filter((_, i) => at + line.slice(0, i + 1).reduce((a, b) => a + b + 2, 0) < left + width));
      // The title sits below the score where there's the height, or beside it.
      const tall = height >= 42;
      const at = tall ? panel : panel + 17;
      const copy = tall ? 30 : 19;
      words(at, y + (tall ? 20 : 6), fits(at, review.title), LEVEL.strong, 2, 4, 0.4);
      words(panel, y + copy, fits(panel, review.copy), LEVEL.text, 1, 2, 0.7);
      words(panel, y + copy + 8, fits(panel, [[7, 9]]), LEVEL.faint, 1, 2, 1.1);
    } else {
      score(pen, left + width - 9, y + imageHeight - 8, 6, review.score, filled);
      words(left, y + imageHeight + 2, review.title.slice(0, 1), LEVEL.strong, 2, 4, 0.4);
      words(left, y + imageHeight + 6, review.copy.slice(0, 1), LEVEL.text, 1, 2, 0.6);
    }
    y += height + 3;

    if (showCards) {
      for (let c = 0; c < cards; c++) {
        // The cards arrive one by one, and the one that's featured is lit up.
        if (since < 0.2 + c * 0.15) continue;
        const item = REVIEWS[c];
        const at = left + c * (cardWidth + 3);
        const active = c === now;
        pen.shade(at, y, cardWidth, thumb, (u, v) => pictures[item.art](u, v, cardWidth / thumb, active ? t : 0) * (active ? 1 : 0.5));
        pen.disc(at + 5, y + 5, 4, 0);
        pen.ring(at + 5, y + 5, 4, active ? LEVEL.strong : LEVEL.text, 0, item.score / 10);
        pen.text(at + 4, y + 3, String(item.score), LEVEL.strong);
        if (active) pen.fill(at, y + thumb, cardWidth, 1, LEVEL.strong);
        pen.words(at, y + thumb + 2, item.title[0].slice(0, 2), active ? LEVEL.strong : LEVEL.text);
        pen.words(at, y + thumb + 4, [3, 3, 3], 0.45);
      }
    }
  },
};
