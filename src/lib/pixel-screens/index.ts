/**
 * Pixel screens: simplified interfaces drawn in single dots on a grid, in the style of the PixelField on the home page.
 * Each screen (one file apiece) draws itself in cells for the room it's given; this file fits the window to its box, and
 * handles time, theme changes, pausing out of sight and reduced motion. Dots switch rather than fade, as the scroll
 * caret's do. A box too small for a window stays empty.
 *
 * Ink is the canvas's color, and the accent its outline-color (which, unlike a custom property, resolves light-dark()).
 * A screen with more accents finds them in its column-rule-color and text-decoration-color.
 * Changing data-variant on the canvas wipes the screen's new variant in over the old one.
 */
import { deepen, rgb, weigh } from '../pixel-ink';
import { fanbyte } from './fanbyte';
import { firstlook } from './firstlook';
import { fitmob } from './fitmob';
import { gamespot } from './gamespot';
import { giantBomb } from './giant-bomb';
import { marks } from './marks';
import { OPEN, Pen, type Screen } from './pen';
import { selector } from './selector';
import { systems } from './systems';
import { venn } from './venn';

export const screens = { firstlook, fanbyte, gamespot, 'giant-bomb': giantBomb, fitmob, venn, systems, selector, marks } satisfies Record<string, Screen>;
export type ScreenName = keyof typeof screens;

export interface PixelScreenOptions {
  /** Each dot's square and the grid's spacing, in CSS pixels. Dark ink draws the dots twice as wide. */
  pixel?: number;
  cell?: number;
  /** The most cells across. In a box wide enough for more, the grid opens up to fill it instead. */
  maxCols?: number;
  /** The dots grow as the grid opens up, so a bigger box shows the same drawing larger. */
  grow?: boolean;
}

const DEFAULTS: Required<PixelScreenOptions> = { pixel: 1, cell: 4, maxCols: 196, grow: false };
const MIN_COLS = 56;
const MIN_ROWS = 42;
const FPS = 20;
const OUTGOING = 4; // the ink after the three accents: the accent of a variant being wiped away
const WIPE = 0.8; // seconds for one variant to wipe over another

