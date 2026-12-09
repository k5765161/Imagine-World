(() => {
  const albums = document.getElementById('albums');
  const dialog = document.getElementById('album-dialog');
  const player = document.getElementById('album-mini-player');
  if (!albums || !dialog || !player) return;
  const details = [...dialog.querySelectorAll('[data-album-detail]')];
  const get = (name) => player.querySelector(`[data-stream-${name}]`);
  const [audio, cover, title, previous, next, toggle, menu, elapsed, duration, seek, error] =
    ['audio', 'cover', 'title', 'prev', 'next', 'toggle', 'menu', 'elapsed', 'duration', 'seek', 'error'].map(get);
  const handle = get('handle');
  const panel = get('panel');
  const list = document.getElementById('frontia-playlist');
  const rows = [...list.querySelectorAll('[data-stream-src]')];
  let current = 0;
  let waitingForGesture = false;
  let playRequest = 0;
  const time = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  function syncPosition() {
    const length = audio.duration;
    seek.disabled = !Number.isFinite(length) || length <= 0;
    seek.max = seek.disabled ? 1 : Math.ceil(length);
    seek.value = seek.disabled ? 0 : Math.floor(audio.currentTime);
    elapsed.textContent = time(Number.isFinite(audio.currentTime) ? audio.currentTime : 0);
    duration.textContent = seek.disabled ? rows[current].dataset.streamLength : time(Math.round(length));
  }
  function syncButton() {
    const playing = !audio.paused && !audio.ended;
    toggle.dataset.playing = String(playing);
    toggle.setAttribute('aria-label', playing ? '일시정지' : '재생');
  }
  function play({ initial = false } = {}) {
    const request = ++playRequest;
    waitingForGesture = false;
    return audio.play().catch((reason) => {
      if (request !== playRequest) return;
      waitingForGesture = initial && reason?.name === 'NotAllowedError';
      syncButton();
    });
  }
  function choose(index, initial = false) {
    if (!rows[index]) return;
    current = index;
    const row = rows[current];
    title.textContent = row.querySelector('strong').textContent;
    cover.src = row.querySelector('img').getAttribute('src');
    for (const item of rows) {
      if (item === row) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    }
    previous.disabled = current === 0;
    next.disabled = current === rows.length - 1;
    error.hidden = true;
    audio.src = row.dataset.streamSrc;
    seek.disabled = true;
    seek.value = 0;
    elapsed.textContent = '0:00';
    duration.textContent = row.dataset.streamLength;
    void play({ initial });
  }
  const pad = 6;
  const storageKey = 'frontia-player-position-v1';
  const clamp = (value, low, high) => Math.min(Math.max(low, high), Math.max(low, value));
  let position = null;
  let drag = null;
  let suppressClick = false;

  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey));
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) position = saved;
  } catch {}

  function placePanel() {
    if (panel.hidden) return;
    const rect = handle.getBoundingClientRect();
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    const x = clamp(rect.left + (rect.width - width) / 2, pad, innerWidth - width - pad);
    const below = rect.bottom + pad;
    const above = rect.top - height - pad;
    const y = below + height <= innerHeight - pad ? below
      : above >= pad ? above : clamp(below, pad, innerHeight - height - pad);
    panel.style.left = x + 'px';
    panel.style.top = y + 'px';
  }
  function placeHandle() {
    if (position) {
      const xmax = Math.max(0, innerWidth - handle.offsetWidth - 2 * pad);
      const ymax = Math.max(0, innerHeight - handle.offsetHeight - 2 * pad);
      player.style.left = (pad + clamp(position.x, 0, 1) * xmax) + 'px';
      player.style.top = (pad + clamp(position.y, 0, 1) * ymax) + 'px';
      player.dataset.moved = 'true';
    }
    placePanel();
  }
  function moveHandle(x, y, save = false) {
    const xmax = Math.max(1, innerWidth - handle.offsetWidth - 2 * pad);
    const ymax = Math.max(1, innerHeight - handle.offsetHeight - 2 * pad);
    position = {x: clamp((x - pad) / xmax, 0, 1), y: clamp((y - pad) / ymax, 0, 1)};
    placeHandle();
    if (save) try { sessionStorage.setItem(storageKey, JSON.stringify(position)); } catch {}
  }
  function setPanel(open, restoreFocus = false) {
    if (!open) setMenu(false);
    panel.hidden = !open;
    handle.setAttribute('aria-expanded', String(open));
    handle.setAttribute('aria-label', open ? '음악 재생바 접기' : '음악 재생바 열기');
    if (open) placePanel();
    else if (restoreFocus) handle.focus();
  }
  handle.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    const rect = handle.getBoundingClientRect();
    suppressClick = false;
    drag = {id: e.pointerId, startX: e.clientX, startY: e.clientY, left: rect.left, top: rect.top, moved: false};
    handle.setPointerCapture?.(e.pointerId);
  });
  handle.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    if (!drag.moved) { drag.moved = true; setPanel(false); }
    moveHandle(drag.left + dx, drag.top + dy);
  });
  function endDrag(e) {
    if (!drag || drag.id !== e.pointerId) return;
    if (drag.moved) {
      suppressClick = true;
      try { sessionStorage.setItem(storageKey, JSON.stringify(position)); } catch {}
    }
    drag = null;
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) handle.addEventListener(event, endDrag);
  handle.addEventListener('click', (e) => {
    if (suppressClick && e.detail !== 0) { suppressClick = false; return; }
    setPanel(panel.hidden);
    if (!panel.hidden && waitingForGesture && e.isTrusted) void play();
  });
  handle.addEventListener('keydown', (e) => {
    const delta = {ArrowLeft: [-12,0], ArrowRight: [12,0], ArrowUp: [0,-12], ArrowDown: [0,12]}[e.key];
    if (!delta) return;
    e.preventDefault();
    const rect = handle.getBoundingClientRect();
    moveHandle(rect.left + delta[0], rect.top + delta[1], true);
  });
  window.addEventListener('resize', placeHandle);

  function setMenu(open, restoreFocus = false) {
    list.hidden = !open;
    menu.setAttribute('aria-expanded', String(open));
    placePanel();
    if (open) rows[current].focus();
    else if (restoreFocus) menu.focus();
  }
  menu.addEventListener('click', () => setMenu(list.hidden, !list.hidden));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || panel.hidden) return;
    e.preventDefault();
    if (!list.hidden) setMenu(false, true);
    else setPanel(false, true);
  });
  document.addEventListener('click', (e) => {
    if (!player.contains(e.target)) {
      if (!panel.hidden) setPanel(false);
      // Use a deliberate in-page tap once if the browser denied sound on arrival.
      if (waitingForGesture && e.isTrusted && !e.target.closest?.('a[href]:not([href^="#"])')) void play();
    }
  });
  rows.forEach((row, i) => row.addEventListener('click', () => {
    setMenu(false, true);
    if (i === current && !audio.error) void play();
    else choose(i);
  }));
  previous.addEventListener('click', () => choose(current - 1));
  next.addEventListener('click', () => choose(current + 1));
  toggle.addEventListener('click', () => {
    if (audio.paused || audio.ended) {
      if (audio.error) choose(current);
      else void play();
    } else {
      ++playRequest;
      waitingForGesture = false;
      audio.pause();
    }
  });
  seek.addEventListener('change', () => {
    if (!seek.disabled) audio.currentTime = Math.min(Number(seek.value), audio.duration);
  });
  for (const event of ['play', 'pause', 'emptied']) audio.addEventListener(event, syncButton);
  for (const event of ['timeupdate', 'durationchange', 'loadedmetadata']) {
    audio.addEventListener(event, () => { if (!seek.matches(':active')) syncPosition(); });
  }
  audio.addEventListener('ended', () => {
    if (current + 1 < rows.length) choose(current + 1);
    else syncButton();
  });
  audio.addEventListener('error', () => { error.hidden = false; syncButton(); });

  for (const trigger of albums.querySelectorAll('[data-album-open]')) {
    trigger.addEventListener('click', () => {
      const selected = details.find((entry) => entry.dataset.albumDetail === trigger.dataset.albumOpen);
      if (!selected || dialog.open || albums.hidden) return;
      setPanel(false);
      for (const entry of details) entry.hidden = entry !== selected;
      dialog.setAttribute('aria-labelledby', selected.querySelector('h3').id);
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  }
  new MutationObserver(() => {
    if (albums.hidden && dialog.open) dialog.close();
  }).observe(albums, { attributes: true, attributeFilter: ['hidden'] });
  player.hidden = false;
  placeHandle();
  choose(0, true);
})();
