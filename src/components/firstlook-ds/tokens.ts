/* Design tokens for the FirstLook design system, read from the "FirstLook Library" Figma file and, for the product screens,
   "FirstLook Master Sketch".

   The library's Theme variables have a mode each for the FirstLook dashboard, the FirstLook marketing site, Creators.gg and
   Player.gg. The dashboard mode is the foundation here: it gives every token a value, and Creators.gg and Player.gg list only
   what they change. Components read the tokens as CSS custom properties (see `themeVars`); the roles they're built from
   (page, card, border, text) are steps on the neutral ramp, so swapping the ramp re-tints everything (see library.css).

   `source` says where a value came from: "Variable" is a variable in the library, and
   "Added here" marks the one place this documentation departs from the file. */

import '@fontsource-variable/figtree';
import '@fontsource-variable/inter';
import '@fontsource/cal-sans';
import '@fontsource/fragment-mono';
import type { Swatch } from '../games-ds/tokens';
import type { Value } from '../games-ds/tokens';

export type PropertyId = 'firstlook' | 'creators' | 'player';

export const properties: { id: PropertyId; name: string }[] = [
  { id: 'firstlook', name: 'FirstLook' },
  { id: 'creators', name: 'Creators.gg' },
  { id: 'player', name: 'Player.gg' },
];

/* ------------------------------------------------------------------ neutral ramps */

const steps = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] as const;
const ramp = (name: string, hexes: string[]): Swatch[] => hexes.map((hex, i) => ({ name: `${name} ${steps[i]}`, hex }));

export const neutrals = {
  smoke: ramp('Smoke', ['#f2f2f2', '#e6e6e6', '#cccccc', '#b3b3b3', '#989a9a', '#7c8383', '#616b6b', '#485151', '#2f3737', '#171c1c', '#0c0e0e']),
  slate: ramp('Slate', ['#f5f4f3', '#e7e6e5', '#cbc9c8', '#aeacaa', '#918f8d', '#757372', '#595756', '#3f3e3d', '#292827', '#181717', '#100f0f']),
  cool: ramp('Cool', ['#f5f8f7', '#dfe8e7', '#bed1cf', '#96b2b0', '#709190', '#557776', '#496767', '#384d4d', '#303f3f', '#2b3536', '#151d1e']),
};

/* ------------------------------------------------------------------ tokens */

const variable = (name: string, value: string): Value => ({ value, source: `Variable · ${name}` });
const added = (why: string, value: string): Value => ({ value, source: `Added here · ${why}` });
const typeface = (stack: string, name: string): Value => ({ value: stack, source: name });

const figtree = "'Figtree Variable', ui-sans-serif, system-ui, sans-serif";
const inter = "'Inter Variable', ui-sans-serif, system-ui, sans-serif";
const calSans = "'Cal Sans', 'Inter Variable', sans-serif";
const fragment = "'Fragment Mono', ui-monospace, monospace";

export const tokenGroups = [
  {
    title: 'Brand',
    tokens: [
      ['brand-1', 'Brand 1 · primary action'],
      ['brand-2', 'Brand 2 · hover'],
      ['brand-3', 'Brand 3'],
      ['brand-4', 'Brand 4'],
      ['brand-5', 'Brand 5'],
      ['button-ink', 'Primary button text'],
    ],
  },
  {
    title: 'Neutrals',
    tokens: [['neutral', 'Neutral ramp']],
  },
  {
    title: 'Type',
    tokens: [
      ['font-heading', 'Display typeface'],
      ['font-body', 'Interface typeface'],
      ['font-mono', 'Data typeface'],
      ['heading-weight', 'H1 and H2 weight'],
    ],
  },
] as const;

export type TokenId = (typeof tokenGroups)[number]['tokens'][number][0];

export const allTokens = tokenGroups.flatMap<readonly [TokenId, string]>((group) => [...group.tokens]);

export const foundation: Record<TokenId, Value> = {
  'brand-1': variable('Radiance', '#ff6600'),
  'brand-2': variable('Warmth', '#ff9200'),
  'brand-3': variable('Shine', '#ffbe00'),
  'brand-4': variable('Gleam', '#f8e08e'),
  'brand-5': variable('Bright', '#fafafa'),
  'button-ink': variable('Button / Primary / Contents', '#fafafa'),
  neutral: variable('Primitives', 'smoke'),
  'font-heading': typeface(figtree, 'Figtree'),
  'font-body': typeface(figtree, 'Figtree'),
  'font-mono': typeface(fragment, 'Fragment Mono'),
  'heading-weight': typeface('800', 'ExtraBold'),
};

