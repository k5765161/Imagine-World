import {startClock} from './season.mjs?v=1a19452892';
import {mix} from './listen.mjs?v=6d28bf9ab1';
import {setupPlaces} from './places.mjs?v=9b6d2d1ed7';
import {setupGrove} from './grove.mjs?v=382e895f8c';
import {mountRooms} from './rooms.mjs?v=bafd007b5f';
import {mountPastimes} from './pastimes.mjs?v=081e98b7d3';
import {prepareTheatre,prepareGallery,setupVignette} from './theatre.mjs?v=44bd8c1c94';
import {weather} from './wind.mjs?v=624112cb7f';
import {setupScreen,sail,cancelPassage,crossWater} from './entrance.mjs?v=7';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const icon = id => '<svg aria-hidden="true" class="icon"><use href="#i-'+id+'"/></svg>';
const stage = $('#universe'), body = document.body;
const worlds = {entrance:'꿈이 시작되는 곳',gate:'햇살과 별 사이',frontia:'프론티아 · 강변의 책 축제',crack:'크랙 · 하늘바다',grove:'마음의 나무'};
mountRooms(icon);
const onPanel=mountPastimes(icon);
const placesView=setupPlaces(icon);
let visits;
function prepareVisits(){
  return visits??=import('./visits.mjs?v=34652ef0dc').then(m=>m.setupVisits($('#visits'))).catch(()=>()=>{});
}
if(document.readyState==='complete')prepareVisits();
else window.addEventListener('load',prepareVisits,{once:true});
const sound=mix($('#song'),icon);
const grove=setupGrove(sound.chime);
const vignette=setupVignette(sound.vignette);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const toggle = $('#animate');
toggle.checked=!motion.matches;
try{if(localStorage.getItem('yerun:scenery')==='off')toggle.checked=false}catch{}
const enhanced = new URLSearchParams(location.search).get('motion')!=='original';
const sky = weather($('#weather'),enhanced);
if(enhanced){
  for(const type of ['pointerenter','focus'])$('#unlock').addEventListener(type,()=>sky.focus('gate'));
  for(const type of ['pointerleave','blur'])$('#unlock').addEventListener(type,()=>sky.focus(''));
}
function effects(){
  body.classList.toggle('still', !toggle.checked);
  sky.setPlaying(toggle.checked);
}
toggle.onchange=()=>{try{localStorage.setItem('yerun:scenery',toggle.checked?'on':'off')}catch{}effects()};
motion.onchange=()=>{toggle.checked=!motion.matches;effects()};
effects();

