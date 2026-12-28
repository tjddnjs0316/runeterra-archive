import { CAN_PLAY_OGG } from './sound.js';

/*
    배경 음악
    라이엇의 카드 게임 '레전드 오브 룬테라'의 소환사의 협곡 게임판 음악 세 곡을 차례로 튼다.
    어느 화면에 가도 끊기지 않고 이어지고, 끝까지 다 돌면 처음 곡으로 돌아온다.
    CommunityDragon 이 공개한 게임 파일을 그대로 가져와 튼다. (이 저장소에는 음악 파일을 넣지 않는다)

    [파일 이름, 소리 크기, 시작(초), 끝(초)]
      - 소리 크기는 곡마다 녹음 크기가 달라서, 비슷하게 들리도록 재서 맞춘 값이다.
      - 곡의 앞뒤에는 몇 초씩 아무 소리도 없는 부분이 있어서, 소리가 있는 부분만 재서 적었다.
*/
const BASE = 'https://explore.communitydragon.org/lor/latest/audio/stage0/streams/';
const TRACKS = [
    ['324ca101.ogg', 0.27, 5.3, 173.1],
    ['3e655233.ogg', 0.32, 4.9, 207.2],
    ['162e2f04.ogg', 0.4, 6.6, 520.3],
];

const LOUDNESS = 1.2;       // 음악 전체 크기. 더 크게 하려면 올리고 작게 하려면 내린다.
const START_FADE = 0.8;     // 처음 켤 때 소리가 커지는 시간(초)
const SWITCH_FADE = 2;      // 다음 곡으로 넘어갈 때 두 곡이 겹치는 시간(초)
const SKIP_FADE = 0.6;      // '다음 곡'을 눌렀을 때

/*
    재생기를 두 대 두고 번갈아 쓴다. (DJ 처럼)
    새 곡은 쉬고 있는 재생기에서 준비하고, 그 곡의 소리가 정말 나기 시작하면 그때 듣던 곡을 줄인다.
    그래서 인터넷이 느려도 두 곡 사이에 조용한 틈이 생기지 않는다.
*/
let ctx = null;             // 소리 크기를 다루는 Web Audio
let master = null;          // 전체 크기 (대사가 나올 때 줄인다)
let decks = [];             // { audio, gain, track, fade, stopTimer }
let active = null;          // 지금 들리는 재생기
let loading = null;         // 새 곡을 준비하는 재생기

let wanted = false;         // 음악을 켜 두었는지
let turn = 0;               // 다음에 틀 곡 번호
let ducked = false;         // 챔피언 대사가 나오는 중인지
let held = false;           // 지역 영상을 보는 중인지
let failures = 0;           // 잇달아 못 받은 횟수
let busyUntil = 0;          // 두 곡이 겹쳐 바뀌는 중이면, 그게 끝나는 시각
let timer;

// 브라우저가 소리를 막고 있는지. 화면의 버튼이 이 값을 보고 모양을 바꾼다.
let blocked = false;
const listeners = new Set();
export const isMusicBlocked = () => blocked;
export function watchMusic(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
}

function setBlocked(value) {
    if (blocked === value) return;
    blocked = value;
    listeners.forEach(fn => fn());
}

function setup() {
    if (ctx) return;
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = ducked ? 0.45 : 1;
    master.connect(ctx.destination);
    decks = [0, 1].map(() => {
        const audio = new Audio();
        audio.crossOrigin = 'anonymous';   // 다른 사이트의 소리를 Web Audio 로 다루려면 필요하다
        const gain = ctx.createGain();
        gain.gain.value = 0;
        ctx.createMediaElementSource(audio).connect(gain).connect(master);
        const deck = {audio, gain, track: null, fade: 0, stopTimer: 0};
        // 앞의 무음을 건너뛴다.
        audio.addEventListener('loadedmetadata', () => { audio.currentTime = deck.track[2]; });
        ['playing', 'seeked', 'timeupdate'].forEach(type => audio.addEventListener(type, () => onProgress(deck)));
        audio.addEventListener('ended', () => { if (deck === active && !loading) playNext(SWITCH_FADE); });
        audio.addEventListener('error', () => onError(deck));
        return deck;
    });
}

// 소리 크기를 지금 값에서 target 까지 seconds 초 동안 고르게 바꾼다.
function ramp(param, target, seconds) {
    const now = ctx.currentTime;
    const from = param.value;
    param.cancelScheduledValues(now);
    param.setValueAtTime(from, now);
    param.linearRampToValueAtTime(target, now + seconds);
}

const fullVolume = deck => deck.track[1] * LOUDNESS;

function fadeIn(deck, seconds) {
    clearTimeout(deck.stopTimer);
    ramp(deck.gain.gain, fullVolume(deck), seconds);
}

function fadeOut(deck, seconds) {
    clearTimeout(deck.stopTimer);
    ramp(deck.gain.gain, 0, seconds);
    deck.stopTimer = setTimeout(() => deck.audio.pause(), seconds * 1000 + 50);
}

