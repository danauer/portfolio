/* What each module on the components page is, in a line. Written from how each one renders, so they describe the layers in the file
   and nothing more. The renderings themselves come from modules.json, generated from the Figma file. */

export type ModuleSection = { key: 'feeds' | 'items' | 'nav' | 'calendar' | 'frames' | 'ads' | 'logos'; id: string; title: string; intro: string };

export const moduleSections: ModuleSection[] = [
  {
    key: 'feeds',
    id: 'feeds',
    title: 'Feeds and content blocks',
    intro:
      'Page-level modules built from the components above: card and list feeds, bundles of stories and links, galleries, tags and the small info modules on item pages. Photos are placeholders.',
  },
  {
    key: 'items',
    id: 'items',
    title: 'Items and databases',
    intro: 'The modules behind gear, stats, tables and vendors: collapsible gear sets, item stats, materia sockets and the data table.',
  },
  {
    key: 'nav',
    id: 'chrome',
    title: 'Site navigation and chrome',
    intro:
      'The bars, menus, outlines and footer that frame every page, each at the widths it was designed for. The page sidebar comes in a version for every page type, from posts to the item databases.',
  },
  {
    key: 'calendar',
    id: 'calendar',
    title: 'Calendar',
    intro: 'The calendar\u2019s navigation, toolbar, date strip and event lanes, in month, week and day views for desktop, tablet and mobile.',
  },
  {
    key: 'frames',
    id: 'frames',
    title: 'Image frames',
    intro:
      'Frames that hold photos at fixed proportions. The aspect-ratio spacers they\u2019re built on are layout helpers with nothing to draw, so they\u2019re left out. Photos are placeholders.',
  },
  {
    key: 'ads',
    id: 'ads',
    title: 'Ad slots',
    intro: 'The ad units the layouts reserve room for, at their standard sizes.',
  },
  {
    key: 'logos',
    id: 'logos',
    title: 'Logos',
    intro: 'The Fanbyte logo and the two game verticals’ logos. These are the file’s own vector artwork, on the background each was drawn for.',
  },
];

