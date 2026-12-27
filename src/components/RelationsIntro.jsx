import { centeredUrl } from '../lol/api.js';
import { t } from '../lol/i18n.js';
import { EDGES } from '../lol/relationGraph.js';

// 시작 화면에 세울 두 사람과 그 사이. (휴대폰에서는 앞의 두 쌍만 보인다)
const PAIRS = [
    ['Yasuo', 'Yone', t('형제', 'Brothers')],
    ['Xayah', 'Rakan', t('연인', 'Lovers')],
    ['Kayle', 'Morgana', t('쌍둥이 자매', 'Twin sisters')],
];

/*
    관계도 탭을 눌렀을 때 나오는 시작 화면 (주소: #/relations)
    인물을 누르면 그 인물의 관계도로, 버튼을 누르면 전체 관계도로 간다.
*/
export default function RelationsIntro({byId}) {
    return (
        <section className="start start-pairs">
            <div className="start-faces">
                {PAIRS.filter(([a, b]) => byId[a] && byId[b]).map(([a, b, label]) => (
                    <div key={a} className="pair">
                        {[byId[a], byId[b]].map(c => (
                            <a key={c.id} className="start-face" href={`#/relations/${c.id}`}>
                                <img src={centeredUrl(c.id)} alt=""/>
                                <span>{c.name}</span>
                            </a>
                        ))}
                        <strong className="pair-tag">{label}</strong>
                    </div>
                ))}
            </div>
            <div className="start-text">
                <h1>{t('관계도', 'Relations')}</h1>
                <p>{t(
                    `가족과 연인, 스승과 원수까지. 챔피언들 사이에 얽힌 관계 ${EDGES.length}개를 따라가 보세요.`,
                    `Family, lovers, mentors and sworn enemies. Follow the ${EDGES.length} relations that tie the champions together.`,
                )}</p>
                <a className="btn btn-primary" href="#/relations/map">{t('전체 관계도 보기', 'Open the full map')}</a>
            </div>
        </section>
    );
}
