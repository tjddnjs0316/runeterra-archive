import { centeredUrl } from '../lol/api.js';
import { plural, t } from '../lol/i18n.js';
import { ERAS, TIMELINE } from '../lol/timeline.js';

// 시대마다 대표 사건 하나와 그 사건의 인물. ERAS 와 같은 순서(오래된 시대부터)로 적는다.
const SCENES = [
    ['star-forger-crown', 'AurelionSol'],
    ['fall-of-shurima', 'Azir'],
    ['ruination', 'Viego'],
    ['galio-awakens', 'Galio'],
    ['ionia-invasion', 'Irelia'],
    ['mage-uprising', 'Sylas'],
];

/*
    연대기 탭을 눌렀을 때 나오는 시작 화면 (주소: #/timeline)
    시대가 왼쪽에서 오른쪽으로 갈수록 계단처럼 높아진다. 시대를 누르면 연대기 지도의 그 시대로 간다.
*/
export default function TimelineIntro() {
    return (
        <section className="ages">
            <div className="ages-text">
                <h1>{t('연대기', 'Timeline')}</h1>
                <p>{t(
                    `별이 빚어지던 옛날부터 오늘까지, 룬테라를 바꾼 사건 ${TIMELINE.length}개를 시대 순서로 읽어 보세요.`,
                    `From the forging of the stars to the present day: ${TIMELINE.length} events that shaped Runeterra, in order.`,
                )}</p>
                <a className="btn btn-primary" href="#/timeline/map">{t('처음부터 보기', 'Start from the beginning')}</a>
            </div>
            <ol className="ages-steps">
                {ERAS.map((era, i) => {
                    const [eventId, championId] = SCENES[i];
                    return (
                        // --step: 몇 번째 계단인지 (0부터). 높이는 styles.css 에서 계산한다.
                        <li key={era} style={{'--step': i}}>
                            <a href={`#/timeline/era-${i}`}>
                                <img src={centeredUrl(championId)} alt=""/>
                                <span className="ages-label">
                                    <strong>{era}</strong>
                                    <span>{TIMELINE.find(e => e.id === eventId).title}</span>
                                    <span className="ages-count">{t(`사건 ${TIMELINE.filter(e => e.era === era).length}개`, plural(TIMELINE.filter(e => e.era === era).length, 'event'))}</span>
                                </span>
                            </a>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}
