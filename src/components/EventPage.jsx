import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { TIMELINE, loadEventDetails } from '../lol/timeline.js';
import { centeredUrl, iconUrl, loadStories, splashUrl } from '../lol/api.js';
import { regionColor } from '../lol/regionColor.js';
import { t } from '../lol/i18n.js';
import { go } from '../lol/route.js';
import { StoryCard } from './Regions.jsx';

// 원인·결과로 이어진 사건 목록
function LinkedEvents({title, events}) {
    if (events.length === 0) return null;
    return (
        <div className="linked">
            <h4>{title}</h4>
            {events.map(e => (
                <a key={e.id} href={`#/timeline/${e.id}`} style={{'--accent': regionColor(e.regions[0])}}>
                    <span className="muted small">{e.era}</span>
                    <strong>{e.title}</strong>
                </a>
            ))}
        </div>
    );
}

/*
    사건 페이지: 등장인물 원화 → 본문 → 인물마다 한 일 → 앞뒤로 이어진 사건 → 관련 소설
    키보드 ← → 로 시대순 이전·다음 사건으로 넘긴다.
*/
export default function EventPage({event, champions, factions, onOpenChampion, onOpenStory}) {
    const [details, setDetails] = useState(null);   // { 사건id: { text: [문단], sources: [챔피언 id] } }
    const [stories, setStories] = useState([]);

    useEffect(() => {
        let ignore = false;
        loadEventDetails().then(d => { if (!ignore) setDetails(d); }).catch(() => { if (!ignore) setDetails({}); });
        loadStories().then(s => { if (!ignore) setStories(s); }).catch(() => {});
        return () => { ignore = true; };
    }, []);

    const index = TIMELINE.indexOf(event);
    const prev = TIMELINE[index - 1];
    const next = TIMELINE[index + 1];

    useEffect(() => {
        const onKey = e => {
            // 소설 창이 열려 있거나 입력 중이거나, 뒤로 가기(Alt+←) 같은 단축키일 때는 넘기지 않는다.
            if (e.altKey || e.ctrlKey || e.metaKey || document.querySelector('.reader') || /INPUT|SELECT/.test(e.target.tagName)) return;
            if (e.key === 'ArrowLeft' && prev) go(`/timeline/${prev.id}`);
            if (e.key === 'ArrowRight' && next) go(`/timeline/${next.id}`);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [prev, next]);

    const cast = event.champions.map(id => champions.find(c => c.id === id)).filter(Boolean);
    const detail = details?.[event.id];
    const sources = (detail?.sources ?? []).map(id => champions.find(c => c.id === id)).filter(Boolean);

    // links 는 "원인 → 결과" 방향이다. 반대로 찾으면 이 사건의 원인이 된다.
    const causes = TIMELINE.filter(e => e.links.includes(event.id));
    const results = TIMELINE.filter(e => event.links.includes(e.id));

    // 사건 인물이 나오고 지역도 겹치는 소설. 겹치는 인물이 많은 순서로 3편.
    const slugs = cast.map(c => c.slug);
    const overlap = s => s.champions.filter(c => slugs.includes(c)).length;
    const related = stories
        .filter(s => overlap(s) > 0 && s.regions.some(r => event.regions.includes(r)))
        .sort((a, b) => overlap(b) - overlap(a))
        .slice(0, 3);

    return (
        <article className="event-page" style={{'--accent': regionColor(event.regions[0])}}>
            <div className="event-hero">
                <div className="event-panels" aria-hidden="true">
                    {cast.slice(0, 3).map(c => (
                        <img
                            key={c.id}
                            src={centeredUrl(c.id)}
                            alt=""
                            // 가운데 맞춤 그림이 없는 챔피언은 보통 원화로 바꾼다.
                            onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = splashUrl(c.id); }}
                        />
                    ))}
                </div>
                <div className="hero-shade"/>
                <a className="btn back-btn" href="#/timeline/map"><ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true"/>{t('연대기', 'Timeline')}</a>
                <div className="hero-text">
                    <p className="hero-title">{event.era}</p>
                    <h2>{event.title}</h2>
                    <div className="hero-meta">
                        {event.regions.map(r => (
                            <a key={r} className="region-link" style={{'--accent': regionColor(r)}} href={`#/regions/${r}`}>{factions?.[r]?.name ?? r}</a>
                        ))}
                    </div>
                </div>
            </div>

            <div className="event-body">
                <div className="event-text">
                    <p className="event-lead">{event.summary}</p>
                    {!details && <div className="spinner"/>}
                    {detail?.text.map((p, i) => <p key={i}>{p}</p>)}
                    {sources.length > 0 && (
                        <p className="credit">
                            {t('라이엇 공식 챔피언 이야기를 바탕으로 요약했습니다. 근거가 된 이야기:', 'Summarized from official Riot champion biographies. Sources:')}{' '}
                            {sources.map((c, i) => (
                                <span key={c.id}>{i > 0 && ', '}<a className="link" href={`#/champions/${c.id}`}>{c.name}</a></span>
                            ))}
                        </p>
                    )}
                </div>

                <aside className="cast">
                    <h3>{t('인물', 'Characters')}</h3>
                    {cast.map(c => (
                        <button key={c.id} onClick={() => onOpenChampion(c)}>
                            <img src={iconUrl(c)} alt=""/>
                            <span>
                                <strong>{c.name}</strong>
                                {event.roles?.[c.id] && <span>{event.roles[c.id]}</span>}
                            </span>
                        </button>
                    ))}
                </aside>
            </div>

            {(causes.length > 0 || results.length > 0) && (
                <section className="event-links">
                    <LinkedEvents title={t('이 사건의 배경', 'What led here')} events={causes}/>
                    <LinkedEvents title={t('뒤이어 벌어진 일', 'What followed')} events={results}/>
                </section>
            )}

            {related.length > 0 && (
                <section className="event-stories">
                    <h3>{t('함께 읽을 단편 소설', 'Related short stories')}</h3>
                    <div className="story-grid">
                        {related.map(s => <StoryCard key={s.slug} story={s} champions={champions} onOpen={onOpenStory}/>)}
                    </div>
                </section>
            )}

            <nav className="event-pager" aria-label={t('시대순으로 넘기기', 'Browse in order')}>
                {prev ? <a href={`#/timeline/${prev.id}`}><ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true"/><span><span className="muted small">{t('이전 사건', 'Previous event')}</span><strong>{prev.title}</strong></span></a> : <span/>}
                {next && <a className="next" href={`#/timeline/${next.id}`}><span><span className="muted small">{t('다음 사건', 'Next event')}</span><strong>{next.title}</strong></span><ArrowRight size={18} strokeWidth={1.5} aria-hidden="true"/></a>}
            </nav>
        </article>
    );
}
