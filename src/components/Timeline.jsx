import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ERAS, TIMELINE } from '../lol/timeline.js';
import { centeredUrl, iconUrl, sizedImage, splashUrl } from '../lol/api.js';
import { plural, t } from '../lol/i18n.js';
import { regionColor } from '../lol/regionColor.js';
import EventPage from './EventPage.jsx';
import { sortRegions } from './Regions.jsx';
import StartPage from './StartPage.jsx';

// 시대 제목 뒤에 까는 풍경. ERAS 와 같은 순서(오래된 시대부터)이고, 그 시대의 큰 사건이 일어난 지역이다.
const ERA_SCENES = ['mount-targon', 'shurima', 'shadow-isles', 'demacia', 'ionia', 'piltover'];

// 사건 카드의 대표 인물 { 사건id: 챔피언id }
// 같은 얼굴이 되풀이되지 않게, 아직 안 쓴 인물을 고른다. 모두 썼으면 첫 번째 인물을 쓴다.
// 인물이 한 명뿐인 사건은 고를 여지가 없으므로, 인물이 적은 사건부터 정한다.
const LEADS = {};
const used = new Set();
for (const e of [...TIMELINE].sort((a, b) => a.champions.length - b.champions.length)) {
    LEADS[e.id] = e.champions.find(id => !used.has(id)) ?? e.champions[0];
    used.add(LEADS[e.id]);
}

// 사건 카드. 시대마다 첫 카드는 크게(big) 보여준다.
function EventCard({event, big, byId, regionName, onOpen}) {
    const cast = event.champions.map(id => byId[id]).filter(Boolean);
    return (
        <a className={big ? 'event-card big' : 'event-card'} href={`#/timeline/${event.id}`} onClick={onOpen}>
            <span className="event-card-img">
                <img
                    src={centeredUrl(LEADS[event.id])}
                    alt=""
                    loading="lazy"
                    // 가운데 맞춤 그림이 없는 챔피언은 보통 원화로 바꾼다.
                    onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = splashUrl(LEADS[event.id]); }}
                />
            </span>
            <span className="event-card-text">
                <span className="event-card-regions">
                    {event.regions.map(r => <span key={r} style={{color: regionColor(r)}}>{regionName(r)}</span>)}
                </span>
                <strong>{event.title}</strong>
                <span className="event-card-summary">{event.summary}</span>
                <span className="event-card-faces">
                    {cast.slice(0, 6).map(c => <img key={c.id} src={iconUrl(c)} alt={c.name} title={c.name} loading="lazy"/>)}
                    {cast.length > 6 && <span className="muted small">+{cast.length - 6}</span>}
                </span>
            </span>
        </a>
    );
}

