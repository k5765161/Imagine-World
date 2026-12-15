import {candidates as people,photos,music} from './first-season.mjs?v=6';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const routes=$$('.mast [data-jump]');
function jump(){
  const fromTop=$('.mast').offsetHeight+Math.min(innerHeight*.25,155);
  const nearBottom=document.documentElement.scrollHeight-scrollY-innerHeight<4;
  const active=nearBottom?routes.at(-1):routes.filter(b=>$('#'+b.dataset.jump).getBoundingClientRect().top<=fromTop).at(-1)||routes[0];
  for(const b of routes)if(b===active)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current');
}
for(const b of $$('[data-jump]'))b.onclick=()=>$('#'+b.dataset.jump).scrollIntoView();
for(const b of $$('[data-return]')){
  function back(e){
    if(e.button>1)return;
    const url='../../#'+b.dataset.return;
    if(e.button===1||e.metaKey||e.ctrlKey||e.shiftKey)return window.open(url,'_blank','noopener,noreferrer');
    $('audio').pause();
    location.assign(url);
  }
  b.onclick=b.onauxclick=back;
}
let frame;
function queue(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;jump()})}
addEventListener('scroll',queue,{passive:true});
addEventListener('resize',queue);
addEventListener('pageshow',queue);
const btn=(label,run)=>{
  const node=document.createElement('button');node.type='button';
  node.setAttribute('aria-label',label);node.onclick=run;
  return node;
};
function image(src,alt){
  const img=document.createElement('img');img.alt=alt;img.src=src;img.loading='lazy';img.decoding='async';
  return img;
}
function carousel(panel,items,render,noun){
  const nav=document.createElement('div');
  nav.className='pager';
  const live=document.createElement('span');live.setAttribute('aria-live','polite');
  let current=0;
  function goto(n){
    current=(n+items.length)%items.length;
    render(items[current]);
    live.textContent=(current+1)+' / '+items.length;
    if(!panel.open)panel.showModal();
    panel.scrollTop=0;
  }
  const step=delta=>{
    const b=btn((delta<0?'이전 ':'다음 ')+noun,()=>goto(current+delta));
    b.innerHTML='<svg class="icon" aria-hidden="true"><use href="#next"/></svg>';
    return b;
  };
  nav.append(step(-1),live,step(1));
  panel.append(nav);
  panel.querySelector('.close').onclick=()=>panel.close();
  panel.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();goto(current+(e.key==='ArrowLeft'?-1:1));
    }
  };
  panel.onclick=e=>{
    if(e.target!==panel)return;
    const r=panel.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
  };
  let x,y;
  panel.addEventListener('touchstart',e=>{
    if(e.touches.length!==1){x=null;return}
    x=e.touches[0].clientX;y=e.touches[0].clientY;
  },{passive:true});
  panel.addEventListener('touchend',e=>{
    if(x==null)return;
    const dx=x-e.changedTouches[0].clientX,dy=y-e.changedTouches[0].clientY;
    if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)goto(current+(dx>0?1:-1));
    x=null;
  },{passive:true});
  return goto;
}
const magnifier='<svg class="icon" aria-hidden="true"><use href="#look"/></svg>';
const groups={cast:people.map(person=>({file:person.image,alt:person.name+' 인물 시안',name:person.name})),photos};
function gallery(panel,noun,heading,items,grid){
  const see=carousel(panel,items,p=>{
    panel.querySelector('.still').src=p.file;
    panel.querySelector('.still').alt=p.alt;
    panel.querySelector('.caption').textContent=heading+p.name;
  },noun);
  grid.replaceChildren(...items.map((p,i)=>{
    const b=btn(p.name+' 크게 보기',()=>see(i));b.setAttribute('aria-haspopup','dialog');
    if(grid.classList.contains('people')){
      b.innerHTML='<span class="crop">'+magnifier+'</span><span class="nametag"><b></b></span>';
      b.querySelector('.crop').prepend(image(p.file,p.alt));
      b.querySelector('b').textContent=p.name;
    }else{
      b.innerHTML='<span></span>'+magnifier;
      b.prepend(image(p.file,p.alt));b.querySelector('span').textContent=p.name;
    }
    return b;
  }));
}
gallery($('#cast-view'),'인물','1기 시안  ·  ',groups.cast,$('.people'));
gallery($('#viewer'),'사진','',groups.photos,$('.photos'));
const audio=$('audio'),play=$('#play-song'),range=$('.controls input');
const theme=$('#theme-toggle');
audio.src=music.src;
const level=$('#ost-volume'),songKey='yerun:radius-level:1';
try{
  const saved=JSON.parse(localStorage.getItem(songKey))??JSON.parse(localStorage.getItem('yerun:mix:1'))?.music;
  if(Number.isFinite(saved))level.value=saved;
}catch{}
function applyVolume(){
  audio.muted=+level.value===0;
  try{audio.volume=+level.value}catch{}
}
applyVolume();
level.oninput=()=>{
  applyVolume();
  try{localStorage.setItem(songKey,level.value)}catch{}
};
const minutes=value=>Math.floor(value/60)+':'+String(Math.floor(value%60)).padStart(2,'0');
function update(){
  const ready=Number.isFinite(audio.duration)&&audio.duration>0;
  range.disabled=!ready;
  if(ready){range.max=audio.duration;$('.length').textContent=minutes(Math.round(audio.duration))}
  range.value=audio.currentTime;range.setAttribute('aria-valuetext',minutes(audio.currentTime));
  $('.passed').textContent=minutes(audio.currentTime);
  for(const b of [theme,play])b.querySelector('use').setAttribute('href',audio.paused?'#play':'#pause');
  theme.title='주제곡 '+(audio.paused?'재생':'일시정지');
  theme.setAttribute('aria-label',theme.title);
  play.setAttribute('aria-label',music.title+(audio.paused?' 재생':' 일시정지'));
  $('.sleeve').classList.toggle('playing',!audio.paused);
}
for(const event of ['pause','play','loadedmetadata','timeupdate','ended','durationchange'])audio.addEventListener(event,update);
play.onclick=async()=>{
  if(!audio.paused){audio.pause();return}
  $('.error').hidden=true;
  try{await audio.play()}catch(error){
    if(error.name!=='AbortError'){
      $('.error').hidden=false;$('.error').textContent='재생하지 못했어요. 다시 눌러 주세요.';
    }
  }
};
range.oninput=()=>{if(!range.disabled)audio.currentTime=Number(range.value)};
theme.onclick=()=>play.click();
let resumeTheme=false;
const startTheme=()=>audio.play().catch(update);
addEventListener('pagehide',()=>{resumeTheme=!audio.paused;audio.pause()});
addEventListener('pageshow',event=>{if(event.persisted&&resumeTheme)startTheme()});
jump();update();startTheme();
