/* Design tokens from the 2024 Fanbyte Figma file, for the style guide page.

   Read straight out of the file's variables and styles, then de-duplicated: the file carries several overlapping copies of the
   same libraries (Fanbyte Primary • Colors, Core Colors and a local Color Palette all define the grays, for instance), so each
   token appears here once. Names keep the file's own paths (`figma`) so they can be found again in Figma.
   Semantic roles are stored as references to the primitives, like the file's aliases, and resolved to hex by `hex()`. */

export type Primitive = { name: string; figma: string; hex: string };

const p = (group: string, name: string, hex: string): Primitive => ({ name, figma: `${group}/${name.toLowerCase().replace(/ /g, '-')}`, hex });

export const grayscale: Primitive[] = [
  { name: 'White', figma: 'Grayscale/white', hex: '#ffffff' },
  p('Grayscale', 'Gray 00', '#f9f4f5'),
  p('Grayscale', 'Gray 10', '#e4dfe0'),
  p('Grayscale', 'Gray 20', '#cec9ca'),
  p('Grayscale', 'Gray 30', '#b9b4b5'),
  p('Grayscale', 'Gray 40', '#a39f9f'),
  p('Grayscale', 'Gray 50', '#8e8a8a'),
  p('Grayscale', 'Gray 60', '#797475'),
  p('Grayscale', 'Gray 70', '#635f5f'),
  p('Grayscale', 'Gray 80', '#4e4a4a'),
  p('Grayscale', 'Gray 90', '#383434'),
  p('Grayscale', 'Gray 100', '#231f1f'),
  { name: 'Black', figma: 'Grayscale/black', hex: '#121010' },
];

export const chromatic: { title: string; swatches: Primitive[] }[] = [
  {
    title: 'Light',
    swatches: [
      p('Chromatic/Light', 'Red', '#ff8a8a'),
      p('Chromatic/Light', 'Orange', '#ff9257'),
      p('Chromatic/Light', 'Yellow-orange', '#ffbb6a'),
      p('Chromatic/Light', 'Yellow', '#ffe47d'),
      p('Chromatic/Light', 'Yellow-green', '#bef28e'),
      p('Chromatic/Light', 'Green', '#7dff9e'),
      p('Chromatic/Light', 'Blue-green', '#84d4be'),
      p('Chromatic/Light', 'Blue', '#8ca8df'),
      p('Chromatic/Light', 'Indigo', '#937dff'),
      p('Chromatic/Light', 'Purple', '#c984c4'),
    ],
  },
  {
    title: 'Mid',
    swatches: [p('Chromatic/Mid', 'Yellow', '#b19b3f'), p('Chromatic/Mid', 'Green', '#3fb05b'), p('Chromatic/Mid', 'Purple', '#ac42ac')],
  },
  {
    title: 'Dark',
    swatches: [p('Chromatic/Dark', 'Red', '#a80000'), p('Chromatic/Dark', 'Green', '#006118'), p('Chromatic/Dark', 'Blue-green', '#005e41')],
  },
];

export const brand: Primitive[] = [
  { name: 'Brand primary', figma: 'Brand/primary', hex: '#ea4c41' },
  { name: 'Discord', figma: 'Third Party/discord', hex: '#5865f2' },
];

/** The “UI/Action Hover” paint style, the only gradient in the file. */
export const actionHover = { name: 'UI/Action Hover', from: '#ffbb6a', to: '#ff8a8a' };

const all = [...grayscale, ...chromatic.flatMap((g) => g.swatches), ...brand];
const byFigma = new Map(all.map((s) => [s.figma, s]));
const lookup = (key: string) => {
  const s = byFigma.get(key);
  if (!s) throw new Error(`Unknown Fanbyte color: ${key}`);
  return s;
};
export const hex = (key: string) => lookup(key).hex;
export const label = (key: string) => lookup(key).name;

/* ------------------------------------------------------------------ semantic color roles */

export type Role = { name: string; figma: string; ref: string };
const g = (n: string) => `Grayscale/${n}`;
const light = (n: string) => `Chromatic/Light/${n}`;

