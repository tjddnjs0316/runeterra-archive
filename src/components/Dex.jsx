import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import ChampionCard from './ChampionCard.jsx';
import { sortRegions } from './Regions.jsx';
import { TAG_NAMES, iconUrl, loadChampionDetail, voiceUrl } from '../lol/api.js';
import { t } from '../lol/i18n.js';
import { searchChampions } from '../lol/search.js';

// 이 브라우저가 ogg(Vorbis) 소리를 재생할 수 있는지. 빈 글자('')면 못 한다.
const CAN_PLAY_OGG = typeof Audio !== 'undefined' && new Audio().canPlayType('audio/ogg; codecs="vorbis"') !== '';

// 페이지가 열린 뒤 한 번이라도 누르거나 키를 쳤는지. 새로고침하자마자 소리가 나지 않게 하는 데 쓴다.
let touched = false;
for (const type of ['pointerdown', 'keydown']) window.addEventListener(type, () => { touched = true; }, {once: true, capture: true});

/*
    도감 화면: 왼쪽 검색·필터·아이콘 목록 + 오른쪽 챔피언 카드
    아직 고르지 않았으면(#/champions/all) 카드 없이 목록만 화면 전체에 넓게 펼친다.
    index(몇 번째 챔피언인지)는 App 이 가지고 있다. 아직 고르지 않았으면 -1 이다.
    visible: 이 화면이 지금 보이는지. 다른 탭에 가면 사라지지 않고 숨겨지기만 해서 따로 받는다.
*/
export default function Dex({champions, factions, index, setIndex, autoPlay, visible, onOpenRegion, onOpenStory}) {

    const [champion, setChampion] = useState(null);   // 현재 챔피언 상세 정보
    const [search, setSearch] = useState('');         // 검색창에 입력한 글자
    const [role, setRole] = useState('');             // 선택한 역할 ('' = 전체)
    const [region, setRegion] = useState('');         // 선택한 지역 ('' = 전체)

    // useRef: 화면에 그려진 DOM 요소(오른쪽 카드 영역)를 가리킨다. 값이 바뀌어도 다시 렌더링되지 않는다.
    const mainRef = useRef(null);
    const gridRef = useRef(null);   // 왼쪽 아이콘 목록

    const current = champions[index];        // 고르지 않았으면 undefined
    const champId = current?.id ?? null;
    const faction = factions && current?.faction ? factions[current.faction] : null;

    // 검색어·역할·지역 세 조건을 모두 만족하는 챔피언만 남긴다.
    // 글자를 칠 때마다 다시 계산되므로 아래 아이콘 목록이 바로바로 바뀐다. 그 글자로 시작하는 이름이 앞에 온다.
    const filtered = searchChampions(champions, search).filter(c =>
        (role === '' || c.tags.includes(role))
        && (region === '' || c.faction === region)
    );

    /*
        선택 대사 재생
        Audio 객체 하나를 useRef 에 담아 두고 계속 다시 쓴다. (챔피언을 바꾸면 이전 소리를 멈추고 새 소리를 튼다)
        "대사 듣기" 버튼을 누르면 언제나 나오고, 챔피언을 열 때 저절로 나오는 것은 자동 재생을 켠 사람만이다.
    */
    const audioRef = useRef(null);
    const [playing, setPlaying] = useState(false);   // 지금 대사가 나오는 중인지 (버튼 모양에 쓴다)

    function playVoice(c) {
        if (!CAN_PLAY_OGG) return;
        if (!audioRef.current) {
            const audio = new Audio();
            audio.volume = 0.5;   // 게임 파일 그대로는 커서 절반으로 줄인다
            audio.addEventListener('play', () => setPlaying(true));   // 받아 오는 동안에도 버튼이 바로 바뀐다
            audio.addEventListener('playing', () => setPlaying(true));
            audio.addEventListener('pause', () => setPlaying(false));
            audio.addEventListener('ended', () => setPlaying(false));
            audio.addEventListener('error', () => setPlaying(false));
            audioRef.current = audio;
        }
        const audio = audioRef.current;
        audio.pause();
        audio.src = voiceUrl(c);
        // play() 는 Promise 를 돌려준다. 막히거나 실패해도 화면이 멈추지 않도록 catch 로 받는다.
        audio.play().catch(() => setPlaying(false));
    }

    // 화면에서 사라질 때 소리를 멈춘다.
    useEffect(() => () => audioRef.current?.pause(), []);

    /*
        챔피언이 바뀌거나, 자동 재생을 켜고 끄거나, 다른 탭에 다녀올 때마다 실행된다.
        자동 재생이 켜져 있으면 지금 챔피언의 대사를 틀고, 아니면 나오던 소리를 바로 멈춘다.
        새로고침하거나 링크로 막 들어온 직후(아직 아무것도 누르지 않았을 때)에는 틀지 않는다.
    */
    useEffect(() => {
        if (autoPlay && visible && current && touched) playVoice(current);
        else audioRef.current?.pause();
    }, [champId, autoPlay, visible]);

    // 아이콘·관련 챔피언 클릭 / 검색: 고른 챔피언이 전체 목록에서 몇 번째인지 찾아 바꾼다.
    function selectChampion(c) {
        setIndex(champions.indexOf(c));
        // 카드 윗부분이 화면 위로 지나가 있으면(아래로 스크롤해서 읽던 중이면) 카드 맨 위로 올려 준다.
        if (mainRef.current && mainRef.current.getBoundingClientRect().top < 0) {
            mainRef.current.scrollIntoView({behavior: 'smooth', block: 'start'});
        }
    }

    // 검색창에서 엔터를 누르면 목록의 첫 번째 챔피언을 보여준다.
    function handleSubmit(e) {
        e.preventDefault();
        if (filtered.length > 0) selectChampion(filtered[0]);
    }

    // 링크로 들어오거나 이전/다음으로 넘겼을 때, 목록 안에서 지금 챔피언이 보이는 곳까지 스크롤한다.
    // scrollIntoView 는 페이지까지 같이 움직이므로 목록의 스크롤 값만 직접 바꾼다.
    useEffect(() => {
        const grid = gridRef.current;
        const active = grid?.querySelector('.active');
        if (!active) return;
        const box = grid.getBoundingClientRect();
        const item = active.getBoundingClientRect();
        if (item.top < box.top || item.bottom > box.bottom) grid.scrollTop += item.top - box.top - box.height / 2;
        if (item.left < box.left || item.right > box.right) grid.scrollLeft += item.left - box.left - box.width / 2;
    }, [champId]);

    // 선택된 챔피언이 바뀔 때마다 상세 정보(스킬·스킨 + 유니버스 스토리)를 요청한다.
    useEffect(() => {
        if (!champId) return;   // 전체 목록에서는 요청할 것이 없다
        let ignore = false;
        loadChampionDetail(champId)
            .then(data => { if (!ignore) setChampion(data); })
            .catch(() => { if (!ignore) setChampion({id: champId, failed: true}); });
        // 버튼을 빠르게 눌러 이전 요청이 늦게 도착하면 무시한다.
        return () => { ignore = true; };
    }, [champId]);

    return (
        <div className={current ? 'layout' : 'layout layout-all'}>
            <aside className="sidebar">
                {!current && <h2 className="all-title">{t('모든 챔피언', 'All champions')}</h2>}
                <div className="picker">
                    {/* input 이 하나뿐인 form 은 submit 버튼이 없어도 엔터를 누르면 onSubmit 이 실행된다. */}
                    <form className="search" onSubmit={handleSubmit}>
                        <Search size={16} strokeWidth={1.5} aria-hidden="true"/>
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder={t('챔피언 이름 검색', 'Search champions')}
                            aria-label={t('챔피언 검색', 'Search champions')}
                            autoComplete="off"
                            spellCheck="false"
                        />
                        {search && (
                            <button type="button" className="icon-btn" onClick={() => setSearch('')} aria-label={t('검색어 지우기', 'Clear search')}>
                                <X size={16} strokeWidth={1.5}/>
                            </button>
                        )}
                    </form>

                    <div className="filters">
                        <select value={role} onChange={e => setRole(e.target.value)} aria-label={t('역할', 'Role')}>
                            <option value="">{t('모든 역할', 'All roles')}</option>
                            {Object.entries(TAG_NAMES).map(([tag, label]) => <option key={tag} value={tag}>{label}</option>)}
                        </select>
                        {factions && (
                            <select value={region} onChange={e => setRegion(e.target.value)} aria-label={t('지역', 'Region')}>
                                <option value="">{t('모든 지역', 'All regions')}</option>
                                {sortRegions(factions).map(f => (
                                    <option key={f.slug} value={f.slug}>
                                        {f.name} ({champions.filter(c => c.faction === f.slug).length})
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>

                    <div className="nav">
                        <span className="count">
                            {filtered.length === champions.length ? (current ? `${index + 1} / ${champions.length}` : t(`${champions.length}명`, `${champions.length} champions`)) : t(`${filtered.length}명 찾음`, `${filtered.length} found`)}
                        </span>
                        {current && (
                            <>
                                <button className="icon-btn" onClick={() => setIndex(index - 1)} disabled={index === 0} aria-label={t('이전 챔피언', 'Previous champion')}>
                                    <ChevronLeft size={18} strokeWidth={1.5}/>
                                </button>
                                <button className="icon-btn" onClick={() => setIndex(index + 1)} disabled={index === champions.length - 1} aria-label={t('다음 챔피언', 'Next champion')}>
                                    <ChevronRight size={18} strokeWidth={1.5}/>
                                </button>
                            </>
                        )}
                    </div>
                </div>

                <div className="champ-grid" ref={gridRef}>
                    {filtered.length === 0 && <p className="muted empty">{t('조건에 맞는 챔피언이 없어요.', 'No champions match.')}</p>}
                    {filtered.map(c => (
                        <button
                            key={c.id}
                            className={c.id === champId ? 'champ active' : 'champ'}
                            onClick={() => selectChampion(c)}
                            title={`${c.name} (${c.otherName})`}
                        >
                            <img src={iconUrl(c)} alt="" loading="lazy"/>
                            <span>{c.name}</span>
                        </button>
                    ))}
                </div>
            </aside>

            {current && <main ref={mainRef} className="dex-main">
                {/* 아직 응답이 오지 않았거나, 이전 챔피언의 데이터라면 로딩 문구를 보여준다. */}
                {/* key 가 바뀌면 ChampionCard 를 새로 만든다. 다른 챔피언으로 넘어가면 선택한 스킨·펼친 스토리가 처음 값으로 돌아간다. */}
                {champion?.id !== champId ? (
                    <div className="center-msg"><div className="spinner"/>{t('불러오는 중', 'Loading')}</div>
                ) : champion.failed ? (
                    <div className="center-msg">{t('상세 정보를 불러오지 못했어요. 다른 챔피언을 눌렀다가 다시 시도해 주세요.', 'Could not load the details. Pick another champion, then try again.')}</div>
                ) : (
                    <ChampionCard
                        key={champion.id}
                        champion={champion}
                        summary={current}
                        faction={faction}
                        champions={champions}
                        onSelect={selectChampion}
                        onOpenRegion={onOpenRegion}
                        onOpenStory={onOpenStory}
                        canPlay={CAN_PLAY_OGG}
                        playing={playing}
                        onPlayVoice={() => (playing ? audioRef.current.pause() : playVoice(current))}
                    />
                )}
            </main>}
        </div>
    );
}
