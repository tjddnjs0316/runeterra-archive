/*
    ogg 재생기 (아이폰·사파리용)
    브라우저에 맡기지 않고 직접 한다: 파일을 받아서 → 조금씩 풀고(WebAssembly) → Web Audio 로 이어 붙여 튼다.
    밖에서는 <audio> 처럼 쓴다. (src, play, pause, paused, seeking, currentTime 과 이벤트)
    긴 곡을 한꺼번에 풀면 메모리를 수백 MB 나 쓰므로, 듣는 자리보다 AHEAD 초만큼만 앞서서 푼다.
*/
const AHEAD = 12;           // 미리 풀어 두는 길이(초)
const PIECE = 16 * 1024;    // 한 번에 푸는 크기. 작게 나눠야 화면이 멈칫하지 않는다
const RETRIES = 2;          // 받다가 끊기면 다시 받는 횟수

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

export class OggPlayer extends EventTarget {
    paused = true;
    #ctx;
    #output;
    #song = null;           // 지금 올려 둔 파일 { bytes, downloaded, decoder, until, done, queue … }
    #position = 0;          // 듣고 있는 자리(초). 멈춰 있을 때의 값
    #playing = [];          // 틀기로 예약한 조각 { node, piece, from, to } (from, to 는 Web Audio 시계)
    #nextAt = 0;            // 다음 조각을 틀 시각
    #ticker;

    constructor(ctx, output) {
        super();
        this.#ctx = ctx;
        this.#output = output;
    }

    // 파일을 정하면 바로 받기 시작한다. (틀지는 않는다)
    set src(url) {
        this.pause();
        this.#drop();
        this.#position = 0;
        const song = {url, bytes: [], size: 0, downloaded: false, decoder: null, until: 0, done: false, busy: false, loose: [], looseSize: 0, queue: [], stop: new AbortController()};
        this.#song = song;
        this.#emit('loadedmetadata');       // 이때 currentTime 을 바꿔 시작할 자리를 정할 수 있다
        this.#prepare(song);
    }

