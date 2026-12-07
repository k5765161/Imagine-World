(() => {
  const img = name => './story-photos/' + name + '.webp';
  const scene = name => './story-scenes/' + name + '.webp';
  const photo = (name, file, alt) => ({name,file,alt});
  const names = [
    ['김도현',32,'독립 출판 편집자','ISFJ','차분함 · 세심함','아파트','apartment','책에 밑줄을 긋기보다 접어 둔 귀퉁이를 다시 펼쳐 보는 사람.'],
    ['한서윤',29,'공간 사진가','ISFP','관찰력 · 느긋함','단독주택','house','사람이 떠난 뒤에도 한참 남아 있는 빛을 찍는다.'],
    ['이준호',33,'공연 음향 기사','ISTP','담백함 · 집중력','아파트','apartment','빈 객석에서 마지막 울림까지 듣고 나서야 장비를 정리한다.'],
    ['서지안',30,'전시 기획자','ENTJ','정돈됨 · 호기심','오피스텔','officetel','전혀 어울리지 않을 것 같은 두 물건을 나란히 놓아 본다.'],
    ['박시우',31,'영상 편집자','INTP','유머 · 관찰력','단독주택','house','영상에서 빠진 짧은 장면을 모아 자기만의 폴더에 넣어 둔다.'],
    ['윤다은',28,'피아노 강사','INFJ','온화함 · 섬세함','아파트','apartment','익숙한 연습곡도 저녁에는 조금 느리게 친다.'],
    ['오현우',34,'카페 운영자','ESFJ','다정함 · 성실함','아파트','apartment','단골이 오면 주문을 묻기 전에 늘 앉던 자리를 한번 본다.'],
    ['최유나',27,'라디오 작가','ENFP','재치 · 호기심','오피스텔','officetel','오늘 들은 말 중 오래 품고 싶은 한 문장을 노트에 적는다.']
  ];
  // Screen coordinates only. These are not neighborhoods or home locations.
  const seatPositions=[
    [43,41], [58,37],
    [74,42], [89,38],
    [46,62], [62,55],
    [78,62], [91,58]
  ];
  const quotes=['저장해 둔 문장이 있어요.','빛이 바뀔 때까지 기다려요.','마지막 울림까지 들어요.','옆에 두면 달라 보여요.','잘린 장면도 버리진 않아요.','한 번 더, 천천히 쳐 봐요.','오늘도 창가 자리는 비워 둬요.','좋은 문장은 오래 남아요.'];
  const labels=['인물 사진','거주지 외관','거주지 내부','일하는 곳','취미'];
  // Reference photography is deliberately temporary and does not establish plot or addresses.
  const people=names.map(([name,age,job,mbti,traits,home,building,desc],i)=>{
    const image='../../portraits/'+String(i+1).padStart(2,'0')+'.webp';
    const photos=[
      photo(labels[0],image,name+'의 임시 인물 이미지'),
      photo(labels[1],img(building),home+' 외관 시안'),
      photo(labels[2],'./details/interior.webp','서울의 주거 공간 내부 시안'),
      photo(labels[3],'./details/'+(['work','studio','studio','work','studio','studio','cafe','work'][i])+'.webp','서울 창작 공간 참고 이미지'),
      photo(labels[4],'./details/'+(i%2?'hobby':'nightwalk')+'.webp','서울에서 보내는 여가 참고 이미지')
    ];
    return {name,age,job,mbti,traits,quote:quotes[i],home,desc,position:seatPositions[i],image,photos,kind:'person',work:{label:'관련 작품',url:null}};
  });
  const places=[
    {kind:'place',name:'남산',x:53,y:17,desc:'산책을 멈추면 언덕 너머 서울의 불빛이 층층이 보이는 곳.',photos:[photo('언덕 위의 서울',scene('namsan'),'남산 언덕의 푸른 야경')],work:{label:'관련 장면',url:null}},
    {kind:'place',name:'한강공원',x:44,y:72,desc:'해가 지면 다리의 불빛이 수면까지 내려오는, 서울의 긴 산책길.',photos:[photo('강변 산책길',scene('river-path'),'서울 한강변 산책길'),photo('한강의 다리와 불빛','../../world-seoul.webp','한강 위 다리 불빛')],work:{label:'관련 장면',url:null}},
    {kind:'place',name:'롯데월드타워',x:91,y:27,desc:'강 건너에서도 쉽게 찾을 수 있는 서울 동쪽의 이정표.',photos:[photo('도시의 이정표','./night.webp','서울 시가지와 타워가 보이는 야경')],work:{label:'관련 장면',url:null}},
    {kind:'company',name:'예린 엔터',x:67,y:52,desc:'현대의 기술로, 아날로그의 감성을 이어가다.',photos:[photo('가상의 예린 엔터 사옥',img('company'),'예린 엔터 건물을 상상한 실사풍 이미지')],work:{label:'예린 엔터 음악과 영상',url:'https://www.youtube.com/channel/UCltDACwx6y3w2C3VtyNGtrw'}}
  ];
  // Demonstration records only: coordinates position UI controls, not actual locations.
  // Confirmed records can replace these later using the same id, photos and work.url fields.
  const district=[
    {id:'preview-a',kind:'district',name:'장소 A',x:24,y:39,desc:'외관과 실내를 넘겨 볼 수 있도록 기존 참고 이미지를 넣었어요. 실제 촬영 장소로 정해진 것은 아니에요.',photos:[photo('외관 참고','./story-photos/house.webp','벽돌 건물 외관 참고 이미지'),photo('실내 참고','./details/interior.webp','창이 있는 실내 공간 참고 이미지')],work:{label:'관련 이야기',url:null}},
    {id:'preview-b',kind:'district',name:'장소 B',x:70,y:22,desc:'사진 미리보기를 확인하기 위한 임시 표시예요. 장소 이름과 쓰임은 아직 정해지지 않았어요.',photos:[photo('실내 참고','./details/cafe.webp','조명이 켜진 실내 공간 참고 이미지'),photo('다른 실내 참고','./details/studio.webp','작업 공간 참고 이미지')],work:{label:'관련 이야기',url:null}},
    {id:'preview-c',kind:'district',name:'장소 C',x:77,y:67,desc:'사진 미리보기를 확인하기 위한 임시 표시예요. 약도에서의 위치와 실제 지형은 정해지지 않았어요.',photos:[photo('야외 참고','./details/nightwalk.webp','서울의 야외 야경 참고 이미지')],work:{label:'관련 이야기',url:null}}
  ];
  const book=[
    {chapter:'프롤로그',title:'사랑의 반경',text:'밤이 되면 서울의 창문에 하나씩 불이 켜집니다. 퇴근길에 강을 건너는 사람, 늦게까지 작업실에 남아 있는 사람. 같은 도시에 살았지만 서로의 이름은 몰랐던 여덟 사람이 한곳에 모입니다.',image:scene('namsan'),alt:'언덕 너머 서울의 초저녁 풍경',caption:'불이 하나씩 켜지는 서울'},
    {chapter:'첫 장',title:'처음 만나는 저녁',text:'평소보다 조금 일찍 일을 마치고, 여덟 사람은 약속된 장소로 향합니다. 무슨 일을 하는지 말하기도 전에, 누군가는 창가 자리를 고르고 누군가는 물잔을 먼저 채웁니다. 이 이야기는 그날 저녁의 작은 인사에서 시작됩니다.',image:img('house'),alt:'따뜻한 불이 켜진 서울의 벽돌집',caption:'여덟 사람을 기다리는 불빛'},
    {chapter:'다음 이야기',title:'저마다의 서울',text:'연애 프로그램 한 편과 여덟 사람의 개인 이야기. 아홉 편은 같은 서울을 공유합니다. 그날 밖에서 각자가 보내는 하루는 도시 곳곳의 사진에서 먼저 살펴볼 수 있습니다.',image:scene('river-path'),alt:'가로등이 켜진 한강 산책길',caption:'각자의 하루가 이어지는 길'}
  ];
  window.seasons = {people,places,district,book,music:{title:'너와 나의 계절',src:'../../audio/the-seasons-of-you-and-me.mp3?v=4d6024ac'}};
})();
