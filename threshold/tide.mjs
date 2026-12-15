// The shore, sky and cat stay still. Coordinates are in the reference width
// of each painting, so the water and the tiny lights survive cropping.
const shores={
  'sky-sea':{
    width:800, falls:[555,324,24,57], tower:[669,284], flower:[700,435],
    stars:[[313,174],[367,161],[447,165],[481,199],[520,249],[590,202],[613,202],[679,144],[779,120]],
    path:[861,424,584,284,483,433,246,319]
  },
  'sky-sea-wide':{
    width:800, falls:[539,202,13,29], tower:[592,184], flower:[650,274],
    stars:[[355,112],[389,103],[441,108],[462,134],[490,154],[534,132],[569,115],[582,110],[647,98]],
    path:[868,289,610,161,480,257,299,196]
  },
  'sky-sea-mid':{
    width:520, falls:[339,303,16,40], tower:[413,275], flower:[447,406],
    stars:[[192,185],[234,178],[282,184],[305,204],[337,232],[366,208],[388,205],[431,180],[491,152]],
    path:[565,434,365,277,324,419,166,301]
  },
  'sky-sea-tall':{
    width:520, falls:[339,439,17,49], tower:[427,404], flower:[431,544],
    stars:[[49,274],[120,258],[196,268],[225,300],[272,348],[323,304],[347,300],[410,267],[498,224]],
    path:[562,565,382,436,285,544,45,422]
  }
};
const pi=Math.PI;
const curve=(a,b,c,d,t)=>a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3;

// A school only visits when the visitor puts the menu away. Each fin wave
// travels from the body to the tips. Banking changes the projected span.
function ray(ctx,path,u,span,phase,offset){
  if(u<0||u>1)return;
  const [ax,ay,bx,by,cx,cy,dx,dy]=path;
  const atX=f=>curve(ax,bx,cx,dx,f);
  const atY=f=>curve(ay,by,cy,dy,f)+offset*(1-f)+Math.sin(f*9+phase*.3)*2;
  const x=atX(u),y=atY(u);
  const yaw=Math.atan2(y-atY(u+.01),x-atX(u+.01));
  const bank=.70+.18*Math.sin(7*u+.6);
  const radius=span*(1-.89*u),opacity=Math.min(1,u*11,(1-u)*6);
  ctx.save();ctx.translate(x,y);ctx.rotate(yaw);ctx.scale(radius,radius);
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.lineWidth=Math.max(.38/radius,.029);
  ctx.strokeStyle='#ffedbe';ctx.globalAlpha=.82*opacity;
  ctx.beginPath();ctx.moveTo(.35,0);
  ctx.bezierCurveTo(.84,0,1.18,Math.sin(phase-1)*.14,1.73,Math.sin(phase-2)*.21);ctx.stroke();

  for(const side of [-1,1]){
    // The two pectoral fins move together in depth. The far fin foreshortens
    // as the body banks. A wave reaches the trailing edge after the leading edge.
    const wing=(s,edge)=>{
      const chord=edge<0?-.47*(1-s)**.63:.42*(1-s)**2;
      const roll=phase-s*1.74-chord*.92;
      const lift=.66*s**1.44*Math.sin(roll);
      const reach=(.13*(1-s)+s*(1-.19*Math.sin(roll)**2));
      return [chord+.19*s*s+side*.1*s,side*bank*reach+lift*Math.sqrt(1-bank**2)];
    };
    const tip=wing(1,0);
    const sheen=ctx.createLinearGradient(0,0,tip[0],tip[1]);
    sheen.addColorStop(0,'#3c5088');sheen.addColorStop(.49,'#7094d4');sheen.addColorStop(.81,'#a4e1ff');sheen.addColorStop(1,'#fff4cc');
    ctx.beginPath();ctx.moveTo(-.42,0);
    ctx.quadraticCurveTo(-.39,side*.075,-.56,side*.11);
    for(let i=0;i<=12;i++)ctx.lineTo(...wing(i/12,-1));
    for(let i=11;i>=0;i--)ctx.lineTo(...wing(i/12,1));
    ctx.lineTo(.34,0);
    ctx.globalAlpha=.89*opacity;ctx.fillStyle=sheen;ctx.fill();
    ctx.strokeStyle='#e0f8ff';ctx.globalAlpha=.85*opacity;ctx.stroke();
    ctx.fillStyle='#fffbd7';ctx.globalAlpha=.78*opacity;
    for(let j=0;j<3;j++){
      const [a,b]=wing(.17+j*.142,-1);
      ctx.beginPath();ctx.arc(a+.15,b,.036-.005*j,0,pi*2);ctx.fill();
    }
  }
  ctx.fillStyle='#ffefbc';ctx.globalAlpha=opacity;
  ctx.beginPath();ctx.ellipse(-.05,0,.145,.031,0,0,pi*2);ctx.fill();
  ctx.restore();
}

