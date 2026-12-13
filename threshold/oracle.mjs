import {major,topics,positions,cleanLog,dayKey,deal,letterFor} from './deck.mjs?v=6';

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
const pretty=d=>Number(d.slice(5,7))+'월 '+Number(d.slice(-2))+'일';
export function setupOracle(panel,icon){
  const root=panel('tarot','검은 고양이의 타로',`
    <div class="tarot-controls"><button type="button" class="chime"></button>
    <button type="button" class="logbook">${icon('book')}지난 카드</button></div>
    <div class="oracle-room">
      <div class="or-title"><small></small><h2 tabindex="-1"></h2></div>
      <section class="ask">
        <p class="whisper"></p>
        <div class="questions"></div>
        <div class="tarot-foot"><p class="cadence"></p><button type="button" class="manual">타로 보는 법</button></div>
      </section>
      <section class="instructions" hidden>
        <article class="oracle-letter">
          <p>궁금한 주제 하나를 골라요. 질문을 마음속에 한 문장으로 떠올리고, 눈길이 가는 카드 세 장을 차례로 뽑아 주세요.</p>
          <ol>
            <li><strong>지금의 기운</strong> 내 마음이 향하는 곳</li>
            <li><strong>살펴볼 그림자</strong> 지나치기 쉬운 부분</li>
            <li><strong>오늘의 한 걸음</strong> 오늘 해 볼 작은 행동</li>
          </ol>
          <p>카드를 누르면 한 장씩 해석을 읽을 수 있어요. <strong>종합 풀이</strong>를 누르면 세 장을 함께 읽은 편지를 드릴게요.</p>
          <p class="advice">카드는 마음을 살피는 가벼운 힌트예요. 선택은 언제나 당신의 몫이에요.</p>
        </article>
        <button type="button" class="deeper begin">주제 고르기</button>
      </section>
      <section class="dealing" hidden>
        <p class="prompt" role="status"></p>
        <div class="spread"></div>
        <div class="fan"></div>
        <button type="button" class="rewind">주제 다시 고르기</button>
      </section>
      <section class="answer" hidden>
        <div class="reading"></div>
        <p class="insight" aria-live="polite"></p>
        <div class="interpret"><button type="button" class="rewind">다른 주제 보기</button>
          <button type="button" class="next-reading"></button>
          <button type="button" class="deeper summary">${icon('mail')}종합 풀이</button></div>
      </section>
      <section class="message" hidden>
        <article class="oracle-letter">
          <p class="letter-topic"></p>
          <h3></h3>
          <p class="letter-body"></p>
          <p class="letter-step"></p>
          <p class="signature"></p>
        </article>
        <div class="interpret">
          <button type="button" class="rewind return-cards">세 장 다시 보기</button>
          <button type="button" class="deeper homeward">다른 주제 보기</button>
        </div>
      </section>
      <section class="journal" hidden>
        <p class="week-label"></p><div class="week-list"></div>
        <button type="button" class="rewind">점집으로 돌아가기</button>
      </section>
    </div>`);
  const $=s=>root.querySelector(s);
  const bell=new Audio();
  bell.preload='none';bell.src='threshold/tarot-reveal.mp3';bell.volume=.27;
  let audible=true,records=[],local=true,today,topic,phase,interval;
  function chimeLabel(){
    $('.chime').innerHTML=icon(audible?'vol':'mute');
    $('.chime').setAttribute('aria-label',audible?'카드 효과음 끄기':'카드 효과음 켜기');
    $('.chime').setAttribute('aria-pressed',String(audible));
  }
  $('.chime').onclick=()=>{audible=!audible;if(!audible)bell.pause();chimeLabel()};
  chimeLabel();
  function read(){
    if(local)try{
      const saved=localStorage.getItem(storageKey);
      const raw=saved?JSON.parse(saved):[];
      records=cleanLog(raw);
      if(Array.isArray(raw)&&raw.length>records.length)localStorage.setItem(storageKey,JSON.stringify(records));
    }catch{local=false}
    records=cleanLog(records);
  }
  function keep(result){
    records=cleanLog([result,...records]);
    if(local)try{localStorage.setItem(storageKey,JSON.stringify(records))}catch{local=false}
  }
  function button(label,callback){
    const b=document.createElement('button');
    b.type='button';b.textContent=label;b.onclick=callback;
    return b;
  }
  function setMode(view,title,kicker){
    phase=view;
    for(const p of root.querySelectorAll('section'))p.hidden=!p.classList.contains(view);
    root.dataset.mode=view;
    $('h2').textContent=title;
    $('.or-title small').textContent=kicker;
    $('.logbook').hidden=view==='journal';
    root.scrollTop=0;
    if(root.open)$('h2').focus({preventScroll:true});
  }
  function midnight(){
    if(today===dayKey())return false;
    home('자정이 지났어요. 새로 섞은 카드로 오늘의 이야기를 시작해 볼까요?');
    return true;
  }
  function home(message=''){
    today=dayKey();read();
    setMode('ask','검은 고양이의 타로',pretty(today)+' · 한밤의 서고');
    const drawn=records.filter(r=>r.day===today);
    $('.whisper').textContent=message||(drawn.length===4?'오늘의 카드는 모두 열렸어요. 다시 읽고 싶은 이야기가 있나요?':drawn.length?'다시 오셨네요. 이번에는 무엇이 궁금하세요?':'어서 와요. 오늘은 어떤 마음을 들여다볼까요?');
    $('.questions').replaceChildren(...topics.map((title,i)=>{
      const previous=drawn.find(r=>r.topic===i);
      const b=button('',()=>{
        if(midnight())return;
        read();
        const existing=records.find(r=>r.day===today&&r.topic===i);
        if(existing)reveal(existing,false);else choose(i);
      });
      b.innerHTML='<span class="cardback" aria-hidden="true"></span><b></b><small></small>';
      b.querySelector('b').textContent=title;
      b.querySelector('small').textContent=previous?'다시 펼치기':'세 장 뽑기';
      if(previous)b.querySelector('span').replaceWith(art(previous.cards[0]));
      return b;
    }));
    $('.cadence').textContent=local?'주제마다 하루 한 번 · 한국 시간 자정에 새 카드가 열려요.':'이 브라우저에서는 페이지를 닫으면 기록이 사라져요.';
  }
  function choose(i){
    topic=i;
    setMode('dealing',topics[i],pretty(today)+' · 세 장의 카드');
    const deck=deal(records,i),hand=[];
    if(!navigator.connection?.saveData)for(const sheet of new Set(deck.map(n=>artwork[Math.floor(major[n][0]/8)]))){
      const img=new Image();img.src='threshold/'+sheet+'.webp';
    }
    const steps=['지금 떠오르는 고민을 마음에 담고 첫 장을 골라요.','숨을 천천히 내쉬고 두 번째 카드를 골라요.','마지막 한 장은 처음 눈이 가는 곳에 있어요.'];
    $('.prompt').textContent=steps[0];
    const slots=positions.map((value,j)=>{
      const slot=document.createElement('div');slot.textContent=value;slot.dataset.slot=j;
      return slot;
    });
    $('.spread').replaceChildren(...slots);
    $('.fan').replaceChildren(...deck.map((card,n)=>{
      const b=button('',()=>{
        if(midnight()||phase!=='dealing'||hand.length>=3||b.disabled)return;
        b.disabled=true;
        const slot=slots[hand.length];
        hand.push(card);
        slot.classList.add('chosen');
        if(hand.length<3){$('.prompt').textContent=steps[hand.length];return}
        read();
        const existing=records.find(r=>r.day===today&&r.topic===topic);
        const result=existing||{day:today,topic,cards:hand};
        if(!existing)keep(result);
        reveal(result,!existing);
      });
      b.className='cardback';
      b.setAttribute('aria-label',(n+1)+'번째 카드');
      b.style.setProperty('--i',n-4);
      return b;
    }));
  }
  function reveal(record,fresh){
    const {day,topic,cards}=record;
    setMode('answer',topics[topic],pretty(day)+' · '+(day===today?'오늘의 카드':'지난 카드'));
    if(fresh&&audible){
      bell.currentTime=0;bell.play().catch(()=>{});
    }
    $('.answer').classList.toggle('first-draw',fresh);
    const body=$('.insight'),next=$('.next-reading');
    $('.summary').onclick=()=>letter(record);
    const buttons=cards.map((n,j)=>{
      const b=button('',()=>select(j));
      b.setAttribute('aria-label',positions[j]+' · '+major[n][1]);
      b.style.setProperty('--j',j);
      const caption=document.createElement('small');caption.textContent=positions[j];
      const name=document.createElement('b');name.textContent=major[n][1];
      const face=art(n);
      b.append(caption,face,name);
      return b;
    });
    function select(index){
      buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===index)));
      body.textContent=major[cards[index]][index===2?4+topic:2+index];
      next.textContent=index===2?'첫 장 다시 보기':'다음 풀이 ('+(index+1)+'/3)';
      next.onclick=()=>select((index+1)%3);
    }
    $('.reading').replaceChildren(...buttons);
    select(0);
    const finish=$('.answer .rewind');
    finish.textContent=day===today?'다른 주제 보기':'지난 카드 목록';
    finish.onclick=day===today?()=>home():journal;
  }
  function letter(record){
    const {day,topic}=record;
    const {token,line,note,turn,action}=letterFor(record);
    setMode('message','세 장의 종합 풀이',pretty(day)+' · '+topics[topic]);
    $('.letter-topic').textContent=line;
    $('.message h3').textContent=turn;
    $('.letter-body').textContent=note;
    $('.letter-step').textContent=action;
    $('.signature').textContent='검은 고양이가 남긴 선물  ·  '+token;
    $('.return-cards').onclick=()=>reveal(record,false);
    const back=$('.homeward');
    back.textContent=day===today?'다른 주제 보기':'지난 카드 목록';
    back.onclick=day===today?()=>home():journal;
  }
  function journal(){
    read();
    setMode('journal','지난 카드','한밤의 서고');
    $('.week-label').textContent=records.length?'최근 7일 동안 이 브라우저에서 만난 카드예요.':'아직 펼친 카드가 없어요. 오늘의 카드부터 골라 볼까요?';
    $('.week-list').replaceChildren(...records.map(r=>{
      const b=button('',()=>reveal(r,false));
      const day=document.createElement('time');day.textContent=pretty(r.day);
      const people=document.createElement('span');people.textContent=topics[r.topic];
      const key=document.createElement('small');key.textContent=r.cards.map(n=>major[n][1]).join(' · ');
      b.append(day,people,key);
      return b;
    }));
  }
  $('.manual').onclick=()=>setMode('instructions','타로 보는 법','검은 고양이의 타로');
  $('.begin').onclick=()=>home();
  $('.logbook').onclick=journal;
  for(const b of root.querySelectorAll('.rewind'))b.onclick=()=>home();
  root.addEventListener('close',()=>{bell.pause();clearInterval(interval)});
  return ()=>{
    clearInterval(interval);home();
    interval=setInterval(()=>{if(root.open)midnight()},12000);
  };
}
