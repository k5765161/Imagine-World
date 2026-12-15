import {major,topics,cleanLog,dayKey,deal} from './deck.mjs?v=9693bc130f';

const storageKey='yerun.crack.tarot.week.v1';
const artwork=['arcana','arcana-gold','arcana-ink'];
function art(card){
  const frame=major[card][0],sheet=Math.floor(frame/8),columns=sheet===2?3:4;
  const slot=frame%8;
  const span=document.createElement('span');
  span.className='illustration';
  span.setAttribute('role','img');
  span.setAttribute('aria-label',major[card][1]+' 카드');
  span.style.backgroundImage='url("threshold/'+artwork[sheet]+'.webp")';
  span.style.backgroundSize=columns*100+'% 200%';
  span.style.backgroundPosition=(slot%columns)*100/(columns-1)+'% '+Math.floor(slot/columns)*100+'%';
  return span;
}
// Each suit has its own engraving. All nine choices keep the same back.
const emblems=[
  `<path fill="currentColor" d="M-18 3a18 18 0 0 1 36 0Q0-3-18 3Z"/>
  <path d="M-34 8Q-26 4-17 8T0 8T17 8T34 8M-26 16Q-17 12-8 16T9 16T26 16M-15 24Q-8 21 0 24T15 24"/>
  <path d="M0-20V-33M-9-18l-3-8M9-18l3-8M-16-12l-8-8M16-12l8-8M-21-5l-9-3M21-5l9-3"/>`,
  `<path d="M0 27C-49-4-23-37-2-18Q0-16 2-18C23-37 49-4 0 27Z"/>
  <path d="M-26-4Q-31-20-17-19M26-4Q31-20 17-19M-27 14C-44 20-36-1-12-11M28-13C54-17 21 9-14 14" stroke-width="1.35"/>
  <path fill="currentColor" d="M0-11Q1-1 10 0Q1 1 0 13Q-2 1-10 0Q-1-1 0-11Z"/>`,
  `<path d="M0 22Q-11 13-31 17V-13Q-10-14 0-6Q10-14 31-13V17Q12 12 0 22ZM0-6V22M-29 22Q-13 18-4 26H4Q13 18 29 22"/>
  <path d="M-24-6Q-17-6-7-2M-24 1Q-17 1-7 5M-24 8Q-17 8-7 12M24-6Q17-6 7-2M24 1Q17 1 7 5M24 8Q17 8 7 12M-12-18l-6-8M12-18l6-8" stroke-width="1.3"/>
  <path fill="currentColor" d="M0-36Q1-24 8-23Q2-22 0-13Q-2-22-8-23Q-1-24 0-36Z"/>`,
  `<path d="M-15 15Q-9-25 27-30L20-16L26-19L20-6L10-2L17-2Q8 15-15 15ZM-28 26L16-19M-9 8L-5-10M-3 1L6-1"/>
  <path fill="currentColor" d="M-21-27Q-20-16-11-15Q-20-14-21-4Q-22-14-31-15Q-22-16-21-27ZM19 9Q20 18 27 19Q20 20 19 28Q18 20 11 19Q18 18 19 9Z"/>`
];
function engraving(suit){
  const corners=['1 1','-1 1','1 -1','-1 -1'].map(scale=>`
    <g transform="scale(${scale})">
      <path d="M-33-110H-65V-70Q-63-89-45-90Q-45-105-33-110ZM-65-65C-57-92-22-73-8-105" stroke-width="1.2"/>
      <path d="M-55-100L-51-96L-55-92L-59-96Z M-56-62q1 7 5 8q-4 1-5 9q-1-8-5-9q4-1 5-8" fill="currentColor"/>
      <path d="M-59-35L-59-19M-45-50Q-39-58-23-61M-35-66Q-14-73-10-83"/>
      <circle cx="-48" cy="-70" r="1.55" fill="currentColor"/>
    </g>`).join('');
  return `<svg aria-hidden="true" viewBox="-75 -120 150 240" fill="none" stroke="currentColor" stroke-width="1" stroke-linejoin="round" stroke-linecap="round">
    <rect x="-70" y="-115" width="140" height="230" rx="5"/>
    <rect x="-65" y="-110" width="130" height="220" rx="18" opacity=".56"/>
    ${corners}
    <ellipse rx="52" ry="74" opacity=".58"/>
    <path d="M-60 0Q-20-26 0-88Q20-26 60 0Q20 26 0 88Q-20 26-60 0Z" opacity=".68"/>
    <path d="M0-110Q1-99 10-98Q1-97 0-85Q-1-97-10-98Q-1-99 0-110ZM0 110Q1 99 10 98Q1 97 0 85Q-1 97-10 98Q-1 99 0 110Z" fill="currentColor"/>
    <path d="M0-63L5-52L0-47L-5-52ZM0 63L5 52L0 47L-5 52Z" fill="currentColor"/>
    <g opacity=".84" stroke-width=".76">
      <path d="M-56 -67Q0 -107 56 -67M-56 67Q0 107 56 67M-50 -43Q0 -91 50 -43M-50 43Q0 91 50 43"/>
      <ellipse rx="58" ry="90" stroke-dasharray=".8 4" stroke-width="2"/>
      <circle r="39" stroke-dasharray=".8 3.7"/>
      <path d="M0 -79l2 6 6 2-6 2-2 6-2-6-6-2 6-2z M0 79l2-6 6-2-6-2-2-6-2 6-6 2 6 2z" fill="currentColor"/>
    </g>
    <circle r="46" stroke-width="2" stroke-dasharray=".1 5.06"/>
    <circle r="42" stroke-width="1.4" fill="#0b061b" fill-opacity=".50"/>
    <g stroke-width="2" class="sigil">${emblems[suit]}</g>
    <path d="M-59-11Q-57-1-51 0Q-57 1-59 11Q-60 1-65 0Q-60-1-59-11ZM59-11Q57-1 51 0Q57 1 59 11Q60 1 65 0Q60-1 59-11Z" fill="currentColor"/>
  </svg>`;
}