    // 시작할 자리(초). 풀기 시작하기 전에만 바꿀 수 있다.
    set currentTime(seconds) {
        if (this.#song?.until === 0) this.#position = seconds;
    }

    get currentTime() {
        if (this.paused) return this.#position;
        const now = this.#ctx.currentTime;
        for (const {piece, from, to, offset} of this.#playing) {
            if (now >= from) this.#position = piece.start + offset + Math.min(now, to) - from;
        }
        return this.#position;
    }

    // 틀라고 했지만 아직 소리가 나기 전인지
    get seeking() {
        return !this.paused && !this.#playing.some(p => this.#ctx.currentTime >= p.from);
    }

    play() {
        if (this.paused) {
            this.paused = false;
            this.#nextAt = 0;
            this.#ticker = setInterval(() => this.#tick(), 200);
            this.#emit('play');
        }
        this.#ctx.resume().catch(() => {});  // 화면을 누른 순간에 불러야 아이폰이 허락한다
        this.#work();
        return this.#whenRunning();
    }

    pause() {
        if (this.paused) return;
        const position = this.currentTime;
        const waiting = this.#playing.map(p => p.piece).filter(p => p.start + p.buffer.duration > position);
        this.#silence();
        if (this.#song) this.#song.queue.unshift(...waiting);   // 덜 들은 조각은 이어 듣게 남겨 둔다
        this.#position = position;
        this.paused = true;
        clearInterval(this.#ticker);
        this.#emit('pause');
    }

    #emit(type) {
        this.dispatchEvent(new Event(type));
    }

    // 브라우저가 소리를 막고 있으면 <audio> 와 똑같은 이름의 오류로 알린다.
    async #whenRunning() {
        for (let i = 0; i < 10 && this.#ctx.state !== 'running'; i++) await wait(40);
        if (this.#ctx.state !== 'running') throw new DOMException('소리가 막혀 있음', 'NotAllowedError');
    }

    #silence() {
        for (const {node} of this.#playing) {
            node.stop();
            node.disconnect();
        }
        this.#playing = [];
    }

    #drop() {
        const song = this.#song;
        if (!song) return;
        this.#song = null;
        song.stop.abort();
        if (!song.busy) song.decoder?.free();     // 푸는 중이면 #work 가 끝나면서 치운다
    }

    async #prepare(song) {
        try {
            const [{OggVorbisDecoder}] = await Promise.all([import('@wasm-audio-decoders/ogg-vorbis'), this.#download(song)]);
            if (song !== this.#song) return;
            const decoder = new OggVorbisDecoder();
            await decoder.ready;
            if (song !== this.#song) return decoder.free();
            song.decoder = decoder;
            this.#work();
        } catch {
            this.#fail(song);
        }
    }

    // 앞부분을 받는 대로 돌려주고, 나머지는 뒤에서 계속 받는다.
    #download(song) {
        return new Promise((ready, fail) => {
            (async () => {
                for (let left = RETRIES; ; left--) {
                    try {
                        const res = await fetch(song.url, {signal: song.stop.signal});
                        if (!res.ok) throw new Error(res.status);
                        const reader = res.body.getReader();
                        let skip = song.size;           // 끊겨서 다시 받는 거면 이미 받은 만큼 건너뛴다
                        for (;;) {
                            const {done, value} = await reader.read();
                            if (done) break;
                            const fresh = value.subarray(Math.min(skip, value.length));
                            skip -= value.length - fresh.length;
                            if (fresh.length === 0) continue;
                            for (let i = 0; i < fresh.length; i += PIECE) song.bytes.push(fresh.subarray(i, i + PIECE));
                            song.size += fresh.length;
                            ready();
                            if (song.decoder) this.#work();
                        }
                        song.downloaded = true;
                        ready();
                        if (song.decoder) this.#work();
                        return;
                    } catch (error) {
                        if (song.stop.signal.aborted) return;
                        if (left === 0) {
                            fail(error);
                            this.#fail(song);
                            return;
                        }
                        await wait(1500);
                    }
                }
            })();
        });
    }

    #fail(song) {
        if (song !== this.#song) return;
        this.pause();
        this.#drop();
        this.#emit('error');
    }

    // 듣는 자리보다 AHEAD 초 앞까지 푼다.
    async #work() {
        const song = this.#song;
        if (!song?.decoder) return;
        this.#schedule();
        if (song.busy || song.done) return;
        song.busy = true;
        try {
            while (song === this.#song && !song.done && song.until < this.currentTime + AHEAD) {
                if (song.bytes.length > 0) this.#collect(song, await song.decoder.decode(song.bytes.shift()));
                else if (song.downloaded) {
                    this.#collect(song, await song.decoder.flush(), true);
                    song.done = true;
                } else break;
                if (song === this.#song) this.#schedule();
                await wait(0);              // 화면이 먼저 움직이게 잠깐 비켜 준다
            }
        } catch {
            song.busy = false;
            this.#fail(song);
            return;
        }
        song.busy = false;
        if (song !== this.#song) song.decoder.free();
    }

    // 풀린 소리를 0.5초가 넘게 모아 한 조각으로 만든다.
    #collect(song, {channelData, samplesDecoded, sampleRate}, last = false) {
        if (samplesDecoded > 0) {
            song.loose.push(channelData);
            song.looseSize += samplesDecoded;
            song.rate = sampleRate;
        }
        if (song.looseSize === 0 || (!last && song.looseSize < song.rate / 2)) return;
        const buffer = this.#ctx.createBuffer(song.loose[0].length, song.looseSize, song.rate);
        let at = 0;
        for (const part of song.loose) {
            part.forEach((data, ch) => buffer.getChannelData(ch).set(data, at));
            at += part[0].length;
        }
        const start = song.until;
        song.until += buffer.duration;
        song.loose = [];
        song.looseSize = 0;
        if (song.until > this.#position) song.queue.push({start, buffer});   // 시작할 자리보다 앞이면 버린다
    }

    // 풀어 둔 조각을 앞 조각이 끝나는 시각에 딱 맞춰 예약한다.
    #schedule() {
        const song = this.#song;
        if (this.paused || !song) return;
        while (song.queue.length > 0) {
            const piece = song.queue.shift();
            const now = this.#ctx.currentTime;
            if (this.#nextAt < now + 0.01) this.#nextAt = now + 0.05;   // 처음이거나, 인터넷이 느려 끊겼을 때
            const offset = this.#playing.length === 0 ? Math.max(0, this.currentTime - piece.start) : 0;
            if (offset >= piece.buffer.duration) continue;
            const node = this.#ctx.createBufferSource();
            node.buffer = piece.buffer;
            node.connect(this.#output);
            node.start(this.#nextAt, offset);
            const from = this.#nextAt;
            this.#nextAt += piece.buffer.duration - offset;
            this.#playing.push({node, piece, offset, from, to: this.#nextAt});
        }
    }

    #tick() {
        if (this.#ctx.state !== 'running') return;
        void this.currentTime;              // 듣던 자리를 적어 둔 다음, 다 들은 조각을 치운다
        const now = this.#ctx.currentTime;
        const begun = !this.seeking;
        const last = this.#playing.at(-1);
        this.#playing = this.#playing.filter(p => p === last || p.to > now);
        if (this.#song?.done && this.#song.queue.length === 0 && last && last.to <= now) {
            this.#silence();
            this.pause();
            this.#emit('ended');
            return;
        }
        this.#work();
        if (begun) this.#emit('timeupdate');
    }
}
