// 관계 설명의 출처. 관계 설명을 보여주는 화면마다 꼭 넣는다. (나무위키 CC BY-NC-SA 2.0 KR)
export default function RelationCredit() {
    return (
        <p className="credit">
            관계 설명은 라이엇 공식 설정과{' '}
            <a className="link" href="https://namu.wiki/w/%EB%A6%AC%EA%B7%B8%20%EC%98%A4%EB%B8%8C%20%EB%A0%88%EC%A0%84%EB%93%9C/%EC%B1%94%ED%94%BC%EC%96%B8/%EA%B4%80%EA%B3%84" target="_blank" rel="noreferrer">
                나무위키 「리그 오브 레전드/챔피언/관계」
            </a>
            {' '}문서를 참고해 요약했습니다. (CC BY-NC-SA 2.0 KR)
        </p>
    );
}
