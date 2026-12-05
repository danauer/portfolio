import { useState } from 'react';
import type { CalendarMode, Nav } from './nav';
import { Icon } from './ui';

/* A fixed "today" keeps the demo stable: Thursday, May 11, 2023, the day the Figma file's calendar is set to. */
const DAY = 86400000;
const utc = (y: number, m: number, d: number) => Math.floor(Date.UTC(y, m, d) / DAY);
const parts = (n: number) => {
  const d = new Date(n * DAY);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate() };
};
const TODAY = utc(2023, 4, 11);
const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const MONTH_NAMES = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
const weekday = (n: number) => (n + 3) % 7; // day 0 (1970-01-01) was a Thursday; Monday = 0

function range(mode: CalendarMode, anchor: number): [number, number] {
  if (mode === 'day') return [anchor, anchor];
  if (mode === 'week') {
    const start = anchor - weekday(anchor);
    return [start, start + 6];
  }
  const { y, m } = parts(anchor);
  return [utc(y, m, 1), utc(y, m + 1, 1) - 1];
}

function shift(mode: CalendarMode, anchor: number, dir: 1 | -1): number {
  if (mode === 'day') return anchor + dir;
  if (mode === 'week') return anchor + dir * 7;
  const { y, m, d } = parts(anchor);
  const days = utc(y, m + dir + 1, 1) - utc(y, m + dir, 1);
  return utc(y, m + dir, Math.min(d, days));
}

function title(mode: CalendarMode, start: number, end: number) {
  const a = parts(start);
  const b = parts(end);
  if (mode === 'month') return MONTH_NAMES[a.m];
  if (mode === 'day') return `${WEEKDAYS[weekday(start)]}, ${MONTHS[a.m]} ${a.d}`;
  return a.m === b.m ? `${MONTHS[a.m]} ${a.d}-${b.d}` : `${MONTHS[a.m]} ${a.d} – ${MONTHS[b.m]} ${b.d}`;
}

type Lane = 'daily' | 'weekly' | 'recurring' | 'special';
const lanes: { id: Lane; label: string; color: string }[] = [
  { id: 'daily', label: 'Dailies', color: '#c984c4' },
  { id: 'weekly', label: 'Weeklies', color: '#84d4be' },
  { id: 'recurring', label: 'Recurring Events', color: '#ffbb6a' },
  { id: 'special', label: 'Special Events', color: '#8ca8df' },
];

interface Bar { title: string; start: number; end: number }
// Weekly tasks reset on different weekdays (0 = Monday), so their bars stagger like the file's.
const weeklyTasks = [
  { title: 'Weekly Task 1', reset: 1 },
  { title: 'Weekly Task 2', reset: 3 },
  { title: 'Weekly Task 3', reset: 0 },
];
const recurring: Bar[] = [
  { title: 'Recurring Event 1', start: utc(2023, 3, 20), end: utc(2023, 5, 8) },
  { title: 'Recurring Event 2', start: utc(2023, 4, 22), end: utc(2023, 5, 14) },
];
const special: Bar[] = [
  { title: 'Special Event 1', start: utc(2023, 3, 28), end: utc(2023, 4, 25) },
  { title: 'Special Event 2', start: utc(2023, 4, 24), end: utc(2023, 5, 20) },
];

function weeklyBars(task: (typeof weeklyTasks)[number], from: number, to: number): Bar[] {
  let s = from - ((weekday(from) - task.reset + 7) % 7); // the reset on or before the first visible day
  const out: Bar[] = [];
  for (; s <= to; s += 7) out.push({ title: task.title, start: s, end: s + 6 });
  return out;
}

// Dailies already ticked off before "today": a spread that looks lived-in rather than all-or-nothing.
const initiallyDone = () => {
  const done = new Set<number>();
  for (let n = utc(2023, 3, 1); n < TODAY; n++) if (n % 5 !== 0 && n % 7 !== 1) done.add(n);
  return done;
};

export function CalendarSidebar() {
  return (
    <div className="fb-cal-info">
      <h2>FFXIV Calendar</h2>
      <p>
        Dailies, weeklies, recurring and special events in one timeline. Switch between day, week and month, tick off today’s dailies as
        you finish them, and use Events to choose which lanes to show.
      </p>
    </div>
  );
}

