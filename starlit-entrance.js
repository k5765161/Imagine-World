(() => {
 const entrance = document.querySelector('.entrance');
 const link = entrance?.querySelector('.enter-world');
 const curtain = entrance?.querySelector('.curtain');
 if (!link || !curtain) return;
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 let timer = 0, opening = false;
 const follow = () => {
  if (!opening) return;
  clearTimeout(timer);
  opening = false;
  location.assign(link.href);
 };
 link.addEventListener('click', event => {
  if (event.defaultPrevented || reduced.matches || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (opening) return;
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
 });
})();
