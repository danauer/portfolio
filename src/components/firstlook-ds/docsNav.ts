/* The sections of the FirstLook design system pages, for the shared sub-navigation. Each section's id must match the id on its page. */

export type DocsPage = {
  id: 'overview' | 'foundation' | 'components' | 'firstlook' | 'creators' | 'player';
  label: string;
  /** Path of the page, without the site base. */
  href: string;
  sections: [id: string, label: string][];
  heading?: string;
};

const base = 'ux/firstlook-design-system';

export const docs: DocsPage[] = [
  { id: 'overview', label: 'Overview', href: base, sections: [] },
  {
    id: 'foundation',
    label: 'Styles',
    href: `${base}/foundation`,
    heading: 'Foundation',
    sections: [
      ['colors', 'Colors'],
      ['tokens', 'Tokens'],
      ['type', 'Type'],
      ['shape', 'Shape and layout'],
      ['icons', 'Icons'],
    ],
  },
  {
    id: 'components',
    label: 'Components',
    href: `${base}/components`,
    sections: [
      ['buttons', 'Buttons'],
      ['inputs', 'Inputs'],
      ['filters', 'Filters'],
      ['navigation', 'Navigation'],
      ['pills', 'Pills and status'],
      ['metrics', 'Metrics'],
      ['cards', 'Cards'],
      ['table', 'Table'],
      ['date-picker', 'Date picker'],
      ['settings', 'Settings'],
      ['modal', 'Modal'],
    ],
  },
  {
    id: 'firstlook',
    label: 'FirstLook',
    href: `${base}/firstlook`,
    heading: 'Properties',
    sections: [
      ['firstlook-theme', 'Theme'],
      ['firstlook-logos', 'Logos'],
      ['firstlook-type', 'Type'],
      ['profiles', 'Player profiles'],
      ['sentiment', 'Community sentiment'],
      ['discovery', 'Playtest discovery'],
    ],
  },
  {
    id: 'creators',
    label: 'Creators.gg',
    href: `${base}/creators`,
    sections: [
      ['creators-theme', 'Overrides'],
      ['creators-logos', 'Logos'],
      ['creators-type', 'Type'],
      ['creators-foundation', 'Foundation, themed'],
      ['goals', 'Goal cards'],
      ['campaigns', 'Campaigns'],
      ['content', 'Creator content'],
    ],
  },
  {
    id: 'player',
    label: 'Player.gg',
    href: `${base}/player`,
    sections: [
      ['player-theme', 'Overrides'],
      ['player-logos', 'Logos'],
      ['player-type', 'Type'],
      ['player-foundation', 'Foundation, themed'],
      ['listing', 'Listing banner'],
    ],
  },
];
