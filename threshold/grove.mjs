import {record} from './records.mjs?v=a4ddf93bd9';
import {earth} from './soil.mjs?v=9a41fcb98f';
const $=s=>document.querySelector(s);
const hour=3600000,day=hour*24,keep='yerun:paper:1',last='yerun:heart:1',receipt='yerun:stamp:1',again='yerun:dawn:1';
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const save=(key,value)=>{
  try{
    if(value==null)localStorage.removeItem(key);
    else localStorage.setItem(key,JSON.stringify(value));
    return true;
  }catch{return false}
};
const lines=['엄마, 오늘따라 너무 보고 싶다.','왜 나만 맨날 참아야 하는데.','너도 내가 아팠던 만큼 아팠으면 좋겠어.','그날 너한테 좋아한다고 말할걸.','오늘 처음으로 내 이름이 책에 실렸어.'];
const date=ms=>new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).format(ms);
const makeReceipt=()=>{
  const n=crypto.getRandomValues(new Uint32Array(2));
  return (n[0]&1048575)*4294967296+n[1]+1;
};
// Only a random number crosses this boundary. Text never enters a URL, fetch,
// log, public guestbook, or the common database.
async function request(stamp=0){
  const ctrl=new AbortController(),deadline=setTimeout(()=>ctrl.abort(),10000);
  try{
    const response=await record('grove',{method:stamp?'POST':'GET',
      ...(stamp?{headers:{'Content-Type':'application/json'},body:JSON.stringify({stamp})}:{}),
      cache:'no-store',signal:ctrl.signal,referrerPolicy:'no-referrer'});
    if(!response.ok)throw Error('Unavailable');
    const data=await response.json();
    if(!['goal','filled','total','rings','now','at'].every(k=>Number.isSafeInteger(data[k])&&data[k]>=0)||!data.goal||(stamp&&!data.at))throw Error('Unavailable');
    return data;
  }finally{clearTimeout(deadline)}
}
export function setupGrove(chime){
  const field=$('#letter-body'),pad=$('#letter-pad'),drawer=$('#my-letters'),form=$('#post-heart');
  const keepCopy=$('#keep-copy'),send=$('#send-light'),newLetter=$('#fold-letter'),readMine=$('#reread');
  const stage=$('#grove'),earthwork=earth(),arrival=$('#flight'),spring=$('#sprout'),count=$('#small-count'),status=$('#grove-status');
  let local=[],busy=false,here=false,view=0,timer=0,expire=0,hourglass=0,prune=0,travel=0,landed=0,flash=0;
  let recent=0,memoryStamp=0,highest=null,example=0;
  const guideKey='yerun:tree-guide:1',guide=$('#tree-tip'),help=$('#tree-help');
  let seenDay=null;
  function showGuide(visible){
    guide.hidden=!visible;
    help.setAttribute('aria-expanded',String(visible));
    if(visible){
      seenDay=Math.floor((Date.now()+9*hour)/day);
      save(guideKey,seenDay);
    }
  }
  function dailyGuide(){
    const today=Math.floor((Date.now()+9*hour)/day);
    if(here&&!document.hidden&&!document.querySelector('dialog[open]')&&!document.body.classList.contains('watching')&&seenDay!==today&&read(guideKey,null)!==today)showGuide(true);
  }
  help.onclick=()=>showGuide(guide.hidden);
  $('#close-tip').onclick=()=>{showGuide(false);help.focus({preventScroll:true})};
  function nextTime(){return Math.max(recent,Number(read(last,0))||0)+hour}
  function remaining(){return Math.max(0,nextTime()-Date.now())}
  function cooldown(){
    clearTimeout(hourglass);
    if(!here)return;
    const n=remaining(),minutes=Math.ceil(n/60000);
    newLetter.disabled=busy||n>0;
    newLetter.querySelector('span').textContent=n?minutes+'분 뒤에 쓸 수 있어요':'편지 쓰기';
    if(n)hourglass=setTimeout(cooldown,Math.min(n,15000)+30);
  }
  function showMine(){
    const box=drawer.querySelector('.papers');
    box.replaceChildren();
    if(!drawer.open)return;
    if(!local.length){drawer.close();return}
    for(const paper of local){
      const item=document.createElement('details'),label=document.createElement('summary'),words=document.createElement('p');
      label.textContent=date(paper.at)+'에 쓴 편지';
      words.textContent=paper.words;
      item.append(label,words);box.append(item);
    }
    box.firstElementChild.open=true;
  }
  function renewal(){
    if(!here||document.hidden||!read(again,false))return;
    save(again,null);
    spring.textContent='새로운 시작';clearTimeout(flash);
    flash=setTimeout(()=>{spring.textContent=''},7500);
  }
  function clean(){
    clearTimeout(expire);const now=Date.now();
    const stored=read(keep,[]),papers=Array.isArray(stored)?stored:[];
    local=papers.filter(p=>p&&Number.isFinite(p.at)&&p.at+day>now&&p.at<=now+60000&&typeof p.words==='string');
    if(papers.length!==local.length){save(keep,local.length?local:null);save(again,true)}
    if(local.length)expire=setTimeout(clean,Math.max(50,Math.min(...local.map(p=>p.at+day))-now+10));
    const old=read(receipt,null);
    if(old&&old.time<=now-day)save(receipt,null);
    if(read(last,0)+hour<=now&&read(last,0))save(last,null);
    readMine.hidden=local.length===0;
    if(drawer.open)showMine();
    renewal();cooldown();
  }
  function arrive(mine){
    clearTimeout(landed);
    stage.classList.remove('absorbing');
    if(!document.body.classList.contains('still')){
      void stage.offsetWidth;
      stage.classList.add('absorbing');
      landed=setTimeout(()=>stage.classList.remove('absorbing'),2800);
    }
    if(mine)chime();
  }
  function display(stats){
    if(highest&&(stats.total<highest.total||stats.rings<highest.rings))return;
    const grew=here&&highest&&stats.rings>highest.rings;
    highest=stats;earthwork.paint(stats);
    if(grew)arrive(false);
    count.textContent='('+stats.filled+'/'+stats.goal+')';
    const reached=stats.filled===stats.goal;
    count.title=reached?'다음 아침을 기다리고 있어요.':'도착한 마음';
    count.setAttribute('aria-label','마음 '+stats.filled+'개, 목표 '+stats.goal+'개'+(reached?', 다음 아침을 기다리고 있어요.':''));
  }
  function flight(stats,mine){
    clearTimeout(travel);arrival.hidden=true;
    const still=document.body.classList.contains('still')||document.hidden;
    const land=()=>{
      arrival.hidden=true;display(stats);
      if(!here)return;
      arrive(mine);
      if(mine){status.textContent='마음이 닿았어요.';clearTimeout(prune);prune=setTimeout(()=>{status.textContent=''},4800)}
    };
    if(still)return land();
    arrival.className=mine?'mine':'distant';
    void stage.offsetWidth;
    arrival.hidden=false;
    travel=setTimeout(land,mine?2100:1600);
  }
  async function refresh(){
    clearTimeout(timer);
    if(!here||document.hidden)return;
    const ticket=view;
    if(!busy&&arrival.hidden){
      try{
        const state=await request();
        if(here&&view===ticket&&!busy&&arrival.hidden){
          if(highest&&state.total>highest.total)flight(state,false);
          else display(state);
          if(status.dataset.offline){status.textContent='';delete status.dataset.offline}
        }
      }catch{
        if(here&&ticket===view&&!busy&&!highest){
          status.dataset.offline='true';status.textContent='도착한 마음을 불러오지 못했어요.';
        }
      }
    }
    if(here&&ticket===view&&!document.hidden){
      const untilDawn=(4*hour-Date.now()%(4*hour))+1000;
      timer=setTimeout(refresh,Math.min(highest?90000:20000,untilDawn));
    }
  }
  function clearPaper(){
    field.value='';field.placeholder='아직 하지 못한 말이 있어.';$('#letter-error').textContent='';
    $('#heart-length').textContent='0 / 1200';$('#another-line').textContent='문장 예시';
  }
  async function deliver(){
    if(remaining()){pad.close();cooldown();return}
    const words=field.value.trim();
    if(!words){$('#letter-error').textContent='편지가 비어 있어요.';field.focus();return}
    let stamp=read(receipt,null);
    if(!stamp||!Number.isSafeInteger(stamp.key)||stamp.time<=Date.now()-day){
      stamp={key:memoryStamp||makeReceipt(),time:Date.now()};
      save(receipt,stamp);
    }
    memoryStamp=stamp.key;
    const keepIt=keepCopy.checked,started=view;
    const result=await request(stamp.key);
    const time=Date.now()-Math.max(0,result.now-result.at);
    recent=time;memoryStamp=0;
    save(last,time);save(receipt,null);
    clean();
    const saved=keepIt&&time+day>Date.now()&&save(keep,[{words,at:time},...local].slice(0,24));
    clean();clearPaper();pad.close();
    if(here&&started===view){
      delete status.dataset.offline;status.textContent='';flight(result,true);
      if(keepIt&&!saved)$('#sprout').textContent='이 브라우저에 편지를 보관할 수 없어요.';
    }else display(result);
  }
  const hint=$('#keep-hint'),hintText=hint.innerHTML;
  function describeCopy(){
    hint.innerHTML=keepCopy.checked?hintText:'보내면 편지 글은 이 기기에도 남지 않아요.<br>도착한 횟수만 함께 세요.';
  }
  keepCopy.onchange=describeCopy;
  field.oninput=()=>{$('#heart-length').textContent=field.value.length+' / 1200';$('#letter-error').textContent=''};
  $('#another-line').onclick=()=>{
    const text=lines[example++%lines.length];
    field.placeholder='예시  ·  '+text;
    $('#another-line').textContent='다른 예시';
    if(field.value)$('#letter-error').textContent='예시  ·  '+text;
  };
  form.onsubmit=async e=>{
    e.preventDefault();
    if(busy||!here)return;
    busy=true;send.disabled=true;field.readOnly=true;keepCopy.disabled=true;
    $('#letter-error').textContent='';send.setAttribute('aria-busy','true');
    try{
      if(navigator.locks?.request)await navigator.locks.request('yerun:delivery',deliver);
      else await deliver();
    }catch{
      $('#letter-error').textContent='도착 여부를 확인하지 못했어요. 다시 보내도 한 번만 세요.';
    }finally{
      busy=false;field.readOnly=false;send.disabled=false;keepCopy.disabled=false;send.removeAttribute('aria-busy');
      if(!pad.open)clearPaper();
      cooldown();
    }
  };
  pad.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
  pad.addEventListener('close',()=>{if(!busy)clearPaper()});
  drawer.addEventListener('close',()=>drawer.querySelector('.papers').replaceChildren());
  window.addEventListener('storage',e=>{if(e.key===keep||e.key===last||!e.key)clean()});
  window.addEventListener('pageshow',clean);
  window.addEventListener('pageshow',e=>{if(e.persisted)dailyGuide()});
  window.addEventListener('pagehide',()=>{
    showGuide(false);
    if(pad.open)pad.close();if(drawer.open)drawer.close();
    clearPaper();drawer.querySelector('.papers').replaceChildren();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){clearTimeout(timer);return}
    clean();if(here){dailyGuide();refresh()}
  });
  clean();
  return {
    enter(active){
      here=active;view++;clearTimeout(timer);clearTimeout(travel);clearTimeout(landed);clearTimeout(prune);
      arrival.hidden=true;stage.classList.remove('absorbing');earthwork.show(active);
      status.textContent='';spring.textContent='';
      if(!active){showGuide(false);clearTimeout(hourglass);return}
      dailyGuide();
      clean();refresh();
    },
    open(id){
      if(id==='letter-pad'||id==='my-letters')showGuide(false);
      if(id==='letter-pad'){
        if(remaining()||!here){pad.close();return}
        pad.querySelector('small').textContent=date(Date.now());
        clean();describeCopy();field.focus({preventScroll:true});
      }else if(id==='my-letters'){clean();showMine()}
    }
  };
}
