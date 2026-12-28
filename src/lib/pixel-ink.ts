/** What the pixel field and the pixel screens share about ink. */

/** Reads a computed CSS color (`rgb(…)` or `color(srgb …)`) as [r, g, b] in 0–1. */
export function rgb(value: string): [number, number, number] {
  const n = value.match(/[\d.]+/g)?.slice(0, 3).map(Number) ?? [128, 128, 128];
  const scale = value.startsWith('color(') ? 1 : 255;
  return [n[0] / scale, n[1] / scale, n[2] / scale];
}

/**
 * Small dark dots on a light page look much fainter than light dots on a dark one, so dark ink gets dots twice as wide,
 * and more contrast (see `deepen`).
 */
export function weigh([r, g, b]: [number, number, number], pixel: number, dpr: number): { size: number; dark: boolean } {
  const dark = 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.5;
  return { size: Math.max(1, Math.round(pixel * (dark ? 2 : 1) * dpr)), dark };
}

/** A dot's opacity in dark ink: middle tones go most of the way to solid, and faint ones stay as they are. The pixel
 *  field's shader does the same. */
export function deepen(level: number) {
  const x = Math.min(level / 0.8, 1);
  return Math.max(level, x * x * (3 - 2 * x));
}
