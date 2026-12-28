import { ChevronLeft, House, Map, ScrollText, Swords, Waypoints } from 'lucide-react';
import { goBack } from '../lol/route.js';
import { t } from '../lol/i18n.js';
import Logo from './Logo.jsx';

/*
    홈 화면에 설치한 앱으로 열었을 때만 쓰는 위아래 막대
    아이폰 앱에는 브라우저의 뒤로 가기 버튼이 없어서, 위 막대에 직접 만들어 둔다.
*/

// 위 막대: 뒤로 가기 + 지금 화면 이름 + 오른쪽 버튼들(children: 음악, 언어). 첫 화면에서는 로고가 나온다.
export function AppBar({page, title, children}) {
    return (
        <header className="lol-header app-bar">
            {page === 'home' ? <Logo/> : (
                <>
                    <button className="app-back" onClick={goBack} aria-label={t('뒤로 가기', 'Back')}><ChevronLeft size={26} strokeWidth={1.75} aria-hidden="true"/></button>
                    <strong className="app-title">{title}</strong>
                </>
            )}
            <div className="app-tools">{children}</div>
        </header>
    );
}

const TABS = [
    ['home', '#/', House, t('홈', 'Home')],
    ['champions', '#/champions/all', Swords, t('챔피언', 'Champions')],
    ['relations', '#/relations/map', Waypoints, t('관계도', 'Relations')],
    ['regions', '#/regions/all', Map, t('지역', 'Regions')],
    ['timeline', '#/timeline/map', ScrollText, t('연대기', 'Timeline')],
];

// 아래 막대: 엄지로 누르기 쉬운 메뉴. 보고 있는 메뉴를 한 번 더 누르면 맨 위로 올라간다.
export function AppTabs({page}) {
    return (
        <nav className="app-tabs" aria-label={t('메뉴', 'Menu')}>
            {TABS.map(([value, href, Icon, label]) => (
                <a
                    key={value}
                    href={href}
                    aria-current={page === value ? 'page' : undefined}
                    onClick={() => { if (window.location.hash === href || (value === 'home' && page === 'home')) window.scrollTo({top: 0, behavior: 'smooth'}); }}
                >
                    <Icon size={22} strokeWidth={1.5} aria-hidden="true"/>
                    <span>{label}</span>
                </a>
            ))}
        </nav>
    );
}
