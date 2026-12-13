// Portrait candidates only. No names, biographies, roles or participation rules have been decided.
export const candidates=[
  ['m01','남성 후보 01'], ['f01','여성 후보 01'],
  ['m02','남성 후보 02'],['f02','여성 후보 02'],
  ['m03','남성 후보 03'],['f03','여성 후보 03'],
  ['m04','남성 후보 04'],['f04','여성 후보 04']
].map(([id,name])=>({id,name,status:'draft',image:'../../threshold/cast-'+id+'.webp'}));

export const photos=[
  {file:'./story-scenes/namsan.webp',alt:'남산 언덕의 푸른 야경',name:'언덕 위의 서울'},
  {file:'./story-photos/house.webp',alt:'따뜻한 불이 켜진 서울의 벽돌집',name:'저녁을 기다리는 불빛'},
  {file:'./story-scenes/river-path.webp',alt:'서울 한강변 산책길',name:'강변 산책길'},
  {file:'./night-neighborhoods.webp',alt:'한강 너머 서울 야경 시안',name:'밤이 내려앉은 서울'}
];
export const music={title:'너와 나의 계절',src:'../../audio/the-seasons-of-you-and-me.mp3?v=4d6024ac'};
