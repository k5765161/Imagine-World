// Keep working links as a fallback when scripts are disabled.
for (const link of document.querySelectorAll('.gallery-links a.gallery-link[target="_blank"]')) {
  const destination = link.href;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = link.className;
  button.append(...link.childNodes);
  button.addEventListener('click', () => window.open(destination, '_blank', 'noopener,noreferrer'));
  link.replaceWith(button);
}
