import { useEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Collapsible, Icon, Thumb, useFb } from './ui';

/* ---------------------------------------------------------------- Gear set */

const gearRows = [
  { stats: { DMG: 126, INT: 358, DH: 201, CRT: 287 }, materia: ['Materia Name', 'Materia Name'] },
  { stats: { DMG: 118, INT: 341, DH: 188, CRT: 264 }, materia: ['Materia Name', 'Materia Name'] },
  { stats: { DMG: 0, INT: 322, DH: 176, CRT: 251 }, materia: ['Materia Name', 'Materia Name'] },
  { stats: { DMG: 0, INT: 305, DH: 169, CRT: 240 }, materia: ['Materia Name', 'Materia Name'] },
  { stats: { DMG: 0, INT: 288, DH: 160, CRT: 233 }, materia: ['Materia Name', 'Materia Name'] },
];

const statList: [string, string][] = [
  ['INT', '2,481'], ['VIT', '2,214'], ['DEF', '1,893'], ['DH', '1,203'], ['CRT', '1,684'], ['DET', '1,452'],
  ['SPS', '420'], ['GCD', '2.50'], ['Average Item Level', '645'], ['Critical Hit Multiplier', '1.52×'],
  ['Critical Hit Rate', '22.4%'], ['Damage (Expected)', '12,640'], ['Defense Mitigation', '21%'],
  ['Determination Multiplier', '1.08×'], ['Direct Hit Rate', '35.1%'], ['HP', '112,480'], ['INT Multiplier', '3.15×'],
  ['Spell Speed Multiplier', '1.00×'], ['Weapon DMG Multiplier', '1.74×'],
];

function GearRow({ row, defaultOpen }: { row: (typeof gearRows)[number]; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <li className="fb-gear-row" data-open={open}>
      <button type="button" className="fb-gear-head" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Thumb size={open ? 40 : 28} />
        <span className="fb-link">Game Item Label</span>
        {!open && (
          <span className="fb-sockets" aria-hidden="true">
            <i /><i />
          </span>
        )}
        <Icon name={open ? 'chevronUp' : 'chevronDown'} size={18} />
      </button>
      <div className="fb-gear-detail" inert={!open}>
        <div>
          <div className="fb-stat-chips">
            {Object.entries(row.stats)
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <span key={k}><b>{k}</b> +{v}</span>
              ))}
          </div>
          {row.materia.map((m, i) => (
            <div key={i} className="fb-materia-row">
              <i className="fb-socket" data-melded="true" />
              <span className="fb-link">{m}</span>
            </div>
          ))}
        </div>
      </div>
    </li>
  );
}