// Align both hit areas and their inscriptions with the actual painted thresholds,
// including portrait, square, and ultrawide crops.
function fit(){
  const rect=stage.getBoundingClientRect(), image=$('#gate-art img');
  const width=rect.width,height=rect.height;
  const tall=matchMedia('(max-aspect-ratio:4/5)').matches;
  const w=image.offsetWidth,h=image.offsetHeight;
  if(!width||!height)return;
  const fromCenter=(ratio,size,screen)=>50+(ratio-.5)*100*size/screen;
  const left=fromCenter(tall?.271:.284,w,width);
  const right=fromCenter(tall?.73:.717,w,width);
  const paintY=fraction=>(image.offsetTop+(fraction-.5)*h)*100/height;
  const top=Math.max(2,paintY(tall?.288:.1));
  const base=paintY(tall?.632:.726);
  stage.style.setProperty('--dx',left+'%');
  stage.style.setProperty('--nx',right+'%');
  stage.style.setProperty('--high',top+'%');
  const titleHeight=$('#sun .door-name').offsetHeight;
  const label=Math.min(96-100*titleHeight/height,base+(tall?5.8:4.7));
  for(const el of all('.door')){
    el.style.height=(Math.max(tall?84:93,label+100*titleHeight/height)-top)+'%';
    el.querySelector('.door-name').style.top=(label-top)*height/100+'px';
  }
  sky.resize(width,height,left/100,right/100,base/100,tall,paintY(tall?.32:.155)/100);
}
new ResizeObserver(fit).observe(stage);
$('#gate-art img').onload=fit;
document.fonts.ready.then(fit);
fit();
let current='entrance',chapter='',rev=0;
const books={books:'프론티아 · 작품 책장',seasons:'사랑의 반경',shore:'파도역의 여름',post:'눈꽃 우체국'};
const halls={theatre:'이야기 극장',gallery:'인물 갤러리'};
function focusDoor(name=''){
  body.dataset.lit=name;sky.focus(name);
}
for(const a of all('.door')){
  for(const event of ['pointerenter','focus']) a.addEventListener(event,()=>focusDoor(a.dataset.go));
  for(const event of ['pointerleave','blur']) a.addEventListener(event,()=>focusDoor());
}
function closeAll(){for(const d of all('dialog[open]')) d.close()}
function appear(world,book=''){
  const previous=current;
  current=world;
  chapter=body.dataset.chapter=book;
  for(const item of all('[data-book]'))item.hidden=item.dataset.book!==book;
  const back=$('.return'),night=world==='crack';
  const atBook=world==='frontia'&&book&&book!=='books';
  back.dataset.go=atBook?'books':book?world:'gate';
  back.innerHTML=!book?icon('portal')+'두 세계의 문':night?icon('moon')+'하늘바다':atBook?icon('book')+'세계관 선택':icon('sun')+'강변의 책 축제';
  placesView.enter(world,book,previous,back);
  const places=$('#places');
  const inside=night||world==='frontia';
  places.hidden=!inside;
  $('#feedback-link').hidden=!inside;
  places.open=false;
  $('#places summary span').textContent=(night?'크랙':'프론티아')+' 둘러보기';
  for(const el of all('#places [data-room]'))el.hidden=el.dataset.room!==world||el.dataset.go===book;
  for(const el of all('#directory .world-links button')){
    const target=el.dataset.go;
    el.hidden=target==='gate'?world==='gate':world==='grove'?target!==back.dataset.go:world!=='gate'&&!(target===world&&book);
  }
  $('#directory .menu-brand').disabled=world==='entrance';
  setMusic(world);
  closeAll();
  focusDoor();
  body.dataset.world=world;
  sky.setWorld(world,book);
  for(const id in worlds){
    const active=id===world;
    $('#'+id).classList.toggle('active',active);
    $('#'+id).inert=!active;
    $('#'+id).setAttribute('aria-hidden',String(!active));
    $('#'+id+'-art').classList.toggle('active',active);
  }
  grove.enter(world==='grove');
  if(book==='theatre')prepareTheatre();
  if(book==='gallery')prepareGallery();
  document.title=world==='entrance'?'여린엔터 | Yeorin Ent.':(book?(books[book]||halls[book]):worlds[world])+' | 여린엔터';
  $('meta[name=theme-color]').content=world==='frontia'?'#f7eeee':'#101735';
  $('#'+world+(world==='frontia'||world==='crack'?' [data-book]:not([hidden])':'')+' h1').focus({preventScroll:true});
  if(location.hash==='#palace'&&world==='crack')$('header [data-dialog="listening"]').click();
  fit();
}
function warm(world,book=''){
  const image=world==='frontia'||world==='crack'?$('#'+world+'-art img[data-book="'+book+'"]'):$('#'+world+'-art img');
  if(!image.src){
    for(const source of image.parentElement.querySelectorAll('source[data-srcset]'))source.srcset=source.dataset.srcset;
    image.src=image.dataset.src;
  }
  return image.decode().catch(()=>{});
}
async function change(first=false){
  const route=location.hash.slice(1);
  const id=route==='guild'?'crack':route==='works'?'books':['albums','guestbook','novels'].includes(route)?'frontia':route;
  if(id!==route)history.replaceState(null,'','#'+id);
  const panel=route==='guestbook'?'letters':route==='albums'||route==='novels'?'sleeves':'';
  function openLegacy(){
    if(!panel)return;
    document.querySelector('#places [data-room="frontia"][data-dialog="'+panel+'"]')?.click();
  }
  const book=Object.hasOwn(books,id)||Object.hasOwn(halls,id)?id:'';
  const next=Object.hasOwn(books,id)?'frontia':(Object.hasOwn(halls,id)||id==='observatory'||id==='palace')?'crack':Object.hasOwn(worlds,id)?id:'entrance';
  const arriveAtPage=()=>{appear(next,book);openLegacy()};
  const ticket=++rev;
  cancelPassage();
  if(!first && current===next && chapter===book){
    openLegacy();
    if(id==='palace')$('header [data-dialog="listening"]').click();
    for(const el of [$('#flash'),$('#gate-art')])el.getAnimations().forEach(a=>a.cancel());
    return;
  }
  const entering=current==='gate'&&(next==='frontia'||next==='crack');
  // Start the small silhouette alongside the panorama, before its decode completes.
  if(next==='crack'&&!book&&!$('#shore-poster')){
    const link=document.createElement('link');
    link.id='shore-poster';
    link.rel='preload';
    link.as='image';
    link.href=new URL('./companion/whale.webp?v=2',import.meta.url).href;
    document.head.append(link);
  }
  const wait=warm(next,book);
  const compact=matchMedia('(pointer:coarse), (max-width: 1024px), (max-height: 570px)').matches;
  const throughDoor=(current==='entrance'&&next==='gate')||(entering&&!book);
  if(enhanced&&!first&&toggle.checked&&throughDoor){
    // Opening the phone in fullscreen can change both picture sources and the crop.
    const opening=next==='gate'&&screenReady();
    const ready=opening?Promise.all([wait,Promise.race([opening,new Promise(r=>setTimeout(r,450))])]):wait;
    await Promise.race([ready,new Promise(resolve=>setTimeout(resolve,1200))]);
    if(ticket!==rev)return;
    const arrive=()=>{if(ticket===rev)arriveAtPage()};
    if(!toggle.checked||document.hidden)return arrive();
    return crossWater(stage,next,arrive,compact);
  }
  if(first||!toggle.checked||compact){
    if(!first){
      await Promise.race([wait,new Promise(resolve=>setTimeout(resolve,1200))]);
      if(ticket!==rev)return;
      for(const el of [$('#flash'),$('#gate-art')])el.getAnimations().forEach(a=>a.cancel());
    }
    arriveAtPage();
    return;
  }
  if(current==='entrance'&&next==='gate'){
    await Promise.race([wait,new Promise(resolve=>setTimeout(resolve,1200))]);
    if(ticket!==rev)return;
    $('#flash').getAnimations().forEach(a=>a.cancel());
    if(!toggle.checked){
      arriveAtPage();return;
    }
    return sail(stage,()=>{if(ticket===rev)arriveAtPage()});
  }
  const bright=next==='frontia';
  const color=next==='gate'?'#1b214a':bright?'#fff6e8':'#101329';
  const x=entering?getComputedStyle(stage).getPropertyValue(bright?'--dx':'--nx'):'50%';
  const flash=$('#flash');
  flash.getAnimations().forEach(a=>a.cancel());
  flash.style.background=entering?'radial-gradient(circle at '+x+' 48%, '+(bright?'#fff':'#526ca8')+' 0%, '+color+' 41%)':color;
  const ghost=flash.animate([{opacity:0},{opacity:1}],{duration:entering?530:300,easing:'ease-in',fill:'forwards'});
  const zoom=entering?$('#gate-art').animate([
    {transform:'scale(1)',transformOrigin:x+' 48%'},
    {transform:'scale(2.55)',transformOrigin:x+' 48%'}
  ],{duration:610,easing:'cubic-bezier(.62,.04,.9,.42)',fill:'forwards'}):null;
  await Promise.all([ghost.finished.catch(()=>{}),Promise.race([wait,new Promise(r=>setTimeout(r,1600))])]);
  if(ticket!==rev){zoom?.cancel();return}
  arriveAtPage();
  zoom?.cancel();
  ghost.cancel();
  flash.animate([{opacity:1},{opacity:.94,offset:.13},{opacity:0}],{duration:entering?740:540,easing:'ease-out'});
}
window.addEventListener('hashchange',()=>change());

