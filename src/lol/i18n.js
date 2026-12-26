/*
    언어 설정 (한국어 기본 / 영어)
    - 화면 글자는 t('한국어', 'English') 처럼 두 언어를 나란히 적는다. 지금 언어에 맞는 쪽이 나온다.
    - 언어를 바꾸면 페이지를 새로 읽는다. 이름·이야기·소설 목록을 전부 그 언어로 다시 받아야 하기 때문이다.
    - 영어일 때는 주소에 ?lang=en 이 붙어서, 그 링크를 받은 사람도 영어로 보게 된다.
*/
const LANG_STORE = 'lol-lang';

function readLang() {
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (fromUrl === 'ko' || fromUrl === 'en') return fromUrl;
    try {
        return localStorage.getItem(LANG_STORE) === 'en' ? 'en' : 'ko';
    } catch {
        return 'ko';
    }
}

export const lang = readLang();
document.documentElement.lang = lang;   // 화면 읽기 프로그램과 styles.css 가 이 값을 본다

export const t = (ko, en) => (lang === 'en' ? en : ko);

// 영어 개수 표현: plural(1, 'event') → '1 event', plural(3, 'story', 'stories') → '3 stories'
export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function switchLang(next) {
    try {
        localStorage.setItem(LANG_STORE, next);
    } catch {
        // 저장이 막혀 있어도 주소의 ?lang= 으로 동작한다
    }
    const url = new URL(window.location.href);
    if (next === 'en') url.searchParams.set('lang', 'en');
    else url.searchParams.delete('lang');
    if (url.href === window.location.href) window.location.reload();
    else window.location.assign(url);
}
