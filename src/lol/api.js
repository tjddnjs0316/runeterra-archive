/*
    데이터 요청과 공통 도구를 모아 둔 파일
    [Data Dragon] https://developer.riotgames.com/docs/lol#data-dragon : 이름, 칭호, 역할, 원화
    [유니버스]   https://universe.leagueoflegends.com/ko_KR/        : 소속 지역, 지역 소개, 전체 스토리, 대표 대사, 관련 챔피언
                 (공식 문서가 있는 API 는 아니라서, 실패해도 도감은 보이게 만든다.)
*/

import { lang, t } from './i18n.js';

const DDRAGON = 'https://ddragon.leagueoflegends.com';
const CDN = `${DDRAGON}/cdn`;
const MEEPS = 'https://universe-meeps.leagueoflegends.com/v1';
const UNIVERSE = `${MEEPS}/${t('ko_kr', 'en_us')}`;
const LANG = t('ko_KR', 'en_US');
const OTHER_LANG = t('en_US', 'ko_KR');   // 이름 검색용으로 다른 언어 이름도 받는다
export const universeLink = (path, l = lang) => `https://universe.leagueoflegends.com/${l === 'en' ? 'en_US' : 'ko_KR'}/${path}/`;

// 버전: 시작할 때 versions.json 에서 최신 버전을 받아 바꾼다. 요청이 실패하면 이 값을 그대로 쓴다.
// 배포한 뒤에도 패치마다 코드를 고치지 않아도 된다.
let version = '16.23.1';
export async function loadVersion() {
    try {
        const list = await fetch(`${DDRAGON}/api/versions.json`).then(res => res.json());
        version = list[0];
    } catch {
        // 실패하면 기본값 사용
    }
    return version;
}

// 이미지 주소 만들기
export const iconUrl = c => `${CDN}/${version}/img/champion/${c.image.full}`;
// 인물이 가운데 오도록 자른 원화. 좁은 칸에 넣을 때 쓴다.
export const centeredUrl = id => `${CDN}/img/champion/centered/${id}_0.jpg`;
export const splashUrl = (id, num = 0) => `${CDN}/img/champion/splash/${id}_${num}.jpg`;

// 유니버스 그림은 원본이 1MB 를 넘기도 해서, 필요한 너비로 줄여서 받는다. (이미지 서버가 w 값을 지원한다)
export function sizedImage(url, width) {
    if (!url?.includes('cmsassets.rgpub.io')) return url;
    return `${url}${url.includes('?') ? '&' : '?'}w=${width}&q=80&auto=format`;
}

// 챔피언 선택 대사 (보고 있는 언어의 음성. default 가 영어다)
// Data Dragon 에는 소리가 없어서, 게임 파일을 공개하는 CommunityDragon 의 파일을 쓴다.
// 파일 이름은 영문 id 가 아니라 숫자 key 이다. (가렌 = 86) key 는 champion.json 에 들어 있다.
export const voiceUrl = c =>
    `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/${t('ko_kr', 'default')}/v1/champion-choose-vo/${c.key}.ogg`;

// tags(역할)는 ko_KR 로 요청해도 영어로 오므로 직접 바꿔준다.
export const TAG_NAMES = lang === 'en' ? {
    Fighter: 'Fighter', Tank: 'Tank', Mage: 'Mage',
    Assassin: 'Assassin', Marksman: 'Marksman', Support: 'Support',
} : {
    Fighter: '전사', Tank: '탱커', Mage: '마법사',
    Assassin: '암살자', Marksman: '원거리 딜러', Support: '서포터',
};

// 유니버스 주소의 챔피언 이름(slug)은 대부분 Data Dragon id 를 소문자로 바꾼 것과 같다. (Garen -> garen)
// 다른 챔피언만 따로 적어 둔다.
const SLUG_FIX = {Renata: 'renataglasc'};
export function toSlug(id) {
    return SLUG_FIX[id] ?? id.toLowerCase();
}

