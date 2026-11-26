/**
 * 极简哈希路由
 * 路由格式：#/name/id?query
 */
(function () {
    'use strict';

    const routes = {};
    let cleanups = [];
    let currentKey = '';

    function onLeave(fn) {
        if (typeof fn === 'function') cleanups.push(fn);
    }

    function runCleanups() {
        cleanups.forEach(fn => {
            try {
                fn();
            } catch (e) {
                console.warn('[router] 清理回调出错', e);
            }
        });
        cleanups = [];
    }

    function parse(hash) {
        const raw = String(hash || location.hash || '#/').replace(/^#\/?/, '');
        const qi = raw.indexOf('?');
        const pathPart = qi > -1 ? raw.slice(0, qi) : raw;
        const queryPart = qi > -1 ? raw.slice(qi + 1) : '';
        const segs = pathPart.split('/').filter(Boolean).map(s => {
            try {
                return decodeURIComponent(s);
            } catch (e) {
                return s;
            }
        });
        const query = {};
        new URLSearchParams(queryPart).forEach((v, k) => { query[k] = v; });
        return { name: segs[0] || 'home', id: segs[1] || '', query };
    }

    function setActiveNav(name, query) {
        const sideKey = name === 'library'
            ? (query.tab || 'favorites')
            : name;

        document.querySelectorAll('.side-link[data-nav]').forEach(a => {
            const nav = a.dataset.nav;
            const on = nav === sideKey ||
                (name === 'chart' && nav === 'chart') ||
                (name === 'artists' && nav === 'artists');
            a.classList.toggle('active', on);
        });

        // 移动端底部栏：发现 / 搜索 / 我的
        document.querySelectorAll('.tabbar a[data-nav]').forEach(a => {
            const nav = a.dataset.nav;
            const on = (name === 'home' && nav === 'home') ||
                (name === 'search' && nav === 'search') ||
                (name === 'library' && nav === 'favorites');
            a.classList.toggle('active', on);
        });
    }

    function resolve(force) {
        const { name, id, query } = parse(location.hash);
        const key = name + '|' + id + '|' + JSON.stringify(query);
        if (key === currentKey && !force) return;

        const view = routes[name] || routes.home;
        const el = document.getElementById('page');
        if (!el) return;

        runCleanups();
        currentKey = key;
        el.innerHTML = '';
        try {
            view(el, { id, query, name });
        } catch (e) {
            console.error('[router] 渲染页面出错', e);
            el.innerHTML = `<div class="empty"><div class="em-ico">⚠️</div>
                <div class="em-title">页面加载失败</div>
                <div class="em-desc">${String(e.message || e)}</div></div>`;
        }

        setActiveNav(name, query);
        window.scrollTo({ top: 0, behavior: 'auto' });

        // 同步顶栏搜索框（搜索页回填关键词）
        const input = document.getElementById('global-search');
        if (input) {
            const kw = name === 'search' ? (query.q || '') : '';
            if (document.activeElement !== input) input.value = kw;
            const box = document.getElementById('searchbox');
            if (box) box.classList.toggle('has-value', !!kw);
        }
    }

    function go(hash) {
        if (location.hash === hash) {
            resolve();
            return;
        }
        location.hash = hash;
    }

    function add(name, handler) {
        routes[name] = handler;
    }

    function start() {
        window.addEventListener('hashchange', () => resolve());
        resolve();
    }

    window.Router = { add, go, resolve, start, onLeave, parse };
})();