const pretty=d=>Number(d.slice(5,7))+'월 '+Number(d.slice(-2))+'일';
const mark='<svg viewBox="0 0 118 18" class="omen" fill="currentColor" aria-hidden="true"><path d="M0 9 41 8 44 6.5 46.5 9 44 11.5 41 10ZM118 9 77 8 74 6.5 71.5 9 74 11.5 77 10ZM59 0Q60 8 67 9Q60 10 59 18Q58 10 51 9Q58 8 59 0"/></svg>';
function make(tag,cls='',txt=''){
  const el=document.createElement(tag);el.className=cls;el.textContent=txt;return el;
}
function button(text,fn,cls=''){
  const b=make('button',cls,text);b.type='button';b.onclick=fn;return b;
}
function back(suit){
  const card=make('span','cardback');card.dataset.suit=suit;card.setAttribute('aria-hidden','true');
  card.innerHTML=engraving(suit);return card;
}
function group(cls,...children){
  const el=make('div',cls);el.append(...children);return el;
}
const line=(txt,cls='')=>make('p',cls,txt);
const actions=(...items)=>group('choices',...items);
const task=(txt,fn)=>button(txt,fn,'primary');
const link=(txt,fn)=>button(txt,fn,'subtle');
const quiet=()=>document.body.classList.contains('still')||matchMedia('(prefers-reduced-motion: reduce)').matches;


