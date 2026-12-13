// Each home owns its own list. 'spot' binds a control to a painted object.
// Without 'spot' a new corner appears in that room's ribbon and directory.
// Use go for internal scenes, dialog for panels or visit for a site-relative page.
export const rooms = {
  frontia: [
    {spot:'left',label:'음악 앨범',icon:'disc',dialog:'listening'},
    {spot:'middle',label:'작품 책장',icon:'book',go:'books'},
    {spot:'right',label:'방명록',icon:'mail',dialog:'letters'},
    {label:'책갈피 공방',icon:'bookmark',dialog:'atelier'}
  ],
  crack: [
    {spot:'left',label:'오늘의 타로',icon:'card',dialog:'tarot'},
    {spot:'middle',label:'이야기 극장',icon:'theatre',go:'theatre'},
    {spot:'right',label:'길드 게시판',icon:'mail',go:'guild'},
    {label:'인물 갤러리',icon:'person',go:'gallery'}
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
    if(location==='object')button.className='object '+item.spot;
    const wrap=document.createElement('span');
    wrap.innerHTML=icon(item.icon||'spark');
    wrap.append(document.createTextNode(item.label));
    button.append(wrap);
    return button;
  }
  for(const [id,items] of Object.entries(rooms)){
    const root=document.querySelector('#'+id+' .room');
    for(const item of items){
      const spot=!!item.spot;
      root.querySelector(spot?'.objects':'.extras').append(control(item,spot?'object':'extra',id));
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
