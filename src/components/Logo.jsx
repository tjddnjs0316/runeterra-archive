import { t } from '../lol/i18n.js';

// 사이트 로고: 룬록 = 룬 + 기록할 록(錄). 영어 이름은 RUNELOG.
// 룬 문자처럼 각진 R의 한쪽 다리가 깃펜이고, 기록소의 인장처럼 두 겹 테두리 안에 넣었다.
// (탭 아이콘 public/favicon.svg 는 아주 작게 보이므로 테두리 없이 같은 R만 쓴다)
// 라이엇 정책상 리그 오브 레전드 공식 로고는 쓸 수 없어서 직접 그렸다.
export default function Logo() {
    return (
        <a className="lol-logo" href="#/" aria-label={t('룬록 첫 화면', 'Runelog home')}>
            <svg className="logo-mark" viewBox="-7 -10 70 70" aria-hidden="true">
                <defs>
                    <linearGradient id="logo-gold" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
                        <stop offset="0" stopColor="#f7e7b4"/>
                        <stop offset="0.5" stopColor="#d0a24a"/>
                        <stop offset="1" stopColor="#98702f"/>
                    </linearGradient>
                    <radialGradient id="logo-seal">
                        <stop offset="0" stopColor="#3a2e1a"/>
                        <stop offset="1" stopColor="#14120f"/>
                    </radialGradient>
                    {/* 테두리는 원 전체 높이에 맞춰 위에서 아래로 어두워진다 */}
                    <linearGradient id="logo-ring" x1="0" y1="-9" x2="0" y2="59" gradientUnits="userSpaceOnUse">
                        <stop offset="0" stopColor="#f7e7b4"/>
                        <stop offset="0.5" stopColor="#d0a24a"/>
                        <stop offset="1" stopColor="#98702f"/>
                    </linearGradient>
                </defs>
                {/* 인장: 바깥 테두리, 안쪽 가는 테두리, 네 방향의 마름모 장식 */}
                <circle cx="28" cy="25" r="32" fill="url(#logo-seal)" stroke="url(#logo-ring)" strokeWidth="1.8"/>
                <circle cx="28" cy="25" r="27.5" fill="none" stroke="url(#logo-ring)" strokeWidth="0.9" opacity="0.55"/>
                <path d="M28-10.5 31.5-7 28-3.5 24.5-7ZM28 53.5 31.5 57 28 60.5 24.5 57ZM-7.5 25-4 21.5-.5 25-4 28.5ZM56.5 25 60 21.5 63.5 25 60 28.5Z" fill="url(#logo-ring)"/>
                {/* 기둥과 위쪽 꺾인 획 */}
                <path d="M14 45V5M14 7 33 15.5 14 25" fill="none" stroke="url(#logo-gold)" strokeWidth="4.5"/>
                {/* 깃펜, 그리고 깃대와 깃털 결 */}
                <path d="M17 26C25 25 37 33 43 45 32 44 22 38 17 26Z" fill="url(#logo-gold)"/>
                <path d="M17 26C25 32 33 38 43 45M24 31.5 24.5 37M30 36 30.5 41" fill="none" stroke="#14120f" strokeWidth="1.3"/>
            </svg>
            <span className="logo-text" aria-hidden="true">
                <span className="logo-name">{t('룬록', 'RUNELOG')}</span>
                <span className="logo-sub">{t('룬테라 이야기 기록소', 'RUNETERRA ARCHIVE')}</span>
            </span>
        </a>
    );
}
