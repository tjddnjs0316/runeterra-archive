import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Music, SkipForward } from 'lucide-react';
import { AppBar, AppTabs } from './components/AppShell.jsx';
import Dex from './components/Dex.jsx';
import Home from './components/Home.jsx';
import Relations from './components/Relations.jsx';
import Regions from './components/Regions.jsx';
import StartPage from './components/StartPage.jsx';
import StoryReader from './components/StoryReader.jsx';
import Timeline from './components/Timeline.jsx';
import { loadChampionList } from './lol/api.js';
import { lang, t } from './lol/i18n.js';
import { isApp } from './lol/install.js';
import { getMusicStatus, setMusic, skipMusic, SONG_COUNT, unblockMusic, watchMusic } from './lol/music.js';
import { CAN_PLAY_OGG, playEvenIfMuted } from './lol/sound.js';
import { regionColor } from './lol/regionColor.js';
import LangMenu from './components/LangMenu.jsx';
import Logo from './components/Logo.jsx';
import { TIMELINE } from './lol/timeline.js';
import { go, useRoute } from './lol/route.js';

const SITE_NAME = t('룬록', 'RUNELOG');
const MUSIC_STORE = 'lol-music';

// 라이엇 팬 콘텐츠 정책(Legal Jibber Jabber)에서 요구하는 안내문. 배포할 때 꼭 남겨 둔다.
function Footer() {
    return (
        <footer className="lol-footer">
            {lang === 'en' ? (
                <p>
                    RUNELOG isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially
                    involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or
                    registered trademarks of Riot Games, Inc.
                </p>
            ) : (
                <p>
                    룬록은 Riot Games의 보증을 받지 않았으며, Riot Games 또는 Riot Games 자산의 제작·관리에 공식적으로 관여하는
                    사람들의 견해나 의견을 반영하지 않습니다. Riot Games 및 관련 자산은 Riot Games, Inc.의 상표 또는 등록 상표입니다.
                </p>
            )}
            <p>{t(
                '챔피언 음성과 배경 음악(레전드 오브 룬테라)은 CommunityDragon 이 공개한 Riot Games 의 게임 파일을 사용합니다.',
                'Champion voice lines and background music (Legends of Runeterra) are Riot Games files published by CommunityDragon.',
            )}</p>
        </footer>
    );
}

// 배경 음악 설정. 처음에는 켜져 있고, 직접 끈 사람만 꺼진다.
// 고른 값은 저장해 둬서 다음에 와도 그대로다. localStorage 는 막혀 있을 수 있어서 try/catch 로 감싼다.
function useMusicSetting() {
    const [on, setOn] = useState(() => {
        try {
            return localStorage.getItem(MUSIC_STORE) !== 'off';
        } catch {
            return true;
        }
    });
    function toggle() {
        setOn(!on);
        try {
            localStorage.setItem(MUSIC_STORE, on ? 'off' : 'on');
        } catch {
            // 저장 실패는 무시
        }
    }
    return [on, toggle];
}

