/** Small pictures for the screens' thumbnails and features, drawn from sums so they hold up at any size. */
import { clamp01 } from './pen';

/** How bright a picture is at u across and v down (0–1), in an area `aspect` times as wide as it is tall, at time t. */
export type Picture = (u: number, v: number, aspect: number, t: number) => number;

const hash = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

/** A low sun behind two ridges. */
export const peaks: Picture = (u, v, aspect) => {
  const near = 0.72 + 0.1 * Math.sin(u * 7 + 1) + 0.05 * Math.sin(u * 17);
  const far = 0.52 + 0.16 * Math.abs(Math.sin(u * 5 + 0.4)) - 0.05 * Math.sin(u * 13);
  if (v > near) return v - near < 0.035 ? 0.9 : 0.05 + 0.9 * (v - near);
  if (v > far) return 0.7 - 1.7 * (v - far);
  return Math.hypot((u - 0.68) * aspect, v - 0.34) < 0.2 ? 1 : 0.02 + 0.16 * v;
};

/** A road running to a striped sun, its centre line coming towards you. */
export const road: Picture = (u, v, aspect, t) => {
  const x = (u - 0.5) * aspect;
  if (v < 0.55) {
    if (Math.hypot(x, v - 0.5) < 0.34) return v > 0.3 && Math.floor(v * 24) % 3 === 0 ? 0 : 0.95;
    return 0.05;
  }
  const depth = (v - 0.55) / 0.45;
  const half = 0.06 + depth * 0.75;
  if (Math.abs(x) > half) return 0.3 + 0.1 * (Math.floor(3 / (depth + 0.12) + t * 1.5) % 2);
  if (Math.abs(x) > half * 0.92) return 0.9;
  if (Math.abs(x) < 0.015 + depth * 0.04) return Math.floor(4 / (depth + 0.15) + t * 3) % 2 ? 0.9 : 0;
  return 0.04;
};

/** A ringed planet among stars. */
export const planet: Picture = (u, v, aspect) => {
  const x = (u - 0.42) * aspect;
  const y = v - 0.52;
  const d = Math.hypot(x, y);
  // The ring, tilted, passing in front of the planet below its middle.
  const across = x * 0.94 - y * 0.34;
  const along = (x * 0.34 + y * 0.94) * 3.6;
  const r = Math.hypot(across, along);
  if (r > 0.44 && r < 0.6 && (d > 0.3 || along > 0)) return 0.8;
  if (d < 0.3) return clamp01(0.55 - 1.5 * x - 1.4 * y) * 0.85 + 0.08;
  return hash(Math.floor(u * aspect * 26) * 31 + Math.floor(v * 26) * 17) > 0.965 ? 0.7 : 0;
};

/** A skyline at night, a few of its windows going on and off. */
export const city: Picture = (u, v, aspect, t) => {
  const x = u * aspect * 7;
  const block = Math.floor(x);
  const top = 0.25 + 0.5 * hash(block + 3);
  if (v < top) return Math.hypot((u - 0.2) * aspect, v - 0.2) < 0.09 ? 1 : 0.04;
  const [wx, wy] = [Math.floor((x - block) * 4), Math.floor(v * 22)];
  if (x - block < 0.1) return 0;
  const lit = hash(block * 7 + wx * 13 + wy * 29 + Math.floor(t / 3 + hash(wx + wy) * 5) * 0.1) > 0.62;
  return wy % 2 === 0 && lit ? 0.85 : 0.22;
};

/** Someone in front of a halo. */
export const figure: Picture = (u, v, aspect) => {
  const x = (u - 0.5) * aspect;
  const head = Math.hypot(x * 1.15, v - 0.42) < 0.19;
  const body = v > 0.6 && Math.hypot(x * 0.72, v - 1.02) < 0.4;
  if (head || body) return x < -0.02 ? 0.12 : 0.02;
  const halo = Math.hypot(x, v - 0.42);
  return halo < 0.36 ? 0.9 : 0.36 - 0.3 * clamp01(halo - 0.3);
};

export const pictures = [peaks, road, planet, city, figure];

/** Lanes in a pool, the light moving on the water. */
export const pool: Picture = (u, v, aspect, t) => {
  const x = (u - 0.5) * aspect;
  if (v < 0.22) return 0.12;
  const depth = v - 0.1;
  if (Math.abs((((x / depth) * 1.3 + 10.5) % 1) - 0.5) < 0.07) return 0.95;
  return 0.26 + 0.2 * Math.sin(v * 40 + u * 9 + Math.floor(t * 3));
};

/** Racks of dumbbells. */
export const weights: Picture = (u, v, aspect) => {
  const y = (v * 3) % 1;
  if (y > 0.8) return 0.5;
  const x = (u * aspect * 2.4) % 1;
  if (y < 0.2) return 0.05;
  if (Math.abs(x - 0.2) < 0.13 || Math.abs(x - 0.75) < 0.13) return 0.9;
  return Math.abs(y - 0.5) < 0.12 && x > 0.2 && x < 0.75 ? 0.6 : 0.05;
};

/** A studio with light falling through tall windows. */
export const studio: Picture = (u, v, aspect) => {
  if (v > 0.66) return 0.14 + 0.3 * (((u + v * 0.5) * aspect * 2.2) % 1 > 0.45 ? 1 : 0);
  const pane = (u * aspect * 2.2) % 1;
  return v > 0.12 && v < 0.56 && pane > 0.2 && pane < 0.85 ? 0.85 : 0.1;
};
