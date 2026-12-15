import {record} from './records.mjs?v=a4ddf93bd9';
export function setupGuestbook(panel,icon){
  const root=panel('letters','서점 방명록',`
    <small>FRONTIA</small><h2></h2>
    <div class="mailbox">
      <div class="mail-scroll"><ol></ol><button type="button" class="more" hidden>이전 인사 더 보기</button></div>
      <form>
        <div class="pen">${icon('mail')}<span>한 줄 남기기</span></div>
        <label>닉네임<input name="nickname" autocomplete="off" maxlength="24" required></label>
        <label>한마디<textarea name="body" maxlength="50" rows="3" required></textarea></label>
        <div class="pen-row"><span class="count">0 / 50</span>
          <button class="cancel" type="button" hidden>취소</button>
          <button type="submit" disabled>남기기</button></div>
      </form>
    </div>
    <div class="mail-status"><output aria-live="polite"></output><button type="button" class="retry" hidden>다시 읽기</button></div>`);
  const $=s=>root.querySelector(s);
  const form=$('form'),submit=$('[type=submit]'),status=$('output'),list=$('ol'),more=$('.more'),cancel=$('.cancel');
  const name=form.elements.nickname,body=form.elements.body;
  let next=null,revision=0,editing=null,busy=false,ready=false;
  const create=(tag,content)=>{const el=document.createElement(tag);el.textContent=content;return el};
  const date=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric'});
  // Only a guestbook writer needs an author key. Other rooms never receive it.
  function author(create){
    const key='yeorin:guest-author:v1';
    try{
      let value=localStorage.getItem(key);
      if(/^[a-f0-9]{64}$/.test(value||''))return value;
      if(create){
        const bytes=crypto.getRandomValues(new Uint8Array(32));
        value=Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');
        localStorage.setItem(key,value);
        return value;
      }
    }catch{}
    if(create)throw Error('브라우저 저장을 허용한 뒤 다시 시도해 주세요.');
    return '';
  }
  async function api(path='',method='GET',data){
    const key=author(method==='POST'),headers={};
    if(key)headers['X-Guest-Key']=key;
    if(data)headers['Content-Type']='application/json';
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000);
    try{
      const response=await record('guestbook'+path,{method,headers,signal:ctrl.signal,...(data?{body:JSON.stringify(data)}:{})});
      const result=await response.json();
      if(!response.ok)throw Error(result.message||'잠시 후 다시 시도해 주세요.');
      return result;
    }catch(err){
      if(err instanceof TypeError||ctrl.signal.aborted||err instanceof SyntaxError)throw Error('잠시 후 방명록을 다시 확인해 주세요.');
      throw err;
    }finally{clearTimeout(timer)}
  }
  function setForm(item=null,mode='create'){
    editing=item?{item,mode}:null;
    name.disabled=mode==='delete';
    name.value=item?.nickname||'';
    body.readOnly=mode==='delete';
    body.value=item?.body||'';
    body.oninput();
    $('.pen span').textContent=mode==='delete'?'이 글을 지울까요?':mode==='edit'?'인사 수정하기':'한 줄 남기기';
    cancel.hidden=!item;
    submit.textContent=mode==='delete'?'삭제 확인':mode==='edit'?'수정하기':'남기기';
    submit.disabled=!ready||busy;
    status.textContent='';
    if(item)(body.readOnly?cancel:body).focus();
  }
  body.oninput=()=>{$('.count').textContent=body.value.length+' / 50'};
  cancel.onclick=()=>setForm();
  function renderPost(item){
    const li=document.createElement('li');
    const info=document.createElement('div');
    info.append(create('strong',item.nickname),create('time',date.format(new Date(item.createdAt))+(item.editedAt?' · 수정됨':'')));
    for(const [label,mode,allowed] of [['수정','edit',item.mine],['삭제','delete',item.mine]]){
      if(!allowed)continue;
      const b=create('button',label);b.type='button';
      b.setAttribute('aria-label',item.nickname+' 글 '+label);
      b.onclick=()=>{if(!busy)setForm(item,mode)};
      info.append(b);
    }
    li.append(info,create('p',item.body));
    return li;
  }
  async function read(append=false,notice=''){
    if(busy)return;
    const ticket=++revision;
    more.disabled=true;$('.retry').hidden=true;
    if(!append){ready=false;submit.disabled=true;status.textContent=notice||'인사를 불러오는 중이에요.'}
    try{
      const data=await api(append&&next?'?before='+encodeURIComponent(next):'');
      if(ticket!==revision)return;
      if(!append){
        list.replaceChildren();$('.mail-scroll').scrollTop=0;
        ready=true;setForm();
      }
      list.append(...data.posts.map(renderPost));
      next=data.next;more.hidden=!next;
      status.textContent=notice||(list.childElementCount?'':'가장 먼저 서점에 인사를 남겨 주세요.');
    }catch{
      if(ticket!==revision)return;
      status.textContent=notice+' 방명록을 불러오지 못했어요.';
      $('.retry').hidden=false;
    }finally{if(ticket===revision)more.disabled=false}
  }
  more.onclick=()=>read(true);
  $('.retry').onclick=()=>read();
  form.onsubmit=async event=>{
    event.preventDefault();
    if(busy||!ready)return;
    const item=editing?.item,mode=editing?.mode;
    const deleting=mode==='delete';
    const path=item?'/'+encodeURIComponent(item.id):'';
    const data=deleting?{}:{nickname:name.value.trim(),body:body.value.trim()};
    if(!deleting&&(!data.body||(!name.disabled&&!data.nickname))){status.textContent='빈칸을 채워 주세요.';return}
    busy=true;revision++;submit.disabled=true;cancel.disabled=true;more.disabled=true;
    try{
      await api(path,item?deleting?'DELETE':'PATCH':'POST',data);
      busy=false;
      setForm();
      await read(false,item?deleting?'글을 삭제했어요.':'글을 수정했어요.':'인사를 남겼어요.');
    }catch(err){status.textContent=err.message||'저장 결과를 확인하지 못했어요.'}
    finally{busy=false;submit.disabled=!ready;cancel.disabled=false;more.disabled=false}
  };
  return ()=>read();
}
