// Sample data for the Fanbyte item-database prototype. The Figma file uses placeholder labels
// ("Game Item Label", "123"), so the items here are generated and numbered; the facets, stat names and
// layout come from the file. Everything is seeded, so the server and the browser render the same list.

export const itemTypes = ['Arms', 'Armor', 'Accessories', 'Tools'] as const;
export type ItemType = (typeof itemTypes)[number];

export const slotsByType: Record<ItemType, string[]> = {
  Arms: ['Main Hand', 'Off Hand'],
  Armor: ['Head', 'Body', 'Hands', 'Legs', 'Feet'],
  Accessories: ['Ears', 'Neck', 'Wrists', 'Ring'],
  Tools: ['Main Hand', 'Off Hand'],
};

export const slots = ['Main Hand', 'Off Hand', 'Head', 'Body', 'Hands', 'Legs', 'Feet', 'Ears', 'Neck', 'Wrists', 'Ring'];
export const patches = ['6.0', '5.0', '4.0', '3.0', '2.0'];

const combatJobs = [
  'Astrologian', 'Bard', 'Black Mage', 'Dancer', 'Dark Knight', 'Dragoon', 'Gunbreaker', 'Machinist', 'Monk', 'Ninja',
  'Paladin', 'Red Mage', 'Reaper', 'Sage', 'Samurai', 'Scholar', 'Summoner', 'Warrior', 'White Mage',
];
const craftJobs = ['Alchemist', 'Armorer', 'Blacksmith', 'Botanist', 'Carpenter', 'Culinarian', 'Fisher', 'Leatherworker', 'Miner', 'Weaver'];
export const jobs = [...combatJobs, ...craftJobs].sort();

export const optionLabels = {
  latest: 'Latest Only',
  hq: 'HQ Items Only',
  glamour: 'Storable in Glamour Dresser',
  armoire: 'Storable in Armoire',
} as const;
export type OptionKey = keyof typeof optionLabels;

