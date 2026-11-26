/**
 * 歌单 / 专辑 / 排行榜 详情页（共用一套列表布局）
 */
(function () {
    'use strict';

    const LIB = window.LIBRARY;
    const UI = window.UI;

    function renderCollection(el, opt) {
        const tracks = opt.tracks;
        const favId = opt.favPlaylistId;
        const isFav = favId ? window.Store.isPlaylistFavorite(favId) : false;

        el.innerHTML = `
            <header class="page-hero ${opt.round ? 'round' : ''}">
                <img class="ph-cover" src="${opt.cover}" alt="">
                <div class="ph-body">
                    <div class="ph-kicker">${opt.kicker}</div>
                    <h1 class="ph-title">${UI.esc(opt.title)}</h1>
                    <div class="ph-meta">${opt.metaHTML}</div>
                    ${opt.desc ? `<p class="ph-desc" data-role="desc">${UI.esc(opt.desc)}</p>` : ''}
                    <div class="ph-actions">
                        <button class="btn btn-primary" data-act="play-all">${UI.icon('play', 15)} 播放全部</button>
                        <button class="btn btn-ghost" data-act="shuffle">随机播放</button>
                        ${favId ? `<button class="btn btn-ghost ${isFav ? 'is-on' : ''}" data-act="fav-pl">
                            ${isFav ? UI.icon('heartFill', 15) : UI.icon('heart', 15)}
                            <span>${isFav ? '已收藏' : '收藏歌单'}</span>
                        </button>` : ''}
                    </div>
                </div>
            </header>

            <section class="section" id="list-wrap"></section>

            ${opt.moreHTML || ''}
        `;

        const wrap = el.querySelector('#list-wrap');
        if (!tracks.length) {
            wrap.innerHTML = `<div class="empty"><div class="em-ico">🎧</div>
                <div class="em-title">这里还没有歌曲</div>
                <div class="em-desc">换一个歌单看看吧</div></div>`;
            return;
        }

        wrap.innerHTML = UI.trackRows(tracks);
        UI.bindTracks(wrap, tracks);

        el.querySelector('[data-act="play-all"]').addEventListener('click', () => {
            window.Player.playQueue(tracks, 0);
            UI.toast('开始播放 ' + opt.title);
        });

        el.querySelector('[data-act="shuffle"]').addEventListener('click', () => {
            const pool = tracks.slice();
            for (let i = pool.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [pool[i], pool[j]] = [pool[j], pool[i]];
            }
            window.Player.playQueue(pool, 0);
            UI.toast('随机播放 ' + opt.title);
        });

        const favBtn = el.querySelector('[data-act="fav-pl"]');
        if (favBtn && favId) {
            favBtn.addEventListener('click', () => {
                const added = window.Store.togglePlaylistFavorite(favId);
                favBtn.classList.toggle('is-on', added);
                favBtn.innerHTML = `${added ? UI.icon('heartFill', 15) : UI.icon('heart', 15)}
                    <span>${added ? '已收藏' : '收藏歌单'}</span>`;
                UI.toast(added ? '已收藏歌单' : '已取消收藏');
            });
        }

        const descEl = el.querySelector('[data-role="desc"]');
        if (descEl && opt.desc && opt.desc.length > 62) {
            descEl.style.cursor = 'pointer';
            descEl.addEventListener('click', () => descEl.classList.toggle('expanded'));
        }

        UI.bindCards(el.querySelector('#more-cards'));
    }

    /* ---------------- 歌单 ---------------- */
    window.Views = window.Views || {};

    window.Views.playlist = function (el, ctx) {
        const pl = LIB.getPlaylist(ctx.id) || LIB.playlists[0];
        const tracks = LIB.tracksByIds(pl.trackIds);
        const totalSec = tracks.reduce((s, t) => s + t.duration, 0);

        const others = LIB.playlists.filter(p => p.id !== pl.id).slice(0, 4);

        renderCollection(el, {
            kicker: '歌单',
            cover: pl.cover,
            title: pl.title,
            desc: pl.desc,
            tracks,
            favPlaylistId: pl.id,
            metaHTML: `
                <span class="tag">${UI.esc(pl.creator)}</span>
                <span>${tracks.length} 首</span><span class="dot"></span>
                <span>${LIB.formatCount(pl.plays)} 次播放</span><span class="dot"></span>
                <span>约 ${Math.round(totalSec / 60)} 分钟</span>
                ${pl.tags.map(t => `<span class="tag">${UI.esc(t)}</span>`).join('')}
            `,
            moreHTML: `
                <section class="section">
                    <div class="section-head">
                        <div><h2 class="section-title">其他歌单</h2></div>
                    </div>
                    <div id="more-cards">
                        ${UI.cards(others.map(p => ({
                            href: `#/playlist/${p.id}`,
                            cover: p.cover,
                            title: p.title,
                            sub: `${p.trackIds.length} 首 · ${LIB.formatCount(p.plays)} 次播放`,
                            play: p.id,
                        })))}
                    </div>
                </section>`,
        });
    };

    /* ---------------- 专辑 ---------------- */
    window.Views.album = function (el, ctx) {
        const album = LIB.getAlbum(ctx.id) || LIB.albums[0];
        const artist = LIB.getArtist(album.artistId);
        const tracks = LIB.albumTracks(album.id);

        const others = LIB.albums.filter(a => a.id !== album.id).slice(0, 4);

        renderCollection(el, {
            kicker: '专辑',
            cover: album.cover,
            title: album.title,
            desc: album.desc,
            tracks,
            metaHTML: `
                <a class="tag" href="#/artist/${artist.id}">${UI.esc(artist.name)}</a>
                <span>${album.year}</span><span class="dot"></span>
                <span>${tracks.length} 首</span><span class="dot"></span>
                <span>${UI.esc(album.genre)}</span>
            `,
            moreHTML: `
                <section class="section">
                    <div class="section-head"><div><h2 class="section-title">更多专辑</h2></div></div>
                    <div id="more-cards">
                        ${UI.cards(others.map(a => ({
                            href: `#/album/${a.id}`,
                            cover: a.cover,
                            title: a.title,
                            sub: `${LIB.getArtist(a.artistId).name} · ${a.year}`,
                        })))}
                    </div>
                </section>`,
        });
    };

    /* ---------------- 排行榜 ---------------- */
    window.Views.chart = function (el, ctx) {
        const chart = LIB.getChart(ctx.id) || LIB.charts[0];
        const tracks = LIB.tracksByIds(chart.trackIds);

        renderCollection(el, {
            kicker: '排行榜',
            cover: chart.cover,
            title: chart.title,
            desc: chart.desc,
            tracks,
            metaHTML: `
                <span class="tag">${UI.esc(chart.update)}</span>
                <span>${tracks.length} 首</span>
            `,
            moreHTML: `
                <section class="section">
                    <div class="section-head"><div><h2 class="section-title">其他榜单</h2></div></div>
                    <div id="more-cards">
                        ${UI.cards(LIB.charts.filter(c => c.id !== chart.id).map(c => ({
                            href: `#/chart/${c.id}`,
                            cover: c.cover,
                            title: c.title,
                            sub: c.desc,
                        })))}
                    </div>
                </section>`,
        });
    };
})();
