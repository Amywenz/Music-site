/**
 * 音乐库数据层
 * 说明：下面的演示数据只是兜底。实际曲库由 js/app/catalog.js 提供
 * （ccMixter 的 CC BY 3.0 作品，见 tools/build_catalog.py），
 * 用户本地导入的歌曲由 js/app/imported.js 合并进来。
 */
(function () {
    'use strict';

    const ARTISTS = [
        {
            id: 'a1',
            name: '林晚',
            avatar: 'assets/imported/q01.jpg',
            avatarPos: '50% 30%',
            tags: ['独立流行', '民谣'],
            region: '中国内地',
            followers: 1284000,
            bio: '把城市夜色写进歌里的创作型歌手。擅长用极简的编曲留出呼吸感，声音干净、克制，作品常被形容为「深夜里的一盏小灯」。',
        },
        {
            id: 'a2',
            name: '北纬三十度',
            avatar: 'assets/imported/q05.jpg',
            avatarPos: '32% 26%',
            tags: ['摇滚', '乐队'],
            region: '中国内地',
            followers: 962000,
            bio: '四人制摇滚乐队，成立于一次横穿高原的公路旅行。吉他线条粗粝，鼓点直给，现场以「不返场也要唱完」著称。',
        },
        {
            id: 'a3',
            name: '陈屿',
            avatar: 'assets/imported/q06.jpg',
            avatarPos: '50% 50%',
            tags: ['中国风', '国风'],
            region: '中国内地',
            followers: 754000,
            bio: '以五声音阶为骨架的国风唱作人，善用古琴、箫与电子音色对话，作品里常有一场下不完的江南雨。',
        },
        {
            id: 'a4',
            name: 'Echo Lane',
            avatar: 'assets/imported/q10.jpg',
            avatarPos: '50% 50%',
            tags: ['电子', '合成器'],
            region: '中国香港',
            followers: 611000,
            bio: '双人电子组合，用模拟合成器描绘夜行城市。霓虹、雨幕与隧道灯光是他们作品里反复出现的三个意象。',
        },
        {
            id: 'a5',
            name: '苏禾',
            avatar: 'assets/imported/q02.jpg',
            avatarPos: '50% 34%',
            tags: ['爵士', '流行'],
            region: '中国台湾',
            followers: 438000,
            bio: '爵士出身的流行歌手，习惯在副歌里留一段即兴。她说自己写歌的方式是「先哼一个懒散的下午」。',
        },
        {
            id: 'a6',
            name: '白鹭计划',
            avatar: 'assets/imported/q03.jpg',
            avatarPos: '50% 34%',
            tags: ['氛围', '后摇'],
            region: '中国内地',
            followers: 287000,
            bio: '以潮汐、候鸟与海岸线为母题的器乐计划，作品多为长线条的情绪铺陈，适合在通勤末段独自听完。',
        },
    ];

    const ALBUMS = [
        {
            id: 'b1',
            title: '晚风来信',
            artistId: 'a1',
            cover: 'assets/imported/q01.jpg',
            year: 2025,
            genre: '独立流行',
            desc: '写给所有在深夜还醒着的人。八首歌，一封没有寄出的信。',
        },
        {
            id: 'b2',
            title: '公路尽头',
            artistId: 'a2',
            cover: 'assets/imported/q05.jpg',
            year: 2025,
            genre: '摇滚',
            desc: '一张在旅途中完成的专辑，记录了三万公里、四个轮胎和无数次想放弃的瞬间。',
        },
        {
            id: 'b3',
            title: '青灰',
            artistId: 'a3',
            cover: 'assets/imported/q06.jpg',
            year: 2024,
            genre: '中国风',
            desc: '青瓦、灰墙、一盏灯。用五声音阶写下的三幅水墨。',
        },
        {
            id: 'b4',
            title: 'Neon Rain',
            artistId: 'a4',
            cover: 'assets/imported/q04.jpg',
            year: 2025,
            genre: '电子',
            desc: '霓虹落进雨里的声音。为夜行者准备的三段合成器旅程。',
        },
        {
            id: 'b5',
            title: '午夜蓝',
            artistId: 'a5',
            cover: 'assets/imported/q02.jpg',
            year: 2024,
            genre: '爵士流行',
            desc: '午夜十二点之后的颜色，比黑更软，比蓝更暖。',
        },
        {
            id: 'b6',
            title: '潮汐',
            artistId: 'a6',
            cover: 'assets/imported/q03.jpg',
            year: 2025,
            genre: '氛围',
            desc: '一次完整的涨落。请留出半小时，把耳机戴好。',
        },
    ];

    const TRACKS = [
        {
            id: 't01', title: '晚风来信', artistId: 'a1', albumId: 'b1', duration: 26,
            src: 'audio/t01.wav', cover: 'assets/imported/q01.jpg', genre: '独立流行', plays: 12840000,
            lyrics: [
                '晚风把窗户吹成半开',
                '楼下的灯一盏一盏慢下来',
                '我写完又删掉的那句对白',
                '还留在备忘录的第一行',
                '如果你也听见这阵风',
                '就当我把信寄到了',
                '地址是那年夏天的路口',
                '收件人写的是我们',
            ],
        },
        {
            id: 't02', title: '星期天的海', artistId: 'a1', albumId: 'b1', duration: 22,
            src: 'audio/t02.wav', cover: 'assets/imported/q01.jpg', genre: '独立流行', plays: 8640000,
            lyrics: [
                '星期天的海没有颜色',
                '只有一点白，一点灰',
                '你把鞋提在手上',
                '说潮水会记得我们的脚印',
                '风把话吹散了一半',
                '剩下的一半我猜了很久',
                '就这样走到天黑',
                '也不算浪费',
            ],
        },
        {
            id: 't03', title: '旧照片', artistId: 'a1', albumId: 'b1', duration: 24,
            src: 'audio/t03.wav', cover: 'assets/imported/q01.jpg', genre: '独立流行', plays: 6210000,
            lyrics: [
                '抽屉最底下那张旧照片',
                '边角卷起，人还笑得很亮',
                '我记得那天的天气',
                '却记不清你为什么走远',
                '时间把颜色洗淡了',
                '只剩下轮廓还清晰',
                '我把它放回原处',
                '像放回一个不敢打开的年份',
            ],
        },
        {
            id: 't04', title: '晚安，城市', artistId: 'a1', albumId: 'b1', duration: 23,
            src: 'audio/t04.wav', cover: 'assets/imported/q01.jpg', genre: '独立流行', plays: 5320000,
            lyrics: [
                '末班车把人群送回各自的窗口',
                '霓虹在雨里站了一整夜',
                '晚安，城市',
                '晚安，还没睡的人',
                '把今天的疲惫叠好',
                '放在明天要穿的外套口袋',
                '等天亮的时候',
                '再一起假装不累',
            ],
        },
        {
            id: 't05', title: '公路尽头', artistId: 'a2', albumId: 'b2', duration: 25,
            src: 'audio/t05.wav', cover: 'assets/imported/q05.jpg', genre: '摇滚', plays: 10240000,
            lyrics: [
                '把后视镜调低一点',
                '好让来路看起来远一些',
                '油门踩到底的时候',
                '世界只剩下风的声音',
                '他们说公路没有尽头',
                '我说尽头就是你回头看的地方',
                '别停，别停',
                '再往前一点就是自由',
            ],
        },
        {
            id: 't06', title: '逆风', artistId: 'a2', albumId: 'b2', duration: 24,
            src: 'audio/t06.wav', cover: 'assets/imported/q05.jpg', genre: '摇滚', plays: 7120000,
            lyrics: [
                '逆着风走的人才看得见旗帜',
                '顺着风的话只会听见掌声',
                '我把伤口当成地图',
                '每一道都指向更远的地方',
                '如果一定要有人先站起来',
                '那就从我开始',
                '喊到声音沙哑也没关系',
                '风会替我把话带远',
            ],
        },
        {
            id: 't07', title: '不眠的城', artistId: 'a2', albumId: 'b2', duration: 26,
            src: 'audio/t07.wav', cover: 'assets/imported/q05.jpg', genre: '摇滚', plays: 4980000,
            lyrics: [
                '凌晨三点的便利店还亮着',
                '收银台后面的人在打哈欠',
                '这座城市从不真正睡觉',
                '它只是把声音调小了',
                '我们在这里熬夜、做梦、长大',
                '把青春押给一个不确定的明天',
                '天快亮了',
                '再唱一遍就散场',
            ],
        },
        {
            id: 't08', title: '青灰', artistId: 'a3', albumId: 'b3', duration: 27,
            src: 'audio/t08.wav', cover: 'assets/imported/q06.jpg', genre: '中国风', plays: 9560000,
            lyrics: [
                '青瓦叠着灰墙',
                '雨把檐角磨得很亮',
                '谁家的灯还没熄',
                '照见一巷子旧时光',
                '我提笔又落下',
                '写不完这半城烟雨',
                '若你路过桥头',
                '替我看一眼那年春天',
            ],
        },
        {
            id: 't09', title: '江南雨', artistId: 'a3', albumId: 'b3', duration: 25,
            src: 'audio/t09.wav', cover: 'assets/imported/q06.jpg', genre: '中国风', plays: 8030000,
            lyrics: [
                '雨落江南不着急',
                '一点一点把石阶敲软',
                '乌篷船摇过桥洞',
                '把倒影摇成两半',
                '你说这雨要下到什么时候',
                '我说下到你愿意留下为止',
                '茶凉了就再续一杯',
                '反正江南的时间很慢',
            ],
        },
        {
            id: 't10', title: '灯下客', artistId: 'a3', albumId: 'b3', duration: 23,
            src: 'audio/t10.wav', cover: 'assets/imported/q06.jpg', genre: '中国风', plays: 5470000,
            lyrics: [
                '一盏灯，一壶酒',
                '我是灯下最晚走的客',
                '街上的人散了',
                '只剩风翻着旧对联',
                '往事不必都讲清楚',
                '留半句给月色去猜',
                '等一下更鼓响',
                '我就把故事收进袖里',
            ],
        },
        {
            id: 't11', title: 'Neon Rain', artistId: 'a4', albumId: 'b4', duration: 28,
            src: 'audio/t11.wav', cover: 'assets/imported/q04.jpg', genre: '电子', plays: 15360000,
            lyrics: [
                'Neon rain on the empty street',
                '招牌在积水里碎成三块',
                '我踩着反方向走',
                '让影子先回家',
                'Turn the city down',
                '只留下心跳和低频',
                '这一夜不必有名字',
                '天亮前我们都是透明的',
            ],
        },
        {
            id: 't12', title: 'Midnight Drive', artistId: 'a4', albumId: 'b4', duration: 26,
            src: 'audio/t12.wav', cover: 'assets/imported/q04.jpg', genre: '电子', plays: 11280000,
            lyrics: [
                'Highway lights are running through my veins',
                '隧道把时间拉成一条线',
                '收音机里只有沙沙声',
                '刚好盖住想说的话',
                'Drive until the morning breaks',
                '让城市在后视镜里变小',
                '我们不需要目的地',
                '只需要再快一点',
            ],
        },
        {
            id: 't13', title: 'Afterglow', artistId: 'a4', albumId: 'b4', duration: 24,
            src: 'audio/t13.wav', cover: 'assets/imported/q04.jpg', genre: '电子', plays: 6940000,
            lyrics: [
                'Afterglow, after all we said',
                '天边还剩最后一点橙',
                '你说这场雨会停的',
                '我说那就再站一会儿',
                '灯一盏一盏亮起来',
                '把我们照成剪影',
                '留在余晖里的那一秒',
                '比任何承诺都长',
            ],
        },
        {
            id: 't14', title: '午夜蓝', artistId: 'a5', albumId: 'b5', duration: 25,
            src: 'audio/t14.wav', cover: 'assets/imported/q02.jpg', genre: '爵士流行', plays: 4820000,
            lyrics: [
                '午夜十二点之后的颜色',
                '比黑更软，比蓝更暖',
                '钢琴只弹了三个音',
                '剩下的交给冰块在杯子里响',
                '别急着说晚安',
                '这首歌还有一半',
                '等最后一个和弦落下',
                '我们就把灯关掉',
            ],
        },
        {
            id: 't15', title: '第十三月', artistId: 'a5', albumId: 'b5', duration: 22,
            src: 'audio/t15.wav', cover: 'assets/imported/q02.jpg', genre: '爵士流行', plays: 3960000,
            lyrics: [
                '如果一年有第十三个月',
                '我想把它留给无所事事',
                '晒太阳、散步、把咖啡喝凉',
                '把没回的消息再放一天',
                '日历翻到尽头也没关系',
                '我还有一些时间可以浪费',
                '比如现在，比如这样',
                '听一支慢吞吞的歌',
            ],
        },
        {
            id: 't16', title: '潮汐', artistId: 'a6', albumId: 'b6', duration: 30,
            src: 'audio/t16.wav', cover: 'assets/imported/q03.jpg', genre: '氛围', plays: 3210000,
            lyrics: [
                '海水退下去的时候',
                '沙滩上留下很浅的痕迹',
                '像一句说过又忘记的话',
                '等下一次涨潮来抹平',
                '你听，它又回来了',
                '一次比一次更远',
                '我们也是这样',
                '反复靠近，反复离开',
            ],
        },
    ];

    const PLAYLISTS = [
        {
            id: 'p1', title: '深夜电台', cover: 'assets/imported/q08.jpg', creator: '音乐发现编辑部',
            tags: ['夜晚', '独处', '华语'], plays: 2860000,
            desc: '写给凌晨还醒着的人。把音量调小一点，让城市先睡。',
            trackIds: ['t14', 't01', 't16', 't15', 't04', 't11'],
        },
        {
            id: 'p2', title: '通勤加速', cover: 'assets/imported/q10.jpg', creator: '音乐发现编辑部',
            tags: ['通勤', '能量', '摇滚'], plays: 4120000,
            desc: '地铁到公司的那 25 分钟，用鼓点把自己叫醒。',
            trackIds: ['t12', 't06', 't05', 't11', 't07', 't13'],
        },
        {
            id: 'p3', title: '华语新声', cover: 'assets/imported/q07.jpg', creator: '音乐发现编辑部',
            tags: ['华语', '新人', '流行'], plays: 5310000,
            desc: '这一季最值得循环的华语作品，从独立到国风一次听全。',
            trackIds: ['t01', 't03', 't08', 't09', 't10', 't05'],
        },
        {
            id: 'p4', title: '独处时刻', cover: 'assets/imported/q11.jpg', creator: '音乐发现编辑部',
            tags: ['氛围', '放松', '治愈'], plays: 1980000,
            desc: '不需要歌词的时候，让声音自己说话。',
            trackIds: ['t16', 't14', 't02', 't04', 't15', 't03'],
        },
        {
            id: 'p5', title: '电子夜行', cover: 'assets/imported/q04.jpg', creator: '音乐发现编辑部',
            tags: ['电子', '合成器', '夜晚'], plays: 3640000,
            desc: '霓虹、雨幕、隧道灯光，三段合成器夜行记。',
            trackIds: ['t11', 't12', 't13', 't04'],
        },
        {
            id: 'p6', title: '摇滚现场', cover: 'assets/imported/q05.jpg', creator: '音乐发现编辑部',
            tags: ['摇滚', '现场', '能量'], plays: 2470000,
            desc: '把音量调到邻居会敲门的程度。',
            trackIds: ['t05', 't06', 't07', 't12'],
        },
        {
            id: 'p7', title: '东方意象', cover: 'assets/imported/q06.jpg', creator: '音乐发现编辑部',
            tags: ['国风', '五声音阶'], plays: 1750000,
            desc: '青瓦、灰墙、江南雨，用五声音阶画三幅水墨。',
            trackIds: ['t08', 't09', 't10', 't16'],
        },
        {
            id: 'p8', title: '午后爵士', cover: 'assets/imported/q09.jpg', creator: '音乐发现编辑部',
            tags: ['爵士', '午后', '慵懒'], plays: 1520000,
            desc: '阳光斜进来的那两个小时，适合慢一点。',
            trackIds: ['t14', 't15', 't02', 't01'],
        },
    ];

    const CHARTS = [
        {
            id: 'c1', title: '飙升榜', cover: 'assets/imported/q10.jpg',
            desc: '最近 24 小时播放增速最快的歌曲',
            update: '每小时更新',
            trackIds: ['t12', 't01', 't08', 't05', 't14', 't11', 't03', 't09', 't16', 't06'],
        },
        {
            id: 'c2', title: '热歌榜', cover: 'assets/imported/q08.jpg',
            desc: '全站播放量最高的华语歌曲',
            update: '每日更新',
            trackIds: ['t01', 't05', 't08', 't11', 't14', 't02', 't06', 't09', 't12', 't03'],
        },
        {
            id: 'c3', title: '新歌榜', cover: 'assets/imported/q07.jpg',
            desc: '最近上架的新作品，按发行时间排序',
            update: '每日更新',
            trackIds: ['t16', 't15', 't13', 't10', 't07', 't04', 't02', 't14', 't12', 't11'],
        },
    ];

    /* 真实曲库（tools/build_catalog.py 生成）：存在时整体替换演示数据 */
    const CATALOG = window.CATALOG;

    if (CATALOG && CATALOG.tracks && CATALOG.tracks.length) {
        ARTISTS.splice(0, ARTISTS.length, ...CATALOG.artists);
        ALBUMS.splice(0, ALBUMS.length, ...CATALOG.albums);
        TRACKS.splice(0, TRACKS.length, ...CATALOG.tracks);
        PLAYLISTS.splice(0, PLAYLISTS.length, ...CATALOG.playlists);
        CHARTS.splice(0, CHARTS.length, ...CATALOG.charts);
    }

    /* 本地导入的音乐（tools/import_music.py 生成），有内容时并入曲库 */
    const IMPORTED = (window.IMPORTED_MUSIC && window.IMPORTED_MUSIC.tracks &&
        window.IMPORTED_MUSIC.tracks.length) ? window.IMPORTED_MUSIC : null;

    if (IMPORTED) {
        IMPORTED.artists.forEach(a => ARTISTS.push(a));
        IMPORTED.albums.forEach(a => ALBUMS.push(a));
        IMPORTED.tracks.forEach(t => TRACKS.push(t));
        if (IMPORTED.playlist) PLAYLISTS.unshift(IMPORTED.playlist);
    }

    const INDEX = {
        tracks: new Map(TRACKS.map(t => [t.id, t])),
        artists: new Map(ARTISTS.map(a => [a.id, a])),
        albums: new Map(ALBUMS.map(a => [a.id, a])),
        playlists: new Map(PLAYLISTS.map(p => [p.id, p])),
        charts: new Map(CHARTS.map(c => [c.id, c])),
    };

    function getTrack(id) { return INDEX.tracks.get(id) || null; }
    function getArtist(id) { return INDEX.artists.get(id) || null; }
    function getAlbum(id) { return INDEX.albums.get(id) || null; }
    function getPlaylist(id) { return INDEX.playlists.get(id) || null; }
    function getChart(id) { return INDEX.charts.get(id) || null; }

    function tracksByIds(ids) {
        return ids.map(getTrack).filter(Boolean);
    }

    function albumTracks(albumId) {
        return TRACKS.filter(t => t.albumId === albumId)
            .sort((a, b) => a.id.localeCompare(b.id));
    }

    function artistTracks(artistId) {
        return TRACKS.filter(t => t.artistId === artistId)
            .sort((a, b) => b.plays - a.plays);
    }

    function artistAlbums(artistId) {
        return ALBUMS.filter(a => a.artistId === artistId);
    }

    /** 将 12840000 格式化为 1284万 / 1.3亿 */
    function formatCount(n) {
        if (n >= 100000000) return (n / 100000000).toFixed(1).replace(/\.0$/, '') + '亿';
        if (n >= 10000) return (n / 10000).toFixed(0) + '万';
        return String(n);
    }

    function formatDuration(seconds) {
        if (!seconds || seconds <= 0) return '--:--';
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        return `${m}:${String(s).padStart(2, '0')}`;
    }

    window.LIBRARY = {
        artists: ARTISTS,
        albums: ALBUMS,
        tracks: TRACKS,
        playlists: PLAYLISTS,
        charts: CHARTS,
        credits: (CATALOG && CATALOG.credits) || [],
        license: (CATALOG && CATALOG.license) || '',
        getTrack, getArtist, getAlbum, getPlaylist, getChart,
        tracksByIds, albumTracks, artistTracks, artistAlbums,
        formatCount, formatDuration,
    };
})();
