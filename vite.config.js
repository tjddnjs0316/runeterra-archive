import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 웹앱: 빌드할 때 src/sw.js 에 "미리 저장할 파일 목록"과 버전을 채워 dist/sw.js 로 내보낸다.
// 버전은 파일 내용으로 만들기 때문에, 내용이 바뀐 배포에서만 새 버전이 된다.
function serviceWorker() {
    return {
        name: 'service-worker',
        apply: 'build',
        generateBundle(_, bundle) {
            const pictures = ['favicon.svg', 'home.webp', 'regions/unaffiliated.webp', ...readdirSync('public/start').map(f => `start/${f}`)];
            // 아이폰용 ogg 재생 파일은 필요한 기기만 받게 뺀다. (어차피 음악은 인터넷이 있어야 나온다)
            const built = Object.keys(bundle).filter(f => /\.(js|css)$/.test(f) && !f.includes('ogg-vorbis')).sort();
            const source = readFileSync('src/sw.js', 'utf8');
            const hash = createHash('sha256').update(source).update(readFileSync('index.html')).update(built.join());
            pictures.forEach(f => hash.update(readFileSync(`public/${f}`)));
            this.emitFile({
                type: 'asset',
                fileName: 'sw.js',
                source: source
                    .replace('__VERSION__', hash.digest('hex').slice(0, 10))
                    .replace('__FILES__', JSON.stringify(['./', ...built, ...pictures])),
            });
        },
    };
}

export default defineConfig({
    plugins: [react(), serviceWorker()],
    // './' 로 두면 빌드 결과(dist)를 어느 주소 아래에 올려도 동작한다. (GitHub Pages 의 /저장소이름/ 같은 하위 경로 포함)
    base: './',
});
