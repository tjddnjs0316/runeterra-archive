import { useRef, useSyncExternalStore } from 'react';
import { Download } from 'lucide-react';
import { askInstall, getCanInstall, guideKind, watchInstall } from '../lol/install.js';
import { t } from '../lol/i18n.js';

const GUIDE = {
    apple: [
        t('브라우저의 공유 버튼(네모에서 화살표가 위로 나오는 그림)을 누르세요. 안 보이면 점 세 개(⋯) 안에 있어요.', 'Tap the Share button (a square with an arrow pointing up). If you do not see it, look inside the ⋯ menu.'),
        t('목록을 내려 ‘홈 화면에 추가’를 누르세요.', 'Scroll down and tap “Add to Home Screen”.'),
        t('‘추가’를 누르면 홈 화면에 룬록이 생겨요.', 'Tap “Add” and Runelog appears on your home screen.'),
    ],
    android: [
        t('브라우저의 메뉴 버튼(⋮ 또는 ☰)을 누르세요.', 'Tap the browser menu (⋮ or ☰).'),
        t('‘앱 설치’ 또는 ‘홈 화면에 추가’를 누르세요.', 'Tap “Install app” or “Add to Home screen”.'),
        t('‘설치’나 ‘추가’를 누르면 홈 화면에 룬록이 생겨요.', 'Confirm, and Runelog appears on your home screen.'),
    ],
    'other-app': [
        t('지금은 다른 앱 안에서 열려 있어서 설치할 수 없어요.', 'This page is open inside another app, so it cannot be installed from here.'),
        t('메뉴에서 ‘다른 브라우저로 열기’를 누르거나, 아이폰은 Safari, 안드로이드는 Chrome에서 룬록을 열어 주세요.', 'Choose “Open in browser” from the menu, or open Runelog in Safari (iPhone) or Chrome (Android).'),
        t('거기서 이 버튼을 다시 눌러 주세요.', 'Then tap this button again.'),
    ],
};

// 휴대폰에서만 나오는 '앱으로 설치' 버튼. 이미 앱으로 열었으면 나오지 않는다.
export default function InstallApp() {
    const canInstall = useSyncExternalStore(watchInstall, getCanInstall);
    const guideRef = useRef(null);
    if (!canInstall) return null;
    return (
        <>
            <button className="btn install-btn" onClick={() => { if (!askInstall()) guideRef.current.showModal(); }}>
                <Download size={16} strokeWidth={1.5} aria-hidden="true"/>{t('앱으로 설치', 'Install the app')}
            </button>
            {/* 바깥(어두운 곳)을 눌러도 닫힌다. 그때는 누른 것이 dialog 자신이다. */}
            <dialog className="install-guide" ref={guideRef} aria-labelledby="install-title" onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
                <div>
                    <h2 id="install-title">{t('홈 화면에 룬록 추가하기', 'Add Runelog to your home screen')}</h2>
                    <ol>{GUIDE[guideKind].map(step => <li key={step}>{step}</li>)}</ol>
                    <button className="btn btn-primary" onClick={() => guideRef.current.close()}>{t('알겠어요', 'Got it')}</button>
                </div>
            </dialog>
        </>
    );
}
