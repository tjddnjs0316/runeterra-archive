import { useEffect, useState } from 'react';
import { isApp } from './install.js';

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

/*
    앱의 뒤로 가기 버튼
    화면을 옮길 때마다 몇 번째 화면인지 번호(depth)를 방문 기록에 적어 둔다.
    앞에 본 화면이 있으면 그리로 돌아가고, 처음 연 화면이면(링크로 바로 들어온 경우) 한 단계 위 화면으로 간다.
*/
let depth = window.history.state?.depth ?? 0;
let replacing = false;
window.addEventListener('hashchange', () => {
    const saved = window.history.state?.depth;
    if (saved !== undefined) {              // 뒤로·앞으로 가기로 온 화면
        depth = saved;
        return;
    }
    if (!replacing) depth += 1;
    replacing = false;
    window.history.replaceState({depth}, '');
});

const LISTS = {champions: 'all', relations: 'map', regions: 'all', timeline: 'map'};   // 메뉴마다 목록 화면의 이름
export function goBack() {
    if (depth > 0) {
        window.history.back();
        return;
    }
    const {page, id} = readRoute();
    replacing = true;
    window.location.replace(id && id !== LISTS[page] && LISTS[page] ? `#/${page}/${LISTS[page]}` : '#/');
}

/*
    앱에서는 겹쳐 뜬 창(소설, 큰 사진)이 뒤로 가기로도 닫혀야 한다. (화면 왼쪽 끝에서 밀기, 안드로이드의 뒤로 버튼)
    창이 열릴 때 방문 기록에 한 칸을 만들어 두고, 뒤로 가기로 그 칸이 사라지면 창을 닫는다.
*/
export function useBackToClose(open, onClose) {
    useEffect(() => {
        if (!isApp || !open) return;
        window.history.pushState({...window.history.state, overlay: true}, '');
        window.addEventListener('popstate', onClose);
        return () => {
            window.removeEventListener('popstate', onClose);
            if (window.history.state?.overlay) window.history.back();   // 닫기 버튼으로 닫았으면 만든 칸을 지운다
        };
    }, [open]);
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
