window.yerunMountWorldTouch = (signal) => {
 const scene = document.querySelector('.phone-layout .gates');
 if (!scene) return;
 const coarse = matchMedia('(hover: none) and (pointer: coarse)');
 const gates = [...scene.querySelectorAll('.gate[data-world]')];
 const status = document.querySelector('#world-touch-status');
 let lastPointer = '';
 scene.addEventListener('pointerdown', event => { lastPointer = event.pointerType; }, { passive: true });
 scene.addEventListener('pointercancel', () => { lastPointer = ''; }, { passive: true });
 for (const gate of gates) {
  gate.addEventListener('click', event => {
   const pointer = event.pointerType || lastPointer;
   lastPointer = '';
   if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !event.detail) return;
   if (pointer !== 'touch' && (pointer || !coarse.matches)) return;
   const { world, name } = gate.dataset;
   if (scene.dataset.active === world) return;
   event.preventDefault();
   scene.dataset.active = world;
   if (status) status.textContent = name + ' 쪽을 넓혔어. 한 번 더 누르면 들어가.';
  });
 }
 addEventListener('pageshow',() => {
  lastPointer = '';
  delete scene.dataset.active;
  if (status) status.textContent = '';
 }, { signal });
};
if (!document.querySelector('script[src^="music-navigation.js"]')) window.yerunMountWorldTouch();
