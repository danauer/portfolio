import { useEffect, useState, type ReactNode } from 'react';
import { itemTypes, games } from './data';
import type { Nav, View } from './nav';
import { Icon, Mark } from './ui';

export function Logo() {
  return (
    <span className="fb-logo">
      <Mark />
      <span>fanbyte</span>
    </span>
  );
}

const unbuilt = ['Activities', 'Resources', 'Leveling', 'Currency Farming', 'Relic Weapons & Tools', 'Tier Lists'];

/** Brand row, search, and (on game pages) the game's navigation. Each screen passes its own panels as children. */
export function Sidebar({
  nav,
  view,
  query,
  gameNav = true,
  children,
}: {
  nav: Nav;
  view: View;
  query: string;
  gameNav?: boolean;
  children?: ReactNode;
}) {
  const [menu, setMenu] = useState(false);
  const [navOpen, setNavOpen] = useState(false); // only matters at narrow widths, where the nav starts tucked away
  const [dbOpen, setDbOpen] = useState(view.name === 'items' || view.name === 'item');
  const [draft, setDraft] = useState(query);
  useEffect(() => setDraft(query), [query]);

  const here = view.name;
  const go = (v: View) => {
    setNavOpen(false);
    nav.go(v);
  };

  return (
    <aside className="fb-sidebar" aria-label="Site and game navigation">
      <div className="fb-sidebar-top">
        <div className="fb-brand">
          <button type="button" className="fb-logo-btn" onClick={() => go({ name: 'home' })} aria-label="Fanbyte home">
            <Logo />
          </button>
          <div className="fb-brand-actions">
            {gameNav && (
              <button type="button" className="fb-btn fb-menu-btn" aria-expanded={navOpen} aria-controls="fb-navblock" onClick={() => setNavOpen(!navOpen)}>
                <Icon name={navOpen ? 'close' : 'grid'} /> Menu
              </button>
            )}
            <div className="fb-menu-wrap" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setMenu(false)}>
              <button type="button" className="fb-btn" aria-expanded={menu} aria-haspopup="true" onClick={() => setMenu(!menu)}>
                Games <Icon name="chevronDown" />
              </button>
              {menu && (
                <ul className="fb-menu" role="menu">
                  {games.slice(0, 3).map((g, i) => (
                    <li key={g} role="none">
                      <button
                        type="button"
                        role="menuitem"
                        disabled={i !== 0}
                        title={i === 0 ? undefined : 'Not part of this prototype'}
                        onClick={() => {
                          setMenu(false);
                          go({ name: 'hub' });
                        }}
                      >
                        {g}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {gameNav && (
          <div className="fb-navblock" id="fb-navblock" data-open={navOpen}>
            <p className="fb-game-name">
              <button type="button" aria-current={here === 'hub' ? 'page' : undefined} onClick={() => go({ name: 'hub' })}>Final Fantasy XIV</button>
            </p>
            <ul className="fb-gamenav">
              <li>
                <button type="button" className="fb-link" aria-current={here === 'news' ? 'page' : undefined} onClick={() => go({ name: 'news' })}>News</button>
                <Icon name="chevronRight" />
              </li>
              <li>
                <button type="button" className="fb-link" aria-current={here === 'calendar' ? 'page' : undefined} onClick={() => go({ name: 'calendar', mode: 'month' })}>FFXIV Calendar</button>
                <Icon name="chevronRight" />
              </li>
              <li>
                <button type="button" className="fb-link" aria-expanded={dbOpen} aria-current={here === 'items' || here === 'item' ? 'page' : undefined} onClick={() => setDbOpen(!dbOpen)}>Item Database</button>
                <Icon name={dbOpen ? 'chevronUp' : 'chevronDown'} />
                {dbOpen && (
                  <ul className="fb-gamenav-sub">
                    <li><button type="button" className="fb-link" onClick={() => { setNavOpen(false); nav.browse({}); }}>All items</button></li>
                    {itemTypes.map((t) => (
                      <li key={t}><button type="button" className="fb-link" onClick={() => { setNavOpen(false); nav.browse({ types: [t] }); }}>{t}</button></li>
                    ))}
                  </ul>
                )}
              </li>
              <li>
                <button type="button" className="fb-link" onClick={() => go({ name: 'hub' })}>Job Guides</button>
                <Icon name="chevronRight" />
              </li>
              {unbuilt.map((label) => (
                <li key={label}>
                  <button type="button" className="fb-link" disabled title="Not part of this prototype">{label}</button>
                  <Icon name="chevronDown" />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="fb-sidebar-body">
        <form
          className="fb-search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            nav.search(draft.trim());
          }}
        >
          <Icon name="search" />
          <span className="fb-search-game">All</span>
          <input type="search" placeholder="Search" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Search Fanbyte" />
        </form>
        {children}
      </div>
    </aside>
  );
}
