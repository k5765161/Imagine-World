(() => {
  const trigger = document.getElementById("world-door");
  const dialog = document.getElementById("world-door-dialog");
  if (!trigger || typeof dialog?.showModal !== "function") return;
  trigger.hidden = false;
  trigger.addEventListener("click", () => {
    if (!dialog.open) dialog.showModal();
  });
  dialog.querySelector("[data-world-path]").addEventListener("click", event => {
    window.location.assign(event.currentTarget.dataset.worldPath);
  });
  dialog.addEventListener("close", () => trigger.focus({preventScroll:true}));
})();
