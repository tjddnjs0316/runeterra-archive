import { RELATIONS } from './relations.js';

/*
    관계도 계산
    relations.json 은 { 가렌: { 럭스: {label:'여동생', desc} } } 처럼 "가렌에게 럭스는 여동생" 방향이다.
    한쪽만 적힌 관계도 많아서, 선으로 이을 때는 방향을 무시하고 둘 중 하나라도 있으면 이어진 것으로 본다.
*/
export const relationOf = (from, to) => RELATIONS[from]?.[to] ?? null;

const neighborMap = {};   // { Garen: Set('Lux', ...), ... }
export const EDGES = [];  // [['Garen', 'Lux'], ...] 한 쌍에 하나씩
for (const a of Object.keys(RELATIONS)) {
    for (const b of Object.keys(RELATIONS[a])) {
        neighborMap[a] ??= new Set();
        neighborMap[b] ??= new Set();
        if (!neighborMap[a].has(b)) EDGES.push([a, b]);
        neighborMap[a].add(b);
        neighborMap[b].add(a);
    }
}
export const neighborsOf = id => [...(neighborMap[id] ?? [])];

/*
    두 인물을 잇는 가장 짧은 길 (너비 우선 탐색, BFS)
    가까운 사람부터 차례로 넓혀 가므로, 처음 도착한 길이 가장 짧은 길이다.
    돌려주는 값: ['Garen', 'Lux', 'Sylas'] / 이어지지 않으면 null
*/
export function findPath(from, to) {
    const cameFrom = {[from]: null};   // 어느 인물을 거쳐서 왔는지
    const queue = [from];
    while (queue.length > 0) {
        const id = queue.shift();
        if (id === to) {
            const path = [];
            for (let p = to; p !== null; p = cameFrom[p]) path.unshift(p);
            return path;
        }
        for (const next of neighborsOf(id)) {
            if (next in cameFrom) continue;
            cameFrom[next] = id;
            queue.push(next);
        }
    }
    return null;
}

// 전체 관계도에서 지역 무리의 가운데 위치 (너비 1280 × 높이 900 기준)
export const MAP_SIZE = {width: 1280, height: 900};
const CLUSTER = {
    freljord: [180, 150], noxus: [430, 260], unaffiliated: [790, 160], ionia: [1110, 180],
    demacia: [150, 425], piltover: [650, 385], 'bandle-city': [900, 405], bilgewater: [1130, 475],
    'mount-targon': [150, 700], shurima: [400, 545], zaun: [650, 590], ixtal: [890, 650],
    void: [420, 785], 'shadow-isles': [1130, 735],
};

// 챔피언마다 자리를 정한다. 해바라기씨처럼 가운데부터 돌아가며 채우면(황금각) 몇 명이든 고르게 놓인다.
export function layoutMap(champions) {
    const pos = {};
    const clusters = [];
    for (const [slug, [cx, cy]] of Object.entries(CLUSTER)) {
        // 관계가 많은 인물이 무리 가운데로 오게 한다.
        const members = champions
            .filter(c => (c.faction ?? 'unaffiliated') === slug)
            .sort((a, b) => neighborsOf(b.id).length - neighborsOf(a.id).length);
        members.forEach((c, i) => {
            const r = 22 * Math.sqrt(i + 0.5);   // 0.5 를 더해야 첫 번째와 두 번째가 겹치지 않는다
            const angle = i * 2.39996;
            pos[c.id] = [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
        });
        if (members.length > 0) clusters.push({slug, x: cx, y: cy - 21 * Math.sqrt(members.length) - 34});
    }
    return {pos, clusters};
}

/*
    이름표 자리 정하기
    얼굴 바로 아래부터 시작해 둘레를 돌며, 밝아진 얼굴·다른 이름표·지역 이름과 겹치지 않는 첫 자리를 고른다.
    글자 크기는 화면이 좁아져도 그대로라서, 지도가 가장 작을 때(960px)를 기준으로 재면 어느 너비에서도 겹치지 않는다.
    people: 이름을 보여줄 챔피언들 (앞사람부터 좋은 자리를 갖는다)
    돌려주는 값: [{id, name, x, y, far}]  far 는 얼굴에서 떨어져 있어 이어 주는 선이 필요하다는 뜻
*/
const UNIT = MAP_SIZE.width / 960;   // 화면 1px 이 지도에서 차지하는 길이
const FACE = 18;                     // 얼굴 반지름
const textWidth = (text, size) => [...text].reduce((sum, ch) => sum + (ch >= '가' ? size : size * 0.6), 0);
const hit = (a, b) => Math.abs(a.x - b.x) < a.w + b.w && Math.abs(a.y - b.y) < a.h + b.h;   // w, h 는 절반 길이

export function placeLabels(people, pos, regions) {
    const taken = [
        ...people.map(c => ({x: pos[c.id][0], y: pos[c.id][1], w: FACE, h: FACE})),
        ...regions.map(r => ({x: r.x, y: r.y, w: textWidth(r.name, 17) * UNIT / 2, h: 13 * UNIT})),
    ];
    return people.map(c => {
        const [px, py] = pos[c.id];
        const w = (textWidth(c.name, 12) + 8) * UNIT / 2;
        const h = 9 * UNIT;
        for (let gap = 1; gap < 200; gap += 6) {
            for (let i = 0; i < 24; i++) {
                // 아래 → 양옆 → 위 순서로 살핀다.
                const angle = Math.PI / 2 + Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI / 12;
                const x = px + Math.cos(angle) * (FACE + w + gap);
                const y = py + Math.sin(angle) * (FACE + h + gap);
                const box = {x, y, w, h};
                const inside = x > w && x < MAP_SIZE.width - w && y > h && y < MAP_SIZE.height - h;
                if (inside && !taken.some(t => hit(box, t))) {
                    taken.push(box);
                    return {id: c.id, name: c.name, x, y, far: gap > 12};
                }
            }
        }
        return {id: c.id, name: c.name, x: px, y: py + FACE + h, far: false};
    });
}
