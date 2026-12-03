// Only add a live entry once its official Crack work link and cover are confirmed.
export const works = [
  { title: '광장의 첫 상영', sign: '광장 상영관', art: './poster-plaza.webp', intro: '아직 이 광장에 연결된 작품은 없어요. 표지를 넘겨 광장에 걸릴 작품의 자리를 먼저 둘러보세요.' },
  { title: '숲길의 작은 극장', sign: '숲길 극장', art: './poster-woods.webp', intro: '초록빛 숲을 담은 시안용 표지예요. 실제 작품과 소개는 공개 후 이 자리에 놓여요.' },
  { title: '달빛 아래 정류장', sign: '달빛 정류장', art: './poster-tram.webp', intro: '보랏빛 밤을 담은 시안용 표지예요. 실제 작품과 소개는 공개 후 이 자리에 놓여요.' }
];
export function crackWorkUrl(raw) {
  try {
    const u = new URL(raw);
    return u.origin === 'https://crack.wrtn.ai' && /^\/(?:characters|stories|story|chat)\/[\w-]+(?:\/|$)/.test(u.pathname) && !u.username && !u.password ? u.href : '';
  } catch { return ''; }
}
