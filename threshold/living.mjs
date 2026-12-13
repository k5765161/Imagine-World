import {createLake} from './lake.mjs';

const tau=Math.PI*2, {sin,cos,PI,abs,pow}=Math;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const soft=(age,fade=.2)=>ease(age/fade)*ease((1-age)/fade);
const cycle=n=>n-Math.floor(n);

// Locations are measured on each of the four paintings, before object-fit or crop.
// Keep the layout work outside the animation loop, including during door transitions.
export function frameFor(image,gate,w,h){
  const iw=image.naturalWidth,ih=image.naturalHeight;
  if(!image.complete||!iw||!ih||!w||!h)return null;
  const tall=iw<ih;
  const box=image.getBoundingClientRect(),outer=image.closest('.art').getBoundingClientRect();
  if(!outer.width||!outer.height)return null;
  const sx=w/outer.width,sy=h/outer.height;
  const bw=box.width*sx,bh=box.height*sy,scale=Math.max(bw/iw,bh/ih);
  const x=(box.left-outer.left)*sx+(bw-iw*scale)*(gate||tall?.5:.5046);
  const y=(box.top-outer.top)*sy+(bh-ih*scale)*(gate?.5:tall?.5975:.687);
  const [horizon,unit,cx,cy]=gate?(tall?[1089,900,455,1089]:[686,941,836,686]):
                                  (tall?[855,770,512,1003]:[579,941,844,746]);
  return {image,gate,iw,ih,tall,x,y,scale,w,h,horizon,unit,cx,cy};
}

function glowTexture(color,softness){
  const el=document.createElement('canvas');el.width=el.height=128;
  const c=el.getContext('2d');
  const grad=c.createRadialGradient(64,64,0,64,64,64);
  grad.addColorStop(0,color);grad.addColorStop(.32,color+softness);grad.addColorStop(1,color+'00');
  c.fillStyle=grad;c.fillRect(0,0,128,128);
  return el;
}

// A translucent bank of cloudlets made from overlapping droplets. Cache it once.
function cloudBank(puff){
  const tile=document.createElement('canvas');tile.width=448;tile.height=128;
  const c=tile.getContext('2d');
  for(let i=0;i<76;i++){
    const u=cycle(i*.618034),v=cycle(i*.3517);
    const size=(14+27*cycle(i*.4392))*sin(u*PI);
    c.globalAlpha=.09+.23*cycle(i*.479);
    c.drawImage(puff,24+400*u-1.6*size,75-(v*v*30+size*.23)*sin(u*PI)-size,3.4*size,1.94*size);
  }
  return tile;
}

// Paper folds are a shallow hull. z is the distance forward from the rim.
// The moving hull shares the phase of the wake, with a lag for buoyancy.
function makeSkiff(frame){
  const {tall,image,cx,cy}=frame;
  const [a,b]=tall?[.772,.851]:[1,1];
  const left=cx-116*a,top=cy-101*b,wide=232*a,high=124*b;
  const sprite=document.createElement('canvas');
  sprite.width=Math.ceil(wide);sprite.height=Math.ceil(high);
  const c=sprite.getContext('2d');
  c.drawImage(image,left,top,wide,high,0,0,sprite.width,sprite.height);
  // Feather the small margin where the hull meets the original contact shadow.
  c.globalCompositeOperation='destination-in';
  for(const axis of [0,1]){
    const g=c.createLinearGradient(0,0,axis?0:sprite.width,axis?sprite.height:0);
    g.addColorStop(0,'transparent');g.addColorStop(.105,'black');
    g.addColorStop(.89,'black');g.addColorStop(1,'transparent');
    c.fillStyle=g;c.fillRect(0,0,sprite.width,sprite.height);
  }
  const rim=tall?[[-71,-50,0],[0,-18,16],[71,-50,0],[43,-3,11],[0,0,22],[-43,-3,11],[0,-64,0]]:
                 [[-92,-62,0],[0,-22,20],[92,-62,0],[54,-4,14],[0,0,28],[-54,-4,14],[0,-76,0]];
  return {sprite,wide,high,rim,a,b};
}

