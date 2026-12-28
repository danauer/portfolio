/**
 * The cards under the component board, one for each design system's case study: the marks of the sites it covers, and an
 * arrow. The marks take turns lighting up in their own colors, and all of them do on hover (when data-hover is set). The variant is the card. Everything written on it is real text, which SystemLinks.astro lays over this.
 */
import { clamp01, LEVEL, Pen, settle, type Screen } from './pen';

/** Drawn on a pen its own size, as it looks lit, `t` seconds in and `s` seconds after it lit up. The accent is its own. */
interface Mark {
  w: number;
  h: number;
  paint(pen: Pen, t: number, s: number): void;
}

/** Square blocks, `size` cells wide. */
const blocks = (pen: Pen, rows: string[], size: number) =>
  pen.accent(() => rows.forEach((row, j) => [...row].forEach((c, i) => c === '#' && pen.fill(i * size, j * size, size, size, LEVEL.strong))));

/** A pair of eyes with a colored rim, looking around and blinking. */
const firstlook: Mark = {
  w: 23,
  h: 19,
  paint(pen, t) {
    const open = t % 5.3 <= 5.1;
    const look = [-1, 0, 1, 0][Math.floor(t / 1.3) % 4];
    const eyes = [6, 16];
    pen.accent(() => eyes.forEach((x) => pen.oval(x, 9, 6.4, 9.3, LEVEL.strong)));
    for (const x of eyes) {
      pen.oval(x, 9, 4.7, 7.6, open ? pen.white : pen.black);
      if (!open) pen.fill(x - 4, 9, 9, 1, pen.white);
      else {
        pen.oval(x + look, 8, 2.5, 4.3, pen.black);
        pen.dot(x + look + 1, 6, pen.white);
      }
    }
  },
};

const creators: Mark = { w: 18, h: 18, paint: (pen) => blocks(pen, ['.##', '##.', '.##'], 6) };

/** Its loose block blinks like a cursor. */
const player: Mark = { w: 15, h: 20, paint: (pen, _t, s) => blocks(pen, ['##.', '#.#', '.##', s % 1.2 > 0.8 ? '...' : '#..'], 5) };

const G = ['..#####', '.######', '###....', '##.....', '##.....', '##..###', '##...##', '###..##', '.######', '..####.'];

/** The G in its circle, which fills clockwise like a review's score. */
const gamespot: Mark = {
  w: 19,
  h: 19,
  paint(pen, _t, s) {
    for (const r of [9, 8]) {
      pen.ring(9, 9, r, 0.4);
      pen.accent(() => pen.ring(9, 9, r, LEVEL.strong, 0, settle(s / 1.4)));
    }
    pen.shape(6, 4, G, LEVEL.strong);
  },
};

const FLAMES = [
  ['..#..', '.##..', '.###.', '####.', '.##..'],
  ['...#.', '..##.', '.###.', '.####', '.##..'],
];

/** The grinning bomb, its fuse burning. */
const giantBomb: Mark = {
  w: 22,
  h: 22,
  paint(pen, t) {
    pen.accent(() => pen.shape(17, 0, FLAMES[Math.floor(t * 5) % 2], LEVEL.strong));
    pen.shape(14, 3, ['.##..', '####.', '#####', '.###.'], LEVEL.strong);
    pen.oval(9, 12, 9.4, 9.4, 0.42);
    const open = t % 4.7 <= 4.55;
    for (const x of [6, 12]) {
      if (!open) {
        pen.fill(x - 2, 9, 5, 1, pen.black);
        continue;
      }
      pen.oval(x, 8, 2.3, 3.4, pen.white);
      pen.fill(x, 7, 2, 3, pen.black);
    }
    // The grin: teeth, and a tongue in the accent.
    pen.shade(3, 13, 13, 7, (_u, _v, i, j) => (Math.hypot((i - 6) / 6.2, j / 6.2) <= 1 ? (j < 2 ? pen.white : pen.black) : null));
    pen.accent(() => pen.fill(7, 17, 5, 2, LEVEL.strong));
  },
};

