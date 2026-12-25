/*
    연대기 지도의 지역 줄 순서 (왼쪽 → 오른쪽)
    가나다순이 아니라, 자주 얽히는 지역끼리 가까이 놓아 사건을 잇는 가로선이 짧아지게 했다.
*/
export const LANES = [
    'freljord', 'demacia', 'noxus', 'ionia', 'piltover', 'zaun', 'bilgewater',
    'shadow-isles', 'unaffiliated', 'shurima', 'void', 'ixtal', 'mount-targon', 'bandle-city',
];
export const LANE_WIDTH = 24;   // 줄 하나의 너비(px). styles.css 의 --lane 과 같아야 한다.
export const laneX = slug => LANES.indexOf(slug) * LANE_WIDTH + LANE_WIDTH / 2;
