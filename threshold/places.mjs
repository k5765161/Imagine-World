const $=s=>document.querySelector(s);
export function setupPlaces(icon){
  const button=$('#contemplate'),wake=$('#wake'),sleeves=$('#sleeves'),body=document.body;
  const line=$('#sleeves p'),tiles=[...sleeves.querySelectorAll('.album-sheets button')];
  let origin='',isQuiet=false;
  for(const image of document.querySelectorAll('.panorama img')){
    const paint=()=>{if(image.currentSrc)image.parentElement.style.setProperty('--paint','url("'+image.currentSrc+'")')};
    image.addEventListener('load',paint);paint();
  }
  const label=()=>{try{return sessionStorage.getItem('yerun:path')}catch{return ''}};
  function setSize(selected=null){
    sleeves.classList.toggle('enlarged',!!selected);
    for(const tile of tiles){
      tile.setAttribute('aria-pressed',String(tile===selected));
      tile.hidden=!!selected&&tile!==selected;
    }
    line.textContent=selected?'표지를 누르면 두 장이 다시 보여요.':'표지를 누르면 크게 볼 수 있어요.';
  }
  for(const tile of tiles)tile.onclick=()=>setSize(sleeves.classList.contains('enlarged')?null:tile);
  sleeves.addEventListener('close',()=>setSize());
  function look(on,focus=true){
    if(isQuiet===on)return;
    isQuiet=on;body.classList.toggle('watching',on);
    button.setAttribute('aria-pressed',String(on));wake.hidden=!on;
    for(const s of ['header','.return','.mini','#contemplate','.view.active'])$(s).inert=on;
    if(on)wake.focus({preventScroll:true});
    else if(focus)button.focus({preventScroll:true});
  }
  button.onclick=()=>look(true);
  wake.onclick=()=>look(false);
  function enter(world,chapter,previous,back){
    look(false,false);
    const home=!chapter&&['frontia','crack','grove'].includes(world);
    body.classList.toggle('in-place',home);
    button.hidden=!home;
    $('#forecast').hidden=!(home||chapter==='books'||world==='crack');
    if(world!=='grove')return;
    if(['frontia','crack'].includes(previous)){
      origin=previous;
      try{sessionStorage.setItem('yerun:path',origin)}catch{}
    }else origin=label();
    if(origin==='frontia'||origin==='crack'){
      back.dataset.go=origin;
      back.innerHTML=origin==='frontia'?icon('sun')+'강변의 책 축제':icon('moon')+'하늘바다';
    }
  }
  return {enter,leave:()=>{if(!isQuiet)return false;look(false);return true}};
}
