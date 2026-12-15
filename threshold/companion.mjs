// A single, continuous rig, with one decoder only while the cat moves.
const $ = s => document.querySelector(s);
const body = document.body;
const shore = $('#shore-model'), invitation = $('#shore-friend'), close = $('#close-friend');
const landscape = $('#crack-art');
const beside = $('#beside'), tarot = $('#tarot');
const photo = $('#crack-art .panorama img');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const calm = () => reduced.matches || body.classList.contains('still');
const oracle = document.createElement('div');
oracle.className = 'cat-perch';
oracle.id = 'oracle-friend';
oracle.inert = true;
tarot.querySelector('.oracle-room').prepend(oracle);
const contact=document.createElement('span');
contact.className='contact';
contact.setAttribute('aria-hidden','true');
close.prepend(contact);
// Keep the large shore pose in the painting while the close-up or tarot is open.
const shorePose=new Image(), indoorPose=new Image();
for(const pose of [shorePose,indoorPose]){
  pose.alt='';
  pose.className='star-kitten';
  pose.draggable=false;
  pose.decoding='async';
}
let still=indoorPose;
function imageURL(name){
  const url=new URL('./companion/'+name,import.meta.url);
  if(!/^(?:bank|hello|whale|listen|shore|stretch|nest|wash|drift|breeze|rain|snow|sigh|stir|purr)\./.test(name))url.search='?v=202';
  else if(name!=='bank.webp')url.search='?v=201';
  return url.href;
}
let stage=null, state='', paused=false, gift=false;
let clip=null, response=null, timer=0, timeout=0, generation=0, hover=0;
let download=null;
let petFrame=0, paintLayer=null;
const finePointer=matchMedia('(hover:hover) and (pointer:fine)');
let allowBlobs=typeof URL.createObjectURL==='function';
const film=new Map();
const budget=3000000;
let used=0;
function forget(name){
  const {url,size}=film.get(name);
  film.delete(name);used-=size;
  URL.revokeObjectURL(url);
}
function releaseFilm(){
  for(const name of film.keys())forget(name);
}
// Only the current motion needs a decoder. The last few compressed clips
// stay in a small memory cache that is discarded when the scene closes.
async function sourceFor(name,original,current){
  if(film.has(name)){
    const entry=film.get(name);
    film.delete(name);film.set(name,entry);
    return entry.url;
  }
  if(!allowBlobs || location.protocol==='file:' || /2g|3g/.test(navigator.connection?.effectiveType||''))return original;
  const request=new AbortController();
  download=request;
  try{
    const r=await fetch(original,{signal:request.signal,mode:'same-origin'});
    if(!r.ok || !current())return null;
    const planned=Number(r.headers.get('content-length'));
    if(planned>0 && planned<=budget){
      while(film.size && used+planned>budget)forget(film.keys().next().value);
    }
    const data=await r.blob();
    if(!current()||!data.size)return null;
    if(data.size>budget)return original;
    while(film.size && used+data.size>budget)forget(film.keys().next().value);
    const ref=URL.createObjectURL(data.slice(0,data.size,'video/webm'));
    film.set(name,{url:ref,size:data.size});
    used+=data.size;
    return ref;
  }catch{return current()?original:null}
  finally{if(download===request)download=null}
}
let playing='', requested='', prior='', alpha=null;
const actions=Object.fromEntries(Array.from(beside.querySelectorAll('[data-touch]'),b=>[b.dataset.touch,b]));
const report=beside.querySelector('.cat-voice');
const whispers={
  pet:'눈을 감고 손길에 머리를 기댑니다.',chin:'턱을 높이 들고 가만히 눈을 감습니다.',
  hand:'손을 살핀 뒤 조심스럽게 앞발을 얹습니다.',call:'한쪽 귀를 쫑긋 세우고 고개를 기울입니다.',
  blink:'눈을 천천히 두 번 감았다 뜹니다.',fish:'물고기 모양 간식을 받아먹고 입맛을 다십니다.',
  feather:'하얀 깃털을 눈으로 따라가다 앞발로 살짝 잡습니다.',rest:'앞발에 턱을 기대고 잠이 듭니다.'
};
let resting=false, waking=false, touches=0;
const wakeLabel=actions.rest.querySelector('span');
function restingPose(on){
  resting=on;
  actions.rest.setAttribute('aria-pressed',String(on));
  wakeLabel.textContent=on?'깨우기':'함께 쉬기';
  close.classList.toggle('curled',on);
}
const saveData = () => !!navigator.connection?.saveData;
const canIdle = () => stage && !paused && !document.hidden && !calm() && !saveData() && alpha!==false;

