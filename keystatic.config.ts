import { config, collection, singleton, fields } from '@keystatic/core';

// Shared field builders ------------------------------------------------------

const tags = fields.multiRelationship({
  label: 'Tags',
  collection: 'tags',
});

const credits = fields.array(
  fields.object({
    person: fields.relationship({
      label: 'Person',
      collection: 'people',
      validation: { isRequired: true },
    }),
    role: fields.text({ label: 'Role', description: 'e.g. "Research lead", "Developer", "Model"' }),
  }),
  {
    label: 'Credits',
    description: 'People who contributed, and what they did.',
    itemLabel: (props) => {
      const person = props.fields.person.value ?? 'Unassigned';
      const role = props.fields.role.value;
      return role ? `${person} — ${role}` : person;
    },
  },
);

/** An optional video that plays in place of the cover image, saved under public/ so it's served as is. */
const coverVideo = (collectionName: string) =>
  fields.file({
    label: 'Cover video',
    description:
      'Optional. A short, silent MP4 (H.264). Plays on cards and the home page, cropped to fill like the cover image. Needs a cover image, which shows until the video plays.',
    directory: `public/videos/${collectionName}`,
    publicPath: `/videos/${collectionName}/`,
  });

/** A collection page's featured projects, in order (see the `featured` setting). */
const featuredList = (page: string) =>
  fields.array(fields.relationship({ label: 'Project', collection: 'projects', validation: { isRequired: true } }), {
    label: page,
    description: `Drag to reorder. On the ${page} page's Featured sort the first two share the top row and the rest follow, ahead of everything else by date. Projects from other pages are skipped.`,
    itemLabel: (props) => props.value ?? 'Choose one',
  });

const projectImageDir = {
  directory: 'src/assets/images/projects',
  publicPath: '../../assets/images/projects/',
};

// Config ---------------------------------------------------------------------

