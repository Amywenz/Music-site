/**
 * 播放器内核
 * 负责：队列管理、播放模式、进度、音量、持久化、Media Session
 * 通过事件与 UI 通信：trackchange / state / time / queue / error
 */
(function () {
    'use strict';

    const audio = new Audio();
    audio.preload = 'metadata';

    let queue = [];
    let index = -1;
    let mode = 'order'; // order | repeat-all | repeat-one | shuffle
    let lastVolume = 0.7;
    let restoring = false;
    let persistTick = 0;
    const listeners = {};

    function on(evt, fn) {
        (listeners[evt] || (listeners[evt] = [])).push(fn);
        return () => off(evt, fn);
    }

    function off(evt, fn) {
        const arr = listeners[evt];
        if (!arr) return;
        const i = arr.indexOf(fn);
        if (i > -1) arr.splice(i, 1);
    }

    function emit(evt, payload) {
        (listeners[evt] || []).forEach(fn => {
            try {
                fn(payload);
            } catch (e) {
                console.error('[player] 事件回调出错', evt, e);
            }
        });
    }

    const MODES = ['order', 'repeat-all', 'repeat-one', 'shuffle'];
    const MODE_META = {
        order: { label: '顺序播放', icon: '↦' },
        'repeat-all': { label: '列表循环', icon: '↻' },
        'repeat-one': { label: '单曲循环', icon: '↺1' },
        shuffle: { label: '随机播放', icon: '⤨' },
    };

    function current() {
        return index >= 0 && index < queue.length ? queue[index] : null;
    }

    function duration() {
        if (isFinite(audio.duration) && audio.duration > 0) return audio.duration;
        const t = current();
        return t ? t.duration : 0;
    }

    function persistQueue() {
        if (restoring) return;
        window.Store.set('queue', queue.map(t => t.id));
        window.Store.set('index', index);
        window.Store.set('trackId', current() ? current().id : null);
        window.Store.set('position', audio.currentTime || 0);
        window.Store.set('mode', mode);
    }

    function setTrack(track, autoplay) {
        if (!track) return;
        index = queue.findIndex(t => t.id === track.id);
        audio.src = track.src;
        try {
            audio.load();
        } catch (e) {
            /* 忽略 */
        }

        if ('mediaSession' in navigator) {
            try {
                navigator.mediaSession.metadata = new window.MediaMetadata({
                    title: track.title,
                    artist: window.LIBRARY.getArtist(track.artistId).name,
                    album: window.LIBRARY.getAlbum(track.albumId).title,
                    artwork: [{ src: track.cover, sizes: '600x600', type: 'image/svg+xml' }],
                });
            } catch (e) {
                /* 部分浏览器不支持 */
            }
        }

        emit('trackchange', track);
        persistQueue();
        if (autoplay) play();
        else emit('state');
    }

    /* 频谱分析：给「没有歌词」的曲子做可视化 */
    let audioCtx = null;
    let analyser = null;
    let freqData = null;

    function ensureAnalyser() {
        if (analyser || !audio) return;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        try {
            audioCtx = new AC();
            const source = audioCtx.createMediaElementSource(audio);
            analyser = audioCtx.createAnalyser();
            analyser.fftSize = 256;
            analyser.smoothingTimeConstant = 0.82;
            freqData = new Uint8Array(analyser.frequencyBinCount);
            source.connect(analyser);
            analyser.connect(audioCtx.destination);
        } catch (e) {
            // 某些浏览器不允许接管媒体元素，退化为不显示频谱
            audioCtx = null;
            analyser = null;
            console.warn('[player] 频谱不可用', e);
        }
    }

    function play() {
        const track = current();
        if (!track) return;
        ensureAnalyser();
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume().catch(() => {});
        }
        const p = audio.play();
        if (p && typeof p.then === 'function') {
            p.then(() => {
                emit('state');
            }).catch(err => {
                // 浏览器自动播放策略拦截，或音频加载失败
                if (err && err.name === 'NotAllowedError') {
                    emit('state');
                    return;
                }
                emit('error', { type: 'play', message: '该曲目暂时无法播放' });
                emit('state');
            });
        }
    }

    function pause() {
        audio.pause();
        emit('state');
    }

    function toggle() {
        if (!current()) return;
        if (audio.paused) play();
        else pause();
    }

    function playQueue(tracks, startIndex, opts) {
        const list = (tracks || []).filter(Boolean);
        if (!list.length) return;
        const sameList =
            list.length === queue.length && list.every((t, i) => queue[i] && queue[i].id === t.id);

        queue = list.slice();
        const start = Math.max(0, Math.min(startIndex || 0, queue.length - 1));

        if (sameList && opts && opts.keepQueue) {
            index = start;
            audio.currentTime = 0;
            play();
            emit('trackchange', queue[index]);
            persistQueue();
            return;
        }

        index = start;
        emit('queue');
        setTrack(queue[index], true);
    }

    function playTrack(track) {
        if (!track) return;
        playQueue([track], 0);
    }

    function pickNext(auto) {
        if (!queue.length) return -1;
        if (mode === 'repeat-one') return index;
        if (mode === 'shuffle') {
            if (queue.length === 1) return 0;
            let n = index;
            while (n === index) n = Math.floor(Math.random() * queue.length);
            return n;
        }
        const next = index + 1;
        if (next < queue.length) return next;
        return mode === 'repeat-all' ? 0 : -1;
    }

    function next(auto) {
        if (!queue.length) return;
        const n = pickNext(auto);
        if (n < 0) {
            audio.pause();
            audio.currentTime = 0;
            emit('state');
            persistQueue();
            return;
        }
        index = n;
        setTrack(queue[index], true);
        emit('queue');
    }

    function prev() {
        if (!queue.length) return;
        if (audio.currentTime > 3.5) {
            audio.currentTime = 0;
            emit('time');
            return;
        }
        let n = index - 1;
        if (n < 0) n = mode === 'repeat-all' ? queue.length - 1 : 0;
        index = n;
        setTrack(queue[index], true);
        emit('queue');
    }

    function seek(seconds) {
        const d = duration();
        if (!d) return;
        audio.currentTime = Math.max(0, Math.min(seconds, d - 0.15));
        emit('time');
        persistQueue();
    }

    function seekRatio(ratio) {
        seek(duration() * Math.max(0, Math.min(1, ratio)));
    }

    function setVolume(v, silent) {
        const vol = Math.max(0, Math.min(1, Number(v)));
        audio.volume = vol;
        if (vol > 0) lastVolume = vol;
        audio.muted = vol === 0;
        window.Store.set('volume', vol);
        window.Store.set('muted', audio.muted);
        if (!silent) emit('state');
    }

    function toggleMute() {
        if (audio.muted || audio.volume === 0) {
            setVolume(lastVolume || 0.7);
        } else {
            lastVolume = audio.volume;
            setVolume(0);
        }
    }

    function setMode(m) {
        if (MODES.indexOf(m) === -1) return;
        mode = m;
        window.Store.set('mode', m);
        emit('state');
        emit('toast', '播放模式：' + MODE_META[m].label);
    }

    function cycleMode() {
        const i = MODES.indexOf(mode);
        setMode(MODES[(i + 1) % MODES.length]);
    }

    function enqueue(track) {
        if (!track) return;
        queue.push(track);
        if (index < 0) index = 0;
        emit('queue');
        persistQueue();
        emit('toast', '已添加到播放列表');
    }

    function removeAt(i) {
        if (i < 0 || i >= queue.length) return;
        const wasCurrent = i === index;
        queue.splice(i, 1);
        if (!queue.length) {
            index = -1;
            audio.pause();
            audio.removeAttribute('src');
            emit('queue');
            emit('trackchange', null);
            emit('state');
            persistQueue();
            return;
        }
        if (i < index) index -= 1;
        else if (wasCurrent) index = Math.min(index, queue.length - 1);
        emit('queue');
        if (wasCurrent) setTrack(queue[index], !audio.paused);
        persistQueue();
    }

    function clearQueue() {
        queue = [];
        index = -1;
        audio.pause();
        audio.removeAttribute('src');
        emit('queue');
        emit('trackchange', null);
        emit('state');
        persistQueue();
    }

    /* ---------------- 音频事件 ---------------- */
    audio.addEventListener('timeupdate', () => {
        emit('time');
        persistTick++;
        if (persistTick % 5 === 0) persistQueue();
    });

    audio.addEventListener('loadedmetadata', () => {
        const saved = window.Store.get('position', 0);
        // 恢复上次播放进度（仅恢复队列首曲时）
        if (restoring && saved > 0 && saved < duration() - 1) {
            audio.currentTime = saved;
        }
        restoring = false;
        emit('time');
        emit('state');
    });

    audio.addEventListener('play', () => emit('state'));
    audio.addEventListener('pause', () => emit('state'));
    audio.addEventListener('volumechange', () => emit('state'));

    audio.addEventListener('ended', () => {
        persistQueue();
        next(true);
    });

    audio.addEventListener('error', () => {
        if (!current()) return;
        emit('error', { type: 'audio', message: '音频加载失败：' + current().title });
        emit('state');
    });

    if ('mediaSession' in navigator) {
        try {
            navigator.mediaSession.setActionHandler('play', () => play());
            navigator.mediaSession.setActionHandler('pause', () => pause());
            navigator.mediaSession.setActionHandler('previoustrack', () => prev());
            navigator.mediaSession.setActionHandler('nexttrack', () => next());
        } catch (e) {
            /* ignore */
        }
    }

    /* ---------------- 初始化 ---------------- */
    function init() {
        window.Store.load();
        const settings = window.Store.data;
        audio.volume = typeof settings.volume === 'number' ? settings.volume : 0.7;
        if (settings.muted) audio.muted = true;
        lastVolume = audio.volume || 0.7;
        mode = MODES.indexOf(settings.mode) > -1 ? settings.mode : 'order';

        const ids = settings.queue || [];
        const tracks = ids.map(id => window.LIBRARY.getTrack(id)).filter(Boolean);
        if (tracks.length) {
            restoring = true;
            queue = tracks;
            index = Math.max(0, Math.min(settings.index || 0, queue.length - 1));
            const track = queue[index];
            audio.src = track.src;
            emit('trackchange', track);
            emit('queue');
        }
    }

    window.Player = {
        init,
        on,
        off,
        get audio() { return audio; },
        get queue() { return queue; },
        get index() { return index; },
        get current() { return current(); },
        get mode() { return mode; },
        get modeMeta() { return MODE_META; },
        get isPlaying() { return !!current() && !audio.paused && !audio.ended; },
        get spectrum() {
            if (!analyser || !freqData) return null;
            analyser.getByteFrequencyData(freqData);
            return freqData;
        },
        get duration() { return duration(); },
        get currentTime() { return audio.currentTime || 0; },
        get volume() { return audio.muted ? 0 : audio.volume; },
        get isMuted() { return audio.muted; },
        playQueue,
        playTrack,
        play,
        pause,
        toggle,
        next,
        prev,
        seek,
        seekRatio,
        setVolume,
        toggleMute,
        setMode,
        cycleMode,
        enqueue,
        removeAt,
        clearQueue,
        persistQueue,
    };
})();
