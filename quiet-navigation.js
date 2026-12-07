(() => {
  const safeProtocols = new Set(['https:', 'http:']);
  function makeQuiet(link) {
    if (!link.hasAttribute('href') || link.hasAttribute('download')) return;
    const raw = link.getAttribute('href');
    let url;
    try { url = new URL(raw, document.baseURI); } catch { return; }
    if (!safeProtocols.has(url.protocol)) return;
    const target = link.getAttribute('target') || '_self';
    if (!['_self', '_blank'].includes(target)) return;
    const skipTarget = link.classList.contains('frontia-skip') && raw.startsWith('#')
      ? document.getElementById(raw.slice(1)) : null;

    // Keep normal anchors in HTML for no-JavaScript visits, then preserve their
    // focus, styling and link semantics without a browser hover destination.
    link.removeAttribute('href');
    link.removeAttribute('target');
    link.setAttribute('role', 'link');
    if (!link.hasAttribute('tabindex')) link.tabIndex = 0;
    link.draggable = false;
    link.style.cursor = 'pointer';
    function activate(event) {
      if (event.defaultPrevented || ![0, 1].includes(event.button)) return;
      event.preventDefault();
      if (target === '_blank' || event.button === 1 || event.ctrlKey || event.metaKey || event.shiftKey) {
        window.open(url.href, '_blank', 'noopener,noreferrer');
      } else if (skipTarget) {
        if (!skipTarget.hasAttribute('tabindex')) skipTarget.tabIndex = -1;
        skipTarget.focus();
      } else {
        location.assign(url.href);
      }
    }
    link.addEventListener('click', activate);
    link.addEventListener('auxclick', event => { if (event.button === 1) activate(event); });
    link.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || event.defaultPrevented || event.repeat) return;
      event.preventDefault();
      link.dispatchEvent(new MouseEvent('click', {
        bubbles: true, cancelable: true, ctrlKey: event.ctrlKey, metaKey: event.metaKey,
        altKey: event.altKey, shiftKey: event.shiftKey
      }));
    });
  }
  window.yerunQuietLink = makeQuiet;
  // Other page controls get the first chance to handle a click, e.g. a
  // touch preview, the section tabs, and click suppression after a swipe.
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('a[href]').forEach(makeQuiet);
  }, {once:true});
})();
