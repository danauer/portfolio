/* The design systems the home page's component board switches between. GameSpot, Giant Bomb and Comic Vine are the
   games design system's three properties, with its tokens as they are (see games-ds/tokens.ts). Fanbyte's values come
   from its own Figma roles (see fanbyte/tokens.ts), set on the same token names so the same components take them. */

import { resolve, type TokenId } from '../games-ds/tokens';
import { hex, roleHex } from '../fanbyte/tokens';

export type SystemId = 'gamespot' | 'giant-bomb' | 'comic-vine' | 'fanbyte';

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

export interface System {
  id: SystemId;
  name: string;
  tokens: Tokens;
  /** The typefaces the system specifies; where the site doesn't ship one, a stand-in renders it (see games-ds/tokens.ts). */
  type: { heading: string; body: string; standIn?: string };
  /** Words on the board, so each system reads like its own site. */
  copy: {
    nav: [string, string, string];
    label: string;
    title: string;
    verdict: string;
    signup: string;
    /** A filter group: its name and four options. */
    filters: { legend: string; options: [string, string, string, string] };
    /** Search scoped to one part of the site, with what it can find. */
    search: { scope: string; placeholder: string; items: string[] };
    /** A two-way choice in the settings brick. */
    view: { legend: string; options: [string, string] };
    /** Two expandable panels: heading and body. */
    panels: [[string, string], [string, string]];
    /** The form brick: a form the site actually had. */
    form: { title: string; label: string; placeholder: string; submit: string; done: string };
  };
}

export const systems: System[] = [
  {
    id: 'gamespot',
    name: 'GameSpot',
    tokens: games('gamespot'),
    type: { heading: 'Argumentum', body: 'SF UI', standIn: 'Inter' },
    copy: {
      nav: ['News', 'Reviews', 'Videos'],
      label: 'Review',
      title: 'A sprawling descent that rewards every detour',
      verdict: 'Superb',
      signup: 'Get the GameSpot newsletter',
      filters: { legend: 'Platform', options: ['PlayStation', 'Xbox', 'Switch', 'PC'] },
      search: {
        scope: 'Guides',
        placeholder: 'Search guides',
        items: ['Control', 'The Witcher 3: Wild Hunt', 'Animal Crossing: New Horizons', 'Pokémon Sword & Shield', 'Hollow Knight', 'Hades'],
      },
      view: { legend: 'View', options: ['List', 'Grid'] },
      panels: [
        ['The good', 'Every area hides a shortcut, a secret or a boss worth the detour.'],
        ['The bad', 'A few late-game difficulty spikes feel more punishing than fair.'],
      ],
      form: { title: 'Leave a comment', label: 'Comment', placeholder: 'What did you think?', submit: 'Post comment', done: 'Your comment is posted.' },
    },
  },
  {
    id: 'giant-bomb',
    name: 'Giant Bomb',
    tokens: games('giant-bomb'),
    type: { heading: 'Proxima Nova', body: 'SF UI', standIn: 'Montserrat' },
    copy: {
      nav: ['Videos', 'Podcasts', 'Shows'],
      label: 'Quick Look',
      title: 'We play the first hour so you don’t have to',
      verdict: 'Superb',
      signup: 'Get the Giant Bomb newsletter',
      filters: { legend: 'Show', options: ['Quick Looks', 'Podcasts', 'Features', 'Live'] },
      search: {
        scope: 'Videos',
        placeholder: 'Search videos',
        items: ['Quick Look', 'Beastcast', 'Playdate', 'Bombcast', 'Game of the Year', 'Endurance Run'],
      },
      view: { legend: 'View', options: ['List', 'Grid'] },
      panels: [
        ['Show notes', 'Two hosts, one controller and an hour of first impressions.'],
        ['Guests', 'Whoever happens to be in the studio that afternoon.'],
      ],
      form: { title: 'Start a forum thread', label: 'Post', placeholder: 'What’s on your mind?', submit: 'Post thread', done: 'Your thread is up.' },
    },
  },
  {
    id: 'comic-vine',
    name: 'Comic Vine',
    tokens: games('comic-vine'),
    type: { heading: 'SF UI', body: 'SF UI' },
    copy: {
      nav: ['Comics', 'Characters', 'Forums'],
      label: 'Featured',
      title: 'The best new comics on the shelves this week',
      verdict: 'Superb',
      signup: 'Get the Comic Vine newsletter',
      filters: { legend: 'Publisher', options: ['Marvel', 'DC Comics', 'Image', 'Dark Horse'] },
      search: {
        scope: 'Characters',
        placeholder: 'Search characters',
        items: ['Storm', 'Batman', 'Spider-Man', 'Wonder Woman', 'Wolverine', 'Spawn'],
      },
      view: { legend: 'View', options: ['List', 'Grid'] },
      panels: [
        ['First appearance', 'The issue a character first showed up in, with its cover and date.'],
        ['Powers', 'Every ability the wiki’s contributors have catalogued, with sources.'],
      ],
      form: { title: 'Suggest an edit', label: 'Edit summary', placeholder: 'What changed, and where is it from?', submit: 'Submit for review', done: 'Sent to the moderators for review.' },
    },
  },
  {
    id: 'fanbyte',
    name: 'Fanbyte',
    tokens: fanbyte,
    type: { heading: 'Montserrat', body: 'System font' },
    copy: {
      nav: ['Guides', 'Databases', 'Tools'],
      label: 'Guide',
      title: 'Where to find every Exotic this season',
      verdict: 'Rating',
      signup: 'Get the Fanbyte newsletter',
      filters: { legend: 'Item type', options: ['Weapons', 'Armor', 'Mods', 'Shaders'] },
      search: {
        scope: 'Destiny 2',
        placeholder: 'Search items',
        items: ['Gjallarhorn', 'Ace of Spades', 'Thorn', 'Sunshot', 'Outbreak Perfected', 'Whisper of the Worm'],
      },
      view: { legend: 'Calendar', options: ['Week', 'Month'] },
      panels: [
        ['How to get it', 'Complete the quest from the Tower, then finish its final mission.'],
        ['Perks', 'Each shot that lands builds toward a burst of bonus damage.'],
      ],
      form: { title: 'Send beta feedback', label: 'Feedback', placeholder: 'Found a wrong stat? Tell us.', submit: 'Send feedback', done: 'Thanks. Every note gets read.' },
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
