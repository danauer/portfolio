import '@fontsource-variable/montserrat';
import './fanbyte.css';
import { navigate } from 'astro:transitions/client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalendarMain, CalendarSidebar } from './CalendarPage';
import { applyFilters, articleById, defaultFilters, itemById, search, type Filters, type SearchScope } from './data';
import { OnThisPage, PostMain } from './GuidePage';
import { ItemMain, ItemSidebar } from './ItemPage';
import { ItemsFilters, ItemsMain } from './ItemsPage';
import { HomeMain, HomeSidebar, HubMain, NewsMain } from './Landing';
import { fromHash, toHash, type Nav, type View } from './nav';
import { AuthorMain, SearchFilters, SearchMain } from './SearchAuthor';
import { Sidebar } from './Sidebar';
import { FbContext } from './ui';

type Device = 'desktop' | 'tablet' | 'mobile';
const devices: { id: Device; label: string; hint: string }[] = [
  { id: 'desktop', label: 'Desktop', hint: 'Fills the width' },
  { id: 'tablet', label: 'Tablet', hint: '834 px' },
  { id: 'mobile', label: 'Mobile', hint: '390 px' },
];

type FooterLink = { label: string; to?: View | 'items' };
const footerColumns: { title: string; links: FooterLink[] }[] = [
  {
    title: 'FFXIV',
    links: [
      { label: 'Guides', to: { name: 'hub' } },
      { label: 'Items', to: 'items' },
      { label: 'News', to: { name: 'news' } },
      { label: 'Calendar', to: { name: 'calendar', mode: 'month' } },
      { label: 'Housing Lottery' },
    ],
  },
  { title: 'Destiny 2', links: [{ label: 'Guides' }, { label: 'Features' }, { label: 'News' }] },
  { title: 'Palworld', links: [{ label: 'Guides' }, { label: 'News' }] },
  { title: 'Other Games', links: ['Infinite Craft', 'Elden Ring', 'Stardew Valley', 'Warframe', 'Animal Crossing', 'No Man’s Sky', 'Pokemon'].map((label) => ({ label })) },
  { title: 'Legacy Games', links: [{ label: 'Guides' }, { label: 'News' }] },
  { title: 'Company', links: [{ label: 'Privacy Policy' }, { label: 'Terms of Service' }, { label: 'Support' }] },
  { title: 'More Resources', links: [{ label: 'Wowhead' }, { label: 'Metasrc' }, { label: 'Hearthstone Top Decks' }] },
];

