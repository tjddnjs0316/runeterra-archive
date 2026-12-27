import { t } from '../lol/i18n.js';
import { TIMELINE } from '../lol/timeline.js';

// 배경: 펼친 책 위로 룬테라가 솟아오르는 그림 (직접 고른 그림, public 폴더에 있는 파일)
const START_IMAGE = './home.webp';

/*
    표지: 배경 그림 위에 제목과 큰 버튼 네 개를 둔다.
    버튼은 메뉴마다 있는 시작 화면을 건너뛰고 내용으로 바로 들어간다. (맨 위 메뉴는 시작 화면을 거친다)
*/
export default function Home({champions, factions}) {
    // 실제 땅이 있는 지역의 수 (무소속은 뺀다)
    const regionCount = Object.keys(factions ?? {}).filter(slug => slug !== 'unaffiliated' && factions[slug].image).length;

    const doors = [
        ['#/champions/all', t('챔피언', 'Champions'), t(`${champions.length}명 모두 보기`, `See all ${champions.length}`)],
        ['#/relations/map', t('관계도', 'Relations'), t('누가 누구와 얽혔는지', 'Who is tied to whom')],
        ['#/regions/all', t('지역', 'Regions'), regionCount ? t(`${regionCount}곳 둘러보기`, `Explore all ${regionCount}`) : t('둘러보기', 'Explore')],
        ['#/timeline/map', t('연대기', 'Timeline'), t(`사건 ${TIMELINE.length}개 읽기`, `Read ${TIMELINE.length} events`)],
    ];

    return (
        <div className="home">
            <img className="home-scene" src={START_IMAGE} alt=""/>
            <div className="home-shade"/>
            <div className="home-body">
                <h1>{t('룬테라에 남은', `${champions.length} lives,`)}<br/>{t(`${champions.length}명의 기록`, 'one Runeterra')}</h1>
                <p>{t('챔피언의 생애와 관계, 그들이 떠나온 땅, 그 사이에 벌어진 일을 한곳에서 읽습니다.', 'Read who the champions are, who they know, where they came from and what happened between them.')}</p>
                <nav className="home-doors" aria-label={t('바로 가기', 'Go to')}>
                    {doors.map(([href, name, note]) => (
                        <a key={href} href={href}>
                            <strong>{name}</strong>
                            <span>{note}</span>
                        </a>
                    ))}
                </nav>
            </div>
        </div>
    );
}
