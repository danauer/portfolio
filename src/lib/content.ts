import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type Discipline = CollectionEntry<'projects'>['data']['discipline'];

export const disciplines: Record<Discipline, { label: string; path: string }> = {
  ux: { label: 'UX Design', path: 'ux' },
  visual: { label: 'Visual Design', path: 'visual' },
  art: { label: 'Art', path: 'art' },
};

/** Drafts show up in `npm run dev` (marked as drafts) but never in a production build. */
export const isVisible = (status: 'draft' | 'published') => !import.meta.env.PROD || status === 'published';

const byRecency = (a: CollectionEntry<'projects'>, b: CollectionEntry<'projects'>) =>
  (b.data.endDate ?? b.data.startDate ?? new Date(0)).getTime() -
  (a.data.endDate ?? a.data.startDate ?? new Date(0)).getTime();

export async function getProjects(discipline?: Discipline) {
  const projects = await getCollection(
    'projects',
    (p) => isVisible(p.data.status) && (!discipline || p.data.discipline === discipline),
  );
  return projects.sort(byRecency);
}

export type ClientSection<T> = {
  id: string;
  name: string;
  org?: CollectionEntry<'organizations'>['data'];
  projects: T[];
};

/** Projects grouped by client organization, as the UX page lists them and its project index (ProjectIndex.astro)
    repeats them. Given newest first, sections come in order of their most recent project, then projects without a
    client, then freelance. Archived clients come after all of those, in the same order among themselves. */
export async function groupByClient<T extends CollectionEntry<'projects'>>(list: T[]) {
  const sections: ClientSection<T>[] = [];
  const unassigned: T[] = [];
  for (const project of list) {
    const client = project.data.client;
    if (!client) {
      unassigned.push(project);
      continue;
    }
    let section = sections.find((s) => s.id === client.id);
    if (!section) {
      const org = (await getEntry(client))!.data;
      section = { id: client.id, name: org.name, org, projects: [] };
      sections.push(section);
    }
    section.projects.push(project);
  }
  // With no organizations to group under, skip the heading entirely.
  if (unassigned.length) sections.push({ id: 'other', name: sections.length ? 'Other' : '', projects: unassigned });
  // Freelance work isn't one company, so it goes at the very end rather than by recency.
  const freelance = sections.findIndex((s) => s.id === 'freelance');
  if (freelance !== -1) sections.push(...sections.splice(freelance, 1));
  return [...sections.filter((s) => !s.org?.archive), ...sections.filter((s) => s.org?.archive)];
}

export async function getExperiments() {
  const items = await getCollection('experiments', (e) => isVisible(e.data.status));
  return items.sort((a, b) => (b.data.date?.getTime() ?? 0) - (a.data.date?.getTime() ?? 0));
}

/** A link written in content: a site path like "/venn/" (given the site's base) or a full URL (left as is). */
export const linkHref = (link: string) => (/^[a-z][a-z0-9+.-]*:/i.test(link) ? link : url(link));

/** Experiments link to an existing page rather than having one of their own. */
export const experimentHref = (e: CollectionEntry<'experiments'>) => linkHref(e.data.link);

/** For a project with pages of its own (see `link`): they're built only where the project is visible, so a draft's
    pages stay off the published site along with its card. Use from `getStaticPaths` with the project id as `param`. */
export async function projectPagePaths(id: string, param: string) {
  const project = await getEntry('projects', id);
  return project && isVisible(project.data.status) ? [{ params: { [param]: id } }] : [];
}

export async function getPhotoGroups() {
  const groups = await getCollection('photoGroups', (g) => isVisible(g.data.status));
  return groups.sort((a, b) => (b.data.date?.getTime() ?? 0) - (a.data.date?.getTime() ?? 0));
}

export async function getSettings() {
  return (await getEntry('site', 'settings'))?.data;
}

/** Prefixes a site-relative path with the configured base (needed for GitHub project pages). */
export function url(path: string) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
}

/** Where a project's card goes: its own page, or the page named by its `link` when it has a set of pages of its own. */
export const projectUrl = (p: CollectionEntry<'projects'>) =>
  p.data.link ? linkHref(p.data.link) : url(`${disciplines[p.data.discipline].path}/${p.id}`);

const monthYear = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

export function formatRange(start?: Date | null, end?: Date | null, { ongoing = 'Present' } = {}) {
  if (!start) return end ? monthYear.format(end) : '';
  return `${monthYear.format(start)} – ${end ? monthYear.format(end) : ongoing}`;
}

/** Year-level range for projects: "2019", "2017–2021". */
export function formatYears(start?: Date | null, end?: Date | null) {
  const s = start?.getUTCFullYear();
  const e = end?.getUTCFullYear();
  if (!s || !e || s === e) return String(s ?? e ?? '');
  return `${s}–${e}`;
}

export function formatDuration(start: Date, end?: Date | null) {
  const e = end ?? new Date();
  const months = (e.getUTCFullYear() - start.getUTCFullYear()) * 12 + (e.getUTCMonth() - start.getUTCMonth()) + 1;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y && `${y} yr${y > 1 ? 's' : ''}`, m && `${m} mo${m > 1 ? 's' : ''}`].filter(Boolean).join(' ');
}
