import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Shuffle } from 'lucide-react';
import { centeredUrl, iconUrl } from '../lol/api.js';
import { regionColor } from '../lol/regionColor.js';
import { plural, t } from '../lol/i18n.js';
import { EDGES, MAP_SIZE, findPath, layoutMap, neighborsOf, placeLabels, relationOf } from '../lol/relationGraph.js';
import RelationCredit from './RelationCredit.jsx';
import StartPage from './StartPage.jsx';

// "가렌에게 럭스 / 여동생 / 설명" 한 덩어리. 한쪽 방향만 적힌 관계는 있는 쪽만 나온다.
function RelationText({a, b}) {
    return [[a, b], [b, a]].map(([from, to]) => {
        const r = relationOf(from.id, to.id);
        return r && (
            <span key={from.id} className="rel-text">
                <span className="muted small">{t(`${from.name}에게 ${to.name}`, `${to.name} to ${from.name}:`)}</span>
                <b>{r.label}</b>
                <span>{r.desc}</span>
            </span>
        );
    });
}

// 두 인물 잇기: 몇 다리 건너 이어지는지 찾아 준다.
function PathFinder({champions, byId}) {
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const people = champions.filter(c => neighborsOf(c.id).length > 0);
    const path = from && to && from !== to ? findPath(from, to) : null;

    // 이어진 두 사람이 나올 때까지 무작위로 뽑는다.
    function pickRandom() {
        const pick = () => people[Math.floor(Math.random() * people.length)].id;
        let a, b;
        do { a = pick(); b = pick(); } while (a === b || !findPath(a, b));
        setFrom(a);
        setTo(b);
    }

    const select = (value, set, label) => (
        <select value={value} onChange={e => set(e.target.value)} aria-label={label}>
            <option value="">{label}</option>
            {people.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
    );

    return (
        <section className="path">
            <div className="path-form">
                <h3>{t('두 인물 잇기', 'Connect two characters')}</h3>
                {select(from, setFrom, t('첫 번째 인물', 'First character'))}
                {select(to, setTo, t('두 번째 인물', 'Second character'))}
                <button className="btn" onClick={pickRandom}><Shuffle size={16} strokeWidth={1.5} aria-hidden="true"/>{t('아무나 잇기', 'Surprise me')}</button>
            </div>
            {from && from === to && <p className="muted">{t('서로 다른 두 인물을 골라 주세요.', 'Pick two different characters.')}</p>}
            {from && to && from !== to && !path && <p className="muted">{t('두 인물을 잇는 관계가 아직 없어요.', 'No known relations link these two yet.')}</p>}
            {path && (
                <div aria-live="polite">
                    <p className="path-count">
                        {path.length === 2
                            ? t('바로 아는 사이입니다.', 'They are directly connected.')
                            : t(`${path.length - 2}명을 거쳐 이어집니다.`, `Connected through ${plural(path.length - 2, 'other person', 'other people')}.`)}
                    </p>
                    <ol className="path-steps">
                        {path.map((id, i) => (
                            <li key={id}>
                                {i > 0 && <div className="path-link"><RelationText a={byId[path[i - 1]]} b={byId[id]}/></div>}
                                <a href={`#/relations/${id}`} style={{'--accent': regionColor(byId[id].faction)}}>
                                    <img src={iconUrl(byId[id])} alt=""/><strong>{byId[id].name}</strong>
                                </a>
                            </li>
                        ))}
                    </ol>
                </div>
            )}
        </section>
    );
}

// 전체 관계도: 지역별로 모인 얼굴 + 관계 선. 얼굴에 마우스를 올리면 그 인물의 관계만 밝아진다.
function Overview({champions, byId, factions}) {
    const [hover, setHover] = useState(null);
    const {pos, clusters} = useMemo(() => layoutMap(champions), [champions]);
    const near = hover ? new Set([hover, ...neighborsOf(hover)]) : null;
    const labels = useMemo(() => {
        if (!hover) return [];
        const people = [hover, ...neighborsOf(hover)].filter(id => pos[id]).map(id => byId[id]);
        return placeLabels(people, pos, clusters.map(c => ({x: c.x, y: c.y, name: factions?.[c.slug]?.name ?? ''})));
    }, [hover, pos, clusters, byId, factions]);
    const pct = ([x, y]) => ({left: `${x / MAP_SIZE.width * 100}%`, top: `${y / MAP_SIZE.height * 100}%`});

    return (
        <div className="rel-scroll">
            <div className={hover ? 'rel-map hovering' : 'rel-map'} onMouseLeave={() => setHover(null)}>
                <svg viewBox={`0 0 ${MAP_SIZE.width} ${MAP_SIZE.height}`} aria-hidden="true">
                    {EDGES.map(([a, b]) => {
                        if (!pos[a] || !pos[b]) return null;
                        const on = hover === a || hover === b;
                        const other = byId[hover === a ? b : a];
                        // 선을 지도 한가운데 쪽으로 살짝 휘어, 겹친 선을 구분하기 쉽게 한다.
                        const mx = (pos[a][0] + pos[b][0]) / 2 * 0.88 + MAP_SIZE.width / 2 * 0.12;
                        const my = (pos[a][1] + pos[b][1]) / 2 * 0.88 + MAP_SIZE.height / 2 * 0.12;
                        return (
                            <path
                                key={`${a}-${b}`}
                                className={on ? 'on' : ''}
                                d={`M${pos[a]} Q${mx},${my} ${pos[b]}`}
                                style={on ? {stroke: regionColor(other.faction)} : undefined}
                            />
                        );
                    })}
                    {/* 자리가 없어 멀리 놓인 이름표는 점선으로 얼굴과 이어 준다. */}
                    {labels.filter(l => l.far).map(l => (
                        <line key={l.id} x1={pos[l.id][0]} y1={pos[l.id][1]} x2={l.x} y2={l.y}/>
                    ))}
                </svg>
                {clusters.map(c => (
                    <span key={c.slug} className="rel-region" style={{...pct([c.x, c.y]), color: regionColor(c.slug)}}>{factions?.[c.slug]?.name}</span>
                ))}
                {champions.map(c => pos[c.id] && (
                    <a
                        key={c.id}
                        className={near?.has(c.id) ? 'rel-node near' : 'rel-node'}
                        href={`#/relations/${c.id}`}
                        style={{...pct(pos[c.id]), '--accent': regionColor(c.faction)}}
                        onMouseEnter={() => setHover(c.id)}
                        onFocus={() => setHover(c.id)}
                        onBlur={() => setHover(null)}
                        aria-label={t(`${c.name}, 관계 ${neighborsOf(c.id).length}명`, `${c.name}, ${plural(neighborsOf(c.id).length, 'relation')}`)}
                    >
                        <img src={iconUrl(c)} alt=""/>
                    </a>
                ))}
                {labels.map(l => <span key={l.id} className="rel-label" style={pct([l.x, l.y])} aria-hidden="true">{l.name}</span>)}
            </div>
        </div>
    );
}

// 타원 둘레에 count 명을 같은 간격으로 세운다. ratio = 가로 / 세로. 돌려주는 값은 [가로 %, 세로 %] 목록.
// 각도만 똑같이 나누면 납작한 타원에서는 양옆 얼굴끼리 붙어 버려서, 둘레를 잘게 나눠 걸은 거리로 자리를 정한다.
function placeAround(count, ratio) {
    const STEPS = 720;
    const at = i => -Math.PI / 2 + i / STEPS * Math.PI * 2;   // 맨 위에서 시작해 시계 방향
    const walked = [0];                                       // walked[i] = i번째 조각까지 걸은 거리
    for (let i = 1; i <= STEPS; i++) {
        const dx = ratio * (Math.cos(at(i)) - Math.cos(at(i - 1)));
        const dy = Math.sin(at(i)) - Math.sin(at(i - 1));
        walked.push(walked[i - 1] + Math.hypot(dx, dy));
    }
    return Array.from({length: count}, (_, k) => {
        const angle = at(walked.findIndex(d => d >= k / count * walked[STEPS]));
        return [50 + 50 * Math.cos(angle), 50 + 50 * Math.sin(angle)];
    });
}

// 인물 관계도: 고른 인물을 가운데 두고 관계 인물을 둘러 놓는다. 누르면 그 인물이 가운데로 온다.
// 넓은 화면에서는 왼쪽 그림이 고정되고 오른쪽 칸(.focus-side)만 스크롤된다. footer 는 그 칸의 맨 아래에 놓을 내용이다.
function Focus({center, byId, footer}) {
    const [hover, setHover] = useState(null);
    const others = neighborsOf(center.id).map(id => byId[id]).filter(Boolean)
        // 같은 지역끼리 붙여 놓아야 무리가 보인다.
        .sort((a, b) => (a.faction ?? '').localeCompare(b.faction ?? '') || a.name.localeCompare(b.name));

    // 창 크기가 바뀌면 그림의 가로세로 비율을 다시 재서 얼굴 간격을 맞춘다.
    const ringRef = useRef(null);
    const [ratio, setRatio] = useState(1.5);
    useLayoutEffect(() => {
        const measure = () => {
            const {offsetWidth, offsetHeight} = ringRef.current;
            if (offsetHeight > 0) setRatio(offsetWidth / offsetHeight);   // 휴대폰에서는 그림이 숨겨져 있어 0 이다
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(ringRef.current);
        return () => observer.disconnect();
    }, []);
    const spots = useMemo(() => placeAround(others.length, ratio), [others.length, ratio]);

    return (
        <div className="focus">
            <div className="focus-stage">
                <div className="focus-ring" ref={ringRef}>
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                        {/* 관계 인물끼리도 아는 사이면 가는 선으로 잇는다. */}
                        {others.flatMap((a, i) => others.slice(i + 1).map((b, k) => {
                            const j = i + 1 + k;
                            return neighborsOf(a.id).includes(b.id)
                                && <line key={`${a.id}-${b.id}`} className="side" x1={spots[i][0]} y1={spots[i][1]} x2={spots[j][0]} y2={spots[j][1]}/>;
                        }))}
                        {others.map((c, i) => (
                            <line
                                key={c.id}
                                className={hover && hover !== c.id ? 'main dim' : 'main'}
                                x1="50" y1="50" x2={spots[i][0]} y2={spots[i][1]}
                                style={{stroke: regionColor(c.faction)}}
                            />
                        ))}
                    </svg>
                    <div className="focus-center"><img src={centeredUrl(center.id)} alt="" onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = iconUrl(center); }}/></div>
                    {others.map((c, i) => {
                        const label = (relationOf(center.id, c.id) ?? relationOf(c.id, center.id)).label;
                        return (
                            <a
                                key={c.id}
                                className={hover && hover !== c.id ? 'focus-node dim' : 'focus-node'}
                                href={`#/relations/${c.id}`}
                                style={{left: `${spots[i][0]}%`, top: `${spots[i][1]}%`, '--accent': regionColor(c.faction)}}
                                onMouseEnter={() => setHover(c.id)}
                                onMouseLeave={() => setHover(null)}
                            >
                                <img src={iconUrl(c)} alt=""/>
                                <strong>{c.name}</strong>
                                {/* 이 인물이 가운데 인물에게 어떤 사이인지. 반대 방향만 적혀 있으면 오해가 없게 화살표 없이 목록에서만 보여준다. */}
                                {relationOf(center.id, c.id) && <span>{label}</span>}
                            </a>
                        );
                    })}
                </div>
            </div>
            <div className="focus-side">
                <div className="focus-list">
                    {others.length === 0 && <p className="muted">{t('아직 정리된 관계가 없어요.', 'No relations recorded yet.')}</p>}
                    {others.map(c => (
                        <a
                            key={c.id}
                            className={hover === c.id ? 'on' : ''}
                            href={`#/relations/${c.id}`}
                            style={{'--accent': regionColor(c.faction)}}
                            onMouseEnter={() => setHover(c.id)}
                            onMouseLeave={() => setHover(null)}
                        >
                            <img src={iconUrl(c)} alt="" loading="lazy"/>
                            <span><strong>{c.name}</strong><RelationText a={center} b={c}/></span>
                        </a>
                    ))}
                </div>
                <RelationCredit/>
                {footer}
            </div>
        </div>
    );
}

