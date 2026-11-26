#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
把 audio/library/manifest.json 编译成 js/app/catalog.js。

manifest 里是真实曲目、作者、许可证（由 fetch_cc_music.py 下载时写入）；
这个脚本补上站点展示需要的东西：中文流派、封面、歌单编排、榜单。

改完 manifest 重新跑一次即可：
    python tools/build_catalog.py
"""

import os
import json
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFEST = os.path.join(ROOT, 'audio', 'library', 'manifest.json')
OUT = os.path.join(ROOT, 'js', 'app', 'catalog.js')

# upload_id -> 展示信息
#   title      列表里用的短标题（原名过长会折行，完整原名记在 credits 里）
#   artist     创作者显示名
#   genre      中文流派
#   cover      封面
#   year       发布年份（取自 ccMixter 的上传时间）
META = {
    '33699': ('The Right Voice', 'SackJo22', '灵魂', 'assets/imported/q03.jpg', 2011),
    '28088': ('Down In Your Heart', 'Alex Beroza', '摇滚', 'assets/imported/q05.jpg', 2010),
    '43098': ('Drive', 'Alex Beroza', '摇滚', 'assets/imported/q09.jpg', 2013),
    '50718': ('Paint the Sky', 'Hans Atom', '流行', 'assets/imported/q02.jpg', 2015),
    '49003': ('Dark Violet Sky', 'Doxent', '缓拍', 'assets/imported/q07.jpg', 2015),
    '17432': ('Silence Await', 'cdk', '电子', 'assets/imported/q10.jpg', 2008),
    '43005': ('Space Bazooka', 'Kirkoid', '电子', 'assets/imported/q04.jpg', 2013),
    '43938': ('Shiro', 'Kirkoid', '电子', 'assets/covers/b4.svg', 2013),
    '33345': ('Urbana-Metronica', 'JL Brock', '放克电子', 'assets/imported/q11.jpg', 2011),
    '14476': ('The Long Goodbye', 'Flatwound', '民谣', 'assets/imported/q01.jpg', 2008),
    '8988': ('Waiting', 'Teru', '器乐', 'assets/covers/b5.svg', 2007),
    '24925': ('Watching Seabirds Soar', 'DoKashiteru', '氛围', 'assets/covers/p4.svg', 2010),
    '21486': ('Nessun Dorma', 'Iestankov', '古典', 'assets/covers/p8.svg', 2009),
    '48511': ("Pushin' Daisies", 'Cadu Oliveira', '摇滚', 'assets/imported/q08.jpg', 2014),
    '21636': ('On Your Grave', 'Wellman', '摇滚', 'assets/covers/p6.svg', 2009),
}

# 歌单：(id, 标题, 封面, 标签, 描述, 曲目)
PLAYLISTS = [
    ('p1', '深夜低音', 'assets/imported/q07.jpg', ['夜晚', '低音', '独处'],
     '凌晨的城市：鼓点很慢，人声很远，适合把音量调到刚好听见。',
     ['t05', 't06', 't08', 't11']),
    ('p2', '独立摇滚现场', 'assets/imported/q05.jpg', ['摇滚', '吉他', '能量'],
     '失真吉他开到最大，四首能把你从椅子上拽起来。',
     ['t02', 't03', 't14', 't15']),
    ('p3', '循环一整天', 'assets/imported/q02.jpg', ['流行', '人声', '上瘾'],
     '副歌记得住，循环三遍就能跟着哼。',
     ['t04', 't01', 't09', 't07']),
    ('p4', '纯器乐时刻', 'assets/covers/b4.svg', ['器乐', '放松', '专注'],
     '不需要歌词的时候，让耳朵歇一会儿。',
     ['t10', 't11', 't12', 't13']),
    ('p5', '电子夜行', 'assets/imported/q10.jpg', ['电子', '合成器', '夜跑'],
     '合成器、低频、跑起来的风。',
     ['t06', 't05', 't07', 't08', 't09']),
    ('p6', '一个人听', 'assets/imported/q03.jpg', ['安静', '人声', '治愈'],
     '关掉通知，把这几首听完。',
     ['t01', 't10', 't12', 't13', 't05']),
]

# 榜单：(id, 标题, 封面, 描述, 更新频率, 曲目顺序)
CHARTS = [
    ('c1', '热歌榜', 'assets/imported/q05.jpg', '站内播放量最高的曲目', '每日更新',
     ['t01', 't02', 't03', 't04', 't14', 't09', 't06', 't08', 't12', 't13']),
    ('c2', '电子榜', 'assets/imported/q10.jpg', '合成器与低频的排行榜', '每周更新',
     ['t06', 't05', 't07', 't08', 't09', 't11', 't02', 't04']),
    ('c3', '新收录', 'assets/imported/q04.jpg', '最近加入曲库的作品', '每日更新',
     ['t15', 't14', 't13', 't12', 't11', 't10', 't07', 't06']),
]

# 歌手简介按流派给，不编造个人经历
BIO = {
    '摇滚': '以吉他和鼓组为主线的创作者，作品在 ccMixter 上多以混音与合辑形式发布。',
    '流行': '写旋律见长的创作者，作品常被其他音乐人拿去做二次混音。',
    '电子': '以合成器和采样拼贴为核心的电子音乐人，偏爱短小、推进感强的结构。',
    '放克电子': '把放克律动切碎再重新拼接的电子创作者。',
    '缓拍': '做慢速电子与氛围的创作者，作品里留白很多。',
    '灵魂': '嗓音型创作者，作品以人声叠录与和声编排见长。',
    '民谣': '一把木吉他加人声的路线，录音朴素，没什么修饰。',
    '器乐': '纯器乐创作者，作品多为情绪铺陈。',
    '氛围': '氛围音乐计划，作品适合当背景长时间放着。',
    '古典': '专攻声乐与古典曲目的演唱者。',
}


def dur_to_sec(text):
    try:
        m, s = str(text).split(':')
        return int(m) * 60 + int(s)
    except Exception:
        return 0


def license_label(name, url):
    """把 ccMixter 的许可证写法统一成 CC BY x.x（原始值仍保留在 raw 里）"""
    v = ''
    if url:
        m = re.search(r'/(\d\.\d)/?$', url)
        if m:
            v = ' ' + m.group(1)
    if name.lower().startswith('attribution'):
        return 'CC BY' + v
    return name


def js_key(name):
    """歌手 id：只保留小写字母数字"""
    return 'a' + re.sub(r'[^a-z0-9]', '', name.lower())[:10]


def main():
    with open(MANIFEST, encoding='utf-8') as f:
        manifest = json.load(f)

    artists, albums, tracks, credits = {}, [], [], []
    seen_artist = {}

    for idx, item in enumerate(manifest, 1):
        uid = str(item['id'])
        title, artist_name, genre, cover, year = META.get(
            uid, (item['name'], item['user'], item.get('genre_cn', '其他'),
                  'assets/covers/b1.svg', 2010))

        aid = js_key(artist_name)
        # 同名歌手 id 冲突时加序号
        if aid in seen_artist and seen_artist[aid] != artist_name:
            aid = aid + str(len(seen_artist))
        seen_artist[aid] = artist_name

        if aid not in artists:
            artists[aid] = {
                'id': aid,
                'name': artist_name,
                'avatar': cover,
                'tags': [genre],
                'region': 'ccMixter',
                'profile': item.get('page') or '',
                'bio': BIO.get(genre, '来自 ccMixter 的创作者，作品以 CC BY 授权发布。'),
            }
        elif genre not in artists[aid]['tags']:
            artists[aid]['tags'].append(genre)

        tid = 't%02d' % idx
        bid = 'b%02d' % idx

        albums.append({
            'id': bid,
            'title': title,
            'artistId': aid,
            'cover': cover,
            'year': year,
            'genre': genre,
            'desc': '单曲，收录于 ccMixter 的 %s 曲库。' % license_label(item['license'], item.get('license_url')),
        })

        tracks.append({
            'id': tid,
            'title': title,
            'artistId': aid,
            'albumId': bid,
            'duration': dur_to_sec(item.get('dur')),
            'src': 'audio/library/' + item['file'],
            'cover': cover,
            'genre': genre,
            'plays': 0,
            'credit': {
                'title': item['name'],
                'artist': item['user'],
                'license': license_label(item['license'], item.get('license_url')),
                'licenseUrl': item.get('license_url') or '',
                'source': item.get('page') or '',
            },
        })

        credits.append({
            'used': title,
            'original': item['name'],
            'artist': item['user'],
            'license': license_label(item['license'], item.get('license_url')),
            'licenseRaw': item['license'],
            'licenseUrl': item.get('license_url') or '',
            'source': item.get('page') or '',
        })

    # 播放量：造一个像样的分布，只用于展示排序
    base = 3820000
    for i, t in enumerate(tracks):
        t['plays'] = int(base / (i * 0.62 + 1)) + i * 91000

    playlists = [{
        'id': pid,
        'title': title,
        'cover': cover,
        'creator': '音乐发现编辑部',
        'tags': tags,
        'plays': 620000 + i * 380000,
        'desc': desc,
        'trackIds': [t for t in ids if t in {x['id'] for x in tracks}],
    } for i, (pid, title, cover, tags, desc, ids) in enumerate(PLAYLISTS)]

    charts = [{
        'id': cid,
        'title': title,
        'cover': cover,
        'desc': desc,
        'update': update,
        'trackIds': [t for t in ids if t in {x['id'] for x in tracks}],
    } for cid, title, cover, desc, update, ids in CHARTS]

    data = {
        'source': 'ccMixter',
        'license': 'CC BY',
        'artists': list(artists.values()),
        'albums': albums,
        'tracks': tracks,
        'playlists': playlists,
        'charts': charts,
        'credits': credits,
    }

    body = json.dumps(data, ensure_ascii=False, indent=2)
    js = (
        '/* 由 tools/build_catalog.py 自动生成，请勿手工修改。\n'
        ' * 曲目：ccMixter，CC BY 授权，署名信息见 catalog.credits */\n'
        'window.CATALOG = ' + body + ';\n'
    )
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(js)

    print('曲目 %d / 歌手 %d / 专辑 %d / 歌单 %d / 榜单 %d'
          % (len(tracks), len(artists), len(albums), len(playlists), len(charts)))
    print('输出：%s（%.1f KB）' % (OUT, len(js.encode('utf-8')) / 1024))


if __name__ == '__main__':
    main()
