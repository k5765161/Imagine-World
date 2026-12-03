'use strict';
(() => {
const $=id=>document.getElementById(id);
const data=window.seasons;
const book=$('book'),spread=$('spread'),photos=$('photos'),locations=$('locations'),tarot=$('tarot');
let page=0,focusFrom=null,turning=false;
function node(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
function picture(src,alt,cls){const im=node('img',cls);im.src=src;im.alt=alt;im.loading='lazy';im.decoding='async';return im;}
const city=$('city'),controls=$('city-controls'),room=$('room');
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function openSurface(surface,trigger,heading){
  focusFrom=trigger;
  surface.hidden=false;
  room.scrollTop=0;
  controls.inert=true;
  tarot.inert=true;
  city.classList.add(surface===book?'reading':'viewing');
  heading.focus({preventScroll:true});
}
function putBack(surface){
  if(surface.hidden||surface.classList.contains('putting-back'))return;
  const state=surface===book?'reading':'viewing';
  const close=()=>{
    surface.hidden=true;surface.classList.remove('putting-back');city.classList.remove(state);
    controls.inert=false;tarot.inert=false;
    const trigger=focusFrom;focusFrom=null;if(surface===book){room.scrollTop=0;$('world-title').focus({preventScroll:true});}else trigger?.focus({preventScroll:true});
  };
  if(reducedMotion()){close();return;}
  surface.classList.add('putting-back');setTimeout(close,surface===book?370:240);
}
$('close-book').addEventListener('click',()=>putBack(book));
$('close-photos').addEventListener('click',()=>putBack(photos));
$('close-location').addEventListener('click',()=>putBack(locations));
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||$('invitation').open)return;
  if(!book.hidden)putBack(book);else if(!photos.hidden)putBack(photos);else if(!locations.hidden)putBack(locations);
});
function showDesk(on){
  city.hidden=on;tarot.hidden=!on;
  room.scrollTop=0;
  if(on){resetReading(false);$('look-up').focus({preventScroll:true});}
  else $('open-cards').focus({preventScroll:true});
}
$('open-cards').addEventListener('click',()=>showDesk(true));
$('look-up').addEventListener('click',()=>showDesk(false));
const peopleMode=$('show-people'),sceneMode=$('show-scenes');
function chooseLayer(people){
  peopleMode.setAttribute('aria-pressed',String(people));
  sceneMode.setAttribute('aria-pressed',String(!people));
  $('landmarks').hidden=!people;
  $('people-intro').hidden=!people;
  $('district').hidden=people;
}
peopleMode.addEventListener('click',()=>chooseLayer(true));
sceneMode.addEventListener('click',()=>chooseLayer(false));
const bookFields={chapter:'chapter',title:'book-title',text:'book-text',image:'book-art',caption:'book-caption',english:'book-english'};
const previousPage=$('prev-page'),nextPage=$('next-page');
const mobilePage=matchMedia('(max-width:760px)');
function writePage(index,root=document){
  const p=data.book[index];
  const field=key=>root.querySelector('#'+bookFields[key]);
  for(const key of ['chapter','title','text','caption']){const e=field(key);if(e)e.textContent=p[key];}
  const image=field('image');if(image){if(image.getAttribute('src')!==p.image)image.src=p.image;image.alt=p.alt;}
  const english=field('english');if(english)english.hidden=index!==0;
}
function showPage(index){
  page=index;writePage(index);
  $('folio').textContent=String(page+1).padStart(2,'0')+' / '+String(data.book.length).padStart(2,'0');
  previousPage.disabled=page===0;nextPage.disabled=page===data.book.length-1;
}
function leaf(index,kind){
  const outer=node('div');
  const selectors=kind==='whole'?['.manuscript','.illustration']:[kind==='right'?'.illustration':'.manuscript'];
  for(const selector of selectors)outer.append(spread.querySelector(selector).cloneNode(true));
  writePage(index,outer);
  outer.querySelectorAll('[id]').forEach(e=>{e.classList.add('replica-'+e.id);e.removeAttribute('id');});
  outer.querySelector('.book-ribbon')?.remove();
  return outer;
}
async function turn(index,trigger){
  if(turning||index<0||index>=data.book.length)return;
  if(reducedMotion()||!spread.animate){showPage(index);return;}
  turning=true;
  spread.classList.add('turning');
  const forward=index>page,full=mobilePage.matches;
  const side=full?'whole':forward?'right':'left';
  const reverse=full?'whole':forward?'left':'right';
  const beneath=leaf(index,side),front=leaf(page,side),back=leaf(index,reverse);
  const group=node('div','page-turn '+(forward?'forward':'backward')+(full?' full-sheet':''));
  const sheet=node('div','turn-sheet');
  group.setAttribute('aria-hidden','true');
  beneath.className='uncovered-page';front.className='turn-face turn-front';back.className='turn-face turn-reverse';
  sheet.append(front,back);group.append(beneath,sheet);
  const height=spread.getBoundingClientRect().height;
  spread.style.minHeight=height+'px';
  if(full)group.style.setProperty('--paper-height',height+'px');
  if(pageArtwork[index]?.decode)try{await pageArtwork[index].decode();}catch{/* keep the existing fallback */}
  if(book.hidden||book.classList.contains('putting-back')){spread.style.removeProperty('min-height');spread.classList.remove('turning');turning=false;return;}
  spread.append(group);
  const direction=forward?-1:1;
  const movement=sheet.animate([
    {transform:'rotateY(0deg)',offset:0},
    {transform:'rotateY('+(direction*76)+'deg)',offset:.45},
    {transform:'rotateY('+(direction*151)+'deg)',offset:.79},
    {transform:'rotateY('+(direction*180)+'deg)',offset:1}
  ],{duration:900,easing:'cubic-bezier(.35,.13,.37,1)',fill:'forwards'});
  try{await movement.finished;}catch{/* restore the stable spread */}
  showPage(index);
  group.remove();spread.style.removeProperty('min-height');spread.classList.remove('turning');turning=false;
  if(!book.hidden&&document.activeElement===trigger&&trigger.disabled)(forward?previousPage:nextPage).focus({preventScroll:true});
}
previousPage.addEventListener('click',e=>turn(page-1,e.currentTarget));
nextPage.addEventListener('click',e=>turn(page+1,e.currentTarget));
$('open-book').addEventListener('click',e=>openSurface(book,e.currentTarget,$('book-title')));
document.querySelector('.brand').addEventListener('click',()=>{const href=new URL('../../?intro=1',location.href);if(window.top===window)location.assign(href);else window.top.location.href=href.href;});
function photoViewer(surface,prefix){
  const field=name=>$(prefix+'-'+name);
  let item=null,index=0;
  function render(target){
    index=(target+item.photos.length)%item.photos.length;
    const record=item.photos[index],image=field('img');
    image.src=record.file;image.alt=record.alt;
    image.classList.toggle('portrait-plate',prefix==='photo'&&index===0);
    const albumCaption=['첫인상','살아가는 동네','머무는 공간','일하는 곳','일 밖의 시간'];
    field('caption').textContent=prefix==='photo'&&invitationEnabled?albumCaption[index]??record.name:record.name;
    field('count').textContent=(index+1)+' / '+item.photos.length;
    field('nav').hidden=item.photos.length<2;
  }
  $('previous-'+prefix).addEventListener('click',()=>render(index-1));
  $('next-'+prefix).addEventListener('click',()=>render(index+1));
  return (entry,origin)=>{
    item=entry;
    field('kicker').textContent=prefix==='photo'?(invitationEnabled?'일상의 기록':'인물 사진첩'):item.kind==='company'?'예린 엔터의 공간':item.kind==='district'?'프로그램 구역 · 참고 사진':'서울의 장소';
    field('title').textContent=item.name;
    if(prefix==='location')$('close-location').textContent=item.kind==='district'?'약도로 돌아가기':sceneMode.getAttribute('aria-pressed')==='true'?'장면으로 돌아가기':'서울 야경으로 돌아가기';
    field('desc').textContent=prefix==='photo'?item.desc+' · '+item.home:item.desc;
    const work=field('work');work.replaceChildren();
    if(item.work?.url){const a=node('a','',item.work.label);a.href=item.work.url;a.target='_blank';a.rel='noopener noreferrer';work.append(a);}
    else if(item.kind==='district')work.textContent='프로그램 이야기는 아직 연결되지 않았어요.';
    else work.textContent=invitationEnabled?(prefix==='photo'?'이 사람의 이야기는 공개 후 이곳에서 만날 수 있어요.':'이곳의 장면은 아직 공개되지 않았어요.'):(item.work?.label??'관련 작품')+' · 공개 후 연결';
    field('contact').replaceChildren(...item.photos.slice(1,4).map(photo=>picture(photo.file,'','')));
    render(0);openSurface(surface,origin,field('title'));
  };
}
const openPerson=photoViewer(photos,'photo'),openLocation=photoViewer(locations,'location');
for(const item of data.people){
  const b=node('button','pin person');
  b.type='button';
  b.style.setProperty('--x',item.position[0]+'%');
  b.style.setProperty('--y',item.position[1]+'%');
  b.append(picture(item.image,'','pin-face'),node('span','pin-name',item.name));
  b.addEventListener('click',()=>openPerson(item,b));
  $('landmarks').append(b);
}
for(const item of data.district){
  const b=node('button','district-marker');
  b.type='button';b.dataset.place=item.id;
  b.style.setProperty('--plot-x',item.x+'%');b.style.setProperty('--plot-y',item.y+'%');
  b.setAttribute('aria-label',item.name+' 배경 사진');
  b.append(picture(item.photos[0].file,'','district-thumbnail'),node('span','district-name',item.name));
  b.addEventListener('click',()=>openLocation(item,b));
  $('district-markers').append(b);
}
chooseLayer(true);
const dailyCards=[
  ['0','✧','The Fool','바보','아직 답을 몰라도 괜찮아요. 오늘은 처음 해보는 작은 일 하나를 골라 보세요.'],
  ['VI','◇','The Lovers','연인','상대가 알아주길 바라던 마음을, 먼저 한 문장으로 건네 보는 건 어때요?'],
  ['VII','✦','The Chariot','전차','해야 할 일이 많다면 하나만 골라 보세요. 오늘의 속도는 당신이 정해도 돼요.'],
  ['VIII','❖','Strength','힘','오늘의 용기는 버티는 것보다, 나한테 너무 엄격하지 않는 데서 시작할지도 몰라요.'],
  ['XIV','≈','Temperance','절제','서두르던 일과 미뤄둔 쉼 사이에, 내게 맞는 시간을 조금 남겨 보세요.'],
  ['XVII','✷','The Star','별','진전이 잘 보이지 않는 날에도, 오늘 좋아했던 순간 하나는 기억해 둬도 좋아요.'],
  ['XVIII','☾','The Moon','달','아직 마음이 흐릿하다면 결론을 미뤄도 괜찮아요. 무엇이 불편한지부터 살펴보세요.'],
  ['XIX','☼','The Sun','태양','좋았던 일이 있다면 특별한 날까지 아껴두지 말고, 오늘 한 사람과 나눠 보세요.']
];
const tarotKey='yerun.seasons.daily-tarot.v1';
const dayInSeoul=(now=Date.now())=>new Date(now+9*60*60*1000).toISOString().slice(0,10);
const drawButton=$('draw-card'),deck=$('daily-draw'),reading=$('daily-reading');
let lastDraw=null;
function dailyCard(now){
  const date=dayInSeoul(now);
  if(lastDraw?.date===date)return dailyCards[lastDraw.index];
  let saved;try{saved=JSON.parse(localStorage.getItem(tarotKey));}catch{}
  if(saved?.date===date&&Number.isInteger(saved.index)&&dailyCards[saved.index])lastDraw=saved;
  else{
    lastDraw={date,index:Math.floor(Math.random()*dailyCards.length)};
    try{localStorage.setItem(tarotKey,JSON.stringify(lastDraw));}catch{}
  }
  return dailyCards[lastDraw.index];
}
function resetReading(focus=true){
  deck.hidden=false;reading.hidden=true;tarot.classList.remove('card-drawn');
  if(focus)drawButton.focus({preventScroll:true});
}
drawButton.addEventListener('click',()=>{
  if(!reading.hidden)return;
  const [num,symbol,english,name,message]=dailyCard();
  for(const [id,value] of [['draw-number',num],['draw-symbol',symbol],['draw-english',english],['draw-name',name],['draw-message',message]])$(id).textContent=value;
  deck.hidden=true;reading.hidden=false;tarot.classList.add('card-drawn');
  $('draw-name').focus({preventScroll:true});
});
$('put-card-back').addEventListener('click',()=>resetReading());
$('open-film').addEventListener('click',e=>{
  const river=data.places.find(place=>place.name==='한강공원');
  if(river)openLocation(river,e.currentTarget);
});
const music=data.music,audio=$('track'),play=$('play'),vol=$('volume');
if(music?.src){
  play.hidden=$('volume-label').hidden=false;document.querySelector('.music').removeAttribute('data-pending');
  audio.src=music.src;audio.volume=Number(vol.value);$('track-label').textContent=music.title;play.disabled=vol.disabled=false;play.textContent='▶';
  play.addEventListener('click',async()=>{try{if(audio.paused)await audio.play();else audio.pause();}catch{$('track-label').textContent='음악을 불러오지 못했어요';}});
  window.yerunPublicAutoplay?.(audio, () => audio.play(), {skip:target => play.contains(target) || vol.contains(target)});
  vol.addEventListener('input',()=>{audio.volume=Number(vol.value);});
  ['pause','play','ended'].forEach(event=>audio.addEventListener(event,()=>{play.classList.toggle('playing',!audio.paused);play.textContent=audio.paused?'▶':'Ⅱ';play.setAttribute('aria-label',audio.paused?'음악 재생':'음악 일시 정지');}));
}
// The PC preview uses the same page at desktop dimensions; leave the mobile tour unchanged.
const invitationEnabled=matchMedia('(min-width:761px)').matches;
document.body.classList.toggle('seasons-pc',invitationEnabled);
if(!invitationEnabled){play.hidden=false;$('track-label').textContent=music?.src?music.title:'음악 공개 예정';}
{
  const dialog=$('invitation'),desk=$('reopen-invitation'),sealed=$('invitation-closed'),paper=$('invitation-paper');
  const opener=$('open-invitation'),accept=$('accept-invitation'),skip=$('skip-invitation'),close=$('close-invitation');
  const storageKey='yerun.seasons.pc.invitation.enteredAt.v1',day=24*60*60*1000;
  let replay=false,entering=false,opening=false;
  function visited(){
    try{const entered=Number(localStorage.getItem(storageKey)),age=Date.now()-entered;
      return Number.isFinite(entered)&&entered>0&&age>=0&&age<day;}
    catch{return false;}
  }
  function showPaper(){
    if(opening||entering)return;
    const unfold=()=>{
      opening=false;sealed.classList.remove('opening');
      if(!dialog.open||entering)return;
      sealed.hidden=true;paper.hidden=false;
      $('invitation-heading').focus({preventScroll:true});
    };
    if(reducedMotion()){unfold();return;}
    opening=true;sealed.classList.add('opening');
    setTimeout(unfold,170);
  }
  function openInvitation(asReplay){
    replay=asReplay;
    dialog.classList.toggle('first-invitation',!asReplay);
    dialog.classList.remove('leaving');
    sealed.hidden=asReplay;paper.hidden=!asReplay;skip.hidden=asReplay;accept.hidden=asReplay;close.hidden=!asReplay;
    dialog.showModal();
    (asReplay?$('invitation-heading'):opener).focus({preventScroll:true});
  }
  function finish(){
    if(entering||!dialog.open||replay)return;
    entering=true;
    try{localStorage.setItem(storageKey,String(Date.now()));}catch{/* Browser storage is optional. */}
    const reveal=()=>{
      dialog.close();dialog.classList.remove('leaving');entering=false;
      $('world-title').focus({preventScroll:true});
    };
    if(reducedMotion()){reveal();return;}
    dialog.classList.add('leaving');
    setTimeout(reveal,280);
  }
  function returnToDesk(){
    if(!replay||!dialog.open)return;
    dialog.close();desk.focus({preventScroll:true});
  }
  opener.addEventListener('click',showPaper);
  accept.addEventListener('click',finish);skip.addEventListener('click',finish);
  close.addEventListener('click',returnToDesk);
  dialog.addEventListener('cancel',e=>{e.preventDefault();returnToDesk();});
  desk.addEventListener('click',()=>openInvitation(true));
  desk.hidden=false;
  if(invitationEnabled&&!visited())openInvitation(false);
}

const pageArtwork=data.book.map(chapter=>{const image=new Image();image.src=chapter.image;return image;});
showPage(0);
$('close-book').disabled=false;

})();
