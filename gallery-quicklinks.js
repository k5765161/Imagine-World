// Keep working links as a fallback when scripts are disabled.
for (const link of document.querySelectorAll('.gallery-links a.gallery-link[target="_blank"], .gallery-links a.gallery-link[data-local-shortcut]')) {
  const destination = link.href;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = link.className;
  button.append(...link.childNodes);
  button.addEventListener('click', () => {
    if (link.hasAttribute('data-local-shortcut')) location.assign(destination);
    else window.open(destination, '_blank', 'noopener,noreferrer');
  });
  link.replaceWith(button);
}
