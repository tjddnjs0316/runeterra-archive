/*
    언어 이름 앞의 작은 국기 (가로 3 : 세로 2)
    이모지 국기(🇰🇷)는 윈도우에서 그림 대신 'KR' 이라는 글자로 나와서 SVG 로 직접 그린다.
    바로 옆에 언어 이름이 있으므로 화면 낭독기는 읽지 않게 한다.
*/

// 태극기: 가운데가 (0, 0). 대각선 방향으로 기울인 뒤, 양 끝에 괘를 놓고 하얀 선으로 끊어 준다.
const BARS = 'M-6-26H6M-6-22H6M-6-18H6M-6 18H6M-6 22H6M-6 26H6';

function Korea() {
    return (
        <svg className="flag" viewBox="-36 -24 72 48" aria-hidden="true">
            <path fill="#fff" d="M-36-24h72v48h-72z"/>
            {/* 왼쪽 위 건 ☰, 오른쪽 아래 곤 ☷, 태극 */}
            <g transform="rotate(-56.31)">
                <path stroke="#000" strokeWidth="2" d={BARS}/>
                <path stroke="#fff" d="M0 17v10"/>
                <path fill="#cd2e3a" d="M0-12a12 12 0 0 1 0 24z"/>
                <path fill="#0047a0" d="M0-12a12 12 0 0 0 0 24a6 6 0 0 0 0-12z"/>
                <circle cy="-6" r="6" fill="#cd2e3a"/>
            </g>
            {/* 왼쪽 아래 리 ☲, 오른쪽 위 감 ☵ */}
            <g transform="rotate(-123.69)">
                <path stroke="#000" strokeWidth="2" d={BARS}/>
                <path stroke="#fff" d="M0-23.5v3M0 17v3.5M0 23.5v3.5"/>
            </g>
        </svg>
    );
}

// 성조기: 줄 13개(높이 2씩)와 별 50개. 별은 6개짜리 줄과 5개짜리 줄이 번갈아 9줄 나온다.
const STRIPES = [0, 2, 4, 6, 8, 10, 12].map(i => `M0 ${i * 2}h39v2h-39z`).join('');
const STARS = Array.from({length: 9}, (_, row) =>
    Array.from({length: row % 2 ? 5 : 6}, (_, i) => star((row % 2 ? 2.6 : 1.3) + i * 2.6, (row + 1) * 1.4))
).flat().join('');

// 가운데가 (x, y)인 별 하나. 꼭짓점 다섯 개를 하나씩 건너뛰며 이으면 별이 된다.
function star(x, y) {
    const points = [0, 2, 4, 1, 3].map(k => {
        const angle = k * Math.PI * 2 / 5;
        return `${(x + 0.8 * Math.sin(angle)).toFixed(2)} ${(y - 0.8 * Math.cos(angle)).toFixed(2)}`;
    });
    return `M${points.join('L')}z`;
}

function Usa() {
    return (
        <svg className="flag" viewBox="0 0 39 26" aria-hidden="true">
            <path fill="#fff" d="M0 0h39v26H0z"/>
            <path fill="#b31942" d={STRIPES}/>
            <path fill="#0a3161" d="M0 0h15.6v14H0z"/>
            <path fill="#fff" d={STARS}/>
        </svg>
    );
}

export default function Flag({code}) {
    return code === 'ko' ? <Korea/> : <Usa/>;
}
