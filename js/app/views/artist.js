/**
 * 歌手页 / 歌手列表
 */
(function () {
    'use strict';

    const LIB = window.LIBRARY;
    const UI = window.UI;

    window.Views = window.Views || {};

    window.Views.artist = function (el, ctx) {
        const artist = LIB.getArtist(ctx.id) || LIB.artists[0];
        const tracks = LIB.artistTracks(artist.id);
        const top = tracks.slice(0, 6);
        const albums = LIB.artistAlbums(artist.id);

        el.innerHTML = `
            <header class="page-hero round">
                <img class="ph-cover" src="${artist.avatar}" alt="${UI.esc(artist.name)}" style="object-position:${artist.avatarPos || '50% 50%'}">
                <div class="ph-body">
                    <div class="ph-kicker">歌手</div>
                    <h1 class="ph-title">${UI.esc(artist.name)}</h1>
                    <div class="ph-meta">
                        ${artist.tags.map(t => `<span class="tag">${UI.esc(t)}</span>`).join('')}
                        <span>${UI.esc(artist.region)}</span><span class="dot"></span>
                        ${artist.followers ? `<span>${LIB.formatCount(artist.followers)} 粉丝</span><span class="dot"></span>` : ''}
                        <span>${tracks.length} 首作品</span>
                    </div>
                    <p class="ph-desc">${UI.esc(artist.bio)}</p>
                    <div class="ph-actions">
                        <button class="btn btn-primary" data-act="play-all">${UI.icon('play', 15)} 播放全部</button>
                        <button class="btn btn-ghost" data-act="shuffle">随机播放</button>
                    </div>
                </div>
            </header>

            <section class="section">
                <div class="section-head">
                    <div><h2 class="section-title">热门歌曲</h2></div>
                    <span class="section-sub">按播放量排序</span>
                </div>
                <div id="artist-tracks"></div>
            </section>

            ${albums.length ? `
            <section class="section">
                <div class="section-head"><div><h2 class="section-title">专辑</h2></div></div>
                <div id="artist-albums">
                    ${UI.cards(albums.map(a => ({
                        href: `#/album/${a.id}`,
                        cover: a.cover,
                        title: a.title,
                        sub: `${a.year} · ${LIB.albumTracks(a.id).length} 首`,
                    })))}
                </div>
            </section>` : ''}
        `;

        const listEl = el.querySelector('#artist-tracks');
        listEl.innerHTML = UI.trackRows(tracks);
        UI.bindTracks(listEl, tracks);

        UI.bindCards(el.querySelector('#artist-albums'));

        el.querySelector('[data-act="play-all"]').addEventListener('click', () => {
            window.Player.playQueue(tracks, 0);
            UI.toast('开始播放 ' + artist.name);
        });

        el.querySelector('[data-act="shuffle"]').addEventListener('click', () => {
            const pool = tracks.slice();
            for (let i = pool.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [pool[i], pool[j]] = [pool[j], pool[i]];
            }
            window.Player.playQueue(pool, 0);
            UI.toast('随机播放 ' + artist.name);
        });
    };

    window.Views.artists = function (el) {
        el.innerHTML = `
            <header class="page-hero" style="border:none">
                <div class="ph-body">
                    <div class="ph-kicker">歌手</div>
                    <h1 class="ph-title">全部歌手</h1>
                    <div class="ph-meta"><span>${LIB.artists.length} 位音乐人</span></div>
                </div>
            </header>
            <section class="section" style="margin-top:8px">
                <div class="grid-cards">
                    ${LIB.artists.map(a => `
                        <div class="card" data-href="#/artist/${a.id}">
                            <div class="card-cover" style="border-radius:50%">
                                <img src="${a.avatar}" alt="${UI.esc(a.name)}" loading="lazy" style="object-position:${a.avatarPos || '50% 50%'}">
                            </div>
                            <div class="card-title" style="text-align:center">${UI.esc(a.name)}</div>
                            <div class="card-sub" style="text-align:center">${UI.esc(a.tags.join(' / '))}</div>
                        </div>
                    `).join('')}
                </div>
            </section>
        `;

        el.querySelectorAll('.card').forEach(card => {
            card.addEventListener('click', () => { location.hash = card.dataset.href; });
        });
    };
})();
