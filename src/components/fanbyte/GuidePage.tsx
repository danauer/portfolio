import { useEffect, useState } from 'react';
import { type Article, type Item } from './data';
import { GearSet, SkillRotation } from './Modules';
import type { Nav } from './nav';
import { Byline, Collapsible, Icon, PageTitle } from './ui';

/** Scroll the prototype's own scroll area, not the page around it. */
export function jumpTo(id: string) {
  const target = document.getElementById(id);
  const scroller = target?.closest<HTMLElement>('.fb-scroll');
  if (!target || !scroller) return;
  const top = target.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 16;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  scroller.scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
}

export const outline = [
  { id: 'fb-start', label: 'Getting Started', level: 2 },
  { id: 'fb-gear-set', label: 'Gear Set', level: 2 },
  { id: 'fb-rotation', label: 'Skill Rotation', level: 2 },
  { id: 'fb-table', label: 'Reference Table', level: 2 },
  { id: 'fb-h3', label: 'Getting Started', level: 3 },
] as const;

const toc = [
  { label: 'Basics', tone: 'teal', entries: [['Getting started', 'fb-start'], ['Gear set', 'fb-gear-set']] },
  { label: 'Combat', tone: 'yellow', entries: [['Skill rotation', 'fb-rotation'], ['Reference table', 'fb-table']] },
] as const;