export default function App() {
    const route = useRoute();                         // 주소에서 읽은 { page, id }
    const [champions, setChampions] = useState([]);   // 전체 목록 (한글 가나다순)
    const [factions, setFactions] = useState(null);   // 지역 정보 (유니버스 실패 시 null)
    const [lastIndex, setLastIndex] = useState(null); // 챔피언 화면에서 마지막으로 본 순서 (전체 목록이면 -1, 아직 안 열었으면 null)
    const [musicOn, toggleMusic] = useMusicSetting(); // 배경 음악
    const musicStatus = useSyncExternalStore(watchMusic, getMusicStatus);
    const musicPlaying = musicOn && !musicStatus.blocked;   // 브라우저가 소리를 막고 있으면, 화면을 한 번 눌러야 나온다
    const [story, setStory] = useState(null);         // 읽고 있는 단편 소설 (null = 닫힘)
    const listScrollRef = useRef(0);                  // 챔피언을 고르기 직전, 전체 목록의 스크롤 위치
    const [loadError, setLoadError] = useState(false);

    // 모르는 주소는 표지로 보낸다.
    const page = ['champions', 'relations', 'regions', 'timeline'].includes(route.page) ? route.page : 'home';

    // 보고 있는 챔피언: 주소에 적힌 챔피언. 없으면 -1 이고, 전체 목록(#/champions/all)이나 시작 화면(#/champions)이 나온다.
    // 다른 탭에 있을 때는 숨겨 둔 챔피언 화면이 바뀌지 않도록 마지막 값을 그대로 쓴다.
    const routeIndex = page === 'champions'
        ? champions.findIndex(c => c.id.toLowerCase() === route.id?.toLowerCase())
        : -1;
    const index = page === 'champions' ? routeIndex : lastIndex ?? -1;
    const champion = champions[index];
    const dexIntro = page === 'champions' && index === -1 && route.id !== 'all';   // 챔피언 시작 화면인지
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

    // 다른 탭에 가 있는 동안 챔피언 화면이 그대로 있도록 기억해 둔다.
    useEffect(() => {
        if (page === 'champions' && !dexIntro && champions.length > 0) setLastIndex(index);
    }, [page, index, dexIntro, champions.length]);

    // 화면이 바뀌면 맨 위에서 시작하고, 열려 있던 소설은 닫는다. (챔피언끼리 넘길 때의 스크롤은 Dex 가 맡는다)
    useEffect(() => {
        // 연대기는 지도로 돌아올 때 보던 자리를 복원해야 해서 Timeline 이 직접 맡는다.
        // 챔피언을 보다가 전체 목록으로 돌아오면 보던 자리로 간다. 시작 화면을 거치면 다시 맨 위부터.
        const inList = page === 'champions' && index === -1 && !dexIntro;
        if (dexIntro) listScrollRef.current = 0;
        if (page !== 'timeline') window.scrollTo(0, inList ? listScrollRef.current : 0);
        setStory(null);
    }, [page, page === 'champions' && index >= 0 ? 'card' : route.id]);

    // 브라우저 탭 제목
    const pageName = {
        champions: champion?.name ?? t('챔피언', 'Champions'),
        relations: centerChampion ? t(`${centerChampion.name}의 관계`, `${centerChampion.name}: relations`) : t('관계도', 'Relations'),
        regions: factions?.[regionSlug]?.name ?? t('지역', 'Regions'),
        timeline: TIMELINE.find(e => e.id === route.id)?.title ?? t('연대기', 'Timeline'),
    }[page];
    useEffect(() => {
        document.title = pageName ? `${pageName} | ${SITE_NAME}` : SITE_NAME;   // 첫 화면은 이름만 (길면 탭에서 잘림)
    }, [pageName]);

    // 배경 음악: 어느 화면에 가도 메인 테마가 끊기지 않고 이어진다.
    useEffect(() => setMusic(musicOn), [musicOn]);

    if (loadError) {
        return <div className="lol"><div className="center-msg">{t('챔피언 목록을 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.', 'Could not load the champions. Check your connection and refresh.')}</div></div>;
    }
    if (champions.length === 0) {
        return <div className="lol"><div className="center-msg"><div className="spinner"/>{t('챔피언 목록 불러오는 중', 'Loading champions')}</div></div>;
    }

    // 강조색: 챔피언 화면은 소속 지역의 색, 지역 페이지는 그 지역의 색
    const accent = regionColor(page === 'champions' ? champion?.faction : page === 'relations' ? centerChampion?.faction : regionSlug);

    const tabs = [
        ['champions', t('챔피언', 'Champions'), '#/champions'],
        ['relations', t('관계도', 'Relations'), '#/relations'],
        ['regions', t('지역', 'Regions'), '#/regions'],
        ['timeline', t('연대기', 'Timeline'), '#/timeline'],
    ];

    // 음악 켜기 · 다음 곡 버튼. 사이트의 머리말과 앱의 위 막대가 같이 쓴다.
    const soundButtons = (
        <>
            <button
                className="sound-toggle"
                onClick={() => { playEvenIfMuted(); (musicOn && musicStatus.blocked ? unblockMusic : toggleMusic)(); }}
                disabled={!CAN_PLAY_OGG}
                aria-pressed={musicPlaying}
                aria-label={t('배경 음악', 'Background music')}
                title={!CAN_PLAY_OGG
                    ? t('이 브라우저에서는 음악을 틀 수 없어요.', 'This browser cannot play the music.')
                    : musicPlaying
                        ? t('누르면 음악이 꺼져요.', 'Click to turn the music off.')
                        : t('누르면 음악이 나와요.', 'Click to play the music.')}
            >
                <Music size={18} strokeWidth={1.5}/>
                <span>{musicPlaying ? t('음악 켜짐', 'Music on') : musicOn ? t('음악 듣기', 'Play music') : t('음악 꺼짐', 'Music off')}</span>
            </button>
            {/* 누르면 번호가 바로 바뀌고, 곡을 받는 동안에는 번호가 흐려진다. */}
            <button
                className="skip-btn"
                onClick={skipMusic}
                disabled={!musicOn || !CAN_PLAY_OGG}
                aria-busy={musicStatus.changing}
                aria-label={t(`다음 곡 (지금 ${SONG_COUNT}곡 중 ${musicStatus.song}번째)`, `Next song (now ${musicStatus.song} of ${SONG_COUNT})`)}
                title={t(`다음 곡 틀기 (지금 ${SONG_COUNT}곡 중 ${musicStatus.song}번째)`, `Play the next song (now ${musicStatus.song} of ${SONG_COUNT})`)}
            >
                <SkipForward size={18} strokeWidth={1.5}/>
                <span className="skip-label">{t('다음 곡', 'Next')}</span>
                <span className="skip-count" key={musicStatus.song}>{musicStatus.song}/{SONG_COUNT}</span>
            </button>
        </>
    );

    return (
        <div className={`lol page-${page}${champion && page === 'champions' ? ' has-sidebar' : ''}`} style={{'--accent': accent}}>
            {isApp ? (
                <AppBar page={page} title={pageName}>{soundButtons}<LangMenu/></AppBar>
            ) : (
                <header className="lol-header">
                    <Logo/>
                    <nav className="tabs">
                        {tabs.map(([value, label, href]) => (
                            <a key={value} className={page === value ? 'tab active' : 'tab'} href={href} aria-current={page === value ? 'page' : undefined}>
                                {label}
                            </a>
                        ))}
                    </nav>
                    {soundButtons}
                    <LangMenu/>
                </header>
            )}

            {page === 'home' && <Home champions={champions} factions={factions}/>}

            {dexIntro && (
                <StartPage page="champions">
                    {t(`${champions.length}명 가운데 한 명을 고르면 그 챔피언의 생애와 관계, 등장하는 이야기를 읽을 수 있습니다.`, `Pick one of ${champions.length} champions to read their life, their relationships and the stories they appear in.`)}
                </StartPage>
            )}

            {/* 한 번 연 챔피언 화면은 hidden 으로 숨겨만 둬서, 다른 탭에 다녀와도 검색어·필터가 그대로 남게 한다. */}
            {((page === 'champions' && !dexIntro) || lastIndex !== null) && (
                <div hidden={page !== 'champions' || dexIntro}>
                    <Dex
                        champions={champions}
                        factions={factions}
                        index={index}
                        setIndex={i => {
                            if (index === -1) listScrollRef.current = window.scrollY;
                            openChampion(champions[i]);
                        }}
                        visible={page === 'champions' && !dexIntro}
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
            {page === 'relations' && <Relations centerId={route.id} champions={champions} factions={factions} footer={<Footer/>}/>}
            {page === 'timeline' && (
                <Timeline
                    eventId={route.id}
                    champions={champions}
                    factions={factions}
                    onOpenChampion={openChampion}
                    onOpenStory={setStory}
                />
            )}

            {/* 인물 관계도에서는 안내문이 오른쪽 설명 칸의 맨 아래에 들어간다. (Relations.jsx) */}
            {!centerChampion && <Footer/>}
            {isApp && <AppTabs page={page}/>}
            {story && <StoryReader story={story} onClose={() => setStory(null)}/>}
        </div>
    );
}
