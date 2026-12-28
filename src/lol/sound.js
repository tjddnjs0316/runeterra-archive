/*
    소리를 내는 곳(챔피언 대사, 배경 음악)이 같이 쓰는 것들
*/

// 이 브라우저가 ogg(Vorbis) 소리를 재생할 수 있는지. 빈 글자('')면 못 한다.
export const CAN_PLAY_OGG = typeof Audio !== 'undefined' && new Audio().canPlayType('audio/ogg; codecs="vorbis"') !== '';
