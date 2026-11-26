# 音乐发现 · Music Discover

一个可以直接使用的在线音乐网站（纯前端实现，无需后端）。深色界面 + 绿色主题，桌面端侧边栏、移动端底部标签栏，支持浏览、搜索、播放、歌词、收藏与播放队列。

> 曲库为 **ccMixter 上的真实作品**，全部以 CC BY 授权（3.0 / 2.5）发布，共 15 首、13 位创作者，音频已下载到本地 `audio/library/`。署名信息见站内「版权说明」页。

## 快速开始

```bash
# 方式一：使用项目自带的服务器（推荐，支持 Range，可拖动进度条）
python server.py            # 默认 8000 端口，被占用会自动往后找

# 方式二：双击 start-server.bat（Windows）
```

终端会打印实际使用的端口（例如 `http://localhost:8000/`），用浏览器打开即可。

> 为什么不用 `python -m http.server`？它不支持 HTTP Range，音频可以播放但**进度条拖不动**。`server.py` 补上了 206 Partial Content，端口被占用时还会自动换一个。

## 功能

**浏览**
- 首页：焦点图轮播（自动播放，悬停暂停）、推荐歌单、三大排行榜速览、新歌速递、热门歌手
- 歌单 / 专辑 / 排行榜详情：封面信息、标签、播放量、曲目表格、同类推荐
- 歌手页：简介、流派标签、作品数与全部歌曲、专辑
- 全部歌手列表、版权说明页

**搜索**
- 顶部搜索框实时联想（单曲 / 歌手 / 歌单，关键词高亮，↑↓ 选择，回车直达）
- 搜索结果页分区展示单曲、歌手、歌单、专辑，关键词高亮
- 搜索历史（本地保存，可清空）+ 热门搜索

**播放**
- 播放 / 暂停、上一首 / 下一首、进度拖拽、音量拖拽、静音
- 四种播放模式：顺序播放、列表循环、单曲循环、随机播放
- 播放队列抽屉：查看、切换、单项移除
- 全屏播放页：大封面、毛玻璃背景、**逐行歌词滚动高亮**（点击歌词可跳转）
- **无歌词时显示实时频谱**（Web Audio AnalyserNode，跟着音乐跳动）
- 迷你播放条：封面、歌名、进度、模式、队列、音量
- 系统媒体控制（Media Session API）：耳机按键 / 系统媒体面板可控
- 键盘快捷键：`空格` 播放暂停，`Esc` 收起播放页

**我的音乐**：我喜欢的音乐、最近播放（最多 100 首）、收藏的歌单

**持久化**：收藏、歌单收藏、最近播放、搜索历史、播放队列、进度、音量、播放模式全部存于 localStorage，刷新后自动恢复上次的队列与进度（保持暂停状态，不会突然出声）。

## 技术架构

纯静态 SPA，无构建步骤，浏览器直接运行：

```
index.html                 # 单页入口（应用外壳）
css/app.css                # 设计系统与全部组件样式
js/app/
├── catalog.js             # 真实曲库（15 首 / 13 位歌手 / 15 张单曲 / 6 歌单 / 3 榜单）
├── data.js                # 曲库索引与查询，把 catalog 与本地导入合并
├── imported.js            # 本地导入歌曲清单（由 tools/import_music.py 生成）
├── store.js               # localStorage 状态层（收藏、最近、历史、偏好）
├── player.js              # 播放器内核：队列、模式、进度、频谱、Media Session
├── ui.js                  # 应用外壳：侧边栏、顶栏搜索、迷你条、播放页、队列、提示条
├── router.js              # 哈希路由（#/playlist/p1 这类地址可直接访问）
├── main.js                # 启动装配
└── views/                 # 页面视图：home / search / list / artist / library / credits
assets/
├── banners/               # 首页焦点图海报（hero1~3.jpg，横版 1080×420）
├── imported/              # 封面与头像（jpg）
└── covers/                # 备用封面与占位图（SVG）
audio/library/             # 15 首真实曲目（mp3）+ manifest.json（来源、许可、时长）
audio/                     # 早期演示用的合成片段（catalog 缺失时的兜底）
tools/
├── fetch_cc_music.py      # 从 ccMixter 检索并下载 CC BY 曲目 → manifest.json
├── build_catalog.py       # manifest.json → js/app/catalog.js
└── import_music.py        # 本地歌曲 → js/app/imported.js
server.py                  # 支持 Range 的本地静态服务器
```

设计要点：

- **事件驱动**：`Player` 只负责音频与队列，通过 `trackchange / state / time / queue / error` 事件驱动 UI，视图与播放器完全解耦
- **数据与界面分离**：曲库全部来自 `catalog.js`，增删歌曲只改数据，不动视图代码
- **哈希路由**：切换页面不刷新，音乐不中断；地址可分享、可前进后退
- **单例播放器**：跨页面保持同一 `Audio` 实例，避免换页重播
- **零依赖**：没有框架和构建工具，图标为内联 SVG，封面与音频全部本地，断网也能完整运行

