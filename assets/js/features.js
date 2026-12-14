// Native scrolling remains usable without this optional mobile reveal enhancement.
(() => {
  const story = document.querySelector('.feature-story');
  if (!story || !('IntersectionObserver' in window)) return;
  const motion = window.matchMedia('(max-width: 767px) and (prefers-reduced-motion: no-preference)');
  let observer;
  function update() {
    observer?.disconnect();
    story.classList.remove('feature-motion');
    if (!motion.matches) return;
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }, { threshold: .08 });
    for (const card of story.querySelectorAll('[data-feature]')) observer.observe(card);
    story.classList.add('feature-motion');
  }
  motion.addEventListener('change', update);
  update();
})();
