import {setupOracle} from './oracle.mjs?v=baf4dab1bc';
import {setupGuestbook} from './postbox.mjs?v=2ec674001f';

export function mountPastimes(icon){
  const panel=(id,title,body)=>{
    const dialog=document.createElement('dialog');
    dialog.id=id;
    dialog.setAttribute('aria-labelledby',id+'-title');
    dialog.innerHTML='<button type="button" class="x" aria-label="닫기">'+icon('close')+'</button>'+body;
    dialog.querySelector('h2').id=id+'-title';
    dialog.querySelector('h2').textContent=title;
    document.body.append(dialog);
    return dialog;
  };
  const atelier=panel('atelier','책갈피 공방',`
    <div class="press">
      <div class="swatch"><canvas width="600" height="1220" aria-label="책갈피 미리보기"></canvas></div>
      <div class="toolsheet">
        <small>FRONTIA</small>
        <h2></h2>
        <p>오늘의 마음을 한 줄로 남겨 보세요.</p>
        <fieldset><legend>풍경 고르기</legend><div class="inks"></div></fieldset>
        <label>나의 한 줄<input type="text" maxlength="32" autocomplete="off" placeholder="여기에 문장을 적어 보세요"></label>
        <button class="print" type="button">${icon('bookmark')}책갈피 저장</button>
        <output aria-live="polite"></output>
      </div>
    </div>`);
  const print=setupAtelier(atelier);
  const notes=setupGuestbook(panel,icon);
  const tarot=setupOracle(panel,icon);
  return id=>{if(id==='atelier')print();if(id==='letters')notes();if(id==='tarot')tarot()};
}

function setupAtelier(root){
  const scenes=[
    ['봄날의 한강','spring',.72,'어제보다 한 걸음 더 가까이.','#733f46'],
    ['한여름 기차','seaside',.72,'여름의 끝에서 너를 만났다.','#0e5263'],
    ['첫눈 내린 날','snowletter',.72,'첫눈처럼 조용히 안부를 전해요.','#5a354d'],
    ['햇살 서점','april',.51,'지금 이 페이지를 접어 두자.','#694324']
  ];
  const field=root.querySelector('input'),canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d');
  const print=root.querySelector('.print'),status=root.querySelector('output');
  let selected=0,ticket=0;
  const cards=scenes.map(([label,src],n)=>{
    const b=document.createElement('button');b.type='button';
    b.setAttribute('aria-pressed',String(!n));
    b.setAttribute('aria-label',label);b.title=label;
    b.dataset.image='threshold/'+src+'.webp'+(src==='spring'?'?v=7':'');
    b.onclick=()=>{selected=n;draw()};
    root.querySelector('.inks').append(b);
    return b;
  });
  const paintings=new Map();
  async function draw(){
    const id=++ticket;
    const [name,src,center,hint,ink]=scenes[selected];
    cards.forEach((b,n)=>{b.style.backgroundImage='url('+b.dataset.image+')';b.setAttribute('aria-pressed',String(selected===n))});
    const url=cards[selected].dataset.image;
    field.placeholder=hint;
    print.disabled=true;
    status.textContent='';
    let image=paintings.get(url);
    if(!image){image=new Image();image.src=url;paintings.set(url,image)}
    try{
      await Promise.all([document.fonts.load('36px Gowun'),image.decode()]);
      if(id!==ticket)return;
      const text=field.value.trim()||hint;
      const w=600,h=1220,photoHeight=819;
      const scale=Math.max(w/image.naturalWidth,photoHeight/image.naturalHeight);
      const sw=w/scale,sh=photoHeight/scale;
      const x=Math.min(image.naturalWidth-sw,Math.max(0,image.naturalWidth*center-sw/2));
      ctx.fillStyle='#fff9ec';ctx.fillRect(0,0,w,h);
      ctx.drawImage(image,x,0,sw,sh,0,0,w,photoHeight);
      const gold=ctx.createLinearGradient(0,0,w,h);
      ['#f1dda0','#b0824b','#fae2a9','#bd9659'].forEach((color,i)=>gold.addColorStop(i/3,color));
      ctx.lineWidth=3;ctx.strokeStyle=gold;ctx.strokeRect(17,17,w-34,h-34);
      ctx.lineWidth=1;ctx.strokeRect(24,24,w-48,h-48);
      ctx.fillStyle=gold;ctx.fillRect(0,817,w,4);
      ctx.save();ctx.translate(300,819);ctx.rotate(Math.PI/4);ctx.fillStyle=ink;ctx.fillRect(-21,-21,42,42);
      ctx.strokeRect(-21,-21,42,42);ctx.fillStyle='#fce1ac';ctx.fillRect(-6,-6,12,12);ctx.restore();
      ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='36px Gowun, Batang, serif';
      let lines=[''];
      const chars=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('ko').segment(text)].map(t=>t.segment):Array.from(text);
      for(const char of chars){
        if(ctx.measureText(lines.at(-1)+char).width>470)lines.push('');
        lines[lines.length-1]+=char;
      }
      lines.forEach((line,i)=>ctx.fillText(line.trim(),300,953+55*(i-(lines.length-1)/2),490));
      ctx.fillStyle=gold;ctx.fillRect(263,1071,74,2);
      ctx.fillStyle=ink;ctx.font='24px Gowun,serif';ctx.fillText(name,300,1114);
      ctx.font='italic 26px Georgia,serif';ctx.fillText('Yeorin Ent.   ·   Frontia',300,1158);
      canvas.setAttribute('aria-label',name+' 책갈피 · '+text);
      print.disabled=false;
    }catch{if(id===ticket){paintings.delete(url);status.textContent='풍경을 불러오지 못했어요. 다시 골라 주세요.'}}
  }
  field.oninput=draw;
  print.onclick=()=>{
    // Local-only, requested export. No uploads, no copy in the site database.
    const a=document.createElement('a');
    a.download='프론티아-'+scenes[selected][0]+'-책갈피.png';
    a.href=canvas.toDataURL('image/png');a.click();
    status.textContent='기기에서 PNG 저장을 요청했어요.';
  };
  return draw;
}
