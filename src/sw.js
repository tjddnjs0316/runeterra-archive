/*
    서비스 워커: 웹앱(홈 화면에 설치한 룬록)이 빨리 열리고, 인터넷이 끊겨도 한 번 본 내용이 나오게 한다.
    화면과 따로 도는 파일이라 import 를 쓰지 않는다. FILES 와 VERSION 은 빌드할 때 vite.config.js 가 채운다.

    종류마다 다르게 저장한다.
      사이트 파일     설치할 때 한꺼번에 저장 (아래 FILES)
      화면(html)      늘 새로 받고, 인터넷이 없을 때만 저장해 둔 것을 쓴다 → 새로 배포하면 바로 반영된다
      챔피언·이야기 글  늘 새로 받고, 실패하면 저장해 둔 것을 쓴다
      그림·글꼴       내용이 바뀌지 않으므로 저장해 둔 것을 먼저 쓴다
      음악·대사·영상   저장하지 않는다 (용량이 크다)
*/
const VERSION = '__VERSION__';
const FILES = __FILES__;

const SITE = `site-${VERSION}`;    // 사이트 파일. 배포할 때마다 새 이름이 된다
const TEXT = 'text-v1';            // 챔피언 목록, 이야기
const PICTURES = 'pictures-v1';    // 챔피언 그림, 연대기 그림
const FONTS = 'fonts-v1';
const LIMIT = {[TEXT]: 400, [PICTURES]: 500, [FONTS]: 300};   // 저장할 개수. 넘으면 오래된 것부터 지운다

self.addEventListener('install', e => {
    // cache: 'reload' → 브라우저가 따로 들고 있던 옛 파일이 아니라 서버의 새 파일을 저장한다.
    e.waitUntil(caches.open(SITE).then(cache => cache.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))));
});

// 새 버전은 열려 있던 화면이 모두 닫힌 뒤에 바뀐다. 그래서 보고 있던 화면의 파일이 중간에 사라지지 않는다.
self.addEventListener('activate', e => {
    e.waitUntil((async () => {
        const keep = [SITE, TEXT, PICTURES, FONTS];
        for (const name of await caches.keys()) if (!keep.includes(name)) await caches.delete(name);
        await self.clients.claim();
    })());
});

const OURS = new Set(FILES.map(f => new URL(f, self.location).href));

// 이 주소를 어느 칸에 저장할지. 저장하지 않는 것은 null (목록에 없는 사이트 파일은 늘 서버에서 받는다)
function shelfOf(url) {
    if (OURS.has(url.href)) return SITE;
    if (url.origin === self.location.origin) return url.pathname.includes('/events/') ? PICTURES : null;
    if (url.hostname === 'ddragon.leagueoflegends.com') return url.pathname.includes('/img/') ? PICTURES : TEXT;
    if (url.hostname === 'universe-meeps.leagueoflegends.com') return TEXT;
    if (['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net'].includes(url.hostname)) return FONTS;
    return null;
}

async function save(shelf, url, res) {
    try {
        const cache = await caches.open(shelf);
        await cache.put(url, res);
        if (!LIMIT[shelf]) return;
        const keys = await cache.keys();
        for (const key of keys.slice(0, Math.max(0, keys.length - LIMIT[shelf]))) await cache.delete(key);
    } catch {
        // 저장 공간이 모자라도 화면은 그대로 나온다
    }
}

// 다른 사이트의 파일은 'cors' 로 받는다. 그냥 받으면 내용을 확인할 수 없어 실패한 응답까지 저장하게 된다.
const download = url => fetch(url, {mode: 'cors', credentials: 'omit'});

async function savedFirst(e, shelf, url) {
    const saved = await caches.match(url);
    if (saved) return saved;
    const res = await download(url);
    if (res.ok) e.waitUntil(save(shelf, url, res.clone()));
    return res;
}

async function newFirst(e, shelf, url) {
    try {
        const res = await download(url);
        if (res.ok) e.waitUntil(save(shelf, url, res.clone()));
        return res;
    } catch (error) {
        const saved = await caches.match(url);
        if (saved) return saved;
        throw error;
    }
}

self.addEventListener('fetch', e => {
    const {request} = e;
    if (request.method !== 'GET' || request.headers.has('range')) return;
    if (request.mode === 'navigate') {
        // ./ 는 설치할 때 저장한 첫 화면. 주소의 ?lang= 이나 #/… 는 화면이 직접 읽으므로 같은 파일이면 된다.
        e.respondWith(fetch(request).catch(async () => (await caches.match('./')) ?? Response.error()));
        return;
    }
    const url = new URL(request.url);
    const shelf = shelfOf(url);
    if (!shelf) return;
    e.respondWith(shelf === TEXT ? newFirst(e, shelf, request.url) : savedFirst(e, shelf, request.url));
});

// 처음 온 날에는 서비스 워커가 켜지기 전에 받은 글과 그림이 있다. 화면이 그 주소를 알려 주면 마저 저장한다.
self.addEventListener('message', e => {
    if (!Array.isArray(e.data?.seen)) return;
    e.waitUntil((async () => {
        for (const link of e.data.seen) {
            const shelf = shelfOf(new URL(link));
            if (!shelf || shelf === SITE || await caches.match(link)) continue;
            const res = await download(link).catch(() => null);
            if (res?.ok) await save(shelf, link, res);
        }
    })());
});