export const moduleDescriptions: Record<string, string> = {
  // Feeds and content blocks
  'Card Feed': 'Cards in a row, two to five across, or stacked vertically.',
  'List Feed': 'Image-and-text rows with a lede and byline, closed by an ad slot.',
  'Featured Content': 'A large lead image with its title and lede on a panel in the lower corner.',
  'Featured Game Bundle': 'A game’s landing section: logo, hub links, a lead story and shorter stories beside a game item list.',
  'Post Bundle': 'A titled section with one lead card and three list rows, side by side or stacked.',
  'Season Bundle': 'A season banner image over a title, then groups of text links.',
  'Link Bundle': 'A titled group of text links, in a grid beside a thumbnail or in a single column.',
  'Games Carousel': 'A scrolling row of game art with names, and previous and next arrows.',
  'Image Gallery': 'A large image over a strip of thumbnails that ends in a “+ more” tile.',
  'Visual Contents Group': 'Labeled groups of content chips, expanded or collapsed to a row of color markers. Monochrome, subgroup, gradient and mixed colorings.',
  'Post Authors': 'An “About the Authors” panel with each author and their description.',
  'Tag List': 'A “Filed Under” block with the hub tags and a wrapped list of other tags, with the game’s logo for Destiny 2 and Final Fantasy XIV.',
  'Tier List': 'A collapsible section under a colored header, holding a grid of game items.',
  'Info Block': 'A centered rarity badge with its label.',
  'Info Block Set': 'Three info blocks side by side.',
  'Basic Info Module': 'A section title over an object with an icon, label and description.',
  'Lore Module': 'A section title over a quotation with its source, and a corner add button.',
  'How to Acquire Module': 'A section title over a note about where an item comes from.',
  'Build Overview': 'Build, Perks and Mod Sockets headings with a perk, five socket slots and a View Stats & Mods button.',
  'Comparison Submodule': 'Strengths and Weaknesses tags heading two lists of points.',
  'Submodule Object': 'An object with an icon, label and description, in default, hover and user-select states, with a corner button.',
  // Items and databases
  'Gear Set': 'A collapsible section of gear items. Each expands to its stats and materia.',
  'Gear Item': 'One piece of gear: a row with its materia sockets, expanded to stat chips and materia.',
  'Item Stat': 'A label with its value on one line.',
  'Materia Slot': 'A single materia socket.',
  'Game Item List': 'A titled, collapsible vertical list of game items.',
  Table: 'A table with a header column and header row, default or alternating row fills, and an Expand Table button.',
  'Vendor Overview': 'A vendor’s current status, a history of earlier sales and a Full Vendor History button.',
  'Vendor Status': 'A banner saying whether a vendor is selling this week.',
  'Game Art': 'Tall game art frames in four sizes.',
  // Site navigation and chrome
  'Global Nav': 'The site bar under the beta banner: logo, games menu and search, at desktop, tablet and mobile widths.',
  'Full Nav': 'The global nav with the game\u2019s name and its dropdown menus beneath it.',
  'Global Menu': 'The logo with the Games menu.',
  'Menu Button': 'The small icon button that opens and closes the menu.',
  'Site Search': 'A search field with a game filter.',
  Subnavigation: 'A game\u2019s thumbnail beside its name.',
  'Vertical Nav': 'The game\u2019s name over a row of dropdown menus, at desktop, tablet and mobile widths.',
  'Vertical Navigation': 'The side menu: logo and games menu, search, a game\u2019s hub links and an On This Page outline.',
  'Hub Navigation': 'A game\u2019s hub links, collapsed or expanded, with an expand bar.',
  'Hub Navigation Contents': 'The hub link list for Destiny 2, Final Fantasy XIV and a generic game, each headed by its logo.',
  'Page Navigation': 'The On This Page outline: H2 to H6 headings, indented by level.',
  'Page Navigation Contents': 'The page sidebar for each page type: the post outline, game hubs, item database filters, search filters, calendar details and item details.',
  'Table of Contents': 'A collapsible outline of headings with expand arrows: fully expanded, top level only, or collapsed.',
  'Visual Table of Contents': 'A collapsible table of contents made of content chips grouped under labels, or a row of color markers when collapsed.',
  Footer: 'The site footer: logo and link columns for each game, the company and more resources, with collapsible sections on mobile.',
  'Beta Support Banner': 'The yellow beta banner with its report-an-issue message.',
  // Calendar
  'Calendar Navigation': 'The month label with previous and next buttons.',
  'Calendar Bar': 'The calendar toolbar: info and events menus, a day, week and month switch, and a Today button.',
  'Calendar Grid': 'The date strip for a month or a week, with today marked.',
  'Calendar Contents': 'The event lanes under the grid: dailies, weeklies, recurring and special events, as bars on desktop and cards on mobile.',
  // Image frames
  '16x9': 'A 16:9 image frame in four sizes.',
  '1x1': 'A square image frame in four sizes.',
  '6x9': 'A tall 6:9 image frame.',
  'Fixed-aspect-ratio cover + Elements on top': 'A cover image at a fixed aspect ratio, landscape or portrait, with optional element bars over its top, center and bottom.',
  // Ad slots
  Billboard: 'A 970 \u00D7 250 ad slot.',
  Leaderboard: 'A 728 \u00D7 90 ad slot.',
  'Mobile Leaderboard': 'A 320 \u00D7 50 ad slot for mobile.',
  MPU: 'A 300 \u00D7 250 ad slot.',
  'Half Page': 'A 300 \u00D7 600 ad slot.',
  'Display Ad': 'A 300 \u00D7 250 display ad frame.',
  'Desktop Skin': 'A 1920 \u00D7 2256 page skin backdrop.',
  'Skin Wrap': 'A 2240 \u00D7 1682 frame for wrapping the page skin.',
  // Logos
  'Full Logo/Horizontal': 'The Fanbyte face mark beside its wordmark.',
  Logotype: 'The fanbyte wordmark on its own.',
  'Vertical Logo': 'The Cryptarch (Destiny 2) and Linkshell (Final Fantasy XIV) logos, in medium and large.',
  'Cryptarch Logo': 'The Destiny 2 vertical: shield mark with its wordmark.',
  'Linkshell Logo': 'The Final Fantasy XIV vertical’s logo.',
  'Cryptarch Logomark': 'The Cryptarch shield on its own.',
};

/** Logos drawn in dark ink, which need a light background. */
export const lightGround = (setName: string, variantName: string) => /linkshell/i.test(setName) || /Final Fantasy XIV/i.test(variantName);
