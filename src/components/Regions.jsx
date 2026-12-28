import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Play } from 'lucide-react';
import { iconUrl, loadFaction, loadStories, sizedImage, universeLink } from '../lol/api.js';
import { lang, plural, t } from '../lol/i18n.js';
import { holdMusic } from '../lol/music.js';
import { regionColor } from '../lol/regionColor.js';
import { useBackToClose } from '../lol/route.js';
import { TIMELINE } from '../lol/timeline.js';
import EventList from './EventList.jsx';
import StartPage from './StartPage.jsx';

// 지역 순서: 이름순, '무소속'은 맨 뒤
export function sortRegions(factions) {
    return Object.values(factions).sort((a, b) => {
        if (a.slug === 'unaffiliated') return 1;
        if (b.slug === 'unaffiliated') return -1;
        return a.name.localeCompare(b.name, lang);
    });
}

// 소설 카드 (지역 페이지와 챔피언 카드에서 같이 쓴다)
export function StoryCard({story, champions, onOpen}) {
    const featured = story.champions
        .map(slug => champions.find(c => c.slug === slug))
        .filter(Boolean);
    return (
        <button className="story-card" onClick={() => onOpen(story)}>
            <div className="story-img" style={{backgroundImage: `url("${sizedImage(story.image, 640)}")`}}/>
            <div className="story-text">
                <strong>{story.title}</strong>
                <p>{story.description}</p>
                <div className="story-meta">
                    <span className="story-champs">
                        {featured.slice(0, 4).map(c => <img key={c.id} src={iconUrl(c)} alt={c.name} title={c.name}/>)}
                    </span>
                </div>
            </div>
        </button>
    );
}

// "챔피언 16명 · 이야기 20편" (소설 목록을 아직 못 받았으면 챔피언 수만)
function countText(champs, stories) {
    const first = t(`챔피언 ${champs}명`, plural(champs, 'champion'));
    return stories === undefined ? first : `${first} · ${t(`이야기 ${stories}편`, plural(stories, 'story', 'stories'))}`;
}

// 지역 목록: 지역 그림 카드
function RegionList({factions, champions, stories, onSelect}) {
    return (
        <div className="region-grid">
            {sortRegions(factions).map(f => (
                <button
                    key={f.slug}
                    className="region-tile"
                    onClick={() => onSelect(f.slug)}
                    style={{'--accent': regionColor(f.slug), backgroundImage: f.image ? `url("${sizedImage(f.image, 1000)}")` : undefined, backgroundPosition: f.imagePosition}}
                >
                    <div className="region-tile-body">
                        <h3>{f.name}</h3>
                        <p>{f.description}</p>
                        <span className="muted small">
                            {countText(champions.filter(c => c.faction === f.slug).length, stories?.filter(s => s.regions.includes(f.slug)).length)}
                        </span>
                    </div>
                </button>
            ))}
        </div>
    );
}

// 지역 영상. 영상을 보는 동안에는 배경 음악을 멈춘다.
const YOUTUBE = 'https://www.youtube-nocookie.com';   // 재생 전에는 쿠키를 남기지 않는 유튜브 주소

function RegionVideo({video}) {
    const frameRef = useRef(null);
    const askTimer = useRef(null);

    // 유튜브 재생기는 'listening' 을 보내 두면, 재생하거나 멈출 때마다 상태를 알려 준다. (주소에 enablejsapi=1 필요)
    function askState() {
        clearInterval(askTimer.current);
        const ask = () => frameRef.current?.contentWindow.postMessage(JSON.stringify({event: 'listening', id: 1, channel: 'widget'}), YOUTUBE);
        ask();
        askTimer.current = setInterval(ask, 500);   // 재생기가 아직 준비 중일 수 있어서, 답이 올 때까지 다시 보낸다
    }

    useEffect(() => {
        function onMessage(e) {
            if (e.origin !== YOUTUBE || e.source !== frameRef.current?.contentWindow) return;
            clearInterval(askTimer.current);
            let data;
            try {
                data = JSON.parse(e.data);
            } catch {
                return;
            }
            const state = data.event === 'onStateChange' ? data.info : data.info?.playerState;
            if (typeof state === 'number') holdMusic(state === 1 || state === 3);   // 1 = 재생 중, 3 = 재생하려고 받는 중
        }
        window.addEventListener('message', onMessage);
        return () => {
            window.removeEventListener('message', onMessage);
            clearInterval(askTimer.current);
            holdMusic(false);
        };
    }, []);

    return (
        <div className="video-frame">
            <iframe
                ref={frameRef}
                onLoad={askState}
                src={`${YOUTUBE}/embed/${video.youtube}?enablejsapi=1`}
                title={video.title}
                loading="lazy"
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
            />
        </div>
    );
}

