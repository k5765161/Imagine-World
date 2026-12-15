import {works,characters,crackWorkUrl} from '../crack/works.mjs?v=d88fc5b43b';
const qs=s=>document.querySelector(s), list=qs('.playbills');
const cards=[];
let index=0, press, cancelTap=false, link='';
const pair=n=>String(n).padStart(2,'0');
function show(n,focus=false){
  index=(n+works.length)%works.length;
  const work=works[index];
  link=crackWorkUrl(work.url);
  const stage=qs('#crack-art img[data-book="theatre"]');
  stage.src=cards[index].querySelector('img').src;
  cards.forEach((card,i)=>{
    card.tabIndex=i===index?0:-1;
    card.setAttribute('aria-pressed',String(i===index));
    card.setAttribute('aria-label',works[i].title+(i===index?' · 첫 장면 읽기':''));
  });
  if(focus)cards[index].focus({preventScroll:true});
  qs('#actPosition').textContent=pair(index+1)+' / '+pair(works.length);
  qs('#actStatus').textContent=link?'공개 작품':'임시 시안';
  qs('#actName').textContent=work.title;
  qs('#actHook').textContent=work.hook;
  qs('#program span').textContent=link?'작품 소개':'첫 장면 읽기';
  qs('#bill-image').src=new URL(work.art,new URL('../crack/',import.meta.url));
  qs('#bill-title').textContent=work.title;
  qs('#bill-description').textContent=work.intro;
  qs('#bill-status').textContent=link?'스토리챗':'스토리챗 · 임시 시안';
  qs('#bill-open').hidden=!link;
}
export function prepareTheatre(){
  if(cards.length)return;
  for(const [n,item] of works.entries()){
    const button=document.createElement('button');
    button.type='button';
    const picture=new Image();
    picture.src='threshold/'+item.scene+'.webp';
    picture.alt='';picture.draggable=false;
    button.append(picture);
    button.onclick=ev=>{
      if(cancelTap&&ev.detail)return;
      if(index===n)qs('#program').click();else show(n);
    };
    list.append(button);
    cards.push(button);
  }
  qs('#bill-open').onclick=()=>{if(link)window.open(link,'_blank','noopener,noreferrer')};
  for(const control of document.querySelectorAll('.bill .step')){
    control.hidden=cards.length<=1;
    control.onclick=()=>show(index+Number(control.dataset.step));
  }
  const stage=qs('.auditorium');
  stage.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();
    show(e.key==='Home'?0:e.key==='End'?works.length-1:index+(e.key==='ArrowRight'?1:-1),true);
  });
  stage.addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return;
    cancelTap=false;
    press={x:e.clientX,y:e.clientY,id:e.pointerId};
  });
  stage.addEventListener('pointercancel',()=>{press=null});
  stage.addEventListener('pointerup',e=>{
    if(press?.id!==e.pointerId)return;
    const dx=e.clientX-press.x,dy=e.clientY-press.y;
    press=null;
    if(Math.abs(dx)>32&&Math.abs(dx)>1.3*Math.abs(dy)){
      cancelTap=true;
      show(index+(dx<0?1:-1));
    }
  });
  stage.addEventListener('click',e=>{
    if(cancelTap&&e.detail){e.stopPropagation();cancelTap=false}
  },true);
  show(Math.max(0,works.findIndex(work=>work.scene==='stage-tram')));
}

export function prepareGallery(){
  const rail=qs('.portrait-list');
  if(rail.childElementCount)return;
  function select(n){
    const item=characters[n], url=crackWorkUrl(item.url);
    qs('#portrait-name').textContent=item.name;
    qs('#portrait-state').textContent=item.state;
    qs('#tea-study').hidden=item.vignette!=='tea';
    qs('#enlarge-name').textContent=item.name+' · '+item.caption;
    for(const img of [qs('#portrait-image'),qs('#enlarged-portrait'),qs('#crack-art img[data-book="gallery"]')])img.src=item.image;
    qs('#portrait-image').alt=qs('#enlarged-portrait').alt=item.alt;
    qs('#portrait-open').hidden=!url;
    qs('#portrait-open').onclick=()=>{if(url)window.open(url,'_blank','noopener,noreferrer')};
    [...rail.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
  }
  characters.forEach((item,n)=>{
    const b=document.createElement('button');
    b.type='button';b.textContent=item.name;
    b.onclick=()=>select(n);
    rail.append(b);
  });
  rail.hidden=characters.length<2;
  select(0);
}

export function setupVignette(sound){
  const scene=qs('#window-seat'),caption=scene.querySelector('p'),part=scene.querySelector('output');
  const [prev,next]=scene.querySelectorAll('nav button');
  const solo=scene.querySelector('.solo'),pair=scene.querySelector('.pair');
  const lines=[
    '눈 오는 날이면 차를 두 잔 우렸다.\n흰 잔은 내 몫.\n파란 잔은 늘 창가에서 식었다.',
    '오늘은 딱 한 잔만 우렸다.\n창문에 서린 김을 닦는데,\n톡, 톡.',
    '“기다렸어?”\n“아니.”\n대답보다 먼저 파란 잔을 꺼내 버렸다.'
  ];
  let index=0;
  function frame(i,forward=false){
    if(i<0||i>=lines.length)return;
    index=i;
    scene.classList.toggle('alone',i===1);
    solo.setAttribute('aria-hidden',String(i!==1));pair.setAttribute('aria-hidden',String(i===1));
    caption.textContent=lines[i];part.textContent=(i+1)+' / '+lines.length;
    prev.disabled=i===0;next.setAttribute('aria-label',i+1<lines.length?'다음 장면':'처음부터 다시 보기');
    next.textContent=i+1<lines.length?'다음':'다시';
    if(!document.body.classList.contains('still')&&scene.open)caption.animate([{opacity:.2},{opacity:1}],{duration:420});
    if(forward&&i!==0)sound(i);
  }
  next.onclick=()=>frame((index+1)%lines.length,true);
  prev.onclick=()=>frame(index-1);
  scene.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault();frame(index+(event.key==='ArrowLeft'?-1:1),event.key==='ArrowRight');
    }
  });
  return ()=>{
    if(!pair.src){
      pair.src='threshold/scenes/tea-pair.webp';solo.src='threshold/scenes/teacup.webp';
    }
    frame(0);
  };
}
