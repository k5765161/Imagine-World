// Sound is best-effort until the browser permits it after a user gesture.
(() => {
  const src = new URL('audio/the-seasons-of-you-and-me.mp3', document.currentScript.src).href;
  const key = 'yerun.public.music.v1';
  const read = () => {
    try { return JSON.parse(sessionStorage.getItem(key)) || {}; }
    catch { return {}; }
  };
  const save = value => {
    try { sessionStorage.setItem(key, JSON.stringify(value)); } catch {}
  };
  window.yerunPublicAutoplay = (audio, start, {skip, onBlocked} = {}) => {
    let paused = read().paused === true, fadingOut = false, ready = false, attempted = false;
    const saved = read();
    if (saved.time > 0 && Number.isFinite(saved.time)) {
      audio.addEventListener('loadedmetadata', () => {
        if (Number.isFinite(audio.duration) && saved.time < audio.duration - .2 && audio.currentTime < 1)
          audio.currentTime = saved.time;
      }, {once:true});
    }
    const attempt = () => {
      if (paused || (!audio.paused && !audio.ended)) return;
      attempted = true;
      Promise.resolve(start()).catch(error => {
        if (error?.name === 'NotAllowedError') onBlocked?.();
      });
    };
    document.addEventListener('click', event => {
      if (!event.isTrusted || skip?.(event.target) || ready) return;
      attempt();
    }, true);
    audio.addEventListener('playing', () => {
      ready = true; paused = false;
      save({paused:false,time:audio.currentTime});
    });
    audio.addEventListener('pause', () => {
      if (!fadingOut && !audio.ended && ready && !document.hidden) {
        paused = true;
        save({paused:true,time:audio.currentTime});
      }
    });
    addEventListener('pagehide', () => {
      fadingOut = true;
      if (attempted || ready || paused)
        save({paused,time:audio.ended ? 0 : (audio.currentTime || saved.time || 0)});
      audio.pause();
    }, {capture:true});
    addEventListener('pageshow', event => {
      if (!event.persisted) return;
      fadingOut = false; ready = false; paused = read().paused === true; attempt();
    });
    attempt();
  };

  const gate = document.querySelector('[data-entrance-music]');
  if (!gate) return;
  const audio = document.createElement('audio');
  audio.preload = 'none';
  audio.src = src;
  audio.volume = .35;
  const button = document.createElement('button');
  button.type = 'button';
  button.style.cssText = 'position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:10;min-height:44px;padding:0 13px;border-radius:999px;border:1px solid #e4c99a80;background:#131827e8;color:#fff0d6;font:inherit;font-size:12px;cursor:pointer';
  const sync = () => {
    button.textContent = audio.paused || audio.ended ? '♪ 음악 켜기' : 'Ⅱ 음악 멈추기';
  };
  button.addEventListener('click', () => {
    if (audio.paused) void audio.play().catch(sync); else audio.pause();
  });
  for (const event of ['play','pause','ended']) audio.addEventListener(event, sync);
  sync();
  gate.append(audio, button);
  window.yerunPublicAutoplay(audio, () => audio.play(), {skip:target => button.contains(target),onBlocked:sync});
})();
