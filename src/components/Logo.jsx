import { t } from '../lol/i18n.js';

// 사이트 로고: 룬록 = 룬 + 기록할 록(錄). 영어 이름은 Runeterra Archive.
// 룬 문자처럼 각진 R의 한쪽 다리가 깃펜이다. (탭 아이콘 public/favicon.svg 도 같은 모양)
// 라이엇 정책상 리그 오브 레전드 공식 로고는 쓸 수 없어서 직접 그렸다.
export default function Logo() {
    return (
        <a className="lol-logo" href="#/" aria-label={t('룬록 첫 화면', 'Runeterra Archive home')}>
            <svg className="logo-mark" viewBox="9 2 37 46" aria-hidden="true">
                <defs>
                    <linearGradient id="logo-gold" x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
                        <stop offset="0" stopColor="#f7e7b4"/>
                        <stop offset="0.5" stopColor="#d0a24a"/>
                        <stop offset="1" stopColor="#98702f"/>
                    </linearGradient>
                </defs>
                {/* 기둥과 위쪽 꺾인 획 */}
                <path d="M14 45V5M14 7 33 15.5 14 25" fill="none" stroke="url(#logo-gold)" strokeWidth="4.5"/>
                {/* 깃펜, 그리고 깃대와 깃털 결 */}
                <path d="M17 26C25 25 37 33 43 45 32 44 22 38 17 26Z" fill="url(#logo-gold)"/>
                <path d="M17 26C25 32 33 38 43 45M24 31.5 24.5 37M30 36 30.5 41" fill="none" stroke="#14120f" strokeWidth="1.3"/>
            </svg>
            <span className="logo-text" aria-hidden="true">
                <span className="logo-name">{t('룬록', 'RUNETERRA')}</span>
                <span className="logo-sub">{t('룬테라 이야기 기록소', 'ARCHIVE')}</span>
            </span>
        </a>
    );
}
