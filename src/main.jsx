import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { setupApp } from './lol/install.js';
import './styles.css';

setupApp();   // 웹앱 준비 (설치 이름, 오프라인 저장)

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <App/>
    </StrictMode>
);
