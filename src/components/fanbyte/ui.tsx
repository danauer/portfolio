import { createContext, useContext, useId, useState, type ReactNode } from 'react';
import { authors, type Article } from './data';
import type { Nav } from './nav';

/** The frame's overlay layer: full-screen dialogs render into it so they stay inside the preview. */
export const FbContext = createContext<{ overlayRoot: HTMLElement | null }>({ overlayRoot: null });
export const useFb = () => useContext(FbContext);

const paths = {
  chevronDown: 'm6 9 6 6 6-6',
  chevronUp: 'm18 15-6-6-6 6',
  chevronRight: 'm9 6 6 6-6 6',
  chevronLeft: 'm15 6-6 6 6 6',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  close: 'M18 6 6 18M6 6l12 12',
  search: 'm21 21-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z',
  home: 'm3 11 9-8 9 8M5 10v10h14V10',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  book: 'M4 5a2 2 0 0 1 2-2h6v17H6a2 2 0 0 0-2 2zM20 5a2 2 0 0 0-2-2h-6v17h6a2 2 0 0 1 2 2z',
  store: 'M4 9l1-5h14l1 5M4 9v11h16V9M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9',
  sliders: 'M4 6h8M16 6h4M4 12h2M10 12h10M4 18h10M18 18h2M12 4v4M6 10v4M16 16v4',
  expand: 'M4 14v6h6M20 10V4h-6M4 20l7-7M20 4l-7 7',
  refresh: 'M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5',
  image: 'M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5',
  info: 'M12 8h.01M11 12h1v5h1',
  check: 'm5 12 5 5 9-10',
  filter: 'M3 5h18l-7 8v6l-4-2v-4z',
} as const;

export function Icon({ name, size = 16 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {name === 'info' && <circle cx="12" cy="12" r="9" />}
      <path d={paths[name]} />
    </svg>
  );
}

/** The Fanbyte face mark, used in the logo and as the placeholder glyph on images. */
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 28 22" width={size} height={(size * 22) / 28} aria-hidden="true">
      <path d="M2 2h24v18H2z" fill="currentColor" />
      <path d="M8 8h2v3H8zM18 8h2v3h-2zM7 14c3 3 4-1 7 1s4-2 7-1" fill="none" stroke="var(--fb-mark-ink, #121010)" strokeWidth="1.6" />
    </svg>
  );
}

/** Square placeholder used wherever the design shows an item icon. */
export function Thumb({ size = 64 }: { size?: number }) {
  return (
    <span className="fb-thumb" style={{ width: size, height: size }} aria-hidden="true">
      <Icon name="image" size={Math.round(size * 0.3)} />
    </span>
  );
}

/** Image placeholder. The file uses gray boxes with the Fanbyte mark where photography would go. */
export function Pic({ ratio = '16 / 9', size }: { ratio?: string; size?: number }) {
  return (
    <span className="fb-pic" style={{ aspectRatio: ratio, width: size }} aria-hidden="true">
      <Mark size={size ? Math.max(16, size * 0.3) : 44} />
    </span>
  );
}

/** A section with a chevron header that collapses its content (the file's Collapsed / Expanded component states). */
export function Collapsible({
  title,
  defaultOpen = true,
  as: Tag = 'h2',
  size = 'lg',
  children,
}: {
  title: ReactNode;
  defaultOpen?: boolean;
  as?: 'h2' | 'h3';
  size?: 'lg' | 'sm';
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <section className={`fb-collapsible fb-collapsible-${size}`} data-open={open}>
      <Tag className="fb-collapsible-head">
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          <span>{title}</span>
          <Icon name={open ? 'chevronUp' : 'chevronDown'} size={size === 'lg' ? 22 : 16} />
        </button>
      </Tag>
      <div className="fb-collapsible-body" id={id} inert={!open}>
        <div>{children}</div>
      </div>
    </section>
  );
}

export function PageTitle({ children }: { children: ReactNode }) {
  return <h1 className="fb-title">{children}</h1>;
}

/** Overlapping avatar circles and a comma-separated list of author links. */
export function Byline({ ids, nav, compact = false }: { ids: number[]; nav: Nav; compact?: boolean }) {
  return (
    <p className={`fb-byline${compact ? ' fb-byline-sm' : ''}`}>
      <span className="fb-avatars" aria-hidden="true">
        {ids.map((id) => <i key={id} />)}
      </span>
      {ids.map((id, i) => (
        <span key={id}>
          <button type="button" className="fb-link" onClick={() => nav.go({ name: 'author', id })}>{authors[id].name}</button>
          {i < ids.length - 1 && ', '}
        </span>
      ))}
    </p>
  );
}

/** Title, lede and byline beside an image: the file's list row for news, guides and author pages. */
export function ArticleRow({ article, nav }: { article: Article; nav: Nav }) {
  return (
    <li className="fb-article-row">
      <Pic size={160} ratio="16 / 9" />
      <div>
        <h3>
          <button type="button" className="fb-link" onClick={() => nav.go({ name: 'post', id: article.id })}>{article.title}</button>
        </h3>
        <p>{article.lede}</p>
        <Byline ids={article.authors} nav={nav} compact />
      </div>
    </li>
  );
}

/** A featured-content card: image, linked title and author. */
export function FeatureCard({ article, nav }: { article: Article; nav: Nav }) {
  return (
    <li className="fb-feature-card">
      <Pic />
      <button type="button" className="fb-link" onClick={() => nav.go({ name: 'post', id: article.id })}>{article.title}</button>
      <Byline ids={article.authors.slice(0, 1)} nav={nav} compact />
    </li>
  );
}

function pageWindow(current: number, total: number): (number | '…')[] {
  const wanted = new Set([1, total, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4, 5].forEach((n) => wanted.add(n));
  const pages = [...wanted].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  pages.forEach((n, i) => {
    if (i && n - pages[i - 1] > 1) out.push('…');
    out.push(n);
  });
  return out;
}

export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (page: number) => void }) {
  if (pages <= 1) return null;
  // A new page of results starts at the top of the screen, whichever list it belongs to.
  const turn = (to: number, from: Element) => {
    from.closest('.fb-scroll')?.scrollTo({ top: 0 });
    onPage(to);
  };
  return (
    <nav className="fb-pager" aria-label="Pagination">
      <button type="button" className="fb-page-arrow" disabled={page === 1} onClick={(e) => turn(page - 1, e.currentTarget)} aria-label="Previous page">
        <Icon name="chevronLeft" />
      </button>
      <ol>
        {pageWindow(page, pages).map((p, i) =>
          p === '…' ? (
            <li key={`gap${i}`} aria-hidden="true">…</li>
          ) : (
            <li key={p}>
              <button type="button" aria-current={p === page ? 'page' : undefined} onClick={(e) => turn(p, e.currentTarget)}>{p}</button>
            </li>
          ),
        )}
      </ol>
      <button type="button" className="fb-page-arrow" disabled={page === pages} onClick={(e) => turn(page + 1, e.currentTarget)} aria-label="Next page">
        <Icon name="chevronRight" />
      </button>
    </nav>
  );
}
