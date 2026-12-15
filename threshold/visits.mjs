import {record} from './records.mjs?v=a4ddf93bd9';
// A browser keeps only the last local day counted. No identifier is sent.
export function setupVisits(box){
  if(!box)return ()=>{};
  const key='yerun:visit-day';
  const value=box.querySelector('output');
  const kstDay=()=>String(Math.floor((Date.now()+32400000)/86400000));
  let inFlight=false, lastSeen='', lastFetch=0;
  function storage(){
    for(const name of ['localStorage','sessionStorage']){
      try{const s=window[name];s.getItem(key);return s}catch{}
    }
    return null;
  }
  async function sync(read){
    if(document.hidden||document.prerendering)return;
    const today=kstDay();
    let store=storage(),add=false;
    if(store&&lastSeen!==today){
      try{
        if(store.getItem(key)!==today){
          // Reserve the day inside the same-origin browser lock. A lost
          // reply must not turn a reload into a second visit.
          store.setItem(key,today);
          add=true;
        }
        lastSeen=today;
      }catch{}
    }
    if(!add&&(!read||(lastFetch&&Date.now()-lastFetch<15000)))return;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),6000);
    try{
      const response=await record('visits',{
        ...(add?{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}:{}),
        cache:'no-store',signal:controller.signal
      });
      if(!response.ok||!response.headers.get('content-type')?.includes('application/json')){
        // Requests rejected before the write can be retried on menu open.
        if(add&&response.status>=400&&response.status<500&&store.getItem(key)===today){
          store.removeItem(key);
          lastSeen='';
        }
        return;
      }
      const {total}=await response.json();
      if(!Number.isSafeInteger(total)||total<0)return;
      value.textContent=total.toLocaleString('ko-KR');
      box.hidden=false;
      lastFetch=Date.now();
    }finally{clearTimeout(timer)}
  }
  async function update(read=false){
    if(inFlight||document.hidden||document.prerendering)return;
    inFlight=true;
    try{
      if(navigator.locks?.request)await navigator.locks.request(key,()=>sync(read));
      else await sync(read);
    }catch{/* Never interrupt the room on storage or network failure. */}
    finally{inFlight=false}
  }
  const visible=()=>{if(!document.hidden)setTimeout(()=>update(box.closest('dialog').open),1600)};
  document.addEventListener('visibilitychange',visible);
  if(document.readyState==='complete')visible();
  else window.addEventListener('load',visible,{once:true});
  return ()=>update(true);
}
