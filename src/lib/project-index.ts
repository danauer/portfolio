// Moving into and around the UX project index (components/ProjectIndex.astro), the column of projects beside each UX
// project. Loaded by that column and by the UX page, so it's listening before either one is left.
//
// - Arriving at a project from anywhere else, the column's clients and projects fade in one after another, top to
//   bottom (the animation is in ProjectIndex.astro). The order counts only what's in sight, since the column opens
//   scrolled to the current project.
// - From project to project, the column stays exactly as it was (scroll included) and only its marker moves, gliding
//   from the old project to the new one, while the page beside it rises in.
//
// The column scrolls on its own, but a view transition's snapshots aren't clipped by it, so the marker is only named
// for the transition when it can be seen. The transition's animations are in global.css, since they run on the page
// root and must outlast the swap from one page's styles to the next.

const INDEX = '[data-project-index]';
const MARKER = 'project-index-marker';
/** The fades at the column's ends, when it's scrolled (ProjectIndex.astro). */
const FADE = 32;

/** The column, if this page has one and it's showing (it steps aside on narrow screens). */
function shownIndex() {
  const index = document.querySelector<HTMLElement>(INDEX);
  return index && index.getClientRects().length ? index : null;
}

/** Whether an element sits wholly in sight in the column, clear of the fades at its ends. */
function inSight(index: HTMLElement) {
  const box = index.getBoundingClientRect();
  const top = box.top + (index.scrollTop > 0 ? FADE : 0);
  const bottom = box.bottom - (index.scrollTop + index.clientHeight < index.scrollHeight - 1 ? FADE : 0);
  return (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.height > 0 && r.top >= top - 0.5 && r.bottom <= bottom + 0.5;
  };
}

/** Names the marker for the transition, if it can be seen. */
function nameMarker(index: HTMLElement, on: boolean) {
  const mark = index.querySelector<HTMLElement>('.marker');
  if (mark) mark.style.viewTransitionName = on && inSight(index)(mark) ? MARKER : '';
}

/** Numbers the clients and projects showing in the column (even partly, in its fades) for the fade in, top to bottom,
    so the first to appear is the top one in sight. The markup numbers them all from the top of the list, which suits
    the column unscrolled. */
function order(index: HTMLElement) {
  const box = index.getBoundingClientRect();
  let n = 0;
  for (const el of index.querySelectorAll<HTMLElement>('[data-seq]')) {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--i', String(r.bottom > box.top && r.top < box.bottom ? n++ : 0));
  }
}

/** Brings the current project into view in the column: centred when arriving, otherwise only as far as needed. */
function reveal(index: HTMLElement, centre: boolean) {
  const current = index.querySelector('a[aria-current="page"]');
  if (!current || index.scrollHeight <= index.clientHeight) return;
  const box = index.getBoundingClientRect();
  const item = current.getBoundingClientRect();
  if (centre) index.scrollTop += item.top - box.top - (box.height - item.height) / 2;
  else if (item.top < box.top) index.scrollTop -= box.top - item.top;
  else if (item.bottom > box.bottom) index.scrollTop += item.bottom - box.bottom;
}

// What the current navigation goes between, worked out once the next page has loaded but before the old one's snapshot.
let from = false;
let to = false;
let scroll: number | null = null;
let arrived = false;

document.addEventListener('astro:before-preparation', (event) => {
  const load = event.loader;
  event.loader = async () => {
    await load();
    const index = shownIndex();
    from = !!index;
    to = !!event.newDocument?.querySelector(INDEX);
    scroll = index ? index.scrollTop : null;
    if (index) nameMarker(index, to);
  };
});

document.addEventListener('astro:before-swap', (event) => {
  const doc = event.newDocument;
  // Between projects the new column takes the old one's place as it was, so it doesn't fade in again.
  if (from && to) doc.querySelector(INDEX)?.setAttribute('data-still', '');
  // Into or out of a project, the old page clears out quickly rather than lingering under the new one (global.css).
  if (from !== to) {
    doc.documentElement.dataset.handoff = '';
    event.viewTransition?.finished.finally(() => delete document.documentElement.dataset.handoff);
  }
});

document.addEventListener('astro:after-swap', () => {
  const index = shownIndex();
  arrived = !!index;
  if (!index) return;
  // Between projects the column keeps its place; arriving from elsewhere, it opens on the current project.
  if (from && scroll !== null) index.scrollTop = scroll;
  reveal(index, !from);
  if (from) nameMarker(index, true);
  else order(index);
});

// A project opened directly, rather than through the router: the fade has started by now, so once the column has
// opened on the current project, it starts again in the order of what's in sight.
document.addEventListener('astro:page-load', () => {
  const index = shownIndex();
  if (index && !arrived) {
    reveal(index, true);
    order(index);
    for (const a of index.getAnimations({ subtree: true })) {
      if (a instanceof CSSAnimation && a.animationName.startsWith('index-in')) {
        a.cancel();
        a.play();
      }
    }
  }
  arrived = false;
});

// A module, so its names stay its own.
export {};
