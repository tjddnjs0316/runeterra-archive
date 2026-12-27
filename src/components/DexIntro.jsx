import { t } from '../lol/i18n.js';

/*
    챔피언 탭을 눌렀을 때 나오는 시작 화면 (주소: #/champions)
    버튼을 누르면 전체 목록으로 간다.
    그림은 직접 고른 것이다. (public 폴더의 champions.webp)
    럭스, 다리우스, 아리, 애쉬, 징크스, 쓰레쉬가 책 위에 모여 있다.
*/
export default function DexIntro({count}) {
    return (
        <section className="dex-intro">
            <img src="./champions.webp" alt=""/>
            <div className="start-text">
                <h1>{t('챔피언', 'Champions')}</h1>
                <p>{t(
                    `${count}명 가운데 한 명을 고르면 그 챔피언의 생애와 관계, 등장하는 이야기를 읽을 수 있습니다.`,
                    `Pick one of ${count} champions to read their life, their relationships and the stories they appear in.`,
                )}</p>
                <a className="btn btn-primary" href="#/champions/all">{t('모든 챔피언 보기', 'See all champions')}</a>
            </div>
        </section>
    );
}
