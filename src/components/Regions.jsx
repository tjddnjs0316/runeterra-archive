import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Play } from 'lucide-react';
import { iconUrl, loadFaction, loadStories, sizedImage } from '../lol/api.js';
import { regionColor } from '../lol/regionColor.js';
import { REGION_MUSIC } from '../lol/regionMusic.js';
import { TIMELINE } from '../lol/timeline.js';
import EventList from './EventList.jsx';
import MusicPlayer from './MusicPlayer.jsx';

// 지역 순서: 가나다순, '무소속'은 맨 뒤
export function sortRegions(factions) {
    return Object.values(factions).sort((a, b) => {
        if (a.slug === 'unaffiliated') return 1;
        if (b.slug === 'unaffiliated') return -1;
        return a.name.localeCompare(b.name, 'ko');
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
                    <span className="muted small">{story.minutes}분 · {story.date.slice(0, 4)}</span>
                </div>
            </div>
        </button>
    );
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
                    style={{'--accent': regionColor(f.slug), backgroundImage: f.image ? `url("${sizedImage(f.image, 1000)}")` : undefined}}
                >
                    <div className="region-tile-body">
                        <h3>{f.name}</h3>
                        <p>{f.description}</p>
                        <span className="muted small">
                            챔피언 {champions.filter(c => c.faction === f.slug).length}명
                            {stories && ` · 이야기 ${stories.filter(s => s.regions.includes(f.slug)).length}편`}
                        </span>
                    </div>
                </button>
            ))}
        </div>
    );
}

// 지역 페이지
function RegionPage({faction, champions, stories, onBack, onOpenChampion, onOpenStory, soundOn, storyOpen}) {
    const [detail, setDetail] = useState(null);   // 유니버스 지역 상세 (무소속은 없음)
    const [showAll, setShowAll] = useState(false);
    const [showEvents, setShowEvents] = useState(false);
    const [photo, setPhoto] = useState(null);     // 크게 보는 풍경 사진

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
            <div className="region-hero" style={faction.image ? {backgroundImage: `url("${sizedImage(faction.image, 1920)}")`} : undefined}>
                {/* 지역 대표 영상(webm)이 있으면 소리 없이 반복 재생한다. 영상이 안 되면 뒤의 배경 그림이 보인다. */}
                {detail?.video && <video src={detail.video} autoPlay muted loop playsInline/>}
                <div className="hero-shade"/>
                <button className="btn back-btn" onClick={onBack}><ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true"/>모든 지역</button>
                <div className="hero-text">
                    <h2>{faction.name}</h2>
                    <p className="hero-title">챔피언 {members.length}명 · 이야기 {regionStories.length}편</p>
                </div>
            </div>

            <section className="section">
                <h3 className="section-title">지역 소개</h3>
                <div className="section-body">
                    <div className="lore">{overview.map((p, i) => <p key={i}>{p}</p>)}</div>
                    {faction.slug !== 'unaffiliated' && (
                        <a className="link" href={`https://universe.leagueoflegends.com/ko_KR/region/${faction.slug}/`} target="_blank" rel="noreferrer">
                            유니버스에서 {faction.name} 보기<ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true"/>
                        </a>
                    )}
                </div>
            </section>

            {events.length > 0 && (
                <section className="section">
                    <h3 className="section-title">연대기 <span className="n">{events.length}</span></h3>
                    <div className="section-body">
                        <EventList events={showEvents ? events : events.slice(0, 4)} champions={champions} onSelect={onOpenChampion}/>
                        {events.length > 4 && (
                            <button className="btn more-btn" onClick={() => setShowEvents(prev => !prev)}>
                                {showEvents ? '접기' : `사건 ${events.length - 4}개 더 보기`}
                            </button>
                        )}
                    </div>
                </section>
            )}

            {mainVideo && (
                <section className="section">
                    <h3 className="section-title">영상</h3>
                    <div className="section-body">
                        {/* youtube-nocookie: 재생 전에는 쿠키를 남기지 않는 유튜브 주소 */}
                        <div className="video-frame">
                            <iframe
                                src={`https://www.youtube-nocookie.com/embed/${mainVideo.youtube}`}
                                title={mainVideo.title}
                                loading="lazy"
                                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            />
                        </div>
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
                <h3 className="section-title">이야기 <span className="n">{regionStories.length}</span></h3>
                <div className="section-body">
                    {!stories && <p className="muted">이야기 목록을 불러오는 중</p>}
                    {stories && regionStories.length === 0 && <p className="muted">아직 이 지역의 이야기가 없어요.</p>}
                    <div className="story-grid">
                        {shownStories.map(s => <StoryCard key={s.slug} story={s} champions={champions} onOpen={onOpenStory}/>)}
                    </div>
                    {regionStories.length > 6 && (
                        <button className="btn more-btn" onClick={() => setShowAll(prev => !prev)}>
                            {showAll ? '접기' : `이야기 ${regionStories.length - 6}편 더 보기`}
                        </button>
                    )}
                </div>
            </section>

            <section className="section">
                <h3 className="section-title">챔피언 <span className="n">{members.length}</span></h3>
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
                    <h3 className="section-title">만화</h3>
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

            {detail?.failed && <p className="section muted">지역 상세 정보를 불러오지 못했어요.</p>}

            {/* 배경음악이 있는 지역만. 지역 페이지를 나가면 컴포넌트가 사라지면서 음악도 멈춘다. */}
            {/* 소설 창이 열려 있으면 소설 음악이 나오므로 지역 음악은 잠시 내린다. (두 곡이 겹치지 않게) */}
            {REGION_MUSIC[faction.slug] && !storyOpen && <MusicPlayer music={REGION_MUSIC[faction.slug]} autoPlay={soundOn}/>}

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
    regionSlug 가 없으면 지역 목록, 있으면 그 지역 페이지를 보여준다. (App 이 regionSlug 를 가지고 있다)
*/
export default function Regions({factions, champions, regionSlug, setRegionSlug, onOpenChampion, onOpenStory, soundOn, storyOpen}) {
    const [stories, setStories] = useState(null);

    useEffect(() => {
        loadStories().then(setStories).catch(() => setStories([]));
    }, []);

    if (!factions) return <div className="center-msg">지역 정보를 불러오지 못했어요.</div>;

    const faction = regionSlug ? factions[regionSlug] : null;
    if (!faction) {
        return (
            <div className="page">
                <div className="page-intro">
                    <h2>룬테라의 지역</h2>
                    <p className="muted">지역을 고르면 소개, 영상, 그 지역 챔피언들의 단편 소설을 볼 수 있어요.</p>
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
            onBack={() => setRegionSlug(null)}
            onOpenChampion={onOpenChampion}
            onOpenStory={onOpenStory}
            soundOn={soundOn}
            storyOpen={storyOpen}
        />
    );
}