export const roles: { title: string; roles: Role[] }[] = [
  {
    title: 'Layout',
    roles: [
      { name: 'Body', figma: 'UI/body', ref: g('black') },
      { name: 'Page container', figma: 'UI/page-container', ref: g('gray-100') },
      { name: 'Navigation', figma: 'UI/navigation', ref: g('gray-90') },
      { name: 'Module', figma: 'UI/module', ref: g('gray-90') },
      { name: 'Table header', figma: 'UI/table-header', ref: g('gray-80') },
      { name: 'Border', figma: 'UI/border', ref: g('gray-70') },
    ],
  },
  {
    title: 'Modules',
    roles: [
      { name: 'Container', figma: 'Module/Container', ref: g('gray-100') },
      { name: 'Submodule · Collection', figma: 'Module/Submodule/Collection', ref: g('gray-90') },
      { name: 'Submodule · Object', figma: 'Module/Submodule/Object', ref: g('gray-100') },
      { name: 'Selected state', figma: 'Module/States/Selected', ref: light('green') },
      { name: 'Table of contents · Default', figma: 'Components/Table of Contents/Default', ref: g('gray-90') },
      { name: 'Table of contents · Active', figma: 'Components/Table of Contents/Active', ref: g('gray-80') },
    ],
  },
  {
    title: 'Text',
    roles: [
      { name: 'Header', figma: 'Text/Header', ref: g('gray-00') },
      { name: 'Label', figma: 'Text/Label', ref: g('gray-00') },
      { name: 'Body copy', figma: 'Text/Body Copy', ref: g('gray-20') },
      { name: 'Inverted body copy', figma: 'Text/Inverted Body Copy', ref: g('gray-100') },
      { name: 'Disabled', figma: 'Text/Disabled', ref: g('gray-50') },
    ],
  },
  {
    title: 'Action',
    roles: [
      { name: 'Primary', figma: 'Action/primary', ref: light('red') },
      { name: 'Secondary', figma: 'Action/secondary', ref: g('gray-80') },
      { name: 'Disabled', figma: 'Action/disabled', ref: g('gray-80') },
      { name: 'Text link', figma: 'Action/text-link', ref: light('red') },
      { name: 'Tab', figma: 'Action/tab', ref: g('gray-80') },
      { name: 'Tab · Active', figma: 'Action/tab-active', ref: g('gray-90') },
      { name: 'Dropdown', figma: 'Action/dropdown', ref: g('gray-80') },
      { name: 'Dropdown · Active', figma: 'Action/dropdown-active', ref: g('gray-100') },
    ],
  },
];

const roleIndex = new Map(roles.flatMap((s) => s.roles).map((r) => [r.figma, r]));
/** Resolved hex of a color role. */
export const roleHex = (figma: string) => {
  const r = roleIndex.get(figma);
  if (!r) throw new Error(`Unknown Fanbyte role: ${figma}`);
  return hex(r.ref);
};

/* ------------------------------------------------------------------ verticals */

/** Colors the Destiny 2 vertical adds for item rarity and damage types. */
export const verticals: { title: string; note: string; tokens: { name: string; figma: string; ref: string }[] }[] = [
  {
    title: 'Rarity',
    note: 'Destiny 2 item tiers',
    tokens: [
      { name: 'Common', figma: 'Rarity/Common', ref: g('gray-00') },
      { name: 'Uncommon', figma: 'Rarity/Uncommon', ref: light('blue-green') },
      { name: 'Rare', figma: 'Rarity/Rare', ref: light('blue') },
      { name: 'Legendary', figma: 'Rarity/Legendary', ref: light('purple') },
      { name: 'Exotic', figma: 'Rarity/Exotic', ref: light('yellow') },
    ],
  },
  {
    title: 'Damage type',
    note: 'Destiny 2 weapon and ability elements',
    tokens: [
      { name: 'Kinetic', figma: 'Damage Type/Kinetic', ref: g('gray-00') },
      { name: 'Void', figma: 'Damage Type/Void', ref: light('purple') },
      { name: 'Solar', figma: 'Damage Type/Solar', ref: light('yellow-orange') },
    ],
  },
];

/* ------------------------------------------------------------------ type */

export type TypeSpec = { size: number; line: number; weight: number; weightName: string };
export type TypeRow = {
  name: string;
  family: 'heading' | 'body';
  sample: string;
  desktop: TypeSpec;
  /** Absent where the file has no mobile style (links). */
  mobile?: TypeSpec;
  upper?: boolean;
  underline?: boolean;
};
const t = (size: number, line: number, weight: number, weightName: string): TypeSpec => ({ size, line, weight, weightName });
const bold = (s: number, l: number) => t(s, l, 700, 'Bold');
const reg = (s: number, l: number) => t(s, l, 400, 'Regular');

export const headingFont = 'Montserrat';
export const bodyFont = 'System font';

