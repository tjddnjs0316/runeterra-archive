import { useEffect, useMemo, useState } from 'react';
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

// 인물 관계도: 고른 인물을 가운데 두고 관계 인물을 둘러 놓는다. 누르면 그 인물이 가운데로 온다.
function Focus({center, byId}) {
    const [hover, setHover] = useState(null);
    const others = neighborsOf(center.id).map(id => byId[id]).filter(Boolean)
        // 같은 지역끼리 붙여 놓아야 무리가 보인다.
        .sort((a, b) => (a.faction ?? '').localeCompare(b.faction ?? '') || a.name.localeCompare(b.name));

    // 타원 위에 고르게 놓는다. (가로·세로 0~100)
    const spots = others.map((c, i) => {
        const angle = -Math.PI / 2 + i / others.length * Math.PI * 2;
        return [50 + 41 * Math.cos(angle), 50 + 38 * Math.sin(angle)];
    });

    return (
        <div className="focus">
            <div className="focus-stage">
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
        </div>
    );
}

/*
    관계도 화면
      #/relations        시작 화면
      #/relations/map    전체 관계도 + 두 인물 잇기
      #/relations/Ahri   그 인물의 관계도
*/
export default function Relations({centerId, champions, factions}) {
    const [trail, setTrail] = useState([]);   // 지금까지 가운데에 놓았던 인물들 (따라온 길)
    const byId = useMemo(() => Object.fromEntries(champions.map(c => [c.id, c])), [champions]);
    const center = byId[centerId];

    // 이미 지나온 인물로 돌아가면 그 뒤의 길은 지운다.
    useEffect(() => {
        if (!center) return;
        setTrail(prev => prev.includes(center.id) ? prev.slice(0, prev.indexOf(center.id) + 1) : [...prev, center.id]);
    }, [center]);

    if (center) {
        return (
            <div className="page">
                <div className="focus-head">
                    <a className="btn" href="#/relations/map"><ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true"/>{t('전체 관계도', 'Full map')}</a>
                    <h2>{center.name}</h2>
                    <span className="region-link">{factions?.[center.faction]?.name}</span>
                    <a className="btn btn-primary" href={`#/champions/${center.id}`}>{t('이야기 읽기', 'Read the story')}</a>
                </div>
                {trail.length > 1 && (
                    <nav className="trail" aria-label={t('따라온 길', 'Path so far')}>
                        {trail.map(id => (
                            <a key={id} href={`#/relations/${id}`} aria-current={id === center.id ? 'page' : undefined}>
                                <img src={iconUrl(byId[id])} alt=""/>{byId[id].name}
                            </a>
                        ))}
                    </nav>
                )}
                <Focus key={center.id} center={center} byId={byId}/>
                <RelationCredit/>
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
