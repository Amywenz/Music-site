/**
 * 搜索结果页
 */
(function () {
    'use strict';

    const LIB = window.LIBRARY;
    const UI = window.UI;

    const HOT = ['晚风来信', 'Neon Rain', '青灰', '摇滚', '林晚', '深夜电台'];

    function matchTracks(kw) {
        return LIB.tracks.filter(t => {
            const artist = LIB.getArtist(t.artistId);
            const album = LIB.getAlbum(t.albumId);
            return [t.title, artist.name, album.title, t.genre]
                .join(' ').toLowerCase().includes(kw);
        });
    }

    function emptyState() {
        const history = window.Store.get('searchHistory', []);
        return `
            <section class="section" style="margin-top:18px">
                <div class="section-head">
                    <div>
                        <h2 class="section-title">搜索</h2>
                        <p class="section-sub">搜歌曲、歌手、专辑或歌单，也可以直接点下面的推荐</p>
                    </div>
                </div>
                ${history.length ? `
                <div style="display:flex;align-items:center;justify-content:space-between;margin:18px 0 10px">
                    <div class="section-sub" style="margin:0">搜索历史</div>
                    <button class="section-more" data-act="clear-history">清空</button>
                </div>
                <div class="chips">
                    ${history.map(h => `<a class="chip" href="#/search?q=${encodeURIComponent(h)}">${UI.esc(h)}</a>`).join('')}
                </div>` : ''}
                <div class="section-sub" style="margin:26px 0 10px">热门搜索</div>
                <div class="chips">
                    ${HOT.map(h => `<a class="chip" href="#/search?q=${encodeURIComponent(h)}">${UI.esc(h)}</a>`).join('')}
                </div>
            </section>`;
    }

    function render(el, ctx) {
        const keyword = (ctx.query.q || '').trim();

        if (!keyword) {
            el.innerHTML = emptyState();
            const btn = el.querySelector('[data-act="clear-history"]');
            if (btn) {
                btn.addEventListener('click', () => {
                    window.Store.clearSearchHistory();
                    window.Router.resolve(true);
                });
            }
            return;
        }

        const kw = keyword.toLowerCase();
        const tracks = matchTracks(kw);
        const artists = LIB.artists.filter(a => (a.name + a.tags.join('')).toLowerCase().includes(kw));
        const playlists = LIB.playlists.filter(p => (p.title + p.tags.join('') + p.desc).toLowerCase().includes(kw));
        const albums = LIB.albums.filter(a => (a.title + LIB.getArtist(a.artistId).name).toLowerCase().includes(kw));

        const total = tracks.length + artists.length + playlists.length + albums.length;

        el.innerHTML = `
            <header class="page-hero" style="border:none;padding-bottom:8px">
                <div class="ph-body">
                    <div class="ph-kicker">搜索结果</div>
                    <h1 class="ph-title">“${UI.esc(keyword)}”</h1>
                    <div class="ph-meta">共找到 ${total} 条结果</div>
                </div>
            </header>

            ${total === 0 ? `
                <div class="empty">
                    <div class="em-ico">🔍</div>
                    <div class="em-title">没有找到「${UI.esc(keyword)}」相关内容</div>
                    <div class="em-desc">换个关键词试试，或者从推荐歌单开始逛</div>
                    <div style="margin-top:18px"><a class="btn btn-primary" href="#/">去发现音乐</a></div>
                </div>` : ''}

            ${tracks.length ? `
            <section class="section">
                <div class="section-head">
                    <div>
                        <h2 class="section-title">单曲<span class="count-num">${tracks.length} 首</span></h2>
                    </div>
                    <button class="btn btn-primary btn-sm" data-act="play-all">${UI.icon('play', 13)} 播放全部</button>
                </div>
                <div id="search-tracks"></div>
            </section>` : ''}

            ${artists.length ? `
            <section class="section">
                <div class="section-head"><h2 class="section-title">歌手</h2></div>
                <div class="artist-strip">
                    ${artists.map(a => `
                        <a class="artist-chip" href="#/artist/${a.id}">
                            <img src="${a.avatar}" alt="${UI.esc(a.name)}" style="object-position:${a.avatarPos || '50% 50%'}">
                            <div class="aname">${UI.highlight(a.name, keyword)}</div>
                            <div class="atag">${UI.esc(a.tags.join(' / '))}</div>
                        </a>`).join('')}
                </div>
            </section>` : ''}

            ${playlists.length ? `
            <section class="section">
                <div class="section-head"><h2 class="section-title">歌单</h2></div>
                <div id="search-playlists">
                    ${UI.cards(playlists.map(p => ({
                        href: `#/playlist/${p.id}`,
                        cover: p.cover,
                        title: p.title,
                        sub: `${p.trackIds.length} 首 · ${LIB.formatCount(p.plays)} 次播放`,
                        play: p.id,
                    })))}
                </div>
            </section>` : ''}

            ${albums.length ? `
            <section class="section">
                <div class="section-head"><h2 class="section-title">专辑</h2></div>
                <div id="search-albums">
                    ${UI.cards(albums.map(a => ({
                        href: `#/album/${a.id}`,
                        cover: a.cover,
                        title: a.title,
                        sub: `${LIB.getArtist(a.artistId).name} · ${a.year}`,
                    })))}
                </div>
            </section>` : ''}
        `;

        if (tracks.length) {
            const listEl = el.querySelector('#search-tracks');
            listEl.innerHTML = UI.trackRows(tracks);
            UI.bindTracks(listEl, tracks);
            const playAll = el.querySelector('[data-act="play-all"]');
            if (playAll) playAll.addEventListener('click', () => window.Player.playQueue(tracks, 0));
        }

        UI.bindCards(el.querySelector('#search-playlists'));
        UI.bindCards(el.querySelector('#search-albums'));
    }

    window.Views = window.Views || {};
    window.Views.search = render;
})();
