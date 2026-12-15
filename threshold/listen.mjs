const $=s=>document.querySelector(s);
const pref='yerun:mix:1';
const fader=(el,n)=>{el.value=n;el.style.setProperty('--fill',(+el.value*100)+'%')};
const read=()=>{try{return JSON.parse(localStorage.getItem(pref))||{}}catch{return {}}};
export function mix(player,icon){
  const music=$('#volume'),fx=$('#effect-level'),mute=$('#mute');
  const values=read(),setting=(k,d)=>Number.isFinite(values[k])?Math.min(1,Math.max(0,values[k])):d;
  const nature=$('#ambience'),hush=$('#hush'),caption=$('#forest-name');
  let soft=setting('groveLast',.1)||.1;
  fader(nature,setting('groveLevel',.1));
  let last=setting('audible',.55)||.55;
  fader(music,setting('music',.55));fader(fx,setting('fx',.07));
  function save(){
    try{localStorage.setItem(pref,JSON.stringify({music:+music.value,fx:+fx.value,audible:last,groveLevel:+nature.value,groveLast:soft}))}catch{}
  }
  const mixMusic=()=>{
    const n=+music.value;
    if(n>0)last=n;
    player.muted=!n;
    try{player.volume=n}catch{}
    mute.setAttribute('aria-label',n?'음악 음소거':'음악 음소거 해제');
    mute.innerHTML=icon(n?'vol':'mute');
    fader(music,n);
  };
  mixMusic();
  music.oninput=()=>{mixMusic();save()};
  mute.onclick=()=>{music.value=+music.value?0:last;mixMusic();save()};
  fx.addEventListener('input',()=>{fader(fx,fx.value);save()});
  let ac,cue,room='';
  const Context=window.AudioContext||window.webkitAudioContext;
  // Public domain field recordings, trimmed, equalized and crossfaded for looping.
  // https://commons.wikimedia.org/wiki/File:Birds_forest.ogg (Barracuda1983)
  // https://commons.wikimedia.org/wiki/File:Musi.ogg (Fg2)
  // https://commons.wikimedia.org/wiki/File:Grasshoppers.ogg (Mysid)
  // https://commons.wikimedia.org/wiki/File:Flowing-water-100019.ogg (Fg2)
  const seasons={
    spring:['봄 · 숲속의 새소리','birds',.47],
    summer:['여름 · 계곡의 매미','cicadas',.77],
    autumn:['가을 · 풀벌레 소리','insects',.48],
    winter:['겨울 · 흐르는 계곡물','brook',1]
  };
  let forest,batch=0,active='',nodes=[];
  const recordings=new Map();
  function silence(){
    batch++;active='';
    for(const node of nodes){node.stop();node.disconnect()}
    nodes=[];
  }
  function getClip(id){
    if(!recordings.has(id)){
      const url=new URL('./grove-'+id+'.mp3',import.meta.url);
      const clip=fetch(url).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
        .then(data=>ac.decodeAudioData(data)).catch(e=>{recordings.delete(id);throw e});
      recordings.set(id,clip);
    }
    return recordings.get(id);
  }
  async function season(key=document.body.dataset.season){
    if(room!=='grove'||!seasons[key])return;
    const [name,animal,water]=seasons[key];
    caption.textContent=name;
    if(!ac||!+nature.value||document.hidden||active===key)return;
    silence();active=key;
    const ticket=batch;
    const parts=animal==='brook'?[['brook',1]]:[[animal,1],['brook',water]];
    const clips=await Promise.allSettled(parts.map(([id])=>getClip(id)));
    if(ticket!==batch)return;
    forest.gain.cancelScheduledValues(ac.currentTime);
    forest.gain.setValueAtTime(0,ac.currentTime);
    forest.gain.linearRampToValueAtTime(+nature.value,ac.currentTime+1.8);
    clips.forEach((clip,i)=>{
      if(clip.status!=='fulfilled')return;
      const source=ac.createBufferSource(),level=ac.createGain();
      source.buffer=clip.value;source.loop=true;
      level.gain.value=parts[i][1];
      source.connect(level).connect(forest);source.start();nodes.push(source);
    });
    if(!nodes.length){active='';caption.textContent='숲의 소리를 불러오지 못했어요.'}
  }
  function context(){
    if(!ac){
      ac=new Context();
      cue=ac.createGain();cue.connect(ac.destination);
      forest=ac.createGain();forest.gain.value=0;forest.connect(ac.destination);
    }
    if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{});
  }
  function activate(event){
    if(!Context||document.hidden)return;
    const entering=event?.target?.closest?.('[data-go="grove"]');
    if(!entering&&!['crack','grove'].includes(room))return;
    if(+fx.value||((entering||room==='grove')&&+nature.value))context();
    if(room==='grove')season();
  }
  function forestLevel(){
    const value=+nature.value;
    if(value)soft=value;
    fader(nature,value);
    hush.innerHTML=icon(value?'vol':'mute');
    hush.setAttribute('aria-label',value?'환경음 끄기':'환경음 켜기');
    if(forest){
      forest.gain.cancelScheduledValues(ac.currentTime);
      forest.gain.setTargetAtTime(value,ac.currentTime,.04);
    }
    if(value)activate();else silence();
  }
  nature.oninput=()=>{forestLevel();save()};
  hush.onclick=()=>{nature.value=+nature.value?0:soft;forestLevel();save()};
  forestLevel();
  function stop(){silence();ac?.suspend().catch(()=>{})}
  function change(next){
    if(next!==room&&ac){
      cue.gain.value=0;
      if(next==='grove')silence();else stop();
    }
    room=next;
    caption.hidden=$('#forest-level').hidden=room!=='grove';
    if(room==='grove')activate();
  }
  fx.addEventListener('input',()=>{if(cue)cue.gain.value=+fx.value});
  document.addEventListener('click',activate,true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else activate()});
  window.addEventListener('pagehide',stop);
  window.addEventListener('pageshow',()=>activate());
  function chime(){
    if(!ac||!+fx.value||room!=='grove'||document.hidden)return;
    const now=ac.currentTime;
    cue.gain.value=+fx.value;
    for(const [note,offset] of [[659.25,0],[987.77,.17],[1318.51,.46]]){
      const sine=ac.createOscillator(),gain=ac.createGain(),t=now+offset;
      sine.frequency.value=note;
      gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.082-offset*.074,t+.045);
      gain.gain.exponentialRampToValueAtTime(.0001,t+1.65);
      sine.connect(gain).connect(cue);sine.start(t);sine.stop(t+1.7);
    }
  }
  function vignette(frame){
    if(!ac||!+fx.value||room!=='crack'||document.hidden)return;
    const start=ac.currentTime;
    cue.gain.value=+fx.value;
    const tones=frame===1?[[410,.06,.086],[890,.061,.034],[392,.36,.081],[895,.361,.036]]:
      [[1002,.11,.068],[2063,.112,.026],[1310,.16,.042],[2340,.161,.018]];
    for(const [frequency,delay,strength] of tones){
      const tap=ac.createOscillator(),level=ac.createGain(),at=start+delay;
      tap.frequency.value=frequency;
      level.gain.setValueAtTime(0,at);
      level.gain.linearRampToValueAtTime(strength,at+.004);
      level.gain.exponentialRampToValueAtTime(.0001,at+(frame===1?.088:.45));
      tap.connect(level).connect(cue);tap.start(at);tap.stop(at+.5);
    }
  }
  // Adam Cuerden / X!, public domain. Trimmed, filtered, faded.
  // https://commons.wikimedia.org/wiki/File:Whiskers%27_purr_edit.ogg
  const seat=$('#beside');
  let purr,loading,voice,purrTurn=0;
  const hushCat=()=>{
    ++purrTurn;
    if(!voice)return;
    const {source,level}=voice;
    if(voice.stopping)return;
    voice.stopping=true;
    const cut=document.hidden||!seat.open;
    level.gain.setTargetAtTime(0,ac.currentTime,cut ? .006 : .017);
    source.stop(ac.currentTime+(cut ? .024 : .08));
  };
  seat.addEventListener('close',hushCat);
  seat.addEventListener('quiet',hushCat);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hushCat()});
  seat.addEventListener('purr',async()=>{
    if(!seat.open||!ac||!+fx.value||room!=='crack'||document.hidden||navigator.connection?.saveData)return;
    const when=performance.now(),turn=++purrTurn;
    const ready=()=>seat.open&&ac.state==='running'&&+fx.value&&room==='crack'&&!document.hidden;
    if(!purr){
      if(!loading){
        loading=fetch(new URL('./companion/purr.mp3',import.meta.url))
          .then(r=>r.ok?r.arrayBuffer():Promise.reject())
          .then(b=>ac.decodeAudioData(b)).then(b=>{purr=b}).catch(()=>{})
          .finally(()=>{loading=null});
      }
      await loading;
    }
    if(voice?.stopping)await voice.finished;
    // Never play a delayed sound on the next gesture or after leaving the scene.
    if(!purr||voice||!ready()||performance.now()-when>440||turn!==purrTurn)return;
    const source=ac.createBufferSource(),level=ac.createGain();
    source.buffer=purr;
    source.playbackRate.value=.97+Math.random()*.05;
    cue.gain.value=+fx.value;
    level.gain.value=.65;
    source.connect(level).connect(cue);
    const finished=new Promise(done=>{
      source.onended=()=>{
        if(voice?.source===source)voice=null;
        source.disconnect();level.disconnect();done();
      };
    });
    voice={source,level,finished};
    source.start();
  });
  return {change,chime,vignette,season};
}
