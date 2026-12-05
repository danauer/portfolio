import { useState } from 'react';
import {
  PAGE_SIZE,
  defaultFilters,
  itemTypes,
  jobs,
  optionLabels,
  patches,
  slots,
  type Filters,
  type Item,
  type OptionKey,
  type SortKey,
} from './data';
import type { Nav } from './nav';
import { Icon, PageTitle, Pager, Thumb } from './ui';

type SetFilters = (update: (f: Filters) => Filters) => void;

function Facet({
  title,
  all,
  selected,
  onChange,
}: {
  title: string;
  all: readonly string[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const everything = selected.length === all.length;
  const shown = expanded ? all : all.slice(0, 5);
  return (
    <fieldset className="fb-facet">
      <legend>{title}</legend>
      <button type="button" className="fb-link fb-facet-all" onClick={() => onChange(everything ? [] : [...all])}>
        <span className="fb-box" data-checked={everything} aria-hidden="true" />
        {everything ? 'Deselect All' : 'Select All'}
      </button>
      <ul>
        {shown.map((name) => (
          <li key={name}>
            <label>
              <input
                type="checkbox"
                checked={selected.includes(name)}
                onChange={(e) => onChange(e.target.checked ? all.filter((a) => a === name || selected.includes(a)) : selected.filter((s) => s !== name))}
              />
              {name}
            </label>
          </li>
        ))}
      </ul>
      <button type="button" className="fb-expand" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        <Icon name={expanded ? 'minus' : 'plus'} />
        {expanded ? 'Collapse' : 'Expand'}
        <Icon name={expanded ? 'minus' : 'plus'} />
      </button>
    </fieldset>
  );
}

/** The left column on the list page: result count, reset, and one facet card per filter. */
export function ItemsFilters({ filters, setFilters, count }: { filters: Filters; setFilters: SetFilters; count: number }) {
  const [open, setOpen] = useState(false);
  const set = (patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch, page: 1 }));
  const dirty = JSON.stringify({ ...filters, sort: 0, page: 0 }) !== JSON.stringify({ ...defaultFilters(), sort: 0, page: 0 });

  return (
    <div className="fb-filters">
      <h2 className="fb-side-title">Filter Results</h2>
      <div className="fb-filter-status">
        <button type="button" className="fb-reset" disabled={!dirty} onClick={() => setFilters((f) => ({ ...defaultFilters(), sort: f.sort }))}>
          <Icon name="refresh" /> Reset
        </button>
        <span aria-live="polite">{count} results total</span>
      </div>
      <button type="button" className="fb-btn fb-filter-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="sliders" /> {open ? 'Hide filters' : 'Show filters'}
      </button>
      <div className="fb-facets" data-open={open}>
        <fieldset className="fb-facet fb-options">
          <legend>Options</legend>
          <ul>
            {(Object.keys(optionLabels) as OptionKey[]).map((key) => (
              <li key={key}>
                <label>
                  <input type="checkbox" checked={filters.options[key]} onChange={(e) => set({ options: { ...filters.options, [key]: e.target.checked } })} />
                  {optionLabels[key]}
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
        <Facet title="Item Types" all={itemTypes} selected={filters.types} onChange={(types) => set({ types })} />
        <Facet title="Slots" all={slots} selected={filters.slots} onChange={(s) => set({ slots: s })} />
        <Facet title="Patches" all={patches} selected={filters.patches} onChange={(p) => set({ patches: p })} />
        <Facet title="Jobs" all={jobs} selected={filters.jobs} onChange={(j) => set({ jobs: j })} />
      </div>
    </div>
  );
}

const columns: { key: SortKey; label: string }[] = [
  { key: 'label', label: 'Items' },
  { key: 'ilvl', label: 'Item Lv.' },
  { key: 'elvl', label: 'Equip Lv.' },
];

export function ItemsMain({
  filters,
  setFilters,
  results,
  nav,
}: {
  filters: Filters;
  setFilters: SetFilters;
  results: Item[];
  nav: Nav;
}) {
  const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const page = Math.min(filters.page, pages);
  const rows = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const sortBy = (key: SortKey) =>
    setFilters((f) => ({ ...f, page: 1, sort: { key, dir: f.sort.key === key && f.sort.dir === 'asc' ? 'desc' : 'asc' } }));

  return (
    <>
      <PageTitle>Final Fantasy XIV Item Database</PageTitle>
      <div className="fb-card">
        <table className="fb-table">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} aria-sort={filters.sort.key === c.key ? (filters.sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                  <button type="button" onClick={() => sortBy(c.key)}>
                    {c.label}
                    <Icon name={filters.sort.key === c.key && filters.sort.dir === 'desc' ? 'chevronDown' : 'chevronUp'} size={14} />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody key={`${page}-${filters.sort.key}-${filters.sort.dir}-${results.length}`}>
            {rows.map((item) => (
              <tr key={item.id}>
                <td>
                  <div className="fb-cell">
                    <Thumb />
                    <span>
                      <button type="button" className="fb-link" onClick={() => nav.go({ name: 'item', id: item.id, tab: 'overview' })}>
                        {item.label}
                      </button>
                      <small>{item.type} · {item.slot} · Patch {item.patch}</small>
                    </span>
                  </div>
                </td>
                <td>{item.ilvl}</td>
                <td>{item.elvl}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <div className="fb-empty">
            <p>No items match these filters.</p>
            <button type="button" className="fb-btn" onClick={() => setFilters((f) => ({ ...defaultFilters(), sort: f.sort }))}>Reset filters</button>
          </div>
        )}
        {results.length > 0 && <Pager page={page} pages={pages} onPage={(p) => setFilters((f) => ({ ...f, page: p }))} />}
      </div>
    </>
  );
}
