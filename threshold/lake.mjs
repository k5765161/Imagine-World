// Reflected light only. The sky, masonry, flowers, and painted shore stay on the original image.
const vertex=`#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  uv=vec2(p.x,1.-p.y);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`;

const fragment=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D painting;
uniform vec4 rect; // visible patch in artwork pixels
uniform vec4 size; // painting dimensions, horizon, length scale
uniform vec2 keel;
uniform vec3 touches[3];
uniform float time;
uniform bool gate;
uniform bool tall;
uniform vec2 focus;

float sq(float a){return a*a;}
float bell(float a){return 1./(1.+a*a);}

void main(){
  vec2 pixel=rect.xy+uv*rect.zw;
  vec2 coord=pixel/size.xy;
  float z=pixel.y-size.z;
  float x=coord.x;
  float y=coord.y;
  float dx=abs(x-.5);
  float fade=gate?.91:(tall?.84:.87);
  float edge=smoothstep(0.,.028,.5-dx)*(1.-smoothstep(fade,.99,y));
  float wet=edge*smoothstep(0.,13.,z);
  float d=z/size.w;
  vec2 dp=(pixel-keel)/size.w;
  if(gate){
    // The wide frame has peonies and hydrangeas projecting over the lower corners.
    float bank=tall?.47-.185*smoothstep(.80,1.,y):.46-.185*smoothstep(.71,.99,y);
    wet*=1.-smoothstep(bank-.045,bank,dx);
  }else{
    wet*=smoothstep(.104,.157,length(dp*vec2(1.,1.55)+vec2(0.,.058)));
    wet*=1.-smoothstep(.34,.49,dx)*smoothstep(.69,.87,y);
  }
  if(wet<.003){color=vec4(0.);return;}

  // Intersect a shallow viewing ray with the lake. Sum four gravity wave slopes.
  // Slower crests are farther from the camera. The two axes have different foreshortening.
  float depth=.18+d;
  vec2 q=vec2((x-.5)*size.x/size.w/(1.+d*1.2),log(depth)*2.1);
  vec4 phase=q.x*vec4(19.,-37.,13.,-62.)+q.y*vec4(17.,31.,49.,68.)+
             time*vec4(-1.76,2.37,-3.08,3.64);
  vec4 s=sin(phase+sin(phase.yzwx*.43)*.83);
  vec2 slope=vec2(dot(s,vec4(.45,-.285,.21,-.175)),dot(s,vec4(.48,.38,.25,.155)));
  float light=0.;
  if(!gate){
    float r=length(dp*vec2(1.,8.6));
    float wake=sin(127.*r-3.08*time+.52*sin(1.19*time));
    float falloff=smoothstep(.095,.15,r)*(1.-smoothstep(.17,.40,r));
    slope.y+=wake*falloff*.48;
    light+=sq(max(0.,wake))*falloff*.047;
  }
  for(int i=0;i<3;i++){
    vec3 tap=touches[i];
    if(tap.z>0. && tap.z<2.5){
      vec2 v=(pixel-tap.xy)/size.w*vec2(1.,4.9);
      float radius=length(v);
      float p=radius-.144*tap.z;
      float a=bell(p*30.)*smoothstep(0.,.12,tap.z)*(1.-smoothstep(.18,2.48,tap.z));
      float wave=sin(p*164.);
      slope+=v/max(.01,radius)*a*wave*1.6;
      light+=a*sq(max(wave,0.))*.24;
    }
  }
  // Sample the existing reflection along the perturbed ray; no displacement above water.
  float strength=(.48+min(d*3.,1.35))*smoothstep(0.,24.,z);
  vec2 delta=vec2(2.55,1.28)*slope*strength;
  vec3 reflected=texture(painting,coord+delta/size.xy).rgb;
  float incidence=clamp(.075+.67*d+.082*slope.y,.0,1.);
  float fresnel=.02+.98*pow(1.-incidence,5.);
  vec3 tint=vec3(1.,.777,.47);
  float highlights;
  if(!gate){
    float trail=bell((x-.508)/(.014+.09*d));
    highlights=(.21+.88*trail)*(.79+.55*fresnel);
  }else{
    float sun=bell((x-(tall?.269:.279))/.049);
    float moon=bell((x-(tall?.746:.720))/.048);
    highlights=.19+sun*(.54+.5*focus.x)+moon*(.64+.58*focus.y);
    tint=mix(tint,vec3(.64,.81,1.),smoothstep(.40,.68,x));
  }
  float shine=pow(clamp(.39+.52*slope.y-.19*abs(slope.x),.0,1.),7.);
  vec3 water=reflected*(.974+.033*fresnel+.038*slope.y)+tint*(light+shine*highlights*.36);
  float alpha=wet*(gate?.66:.73);
  color=vec4(water*alpha,alpha);
}`;

// A single GPU surface is shared between scenes. Only the visible part of the water is drawn.
export function createLake(){
  const canvas=document.createElement('canvas');
  canvas.style.cssText='position:absolute;pointer-events:none';
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,
    powerPreference:'low-power',failIfMajorPerformanceCaveat:true});
  if(!gl)return null;
  let ready=false,lost=false,source='';
  canvas.addEventListener('webglcontextlost',()=>{lost=true;canvas.remove()});
  const program=gl.createProgram();
  for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,code);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniform=name=>gl.getUniformLocation(program,name);
  const clock=uniform('time'),taps=uniform('touches[0]'),focus=uniform('focus');
  const texture=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  const input=new Float32Array(9);
  return {
    bind(frame,quality){
      ready=false;canvas.remove();
      if(lost)return;
      if(!frame){
        // Release the painting and drawing buffer while the reader is indoors.
        if(source){
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
          source='';canvas.width=canvas.height=1;
        }
        return;
      }
      const {image,gate,iw,ih,scale,x,y,w,h,horizon,unit,tall,cx,cy}=frame;
      const left=Math.max(0,x),top=Math.max(0,y+horizon*scale);
      const width=Math.min(w,x+iw*scale)-left,height=Math.min(h,y+ih*scale)-top;
      if(width<1||height<1)return;
      const res=Math.min(devicePixelRatio,1.25,Math.sqrt(690000/(width*height)))*quality;
      const px=Math.round(width*res),py=Math.round(height*res);
      if(px!==canvas.width||py!==canvas.height){canvas.width=px;canvas.height=py}
      Object.assign(canvas.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
      gl.viewport(0,0,px,py);
      if(source!==image.currentSrc){
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
        source=image.currentSrc;
      }
      gl.uniform4f(uniform('rect'),(left-x)/scale,(top-y)/scale,width/scale,height/scale);
      gl.uniform4f(uniform('size'),iw,ih,horizon,unit);
      gl.uniform2f(uniform('keel'),cx,cy);
      gl.uniform1i(uniform('gate'),Number(gate));gl.uniform1i(uniform('tall'),Number(tall));
      image.closest('.art').append(canvas);
      ready=true;
    },
    draw(t,waves,sun,moon){
      if(!ready||lost)return false;
      for(let i=0;i<3;i++){
        const wave=waves[i];
        input[3*i]=wave?.x||0;input[3*i+1]=wave?.y||0;input[3*i+2]=wave?t-wave.t:-1;
      }
      gl.uniform3fv(taps,input);gl.uniform1f(clock,t);gl.uniform2f(focus,sun,moon);
      gl.drawArrays(gl.TRIANGLES,0,3);
      return true;
    }
  };
}