export const typeGroups: { title: string; rows: TypeRow[] }[] = [
  {
    title: 'Header',
    rows: [
      { name: 'H1', family: 'heading', sample: 'Heavensward Item Database', desktop: t(36, 40, 900, 'Black'), mobile: t(32, 36, 900, 'Black') },
      { name: 'H2', family: 'heading', sample: 'Heavensward Item Database', desktop: bold(32, 36), mobile: bold(28, 32) },
      { name: 'H3', family: 'heading', sample: 'Heavensward Item Database', desktop: bold(28, 32), mobile: bold(24, 28) },
      { name: 'H4', family: 'heading', sample: 'Heavensward Item Database', desktop: bold(24, 28), mobile: bold(20, 24) },
      { name: 'H5', family: 'heading', sample: 'Heavensward Item Database', desktop: bold(20, 24), mobile: t(16, 20, 600, 'SemiBold') },
      { name: 'H6', family: 'heading', sample: 'Heavensward Item Database', desktop: bold(16, 20), mobile: t(16, 20, 500, 'Medium') },
    ],
  },
  {
    title: 'Body copy',
    rows: [
      { name: 'Large', family: 'body', sample: 'Every dungeon drop, vendor price and crafting recipe in one place.', desktop: reg(20, 28), mobile: reg(20, 24) },
      { name: 'Medium', family: 'body', sample: 'Every dungeon drop, vendor price and crafting recipe in one place.', desktop: reg(16, 24), mobile: reg(16, 20) },
      { name: 'Caption', family: 'body', sample: 'Updated 3 days ago · 12 min read', desktop: reg(12, 20), mobile: reg(12, 16) },
    ],
  },
  {
    title: 'Label',
    rows: [
      { name: 'Large', family: 'body', sample: 'Item level', desktop: reg(20, 24), mobile: reg(20, 24) },
      { name: 'Medium', family: 'body', sample: 'Item level', desktop: reg(16, 20), mobile: reg(16, 20) },
      { name: 'Small', family: 'body', sample: 'Item level', desktop: reg(12, 16), mobile: reg(12, 16), upper: true },
    ],
  },
  {
    title: 'Link',
    rows: [
      { name: 'Large', family: 'body', sample: 'Read the full class guide', desktop: reg(20, 24), underline: true },
      { name: 'Medium', family: 'body', sample: 'Read the full class guide', desktop: reg(16, 20), underline: true },
      { name: 'Small', family: 'body', sample: 'Read the full class guide', desktop: reg(12, 16), underline: true },
    ],
  },
];

/* ------------------------------------------------------------------ sizes */

/** The file's “REM” scale. Pixel values; the variable names (REM/0,25 …) are quarter-steps of 16. */
export const units = [
  { name: 'REM 0,25', px: 4 },
  { name: 'REM 0,5', px: 8 },
  { name: 'REM 0,75', px: 12 },
  { name: 'REM 1', px: 16 },
  { name: 'REM 1,25', px: 20 },
  { name: 'REM 2', px: 32 },
  { name: 'REM 3', px: 48 },
  { name: 'REM 4', px: 64 },
  { name: 'REM 6', px: 96 },
];

export const spacing = [
  { name: 'xsmall', figma: 'Standards/Spacing/xsmall', px: 4, unit: 'REM 0,25' },
  { name: 'small', figma: 'Standards/Spacing/small', px: 8, unit: 'REM 0,5' },
  { name: 'medium', figma: 'Standards/Spacing/medium', px: 16, unit: 'REM 1' },
  { name: 'large', figma: 'Standards/Spacing/large', px: 32, unit: 'REM 2' },
  { name: 'xlarge', figma: 'Standards/Spacing/xlarge', px: 48, unit: 'REM 3' },
  { name: 'xxlarge', figma: 'Standards/Spacing/xxlarge', px: 64, unit: 'REM 4' },
  { name: 'xxxlarge', figma: 'Standards/Spacing/xxxlarge', px: 96, unit: 'REM 6' },
];

export const radii = [
  { name: 'small', figma: 'Standards/Border Radius/small', px: 4, unit: 'REM 0,25' },
  { name: 'medium', figma: 'Standards/Border Radius/medium', px: 8, unit: 'REM 0,5' },
];

/** Layout variables that change with the breakpoint (the “Sizes” collection's Desktop, Tablet and Mobile modes). */
export const breakpoints = [
  { id: 'Desktop', viewport: 1440, container: 1100 },
  { id: 'Tablet', viewport: 834, container: 750 },
  { id: 'Mobile', viewport: 390, container: 390 },
];

export const layout = [
  { name: 'Page container · Padding', figma: 'Page Container/Padding', values: [64, 32, 16] },
  { name: 'Page container · Element spacing', figma: 'Page Container/Element Spacing', values: [48, 32, 16] },
  { name: 'Editorial · Page spacing', figma: 'UI Elements/Layout/Editorial/Page Spacing', values: [32, 16, 16] },
  { name: 'Modules · Padding', figma: 'UI/Modules/Padding', values: [32, 32, 16] },
  { name: 'Modules · Element spacing', figma: 'UI/Modules/Element Spacing', values: [16, 16, 8] },
];

/** Used throughout the file as plain layer properties, not as variables or styles. Counted from the file's layers. */
export const observed = {
  radius: [
    { px: 4, uses: 2337 },
    { px: 32, uses: 115 },
    { px: 5, uses: 86 },
    { px: 64, uses: 82 },
    { px: 8, uses: 72 },
    { px: 2, uses: 59 },
    { px: 256, uses: 17 },
    { px: 6, uses: 4 },
  ],
  strokes: [
    { px: 1, uses: 4389 },
    { px: 4, uses: 69 },
    { px: 2, uses: 25 },
  ],
  effects: [
    { name: 'Background blur', spec: 'Blur 8 px', uses: 67 },
    { name: 'Drop shadow', spec: '0 / 4 / 4, black 25%', uses: 4 },
  ],
};