const charts = {
  'sky-sea':[800,470,438,154],
  'sky-sea-wide':[800,446,267,94],
  'sky-sea-mid':[520,295,397,135],
  'sky-sea-tall':[520,230,552,174]
};

// A distant point of light, in each painting's own coordinates.
// It stays part of the view. Nothing sits above the usual hit areas.
const glint=document.createElement('span');
glint.className='bay-glint';
glint.setAttribute('aria-hidden','true');
$('#crack').append(glint);
const veil=$('#night-window');
let touchAt=null,seenAt=null;
function glintAt(name,rect,frame,scale){
  const point={
    'sky-sea':[620,113],
    'sky-sea-wide':[546.5,84],
    'sky-sea-mid':[391,159],
    'sky-sea-tall':[355,243]
  }[name];
  const top=rect.top-frame.top+scale*point[1],left=rect.left-frame.left+scale*point[0];
  glint.style.left=Math.min(frame.width-12,left)+'px';
  glint.style.top=Math.max(Math.min(99,frame.height*.22),top)+'px';
}
function resetTouch(){touchAt=seenAt=null}
function onSky(e){
  return e.isPrimary && e.button===0 && stage===shore && !paused && !document.hidden &&
    body.matches('[data-world="crack"][data-chapter=""]') &&
    !e.target.closest('a,button,dialog,input,textarea,select,[role="button"]') && !$('dialog[open]');
}
// Keep the star tiny. Measure intent at contact, then tolerate a little finger drift.
document.addEventListener('pointerdown',e=>{
  if(!onSky(e)){resetTouch();return}
  const b=glint.getBoundingClientRect();
  const second=seenAt && e.pointerType===seenAt.which && e.timeStamp-seenAt.at<=1000;
  const radius=e.pointerType==='mouse'?(second?14:10):(second?18:12);
  if(!b.width || Math.hypot(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)>radius){
    resetTouch();return;
  }
  touchAt={id:e.pointerId,time:e.timeStamp,x:e.clientX,y:e.clientY,second};
},true);
document.addEventListener('pointercancel',resetTouch,true);
document.addEventListener('pointermove',e=>{
  if(touchAt && touchAt.id===e.pointerId && Math.hypot(e.clientX-touchAt.x,e.clientY-touchAt.y)>10)resetTouch();
},true);
document.addEventListener('pointerup',e=>{
  if(!touchAt || touchAt.id!==e.pointerId || e.timeStamp-touchAt.time>520 || !onSky(e) ||
     Math.hypot(e.clientX-touchAt.x,e.clientY-touchAt.y)>10){
    resetTouch();return;
  }
  const again=touchAt.second && e.timeStamp-seenAt.at<=1000;
  resetTouch();
  if(again)openWindow();
  else seenAt={at:e.timeStamp,which:e.pointerType};
},true);
window.addEventListener('resize',()=>{resetTouch();requestAnimationFrame(dock)});
window.addEventListener('blur',resetTouch);
function openWindow(){
  if(veil.open)return;
  const picture=document.createElement('picture'),other=document.createElement('source');
  const sky=new Image(),line=document.createElement('p');
  sky.alt='흰 깃털을 쥔 금빛 눈의 청년이 별고래를 올려다보고 있어요.';
  other.media='(max-aspect-ratio: 9/10)';
  other.srcset=imageURL('afterglow-tall.webp');
  picture.append(other,sky);
  sky.onload=()=>{
    if(!veil.open||!sky.isConnected)return;
    line.textContent='오늘은 조금, 이 모습으로 있고 싶어서.';
    veil.classList.add('light');
  };
  sky.onerror=()=>{if(sky.isConnected)veil.close()};
  veil.append(picture,line);
  veil.showModal();
  sky.src=imageURL('afterglow.webp');
}
veil.addEventListener('close',()=>{
  if(veil.open)return;
  veil.classList.remove('light');
  veil.querySelector('picture')?.remove();
  veil.querySelector('p')?.remove();
});