/*
    대표 그림을 바꿔 쓰는 지역
    유니버스가 정해 둔 그림이 지역 분위기를 잘 못 보여줘서, 같은 지역 페이지의 풍경 그림으로 바꿨다.
*/
const UNIVERSE_IMAGES = 'https://cmsassets.rgpub.io/sanity/images/dsfx7636';
const REGION_IMAGES = {
    // 「밴들 나무」 요들들이 모인 나무집
    'bandle-city': `${UNIVERSE_IMAGES}/universe/f1e3c6d09e5dfa75a7c3a786e87757a04499d76a-800x491.jpg?accountingTag=LoL`,
    // 「고지대」 등불 켜진 부둣가 술집과 배
    bilgewater: `${UNIVERSE_IMAGES}/universe/b2d3089700d3bcce2b7681904ca0329d5ea1532f-1920x828.jpg?accountingTag=LoL`,
    // 「더불어 사는 삶」 붉은 들판을 걷는 사람과 거대한 짐승
    ionia: `${UNIVERSE_IMAGES}/universe_live/d02f8eb694965633cdfbfe16a70d581a76e4b302-1920x864.jpg?accountingTag=LoL`,
    // 「진델로의 '미지의 룬테라'」 거리에 놓인 거대한 기계 구슬
    piltover: `${UNIVERSE_IMAGES}/universe/3f39c550d19ef1db58bcbdc879c872d2c1674e96-1920x1078.jpg?accountingTag=LoL`,
    // 모래 속에서 솟아오른 도시와 태양 원판
    shurima: `${UNIVERSE_IMAGES}/universe/e0805e2d0b20f06b7fa6ecfc03a4adfaa7627bd1-1920x833.jpg?accountingTag=LoL`,
    // 「대광장」 통치자의 임명식에 모인 데마시아 시민들
    demacia: `${UNIVERSE_IMAGES}/universe_live/e642b245f57dc2457f41c147a3ec9cd9a5fe4712-1795x1010.jpg?accountingTag=LoL`,
    // 녹서스 도시 전경. 유니버스 대표 그림과 같은 풍경을 더 넓게 그린 것
    noxus: `${UNIVERSE_IMAGES}/universe_live/b824f0dbbab967b775a12053e3e5a912e5c3de5b-1920x653.jpg?accountingTag=LoL`,
    // 무소속은 유니버스에 지역 페이지가 없어서 직접 고른 그림을 쓴다. (public/regions 폴더에 있는 파일)
    // 갈림길에 선 라이즈와 하늘의 별의 용
    unaffiliated: './regions/unaffiliated.webp',
};

// 넓은 칸에서는 그림 위아래가 잘린다. 얼굴이나 건물 꼭대기가 위쪽에 있는 그림은 위쪽을 보여준다.
const IMAGE_POSITIONS = {demacia: 'center 10%', unaffiliated: 'center 25%'};

// 어느 지역에도 속하지 않은 챔피언은 'unaffiliated' 로 온다. 지역 목록에는 없으므로 직접 만든다. (설명은 직접 쓴 글)
const UNAFFILIATED = {
    slug: 'unaffiliated',
    name: t('무소속', 'Unaffiliated'),
    description: t(
        '특정 지역에 속하지 않고 룬테라 곳곳을 떠도는 챔피언들이다. 별을 만드는 용, 시간을 다루는 마법사, 세계를 떠도는 방랑자처럼 한 나라의 이야기로 묶을 수 없는 존재들이 여기에 속한다.',
        'Champions who belong to no single region and roam all of Runeterra. A dragon who forges stars, a mage who bends time, wanderers who cross the world: their stories cannot be tied to one land.',
    ),
    image: REGION_IMAGES.unaffiliated,
    imagePosition: IMAGE_POSITIONS.unaffiliated,
};

