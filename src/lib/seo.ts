// Social images and page descriptions. The images are built by `src/pages/og/[...name].jpg.ts`.
import { getEntry, type CollectionEntry } from 'astro:content';
import { disciplines, formatYears, projectUrl, url } from './content';

export type SocialImage = {
  /** Path of a 1200×630 image, without the site base. */
  path: string;
  alt: string;
};

export const defaultImage: SocialImage = { path: 'og.png', alt: 'auer.co' };

type Covered = CollectionEntry<'projects'> | CollectionEntry<'experiments'>;

/** A project's or experiment's cover as its social image, or undefined when it has none. */
export function coverImage(entry: Covered): SocialImage | undefined {
  if (!entry.data.cover) return undefined;
  const folder = entry.collection === 'projects' ? 'project' : 'experiment';
  return { path: `og/${folder}/${entry.id}.jpg`, alt: entry.data.coverAlt || entry.data.title };
}

/** The photo of me on the About page, for About and Timeline. */
export const portraitImage = (alt?: string | null): SocialImage => ({
  path: 'og/portrait.jpg',
  alt: alt || 'A portrait of Dan Auer',
});

/** schema.org description of me, referred to elsewhere by its `@id`. */
export function personSchema(site: URL, links: { url?: string | null }[] = []) {
  return {
    '@type': 'Person',
    '@id': new URL('#person', site).href,
    name: 'Dan Auer',
    url: site.href,
    image: new URL(url(portraitImage().path), site).href,
    jobTitle: 'Product Design Leader',
    description:
      'Product design leader in New York working on AI agents, design systems and data-dense products, as a manager and an individual contributor.',
    knowsAbout: [
      'Product design',
      'User experience design',
      'Design systems',
      'Design tokens',
      'AI agent design',
      'Dashboard and data-dense interface design',
      'Design leadership',
      'Prototyping',
      'Front-end development',
      'A/B testing',
      'Web accessibility',
      'Visual identity',
    ],
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Savannah College of Art and Design', alternateName: 'SCAD' },
    address: { '@type': 'PostalAddress', addressLocality: 'New York', addressRegion: 'NY', addressCountry: 'US' },
    sameAs: links.flatMap((link) => link.url ?? []),
  };
}

/** schema.org descriptions of a project and of where its page sits, for the project's own page. */
export async function projectSchema(project: CollectionEntry<'projects'>, site: URL) {
  const { title, discipline } = project.data;
  const section = disciplines[discipline];
  const cover = coverImage(project);
  const absolute = (path: string) => new URL(path, site).href;
  return [
    {
      '@type': 'CreativeWork',
      name: title,
      description: await projectDescription(project),
      url: absolute(projectUrl(project).replace(/\/?$/, '/')),
      image: cover && absolute(url(cover.path)),
      creator: { '@type': 'Person', '@id': absolute('#person'), name: 'Dan Auer' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: section.label, item: absolute(url(`${section.path}/`)) },
        { '@type': 'ListItem', position: 2, name: title },
      ],
    },
  ];
}

// Summaries shorter than this say too little on their own in search results and link previews.
const SHORT = 70;

/** The project's search description if it has one. Otherwise its summary, with the kind of work, client and years added when it's short or missing. */
export async function projectDescription({ data }: CollectionEntry<'projects'>) {
  if (data.metaDescription) return data.metaDescription.trim();
  let summary = data.summary?.trim() ?? '';
  // Several paintings share a summary, so art leads with its title to keep each description its own.
  if (data.discipline === 'art' && summary && !summary.includes(data.title)) summary = `${data.title}. ${summary}`;
  if (summary.length >= SHORT) return summary;
  const client = data.client && data.client.id !== 'freelance' ? await getEntry(data.client) : undefined;
  const years = formatYears(data.startDate, data.endDate);
  const context = [
    `${disciplines[data.discipline].label} by Dan Auer`,
    client && ` for ${client.data.name}`,
    years && `, ${years}`,
  ]
    .filter(Boolean)
    .join('');
  const lead = summary ? summary.replace(/([^.!?])$/, '$1.') : `${data.title}.`;
  return `${lead} ${context}.`;
}
