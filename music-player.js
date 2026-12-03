(() => {
  const root = document.querySelector('#site-music');
  if (!root) return;
  const tracks = Array.isArray(window.yerunTracks)
    ? window.yerunTracks.filter(t => t && typeof t.title === 'string' && typeof t.src === 'string' && t.src.trim())
    : [];
  root.innerHTML = `
    <button class="music-toggle" type="button" aria-expanded="false" aria-controls="music-panel">
      <svg viewBox="0 0 60 61" fill="none" aria-hidden="true">
        <ellipse cx="28" cy="54" rx="18" ry="3" fill="#070b17" opacity=".56"/>
        <g class="music-pet-tail">
        <path d="M35 47c8 7 17 2 18-5 1-4-1-7-4-9" stroke="#291e33" stroke-width="8" stroke-linecap="round"/>
        <path d="M35 47c8 7 17 2 18-5 1-4-1-7-4-9" stroke="#cfaa80" stroke-width="5" stroke-linecap="round"/>
        </g>
        <path d="M24 27c-6 4-10 10-10 19 0 6 4 8 11 8h10c5 0 7-3 7-7 0-9-4-16-11-20Z" fill="#e0bc8c" stroke="#352537" stroke-width="1.5"/>
        <path d="M24 31c-3 6-5 11-4 18 3 1 6 1 9 0 2-7 1-14-1-18Z" fill="#fff0d3"/>
        <path d="M32 43c1 3 1 5 0 8m-9-5v5" stroke="#a57c62" stroke-width="1.25" stroke-linecap="round"/>
        <path d="M19 51c-3 0-5 1-5 3 0 1 2 2 6 2h9c4 0 7-1 7-2 0-2-2-3-5-3" fill="#f1d5ab" stroke="#352537" stroke-width="1.25" stroke-linecap="round"/>
        <g class="music-pet-head">
        <g class="music-pet-ear">
          <path d="m26.8 16.7 9.3-8.7c1.2-1 2.8-.2 2.6 1.4l-.7 13-7.3-.8Z" fill="#efd0a2" stroke="#352537" stroke-width="1.5" stroke-linejoin="round"/>
          <path d="m35.4 12-4.5 4.5 3.9 2.2Z" fill="#d99391"/>
        </g>
        <path d="M10 21 8 10c-.3-1.6 1.1-2.6 2.2-1.8l9 6.3c6.7-2.8 14.3-.2 18.8 6 2 2.2 3 4.9 2.8 7.6-.5 6.3-7.3 10.1-16.4 10.1S8.3 34 7.8 28.2c-.2-2.7.6-5 2.2-7.2Z" fill="#efd0a2" stroke="#352537" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="m11.8 12.2 5.2 4.2-4.3 1.8Z" fill="#d99391"/>
        <path d="M21 16.7l1 2m3-3v2.5m3-1.8-.8 2.2" stroke="#c79769" stroke-width="1.25" stroke-linecap="round"/>
        <g class="music-pet-eyes" fill="#161020">
          <ellipse cx="17.5" cy="25.75" rx="2.45" ry="3.15"/><ellipse cx="30.8" cy="25.75" rx="2.45" ry="3.15"/>
          <circle cx="16.85" cy="24.55" r=".93" fill="#fff8e7"/><circle cx="30.15" cy="24.55" r=".93" fill="#fff8e7"/>
        </g>
        <path d="m22.5 29.3 1.8 1.2 1.8-1.2m-1.8 1.5q-1.2 2-3.4 1m3.4-1q1.1 2 3.4 1" stroke="#674750" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round"/>
        <ellipse cx="13.9" cy="29.9" rx="2.35" ry="1.15" fill="#dc9690" opacity=".76"/><ellipse cx="34.5" cy="29.9" rx="2.35" ry="1.15" fill="#dc9690" opacity=".76"/>
        </g>
        <path class="music-pet-note" d="M48 20V9.8l7-2v4l-7 2" stroke="#f7d99d" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><ellipse class="music-pet-note" cx="45.7" cy="20" rx="3" ry="2" fill="#f7d99d"/>
      </svg><span>음악</span>
    </button>
    <section id="music-panel" class="music-panel" aria-labelledby="music-heading" hidden>
      <h2 id="music-heading">플레이리스트</h2>
      <ul class="music-list"></ul>
      <audio class="music-player-audio" aria-label="곡 재생 및 음량 조절" controls preload="none" hidden></audio>
      <p class="music-status" role="status"></p>
      <button type="button" class="music-reset" hidden>펫 위치 초기화</button>
    </section>`;
  const toggle = root.querySelector('button');
  const panel = root.querySelector('section');
  const list = root.querySelector('ul');
  const audio = root.querySelector('audio');
  const status = root.querySelector('[role=status]');
  const reset = root.querySelector('.music-reset');
  const placementVersion = ['frontia','crack'].includes(root.dataset.gallery) ? 'v2' : 'v1';
  const storageKey = 'yerun.music.pet.' + placementVersion + '.' + root.dataset.gallery;
  let current = -1, gesture = null, ignoreClick = false, position = null;
  const viewport = () => ({
    w: document.documentElement.clientWidth,
    h: document.documentElement.clientHeight
  });
  const clamp = (value, lower, upper) => Math.max(lower, Math.min(value, Math.max(lower, upper)));
  const limits = () => {
    const {w, h} = viewport(), box = toggle.getBoundingClientRect();
    return {x: Math.max(8, w - box.width - 8), y: Math.max(8, h - box.height - 8)};
  };
  const move = (left, top) => {
    const bound = limits();
    root.style.left = clamp(left, 8, bound.x) + 'px';
    root.style.top = clamp(top, 8, bound.y) + 'px';
    root.style.right = 'auto';
  };
  const placePanel = () => {
    if (panel.hidden) return;
    const anchor = toggle.getBoundingClientRect(), {w, h} = viewport();
    const gap = 8, minHeight = 42;
    const below = h - anchor.bottom - gap, above = anchor.top - gap;
    const useBelow = below >= panel.scrollHeight + 18 || below >= above;
    const room = Math.max(minHeight, (useBelow ? below : above) - gap);
    panel.style.maxHeight = room + 'px';
    const box = panel.getBoundingClientRect();
    panel.style.left = clamp(anchor.right - box.width, gap, w - box.width - gap) + 'px';
    panel.style.top = clamp(useBelow ? anchor.bottom + gap : anchor.top - box.height - gap, gap, h - box.height - gap) + 'px';
  };
  const setOpen = open => {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    placePanel();
  };
  const savePosition = () => {
    const box = toggle.getBoundingClientRect(), bound = limits();
    position = {x: (box.left - 8) / Math.max(1, bound.x - 8), y: (box.top - 8) / Math.max(1, bound.y - 8)};
    reset.hidden = false;
    writePosition(position);
  };
  const restorePosition = () => {
    if (position) {
      const bound = limits();
      move(8 + position.x * (bound.x - 8), 8 + position.y * (bound.y - 8));
    }
    reset.hidden = !position;
    placePanel();
  };
  function writePosition(value) {
    const json = value ? JSON.stringify(value) : 'null';
    try { localStorage.setItem(storageKey, json); } catch {}
    try { sessionStorage.setItem(storageKey, json); } catch {}
  }
  const readPosition = () => {
    let raw;
    try { raw = localStorage.getItem(storageKey); } catch {}
    if (raw == null) try { raw = sessionStorage.getItem(storageKey); } catch {}
    try {
      const stored = JSON.parse(raw);
      return Number.isFinite(stored?.x) && Number.isFinite(stored?.y) ? stored : null;
    } catch { return null; }
  };
  position = readPosition();
  restorePosition();
  addEventListener('pageshow', () => {
    position = readPosition();
    if (!position) root.removeAttribute('style');
    restorePosition();
  });
  reset.addEventListener('click', () => {
    position = null;
    root.removeAttribute('style');
    writePosition(null);
    setOpen(false);
    reset.hidden = true;
    toggle.focus();
  });
  addEventListener('resize', restorePosition);
  toggle.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    const box = toggle.getBoundingClientRect();
    ignoreClick = false;
    gesture = {id:event.pointerId, x:event.clientX, y:event.clientY, left:box.left, top:box.top, dragging:false};
    toggle.setPointerCapture(event.pointerId);
  });
  toggle.addEventListener('pointermove', event => {
    if (event.pointerId !== gesture?.id) return;
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    if (!gesture.dragging && Math.hypot(dx, dy) < 7) return;
    if (!gesture.dragging) {
      gesture.dragging = true;
      root.classList.add('is-dragging');
      setOpen(false);
    }
    move(gesture.left + dx, gesture.top + dy);
  });
  const endGesture = event => {
    if (event.pointerId !== gesture?.id) return;
    if (gesture.dragging) {
      ignoreClick = true;
      savePosition();
      root.classList.remove('is-dragging');
    }
    gesture = null;
  };
  for (const event of ['pointerup','pointercancel','lostpointercapture']) toggle.addEventListener(event, endGesture);
  toggle.addEventListener('keydown', event => {
    if (!event.altKey || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const box = toggle.getBoundingClientRect();
    move(box.left + (event.key === 'ArrowLeft' ? -24 : event.key === 'ArrowRight' ? 24 : 0),
         box.top + (event.key === 'ArrowUp' ? -24 : event.key === 'ArrowDown' ? 24 : 0));
    savePosition();
    placePanel();
  });
  const setStatus = message => { status.textContent = message; status.hidden = !message; };
  const buttons = tracks.map((track, index) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    const label = document.createElement('span');
    const mark = document.createElement('span');
    button.type = 'button';
    button.className = 'music-track';
    label.textContent = track.title;
    if (track.artist) {
      const artist = document.createElement('small');
      artist.textContent = track.artist;
      label.append(artist);
    }
    mark.className = 'music-playmark';
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = '▶';
    button.append(label, mark);
    item.append(button);
    list.append(item);
    button.addEventListener('click', async () => {
      if (current === index && !audio.paused) { audio.pause(); return; }
      if (current !== index) {
        if (current >= 0) buttons[current].removeAttribute('aria-current');
        current = index;
        button.setAttribute('aria-current', 'true');
        audio.src = track.src;
      }
      audio.hidden = false;
      setStatus('');
      placePanel();
      try { await audio.play(); }
      catch (error) {
        if (current === index && error.name !== 'AbortError')
          setStatus('곡을 재생할 수 없어요. 다시 눌러보세요.');
      }
    });
    return button;
  });
  if (tracks.length) setStatus('곡을 선택하면 재생돼요.');
  else { audio.hidden = true; setStatus('아직 등록된 곡이 없어요.'); }
  const sync = () => {
    root.classList.toggle('is-playing', !audio.paused && !audio.ended);
    buttons.forEach((button, index) => {
      const playing = index === current && !audio.paused && !audio.ended;
      button.lastElementChild.textContent = playing ? 'Ⅱ' : '▶';
      button.setAttribute('aria-label', tracks[index].title + (playing ? ' 일시 정지' : ' 재생'));
    });
  };
  for (const event of ['play', 'pause', 'ended']) audio.addEventListener(event, sync);
  sync();
  if (root.dataset.gallery === 'frontia' && tracks.length && window.yerunPublicAutoplay) {
    current = 0;
    buttons[0].setAttribute('aria-current', 'true');
    audio.src = tracks[0].src;
    audio.hidden = false;
    window.yerunPublicAutoplay(audio, () => audio.play().then(() => setStatus('')), {
      skip:target => root.contains(target)
    });
  }
  toggle.addEventListener('click', event => {
    if (ignoreClick && event.detail !== 0) { ignoreClick = false; return; }
    setOpen(panel.hidden);
  });
  document.addEventListener('pointerdown', event => {
    if (!panel.hidden && !root.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) { setOpen(false); toggle.focus(); }
  });
  addEventListener('pagehide', () => audio.pause());
})();
