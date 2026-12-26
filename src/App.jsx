import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import Dex from './components/Dex.jsx';
import Home from './components/Home.jsx';
import Relations from './components/Relations.jsx';
import Regions from './components/Regions.jsx';
import StoryReader from './components/StoryReader.jsx';
import Timeline from './components/Timeline.jsx';
import { loadChampionList } from './lol/api.js';
import { lang, switchLang, t } from './lol/i18n.js';
import { regionColor } from './lol/regionColor.js';
import Logo from './components/Logo.jsx';
import { TIMELINE } from './lol/timeline.js';
import { go, useRoute } from './lol/route.js';

const SITE_NAME = t('룬록', 'Runelog');
const SITE_TITLE = t('룬록 | 룬테라 이야기 기록소', 'Runelog | Runeterra lore archive');   // 첫 화면의 탭 제목
const SOUND_STORE = 'lol-sound-on';

// 라이엇 팬 콘텐츠 정책(Legal Jibber Jabber)에서 요구하는 안내문. 배포할 때 꼭 남겨 둔다.
function Footer() {
    return (
        <footer className="lol-footer">
            {lang === 'en' ? (
                <p>
                    Runelog isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially
                    involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or
                    registered trademarks of Riot Games, Inc.
                </p>
            ) : (
                <p>
                    룬록은 Riot Games의 보증을 받지 않았으며, Riot Games 또는 Riot Games 자산의 제작·관리에 공식적으로 관여하는
                    사람들의 견해나 의견을 반영하지 않습니다. Riot Games 및 관련 자산은 Riot Games, Inc.의 상표 또는 등록 상표입니다.
                </p>
            )}
            <p>{t('챔피언 음성은 CommunityDragon 이 공개한 게임 파일을 사용합니다.', 'Champion voice lines are game files published by CommunityDragon.')}</p>
        </footer>
    );
}

// localStorage 는 막혀 있을 수 있어서 try/catch 로 감싼다.
function readSound() {
    try {
        return localStorage.getItem(SOUND_STORE) !== 'off';
    } catch {
        return true;
    }
}