export function CalendarMain({ mode, nav }: { mode: CalendarMode; nav: Nav }) {
  const [anchor, setAnchor] = useState(TODAY);
  const [done, setDone] = useState(initiallyDone);
  const [shown, setShown] = useState<Record<Lane, boolean>>({ daily: true, weekly: true, recurring: true, special: true });
  const [menu, setMenu] = useState(false);

  const [start, end] = range(mode, anchor);
  const days = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  const cols = days.length;
  const col = (n: number) => Math.min(Math.max(n - start, 0), cols - 1) + 1;
  const visible = (b: Bar) => b.end >= start && b.start <= end;
  const toggle = (n: number) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });

  const bar = (b: Bar, lane: Lane, key: string, row = 0) => (
    <div
      key={key}
      className="fb-cal-bar"
      data-lane={lane}
      data-past={b.end < TODAY}
      style={{ gridColumn: `${col(b.start)} / ${col(b.end) + 1}`, ['--i' as string]: row }}
      title={b.title}
    >
      <span>{b.title}</span>
    </div>
  );

  return (
    <div className="fb-cal" data-mode={mode}>
      <div className="fb-cal-toolbar">
        <div className="fb-menu-wrap" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setMenu(false)}>
          <button type="button" className="fb-btn" aria-expanded={menu} aria-haspopup="true" onClick={() => setMenu(!menu)}>
            <Icon name="check" /> Events <Icon name="chevronDown" />
          </button>
          {menu && (
            <fieldset className="fb-menu fb-cal-filter">
              <legend className="fb-sr">Show event types</legend>
              {lanes.map((l) => (
                <label key={l.id}>
                  <input type="checkbox" checked={shown[l.id]} onChange={(e) => setShown({ ...shown, [l.id]: e.target.checked })} />
                  <i style={{ background: l.color }} aria-hidden="true" /> {l.label}
                </label>
              ))}
            </fieldset>
          )}
        </div>

        <div className="fb-seg fb-cal-modes" role="radiogroup" aria-label="Calendar view" data-tab={mode}>
          <i aria-hidden="true" />
          {(['day', 'week', 'month'] as const).map((m) => (
            <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => nav.go({ name: 'calendar', mode: m })}>
              {m[0].toUpperCase() + m.slice(1)}
            </button>
          ))}
        </div>

        <button type="button" className="fb-btn" onClick={() => setAnchor(TODAY)} disabled={TODAY >= start && TODAY <= end}>Today</button>
      </div>

      <div className="fb-cal-head">
        <h1 aria-live="polite">{title(mode, start, end)}</h1>
        <div className="fb-arrows">
          <button type="button" onClick={() => setAnchor(shift(mode, anchor, -1))} aria-label={`Previous ${mode}`}><Icon name="chevronLeft" /></button>
          <button type="button" onClick={() => setAnchor(shift(mode, anchor, 1))} aria-label={`Next ${mode}`}><Icon name="chevronRight" /></button>
        </div>
      </div>

      <div className="fb-cal-scroll">
        <div className="fb-cal-grid" style={{ ['--cols' as string]: cols }}>
          <div className="fb-cal-row fb-cal-days">
            {days.map((n, idx) => (
              <div key={n} data-today={n === TODAY} style={{ ['--i' as string]: idx }}>
                <b>{parts(n).d}</b>
                <small>{WEEKDAYS[weekday(n)]}</small>
              </div>
            ))}
          </div>

          {shown.daily && (
            <section>
              <h2 className="fb-cal-lane" style={{ ['--lane' as string]: lanes[0].color, ['--lane-i' as string]: 0 }}>Dailies</h2>
              <div className="fb-cal-row">
                {days.map((n, idx) => {
                  const state = done.has(n) ? 'done' : n < TODAY ? 'missed' : n === TODAY ? 'today' : 'upcoming';
                  const canTick = n <= TODAY;
                  return (
                    <button
                      key={n}
                      type="button"
                      className="fb-cal-daily"
                      style={{ ['--i' as string]: idx }}
                      data-state={state}
                      disabled={!canTick}
                      aria-pressed={canTick ? done.has(n) : undefined}
                      aria-label={`Daily quests, ${MONTHS[parts(n).m]} ${parts(n).d}${canTick ? (done.has(n) ? ', done' : ', not done') : ''}`}
                      onClick={() => toggle(n)}
                    >
                      <span>Daily Quests</span>
                      {done.has(n) && <Icon name="check" size={14} />}
                      {n === TODAY && !done.has(n) && <em aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {shown.weekly && (
            <section>
              <h2 className="fb-cal-lane" style={{ ['--lane' as string]: lanes[1].color, ['--lane-i' as string]: 1 }}>Weeklies</h2>
              {weeklyTasks.map((t, row) => (
                <div key={t.title} className="fb-cal-row">
                  {weeklyBars(t, start, end).filter(visible).map((b) => bar(b, 'weekly', `${t.title}${b.start}`, row + 2))}
                </div>
              ))}
            </section>
          )}

          {shown.recurring && (
            <section>
              <h2 className="fb-cal-lane" style={{ ['--lane' as string]: lanes[2].color, ['--lane-i' as string]: 2 }}>Recurring Events</h2>
              {recurring.filter(visible).map((b, row) => (
                <div key={b.title} className="fb-cal-row">{bar(b, 'recurring', b.title, row + 5)}</div>
              ))}
            </section>
          )}

          {shown.special && (
            <section>
              <h2 className="fb-cal-lane" style={{ ['--lane' as string]: lanes[3].color, ['--lane-i' as string]: 3 }}>Special Events</h2>
              {special.filter(visible).map((b, row) => (
                <div key={b.title} className="fb-cal-row">{bar(b, 'special', b.title, row + 7)}</div>
              ))}
            </section>
          )}

          {TODAY >= start && TODAY <= end && <i className="fb-cal-now" style={{ left: `${((TODAY - start) / cols) * 100}%` }} aria-hidden="true" />}
        </div>
      </div>
    </div>
  );
}
