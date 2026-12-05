/* Design tokens for the games design system, read from the three style guide Figma files (GameSpot, Giant Bomb, Comic Vine) and,
   for Comic Vine, its 2017 homepage design (CV-Homepage-Dan), whose style guide only holds logos and grays.

   GameSpot is the foundation: it gives every token a value. Each other property lists only what it changes, and inherits the
   rest. Components read the tokens as CSS custom properties (see `themeVars`), so the same component takes on whichever
   property it sits in.

   `source` says where a value came from. "Style" values are paint styles in a file; "Layer" values are set on layers but have
   no style of their own; "Logo" values are the fills of the logo artwork.

   A value can point at another token with `var(--gds-…)`; it then follows whatever the property sets for that token.

   Typefaces: the original Sketch files set GameSpot headings in Argumentum, Giant Bomb headings in Proxima Nova, Comic Vine
   entirely in SF and interface text in SF. The Figma imports swapped these for Inter. Argumentum and Proxima Nova are licensed fonts the site doesn't ship,
   so Inter and Montserrat stand in for them. */

import '@fontsource-variable/montserrat';

export type PropertyId = 'gamespot' | 'giant-bomb' | 'comic-vine';

export type Value = { value: string; source: string };
const style = (name: string, value: string): Value => ({ value, source: `Style · ${name}` });
const layer = (where: string, value: string): Value => ({ value, source: `Layer · ${where}` });
const logo = (value: string): Value => ({ value, source: 'Logo artwork' });
const typeface = (stack: string, name: string): Value => ({ value: stack, source: name });

const inter = "'Inter Variable', ui-sans-serif, system-ui, sans-serif";
const montserrat = "'Montserrat Variable', 'Inter Variable', sans-serif";
const sanFrancisco = "-apple-system, BlinkMacSystemFont, 'Inter Variable', sans-serif";

export const tokenGroups = [
  {
    title: 'Surfaces',
    tokens: [
      ['page', 'Page'],
      ['module', 'Module'],
      ['sunken', 'Recessed'],
      ['line', 'Divider'],
    ],
  },
  {
    title: 'Text',
    tokens: [
      ['heading', 'Headings and titles'],
      ['body', 'Body copy'],
      ['meta', 'Metadata'],
      ['label', 'Content labels'],
    ],
  },
  {
    title: 'Color',
    tokens: [
      ['brand', 'Brand'],
      ['action', 'Primary action'],
      ['emphasis', 'Follow, like and selected'],
      ['button-fill', 'Button fill'],
      ['button-ink', 'Button text'],
      ['highlight', 'Highlight'],
      ['success', 'Success'],
      ['score', 'Review score'],
      ['score-progress', 'Review in progress'],
    ],
  },
  {
    title: 'Navigation',
    tokens: [
      ['nav', 'Bar'],
      ['nav-ink', 'Bar icons and logo'],
    ],
  },
  {
    title: 'Shape',
    tokens: [
      ['radius-button', 'Button corners'],
      ['radius-module', 'Module corners'],
    ],
  },
  {
    title: 'Type',
    tokens: [
      ['font-heading', 'Heading typeface'],
      ['font-body', 'Interface typeface'],
      ['h4-weight', 'H4 weight'],
    ],
  },
] as const;

export type TokenId = (typeof tokenGroups)[number]['tokens'][number][0];

/** Every token with its label, in table order. */
export const allTokens = tokenGroups.flatMap<readonly [TokenId, string]>((group) => [...group.tokens]);

export const foundation: Record<TokenId, Value> = {
  page: style('gray-100', '#ffffff'),
  module: style('gray-100', '#ffffff'),
  sunken: style('gray-98', '#f2f2f2'),
  line: style('gray-90', '#e6e6e6'),

  heading: style('gray-10', '#191919'),
  body: layer('newsletter copy', '#262626'),
  meta: style('gray-40', '#666666'),
  label: style('Red', '#eb0036'),

  brand: style('GameSpot Orange', '#f04737'),
  action: style('Blue', '#0a6cff'),
  emphasis: style('Red', '#eb0036'),
  highlight: style('Light Yellow', '#fddc37'),
  'button-fill': layer('buttons', 'var(--gds-action)'),
  'button-ink': layer('buttons', '#ffffff'),
  success: style('Green', '#01b44f'),
  score: layer('review score ring', '#ff4713'),
  'score-progress': style('Blue', '#0a6cff'),

  nav: style('gray-100', '#ffffff'),
  'nav-ink': style('gray-0', '#000000'),

  'radius-button': layer('buttons', '4px'),
  'radius-module': layer('schedule module', '8px'),

  'font-heading': typeface(inter, 'Argumentum'),
  'font-body': typeface(sanFrancisco, 'SF UI'),
  'h4-weight': typeface('900', 'Black'),
};

