/**
 * The Venn plugin: its controls move one at a time, as if someone were trying it out. As in the plugin, the two circles
 * (the sound and its double) drift apart with Time; Wobble shakes the double.
 */
import { clamp01, LEVEL, mix, OPEN, Pen, type Screen } from './pen';

const STEP = 1.7; // seconds between moves
const MOVE = 1.1; // seconds a move takes

type Param = 'time' | 'wobble' | 'width' | 'drive' | 'low' | 'high' | 'double' | 'output';

/* The moves, over and over. Each control starts where the last of its moves leaves it, so the loop joins up. */
const MOVES: [Param, number][] = [
  ['time', 0.72], ['drive', 0.62], ['width', 0.85], ['wobble', 0.6], ['double', 0.82], ['high', 0.45],
  ['time', 0.24], ['low', 0.52], ['wobble', 0.2], ['drive', 0.3], ['output', 0.58], ['time', 0.48],
  ['width', 0.5], ['high', 0.75], ['double', 0.66], ['low', 0.3], ['output', 0.7],
];

/** Where a control is at a moment, and whether it's the one being moved. */
function at(param: Param, since: number) {
  const loop = MOVES.length * STEP;
  const now = since % loop;
  let value = MOVES.findLast(([p]) => p === param)![1];
  let moving = false;
  MOVES.forEach(([p, to], i) => {
    const f = clamp01((now - i * STEP) / MOVE);
    if (p !== param || f <= 0) return;
    moving = now < (i + 1) * STEP;
    value = mix(value, to, f * f * (3 - 2 * f));
  });
  return { value, moving };
}

/** A knob: three quarters of a ring, lit up to its value, around a cap with a pointer. */
function knob(pen: Pen, cx: number, cy: number, r: number, { value, moving }: { value: number; moving: boolean }) {
  pen.disc(cx, cy, r - 2, 0.14);
  pen.ring(cx, cy, r, 0.28, 0.625, 1.375);
  pen.ring(cx, cy, r, moving ? LEVEL.strong : 0.8, 0.625, 0.625 + 0.75 * value);
  const angle = (0.625 + 0.75 * value) * 2 * Math.PI;
  for (let d = 1; d <= r - 2; d++) pen.dot(Math.round(cx + Math.sin(angle) * d), Math.round(cy - Math.cos(angle) * d), LEVEL.strong);
}

/** A number under its control, centred. */
const figure = (pen: Pen, cx: number, y: number, value: string, moving: boolean) =>
  pen.text(cx - Math.floor(Pen.textWidth(value) / 2), y, value, moving ? LEVEL.strong : 0.75);

