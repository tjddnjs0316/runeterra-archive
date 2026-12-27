# 룬록 (Runeterra Archive)

리그 오브 레전드의 세계관을 챔피언을 중심으로 이어서 읽는 사이트 (React + Vite). 스토리를 좋아하는 사람을 위해 만들었다. 챔피언의 이야기에서 관계 인물, 겪은 사건, 단편 소설, 소속 지역으로 넘어가며 읽을 수 있다. 지역 페이지에서는 지역 소개·영상·풍경과 단편 소설을 읽을 수 있다.

한국어가 기본이고, 오른쪽 위 언어 목록에서 영어로 바꿀 수 있다. 단편 소설은 읽기 창 안에서 따로 언어를 고를 수도 있다.

## 실행

```bash
npm install     # 처음 한 번
npm run dev     # 개발 서버 → http://localhost:5173
npm run build   # 배포용 파일을 dist/ 에 만든다
npm run preview # 만든 dist/ 를 미리 보기
npm run stories # 지역별 단편 소설 목록(src/lol/stories.json) 다시 만들기 (새 소설이 나왔을 때)
```

## 구조

```
src/
  main.jsx               시작점
  App.jsx                머리말·탭·소리 설정, 목록 요청, 주소에 맞는 화면 고르기
  styles.css             전체 스타일
  lol/api.js             Data Dragon·유니버스 요청, 공통 도구
  lol/route.js           주소(#/champions/Ahri 등)로 화면 나누기
  lol/i18n.js            언어 설정. 화면 글자는 t('한국어', 'English') 로 적는다
  lol/regionColor.js     지역별 강조색
  lol/relations.json     챔피언 사이의 관계 설명 (relations.js 가 언어에 맞는 파일을 고른다)
  lol/stories.json       단편 소설 목록 (npm run stories 로 생성)
  lol/storyTranslations.json  라이엇 한국어판이 영어 그대로인 소설을 직접 옮긴 글
  lol/en/                영어판 (events, eventDetails, relations 는 직접 번역, stories 는 npm run stories 로 생성)
  lol/relationGraph.js   관계도 계산 (이웃, 두 인물을 잇는 길, 얼굴 배치)
  lol/timeline.js        연대기 (시대 목록, 데이터 설명)
  lol/events.json        연대기 사건 100개 (제목·요약·인물마다 한 일·이어진 사건)
  lol/eventDetails.json  사건 본문과 근거가 된 챔피언 이야기
  lol/lanes.js           연대기 지도의 지역 줄 순서
  lol/search.js          챔피언 이름 검색 (한글·영어·초성)
  components/
    Home.jsx             표지
    LangMenu.jsx         언어 고르는 목록
    Dex.jsx              도감 (검색·필터·목록)
    ChampionCard.jsx     챔피언 상세 카드 (이야기·관계·연대기·소설·지역)
    Regions.jsx          지역 목록 + 지역 페이지
    StoryReader.jsx      단편 소설 읽기 창
    Timeline.jsx         연대기 지도
    EventPage.jsx        사건 페이지
    EventList.jsx        사건 짧은 목록 (챔피언·지역 화면)
    Relations.jsx        인물 관계도, 두 인물 잇기
    RelationCredit.jsx   관계 설명 출처 (나무위키)
scripts/build-stories.mjs  소설 목록 생성 스크립트
lol.jsx                  수업용 원본 (한 파일 버전, 앱에서는 쓰지 않음)
```

## 주소

챔피언과 지역마다 주소가 따로 있어서 링크로 보낼 수 있다.

- `#/champions/Ahri` 챔피언 (Data Dragon 영문 id)
- `#/relations` 전체 관계도, `#/relations/Ahri` 한 인물의 관계도
- `#/regions/ionia` 지역
- `#/timeline` 연대기, `#/timeline/icathia` 연대기의 한 사건

영어 화면은 주소에 `?lang=en` 이 붙는다. (예: `/?lang=en#/champions/Ahri`)

연대기 사건이나 관계 설명을 고치면 `src/lol/en/` 의 같은 항목도 고쳐야 영어 화면에 반영된다.

## 데이터

- Data Dragon (라이엇 공식 정적 데이터, 키 필요 없음). 버전은 시작할 때 `versions.json` 에서 최신으로 받아 온다.
- 리그 오브 레전드 유니버스 사이트 데이터 (소속 지역, 스토리). 공식 문서가 없는 주소라 실패해도 도감은 동작한다.
- CommunityDragon 의 챔피언 선택 대사 (ogg, 보고 있는 언어의 음성). ogg 를 못 트는 브라우저에서는 버튼이 꺼진다.

## 배포

https://runeterra-archive.vercel.app/

Vercel 이 GitHub 저장소와 연결되어 있어서, `main` 브랜치에 push 하면 자동으로 빌드하고 배포한다.
다른 브랜치에 push 하면 공개 사이트는 그대로 두고 미리보기 주소가 따로 생긴다.

예전 GitHub Pages 주소(https://tjddnjs0316.github.io/runeterra-archive/)는 자동으로 갱신되지 않는다. 거기에도 올리려면 `npm run deploy` 를 실행한다.

- 화면 아래의 라이엇 안내문(팬 콘텐츠 정책)은 지우지 않는다.
- 관계 설명은 나무위키(CC BY-NC-SA 2.0 KR)를 참고했으므로 출처 표시를 유지하고, 광고 등 영리 목적으로 쓰지 않는다.
