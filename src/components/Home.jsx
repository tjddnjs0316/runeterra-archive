import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { sizedImage } from '../lol/api.js';
import { t } from '../lol/i18n.js';
import { regionColor } from '../lol/regionColor.js';
import { sortRegions } from './Regions.jsx';

// 처음에 보이는 배경: 갈림길에서 룬테라를 바라보는 라이즈와 별의 용 (public/regions 폴더에 있는 파일)
const START_IMAGE = './regions/unaffiliated.webp';

/*
    표지: 처음에는 항상 같은 시작 배경을 보여준다.
    아래 지역 이름에 마우스를 올리면 그 지역 그림과 강조색으로 바뀌고, 마우스를 떼면 시작 배경으로 돌아온다.
*/
export default function Home({champions, factions, championHref}) {
    // 실제 땅이 있는 지역만 (무소속은 뺀다)
    const regions = factions ? sortRegions(factions).filter(f => f.image && f.slug !== 'unaffiliated') : [];
    const [slug, setSlug] = useState(null);   // 마우스를 올린 지역. 없으면 null
    const scene = regions.find(f => f.slug === slug);

    return (
        <div className="home" style={{'--accent': regionColor(scene?.slug)}}>
            {/* key 가 바뀌면 img 를 새로 만들어서 페이드 인이 다시 실행된다. */}
            <img key={scene?.slug ?? 'start'} className={scene ? 'home-scene' : 'home-scene home-start'} src={sizedImage(scene?.image ?? START_IMAGE, 1920)} alt=""/>
            <div className="home-shade"/>
            <div className="home-body">
                <div className="home-text">
                    <h1>{t('룬테라에 남은', `${champions.length} lives,`)}<br/>{t(`${champions.length}명의 기록`, 'one Runeterra')}</h1>
                    <p>{t('챔피언의 생애와 관계, 그들이 떠나온 땅, 그 사이에 벌어진 일을 한곳에서 읽습니다.', 'Read who the champions are, who they know, where they came from and what happened between them.')}</p>
                    <div className="row-gap">
                        <a className="btn btn-primary" href={championHref}>{t('챔피언 보기', 'Browse champions')}</a>
                        <a className="btn" href="#/timeline">{t('연대기 읽기', 'Read the timeline')}</a>
                    </div>
                </div>
                {regions.length > 0 && (
                    <nav
                        className="home-regions"
                        aria-label={t('지역', 'Regions')}
                        onMouseLeave={() => setSlug(null)}
                        onBlur={() => setSlug(null)}
                    >
                        {regions.map(f => (
                            <a
                                key={f.slug}
                                href={`#/regions/${f.slug}`}
                                className={f.slug === slug ? 'active' : ''}
                                onMouseEnter={() => setSlug(f.slug)}
                                onFocus={() => setSlug(f.slug)}
                            >
                                {f.name}<ArrowRight size={16} strokeWidth={1.5} aria-hidden="true"/>
                            </a>
                        ))}
                    </nav>
                )}
            </div>
        </div>
    );
}
