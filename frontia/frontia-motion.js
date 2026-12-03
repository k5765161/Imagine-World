(() => {
  if (!('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Leaving content visible by default keeps anchor navigation and no-JS reads intact.
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('frontia-arrived');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -7% 0px', threshold: 0.12 });

  document.querySelectorAll('[data-frontia-reveal]').forEach(element => observer.observe(element));
})();
