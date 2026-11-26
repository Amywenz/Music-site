/**
 * 首页：焦点图 / 推荐歌单 / 排行榜 / 新歌速递 / 热门歌手
 */
(function () {
    'use strict';

    const LIB = window.LIBRARY;
    const UI = window.UI;

    // 焦点图取前三个歌单，新歌速递取曲库末尾六首（跟随曲库自动变化）
    const FEATURED = LIB.playlists.slice(0, 3).map(p => p.id);
    const NEW_SONGS = LIB.tracks.slice(-6).reverse().map(t => t.id);

    // 焦点图运营海报（横版），与上面三个歌单一一对应
    const BANNERS = [
        'assets/banners/hero1.jpg',
        'assets/banners/hero2.jpg',
        'assets/banners/hero3.jpg'
    ];

    function heroHTML() {
        return `
        <section class="hero" id="hero">
            ${FEATURED.map((id, i) => {
                const p = LIB.getPlaylist(id);
                const bg = BANNERS[i % BANNERS.length];
                return `
                <div class="hero-slide ${i === 0 ? 'active' : ''}" data-i="${i}">
                    <span class="hero-blur" style="background-image:url('${bg}')"></span>
                    <img class="hero-bg" src="${bg}" alt="${UI.esc(p.title)}">
                    <span class="hero-mask"></span>
                    <button class="hero-hit" data-hero-play="${p.id}" aria-label="播放歌单 ${UI.esc(p.title)}"></button>
                    <div class="hero-body">
                        <span class="hero-eyebrow">编辑精选 · 歌单</span>
                        <h2 class="hero-title">${UI.esc(p.title)}</h2>
                        <div class="hero-actions">
                            <button class="btn btn-primary" data-hero-play="${p.id}">${UI.icon('play', 15)} 立即播放</button>
                            <a class="btn btn-ghost" href="#/playlist/${p.id}">查看歌单</a>
                        </div>
                    </div>
                </div>`;
            }).join('')}
            <div class="hero-dots">
                ${FEATURED.map((_, i) => `<span class="hero-dot ${i === 0 ? 'active' : ''}" data-dot="${i}"></span>`).join('')}
            </div>
        </section>`;
    }

    function chartCardHTML(chart) {
        const tracks = LIB.tracksByIds(chart.trackIds).slice(0, 5);
        return `
        <div class="chart-card" data-chart="${chart.id}">
            <div class="chart-head">
                <img src="${chart.cover}" alt="">
                <div>
                    <div class="chart-title">${UI.esc(chart.title)}</div>
                    <div class="chart-desc">${UI.esc(chart.update)} · ${chart.trackIds.length} 首</div>
                </div>
            </div>
            ${tracks.map((t, i) => `
                <div class="chart-item" data-chart-track="${chart.id}" data-i="${i}">
                    <span class="rank ${i < 3 ? 'top' : ''}">${i + 1}</span>
                    <span class="tname">${UI.esc(t.title)}</span>
                    <span class="tartist">${UI.esc(LIB.getArtist(t.artistId).name)}</span>
                </div>
            `).join('')}
        </div>`;
    }

    function render(el) {
        el.innerHTML = `
            ${heroHTML()}

            <section class="section">
                <div class="section-head">
                    <div>
                        <h2 class="section-title">推荐歌单</h2>
                        <p class="section-sub">按场景挑好的，直接点播放</p>
                    </div>
                    <span class="section-sub">共 ${LIB.playlists.length} 个</span>
                </div>
                <div id="pl-cards">
                    ${UI.cards(LIB.playlists.map(p => ({
                        href: `#/playlist/${p.id}`,
                        cover: p.cover,
                        title: p.title,
                        sub: `${LIB.formatCount(p.plays)} 次播放 · ${p.trackIds.length} 首`,
                        play: p.id,
                    })))}
                </div>
            </section>

            <section class="section">
                <div class="section-head">
                    <div>
                        <h2 class="section-title">排行榜</h2>
                        <p class="section-sub">每小时更新的播放热度</p>
                    </div>
                    <a class="section-more" href="#/chart/c1">查看全部 →</a>
                </div>
                <div class="chart-grid">${LIB.charts.map(chartCardHTML).join('')}</div>
            </section>

            <section class="section">
                <div class="section-head">
                    <div>
                        <h2 class="section-title">新歌速递</h2>
                        <p class="section-sub">最近上架的作品，先听为快</p>
                    </div>
                </div>
                <div id="new-songs"></div>
            </section>

            <section class="section">
                <div class="section-head">
                    <div>
                        <h2 class="section-title">热门歌手</h2>
                        <p class="section-sub">点开听听他们的全部作品</p>
                    </div>
                    <a class="section-more" href="#/artists">全部歌手 →</a>
                </div>
                <div class="artist-strip">
                    ${LIB.artists.map(a => `
                        <a class="artist-chip" href="#/artist/${a.id}">
                            <img src="${a.avatar}" alt="${UI.esc(a.name)}" loading="lazy" style="object-position:${a.avatarPos || '50% 50%'}">
                            <div class="aname">${UI.esc(a.name)}</div>
                            <div class="atag">${UI.esc(a.tags.join(' / '))}</div>
                        </a>
                    `).join('')}
                </div>
            </section>
        `;

        // 歌单卡片
        UI.bindCards(el.querySelector('#pl-cards'));

        // 新歌列表
        const newTracks = LIB.tracksByIds(NEW_SONGS);
        const listEl = el.querySelector('#new-songs');
        listEl.innerHTML = UI.trackRows(newTracks, { showAlbum: true });
        UI.bindTracks(listEl, newTracks);

        // 排行榜交互
        el.querySelectorAll('.chart-card').forEach(card => {
            card.addEventListener('click', e => {
                const item = e.target.closest('.chart-item');
                const chart = LIB.getChart(card.dataset.chart);
                if (!chart) return;
                const tracks = LIB.tracksByIds(chart.trackIds);
                if (item) {
                    window.Player.playQueue(tracks, Number(item.dataset.i));
                } else {
                    location.hash = `#/chart/${chart.id}`;
                }
            });
        });

        // 焦点图
        const hero = el.querySelector('#hero');
        const slides = Array.from(hero.querySelectorAll('.hero-slide'));
        const dots = Array.from(hero.querySelectorAll('.hero-dot'));
        let idx = 0;
        let timer = null;

        function show(i) {
            idx = (i + slides.length) % slides.length;
            slides.forEach((s, k) => s.classList.toggle('active', k === idx));
            dots.forEach((d, k) => d.classList.toggle('active', k === idx));
        }

        function startAuto() {
            stopAuto();
            timer = setInterval(() => show(idx + 1), 6000);
        }

        function stopAuto() {
            if (timer) clearInterval(timer);
            timer = null;
        }

        dots.forEach(d => d.addEventListener('click', () => {
            show(Number(d.dataset.dot));
            startAuto();
        }));

        hero.addEventListener('mouseenter', stopAuto);
        hero.addEventListener('mouseleave', startAuto);

        hero.addEventListener('click', e => {
            const btn = e.target.closest('[data-hero-play]');
            if (!btn) return;
            const pl = LIB.getPlaylist(btn.dataset.heroPlay);
            if (pl) window.Player.playQueue(LIB.tracksByIds(pl.trackIds), 0);
        });

        startAuto();
        window.Router.onLeave(stopAuto);
    }

    window.Views = window.Views || {};
    window.Views.home = render;
})();