export default function FanbytePrototype() {
  const [view, setView] = useState<View>({ name: 'home' });
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [scope, setScope] = useState<SearchScope>('all');
  const [device, setDevice] = useState<Device>('desktop');
  const [overlayRoot, setOverlayRoot] = useState<HTMLElement | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  // Every screen has an address (#/items, #/post/4 …) so Back and a pasted link work. The server renders Home;
  // once the page is live, an address in the URL takes over.
  useEffect(() => {
    // Only this page's addresses: leaving for another page also fires popstate while the prototype is still mounted.
    const path = window.location.pathname;
    const sync = () => {
      if (window.location.pathname === path) setView(fromHash(window.location.hash));
    };
    if (window.location.hash) sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  const go = useCallback((next: View) => {
    setView(next);
    const hash = toHash(next);
    if (window.location.hash === hash) return;
    // Add the history entry through the site's router. It ignores entries it didn't make, so Back from another
    // page would change the address and leave that page on screen.
    const { pathname, search: params } = window.location;
    const { scrollX, scrollY } = window;
    void navigate(`${pathname}${params}${hash}`);
    // The router files a new entry as scrolled to the top; record where the page actually is.
    window.history.replaceState({ ...window.history.state, scrollX, scrollY }, '');
  }, []);

  const nav: Nav = useMemo(
    () => ({
      go,
      browse: (patch) => {
        setFilters({ ...defaultFilters(), ...patch });
        go({ name: 'items' });
      },
      search: (query) => {
        setScope('all');
        go({ name: 'search', query });
      },
    }),
    [go],
  );

  const setFiltersFn = useCallback((update: (f: Filters) => Filters) => setFilters(update), []);
  const results = useMemo(() => applyFilters(filters), [filters]);

  const query = view.name === 'search' ? view.query : '';
  const hits = useMemo(() => (view.name === 'search' ? search(view.query, scope) : []), [view, scope]);
  const counts = useMemo(
    () =>
      view.name === 'search'
        ? { all: search(view.query, 'all').length, articles: search(view.query, 'articles').length, items: search(view.query, 'items').length }
        : { all: 0, articles: 0, items: 0 },
    [view],
  );

  // A new screen starts at the top, like a page load would.
  const screenKey =
    view.name === 'item' ? `item-${view.id}-${view.tab}` : view.name === 'post' ? `post-${view.id}` : view.name === 'author' ? `author-${view.id}` : view.name === 'search' ? `search-${view.query}` : view.name;
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [screenKey, filters.page]);

  const item = view.name === 'item' ? itemById(view.id) : null;

  let side: React.ReactNode = null;
  let main: React.ReactNode = null;
  let gameNav = true;
  switch (view.name) {
    case 'home':
      gameNav = false;
      side = <HomeSidebar nav={nav} />;
      main = <HomeMain nav={nav} />;
      break;
    case 'hub':
      main = <HubMain nav={nav} />;
      break;
    case 'news':
      main = <NewsMain nav={nav} />;
      break;
    case 'post':
      side = <OnThisPage />;
      main = <PostMain article={articleById(view.id)} nav={nav} />;
      break;
    case 'author':
      main = <AuthorMain id={view.id} nav={nav} />;
      break;
    case 'search':
      gameNav = false;
      side = <SearchFilters scope={scope} setScope={setScope} counts={counts} />;
      main = <SearchMain query={view.query} hits={hits} nav={nav} />;
      break;
    case 'calendar':
      side = <CalendarSidebar />;
      main = <CalendarMain mode={view.mode} nav={nav} />;
      break;
    case 'items':
      side = <ItemsFilters filters={filters} setFilters={setFiltersFn} count={results.length} />;
      main = <ItemsMain filters={filters} setFilters={setFiltersFn} results={results} nav={nav} />;
      break;
    case 'item':
      side = <ItemSidebar item={item!} tab={view.tab} nav={nav} />;
      main = <ItemMain item={item!} tab={view.tab} nav={nav} />;
      break;
  }

  return (
    <FbContext.Provider value={{ overlayRoot }}>
      <div className="fb">
        <div className="fb-controls">
          <div className="fb-devices" role="radiogroup" aria-label="Preview size">
            {devices.map((d) => (
              <button key={d.id} type="button" role="radio" aria-checked={device === d.id} onClick={() => setDevice(d.id)}>
                {d.label}
                <small>{d.hint}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="fb-viewport" data-device={device}>
          <div className="fb-scroll" ref={scroller}>
            <div className="fb-layout">
              <Sidebar nav={nav} view={view} query={query} gameNav={gameNav}>{side}</Sidebar>
              <main className="fb-main" key={view.name === 'calendar' ? 'calendar' : screenKey}>{main}</main>
            </div>

            <footer className="fb-footer">
              <span className="fb-footer-logo" aria-hidden="true" />
              {footerColumns.map((col) => (
                <nav key={col.title} aria-label={col.title}>
                  <h2>{col.title}</h2>
                  <ul>
                    {col.links.map(({ label, to }) => (
                      <li key={label}>
                        <button
                          type="button"
                          className="fb-link"
                          disabled={!to}
                          title={to ? undefined : 'Not part of this prototype'}
                          onClick={() => (to === 'items' ? nav.browse({}) : to && nav.go(to))}
                        >
                          {label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
              <small>©20XX All Rights Reserved</small>
            </footer>
          </div>

          <div className="fb-overlay-root" ref={setOverlayRoot} />
        </div>
      </div>
    </FbContext.Provider>
  );
}