// HTML 태그를 지우고 글자만 남긴다. &nbsp; 같은 HTML 기호도 원래 글자로 바꾼다.
const ENTITIES = {nbsp: ' ', amp: '&', quot: '"', apos: "'", lt: '<', gt: '>'};
export function stripTags(text = '') {
    return text
        .replace(/<br\s*\/?>/gi, ' ')
        .replace(/<[^>]+>/g, '')
        .replace(/&(nbsp|amp|quot|apos|lt|gt);/g, (_, name) => ENTITIES[name])
        // 번호로 적힌 기호: &#10003; → ✓, &#x2019; → ’ (x 가 붙으면 16진수)
        .replace(/&#(x?)([\da-f]+);/gi, (_, hex, num) => String.fromCodePoint(parseInt(num, hex ? 16 : 10)))
        .trim();
}

// "<p>문단1</p><p>문단2</p>" → ['문단1', '문단2']  (<br><br> 로 띄운 곳도 문단으로 나눈다)
export function toParagraphs(html = '') {
    return html.split(/<\/p>|(?:<br\s*\/?>\s*){2,}/i).map(stripTags).filter(p => p !== '');
}

// 배열을 무작위로 섞은 새 배열 (피셔-예이츠 셔플)
export function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

/*
    전체 목록 요청: 보고 있는 언어 목록, 다른 언어 목록, 유니버스 목록을 Promise.all 로 동시에 요청한다.
    돌려주는 값
      champions : 이름순 배열. 각 챔피언에 otherName(다른 언어 이름. 한국어로 볼 때는 영어 이름), slug(유니버스 이름), faction(지역 slug) 이 붙는다.
      factions  : { demacia: { slug, name, description, image }, ... }  (유니버스 실패 시 null)
*/
export async function loadChampionList() {
    await loadVersion();
    const [mainJson, otherJson, uniJson] = await Promise.all([
        fetch(`${CDN}/${version}/data/${LANG}/champion.json`).then(res => res.json()),
        fetch(`${CDN}/${version}/data/${OTHER_LANG}/champion.json`).then(res => res.json()),
        fetch(`${UNIVERSE}/search/index.json`).then(res => res.json()).catch(() => null),
    ]);

    // "챔피언 slug → 지역 slug" 표  { garen: 'demacia', gangplank: 'bilgewater', ... }
    const factionOf = {};
    let factions = null;
    if (uniJson) {
        uniJson.champions.forEach(c => { factionOf[c.slug] = c['associated-faction-slug']; });
        factions = {unaffiliated: UNAFFILIATED};
        uniJson.factions.forEach(f => {
            factions[f.slug] = {
                slug: f.slug,
                name: f.name,
                description: stripTags(f.description),
                image: REGION_IMAGES[f.slug] ?? f.image?.uri,
                imagePosition: IMAGE_POSITIONS[f.slug],
            };
        });
    }

    const champions = Object.values(mainJson.data).map(c => {
        const slug = toSlug(c.id);
        return {
            ...c,
            otherName: otherJson.data[c.id].name,
            slug,
            faction: uniJson ? (factionOf[slug] || 'unaffiliated') : null,
        };
    });
    champions.sort((a, b) => a.name.localeCompare(b.name, lang));
    return {champions, factions};
}

/*
    지역 상세: 소개글, 대표 이미지, 「룬테라 이야기」 같은 영상, 풍경 갤러리, 만화 링크
    modules 배열에 type 별로 섞여 오므로 종류별로 나눠서 돌려준다.
*/
export async function loadFaction(slug) {
    const json = await fetch(`${UNIVERSE}/factions/${slug}/index.json`).then(res => res.json());
    const modules = json.modules ?? [];
    return {
        overview: toParagraphs(json.faction.overview?.short),
        image: json.faction.image?.uri ?? null,
        videos: modules.filter(m => m.type === 'featured-video' && youtubeId(m.uri)).map(m => ({
            title: m.title,
            description: stripTags(m.description ?? ''),
            youtube: youtubeId(m.uri),
        })),
        galleries: modules.filter(m => m.type === 'image-gallery' && m.assets?.length).map(m => ({
            title: m['section-title'] || t('풍경', 'Scenery'),
            images: m.assets.map(a => ({src: a.uri, caption: a.title})),
        })),
        comics: modules.filter(m => m.type === 'link-out' && m.url).map(m => ({
            title: m.title,
            description: stripTags(m.description ?? ''),
            url: `https://universe.leagueoflegends.com${m.url}`,
            image: m.background?.uri ?? null,
        })),
    };
}

// 유튜브 주소에서 영상 id(11글자)만 뽑는다. watch?v=ID, youtu.be/ID 두 모양 모두
export function youtubeId(url = '') {
    return url.match(/(?:v=|youtu\.be\/)([\w-]{11})/)?.[1] ?? null;
}

// 지역별 단편 소설 목록 (scripts/build-stories.mjs 로 만든 파일)
// 동적 import: 처음 필요할 때 따로 내려받는다. (첫 화면을 가볍게 하려고) 한 번 받으면 다시 받지 않는다.
let storiesPromise = null;
export function loadStories() {
    storiesPromise ??= lang === 'en'
        // 영어: 제목·소개만 영어 파일로 덮어쓴다.
        ? Promise.all([import('./stories.json'), import('./en/stories.json')])
            .then(([ko, en]) => ko.default.map(s => ({...s, ...en.default[s.slug]})))
        : import('./stories.json').then(m => m.default);
    return storiesPromise;
}

/*
    단편 소설 본문
    story-sections(장) → story-subsections(단락 묶음) → content(HTML) 모양이다.
    <hr> 은 장면이 바뀌는 곳이라 '***' 문단으로 바꿔 둔다.
    storyLang : 소설 창에서 사이트 언어와 따로 고를 수 있다. ('ko' / 'en')
    라이엇 한국어판이 없는 소설은 storyTranslations.json 에 직접 옮긴 글을 쓴다. (translated: true)
*/
export async function loadStory(slug, storyLang = lang) {
    if (storyLang === 'ko') {
        const own = (await import('./storyTranslations.json')).default[slug];
        if (own?.paragraphs) return {title: own.title, translated: true, sections: [{title: null, paragraphs: own.paragraphs}]};
    }
    const url = `${MEEPS}/${storyLang === 'en' ? 'en_us' : 'ko_kr'}/story/${slug}/index.json`;
    const request = () => fetch(url).then(res => {
        if (!res.ok) throw new Error(`${res.status} ${url}`);
        return res.json();
    });
    // 인터넷이 잠깐 끊긴 것일 수 있으니, 실패하면 1초 뒤에 한 번만 더 요청한다.
    const json = await request().catch(async () => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        return request();
    });
    return {
        title: json.story.title,
        sections: json.story['story-sections'].map(sec => ({
            title: sec.title,
            image: sec['background-image']?.uri ?? null,
            paragraphs: sec['story-subsections']
                // 글 없이 장식 그림만 있는 칸은 content 가 null 로 온다. 건너뛰지 않으면 소설 전체가 안 열린다.
                .filter(sub => sub.content)
                // <hr class='story-divider' /> 처럼 속성이 붙어 오기도 해서 <hr ...> 전체를 찾는다.
                .map(sub => sub.content.replace(/<hr[^>]*>/gi, '</p>***</p>'))
                .flatMap(html => toParagraphs(html)),
        })),
    };
}

// 챔피언 상세 (칭호·짧은 이야기)만 요청
export async function loadChampionData(id) {
    const json = await fetch(`${CDN}/${version}/data/${LANG}/champion/${id}.json`).then(res => res.json());
    return json.data[id];
}

// 챔피언 상세 + 유니버스 스토리를 동시에 요청해서 하나로 합친다.
export async function loadChampionDetail(id) {
    const [data, uniJson] = await Promise.all([
        loadChampionData(id),
        fetch(`${UNIVERSE}/champions/${toSlug(id)}/index.json`).then(res => res.json()).catch(() => null),
    ]);
    return {
        ...data,
        story: uniJson?.champion ?? null,
        related: uniJson?.['related-champions'] ?? [],
    };
}