## 曲库是怎么来的

```bash
python tools/fetch_cc_music.py     # 从 ccMixter 拉取 CC BY 曲目，写入 audio/library/
python tools/build_catalog.py      # 生成 js/app/catalog.js
```

`fetch_cc_music.py` 会按标签检索、过滤掉 Noncommercial / Sampling 授权，只保留可商用的 **Attribution（CC BY）** 作品，下载 mp3 并记录原始标题、作者、许可证、来源页面、时长。`build_catalog.py` 再补上中文流派、封面、歌单编排与榜单顺序。

选曲口味覆盖摇滚、流行、电子、灵魂、民谣、器乐、氛围、古典，时长 2–5 分钟，都是完整编曲而非合成片段。

**为什么要下载到本地**：这些站点有防盗链，直接外链在浏览器里会 403；本地化之后也方便离线演示。

**需要署名**：CC BY 允许复制、传播、改编，但必须标注原作者。站内「版权说明」（侧边栏底部 / `#/credits`）逐首列出了原始标题、作者与许可证链接，这份 README 也在此致谢所有创作者。

## 导入自己的歌曲

不用改代码，两步就能把本地歌曲变成站内可播放的曲目：

1. 把音频文件放进 `audio/import/`，文件名建议写成 `歌手 - 歌名.mp3`
2. 运行 `python tools/import_music.py`，刷新页面

脚本会读取 mp3/flac 的 ID3 标签（标题、歌手、专辑、内嵌封面），读不到就按文件名解析，并自动生成一个「本地音乐」歌单放在首页第一位。支持 mp3 / m4a / flac / wav / ogg / aac，时长会从音频里读出来。

浏览器只能解码未加密的音频。QQ音乐、网易云等平台的会员下载如果带加密壳（`.qmc0` / `.qmcflac` / `.mflac` / `.ncm`），浏览器无法直接播放，需要先用官方允许的方式导出成普通 mp3/m4a。

## 手动添加单曲

1. 把音频放进 `audio/library/`（如 `audio/library/my-track.mp3`）
2. 在 `js/app/catalog.js` 的 `tracks` 中追加一条（或改 `tools/build_catalog.py` 后重新生成）：

```js
{
    id: 't16', title: '歌名', artistId: 'a1', albumId: 'b16',
    duration: 215,                       // 秒，用于列表显示与歌词时间轴
    src: 'audio/library/my-track.mp3',
    cover: 'assets/imported/q01.jpg',
    genre: '流行', plays: 0,
    lyrics: ['第一行歌词', '第二行歌词'],   // 可选；不写则播放页显示实时频谱
    credit: { title: '原始标题', artist: '作者', license: 'CC BY 4.0', licenseUrl: '…', source: '…' },
}
```

3. 想让它出现在某个歌单 / 榜单里，把 id 加进对应的 `trackIds` 即可。

歌词目前按 `duration` 均匀分布时间轴，接真实 LRC 时把 `lyrics` 换成带时间戳的数组并调整 `buildLyrics()` 即可。

## 浏览器支持

Chrome / Edge 90+、Firefox 90+、Safari 15+（使用 `backdrop-filter`、`aspect-ratio`、Web Audio）。

## 已知限制

- 没有后端与账号体系，收藏与播放列表只存在于当前浏览器
- 曲库规模 15 首，歌单与榜单是按流派人工编排的，播放量为展示用模拟值
- 曲目没有歌词文件，播放页用频谱可视化代替；自带歌词的歌曲（导入的、或手写的）仍会逐行滚动
- 早期静态页面 `music.html` / `collections.html` 与合成音频保留作参考，不再维护；入口请使用 `index.html`

## 更新日志

**v2.3（当前）** 首页焦点图改为三张横版运营海报（`assets/banners/`），按 1080×420 比例撑满内容宽度、与下方歌单网格左右对齐；整图可点播放，悬停浮出歌单信息，圆点在底部居中；海报两侧用同图模糊铺底保证任何宽度都不裁文字；移动端收成圆形播放按钮
**v2.2** 曲库换成 ccMixter 的 15 首 CC BY 真实作品；新增曲库编译脚本与「版权说明」页；无歌词时用实时频谱替代；修复侧边栏底部被播放条遮挡
**v2.1** 封面与头像换成真实图片；新增 `tools/import_music.py`，可把本地歌曲导入为「本地音乐」歌单
**v2.0** 重构为完整可用站点：SPA 路由、播放器内核、歌词、搜索联想、收藏与队列持久化、移动端适配、Range 服务器
**v1.0** 单页静态展示（`music.html` / `collections.html`），仅演示布局与样式
