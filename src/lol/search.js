// 챔피언 이름 검색. 한글 이름 '오공', 영어 이름 'wukong', 영문 id 'monkeyking', 초성 'ㅇㄱ' 모두 찾는다. (어느 언어로 보고 있어도)

/*
    한글은 글자를 치는 도중에 모양이 바뀐다.  '오공' 을 치면  ㅇ → 오 → 옥 → 오고 → 오공
    그대로 비교하면 '옥' 이나 '오고' 에서 결과가 사라졌다 나타나므로, 글자를 자음·모음으로 풀어서 비교한다.
        오공 → ㅇㅗㄱㅗㅇ ,  옥 → ㅇㅗㄱ  (앞부분이 같으니 찾을 수 있다)
*/
const FIRST = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
const MIDDLE = 'ㅏ ㅐ ㅑ ㅒ ㅓ ㅔ ㅕ ㅖ ㅗ ㅗㅏ ㅗㅐ ㅗㅣ ㅛ ㅜ ㅜㅓ ㅜㅔ ㅜㅣ ㅠ ㅡ ㅡㅣ ㅣ'.split(' ');
const LAST = ' ㄱ ㄲ ㄱㅅ ㄴ ㄴㅈ ㄴㅎ ㄷ ㄹ ㄹㄱ ㄹㅁ ㄹㅂ ㄹㅅ ㄹㅌ ㄹㅍ ㄹㅎ ㅁ ㅂ ㅂㅅ ㅅ ㅆ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ'.split(' ');
// 자음만 이어 치면 'ㄳ' 처럼 한 글자로 합쳐지기도 해서 다시 나눈다.
const PAIRS = {ㄳ: 'ㄱㅅ', ㄵ: 'ㄴㅈ', ㄶ: 'ㄴㅎ', ㄺ: 'ㄹㄱ', ㄻ: 'ㄹㅁ', ㄼ: 'ㄹㅂ', ㄽ: 'ㄹㅅ', ㄾ: 'ㄹㅌ', ㄿ: 'ㄹㅍ', ㅀ: 'ㄹㅎ', ㅄ: 'ㅂㅅ'};

// 완성된 한글 한 글자의 순서 번호. 유니코드에서 '가'부터 '힣'까지 초성·중성·종성 순서대로 놓여 있다.
const order = ch => (ch >= '가' && ch <= '힣' ? ch.charCodeAt(0) - 0xac00 : -1);

const spell = text => [...text].map(ch => {
    const n = order(ch);
    if (n < 0) return PAIRS[ch] ?? ch;
    return FIRST[Math.floor(n / 588)] + MIDDLE[Math.floor(n / 28) % 21] + LAST[n % 28];
}).join('');

const initials = text => [...text].map(ch => (order(ch) < 0 ? ch : FIRST[Math.floor(order(ch) / 588)])).join('');

// 띄어쓰기와 ' . & 같은 기호는 빼고 비교한다.  "Kai'Sa" → kaisa
const clean = text => text.toLowerCase().replace(/[^a-z0-9가-힣ㄱ-ㅎㅏ-ㅣ]/g, '');

// 얼마나 잘 맞는지: 0 = 이름이 그 글자로 시작, 1 = 이름 중간에 있음, -1 = 안 맞음
function rank(c, keyword) {
    const word = clean(keyword);
    if (!word) return keyword.trim() ? -1 : 0;   // 아무것도 안 썼으면 모두 맞는 것으로 본다.
    const onlyConsonants = /^[ㄱ-ㅎ]+$/.test(word);
    const toKey = onlyConsonants ? initials : spell;
    const key = spell(word);
    const places = [c.name, c.otherName, c.id].map(name => toKey(clean(name)).indexOf(key)).filter(i => i >= 0);
    if (places.length === 0) return -1;
    return places.includes(0) ? 0 : 1;
}

export const matchName = (c, keyword) => rank(c, keyword) >= 0;

// 맞는 챔피언을 '그 글자로 시작하는 이름' 먼저 늘어놓는다. (sort 는 순서가 같으면 원래 이름순을 지킨다)
export function searchChampions(champions, keyword) {
    return champions
        .map(c => ({c, r: rank(c, keyword)}))
        .filter(x => x.r >= 0)
        .sort((a, b) => a.r - b.r)
        .map(x => x.c);
}
