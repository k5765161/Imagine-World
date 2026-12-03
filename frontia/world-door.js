(() => {
  const trigger = document.getElementById("world-door");
  const dialog = document.getElementById("world-door-dialog");
  if (trigger && typeof dialog?.showModal === "function") {
    trigger.hidden = false;
    trigger.addEventListener("click", () => { if (!dialog.open) dialog.showModal(); });
    dialog.addEventListener("click", event => {
      const choice = event.target.closest("button[data-world-path]");
      if (choice) window.location.assign(choice.dataset.worldPath);
    });
    dialog.addEventListener("close", () => trigger.focus({preventScroll:true}));
  }

  const carousel = document.querySelector(".works-carousel");
  if (!carousel) return;
  const stage = carousel.querySelector(".works-stage");
  const controls = carousel.querySelector(".works-controls");
  const slides = Array.from(stage.querySelectorAll(".work-slide"));
  if (!slides.length) return;
  const byRecommendation = (a,b) => Number(a.dataset.recommended) - Number(b.dataset.recommended);
  const popularity = card => Number(card.dataset.popularity) || 0;
  slides.sort((a,b) => (carousel.dataset.order === "popular" ? popularity(b) - popularity(a) : 0) || byRecommendation(a,b));
  const n = slides.length;
  const pending = dialog?.querySelector(".world-choice-pending");
  if (pending) slides.filter(slide => !slide.querySelector(".work-open")).forEach(slide => {
    const status = document.createElement("span");
    status.textContent = slide.dataset.title;
    pending.append(status);
  });
  let current = 0, start, suppressClickUntil = 0;
  const wrap = value => (value + n) % n;
  const render = () => {
    slides.forEach((slide, i) => {
      const distance = wrap(i-current);
      const position = distance === 0 ? "center" : distance === 1 ? "right" : distance === n-1 ? "left" : "off";
      slide.dataset.position = position;
      slide.inert = position === "off";
      const link = slide.querySelector(".work-open");
      if (link) {
        link.inert = position !== "center";
        link.tabIndex = position === "center" ? 0 : -1;
      }
      const button = slide.querySelector(".work-focus");
      button.hidden = position === "center" || position === "off";
    });
    const counter = controls.querySelector(".works-counter");
    counter.textContent = (current+1) + " / " + n;
    counter.setAttribute("aria-label", (current+1) + " / " + n + " · " + slides[current].dataset.title);
  };
  const select = (index, automatic = false) => {
    const focusWasOnCard = stage.contains(document.activeElement);
    current = wrap(index);
    render();
    if (!automatic && focusWasOnCard) (slides[current].querySelector(".work-open") || controls.querySelector('[data-step="1"]')).focus({preventScroll:true});
    reschedule();
  };
  render();
  if (n < 2) return;
  controls.hidden = false;
  const delay = 5000;
  const prefersStill = matchMedia("(prefers-reduced-motion: reduce)");
  const counter = controls.querySelector(".works-counter");
  const rotation = controls.querySelector(".works-rotation");
  let wantsRotation = !prefersStill.matches, rotationOverride = false, timer;
  let inView = false, hover = false, pressing = null, pausedByFocus = false;
  function reschedule() {
    clearTimeout(timer);
    const stopped = !wantsRotation || pausedByFocus || hover || pressing !== null || !!start || document.hidden ||
      !inView || !!dialog?.open;
    counter.setAttribute("aria-live", stopped ? "polite" : "off");
    if (!stopped) timer = setTimeout(() => select(current + 1, true), delay);
  }
  function updateRotation() {
    const enabled = wantsRotation && !pausedByFocus;
    rotation.setAttribute("aria-label", enabled ? "자동 넘김 멈추기" : "자동 넘김 시작하기");
    rotation.classList.toggle("is-paused", !enabled);
    reschedule();
  }
  rotation.addEventListener("click", () => {
    rotationOverride = true;
    wantsRotation = !wantsRotation || pausedByFocus;
    pausedByFocus = false;
    updateRotation();
  });
  prefersStill.addEventListener("change", () => {
    if (!rotationOverride) { wantsRotation = !prefersStill.matches; updateRotation(); }
  });
  carousel.addEventListener("pointerenter", event => { if (event.pointerType === "mouse") { hover = true; reschedule(); } });
  carousel.addEventListener("pointerleave", event => { if (event.pointerType === "mouse") { hover = false; reschedule(); } });
  carousel.addEventListener("pointerdown", event => { if (event.isPrimary) { pressing = event.pointerId; reschedule(); } });
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);
  function release(event) {
    if (pressing === event.pointerId) { pressing = null; queueMicrotask(reschedule); }
  }
  carousel.addEventListener("focusin", event => {
    // Do not take the card away after a keyboard visitor moves to another control.
    if (event.target.matches(":focus-visible")) {
      pausedByFocus = true;
      updateRotation();
    }
  });
  document.addEventListener("visibilitychange", reschedule);
  trigger?.addEventListener("click", reschedule);
  dialog?.addEventListener("close", reschedule);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .45;
      reschedule();
    },{threshold:[0,.45]}).observe(stage);
  } else inView = true;
  updateRotation();
  for (const button of controls.querySelectorAll("[data-step]")) {
    button.addEventListener("click", () => select(current + Number(button.dataset.step)));
  }
  slides.forEach((slide,i) => slide.querySelector(".work-focus").addEventListener("click", () => select(i)));
  carousel.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    select(current + (event.key === "ArrowLeft" ? -1 : 1));
  });
  stage.addEventListener("dragstart", event => event.preventDefault());
  stage.addEventListener("pointerdown", event => {
    if (event.isPrimary && event.button === 0) start = {id:event.pointerId,x:event.clientX,y:event.clientY};
  });
  window.addEventListener("pointercancel", event => { if (event.pointerId === start?.id) { start = null; reschedule(); } });
  window.addEventListener("pointerup", event => {
    if (event.pointerId !== start?.id) return;
    const x = event.clientX-start.x, y = event.clientY-start.y;
    start = null;
    if (Math.abs(x) < 36 || Math.abs(x) < Math.abs(y)*1.25) { reschedule(); return; }
    suppressClickUntil = performance.now()+450;
    select(current + (x < 0 ? 1 : -1));
  });
  stage.addEventListener("click", event => {
    if (event.detail !== 0 && performance.now() < suppressClickUntil) {
      event.preventDefault();
      event.stopImmediatePropagation();
      suppressClickUntil = 0;
    }
  }, true);
})();
