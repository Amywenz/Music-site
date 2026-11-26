/**
 * 版权说明页：CC BY 3.0 要求署名，这里把每首曲子的原始标题、
 * 作者、许可证和来源链接列清楚。
 */
(function () {
    'use strict';

    const LIB = window.LIBRARY;
    const UI = window.UI;

    window.Views = window.Views || {};

    window.Views.credits = function (el) {
        const credits = LIB.credits || [];

        el.innerHTML = `
            <header class="page-hero">
                <div class="ph-body">
                    <div class="ph-kicker">授权与署名</div>
                    <h1 class="ph-title">版权说明</h1>
                    <p class="ph-desc">
                        站内曲库来自 ccMixter，全部以
                        <a class="link" href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY</a>
                        授权发布（含 3.0 与 2.5 两个版本），可自由复制、传播与改编，但必须署名原作者。
                        列表中为了排版使用了缩短的曲名，完整署名见下表。
                    </p>
                </div>
            </header>

            <section class="section">
                <div class="section-head">
                    <div>
                        <h2 class="section-title">曲目署名<span class="count-num">${credits.length} 首</span></h2>
                        <p class="section-sub">点作者名可访问其在 ccMixter 的原页面</p>
                    </div>
                </div>

                ${credits.length ? `
                <div class="credit-table">
                    <div class="credit-row head">
                        <span>站内曲名</span><span>原始标题</span><span>作者</span><span>许可证</span>
                    </div>
                    ${credits.map(c => `
                        <div class="credit-row">
                            <span class="c-used">${UI.esc(c.used)}</span>
                            <span class="c-orig">${UI.esc(c.original)}</span>
                            <span>${c.source
                                ? `<a class="link" href="${c.source}" target="_blank" rel="noopener">${UI.esc(c.artist)}</a>`
                                : UI.esc(c.artist)}</span>
                            <span>${c.licenseUrl
                                ? `<a class="link" href="${c.licenseUrl}" target="_blank" rel="noopener">${UI.esc(c.license)}</a>`
                                : UI.esc(c.license)}</span>
                        </div>
                    `).join('')}
                </div>` : `
                <div class="empty"><div class="em-ico">📄</div>
                    <div class="em-title">当前使用的是演示曲库</div>
                    <div class="em-desc">运行 tools/build_catalog.py 后这里会列出真实曲目的署名</div>
                </div>`}
            </section>

            <section class="section">
                <div class="section-head"><div><h2 class="section-title">其他说明</h2></div></div>
                <ul class="note-list">
                    <li>封面与头像为站点演示素材，仅用于本地学习。</li>
                    <li>歌单编排、榜单顺序、播放量数字为本站点自行组织，与原曲目热度无关。</li>
                    <li>本项目是纯前端作品，音频文件已下载到本地 <code>audio/library/</code>，不涉及在线抓取。</li>
                </ul>
            </section>
        `;
    };
})();
