// Mirrors keystatic.config.ts. Keystatic writes the files; Astro validates
// them here (including every cross-reference) and fails the build on errors.
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const yaml = (dir: string) => glob({ pattern: '*.yaml', base: `./src/content/${dir}` });

// YAML may parse dates as Date objects or strings; normalize both.
const date = () => z.coerce.date().nullish();
const text = () => z.string().nullish();
const tags = z.array(reference('tags')).default([]);
const credits = z
  .array(z.object({ person: reference('people'), role: text() }))
  .default([]);
const status = z.enum(['draft', 'published']).default('draft');
// An animated interface (see lib/pixel-screens). Keystatic writes '' for "none".
const screen = <const T extends string[]>(...names: T) =>
  z.enum(names).or(z.literal('').transform(() => null)).nullish();

const projects = defineCollection({
  loader: glob({ pattern: '*.mdoc', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      discipline: z.enum(['ux', 'visual', 'art']),
      status,
      // A site path or full URL. When set, the project's card goes there and the project has no page of its own.
      link: text(),
      // An optional button under the summary, e.g. to a prototype. Needs both the label and the link.
      buttonLabel: text(),
      buttonLink: text(),
      summary: text(),
      // Replaces the summary in search results and link previews. It never shows on the page.
      metaDescription: text(),
      cover: image().nullish(),
      coverAlt: text(),
      // Site path of a silent video that plays over the cover. The cover shows until it does, and if it can't.
      coverVideo: text(),
      // The shape of the card's frame on the Visual Design page. Other pages set their own.
      cardShape: z.enum(['square', 'wide']).default('square'),
      // Shown beside the project's client on the UX page.
      screen: screen('firstlook', 'fanbyte', 'gamespot', 'giant-bomb', 'fitmob'),
      client: reference('organizations').nullish(),
      position: reference('positions').nullish(),
      role: text(),
      startDate: date(),
      endDate: date(),
      outcomes: z.array(z.string()).default([]),
      medium: text(),
      dimensions: text(),
      gallery: z
        .array(z.object({ image: image(), alt: text(), caption: text() }))
        .default([]),
      credits,
      tags,
    }),
});

const experiments = defineCollection({
  loader: yaml('experiments'),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      status,
      link: z.string().min(1),
      summary: text(),
      cover: image().nullish(),
      coverAlt: text(),
      coverVideo: text(),
      date: date(),
    }),
});

const organizations = defineCollection({
  loader: yaml('organizations'),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      kinds: z.array(z.enum(['employer', 'client'])).default([]),
      industry: text(),
      location: text(),
      website: text(),
      logo: image().nullish(),
      logoDark: image().nullish(),
      description: text(),
      myRole: text(),
      // The UX page lists an archived client's work last, under an Archive heading.
      archive: z.boolean().default(false),
      tags,
    }),
});

const positions = defineCollection({
  loader: yaml('positions'),
  schema: z.object({
    title: z.string(),
    organization: reference('organizations'),
    employmentType: z.enum(['full-time', 'part-time', 'contract', 'freelance', 'internship']),
    roleType: z.enum(['management', 'split', 'lead', 'individual', 'contractor', 'personal']).nullish(),
    startDate: z.coerce.date(),
    endDate: date(),
    location: text(),
    summary: text(),
    highlights: z.array(z.string()).default([]),
    tags,
  }),
});

const people = defineCollection({
  loader: yaml('people'),
  schema: z.object({
    name: z.string(),
    title: text(),
    website: text(),
    tags,
  }),
});

const photos = defineCollection({
  loader: yaml('photos'),
  schema: z.object({
    title: z.string(),
    cloudinaryId: z.string().min(1),
    width: z.number().nullish(),
    height: z.number().nullish(),
    alt: text(),
    caption: text(),
    takenAt: date(),
    location: text(),
    camera: text(),
    lens: text(),
    exposure: text(),
    credits,
    tags,
  }),
});

const photoGroups = defineCollection({
  loader: yaml('photo-groups'),
  schema: z.object({
    title: z.string(),
    status,
    date: date(),
    description: text(),
    cover: reference('photos').nullish(),
    photos: z.array(reference('photos')).default([]),
    tags,
  }),
});

const tagsCollection = defineCollection({
  loader: yaml('tags'),
  schema: z.object({
    name: z.string(),
    category: z.enum(['skill', 'tool', 'industry', 'medium', 'theme', 'other']),
    description: text(),
  }),
});

const site = defineCollection({
  loader: yaml('site'),
  schema: ({ image }) =>
    z.object({
      name: text(),
      headline: text(),
      // The home page's paragraphs under the headline, separated by a blank line.
      intro: text(),
      // The home page's sections, in order. Each example links to a project or experiment, and shows its cover
      // unless it has an image of its own.
      homeSections: z
        .array(
          z.object({
            title: z.string(),
            summary: text(),
            linkLabel: text(),
            link: text(),
            // How the section is shown; see components/home. `board` shows design system parts instead of images,
            // `marquee` shows identityLogos instead, and `bricks` sets the images two to a row.
            layout: z.enum(['grid', 'index', 'spec', 'board', 'bricks', 'marquee', 'gallery']).default('grid'),
            perRow: z.number().int().min(1).default(2),
            examples: z.array(
              z.object({
                work: z.discriminatedUnion('discriminant', [
                  z.object({ discriminant: z.literal('project'), value: reference('projects') }),
                  z.object({ discriminant: z.literal('experiment'), value: reference('experiments') }),
                ]),
                label: text(),
                // Shown in place of the image.
                screen: screen('firstlook', 'fanbyte', 'gamespot', 'giant-bomb', 'fitmob', 'venn'),
                image: image().nullish(),
                alt: text(),
                shape: z.enum(['natural', 'square', 'wide']).default('natural'),
              }),
            ),
          }),
        )
        .default([]),
      // The logos in the home page's marquee layout. Those with a project link to it.
      identityLogos: z
        .array(
          z.object({
            name: z.string(),
            logo: image(),
            logoDark: image().nullish(),
            project: reference('projects').nullish(),
            size: z.number().default(100),
          }),
        )
        .default([]),
      // The Visual and Art pages' featured projects, in order. They lead the page's Featured sort, ahead of the rest by
      // date. A page with none has no sort menu and shows newest first.
      featured: z
        .object({
          visual: z.array(reference('projects')).default([]),
          art: z.array(reference('projects')).default([]),
        })
        .default({ visual: [], art: [] }),
      // Companies shown on the home page. Each logo is drawn in the theme's text color.
      companies: z.array(z.object({ name: z.string(), logo: image(), size: z.number().default(100) })).default([]),
      bio: text(),
      portrait: image().nullish(),
      portraitAlt: text(),
      email: text(),
      location: text(),
      links: z.array(z.object({ label: z.string(), url: text() })).default([]),
      experience: z.array(z.object({ name: z.string(), years: text() })).default([]),
      clients: z.array(z.object({ category: z.string(), names: text() })).default([]),
    }),
});

export const collections = {
  projects,
  experiments,
  organizations,
  positions,
  people,
  photos,
  photoGroups,
  tags: tagsCollection,
  site,
};