// 지역 페이지
function RegionPage({faction, champions, stories, onBack, onOpenChampion, onOpenStory}) {
    const [detail, setDetail] = useState(null);   // 유니버스 지역 상세 (무소속은 없음)
    const [showAll, setShowAll] = useState(false);
    const [showEvents, setShowEvents] = useState(false);
    const [photo, setPhoto] = useState(null);     // 크게 보는 풍경 사진
    useBackToClose(photo !== null, () => setPhoto(null));

    useEffect(() => {
        if (faction.slug === 'unaffiliated') return;
        let ignore = false;
        loadFaction(faction.slug)
            .then(d => { if (!ignore) setDetail(d); })
            .catch(() => { if (!ignore) setDetail({failed: true}); });
        return () => { ignore = true; };
    }, [faction.slug]);

    const members = champions.filter(c => c.faction === faction.slug);
    const regionStories = (stories ?? []).filter(s => s.regions.includes(faction.slug));
    const shownStories = showAll ? regionStories : regionStories.slice(0, 6);
    const events = TIMELINE.filter(e => e.regions.includes(faction.slug));
    const overview = detail?.overview?.length ? detail.overview : [faction.description];
    const mainVideo = detail?.videos?.[0];

    return (
        <article className="region-page">
            <div className="region-hero" style={faction.image ? {backgroundImage: `url("${sizedImage(faction.image, 1920)}")`, backgroundPosition: faction.imagePosition} : undefined}>
                <div className="hero-shade"/>
                <button className="btn back-btn" onClick={onBack}><ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true"/>{t('모든 지역', 'All regions')}</button>
                <div className="hero-text">
                    <h2>{faction.name}</h2>
                    <p className="hero-title">{countText(members.length, regionStories.length)}</p>
                </div>
            </div>

            <section className="section">
                <h3 className="section-title">{t('지역 소개', 'About the region')}</h3>
                <div className="section-body">
                    <div className="lore">{overview.map((p, i) => <p key={i}>{p}</p>)}</div>
                    {faction.slug !== 'unaffiliated' && (
                        <a className="link" href={universeLink(`region/${faction.slug}`)} target="_blank" rel="noreferrer">
                            {t(`유니버스에서 ${faction.name} 보기`, `See ${faction.name} on Universe`)}<ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true"/>
                        </a>
                    )}
                </div>
            </section>

            {events.length > 0 && (
                <section className="section">
                    <h3 className="section-title">{t('연대기', 'Timeline')} <span className="n">{events.length}</span></h3>
                    <div className="section-body">
                        <EventList events={showEvents ? events : events.slice(0, 4)} champions={champions} onSelect={onOpenChampion}/>
                        {events.length > 4 && (
                            <button className="btn more-btn" onClick={() => setShowEvents(prev => !prev)}>
                                {showEvents ? t('접기', 'Show less') : t(`사건 ${events.length - 4}개 더 보기`, `Show ${plural(events.length - 4, 'more event', 'more events')}`)}
                            </button>
                        )}
                    </div>
                </section>
            )}

            {mainVideo && (
                <section className="section">
                    <h3 className="section-title">{t('영상', 'Video')}</h3>
                    <div className="section-body">
                        <RegionVideo key={mainVideo.youtube} video={mainVideo}/>
                        <p className="video-caption"><strong>{mainVideo.title}</strong> {mainVideo.description}</p>
                        {detail.videos.slice(1).map(v => (
                            <a key={v.youtube} className="link block-link" href={`https://www.youtube.com/watch?v=${v.youtube}`} target="_blank" rel="noreferrer">
                                <Play size={16} strokeWidth={1.5} aria-hidden="true"/>{v.title}
                            </a>
                        ))}
                    </div>
                </section>
            )}

            <section className="section">
                <h3 className="section-title">{t('이야기', 'Stories')} <span className="n">{regionStories.length}</span></h3>
                <div className="section-body">
                    {!stories && <p className="muted">{t('이야기 목록을 불러오는 중', 'Loading stories')}</p>}
                    {stories && regionStories.length === 0 && <p className="muted">{t('아직 이 지역의 이야기가 없어요.', 'No stories from this region yet.')}</p>}
                    <div className="story-grid">
                        {shownStories.map(s => <StoryCard key={s.slug} story={s} champions={champions} onOpen={onOpenStory}/>)}
                    </div>
                    {regionStories.length > 6 && (
                        <button className="btn more-btn" onClick={() => setShowAll(prev => !prev)}>
                            {showAll ? t('접기', 'Show less') : t(`이야기 ${regionStories.length - 6}편 더 보기`, `Show ${plural(regionStories.length - 6, 'more story', 'more stories')}`)}
                        </button>
                    )}
                </div>
            </section>

            <section className="section">
                <h3 className="section-title">{t('챔피언', 'Champions')} <span className="n">{members.length}</span></h3>
                <div className="section-body">
                    <div className="member-grid">
                        {members.map(c => (
                            <button key={c.id} className="champ" onClick={() => onOpenChampion(c)} title={c.title}>
                                <img src={iconUrl(c)} alt={c.name} loading="lazy"/>
                                <span>{c.name}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {detail?.galleries?.map(g => (
                <section className="section" key={g.title}>
                    <h3 className="section-title">{g.title}</h3>
                    <div className="section-body">
                        <div className="gallery">
                            {g.images.map(img => (
                                <button key={img.src} className="gallery-item" onClick={() => setPhoto(img)}>
                                    <img src={sizedImage(img.src, 720)} alt={img.caption} loading="lazy"/>
                                    {img.caption && <span>{img.caption}</span>}
                                </button>
                            ))}
                        </div>
                    </div>
                </section>
            ))}

            {detail?.comics?.length > 0 && (
                <section className="section">
                    <h3 className="section-title">{t('만화', 'Comics')}</h3>
                    <div className="section-body">
                        {detail.comics.map(c => (
                            <a key={c.url} className="comic-link" href={c.url} target="_blank" rel="noreferrer">
                                <strong>{c.title}</strong>
                                <span className="muted small">{c.description.slice(0, 90)}{c.description.length > 90 ? '…' : ''}</span>
                            </a>
                        ))}
                    </div>
                </section>
            )}

            {detail?.failed && <p className="section muted">{t('지역 상세 정보를 불러오지 못했어요.', 'Could not load the region details.')}</p>}

            {/* 풍경 사진 크게 보기: 아무 데나 누르면 닫힌다. */}
            {photo && (
                <div className="reader-backdrop" onClick={() => setPhoto(null)}>
                    <figure className="photo-view">
                        <img src={sizedImage(photo.src, 1920)} alt={photo.caption}/>
                        {photo.caption && <figcaption>{photo.caption}</figcaption>}
                    </figure>
                </div>
            )}
        </article>
    );
}

/*
    지역 화면
    regionSlug 가 없으면 시작 화면, 'all' 이면 지역 목록, 지역 이름이면 그 지역 페이지를 보여준다. (App 이 regionSlug 를 가지고 있다)
*/
export default function Regions({factions, champions, regionSlug, setRegionSlug, onOpenChampion, onOpenStory}) {
    const [stories, setStories] = useState(null);

    useEffect(() => {
        loadStories().then(setStories).catch(() => setStories([]));
    }, []);

    if (!factions) return <div className="center-msg">{t('지역 정보를 불러오지 못했어요.', 'Could not load the regions.')}</div>;

    const faction = factions[regionSlug];
    if (!faction && regionSlug !== 'all') {
        return (
            <StartPage page="regions">
                {t('빛나는 왕국부터 저주받은 섬까지. 챔피언들이 태어나고 싸운 땅을 둘러보세요.', 'From shining kingdoms to cursed isles. Explore the lands where the champions were born and fought.')}
            </StartPage>
        );
    }
    if (!faction) {
        return (
            <div className="page">
                <div className="page-intro">
                    <h2>{t('룬테라의 지역', 'Regions of Runeterra')}</h2>
                    <p className="muted">{t('지역을 고르면 소개, 영상, 그 지역 챔피언들의 단편 소설을 볼 수 있어요.', 'Pick a region for its history, videos and the short stories of its champions.')}</p>
                </div>
                <RegionList factions={factions} champions={champions} stories={stories} onSelect={setRegionSlug}/>
            </div>
        );
    }
    return (
        <RegionPage
            key={faction.slug}
            faction={faction}
            champions={champions}
            stories={stories}
            onBack={() => setRegionSlug('all')}
            onOpenChampion={onOpenChampion}
            onOpenStory={onOpenStory}
        />
    );
}
