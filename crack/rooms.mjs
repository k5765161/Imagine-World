const plaza = document.querySelector('.plaza');
const menu = document.querySelector('.destinations');
const form = document.querySelector('#guild-form');
const compose = document.querySelector('#guild-compose');
const toggle = document.querySelector('#compose-note');
const notes = document.querySelector('#guild-notes');
const status = document.querySelector('#guild-status');
const retry = document.querySelector('#retry-notes');
const pager = document.querySelector('.guild-pager');
const newer = document.querySelector('#newer-notes'), older = document.querySelector('#older-notes');
const page = document.querySelector('#guild-page');
const composeStatus = document.querySelector('#guild-compose-status');
const counter = document.querySelector('#guild-count');
const endpoint = '/frontia/api/guild-notes';
let revision = 0, cursors = [null], next = null, pendingPage = null;

function renderNote(note, canManage) {
  const item = document.createElement('li');
  const author = document.createElement('strong');
  const message = document.createElement('p');
  const time = document.createElement('time');
  author.textContent = note.nickname;
  message.textContent = note.body;
  const created = new Date(note.createdAt);
  time.dateTime = created.toISOString();
  time.textContent = new Intl.DateTimeFormat('ko', {month:'short', day:'numeric'}).format(created);
  const meta = document.createElement('div');
  meta.className = 'guild-note-meta';
  meta.append(time);
  if (canManage) {
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '삭제';
    remove.setAttribute('aria-label', note.nickname + ' 쪽지 삭제');
    remove.addEventListener('click', async () => {
      if (!confirm('이 쪽지를 삭제할까요?')) return;
      remove.disabled = true;
      try {
        const result = await fetch(endpoint + '?id=' + encodeURIComponent(note.id), {method:'DELETE'});
        if (!result.ok) throw new Error();
        await loadNotes();
      } catch { status.textContent = '삭제하지 못했어요. 다시 시도해 주세요.'; }
      finally { remove.disabled = false; }
    });
    meta.append(remove);
  }
  item.append(author, message, meta);
  return item;
}
function syncPager(loading = false) {
  pager.hidden = cursors.length === 1 && next === null;
  newer.disabled = loading || cursors.length === 1;
  older.disabled = loading || next === null;
  page.textContent = cursors.length + '쪽';
}
async function loadNotes(target = cursors, posted = null) {
  const request = ++revision;
  pendingPage = target;
  retry.hidden = true;
  notes.setAttribute('aria-busy', 'true');
  syncPager(true);
  status.textContent = posted ? '쪽지를 붙였어요.' : (notes.hidden ? '쪽지를 불러오는 중…' : '');
  try {
    const before = target.at(-1);
    const response = await fetch(endpoint + (before === null ? '' : '?before=' + encodeURIComponent(before)));
    if (!response.ok) throw new Error();
    const data = await response.json();
    if (request !== revision) return;
    if (!data.notes.length && target.length > 1) return loadNotes(target.slice(0,-1));
    cursors = target;
    next = data.next ?? null;
    notes.replaceChildren(...data.notes.map(note => renderNote(note, data.canManage)));
    notes.hidden = !data.notes.length;
    notes.scrollTop = 0;
    status.textContent = posted ? '쪽지를 붙였어요.' : (data.notes.length ? '' : '아직 붙은 쪽지가 없어요. ＋를 눌러 첫 쪽지를 남겨 보세요.');
  } catch {
    if (request !== revision) return;
    status.textContent = posted ? '쪽지는 등록됐어요. 목록을 새로 불러오지 못했어요.' : '쪽지를 불러오지 못했어요.';
    retry.hidden = false;
  } finally {
    if (request === revision) {
      notes.setAttribute('aria-busy','false');
      syncPager();
    }
  }
}
toggle.addEventListener('click', () => {
  composeStatus.textContent = '';
  compose.showModal();
});
document.querySelector('#close-compose').addEventListener('click', () => compose.close());
compose.addEventListener('close', () => toggle.focus());
form.elements.body.addEventListener('input', () => { counter.value = form.elements.body.value.length + '/50'; });
retry.addEventListener('click', () => loadNotes(pendingPage ?? cursors));
newer.addEventListener('click', () => { if (cursors.length > 1) loadNotes(cursors.slice(0,-1)); });
older.addEventListener('click', () => { if (next !== null) loadNotes([...cursors,next]); });
form.addEventListener('submit', async event => {
  event.preventDefault();
  const send = form.querySelector('[type=submit]');
  if (send.disabled) return;
  send.disabled = true;
  composeStatus.textContent = '';
  try {
    const response = await fetch(endpoint, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(Object.fromEntries(new FormData(form)))});
    const result = await response.json();
    if (!response.ok) {
      composeStatus.textContent = result.message || '쪽지를 붙이지 못했어요.';
      return;
    }
    form.elements.body.value = '';
    counter.value = '0/50';
    compose.close();
    await loadNotes([null], result.note);
  } catch { composeStatus.textContent = '전송 결과를 확인할 수 없어요. 창을 닫고 게시판을 확인해 주세요.'; }
  finally { send.disabled = false; }
});

const panels = plaza.querySelectorAll('[data-panel]');
const destinations = menu.querySelectorAll('[data-go]');
menu.addEventListener('click', event => {
  const choice = event.target.closest('[data-go]');
  if (!choice || choice.dataset.go === plaza.dataset.room) return;
  const room = choice.dataset.go;
  plaza.dataset.room = room;
  for (const button of destinations) button.setAttribute('aria-pressed', String(button === choice));
  for (const panel of panels) panel.hidden = panel.dataset.panel !== room;
  if (room === 'guild' && !plaza.hasAttribute('data-static-release')) loadNotes([null]);
});