// The same eight invitations appear for everyone. Topic numbers only pick a
// card-back illustration and keep the local journal compatible with older visits.
const invitations=[
 ['dawn',0,'오늘 하루의 운세가 궁금해요','아침|오후|저녁','오늘을 떠올리며 숨을 고르세요.','오늘 눈여겨볼 작은 행운'],
 ['crush',1,'그 사람도 저를 좋아할까요?','내 설렘|상대의 신호|다가갈 거리','그 사람과 눈이 마주쳤던 순간을 떠올려 봐요.','다정함 속에 담긴 작은 신호'],
 ['part',1,'이 사람과 헤어져야 할까요?','남은 마음|힘든 이유|나의 선택','두 사람이 마주 앉았던 어느 하루를 떠올려 봐요.','결정하기 전에 내 마음에 물을 것'],
 ['meet',1,'헤어진 사람과 다시 만날까요?','그리움|달라진 것|다시 만날 조건','끝내 전하지 못한 말을 마음에 담아 봐요.','그리움이 남긴 이야기'],
 ['fork',0,'두 갈래 길에서 고민돼요','바라는 것|놓친 차이|선택의 기준','두 길에서 보낼 평범한 하루를 그려 봐요.','두 길을 조금 더 가까이서 보면'],
 ['road',2,'새로운 일에 도전해도 될까요?','시작할 용기|걱정되는 일|첫걸음','그 일을 하는 자신의 모습을 떠올려 봐요.','첫걸음을 조금 가볍게 하려면'],
 ['art',3,'내 작품도 누군가에게 닿을까요?','담은 마음|보는 이의 눈|닿는 방법','꼭 보여 주고 싶은 장면 하나를 그려 봐요.','작품에 남겨 둘 작은 단서'],
 ['ease',0,'지친 마음이 조금 편해질까요?','내 마음|마음의 짐|쉴 자리','오늘 하루 애썼던 나를 잠깐 바라봐요.','지금 내려놓아도 좋은 것']
].map(([key,topic,title,slots,invitation,more])=>({key,topic,title,slots:slots.split('|'),invitation,more}));
const question=row=>invitations.find(q=>q.key===row.q&&q.topic===row.topic);
const scratches=[
 '<circle cx="12" cy="12" r="4.8"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.3 4.3l2 2m11.4 11.4 2 2m0-15.4-2 2M6.3 17.7l-2 2"/>',
 '<path d="M12 21C10 19 2 14.5 2 8.5 2 3 8.7 2 12 7 15.3 2 22 3 22 8.5c0 6-8 10.5-10 12.5Z"/><path d="M6 9q0-2 2-2"/>',
 '<path d="m10 19.7C7 17 2 13.2 2 8.5 2 3 8.4 2 11 6l-1.8 5.1L13 13l-2 8m3-2C17 16 22 13 22 8c0-4-4.4-6-8.2-2.7L12 10l4 2.5-2 6.5Z"/>',
 '<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/><path d="m14 6-1.6 4.5L8 12l4.4 1.5L14 18l1.5-4.5L20 12l-4.5-1.5Z"/>',
 '<path d="M12 22v-8c0-5 4-7 9-10m-5-.5 5 0 .2 5M12 17c0-7-4-10-9-13m0 4.5v-5h5"/>',
 '<circle cx="12" cy="12" r="9"/><path d="m6.6 17.4 3-7.8 7.8-3-3 7.8ZM10 10l4 4M12 1v2m0 18v2M1 12h2m18 0h2"/>',
 '<path d="M6.5 17.5C4 8 12 2.7 22 2c-1 5.5-1.8 7.1-5.5 9.1h3c-3 5-8 8-13 6.4ZM2 22 16 8m-6 6v-4m3 1h3"/>',
 '<path d="M19.8 15.8A9.3 9.3 0 0 1 8.2 4.2a9.1 9.1 0 1 0 11.6 11.6ZM16 1c0 4-1 5-4 5.5 3 0 4 1 4 5.5.5-4.5 1-5 5-5.5C17 6 16.5 5 16 1Z"/>'
];
function motif(n){
  const el=make('span','motif');
  el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" fill="none">'+scratches[n]+'</svg>';
  return el;
}
const crown='<svg class="crown" aria-hidden="true" viewBox="0 0 200 36" fill="none" stroke="currentColor" stroke-width=".85"><path d="M3 20h57l9-3 8 3-8 3-9-3m137 0h-57l-9-3-8 3 8 3 9-3M32 17h20m96 0h20M73 15q27-27 54 0"/><path fill="currentColor" stroke="none" d="M105 5a14.5 14.5 0 1 0 10 19A14.2 14.2 0 0 1 105 5Zm4 1q0 8 7 8-7 0-7 8 0-8-7-8 7 0 7-8ZM81 13l1.6 5.4L87 20l-4.4 1.6L81 27l-1.6-5.4L75 20l4.4-1.6ZM119 13l1.6 5.4L125 20l-4.4 1.6L119 27l-1.6-5.4L113 20l4.4-1.6Z"/></svg>';
const corners=['tl','tr','bl','br'].map(side=>'<svg aria-hidden="true" class="corner '+side+'" viewBox="0 0 56 56" fill="none" stroke="currentColor" stroke-width=".9"><path d="M5 52V5h47M5 42Q5 22 21 21Q22 5 42 5M1 22Q14 21 14 14Q21 14 22 1M7 28q8 1 11 6 0-9 9-7 0-8 8-9-7-4-7-10"/><path fill="currentColor" d="M10 10V6H6v4zm10 8 1-6 1 6 4 2-4 1-1 5-1-5-5-1z"/></svg>').join('');
const same=(a,b)=>a&&b&&a.day===b.day&&a.topic===b.topic&&a.q===b.q&&a.cards.every((n,i)=>b.cards[i]===n);
function locked(fn){
  // Recheck the day inside the lock. Two tabs may be drawing their last card at once.
  let started=false;
  const act=()=>{started=true;fn()};
  try{
    if(navigator.locks?.request){
      navigator.locks.request('crack-tarot-reading',act).catch(e=>{if(!started)act();else throw e});
      return;
    }
  }catch{/* Storage may be disabled. This window still has its local journal. */}
  act();
}

