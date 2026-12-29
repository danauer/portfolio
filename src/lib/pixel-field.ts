/**
 * A pixel field: a fixed grid of tiny square pixels drawn on a canvas, each lit by an animated pattern. Every cell
 * keeps a faint resting pixel, and the pattern lights cells up as it moves across them. The grid, the resting pixel,
 * the ink color (the canvas's CSS `color`), theme changes, pausing off screen and reduced motion are all handled here;
 * a pattern only decides how bright each cell is.
 *
 * One WebGL2 pass per frame, no dependencies. Where WebGL2 isn't available the canvas stays empty.
 */
import { rgb, weigh } from './pixel-ink';
import { Silhouettes, type Spot } from './pixel-silhouettes';

export type PixelPattern = 'folds' | 'drift' | 'ripple' | 'sweep' | 'sparkle';

export interface PixelFieldOptions {
  /** Which animation lights the grid. */
  pattern?: PixelPattern;
  /** Each pixel's square, in CSS pixels. Dark ink draws it twice as wide (see pixel-ink.ts). */
  pixel?: number;
  /** The grid's spacing, in CSS pixels. */
  cell?: number;
  /** Playback speed, as a multiple of the pattern's own. */
  speed?: number;
  /** The direction the pattern travels, in degrees: 0 is rightward, 90 is up. Sparkles always go straight up. */
  angle?: number;
  /** Where ripples start, as fractions of the width and height from the top left. */
  origin?: [number, number];
  /** How bright the lit pixels get (1 = as designed). */
  intensity?: number;
  /** The resting pixel's opacity, 0–1. */
  rest?: number;
  /** Leaves line drawings at rest, which show as silhouettes when the pattern passes (see pixel-silhouettes.ts). */
  silhouettes?: boolean;
  /** A selector for elements the silhouettes keep clear of; they line up with the first. */
  avoid?: string;
}

const DEFAULTS: Required<PixelFieldOptions> = {
  pattern: 'folds',
  pixel: 1,
  cell: 5,
  speed: 1,
  angle: 75,
  origin: [0.5, 1],
  intensity: 1,
  rest: 0.07,
  silhouettes: false,
  avoid: '',
};

/* Everything a pattern can use. `p` is a cell's centre, measured in canvas heights from the bottom left (so the
   canvas is uAspect wide and 1 tall), and `t` is seconds, already scaled by the speed option. */
const PRELUDE = /* glsl */ `#version 300 es
precision highp float;
uniform float uTime;
uniform float uAspect;
uniform float uStep; // one cell, in the same units as p
uniform float uAngle; // radians
uniform vec2 uOrigin;
out vec4 o;

vec2 rotate(vec2 p, float a) { return vec2(cos(a) * p.x - sin(a) * p.y, sin(a) * p.x + cos(a) * p.y); }

// 2D simplex noise by Ian McEwan and Stefan Gustavson (Ashima Arts), MIT licence.
vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
`;