function tryPlay(deck) {
    ctx.resume();
    deck.audio.play()
        .then(() => {
            setBlocked(false);
            setTimeout(() => { if (!silenced() && ctx.state !== 'running') setBlocked(true); }, 500);   // 곡은 도는데 소리만 막힌 경우
        })
        .catch(e => {
            // 처음 들어온 사이트는, 화면을 한 번 누르기 전까지 브라우저가 소리를 막을 수 있다.
            if (e.name === 'NotAllowedError') setBlocked(true);
        });
}

// 준비하던 곡의 소리가 정말 나기 시작했는지, 듣던 곡이 끝나 가는지 살핀다.
function onProgress(deck) {
    const {audio, track} = deck;
    if (audio.paused || audio.seeking) return;
    if (deck === loading) {
        if (audio.currentTime < track[2] - 0.2 || ctx.state !== 'running') return;
        failures = 0;
        loading = null;
        switchTo(deck, deck.fade);
    } else if (deck === active && !loading && audio.currentTime > track[3] - SWITCH_FADE - 0.5) {
        playNext(SWITCH_FADE);
    }
}

// 들리는 곡을 deck 으로 바꾼다. 두 곡이 잠깐 겹치면서 넘어간다.
function switchTo(deck, seconds) {
    const old = active;
    active = deck;
    const overlap = old && old !== deck && !old.audio.paused;
    if (overlap) {
        fadeOut(old, seconds);
        busyUntil = performance.now() + seconds * 1000;
    }
    fadeIn(deck, overlap ? seconds : START_FADE);
}

function cancelLoading() {
    if (!loading) return;
    loading.audio.pause();
    loading = null;
}

// 쉬고 있는 재생기에 다음 곡을 올린다.
function load(fade) {
    cancelLoading();
    const deck = decks.find(d => d !== active);
    clearTimeout(deck.stopTimer);
    ramp(deck.gain.gain, 0, 0.02);
    deck.track = TRACKS[turn % TRACKS.length];
    deck.fade = fade;
    turn += 1;
    loading = deck;
    deck.audio.src = BASE + deck.track[0];
    tryPlay(deck);
}

// 다음 곡으로 넘어간다. 앞의 두 곡이 아직 겹쳐 있으면 끝날 때까지 기다린다.
function playNext(fade) {
    if (!wanted) return;
    clearTimeout(timer);
    const wait = busyUntil - performance.now();
    if (wait > 0) timer = setTimeout(() => load(fade), wait);
    else load(fade);
}

function onError(deck) {
    if (deck === active) active = null;
    else if (deck === loading) loading = null;
    else return;
    failures += 1;
    if (wanted && !loading && failures < 3) timer = setTimeout(update, 800);
}

const silenced = () => !wanted || held || document.hidden;

// 켜고 끈 상태에 맞춘다.
function update() {
    clearTimeout(timer);
    if (silenced()) {
        if (loading) turn -= 1;     // 준비하다 만 곡은 돌아왔을 때 다시 튼다
        cancelLoading();
        if (!active || active.audio.paused) return;
        if (document.hidden) decks.forEach(d => d.audio.pause());   // 숨은 창에서는 천천히 줄일 수 없어 바로 멈춘다
        else fadeOut(active, 0.3);
        return;
    }
    setup();
    if (active) {                   // 듣고 있거나 멈춰 둔 곡이 있으면 그 자리에서 잇는다
        fadeIn(active, 0.6);
        if (active.audio.paused) tryPlay(active);
    } else if (!loading) {
        load(START_FADE);
    }
}

// 음악을 켜고 끈다.
export function setMusic(on) {
    if (!CAN_PLAY_OGG || on === wanted) return;
    wanted = on;
    failures = 0;
    update();
}

// '다음 곡' 버튼
export function skipMusic() {
    if (silenced() || !ctx) return;
    failures = 0;
    ctx.resume();
    busyUntil = 0;
    playNext(SKIP_FADE);
}

// 챔피언 대사가 나오는 동안 음악을 작게 줄인다.
export function duckMusic(on) {
    if (on === ducked) return;
    ducked = on;
    if (ctx) ramp(master.gain, on ? 0.45 : 1, on ? 0.4 : 1.2);
}

// 지역 영상을 보는 동안 음악을 멈췄다가, 끝나면 이어서 튼다.
export function holdMusic(on) {
    if (on === held) return;
    held = on;
    update();
}

// 브라우저가 막아 둔 소리를 시작한다. 반드시 누르거나 키를 친 순간에 불러야 한다.
export function unblockMusic() {
    if (!blocked || silenced()) return;
    const deck = loading ?? active;
    if (deck) tryPlay(deck);
    else update();
}

// 막혀 있으면 화면 어디든 처음 누르는 순간 시작한다. 음악 버튼은 스스로 처리하므로 뺀다.
for (const type of ['pointerdown', 'pointerup', 'click', 'keydown']) {
    window.addEventListener(type, e => {
        if (blocked && !e.target.closest?.('.sound-toggle')) unblockMusic();
    }, true);
}

// 다른 창이나 다른 앱으로 가면 멈추고, 돌아오면 이어서 튼다.
document.addEventListener('visibilitychange', update);
