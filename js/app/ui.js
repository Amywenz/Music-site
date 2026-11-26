/**
 * 应用外壳与共享组件
 * 负责渲染：侧边栏 / 顶栏搜索 / 迷你播放器 / 全屏播放页 / 播放队列 / 提示条
 */
(function () {
    'use strict';

    const LIB = window.LIBRARY;
    const Player = window.Player;

    /* ---------------- 图标 ---------------- */
    const ICONS = {
        play: '<path d="M8 5.2v13.6L19 12z" fill="currentColor"/>',
        pause: '<path d="M7.5 5h3.2v14H7.5zM13.3 5h3.2v14h-3.2z" fill="currentColor"/>',
        prev: '<path d="M7 5.5v13" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M19 5.4v13.2L9.4 12z" fill="currentColor"/>',
        next: '<path d="M17 5.5v13" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M5 5.4v13.2L14.6 12z" fill="currentColor"/>',
        heart: '<path d="M12 20.2c-.4 0-.8-.15-1.1-.42C7.4 16.7 3.5 13.4 3.5 9.4A4.9 4.9 0 0 1 12 6.3a4.9 4.9 0 0 1 8.5 3.1c0 4-3.9 7.3-7.4 10.4-.3.27-.7.42-1.1.42z" fill="none" stroke="currentColor" stroke-width="1.6"/>',
        heartFill: '<path d="M12 20.2c-.4 0-.8-.15-1.1-.42C7.4 16.7 3.5 13.4 3.5 9.4A4.9 4.9 0 0 1 12 6.3a4.9 4.9 0 0 1 8.5 3.1c0 4-3.9 7.3-7.4 10.4-.3.27-.7.42-1.1.42z" fill="currentColor"/>',
        queue: '<path d="M4 6.5h11M4 12h11M4 17.5h7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="18.5" cy="16" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/>',
        volume: '<path d="M4 9.5h3L12 5.5v13L7 14.5H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.6a7.4 7.4 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
        mute: '<path d="M4 9.5h3L12 5.5v13L7 14.5H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
        up: '<path d="M6 14.5l6-6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
        down: '<path d="M6 9.5l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
        search: '<circle cx="11" cy="11" r="6.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 16l4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
        back: '<path d="M14.5 5.5L8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
        forward: '<path d="M9.5 5.5L16 12l-6.5 6.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
        plus: '<path d="M12 5.5v13M5.5 12h13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
        close: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
        clock: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
        home: '<path d="M4 11l8-6.5 8 6.5v8.5a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
        chart: '<path d="M5 19V11M10 19V6M15 19v-5M20 19V9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        disc: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/>',
        trash: '<path d="M5 7h14M9.5 7V5.5h5V7M7.5 7l.8 11.5h7.4L16.5 7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
        more: '<circle cx="6" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="18" cy="12" r="1.6" fill="currentColor"/>',
    };

    function icon(name, size) {
        const s = size || 18;
        return `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${ICONS[name] || ''}</svg>`;
    }

    function esc(str) {
        return String(str == null ? '' : str).replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
        }[c]));
    }

    function highlight(text, keyword) {
        const t = esc(text);
        if (!keyword) return t;
        const kw = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return t.replace(new RegExp('(' + kw + ')', 'gi'), '<mark>$1</mark>');
    }

    /* ---------------- 提示条 ---------------- */
    function toast(message) {
        const host = document.getElementById('toast-host');
        if (!host) return;
        const el = document.createElement('div');
        el.className = 'toast';
        el.textContent = message;
        host.appendChild(el);
        setTimeout(() => {
            el.style.opacity = '0';
            el.style.transition = 'opacity .25s';
            setTimeout(() => el.remove(), 260);
        }, 1900);
    }

    /* ---------------- 侧边栏 ---------------- */
    function renderSidebar() {
        const el = document.getElementById('sidebar');
        if (!el) return;

        const recents = LIB.playlists.slice(0, 4).map(p => `
            <a class="side-link" href="#/playlist/${p.id}" data-nav="pl-${p.id}">${esc(p.title)}</a>
        `).join('');

        el.innerHTML = `
            <a class="brand" href="#/"><span class="brand-mark">♪</span>音乐发现</a>
            <div class="side-group">
                <div class="side-label">在线音乐</div>
                <a class="side-link" href="#/" data-nav="home"><span class="ico">${icon('home', 16)}</span>发现音乐</a>
                <a class="side-link" href="#/chart/c1" data-nav="chart"><span class="ico">${icon('chart', 16)}</span>排行榜</a>
                <a class="side-link" href="#/artists" data-nav="artists"><span class="ico">${icon('disc', 16)}</span>歌手</a>
            </div>
            <div class="side-group">
                <div class="side-label">我的音乐</div>
                <a class="side-link" href="#/library?tab=favorites" data-nav="favorites"><span class="ico">${icon('heart', 16)}</span>我喜欢的音乐</a>
                <a class="side-link" href="#/library?tab=recent" data-nav="recent"><span class="ico">${icon('clock', 16)}</span>最近播放</a>
                <a class="side-link" href="#/library?tab=playlists" data-nav="playlists"><span class="ico">${icon('queue', 16)}</span>收藏的歌单</a>
            </div>
            <div class="side-group">
                <div class="side-label">推荐歌单</div>
                ${recents}
            </div>
            <div class="side-foot">
                曲库来自 ccMixter · CC BY 授权<br>
                <a class="side-link side-credits" href="#/credits" data-nav="credits">版权说明</a>
            </div>
        `;
    }

    /* ---------------- 顶栏 ---------------- */
    function renderTopbar() {
        const el = document.getElementById('topbar');
        if (!el) return;
        el.innerHTML = `
            <div class="nav-btns">
                <button class="icon-btn" data-act="back" aria-label="后退">${icon('back', 17)}</button>
                <button class="icon-btn" data-act="forward" aria-label="前进">${icon('forward', 17)}</button>
            </div>
            <div class="searchbox" id="searchbox">
                <span class="s-ico">${icon('search', 15)}</span>
                <input id="global-search" type="search" placeholder="搜索歌曲、歌手、歌单" autocomplete="off" aria-label="搜索">
                <button class="s-clear" data-act="clear-search" aria-label="清空">${icon('close', 13)}</button>
                <div class="suggest" id="suggest"></div>
            </div>
            <div class="topbar-right">
                <div class="user-chip"><span class="ua">音</span><span>游客</span></div>
            </div>
        `;

        const input = el.querySelector('#global-search');
        const box = el.querySelector('#searchbox');
        const suggest = el.querySelector('#suggest');
        let timer = null;
        let items = [];
        let active = -1;

        function hideSuggest() {
            suggest.classList.remove('show');
            active = -1;
        }

        function renderSuggest(keyword) {
            const kw = keyword.trim().toLowerCase();
            if (!kw) {
                hideSuggest();
                return;
            }
            const musicHits = LIB.tracks.filter(t =>
                t.title.toLowerCase().includes(kw) ||
                LIB.getArtist(t.artistId).name.toLowerCase().includes(kw)
            ).slice(0, 5);
            const artistHits = LIB.artists.filter(a => a.name.toLowerCase().includes(kw)).slice(0, 2);
            const listHits = LIB.playlists.filter(p => p.title.toLowerCase().includes(kw)).slice(0, 2);

            items = []
                .concat(musicHits.map(t => ({ type: '单曲', label: `${t.title} - ${LIB.getArtist(t.artistId).name}`, href: `#/search?q=${encodeURIComponent(t.title)}` })))
                .concat(artistHits.map(a => ({ type: '歌手', label: a.name, href: `#/artist/${a.id}` })))
                .concat(listHits.map(p => ({ type: '歌单', label: p.title, href: `#/playlist/${p.id}` })));

            if (!items.length) {
                suggest.innerHTML = '<div class="suggest-empty">没有找到相关结果，回车搜索整个站点</div>';
                suggest.classList.add('show');
                return;
            }

            suggest.innerHTML = items.map((it, i) => `
                <div class="suggest-item" data-i="${i}">
                    <span class="sg-type">${it.type}</span>
                    <span>${highlight(it.label, keyword.trim())}</span>
                </div>
            `).join('');
            suggest.classList.add('show');
        }

        input.addEventListener('input', () => {
            const v = input.value;
            box.classList.toggle('has-value', !!v);
            clearTimeout(timer);
            timer = setTimeout(() => renderSuggest(v), 160);
        });

        input.addEventListener('focus', () => {
            if (input.value.trim()) renderSuggest(input.value);
        });

        input.addEventListener('keydown', e => {
            if (e.key === 'Enter') {
                const kw = input.value.trim();
                if (!kw) return;
                if (active > -1 && items[active]) {
                    location.hash = items[active].href;
                } else {
                    window.Store.addSearch(kw);
                    location.hash = '#/search?q=' + encodeURIComponent(kw);
                }
                hideSuggest();
                input.blur();
            } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                if (!items.length) return;
                e.preventDefault();
                active = e.key === 'ArrowDown'
                    ? (active + 1) % items.length
                    : (active - 1 + items.length) % items.length;
                Array.from(suggest.children).forEach((c, i) => c.classList.toggle('active', i === active));
            } else if (e.key === 'Escape') {
                hideSuggest();
                input.blur();
            }
        });

        suggest.addEventListener('click', e => {
            const item = e.target.closest('.suggest-item');
            if (!item) return;
            const target = items[Number(item.dataset.i)];
            if (target) {
                location.hash = target.href;
                hideSuggest();
            }
        });

        document.addEventListener('click', e => {
            if (!el.contains(e.target)) hideSuggest();
        });

        el.querySelector('[data-act="back"]').addEventListener('click', () => history.back());
        el.querySelector('[data-act="forward"]').addEventListener('click', () => history.forward());
        el.querySelector('[data-act="clear-search"]').addEventListener('click', () => {
            input.value = '';
            box.classList.remove('has-value');
            hideSuggest();
            input.focus();
        });

        window.addEventListener('scroll', () => {
            el.classList.toggle('scrolled', window.scrollY > 4);
        }, { passive: true });
    }

    /* ---------------- 迷你播放器 ---------------- */
    function renderMini() {
        const el = document.getElementById('mini');
        if (!el) return;
        el.innerHTML = `
            <div class="mini-progress-top"><div class="bar-fill" data-role="miniTop"></div></div>
            <div class="mini-info">
                <img class="mini-cover" data-role="miniCover" src="assets/covers/none.svg" alt="" data-act="expand">
                <div class="mini-text">
                    <div class="mini-title" data-role="miniTitle" data-act="expand">未在播放</div>
                    <div class="mini-artist" data-role="miniArtist">挑一首歌开始吧</div>
                </div>
                <button class="ctrl" data-act="fav" aria-label="收藏">${icon('heart', 16)}</button>
            </div>
            <div class="mini-center">
                <div class="mini-controls">
                    <button class="ctrl" data-act="prev" aria-label="上一首">${icon('prev', 16)}</button>
                    <button class="ctrl play" data-act="toggle" aria-label="播放/暂停">${icon('play', 15)}</button>
                    <button class="ctrl" data-act="next" aria-label="下一首">${icon('next', 16)}</button>
                </div>
                <div class="mini-bar-row">
                    <span class="time" data-role="cur">0:00</span>
                    <div class="bar" data-role="miniBar"><div class="bar-fill" data-role="miniFill"></div></div>
                    <span class="time" data-role="dur">0:00</span>
                </div>
            </div>
            <div class="mini-right">
                <button class="ctrl mini-mobile-toggle" data-act="toggle" aria-label="播放/暂停">${icon('play', 19)}</button>
                <button class="ctrl mode-btn" data-act="mode" aria-label="播放模式">↻</button>
                <button class="ctrl" data-act="queue" aria-label="播放队列">${icon('queue', 17)}</button>
                <div class="volume-wrap">
                    <button class="ctrl" data-act="mute" aria-label="静音">${icon('volume', 17)}</button>
                    <div class="volume-bar" data-role="volBar"><div class="volume-fill" data-role="volFill"></div></div>
                </div>
                <button class="ctrl" data-act="expand" aria-label="打开播放页">${icon('up', 17)}</button>
            </div>
        `;

        el.addEventListener('click', e => {
            const btn = e.target.closest('[data-act]');
            if (!btn) return;
            const act = btn.dataset.act;
            if (act === 'toggle') Player.toggle();
            else if (act === 'prev') Player.prev();
            else if (act === 'next') Player.next();
            else if (act === 'mode') Player.cycleMode();
            else if (act === 'queue') toggleDrawer();
            else if (act === 'mute') Player.toggleMute();
            else if (act === 'fav') toggleFav(Player.current && Player.current.id);
            else if (act === 'expand') openPlayerView();
        });

        initBarDrag(el.querySelector('[data-role="miniBar"]'), ratio => Player.seekRatio(ratio));
        initBarDrag(el.querySelector('[data-role="volBar"]'), ratio => Player.setVolume(ratio));
    }

    function initBarDrag(el, onRatio) {
        if (!el) return;
        let dragging = false;

        function ratioFromEvent(e) {
            const rect = el.getBoundingClientRect();
            return Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        }

        el.addEventListener('pointerdown', e => {
            dragging = true;
            el.classList.add('dragging');
            el.setPointerCapture && el.setPointerCapture(e.pointerId);
            onRatio(ratioFromEvent(e));
        });

        el.addEventListener('pointermove', e => {
            if (!dragging) return;
            onRatio(ratioFromEvent(e));
        });

        const end = () => {
            dragging = false;
            el.classList.remove('dragging');
        };
        el.addEventListener('pointerup', end);
        el.addEventListener('pointercancel', end);
    }

    /* ---------------- 全屏播放页 ---------------- */
    let pvEl, pvLyrics, pvLineEls = [], pvActiveLine = -1, lyricSignature = '';

    function renderPlayerView() {
        pvEl = document.getElementById('player-view');
        if (!pvEl) return;

        pvEl.innerHTML = `
            <div class="pv-bg" data-role="pvBg"></div>
            <div class="pv-head">
                <button class="icon-btn" data-act="close" aria-label="收起">${icon('down', 18)}</button>
                <div class="pv-title">正在播放</div>
                <div class="spacer"></div>
                <button class="ctrl" data-act="queue" aria-label="播放队列">${icon('queue', 18)}</button>
            </div>
            <div class="pv-body">
                <div class="pv-left">
                    <div class="pv-cover"><img data-role="pvCover" src="assets/covers/none.svg" alt=""></div>
                    <div class="pv-song" data-role="pvSong">未在播放</div>
                    <div class="pv-artist" data-role="pvArtist"></div>
                    <div class="pv-tags" data-role="pvTags"></div>
                </div>
                <div class="pv-right" data-role="pvLyricWrap">
                    <div class="lyrics" data-role="pvLyrics"></div>
                </div>
            </div>
            <div class="pv-foot">
                <div class="pv-bar-row">
                    <span class="time" data-role="pvCur">0:00</span>
                    <div class="bar" data-role="pvBar"><div class="bar-fill" data-role="pvFill"></div></div>
                    <span class="time" data-role="pvDur">0:00</span>
                </div>
                <div class="pv-controls">
                    <button class="ctrl" data-act="fav" aria-label="收藏">${icon('heart', 18)}</button>
                    <button class="ctrl" data-act="prev" aria-label="上一首">${icon('prev', 18)}</button>
                    <button class="ctrl play" data-act="toggle" aria-label="播放/暂停">${icon('play', 17)}</button>
                    <button class="ctrl" data-act="next" aria-label="下一首">${icon('next', 18)}</button>
                    <button class="ctrl" data-act="add" aria-label="加到队列">${icon('plus', 18)}</button>
                </div>
            </div>
            <div class="pv-extra">
                <button class="ctrl" data-act="mode" aria-label="播放模式">↻</button>
            </div>
        `;

        pvLyrics = pvEl.querySelector('[data-role="pvLyrics"]');

        pvEl.addEventListener('click', e => {
            const btn = e.target.closest('[data-act]');
            if (!btn) return;
            const act = btn.dataset.act;
            if (act === 'close') closePlayerView();
            else if (act === 'toggle') Player.toggle();
            else if (act === 'prev') Player.prev();
            else if (act === 'next') Player.next();
            else if (act === 'queue') toggleDrawer();
            else if (act === 'mode') Player.cycleMode();
            else if (act === 'fav') toggleFav(Player.current && Player.current.id);
            else if (act === 'add' && Player.current) Player.enqueue(Player.current);
        });

        pvLyrics.addEventListener('click', e => {
            const line = e.target.closest('.lyric-line');
            if (!line) return;
            const time = Number(line.dataset.time);
            if (!isNaN(time)) Player.seek(time);
            pvActiveLine = -2;
        });

        initBarDrag(pvEl.querySelector('[data-role="pvBar"]'), ratio => Player.seekRatio(ratio));
    }

    function openPlayerView() {
        if (!pvEl) return;
        pvEl.classList.add('open');
        document.body.classList.add('pv-open');
        document.body.style.overflow = 'hidden';
        updateLyricScroll(true);
        startSpectrum();
    }

    function closePlayerView() {
        if (!pvEl) return;
        pvEl.classList.remove('open');
        document.body.classList.remove('pv-open');
        document.body.style.overflow = '';
        stopSpectrum();
    }

    /* ---------------- 频谱（无歌词时显示） ---------------- */
    const SPECTRUM_BARS = 40;
    let spectrumRaf = null;

    function startSpectrum() {
        stopSpectrum();
        const step = () => {
            const host = pvEl && pvEl.querySelector('[data-role="pvSpectrum"]');
            if (!host || !pvEl.classList.contains('open')) {
                spectrumRaf = null;
                return;
            }
            const bars = host.children;
            const h = host.clientHeight || 180;
            const data = Player.isPlaying ? Player.spectrum : null;
            const t = performance.now() / 1000;

            for (let i = 0; i < bars.length; i++) {
                let v;
                if (data) {
                    const k = Math.floor(i * (data.length * 0.72) / bars.length);
                    v = Math.pow(data[k] / 255, 1.25);
                } else {
                    // 暂停或没有频谱权限时，用缓慢起伏保持画面不死
                    v = 0.12 + 0.06 * Math.sin(t * 1.6 + i * 0.5);
                }
                bars[i].style.height = Math.max(3, Math.round(6 + v * (h - 12))) + 'px';
            }
            spectrumRaf = requestAnimationFrame(step);
        };
        spectrumRaf = requestAnimationFrame(step);
    }

    function stopSpectrum() {
        if (spectrumRaf) cancelAnimationFrame(spectrumRaf);
        spectrumRaf = null;
    }

    /* ---------------- 歌词 ---------------- */
    function buildLyrics(track) {
        const lines = (track.lyrics || []).slice();
        const start = 3;
        const end = Math.max(start + 4, track.duration - 2);
        const step = lines.length > 1 ? (end - start) / (lines.length - 1) : 0;
        return lines.map((text, i) => ({ text, time: start + i * step }));
    }

    function renderLyrics(track) {
        if (!pvLyrics) return;
        const lines = track && track.lyrics && track.lyrics.length ? buildLyrics(track) : [];
        pvLyrics.innerHTML = lines.length
            ? lines.map((l, i) => `<div class="lyric-line" data-i="${i}" data-time="${l.time.toFixed(2)}">${esc(l.text)}</div>`).join('')
            : `<div class="spectrum" data-role="pvSpectrum">${'<span></span>'.repeat(SPECTRUM_BARS)}</div>
               <div class="lyric-empty">纯器乐 / 暂无歌词，跟着频谱听</div>`;
        pvLyrics.classList.toggle('is-nolyric', !lines.length);
        pvLineEls = Array.from(pvLyrics.querySelectorAll('.lyric-line'));
        pvActiveLine = -2;
        pvLyrics.style.transform = 'translateY(0)';
        updateLyricScroll(true);
    }

    function currentLineIndex(track, time) {
        if (!track || !track.lyrics || !track.lyrics.length) return -1;
        const lines = buildLyrics(track);
        let idx = 0;
        for (let i = 0; i < lines.length; i++) {
            if (time + 0.15 >= lines[i].time) idx = i;
            else break;
        }
        return idx;
    }

    function updateLyricScroll(force) {
        if (!pvEl || !pvEl.classList.contains('open') || !pvLyrics) return;
        const track = Player.current;
        if (!track) return;

        const wrap = pvEl.querySelector('[data-role="pvLyricWrap"]');
        const idx = currentLineIndex(track, Player.currentTime);
        if (idx === pvActiveLine && !force) return;
        pvActiveLine = idx;

        pvLineEls.forEach((el, i) => el.classList.toggle('active', i === idx));
        const line = pvLineEls[idx];
        if (!line || !wrap) return;
        const y = line.offsetTop + line.offsetHeight / 2 - wrap.clientHeight / 2;
        pvLyrics.style.transform = `translateY(${-y}px)`;
    }

    /* ---------------- 播放队列 ---------------- */
    let drawerEl;

    function renderDrawer() {
        drawerEl = document.getElementById('queue-drawer');
        if (!drawerEl) return;
        drawerEl.innerHTML = `
            <div class="drawer-head">
                <div>
                    <div class="drawer-title">当前播放</div>
                    <div class="drawer-sub" data-role="qCount">0 首</div>
                </div>
                <button class="icon-btn" data-act="close" aria-label="关闭">${icon('close', 16)}</button>
            </div>
            <div class="drawer-list" data-role="qList"></div>
        `;

        drawerEl.addEventListener('click', e => {
            if (e.target.closest('[data-act="close"]')) {
                toggleDrawer(false);
                return;
            }
            const del = e.target.closest('.q-del');
            if (del) {
                e.stopPropagation();
                Player.removeAt(Number(del.closest('.q-item').dataset.i));
                return;
            }
            const item = e.target.closest('.q-item');
            if (item) {
                const i = Number(item.dataset.i);
                Player.playQueue(Player.queue, i, { keepQueue: true });
                renderQueue();
            }
        });
    }

    function renderQueue() {
        if (!drawerEl) return;
        const list = drawerEl.querySelector('[data-role="qList"]');
        const count = drawerEl.querySelector('[data-role="qCount"]');
        const q = Player.queue;
        count.textContent = q.length ? `${q.length} 首` : '播放列表是空的';

        if (!q.length) {
            list.innerHTML = '<div class="drawer-empty">播放列表是空的，去挑几首歌吧</div>';
            return;
        }

        list.innerHTML = q.map((t, i) => `
            <div class="q-item ${i === Player.index ? 'active' : ''}" data-i="${i}">
                <img src="${t.cover}" alt="">
                <div class="q-text">
                    <div class="q-name">${esc(t.title)}</div>
                    <div class="q-artist">${esc(LIB.getArtist(t.artistId).name)}</div>
                </div>
                <span class="q-del" title="从列表移除">${icon('close', 13)}</span>
            </div>
        `).join('');
    }

    function toggleDrawer(force) {
        if (!drawerEl) return;
        const open = typeof force === 'boolean' ? force : !drawerEl.classList.contains('open');
        drawerEl.classList.toggle('open', open);
        if (open) renderQueue();
    }

    /* ---------------- 收藏 ---------------- */
    function toggleFav(trackId) {
        if (!trackId) return;
        const added = window.Store.toggleFavorite(trackId);
        toast(added ? '已收藏到「我喜欢的音乐」' : '已取消收藏');
        document.dispatchEvent(new CustomEvent('favchange', { detail: { trackId, added } }));
        syncFavIcon();
    }

    function syncFavIcon() {
        const track = Player.current;
        const fav = track ? window.Store.isFavorite(track.id) : false;
        const html = fav ? icon('heartFill', 16) : icon('heart', 16);
        document.querySelectorAll('.mini [data-act="fav"], #player-view [data-act="fav"]').forEach(el => {
            el.innerHTML = html;
            el.classList.toggle('is-on', fav);
        });
    }

    /* ---------------- 状态同步 ---------------- */
    function fmt(sec) {
        const s = Math.max(0, Math.floor(sec || 0));
        return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    }

    function updateUI() {
        const track = Player.current;
        const mini = document.getElementById('mini');
        if (!mini) return;

        const cover = mini.querySelector('[data-role="miniCover"]');
        const title = mini.querySelector('[data-role="miniTitle"]');
        const artist = mini.querySelector('[data-role="miniArtist"]');

        if (track) {
            if (cover.getAttribute('src') !== track.cover) cover.src = track.cover;
            title.textContent = track.title;
            artist.textContent = LIB.getArtist(track.artistId).name;
        } else {
            cover.src = 'assets/covers/none.svg';
            title.textContent = '未在播放';
            artist.textContent = '挑一首歌开始吧';
        }

        const playIcon = Player.isPlaying ? icon('pause', 16) : icon('play', 16);
        mini.querySelectorAll('[data-act="toggle"]').forEach(btn => { btn.innerHTML = playIcon; });
        const pvPlay = pvEl && pvEl.querySelector('[data-act="toggle"]');
        if (pvPlay) pvPlay.innerHTML = Player.isPlaying ? icon('pause', 17) : icon('play', 17);

        const meta = Player.modeMeta[Player.mode];
        const modeBtns = document.querySelectorAll('[data-act="mode"]');
        modeBtns.forEach(b => {
            b.textContent = meta.icon;
            b.title = meta.label;
        });

        const muted = Player.isMuted || Player.volume === 0;
        const muteBtn = mini.querySelector('[data-act="mute"]');
        if (muteBtn) muteBtn.innerHTML = icon(muted ? 'mute' : 'volume', 17);
        const volFill = mini.querySelector('[data-role="volFill"]');
        if (volFill) volFill.style.width = `${Math.round(Player.volume * 100)}%`;

        syncFavIcon();

        if (pvEl) {
            const pvCover = pvEl.querySelector('[data-role="pvCover"]');
            const pvSong = pvEl.querySelector('[data-role="pvSong"]');
            const pvArtist = pvEl.querySelector('[data-role="pvArtist"]');
            const pvTags = pvEl.querySelector('[data-role="pvTags"]');
            const pvBg = pvEl.querySelector('[data-role="pvBg"]');
            if (track) {
                if (pvCover.getAttribute('src') !== track.cover) pvCover.src = track.cover;
                pvSong.textContent = track.title;
                const artist = LIB.getArtist(track.artistId);
                const album = LIB.getAlbum(track.albumId);
                pvArtist.innerHTML = album.title && album.title !== track.title
                    ? `<a href="#/artist/${artist.id}">${esc(artist.name)}</a> · ${esc(album.title)}`
                    : `<a href="#/artist/${artist.id}">${esc(artist.name)}</a>`;
                const lic = (track.credit && track.credit.license) || '';
                pvTags.innerHTML = `<span class="tag">${esc(track.genre)}</span><span class="tag">${esc(album.year)}</span>`
                    + (lic ? `<span class="tag">${esc(lic)}</span>` : '');
                pvBg.style.backgroundImage = `url("${track.cover}")`;
            } else {
                pvSong.textContent = '未在播放';
                pvArtist.textContent = '';
                pvTags.innerHTML = '';
            }
            const pvDur = pvEl.querySelector('[data-role="pvDur"]');
            if (pvDur) pvDur.textContent = fmt(Player.duration);
        }

        updateTime();
    }

    let draggingTime = false;

    function updateTime() {
        const mini = document.getElementById('mini');
        if (mini) {
            const cur = mini.querySelector('[data-role="cur"]');
            const dur = mini.querySelector('[data-role="dur"]');
            const fill = mini.querySelector('[data-role="miniFill"]');
            const top = mini.querySelector('[data-role="miniTop"]');
            const d = Player.duration || 0;
            const t = Player.currentTime || 0;
            const pct = d ? Math.min(100, (t / d) * 100) : 0;
            if (cur) cur.textContent = fmt(t);
            if (dur) dur.textContent = fmt(d);
            if (fill) fill.style.width = `${pct}%`;
            if (top) top.style.width = `${pct}%`;
        }

        if (pvEl) {
            const fill = pvEl.querySelector('[data-role="pvFill"]');
            const cur = pvEl.querySelector('[data-role="pvCur"]');
            const dur = pvEl.querySelector('[data-role="pvDur"]');
            const d = Player.duration || 0;
            const t = Player.currentTime || 0;
            if (fill) fill.style.width = `${d ? Math.min(100, (t / d) * 100) : 0}%`;
            if (cur) cur.textContent = fmt(t);
            if (dur) dur.textContent = fmt(d);
        }

        updateLyricScroll(false);

        // 同步正在播放状态到列表
        const rows = document.querySelectorAll('.track-row');
        if (rows.length) {
            const cur = Player.current && Player.current.id;
            rows.forEach(row => {
                const isCur = row.dataset.trackId === cur;
                row.classList.toggle('is-current', isCur);
                const idx = row.querySelector('.track-index');
                if (!idx) return;
                if (isCur) {
                    idx.innerHTML = `<span class="eq"><span></span><span></span><span></span></span>`;
                } else if (idx.querySelector('.eq')) {
                    idx.innerHTML = `<span class="idx-num">${row.dataset.idx}</span><span class="idx-play">${icon('play', 13)}</span>`;
                }
            });
        }
    }

    /* ---------------- 列表 / 卡片组件 ---------------- */
    function trackRows(tracks, opts) {
        const o = opts || {};
        const showAlbum = o.showAlbum !== false;
        return `
        <div class="track-table">
            <div class="track-head">
                <span>#</span><span>标题</span><span class="col-artist">歌手</span>
                <span class="col-album">专辑</span><span>时长</span><span></span>
            </div>
            ${tracks.map((t, i) => {
                const artist = LIB.getArtist(t.artistId);
                const album = LIB.getAlbum(t.albumId);
                const fav = window.Store.isFavorite(t.id);
                return `
                <div class="track-row ${fav ? 'is-fav' : ''}" data-track-id="${t.id}" data-idx="${i + 1}">
                    <div class="track-index">
                        <span class="idx-num">${i + 1}</span>
                        <span class="idx-play">${icon('play', 13)}</span>
                    </div>
                    <div class="track-main">
                        <img class="track-cover" src="${t.cover}" alt="" loading="lazy">
                        <div class="track-meta">
                            <div class="track-name">${esc(t.title)}</div>
                            <div class="track-sub">${album.title && album.title !== t.title
                                ? `${esc(artist.name)} · ${esc(album.title)}`
                                : esc(artist.name)}</div>
                        </div>
                    </div>
                    <a class="track-artist" href="#/artist/${artist.id}">${esc(artist.name)}</a>
                    ${showAlbum ? `<a class="track-album" href="#/album/${album.id}">${esc(album.title)}</a>` : '<span></span>'}
                    <span class="track-dur">${LIB.formatDuration(t.duration)}</span>
                    <div class="track-actions">
                        <button class="icon-btn ${fav ? 'is-on' : ''}" data-act="fav" aria-label="收藏">${fav ? icon('heartFill', 15) : icon('heart', 15)}</button>
                        <button class="icon-btn" data-act="add" aria-label="加入播放列表">${icon('plus', 15)}</button>
                    </div>
                </div>`;
            }).join('')}
        </div>`;
    }

    function bindTracks(container, tracks) {
        if (!container) return;

        container.addEventListener('click', e => {
            if (e.target.closest('a')) return;

            const favBtn = e.target.closest('[data-act="fav"]');
            if (favBtn) {
                e.stopPropagation();
                const row = favBtn.closest('.track-row');
                toggleFav(row.dataset.trackId);
                const fav = window.Store.isFavorite(row.dataset.trackId);
                row.classList.toggle('is-fav', fav);
                favBtn.classList.toggle('is-on', fav);
                favBtn.innerHTML = fav ? icon('heartFill', 15) : icon('heart', 15);
                return;
            }

            const addBtn = e.target.closest('[data-act="add"]');
            if (addBtn) {
                e.stopPropagation();
                const row = addBtn.closest('.track-row');
                const track = LIB.getTrack(row.dataset.trackId);
                if (track) Player.enqueue(track);
                return;
            }

            const row = e.target.closest('.track-row');
            if (!row) return;
            const idx = Number(row.dataset.idx) - 1;
            Player.playQueue(tracks, idx);
        });

        container.addEventListener('dblclick', e => {
            const row = e.target.closest('.track-row');
            if (!row || e.target.closest('a')) return;
            window.Store.addRecent(row.dataset.trackId);
        });
    }

    function cards(items) {
        return `<div class="grid-cards">${items.map(it => `
            <div class="card" data-href="${it.href}">
                <div class="card-cover">
                    <img src="${it.cover}" alt="${esc(it.title)}" loading="lazy">
                    <button class="card-play" data-play="${it.play || ''}" aria-label="播放">${icon('play', 15)}</button>
                </div>
                <div class="card-title">${esc(it.title)}</div>
                <div class="card-sub">${esc(it.sub || '')}</div>
            </div>
        `).join('')}</div>`;
    }

    function bindCards(container) {
        if (!container) return;
        container.addEventListener('click', e => {
            const card = e.target.closest('.card');
            if (!card) return;
            const playBtn = e.target.closest('.card-play');
            const href = card.dataset.href;

            if (playBtn) {
                e.stopPropagation();
                const id = playBtn.dataset.play;
                if (id) {
                    const pl = LIB.getPlaylist(id);
                    if (pl) {
                        Player.playQueue(LIB.tracksByIds(pl.trackIds), 0);
                        return;
                    }
                }
                if (href) location.hash = href;
                return;
            }
            if (href) location.hash = href;
        });
    }

    /* ---------------- 初始化 ---------------- */
    function init() {
        renderSidebar();
        renderTopbar();
        renderMini();
        renderPlayerView();
        renderDrawer();

        Player.on('trackchange', track => {
            if (track) window.Store.addRecent(track.id);
            renderLyrics(track);
            updateUI();
            document.title = track ? `${track.title} - ${LIB.getArtist(track.artistId).name}` : '音乐发现';
        });
        Player.on('state', updateUI);
        Player.on('time', updateTime);
        Player.on('queue', () => {
            renderQueue();
            updateTime();
        });
        Player.on('toast', toast);
        Player.on('error', p => toast(p.message));

        document.addEventListener('keydown', e => {
            const tag = e.target.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target.isContentEditable) return;
            if (e.key === ' ') {
                e.preventDefault();
                Player.toggle();
            } else if (e.key === 'ArrowRight' && e.altKey) {
                Player.next();
            } else if (e.key === 'ArrowLeft' && e.altKey) {
                Player.prev();
            } else if (e.key === 'Escape') {
                closePlayerView();
                toggleDrawer(false);
            }
        });

        updateUI();
        if (Player.current) renderLyrics(Player.current);
    }

    window.UI = {
        init, icon, esc, highlight, toast, cards, bindCards, trackRows, bindTracks,
        toggleFav, openPlayerView, closePlayerView, toggleDrawer,
        renderQueue, updateUI, updateTime, syncFavIcon,
    };
})();
