import {works,characters,crackWorkUrl} from '../crack/works.mjs?v=8';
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
  show(0);
}

export function prepareGallery(){
  const rail=qs('.portrait-list');
  if(rail.childElementCount)return;
  function select(n){
    const item=characters[n], url=crackWorkUrl(item.url);
    qs('#portrait-name').textContent=item.name;
    qs('#portrait-state').textContent=item.state;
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