let shoreDecoded=false;
function dock() {
  if (!body.matches('[data-world=crack][data-chapter=""]'))return;
  // A <picture> can still be showing the previous crop after rotation.
  // Only reveal a scene when its rock coordinates match the selected source.
  const target=crops.find(c=>c.media.matches)?.file || photo.dataset.src;
  if(!photo.naturalWidth || !photo.currentSrc.endsWith('/'+target)){
    if(shoreDecoded)landscape.classList.remove('shore-ready');
    invitation.hidden=true;
    return;
  }
  const painting=photo.currentSrc.split('/').pop().split('.')[0];
  const entry=charts[painting];
  if(!entry)return;
  const [width,x,base,h]=entry;
  const rect=photo.getBoundingClientRect(), frame=$('#crack').getBoundingClientRect();
  const k=rect.width/width;
  const unit=Math.min(h*k/3.42,.103*frame.height);
  if(!unit)return;
  glintAt(painting,rect,frame,k);
  for(const {style} of [shore,invitation]){
    style.setProperty('--u',unit+'px');
    style.left=rect.left-frame.left+x*k-.11*unit+'px';
    style.top=rect.top-frame.top+base*k+'px';
  }
  // The landscape contains a painted kitten. Composite it with the full
  // size pose before exposing either layer, even on a cold load.
  if(shoreDecoded){
    landscape.classList.add('shore-ready');
    invitation.hidden=false;
  }else if(landscape.classList.contains('shore-unavailable')){
    invitation.hidden=false;
  }
}
shorePose.addEventListener('load',async()=>{
  try{await shorePose.decode()}catch{/* The load event already confirmed a usable image. */}
  shoreDecoded=true;
  dock();
});
shorePose.addEventListener('error',()=>{
  landscape.classList.add('shore-unavailable');
  invitation.hidden=!body.matches('[data-world=crack][data-chapter=""]');
});
const crops=Array.from(landscape.querySelectorAll('.panorama source'), source=>({
  media:matchMedia(source.media), file:source.dataset.srcset
}));
for(const crop of crops)crop.media.addEventListener('change',dock);
photo.addEventListener('load',dock);
const observer=new ResizeObserver(dock);
observer.observe(photo);
observer.observe($('#crack'));

