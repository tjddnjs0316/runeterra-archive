import { iconUrl } from '../lol/api.js';

/*
    사건 짧은 목록 (챔피언 화면과 지역 페이지에서 같이 쓴다)
    selfId : 지금 보고 있는 챔피언. 있으면 그 인물이 사건에서 한 일을 보여주고, 얼굴 목록에서는 뺀다.
*/
export default function EventList({events, champions, onSelect, selfId}) {
    return (
        <ol className="event-list">
            {events.map(e => (
                <li key={e.id}>
                    <span className="muted">{e.era}</span>
                    <div>
                        <a className="event-link" href={`#/timeline/${e.id}`}>{e.title}</a>
                        {e.roles?.[selfId] && <p className="event-role">{e.roles[selfId]}</p>}
                        <p>{e.summary}</p>
                        <div className="event-champs">
                            {e.champions
                                .filter(id => id !== selfId)
                                .map(id => champions.find(c => c.id === id))
                                .filter(Boolean)
                                .map(c => (
                                    <button key={c.id} onClick={() => onSelect(c)}>
                                        <img src={iconUrl(c)} alt="" loading="lazy"/>{c.name}
                                    </button>
                                ))}
                        </div>
                    </div>
                </li>
            ))}
        </ol>
    );
}
