import { useEffect, useState } from 'react';
import { ArrowUpRight, Square, Volume2 } from 'lucide-react';
import { TAG_KO, iconUrl, loadStories, sizedImage, splashUrl, stripTags, toParagraphs } from '../lol/api.js';
import { TIMELINE } from '../lol/timeline.js';
import { StoryCard } from './Regions.jsx';
// 챔피언 사이의 관계 설명 { Garen: { Lux: { label: '여동생', desc: '...' }, ... }, ... }
// JSON 파일은 import 하면 바로 객체로 들어온다. (Vite 가 처리해 준다)
import RELATIONS from '../lol/relations.json';

// 지역 소개 카드: 지역 이미지를 배경으로 깔고 소개글을 보여준다. 버튼을 누르면 지역 페이지로 간다.
function RegionCard({faction, onOpenRegion}) {
    return (
        <div className="region" style={faction.image ? {backgroundImage: `url("${sizedImage(faction.image, 1200)}")`} : undefined}>
            <div className="region-body">
                <h4>{faction.name}</h4>
                <p>{faction.description}</p>
                <button className="btn" onClick={() => onOpenRegion(faction.slug)}>{faction.name} 이야기 보기</button>
            </div>
        </div>
    );
}

export default function ChampionCard({champion, summary, faction, champions, onSelect, onOpenRegion, onOpenStory, canPlay, playing, onPlayVoice}) {

    // 스토리를 끝까지 펼쳤는지
    const [expanded, setExpanded] = useState(false);
    // 이 챔피언이 나오는 단편 소설
    const [stories, setStories] = useState([]);
    useEffect(() => {
        let ignore = false;
        loadStories()
            .then(all => { if (!ignore) setStories(all.filter(s => s.champions.includes(summary.slug))); })
            .catch(() => {});
        return () => { ignore = true; };
    }, [summary.slug]);

    // 유니버스 스토리가 있으면 그것을, 실패했으면 Data Dragon 의 짧은 lore 를 보여준다.
    const story = champion.story;
    const paragraphs = story ? toParagraphs(story.biography.full) : [champion.lore];
    const isLong = paragraphs.join('').length > 900;

    // 연대기에서 이 챔피언이 나오는 사건 (timeline.js 가 이미 시대 순서라 그대로 쓴다)
    const events = TIMELINE.filter(e => e.champions.includes(champion.id));

    /*
        관계 챔피언 목록
        1) 유니버스가 알려주는 관련 챔피언 (champion.related, slug 로 옴)
        2) relations.json 에 관계 설명이 있는 챔피언
        두 목록을 합치고(Set 으로 중복 제거), 유니버스 쪽을 앞에 둔다.
    */
    const relationInfo = RELATIONS[champion.id] ?? {};
    const universeIds = champion.related
        .map(r => champions.find(c => c.slug === r.slug)?.id)
        .filter(Boolean);
    const relatedIds = [...new Set([...universeIds, ...Object.keys(relationInfo)])];
    const related = relatedIds
        .map(id => ({champ: champions.find(c => c.id === id), info: relationInfo[id]}))
        .filter(r => r.champ);

    return (
        <article className="card">
            <div className="hero">
                <img src={splashUrl(champion.id)} alt={champion.name}/>
                <div className="hero-shade"/>
                <div className="hero-text">
                    <p className="hero-title">{champion.title}</p>
                    <h2>{champion.name}<span className="en-name" lang="en">{summary.enName}</span></h2>
                    <div className="hero-meta">
                        {faction && <button className="region-link" onClick={() => onOpenRegion(faction.slug)}>{faction.name}</button>}
                        {champion.tags.map(tag => <span key={tag}>{TAG_KO[tag] ?? tag}</span>)}
                    </div>
                </div>
                {/* 선택 대사 듣기: 재생 중이면 소리 막대가 움직이고, 다시 누르면 멈춘다. */}
                <button
                    className={playing ? 'voice-btn playing' : 'voice-btn'}
                    onClick={onPlayVoice}
                    disabled={!canPlay}
                    title={canPlay ? '챔피언 선택 대사 듣기' : '이 브라우저는 ogg 소리를 재생할 수 없어요'}
                >
                    {playing
                        ? <><span className="voice-bars" aria-hidden="true"><i/><i/><i/><i/></span>멈춤<Square size={12} fill="currentColor" aria-hidden="true"/></>
                        : <><Volume2 size={18} strokeWidth={1.5} aria-hidden="true"/>대사 듣기</>}
                </button>
            </div>

            <section className="section">
                <h3 className="section-title">이야기</h3>
                <div className="section-body">

                    {story?.biography.quote && (
                        <blockquote className="quote">
                            {stripTags(story.biography.quote)}
                            <cite>{story.biography['quote-author'] || champion.name}</cite>
                        </blockquote>
                    )}

                    <div className={isLong && !expanded ? 'lore collapsed' : 'lore'}>
                        {/* 문단은 순서가 바뀌지 않으므로 index 를 key 로 써도 괜찮다. */}
                        {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
                    </div>
                    <div className="row-gap">
                        {isLong && (
                            <button className="btn" onClick={() => setExpanded(prev => !prev)}>
                                {expanded ? '접기' : '이야기 전체 읽기'}
                            </button>
                        )}
                        <a className="link" href={`https://universe.leagueoflegends.com/ko_KR/champion/${summary.slug}/`} target="_blank" rel="noreferrer">
                            유니버스 원문 보기<ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true"/>
                        </a>
                    </div>
                </div>
            </section>

            {related.length > 0 && (
                <section className="section">
                    <h3 className="section-title">관계 <span className="n">{related.length}</span></h3>
                    <div className="section-body">
                        {/* 카드를 누르면 그 챔피언으로 이동한다. */}
                        <div className="relations">
                            {related.map(({champ, info}) => (
                                <button key={champ.id} className="relation" onClick={() => onSelect(champ)}>
                                    <img src={iconUrl(champ)} alt=""/>
                                    <div>
                                        <div className="relation-head">
                                            <strong>{champ.name}</strong>
                                            {info && <span className="relation-label">{info.label}</span>}
                                        </div>
                                        {info && <p>{info.desc}</p>}
                                    </div>
                                </button>
                            ))}
                        </div>
                        <p className="credit">
                            관계 설명은 라이엇 공식 설정과{' '}
                            <a className="link" href="https://namu.wiki/w/%EB%A6%AC%EA%B7%B8%20%EC%98%A4%EB%B8%8C%20%EB%A0%88%EC%A0%84%EB%93%9C/%EC%B1%94%ED%94%BC%EC%96%B8/%EA%B4%80%EA%B3%84" target="_blank" rel="noreferrer">
                                나무위키 「리그 오브 레전드/챔피언/관계」
                            </a>
                            {' '}문서를 참고해 요약했습니다. (CC BY-NC-SA 2.0 KR)
                        </p>
                    </div>
                </section>
            )}

            {events.length > 0 && (
                <section className="section">
                    <h3 className="section-title">연대기 <span className="n">{events.length}</span></h3>
                    <div className="section-body">
                        {/* 이 챔피언이 겪은 사건. 누르면 연대기의 그 사건으로 간다. */}
                        <ol className="champ-events">
                            {events.map(e => (
                                <li key={e.id}>
                                    <span className="muted">{e.era}</span>
                                    <div>
                                        <a className="event-link" href={`#/timeline/${e.id}`}>{e.title}</a>
                                        <p>{e.summary}</p>
                                        <div className="event-champs">
                                            {e.champions.filter(id => id !== champion.id).map(id => champions.find(c => c.id === id)).filter(Boolean).map(c => (
                                                <button key={c.id} onClick={() => onSelect(c)}>
                                                    <img src={iconUrl(c)} alt=""/>{c.name}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>
            )}

            {stories.length > 0 && (
                <section className="section">
                    <h3 className="section-title">단편 소설 <span className="n">{stories.length}</span></h3>
                    <div className="section-body">
                        <div className="story-grid">
                            {stories.map(st => <StoryCard key={st.slug} story={st} champions={champions} onOpen={onOpenStory}/>)}
                        </div>
                    </div>
                </section>
            )}

            {faction && (
                <section className="section">
                    <h3 className="section-title">소속 지역</h3>
                    <div className="section-body">
                        <RegionCard faction={faction} onOpenRegion={onOpenRegion}/>
                    </div>
                </section>
            )}
        </article>
    );
}
