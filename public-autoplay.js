// Sound is best-effort until the browser permits it after a user gesture.
(() => {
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
})();
