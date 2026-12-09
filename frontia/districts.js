(() => {
  const links = Array.from(document.querySelectorAll('.frontia-nav a'));
  const sections = links.map(link => document.querySelector(link.hash));
  // Stop native image/link dragging without consuming taps, swipe gestures,
  // text editing, or the browser's built-in audio controls.
  document.getElementById('frontia-main').addEventListener('dragstart', event => {
    if (event.target.closest('img, a')) event.preventDefault();
  });

  function selectSection() {
    const hash = location.hash === '#novels' ? '#albums' : location.hash;
    const current = sections.find(section => '#' + section.id === hash) || sections[0];
    document.body.dataset.district = current.id;
    sections.forEach((section, index) => {
      section.hidden = section !== current;
      if (section === current) links[index].setAttribute('aria-current', 'location');
      else links[index].removeAttribute('aria-current');
    });
  }
  for (const [index, link] of links.entries()) {
    const hash = link.hash;
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (location.hash !== hash) history.pushState(null, '', hash);
      selectSection();
      sections[index].focus({preventScroll:true});
    });
  }
  window.addEventListener('popstate', selectSection);
  window.addEventListener('hashchange', selectSection);
  selectSection();
})();
