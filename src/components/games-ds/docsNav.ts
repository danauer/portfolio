/* The sections of the games design system pages, for the shared sub-navigation. Each section's id must match the id on its page. */

export type DocsPage = {
  id: 'overview' | 'foundation' | 'components' | 'gamespot' | 'giant-bomb' | 'comic-vine';
  label: string;
  /** Path of the page, without the site base. */
  href: string;
  sections: [id: string, label: string][];
  heading?: string;
};

const base = 'ux/games-design-system';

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
      ['tabs', 'Tabs'],
      ['score', 'Review score'],
      ['river', 'River'],
      ['navigation', 'Navigation'],
      ['newsletter', 'Newsletter signup'],
    ],
  },
  {
    id: 'gamespot',
    label: 'GameSpot',
    href: `${base}/gamespot`,
    heading: 'Properties',
    sections: [
      ['gamespot-theme', 'Theme'],
      ['gamespot-logos', 'Logos'],
      ['play-for-all', 'Play For All'],
      ['guides', 'Guides'],
    ],
  },
  {
    id: 'giant-bomb',
    label: 'Giant Bomb',
    href: `${base}/giant-bomb`,
    sections: [
      ['giant-bomb-theme', 'Overrides'],
      ['giant-bomb-logos', 'Logos'],
      ['giant-bomb-type', 'Type'],
      ['giant-bomb-foundation', 'Foundation, themed'],
      ['feature', 'Feature'],
      ['upcoming', 'Upcoming'],
      ['carousel', 'Carousel'],
      ['forums', 'Forums'],
    ],
  },
  {
    id: 'comic-vine',
    label: 'Comic Vine',
    href: `${base}/comic-vine`,
    sections: [
      ['comic-vine-theme', 'Overrides'],
      ['comic-vine-logos', 'Logos'],
      ['comic-vine-type', 'Type'],
      ['comic-vine-foundation', 'Foundation, themed'],
      ['cv-navigation', 'Navigation'],
      ['cv-account', 'Account panels'],
      ['cv-mobile', 'Mobile navigation'],
      ['cv-search', 'Search'],
      ['cv-featured', 'Featured'],
      ['cv-shelf', 'Cover shelf'],
      ['cv-lists', 'Community lists'],
      ['cv-forum', 'Forum activity'],
    ],
  },
];
