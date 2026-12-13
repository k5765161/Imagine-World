import {frameFor} from './living.mjs';
// Only the explicit mobile entry gesture asks the browser for fullscreen.
// Desktop readers can toggle it separately. The orientation hint is optional.
export function setupScreen(icon){
  const root=document.documentElement;
  let opening;
  const link=document.querySelector('#unlock');
  const full=document.querySelector('#full');
  const label=link.querySelector('.entry-action span');
  const mark=link.querySelector('.entry-action svg');
  const mobile=matchMedia('(pointer:coarse), (max-width:800px) and (orientation:portrait), (max-height:540px) and (max-width:1024px)');
  const enabled=()=>!!(document.fullscreenEnabled && root.requestFullscreen);
  const active=()=>!!document.fullscreenElement;
  const offer=()=>mobile.matches&&enabled()&&!active()&&!matchMedia('(display-mode: fullscreen)').matches;
  function update(){
    full.hidden=!enabled()&&!active();
    full.title=active()?'전체 화면 종료':'전체 화면';
    full.setAttribute('aria-label',full.title);
    full.innerHTML=icon(active()?'min':'max');
    label.textContent=offer()?'전체 화면으로 입장':'꿈속으로';
    mark.toggleAttribute('hidden',!offer());
  }
  async function expand(){
    try{
      await root.requestFullscreen({navigationUI:'hide'});
      // A temporary landscape preference belongs to this fullscreen session only.
      if(mobile.matches&&active()&&matchMedia('(orientation:portrait)').matches&&screen.orientation?.lock){
        await screen.orientation.lock('landscape');
      }
    }catch{ /* Browser policies and rotation locks must never block navigation. */ }
    update();
  }
  full.onclick=()=>{
    if(active())document.exitFullscreen().catch(update);
    else expand();
  };
  link.addEventListener('click',e=>{
    if(e.button!==0||e.metaKey||e.altKey||e.shiftKey||e.ctrlKey||!offer())return;
    // Preserve native hash/history even when a host disallows fullscreen.
    link.classList.add('departing');
    opening=expand();
  });
  window.addEventListener('hashchange',()=>{if(location.hash!=='#gate')link.classList.remove('departing')});
  mobile.addEventListener('change',update);
  document.addEventListener('fullscreenchange',update);
  document.addEventListener('fullscreenerror',update);
  window.addEventListener('pageshow',update);
  update();
  return ()=>opening;
}

let crossing;
export function cancelPassage(){crossing?.()}
export async function sail(stage,arrive){
  const horizon=stage.querySelector('#entrance-art');
  const lake=stage.querySelector('#gate-art');
  const flash=stage.querySelector('#flash');
  const moves=[];
  function clear(){
    if(crossing!==clear)return;
    crossing=null;
    for(const m of moves)m.cancel();
    stage.classList.remove('crossing');
    flash.style.background='';
  }
  crossing=clear;
  try {
    stage.classList.add('crossing');
    const options={duration:1510,easing:'cubic-bezier(.49,.02,.2,1)',fill:'both'};
    moves.push(horizon.animate([
      {transform:'scale(1)',opacity:1},{transform:'scale(1.3)',opacity:1,offset:.35},
      {transform:'scale(2.25)',opacity:0,offset:.72},{transform:'scale(2.4)',opacity:0}
    ],options));
    moves.push(lake.animate([{transform:'scale(1.1)',opacity:0},{opacity:1,offset:.52},{transform:'scale(1)',opacity:1}],options));
    flash.style.background='radial-gradient(ellipse at center,#fff 0%,#fff2d9 22%,#ffcaac80 54%,#a89dff00 75%)';
    const light=flash.animate([
      {opacity:0,transform:'translateY(16%) scale(.03)'},{opacity:1,transform:'translateY(12%) scale(.58)',offset:.28},
      {opacity:.96,transform:'scale(2.4)',offset:.48},{opacity:0,transform:'scale(3.1)'}
    ],options);
    moves.push(light);
    await light.finished;
  }catch{}finally{if(crossing===clear){clear();arrive()}}
}