/* Each pattern defines float field(vec2 p, float t), returning how lit a cell is, 0–1. */
const PATTERNS: Record<PixelPattern, string> = {
  // A sheet of cloth seen head-on, with long soft folds rolling along uAngle, lit from the upper left.
  folds: /* glsl */ `
float height(vec2 p, float t) {
  // The folds' main wave runs about 31 degrees above rightward; turn the cloth so it runs along uAngle.
  vec2 q = rotate(p * 2.6, -(uAngle - 0.54));
  t *= 0.65;
  float h = 0.26 * sin(dot(q, vec2(2.0, 1.2)) - t * 0.55);
  h += 0.11 * sin(dot(q, vec2(3.1, -0.9)) - t * 0.75 + 1.7);
  h += 0.0075 * sin(dot(q, vec2(5.3, 2.4)) - t * 1.05 + 0.4);
  h += 0.003 * sin(dot(q, vec2(9.7, -3.1)) - t * 1.5 + 2.2);
  // Slow swelling of the whole cloth, so the folds don't repeat in step.
  return h * (0.8 + 0.25 * sin(q.x * 0.7 + t * 0.21) * sin(q.y * 0.9 - t * 0.17));
}
float field(vec2 p, float t) {
  // The slope across one cell gives the cloth's normal; it's lit by a broad light and a wide, dim sheen.
  float e = uStep;
  float k = 2.0 * e * 2.6;
  float dx = (height(p + vec2(e, 0.0), t) - height(p - vec2(e, 0.0), t)) / k;
  float dy = (height(p + vec2(0.0, e), t) - height(p - vec2(0.0, e), t)) / k;
  vec3 n = normalize(vec3(-dx, -dy, 1.0));
  vec3 light = normalize(vec3(-0.5, 0.5, 0.7));
  float diffuse = max(dot(n, light), 0.0);
  float sheen = pow(max(dot(n, normalize(light + vec3(0.0, 0.0, 1.0))), 0.0), 6.0);
  return 1.1 * (0.6 * smoothstep(0.62, 1.0, diffuse) + 0.25 * sheen);
}`,

  // Soft clouds of light drifting along uAngle, slowly changing shape as they go.
  drift: /* glsl */ `
float field(vec2 p, float t) {
  vec2 dir = vec2(cos(uAngle), sin(uAngle));
  vec2 q = p * 1.3 - dir * t * 0.05;
  float n = 0.65 * snoise(q + vec2(0.0, t * 0.015)) + 0.35 * snoise(q * 2.1 + 9.0 - dir * t * 0.03);
  float b = smoothstep(0.05, 0.75, n);
  return 0.75 * b * b;
}`,

  // Gentle rings spreading out from uOrigin and fading with distance.
  ripple: /* glsl */ `
float field(vec2 p, float t) {
  float d = distance(p, uOrigin);
  // A little noise bends the rings so they don't look machined.
  float ring = 0.5 + 0.5 * sin(d * 16.0 - t * 1.1 + 0.6 * snoise(p * 1.5 + t * 0.05));
  return 0.65 * pow(ring, 4.0) * smoothstep(1.4, 0.1, d);
}`,

  // A soft band of light passing across along uAngle every few seconds.
  sweep: /* glsl */ `
float field(vec2 p, float t) {
  vec2 dir = vec2(cos(uAngle), sin(uAngle));
  // How far along the sweep each cell is, from the first corner it reaches (0) to the last (span).
  vec2 size = vec2(uAspect, 1.0);
  float lo = min(0.0, dot(size * vec2(1.0, 0.0), dir)) + min(0.0, dot(size * vec2(0.0, 1.0), dir));
  float span = abs(dot(size, abs(dir)));
  float s = dot(p, dir) - lo;
  float period = 7.0;
  float head = fract(t / period) * (span + 1.2) - 0.6;
  float band = exp(-pow((s - head) / 0.16, 2.0));
  float shimmer = 0.85 + 0.15 * snoise(p * 3.0 + t * 0.1);
  return 0.8 * band * shimmer;
}`,

  // Single pixels glinting on and off, each climbing a few cells as it does. Broad areas slowly get busier and quieter.
  sparkle: /* glsl */ `
// Three random numbers, 0-1, that are always the same for three whole ones (pcg3d by Mark Jarzynski and Marc Olano).
vec3 chance(ivec3 k) {
  uvec3 v = uvec3(k) * 1664525u + 1013904223u;
  v += v.yzx * v.zxy;
  v ^= v >> 16u;
  v += v.yzx * v.zxy;
  return vec3(v) / 4294967295.0;
}
// How bright the glint at a place in a rising column is. Each place has its own rhythm, and most turns go by unlit.
float glint(int column, int place, float t, float period, float share, int layer) {
  vec3 own = chance(ivec3(column, place, layer));
  float turn = t / (period * (0.7 + 0.6 * own.x)) + own.y;
  vec3 now = chance(ivec3(column, place, layer + 8 * (1 + int(turn))));
  float swell = sin(3.14159265 * fract(turn));
  return step(now.x, share) * swell * swell * (0.35 + 0.65 * now.y);
}
// A layer of glints going up at about "rise" cells a second, passing smoothly from each cell to the one above.
float glints(ivec2 cell, float t, float rise, float period, float share, int layer) {
  float y = float(cell.y) - t * rise * (0.7 + 0.6 * chance(ivec3(cell.x, layer, 7)).x);
  int place = int(floor(y));
  return mix(glint(cell.x, place, t, period, share, layer), glint(cell.x, place + 1, t, period, share, layer), fract(y));
}
float field(vec2 p, float t) {
  ivec2 cell = ivec2(floor(p / uStep));
  float busy = smoothstep(-0.7, 0.8, snoise(p * 1.1 - vec2(t * 0.006, t * 0.03)));
  float dust = glints(cell, t, 1.0, 5.0, mix(0.15, 0.55, busy), 1);
  float bright = glints(cell, t, 1.8, 3.2, mix(0.03, 0.15, busy), 2);
  return max(0.42 * dust, bright);
}`,
};