/** Starts a screen on a canvas inside a box it can size itself to. Returns a function that stops it. */
export function startPixelScreen(canvas: HTMLCanvasElement, name: ScreenName, options: PixelScreenOptions = {}): () => void {
  const opts = { ...DEFAULTS, ...options };
  const screen: Screen = screens[name];
  const parent = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  if (!ctx || !parent) return () => {};
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let cols = 0;
  let rows = 0;
  let cell = 1;
  let size = 1;
  let dark = false;
  let shown = new Float32Array(0); // what's on the canvas, so only the dots that change are redrawn
  let inks = new Uint8Array(0);
  let colors = ['', '', '', '', '']; // by ink
  let variant = canvas.dataset.variant ?? '';
  let old: { grid: Float32Array; inks: Uint8Array } | null = null; // the variant being wiped away, as it was left
  let time = 0; // seconds played, which only runs while it's on screen

  function draw() {
    if (!cols) return;
    const pen = new Pen(cols, rows, dark);
    screen.paint(pen, still ? screen.still : time, variant, canvas.dataset.hover ?? '');
    const next = pen.grid;
    const tints = pen.inks;
    if (old) {
      // It crosses on a slant, behind an edge of bright dots.
      const slant = 0.35;
      const front = ((time - OPEN) / WIPE) * (cols + rows * slant + 6);
      if (time - OPEN >= WIPE) old = null;
      else {
        for (let i = 0; i < next.length; i++) {
          const [x, y] = [i % cols, Math.floor(i / cols)];
          const behind = front - x - y * slant;
          if (behind > 6) continue;
          const edge = behind > 0 && (x + y) % 2 === 0;
          next[i] = edge ? 1 : old.grid[i];
          tints[i] = edge ? 1 : old.inks[i];
        }
      }
    }
    // The window opens from the top.
    const open = still || screen.strip ? rows : Math.min(rows, Math.ceil((time / OPEN) * rows));
    canvas.style.clipPath = open < rows ? `inset(0 0 ${((1 - open / rows) * 100).toFixed(3)}% 0)` : '';
    let ink = -1;
    for (let i = 0; i < next.length; i++) {
      if (next[i] === shown[i] && (tints[i] === inks[i] || !next[i])) continue;
      const x = (i % cols) * cell;
      const y = Math.floor(i / cols) * cell;
      ctx!.clearRect(x, y, size, size);
      if (!next[i]) continue;
      if (tints[i] !== ink) {
        ink = tints[i];
        ctx!.fillStyle = colors[ink];
      }
      ctx!.globalAlpha = dark ? deepen(next[i]) : next[i];
      ctx!.fillRect(x, y, size, size);
    }
    shown = next;
    inks = tints;
  }

  const readColors = () => {
    const style = getComputedStyle(canvas);
    colors = [style.color, style.outlineColor, style.columnRuleColor, style.textDecorationColor, colors[1]];
  };

  /** Starts over with an empty canvas, in the current colors. */
  const redraw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    readColors();
    old = null;
    shown = new Float32Array(cols * rows);
    inks = new Uint8Array(cols * rows);
    draw();
  };

  const layout = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    const width = Math.floor(parent.clientWidth * dpr);
    const height = Math.floor(parent.clientHeight * dpr);
    const ink = rgb(getComputedStyle(canvas).color);
    ({ size, dark } = weigh(ink, opts.pixel, dpr));
    cell = Math.max(size + 1, Math.round(opts.cell * dpr), Math.ceil(width / opts.maxCols));
    if (opts.grow) ({ size } = weigh(ink, (opts.pixel * cell) / Math.round(opts.cell * dpr), dpr));
    // The last dot needs no gap after it, so the window's edges meet the box's.
    cols = Math.floor((width - size) / cell) + 1;
    rows = Math.floor((height - size) / cell) + 1;
    const fits = cols >= MIN_COLS && (screen.strip || rows >= MIN_ROWS);
    canvas.hidden = !fits;
    if (!fits) {
      cols = rows = 0;
      return;
    }
    canvas.width = (cols - 1) * cell + size;
    canvas.height = (rows - 1) * cell + size;
    canvas.style.width = `${canvas.width / dpr}px`;
    canvas.style.height = `${canvas.height / dpr}px`;
    // What doesn't divide into cells is shared between the two sides.
    canvas.style.left = `${Math.floor((width - canvas.width) / 2) / dpr}px`;
    for (const [slot, { x, y, w, h }] of Object.entries(screen.slots?.(cols, rows) ?? {})) {
      const place = { x: x * cell + parseFloat(canvas.style.left) * dpr, y: y * cell, w: w * cell, h: h * cell };
      for (const [side, value] of Object.entries(place)) parent.style.setProperty(`--${slot}-${side}`, `${value / dpr}px`);
    }
    redraw();
  };

  const change = () => {
    if (canvas.dataset.variant === variant) {
      if (still) draw(); // the loop would pick up a change of data-hover
      return;
    }
    variant = canvas.dataset.variant ?? '';
    if (screen.strip) time = 0;
    if (still || screen.strip || !cols || time < OPEN) return redraw();
    readColors();
    // What's there keeps its own accent until it's gone, and the new variant plays from the start.
    old = { grid: shown, inks: inks.map((ink) => (ink ? OUTGOING : 0)) };
    inks = old.inks as typeof inks;
    time = OPEN;
    draw();
  };

  let raf = 0;
  let visible = false;
  let last = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (now - last < 1000 / FPS - 2) return;
    // Hidden behind another, it waits to open afresh when it's shown.
    if (!canvas.checkVisibility({ visibilityProperty: true })) {
      last = now;
      if (time === 0) return;
      time = 0;
      draw();
      return;
    }
    // A long gap means the page was busy or hidden, so pick up where it left off.
    time += Math.min((now - last) / 1000, 0.1);
    last = now;
    draw();
  };
  const update = () => {
    const run = !still && visible && !document.hidden;
    if (run && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }
    if (!run && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  view.observe(parent);
  document.addEventListener('visibilitychange', update);

  const sizeObserver = new ResizeObserver(layout);
  sizeObserver.observe(parent);
  // Follow the theme, whether it comes from the site's switch or the OS. The dots' size depends on it too.
  const themeObserver = new MutationObserver(layout);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const variantObserver = new MutationObserver(change);
  variantObserver.observe(canvas, { attributes: true, attributeFilter: ['data-variant', 'data-hover'] });
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  scheme.addEventListener('change', layout);

  layout();

  return () => {
    cancelAnimationFrame(raf);
    view.disconnect();
    sizeObserver.disconnect();
    themeObserver.disconnect();
    variantObserver.disconnect();
    scheme.removeEventListener('change', layout);
    document.removeEventListener('visibilitychange', update);
  };
}
