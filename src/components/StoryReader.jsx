import { useEffect, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { loadStory, sizedImage, universeLink } from '../lol/api.js';
import { lang, t } from '../lol/i18n.js';

/*
    단편 소설 읽기 창 (화면 위에 겹쳐 뜨는 창)
    story : stories.json 의 소설 한 편 { slug, title, image, minutes, ... }
    본문은 열 때 유니버스에서 받아 온다. 오른쪽 위 버튼으로 이 소설만 한국어/영어로 바꿔 읽을 수 있다.
*/
export default function StoryReader({story, onClose}) {
    const [storyLang, setStoryLang] = useState(lang);
    const [data, setData] = useState(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let ignore = false;
        setData(null);
        setFailed(false);
        loadStory(story.slug, storyLang)
            .then(d => { if (!ignore) setData(d); })
            .catch(() => { if (!ignore) setFailed(true); });
        return () => { ignore = true; };
    }, [story.slug, storyLang]);

    // 창이 열려 있는 동안: Esc 로 닫기 + 뒤 페이지 스크롤 막기
    useEffect(() => {
        const onKey = e => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', onKey);
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            window.removeEventListener('keydown', onKey);
            document.body.style.overflow = prevOverflow;
        };
    }, [onClose]);

    return (
        // 바깥 어두운 부분을 누르면 닫히고, 안쪽(article)을 누를 때는 닫히지 않게 stopPropagation
        <div className="reader-backdrop" onClick={onClose}>
            <article className="reader" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={story.title} lang={storyLang}>
                <div className="reader-lang" role="group" aria-label={t('소설 언어', 'Story language')}>
                    {[['ko', '한국어'], ['en', 'English']].map(([value, label]) => (
                        <button key={value} lang={value} aria-pressed={storyLang === value} onClick={() => setStoryLang(value)}>{label}</button>
                    ))}
                </div>
                <button className="reader-close" onClick={onClose} aria-label={t('닫기', 'Close')}><X size={18} strokeWidth={1.5}/></button>
                <div className="reader-hero" style={{backgroundImage: `url("${sizedImage(story.image, 1200)}")`}}>
                    <div>
                        <h2>{data?.title ?? story.title}</h2>
                        <p className="muted small">{t(`단편 소설, 읽는 데 ${story.minutes}분`, `Short story, ${story.minutes} min read`)}</p>
                    </div>
                </div>

                <div className="reader-body">
                    {failed && <p className="muted">{t('이야기를 불러오지 못했어요.', 'Could not load this story.')}</p>}
                    {!data && !failed && <div className="center-msg"><div className="spinner"/>{t('이야기를 불러오는 중', 'Loading the story')}</div>}
                    {data?.sections.map((sec, i) => (
                        <section key={i}>
                            {sec.title && <h3>{sec.title}</h3>}
                            {sec.paragraphs.map((p, j) => (
                                p === '***'
                                    ? <hr key={j} className="scene-break"/>
                                    : <p key={j}>{p}</p>
                            ))}
                        </section>
                    ))}
                    {data?.translated && (
                        <p className="credit">{t(
                            '라이엇이 한국어판을 내지 않은 소설이라 이 사이트에서 직접 옮겼습니다. 공식 번역이 아닙니다.',
                            'Riot has not published this story in Korean, so this is our own unofficial translation.',
                        )}</p>
                    )}
                    {data && (
                        <a className="link" href={universeLink(`story/${story.slug}`, storyLang)} target="_blank" rel="noreferrer">
                            {t('유니버스에서 원문 보기', 'Read on Universe')}<ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true"/>
                        </a>
                    )}
                </div>
            </article>
        </div>
    );
}
