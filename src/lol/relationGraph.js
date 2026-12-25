import RELATIONS from './relations.json';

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
