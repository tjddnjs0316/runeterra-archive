import { useEffect, useState } from 'react';

/*
    주소(#) 로 화면을 나눈다. 새로고침해도 보던 화면이 그대로 나오고, 링크를 복사해 보낼 수 있다.
      #/                  표지
      #/champions         챔피언 시작 화면
      #/champions/all     챔피언 전체 목록
      #/champions/Ahri    챔피언
      #/relations         관계도 시작 화면
      #/relations/map     전체 관계도
      #/relations/Ahri    한 인물의 관계도
      #/regions           지역 시작 화면
      #/regions/all       지역 목록
      #/regions/ionia     지역 페이지
      #/timeline          연대기 시작 화면
      #/timeline/map      연대기 지도
      #/timeline/era-2    연대기 지도의 세 번째 시대 (0부터 센다)
      #/timeline/icathia  연대기의 한 사건
    # 뒤는 서버로 보내지지 않아서, 어디에 배포해도 서버 설정 없이 동작한다.
*/
function readRoute() {
    const [page, id] = window.location.hash.replace(/^#\/?/, '').split('/');
    return {page: page || 'home', id: id || null};
}

export function go(path) {
    window.location.hash = path;
}

export function useRoute() {
    const [route, setRoute] = useState(readRoute);
    useEffect(() => {
        const onChange = () => setRoute(readRoute());
        window.addEventListener('hashchange', onChange);
        return () => window.removeEventListener('hashchange', onChange);
    }, []);
    return route;
}