export const overrides: Record<PropertyId, Partial<Record<TokenId, Value>>> = {
  firstlook: {},
  creators: {
    'brand-1': variable('Bolt', '#fff200'),
    'brand-2': variable('Flash', '#d1c706'),
    'brand-3': variable('Spark', '#a29c0b'),
    'brand-4': variable('Rumble', '#747211'),
    'brand-5': variable('Ground', '#454716'),
    'button-ink': added('light text is unreadable on yellow', '#100f0f'),
    neutral: variable('Theme', 'slate'),
    'font-heading': typeface(calSans, 'Cal Sans'),
    'font-body': typeface(inter, 'Inter'),
    'heading-weight': typeface('400', 'Cal Sans, one weight'),
  },
  player: {
    'brand-1': variable('Players 1', '#f80240'),
    'brand-2': variable('Players 2', '#f80240'),
    'brand-3': variable('Players 3', '#f80240'),
    'brand-4': variable('Players 4', '#f80240'),
    'brand-5': variable('Players 5', '#f80240'),
    neutral: variable('Primitives', 'slate'),
    'font-heading': typeface(calSans, 'Cal Sans'),
    'font-body': typeface(inter, 'Inter'),
    'heading-weight': typeface('400', 'Cal Sans, one weight'),
  },
};

export const resolve = (id: PropertyId): Record<TokenId, Value> => ({ ...foundation, ...overrides[id] });

export const neutralOf = (id: PropertyId) => neutrals[resolve(id).neutral.value as keyof typeof neutrals];

/** A property's tokens as CSS custom properties, for a `style` attribute: `--fl-brand-1:#ff6600;…`. */
export const themeVars = (id: PropertyId) => {
  const { neutral, ...rest } = resolve(id);
  return [
    ...Object.entries(rest).map(([token, v]) => `--fl-${token}:${v.value}`),
    ...neutralOf(id).map((s, i) => `--fl-n${steps[i]}:${s.hex}`),
  ].join(';');
};

/* ------------------------------------------------------------------ palette */

export const palette = {
  warm: [
    { name: 'Radiance', hex: '#ff6600' },
    { name: 'Warmth', hex: '#ff9200' },
    { name: 'Shine', hex: '#ffbe00' },
    { name: 'Gleam', hex: '#f8e08e' },
    { name: 'Bright', hex: '#fafafa' },
  ],
  cool: [
    { name: 'Midnight', hex: '#0f0a0a' },
    { name: 'Twilight', hex: '#0f2021' },
    { name: 'Dusk', hex: '#0f3f38' },
    { name: 'Cloud', hex: '#496767' },
    { name: 'Fog', hex: '#87a19e' },
    { name: 'Vapor', hex: '#d1dddb' },
  ],
  creators: [
    { name: 'Bolt', hex: '#fff200' },
    { name: 'Flash', hex: '#d1c706' },
    { name: 'Spark', hex: '#a29c0b' },
    { name: 'Rumble', hex: '#747211' },
    { name: 'Ground', hex: '#454716' },
  ],
  player: [{ name: 'Firaga', hex: '#f80240' }],
  status: [
    { name: 'Positive', hex: '#a3e635' },
    { name: 'Warning', hex: '#fbbf24' },
    { name: 'Bug', hex: '#fb923c' },
    { name: 'Negative', hex: '#f43f5e' },
    { name: 'Info', hex: '#38bdf8' },
    { name: 'Discord', hex: '#5865f2' },
  ],
} satisfies Record<string, Swatch[]>;

/* ------------------------------------------------------------------ type */

/** The dashboard's text styles. */
export const productType = [
  { name: 'Headline H1', size: 36, line: 36, weight: 800, family: 'heading' },
  { name: 'Headline H2', size: 24, line: 24, weight: 800, family: 'heading' },
  { name: 'Headline H3', size: 20, line: 20, weight: 600, family: 'heading' },
  { name: 'Headline H4', size: 16, line: 16, weight: 500, family: 'heading' },
  { name: 'Body', size: 16, line: 24, weight: 400, family: 'body' },
  { name: 'Body small', size: 14, line: 18, weight: 400, family: 'body' },
  { name: 'Button', size: 14, line: 14, weight: 700, family: 'body' },
  { name: 'Menu header', size: 14, line: 18, weight: 500, family: 'body', upper: true },
  { name: 'Mono', size: 14, line: 14, weight: 400, family: 'mono' },
  { name: 'Mono small', size: 12, line: 14, weight: 400, family: 'mono', upper: true },
] as const;

/** The marketing scale: desktop, tablet and mobile sizes. Creators.gg and Player.gg use it too. */
export const marketingType = [
  { name: 'H1', sizes: [60, 36, 30], weight: 700 },
  { name: 'H2', sizes: [48, 30, 24], weight: 700 },
  { name: 'H3', sizes: [30, 24, 20], weight: 600 },
  { name: 'H4', sizes: [24, 20, 16], weight: 600 },
] as const;