// Short, interruptible passages. Both images stay in their final layout throughout.
// All positions, including the two tracks of the guiding star, use the visible crop.
export function crossWater(stage,next,arrive,compact){
  const entry=next==='gate',day=next==='frontia';
  const from=entry?'entrance':'gate',art=id=>stage.querySelector('#'+id+'-art');
  const front=art(next),back=art(from),flash=stage.querySelector('#flash');
  const view=stage.querySelector('#'+from);
  const width=stage.clientWidth,height=stage.clientHeight,unit=Math.min(width,height);
  const origin=frameFor(back.querySelector('img'),!entry,width,height);
  const gates=entry?frameFor(front.querySelector('img'),true,width,height):origin;
  if(!origin||!gates||!front.querySelector('img').naturalWidth){arrive();return}
  const pt=(f,x,y)=>[f.x+f.scale*x,f.y+f.scale*y];
  const sun=pt(gates,...(gates.tall?[250,559]:[477,159]));
  const moon=pt(gates,...(gates.tall?[678,548]:[1200,151]));
  const start=entry?pt(origin,origin.cx,origin.cy-(origin.tall?85:100)):
    pt(gates,...(gates.tall?[day?250:670,861]:[day?475:1200,457]));
  const [cx,cy]=start;
  const endRadius=Math.hypot(Math.max(cx,width-cx),Math.max(cy,height-cy));
  const duration=entry?(compact?930:1480):(compact?740:1120);
  const canvas=document.createElement('canvas');
  const res=Math.min(devicePixelRatio,1.4,1600/Math.max(width,height));
  canvas.width=Math.round(width*res);canvas.height=Math.round(height*res);
  canvas.style.cssText='width:100%;height:100%;display:block;pointer-events:none';
  const pen=canvas.getContext('2d');
  if(!pen){arrive();return}
  pen.scale(res,res);
  const spark=new Path2D('M0 -1 Q.075 -.12 .8 0 Q.075 .12 0 1 Q-.075 .12 -.8 0 Q-.075 -.12 0 -1');
  const petal=new Path2D('M0 1.12 C-.91 .32 -.92 -1.37 0 -.81 C.65 -1.24 1.12 .19 0 1.12');
  const clamp=x=>Math.min(1,Math.max(0,x));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  const fract=x=>x-Math.floor(x);
  const lights=['#ffcb77','#adc9ff'].map((color,i)=>{
    const light=pen.createRadialGradient(0,0,0,0,0,1);
    light.addColorStop(0,i?'#eaf5ff':'#fff9df');light.addColorStop(.11,color+'bd');
    light.addColorStop(.38,color+'4f');light.addColorStop(1,color+'00');
    return light;
  });
  function glint(x,y,s,alpha,blue=false){
    pen.save();pen.globalAlpha=clamp(alpha);pen.translate(x,y);pen.scale(s,s);
    pen.fillStyle=blue?'#e2efff':'#fff1bf';pen.fill(spark);
    pen.scale(3.7,3.7);pen.fillStyle=lights[+blue];pen.fillRect(-1,-1,2,2);pen.restore();
  }
  const paths=[sun,moon].map(([x,y],i)=>{
    const sign=i?1:-1;
    const midX=(x+cx)*.5-sign*.09*unit,midY=cy-.19*unit;
    const tipX=x+sign*unit*.21,tipY=y+unit*.19;
    const cubic=(a,b,c,d,p)=>a*(1-p)**3+3*b*(1-p)**2*p+3*c*(1-p)*p*p+d*p**3;
    return p=>[cubic(cx,midX,tipX,x,p),cubic(cy,midY,tipY,y,p)];
  });
  function guides(f){
    for(const [i,path] of paths.entries()){
      const point=smooth((f-.045)/.71),fade=smooth(f*10)*smooth((1-f)*4);
      const [x,y]=path(point);
      for(let j=0;j<25;j++){
        const k=clamp(point-j*.011);
        if(k===0)break;
        const [a,b]=path(k),[u,v]=path(clamp(k-.011));
        pen.strokeStyle=i?'#dfedff':'#fff1bf';pen.globalAlpha=fade*.83*(1-j/25);
        pen.lineWidth=(.4+1.8*(1-j/25))*Math.min(unit/600,1.5);
        pen.beginPath();pen.moveTo(a,b);pen.lineTo(u,v);pen.stroke();
        if(j%2===1)glint(a+Math.sin(j*8+f*9)*j*.5,b+Math.cos(j+f*11)*j*.41,1+2*fract(j*.74),fade*(1-j/25),i);
      }
      glint(x,y,unit*(.018+.022*smooth((f-.56)*5)),fade,i);
    }
  }
  function sweep(f){
    // A small fan of petals on the day side; blue-white stardust on the night side.
    const count=compact?21:41;
    for(let i=0;i<count;i++){
      const age=clamp((f-fract(i*.671)*.33)/.64);
      if(age<=0||age>=1)continue;
      const phi=i*2.39996,depth=fract(i*.309016+.17);
      const distance=(.073+age*(.44+.38*depth))*unit;
      const x=cx+Math.cos(phi+age*.4)*distance+(day?1:-1)*age*width*.21;
      const y=cy+Math.sin(phi+age*.4)*distance*.81+(day?.17:-.14)*height*age;
      const size=Math.min(unit*.019,17)*(.4+depth)*(.28+age);
      const alpha=.87*Math.sin(age*Math.PI);
      if(!day||i%5===0){glint(x,y,size*(day?.5:.82),alpha,!day);continue}
      pen.save();pen.translate(x,y);pen.rotate(phi+age*(3+4*depth));
      pen.scale(size*(.21+.62*Math.abs(Math.sin(phi+age*6))),size);
      pen.globalAlpha=alpha;pen.fillStyle=i%2?'#ffb9c8':'#fff1df';pen.fill(petal);
      pen.restore();
    }
  }
  let request,finished=false;
  const saved=new Map();
  const weather=stage.querySelector('#weather'),header=stage.querySelector('header');
  function style(el,props){
    if(!saved.has(el))saved.set(el,el.getAttribute('style'));
    Object.assign(el.style,props);
  }
  function clear(commit=false){
    if(finished)return;finished=true;
    crossing=null;cancelAnimationFrame(request);
    window.removeEventListener('resize',sizeChanged);
    document.removeEventListener('visibilitychange',sizeChanged);
    canvas.remove();
    delete stage.dataset.passage;
    try{
      // Commit new visibility before releasing the mask, avoiding a flash of the old painting.
      if(commit){arrive();front.getBoundingClientRect();view.getBoundingClientRect()}
    }finally{
      for(const [el,value] of saved){
        if(value===null)el.removeAttribute('style');else el.setAttribute('style',value);
      }
    }
  }
  const sizeChanged=()=>clear(true);
  crossing=()=>clear(false);
  stage.dataset.passage=from;
  for(const anim of flash.getAnimations())anim.cancel();
  for(const el of [weather,view,header])style(el,{transition:'none'});
  style(front,{opacity:'0',zIndex:'2',transition:'none'});
  style(flash,{opacity:'1',background:'none',pointerEvents:'auto',touchAction:'none'});
  flash.append(canvas);
  const startTime=performance.now();
  window.addEventListener('resize',sizeChanged);
  document.addEventListener('visibilitychange',sizeChanged);
  function paint(now){
    if(finished)return;
    const f=clamp((now-startTime)/duration);
    if(f>=1||document.body.classList.contains('still')){clear(true);return}
    const open=smooth((f-(entry?.145:.055))/(entry?.715:.795));
    const blur=Math.max(26,unit*(compact?.22:.17)),radius=(endRadius+blur*1.2)*open;
    const mask='radial-gradient(circle at '+cx+'px '+cy+'px,#000 '+Math.max(0,radius-blur)+'px,transparent '+(Math.max(0,radius)+blur)+'px)';
    front.style.maskImage=open>.99?'none':mask;
    front.style.opacity=String(smooth(open*4));
    view.style.opacity=String(1-smooth(f*3.3));
    weather.style.opacity=String(1-smooth(f*2.54));
    header.style.opacity=String(1-smooth(f*2.7));
    pen.clearRect(0,0,width,height);
    pen.save();
    pen.globalCompositeOperation='lighter';
    glint(cx,cy,unit*(.018+.033*smooth(f*3)),.57*smooth(f*9)*(1-smooth(f*2.55)),!entry&&!day);
    if(entry)guides(f);
    else{pen.globalCompositeOperation='source-over';sweep(f)}
    pen.restore();
    request=requestAnimationFrame(paint);
  }
  request=requestAnimationFrame(paint);
}
