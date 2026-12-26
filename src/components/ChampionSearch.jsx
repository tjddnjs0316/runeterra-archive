import { useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { iconUrl } from '../lol/api.js';
import { t } from '../lol/i18n.js';
import { searchChampions } from '../lol/search.js';

const MAX = 6;   // 미리보기에 보여줄 최대 인원

/*
    챔피언 검색창 + 미리보기
    글자를 넣으면 바로 아래에 맞는 챔피언이 뜬다. 클릭하거나, ↑↓ 로 고르고 엔터를 누르면 이동한다. Esc 는 닫기.
    value(입력한 글자)는 Dex 가 가지고 있다. 왼쪽 아이콘 목록도 같은 글자로 걸러야 하기 때문이다.
*/
export default function ChampionSearch({champions, value, onChange, onSelect}) {

    const [open, setOpen] = useState(false);
    const [picked, setPicked] = useState(0);   // 미리보기에서 지금 가리키는 줄
    const inputRef = useRef(null);

    const results = value.trim() ? searchChampions(champions, value).slice(0, MAX) : [];
    const show = open && value.trim() !== '';

    function change(text) {
        onChange(text);
        setPicked(0);
        setOpen(true);
    }

    function select(c) {
        onChange('');               // 다 골랐으니 검색어를 비워 전체 목록으로 돌아간다.
        setOpen(false);
        inputRef.current?.blur();   // 휴대폰에서 화면 키보드를 내린다.
        onSelect(c);
    }

    function handleKeyDown(e) {
        // 한글을 조합하는 중(isComposing)에 누른 키는 글자 입력용이라 건너뛴다.
        if (e.nativeEvent.isComposing) return;
        if (e.key === 'Escape') setOpen(false);
        if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && results.length > 0) {
            e.preventDefault();     // 커서가 글자 앞뒤로 움직이지 않게
            setOpen(true);
            if (show) setPicked((picked + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length);
        }
    }

    return (
        // input 이 하나뿐인 form 은 submit 버튼이 없어도 엔터를 누르면 onSubmit 이 실행된다.
        <form className="search" onSubmit={e => { e.preventDefault(); if (results[picked]) select(results[picked]); }}>
            <Search size={16} strokeWidth={1.5} aria-hidden="true"/>
            <input
                ref={inputRef}
                value={value}
                onChange={e => change(e.target.value)}
                onFocus={() => setOpen(true)}
                onBlur={() => setOpen(false)}
                onKeyDown={handleKeyDown}
                placeholder={t('챔피언 이름 검색', 'Search champions')}
                aria-label={t('챔피언 검색', 'Search champions')}
                autoComplete="off"
                spellCheck="false"
                role="combobox"
                aria-expanded={show}
                aria-controls="search-preview"
                aria-autocomplete="list"
                aria-activedescendant={show && results[picked] ? `preview-${results[picked].id}` : undefined}
            />
            {value && (
                <button type="button" className="icon-btn" onClick={() => { change(''); inputRef.current?.focus(); }} aria-label={t('검색어 지우기', 'Clear search')}>
                    <X size={16} strokeWidth={1.5}/>
                </button>
            )}

            {show && (
                // onMouseDown 을 막지 않으면 클릭하기도 전에 입력창이 포커스를 잃어(onBlur) 미리보기가 닫혀 버린다.
                <ul className="search-preview" id="search-preview" role="listbox" aria-label={t('검색 미리보기', 'Search suggestions')} onMouseDown={e => e.preventDefault()}>
                    {results.map((c, i) => (
                        <li
                            key={c.id}
                            id={`preview-${c.id}`}
                            role="option"
                            aria-selected={i === picked}
                            onMouseMove={() => setPicked(i)}
                            onClick={() => select(c)}
                        >
                            <img src={iconUrl(c)} alt=""/>
                            <span>
                                <strong>{c.name}</strong>
                                <small>{c.otherName}</small>
                            </span>
                        </li>
                    ))}
                    {results.length === 0 && <li className="none" role="presentation">{t('맞는 챔피언이 없어요', 'No champions match')}</li>}
                </ul>
            )}
        </form>
    );
}
