/** Marks each [data-reveal] element the first time it scrolls into view; the page's CSS animates it in. */
export function revealInView() {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute('data-revealed', '');
        observer.unobserve(entry.target);
      }
    },
    // A little way up from the bottom edge, so the movement happens where it can be seen.
    { rootMargin: '0px 0px -8% 0px' },
  );
  document.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element));
}