export interface Item {
  id: number;
  label: string;
  type: ItemType;
  slot: string;
  patch: string;
  jobs: string[];
  ilvl: number;
  elvl: number;
  hq: boolean;
  glamour: boolean;
  armoire: boolean;
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Rough item-level and equip-level bands per patch, so sorting by level also groups by expansion.
const ilvlBand: Record<string, [number, number]> = { '2.0': [5, 115], '3.0': [115, 235], '4.0': [235, 380], '5.0': [380, 530], '6.0': [530, 690] };
const elvlBand: Record<string, [number, number]> = { '2.0': [1, 50], '3.0': [50, 60], '4.0': [60, 70], '5.0': [70, 80], '6.0': [80, 90] };

export const TOTAL_ITEMS = 412;

function generate(): Item[] {
  const rand = mulberry32(2024);
  const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
  const between = ([lo, hi]: [number, number]) => lo + Math.floor(rand() * (hi - lo + 1));
  const items: Item[] = [];
  for (let id = 1; id <= TOTAL_ITEMS; id++) {
    const type = pick(itemTypes);
    const pool = type === 'Tools' ? craftJobs : combatJobs;
    const count = 3 + Math.floor(rand() * 4);
    const chosen = new Set<string>();
    while (chosen.size < count) chosen.add(pick(pool));
    const patch = pick(patches);
    items.push({
      id,
      label: `Game Item Label ${String(id).padStart(3, '0')}`,
      type,
      slot: pick(slotsByType[type]),
      patch,
      jobs: [...chosen].sort(),
      ilvl: between(ilvlBand[patch]),
      elvl: between(elvlBand[patch]),
      hq: rand() < 0.4,
      glamour: rand() < 0.55,
      armoire: rand() < 0.3,
    });
  }
  return items;
}

export const items = generate();
export const itemById = (id: number) => items.find((i) => i.id === id) ?? items[0];

export type SortKey = 'label' | 'ilvl' | 'elvl';
export interface Filters {
  options: Record<OptionKey, boolean>;
  types: string[];
  slots: string[];
  patches: string[];
  jobs: string[];
  sort: { key: SortKey; dir: 'asc' | 'desc' };
  page: number;
}

export const defaultFilters = (): Filters => ({
  options: { latest: false, hq: false, glamour: false, armoire: false },
  types: [...itemTypes],
  slots: [...slots],
  patches: [...patches],
  jobs: [...jobs],
  sort: { key: 'label', dir: 'asc' },
  page: 1,
});

export function applyFilters(f: Filters): Item[] {
  const out = items.filter(
    (i) =>
      f.types.includes(i.type) &&
      f.slots.includes(i.slot) &&
      f.patches.includes(i.patch) &&
      i.jobs.some((j) => f.jobs.includes(j)) &&
      (!f.options.latest || i.patch === patches[0]) &&
      (!f.options.hq || i.hq) &&
      (!f.options.glamour || i.glamour) &&
      (!f.options.armoire || i.armoire),
  );
  const dir = f.sort.dir === 'asc' ? 1 : -1;
  return out.sort((a, b) => {
    const diff = f.sort.key === 'label' ? a.id - b.id : a[f.sort.key] - b[f.sort.key];
    return (diff || a.id - b.id) * dir;
  });
}

export const PAGE_SIZE = 20;

/** Stat cards, bonuses and the rest of an item's overview, derived from its id so every item has its own. */
export function itemDetail(item: Item) {
  const n = item.id;
  const wobble = (base: number, spread: number) => base + ((n * 37) % spread);
  const cards =
    item.type === 'Arms'
      ? [
          { value: String(wobble(80, 70)), label: 'Physical Damage' },
          { value: (wobble(70, 40) + (n % 100) / 100).toFixed(2), label: 'Auto-Attack' },
          { value: (2 + (n % 9) / 10).toFixed(2), label: 'Delay' },
        ]
      : item.type === 'Tools'
        ? [
            { value: String(wobble(300, 120)), label: 'Craftsmanship' },
            { value: String(wobble(250, 120)), label: 'Control' },
            { value: String(wobble(450, 60)), label: 'CP' },
          ]
        : [
            { value: String(wobble(100, 90)), label: 'Defense' },
            { value: String(wobble(100, 90)), label: 'Magic Defense' },
            { value: String(item.ilvl), label: 'Item Level' },
          ];
  return {
    cards,
    bonuses: [
      ['Strength', wobble(120, 180)],
      ['Critical Hit', wobble(130, 160)],
      ['Vitality', wobble(140, 170)],
      ['Determination', wobble(110, 140)],
    ] as [string, number][],
    acquiredFrom: [itemById(((n * 7) % TOTAL_ITEMS) + 1), itemById(((n * 13) % TOTAL_ITEMS) + 1)],
    obtainedFrom: [
      { item: itemById(((n * 5) % TOTAL_ITEMS) + 1), vendor: 'Vendor Name', location: 'Name of Location', x: 8 + (n % 20), y: 6 + ((n * 3) % 24) },
      { item: itemById(((n * 11) % TOTAL_ITEMS) + 1), vendor: 'Vendor Name', location: 'Name of Location', x: 10 + ((n * 2) % 20), y: 9 + ((n * 5) % 20) },
    ],
    crafting: [
      ['Repair Level', `Blacksmith Lv. ${item.elvl}`],
      ['Materials', `Grade ${1 + (n % 8)} Dark Matter`],
      ['Materia Melding', `Blacksmith Lv. ${Math.min(90, item.elvl + 10)}`],
    ] as [string, string][],
    attributes: [
      ['Extractable', 'Yes'],
      ['Dyeable', n % 3 === 0 ? 'No' : 'Yes'],
      ['Tradable', item.hq ? 'No' : 'Yes'],
      ['Projectable', item.glamour ? 'Yes' : 'No'],
    ] as [string, string][],
  };
}

/* ------------------------------------------------------------------ articles, authors, search */

export const authors = [
  { id: 0, name: 'Firstname Last', handle: '@handle' },
  { id: 1, name: 'Firstname Lastname', handle: '@handle2' },
  { id: 2, name: 'Firstname Surname', handle: '@handle3' },
];

export type Kind = 'Guide' | 'News' | 'Feature';
export interface Article {
  id: number;
  kind: Kind;
  title: string;
  lede: string;
  authors: number[];
}
export const LEDE = 'Lede for this particular piece of content to give a little more context';

function generateArticles(): Article[] {
  const rand = mulberry32(77);
  const pick = <T,>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
  const makers: Record<Kind, ((job: string, patch: string) => string)[]> = {
    Guide: [(j) => `${j} Skill Rotation Guide`, (j) => `${j} Gear Set Guide`, (j) => `${j} Opener Explained`],
    News: [(j) => `What’s New For ${j}`, (_, p) => `Patch ${p} Overview`, (_, p) => `Patch ${p} Maintenance Notes`],
    Feature: [(j, p) => `How ${j} Has Changed Since Patch ${p}`, (j) => `A Beginner’s Look At ${j}`],
  };
  const kinds: Kind[] = ['Guide', 'Guide', 'Guide', 'News', 'News', 'Feature'];
  const used = new Set<string>();
  const out: Article[] = [];
  for (let id = 1; id <= 54; id++) {
    const kind = pick(kinds);
    let title = '';
    for (let tries = 0; tries < 30 && (!title || used.has(title)); tries++) title = pick(makers[kind])(pick(jobs), pick(patches));
    used.add(title);
    const count = 1 + Math.floor(rand() * 3);
    const by = new Set<number>();
    while (by.size < count) by.add(Math.floor(rand() * authors.length));
    out.push({ id, kind, title, lede: LEDE, authors: [...by].sort() });
  }
  return out;
}
export const articles = generateArticles();
export const articleById = (id: number) => articles.find((a) => a.id === id) ?? articles[0];

export type SearchScope = 'all' | 'articles' | 'items';
export type SearchHit = { type: 'article'; article: Article } | { type: 'item'; item: Item };

export function search(query: string, scope: SearchScope): SearchHit[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const match = (text: string) => terms.every((t) => text.includes(t));
  const out: SearchHit[] = [];
  if (scope !== 'items') for (const a of articles) if (match(`${a.title} ${a.kind}`.toLowerCase())) out.push({ type: 'article', article: a });
  if (scope !== 'articles') for (const i of items) if (match(`${i.label} ${i.type} ${i.slot} ${i.jobs.join(' ')}`.toLowerCase())) out.push({ type: 'item', item: i });
  return out;
}

export const games = [
  'Final Fantasy XIV', 'Destiny 2', 'Palworld', 'Infinite Craft', 'Elden Ring', 'Stardew Valley', 'Warframe', 'Animal Crossing', 'No Man’s Sky', 'Pokemon',
];

export const classGroups: { label: string; jobs: string[] }[] = [
  { label: 'Tanks', jobs: ['Paladin', 'Warrior', 'Dark Knight', 'Gunbreaker'] },
  { label: 'Healers', jobs: ['White Mage', 'Scholar', 'Astrologian', 'Sage'] },
  { label: 'DPS', jobs: ['Dragoon', 'Monk', 'Ninja', 'Samurai', 'Reaper', 'Bard', 'Machinist', 'Dancer', 'Black Mage', 'Summoner', 'Red Mage'] },
];
