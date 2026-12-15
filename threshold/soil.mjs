// A changing patch of earth. Only confirmed growth is drawn.
export function earth(){
  const patch=document.querySelector('#soil'),canvas=patch.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  let shape={roots:0},rings=0,count=0,scale=1,visible=false;
  const fingers=new Map();
  const golden=2.399963;
  function glow(x,y,r,strength,tone=0){
    const c=tone?'184,239,193':'255,213,121';
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba('+c+','+strength+')');
    g.addColorStop(.24,'rgba('+c+','+strength*.48+')');
    g.addColorStop(1,'rgba('+c+',0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
  }
  function bead(x,y,r,tone){
    glow(x,y,r*5,.44,tone);
    ctx.fillStyle=tone?'#dbffdc':'#fff0bc';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }
  function branch(x,y,a,len,width,n,s){
    if(n<=0)return;
    len*=Math.min(1,n);
    const tx=x+Math.sin(a)*len,ty=y-Math.cos(a)*len;
    const path=new Path2D();
    path.moveTo(x,y);path.quadraticCurveTo((tx+x)*.5+Math.sin(s)*len*.14,(ty+y)*.5,tx,ty);
    ctx.lineCap='round';ctx.strokeStyle='#987145';ctx.lineWidth=width;ctx.stroke(path);
    ctx.strokeStyle='#ffdb8f';ctx.lineWidth=Math.max(.4,width*.34);ctx.stroke(path);
    if(n<3){
      ctx.fillStyle=(Math.cos(4*s)>0?'#b4dd8c':'#f0e9a4');
      ctx.beginPath();ctx.ellipse(tx,ty,2.1,5.6,a+.47*Math.sin(s),0,Math.PI*2);ctx.fill();
      if(width>.92)glow(tx,ty,10,.31,1);
    }
    branch(tx,ty,a-.3-.12*Math.cos(s),len*.77,width*.69,n-1,s*2+.3);
    branch(tx,ty,a+.41+.16*Math.sin(s),len*.7,width*.62,n-1,s*3);
  }
  function draw(){
    if(!visible)return;
    canvas.width=960;canvas.height=660;
    ctx.setTransform(2,0,0,2,480,515);
    if(shape.banks){
      ctx.save();ctx.scale(1,.22);glow(0,0,230,.54*shape.banks,1);
      ctx.restore();
      for(const [x,y,s] of shape.growths){
        ctx.save();ctx.translate(x,y);ctx.scale(s,s);
        branch(0,0,Math.sin(x)*.08,47,8,5,Math.abs(y+3.5));
        ctx.restore();
      }
    }
    glow(0,-2,61,.39);
    ctx.save();ctx.scale(1,.22);glow(0,0,151,.52,1);ctx.restore();
    const radius=Math.min(127,45+6*shape.roots),n=Math.min(33,7+shape.roots*2);
    for(let i=0;i<n;i++){
      const a=golden*i;
      const x=Math.cos(a)*radius*(.54+.46*Math.sin(29*i)**2),y=Math.sin(a)*radius*.26;
      const arc=new Path2D();arc.moveTo(0,0);
      for(let j=1;j<=6;j++){
        const f=j/6,py=y*f+Math.sin(a+j*4)*3;
        arc.lineTo(x*f,py);
        if((i+j)%3===0){
          arc.lineTo(x*f+x*.09,py-5);arc.moveTo(x*f,py);
        }
      }
      ctx.lineWidth=.78;ctx.strokeStyle=i%2?'#ffc56b8c':'#ccffdb83';ctx.stroke(arc);
      bead(x,y,1.28+Math.sin(i*10)**2,i%2);
      if(rings&&i%3===0){
        const z=3+shape.roots*.44;
        ctx.strokeStyle='#c8da8e';ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-2,y-z,x+2,y-z*1.2);ctx.stroke();
        bead(x+2,y-z*1.2,1.6,1);
      }
    }
    if(shape.crown){
      ctx.save();ctx.scale(shape.crown,shape.crown);
      branch(0,0,-.05,57,10,shape.forks,1.75);
      ctx.restore();
    }
    // Deposits make tiny lights. The plant itself changes only at dawn.
    for(let i=0;i<Math.min(11,count);i++){
      const a=golden*i+.1;
      bead(Math.cos(a)*23,-7-Math.sin(a)*6,1.65,i%2);
    }
    glow(0,-3,28,.85);bead(0,-3,3.2,0);
  }
  function zoom(v){
    if(!visible)return;
    scale=Math.min(2.4,Math.max(1,v));patch.style.setProperty('--magnify',scale);
  }
  patch.addEventListener('wheel',e=>{
    if(e.ctrlKey||!visible)return;
    e.preventDefault();zoom(scale*Math.exp(-e.deltaY*.0015));
  },{passive:false});
  const distance=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
  let gap=0,initial=1;
  patch.onpointerdown=e=>{
    patch.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e);
    if(fingers.size===2){gap=distance();initial=scale}
  };
  patch.onpointermove=e=>{
    if(!fingers.has(e.pointerId))return;
    fingers.set(e.pointerId,e);if(fingers.size===2&&gap)zoom(initial*distance()/gap);
  };
  patch.onlostpointercapture=e=>fingers.delete(e.pointerId);
  return {
    show(v){visible=v;if(v){zoom(1);draw()}else fingers.clear()},
    paint(stats){
      if(rings===stats.rings&&count===stats.filled)return;
      rings=stats.rings;count=stats.filled;shape=stats.shape||{roots:0};draw();
    }
  };
}
