/* The design systems the home page's component board switches between. GameSpot, Giant Bomb and Comic Vine are the
   games design system's three properties, with its tokens as they are (see games-ds/tokens.ts). Fanbyte's values come
   from its own Figma roles (see fanbyte/tokens.ts), set on the same token names so the same components take them, and so do
   FirstLook, Creators.gg and Player.gg (see firstlook-ds/tokens.ts). */

import { resolve, type TokenId } from '../games-ds/tokens';
import { hex, roleHex } from '../fanbyte/tokens';
import { neutralOf, palette, resolve as resolveFirstLook, type PropertyId } from '../firstlook-ds/tokens';

export type SystemId = 'gamespot' | 'giant-bomb' | 'comic-vine' | 'fanbyte' | PropertyId;

type Tokens = Record<TokenId, string>;

const games = (id: 'gamespot' | 'giant-bomb' | 'comic-vine') =>
  Object.fromEntries(Object.entries(resolve(id)).map(([token, v]) => [token, v.value])) as Tokens;

const fanbyte: Tokens = {
  page: roleHex('UI/body'),
  module: roleHex('UI/page-container'),
  sunken: roleHex('UI/module'),
  line: roleHex('UI/border'),
  heading: roleHex('Text/Header'),
  body: roleHex('Text/Body Copy'),
  meta: hex('Grayscale/gray-50'),
  label: roleHex('Action/text-link'),
  brand: hex('Brand/primary'),
  action: roleHex('Action/primary'),
  // The light green of the file's selected state is too pale for white text, so follow buttons and tabs take its mid green.
  emphasis: hex('Chromatic/Mid/green'),
  highlight: hex('Chromatic/Light/yellow'),
  'button-fill': roleHex('Action/primary'),
  'button-ink': roleHex('Text/Inverted Body Copy'),
  success: roleHex('Module/States/Selected'),
  // Fanbyte has no review scores; the ring takes the Exotic rarity color, its most prized tier.
  score: hex('Chromatic/Light/yellow'),
  'score-progress': hex('Chromatic/Light/blue'),
  nav: roleHex('UI/navigation'),
  'nav-ink': hex('Grayscale/white'),
  'radius-button': '4px',
  'radius-module': '8px',
  'font-heading': "'Montserrat Variable', 'Inter Variable', sans-serif",
  'font-body': "-apple-system, BlinkMacSystemFont, 'Inter Variable', sans-serif",
  'h4-weight': '700',
};

/** A FirstLook property on the board's token names: its brand ramp for actions, its neutral ramp for surfaces and text. */
const firstlook = (id: PropertyId, highlight: string): Tokens => {
  const t = resolveFirstLook(id);
  const [n50, , n200, , n400, , , , n800, n900, n950] = neutralOf(id).map((s) => s.hex);
  const brand = t['brand-1'].value;
  const positive = palette.status[0].hex;
  return {
    page: n950,
    module: n900,
    sunken: n800,
    line: n800,
    heading: n50,
    body: n200,
    meta: n400,
    label: brand,
    brand,
    action: brand,
    emphasis: brand,
    highlight,
    'button-fill': brand,
    'button-ink': t['button-ink'].value,
    success: positive,
    score: brand,
    'score-progress': positive,
    nav: n950,
    'nav-ink': n50,
    'radius-button': '6px',
    'radius-module': '12px',
    'font-heading': t['font-heading'].value,
    'font-body': t['font-body'].value,
    // Cal Sans has one weight.
    'h4-weight': id === 'firstlook' ? '700' : '400',
  };
};

export interface System {
  id: SystemId;
  name: string;
  tokens: Tokens;
  /** The typefaces the system specifies; where the site doesn't ship one, a stand-in renders it (see games-ds/tokens.ts). */
  type: { heading: string; body: string; standIn?: string };
  /** Words on the board, so each system reads like its own site. */
  copy: {
    /** Three headline numbers. */
    metrics: [string, string, string];
    /** Something to work toward: its name and what it takes. */
    goal: [string, string];
    /** A list of people: its column names and four rows. */
    table: { name: string; amount: string; people: [string, string, string, string] };
    sentiment: string;
    /** Two saved date ranges. */
    events: [string, string];
    nav: [string, string, string];
    verdict: string;
  };
}

