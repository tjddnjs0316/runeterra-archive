import { centeredUrl } from '../lol/api.js';
import { t } from '../lol/i18n.js';

// 시작 화면에 세울 챔피언. 한 지역에 치우치지 않게 지역마다 한 명씩 골랐다. (휴대폰에서는 앞의 4명만 보인다)
const FACES = ['Lux', 'Darius', 'Ahri', 'Ashe', 'Jinx', 'Thresh'];

/*
    챔피언 탭을 처음 눌렀을 때 오른쪽에 나오는 시작 화면 (주소: #/champions)
    세로로 나란히 선 그림을 누르면 그 챔피언의 이야기로 들어간다.
*/
export default function DexIntro({champions, onSelect}) {
    const faces = FACES.map(id => champions.find(c => c.id === id)).filter(Boolean);
    return (
        <section className="start">
            <div className="start-faces">
                {faces.map(c => (
                    <button key={c.id} className="start-face" onClick={() => onSelect(c)}>
                        <img src={centeredUrl(c.id)} alt=""/>
                        <span>{c.name}</span>
                    </button>
                ))}
            </div>
            <div className="start-text">
                <h1>{t('챔피언', 'Champions')}</h1>
                <p>{t(
                    `${champions.length}명 가운데 한 명을 고르면 그 챔피언의 생애와 관계, 등장하는 이야기를 읽을 수 있습니다.`,
                    `Pick one of ${champions.length} champions to read their life, their relationships and the stories they appear in.`,
                )}</p>
            </div>
        </section>
    );
}