export function skyTide(ctx,glow){
  const picture=document.querySelector('#crack-art .panorama img');
  const stops=document.querySelectorAll('.sea-stop');
  let chart,box,oldWidth,oldHeight,src,restStart=null,selected='';
  const light={picture:0,portrait:0,forest:0};
  for(const stop of stops){
    const name=Object.keys(light).find(n=>stop.classList.contains('sea-'+n));
    stop.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')selected=name});
    stop.addEventListener('focus',()=>{if(stop.matches(':focus-visible'))selected=name});
    for(const ev of ['pointerleave','blur'])stop.addEventListener(ev,()=>{if(selected===name)selected=''});
  }
  const refresh=()=>{box=null};
  picture.addEventListener('load',refresh);
  return function paint(w,h,t,p){
    if(!picture.currentSrc||!picture.naturalWidth)return;
    if(!box||src!==picture.currentSrc||oldWidth!==w||oldHeight!==h){
      src=picture.currentSrc;oldWidth=w;oldHeight=h;
      chart=shores[src.split('/').pop().split('.')[0]];
      box=picture.getBoundingClientRect();
    }
    if(!chart||!box.width)return;
    const viewing=document.body.classList.contains('watching');
    if(viewing)restStart??=t;
    else restStart=null;
    for(const key in light)light[key]+=((selected===key&&!viewing?1:0)-light[key])*.095;
    const {width,falls,tower,flower,stars,path}=chart;
    ctx.save();ctx.translate(box.left,box.top);ctx.scale(box.width/width,box.width/width);
    ctx.globalCompositeOperation='lighter';

    // Two separate streams drift off the island and disappear in cloud.
    const [x,y,breadth,drop]=falls;
    ctx.lineCap='round';ctx.strokeStyle='#b8e2ff';
    for(let i=0;i<24;i++){
      const d=p[i],a=(t*(.54+.24*d.z)+d.y)%1;
      const left=x+breadth*(.08+(i%2)*.5+d.x*.34);
      const rip=left-Math.sqrt(a)*.21*breadth,top=y+a*a*drop;
      ctx.globalAlpha=Math.sin(a*pi)*(.11+.37*d.s);
      ctx.lineWidth=.36+.5*d.z;
      ctx.beginPath();ctx.moveTo(rip,top);ctx.lineTo(rip-.24,top+(1.6+a*a*5)*drop/50);ctx.stroke();
    }
    for(let i=24;i<35;i++){
      const d=p[i],a=(d.x+t*.22)%1;
      glow(x+breadth*(.5+(d.s-.5)*(1+a)),y+drop*(1.01-.16*a),breadth*(.19+.39*a),.12*Math.sin(a*pi));
    }
    // A pulse travels from the crown to the flukes, with a softer echo on the fin.
    for(let i=0;i<stars.length;i++){
      const [sx,sy]=stars[i],pulse=(.5+.5*Math.cos(t*.76-i*.77))**13;
      glow(sx,sy,3+4*pulse+3*light.portrait,pulse*.76+.15*light.portrait,pulse>.4);
    }
    glow(...tower,15+10*light.picture,.18+.09*Math.sin(t*1.6)+.37*light.picture);
    glow(...tower,3+3*light.picture,.45+.4*light.picture,true);
    glow(...flower,16+9*light.forest,.16+.09*Math.sin(t*.8)+.28*light.forest);
    for(let i=35;i<51;i++){
      const d=p[i],u=(d.x+t*(.046+d.z*.05))%1;
      const px=flower[0]+width*((d.y-.5)*.31-.056*u+.018*Math.cos(d.a+u*4));
      const py=flower[1]+width*(d.s*.084-.146*u);
      glow(px,py,1.2+d.s*3,Math.sin(pi*u)*(.28+.53*d.s));
    }
    ctx.globalCompositeOperation='source-over';
    if(viewing){
      const age=(t-restStart)%54,s=width*.052;
      ray(ctx,path,age/15,s,t*2.35,0);
      ray(ctx,path,(age-1.45)/15,s*.69,t*2.73+2,-.046*width);
      ray(ctx,path,(age-2.43)/15,s*.57,t*3.08+4,.018*width);
    }
    ctx.restore();
  };
}
