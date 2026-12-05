import { useState } from 'react';
import type { Article } from './data';
import type { Nav } from './nav';
import { Pic } from './ui';

/** The file's featured-content hero: a large image, a caption box, and one progress segment per slide.
    It advances itself; hovering or focusing it pauses, and a segment jumps straight to its slide. */
export function Hero({ slides, nav }: { slides: Article[]; nav: Nav }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const slide = slides[i];
  const next = () => setI((n) => (n + 1) % slides.length);

  return (
    <div
      className="fb-hero"
      role="group"
      aria-roledescription="carousel"
      aria-label="Featured content"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <button key={`media-${slide.id}`} type="button" className="fb-hero-media" tabIndex={-1} aria-hidden="true" onClick={() => nav.go({ name: 'post', id: slide.id })}>
        <Pic ratio="2 / 1" />
      </button>
      <div className="fb-hero-caption" key={`caption-${slide.id}`} aria-live="polite">
        <h2>
          <button type="button" onClick={() => nav.go({ name: 'post', id: slide.id })}>{slide.title}</button>
        </h2>
        <p>{slide.lede}</p>
      </div>
      <ol className="fb-hero-steps">
        {slides.map((s, idx) => (
          <li key={s.id}>
            <button type="button" aria-label={`Show featured item ${idx + 1} of ${slides.length}`} aria-current={idx === i} onClick={() => setI(idx)}>
              <i
                className="fb-step-fill"
                data-state={idx < i ? 'done' : idx === i ? 'active' : 'todo'}
                style={{ animationPlayState: paused ? 'paused' : 'running' }}
                onAnimationEnd={idx === i ? next : undefined}
              />
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