/*
    관계도 화면
      #/relations        시작 화면
      #/relations/map    전체 관계도 + 두 인물 잇기
      #/relations/Ahri   그 인물의 관계도
*/
export default function Relations({centerId, champions, factions, footer}) {
    const [trail, setTrail] = useState([]);   // 지금까지 가운데에 놓았던 인물들 (따라온 길)
    const byId = useMemo(() => Object.fromEntries(champions.map(c => [c.id, c])), [champions]);
    const center = byId[centerId];
    const trailRef = useRef(null);

    // 이미 지나온 인물로 돌아가면 그 뒤의 길은 지운다.
    useEffect(() => {
        if (!center) return;
        setTrail(prev => prev.includes(center.id) ? prev.slice(0, prev.indexOf(center.id) + 1) : [...prev, center.id]);
    }, [center]);

    // 따라온 길이 길어져 한 줄에 다 안 들어가면, 지금 보는 인물(맨 끝)이 보이게 밀어 둔다.
    useEffect(() => {
        const box = trailRef.current;
        if (!box) return;
        const observer = new ResizeObserver(() => { box.scrollLeft = box.scrollWidth; });   // 처음 한 번, 그리고 칸의 너비가 바뀔 때마다
        observer.observe(box);
        return () => observer.disconnect();
    }, [trail]);

    if (center) {
        return (
            <div className="page focus-page">
                <div className="focus-head">
                    <a className="btn" href="#/relations/map"><ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true"/>{t('전체 관계도', 'Full map')}</a>
                    <h2>{center.name}</h2>
                    <span className="region-link">{factions?.[center.faction]?.name}</span>
                    {trail.length > 1 && (
                        <nav className="trail" ref={trailRef} aria-label={t('따라온 길', 'Path so far')}>
                            {trail.map(id => (
                                <a key={id} href={`#/relations/${id}`} aria-current={id === center.id ? 'page' : undefined}>
                                    <img src={iconUrl(byId[id])} alt=""/>{byId[id].name}
                                </a>
                            ))}
                        </nav>
                    )}
                    <a className="btn btn-primary" href={`#/champions/${center.id}`}>{t('이야기 읽기', 'Read the story')}</a>
                </div>
                <Focus key={center.id} center={center} byId={byId} footer={footer}/>
            </div>
        );
    }

    if (centerId !== 'map') {
        return (
            <StartPage page="relations">
                {t(`가족과 연인, 스승과 원수까지. 챔피언들 사이에 얽힌 관계 ${EDGES.length}개를 따라가 보세요.`, `Family, lovers, mentors and sworn enemies. Follow the ${EDGES.length} relations that tie the champions together.`)}
            </StartPage>
        );
    }

    return (
        <div className="page">
            <div className="page-intro">
                <h2>{t('인물 관계도', 'Relation map')}</h2>
                <p>{t('얼굴을 누르면 그 인물을 중심으로 관계가 펼쳐집니다. 관계가 많은 인물일수록 지역의 가운데에 있습니다.', 'Select a face to see that character’s relations. The best connected characters sit at the center of their region.')}</p>
            </div>
            <PathFinder champions={champions} byId={byId}/>
            <Overview champions={champions} byId={byId} factions={factions}/>
            <RelationCredit/>
        </div>
    );
}