export function setupOracle(panel,icon){
  const root=panel('tarot','검은 고양이의 타로',
    '<div class="tarot-controls"><button type="button" class="chime"></button><button class="logbook" type="button" aria-label="지난 카드">'+icon('book')+'<span>지난 카드</span></button></div>'+
    '<div class="oracle-room"><div class="room-window" aria-hidden="true"></div>'+
    '<div class="host">'+mark+'<div>검은 고양이의 타로</div><p></p></div>'+
    '<div class="folio">'+corners+'<div class="leaf"><div class="or-title">'+crown+'<small></small><h2 tabindex="-1"></h2></div>'+
    '<section class="stage"></section></div></div></div>');
  const $=s=>root.querySelector(s);
  const stage=$('.stage'),title=$('h2'),leaf=$('.leaf');
  let phase='',local=true,today,records=[],interval,library,inspecting=false,returnTo,selection;
  let ticket=0;
  let audible=true,ctx,noise,bell,ring,mix;
  const fx=document.getElementById('effect-level');
  function volume(){
    if(mix)mix.gain.setTargetAtTime(audible?+fx.value:0,ctx.currentTime,.012);
    $('.chime').innerHTML=icon(audible?'vol':'mute');
    $('.chime').setAttribute('aria-pressed',String(audible));
    $('.chime').setAttribute('aria-label',audible?'카드 효과음 끄기':'카드 효과음 켜기');
  }
  volume();fx.addEventListener('input',volume);
  $('.chime').onclick=()=>{
    audible=!audible;
    if(!audible){ring?.stop();ring=null}
    volume();
  };
  // Share one effects bus. Decode while shuffling so a slow download never rings later.
  const Context=window.AudioContext||window.webkitAudioContext;
  function prepareSound(){
    if(!ctx){
      ctx=new Context();
      mix=ctx.createGain();mix.gain.value=+fx.value;mix.connect(ctx.destination);
      const owner=ctx;
      fetch('threshold/tarot-reveal.mp3')
        .then(r=>r.arrayBuffer()).then(bytes=>owner.decodeAudioData(bytes))
        .then(buffer=>{if(ctx===owner)bell=buffer}).catch(()=>{});
    }
    if(ctx.state!=='running')ctx.resume().catch(()=>{});
  }
  // Short, filtered paper sounds. No looping track and no changes to the music player.
  function paper(count=1){
    if(!audible||!+fx.value||!Context)return;
    try{
      prepareSound();
      if(!noise){
        noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.16),ctx.sampleRate);
        const arr=noise.getChannelData(0);
        for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1;
      }
      for(let j=0;j<count;j++){
        const n=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
        const at=ctx.currentTime+j*.054;
        n.buffer=noise;n.playbackRate.value=.87+Math.random()*.3;
        filter.type='bandpass';filter.frequency.value=(count>1?1200:740)+Math.random()*610;filter.Q.value=.76;
        gain.gain.setValueAtTime(0,at);
        gain.gain.linearRampToValueAtTime((count>1 ? .115 : .18),at+.014);
        gain.gain.exponentialRampToValueAtTime(.0001,at+.125);
        n.connect(filter).connect(gain).connect(mix);n.start(at);
      }
    }catch{/* The cards can always be played in silence. */}
  }
  function chime(){
    if(!audible||!+fx.value||!bell||ctx?.state!=='running')return;
    ring?.stop();
    const note=ctx.createBufferSource(),tone=ctx.createBiquadFilter(),fade=ctx.createGain();
    const now=ctx.currentTime;
    note.buffer=bell;
    tone.type='highshelf';tone.frequency.value=2800;tone.gain.value=-4;
    fade.gain.setValueAtTime(0,now);
    fade.gain.linearRampToValueAtTime(.48,now+.48);
    note.connect(tone).connect(fade).connect(mix);
    ring=note;
    note.onended=()=>{if(ring===note)ring=null};
    note.start(now);
  }
  function read(){
    if(local)try{
      const raw=JSON.parse(localStorage.getItem(storageKey)||'[]');
      records=cleanLog(raw);
      if(Array.isArray(raw)&&raw.length>records.length)localStorage.setItem(storageKey,JSON.stringify(records));
    }catch{local=false}
    records=cleanLog(records);
  }
  function keep(row){
    records=cleanLog([row,...records]);
    if(local)try{localStorage.setItem(storageKey,JSON.stringify(records))}catch{local=false}
  }
  function current(){
    read();return records.find(r=>r.day===today);
  }
  function midnight(){
    if(today===dayKey())return false;
    home('자정이 지나 새 카드를 준비했어요.');return true;
  }
  const pages={
    ask:'오늘은 어떤 마음으로 오셨나요?',
    resume:'당신의 카드를 그대로 두었어요.',
    cut:'천천히 골라도 괜찮아요.',
    dealing:'마음이 가는 카드가 있나요?',
    message:'우리, 한 장씩 같이 볼까요?',
    clarifying:'조금 더 들여다볼까요?',
    clarified:'이건 당신을 위한 네 번째 카드예요.',
    journal:'당신이 다녀간 날들을 모았어요.',
    farewell:'내일도 이 창가에 있을게요.'
  };
  function view(mode,heading,caption,...nodes){
    ticket++;
    inspecting=false;if(mode!=='detail')returnTo=null;
    phase=mode;root.dataset.mode=mode;
    title.textContent=heading;$('.or-title small').textContent=caption;
    $('.host p').textContent=pages[mode]||'하늘바다의 작은 상담실';
    $('.logbook').hidden=!['ask','resume','farewell','message','clarified'].includes(mode);
    stage.className='stage '+mode;stage.replaceChildren(...nodes);
    root.scrollTop=leaf.scrollTop=0;
    if(root.open)title.focus({preventScroll:true});
  }
  // Load the texts only on entering this room. Ignore a slow response if the visitor left.
  let loading;
  function prepare(){
    return loading??=import('./consultation.mjs?v=19e902f3d6')
      .then(r=>library=r).catch(()=>{loading=null;return null});
  }
  async function ready(fn){
    const start=ticket;
    if(!library&&!await prepare()){
      if(root.open&&ticket===start)view('instructions','카드 이야기를 불러올 수 없어요','검은 고양이의 타로',
        line('연결을 확인하고 다시 시도해 주세요.','whisper'),task('다시 시도하기',goHome));
      return;
    }
    if(root.open&&ticket===start&&!midnight())fn();
  }
  const goHome=()=>home();
  const details=row=>question(row)??{title:library.describe(row).legacy||topics[row.topic],slots:library.describe(row).places,more:'한 장 더 펼친 이야기'};
  function home(message=''){
    today=dayKey();const saved=current();prepare();
    const help=link('타로 보는 법',helpPage);
    help.prepend(make('span','help-mark','?'));
    const hint=message||(!local?'이 창에서만 기록을 볼 수 있어요.':'하루 한 번 · 한국 시간 자정 기준');
    if(saved){
      const q=question(saved);
      const first=saved.cards.map(id=>art(id));
      const opts=[task('오늘의 풀이 다시 보기',()=>ready(()=>resume(saved)))];
      const msg=saved.extra!=null?'네 번째 카드도 함께 간직하고 있어요.':
        saved.q?'같은 고민으로 한 장 더 펼칠 수 있어요.':'지난 카드에서 함께한 날들을 볼 수 있어요.';
      if(saved.q)opts.push(link(saved.extra!=null?'네 번째 카드 보기':'한 장 더 보기',()=>ready(()=>clarifier(saved))));
      view('resume',q?.title||topics[saved.topic],pretty(today)+'  ·  오늘의 상담',
        group('kept',...first),line(msg,'whisper'),actions(...opts),group('tarot-foot',line(hint),help));
      if(!q)queueMicrotask(()=>ready(()=>{title.textContent=details(saved).title}));
      return;
    }
    const list=invitations.map((q,i)=>{
      const b=button('',()=>ready(()=>cut(q.topic,q)),'story-choice');
      b.append(motif(i),make('span','quest',q.title));return b;
    });
    view('ask','무엇이 궁금하세요?',pretty(today)+'  ·  하늘바다',group('story-list',...list),
      group('tarot-foot',line(hint),help));
  }
  function helpPage(){
    const step=(n,head,body)=>group('hint-item',make('span','serial',n),group('instruction',make('h3','',head),line(body)));
    view('instructions','타로 보는 법','검은 고양이의 타로',
      group('guide',
        step('Ⅰ','마음에 있는 이야기 하나','하루에 한 번, 여덟 가지 중 하나를 골라요. 운세에는 아침부터 저녁까지의 흐름과 행운의 색, 물건이 담겨요.'),
        step('Ⅱ','카드 세 장','맨 위에 놓을 묶음을 고르거나 고양이에게 맡겨요. 아홉 장 중 끌리는 세 장을 골라야 오늘의 상담이 남아요.'),
        step('Ⅲ','원한다면 한 장 더','카드 그림을 누르면 상징을 크게 볼 수 있어요. 같은 질문으로 한 장을 더 골라도 처음 세 장은 그대로예요.'),
        line('한국 시간 자정에 새 상담이 열려요. 이 브라우저에만 최근 일주일의 날짜, 고른 질문과 카드 번호가 남아요.','hint'),
        line('그림마다 다른 이야기를 품은 22장의 메이저 아르카나를 써요. 어떤 선택을 할지는 당신에게 달려 있어요.','hint')),
      task('돌아가기',goHome));
  }
  function cut(topic,p){
    if(midnight())return;
    const existing=current();if(existing)return resume(existing);
    const draft={day:today,topic,q:p?.key||'quiet',cards:[]};
    const pool=deal(records,topic);
    const stacks=group('piles');
    function take(i){
      if(phase!=='cut'||midnight())return;
      const order=pool.slice(i*3).concat(pool.slice(0,i*3));
      paper(3);
      if(quiet()||!stacks.animate)return choose(draft,p,order);
      phase='cutting';
      const converge=stacks.children[1].getBoundingClientRect();
      const cards=[...stacks.querySelectorAll('.cardback')];
      cards.forEach((card,j)=>{
        const dx=converge.left-card.getBoundingClientRect().left;
        card.parentNode.style.zIndex=j===i?3:1;
        card.nextSibling.style.opacity=0;
        card.animate([
          {transform:'translate(0,0)'},
          {transform:'translate(0,'+(j===i?'-12%':'3%')+')',offset:.25},
          {transform:'translate('+dx+'px,'+(j===i?'-4%':'2%')+')'}
        ],{duration:360,easing:'cubic-bezier(.22,.75,.24,1)',fill:'forwards'});
      });
      setTimeout(()=>{
        if(phase==='cutting'&&root.open&&stage.contains(stacks)&&!midnight())choose(draft,p,order);
      },390);
    }
    ['왼쪽','가운데','오른쪽'].forEach((which,i)=>{
      const b=button('',()=>take(i),'pile');
      b.setAttribute('aria-label',which+' 묶음을 위로');
      b.append(back(topic),make('small','',which));stacks.append(b);
    });
    view('cut',p.title,'첫 순서  ·  카드 가르기',
      group('intention',line(p.invitation,'whisper'),line('맨 위에 놓을 묶음을 골라 주세요.','hint')),
      stacks,actions(link('질문 바꾸기',goHome),task('고양이에게 맡기기',()=>take(Math.floor(Math.random()*3)))));
    paper(7);
  }
  function choose(draft,p,order){
    const names=p.slots;
    const slots=names.map((label,i)=>group('place',make('span','silk',['Ⅰ','Ⅱ','Ⅲ'][i]),make('small','',label)));
    slots[0].dataset.next='yes';
    const guide=line('첫 자리에 놓을 카드를 골라요.  ·  '+names[0],'whisper');
    guide.setAttribute('role','status');
    const fan=group('fan');
    order.forEach((card,i)=>{
      const b=button('',()=>{
        if(phase!=='dealing'||b.disabled||draft.cards.length>=3||midnight())return;
        const index=draft.cards.length,slot=slots[index],keyboard=b.matches(':focus-visible');
        b.disabled=true;paper();draft.cards.push(card);
        const face=back(draft.topic);
        slot.firstChild.replaceWith(face);
        slot.removeAttribute('data-next');
        if(!quiet()&&face.animate){
          const a=b.firstChild.getBoundingClientRect(),d=face.getBoundingClientRect();
          face.animate([{transform:'translate('+(a.x+a.width/2-d.x-d.width/2)+'px,'+(a.y+a.height/2-d.y-d.height/2)+'px) scale('+a.width/d.width+') rotate('+((i-4)*3)+'deg)'},{transform:'none'}],{duration:355,easing:'cubic-bezier(.16,.65,.22,1)'});
        }
        if(index<2){
          slots[index+1].dataset.next='yes';
          guide.textContent=index?'마지막 한 장을 골라 주세요.  ·  '+names[2]:'이제 두 번째 카드를 골라요.  ·  '+names[1];
          if(keyboard)(Array.from(fan.children).find(x=>!x.disabled&&+x.dataset.n>i)||fan.querySelector('button:enabled'))?.focus({preventScroll:true});
        }else{
          phase='saving';
          guide.textContent='세 장을 함께 펼쳐 볼게요.';
          locked(()=>{
            if(!root.open||!stage.contains(fan)||midnight())return;
            const found=current();
            if(found)return resume(found);
            keep(draft);chime();
            const finish=()=>{if(root.open&&stage.contains(fan)&&!midnight())message(draft,true)};
            if(quiet())finish();else setTimeout(finish,480);
          });
        }
      },'draw');
      b.dataset.n=i;b.style.setProperty('--i',i-4);
      b.setAttribute('aria-label',(i+1)+'번째 카드');b.append(back(draft.topic));fan.append(b);
    });
    view('dealing',p.title,'두 번째 순서  ·  세 장 뽑기',guide,
      group('spread',...slots),fan,link('질문 다시 고르기',goHome));
  }

  function resume(row){message(row)}
  function triptych(row,restore,fresh=false){
    const roles=details(row).slots;
    const cards=row.cards.map((id,i)=>{
      const b=button('',()=>detail(row,i,restore),'open-card');
      b.style.setProperty('--n',i);
      b.setAttribute('aria-label',roles[i]+' · '+major[id][1]+' 카드 자세히 보기');
      b.append(art(id),make('small','',roles[i]),make('b','',major[id][1]));
      return b;
    });
    return group('triptych'+(fresh&&!quiet()?' unfold':''),...cards);
  }
  function detail(row,i,restore){
    const {name,title:tag,image,line:meaning}=library.inspect(row,i);
    const count=row.extra==null?3:4;
    const which=i===3?'네 번째 카드':details(row).slots[i];
    const turn=delta=>()=>detail(row,(i+delta+count)%count,restore);
    const prev=button('이전',turn(-1),'turn'),next=button('다음',turn(1),'turn');
    prev.setAttribute('aria-label','이전 카드');next.setAttribute('aria-label','다음 카드');
    const originalScroll=inspecting?selection:[root.scrollTop,leaf.scrollTop];
    const zoom=group('zoom',prev,art(i===3?row.extra:row.cards[i]),next);
    view('detail',name,which+'  ·  '+(i+1)+' / '+count,group('study',zoom,
      group('card-note',make('h3','',tag),line(image),line(meaning,'insight'))),task('상담으로 돌아가기',()=>returnTo()));
    inspecting=true;selection=originalScroll;
    returnTo=()=>{
      restore();root.scrollTop=selection[0];leaf.scrollTop=selection[1];
      const face=root.querySelectorAll('.open-card')[i]||$('.single')||$('.triptych button');
      face?.focus({preventScroll:true});
    };
  }
  function message(row,fresh=false){
    const active=same(row,current()),q=details(row),advice=library.interpret(row);
    const restore=()=>message(row);
    const spread=triptych(row,restore,fresh);
    const tale=group('tale');
    if(advice.color){
      tale.classList.add('forecast');
      advice.parts.forEach((text,i)=>tale.append(group('day-period',make('b','',['아침','오후','저녁'][i]),line(text))));
      const color=make('b','color',advice.color);
      color.style.setProperty('--luck',advice.swatch);
      tale.append(group('lucky',group('pair',make('span','','행운의 색'),color),group('pair',make('span','','행운의 물건'),make('b','',advice.item))));
    }else{
      tale.append(...advice.parts.map(s=>line(s)),line(advice.coda,'advice'));
    }
    const end=active?task('상담 마치기',()=>farewell(row)):task('지난 카드 목록',journal);
    const extras=row.extra!=null?[link('네 번째 카드 보기',()=>clarifier(row))]:
      active&&row.q?[link('한 장 더 보기',()=>clarifier(row))]:[];
    view('message',advice.headline||q.title,pretty(row.day)+'  ·  '+(advice.color?'오늘의 운세':active?'오늘의 상담':'지난 상담'),
      group('display-cards',spread,link('카드 해설',()=>detail(row,0,restore))),tale,actions(...extras,end));
    if(active&&library.describe(row).token==='흰 깃털')root.dispatchEvent(new Event('white-feather'));
  }
  function clarifier(row){
    const active=current(),q=details(row),again=()=>message(row);
    if(row.extra!=null){
      const {lead,words}=library.postscript(row);
      const name=major[row.extra][1];
      const face=button('',()=>detail(row,3,()=>clarifier(row)),'single');
      face.setAttribute('aria-label',name+' 카드 자세히 보기');face.append(art(row.extra),make('b','',name));
      const backTo=same(active,row)?task('상담 마치기',()=>farewell(row)):task('지난 카드 목록',journal);
      view('clarified',q.more,pretty(row.day)+'  ·  네 번째 카드',group('study',face,
        group('card-note',line(lead),line(words,'insight'))),actions(link('세 장 다시 보기',again),backTo));
      return;
    }
    if(midnight())return;
    if(!same(active,row)||!row.q)return home();
    if(active.extra!=null)return clarifier(active);
    const options=deal([row],row.topic).slice(0,3);
    const faces=options.map((id,i)=>{
      const b=button('',()=>{
        if(phase!=='clarifying'||midnight())return;
        phase='saving';
        locked(()=>{
          if(!root.open||!stage.contains(b)||midnight())return;
          const saved=current();
          if(!same(saved,row))return home();
          if(saved.extra==null){saved.extra=id;keep(saved);chime()}
          clarifier(saved);
        });
      },'extra');
      b.setAttribute('aria-label',(i+1)+'번째 보조 카드');b.append(back(row.topic));return b;
    });
    view('clarifying',q.more,'같은 질문 · 한 장 더',
      line('이 중 마음이 가는 한 장을 골라 주세요.','whisper'),
      group('piles',...faces),link('세 장 다시 보기',again));
    paper(3);
  }
  function farewell(row){
    const gift=library.describe(row).token;
    const last=gift==='흰 깃털'?'하늘바다에서 고양이에게 이 깃털을 건네 보세요.':'고양이가 돌아가는 길에 챙겨 준 작은 선물이에요.';
    view('farewell','오늘의 이야기를 접으며',pretty(row.day)+'  ·  하늘바다',
      group('souvenir',art(row.cards[0]),make('h3','',gift),line(last),
        line('한국 시간 자정이 지나면 새 상담이 열려요.','hint')),
      actions(link('오늘의 풀이 다시 보기',()=>resume(row)),task('하늘바다로 돌아가기',()=>root.close())));
  }
  function journal(){
    read();
    const items=records.map(row=>{
      const s=library.describe(row);
      const b=button('',()=>resume(row),'entry');
      const label=make('time','',pretty(row.day));label.dateTime=row.day;
      b.append(art(row.cards[0]),group('entry-copy',label,make('b','',details(row).title),make('small','',s.names+(row.extra!=null?'  +  '+major[row.extra][1]:''))));
      return b;
    });
    view('journal','지난 카드','하늘바다  ·  검은 고양이의 타로',
      line(items.length?'이 브라우저에 남은 일주일의 이야기예요.':'아직 펼친 카드가 없어요.','whisper'),
      group('week',...items),task('돌아가기',goHome));
  }
  $('.logbook').onclick=()=>ready(journal);
  root.addEventListener('cancel',e=>{if(inspecting){e.preventDefault();returnTo()}});
  root.addEventListener('keydown',e=>{
    if(inspecting&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
      e.preventDefault();root.querySelectorAll('.zoom .turn')[e.key==='ArrowRight'?1:0]?.click();
    }
  });
  root.addEventListener('close',()=>{
    if(root.open)return;
    clearInterval(interval);
    ctx?.close().catch(()=>{});ctx=noise=returnTo=bell=ring=mix=null;inspecting=false;
    stage.replaceChildren();phase='';
  });
  return ()=>{
    clearInterval(interval);
    home();
    interval=setInterval(()=>{if(root.open)midnight()},12000);
  };
}
