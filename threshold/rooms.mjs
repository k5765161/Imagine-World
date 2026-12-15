// 'spot' creates a festival sign in Frontia, a route on the shore in Crack.
// Without 'spot' a new corner appears in that room's ribbon and directory.
// Use go for internal scenes, dialog for panels or visit for a site-relative page.
export const rooms = {
  frontia: [
    {spot:'stall',label:'작품 책장',icon:'book',go:'books'},
    {spot:'records',label:'음반 가게',icon:'disc',dialog:'sleeves'},
    {spot:'workshop',label:'책갈피 공방',icon:'bookmark',dialog:'atelier'},
    {spot:'postbox',label:'마음의 나무',icon:'tree',go:'grove'},
    {menu:true,label:'기존 방명록',icon:'book',dialog:'letters'}
  ],
  crack: [
    {spot:'picture',label:'이야기 극장',icon:'theatre',go:'theatre'},
    {spot:'portrait',label:'인물 갤러리',icon:'person',go:'gallery'},
    {spot:'cat',label:'오늘의 타로',icon:'card',dialog:'tarot'},
    {spot:'forest',label:'마음의 나무',icon:'tree',go:'grove'}
  ]
};
export function mountRooms(icon) {
  const menu=document.querySelector('#places nav');
  function control(item,location,room) {
    const button=document.createElement('button');
    button.type='button';
    const action=['go','dialog','visit'].find(k=>item[k]);
    if(!action)throw Error('Missing destination for '+item.label);
    button.dataset[action]=item[action];
    if(action==='dialog')button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-label',item.label);
    if(location==='menu')button.dataset.room=room;
    const sea=location==='object'&&room==='crack';
    if(location==='object')button.className=sea?'sea-stop sea-'+item.spot:'exhibit '+item.spot;
    const wrap=document.createElement('span');
    wrap.innerHTML=icon(sea?'sea-'+item.icon:(item.icon||'spark'));
    wrap.append(document.createTextNode(item.label));
    button.append(wrap);
    return button;
  }
  for(const [id,items] of Object.entries(rooms)){
    const root=document.querySelector('#'+id+' .place-home');
    for(const item of items){
      const spot=!!item.spot;
      if(!item.menu)root.querySelector(spot?'.exhibits':'.extras').append(control(item,spot?'object':'extra',id));
      if(item.dialog!=='listening')menu.append(control(item,'menu',id));
    }
    const extras=root.querySelector('.extras');
    extras.hidden=!extras.childElementCount;
    if(extras.childElementCount>2){
      // Reserve the image for the illustration. The menu has the full list.
      extras.replaceChildren(control({label:'더 둘러보기',icon:'spark',dialog:'directory'},'extra',id));
    }
  }
}