/** Its initials, cut out of a speech bubble. */
const comicVine: Mark = {
  w: 20,
  h: 19,
  paint(pen) {
    pen.accent(() => {
      pen.round(0, 0, 20, 16, 3, LEVEL.strong, LEVEL.strong);
      pen.shape(4, 16, ['######', '####..', '##....'], LEVEL.strong);
    });
    pen.text(3, 3, 'CV', 0, 1, 2);
  },
};

const FACE = [
  '########################', '########################', '########################', '########################',
  '########################', '########################', '########################', '#######..######..#######',
  '######....####....######', '######....####....######', '#######..######..#######', '########################',
  '########################', '......####......###.....', '.......##.......##......', '.................#......',
];
const JAW = [
  '#####......###......####', '######....####.....#####', '######...######....#####', '###############...######',
  '################.#######', '########################', '########################', '########################',
];

/** A face with a jagged mouth, which blinks and has a word to say now and then. */
const fanbyte: Mark = {
  w: 24,
  h: 25,
  paint(pen, t, s) {
    const talking = s % 4.6 > 1.2 && s % 4.6 < 2.6 && Math.floor(s * 5) % 2 === 0;
    pen.accent(() => {
      pen.shape(0, 0, FACE, LEVEL.strong);
      if (t % 4.1 > 3.95) pen.fill(6, 7, 12, 4, LEVEL.strong);
      pen.shape(0, talking ? 17 : 16, JAW, LEVEL.strong);
    });
    if (t % 4.1 > 3.95) for (const x of [6, 14]) pen.fill(x, 9, 4, 1, 0);
  },
};

const CARDS: Record<string, Mark[]> = {
  firstlook: [firstlook, creators, player],
  games: [gamespot, giantBomb, comicVine],
  fanbyte: [fanbyte],
};

const STAGE = 48; // the rows at the top, where the marks go; SystemLinks.astro fills them in to match
const TURN = 3.6; // seconds each mark is lit
const ARROW = ['....#..', '.....#.', '#######', '.....#.', '....#..'];

export const marks: Screen = {
  still: 0,
  strip: true,
  paint(pen, t, variant, hover) {
    const { cols, rows } = pen;
    const card = CARDS[variant] ?? [];
    pen.shape(cols - (hover ? 7 : 8), rows - 5, ARROW, hover ? LEVEL.strong : LEVEL.text);

    // The cards are out of step, so they don't all change at once.
    const clock = t + Object.keys(CARDS).indexOf(variant) * (TURN / 3);
    const now = Math.floor(clock / TURN) % card.length;
    const into = clock % TURN;
    const total = card.reduce((sum, { w }) => sum + w, 0);
    const gap = Math.max(3, Math.min(11, Math.floor((cols - total) / (card.length + 1))));
    let x = Math.floor((cols - total - gap * (card.length - 1)) / 2);
    card.forEach((mark, m) => {
      const own = new Pen(mark.w, mark.h, pen.dark);
      const on = m === now;
      // t is only 0 when reduced motion holds it still, and there they're all lit.
      const all = Boolean(hover) || card.length === 1 || t === 0;
      mark.paint(own, on ? t : 0, card.length === 1 ? clock : on && !hover ? into : TURN);
      // Its colors cross it on a slant as its turn comes, and leave the same way.
      const front = (since: number) => clamp01(since / 0.5) * (mark.w + mark.h * 0.35 + 1);
      const top = Math.floor((STAGE - mark.h) / 2) + 1;
      own.grid.forEach((level, i) => {
        if (!level) return;
        const [cx, cy] = [i % mark.w, Math.floor(i / mark.w)];
        const slant = cx + cy * 0.35;
        const last = (now + card.length - 1) % card.length === m && clock >= TURN;
        const lit = all || (on && slant < front(into)) || (last && slant >= front(into));
        const draw = () => pen.dot(x + cx, top + cy, lit ? level : 0.2 + level * 0.3);
        if (lit && own.inks[i]) pen.accent(draw, m + 1);
        else draw();
      });
      x += mark.w + gap;
    });
  },
};
