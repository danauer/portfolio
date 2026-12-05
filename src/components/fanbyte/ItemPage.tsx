import { useState } from 'react';
import { itemDetail, type Item } from './data';
import { GuideMain } from './GuidePage';
import type { Nav, Tab } from './nav';
import { Collapsible, Icon, PageTitle, Thumb } from './ui';

const tabs: { id: Tab; label: string; icon: 'grid' | 'book' | 'store' | 'sliders' }[] = [
  { id: 'overview', label: 'Overview', icon: 'grid' },
  { id: 'guide', label: 'Guide', icon: 'book' },
  { id: 'vendors', label: 'Vendors', icon: 'store' },
  { id: 'mods', label: 'Mods', icon: 'sliders' },
];

/** The left column on an item page: breadcrumb, the Overview / Guide / Vendors / Mods switcher, related links. */
export function ItemSidebar({ item, tab, nav }: { item: Item; tab: Tab; nav: Nav }) {
  const related: { label: string; run: () => void }[] = [
    { label: `All ${item.type}`, run: () => nav.browse({ types: [item.type] }) },
    { label: `Patch ${item.patch} items`, run: () => nav.browse({ patches: [item.patch] }) },
    { label: `${item.slot} slot`, run: () => nav.browse({ slots: [item.slot] }) },
    { label: `${item.jobs[0]} gear`, run: () => nav.browse({ jobs: [item.jobs[0]] }) },
    { label: `HQ ${item.type}`, run: () => nav.browse({ types: [item.type], options: { latest: false, hq: true, glamour: false, armoire: false } }) },
  ];
  const similar = [
    { label: item.type, run: () => nav.browse({ types: [item.type] }) },
    { label: item.slot, run: () => nav.browse({ slots: [item.slot] }) },
    { label: `Patch ${item.patch}`, run: () => nav.browse({ patches: [item.patch] }) },
    { label: item.jobs[0], run: () => nav.browse({ jobs: [item.jobs[0]] }) },
  ];
  return (
    <div className="fb-itemside">
      <nav className="fb-crumbs" aria-label="Breadcrumb">
        <button type="button" className="fb-link" aria-label="Item database" onClick={() => nav.go({ name: 'items' })}><Icon name="home" /></button>
        <Icon name="chevronRight" size={12} />
        <button type="button" className="fb-link" onClick={() => nav.browse({ types: [item.type] })}>{item.type}</button>
        <Icon name="chevronRight" size={12} />
        <span aria-current="page">{item.label}</span>
      </nav>

      <h2 className="fb-side-title">Item Details</h2>
      <div className="fb-tabs" role="tablist" aria-label="Item sections">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={t.id === tab} onClick={() => nav.go({ name: 'item', id: item.id, tab: t.id })}>
            <span><Icon name={t.icon} size={20} /></span>
            {t.label}
          </button>
        ))}
      </div>

      <h2 className="fb-side-title">Related Items</h2>
      <ul className="fb-related">
        {related.map((r) => (
          <li key={r.label}><button type="button" className="fb-link" onClick={r.run}>{r.label}</button></li>
        ))}
      </ul>

      <h2 className="fb-side-title">Similar Items</h2>
      <ul className="fb-chips">
        {similar.map((s) => (
          <li key={s.label}><button type="button" onClick={s.run}>{s.label}</button></li>
        ))}
      </ul>
    </div>
  );
}

function Materia({ count }: { count: number }) {
  const [melded, setMelded] = useState<boolean[]>(() => Array(count).fill(false));
  return (
    <div className="fb-materia">
      {melded.map((on, i) => (
        <button
          key={i}
          type="button"
          className="fb-socket"
          data-melded={on}
          aria-pressed={on}
          aria-label={`Materia slot ${i + 1}, ${on ? 'melded' : 'empty'}`}
          onClick={() => setMelded(melded.map((m, j) => (j === i ? !m : m)))}
        />
      ))}
    </div>
  );
}

function Overview({ item, nav }: { item: Item; nav: Nav }) {
  const d = itemDetail(item);
  const open = (id: number) => nav.go({ name: 'item', id, tab: 'overview' });
  return (
    <>
      <PageTitle>[{item.type.toUpperCase()}] Overview</PageTitle>
      <div className="fb-card fb-stats">
        {d.cards.map((c) => (
          <div key={c.label} className="fb-stat">
            <strong>{c.value}</strong>
            <span>{c.label}</span>
          </div>
        ))}
      </div>

      <div className="fb-card">
        <Collapsible title="Materia">
          <Materia count={2} />
        </Collapsible>
      </div>
      <div className="fb-card">
        <Collapsible title="Bonuses">
          <dl className="fb-rows">
            {d.bonuses.map(([name, value]) => (
              <div key={name}><dt>{name}</dt><dd>+{value}</dd></div>
            ))}
          </dl>
        </Collapsible>
      </div>
      <div className="fb-card">
        <Collapsible title="Acquired From">
          <ul className="fb-source-list">
            {d.acquiredFrom.map((src, i) => (
              <li key={i}>
                <Thumb />
                <button type="button" className="fb-link" onClick={() => open(src.id)}>{src.label}</button>
              </li>
            ))}
          </ul>
        </Collapsible>
      </div>
      <div className="fb-card">
        <Collapsible title="Obtained From">
          <ul className="fb-source-list">
            {d.obtainedFrom.map((src, i) => (
              <li key={i}>
                <Thumb />
                <button type="button" className="fb-link" onClick={() => open(src.item.id)}>{src.item.label}</button>
                <div className="fb-vendor">
                  <Thumb size={32} />
                  <span>
                    <a href="#vendor" className="fb-link" onClick={(e) => e.preventDefault()}>{src.vendor}</a>
                    <small>{src.location}<br />X: {src.x} Y: {src.y}</small>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </Collapsible>
      </div>
      <div className="fb-card">
        <Collapsible title="Crafting & Repairs">
          <dl className="fb-rows">
            {d.crafting.map(([name, value]) => (
              <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </Collapsible>
      </div>
      <div className="fb-card">
        <Collapsible title="Attributes">
          <dl className="fb-rows">
            {d.attributes.map(([name, value]) => (
              <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </Collapsible>
      </div>
    </>
  );
}

export function ItemMain({ item, tab, nav }: { item: Item; tab: Tab; nav: Nav }) {
  if (tab === 'overview') return <Overview item={item} nav={nav} />;
  if (tab === 'guide') return <GuideMain item={item} nav={nav} />;
  return (
    <>
      <PageTitle>[{item.type.toUpperCase()}] {tab === 'vendors' ? 'Vendors' : 'Mods'}</PageTitle>
      <div className="fb-card fb-empty">
        <p>This tab isn’t part of the prototype. The Overview and Guide tabs are.</p>
        <button type="button" className="fb-btn" onClick={() => nav.go({ name: 'item', id: item.id, tab: 'overview' })}>Back to Overview</button>
      </div>
    </>
  );
}