export default function App() {
    const route = useRoute();                         // 주소에서 읽은 { page, id }
    const [champions, setChampions] = useState([]);   // 전체 목록 (한글 가나다순)
    const [factions, setFactions] = useState(null);   // 지역 정보 (유니버스 실패 시 null)
    const [lastIndex, setLastIndex] = useState(null); // 마지막으로 본 챔피언 순서 (아직 안 봤으면 null)
    const [soundOn, setSoundOn] = useState(readSound); // 챔피언을 고를 때 대사 자동 재생
    const [story, setStory] = useState(null);         // 읽고 있는 단편 소설 (null = 닫힘)
    const [loadError, setLoadError] = useState(false);

    // 모르는 주소는 표지로 보낸다.
    const page = ['champions', 'relations', 'regions', 'timeline'].includes(route.page) ? route.page : 'home';

    // 보고 있는 챔피언: 주소에 적힌 챔피언 → 없으면 마지막으로 본 챔피언 → 그것도 없으면 첫 번째
    const routeIndex = page === 'champions'
        ? champions.findIndex(c => c.id.toLowerCase() === route.id?.toLowerCase())
        : -1;
    const index = routeIndex >= 0 ? routeIndex : lastIndex ?? 0;
    const champion = champions[index];
    const centerChampion = page === 'relations' ? champions.find(c => c.id === route.id) : null;   // 관계도 가운데 인물
    const regionSlug = page === 'regions' ? route.id : null;

    const openChampion = c => go(`/champions/${c.id}`);
    const openRegion = slug => go(slug ? `/regions/${slug}` : '/regions');

    // 목록은 처음 한 번만 요청한다.
    useEffect(() => {
        loadChampionList()
            .then(({champions, factions}) => {
                setChampions(champions);
                setFactions(factions);
            })
            .catch(() => setLoadError(true));
    }, []);

    // 다른 탭에 다녀와도 보던 챔피언으로 돌아오도록 기억해 둔다.
    useEffect(() => {
        if (page === 'champions' && champions.length > 0) setLastIndex(index);
    }, [page, index, champions.length]);

    // 화면이 바뀌면 맨 위에서 시작하고, 열려 있던 소설은 닫는다. (챔피언끼리 넘길 때의 스크롤은 Dex 가 맡는다)
    useEffect(() => {
        // 연대기는 지도로 돌아올 때 보던 자리를 복원해야 해서 Timeline 이 직접 맡는다.
        if (page !== 'timeline') window.scrollTo(0, 0);
        setStory(null);
    }, [page, route.page === 'champions' ? null : route.id]);

    // 브라우저 탭 제목
    const pageName = {
        champions: champion?.name,
        relations: centerChampion ? t(`${centerChampion.name}의 관계`, `${centerChampion.name}: relations`) : t('관계도', 'Relations'),
        regions: factions?.[regionSlug]?.name ?? t('지역', 'Regions'),
        timeline: TIMELINE.find(e => e.id === route.id)?.title ?? t('연대기', 'Timeline'),
    }[page];
    useEffect(() => {
        document.title = pageName ? `${pageName} | ${SITE_NAME}` : SITE_TITLE;
    }, [pageName]);

    // 소리 설정이 바뀌면 저장해 둔다. (다음에 와도 그대로)
    useEffect(() => {
        try {
            localStorage.setItem(SOUND_STORE, soundOn ? 'on' : 'off');
        } catch {
            // 저장 실패는 무시
        }
    }, [soundOn]);

    if (loadError) {
        return <div className="lol"><div className="center-msg">{t('챔피언 목록을 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.', 'Could not load the champions. Check your connection and refresh.')}</div></div>;
    }
    if (champions.length === 0) {
        return <div className="lol"><div className="center-msg"><div className="spinner"/>{t('챔피언 목록 불러오는 중', 'Loading champions')}</div></div>;
    }

    // 강조색: 챔피언 화면은 소속 지역의 색, 지역 페이지는 그 지역의 색
    const accent = regionColor(page === 'champions' ? champion.faction : page === 'relations' ? centerChampion?.faction : regionSlug);

    const tabs = [
        ['champions', t('챔피언', 'Champions'), `#/champions/${champion.id}`],
        ['relations', t('관계도', 'Relations'), '#/relations'],
        ['regions', t('지역', 'Regions'), '#/regions'],
        ['timeline', t('연대기', 'Timeline'), '#/timeline'],
    ];

    return (
        <div className={`lol page-${page}`} style={{'--accent': accent}}>
            <header className="lol-header">
                <Logo/>
                <nav className="tabs">
                    {tabs.map(([value, label, href]) => (
                        <a key={value} className={page === value ? 'tab active' : 'tab'} href={href} aria-current={page === value ? 'page' : undefined}>
                            {label}
                        </a>
                    ))}
                </nav>
                <button
                    className="sound-toggle"
                    onClick={() => setSoundOn(prev => !prev)}
                    aria-pressed={soundOn}
                    aria-label={t('챔피언 대사 자동 재생', 'Play champion voice lines automatically')}
                    title={t('챔피언 대사 자동 재생', 'Play champion voice lines automatically')}
                >
                    {soundOn ? <Volume2 size={18} strokeWidth={1.5}/> : <VolumeX size={18} strokeWidth={1.5}/>}
                    <span>{soundOn ? t('소리 켜짐', 'Sound on') : t('소리 꺼짐', 'Sound off')}</span>
                </button>
                {/* 지금 언어가 아니라 바꿀 언어를, 그 언어로 적는다. 그래야 못 읽는 언어로 들어와도 찾을 수 있다. */}
                <button className="lang-toggle" lang={t('en', 'ko')} onClick={() => switchLang(t('en', 'ko'))}>{t('English', '한국어')}</button>
            </header>

            {page === 'home' && <Home champions={champions} factions={factions} championHref={tabs[0][2]}/>}

            {/* 한 번 연 챔피언 화면은 hidden 으로 숨겨만 둬서, 다른 탭에 다녀와도 검색어·필터가 그대로 남게 한다. */}
            {(page === 'champions' || lastIndex !== null) && (
                <div hidden={page !== 'champions'}>
                    <Dex
                        champions={champions}
                        factions={factions}
                        index={index}
                        setIndex={i => openChampion(champions[i])}
                        soundOn={soundOn}
                        onOpenRegion={openRegion}
                        onOpenStory={setStory}
                    />
                </div>
            )}
            {page === 'regions' && (
                <Regions
                    factions={factions}
                    champions={champions}
                    regionSlug={regionSlug}
                    setRegionSlug={openRegion}
                    onOpenChampion={openChampion}
                    onOpenStory={setStory}
                />
            )}
            {page === 'relations' && <Relations centerId={route.id} champions={champions} factions={factions}/>}
            {page === 'timeline' && (
                <Timeline
                    eventId={route.id}
                    champions={champions}
                    factions={factions}
                    onOpenChampion={openChampion}
                    onOpenStory={setStory}
                />
            )}

            <Footer/>
            {story && <StoryReader story={story} onClose={() => setStory(null)}/>}
        </div>
    );
}