// Some decoders advertise VP9 and discard the alpha plane. Check a clear
// corner AND a solid patch of coat before revealing the first moving frame.
function hasAlpha(video){
  if(alpha!==null)return alpha;
  try {
    const sample=document.createElement('canvas');
    sample.width=2;sample.height=1;
    const ctx=sample.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(video,1,1,2,2,0,0,1,1);
    ctx.drawImage(video,video.videoWidth*.55,video.videoHeight*.37,2,2,1,0,1,1);
    const p=ctx.getImageData(0,0,2,1).data;
    return alpha=(p[3]<=6 && p[7]>=245);
  } catch {return alpha=false}
}
function feedback(key=''){
  for (const [id,button] of Object.entries(actions)) {
    if(key===id)button.setAttribute('aria-busy','true');
    else button.removeAttribute('aria-busy');
  }
}
// On desktops a changing video overlay can briefly disappear when the
// decoder takes over. Paint only complete petting frames to one surface.
// The poster stays visible until the first frame has actually been painted.
function paintPet(player,current){
  const surface=document.createElement('canvas');
  surface.className='star-kitten';
  surface.setAttribute('aria-hidden','true');
  const ctx=surface.getContext('2d',{alpha:true});
  if(!ctx || !player.videoWidth || !player.videoHeight)return false;
  surface.width=player.videoWidth;
  surface.height=player.videoHeight;
  ctx.globalCompositeOperation='copy';
  const draw=()=>{
    if(!current())return;
    if(player.readyState>=2 && !player.seeking){
      try{
        ctx.drawImage(player,0,0);
        if(!paintLayer){
          paintLayer=surface;
          stage.append(surface);
          present(surface);
        }
      }catch{/* Keep the last complete frame until decoding resumes. */}
    }
    if(current())petFrame=player.requestVideoFrameCallback(draw);
  };
  surface.addEventListener('contextlost',()=>{if(current())finish()},{once:true});
  petFrame=player.requestVideoFrameCallback(draw);
  return true;
}
function clearClip(){
  clearTimeout(timeout);
  still.style.visibility='';
  if(petFrame)clip?.cancelVideoFrameCallback?.(petFrame);
  petFrame=0;
  paintLayer?.remove();
  paintLayer=null;
  download?.abort();
  download=null;
  if(!clip)return;
  const old=clip;
  clip=null;
  old.onended=old.onerror=old.onplaying=old.ontimeupdate=null;
  old.pause();
  old.removeAttribute('src');
  old.load();
  old.remove();
}
function bedsideQuiet(){
  beside.dispatchEvent(new Event('quiet'));
  if(!beside.open)report.textContent='';
}
function reset(){
  ++generation;
  clearTimeout(timer);
  clearTimeout(hover);
  clearClip();
  response?.remove();
  response=null;
  still.style.visibility='';
  contact.style.setProperty('--press','0');
  invitation.classList.remove('curl');
  playing=requested='';
  if(resting)restingPose(false);
  waking=false;
  bedsideQuiet();
  feedback();
}
// Favour the day's sky while retaining long, still pauses. Never put a wet
// shake on a clear day or ask the visitor to earn a particular pose.
let lastSky='',skyCursor=0;
const moods={
  dawn:['stretch','wash','drift'],morning:['wash','stir','stretch'],
  noon:['drift','wash','stir'],evening:['sigh','drift','wash'],night:['nest','sigh','drift']
};
function choose(){
  if(stage===oracle)return 'listen';
  if(stage===close){
    const opts=['listen','gaze','yawn'];
    if(touches>=3)opts.push('blink');
    const next=opts.filter(x=>x!==prior);
    return next[Math.floor(Math.random()*next.length)];
  }
  const {phase,sky}=body.dataset;
  const day=Math.floor((Date.now()+32400000)/86400000);
  const key=day+phase+sky;
  if(lastSky!==key){lastSky=key;skyCursor=0}
  const set=moods[phase]||moods.noon;
  const lead=['breeze','snow','rain'].includes(sky)?sky:set[day%set.length];
  const pool=Array.from(new Set([lead,set[(day+1)%3],'shore',...set]));
  let choice=pool[skyCursor++%pool.length];
  if(choice===prior)choice=pool[skyCursor++%pool.length];
  return choice;
}
function idle(delay){
  clearTimeout(timer);
  if(!canIdle())return;
  timer=setTimeout(()=>{
    if(playing||!canIdle())return;
    const name=choose();
    prior=name;
    play(name);
  },delay??(stage===shore?14300+Math.random()*12500:7600+Math.random()*6400));
}
function finish(){
  const next=requested;
  reset();
  if(next) play(next,true);
  else idle();
}
function present(element){
  if(playing==='pet'||playing==='chin')beside.dispatchEvent(new Event('purr'));
  still.style.visibility='hidden';
  element.style.opacity='1';
  if(playing==='feather')gift=false;
}
// Reduced motion, low-data mode, and browsers without transparent playback
// each get a matching still response. Never display a black video rectangle.
async function stillResponse(name,token){
  clearClip();
  if(!actions[name]||stage!==close){finish();return}
  response=new Image();
  response.className='star-kitten';response.alt='';response.draggable=false;
  response.src=imageURL(name==='pet'?'cuddle.webp':name==='feather'?'caught.webp':name+'-hold.webp');
  try{await response.decode()}catch{if(token===generation)finish();return}
  if(token!==generation)return;
  stage.append(response);
  if(name==='feather')contact.style.setProperty('--press','1');
  present(response);
  if(name==='rest'&&!requested)restingPose(true);
  else timer=setTimeout(finish,1650);
}