function preload(){
  if(navigator.connection?.saveData)return;
  for(const key of ['frontia','crack'])if(key!==current)warm(key);
}
if(document.readyState==='complete')preload();else addEventListener('load',preload,{once:true});
for(const d of all('dialog')){
  d.querySelector('.x').onclick=()=>d.close();
  d.addEventListener('click',e=>{
    if(e.target!==d)return;
    const b=d.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close();
  });
}
// Internal scene controls are native buttons, including the contextual return.
function navigate(event){
  if(event.defaultPrevented||event.button>1)return;
  const button=event.currentTarget, hash=button.dataset.go;
  const url=hash?'#'+hash:button.dataset.visit;
  if(event.button===1||event.ctrlKey||event.metaKey||event.shiftKey){
    window.open(url,'_blank','noopener,noreferrer');
    return;
  }
  closeAll();
  if(hash)location.hash=hash;
  else {if(url==='frontia/world/')visitProgramme();location.assign(url)}
}
for(const button of all('button[data-go],button[data-visit]')){
  button.addEventListener('click',navigate);
  button.addEventListener('auxclick',navigate);
}
for(const link of all('#directory a'))link.onclick=closeAll;
for(const el of all('[data-dialog]'))el.onclick=()=>{
  if(el.dataset.dialog==='tarot'&&current!=='crack')return;
  closeAll();
  const dest=$('#'+el.dataset.dialog);
  if(dest.id==='directory'){
    $('#places').open=el.closest('.extras')!==null;
    prepareVisits().then(show=>show());
  }
  if(dest.id==='listening') prepareAudio();
  onPanel(dest.id);
  dest.showModal();
  grove.open(dest.id);
  if(dest.id==='window-seat')vignette();
  dest.scrollTop=0;
};
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||$('dialog[open]')||placesView.leave()||document.fullscreenElement)return;
  if(stage.dataset.passage)location.hash=stage.dataset.passage;
  else if(stage.classList.contains('crossing')||current==='gate')location.hash='entrance';
  else if(chapter||current==='grove')location.hash=$('.return').dataset.go;
  else if(current!=='entrance')location.hash='gate';
});
const screenReady=setupScreen(icon);
// Entering a scored world starts its music. Book changes preserve the player.
const catalog={
  frontia:[
    ['나는 잘 모르겠어','마음의 이야기','frontia/albums/i-dont-know.mp3','frontia/albums/stories-of-the-heart.webp',212],
    ['나의 아이야','마음의 이야기','frontia/albums/my-child.mp3','frontia/albums/stories-of-the-heart.webp',235]
  ],
  crack:[]
};
const player=$('#song'),seek=$('#seek');
let active=0,tracks=[],audioWorld=null,generation=0;
const time=n=>Math.floor(n/60)+':'+(Math.floor(n)%60).toString().padStart(2,'0');
function fill(el){el.style.setProperty('--fill',Number(el.value)*100/Number(el.max)+'%')}
function position(){
  if(!tracks.length)return;
  const length=Number.isFinite(player.duration)?player.duration:tracks[active][4];
  seek.max=length;
  if(player.readyState>0)cueTime=player.currentTime;
  seek.value=player.currentTime||cueTime;
  fill(seek);
  $('#elapsed').textContent=time(+seek.value);
  $('#length').textContent=time(Math.round(length));
  seek.setAttribute('aria-valuetext',time(player.currentTime)+' / '+time(length));
}
function update(){
  const playing=tracks.length>0&&!player.paused&&!player.ended;
  body.classList.toggle('playing',playing);
  $('.trackname').textContent=tracks[active]?.[0]||'';
  $('#forest-control').hidden=current!=='grove'||!tracks.length;
  $('#forest-control span').textContent=$('.trackname').textContent;
  $('.mini').hidden=!playing||isBlurb();
  all('.toggle').forEach(el=>{
    el.innerHTML=icon(playing?'pause':'play');
    el.setAttribute('aria-label',playing?'일시정지':'재생');
  });
  if(playing)$('#resume').hidden=true;
  all('.track').forEach((el,n)=>el.setAttribute('aria-current',String(n===active)));
}
function prepareAudio(){
  if(tracks.length&&!player.hasAttribute('src'))player.src=tracks[active][2];
}
function pick(n){
  if(!tracks.length)return;
  cueTime=0;
  active=(n+tracks.length)%tracks.length;
  const [title,album,src,photo]=tracks[active];
  $('#now').textContent=title;
  $('#credit').textContent=album;
  $('.cover').src=photo;
  if(player.hasAttribute('src')&&player.getAttribute('src')!==src)player.src=src;
  position();update();
}
async function play(resuming=false){
  if(!tracks.length)return;
  const mine=generation;
  $('#error').textContent='';
  prepareAudio();
  try{await player.play()}
  catch(e){
    if(e.name==='AbortError'||generation!==mine)return;
    if(resuming){
      $('#resume').textContent=player.currentTime>0?'이어서 듣기':'음악 재생';
      $('#resume').hidden=false;return;
    }
    $('#error').textContent='재생하지 못했어요. 곡을 다시 선택해 주세요.';
    if(!$('#listening').open){closeAll();$('#listening').showModal()}
  }
}
function choose(n){if(n!==active){pick(n);play()}else if(player.paused)play();else player.pause()}
const shelfKey='yerun:disc-on-shelf:2';
const shelf=new Map();
let cueTime=0;
function remember(){
  if(!tracks.length)return;
  shelf.set(audioWorld,{track:active,at:player.currentTime||cueTime,playing:!player.paused&&!player.ended,when:Date.now()});
}
function visitProgramme(){
  remember();
  const before=shelf.get('frontia');
  if(!before)return;
  try{sessionStorage.setItem(shelfKey,JSON.stringify({...before,when:Date.now()}))}catch{}
}
function fromProgramme(){
  try{
    const v=JSON.parse(sessionStorage.getItem(shelfKey));sessionStorage.removeItem(shelfKey);
    if(!v||Date.now()-v.when>21600000||!['#books','#frontia','#seasons'].includes(location.hash))return;
    const path=new URL(document.referrer||location.href);
    if(path.origin!==location.origin||!path.pathname.includes('/frontia/world/'))return;
    if(Number.isFinite(v.at)&&v.at>=0&&Number.isInteger(v.track)&&catalog.frontia[v.track])shelf.set('frontia',v);
  }catch{}
}
function isBlurb(){return current==='frontia'&&chapter!==''&&chapter!=='books'}
function setMusic(world){
  const next=['frontia','crack','grove'].includes(world)?world:'foyer';
  sound.change(next==='foyer'?'':next); // Sounds follow the scenery independently of the record.
  const link=$('header [data-dialog="listening"]');
  link.hidden=next==='foyer'||isBlurb();
  const name=next==='grove'?'소리 설정':'음악실';
  link.title=name;link.setAttribute('aria-label',name);link.lastChild.textContent=name;
  if(next==='grove'){
    $('#listening-title').textContent='숲의 소리';
    $('#song-level').hidden=!tracks.length;
    update();return;
  }
  if(tracks.length)$('#listening-title').textContent=next==='frontia'?'프론티아 음악실':'크랙 음악실';
  // Opening a book is only a change of scene. Keep the same playing element.
  if(next===audioWorld){update();return}
  remember();
  generation++;
  player.pause();
  if(player.hasAttribute('src')){player.removeAttribute('src');player.load()}
  audioWorld=next;
  active=0;cueTime=0;
  tracks=catalog[next]||[];
  const foyer=next==='foyer';
  $('.studio').hidden=!tracks.length;
  $('.playlist').hidden=!tracks.length;
  $('#song-level').hidden=!tracks.length;
  $('#night-score').hidden=next!=='crack'||!!tracks.length;
  $('#resume').hidden=true;
  for(const el of all('.skip,#prev'))el.hidden=tracks.length<2;
  $('#error').textContent='';
  $('#track-list').replaceChildren();
  if(!tracks.length){
    if(!foyer)$('#listening-title').textContent='크랙 음악실';
    update();return;
  }
  const day=world==='frontia';
  $('#listening-title').textContent=day?'프론티아 음악실':'크랙 음악실';
  $('#genre').innerHTML=day?icon('sun')+'프론티아 <small>가요</small>':icon('moon')+'크랙 <small>애니메이션 음악</small>';
  tracks.forEach(([title,album,src,photo,seconds],n)=>{
    const row=document.createElement('button');
    row.className='track';
    row.innerHTML='<img loading="lazy" alt="" src="'+photo+'"><span>'+title+'<small>'+album+'</small></span><time>'+time(seconds)+'</time>';
    row.onclick=()=>choose(n);
    $('#track-list').append(row);
  });
  const held=shelf.get(next);
  pick(held?.track||0);
  if(held){
    cueTime=Math.min(held.at,tracks[active][4]);
    if(cueTime>0){prepareAudio();player.currentTime=cueTime;position()}
  }
  // A paused record stays paused, including returns through the gate.
  if(held ? held.playing : !chapter)play(true);
}
$('#resume').onclick=()=>play();
for(const el of all('.toggle'))el.onclick=()=>choose(active);
for(const el of all('.skip'))el.onclick=()=>{pick(active+1);play()};
$('#prev').onclick=()=>{pick(active-1);play()};
seek.oninput=()=>{player.currentTime=Number(seek.value);position()};
for(const evt of ['timeupdate','loadedmetadata','durationchange'])player.addEventListener(evt,position);
for(const evt of ['play','pause','playing','error','ended'])player.addEventListener(evt,update);
player.onended=()=>{if(active+1<tracks.length){pick(active+1);play()}};
let restoreSong=false;
addEventListener('pagehide',()=>{restoreSong=!player.paused;player.pause()});
addEventListener('pageshow',e=>{
  if(e.persisted&&tracks.length){
    try{sessionStorage.removeItem(shelfKey)}catch{}
    if(restoreSong)play(true);
  }
});
startClock(sound.season);
fromProgramme();
change(true);
