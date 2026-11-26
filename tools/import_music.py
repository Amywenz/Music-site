#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
把本地歌曲导入「音乐发现」。

用法：
    1. 把音频文件（mp3 / m4a / flac / wav）放进 audio/import/
    2. 在本目录执行： python tools/import_music.py
    3. 刷新网页，「本地音乐」歌单里就会出现这些歌

元数据读取顺序：
    mp3/fLAC 的 ID3 标签  →  文件名「歌手 - 歌名」  →  文件名本身

注意：只支持浏览器能直接解码的格式。QQ音乐/网易云等平台的会员下载
若为加密格式（.qmc0 / .qmcflac / .mflac / .ncm），浏览器无法播放，
需要你自己用官方允许的方式导出。
"""

import os
import sys
import re
import json
import hashlib
import struct

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.join(ROOT, 'audio', 'import')
OUT_JS = os.path.join(ROOT, 'js', 'app', 'imported.js')
COVER_DIR = os.path.join(ROOT, 'assets', 'imported')
EXTS = ('.mp3', '.m4a', '.flac', '.wav', '.ogg', '.aac')

# ---------------------------------------------------------------- ID3

def _syncsafe(b):
    return ((b[0] & 0x7F) << 21) | ((b[1] & 0x7F) << 14) | ((b[2] & 0x7F) << 7) | (b[3] & 0x7F)


def _decode_text(raw):
    if not raw:
        return ''
    enc = raw[0]
    body = raw[1:]
    try:
        if enc == 0:
            return body.decode('latin-1', 'ignore')
        if enc == 1:
            return body.decode('utf-16', 'ignore')
        if enc == 2:
            return body.decode('utf-16-be', 'ignore')
        return body.decode('utf-8', 'ignore')
    except Exception:
        return ''


def read_id3(path):
    """返回 {'title','artist','album','picture'}，读不到就是空字典。"""
    try:
        with open(path, 'rb') as f:
            head = f.read(10)
            if len(head) < 10 or head[:3] != b'ID3':
                return {}
            ver = head[3]
            size = _syncsafe(head[6:10])
            data = f.read(size)
    except Exception:
        return {}

    out = {}
    frames = {'TIT2': 'title', 'TPE1': 'artist', 'TALB': 'album'}
    i = 0
    while i + 10 <= len(data):
        fid = data[i:i + 4]
        if not re.match(rb'^[A-Z0-9]{4}$', fid):
            break
        fsize = _syncsafe(data[i + 4:i + 8]) if ver == 4 else struct.unpack('>I', data[i + 4:i + 8])[0]
        if fsize <= 0 or i + 10 + fsize > len(data):
            break
        body = data[i + 10:i + 10 + fsize]
        key = fid.decode('latin-1')
        if key in frames:
            out[frames[key]] = _decode_text(body).strip('\x00').strip()
        elif key == 'APIC' and 'picture' not in out:
            pic = _extract_picture(body)
            if pic:
                out['picture'] = pic
        i += 10 + fsize
    return out


def _extract_picture(body):
    """从 APIC 帧里把图片字节抠出来（跳过编码/mime/描述）。"""
    for magic, ext in ((b'\xff\xd8\xff', 'jpg'), (b'\x89PNG', 'png')):
        idx = body.find(magic)
        if idx > 0:
            return body[idx:], ext
    return None


# ---------------------------------------------------------------- 时长

MP3_BITRATES = {
    (1, 1): [0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448],
    (1, 2): [0, 32, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384],
    (1, 3): [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],
    (2, 1): [0, 32, 48, 56, 64, 80, 96, 112, 128, 144, 160, 176, 192, 224, 256],
    (2, 2): [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
    (2, 3): [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
}
MP3_RATES = {1: [44100, 48000, 32000], 2: [22050, 24000, 16000], 25: [11025, 12000, 8000]}


def mp3_duration(path):
    """按首帧比特率估算（CBR 足够准，VBR 有 Xing 时按帧数精确计算）。"""
    try:
        with open(path, 'rb') as f:
            data = f.read(256 * 1024)
            total = os.path.getsize(path)
        start = 0
        if data[:3] == b'ID3':
            start = 10 + _syncsafe(data[6:10])
        i = start
        while i + 4 < len(data):
            if data[i] == 0xFF and (data[i + 1] & 0xE0) == 0xE0:
                h = data[i:i + 4]
                ver_bits = (h[1] >> 3) & 0x03
                layer = 4 - ((h[1] >> 1) & 0x03)
                br_idx = (h[2] >> 4) & 0x0F
                sr_idx = (h[2] >> 2) & 0x03
                ver = {3: 1, 2: 2, 0: 25}.get(ver_bits)
                if ver and 1 <= layer <= 3 and 1 <= br_idx <= 14 and sr_idx <= 2:
                    br = MP3_BITRATES[(1 if ver == 1 else 2, layer)][br_idx] * 1000
                    sr = MP3_RATES[ver][sr_idx]
                    # Xing / Info 帧头
                    side = 32 if ver == 1 else 17
                    tag = data[i + 4 + side:i + 4 + side + 4]
                    if tag in (b'Xing', b'Info'):
                        flags = struct.unpack('>I', data[i + 4 + side + 4:i + 4 + side + 8])[0]
                        if flags & 0x01:
                            frames = struct.unpack('>I', data[i + 4 + side + 8:i + 4 + side + 12])[0]
                            spf = 1152 if layer == 3 else (1152 if layer == 2 else 384)
                            return round(frames * spf / sr, 2)
                    return round((total - start) * 8 / br, 2)
            i += 1
    except Exception:
        pass
    return 0


def wav_duration(path):
    try:
        with open(path, 'rb') as f:
            head = f.read(12)
            if head[:4] != b'RIFF' or head[8:12] != b'WAVE':
                return 0
            rate = channels = bits = 0
            while True:
                chunk = f.read(8)
                if len(chunk) < 8:
                    break
                cid, size = chunk[:4], struct.unpack('<I', chunk[4:8])[0]
                if cid == b'fmt ':
                    body = f.read(size)
                    channels = struct.unpack('<H', body[2:4])[0]
                    rate = struct.unpack('<I', body[4:8])[0]
                    bits = struct.unpack('<H', body[14:16])[0]
                elif cid == b'data':
                    if rate and channels and bits:
                        return round(size / (rate * channels * bits / 8), 2)
                    break
                else:
                    f.seek(size, 1)
    except Exception:
        pass
    return 0


def flac_duration(path):
    try:
        with open(path, 'rb') as f:
            if f.read(4) != b'fLaC':
                return 0
            head = f.read(4)
            size = int.from_bytes(head[1:4], 'big')
            body = f.read(size)
            if len(body) < 18:
                return 0
            packed = int.from_bytes(body[10:18], 'big')
            rate = (packed >> 44) & 0xFFFFF
            samples = packed & 0xFFFFFFFFF
            if rate:
                return round(samples / rate, 2)
    except Exception:
        pass
    return 0


def m4a_duration(path):
    """只扫到 moov/mvhd 就够了，够快也够准。"""
    try:
        with open(path, 'rb') as f:
            data = f.read(4 * 1024 * 1024)
        idx = data.find(b'mvhd')
        if idx < 0:
            return 0
        ver = data[idx + 4]
        if ver == 1:
            timescale = int.from_bytes(data[idx + 24:idx + 28], 'big')
            duration = int.from_bytes(data[idx + 28:idx + 36], 'big')
        else:
            timescale = int.from_bytes(data[idx + 16:idx + 20], 'big')
            duration = int.from_bytes(data[idx + 20:idx + 24], 'big')
        if timescale:
            return round(duration / timescale, 2)
    except Exception:
        pass
    return 0


DURATION_FN = {'.mp3': mp3_duration, '.wav': wav_duration, '.flac': flac_duration, '.m4a': m4a_duration}


# ---------------------------------------------------------------- 工具

def pick_title(path, tags):
    title = (tags.get('title') or '').strip()
    artist = (tags.get('artist') or '').strip()
    if title:
        return title, artist or '未知歌手'
    name = os.path.splitext(os.path.basename(path))[0]
    name = re.sub(r'^\d{1,3}[.\-_ ]+', '', name)          # 去掉开头的曲序
    for sep in (' - ', ' – ', '-', '—'):
        if sep in name:
            a, b = name.split(sep, 1)
            a, b = a.strip(), b.strip()
            if a and b:
                return b, a                               # 「歌手 - 歌名」
    return name.strip() or '未知歌曲', '未知歌手'


def slug(text):
    h = hashlib.md5(text.encode('utf-8')).hexdigest()[:8]
    return h


def main():
    if not os.path.isdir(SRC_DIR):
        os.makedirs(SRC_DIR, exist_ok=True)
    os.makedirs(COVER_DIR, exist_ok=True)

    files = sorted(
        f for f in os.listdir(SRC_DIR)
        if os.path.splitext(f)[1].lower() in EXTS and not f.startswith('.')
    )

    artists, albums, tracks = {}, {}, []
    for idx, fname in enumerate(files, 1):
        path = os.path.join(SRC_DIR, fname)
        ext = os.path.splitext(fname)[1].lower()
        tags = read_id3(path) if ext in ('.mp3', '.flac') else {}
        title, artist_name = pick_title(path, tags)
        album_name = (tags.get('album') or '').strip() or title

        aid = 'ua' + slug(artist_name)
        if aid not in artists:
            artists[aid] = {
                'id': aid, 'name': artist_name,
                'avatar': 'assets/imported/q01.jpg',
                'tags': ['本地音乐'], 'region': '本地导入', 'followers': 0,
                'bio': '来自本地导入的歌曲。',
            }
        bid = 'ub' + slug(artist_name + '|' + album_name)
        if bid not in albums:
            albums[bid] = {
                'id': bid, 'title': album_name, 'artistId': aid,
                'cover': 'assets/imported/q04.jpg', 'year': 2026,
                'genre': '本地音乐', 'desc': '本地导入的专辑。',
            }

        cover = 'assets/imported/q04.jpg'
        pic = tags.get('picture')
        if pic:
            raw, pext = pic
            cname = 'local_%s.%s' % (slug(fname), pext)
            cpath = os.path.join(COVER_DIR, cname)
            if not os.path.exists(cpath):
                with open(cpath, 'wb') as cf:
                    cf.write(raw)
            cover = 'assets/imported/' + cname
            albums[bid]['cover'] = cover

        dur = DURATION_FN.get(ext, lambda p: 0)(path)
        tracks.append({
            'id': 'u%02d' % idx,
            'title': title,
            'artistId': aid,
            'albumId': bid,
            'duration': dur,
            'src': 'audio/import/' + fname,
            'cover': cover,
            'genre': '本地音乐',
            'plays': 0,
        })
        print('  + %-40s %-20s %s' % (fname, title, ('%d:%02d' % (dur // 60, dur % 60)) if dur else '时长未知'))

    playlist = None
    if tracks:
        playlist = {
            'id': 'p-local',
            'title': '本地音乐',
            'cover': tracks[0]['cover'],
            'creator': '我导入的',
            'tags': ['本地', '导入'],
            'plays': 0,
            'desc': '从 audio/import/ 导入的歌曲，共 %d 首。' % len(tracks),
            'trackIds': [t['id'] for t in tracks],
        }

    payload = {
        'artists': list(artists.values()),
        'albums': list(albums.values()),
        'tracks': tracks,
        'playlist': playlist,
    }

    js = (
        '/* 由 tools/import_music.py 自动生成，请勿手工修改 */\n'
        'window.IMPORTED_MUSIC = ' + json.dumps(payload, ensure_ascii=False, indent=2) + ';\n'
    )
    with open(OUT_JS, 'w', encoding='utf-8') as f:
        f.write(js)

    print('\n共导入 %d 首，已写入 js/app/imported.js' % len(tracks))
    if not tracks:
        print('把歌曲放进 audio/import/ 后重新运行本脚本即可。')


if __name__ == '__main__':
    main()
