// The same day belongs to both places. Works keep their own calendars.
const kst=9*3600000;
const months=['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'];
const korean={spring:'봄',summer:'여름',autumn:'가을',winter:'겨울',snow:'눈 내리는',rain:'비 내리는',breeze:'산들바람 부는',clear:'맑은',dawn:'새벽',morning:'아침',noon:'낮',evening:'저녁',night:'밤'};
const two=i=>String(i).padStart(2,'0');
export function forecast(now=Date.now()){
  const date=new Date(now+kst),day=Math.floor((now+kst)/86400000);
  const season=months[date.getUTCMonth()];
  const draw=Math.imul(day^0x8197,2654435761)>>>28;
  const weather=draw<(season==='summer'?7:season==='winter'?6:4)?(season==='winter'?'snow':'rain'):draw<10?'breeze':'clear';
  const hour=((now+kst)%14400000)/600000;
  const phase=hour<5?'night':hour<7?'dawn':hour<11?'morning':hour<17?'noon':hour<19?'evening':'night';
  const clock=two(Math.floor(hour))+':'+two(Math.floor(hour*60)%60);
  return {day,season,weather,hour,phase,clock,night:hour<6||hour>=18,
    description:korean[weather]+' '+korean[season]+korean[phase]};
}
let climate=forecast();
export const outsideNow=()=>climate;
let pictureKey='',turn=0;
function selectBackdrop(c){
  const key='threshold/scenes/fair'+(c.season==='winter'?'-frost':'')+(c.night?'-night':'');
  if(key===pictureKey)return;
  pictureKey=key;
  const pic=document.querySelector('#frontia-art .panorama');
  const img=pic.querySelector('img'),[src,mid]=pic.querySelectorAll('source');
  img.dataset.src=key+'.webp';src.dataset.srcset=key+'-tall.webp';mid.dataset.srcset=key+'-mid.webp';
  if(!img.hasAttribute('src'))return;
  const ticket=++turn;
  const swap=()=>{
    if(ticket!==turn)return;
    let old;
    if(pic.parentElement.classList.contains('active')&&!img.hidden&&!document.body.classList.contains('still')){
      old=pic.cloneNode(true);old.classList.add('dissolve');pic.after(old);
    }
    src.srcset=src.dataset.srcset;mid.srcset=mid.dataset.srcset;img.src=img.dataset.src;
    if(old)old.animate([{opacity:1},{opacity:0}],{duration:3600,easing:'ease-in-out'}).finished.finally(()=>old.remove());
  };
  const probe=new Image();
  probe.src=matchMedia(src.media).matches?src.dataset.srcset:matchMedia(mid.media).matches?mid.dataset.srcset:img.dataset.src;
  probe.decode().then(swap).catch(()=>{pictureKey=''});
}
export function startClock(onSeason){
  const out=document.querySelector('#forecast'),body=document.body;
  function tick(){
    if(document.hidden)return;
    const c=forecast(),prev=climate;
    climate=c;selectBackdrop(c);
    if(prev.season!==c.season)onSeason?.(c.season);
    if(body.dataset.phase!==c.phase||c.weather!==prev.weather||c.season!==prev.season||c.night!==prev.night){
      body.dataset.phase=c.phase;body.dataset.sky=c.weather;body.dataset.season=c.season;
      body.classList.toggle('lamplit',c.night);
      out.querySelector('span').textContent=c.description;
    }
    if(out.querySelector('time').textContent!==c.clock)out.querySelector('time').textContent=c.clock;
  }
  tick();setInterval(tick,10000);
  document.addEventListener('visibilitychange',tick);window.addEventListener('pageshow',tick);
}

