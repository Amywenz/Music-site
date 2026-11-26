/**
 * 应用启动
 */
(function () {
    'use strict';

    function boot() {
        // 1. 读取本地状态（收藏、队列、音量等）
        window.Store.load();

        // 2. 渲染应用外壳（侧边栏 / 顶栏 / 播放器）
        window.UI.init();

        // 3. 初始化播放器（会恢复上次的队列与进度，但不会自动播放）
        window.Player.init();

        // 4. 注册路由
        const V = window.Views;
        const R = window.Router;
        R.add('home', V.home);
        R.add('search', V.search);
        R.add('playlist', V.playlist);
        R.add('album', V.album);
        R.add('chart', V.chart);
        R.add('artist', V.artist);
        R.add('artists', V.artists);
        R.add('library', V.library);
        R.add('credits', V.credits);

        // 5. 启动路由
        R.start();

        // 全局兜底：未捕获异常提示，避免白屏
        window.addEventListener('error', e => {
            console.error('[app] 未捕获错误', e.error || e.message);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
