const square = document.querySelector('.plaza');
const bard = document.getElementById('plaza-bard');
const dialog = document.getElementById('bard-dialog');

bard.addEventListener('click', () => {
  if (square.dataset.room === 'square' && !dialog.open) dialog.showModal();
});
new MutationObserver(() => {
  if (square.dataset.room !== 'square' && dialog.open) dialog.close();
}).observe(square, { attributes: true, attributeFilter: ['data-room'] });