function wake(next){
  if(!resting)return;
  restingPose(false);
  waking=true;
  requested=next==='rest'?'':next;
  feedback(requested||'rest');
  report.textContent='기지개를 켜듯 천천히 고개를 듭니다.';
  const player=clip;
  if(!player){finish();return}
  timeout=setTimeout(finish,3900);
  player.play().catch(()=>{if(clip===player)finish()});
}
async function play(name,direct=false){
  if(!stage || paused || document.hidden || (direct && stage!==close) || (!direct && !canIdle()))return;
  if(direct && resting){wake(name);return}
  if(direct && name==='rest' && playing==='rest' && !waking){waking=true;return}
  // A tap can supersede an idle clip that has barely started loading.
  // Once the pose has changed, let the joints settle before the next cue.
  if(direct&&playing&&!actions[playing]&&clip&&
     (clip.currentTime<.12||clip.duration-clip.currentTime<.12))reset();
  if(playing){
    if(direct&&name!==playing){
      requested=name;
      feedback(name);
    }
    return;
  }
  clearTimeout(timer);
  const token=++generation;
  playing=name;
  if(direct){
    feedback(name);
    report.textContent=whispers[name];
    touches=Math.min(touches+1,3);
  }
  if(alpha===false || calm() || saveData())return stillResponse(name,token);
  const player=document.createElement('video');
  if(!player.canPlayType('video/webm; codecs="vp9"')){
    alpha=false;
    return stillResponse(name,token);
  }
  clip=player;
  player.className='star-kitten';
  player.setAttribute('aria-hidden','true');
  player.playsInline=player.muted=player.defaultMuted=true;
  player.disablePictureInPicture=player.disableRemotePlayback=true;
  player.preload='auto';
  player.style.opacity='0';
  stage.append(player);
  const current=()=>clip===player && token===generation;
  const interrupted=()=>{
    if(!current())return;
    still.style.visibility='';
    if(!requested && !paintLayer && player.style.opacity==='0')stillResponse(name,token);
    else finish();
  };
  timeout=setTimeout(interrupted,4000);
  const filmName=stage===close && name==='listen'?'attend':name;
  const original=imageURL(filmName+'.webm');
  player.onerror=()=>{
    if(!current())return;
    if(player.src.startsWith('blob:')&&player.style.opacity==='0'){
      allowBlobs=false;
      releaseFilm();
      player.src=original;
      player.play().catch(interrupted);
    }else interrupted();
  };
  if(name==='feather')player.ontimeupdate=()=>{
    if(!current())return;
    const t=player.currentTime;
    const depth=Math.max(0,Math.min(1,(t-1.22)/.46,(2.81-t)/.5));
    contact.style.setProperty('--press',depth.toFixed(2));
  };
  if(name==='nest'||name==='stretch')player.ontimeupdate=()=>{
    if(!current())return;
    invitation.classList.toggle('curl',player.currentTime>.8 && player.currentTime<(name==='stretch'?2.26:3.12));
  };
  if(name==='rest')player.ontimeupdate=()=>{
    if(!current()||resting||waking||requested||player.currentTime<1.53||player.currentTime>=2.49)return;
    clearTimeout(timeout);
    player.pause();
    restingPose(true);
    feedback();
  };
  player.onended=async()=>{
    if(!current())return;
    if(paintLayer){
      // Keep the last rendered pose on screen while the poster is decoded.
      try{await still.decode()}catch{}
    }
    if(current())finish();
  };
  player.onplaying=()=>{
    if(!current() || petFrame || player.style.opacity==='1')return;
    if(!hasAlpha(player))return interrupted();
    clearTimeout(timeout);
    const composite=stage===close && finePointer.matches && player.requestVideoFrameCallback;
    if(!composite || !paintPet(player,current))present(player);
    timeout=setTimeout(interrupted,Math.max(5500,(player.duration||5)*1000+2200));
  };
  const source=await sourceFor(filmName,original,current);
  if(!current())return;
  if(!source)return interrupted();
  player.src=source;
  player.play().catch(()=>{if(player.src===source)interrupted()});
}
tarot.addEventListener('white-feather',()=>{gift=true});
// Start the 62 KB indoor pose on intent, without downloading the room on other pages.
const oracleDoor=$('.sea-cat[data-dialog="tarot"]');
const warmPose=e=>{
  if(body.dataset.world!=='crack'||saveData())return;
  const file=imageURL(e.currentTarget===oracleDoor?'hello.webp':'beside.webp');
  if(indoorPose.src===file)return;
  indoorPose.src=file;
  indoorPose.decode?.().catch(()=>{});
};
for(const type of ['pointerenter','pointerdown','focus'])oracleDoor?.addEventListener(type,warmPose);
function seated(){
  oracle.classList.toggle('seated',indoorPose.complete&&indoorPose.naturalWidth>0);
}
indoorPose.addEventListener('load',seated);
indoorPose.addEventListener('error',()=>oracle.classList.remove('seated'));
const invite=$('.cat-invite');
invite.addEventListener('pointerdown',warmPose);
invite.onclick=()=>{if(stage===shore&&!body.classList.contains('watching'))beside.showModal()};
let lastTurn=-10000;
function greet(){
  if(stage!==shore||playing||performance.now()-lastTurn<8000)return;
  lastTurn=performance.now();
  prior='shore';play('shore');
}
invite.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hover=setTimeout(greet,240)});
invite.addEventListener('pointerleave',()=>clearTimeout(hover));
invite.addEventListener('focus',()=>{if(invite.matches(':focus-visible'))greet()});
for(const [name,button] of Object.entries(actions)){
  button.onclick=()=>{if(stage===close)play(name,true)};
}
$('#close-friend button').onclick=()=>{if(stage===close)play('pet',true)};
// Stay in the same seat during the whole visit. Give the cat space between glances.
let listenedAt=-8000;
function listen(){
  if(stage!==oracle||playing||performance.now()-listenedAt<5600)return;
  listenedAt=performance.now();play('listen');
}
tarot.addEventListener('click',e=>{
  if(e.target.closest('.story-choice,.pile,.draw,.extra,.primary'))listen();
});
tarot.querySelector('.oracle-room').addEventListener('pointerover',e=>{
  if(e.pointerType==='mouse' && stage===oracle && !playing && e.target.closest('button') &&
    !e.target.closest('button').contains(e.relatedTarget))listen();
});
function enter(){
  const inCrack=body.matches('[data-world="crack"]');
  const atHome=inCrack&&body.dataset.chapter==='';
  const next=!inCrack?null:beside.open?close:tarot.open?
      oracle:atHome?shore:null;
  const suspended=document.hidden || !!$('dialog[open]:not(#beside,#tarot)');
  const key=[next?.id,suspended,calm(),atHome,tarot.open].join('/');
  if(key===state)return;
  state=key;
  resetTouch();
  reset();
  paused=suspended;
  if(!atHome || document.hidden)releaseFilm();
  stage=next;
  if(atHome){
    if(!shorePose.src){
      shore.append(shorePose);
      shorePose.src=imageURL('whale.webp');
    }
    invitation.hidden=!landscape.classList.contains('shore-unavailable');
    dock();
  }else invitation.hidden=true;
  if(!stage){
    indoorPose.remove();
    indoorPose.removeAttribute('src');
    return;
  }
  still=stage===shore?shorePose:indoorPose;
  if(stage!==shore){
    const poster=imageURL(stage===oracle?'hello.webp':'beside.webp');
    if(still.src!==poster)still.src=poster;
    if(still.parentNode!==stage)stage.append(still);
    if(stage===oracle)seated();
  }
  if(!canIdle())return;
  if(stage===close && gift)timer=setTimeout(()=>play('feather'),720);
  else idle(stage===shore?6200:stage===oracle?1640:touches>=3?3200:5850);
}
const observerState=new MutationObserver(enter);
observerState.observe(body,{attributes:true,attributeFilter:['data-world','data-chapter','class']});
for(const dialog of document.querySelectorAll('dialog')){
  observerState.observe(dialog,{attributes:true,attributeFilter:['open','data-mode']});
}
document.addEventListener('visibilitychange',enter);
reduced.addEventListener('change',enter);
enter();
