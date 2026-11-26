/**
 * 本地状态存储：收藏、最近播放、搜索历史、播放器偏好
 * 统一走 localStorage，读写做了容错，隐私模式 / 存储禁用时也不会崩
 */
(function () {
    'use strict';

    const KEY = 'musicapp.v1';
    const MAX_RECENT = 100;
    const MAX_HISTORY = 12;

    const defaults = {
        favorites: [],
        favoritePlaylists: [],
        recent: [],
        searchHistory: [],
        volume: 0.7,
        muted: false,
        mode: 'order',
        queue: [],
        index: -1,
        position: 0,
        trackId: null,
    };

    let data = Object.assign({}, defaults);
    let saveTimer = null;

    function load() {
        try {
            const raw = localStorage.getItem(KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                data = Object.assign({}, defaults, parsed);
                if (!Array.isArray(data.favorites)) data.favorites = [];
                if (!Array.isArray(data.recent)) data.recent = [];
                if (!Array.isArray(data.queue)) data.queue = [];
            }
        } catch (e) {
            console.warn('[store] 读取本地数据失败，使用默认值', e);
            data = Object.assign({}, defaults);
        }
        return data;
    }

    function flush() {
        saveTimer = null;
        try {
            localStorage.setItem(KEY, JSON.stringify(data));
        } catch (e) {
            console.warn('[store] 写入本地数据失败', e);
        }
    }

    function save(immediate) {
        if (immediate) {
            if (saveTimer) clearTimeout(saveTimer);
            flush();
            return;
        }
        if (saveTimer) return;
        saveTimer = setTimeout(flush, 400);
    }

    const Store = {
        load,
        save,
        get data() { return data; },

        get(key, fallback) {
            return data[key] === undefined ? fallback : data[key];
        },

        set(key, value) {
            data[key] = value;
            save();
        },

        /* ---------- 收藏歌曲 ---------- */
        isFavorite(trackId) {
            return data.favorites.indexOf(trackId) > -1;
        },

        toggleFavorite(trackId) {
            const i = data.favorites.indexOf(trackId);
            if (i > -1) data.favorites.splice(i, 1);
            else data.favorites.unshift(trackId);
            save();
            return i === -1; // true 表示刚刚收藏
        },

        favoriteTracks() {
            return data.favorites.map(id => window.LIBRARY.getTrack(id)).filter(Boolean);
        },

        /* ---------- 收藏歌单 ---------- */
        isPlaylistFavorite(id) {
            return data.favoritePlaylists.indexOf(id) > -1;
        },

        togglePlaylistFavorite(id) {
            const i = data.favoritePlaylists.indexOf(id);
            if (i > -1) data.favoritePlaylists.splice(i, 1);
            else data.favoritePlaylists.unshift(id);
            save();
            return i === -1;
        },

        favoritePlaylists() {
            return data.favoritePlaylists
                .map(id => window.LIBRARY.getPlaylist(id))
                .filter(Boolean);
        },

        /* ---------- 最近播放 ---------- */
        addRecent(trackId) {
            data.recent = [trackId].concat(data.recent.filter(id => id !== trackId)).slice(0, MAX_RECENT);
            save();
        },

        recentTracks() {
            return data.recent.map(id => window.LIBRARY.getTrack(id)).filter(Boolean);
        },

        clearRecent() {
            data.recent = [];
            save(true);
        },

        /* ---------- 搜索历史 ---------- */
        addSearch(keyword) {
            const kw = String(keyword || '').trim();
            if (!kw) return;
            data.searchHistory = [kw]
                .concat(data.searchHistory.filter(item => item !== kw))
                .slice(0, MAX_HISTORY);
            save();
        },

        clearSearchHistory() {
            data.searchHistory = [];
            save(true);
        },
    };

    window.Store = Store;
})();
