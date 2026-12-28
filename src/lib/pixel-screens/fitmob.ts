/**
 * Fitmob's Gym Access page: a map of San Francisco with a pin for each gym, beside the list of them. The choice moves
 * from gym to gym, and each one gets reserved before the next comes up.
 */
import { pool, studio, weights } from './art';
import { LEVEL, OPEN, settle, type Pen, type Screen } from './pen';

const TURN = 4; // seconds on each gym

const GYMS = [
  { at: [0.56, 0.44], art: weights, name: [8, 7], closes: '10:00', street: [4, 6, 5] },
  { at: [0.3, 0.32], art: studio, name: [11, 6], closes: '11:00', street: [5, 8] },
  { at: [0.64, 0.7], art: pool, name: [9, 9], closes: '11:45', street: [3, 5, 6] },
  { at: [0.2, 0.74], art: weights, name: [6, 10], closes: '9:30', street: [4, 9] },
  { at: [0.42, 0.88], art: studio, name: [12, 5], closes: '8:00', street: [6, 4, 3] },
];

const WORDMARK = [
  '.##.#..#.............#...',
  '.#.....#.............#...',
  '###.#.###.####...##..###.',
  '.#..#..#..#.#.#.#..#.#..#',
  '.#..#..#..#.#.#.#..#.#..#',
  '.#..#..##.#.#.#..##..###.',
];

/** The mark: five petals around a centre, turned by `turn` (in fifths). */
function pinwheel(pen: Pen, cx: number, cy: number, r: number, turn: number) {
  const reach = Math.ceil(r);
  for (let j = -reach; j <= reach; j++) {
    for (let i = -reach; i <= reach; i++) {
      const d = Math.hypot(i, j);
      if (d > r + 0.2 || d < r * 0.3) continue;
      const fifth = ((Math.atan2(i, -j) / (2 * Math.PI) + 1) * 5 + turn) % 1;
      if (Math.min(fifth, 1 - fifth) < 0.36) pen.dot(cx + i, cy + j, LEVEL.strong);
    }
  }
}

/** The map: streets on two grids that meet along Market Street, a park, and the bay to the north east. */
function map(pen: Pen, x: number, y: number, w: number, h: number) {
  pen.shade(x, y, w, h, (u, v, i, j) => {
    // The shoreline, bending round from the north to the east.
    const shore = 0.1 + 0.03 * Math.sin(u * 14) + 1.15 * Math.max(0, u - 0.62) ** 1.25;
    const edge = (v - shore) * h;
    if (edge < 0) return (i + j * 3) % 11 === 0 && j % 3 === 0 ? 0.16 : 0;
    if (edge < 1.3) return LEVEL.frame;
    // Market Street, running up to the shore.
    const market = i + j - (w * 0.34 + h * 0.72);
    if (Math.abs(market) < 1) return LEVEL.frame;
    if (u < 0.26 && v > 0.52 && v < 0.61) return (i + j) % 2 ? 0.34 : 0.14;
    const freeway = Math.abs(u - 0.74 - 0.08 * Math.sin(v * 7)) * w;
    if (market > 0 && freeway < 0.8) return LEVEL.text;
    if (market < 0) return i % 7 === 3 || (j + Math.floor(i / 16)) % 5 === 2 ? 0.26 : 0.07;
    return (i + j) % 8 === 4 || (i - j + 400) % 8 === 4 ? 0.26 : 0.07;
  });
}

const PIN = ['.###.', '#####', '##.##', '#####', '.###.', '..#..', '..#..'];
const BIG_PIN = ['..#####..', '.#######.', '####.####', '###...###', '####.####', '.#######.', '..#####..', '...###...', '....#....', '....#....'];

/** A pin with its point at x, y, and a dark edge so it stands clear of the streets. */
function pin(pen: Pen, x: number, y: number, chosen: boolean) {
  const shape = chosen ? BIG_PIN : PIN;
  const [ox, oy] = [x - (shape[0].length >> 1), y - shape.length + 1];
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1]]) pen.shape(ox + dx, oy + dy, shape, 0);
  shape.forEach((row, j) => [...row].forEach((c, i) => {
    if (c === '#') pen.dot(ox + i, oy + j, chosen ? LEVEL.strong : 0.75);
    else if (i > 0 && i < row.length - 1 && j > 0 && j < shape.length - 3 && row.slice(0, i).includes('#') && row.slice(i).includes('#')) pen.dot(ox + i, oy + j, 0);
  }));
}

