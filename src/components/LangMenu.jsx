import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import Flag from './Flag.jsx';
import { lang, switchLang, t } from '../lol/i18n.js';

// 언어 이름은 그 언어로 적는다. 그래야 못 읽는 언어로 들어와도 자기 언어를 찾을 수 있다.
const LANGS = [['ko', '한국어'], ['en', 'English']];

/*
    언어 고르기
    마우스는 가져다 대기만 해도 목록이 내려온다. 휴대폰에는 '가져다 대기'가 없으므로 누르면 열리고 닫힌다.
*/
export default function LangMenu() {

    const [open, setOpen] = useState(false);
    const boxRef = useRef(null);
    const hovering = useRef(false);   // 마우스가 위에 올라와 있는지

    // 열려 있는 동안 바깥을 누르거나 Esc 를 누르면 닫는다.
    useEffect(() => {
        if (!open) return;
        const onDown = e => { if (!boxRef.current.contains(e.target)) setOpen(false); };
        const onKey = e => { if (e.key === 'Escape') setOpen(false); };
        document.addEventListener('pointerdown', onDown);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('pointerdown', onDown);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);

    function hover(e, on) {
        if (e.pointerType !== 'mouse') return;   // 손가락으로 누른 것은 아래 onClick 이 맡는다.
        hovering.current = on;
        setOpen(on);
    }

    return (
        <div
            className="lang-menu"
            ref={boxRef}
            onPointerEnter={e => hover(e, true)}
            onPointerLeave={e => hover(e, false)}
            onBlur={e => { if (!hovering.current && !boxRef.current.contains(e.relatedTarget)) setOpen(false); }}
        >
            {/* 마우스로는 이미 열려 있으니, 버튼을 눌러도 닫히지 않게 한다. */}
            <button
                className="lang-toggle"
                onClick={() => setOpen(prev => hovering.current || !prev)}
                aria-expanded={open}
                aria-controls="lang-list"
                aria-label={t('언어 선택, 지금은 한국어', 'Choose language, currently English')}
            >
                <Flag code={lang}/>
                <span>{t('한국어', 'English')}</span>
                <ChevronDown size={14} strokeWidth={1.5} aria-hidden="true"/>
            </button>
            {open && (
                <div className="lang-drop" id="lang-list">
                    <ul>
                        {LANGS.map(([code, name]) => (
                            <li key={code}>
                                <button lang={code} aria-current={code === lang ? 'true' : undefined} onClick={() => (code === lang ? setOpen(false) : switchLang(code))}>
                                    <span className="lang-name"><Flag code={code}/>{name}</span>
                                    {code === lang && <Check size={16} strokeWidth={1.5} aria-hidden="true"/>}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
