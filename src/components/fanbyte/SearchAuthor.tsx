import { useState } from 'react';
import { articles, authors, type SearchHit, type SearchScope } from './data';
import type { Nav } from './nav';
import { ArticleRow, Icon, PageTitle, Pager, Thumb } from './ui';

/* ------------------------------------------------------------------ Search results */

const scopes: { id: SearchScope; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'articles', label: 'Articles' },
  { id: 'items', label: 'FFXIV Items' },
];

export function SearchFilters({
  scope,
  setScope,
  counts,
}: {
  scope: SearchScope;
  setScope: (s: SearchScope) => void;
  counts: Record<SearchScope, number>;
}) {
  return (
    <div className="fb-filters">
      <h2 className="fb-side-title">Filter Results</h2>
      <div className="fb-filter-status">
        <button type="button" className="fb-reset" disabled={scope === 'all'} onClick={() => setScope('all')}>
          <Icon name="refresh" /> Reset
        </button>
        <span aria-live="polite">{counts[scope]} results total</span>
      </div>
      <fieldset className="fb-facet fb-radios">
        <legend>Content Types</legend>
        <ul>
          {scopes.map((s) => (
            <li key={s.id}>
              <label>
                <input type="radio" name="fb-scope" checked={scope === s.id} onChange={() => setScope(s.id)} />
                {s.label} <small>{counts[s.id]}</small>
              </label>
            </li>
          ))}
          <li>
            <label title="Not part of this prototype" aria-disabled="true">
              <input type="radio" name="fb-scope" disabled /> Destiny 2 Items
            </label>
          </li>
        </ul>
      </fieldset>
    </div>
  );
}

const PER_PAGE = 12;

export function SearchMain({ query, hits, nav }: { query: string; hits: SearchHit[]; nav: Nav }) {
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(hits.length / PER_PAGE));
  const current = Math.min(page, pages);
  const rows = hits.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  return (
    <>
      <PageTitle>Search Results</PageTitle>
      {query && <p className="fb-search-term">Showing results for “{query}”</p>}
      <div className="fb-card">
        {rows.length === 0 ? (
          <div className="fb-empty">
            <p>Nothing matches “{query}”. Try a job, an item type or a patch number.</p>
          </div>
        ) : (
          <ul className="fb-results">
            {rows.map((hit) =>
              hit.type === 'item' ? (
                <li key={`i${hit.item.id}`}>
                  <Thumb />
                  <div>
                    <button type="button" className="fb-link" onClick={() => nav.go({ name: 'item', id: hit.item.id, tab: 'overview' })}>{hit.item.label}</button>
                    <p className="fb-trail">
                      <button type="button" className="fb-link" onClick={() => nav.go({ name: 'hub' })}>FFXIV</button>
                      <Icon name="chevronRight" size={12} />
                      <button type="button" className="fb-link" onClick={() => nav.browse({})}>Item Database</button>
                      <Icon name="chevronRight" size={12} />
                      <button type="button" className="fb-link" onClick={() => nav.browse({ types: [hit.item.type] })}>{hit.item.type}</button>
                    </p>
                  </div>
                </li>
              ) : (
                <li key={`a${hit.article.id}`}>
                  <Thumb />
                  <div>
                    <button type="button" className="fb-link" onClick={() => nav.go({ name: 'post', id: hit.article.id })}>{hit.article.title}</button>
                    <p className="fb-trail">
                      <button type="button" className="fb-link" onClick={() => nav.go({ name: 'hub' })}>FFXIV</button>
                      <Icon name="chevronRight" size={12} />
                      <button type="button" className="fb-link" onClick={() => nav.go({ name: 'news' })}>{hit.article.kind === 'Guide' ? 'Guides' : hit.article.kind === 'News' ? 'News' : 'Features'}</button>
                    </p>
                  </div>
                </li>
              ),
            )}
          </ul>
        )}
        <Pager page={current} pages={pages} onPage={setPage} />
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ Author */

export function AuthorMain({ id, nav }: { id: number; nav: Nav }) {
  const [page, setPage] = useState(1);
  const author = authors[id] ?? authors[0];
  const mine = articles.filter((a) => a.authors.includes(author.id));
  const count = (k: string) => mine.filter((a) => a.kind === k).length;
  const pages = Math.max(1, Math.ceil(mine.length / 8));
  const rows = mine.slice((Math.min(page, pages) - 1) * 8, Math.min(page, pages) * 8);

  return (
    <div className="fb-card fb-author">
      <header>
        <span className="fb-avatar-lg" aria-hidden="true" />
        <div>
          <h1>{author.name}</h1>
          <p>Description of the author should go here and will probably go on for a fair amount, so we should accommodate a decent amount of space for this.</p>
          <span className="fb-handle">{author.handle}</span>
        </div>
      </header>

      <div className="fb-stats">
        {[
          ['Guides', count('Guide')],
          ['News', count('News')],
          ['Features', count('Feature')],
        ].map(([label, n]) => (
          <div key={label} className="fb-stat">
            <strong>{n}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>

      <h2 className="fb-posts-title">Posts</h2>
      <ul className="fb-article-list">
        {rows.map((a) => <ArticleRow key={a.id} article={a} nav={nav} />)}
      </ul>
      <Pager page={Math.min(page, pages)} pages={pages} onPage={setPage} />
    </div>
  );
}
