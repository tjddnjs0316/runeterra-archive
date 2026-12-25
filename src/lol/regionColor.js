/*
    지역별 강조색
    보고 있는 챔피언·지역에 따라 화면의 강조색(--accent)이 이 색으로 바뀐다.
    어두운 배경 위에서 글자로 읽혀야 하므로 모두 밝은 톤으로 골랐다.
*/
const REGION_COLOR = {
    demacia: '#dccb98',
    noxus: '#e8776c',
    ionia: '#e6a3ba',
    freljord: '#93c9e8',
    piltover: '#dcaa63',
    zaun: '#8ccf7c',
    'shadow-isles': '#66cfb4',
    bilgewater: '#e39162',
    shurima: '#e5bd55',
    'mount-targon': '#adb4ee',
    ixtal: '#7cc794',
    void: '#c99ae6',
    'bandle-city': '#c9cf72',
    unaffiliated: '#c2bcae',
};

export const regionColor = slug => REGION_COLOR[slug] ?? REGION_COLOR.unaffiliated;
