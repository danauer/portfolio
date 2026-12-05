/* The sections of the Fanbyte documentation pages, for the shared sub-navigation. Each section's id must match the id on its page. */

export type DocsPage = {
  id: 'overview' | 'style-guide' | 'components';
  label: string;
  /** Path of the page, without the site base. */
  href: string;
  sections: [id: string, label: string][];
};

export const docs: DocsPage[] = [
  {
    // A short introduction, with no sections of its own, so its label is the only item.
    id: 'overview',
    label: 'Overview',
    href: 'ux/fanbyte-design-system',
    sections: [],
  },
  {
    id: 'style-guide',
    label: 'Style guide',
    href: 'ux/fanbyte-design-system/style-guide',
    sections: [
      ['colors', 'Colors'],
      ['roles', 'Color roles'],
      ['verticals', 'Verticals'],
      ['type', 'Type'],
      ['spacing', 'Spacing and shape'],
      ['layout', 'Layout'],
    ],
  },
  {
    id: 'components',
    label: 'Components',
    href: 'ux/fanbyte-design-system/components',
    sections: [
      ['actions', 'Actions'],
      ['inputs', 'Inputs'],
      ['navigation', 'Navigation'],
      ['content', 'Content'],
      ['feeds', 'Feeds and content blocks'],
      ['items', 'Items and databases'],
      ['chrome', 'Site navigation and chrome'],
      ['calendar', 'Calendar'],
      ['frames', 'Image frames'],
      ['ads', 'Ad slots'],
      ['logos', 'Logos'],
      ['icons', 'Icons'],
    ],
  },
];