export function GearSet() {
  const [tab, setTab] = useState<'gear' | 'stats'>('gear');
  return (
    <div className="fb-module">
      <h3 className="fb-module-title">Name of Gear Set</h3>
      <div className="fb-seg" role="tablist" aria-label="Gear set view" data-tab={tab}>
        <i aria-hidden="true" />
        <button type="button" role="tab" aria-selected={tab === 'gear'} onClick={() => setTab('gear')}>Gear</button>
        <button type="button" role="tab" aria-selected={tab === 'stats'} onClick={() => setTab('stats')}>Stats</button>
      </div>
      {tab === 'gear' ? (
        <div className="fb-gear" key="gear">
          <Collapsible title="Gear" size="sm" as="h3">
            <ul className="fb-gear-list">
              {gearRows.map((row, i) => <GearRow key={i} row={row} defaultOpen={i === 0} />)}
            </ul>
          </Collapsible>
          {['Accessories', 'Food', 'Tinctures'].map((name) => (
            <Collapsible key={name} title={name} size="sm" as="h3" defaultOpen={false}>
              <ul className="fb-gear-list">
                {gearRows.slice(0, 2).map((row, i) => <GearRow key={i} row={row} defaultOpen={false} />)}
              </ul>
            </Collapsible>
          ))}
        </div>
      ) : (
        <div className="fb-gear fb-stats-tab" key="stats">
          <h3 className="fb-gear-subtitle">Stats</h3>
          <dl>
            {statList.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}

/* ----------------------------------------------------------- Skill rotation */

const columns = ['-3s', 'Pull', ...Array.from({ length: 14 }, (_, i) => String(i + 1))];
const buffs = [
  { name: 'Lance Charge', start: 3, end: 15 },
  { name: 'Battle Litany', start: 4, end: 11 },
  { name: 'Dragon Sight', start: 4, end: 12 },
  { name: 'Right Eye', start: 5, end: 11 },
];

function Chips() {
  return (
    <div className="fb-rot-chips">
      <span><b>Dragoon</b></span>
      <span><b>Lv</b> 90</span>
      <span><b>Patch</b> 6.4</span>
    </div>
  );
}

function RotationOverlay({ onClose, returnTo }: { onClose: () => void; returnTo: RefObject<HTMLButtonElement | null> }) {
  const [pinned, setPinned] = useState(1);
  const [hover, setHover] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const col = hover ?? pinned;

  // While open, the screen behind is inert so focus can't reach controls hidden under the dialog.
  // Focus goes back to the opening button on close, after the screen is live again.
  useEffect(() => {
    const screen = closeRef.current?.closest('.fb-viewport')?.querySelector('.fb-scroll');
    const opener = returnTo.current;
    screen?.setAttribute('inert', '');
    closeRef.current?.focus();
    return () => {
      screen?.removeAttribute('inert');
      opener?.focus();
    };
  }, [returnTo]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const colAt = (e: React.MouseEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return Math.max(0, Math.min(columns.length - 1, Math.floor(((e.clientX - box.left) / box.width) * columns.length)));
  };
  const active = buffs.filter((b) => b.start <= col && col <= b.end);

  return (
    <div className="fb-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="fb-overlay-card" role="dialog" aria-modal="true" aria-label="Skill rotation">
        <button ref={closeRef} type="button" className="fb-close" onClick={onClose} aria-label="Close rotation">
          <Icon name="close" size={18} />
        </button>
        <h3 className="fb-module-title">Name of Skill Rotation</h3>
        <Chips />
        <div
          className="fb-timeline"
          style={{ ['--cols' as string]: columns.length, ['--col' as string]: col }}
          onPointerMove={(e) => setHover(colAt(e))}
          onPointerLeave={() => setHover(null)}
          onClick={(e) => setPinned(colAt(e))}
        >
          <i className="fb-playhead" aria-hidden="true" />
          <div className="fb-tl-cols">
            {columns.map((c, i) => (
              <span key={c} data-active={i === col}>{c}</span>
            ))}
          </div>
          <div className="fb-tl-icons" aria-hidden="true">
            {columns.map((c) => <Thumb key={c} size={20} />)}
          </div>
          <div className="fb-tl-bars">
            {buffs.map((b, i) => (
              <div
                key={b.name}
                className="fb-bar"
                data-on={b.start <= col && col <= b.end}
                style={{ gridColumn: `${b.start + 1} / ${b.end + 2}`, ['--i' as string]: i }}
              >
                {b.name}
              </div>
            ))}
          </div>
        </div>
        <p className="fb-tl-readout" aria-live="polite">
          <b>{columns[col] === 'Pull' ? 'Pull' : columns[col]}</b>
          {active.length ? ` · ${active.map((b) => b.name).join(', ')} active` : ' · no buffs active'}
        </p>
      </div>
    </div>
  );
}

export function SkillRotation() {
  const { overlayRoot } = useFb();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = () => setOpen(false);
  return (
    <div className="fb-module">
      <Collapsible title="Name of Skill Rotation" size="sm" as="h3">
        <Chips />
        <div className="fb-rot-icons" aria-hidden="true">
          {Array.from({ length: 13 }, (_, i) => <Thumb key={i} size={28} />)}
        </div>
        <button ref={trigger} type="button" className="fb-wide-btn" onClick={() => setOpen(true)}>
          View Full Rotation
        </button>
      </Collapsible>
      {open && overlayRoot && createPortal(<RotationOverlay onClose={close} returnTo={trigger} />, overlayRoot)}
    </div>
  );
}