export const venn: Screen = {
  still: OPEN + STEP * 5,
  paint(pen, t) {
    const { cols, rows } = pen;
    const since = Math.max(0, t - OPEN);
    // Everything comes up from nothing as the window opens.
    const rise = clamp01(since / 0.8);
    const get = (param: Param) => {
      const { value, moving } = at(param, since);
      return { value: value * rise, moving };
    };
    pen.window(0.05);

    // The header: Tone's Pre and Post, the version, and the theme switch.
    const full = cols >= 124;
    const faders = cols >= 90;
    // On a small window the name takes the header's place.
    const compact = !faders && rows < 58;
    if (!compact) {
      let x = 5;
      if (faders) {
        pen.words(x, 6, [8], LEVEL.text);
        x += 11;
      }
      pen.box(x, 3, 25, 7, LEVEL.edge, 0);
      pen.fill(x + 13, 4, 11, 5, 0.85);
      pen.words(x + 4, 6, [5], LEVEL.text);
      pen.fill(x + 16, 6, 6, 1, 0);
      pen.box(cols - 26, 3, 21, 7, LEVEL.edge, 0);
      pen.fill(cols - 19, 4, 7, 5, 0.34);
      pen.ring(cols - 22, 6, 1, LEVEL.text);
      pen.shape(cols - 17, 5, ['#.#', '.#.', '#.#'], LEVEL.strong);
      pen.shape(cols - 10, 5, ['##.', '#..', '##.'], LEVEL.text);
      if (faders) {
        pen.box(cols - 42, 3, 13, 7, LEVEL.edge, 0);
        pen.words(cols - 39, 6, [2, 3], LEVEL.text);
      }
    }

    // The middle: the name, the circles and the sliders.
    const cx = Math.round(cols * (full ? 0.5 : faders ? 0.38 : 0.5));
    const sliders = rows >= 74 ? 3 : rows >= 68 ? 2 : 1;
    const top = compact ? 5 : 14;
    pen.text(cx - 9, top, 'VENN', LEVEL.strong, 2);
    const below = rows - 5 - sliders * 10;
    const space = below - (top + 7);
    const r = Math.min(Math.floor((space - 5) / 2), full ? 22 : 18);
    const cy = top + 7 + Math.floor(space / 2) - 1;
    const time = get('time');
    const wobble = get('wobble');
    const width = get('width');
    const apart = Math.round(r * (0.25 + 1.05 * time.value));
    const shake = wobble.value * 2.6;
    const a = { x: cx - Math.floor(apart / 2), y: cy };
    const b = { x: a.x + apart + Math.round(Math.sin(t * 5.2) * shake), y: cy + Math.round(Math.sin(t * 3.7 + 1) * shake * 0.6) };
    pen.shade(cx - r * 3, cy - r - 3, r * 6, r * 2 + 6, (_u, _v, i, j) => {
      const [px, py] = [cx - r * 3 + i, cy - r - 3 + j];
      const both = Math.hypot(px - a.x, py - a.y) < r && Math.hypot(px - b.x, py - b.y) < r;
      return both ? 0.48 : null;
    });
    pen.ring(a.x, a.y, r, LEVEL.strong);
    pen.ring(b.x, b.y, r, 0.8);

    // Each slider's track is drawn as what it does: a line, a wave and a wedge.
    const half = Math.min(27, Math.floor(cols * (full ? 0.19 : faders ? 0.24 : 0.34)));
    const track = half * 2;
    const rowsOf = [
      { ...time, value: time.value, label: [6], shown: (time.value * 37.5).toFixed(1), kind: 'line' },
      { ...wobble, label: [9], shown: String(Math.round(wobble.value * 100)), kind: 'wave' },
      { ...width, label: [7], shown: String(Math.round(width.value * 100)), kind: 'wedge' },
    ];
    rowsOf.slice(0, sliders).forEach(({ value, moving, label, shown, kind }, i) => {
      const y = below + i * 10;
      pen.words(cx - half, y + 2, label, moving ? LEVEL.strong : LEVEL.text);
      pen.text(cx + half - Pen.textWidth(shown), y, shown, moving ? LEVEL.strong : 0.75);
      const thumb = Math.round(value * (track - 1));
      for (let k = 0; k < track; k++) {
        const level = k <= thumb ? LEVEL.strong : 0.3;
        const px = cx - half + k;
        if (kind === 'wave') pen.dot(px, y + 7 + [0, -1, 0, 1][k % 4], level);
        else {
          pen.dot(px, y + 7, level);
          if (kind === 'wedge' && k > track * 0.35) pen.dot(px, y + 6, level);
          if (kind === 'wedge' && k > track * 0.7) pen.dot(px, y + 8, level);
        }
      }
      pen.fill(cx - half + thumb - 2, y + 5, 5, 5, 0);
      pen.disc(cx - half + thumb, y + 7, 1.2, LEVEL.strong);
    });

    // Saturation and Tone, on the left.
    if (full) {
      const kx = Math.round(cols * 0.17);
      const drive = get('drive');
      const low = get('low');
      const high = get('high');
      const tall = rows >= 76;
      const size = rows >= 96 ? 9 : 7;
      const middle = tall ? top + 7 + size : top + 10 + size;
      pen.words(kx - 6, top + 2, [13], LEVEL.text);
      knob(pen, kx, middle + 1, size, drive);
      pen.words(kx - 2, middle + size + 1, [5], LEVEL.faint);
      figure(pen, kx, middle + size + 3, String(Math.round(drive.value * 100)), drive.moving);
      if (tall) {
        const base = rows - 5;
        const ky = base - 8 - size;
        pen.words(kx - 2, ky - size - 5, [6], LEVEL.text);
        for (const [dx, param, value] of [
          [-size - 3, low, String(Math.round(20 + low.value * 330))],
          [size + 3, high, (2 + high.value * 9.3).toFixed(1)],
        ] as const) {
          knob(pen, kx + dx, ky, size, param);
          pen.words(kx + dx - 3, ky + size, [3, 3], LEVEL.faint);
          figure(pen, kx + dx, ky + size + 2, value, param.moving);
        }
      }
    }

    // The two output faders, on the right.
    if (faders) {
      const fx = Math.round(cols * (full ? 0.83 : 0.82));
      pen.words(fx - 4, top + 2, [9], LEVEL.text);
      const from = top + 11;
      const to = rows - 13;
      for (const [dx, param] of [[-9, get('double')], [9, get('output')]] as const) {
        const y = Math.round(mix(to, from, param.value));
        pen.words(fx + dx - 3, top + 7, [7], LEVEL.faint);
        pen.fill(fx + dx, from, 1, to - from + 1, 0.3);
        // Double fills from the bottom; Output shows how far it is from level.
        const zero = dx < 0 ? to : Math.round(mix(to, from, 0.7));
        pen.fill(fx + dx, Math.min(y, zero), 1, Math.abs(zero - y) + 1, LEVEL.strong);
        if (dx > 0) pen.fill(fx + dx - 2, zero, 5, 1, LEVEL.text);
        pen.disc(fx + dx, y, 2, 0);
        pen.disc(fx + dx, y, 1.2, LEVEL.strong);
        const level = (param.value - 0.7) * (dx < 0 ? 40 : 24);
        figure(pen, fx + dx, rows - 10, `${level < -0.05 ? '-' : ''}${Math.abs(level).toFixed(1)}`, param.moving);
      }
    }
  },
};