export function living(ctx,gleam,shooting){
  const warm=glowTexture('#ffba61','85'),pale=glowTexture('#ffeaf2','90');
  const ice=glowTexture('#a9caff','74'),mist=cloudBank(pale);
  let layer=null,unavailable=false,frame=null,boat=null,gate=false,active=false,dirty=true;
  let time=0,day=0,night=0,lure=0,quality=1,lastTouch=-10,slow=0,sample=0,elapsed=0;
  let width=0,height=0,focus='',sunAt=-10,moonAt=-8;
  const images=[document.querySelector('#entrance-art img'),document.querySelector('#gate-art img')];
  const stage=document.querySelector('#universe');
  const compact=matchMedia('(pointer:coarse), (max-width: 900px), (max-height:540px)');
  const waves=[],sparks=[],cursor={x:0,y:0,at:-20,force:0};
  const motes=Array.from({length:126},(_,i)=>({
    u:cycle(i*.61803398+.147),v:cycle(i*.371729+.113),
    z:cycle(i*.801937+.24),a:cycle(i*.126834+.08)*tau,j:cycle(i*.463723+.71)
  }));
  function touch(x,y,strength){
    waves.unshift({x,y,t:time,strength});
    if(waves.length>3)waves.pop();
  }
  function pointer(e){
    if(!active||!frame||document.hidden||e.target.closest('header,dialog')||document.querySelector('dialog[open]'))return;
    const {x,y,iw,ih,scale,horizon,tall}=frame;
    const px=(e.clientX-x)/scale,py=(e.clientY-y)/scale;
    if(px<0||px>iw||py<0||py>ih)return;
    const tap=e.type==='pointerdown',travel=Math.hypot(px-cursor.x,py-cursor.y);
    if(!tap&&travel<4)return;
    cursor.x=px;cursor.y=py;cursor.at=time;cursor.force=tap?1:.58;
    if(py>horizon){
      const shore=gate?(tall?.47:.46)-.185*ease((py-horizon)/(ih-horizon)):.465;
      if((tap||time-lastTouch>.29)&&abs(px/iw-.5)<shore){
        touch(px,py,tap?1:.66);lastTouch=time;
      }
    }else if(tap||travel>7){
      for(let i=0;i<(tap?7:1);i++){
        if(sparks.length>=22)sparks.shift();
        sparks.push({x:px,y:py,t:time,j:Math.random(),v:Math.random(),a:Math.random()*tau});
      }
    }
  }
  stage.addEventListener('pointermove',pointer,{passive:true});
  stage.addEventListener('pointerdown',pointer,{passive:true});
  for(const img of images)img.addEventListener('load',()=>{dirty=true});
  function bind(){
    dirty=false;const prev=frame;
    frame=active?frameFor(images[+gate],gate,width,height):null;
    if(frame&&!gate&&(!boat||prev?.tall!==frame.tall))boat=makeSkiff(frame);
    if(!frame||gate)boat=null;
    if(frame&&!unavailable&&!layer){
      try{layer=createLake()}catch(error){console.warn('Lake lighting unavailable',error.message)}
      unavailable=!layer;
    }
    try{layer?.bind(frame,quality)}
    catch{layer?.bind(null);layer=null;unavailable=true}
  }
  function light(sprite,x,y,w,h,amount){
    if(amount<=.002)return;
    ctx.globalAlpha=Math.min(1,amount);
    ctx.drawImage(sprite,x-w,y-h,w*2,h*2);
  }
  function curve(x,y,r,s,angle,span,alpha,tone,line){
    if(alpha<.002||r<=0)return;
    ctx.globalAlpha=Math.min(1,alpha);ctx.lineWidth=line;ctx.strokeStyle=tone;
    ctx.beginPath();ctx.ellipse(x,y,r,r*s,0,angle,angle+span);ctx.stroke();
  }
  function star(x,y,size,alpha,blue=false){
    if(alpha<.005)return;
    if(blue)light(ice,x,y,size*2.8,size*2.8,alpha*.48);
    gleam(x,y,size,alpha,true);
  }

  // Wind and gravity act on the petals in three depth bands. The closer petals
  // cross the picture faster, and roll their lit face towards and away from us.
  function petal(x,y,size,phase,alpha){
    const dist=Math.hypot(cursor.x-x,cursor.y-y),near=clamp(1-dist/160)*clamp(1-(time-cursor.at)/1.45);
    if(near>0){
      const bias=near*near*cursor.force;
      x+=bias*(x-cursor.x)*1.2;y+=bias*((y-cursor.y)*.8-24);phase+=bias;
    }
    ctx.save();ctx.translate(x,y);ctx.rotate(phase+.32*sin(phase*1.56));
    ctx.scale(size*(.23+.77*abs(cos(phase*1.51))),size);
    ctx.globalAlpha=clamp(alpha);
    ctx.fillStyle=cos(phase*1.51)>.1?'#ffdee4':'#ff9dbb';
    ctx.beginPath();ctx.moveTo(0,1.12);
    ctx.bezierCurveTo(-.56,.46,-1.09,-.86,-.3,-1.05);
    ctx.quadraticCurveTo(-.12,-1.02,0,-.78);ctx.quadraticCurveTo(.18,-1.04,.32,-.98);
    ctx.bezierCurveTo(1.15,-.66,.61,.8,0,1.12);ctx.fill();
    if(size>4){ctx.fillStyle='#fff7e6';ctx.globalAlpha*=.64;ctx.beginPath();ctx.moveTo(0,1);ctx.quadraticCurveTo(.74,.05,.32,-.98);ctx.quadraticCurveTo(1.16,-.49,0,1);ctx.fill()}
    ctx.restore();
  }
  function skiff(t){
    const {cx,cy,unit}=frame;
    const {sprite,wide,high,rim,a,b}=boat;
    let bob=2.84*sin(t*1.62-.32)+.76*sin(t*2.39),roll=.021*sin(t*1.62+.96)+.004*sin(t*3.17);
    for(const wave of waves){
      const distance=Math.hypot(cx-wave.x,4.9*(cy-wave.y))/unit;
      const age=t-wave.t-distance/.144;
      if(age>0&&age<2.1){
        const shock=sin(age*5.3)*Math.exp(-age*1.72-distance*4)*wave.strength;
        bob+=3.8*shock;roll+=Math.sign(wave.x-cx)*.025*shock;
      }
    }
    const x=cx+a*(1.45*sin(t*.86)+.47*sin(t*2.2)),y=cy+b*bob;
    const phase=1.4*t+.52*sin(1.19*t);
    for(let i=0;i<3;i++){
      const f=cycle(t*.126+i/3),r=(60+289*f)*a;
      const bright=sin(f*PI)**2;
      const start=sin(phase*.37+i)*.24;
      curve(x,cy+sin(phase+i)*b,r,.115,start,PI*.94,bright*(.37+.18*lure),'#ffde81',1.33);
      curve(x,cy+1,r*.965,.115,PI+.09-start,PI*.82,bright*.26,'#ffe7ac',.86);
    }
    ctx.save();ctx.translate(x,y);ctx.rotate(roll);
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
    ctx.drawImage(sprite,-wide/2,-101*b,wide,high);
    const yaw=.047*sin(t*.97),pitch=.033*sin(t*1.62-.34);
    const point=i=>{
      const [px,py,z]=rim[i];
      return [px+z*sin(yaw),py-z*sin(pitch)];
    };
    // Light travels across the folded faces as their normals change.
    function fold(i,j,k,level){
      const [px,py]=point(i),[qx,qy]=point(j),[rx,ry]=point(k);
      ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(qx,qy);ctx.lineTo(rx,ry);ctx.closePath();
      ctx.globalAlpha=abs(level);
      ctx.fillStyle=level>0?'#fff9cc':'#b15230';ctx.fill();
      ctx.lineWidth=.9;ctx.strokeStyle='#fffaed';ctx.stroke();
    }
    const sun=.115*sin(t*1.62+.74);
    fold(0,1,5,sun);fold(5,1,4,sun*.6);fold(4,1,3,-sun*.6);fold(3,1,2,-sun);
    ctx.globalCompositeOperation='lighter';
    light(warm,0,-32*b,92*a,58*b,.12+sun*.34+lure*.15);
    star(0,-76*b,10*a,.56+.3*sin(phase));
    ctx.restore();
    light(warm,cx,cy-100*b,69*a,66*b,.1+.09*sin(t*1.34)+lure*.18);
    star(cx,cy-100*b,a*(18+3*cos(phase)),.49+.3*cos(t*1.54));
    light(warm,x,cy+8*b,79*a,8*b,.34+.12*sin(phase));
  }
  function falls(t){
    const {tall,unit}=frame;
    const streams=tall?[[164,716,828,15],[136,723,819,3],[202,716,824,4],[838,711,807,16],[791,722,807,4]]:
                       [[236,405,546,18],[201,409,533,5],[288,412,545,4],[1435,401,528,16],[1394,410,538,4],[1514,426,502,5]];
    for(const [x,y,bottom,w] of streams){
      const drop=bottom-y;
      for(let i=0;i<(w>6?14:4);i++){
        const p=motes[i],f=cycle(p.u+t*(.45+.32*p.z)+x*.176),len=4+f*17;
        const xx=x+(p.j-.5)*w+(x>600?-1:1)*f*2+.8*sin(p.a+t);
        light(pale,xx,y+f*f*drop,1.35+p.v,len,soft(f,.32)*(.22+p.z*.28));
      }
      light(mist,x+sin(.69*t+x)*11,bottom,unit*.088,17,.23+.1*cos(.86*t+x));
    }
  }
  function sky(t){
    const {iw,ih,tall,horizon,unit}=frame;
    // Backlit clouds slide past the islands in two independently drifting planes.
    const strips=gate?(tall?[[.10,503,167,49],[.93,584,136,53],[.51,885,119,25]]:
                            [[.085,292,172,52],[.912,365,152,42],[.51,482,190,18]]):
                       (tall?[[.115,818,199,38],[.867,811,181,44],[.53,797,161,16]]:
                             [[.098,538,250,57],[.885,539,247,47],[.51,488,266,21]]);
    for(let i=0;i<strips.length;i++){
      const [u,level,w,h]=strips[i];
      for(let k=0;k<2;k++){
        const f=cycle(.017*t+k*.5+i*.235);
        light(mist,u*iw+(f-.5)*w*1.7,level+sin(f*tau+u)*h*.18,w,h,soft(f,.42)*(i===2?.123:.33));
      }
    }
    const sx=gate?(tall?17:136):(tall?527:873),sy=gate?(tall?876:479):horizon;
    light(warm,sx,sy,unit*.174,unit*.127,.081+.05*sin(t*.72));
    light(warm,sx,sy,unit*.075,unit*.009,.29+.13*sin(t*1.41));
    const count=quality<.8?52:92;
    for(let i=0;i<count;i++){
      const p=motes[i],x=(gate?.46+.54*p.u:p.u)*iw;
      const y=(gate?(tall?.285:.36):.45)*p.v*ih;
      if(abs(x/iw-.5)<(tall?.3:.165)&&y<ih*.43)continue;
      const amount=pow(.5+.5*sin(t*(.73+1.47*p.z)+p.a),5);
      if(p.z>.80)star(x,y,3+5*p.j,amount*.85,true);
      else light(pale,x,y,1.8+p.j,1.8+p.j,amount);
    }
    // Departing embers remain luminous along both paths without crossing the wordmark.
    for(let i=0;i<(quality<.8?18:38);i++){
      const p=motes[i],age=cycle(t*(.029+p.z*.038)+p.v);
      const x=(gate?.718+.23*p.u:.76+.245*p.u)*iw+sin(p.a+age*6)*18;
      const y=horizon*(.94-.78*age);
      gleam(x,y,2+5*p.z,soft(age)*(.28+.26*sin(2.6*t+p.a)),false);
    }
    if(!gate)falls(t);
  }

  function portals(t){
    const {tall}=frame;
    const [lx,ly,rx,ry]=tall?[250,559,678,548]:[477,159,1200,151];
    const [towerX,towerY]=tall?[300,741]:[530,342];
    const warmDay=.36+.12*sin(.79*t)+day*.35;
    const coolNight=.38+.12*sin(.99*t+.54)+night*.39;
    light(warm,lx,ly,101,95,warmDay*.63);
    light(ice,rx,ry,123,112,coolNight*.5);
    star(lx,ly-61,13+day*4,.55+.31*sin(2.2*t));
    star(rx+16,ry+38,8+night*6,.55+.38*sin(1.57*t+.3),true);
    light(warm,towerX,towerY,6,6,.57*pow(.5+.5*cos(t*2.8),3));
    // The Han stays inside its banks. The taper follows the hand-painted railing.
    for(let i=0;i<35;i++){
      const p=motes[i],q=cycle(p.u+t*(.017+.009*p.z));
      const x=(tall?230:459)+(tall?134:128)*q;
      const y=(tall?943:545)+(tall?42:34)*p.v*(.30+.7*q);
      const glint=soft(q)*pow(Math.max(0,cos(t*(1.7+p.z)+p.a)),4);
      light(pale,x,y,4+p.z*9,1.48,glint*(.69+.22*day));
    }
    const windows=tall?[[574,893,22],[781,930,15],[717,933,10],[681,971,10],[639,913,6],[716,780,6],[766,780,6],[738,721,8],[755,888,7],[689,870,7]]:
                       [[1102,493,22],[1307,526,19],[1242,534,11],[1206,574,12],[1162,507,5],[1245,389,8],[1276,389,6],[1274,307,6],[1285,468,7],[1232,485,5]];
    for(let i=0;i<windows.length;i++){
      const [x,y,r]=windows[i],p=motes[i];
      const burn=.26+.42*ease(.5+.5*cos(t*(.59+p.v*.67)+p.a))+.05*sin(t*3+i)+night*.21;
      light(warm,x,y,r*1.46,r*1.62,burn);
    }
    const [x0,y0]=tall?[553,637]:[1081,232];
    ctx.save();ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(x0,y0,234,378,[112,112,1,1]);
    else ctx.rect(x0,y0,234,378);
    ctx.clip();
    for(let i=0;i<38;i++){
      const p=motes[i],f=cycle((.035+.038*p.j)*t+p.v);
      const y=y0+358-f*350,x=x0+13+p.u*215+10*sin(f*8+p.a);
      const glow=soft(f)*(.39+.37*sin(t*(1.16+p.z)+p.a))*(1+night*.43);
      if(p.z>.72)star(x,y,3+p.j*4,glow,true);else light(ice,x,y,3.1,3.1,glow);
    }
    const trail=(t-moonAt)%11.71;
    if(trail<1.3){
      const f=trail/1.3,x=x0+209-f*158,y=y0+8+f*100;
      const ray=ctx.createLinearGradient(x,y,x+51,y-32);
      ray.addColorStop(0,'#fff7db');ray.addColorStop(1,'#c8bcff00');
      ctx.globalAlpha=soft(f,.34);ctx.strokeStyle=ray;ctx.lineWidth=1.55;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+51,y-32);ctx.stroke();
      star(x,y,6,soft(f,.32),true);
    }
    ctx.restore();
    for(const [x,y] of [[lx,tall?1066:652],[rx,tall?1066:652]]){
      light(warm,x,y,88,9,.21+.13*sin(t*1.53+x));
    }
    // Light runs across the narrow bevels without covering the two pictures.
    for(const sign of [-1,1]){
      const center=sign<0?lx:rx;
      const f=cycle(.058*t+(sign<0?.11:.64)),z=PI*(f-1);
      const intensity=soft(f,.31)*(sign<0?day:night);
      star(center+127*cos(z),(tall?743:341)+126*sin(z),12,intensity*.96,sign>0);
    }
  }

  function air(t){
    const {tall,gate,iw,ih}=frame;
    // A gust from the blossom branch continues naturally even after the pointer leaves.
    if(gate&&t-sunAt<3.4){
      for(let i=0;i<6;i++){
        const p=motes[i],f=(t-sunAt-i*.104)/2.77;
        if(f<=0||f>=1)continue;
        const x=(tall?152:366)+p.j*83+(48+69*p.v)*f+sin(p.a+f*6)*17;
        const y=(tall?658:263)+35*p.v+f*(138+117*p.z)-31*sin(f*PI);
        petal(x,y,3.7+3*p.u,p.a+f*6.1,soft(f,.24)*.91);
      }
    }
    const count=gate?(quality<.8?14:22):(quality<.8?9:15);
    for(let i=0;i<count;i++){
      const p=motes[i],f=cycle(p.u+t*(.044+.063*p.z));
      let x,y,size;
      if(gate){
        // Only a few petals leave the day arch. Some settle on the water outside it.
        const close=i%4===0;
        x=(tall?160:384)+p.v*(close?155:137)+f*(close?-187:48)+21*sin(t*.75+p.a+f*5);
        y=(tall?660:259)+f*(close?528:367);
        size=(close?6.1:3.1)*(.65+p.j*.87);
      }else{
        x=(p.v*.109+f*(.068+.097*p.z))*iw+sin(t*.61+p.a+3.6*f)*33;
        y=(.012+.66*f)*ih;
        size=(2.8+7.7*p.z*p.z)*(tall?.92:1);
      }
      petal(x,y,size,p.a+f*7.5+.65*sin(1.53*t+p.a),soft(f,.19)*(.62+p.j*.32));
    }
  }

  function water(t,gpu){
    const {iw,ih,gate,tall,horizon,unit,cx,cy}=frame;
    // Traveling light on the far horizon and in the two columns of reflection.
    const count=quality<.8?41:76;
    for(let i=0;i<count;i++){
      const p=motes[i],depth=.016+pow(p.v,1.7)*.88;
      const y=horizon+depth*(ih-horizon);
      const center=gate?(i%2?(tall?240:464):(tall?681:1200)):cx;
      const x=center+(p.u-.5)*unit*(.078+.32*depth)+sin(p.a+1.2*t)*6;
      if(!gate&&abs(x-cx)<103&&y>cy-118&&y<cy+2)continue;
      const shine=pow(Math.max(0,sin(t*(1.3+p.j)+p.a+depth*25)),6);
      const alpha=shine*(gpu?.45:.8)*(gate&&depth>.12&&depth<.55?.42:1);
      light(gate&&!(i%2)?ice:warm,x,y,3+p.z*(7+14*depth),.79+depth*1.21,alpha);
      if(p.j>.9)star(x,y,3+p.z*4,alpha);
    }
    ctx.save();
    ctx.beginPath();ctx.rect(0,horizon+1,iw,ih-horizon-1);ctx.clip();
    for(const wave of waves){
      const age=t-wave.t;
      for(let i=0;i<3;i++){
        const f=(age-i*.19)/2.5;
        if(f<=0||f>=1)continue;
        const alpha=soft(f,.09)*(1-f)**2*wave.strength*(gpu?.46:.86);
        const r=f*unit*.36;
        curve(wave.x,wave.y,r,.204,.04,PI*.82,alpha,'#ffe4a8',1.48);
        curve(wave.x,wave.y,r,.204,PI+.05,PI*.85,alpha*.72,'#ffecce',1.08);
      }
    }
    ctx.restore();
  }

  function render(dt,lit){
    time+=dt;
    if(dirty)bind();
    if(!frame)return;
    const {x,y,scale,iw}=frame,t=time;
    if(gate&&lit!==focus){
      focus=lit;
      if(lit==='frontia'&&t-sunAt>3.4)sunAt=t;
      if(lit==='crack'&&(t-moonAt)%11.71>1.6)moonAt=t;
    }
    const mix=1-Math.exp(-dt*5);
    day+=((lit==='frontia'?1:0)-day)*mix;
    night+=((lit==='crack'?1:0)-night)*mix;
    lure+=((lit==='gate'?1:0)-lure)*mix;
    while(waves.length&&t-waves.at(-1).t>3)waves.pop();
    while(sparks.length&&t-sparks[0].t>1.2)sparks.shift();
    const gpu=layer?.draw(t,waves,day,night);
    ctx.save();
    try{
      ctx.translate(x,y);ctx.scale(scale,scale);
      ctx.globalCompositeOperation='lighter';
      sky(t);
      water(t,gpu);
      if(gate)portals(t);
      else skiff(t);
      for(const p of sparks){
        const f=(t-p.t)/1.2;
        star(p.x+f*cos(p.a)*28,p.y+f*(sin(p.a)*24-39),3+4*p.v,
          .56*soft(f,.092)*(1-f),p.x>iw*.54);
      }
      ctx.globalCompositeOperation='source-over';
      air(t);
    }finally{ctx.restore()}
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    const first=(t+1.07)%15.47;
    shooting(first,.974,.013,1.88);
    shooting((t+6.3)%22.19,.86,.006,1.53);
    ctx.restore();
  }
  return {
    activate(world,enabled){
      active=enabled&&(world==='entrance'||world==='gate');
      gate=world==='gate';dirty=active;
      frame=boat=null;
      if(!active)layer?.bind(null);
      focus='';sunAt=-10;moonAt=-8;
      sparks.length=waves.length=0;cursor.at=lastTouch=-10;
      day=night=lure=time=0;elapsed=sample=0;
    },
    resize(w,h){width=w;height=h;dirty=true},
    cadence(){return compact.matches||quality<.8?1000/30:1000/60},
    paint(dt,lit){
      if(!active)return false;
      render(dt,lit);
      // Two slow intervals are needed before reducing the budget. Never resize on one hitch.
      elapsed+=dt;sample++;
      if(elapsed>=2){
        const target=compact.matches?30:60;
        slow=sample/elapsed<target*.79?slow+1:0;
        if(slow>=2&&quality===1){quality=.72;dirty=true}
        elapsed=sample=0;
      }
      return true;
    }
  };
}
