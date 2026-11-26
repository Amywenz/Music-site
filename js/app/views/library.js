/**
 * 我的音乐：我喜欢的音乐 / 最近播放 / 收藏的歌单
 */
(function () {
    'use strict';

    const LIB = window.LIBRARY;
    const UI = window.UI;

    const TABS = [
        { key: 'favorites', label: '我喜欢的音乐', title: '我喜欢的音乐', cover: 'assets/covers/fav.svg' },
        { key: 'recent', label: '最近播放', title: '最近播放', cover: 'assets/covers/p4.svg' },
        { key: 'playlists', label: '收藏的歌单', title: '收藏的歌单', cover: 'assets/covers/p3.svg' },
    ];

    let favListener = null;

    function emptyHTML(iconChar, title, desc, action) {
        return `<div class="empty">
            <div class="em-ico">${iconChar}</div>
            <div class="em-title">${title}</div>
            <div class="em-desc">${desc}</div>
            ${action ? `<div style="margin-top:18px">${action}</div>` : ''}
        </div>`;
    }

    function render(el, ctx) {
        const tab = TABS.some(t => t.key === ctx.query.tab) ? ctx.query.tab : 'favorites';
        const meta = TABS.find(t => t.key === tab);

        const favorites = window.Store.favoriteTracks();
        const recent = window.Store.recentTracks();
        const playlists = window.Store.favoritePlaylists();

        const count = tab === 'favorites' ? favorites.length : tab === 'recent' ? recent.length : playlists.length;

        el.innerHTML = `
            <header class="page-hero">
                <img class="ph-cover" src="${meta.cover}" alt="">
                <div class="ph-body">
                    <div class="ph-kicker">我的音乐</div>
                    <h1 class="ph-title">${meta.title}</h1>
                    <div class="ph-meta">
                        <span>${count} ${tab === 'playlists' ? '个歌单' : '首歌曲'}</span>
                        ${tab === 'recent' && count ? '<span class="dot"></span><span>记录最近 100 首</span>' : ''}
                    </div>
                    <div class="ph-actions">
                        ${count && tab !== 'playlists'
                            ? `<button class="btn btn-primary" data-act="play-all">${UI.icon('play', 15)} 播放全部</button>`
                            : ''}
                        ${tab === 'recent' && count
                            ? '<button class="btn btn-ghost" data-act="clear-recent">清空记录</button>' : ''}
                    </div>
                </div>
            </header>

            <div class="tabs">
                ${TABS.map(t => `<a class="tab ${t.key === tab ? 'active' : ''}"
                    href="#/library?tab=${t.key}">${t.label}</a>`).join('')}
            </div>

            <div id="lib-body"></div>
        `;

        const body = el.querySelector('#lib-body');

        if (tab === 'favorites') {
            if (!favorites.length) {
                body.innerHTML = emptyHTML('♡', '还没有收藏的歌曲',
                    '在歌曲右侧点一下心形，就会出现在这里',
                    '<a class="btn btn-primary" href="#/">去发现音乐</a>');
            } else {
                body.innerHTML = `<div class="section" style="margin-top:18px">${UI.trackRows(favorites)}</div>`;
                UI.bindTracks(body, favorites);
            }
        } else if (tab === 'recent') {
            if (!recent.length) {
                body.innerHTML = emptyHTML('🕘', '还没有播放记录',
                    '随便听一首，这里就会记下来',
                    '<a class="btn btn-primary" href="#/">去发现音乐</a>');
            } else {
                body.innerHTML = `<div class="section" style="margin-top:18px">${UI.trackRows(recent)}</div>`;
                UI.bindTracks(body, recent);
            }
        } else {
            if (!playlists.length) {
                body.innerHTML = emptyHTML('♪', '还没有收藏歌单',
                    '打开任意歌单，点「收藏歌单」就会出现在这里',
                    '<a class="btn btn-primary" href="#/">逛逛歌单</a>');
            } else {
                body.innerHTML = `<div class="section" style="margin-top:22px">
                    ${UI.cards(playlists.map(p => ({
                        href: `#/playlist/${p.id}`,
                        cover: p.cover,
                        title: p.title,
                        sub: `${p.trackIds.length} 首 · ${LIB.formatCount(p.plays)} 次播放`,
                        play: p.id,
                    })))}
                </div>`;
                UI.bindCards(body);
            }
        }

        const playAll = el.querySelector('[data-act="play-all"]');
        if (playAll) {
            playAll.addEventListener('click', () => {
                const list = tab === 'favorites' ? favorites : recent;
                if (!list.length) return;
                window.Player.playQueue(list, 0);
                UI.toast('开始播放' + meta.title);
            });
        }

        const clearRecent = el.querySelector('[data-act="clear-recent"]');
        if (clearRecent) {
            clearRecent.addEventListener('click', () => {
                window.Store.clearRecent();
                UI.toast('已清空播放记录');
                window.Router.resolve(true);
            });
        }

        // 在本页取消收藏时，实时更新列表
        if (favListener) document.removeEventListener('favchange', favListener);
        favListener = e => {
            if (tab === 'favorites' && e.detail && !e.detail.added) {
                render(el, ctx);
            }
        };
        document.addEventListener('favchange', favListener);
        window.Router.onLeave(() => {
            if (favListener) document.removeEventListener('favchange', favListener);
        });
    }

    window.Views = window.Views || {};
    window.Views.library = render;
})();
