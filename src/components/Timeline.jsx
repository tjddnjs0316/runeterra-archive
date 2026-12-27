import { useLayoutEffect, useRef, useState } from 'react';
import { ERAS, TIMELINE } from '../lol/timeline.js';
import { iconUrl } from '../lol/api.js';
import { plural, t } from '../lol/i18n.js';
import { LANES, LANE_WIDTH, laneX } from '../lol/lanes.js';
import { regionColor } from '../lol/regionColor.js';
import EventPage from './EventPage.jsx';
import TimelineIntro from './TimelineIntro.jsx';

/*
    룬테라 연대기
    - eventId 가 없으면 시작 화면, 'map' 이나 'era-번호' 면 연대기 지도, 사건 id 면 그 사건 페이지를 보여준다.
    - 지도: 지역마다 세로줄이 하나씩 있고, 사건은 관련된 지역 줄 위에 점으로 찍힌다. 여러 지역이 얽히면 가로선으로 잇는다.
    - 지역 이름을 누르면 그 지역 사건만, 인물을 고르면 그 인물이 겪은 사건만 남는다.
*/
export default function Timeline({eventId, champions, factions, onOpenChampion, onOpenStory}) {
    const [selected, setSelected] = useState([]);   // 고른 지역 slug 들 ([] = 전체)
    const [person, setPerson] = useState('');       // 따라갈 인물 id ('' = 전체)
    const scrollRef = useRef(0);                    // 사건을 열기 직전의 지도 스크롤 위치

    const event = TIMELINE.find(e => e.id === eventId);

    const showMap = eventId === 'map' || /^era-\d$/.test(eventId ?? '');
    const lastEventRef = useRef(null);              // 바로 전에 보던 사건 (지도나 시작 화면이었으면 undefined)

    // 사건을 열면 맨 위에서 시작하고, 사건에서 지도로 돌아오면 보던 자리로 돌아간다.
    // 시작 화면에서 시대를 골라 왔으면 그 시대가 보이는 곳으로 간다.
    useLayoutEffect(() => {
        const cameFromEvent = Boolean(lastEventRef.current);
        lastEventRef.current = event;
        window.scrollTo(0, showMap && cameFromEvent ? scrollRef.current : 0);
        if (showMap && !cameFromEvent) document.getElementById(eventId)?.scrollIntoView();
        // 시작 화면으로 나오면 거르기를 풀어서, 어느 시대를 골라도 사건이 보이게 한다.
        if (!showMap && !event) {
            setSelected([]);
            setPerson('');
        }
    }, [eventId]);

    if (event) {
        return <EventPage key={event.id} event={event} champions={champions} factions={factions} onOpenChampion={onOpenChampion} onOpenStory={onOpenStory}/>;
    }

    if (!showMap) return <TimelineIntro/>;

    const byId = Object.fromEntries(champions.map(c => [c.id, c]));
    const regionName = slug => factions?.[slug]?.name ?? slug;

    // 지역 버튼: 누르면 넣고, 다시 누르면 뺀다.
    const toggleRegion = slug =>
        setSelected(prev => prev.includes(slug) ? prev.filter(s => s !== slug) : [...prev, slug]);

    const visible = TIMELINE.filter(e =>
        (selected.length === 0 || e.regions.some(r => selected.includes(r)))
        && (person === '' || e.champions.includes(person)));

    // 인물 목록: 사건에 한 번이라도 나오는 챔피언만, 가나다순 (champions 가 이미 가나다순이다)
    const people = champions
        .map(c => ({c, count: TIMELINE.filter(e => e.champions.includes(c.id)).length}))
        .filter(p => p.count > 0);

    const isOn = slug => selected.length === 0 || selected.includes(slug);

    // 세로줄 14개는 배경 그라데이션 하나로 그린다. (줄마다 태그를 만들면 사건 수 × 14 개가 필요하다)
    const laneLines = LANES.map(slug => {
        const x = laneX(slug);
        const color = `color-mix(in srgb, ${regionColor(slug)} ${isOn(slug) ? 45 : 10}%, transparent)`;
        return `transparent ${x - 1}px, ${color} ${x - 1}px, ${color} ${x + 1}px, transparent ${x + 1}px`;
    }).join(', ');

    const jumpToEra = i => document.getElementById(`era-${i}`)?.scrollIntoView({behavior: 'smooth', block: 'start'});

    return (
        <div className="page timeline-page" style={{'--lane': `${LANE_WIDTH}px`, '--lanes': LANES.length}}>
            <div className="page-intro">
                <h2>{t('룬테라 연대기', 'Runeterra timeline')}</h2>
                <p><span className="wide-only">{t('세로줄은 지역, 점은 사건입니다. 여러 지역이 얽힌 사건은 줄 사이가 이어집니다. ', 'Each vertical line is a region and each dot an event. A bar joins the regions an event touched. ')}</span>{t('라이엇은 정확한 연도를 거의 밝히지 않아 시대 순서로 정리했고, 같은 시대 안에서는 이어지는 이야기끼리 모았습니다.', 'Riot rarely gives exact years, so events are ordered by era, with connected stories kept together inside each one.')}</p>
            </div>

            <div className="map-head">
                <div className="lane-names" role="group" aria-label={t('지역으로 거르기', 'Filter by region')}>
                    {LANES.map(slug => (
                        <button
                            key={slug}
                            style={{'--accent': regionColor(slug)}}
                            className={isOn(slug) ? '' : 'off'}
                            aria-pressed={selected.includes(slug)}
                            onClick={() => toggleRegion(slug)}
                        >
                            {regionName(slug)}
                        </button>
                    ))}
                </div>
                <div className="map-tools">
                    <div className="map-filter">
                        <select value={person} onChange={e => setPerson(e.target.value)} aria-label={t('인물 따라가기', 'Follow a character')}>
                            <option value="">{t('인물 따라가기', 'Follow a character')}</option>
                            {people.map(({c, count}) => <option key={c.id} value={c.id}>{c.name} ({count})</option>)}
                        </select>
                        <span className="muted small">{t(`사건 ${visible.length}개`, plural(visible.length, 'event'))}</span>
                        {(selected.length > 0 || person) && (
                            <button className="text-btn" onClick={() => { setSelected([]); setPerson(''); }}>{t('모두 보기', 'Show all')}</button>
                        )}
                    </div>
                    <nav className="era-nav" aria-label={t('시대로 이동', 'Jump to an era')}>
                        {ERAS.map((era, i) => (
                            <button key={era} className="text-btn" disabled={!visible.some(e => e.era === era)} onClick={() => jumpToEra(i)}>{era}</button>
                        ))}
                    </nav>
                </div>
            </div>

            {visible.length === 0 && (
                <p className="muted map-empty">{t('고른 지역과 인물이 함께 나오는 사건이 없어요.', 'No event matches both the regions and the character you picked.')}</p>
            )}

            <div className="map" style={{'--lane-lines': `linear-gradient(90deg, ${laneLines})`}}>
                {ERAS.map((era, i) => {
                    const events = visible.filter(e => e.era === era);
                    if (events.length === 0) return null;
                    return (
                        <section key={era} id={`era-${i}`} className="era">
                            <h3 className="era-title">{era}</h3>
                            {events.map(e => {
                                const xs = e.regions.map(laneX);
                                const left = Math.min(...xs);
                                return (
                                    <a
                                        key={e.id}
                                        className="map-row"
                                        href={`#/timeline/${e.id}`}
                                        style={{'--accent': regionColor(e.regions[0])}}
                                        onClick={() => { scrollRef.current = window.scrollY; }}
                                    >
                                        <span className="map-track" aria-hidden="true">
                                            {xs.length > 1 && <i className="map-link" style={{left, width: Math.max(...xs) - left}}/>}
                                            {e.regions.map(r => <i key={r} className="map-dot" style={{left: laneX(r), '--accent': regionColor(r)}}/>)}
                                        </span>
                                        <span className="map-text">
                                            <strong>{e.title}</strong>
                                            <span className="map-regions">
                                                {e.regions.map(r => <span key={r} style={{color: regionColor(r)}}>{regionName(r)}</span>)}
                                            </span>
                                            <span className="map-summary">{e.summary}</span>
                                        </span>
                                        <span className="map-faces">
                                            {e.champions.slice(0, 6).map(id => byId[id] && <img key={id} src={iconUrl(byId[id])} alt={byId[id].name} title={byId[id].name} loading="lazy"/>)}
                                            {e.champions.length > 6 && <span className="muted small">+{e.champions.length - 6}</span>}
                                        </span>
                                    </a>
                                );
                            })}
                        </section>
                    );
                })}
            </div>
        </div>
    );
}
