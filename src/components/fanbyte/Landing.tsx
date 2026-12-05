import { useRef, useState } from 'react';
import { articles, classGroups, games } from './data';
import { Hero } from './Hero';
import type { Nav } from './nav';
import { ArticleRow, Collapsible, FeatureCard, Icon, PageTitle, Pager, Pic } from './ui';

const featured = articles.filter((a) => a.kind !== 'Guide').slice(0, 4);
const picks = articles.slice(0, 3);
const guides = articles.filter((a) => a.kind === 'Guide');

/* ------------------------------------------------------------------ Home */

export function HomeSidebar({ nav }: { nav: Nav }) {
  return (
    <div className="fb-homeside">
      <h2 className="fb-side-title">Game Hubs</h2>
      <ul className="fb-hubs">
        {games.map((g, i) => (
          <li key={g}>
            <button type="button" disabled={i !== 0} title={i === 0 ? undefined : 'Not part of this prototype'} onClick={() => nav.go({ name: 'hub' })}>
              {g}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function GamesCarousel({ nav }: { nav: Nav }) {
  const track = useRef<HTMLUListElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: calm ? 'auto' : 'smooth' });
  };
  return (
    <div className="fb-card">
      <div className="fb-section-head">
        <h2>Games</h2>
        <div className="fb-arrows">
          <button type="button" onClick={() => scroll(-1)} aria-label="Scroll games left"><Icon name="chevronLeft" /></button>
          <button type="button" onClick={() => scroll(1)} aria-label="Scroll games right"><Icon name="chevronRight" /></button>
        </div>
      </div>
      <ul className="fb-games" ref={track}>
        {games.map((g, i) => (
          <li key={g}>
            <button type="button" disabled={i !== 0} title={i === 0 ? undefined : 'Not part of this prototype'} onClick={() => nav.go({ name: 'hub' })}>
              <Pic ratio="2 / 3" />
              <span>{g}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HomeMain({ nav }: { nav: Nav }) {
  const [lead, ...rest] = articles.slice(4, 8);
  return (
    <>
      <div className="fb-card">
        <Hero slides={featured} nav={nav} />
        <ul className="fb-feature-row">{picks.map((a) => <FeatureCard key={a.id} article={a} nav={nav} />)}</ul>
      </div>

      <GamesCarousel nav={nav} />

      <div className="fb-card">
        <Collapsible title="Popular Posts">
          <div className="fb-popular">
            <ul className="fb-feature-row fb-popular-lead"><FeatureCard article={lead} nav={nav} /></ul>
            <ul className="fb-popular-side">
              {rest.map((a) => (
                <li key={a.id}>
                  <Pic size={160} ratio="16 / 9" />
                  <div>
                    <button type="button" className="fb-link" onClick={() => nav.go({ name: 'post', id: a.id })}>{a.title}</button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Collapsible>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ Game hub */

const bundles = [
  { title: 'Getting Started', links: ['Beginner’s Guide', 'Job Overview', 'Gear Basics', 'Crafting 101', 'Gathering 101', 'Currencies', 'Dungeons', 'Trials'] },
  { title: 'Patch Hub', links: ['Overview', 'Important Changes', 'New Items', 'Job Changes', 'Crafting Changes', 'Maintenance', 'Known Issues'] },
];

export function HubMain({ nav }: { nav: Nav }) {
  const [all, setAll] = useState(false);
  return (
    <>
      <PageTitle>Final Fantasy XIV News &amp; Guides</PageTitle>

      {bundles.map((b) => (
        <section key={b.title} className="fb-card fb-bundle">
          <Pic size={160} ratio="16 / 9" />
          <div>
            <h2>{b.title}</h2>
            <ul>
              {b.links.map((label) => (
                <li key={label}>
                  <button type="button" className="fb-link" onClick={() => nav.search(label)}>{label}</button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <div className="fb-card">
        <Hero slides={featured} nav={nav} />
        <ul className="fb-feature-row">{picks.map((a) => <FeatureCard key={a.id} article={a} nav={nav} />)}</ul>
      </div>

      <div className="fb-card">
        <Collapsible title="Class Guides">
          {classGroups.map((group, gi) =>
            gi < 2 || all ? (
              <div key={group.label} className="fb-class-group">
                <h3>{group.label}</h3>
                <ul>
                  {group.jobs.map((job) => (
                    <li key={job}>
                      <button type="button" onClick={() => nav.search(job)}>
                        <span className="fb-job-glyph" aria-hidden="true">{job[0]}</span>
                        <span className="fb-link">{job}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null,
          )}
          <button type="button" className="fb-wide-btn" aria-expanded={all} onClick={() => setAll(!all)}>
            <Icon name={all ? 'chevronUp' : 'chevronDown'} /> {all ? 'Show fewer Class Guides' : 'Expand to see all Class Guides, including DPS'} <Icon name={all ? 'chevronUp' : 'chevronDown'} />
          </button>
        </Collapsible>
      </div>

      <div className="fb-card">
        <div className="fb-section-head"><h2>Latest Guides</h2></div>
        <ul className="fb-article-list">
          {guides.slice(0, 4).map((a) => <ArticleRow key={a.id} article={a} nav={nav} />)}
        </ul>
        <div className="fb-more">
          <button type="button" className="fb-btn" onClick={() => nav.go({ name: 'news' })}>More news and guides <Icon name="chevronRight" /></button>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ News */

const PER_PAGE = 8;

export function NewsMain({ nav }: { nav: Nav }) {
  const [page, setPage] = useState(1);
  const pages = Math.ceil(articles.length / PER_PAGE);
  const rows = articles.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  return (
    <>
      <PageTitle>Final Fantasy XIV News</PageTitle>
      <div className="fb-card">
        <Hero slides={featured} nav={nav} />
        <ul className="fb-feature-row">{picks.map((a) => <FeatureCard key={a.id} article={a} nav={nav} />)}</ul>
      </div>
      <div className="fb-card">
        <ul className="fb-article-list">
          {rows.map((a) => <ArticleRow key={a.id} article={a} nav={nav} />)}
        </ul>
        <Pager page={page} pages={pages} onPage={setPage} />
      </div>
    </>
  );
}