/*
    룬테라 연대기
    - eventId 가 없으면 시작 화면, 'map' 이면 연대기, 사건 id 면 그 사건 페이지를 보여준다.
    - 연대기: 시대마다 풍경이 크게 펼쳐지고, 그 아래에 사건이 그림 카드로 놓인다.
    - 위에 붙어 다니는 시간 줄로 시대를 옮겨 다니고, 지역이나 인물을 고르면 그 사건만 남는다.
*/
export default function Timeline({eventId, champions, factions, onOpenChampion, onOpenStory}) {
    const [region, setRegion] = useState('');       // 고른 지역 slug ('' = 전체)
    const [person, setPerson] = useState('');       // 따라갈 인물 id ('' = 전체)
    const [activeEra, setActiveEra] = useState(0);  // 지금 화면에 보이는 시대 번호
    const lineRef = useRef(null);                   // 시간 줄 (좁은 화면에서는 옆으로 넘긴다)
    const scrollRef = useRef(0);                    // 사건을 열기 직전의 스크롤 위치

    const event = TIMELINE.find(e => e.id === eventId);

    const showMap = eventId === 'map';
    const lastEventRef = useRef(null);              // 바로 전에 보던 사건 (연대기나 시작 화면이었으면 undefined)

    // 사건을 열면 맨 위에서 시작하고, 사건에서 연대기로 돌아오면 보던 자리로 돌아간다.
    useLayoutEffect(() => {
        const cameFromEvent = Boolean(lastEventRef.current);
        lastEventRef.current = event;
        window.scrollTo(0, showMap && cameFromEvent ? scrollRef.current : 0);
    }, [eventId]);

    // 스크롤할 때마다, 시간 줄 바로 아래까지 올라온 마지막 시대를 '지금 시대'로 삼는다.
    useEffect(() => {
        if (!showMap) return;
        const update = () => {
            let now = 0;
            ERAS.forEach((_, i) => {
                const top = document.getElementById(`era-${i}`)?.getBoundingClientRect().top;
                if (top < window.innerHeight * 0.4) now = i;
            });
            setActiveEra(now);
        };
        update();
        window.addEventListener('scroll', update, {passive: true});
        return () => window.removeEventListener('scroll', update);
    }, [showMap, region, person]);

    // 좁은 화면에서는 지금 시대의 이름이 보이도록 시간 줄을 옆으로 밀어 준다.
    useEffect(() => {
        const button = lineRef.current?.children[activeEra];
        if (button) lineRef.current.scrollTo({left: button.offsetLeft - 40, behavior: 'smooth'});
    }, [activeEra]);

    if (event) {
        return <EventPage key={event.id} event={event} champions={champions} factions={factions} onOpenChampion={onOpenChampion} onOpenStory={onOpenStory}/>;
    }

    if (!showMap) {
        return (
            <StartPage page="timeline">
                {t(`별이 빚어지던 옛날부터 오늘까지, 룬테라를 바꾼 사건 ${TIMELINE.length}개를 시대 순서로 읽어 보세요.`, `From the forging of the stars to the present day: ${TIMELINE.length} events that shaped Runeterra, in order.`)}
            </StartPage>
        );
    }

    const byId = Object.fromEntries(champions.map(c => [c.id, c]));
    const regionName = slug => factions?.[slug]?.name ?? slug;

    const visible = TIMELINE.filter(e =>
        (region === '' || e.regions.includes(region))
        && (person === '' || e.champions.includes(person)));

    // 인물 목록: 사건에 한 번이라도 나오는 챔피언만, 가나다순 (champions 가 이미 가나다순이다)
    const people = champions
        .map(c => ({c, count: TIMELINE.filter(e => e.champions.includes(c.id)).length}))
        .filter(p => p.count > 0);

    // 지역이나 인물을 고르면 맨 위로 올라가서 처음 사건부터 보여준다.
    const filterBy = (nextRegion, nextPerson) => {
        setRegion(nextRegion);
        setPerson(nextPerson);
        window.scrollTo(0, 0);
    };

    const jumpToEra = i => document.getElementById(`era-${i}`)?.scrollIntoView({behavior: 'smooth', block: 'start'});

    return (
        <div className="timeline-page">
            <div className="timeline-intro">
                <h2>{t('룬테라 연대기', 'Runeterra timeline')}</h2>
                <p>{t('라이엇은 정확한 연도를 거의 밝히지 않아 시대 순서로 정리했고, 같은 시대 안에서는 이어지는 이야기끼리 모았습니다.', 'Riot rarely gives exact years, so events are ordered by era, with connected stories kept together inside each one.')}</p>
            </div>

            <div className="time-bar">
                <div className="time-bar-body">
                    <nav ref={lineRef} className="time-line" aria-label={t('시대로 이동', 'Jump to an era')}>
                        {ERAS.map((era, i) => (
                            <button
                                key={era}
                                className={i === activeEra ? 'active' : ''}
                                aria-current={i === activeEra ? 'true' : undefined}
                                disabled={!visible.some(e => e.era === era)}
                                onClick={() => jumpToEra(i)}
                            >
                                {era}
                            </button>
                        ))}
                    </nav>
                    <div className="time-filter">
                        <select value={region} onChange={e => filterBy(e.target.value, person)} aria-label={t('지역으로 거르기', 'Filter by region')}>
                            <option value="">{t('모든 지역', 'All regions')}</option>
                            {factions && sortRegions(factions).map(f => (
                                <option key={f.slug} value={f.slug}>{f.name} ({TIMELINE.filter(e => e.regions.includes(f.slug)).length})</option>
                            ))}
                        </select>
                        <select value={person} onChange={e => filterBy(region, e.target.value)} aria-label={t('인물 따라가기', 'Follow a character')}>
                            <option value="">{t('인물 따라가기', 'Follow a character')}</option>
                            {people.map(({c, count}) => <option key={c.id} value={c.id}>{c.name} ({count})</option>)}
                        </select>
                    </div>
                </div>
            </div>

            {(region || person) && (
                <p className="time-result">
                    {visible.length === 0
                        ? t('고른 지역과 인물이 함께 나오는 사건이 없어요.', 'No event matches both the region and the character you picked.')
                        : t(`사건 ${visible.length}개를 찾았어요.`, `${plural(visible.length, 'event')} found.`)}
                    <button className="text-btn" onClick={() => filterBy('', '')}>{t('모두 보기', 'Show all')}</button>
                </p>
            )}

            {ERAS.map((era, i) => {
                const events = visible.filter(e => e.era === era);
                if (events.length === 0) return null;
                const scene = factions?.[ERA_SCENES[i]];
                return (
                    <section key={era} id={`era-${i}`} className="era">
                        <div className="era-head">
                            {scene?.image && <img src={sizedImage(scene.image, 1920)} alt="" loading={i === 0 ? 'eager' : 'lazy'} style={{objectPosition: scene.imagePosition}}/>}
                            <div className="era-head-text">
                                <h3>{era}</h3>
                                <p>{t(`사건 ${events.length}개`, plural(events.length, 'event'))}</p>
                            </div>
                        </div>
                        <div className="era-events">
                            {events.map((e, k) => (
                                <EventCard
                                    key={e.id}
                                    event={e}
                                    big={k === 0}
                                    byId={byId}
                                    regionName={regionName}
                                    onOpen={() => { scrollRef.current = window.scrollY; }}
                                />
                            ))}
                        </div>
                    </section>
                );
            })}
        </div>
    );
}
