import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { iconUrl, sizedImage } from '../lol/api.js';
import { t } from '../lol/i18n.js';
import { go } from '../lol/route.js';
import { rank, searchChampions } from '../lol/search.js';
import { TIMELINE } from '../lol/timeline.js';
import { sortRegions } from './Regions.jsx';

// 배경: 펼친 책 위로 룬테라가 솟아오르는 그림 (직접 고른 그림, public 폴더에 있는 파일)
const START_IMAGE = './home.webp';
const MAX_RESULTS = 5;

// 지역 → 챔피언 → 사건 순서로 찾아 한 목록으로 합친다. 결과 하나는 { href, name, kind, image }
function findAll(word, champions, factions) {
    if (!word.trim()) return [];
    const regions = (factions ? sortRegions(factions) : []).filter(f => rank([f.name, f.slug], word) === 0);
    const events = TIMELINE.filter(e => rank([e.title], word) >= 0);
    return [
        ...regions.map(f => ({href: `/regions/${f.slug}`, name: f.name, kind: t('지역', 'Region'), image: f.image && sizedImage(f.image, 160)})),
        ...searchChampions(champions, word).map(c => ({href: `/champions/${c.id}`, name: c.name, kind: t('챔피언', 'Champion'), image: iconUrl(c)})),
        ...events.map(e => ({href: `/timeline/${e.id}`, name: e.title, kind: t('사건', 'Event'), image: iconUrl(champions.find(c => c.id === e.champions[0]))})),
    ].slice(0, MAX_RESULTS);
}

/*
    표지: 배경 그림 위에 제목과 검색창 하나만 둔다. 둘러보기는 맨 위 메뉴가 맡는다.
    검색창에서는 챔피언·지역·사건을 한꺼번에 찾아 그 화면으로 바로 들어간다.
*/
export default function Home({champions, factions}) {
    const [word, setWord] = useState('');   // 검색창에 입력한 글자
    const results = findAll(word, champions, factions);

    // 엔터를 누르면 맨 위 결과로 들어간다.
    function handleSubmit(e) {
        e.preventDefault();
        if (results.length > 0) go(results[0].href);
    }

    // 위아래 화살표로 검색창과 결과 사이를 옮겨 다니고, Esc 를 누르면 검색어를 지운다.
    function handleKeyDown(e) {
        const stops = [...e.currentTarget.querySelectorAll('input, .home-results a')];
        if (e.key === 'Escape') {
            setWord('');
            stops[0].focus();
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            stops[stops.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1)]?.focus();
        }
    }

    return (
        <div className="home">
            <img className="home-scene" src={START_IMAGE} alt=""/>
            <div className="home-shade"/>
            <div className="home-body">
                <h1>{t('룬테라에 남은', `${champions.length} lives,`)}<br/>{t(`${champions.length}명의 기록`, 'one Runeterra')}</h1>
                <p>{t('챔피언의 생애와 관계, 그들이 떠나온 땅, 그 사이에 벌어진 일을 한곳에서 읽습니다.', 'Read who the champions are, who they know, where they came from and what happened between them.')}</p>
                <div className="home-find" onKeyDown={handleKeyDown}>
                    <form className="search" role="search" onSubmit={handleSubmit}>
                        <Search size={18} strokeWidth={1.5} aria-hidden="true"/>
                        <input
                            value={word}
                            onChange={e => setWord(e.target.value)}
                            placeholder={t('챔피언, 지역, 사건 찾기', 'Find a champion, region or event')}
                            aria-label={t('챔피언, 지역, 사건 찾기', 'Find a champion, region or event')}
                            autoComplete="off"
                            spellCheck="false"
                        />
                        {word && (
                            <button type="button" className="icon-btn" onClick={() => setWord('')} aria-label={t('검색어 지우기', 'Clear search')}>
                                <X size={16} strokeWidth={1.5}/>
                            </button>
                        )}
                    </form>
                    {word.trim() && (
                        <div className="home-results">
                            {results.map(r => (
                                <a key={r.href} href={`#${r.href}`}>
                                    {r.image ? <img src={r.image} alt=""/> : <span className="home-noimg"/>}
                                    <span className="home-result-name">{r.name}</span>
                                    <span className="muted small">{r.kind}</span>
                                </a>
                            ))}
                            {results.length === 0 && <p>{t('찾는 이름이 없어요. 다른 이름으로 찾아 보세요.', 'Nothing found. Try another name.')}</p>}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
