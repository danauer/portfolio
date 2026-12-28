/* The design systems the home page's component board switches between, in the order lib/pixel-screens/selector.ts draws
   them. Their colors and typefaces are the systems' own tokens (see games-ds/tokens.ts and firstlook-ds/tokens.ts). */

import { resolve as resolveGames } from '../games-ds/tokens';
import { resolve as resolveFirstLook } from '../firstlook-ds/tokens';

export interface System {
  id: 'firstlook' | 'creators' | 'comic-vine' | 'gamespot';
  name: string;
  brand: string;
  fonts: { heading: string; body: string; weight: string };
  /** The typefaces the system specifies; where the site doesn't ship one, a stand-in renders it (see games-ds/tokens.ts). */
  type: { heading: string; body: string; standIn?: string };
}

const games = (id: 'gamespot' | 'comic-vine') => {
  const t = resolveGames(id);
  return { brand: t.brand.value, fonts: { heading: t['font-heading'].value, body: t['font-body'].value, weight: t['h4-weight'].value } };
};

const firstlook = (id: 'firstlook' | 'creators', weight: string) => {
  const t = resolveFirstLook(id);
  return { brand: t['brand-1'].value, fonts: { heading: t['font-heading'].value, body: t['font-body'].value, weight } };
};

export const systems: System[] = [
  { id: 'firstlook', name: 'FirstLook', ...firstlook('firstlook', '700'), type: { heading: 'Figtree', body: 'Figtree' } },
  // Cal Sans has one weight.
  { id: 'creators', name: 'Creators', ...firstlook('creators', '400'), type: { heading: 'Cal Sans', body: 'Inter' } },
  { id: 'comic-vine', name: 'Comic Vine', ...games('comic-vine'), type: { heading: 'SF UI', body: 'SF UI' } },
  { id: 'gamespot', name: 'GameSpot', ...games('gamespot'), type: { heading: 'Argumentum', body: 'SF UI', standIn: 'Inter' } },
];