export const overrides: Record<PropertyId, Partial<Record<TokenId, Value>>> = {
  gamespot: {},
  'giant-bomb': {
    page: layer('front door', '#262626'),
    module: style('gray-10', '#191919'),
    sunken: layer('schedule thumbnail', '#262626'),
    line: style('gray-25', '#404040'),
    heading: style('gray-100', '#ffffff'),
    body: style('gray-100', '#ffffff'),
    meta: style('gray-60', '#999999'),
    label: layer('forum titles', '#ff943f'),
    brand: logo('#ec2024'),
    action: style('Light Orange', '#ff8e33'),
    highlight: style('Yellow', '#fdd304'),
    nav: style('gray-10', '#191919'),
    'nav-ink': style('gray-100', '#ffffff'),
    'radius-button': layer('front door buttons', '100px'),
    'radius-module': layer('front door modules', '0px'),
    'font-heading': typeface(montserrat, 'Proxima Nova'),
    'h4-weight': typeface('700', 'Bold'),
  },
  'comic-vine': {
    page: layer('homepage', '#f2f2f3'),
    line: layer('list dividers', '#cccccc'),
    heading: layer('shelf titles', '#000000'),
    body: layer('list rows', '#4a4a4a'),
    meta: layer('timestamps and footer', '#999999'),
    label: layer('featured label', '#29cc82'),
    brand: logo('#29cc82'),
    action: layer('outlined buttons', '#29cc82'),
    emphasis: layer('selected navigation', '#29cc82'),
    'button-fill': layer('outlined buttons', 'transparent'),
    'button-ink': layer('outlined buttons', 'var(--gds-action)'),
    highlight: logo('#f9e150'),
    'radius-module': layer('homepage modules', '0px'),
    'font-heading': typeface(sanFrancisco, 'SF UI'),
    'h4-weight': typeface('700', 'Bold'),
  },
};

export const properties: { id: PropertyId; name: string }[] = [
  { id: 'gamespot', name: 'GameSpot' },
  { id: 'giant-bomb', name: 'Giant Bomb' },
  { id: 'comic-vine', name: 'Comic Vine' },
];

export const propertyName = (id: PropertyId) => properties.find((p) => p.id === id)!.name;

export const resolve = (id: PropertyId): Record<TokenId, Value> => ({ ...foundation, ...overrides[id] });

/** A property's tokens as CSS custom properties, for a `style` attribute: `--gds-page:#fff;…`. */
export const themeVars = (id: PropertyId) =>
  Object.entries(resolve(id))
    .map(([token, v]) => `--gds-${token}:${v.value}`)
    .join(';');

export const isColor = (value: string) => value.startsWith('#');

/* ------------------------------------------------------------------ palette */

export type Swatch = { name: string; hex: string };

export const palette: { title: string; swatches: Swatch[] }[] = [
  {
    title: 'Grayscale',
    swatches: [
      { name: 'gray-100', hex: '#ffffff' },
      { name: 'gray-98', hex: '#f2f2f2' },
      { name: 'gray-90', hex: '#e6e6e6' },
      { name: 'gray-80', hex: '#d8d8d8' },
      { name: 'gray-60', hex: '#999999' },
      { name: 'gray-50', hex: '#808080' },
      { name: 'gray-40', hex: '#666666' },
      { name: 'gray-10', hex: '#191919' },
      { name: 'gray-0', hex: '#000000' },
    ],
  },
  {
    title: 'Brand and chromatic',
    swatches: [
      { name: 'GameSpot Orange', hex: '#f04737' },
      { name: 'Red', hex: '#eb0036' },
      { name: 'Dark Red', hex: '#b30029' },
      { name: 'Blue', hex: '#0a6cff' },
      { name: 'Dark Blue', hex: '#0054d1' },
      { name: 'Green', hex: '#01b44f' },
      { name: 'Dark Green', hex: '#017c37' },
      { name: 'Light Orange', hex: '#ff8e33' },
      { name: 'Light Yellow', hex: '#fddc37' },
    ],
  },
];

/** The paint styles each other file adds to, or draws from, the foundation palette. */
export const propertyPalettes: Record<Exclude<PropertyId, 'gamespot'>, Swatch[]> = {
  'giant-bomb': [
    { name: 'Logo red', hex: '#ec2024' },
    { name: 'Logo flame', hex: '#f7961d' },
    { name: 'Light Orange', hex: '#ff8e33' },
    { name: 'Yellow', hex: '#fdd304' },
    { name: 'gray-60', hex: '#999999' },
    { name: 'gray-50', hex: '#808080' },
    { name: 'gray-25', hex: '#404040' },
    { name: 'gray-10', hex: '#191919' },
    { name: 'gray-0', hex: '#000000' },
    { name: 'gray-100', hex: '#ffffff' },
  ],
  'comic-vine': [
    { name: 'Logo green', hex: '#29cc82' },
    { name: 'Hover green', hex: '#3e9d6a' },
    { name: 'Logo yellow', hex: '#f9e150' },
    { name: 'Alert red', hex: '#ee2421' },
    { name: 'Logo ink', hex: '#231f20' },
    { name: 'Black', hex: '#000000' },
    { name: 'Dark gray', hex: '#4a4a4a' },
    { name: 'Mid gray', hex: '#999999' },
    { name: 'Border gray', hex: '#bfbfbf' },
    { name: 'Divider gray', hex: '#cccccc' },
    { name: 'Page gray', hex: '#f2f2f3' },
    { name: 'White', hex: '#ffffff' },
  ],
};

/* ------------------------------------------------------------------ type */

/** The heading scale. Sizes are the same on every property; typeface and the H4 weight change. */
export const typeScale = [
  { name: 'H1', size: 40, weight: '900' },
  { name: 'H2', size: 28, weight: '900' },
  { name: 'H3', size: 28, weight: '400' },
  { name: 'H4', size: 20, weight: 'var(--gds-h4-weight)' },
  { name: 'H5', size: 20, weight: '400' },
  { name: 'H6', size: 16, weight: '900', line: 26 },
] as const;
