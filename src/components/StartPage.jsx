import { t } from '../lol/i18n.js';

// 메뉴마다 다른 버튼 글자와 주소. 그림은 public/start 폴더에 메뉴 이름으로 들어 있다. (직접 고른 그림)
const PAGES = {
    champions: {title: t('챔피언', 'Champions'), button: t('모든 챔피언 보기', 'See all champions'), href: '#/champions/all'},
    relations: {title: t('관계도', 'Relations'), button: t('전체 관계도 보기', 'Open the full map'), href: '#/relations/map'},
    regions: {title: t('지역', 'Regions'), button: t('모든 지역 보기', 'See all regions'), href: '#/regions/all'},
    timeline: {title: t('연대기', 'Timeline'), button: t('연대기 보기', 'Open the timeline'), href: '#/timeline/map'},
};

/*
    메뉴를 눌렀을 때 먼저 나오는 시작 화면: 그림 한 장 + 제목 + 설명 + 버튼
    page 는 메뉴 이름('champions' 등)이고, 설명 글은 children 으로 받는다.
*/
export default function StartPage({page, children}) {
    const {title, button, href} = PAGES[page];
    return (
        <section className={`start start-${page}`}>
            <img src={`./start/${page}.webp`} alt=""/>
            <div className="start-text">
                <h1>{title}</h1>
                <p>{children}</p>
                <a className="btn btn-primary" href={href}>{button}</a>
            </div>
        </section>
    );
}
