/**
 * The buttons that choose the board's system, on the same grid as the board under them. Real buttons lie over the slots;
 * this draws what's behind their names. The variant is the chosen system.
 */
import { eyes } from './firstlook';
import { logo as gamespotLogo } from './gamespot';
import { clamp01, LEVEL, Pen, settle, type Rect, type Screen } from './pen';
import { CREATORS } from './systems';

const BUBBLE = ['.#########.', '#.........#', '#.........#', '#.........#', '#.........#', '#.........#', '.###..####.', '...#.#.....', '...##......'];

/** The choices in order, as components/home/systems.ts has them, each with a mark 13 cells wide and 9 tall at most. */
const CHOICES: { id: string; mark(pen: Pen, x: number, y: number, level: number, t: number): void }[] = [
  { id: 'firstlook', mark: (pen, x, y, level, t) => eyes(pen, x, y, 1, t, level) },
  { id: 'creators', mark: (pen, x, y, level) => pen.shape(x + 2, y, CREATORS, level) },
  {
    id: 'comic-vine',
    mark(pen, x, y, level) {
      pen.shape(x + 1, y, BUBBLE, level);
      pen.text(x + 3, y + 1, 'CV', level);
    },
  },
  { id: 'gamespot', mark: (pen, x, y, level) => gamespotLogo(pen, x + 2, y, 0, false, level) },
];

const GAP = 3;
const NARROW = 144; // under this many cells the choices go two by two
const ROOMY = 200; // and from here they get more space inside

/** Each choice's place. HomeSystems.astro sets the strip's height to match. */
function places(cols: number, rows: number): Rect[] {
  const narrow = cols < NARROW;
  const across = narrow ? 2 : 4;
  const w = Math.floor((cols - (across - 1) * GAP) / across);
  const h = narrow ? Math.floor((rows - GAP) / 2) : rows;
  // The last one in a row takes up any cells left over.
  return CHOICES.map((_, i) => {
    const x = (i % across) * (w + GAP);
    return { x, y: Math.floor(i / across) * (h + GAP), w: i % across === across - 1 ? cols - x : w, h };
  });
}

export const selector: Screen = {
  still: 4,
  strip: true,
  slots: (cols, rows) => Object.fromEntries(places(cols, rows).map((place, i) => [`choice-${i}`, place])),
  paint(pen, t, chosen, hover) {
    const { cols, rows } = pen;
    const go = settle(t / 0.45);

    places(cols, rows).forEach(({ x, y, w, h }, i) => {
      const { id, mark } = CHOICES[i];
      const on = id === chosen;
      const level = on ? LEVEL.strong : id === hover ? 0.85 : 0.5;
      const ink = (draw: () => void) => (on ? pen.accent(draw) : draw());

      // Bricks like the board's, each outlined as strongly as its mark. The chosen one's mark takes the accent, which also
      // gathers toward its far end, clear of the name.
      pen.round(x, y, w, h, 2, level, 0);
      ink(() => mark(pen, x + (cols < ROOMY ? 2 : 4), y + Math.floor((h - 9) / 2), level, t));
      const from = 42;
      if (!on || w < from + 12) return;
      ink(() =>
        pen.shade(x + from, y + 2, w - from - 2, h - 4, (u, _v, a, b) => {
          const reach = clamp01(go * 1.3 - (1 - u) * 0.3);
          // Sparse at first: every fourth dot, then every other, then all of them.
          const order = a % 2 === 0 && b % 2 === 0 ? 0.1 : (a + b) % 2 === 0 ? 0.35 : 0.65;
          return u * reach > order ? 0.35 + 0.65 * u : null;
        }),
      );
    });
  },
};
