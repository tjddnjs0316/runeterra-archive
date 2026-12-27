/*
    소리를 내는 곳(챔피언 대사, 배경 음악)이 같이 쓰는 것들
*/

// 이 브라우저가 ogg(Vorbis) 소리를 재생할 수 있는지. 빈 글자('')면 못 한다.
export const CAN_PLAY_OGG = typeof Audio !== 'undefined' && new Audio().canPlayType('audio/ogg; codecs="vorbis"') !== '';

// 페이지가 열린 뒤 한 번이라도 누르거나 키를 쳤는지. 새로고침하자마자 소리가 나지 않게 하는 데 쓴다.
let touched = false;
export const isTouched = () => touched;

// 다음에 화면을 누르거나 키를 칠 때 fn 을 한 번 실행한다.
export function onNextTouch(fn) {
    const types = ['pointerdown', 'keydown'];
    const run = () => {
        types.forEach(type => window.removeEventListener(type, run, true));
        fn();
    };
    types.forEach(type => window.addEventListener(type, run, true));
}
onNextTouch(() => { touched = true; });
