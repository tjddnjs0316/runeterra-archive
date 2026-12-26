import { t } from '../lol/i18n.js';

// 사이트 로고: 룬록 = 룬 + 기록할 록(錄).
// 마름모 룬 문양 + 금빛 글자.
// 라이엇 정책상 리그 오브 레전드 공식 로고는 쓸 수 없어서 직접 그린 문양이다. (탭 아이콘 public/favicon.svg 와 같은 모양)
export default function Logo() {
    return (
        <a className="lol-logo" href="#/" aria-label={t('룬록 첫 화면', 'Runelok home')}>
            <svg className="logo-mark" viewBox="0 0 48 48" aria-hidden="true">
                <defs>
                    <linearGradient id="logo-gold" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#f7e7b4"/>
                        <stop offset="0.5" stopColor="#d0a24a"/>
                        <stop offset="1" stopColor="#8a6126"/>
                    </linearGradient>
                </defs>
                <path d="M24 1.5 46.5 24 24 46.5 1.5 24Z" fill="#14120f" stroke="url(#logo-gold)" strokeWidth="2"/>
                <path className="logo-inner" d="M24 7.5 40.5 24 24 40.5 7.5 24Z" fill="none" stroke="#8a6126"/>
                <path d="M18.5 12.5 22.5 15V33L18.5 36Z M22.5 14 32.5 20.5 26.5 25.2 33 34 28.2 33 22.5 25.4V22.6L27.6 20.4 22.5 17.6Z" fill="url(#logo-gold)"/>
            </svg>
            <span className="logo-text" aria-hidden="true">
                <span className="logo-name">{t('룬록', 'RUNELOK')}</span>
                <span className="logo-sub"><span>{t('룬테라 기록소', 'LORE ARCHIVE')}</span></span>
            </span>
        </a>
    );
}