// One forecast, with a different depth for precipitation in each landscape.
export function paintPlaces(ctx,w,h,t,world,book,p){
  if(book||!['crack','frontia','grove'].includes(world))return false;
  ctx.save();
  ctx.globalCompositeOperation='source-over';
  ctx.globalAlpha=1;
  const c=climate,sea=world==='crack',soil=world==='grove',fair=world==='frontia';
  const ratio=w/h,tall=ratio<=1,u=Math.max(.68,Math.min(1.6,Math.min(w,h)/770));
  const wet=c.weather==='rain',frost=c.weather==='snow',leaves=c.season==='autumn',petals=c.season==='spring';
  const count=Math.round(Math.min(1,(w*h/1150000)**.43)*(wet?130:frost?82:leaves||petals?21:13));
  if(!soil||wet||frost)for(let i=0;i<count;i++){
    const d=p[i],wind=c.weather==='breeze'?1.6:1;
    const size=(.4+d.z)*u;
    const frac=(d.y+t*(wet?.39+d.z*.36:frost?.043+d.s*.048:.025+.03*d.z))%1;
    const x=(((d.x+t*d.z*.006*wind)+(wet?-.068*frac:Math.sin(t*.39+d.a)*.027)+1)%1)*w;
    const y=frac*h;
    let vis=Math.min(1,frac*15,(1-frac)*9);
    if(sea){
      const horizon=tall?.52:.61;
      vis*=Math.max(0,Math.min(.64,(horizon-frac)*6));
      if(!tall&&x<w*.32)vis*=.34;
    }
    if(soil)vis*=Math.max(0,Math.min(1,(.65-frac)*4))*.66;
    if(fair&&frac>.35&&(x<w*.35||x>w*.68))vis*=.55;
    if(vis<=0)continue;
    ctx.globalAlpha=vis*(.19+.57*d.s);
    if(wet){
      ctx.globalAlpha*=.55;
      ctx.strokeStyle='#dfebf4';ctx.lineWidth=size*.82;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+1.4*size,y-10*size);ctx.stroke();
    }else if(frost||sea||!leaves&&!petals){
      ctx.fillStyle=frost?'#fffefa':'#fff0b2';
      ctx.beginPath();ctx.arc(x,y,size*(frost?1.75:1.1),0,6.284);ctx.fill();
    }else{
      ctx.fillStyle=petals?(i%2?'#ffbfcf':'#ffedec'):(i%2?'#edb35b':'#e68648');
      ctx.beginPath();ctx.ellipse(x,y,size*4,size*(1+Math.abs(Math.cos(t+d.a))),d.a+t*.62,0,6.284);ctx.fill();
    }
  }
  if(fair&&wet){
    ctx.strokeStyle='#fff0cb';
    for(let i=0;i<16;i++){
      const d=p[132+i],age=(t*.8+d.s)%1;
      ctx.globalAlpha=Math.sin(age*Math.PI)*.28;
      ctx.lineWidth=u*.8;
      ctx.beginPath();ctx.ellipse((.38+.33*d.x)*w,(.63+d.z*.34)*h,(1+age*10)*u,(.2+age*2.4)*u,0,0,6.284);ctx.stroke();
    }
  }
  ctx.globalCompositeOperation='lighter';
  const N=sea?27:soil?33:17;
  for(let i=0;i<N;i++){
    const d=p[98+i],f=Math.sin(t*.71+d.a);
    const x=(d.x*.88+.06+.011*f)*w,y=(soil?.27+.48*d.y:sea?.18+.6*d.y:.43+.27*d.y)*h + 6*Math.sin(d.a+t*.39);
    ctx.globalAlpha=Math.pow(.5+.5*Math.cos(t*(.62+d.s*.32)+d.a),3)*(soil?.67:sea?.6:.48);
    const sz=(.58+d.z*1.02)*u;
    ctx.fillStyle=soil?'#f5ed91':sea?'#f9dfa4':'#fff3c2';
    ctx.beginPath();ctx.arc(x,y,sz,0,6.284);ctx.fill();
    if(d.z>.72){
      ctx.globalAlpha*=.13;ctx.beginPath();ctx.arc(x,y,sz*3,0,6.284);ctx.fill();
    }
  }
  ctx.restore();
  return true;
}