export const fitmob: Screen = {
  still: OPEN + TURN * 0.8,
  paint(pen, t) {
    const { cols, rows } = pen;
    const since = Math.max(0, t - OPEN);
    // The pins land first, then the choice starts moving.
    const step = Math.floor(since / TURN);
    const into = since - step * TURN;
    const reserved = into > TURN * 0.55;
    const wide = cols >= 110;
    pen.window(0);

    // Navigation: the wordmark and its pinwheel, which clicks round a step at each reservation.
    pen.shape(5, 3, WORDMARK, LEVEL.strong);
    pinwheel(pen, 36, 6, 4, reserved ? Math.min(1, Math.floor((into - TURN * 0.55) * 8) / 4) : 0);
    pen.fill(1, 11, cols - 2, 1, LEVEL.frame);
    pen.disc(cols - 7, 6, 3, LEVEL.text);
    let x = cols - 14;
    for (const line of [[2, 4], [3, 6], [5, 7]]) {
      const length = line[0] + line[1] + 2;
      if (x - length < 46) break;
      pen.fill(x, 1, 1, 10, 0.16);
      pen.words(x - length - 2, 6, line, line[0] === 3 ? LEVEL.strong : LEVEL.text);
      x -= length + 5;
    }

    const list = wide ? { x: Math.round(cols * 0.5), y: 12 } : { x: 1, y: 12 + Math.round((rows - 13) * 0.56) };
    const area = { x: 1, y: 12, w: wide ? list.x - 1 : cols - 2, h: wide ? rows - 13 : list.y - 12 };
    // A small map keeps to three gyms, and does without its zoom.
    const roomy = area.h >= 34;
    const gyms = roomy ? GYMS : GYMS.slice(0, 3);
    pen.clip(area.x, area.y, area.w, area.h, () => {
      map(pen, area.x, area.y, area.w, area.h);
      const chosen = step % gyms.length;
      const place = (i: number) => [area.x + Math.round(gyms[i].at[0] * area.w), area.y + Math.max(11, Math.round(gyms[i].at[1] * area.h))] as const;
      const [px, py] = place(chosen);
      // A ring spreads from the chosen gym.
      if (since > 0.8) {
        const spread = (into % 1.6) * 6;
        if (spread < 8) pen.ring(px, py, 2 + Math.floor(spread), LEVEL.text);
      }
      const order = gyms.map((_, i) => i).filter((i) => i !== chosen);
      for (const i of [...order, chosen]) {
        const landed = settle((since - i * 0.14) / 0.5);
        if (landed <= 0) continue;
        const [gx, gy] = place(i);
        const hop = i === chosen && into < 0.5 && step > 0 ? Math.round(Math.sin(into * 2 * Math.PI) * 3) : 0;
        pin(pen, gx, gy - Math.round((1 - landed) * 18) - hop, i === chosen);
      }
      // Zoom, at the corner.
      if (!roomy) return;
      pen.box(area.x + 3, area.y + 3, 7, 12, LEVEL.frame, 0);
      pen.shape(area.x + 5, area.y + 5, ['.#.', '###', '.#.'], LEVEL.strong);
      pen.fill(area.x + 5, area.y + 11, 3, 1, LEVEL.strong);
    });
    if (wide) pen.fill(list.x, 12, 1, rows - 13, LEVEL.edge);
    else pen.fill(1, list.y, cols - 2, 1, LEVEL.edge);

    const box = { x: wide ? list.x + 1 : 1, y: list.y + (wide ? 0 : 1), w: wide ? cols - list.x - 2 : cols - 2 };
    if (wide) {
      pen.words(box.x + 4, box.y + 4, [6, 11], LEVEL.strong, 2);
      pen.box(cols - 23, box.y + 2, 18, 7, LEVEL.edge, 0);
      pen.words(cols - 20, box.y + 5, [2, 6], LEVEL.text);
      pen.shape(cols - 10, box.y + 5, ['#.#', '.#.'], LEVEL.text);
      pen.fill(box.x, box.y + 10, box.w, 1, LEVEL.edge);
      box.y += 11;
    }
    // The list, which moves up so the chosen gym is always the first.
    const pitch = Math.max(16, Math.min(20, Math.floor((rows - 1 - box.y) / Math.max(1, Math.round((rows - 1 - box.y) / 18)))));
    const slid = step === 0 ? 0 : step - 1 + settle(into / 0.7);
    pen.clip(box.x, box.y, box.w, rows - 1 - box.y, () => {
      for (let i = Math.floor(slid); (i - slid) * pitch < rows; i++) {
        const y = box.y + Math.round((i - slid) * pitch);
        const gym = gyms[i % gyms.length];
        const active = i === step;
        if (since < 0.15 + (i - step) * 0.14 && step === 0) break;
        const picture = Math.round(box.w * 0.3);
        pen.shade(box.x, y, picture, pitch - 1, (u, v) => gym.art(u, v, picture / (pitch - 1), t) * (active ? 1 : 0.5));
        const at = box.x + picture + 3;
        pen.words(at, y + 3, box.w > 64 ? gym.name : gym.name.slice(0, 1), active ? LEVEL.strong : LEVEL.text, 1);
        pen.words(at, y + 6, [3, 4], LEVEL.faint);
        pen.text(at, y + 8, gym.closes, active ? LEVEL.strong : LEVEL.text);
        if (box.w > 64) pen.words(at + 22, y + 10, gym.street.slice(0, 2), LEVEL.faint);
        // Reserve, which fills in and gets a tick.
        const button = box.x + box.w - 18;
        const done = active && reserved;
        pen.box(button, y + 2, 15, 6, active ? LEVEL.strong : LEVEL.frame, done ? 0.9 : 0);
        if (done) pen.shape(button + 5, y + 3, ['....#', '#..#.', '.##..'], 0);
        else pen.words(button + 4, y + 4, [7], active ? LEVEL.strong : LEVEL.text, 1);
        pen.fill(box.x, y + pitch - 1, box.w, 1, LEVEL.edge);
      }
    });
  },
};
