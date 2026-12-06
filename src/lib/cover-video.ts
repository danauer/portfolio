// Playback for the <video class="cover-video"> elements that CoverVideo.astro renders.

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Plays from wherever the video left off, revealing it once frames are on screen. */
export function playCover(video: HTMLVideoElement) {
  if (reducedMotion()) return;
  video.muted = true;
  video.addEventListener('playing', () => video.setAttribute('data-playing', ''), { once: true });
  // Rejected when the browser blocks autoplay or playback is stopped before it starts; the image stays up.
  video.play().catch(() => {});
}

/** Plays each card's video while the card is on screen, so ones further down the page aren't downloaded or
    decoded until they're needed. */
export function playCoversInView() {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const video = entry.target as HTMLVideoElement;
      if (entry.isIntersecting) playCover(video);
      else video.pause();
    }
  });
  document.querySelectorAll<HTMLVideoElement>('.card .cover-video').forEach((video) => observer.observe(video));
}
