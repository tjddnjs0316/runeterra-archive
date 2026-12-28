/*
    소리를 내는 곳(챔피언 대사, 배경 음악)이 같이 쓰는 것들
*/
import { OggPlayer } from './oggPlayer.js';

// 이 브라우저가 ogg(Vorbis) 소리를 스스로 재생할 수 있는지. 빈 글자('')면 못 한다.
const NATIVE_OGG = typeof Audio !== 'undefined' && new Audio().canPlayType('audio/ogg; codecs="vorbis"') !== '';

/*
    아이폰·아이패드·맥 사파리는 ogg 를 못 틀거나, 틀어도 소리 크기를 못 바꾼다.
    그래서 애플 브라우저에서는 파일을 직접 풀어서 트는 재생기(oggPlayer.js)를 쓴다.
    (아이폰은 크롬 앱도 속은 사파리와 같아서 navigator.vendor 가 모두 Apple 이다)
*/
const USE_DECODER = /^Apple/.test(navigator.vendor) || !NATIVE_OGG;

export const CAN_PLAY_OGG = USE_DECODER
    ? typeof WebAssembly !== 'undefined' && typeof AudioContext !== 'undefined'
    : NATIVE_OGG;

// 소리 크기를 다루는 Web Audio. 아이폰은 여러 개 만들면 말썽이 나서 하나를 같이 쓴다.
let ctx = null;
export function getAudioContext() {
    if (!ctx) {
        // 파일이 모두 48000Hz 라서 똑같이 맞춘다. 다르면 이어 붙인 자리에서 '틱' 소리가 날 수 있다.
        ctx = USE_DECODER ? new AudioContext({sampleRate: 48000}) : new AudioContext();
        setSession('ambient');
    }
    return ctx;
}

// 재생기 하나를 만들어 output 으로 소리를 보낸다. 둘 다 <audio> 처럼 play, pause, src, currentTime 을 쓴다.
export function createPlayer(output) {
    const context = getAudioContext();
    if (USE_DECODER) return new OggPlayer(context, output);
    const audio = new Audio();
    audio.preload = 'auto';
    audio.crossOrigin = 'anonymous';   // 다른 사이트의 소리를 Web Audio 로 다루려면 필요하다
    context.createMediaElementSource(audio).connect(output);
    return audio;
}

/*
    아이폰의 무음 모드
    ambient  : 무음 모드를 따른다. 저절로 시작한 음악이 조용한 곳에서 울리지 않게, 처음에는 이것으로 둔다.
    playback : 무음 모드여도 소리가 난다. 음악·다음 곡·대사 버튼을 직접 눌렀을 때만 쓴다.
    다른 기기에는 이 기능이 없어서 아무 일도 하지 않는다.
*/
function setSession(type) {
    try {
        if (navigator.audioSession) navigator.audioSession.type = type;
    } catch {
        // 바꿀 수 없으면 기기가 정한 대로 둔다
    }
}
export const playEvenIfMuted = () => setSession('playback');
