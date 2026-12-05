import type { Filters } from './data';

export type Tab = 'overview' | 'guide' | 'vendors' | 'mods';
export type CalendarMode = 'day' | 'week' | 'month';
export type View =
  | { name: 'home' }
  | { name: 'hub' }
  | { name: 'news' }
  | { name: 'post'; id: number }
  | { name: 'author'; id: number }
  | { name: 'search'; query: string }
  | { name: 'calendar'; mode: CalendarMode }
  | { name: 'items' }
  | { name: 'item'; id: number; tab: Tab };

export interface Nav {
  go: (view: View) => void;
  /** Open the items list with these filters applied on top of the defaults. */
  browse: (filters: Partial<Filters>) => void;
  search: (query: string) => void;
}

/** Each screen has an address, so the browser's Back button and a pasted link both work. */
export function toHash(v: View): string {
  switch (v.name) {
    case 'home': return '#/';
    case 'hub': return '#/hub';
    case 'news': return '#/news';
    case 'post': return `#/post/${v.id}`;
    case 'author': return `#/author/${v.id}`;
    case 'search': return `#/search/${encodeURIComponent(v.query)}`;
    case 'calendar': return `#/calendar/${v.mode}`;
    case 'items': return '#/items';
    case 'item': return `#/item/${v.id}/${v.tab}`;
  }
}

/** A pasted or hand-edited address can hold a stray “%”; show it as typed rather than failing. */
const decode = (text: string) => {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
};

export function fromHash(hash: string): View {
  const [, route = '', a = '', b = ''] = hash.split('/');
  const n = Number(a);
  switch (route) {
    case 'hub': return { name: 'hub' };
    case 'news': return { name: 'news' };
    case 'post': return { name: 'post', id: n || 1 };
    case 'author': return { name: 'author', id: Number.isFinite(n) ? n : 0 };
    case 'search': return { name: 'search', query: decode(a) };
    case 'calendar': return { name: 'calendar', mode: (['day', 'week', 'month'] as const).find((m) => m === a) ?? 'month' };
    case 'items': return { name: 'items' };
    case 'item': return { name: 'item', id: n || 1, tab: (['overview', 'guide', 'vendors', 'mods'] as const).find((t) => t === b) ?? 'overview' };
    default: return { name: 'home' };
  }
}
