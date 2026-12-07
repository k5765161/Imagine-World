(() => {
  const links = Array.from(document.querySelectorAll('.frontia-nav a'));
  const sections = links.map(link => document.querySelector(link.hash));

  function selectSection() {
    const current = sections.find(section => '#' + section.id === location.hash) || sections[0];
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
