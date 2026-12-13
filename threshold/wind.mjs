// A sparse layer above the paintings: wind, glints and projected ripples.
// All movement is time based and independent from the page's event handlers.
import {living} from './living.mjs';
export function weather(canvas,enhanced){
  const ctx=canvas.getContext('2d',{alpha:true});
  let book='',w=1,h=1,base=.72,l=.28,r=.72,crown=.155,portrait=false,world='gate',lit='',live=false,prev=0,raf,t=0,burst=0;
  // Existing candle wicks in the 1672 × 941 night painting, in image pixels.
  const candles=[[129,508,69],[65,631,54],[290,205,38],[1405,204,36],[1539,401,30],[1395,529,24]];
  const quietScreen=matchMedia('(pointer:coarse), (max-width:1024px), (max-height:570px)');
  const seed=()=>Math.random();
  const particles=Array.from({length:155},()=>({x:seed(),y:seed(),z:seed(),a:seed()*6.28,s:seed()}));
  const dust=document.createElement('canvas');
  dust.width=dust.height=48;
  const g=dust.getContext('2d'),grad=g.createRadialGradient(24,24,0,24,24,24);
  grad.addColorStop(0,'#fffee4');grad.addColorStop(.11,'#fff5b8e5');grad.addColorStop(.27,'#ffc18f70');grad.addColorStop(1,'#ff9f4700');
  g.fillStyle=grad;g.fillRect(0,0,48,48);
  function gleam(x,y,size,alpha,cross=false){
    ctx.globalAlpha=Math.max(0,Math.min(alpha,1));ctx.drawImage(dust,x-size,y-size,size*2,size*2);
    if(!cross)return;
    ctx.beginPath();ctx.moveTo(x-size*.6,y);ctx.lineTo(x+size*.6,y);ctx.moveTo(x,y-size);ctx.lineTo(x,y+size);ctx.lineWidth=.8;ctx.strokeStyle='#fffbe6';ctx.stroke();
  }
  function shooting(age,x,y,d){
    const p=age/d;
    if(p<0||p>=1)return;
    const span=Math.min(.25*w,h*.55);
    const start=x*w-p*span,top=y*h+p*span*.53;
    const end=start+span*.45,bottom=top-span*.24;
    ctx.globalAlpha=Math.sin(Math.PI*p)*.88;
    const ray=ctx.createLinearGradient(start,top,end,bottom);
    ray.addColorStop(0,'#ffffff');ray.addColorStop(1,'#b4ceff00');
    ctx.strokeStyle=ray;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(start,top);ctx.lineTo(end,bottom);ctx.stroke();
    gleam(start,top,9,ctx.globalAlpha,true);
  }
  function petal(p,day){
    const depth=.4+p.z*p.z;
    const age=(p.y+t*(.024+depth*.023))%1;
    const angle=p.a+t*(.6+p.z);
    const x=day?((p.x+1-age*.44)%1)*w:(l+(p.x-.5)*.53-age*.12)*w;
    const y=(day?(age*1.2-.1):(.15+age*(base-.1)))*h;
    ctx.save();
    ctx.translate(x+Math.sin(angle)*18,y+Math.sin(angle*2)*5);
    ctx.rotate(p.a+age*6.3+Math.cos(angle*.9)*1.1);
    const size=(day?6.2:4.8)*depth*Math.min(1,Math.max(.63,Math.min(w,h)/655));
    ctx.scale(size*(.18+.82*Math.abs(Math.sin(angle*1.3))),size);
    ctx.globalAlpha=Math.sin(age*3.1416)*(day?.92:.79);
    ctx.fillStyle=p.s<.5?'#ffbad0':'#fff3eb';
    ctx.beginPath();ctx.moveTo(0,1.1);ctx.bezierCurveTo(-1.25,.5,-.88,-1.6,0,-.8);ctx.bezierCurveTo(.99,-1.3,1.07,.56,0,1.1);ctx.fill();
    ctx.restore();
  }
  function draw(){
    ctx.clearRect(0,0,w,h);
    const gate=world==='gate',day=world==='frontia';
    ctx.globalCompositeOperation='lighter';
    if(world==='entrance'){
      // Star reflections follow the course of the boat.
      const line=portrait?.67:.79;
      for(let i=0;i<82;i++){
        const p=particles[i],x=p.x-.5;
        const distance=(p.y+t*.035)%1;
        const y=h*(line+distance*(1-line));
        const shine=Math.pow(Math.max(0,Math.sin(t*(1+p.z)+p.a)),5);
        ctx.globalAlpha=shine*(1-distance)*.88;
        ctx.fillStyle=p.z>.35?'#fff3ac':'#edeaff';
        ctx.beginPath();ctx.ellipse(w*(.503+x*(.18+.32*distance))+Math.cos(t+p.a)*3,y,1+8*p.z,.5,0,0,Math.PI*2);ctx.fill();
      }
      shooting((t+.15)%12,.86,.04,1.9);
      for(let i=0;i<91;i++){
        const p=particles[i],f=(p.y+t*(.023+p.z*.046))%1;
        const x=p.x*w+Math.sin(t*.47+p.a+f*3.8)*18,y=h*(.99-f*.96);
        if(Math.abs(x-w*.5)<Math.min(w*.29,h*.26)&&y<h*.51&&y>h*.17)continue;
        const a=Math.sin(f*Math.PI)*(.39+.46*Math.sin(p.a+t*(1+p.z)));
        gleam(x,y,2+p.z*8,a,p.z>.88);
      }
      ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
      return;
    }
    if(day&&book==='post'){
      for(const p of particles){
        const f=(p.y+t*(.022+.042*p.z))%1;
        const x=p.x*w+Math.sin(t*.66+p.a)*13-9*f;
        ctx.globalAlpha=(.35+.59*p.z)*Math.sin(f*Math.PI);
        ctx.fillStyle='#fffaf0';
        ctx.beginPath();ctx.arc(x,f*h,.6+1.74*p.z,0,Math.PI*2);ctx.fill();
      }
      ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
      return;
    }
    if(world==='crack'&&!book&&!quietScreen.matches&&w/h>=1.6){
      const scale=Math.min(w/1672,h/941),offset=(w-1672*scale)/2;
      for(const [x,y,radius] of candles){
        const intensity=.115+.035*Math.sin(2.4*t+x)+.018*Math.sin(4.2*t+y);
        gleam(offset+x*scale,y*scale,radius*scale,intensity);
      }
    }
    // Nearer ripples have longer glints. Lights remain anchored to the two entrances.
    for(let i=0;i<particles.length;i++){
      const p=particles[i];
      const phase=Math.sin(p.a+t*(.55+p.z*1.45));
      const twinkle=Math.pow((1+phase)*.5,5);
      if(!day){
        const skyX=gate?p.x*.67+.33:p.x;
        const behindTitle=Math.abs(skyX-.5)<(portrait?.32:.14);
        gleam(skyX*w,p.y*h*(portrait?.34:.32),1.8+p.z*5,twinkle*(behindTitle?.18:.94),!behindTitle&&p.z>.9);
        if(i<48 || (lit==='crack'&&i<86)){
          let f=(p.y+t*.032)%1;
          let x=gate?(r+.36*(p.x-.5))*w:w*p.x;
          let y=h*(.8-f*.6);
          gleam(x+Math.sin(t+p.a)*10,y,3+p.z*8,twinkle*Math.sin(Math.PI*f),p.z>.91);
        }
      }
      if(gate||(day&&book&&book!=='books')){
        const a=(i%2?l:r);
        const depth=p.y**1.55;
        const y=h*(book==='shore'?.464+.09*depth:day?.576+.21*depth:base+depth*(1-base));
        const x=(day?p.x*.56:a+(p.x-.5)*(.13+.2*depth))*w;
        const shimmer=Math.pow(Math.max(0,Math.sin(t*(1.3+p.s)+p.a+depth*93+Math.sin(13*p.x+t))),6);
        const byName=gate&&y>h*(base+.025)&&y<h*(base+.17)&&Math.abs(x-w*a)<Math.min(w*.18,h*.2);
        ctx.globalAlpha=shimmer*(day?.8:byName?.15:.64);
        ctx.fillStyle=i%2?'#fff1a6':'#adcdff';
        ctx.beginPath();ctx.ellipse(x+Math.cos(t+p.a)*2,y,1+(2+depth*8)*p.s,.42+p.z*.48,0,0,Math.PI*2);ctx.fill();
        if(!byName&&p.z>.85)gleam(x,y,6,shimmer*.88,true);
      }
    }
    if(gate){
      for(const side of [l,r]){
        gleam(w*side,h*crown,Math.min(w*.032,h*.06),Math.pow(Math.sin(t*1.1+side*3),6)*.42,true);
      }
    }
    if(!day){
      shooting((t+1)%13,.96,.01,1.65);
      shooting((t+4)%18,.76,.015,1.3);
      if(burst>0 && lit==='crack')shooting(t-burst,r+.12,.1,.85);
    }
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
    if((day&&book!=='shore')||gate)for(let i=0;i<(day?(book&&book!=='books'?39:22):lit==='frontia'?33:15);i++)petal(particles[i],day);
  }
  // The two outdoor scenes share the clock with the indoor effects, never a second loop.
  let outside=enhanced?living(ctx,gleam,shooting):null,due=0;
  function tick(ms){
    if(outside&&(world==='gate'||world==='entrance')){
      if(ms+.5>=due){
        const dt=Math.min(.08,Math.max(0,(ms-prev)/1000));
        prev=ms;due=Math.max(due+outside.cadence(),ms+1);
        ctx.clearRect(0,0,w,h);
        try{outside.paint(dt,lit)}
        catch(error){
          console.warn('Using the original sky',error.message);
          outside.activate('',false);outside=null;draw();
        }
      }
    }else if(ms-prev>31){
      t+=Math.min(.08,(ms-prev)/1000);prev=ms;
      draw();
    }
    raf=requestAnimationFrame(tick);
  }
  // Stop scheduling frames while a panel covers the painting, or on still scenes.
  function start(){
    cancelAnimationFrame(raf);
    if(!live||document.hidden||book==='theatre'||book==='gallery'||document.querySelector('dialog[open]'))return;
    prev=due=performance.now();
    raf=requestAnimationFrame(tick);
  }
  const panels=new MutationObserver(start);
  for(const dialog of document.querySelectorAll('dialog'))panels.observe(dialog,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',start);
  return {
    setWorld(id,edition=''){world=id;book=edition;outside?.activate(world,live);ctx.clearRect(0,0,w,h);start()},
    setPlaying(on){live=on;outside?.activate(world,live);start();if(!on)ctx.clearRect(0,0,w,h)},
    focus(id){if(lit!==id)burst=t;lit=id},
    resize(width,height,left,right,floor,mobile,crest){
      w=width;h=height;base=floor;l=left;r=right;portrait=mobile;crown=crest;
      const scale=Math.min(window.devicePixelRatio,1.6,2200/Math.max(w,h));
      const px=Math.round(w*scale),py=Math.round(h*scale);
      if(canvas.width!==px||canvas.height!==py){canvas.width=px;canvas.height=py}
      ctx.setTransform(scale,0,0,scale,0,0);
      outside?.resize(w,h);
    }
  };
}
