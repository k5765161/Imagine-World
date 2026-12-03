import {works, crackWorkUrl} from './works.mjs';

const byId = id => document.getElementById(id);
const list = byId('covers');
const holder = byId('featured-cover');
const info = byId('featured-copy'), feature = byId('feature'), details = byId('work-details');
const narrow = matchMedia('(max-width: 680px)');
let expanded = true;
function syncDetails() {
  details.hidden = !narrow.matches;
  feature.hidden = narrow.matches && !expanded;
  details.setAttribute('aria-expanded', String(expanded));
}
function setDetails(open) { expanded = open; syncDetails(); }
details.addEventListener('click', () => setDetails(!expanded));
narrow.addEventListener('change', syncDetails);
syncDetails();
const title = byId('work-title'), intro = byId('work-intro'), status = byId('work-status'), start = byId('work-start');
const count = byId('work-count');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let active = -1, press, lastSwipe = -Infinity, animations = [], activeUrl = '';
for (const link of document.querySelectorAll('[data-plaza-nav]')) {
  const button = document.createElement('button');
  const destination = link.href, newTab = link.target === '_blank';
  button.type = 'button';
  button.append(...link.childNodes);
  button.addEventListener('click', () => {
    if (newTab) window.open(destination, '_blank', 'noopener,noreferrer');
    else location.assign(destination);
  });
  link.replaceWith(button);
}
start.addEventListener('click', () => {
  if (activeUrl) window.open(activeUrl, '_blank', 'noopener,noreferrer');
});

const image = (item) => {
  const img = new Image();
  img.src = item.art;
  img.alt = '';
  img.width = 440; img.height = 660;
  img.decoding = 'async';
  img.draggable = false;
  return img;
};
function reveal(el, keyframes, duration) {
  if (motion.matches || !el.animate) return;
  animations.push(el.animate(keyframes, {duration, easing:'cubic-bezier(.2,.72,.24,1)'}));
}
const items = works.map((work, index) => {
  const copy = document.createElement('span');
  copy.className = 'cover-tag';
  copy.textContent = crackWorkUrl(work.url) ? '공개 작품' : '출시 준비 중';
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'cover';
  btn.setAttribute('aria-label', work.title + ', ' + copy.textContent);
  btn.append(image(work), copy);
  btn.addEventListener('click', e => {
    if (e.detail && performance.now() - lastSwipe < 400) return;
    show(index);
  });
  list.append(btn);
  return btn;
});
function show(index, focus = false) {
  index = (index + works.length) % works.length;
  if (index === active) return;
  const item = works[index], url = crackWorkUrl(item.url), first = active === -1;
  active = index;
  if (narrow.matches) setDetails(true);
  animations.forEach(a => a.cancel()); animations = [];
  holder.replaceChildren(image(item));
  title.textContent = item.title; intro.textContent = item.intro;
  status.textContent = url ? '공개 작품' : '출시 준비 중';
  start.hidden = !url;
  activeUrl = url;
  count.textContent = (index + 1) + ' / ' + works.length;
  items.forEach((btn, i) => {
    btn.setAttribute('aria-pressed', String(i === index));
    btn.tabIndex = i === index ? 0 : -1;
    if (works.length > 3) btn.hidden = i !== index && i !== (index + 1) % works.length && i !== (index + works.length - 1) % works.length;
  });
  if (focus) items[index].focus({preventScroll:true});
  if (!first) {
    reveal(holder, [{opacity:.48, transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}], 390);
    reveal(info, [{opacity:.48,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}], 350);
  }
}
document.querySelectorAll('[data-step]').forEach(btn =>
  btn.addEventListener('click', () => show(active + Number(btn.dataset.step))));
list.addEventListener('keydown', e => {
  if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
  e.preventDefault();
  show(e.key === 'Home' ? 0 : e.key === 'End' ? works.length - 1 : active + (e.key === 'ArrowLeft' ? -1 : 1), true);
});
list.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.pointerType === 'mouse') return;
  press = {x:e.clientX,y:e.clientY,id:e.pointerId};
});
list.addEventListener('pointercancel', () => {press = null});
list.addEventListener('pointerup', e => {
  if (press?.id !== e.pointerId) return;
  const dx = e.clientX - press.x, dy = e.clientY - press.y;
  press = null;
  if (Math.abs(dx) < 30 || Math.abs(dx) <= Math.abs(dy) * 1.3) return;
  lastSwipe = performance.now();
  show(active + (dx < 0 ? 1 : -1));
});
show(0);
