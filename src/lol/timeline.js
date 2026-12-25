import EVENTS from './events.json';

/*
    룬테라 연대기
    라이엇은 정확한 연도를 거의 밝히지 않아서, 공식 이야기에 나오는 "몇 년 전" 표현을 기준으로 시대 단위로 나눴다.

    events.json : 사건 목록. 위에서부터 시대순이고, 같은 시대 안에서는 이어지는 이야기끼리 모았다.
      - regions   : 관련 지역 slug
      - champions : 관련 챔피언 Data Dragon id (앞의 3명은 사건 페이지 큰 그림에 나온다)
      - roles     : 인물마다 이 사건에서 한 일
      - links     : 이 사건이 원인이 되어 이어진 사건 id (항상 뒤에 나오는 사건)
    eventDetails.json : 사건 본문(text)과, 근거로 삼은 공식 챔피언 이야기(sources)
    모두 라이엇 유니버스의 챔피언 이야기를 읽고 직접 요약한 글이다. 새로 쓸 때도 공식 이야기에 있는 내용만 쓴다.
*/
export const ERAS = ['아득한 옛날', '수천 년 전', '약 천 년 전', '수백 년 전', '수십 년 전', '최근'];

export const TIMELINE = EVENTS;

// 본문은 글이 길어서 사건 페이지를 처음 열 때 따로 내려받는다.
let detailsPromise = null;
export function loadEventDetails() {
    detailsPromise ??= import('./eventDetails.json').then(m => m.default);
    return detailsPromise;
}
