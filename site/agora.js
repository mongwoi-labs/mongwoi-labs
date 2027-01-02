// The static diagram is complete without JS or motion.
;(() => {
  const map = document.querySelector('[data-agora-map]');
  if (!map) return;
  const control = map.querySelector('[data-agora-motion]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let requested = !reduced.matches;
  let visible = true;
  function sync() {
    map.dataset.play = String(requested && visible && !document.hidden);
    control.textContent = requested ? 'Pause motion' : 'Play motion';
    control.hidden = reduced.matches;
  }
  control.addEventListener('click', () => { requested = !requested; sync(); });
  reduced.addEventListener('change', () => { requested = !reduced.matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(map);
  }
  sync();
})();
