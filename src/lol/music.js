import { CAN_PLAY_OGG, isTouched, onNextTouch } from './sound.js';

/*
    배경 음악
    라이엇의 카드 게임 '레전드 오브 룬테라'는 지역마다 게임판이 있고, 게임판마다 그 지역의 음악이 있다.
    CommunityDragon 이 공개한 그 게임 파일을 그대로 가져와 튼다. (이 저장소에는 음악 파일을 넣지 않는다)

    [파일 이름, 소리 크기, 폴더]
      - 파일 이름은 숫자뿐이라, 게임 안의 음악 연결표(Board 상태 → 곡)를 읽어서 지역을 찾았다.
      - 소리 크기는 곡마다 녹음 크기가 달라서, 비슷하게 들리도록 재서 맞춘 값이다. (0 ~ 1)
      - 폴더는 적지 않으면 stage1 이다.
    첫 화면의 메인 테마(home)는 특정 지역이 아닌 기본 게임판(소환사의 협곡)의 웅장한 곡이다.
    이쉬탈과 공허는 게임판이 없어 전용 음악도 없다. 이런 곳에서도 메인 테마를 튼다.
*/
const BASE = 'https://explore.communitydragon.org/lor/latest/audio';
const LOUDNESS = 1.2;   // 음악 전체 크기. 더 크게 하려면 올리고 작게 하려면 내린다. (1.37 을 넘으면 가장 조용한 곡부터 더 커지지 않는다)
const TRACKS = {
    home: [['324ca101', 0.27, 'stage0'], ['3e655233', 0.32, 'stage0'], ['162e2f04', 0.4, 'stage0']],
    demacia: [
        ['2e53e49e', 0.28], ['19fa95b6', 0.3], ['322f1af4', 0.32],
        ['36a13968', 0.3], ['3445afa5', 0.26], ['11b61b8d', 0.2],   // 가렌 게임판
    ],
    noxus: [['124773c0', 0.35], ['38986d88', 0.32], ['2fcbb776', 0.38]],
    ionia: [
        ['183f365f', 0.46], ['27511caf', 0.31], ['0d06ff29', 0.37],
        ['3f0593ae', 0.25], ['0101d630', 0.42], ['11b9308b', 0.3],   // 아리 게임판
        ['17a79199', 0.27], ['0a27f923', 0.31], ['306d2dd0', 0.27],   // 리 신 게임판
    ],
    freljord: [['265bd8f2', 0.27], ['370b6f12', 0.28], ['2fba51bc', 0.21]],
    shurima: [
        ['3915b2f9', 0.46], ['302379d2', 0.67], ['2cf52d49', 0.68],
        ['1c15e7f5', 0.23], ['141a9f7c', 0.33], ['1b0b44c3', 0.62],   // 다르킨 게임판
        ['1a9d76da', 0.45], ['0014c216', 0.4], ['1b7fb032', 0.42],   // 질리언 게임판 (시간의 사원)
    ],
    bilgewater: [
        ['2d811546', 0.47], ['388850b6', 0.45], ['16dc4f27', 0.42],
        ['251c2556', 0.46], ['1ea9b304', 0.65], ['2877058b', 0.73],   // 파이크 게임판
    ],
    'shadow-isles': [
        ['28e1ecc6', 0.56], ['3add7d06', 0.33], ['29312744', 0.5],
        ['0fe05ce0', 0.41], ['218975c2', 0.56], ['3b2a054d', 0.41],   // 빛의 감시자 게임판
    ],
    'mount-targon': [['0bfccf9f', 0.26], ['1177e0af', 0.28], ['3834d9f2', 0.28]],
    piltover: [['022a1931', 0.41], ['0c1c0f5a', 0.42], ['061b964e', 0.37]],
    zaun: [
        ['37842c41', 0.38], ['2a2653a1', 0.36], ['0864a1c4', 0.35],
        ['191a3d21', 0.4], ['2e56fb03', 0.39], ['25f8be9d', 0.35],   // 징크스 게임판
    ],
    'bandle-city': [['340a1b9d', 0.3], ['382ba875', 0.3], ['1c1cbea7', 0.32]],
};

/*
    곡이 끝나면 다음에 나올 곡들. 끝까지 다 돌면 처음 곡으로 돌아온다.
      - 지역: 그 지역의 곡을 다 튼 다음 메인 테마를 잇는다. (곡이 적은 지역도 같은 곡이 금방 되풀이되지 않게)
      - 첫 화면: 메인 테마 다음에 지역을 하나씩 돌아가며 그 지역의 첫 곡을 튼다.
*/
function playlist(key) {
    if (key !== 'home') return [...TRACKS[key], ...TRACKS.home];
    const regions = Object.keys(TRACKS).filter(k => k !== 'home');
    return [...TRACKS.home, ...regions.map(k => TRACKS[k][0])];
}

// 지역 목록에서 음악이 있는 첫 지역을 고른다. 하나도 없으면 메인 테마.
export const musicFor = (...regions) => regions.find(r => r && r !== 'home' && TRACKS[r]) ?? 'home';