/* Draws one square per cell, centred in it, at the brightness the pattern gives (never below the resting level). */
const MAIN = /* glsl */ `
uniform float uCell; // device pixels
uniform float uSize; // device pixels
uniform float uHeight; // device pixels
uniform float uIntensity;
uniform bool uDark; // dark ink, which needs more contrast
uniform float uRest;
uniform vec3 uInk;
uniform bool uCut; // there are silhouettes
uniform sampler2D uCuts; // a texel for each cell, from the bottom left
void main() {
  vec2 cell = floor(gl_FragCoord.xy / uCell);
  vec2 c = (cell + 0.5) * uCell;
  vec2 local = floor(gl_FragCoord.xy) - cell * uCell - floor((uCell - uSize) * 0.5);
  if (min(local.x, local.y) < 0.0 || max(local.x, local.y) >= uSize) discard;
  float lit = field(c / uHeight, uTime) * uIntensity;
  if (uCut) lit *= 1.0 - texelFetch(uCuts, ivec2(cell), 0).r;
  float a = max(uRest, clamp(lit, 0.0, 1.0));
  if (uDark) a = max(a, smoothstep(0.0, 0.8, a)); // as deepen() in pixel-ink.ts
  o = vec4(uInk * a, a); // premultiplied
}`;

const VS = /* glsl */ `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

function compile(gl: WebGL2RenderingContext, fs: string) {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VS],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'link');
  return program;
}

/** Starts a pixel field on a canvas. Returns a function that stops it and releases the GPU context. */
export function startPixelField(canvas: HTMLCanvasElement, options: PixelFieldOptions = {}): () => void {
  const opts = { ...DEFAULTS, ...options };
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false });
  if (!gl) return () => {};
  let program: WebGLProgram;
  try {
    program = compile(gl, PRELUDE + PATTERNS[opts.pattern] + MAIN);
  } catch (error) {
    console.warn('PixelField: shader failed', error);
    return () => {};
  }
  const names = ['uTime', 'uAspect', 'uStep', 'uAngle', 'uOrigin', 'uCell', 'uSize', 'uHeight', 'uIntensity', 'uDark', 'uRest', 'uInk', 'uCut'];
  const loc = Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(program, n)]));
  const vao = gl.createVertexArray();
  const texture = gl.createTexture();

  let ink: [number, number, number] = [0.5, 0.5, 0.5];
  const readInk = () => {
    ink = rgb(getComputedStyle(canvas).color);
    if (still) draw();
  };

  const avoided = opts.avoid ? [...document.querySelectorAll(opts.avoid)] : [];
  let dpr = 1;
  const cellSize = () => Math.max(2, Math.round(opts.cell * dpr));

  let shapes: Silhouettes | null = null;
  let seen = new Set<Spot>(); // the spots that have been lit since their shape changed
  /** Puts the silhouettes in a texture the shader looks cells up in (it's the only one, so uCuts can stay at unit 0). */
  const upload = () => {
    if (!shapes) return;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, shapes.cols, shapes.rows, 0, gl.RED, gl.UNSIGNED_BYTE, shapes.cells());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  };
  const arrange = () => {
    const box = canvas.getBoundingClientRect();
    const cells = (px: number) => (px * dpr) / cellSize();
    const avoid = avoided.map((element) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      return { x: cells(left - box.left), y: cells(top - box.top), w: cells(width), h: cells(height) };
    });
    shapes = new Silhouettes(Math.ceil(canvas.width / cellSize()), Math.ceil(canvas.height / cellSize()), avoid);
    seen = new Set();
    upload();
  };

  /** Once a shape has been seen and the pattern has left it in the dark, another takes its place. `look` asks for a few
   *  dots around each one from the frame that was just drawn, and `swap` goes by them a few frames later, when they've
   *  arrived: waiting for them would hold up the page. */
  const dots = opts.silhouettes ? gl.createBuffer() : null;
  let looked: { shapes: Silhouettes; spots: Spot[] } | null = null; // the spot each dot belongs to
  const look = () => {
    if (!shapes) return;
    const cell = cellSize();
    const middle = Math.floor(cell / 2);
    const at: { spot: Spot; x: number; y: number }[] = [];
    for (const spot of shapes.spots) {
      const { x, y, w, h } = shapes.place(spot);
      for (const u of w > 25 ? [x - 1, x + (w >> 1), x + w] : [x - 1, x + w]) for (const v of [y - 1, y + h]) at.push({ spot, x: u, y: shapes.rows - 1 - v });
    }
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, dots);
    gl.bufferData(gl.PIXEL_PACK_BUFFER, at.length * 4, gl.STREAM_READ);
    at.forEach(({ x, y }, k) => gl.readPixels(x * cell + middle, y * cell + middle, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, k * 4));
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    looked = { shapes, spots: at.map(({ spot }) => spot) };
  };
  const swap = () => {
    const last = looked;
    looked = null;
    if (!last || last.shapes !== shapes) return; // laid out again since
    const pixels = new Uint8Array(last.spots.length * 4);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, dots);
    gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, pixels);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    const brightest = new Map<Spot, number>();
    last.spots.forEach((spot, k) => brightest.set(spot, Math.max(brightest.get(spot) ?? 0, pixels[k * 4 + 3] / 255)));
    let changed = false;
    for (const [spot, level] of brightest) {
      if (level > 0.4) seen.add(spot);
      else if (level < 0.12 && seen.delete(spot) && shapes.change(spot)) changed = true;
    }
    if (changed) upload();
  };

  const resize = () => {
    dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (opts.silhouettes) arrange();
    if (still) draw();
  };

  // Each field starts at its own moment, so several on a page don't move in step.
  const start = performance.now() - Math.random() * 6e4;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function draw() {
    const cell = cellSize();
    const { size, dark } = weigh(ink, opts.pixel, dpr);
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.useProgram(program);
    gl!.uniform1f(loc.uTime, still ? 30 : ((performance.now() - start) / 1000) * opts.speed);
    gl!.uniform1f(loc.uAspect, canvas.width / canvas.height);
    gl!.uniform1f(loc.uStep, cell / canvas.height);
    gl!.uniform1f(loc.uAngle, (opts.angle * Math.PI) / 180);
    // From the top left (as given) to the shader's bottom-left units.
    gl!.uniform2f(loc.uOrigin, opts.origin[0] * (canvas.width / canvas.height), 1 - opts.origin[1]);
    gl!.uniform1f(loc.uCell, cell);
    gl!.uniform1f(loc.uSize, size);
    gl!.uniform1f(loc.uHeight, canvas.height);
    gl!.uniform1f(loc.uIntensity, opts.intensity);
    gl!.uniform1i(loc.uDark, dark ? 1 : 0);
    gl!.uniform1f(loc.uRest, opts.rest);
    gl!.uniform3f(loc.uInk, ...ink);
    gl!.uniform1i(loc.uCut, opts.silhouettes ? 1 : 0);
    gl!.bindVertexArray(vao);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }

  // Runs only while it's on screen and the tab is visible.
  let raf = 0;
  let visible = false;
  let frames = 0;
  const loop = () => {
    draw();
    if (frames % 60 === 0) look();
    if (frames++ % 60 === 4) swap();
    raf = requestAnimationFrame(loop);
  };
  const update = () => {
    const run = !still && visible && !document.hidden;
    if (run && !raf) raf = requestAnimationFrame(loop);
    if (!run && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  view.observe(canvas);
  document.addEventListener('visibilitychange', update);

  const sizeObserver = new ResizeObserver(resize);
  for (const element of [canvas, ...avoided]) sizeObserver.observe(element);
  // Follow the theme, whether it comes from the site's switch or the OS.
  const themeObserver = new MutationObserver(readInk);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  scheme.addEventListener('change', readInk);

  readInk();
  resize();
  if (still) draw();

  return () => {
    cancelAnimationFrame(raf);
    view.disconnect();
    sizeObserver.disconnect();
    themeObserver.disconnect();
    scheme.removeEventListener('change', readInk);
    document.removeEventListener('visibilitychange', update);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}
