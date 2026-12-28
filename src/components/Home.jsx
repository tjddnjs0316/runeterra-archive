import InstallApp from './InstallApp.jsx';
import { t } from '../lol/i18n.js';
import { TIMELINE } from '../lol/timeline.js';

// 배경: 펼친 책 위로 룬테라가 솟아오르는 그림 (직접 고른 그림, public 폴더에 있는 파일)
const START_IMAGE = './home.webp';

/*
    표지: 배경 그림 위에 제목과 큰 버튼 네 개를 둔다.
    버튼을 누르면 맨 위 메뉴와 똑같이 그 메뉴의 시작 화면(고른 그림이 있는 화면)부터 나온다.
*/
export default function Home({champions, factions}) {
    // 실제 땅이 있는 지역의 수 (무소속은 뺀다)
    const regionCount = Object.keys(factions ?? {}).filter(slug => slug !== 'unaffiliated' && factions[slug].image).length;

    const doors = [
        ['#/champions', t('챔피언', 'Champions'), t(`${champions.length}명 모두 보기`, `See all ${champions.length}`)],
        ['#/relations', t('관계도', 'Relations'), t('누가 누구와 얽혔는지', 'Who is tied to whom')],
        ['#/regions', t('지역', 'Regions'), regionCount ? t(`${regionCount}곳 둘러보기`, `Explore all ${regionCount}`) : t('둘러보기', 'Explore')],
        ['#/timeline', t('연대기', 'Timeline'), t(`사건 ${TIMELINE.length}개 읽기`, `Read ${TIMELINE.length} events`)],
    ];

    return (
        <div className="home">
            <img className="home-scene" src={START_IMAGE} alt=""/>
            <div className="home-shade"/>
            <div className="home-body">
                <h1>{t('저마다의 전설,', 'Many legends,')}<br/>{t('하나의 룬테라', 'one Runeterra')}</h1>
                {/* \u00a0 은 줄이 나뉘지 않는 빈칸. "그리고"가 앞줄 끝에 혼자 남지 않게 한다. */}
                <p>{t('챔피언들이 걸어온 길과 서로 얽힌 운명, 그리고\u00a0룬테라의 역사를 바꾼 순간들을 만나보세요.', 'Follow the paths the champions walked, the fates that bind them and the moments that changed Runeterra.')}</p>
                <nav className="home-doors" aria-label={t('바로 가기', 'Go to')}>
                    {doors.map(([href, name, note]) => (
                        <a key={href} href={href}>
                            <strong>{name}</strong>
                            <span>{note}</span>
                        </a>
                    ))}
                </nav>
                <InstallApp/>
            </div>
        </div>
    );
}
