/**
 * Giant Bomb's homepage: the bomb itself on the featured show, its fuse burning while the video plays, over a carousel
 * of episodes that moves along one at a time.
 */
import { pictures } from './art';
import { clamp01, LEVEL, OPEN, settle, type Pen, type Screen } from './pen';

const SLIDE = 4.5; // seconds between the carousel's steps
const VIDEO = 60; // seconds for the video to play through

/** The bomb: a grinning face, with a collar and a lit fuse at its upper right. */
function bomb(pen: Pen, cx: number, cy: number, r: number, t: number) {
  const blink = t % 4.7 > 4.55;
  const [ax, ay] = [0.78, -0.63]; // which way the fuse points
  const flicker = [0, 0.16, -0.08, 0.1, -0.14][Math.floor(t * 7) % 5];
  const reach = Math.ceil(r * 2.4);
  for (let j = -reach; j <= reach; j++) {
    for (let i = -reach; i <= reach; i++) {
      const [x, y] = [i / r, j / r];
      const d = Math.hypot(x, y);
      const along = x * ax + y * ay;
      const across = x * -ay + y * ax;
      let level: number | null = null;
      // The flame, a teardrop leaning upward as it goes.
      const f = (along - 1.24) / (0.85 + flicker);
      if (f >= 0 && f <= 1) {
        const off = across + 0.5 * f * f;
        const half = 0.3 * Math.sin(Math.PI * Math.min(1, f + 0.12) ** 0.7);
        if (Math.abs(off) < half) level = Math.abs(off) < half * 0.45 && f < 0.5 ? 0.45 : 1;
        else if (Math.abs(off) < half + 1.3 / r) level = 0;
      }
      if (along > 0.86 && along < 1.2 && Math.abs(across) < 0.44) level = 0.8;
      else if (level === null && along > 0.8 && along < 1.26 && Math.abs(across) < 0.44 + 1.3 / r) level = 0;
      if (d <= 1 + 1.4 / r && level === null) level = 0;
      if (d * r <= r - 0.4) {
        level = 0.62 + 0.38 * clamp01(0.6 - 0.6 * x - 0.6 * y);
        // Eyes, looking up a little.
        for (const ex of [-0.33, 0.22]) {
          const e = Math.hypot((x - ex + y * 0.12) / 0.19, (y + 0.28) / 0.34);
          if (e < 1) level = blink ? (Math.abs(y + 0.26) < 0.7 / r ? 0 : level) : Math.hypot((x - ex - 0.07) / (r > 17 ? 0.09 : 0.5 / r), (y + 0.42) / 0.12) < 1 ? 1 : 0;
        }
        // The grin, with a row of teeth along the top.
        const m = x / 0.6;
        if (Math.abs(m) < 1) {
          const top = 0.13 + 0.14 * (1 - m * m);
          const bottom = 0.13 + 0.66 * Math.sqrt(1 - m * m);
          if (y > top && y < bottom) level = r > 9 && y > top + 0.05 && y < top + 0.2 ? 1 : y > 0.62 && Math.abs(x) < 0.26 ? 0.4 : 0;
        }
      }
      if (level !== null) pen.dot(Math.round(cx) + i, Math.round(cy) + j, level);
    }
  }
}

/* The same bomb, small enough for the navigation. */
const SMALL_BOMB = [
  '..........#..',
  '.........##..',
  '..#####.##...',
  '.#######.....',
  '##.##.###....',
  '##.##.###....',
  '#########....',
  '#.......#....',
  '##.....##....',
  '.#######.....',
  '..#####......',
];

