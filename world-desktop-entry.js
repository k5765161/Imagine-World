window.yerunMountWorldDesktop = () => {
 const desktopPointer = matchMedia('(hover: hover) and (pointer: fine)');
 if (!desktopPointer.matches) return;

 for (const link of document.querySelectorAll('.gates > a.gate[href]')) {
  const entry = document.createElement('button');
  entry.type = 'button';
  entry.className = link.className;
  entry.append(...link.childNodes);
  const destination = link.href;
  entry.addEventListener('click', () => location.assign(destination));
  link.replaceWith(entry);
 }
};
if (!document.querySelector('script[src^="music-navigation.js"]')) window.yerunMountWorldDesktop();
