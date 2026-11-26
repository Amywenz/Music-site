#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
从 ccMixter 拉取 CC-BY 授权的曲目，下载到 audio/library/ 并写出清单。

只保留「署名（Attribution）」类许可证的曲目——可以自由使用、改编，
唯一义务是在作品里标明原作者与许可证。清单里会把署名信息一并记下来，
站点「版权说明」页直接读这份数据。

用法：python tools/fetch_cc_music.py
"""

import os
import re
import json
import time
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, 'audio', 'library')
API = 'https://ccmixter.org/api/query?f=json&limit=20&sort=rank&tags='

# 人工挑选的曲目：上传名 -> 中文流派标签（用于站点分组，不改变原曲）
PICKS = [
    ('A Foolish Game', '流行'),
    ('The Right Voice', '灵魂'),
    ('Down In Your Heart', '摇滚'),
    ('Drive', '摇滚'),
    ('Takin Yo Time ( The Wingman Mix )', 'R&B'),
    ('Paint the Sky', '流行'),
    ("You're the Change", '流行摇滚'),
    ('Dark Violet Sky', '缓拍'),
    ('Silence Await', '电子'),
    ('Space Bazooka', '电子'),
    ('Shiro (Kirkoid Mix)', '电子'),
    ('Urbana-Metronica (wooh-yeah mix)', '放克电子'),
    ('The Remixin\' Blues', '布鲁斯'),
    ('The Long Goodbye', '民谣'),
    ('Waiting', '器乐'),
    ('Watching Seabirds Soar (Harmony)', '氛围'),
    ('Nessun Dorma', '古典'),
    ('Pushin\' Daisies', '摇滚'),
    ('On Your Grave', '摇滚'),
    ('Dark Side of your Heart', '摇滚'),
    ('The Remixin\' Blues', '布鲁斯'),
    ("You're the Change", '流行摇滚'),
    ('Shiro (Kirkoid Mix)', '电子'),
    ('Space Bazooka', '电子'),
]
TAGS = ['pop', 'indie', 'electronic', 'downtempo', 'funk', 'blues', 'classical',
        'ambient', 'soul', 'rock', 'trip-hop', 'soundtrack', 'folk', 'piano',
        'guitar', 'chill', 'world', 'house', 'techno', 'lofi', 'hiphop']


def curl(url, out=None, timeout=90):
    cmd = ['curl', '-sL', '--max-time', str(timeout), '-A', 'Mozilla/5.0',
           '-e', 'https://ccmixter.org/']
    if out:
        cmd += ['-o', out]
    cmd.append(url)
    r = subprocess.run(cmd, capture_output=True)
    return r.stdout


def load_pool():
    """把各标签的查询结果汇总成 upload_name -> 记录。"""
    pooled = {}
    for tag in TAGS:
        try:
            raw = curl(API + tag)
            data = json.loads(raw.decode('utf-8', 'ignore'))
        except Exception as e:
            print('  跳过标签 %s（%s）' % (tag, str(e)[:40]))
            continue
        for x in data if isinstance(data, list) else []:
            lic = x.get('license_name', '')
            if 'Noncommercial' in lic or 'Sampling' in lic:
                continue
            mp3 = None
            for f in x.get('files') or []:
                info = f.get('file_format_info') or {}
                if info.get('mime_type') == 'audio/mpeg':
                    mp3 = f
                    break
            if not mp3:
                continue
            pooled.setdefault(x['upload_name'], {
                'id': x['upload_id'],
                'name': x['upload_name'],
                'user': x.get('user_name'),
                'real': x.get('user_real_name') or '',
                'license': lic,
                'license_url': x.get('license_url'),
                'page': x.get('file_page_url'),
                'tags': [t for t in (x.get('upload_tags') or '').strip(',').split(',') if t],
                'url': mp3.get('download_url'),
                'dur': (mp3.get('file_format_info') or {}).get('ps', ''),
            })
        time.sleep(0.4)
    return pooled


def search_exact(name):
    """标签池里没有时，按原名精确搜一次。"""
    try:
        raw = curl('https://ccmixter.org/api/query?f=json&limit=6&search=' +
                   re.sub(r'\s+', '%20', name))
        data = json.loads(raw.decode('utf-8', 'ignore'))
    except Exception:
        return None
    for x in data if isinstance(data, list) else []:
        if x.get('upload_name', '').strip().lower() != name.strip().lower():
            continue
        lic = x.get('license_name', '')
        if 'Noncommercial' in lic or 'Sampling' in lic:
            continue
        mp3 = None
        for f in x.get('files') or []:
            if (f.get('file_format_info') or {}).get('mime_type') == 'audio/mpeg':
                mp3 = f
                break
        if not mp3:
            continue
        return {
            'id': x['upload_id'], 'name': x['upload_name'],
            'user': x.get('user_name'), 'real': x.get('user_real_name') or '',
            'license': lic, 'license_url': x.get('license_url'),
            'page': x.get('file_page_url'),
            'tags': [t for t in (x.get('upload_tags') or '').strip(',').split(',') if t],
            'url': mp3.get('download_url'),
            'dur': (mp3.get('file_format_info') or {}).get('ps', ''),
        }
    return None


def read_id3_title(path):
    try:
        with open(path, 'rb') as f:
            head = f.read(10)
            if head[:3] != b'ID3':
                return ''
            size = ((head[6] & 0x7F) << 21) | ((head[7] & 0x7F) << 14) | ((head[8] & 0x7F) << 7) | (head[9] & 0x7F)
            data = f.read(size)
            idx = data.find(b'TIT2')
            if idx < 0:
                return ''
            ln = int.from_bytes(data[idx + 4:idx + 8], 'big')
            body = data[idx + 10:idx + 10 + ln]
            enc, raw = body[0], body[1:]
            if enc == 0:
                return raw.decode('latin-1', 'ignore').strip('\x00')
            if enc == 1:
                return raw.decode('utf-16', 'ignore').strip('\x00')
            return raw.decode('utf-8', 'ignore').strip('\x00')
    except Exception:
        return ''


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    print('检索候选曲目…')
    pool = load_pool()
    print('候选 %d 首，开始下载选中的 %d 首\n' % (len(pool), len(PICKS)))

    manifest = []
    seen_ids = set()
    total = 0
    for name, genre in PICKS:
        item = pool.get(name)
        if not item:
            item = search_exact(name)
        if not item:
            print('  未找到：%s' % name)
            continue
        slug = re.sub(r'[^a-z0-9]+', '-', (name + '-' + (item['user'] or '')).lower()).strip('-')[:52]
        fname = '%s.mp3' % slug
        path = os.path.join(OUT_DIR, fname)
        if not os.path.exists(path) or os.path.getsize(path) < 100000:
            curl(item['url'], out=path)
        size = os.path.getsize(path) if os.path.exists(path) else 0
        if size < 100000:
            print('  下载失败：%s' % name)
            continue
        if item['id'] in seen_ids:
            continue
        seen_ids.add(item['id'])
        total += size
        title = read_id3_title(path) or name
        item.update({'file': fname, 'title': title, 'genre_cn': genre, 'bytes': size})
        manifest.append(item)
        print('  ✓ %-34s %-16s %5.1fMB  %s' % (title, item['user'], size / 1048576, genre))

    with open(os.path.join(OUT_DIR, 'manifest.json'), 'w', encoding='utf-8') as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print('\n共 %d 首，合计 %.1f MB，清单写入 audio/library/manifest.json' % (len(manifest), total / 1048576))


if __name__ == '__main__':
    main()
