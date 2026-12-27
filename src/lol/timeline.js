import { UNIVERSE_IMAGES, sizedImage } from './api.js';
import { lang } from './i18n.js';
import KO from './events.json';
import SCENES from './eventScenes.json';

/*
    룬테라 연대기
    라이엇은 정확한 연도를 거의 밝히지 않아서, 공식 이야기에 나오는 "몇 년 전" 표현을 기준으로 시대 단위로 나눴다.

    events.json : 사건 목록. 위에서부터 시대순이고, 같은 시대 안에서는 이어지는 이야기끼리 모았다.
      - regions   : 관련 지역 slug
      - champions : 관련 챔피언 Data Dragon id
      - roles     : 인물마다 이 사건에서 한 일
      - links     : 이 사건이 원인이 되어 이어진 사건 id (항상 뒤에 나오는 사건)
    eventDetails.json : 사건 본문(text)과, 근거로 삼은 공식 챔피언 이야기(sources)
    eventScenes.json : 사건마다 하나씩 짝지은 장면 그림. (아래 sceneUrl 참고)
    en/ 폴더에 같은 내용의 영어판이 있다. 사건을 고치면 영어판도 같이 고친다.
    모두 라이엇 유니버스의 챔피언 이야기를 읽고 직접 요약한 글이다. 새로 쓸 때도 공식 이야기에 있는 내용만 쓴다.
*/
const ERA_EN = {
    '아득한 옛날': 'The distant past', '수천 년 전': 'Thousands of years ago', '약 천 년 전': 'About a thousand years ago',
    '수백 년 전': 'Centuries ago', '수십 년 전': 'Decades ago', '최근': 'Recent years',
};
export const ERAS = lang === 'en' ? Object.values(ERA_EN) : Object.keys(ERA_EN);

// 영어일 때만 영어 파일을 더 받아서 제목·요약·한 일을 덮어쓴다. { 사건id: { title, summary, roles } }
const EN = lang === 'en' ? (await import('./en/events.json')).default : null;
export const TIMELINE = EN ? KO.map(e => ({...e, ...EN[e.id], era: ERA_EN[e.era]})) : KO;

/*
    사건의 장면 그림 주소 (챔피언 얼굴 대신 그 사건의 장소나 장면을 보여준다)
    - 유니버스 그림: 이미지 서버 주소의 뒷부분만 적어 두었다. 필요한 너비로 줄여서 받는다.
    - 빈 글자(''): 카드 게임 「레전드 오브 룬테라」 그림. 원본이 커서 public/events 폴더에 줄여 담았다. (small 은 작은 카드용)
*/
export function sceneUrl(id, width) {
    if (SCENES[id]) return sizedImage(`${UNIVERSE_IMAGES}/${SCENES[id]}?accountingTag=LoL`, width);
    return `./events/${width <= 800 ? 'small/' : ''}${id}.webp`;
}

// 본문은 글이 길어서 사건 페이지를 처음 열 때 따로 내려받는다.
let detailsPromise = null;
export function loadEventDetails() {
    detailsPromise ??= (lang === 'en' ? import('./en/eventDetails.json') : import('./eventDetails.json')).then(m => m.default);
    return detailsPromise;
}