export const systems: System[] = [
  {
    id: 'gamespot',
    name: 'GameSpot',
    tokens: games('gamespot'),
    type: { heading: 'Argumentum', body: 'SF UI', standIn: 'Inter' },
    copy: {
      metrics: ['Reviews published', 'Video views', 'Newsletter sign-ups'],
      goal: ['Trusted reviewer', 'Write five user reviews'],
      table: { name: 'Reviewer', amount: 'Reviews', people: ['PixelPaladin', 'NightOwl', 'CascadeFury', 'MapleByte'] },
      sentiment: 'Reader reaction',
      events: ['E3 week', 'Holiday guide'],
      nav: ['News', 'Reviews', 'Videos'],
      verdict: 'Superb',
    },
  },
  {
    id: 'giant-bomb',
    name: 'Giant Bomb',
    tokens: games('giant-bomb'),
    type: { heading: 'Proxima Nova', body: 'SF UI', standIn: 'Montserrat' },
    copy: {
      metrics: ['Videos posted', 'Hours watched', 'New subscribers'],
      goal: ['Premium streak', 'Watch five live shows'],
      table: { name: 'Member', amount: 'Posts', people: ['NightOwl', 'MapleByte', 'PixelPaladin', 'CascadeFury'] },
      sentiment: 'Forum reaction',
      events: ['Game of the Year', 'Summer shows'],
      nav: ['Videos', 'Podcasts', 'Shows'],
      verdict: 'Superb',
    },
  },
  {
    id: 'comic-vine',
    name: 'Comic Vine',
    tokens: games('comic-vine'),
    type: { heading: 'SF UI', body: 'SF UI' },
    copy: {
      metrics: ['Wiki edits', 'Page views', 'New contributors'],
      goal: ['Wiki editor', 'Have five edits approved'],
      table: { name: 'Contributor', amount: 'Edits', people: ['CascadeFury', 'PixelPaladin', 'MapleByte', 'NightOwl'] },
      sentiment: 'Issue reaction',
      events: ['Convention week', 'Annual crossover'],
      nav: ['Comics', 'Characters', 'Forums'],
      verdict: 'Superb',
    },
  },
  {
    id: 'fanbyte',
    name: 'Fanbyte',
    tokens: fanbyte,
    type: { heading: 'Montserrat', body: 'System font' },
    copy: {
      metrics: ['Guides updated', 'Database searches', 'Alert sign-ups'],
      goal: ['Collector', 'Track five Exotic items'],
      table: { name: 'Player', amount: 'Items', people: ['MapleByte', 'CascadeFury', 'NightOwl', 'PixelPaladin'] },
      sentiment: 'Season reaction',
      events: ['Season launch', 'Raid week'],
      nav: ['Guides', 'Databases', 'Tools'],
      verdict: 'Rating',
    },
  },
  {
    id: 'firstlook',
    name: 'FirstLook',
    tokens: firstlook('firstlook', palette.warm[3].hex),
    type: { heading: 'Figtree', body: 'Figtree' },
    copy: {
      metrics: ['Content created', 'Total viewers', 'Sign ups from streams'],
      goal: ['Playtest regular', 'Join five playtest sessions'],
      table: { name: 'Player', amount: 'Hours', people: ['PixelPaladin', 'NightOwl', 'CascadeFury', 'MapleByte'] },
      sentiment: 'Playtest sentiment',
      events: ['Alpha launch', 'Playtest 2'],
      nav: ['Overview', 'Players', 'Analytics'],
      verdict: 'Fun score',
    },
  },
  {
    id: 'creators',
    name: 'Creators.gg',
    tokens: firstlook('creators', palette.creators[1].hex),
    type: { heading: 'Cal Sans', body: 'Inter' },
    copy: {
      metrics: ['Content created', 'Total viewers', 'Sign ups from streams'],
      goal: ['Avid streamer', 'Stream the game five times'],
      table: { name: 'Creator', amount: 'Streams', people: ['MapleByte', 'NightOwl', 'PixelPaladin', 'CascadeFury'] },
      sentiment: 'Chat sentiment',
      events: ['Launch campaign', 'Open beta'],
      nav: ['Campaigns', 'Goals', 'Rewards'],
      verdict: 'Match',
    },
  },
  {
    id: 'player',
    name: 'Player.gg',
    tokens: firstlook('player', neutralOf('player')[1].hex),
    type: { heading: 'Cal Sans', body: 'Inter' },
    copy: {
      metrics: ['Games listed', 'Page views', 'Playtest sign-ups'],
      goal: ['Early tester', 'Join five playtests'],
      table: { name: 'Playtester', amount: 'Games', people: ['NightOwl', 'CascadeFury', 'MapleByte', 'PixelPaladin'] },
      sentiment: 'Player feedback',
      events: ['Listing week', 'Demo festival'],
      nav: ['Discover', 'Playtests', 'My games'],
      verdict: 'Hype',
    },
  },
];

/** A system's tokens as CSS custom properties, for a `style` attribute. */
export const systemVars = (system: System) =>
  Object.entries(system.tokens)
    .map(([token, value]) => `--gds-${token}:${value}`)
    .join(';');

/** The colors the board's palette brick shows, in order. */
export const swatches: [TokenId, string][] = [
  ['brand', 'Brand'],
  ['action', 'Action'],
  ['emphasis', 'Emphasis'],
  ['highlight', 'Highlight'],
  ['success', 'Success'],
  ['heading', 'Heading'],
  ['page', 'Page'],
  ['line', 'Divider'],
];
