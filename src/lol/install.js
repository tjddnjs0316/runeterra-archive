import { lang } from './i18n.js';

/*
    웹앱 설치 (홈 화면에 룬록 추가)
    - 안드로이드 크롬·삼성 인터넷: 브라우저가 '설치할 수 있다'고 알려 주면(beforeinstallprompt) 그 창을 띄울 수 있다.
    - 아이폰·아이패드: 설치 창을 띄우는 기능이 없어서, 직접 추가하는 방법을 안내한다.
    - 카카오톡 같은 앱 안에서 연 화면: 설치가 안 되므로 브라우저로 열라고 안내한다.
*/
const ua = navigator.userAgent;
const isApple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);   // 아이패드는 자신을 맥이라고 한다
const insideOtherApp = /KAKAOTALK|NAVER\(|Instagram|FBAN|FBAV|Line\//i.test(ua);
export const guideKind = insideOtherApp ? 'other-app' : isApple ? 'apple' : 'android';

const installed = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;   // 이미 앱으로 연 화면인지
const isPhone = window.matchMedia('(pointer: coarse)').matches;                                            // 손가락으로 쓰는 기기인지
export const isApp = installed && isPhone;     // 앱 모양(위 막대, 아래 메뉴)으로 보여줄지. 컴퓨터에 설치하면 사이트 모양 그대로 쓴다

let installEvent = null;
let canInstall = isPhone && !installed;
const listeners = new Set();
const tell = () => listeners.forEach(f => f());

export const getCanInstall = () => canInstall;
export function watchInstall(f) {
    listeners.add(f);
    return () => listeners.delete(f);
}

window.addEventListener('beforeinstallprompt', e => {
    if (!isPhone) return;     // 컴퓨터에서는 브라우저 주소창의 설치 버튼에 맡긴다
    e.preventDefault();       // 저절로 뜨는 띠를 막고, 설치 버튼을 눌렀을 때 띄운다
    installEvent = e;
});
window.addEventListener('appinstalled', () => {
    installEvent = null;
    canInstall = false;
    tell();
});

// 설치 창을 띄운다. 띄울 수 없는 브라우저면 false 를 돌려준다. (그때는 방법을 안내한다)
export function askInstall() {
    if (!installEvent) return false;
    installEvent.prompt();
    installEvent = null;      // 한 번만 쓸 수 있다. 다시 설치할 수 있게 되면 브라우저가 또 알려 준다
    return true;
}

export function setupApp() {
    document.documentElement.classList.toggle('app', isApp);   // styles.css 가 앱 모양으로 바꿀 때 본다
    // 영어로 보는 사람에게는 영어 이름으로 설치되게 한다.
    if (lang === 'en') {
        document.querySelector('link[rel=manifest]').href = './manifest.en.webmanifest';
        document.querySelector('meta[name=apple-mobile-web-app-title]').content = 'RUNELOG';
    }
    // 개발 서버에서는 저장해 둔 옛 파일이 나오면 헷갈리므로 배포한 사이트에서만 켠다.
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    const firstVisit = !navigator.serviceWorker.controller;
    // 첫 화면을 받는 데 방해되지 않게, 화면이 다 뜬 뒤에 켠다.
    const start = () => navigator.serviceWorker.register('./sw.js')
        .then(() => navigator.serviceWorker.ready)
        .then(reg => {
            if (firstVisit) reg.active.postMessage({seen: performance.getEntriesByType('resource').map(r => r.name)});
        })
        .catch(() => {});     // 막혀 있어도 사이트는 그대로 쓸 수 있다
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, {once: true});
}