export const giantBomb: Screen = {
  still: OPEN + 3,
  paint(pen, t) {
    const { cols, rows } = pen;
    const since = Math.max(0, t - OPEN);
    const wide = cols >= 108;
    pen.window(0.12);

    // Navigation, with a light that blinks while the show's live.
    pen.fill(1, 1, cols - 2, 11, 0);
    pen.fill(1, 12, cols - 2, 1, LEVEL.edge);
    pen.shape(4, 1, SMALL_BOMB, LEVEL.strong);
    // Its flame flickers.
    if (Math.floor(t * 5) % 3 === 0) pen.shape(13, 1, ['#.', '.#'], LEVEL.strong);
    if (Math.floor(t * 1.25) % 2 === 0) pen.disc(21, 6, 1, LEVEL.strong);
    let x = 25;
    for (const [i, length] of [4, 6, 8, 5, 4, 9, 6, 5].entries()) {
      if (x + length > cols - (wide ? 24 : 12)) break;
      pen.words(x, 6, [length], i === 0 ? LEVEL.strong : LEVEL.text);
      x += length + 4;
    }
    pen.ring(cols - 7, 5, 2, LEVEL.text);
    pen.dot(cols - 5, 7, LEVEL.text);
    pen.dot(cols - 4, 8, LEVEL.text);
    if (wide) pen.words(cols - 19, 6, [3, 3], LEVEL.text);

    const left = wide ? 6 : 4;
    const width = cols - left * 2;
    const showRow = rows >= 66;
    const thumb = Math.min(19, Math.max(12, Math.round(rows * 0.15)));
    const top = 16;
    const height = rows - top - 4 - (showRow ? thumb + 12 : 0);

    // The feature: rings spreading behind the bomb, with the player's controls along the bottom.
    const side = wide ? Math.round(width * 0.29) : 0;
    const w = width - side;
    const cx = left + Math.floor(w / 2) - 2;
    const cy = top + Math.floor(height * 0.53);
    const r = Math.min(Math.floor(height * 0.355), Math.floor(w * 0.24));
    pen.clip(left, top, w, height, () => {
      pen.shade(left, top, w, height, (_u, _v, i, j) => {
        const d = Math.hypot(left + i - cx, top + j - cy);
        const band = (d / 5 - Math.floor(t * 4) * 0.1) % 1;
        const out = clamp01(1.15 - d / (w * 0.62));
        return (band + 1) % 1 < 0.45 ? 0.5 * out : 0.03;
      });
      // It bounces by a single dot.
      bomb(pen, cx, cy - (Math.floor(t * 1.6) % 2), r, t);
      if (Math.floor(t * 1.25) % 2 === 0 || since < 0.4) pen.disc(left + 5, top + 4, 1, LEVEL.strong);
      pen.words(left + 8, top + 4, [4, 3], LEVEL.strong);

      const foot = top + height - 7;
      pen.fill(left, foot, w, 7, 0);
      const played = clamp01(((since + 21) % VIDEO) / VIDEO);
      const track = w - 6;
      const at = Math.round(settle(since / 1.2) * played * track);
      pen.fill(left + 3, foot + 1, track, 1, LEVEL.edge);
      pen.fill(left + 3, foot + 1, at, 1, LEVEL.strong);
      pen.disc(left + 3 + at, foot + 1, 1, LEVEL.strong);
      pen.shape(left + 3, foot + 3, ['#..', '##.', '#..'], LEVEL.strong);
      pen.words(left + 9, foot + 4, [3, 5, 5], LEVEL.text);
      pen.words(left + w - 14, foot + 4, [2, 2, 2], LEVEL.text);
    });
    if (wide) {
      const panel = left + w;
      pen.fill(panel, top, side, height, 0.04);
      const mid = panel + Math.floor(side / 2);
      const centred = (y: number, line: number[], level: number, h = 1) =>
        pen.words(mid - Math.floor((line.reduce((a, b) => a + b + 2, -2)) / 2), y, line, level, h);
      const lines = Math.max(3, Math.floor((height - 24) / 2.6));
      const start = top + Math.max(3, Math.floor((height - 20 - lines * 2) / 2));
      centred(start, [7, 11], LEVEL.strong, 2);
      centred(start + 4, [9, 5], LEVEL.strong, 2);
      const copy = [[5, 9, 6], [8, 4, 8], [4, 7, 9], [10, 7], [6, 5, 8], [7, 10], [9, 6]];
      for (let i = 0; i < Math.min(lines, copy.length); i++) if (since > 0.3 + i * 0.1) centred(start + 9 + i * 2, copy[i], LEVEL.faint);
      const buttons = start + 11 + Math.min(lines, copy.length) * 2;
      if (since > 1.1) {
        // Listen Now, then Watchlist, which gets added partway through.
        pen.box(mid - 16, buttons, 15, 7, LEVEL.strong, 0.85);
        pen.fill(mid - 13, buttons + 3, 9, 1, 0);
        const added = since % 9 > 5;
        pen.box(mid + 1, buttons, 15, 7, LEVEL.frame, added ? 0.3 : 0);
        pen.shape(mid + 3, buttons + 2, added ? ['...', '..#', '##.'] : ['.#.', '###', '.#.'], LEVEL.strong);
        pen.words(mid + 7, buttons + 3, [6], LEVEL.text);
      }
    }

    if (showRow) {
      const y = top + height + 3;
      pen.words(left, y, [9], LEVEL.strong, 2);
      const inner = left + 5;
      const room = width - 10;
      const count = wide ? 4 : 3;
      const cardWidth = Math.floor((room - (count - 1) * 2) / count);
      const step = Math.floor(since / SLIDE);
      const into = since - step * SLIDE;
      // Each step slides in over the first part of its time.
      const slid = step === 0 ? 0 : step - 1 + settle(into / 0.9);
      const moving = step > 0 && into < 0.5;
      pen.shape(left, y + 4 + Math.floor(thumb / 2) - 2, ['..#', '.#.', '#..', '.#.', '..#'], LEVEL.faint);
      pen.shape(left + width - 3, y + 4 + Math.floor(thumb / 2) - 2, ['#..', '.#.', '..#', '.#.', '#..'], moving ? LEVEL.strong : LEVEL.text);
      pen.clip(inner, y + 4, room, thumb + 6, () => {
        const pitch = cardWidth + 2;
        for (let i = Math.floor(slid); i <= Math.floor(slid) + count; i++) {
          const at = inner + Math.round((i - slid) * pitch);
          if (step === 0 && since < 0.2 + i * 0.12) continue;
          pen.shade(at, y + 4, cardWidth, thumb, (u, v) => pictures[(i * 3 + 1) % pictures.length](u, v, cardWidth / thumb, t) * 0.85);
          pen.fill(at + 1, y + thumb, 10, 3, 0);
          pen.words(at + 2, y + thumb + 1, [2, 4], LEVEL.strong);
          pen.words(at, y + thumb + 6, [[9, 6], [6, 10], [12], [7, 5]][i % 4], LEVEL.text);
          pen.words(at, y + thumb + 8, [[7], [5, 4], [8], [6]][i % 4], LEVEL.faint);
        }
      });
    }
  },
};
