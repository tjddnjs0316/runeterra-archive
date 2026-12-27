import { useEffect, useState } from 'react';
import { ArrowUpRight, Square, Volume2 } from 'lucide-react';
import { TAG_NAMES, iconUrl, loadStories, sizedImage, splashUrl, stripTags, toParagraphs, universeLink } from '../lol/api.js';
import { lang, t } from '../lol/i18n.js';
import { RELATIONS } from '../lol/relations.js';
import { TIMELINE } from '../lol/timeline.js';
import EventList from './EventList.jsx';
import RelationCredit from './RelationCredit.jsx';
import { StoryCard } from './Regions.jsx';

// 지역 소개 카드: 지역 이미지를 배경으로 깔고 소개글을 보여준다. 버튼을 누르면 지역 페이지로 간다.
function RegionCard({faction, onOpenRegion}) {
    return (
        <div className="region" style={faction.image ? {backgroundImage: `url("${sizedImage(faction.image, 1200)}")`, backgroundPosition: faction.imagePosition} : undefined}>
            <div className="region-body">
                <h4>{faction.name}</h4>
                <p>{faction.description}</p>
                <button className="btn" onClick={() => onOpenRegion(faction.slug)}>{t(`${faction.name} 이야기 보기`, `Explore ${faction.name}`)}</button>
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
    const isLong = paragraphs.join('').length > t(900, 1800);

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
                    <h2>{champion.name}{lang === 'ko' && <span className="en-name" lang="en">{summary.otherName}</span>}</h2>
                    <div className="hero-meta">
                        {faction && <button className="region-link" onClick={() => onOpenRegion(faction.slug)}>{faction.name}</button>}
                        {champion.tags.map(tag => <span key={tag}>{TAG_NAMES[tag] ?? tag}</span>)}
                    </div>
                </div>
                {/* 선택 대사 듣기: 재생 중이면 소리 막대가 움직이고, 다시 누르면 멈춘다. */}
                <button
                    className={playing ? 'voice-btn playing' : 'voice-btn'}
                    onClick={onPlayVoice}
                    disabled={!canPlay}
                    title={canPlay ? t('챔피언 선택 대사 듣기', 'Hear the champion select line') : t('이 브라우저는 ogg 소리를 재생할 수 없어요', 'This browser cannot play ogg audio')}
                >
                    {playing
                        ? <><span className="voice-bars" aria-hidden="true"><i/><i/><i/><i/></span>{t('멈춤', 'Stop')}<Square size={12} fill="currentColor" aria-hidden="true"/></>
                        : <><Volume2 size={18} strokeWidth={1.5} aria-hidden="true"/>{t('대사 듣기', 'Hear voice line')}</>}
                </button>
            </div>

            <section className="section">
                <h3 className="section-title">{t('이야기', 'Story')}</h3>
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
                                {expanded ? t('접기', 'Show less') : t('이야기 전체 읽기', 'Read the full story')}
                            </button>
                        )}
                        <a className="link" href={universeLink(`champion/${summary.slug}`)} target="_blank" rel="noreferrer">
                            {t('유니버스 원문 보기', 'Read on Universe')}<ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true"/>
                        </a>
                    </div>
                </div>
            </section>

            {related.length > 0 && (
                <section className="section">
                    <h3 className="section-title">{t('관계', 'Relations')} <span className="n">{related.length}</span></h3>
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
                        <a className="btn more-btn" href={`#/relations/${champion.id}`}>{t('관계도에서 보기', 'See the relation map')}</a>
                        <RelationCredit/>
                    </div>
                </section>
            )}

            {events.length > 0 && (
                <section className="section">
                    <h3 className="section-title">{t('연대기', 'Timeline')} <span className="n">{events.length}</span></h3>
                    <div className="section-body">
                        {/* 이 챔피언이 겪은 사건. 누르면 연대기의 그 사건으로 간다. */}
                        <EventList events={events} champions={champions} onSelect={onSelect} selfId={champion.id}/>
                    </div>
                </section>
            )}

            {stories.length > 0 && (
                <section className="section">
                    <h3 className="section-title">{t('단편 소설', 'Short stories')} <span className="n">{stories.length}</span></h3>
                    <div className="section-body">
                        <div className="story-grid">
                            {stories.map(st => <StoryCard key={st.slug} story={st} champions={champions} onOpen={onOpenStory}/>)}
                        </div>
                    </div>
                </section>
            )}

            {faction && (
                <section className="section">
                    <h3 className="section-title">{t('소속 지역', 'Home region')}</h3>
                    <div className="section-body">
                        <RegionCard faction={faction} onOpenRegion={onOpenRegion}/>
                    </div>
                </section>
            )}
        </article>
    );
}