/** Sidebar outline for long articles. The current section follows the scroll position. */
export function OnThisPage() {
  const [active, setActive] = useState<string>(outline[0].id);
  useEffect(() => {
    const scroller = document.querySelector<HTMLElement>('.fb-scroll');
    if (!scroller) return;
    const update = () => {
      const top = scroller.getBoundingClientRect().top;
      let current: string = outline[0].id;
      for (const o of outline) {
        const el = document.getElementById(o.id);
        if (el && el.getBoundingClientRect().top - top < 120) current = o.id;
      }
      setActive(current);
    };
    update();
    scroller.addEventListener('scroll', update, { passive: true });
    return () => scroller.removeEventListener('scroll', update);
  }, []);
  return (
    <nav className="fb-otp" aria-label="On this page">
      <h2 className="fb-side-title">On This Page</h2>
      <ul>
        {outline.map((o) => (
          <li key={o.id} data-level={o.level}>
            <button type="button" aria-current={active === o.id ? 'location' : undefined} onClick={() => jumpTo(o.id)}>
              H{o.level} {o.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The Lodestone tooltip: hover or focus the link to open it. */
function DutyLink() {
  const [open, setOpen] = useState(false);
  return (
    <span
      className="fb-duty"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      <a href="#sastasha" className="fb-link" onClick={(e) => e.preventDefault()} aria-describedby={open ? 'fb-duty-tip' : undefined}>
        Sastasha <Icon name="info" size={14} />
      </a>
      {open && (
        <span className="fb-tooltip" id="fb-duty-tip" role="tooltip">
          <span className="fb-tooltip-banner" aria-hidden="true">The Lodestone</span>
          <span className="fb-tooltip-body">
            <strong>Sastasha</strong>
            <em>Lv. 15 · Dungeons</em>
            <span className="fb-tooltip-btn">View Duty Details</span>
            <b>Information</b>
            <span>Time Limit: 90m</span>
            <b>Requirements</b>
            <span>1-4 Players (1 Tank, 1 Healer, 2 DPS)<br />Class: Disciples of War or Magic<br />Level: 15 (Sync from 18)</span>
          </span>
          <small>Service provided by Final Fantasy XIV, The Lodestone © Square Enix</small>
        </span>
      )}
    </span>
  );
}

const tableRows = Array.from({ length: 11 }, (_, i) => i);

function DataTable() {
  const [expanded, setExpanded] = useState(false);
  const rows = expanded ? tableRows : tableRows.slice(0, 5);
  return (
    <div className="fb-datatable" data-expanded={expanded}>
      <div className="fb-datatable-scroll" tabIndex={0} role="region" aria-label="Reference table">
        <table>
          <thead>
            <tr>
              <th scope="col">Header</th>
              {Array.from({ length: 6 }, (_, i) => <th key={i} scope="col">Header</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r}>
                <th scope="row">Header</th>
                {Array.from({ length: 6 }, (_, i) => <td key={i}>Content</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" className="fb-btn fb-expand-table" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        <Icon name="expand" /> {expanded ? 'Collapse Table' : 'Expand Table'}
      </button>
    </div>
  );
}

/** One article layout for every guide and post: byline, table of contents, sections, and the modules. */
function ArticleView({
  heading,
  lede,
  bullets,
  trail,
  authorIds,
  nav,
}: {
  heading: string;
  lede: string;
  bullets: string[];
  trail: string;
  authorIds: number[];
  nav: Nav;
}) {
  return (
    <>
      <PageTitle>{heading}</PageTitle>
      <article className="fb-card fb-article">
        <nav className="fb-article-crumbs" aria-label="Breadcrumb">
          <button type="button" className="fb-link" onClick={() => nav.go({ name: 'hub' })}>FFXIV</button>
          <Icon name="chevronRight" size={12} />
          <button type="button" className="fb-link" onClick={() => nav.go({ name: 'news' })}>{trail}</button>
        </nav>
        <p className="fb-dates"><span>Published 12/31/2023 9:00AM</span><span>Updated 12/31/2023 9:00AM</span></p>
        <Byline ids={authorIds} nav={nav} />

        <p className="fb-lede">{lede}</p>

        <Collapsible title="Visual Table of Contents Title" size="sm" as="h2">
          {toc.map((group) => (
            <fieldset key={group.label} className="fb-toc-group">
              <legend>{group.label}</legend>
              {group.entries.map(([label, id]) => (
                <button key={id} type="button" className="fb-toc-chip" data-tone={group.tone} onClick={() => jumpTo(id)}>
                  <i aria-hidden="true" />
                  {label}
                </button>
              ))}
            </fieldset>
          ))}
        </Collapsible>

        <h2 id="fb-start" className="fb-h2">[H2] Getting Started</h2>
        <p>
          Everyone has to start somewhere. If you’ve cleared <DutyLink /> before, chances are you already know how this stuff works and what
          to expect. If you’re new, these should help you figure out some of the verbiage and goals you’ll be working towards.
        </p>
        <ul className="fb-bullets">
          {bullets.map((b) => <li key={b}>{b}</li>)}
        </ul>

        <h2 id="fb-gear-set" className="fb-h2">[H2] Gear Set</h2>
        <GearSet />

        <h2 id="fb-rotation" className="fb-h2">[H2] Skill Rotation</h2>
        <SkillRotation />

        <h2 id="fb-table" className="fb-h2">[H2] Reference Table</h2>
        <DataTable />

        <h3 id="fb-h3" className="fb-h3">[H3] Getting Started</h3>
        <blockquote className="fb-quote">
          <p>Everyone has to start somewhere. If you’re new, these should help you figure out some of the verbiage and goals you’ll be working towards.</p>
        </blockquote>
      </article>
    </>
  );
}

/** The Guide tab on an item page. */
export function GuideMain({ item, nav }: { item: Item; nav: Nav }) {
  return (
    <ArticleView
      heading={`[${item.type.toUpperCase()}] Guide`}
      lede={`Everything about ${item.label} in one place: where it drops, how to meld it, and which rotation it pairs with. Use the table of contents below to jump to the section you’re looking for.`}
      bullets={['How to unlock, equip and save gear sets', `How vendor trades work for ${item.type.toLowerCase()}`, 'Which materia to meld first', `Here’s where ${item.label} drops`]}
      trail="Guides"
      authorIds={[0, 1, 2]}
      nav={nav}
    />
  );
}

/** A news, guide or feature post. */
export function PostMain({ article, nav }: { article: Article; nav: Nav }) {
  return (
    <ArticleView
      heading={article.title}
      lede={`${article.title}: what it is, how it works, and what to do next. Use the table of contents below to jump to the section you’re looking for.`}
      bullets={['How to unlock, equip and save gear sets', 'How vendor trades work', 'Which materia to meld first', 'What changes at the next patch']}
      trail={article.kind === 'Guide' ? 'Guides' : article.kind === 'News' ? 'News' : 'Features'}
      authorIds={article.authors}
      nav={nav}
    />
  );
}
