<div align="center">

<img src="public/favicon.svg" alt="룬록 로고" width="96" />

# 룬록 · RUNELOG

**RUNETERRA ARCHIVE**

### 리그 오브 레전드 챔피언의 이야기와 관계, 지역, 단편 소설, 연대기를 한곳에서 읽는 팬 아카이브

**챔피언 → 관계 → 사건 → 소설 → 지역.** 한 인물의 이야기에서 시작해 룬테라 전체로 이어서 읽어 나갑니다.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?logo=javascript&logoColor=black)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)
![Language](https://img.shields.io/badge/한국어_·_English-지원-c2bcae)

[🌐 사이트 바로 가기](https://runeterra-archive.vercel.app/) · [English](https://runeterra-archive.vercel.app/?lang=en)

<br/>

<img src="docs/screenshots/home.jpg" alt="룬록 첫 화면" width="900" />

</div>

---

## 룬록은

리그 오브 레전드의 세계관을 **스토리를 좋아하는 사람**을 위해 정리한 사이트입니다. 이름은 룬(Rune)에 기록할 록(錄)을 더해 "룬테라의 이야기를 기록한다"는 뜻이에요.

라이엇의 공식 이야기는 챔피언마다 흩어져 있어서, 누가 누구와 얽혀 있는지, 어떤 사건이 먼저 일어났는지 한눈에 보기 어렵습니다. 룬록은 챔피언 한 명을 중심에 두고 관계 인물, 겪은 사건, 단편 소설, 소속 지역으로 자연스럽게 넘어가며 읽을 수 있게 이어 놓았습니다.

```mermaid
flowchart LR
    A["🛡️ 챔피언<br/>이야기 · 대사 듣기"] --> B["🕸️ 관계도<br/>누가 누구와 얽혔는지<br/>두 인물 잇기"]
    B --> C["📜 연대기<br/>시대별 사건 100개<br/>원인 → 결과"]
    C --> D["📖 단편 소설<br/>사건 속 인물의 이야기"]
    D --> E["🗺️ 지역<br/>소개 · 영상 · 풍경"]
    E -. 그 땅의 다른 챔피언으로 .-> A
```

## 한눈에 보기

<div align="center">

| 🛡️ 챔피언 | 🕸️ 관계 설명 | 📜 연대기 사건 | ⏳ 시대 | 🗺️ 지역 | 📖 단편 소설 |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **173명**<br/><sub>최신 패치 자동 반영</sub> | **617개**<br/><sub>387쌍의 인물</sub> | **100개** | **6개** | **13곳**<br/><sub>+ 무소속</sub> | **200편** |

</div>

## 핵심 기능

| | 기능 | 하는 일 |
| --- | --- | --- |
| 🛡️ | **챔피언 도감** | 지역으로 거르고, 이전/다음 버튼으로 넘기며 읽습니다. 챔피언마다 이야기, 관계, 등장한 사건, 단편 소설, 소속 지역이 한 카드에 모여 있습니다 |
| 🔍 | **한글 초성 검색** | `오공` · `wukong` · `ㅇㄱ` 어떤 방식으로 쳐도 찾습니다. 글자를 자음 · 모음으로 풀어 비교해서, 한글을 치는 도중에도 결과가 끊기지 않습니다 |
| 🔊 | **챔피언 대사 듣기** | '대사 듣기'를 누르면 선택 대사가 보고 있는 언어의 음성으로 나옵니다. 저절로 나오지는 않습니다 |
| 🎵 | **배경 음악** | 사이트에 들어오면 메인 테마가 나오고, 어느 화면에 가도 끊기지 않고 이어집니다. 한 곡이 끝나거나 다음 곡 버튼을 누르면 다음 곡으로 넘어갑니다. 대사가 나오면 작아지고, 지역 영상을 보거나 다른 창으로 가면 멈춥니다. 브라우저가 자동 재생을 막으면 화면을 처음 누르는 순간 시작합니다 |
| 🕸️ | **인물 관계도** | 지역별로 모인 얼굴과 관계 선으로 전체 관계를 보여 줍니다. 얼굴을 누르면 그 인물이 가운데로 오고, 지나온 길이 기록됩니다 |
| 🔗 | **두 인물 잇기** | 두 챔피언이 몇 다리 건너 이어지는지 찾아 줍니다. "아무나 잇기"로 뜻밖의 연결을 발견할 수도 있습니다 |
| 📜 | **룬테라 연대기** | 공식 이야기에 나오는 "몇 년 전" 표현을 기준으로 사건 100개를 6개 시대로 정리했습니다. 지역이나 인물로 거르고, 사건마다 배경과 뒤이은 일을 따라갈 수 있습니다 |
| 🗺️ | **지역 페이지** | 지역 소개, 영상, 소속 챔피언, 그 지역의 단편 소설과 만화를 모아 봅니다 |
| 📖 | **단편 소설 읽기 창** | 사이트 안에서 바로 소설을 읽습니다. 읽기 창 안에서 따로 언어를 고를 수 있고, 라이엇 한국어판이 영어 그대로인 소설은 직접 번역해 두었습니다 |
| 🌏 | **한국어 · 영어** | 한국어가 기본이고, 오른쪽 위 언어 목록에서 영어로 바꿉니다. 연대기와 관계 설명도 영어판을 따로 만들었습니다 |
| 📱 | **웹앱** | 휴대폰 첫 화면의 '앱으로 설치'를 누르면 홈 화면에 룬록이 생기고, 주소창 없이 앱처럼 열립니다. 앱에서는 위에 뒤로 가기, 아래에 메뉴가 있는 화면으로 바뀝니다. 한 번 본 글과 그림은 인터넷이 없어도 나옵니다 (음악 · 대사 · 영상 제외) |
| 🔗 | **화면마다 주소** | 챔피언, 관계도, 지역, 사건마다 주소가 있어서 링크로 바로 보낼 수 있습니다 |

## 화면 둘러보기

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/dex.jpg" alt="챔피언 도감" /><br/>
      <b>챔피언 도감</b><br/><sub>검색 · 지역 필터와 챔피언 카드</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/relations.jpg" alt="인물 관계도" /><br/>
      <b>인물 관계도</b><br/><sub>지역별로 모인 얼굴과 관계 선, 두 인물 잇기</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/timeline.jpg" alt="룬테라 연대기" /><br/>
      <b>룬테라 연대기</b><br/><sub>아득한 옛날부터 최근까지, 시대별 사건 카드</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/event.jpg" alt="사건 페이지" /><br/>
      <b>사건 페이지</b><br/><sub>사건 본문, 인물마다 한 일, 이어진 사건</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="docs/screenshots/regions.jpg" alt="룬테라의 지역" width="70%" /><br/>
      <b>룬테라의 지역</b><br/><sub>지역 그림 카드와 소속 챔피언 · 이야기 수</sub>
    </td>
  </tr>
</table>

## 기술 스택

| 영역 | 사용 기술 |
| --- | --- |
| Frontend | React 19 · Vite 8 · JavaScript (ES Modules) · lucide-react 아이콘 |
| Routing | 해시 주소(`#/champions/Ahri`) 직접 구현. 서버 설정 없이 어디에 배포해도 새로고침과 링크 공유가 됩니다 |
| 다국어 | 직접 만든 `t('한국어', 'English')` 함수 · `?lang=en` 주소 |
| 웹앱 | 웹 앱 매니페스트(한국어 · 영어) · 직접 쓴 서비스 워커 `src/sw.js`. 저장할 파일 목록은 빌드할 때 `vite.config.js`가 채웁니다 |
| 소리 | Web Audio · [@wasm-audio-decoders/ogg-vorbis](https://github.com/eshaz/wasm-audio-decoders) (MIT, 아이폰과 사파리에서만 내려받음) |
| 폰트 | Noto Serif KR · Cinzel(로고 글자만 받아 가볍게) · Pretendard |
| 배포 | Vercel (`main`에 push하면 자동 빌드 · 배포, 다른 브랜치는 미리보기 주소) |

## 데이터 출처

| 출처 | 쓰는 곳 |
| --- | --- |
| [Data Dragon](https://developer.riotgames.com/docs/lol#data-dragon) | 챔피언 목록 · 이름 · 그림. 시작할 때 `versions.json`에서 최신 버전을 받아 와서, 새 챔피언이 나오면 자동으로 늘어납니다 (키 필요 없음) |
| 리그 오브 레전드 유니버스 | 소속 지역, 챔피언 이야기, 단편 소설. 공식 문서가 없는 주소라 실패해도 도감은 동작합니다 |
| [레전드 오브 룬테라 데이터](https://developer.riotgames.com/docs/lor) | 연대기 사건의 장면 그림 일부. 원본이 커서 줄인 파일을 `public/events`에 담았습니다 |
| CommunityDragon | 챔피언 선택 대사와 배경 음악(ogg). 음악은 레전드 오브 룬테라의 소환사의 협곡 게임판 음악 세 곡이고, 파일 주소는 `src/lol/music.js`에 있습니다. 음악의 권리는 Riot Games에 있고, 파일을 저장소에 담지 않고 바로 재생합니다. 아이폰과 사파리는 ogg를 못 틀거나 소리 크기를 못 바꿔서, `src/lol/oggPlayer.js`가 파일을 직접 풀어서 틉니다 |
| 직접 정리 | 연대기 사건 100개와 사건 본문은 공식 챔피언 이야기를 읽고 요약했습니다. 관계 설명은 공식 이야기와 대조해 115개를 고치고 근거 없는 6개를 뺐습니다 |
| 나무위키 | 관계 설명을 정리할 때 참고했습니다 (CC BY-NC-SA 2.0 KR, 화면에 출처 표시) |

## 실행

```bash
npm install     # 처음 한 번
npm run dev     # 개발 서버 → http://localhost:5173
npm run build   # 배포용 파일을 dist/ 에 만든다
npm run preview # 만든 dist/ 를 미리 보기
npm run stories # 지역별 단편 소설 목록(src/lol/stories.json) 다시 만들기 (새 소설이 나왔을 때)
```

## 구조

```text
src/
  main.jsx               시작점
  App.jsx                머리말 · 탭 · 소리 설정, 목록 요청, 주소에 맞는 화면 고르기
  styles.css             전체 스타일
  sw.js                  서비스 워커 (인터넷이 없을 때 쓸 파일 저장)
  lol/api.js             Data Dragon · 유니버스 요청, 공통 도구
  lol/route.js           주소(#/champions/Ahri 등)로 화면 나누기
  lol/i18n.js            언어 설정. 화면 글자는 t('한국어', 'English') 로 적는다
  lol/search.js          챔피언 이름 검색 (한글 · 영어 · 초성)
  lol/music.js           배경 음악 (트는 곡, 끊기지 않게 넘기기)
  lol/sound.js           대사와 음악이 같이 쓰는 소리 도구
  lol/install.js         웹앱 설치 (설치 창, 서비스 워커 켜기)
  lol/oggPlayer.js       ogg 재생기 (아이폰 · 사파리용)
  lol/regionColor.js     지역별 강조색
  lol/relations.json     챔피언 사이의 관계 설명 (relations.js 가 언어에 맞는 파일을 고른다)
  lol/relationGraph.js   관계도 계산 (이웃, 두 인물을 잇는 길, 얼굴 배치)
  lol/timeline.js        연대기 (시대 목록, 데이터 설명)
  lol/eventScenes.json   사건마다 짝지은 장면 그림
  lol/events.json        연대기 사건 100개 (제목 · 요약 · 인물마다 한 일 · 이어진 사건)
  lol/eventDetails.json  사건 본문과 근거가 된 챔피언 이야기
  lol/stories.json       단편 소설 목록 (npm run stories 로 생성)
  lol/storyTranslations.json  라이엇 한국어판이 영어 그대로인 소설을 직접 옮긴 글
  lol/en/                영어판 (events, eventDetails, relations 는 직접 번역, stories 는 npm run stories 로 생성)
  components/
    Home.jsx             표지 (바로 가기 버튼 네 개)
    AppShell.jsx         앱으로 열었을 때의 위 막대(뒤로 가기)와 아래 메뉴
    InstallApp.jsx       휴대폰에서 나오는 '앱으로 설치' 버튼과 안내
    StartPage.jsx        메뉴마다 먼저 나오는 시작 화면
    Logo.jsx             룬록 로고 (책 위에 선 R과 잎사귀)
    logoShapes.js        로고 그림의 SVG 선
    LangMenu.jsx         언어 고르는 목록
    Flag.jsx             언어 이름 앞의 작은 국기
    Dex.jsx              도감 (검색 · 필터 · 목록)
    ChampionCard.jsx     챔피언 상세 카드 (이야기 · 관계 · 연대기 · 소설 · 지역)
    Relations.jsx        인물 관계도, 두 인물 잇기
    RelationCredit.jsx   관계 설명 출처 (나무위키)
    Regions.jsx          지역 목록 + 지역 페이지
    StoryReader.jsx      단편 소설 읽기 창
    Timeline.jsx         연대기
    EventPage.jsx        사건 페이지
    EventList.jsx        사건 짧은 목록 (챔피언 · 지역 화면)
public/                  로고(favicon.svg), 표지와 시작 화면 그림, 연대기 장면 그림(events)
  manifest*.webmanifest  웹앱 이름 · 아이콘 (한국어 / 영어)
  app/                   웹앱 아이콘과 설치 안내 사진
scripts/build-stories.mjs  소설 목록 생성 스크립트
docs/screenshots/        README 화면 사진
lol.jsx                  수업용 원본 (한 파일 버전, 앱에서는 쓰지 않음)
```

## 주소

화면마다 주소가 따로 있어서 링크로 보낼 수 있습니다.

| 주소 | 화면 |
| --- | --- |
| `#/` | 표지 |
| `#/champions` · `#/champions/all` | 챔피언 시작 화면 · 전체 목록 |
| `#/champions/Ahri` | 챔피언 (Data Dragon 영문 id) |
| `#/relations` · `#/relations/map` | 관계도 시작 화면 · 전체 관계도 |
| `#/relations/Ahri` | 한 인물의 관계도 |
| `#/regions` · `#/regions/all` | 지역 시작 화면 · 지역 목록 |
| `#/regions/ionia` | 지역 페이지 |
| `#/timeline` · `#/timeline/map` | 연대기 시작 화면 · 연대기 |
| `#/timeline/icathia` | 연대기의 한 사건 |

영어 화면은 주소에 `?lang=en` 이 붙습니다. (예: `/?lang=en#/champions/Ahri`)

> 연대기 사건이나 관계 설명을 고치면 `src/lol/en/` 의 같은 항목도 고쳐야 영어 화면에 반영됩니다.

## 배포

**https://runeterra-archive.vercel.app/**

Vercel이 GitHub 저장소와 연결되어 있어서, `main` 브랜치에 push하면 자동으로 빌드하고 배포합니다. 다른 브랜치에 push하면 공개 사이트는 그대로 두고 미리보기 주소가 따로 생깁니다.

예전 GitHub Pages 주소(https://tjddnjs0316.github.io/runeterra-archive/)는 자동으로 갱신되지 않습니다. 거기에도 올리려면 `npm run deploy`를 실행합니다.

## 저작권 안내

- 화면 아래의 라이엇 안내문([팬 콘텐츠 정책 · Legal Jibber Jabber](https://www.riotgames.com/en/legal))은 지우지 않습니다.
- 라이엇 정책상 리그 오브 레전드 공식 로고는 쓸 수 없어서, 룬록 로고는 직접 그렸습니다.
- 관계 설명은 나무위키(CC BY-NC-SA 2.0 KR)를 참고했으므로 출처 표시를 유지하고, 광고 등 영리 목적으로 쓰지 않습니다.

> RUNELOG isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.

<div align="center">

<sub>Made with 🪶 by <b>tjddnjs0316</b> · 룬테라의 이야기를 좋아하는 사람을 위해</sub>

</div>
