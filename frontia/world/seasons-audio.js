(() => {
  const track = window.seasons?.music;
  if (!track?.src) return;
  const get = id => document.getElementById(id);
  const root = get('seasons-audio'), audio = get('seasons-track');
  const toggle = get('seasons-audio-toggle'), status = get('seasons-audio-status');
  const invitation = get('invitation');
  let attempt = 0, restorePlayback = false;
  get('seasons-audio-title').textContent = track.title || '작품 음악';
  root.hidden = false;
  const say = (message = '') => {
    status.textContent = message;
    status.hidden = !message;
  };
  const sync = () => {
    const playing = !audio.paused && !audio.ended;
    root.classList.toggle('is-playing', playing);
    toggle.setAttribute('aria-label', playing ? '음악 일시정지' : '음악 재생');
  };
  async function play() {
    const current = ++attempt;
    say();
    if (!audio.getAttribute('src')) audio.src = track.src;
    try {
      await audio.play();
    } catch (error) {
      if (current !== attempt || error.name === 'AbortError') return;
      say(error.name === 'NotAllowedError' ? '재생 버튼을 눌러 음악을 들어보세요.' : '음악을 재생할 수 없어요.');
    } finally {
      sync();
    }
  }
  for (const event of ['play','pause','ended','playing']) audio.addEventListener(event, sync);
  toggle.addEventListener('click', () => {
    if (audio.paused || audio.ended) void play();
    else { ++attempt; audio.pause(); say(); }
  });
  // First-time desktop visitors start from the invitation buttons. Repeat visits
  // and the mobile view attempt playback as soon as the work opens.
  if (invitation?.open && invitation.classList.contains('first-invitation')) {
    invitation.addEventListener('seasons:enter', play, {once:true});
  } else {
    void play();
  }
  addEventListener('pagehide', () => {
    restorePlayback = !audio.paused && !audio.ended;
    ++attempt;
    audio.pause();
  });
  addEventListener('pageshow', event => {
    if (event.persisted && restorePlayback) void play();
  });
})();
