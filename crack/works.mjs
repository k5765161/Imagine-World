// The mock programme is independent of the character gallery and contains no live links.
export const works = [
  {title:'밤의 첫 상영', scene:'stage-plaza', art:'./poster-plaza.webp',
   hook:'오늘 밤, 내일의 내가 상영된다.',
   intro:'보름달이 성문에 걸리자 하얀 성벽 위로 낯익은 골목이 떠올랐다. 화면 속 내가 걸음을 멈추고 객석을 바라봤다.\n\n“옆자리에 앉은 사람, 얼굴 봤어?”'},
  {title:'숲길의 작은 극장', scene:'stage-woods', art:'./poster-woods.webp',
   hook:'관객은 한 명. 내 첫 대사는 비어 있다.',
   intro:'등불을 따라 돌문을 지나니 이끼 낀 무대가 나타났다. 맨 앞줄에 앉은 아이가 내게 낡은 왕관을 건넸다.\n\n“오늘은 결말을 바꿔도 돼요?”'},
  {title:'달빛 아래 정류장', scene:'stage-tram', art:'./poster-tram.webp',
   hook:'막차가 내가 그린 섬에 멈췄다.',
   intro:'구름 위로 폭포가 쏟아지는 저 섬은 어릴 적 공책에 그린 그대로였다. 승강장에는 내가 연필로 그렸다 지운 아이가 서 있었다.\n\n“이번엔 나도 같이 가는 거지?”'}
];
export const characters = [
  {name:'토에모 유키', vignette:'tea', state:'제작 중 · 외형 미정', image:'threshold/portrait-veil.webp',
   alt:'눈 내리는 창 너머의 실루엣', caption:'외형 공개 전 임시 이미지'}
];
export function crackWorkUrl(raw) {
  try {
    const u = new URL(raw);
    return u.origin === 'https://crack.wrtn.ai' && /^\/(?:characters|stories|story|chat)\/[\w-]+(?:\/|$)/.test(u.pathname) && !u.username && !u.password ? u.href : '';
  } catch { return ''; }
}
