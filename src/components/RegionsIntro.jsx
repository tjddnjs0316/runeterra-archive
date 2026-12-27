import { sizedImage } from '../lol/api.js';
import { t } from '../lol/i18n.js';

// 시작 화면에 쌓아 보여줄 지역. 색과 분위기가 서로 다른 곳으로 골랐다.
const SCENES = ['demacia', 'shadow-isles', 'shurima', 'ionia', 'void'];

/*
    지역 탭을 눌렀을 때 나오는 시작 화면 (주소: #/regions)
    풍경을 누르면 그 지역 페이지로, 버튼을 누르면 전체 지역 목록으로 간다.
*/
export default function RegionsIntro({factions}) {
    const scenes = SCENES.map(slug => factions[slug]).filter(f => f?.image);
    return (
        <section className="lands">
            <div className="lands-text">
                <h1>{t('지역', 'Regions')}</h1>
                <p>{t(
                    '빛나는 왕국부터 저주받은 섬까지. 챔피언들이 태어나고 싸운 땅을 둘러보세요.',
                    'From shining kingdoms to cursed isles. Explore the lands where the champions were born and fought.',
                )}</p>
                <a className="btn btn-primary" href="#/regions/all">{t('모든 지역 보기', 'See all regions')}</a>
            </div>
            <div className="lands-scenes">
                {scenes.map(f => (
                    <a key={f.slug} href={`#/regions/${f.slug}`}>
                        <img src={sizedImage(f.image, 1600)} alt="" style={{objectPosition: f.imagePosition}}/>
                        <span>{f.name}</span>
                    </a>
                ))}
            </div>
        </section>
    );
}
