import { lang, t } from '../lol/i18n.js';
import { MARK, NAME, SUB, VEINS } from './logoShapes.js';

// 사이트 로고: 룬록 = 룬 + 기록할 록(錄). 영어 이름은 RUNELOG.
// 펼친 책 위에 룬 문자 같은 R이 서 있고, 한쪽 다리가 잎사귀다. (탭 아이콘 public/favicon.svg 도 같은 그림)
// 한국어는 글씨까지 그림으로 그리고, 영어는 그림 옆에 글자를 붙인다.
export default function Logo() {
    const korean = lang !== 'en';
    return (
        <a className="lol-logo" href="#/" aria-label={t('룬록 첫 화면', 'Runelog home')}>
            <svg className="logo-mark" viewBox={korean ? '97 100 1916 560' : '97 100 703 560'} aria-hidden="true">
                <g fill="currentColor" fillRule="evenodd">
                    <path d={MARK}/>
                    {korean && <path d={NAME}/>}
                    {korean && <path d={SUB}/>}
                </g>
                <path className="logo-veins" d={VEINS}/>
            </svg>
            {!korean && (
                <span className="logo-text" aria-hidden="true">
                    <span className="logo-name">RUNELOG</span>
                    <span className="logo-sub">RUNETERRA ARCHIVE</span>
                </span>
            )}
        </a>
    );
}
