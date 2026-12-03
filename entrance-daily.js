(() => {
 const key='yerun-entrance-kst-date';
 const today=()=>new Date(Date.now()+9*60*60*1000).toISOString().slice(0,10);
 const explicitReplay=new URLSearchParams(location.search).get('intro')==='1';
 const target=location.pathname.endsWith('/pc.html')?'pc-main.html':'main.html';
 function skipIfSeen(){
  if(explicitReplay)return;
  try{if(localStorage.getItem(key)===today())location.replace(target);}catch{}
 }
 function mark(){try{localStorage.setItem(key,today());}catch{}}
 document.addEventListener('DOMContentLoaded',()=>{
  document.querySelector('.temple-link')?.addEventListener('click',e=>{
   if(!e.defaultPrevented&&e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey)mark();
  });
 });
 skipIfSeen();
 addEventListener('pageshow',event=>{if(event.persisted)skipIfSeen();});
})();
