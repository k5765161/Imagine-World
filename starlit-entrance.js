window.yerunMountEntrance = (signal) => {
 const entrance = document.querySelector('.entrance');
 const link = entrance?.querySelector('a.enter-world[href]');
 const curtain = entrance?.querySelector('.curtain');
 if (!link || !curtain) return;
 // Styled navigation controls should not trigger the browser's hover URL.
 // The original anchor still works when scripts are disabled.
 const destination = link.href;
 const button = document.createElement('button');
 button.type = 'button';
 button.className = link.className;
 button.append(...link.childNodes);
 link.replaceWith(button);
 const navigate = () => {
  if (window.yerunNavigate) window.yerunNavigate(destination);
  else location.assign(destination);
 };
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 let timer = 0, opening = false;
 const follow = () => {
  if (!opening) return;
  clearTimeout(timer);
  opening = false;
  navigate();
 };
 button.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || opening) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey) {
   window.open(destination, '_blank', 'noopener,noreferrer');
   return;
  }
  if (reduced.matches) { navigate(); return; }
  opening = true;
  entrance.classList.add('is-opening');
  timer = setTimeout(follow, 1800);
 });
 curtain.addEventListener('animationend', event => {
  if (event.target === curtain && event.animationName === 'curtain-in') follow();
 });
 addEventListener('pageshow', () => {
  opening = false;
  clearTimeout(timer);
  entrance.classList.remove('is-opening');
 }, { signal });
 signal?.addEventListener('abort', () => { opening = false; clearTimeout(timer); }, { once:true });
};
if (!document.querySelector('script[src^="music-navigation.js"]')) window.yerunMountEntrance();