let audio = null;        // 음악용 Audio 하나를 계속 다시 쓴다. 그래서 두 곡이 겹쳐 나오지 않는다.
let wanted = null;       // 지금 틀어야 하는 음악 (null = 끔)
let upNext = null;       // 지금 곡이 끝나면 틀 음악
let current = null;      // audio 에 들어 있는 음악
let trackVolume = 0;     // 지금 곡의 소리 크기
let ducked = false;      // 챔피언 대사가 나오는 중이라 음악을 줄였는지
let failures = 0;        // 잇달아 못 받은 횟수
let waiting = false;     // 화면을 누르기를 기다리는 중인지
let fadeTimer, switchTimer;
const turn = {};         // 화면(지역)마다 다음에 틀 곡 번호

const level = () => Math.min(trackVolume * LOUDNESS, 1) * (ducked ? 0.45 : 1);

// 소리 크기를 ms 동안 조금씩 바꾼다. 다 바뀌면 done 을 부른다.
function fadeTo(target, ms, done) {
    clearInterval(fadeTimer);
    const from = audio.volume;
    const startedAt = performance.now();
    fadeTimer = setInterval(() => {
        const progress = Math.min((performance.now() - startedAt) / ms, 1);
        audio.volume = from + (target - from) * progress;
        if (progress < 1) return;
        clearInterval(fadeTimer);
        done?.();
    }, 40);
}

function play() {
    audio.play()
        .then(() => {
            failures = 0;
            if (wanted === current && !document.hidden) fadeTo(level(), 2000);
        })
        .catch(e => {
            // 아직 아무것도 누르지 않은 페이지에서는 브라우저가 소리를 막는다. 누를 때 다시 해 본다.
            if (e.name === 'NotAllowedError') waitForTouch();
        });
}

function start(key) {
    const list = playlist(key);
    const n = turn[key] ?? 0;
    turn[key] = n + 1;
    const [file, volume, folder = 'stage1'] = list[n % list.length];
    clearInterval(fadeTimer);
    current = key;
    trackVolume = volume;
    audio.src = `${BASE}/${folder}/streams/${file}.ogg`;
    audio.volume = 0;
    play();
}

function waitForTouch() {
    if (waiting) return;
    waiting = true;
    onNextTouch(() => {
        waiting = false;
        clearTimeout(switchTimer);
        switchTimer = setTimeout(apply, 300);   // 음악을 끄려고 누른 것이면 소리가 나기 전에 취소된다
    });
}

// wanted 에 맞게 음악을 틀거나, 바꾸거나, 멈춘다.
function apply() {
    clearTimeout(switchTimer);
    if (!wanted) {
        if (audio && !audio.paused) fadeTo(0, 300, () => audio.pause());
        return;
    }
    if (document.hidden) return;   // 창으로 돌아오면 다시 불린다
    if (!isTouched()) return waitForTouch();

    if (!audio) {
        audio = new Audio();
        audio.addEventListener('ended', () => {
            if (!wanted) return;
            wanted = upNext;
            start(wanted);
        });
        audio.addEventListener('error', () => {
            current = null;
            failures += 1;
            if (wanted && failures < 3) switchTimer = setTimeout(apply, 1000);
        });
    }
    if (wanted === current) {
        if (audio.paused) play();
        else fadeTo(level(), 600);
    } else if (audio.paused) {
        start(wanted);
    } else {
        fadeTo(0, 1500, () => start(wanted));
    }
}

/*
    틀 음악을 정한다. key 는 TRACKS 의 이름이고, null 이면 끈다.
      - switchNow 가 true  : 듣던 곡을 서서히 줄이고 새 음악으로 바꾼다. (지역 · 사건 · 소설을 열었을 때)
      - switchNow 가 false : 듣던 곡은 그대로 두고, 끝나면 새 음악으로 잇는다. (챔피언을 고르는 중에 음악이 자꾸 끊기지 않게)
    켜고 끄는 것은 바로 하고, 곡을 바꾸는 것은 잠깐 기다린다. (빠르게 넘길 때마다 새로 받지 않게)
*/
export function setMusic(key, switchNow) {
    if (!CAN_PLAY_OGG) return;
    upNext = key;
    if (key && wanted && current && !switchNow) return;
    if (key === wanted) return;
    const switching = key && wanted;
    wanted = key;
    failures = 0;
    clearTimeout(switchTimer);
    if (switching) switchTimer = setTimeout(apply, 600);
    else apply();
}

// 챔피언 대사가 나오는 동안 음악을 작게 줄인다.
export function duckMusic(on) {
    if (on === ducked) return;
    ducked = on;
    if (audio && !audio.paused && wanted === current) fadeTo(level(), on ? 500 : 1500);
}

// 다른 창이나 다른 앱으로 가면 멈추고, 돌아오면 이어서 튼다.
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return apply();
    clearInterval(fadeTimer);
    audio?.pause();
});