export default config({
  storage: { kind: 'local' },

  ui: {
    brand: { name: 'Portfolio' },
    navigation: {
      Work: ['projects', 'experiments'],
      Photography: ['photos', 'photoGroups'],
      Career: ['positions', 'organizations'],
      Reference: ['people', 'tags'],
      Site: ['settings'],
    },
  },

  collections: {
    projects: collection({
      label: 'Projects',
      slugField: 'title',
      path: 'src/content/projects/*',
      format: { contentField: 'body' },
      entryLayout: 'content',
      columns: ['title', 'discipline', 'status'],
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        discipline: fields.select({
          label: 'Discipline',
          description: 'Which section of the site this appears in.',
          options: [
            { label: 'UX design', value: 'ux' },
            { label: 'Visual design', value: 'visual' },
            { label: 'Art', value: 'art' },
          ],
          defaultValue: 'ux',
        }),
        status: fields.select({
          label: 'Status',
          description: 'Drafts are visible in local dev only — never on the published site.',
          options: [
            { label: 'Draft', value: 'draft' },
            { label: 'Published', value: 'published' },
          ],
          defaultValue: 'draft',
        }),
        link: fields.text({
          label: 'Link',
          description:
            'Optional. Where the card goes when the project is its own set of pages, e.g. "/ux/fanbyte-design-system/". Leave empty for the usual project page.',
        }),
        summary: fields.text({
          label: 'Summary',
          description: 'One or two sentences shown on cards and at the top of the page.',
          multiline: true,
        }),
        metaDescription: fields.text({
          label: 'Search description',
          description: 'Optional. Used in search results and link previews in place of the summary. About 150 characters.',
          multiline: true,
        }),
        buttonLabel: fields.text({ label: 'Button label', description: 'Optional. A button under the summary, e.g. "Interactive Wireframe".' }),
        buttonLink: fields.text({ label: 'Button link', description: 'A page on this site, e.g. "/ux/fanbyte-prototype/", or a full URL.' }),
        cover: fields.image({ label: 'Cover image', ...projectImageDir }),
        coverAlt: fields.text({ label: 'Cover image alt text' }),
        coverVideo: coverVideo('projects'),
        cardShape: fields.select({
          label: 'Card shape',
          description: 'Visual design only. The shape of the card on the Visual Design page; the cover is cropped to fill it.',
          options: [
            { label: 'Square', value: 'square' },
            { label: 'Wide (16:9)', value: 'wide' },
          ],
          defaultValue: 'square',
        }),
        screen: fields.select({
          label: 'Animation',
          description: "UX only. An animated interface drawn in dots, shown beside the client's work on the UX page.",
          options: [
            { label: 'None', value: '' },
            { label: 'FirstLook', value: 'firstlook' },
            { label: 'Fanbyte', value: 'fanbyte' },
            { label: 'GameSpot', value: 'gamespot' },
            { label: 'Giant Bomb', value: 'giant-bomb' },
            { label: 'Fitmob', value: 'fitmob' },
          ],
          defaultValue: '',
        }),
        client: fields.relationship({ label: 'Client', collection: 'organizations' }),
        position: fields.relationship({
          label: 'Position',
          description: 'The job you held while doing this work. Links the project into the career timeline.',
          collection: 'positions',
        }),
        role: fields.text({ label: 'My role', description: 'e.g. "Lead product designer"' }),
        startDate: fields.date({ label: 'Start date' }),
        endDate: fields.date({ label: 'End date' }),
        outcomes: fields.array(fields.text({ label: 'Outcome' }), {
          label: 'Key outcomes',
          description: 'Short, scannable results — metrics, launches, awards.',
          itemLabel: (props) => props.value,
        }),
        medium: fields.text({ label: 'Medium', description: 'Art only — e.g. "Oil on canvas"' }),
        dimensions: fields.text({ label: 'Dimensions', description: 'Art only — e.g. "24 × 36 in"' }),
        gallery: fields.array(
          fields.object({
            image: fields.image({ label: 'Image', ...projectImageDir, validation: { isRequired: true } }),
            alt: fields.text({ label: 'Alt text' }),
            caption: fields.text({ label: 'Caption', multiline: true }),
          }),
          {
            label: 'Gallery',
            description: 'Screenshots or images shown after the case study text.',
            itemLabel: (props) => props.fields.caption.value || props.fields.alt.value || 'Image',
          },
        ),
        credits,
        tags,
        body: fields.markdoc({
          label: 'Case study',
          options: { image: projectImageDir },
        }),
      },
    }),

    experiments: collection({
      label: 'Experiments',
      slugField: 'title',
      path: 'src/content/experiments/*',
      format: 'yaml',
      columns: ['title', 'status', 'date'],
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        status: fields.select({
          label: 'Status',
          description: 'Drafts are visible in local dev only — never on the published site.',
          options: [
            { label: 'Draft', value: 'draft' },
            { label: 'Published', value: 'published' },
          ],
          defaultValue: 'draft',
        }),
        link: fields.text({
          label: 'Link',
          description:
            'Where the card goes. A page already on this site, e.g. "/venn/", or a full URL. Experiments have no page of their own here.',
          validation: { isRequired: true },
        }),
        summary: fields.text({ label: 'Summary', description: 'One or two sentences shown on the card.', multiline: true }),
        cover: fields.image({
          label: 'Cover image',
          description: '16:9 works best.',
          directory: 'src/assets/images/experiments',
          publicPath: '../../assets/images/experiments/',
        }),
        coverAlt: fields.text({ label: 'Cover image alt text' }),
        coverVideo: coverVideo('experiments'),
        date: fields.date({ label: 'Date', description: 'Used for sorting (newest first) and the year shown on the card.' }),
      },
    }),

    organizations: collection({
      label: 'Organizations',
      slugField: 'name',
      path: 'src/content/organizations/*',
      format: 'yaml',
      columns: ['name', 'industry'],
      schema: {
        name: fields.slug({ name: { label: 'Name' } }),
        kinds: fields.multiselect({
          label: 'Relationship',
          description: 'An organization can be both an employer and a client.',
          options: [
            { label: 'Employer', value: 'employer' },
            { label: 'Client', value: 'client' },
          ],
        }),
        industry: fields.text({ label: 'Industry' }),
        location: fields.text({ label: 'Location' }),
        website: fields.url({ label: 'Website' }),
        archive: fields.checkbox({
          label: 'Archive',
          description: "Lists this client's work last on the UX page, under an Archive heading.",
        }),
        logo: fields.image({
          label: 'Logo',
          directory: 'src/assets/images/organizations',
          publicPath: '../../assets/images/organizations/',
        }),
        logoDark: fields.image({
          label: 'Logo for dark mode',
          description: 'Optional. A version with light ink, for logos that disappear on a dark background.',
          directory: 'src/assets/images/organizations',
          publicPath: '../../assets/images/organizations/',
        }),
        description: fields.text({ label: 'Description', multiline: true }),
        myRole: fields.text({
          label: 'My role',
          description: 'A short blurb about the work I did there, shown under the description on the UX page.',
          multiline: true,
        }),
        tags,
      },
    }),

    positions: collection({
      label: 'Positions',
      slugField: 'title',
      path: 'src/content/positions/*',
      format: 'yaml',
      columns: ['title', 'organization', 'startDate'],
      schema: {
        title: fields.slug({
          name: { label: 'Job title' },
          slug: {
            label: 'Slug',
            description: 'Must be unique — include the company, e.g. "acme-senior-designer".',
          },
        }),
        organization: fields.relationship({
          label: 'Organization',
          collection: 'organizations',
          validation: { isRequired: true },
        }),
        employmentType: fields.select({
          label: 'Employment type',
          options: [
            { label: 'Full-time', value: 'full-time' },
            { label: 'Part-time', value: 'part-time' },
            { label: 'Contract', value: 'contract' },
            { label: 'Freelance', value: 'freelance' },
            { label: 'Internship', value: 'internship' },
          ],
          defaultValue: 'full-time',
        }),
        roleType: fields.select({
          label: 'Role type',
          description: 'Sets the color coding on the career timeline.',
          options: [
            { label: 'Management', value: 'management' },
            { label: 'Split role (50/50 management/IC)', value: 'split' },
            { label: 'Lead contributor', value: 'lead' },
            { label: 'Individual contributor', value: 'individual' },
            { label: 'Contractor', value: 'contractor' },
            { label: 'Personal work (non-career focus)', value: 'personal' },
          ],
          defaultValue: 'individual',
        }),
        startDate: fields.date({ label: 'Start date', validation: { isRequired: true } }),
        endDate: fields.date({ label: 'End date', description: 'Leave empty if this is your current role.' }),
        location: fields.text({ label: 'Location' }),
        summary: fields.text({ label: 'Summary', multiline: true }),
        highlights: fields.array(fields.text({ label: 'Highlight' }), {
          label: 'Highlights',
          itemLabel: (props) => props.value,
        }),
        tags,
      },
    }),

    people: collection({
      label: 'People',
      slugField: 'name',
      path: 'src/content/people/*',
      format: 'yaml',
      columns: ['name', 'title'],
      schema: {
        name: fields.slug({ name: { label: 'Name' } }),
        title: fields.text({ label: 'Title', description: 'e.g. "Product manager at Acme"' }),
        website: fields.url({ label: 'Website or profile URL' }),
        tags,
      },
    }),

    photos: collection({
      label: 'Photos',
      slugField: 'title',
      path: 'src/content/photos/*',
      format: 'yaml',
      columns: ['title', 'takenAt'],
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        cloudinaryId: fields.text({
          label: 'Cloudinary public ID',
          description: 'e.g. "portfolio/photos/harbor-at-dusk". Filled in automatically by `npm run photos:import`.',
          validation: { length: { min: 1 } },
        }),
        width: fields.integer({ label: 'Original width (px)' }),
        height: fields.integer({ label: 'Original height (px)' }),
        alt: fields.text({ label: 'Alt text' }),
        caption: fields.text({ label: 'Caption', multiline: true }),
        takenAt: fields.date({ label: 'Date taken' }),
        location: fields.text({ label: 'Location' }),
        camera: fields.text({ label: 'Camera' }),
        lens: fields.text({ label: 'Lens' }),
        exposure: fields.text({ label: 'Exposure', description: 'e.g. "35mm · ƒ/2.8 · 1/250s · ISO 400"' }),
        credits,
        tags,
      },
    }),

    photoGroups: collection({
      label: 'Photo groups',
      slugField: 'title',
      path: 'src/content/photo-groups/*',
      format: 'yaml',
      columns: ['title', 'date'],
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        status: fields.select({
          label: 'Status',
          options: [
            { label: 'Draft', value: 'draft' },
            { label: 'Published', value: 'published' },
          ],
          defaultValue: 'draft',
        }),
        date: fields.date({ label: 'Date', description: 'Used for sorting.' }),
        description: fields.text({ label: 'Description', multiline: true }),
        cover: fields.relationship({
          label: 'Cover photo',
          description: 'Defaults to the first photo.',
          collection: 'photos',
        }),
        photos: fields.array(
          fields.relationship({ label: 'Photo', collection: 'photos', validation: { isRequired: true } }),
          {
            label: 'Photos',
            description: 'Drag to reorder.',
            itemLabel: (props) => props.value ?? 'Select a photo',
          },
        ),
        tags,
      },
    }),

    tags: collection({
      label: 'Tags',
      slugField: 'name',
      path: 'src/content/tags/*',
      format: 'yaml',
      columns: ['name', 'category'],
      schema: {
        name: fields.slug({ name: { label: 'Name' } }),
        category: fields.select({
          label: 'Category',
          options: [
            { label: 'Skill', value: 'skill' },
            { label: 'Tool', value: 'tool' },
            { label: 'Industry', value: 'industry' },
            { label: 'Medium', value: 'medium' },
            { label: 'Theme', value: 'theme' },
            { label: 'Other', value: 'other' },
          ],
          defaultValue: 'skill',
        }),
        description: fields.text({ label: 'Description', multiline: true }),
      },
    }),
  },

  singletons: {
    settings: singleton({
      label: 'Site settings',
      path: 'src/content/site/settings',
      format: 'yaml',
      schema: {
        name: fields.text({ label: 'Your name' }),
        headline: fields.text({ label: 'Headline', description: 'Shown on the home page.' }),
        intro: fields.text({
          label: 'Home page intro',
          multiline: true,
          description: 'Shown under the headline. Separate paragraphs with a blank line.',
        }),
        homeSections: fields.array(
          fields.object({
            title: fields.text({ label: 'Title', validation: { isRequired: true } }),
            summary: fields.text({ label: 'Summary', multiline: true }),
            linkLabel: fields.text({ label: 'Link label', description: 'Optional, e.g. "All visual design".' }),
            link: fields.text({ label: 'Link', description: 'Optional. A site path like /visual/.' }),
            layout: fields.select({
              label: 'Layout',
              description: 'How the examples are shown. Each suits a different number of them; see the notes on each.',
              options: [
                { label: 'Grid: rows of images (any number)', value: 'grid' },
                { label: 'Index: a list that swaps one big image on click (3–6)', value: 'index' },
                { label: 'Spec sheet: a panel with crop marks and descriptions (2–3)', value: 'spec' },
                { label: 'Component board: live design system parts with theme buttons (images not shown)', value: 'board' },
                { label: 'Bricks: two to a row, staggered like brickwork (4 or more)', value: 'bricks' },
                { label: 'Marquee: the identity logos below, slowly scrolling (examples not used)', value: 'marquee' },
                { label: 'Gallery: uncropped pieces at one height (3–5)', value: 'gallery' },
              ],
              defaultValue: 'grid',
            }),
            perRow: fields.integer({
              label: 'Images per row',
              description: 'Grid layout only, on wide screens. Images in a row share one height.',
              defaultValue: 2,
              validation: { isRequired: true, min: 1, max: 4 },
            }),
            examples: fields.array(
              fields.object({
                work: fields.conditional(
                  fields.select({
                    label: 'Links to',
                    options: [
                      { label: 'Project', value: 'project' },
                      { label: 'Experiment', value: 'experiment' },
                    ],
                    defaultValue: 'project',
                  }),
                  {
                    project: fields.relationship({ label: 'Project', collection: 'projects', validation: { isRequired: true } }),
                    experiment: fields.relationship({
                      label: 'Experiment',
                      collection: 'experiments',
                      validation: { isRequired: true },
                    }),
                  },
                ),
                label: fields.text({ label: 'Caption', description: "Optional. The project's title if left empty." }),
                screen: fields.select({
                  label: 'Animation',
                  description: 'An animated interface drawn in dots, shown in place of the image.',
                  options: [
                    { label: 'None: show the image', value: '' },
                    { label: 'FirstLook', value: 'firstlook' },
            { label: 'Fanbyte', value: 'fanbyte' },
                    { label: 'GameSpot', value: 'gamespot' },
                    { label: 'Giant Bomb', value: 'giant-bomb' },
                    { label: 'Fitmob', value: 'fitmob' },
                    { label: 'Venn', value: 'venn' },
                  ],
                  defaultValue: '',
                }),
                image: fields.image({
                  label: 'Image',
                  description: "Optional. The project's cover (and cover video) if left empty.",
                  directory: 'src/assets/images/home',
                  publicPath: '../../assets/images/home/',
                }),
                alt: fields.text({ label: 'Image alt text', description: 'Only used with an image of its own.' }),
                shape: fields.select({
                  label: 'Shape',
                  description: 'The image is cropped to fill it. "Image\'s own" leaves it uncropped.',
                  options: [
                    { label: "Image's own", value: 'natural' },
                    { label: 'Square', value: 'square' },
                    { label: 'Wide (16:9)', value: 'wide' },
                  ],
                  defaultValue: 'natural',
                }),
              }),
              { label: 'Examples', itemLabel: (props) => props.fields.label.value || (props.fields.work.value.value ?? 'Choose one') },
            ),
          }),
          { label: 'Home page sections', description: 'Top to bottom, below the company logos.', itemLabel: (props) => props.fields.title.value },
        ),
        identityLogos: fields.array(
          fields.object({
            name: fields.text({ label: 'Name', validation: { isRequired: true } }),
            logo: fields.image({
              label: 'Logo',
              description: 'On a transparent background, trimmed close to the artwork.',
              directory: 'src/assets/images/home',
              publicPath: '../../assets/images/home/',
              validation: { isRequired: true },
            }),
            logoDark: fields.image({
              label: 'Logo for dark mode',
              description: "Optional. Only needed if the logo doesn't show up well on a near-black page.",
              directory: 'src/assets/images/home',
              publicPath: '../../assets/images/home/',
            }),
            project: fields.relationship({ label: 'Links to', description: 'Optional.', collection: 'projects' }),
            size: fields.integer({
              label: 'Size (%)',
              description: 'Raise or lower it if this logo looks smaller or larger than the others.',
              defaultValue: 100,
              validation: { isRequired: true, min: 50, max: 200 },
            }),
          }),
          {
            label: 'Identity logos',
            description: 'Shown in this order in the home page section with the marquee layout.',
            itemLabel: (props) => props.fields.name.value,
          },
        ),
        featured: fields.object(
          { visual: featuredList('Visual Design'), art: featuredList('Art') },
          {
            label: 'Featured projects',
            description: 'The Visual Design and Art pages can lead with projects you pick. Leave a page empty to keep it newest first, with no sort menu.',
          },
        ),
        companies: fields.array(
          fields.object({
            name: fields.text({ label: 'Company', validation: { isRequired: true } }),
            logo: fields.image({
              label: 'Logo',
              description: 'An SVG in one color on a transparent background. Only its shape is used, so it follows the theme.',
              directory: 'src/assets/images/home',
              publicPath: '../../assets/images/home/',
              validation: { isRequired: true },
            }),
            size: fields.integer({
              label: 'Size (%)',
              description: 'Raise or lower it if this logo looks smaller or larger than the others.',
              defaultValue: 100,
              validation: { isRequired: true, min: 50, max: 200 },
            }),
          }),
          {
            label: 'Home page logos',
            description: "Companies you've worked with, shown under the home page intro in this order.",
            itemLabel: (props) => props.fields.name.value,
          },
        ),
        bio: fields.text({ label: 'Bio', multiline: true, description: 'Shown on the About page. Separate paragraphs with a blank line.' }),
        portrait: fields.image({
          label: 'Portrait',
          description: 'Shown on the About page.',
          directory: 'src/assets/images/about',
          publicPath: '../../assets/images/about/',
        }),
        portraitAlt: fields.text({ label: 'Portrait alt text' }),
        email: fields.text({ label: 'Contact email' }),
        location: fields.text({ label: 'Location' }),
        links: fields.array(
          fields.object({
            label: fields.text({ label: 'Label' }),
            url: fields.url({ label: 'URL' }),
          }),
          { label: 'Links', itemLabel: (props) => props.fields.label.value },
        ),
        experience: fields.array(
          fields.object({
            name: fields.text({ label: 'Organization', validation: { isRequired: true } }),
            years: fields.text({
              label: 'Years',
              description: 'Comma-separated, e.g. "2015, 2016, ..., 2020, 2021".',
            }),
          }),
          {
            label: 'In-house experience',
            description: 'Listed on the About page, in this order.',
            itemLabel: (props) => props.fields.name.value,
          },
        ),
        clients: fields.array(
          fields.object({
            category: fields.text({ label: 'Category', validation: { isRequired: true } }),
            names: fields.text({ label: 'Clients', description: 'One per line.', multiline: true }),
          }),
          {
            label: 'Select freelance clients',
            description: 'Grouped by category on the About page.',
            itemLabel: (props) => props.fields.category.value,
          },
        ),
      },
    }),
  },
});
