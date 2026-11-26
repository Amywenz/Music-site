#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
本地静态服务器（支持 HTTP Range，音频才能拖动进度条）

用法：
    python server.py [端口]
默认端口 8000。浏览器打开 http://localhost:8000/ 即可。
"""
import os
import re
import sys
import socket
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

RANGE_RE = re.compile(r'^bytes=(\d*)-(\d*)$')


class RangeRequestHandler(SimpleHTTPRequestHandler):
    """在 SimpleHTTPRequestHandler 之上补上 Range 支持（206 Partial Content）"""

    def end_headers(self):
        if not getattr(self, '_sent_ranges', False):
            self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def send_head(self):
        range_header = self.headers.get('Range')
        self._sent_ranges = False

        if not range_header:
            return super().send_head()

        path = self.translate_path(self.path)
        if os.path.isdir(path):
            return super().send_head()

        try:
            f = open(path, 'rb')
        except OSError:
            self.send_error(404, 'File not found')
            return None

        stat = os.fstat(f.fileno())
        size = stat.st_size
        match = RANGE_RE.match(range_header.strip())
        if not match:
            f.close()
            self.send_error(400, 'Invalid Range header')
            return None

        start_raw, end_raw = match.groups()
        if start_raw == '' and end_raw == '':
            f.close()
            self.send_error(400, 'Invalid Range header')
            return None

        if start_raw == '':
            # bytes=-500 表示最后 500 字节
            length = int(end_raw)
            start = max(0, size - length)
            end = size - 1
        else:
            start = int(start_raw)
            end = int(end_raw) if end_raw else size - 1

        end = min(end, size - 1)
        if start > end or start >= size:
            f.close()
            self.send_response(416)
            self.send_header('Content-Range', f'bytes */{size}')
            self.end_headers()
            return None

        self._sent_ranges = True
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        self.send_header('Content-Length', str(end - start + 1))
        self.send_header('Last-Modified', self.date_time_string(stat.st_mtime))
        self.end_headers()

        f.seek(start)
        self._range_left = end - start + 1
        return f

    def copyfile(self, source, outputfile):
        left = getattr(self, '_range_left', None)
        if left is None:
            return super().copyfile(source, outputfile)

        self._range_left = None
        while left > 0:
            chunk = source.read(min(64 * 1024, left))
            if not chunk:
                break
            try:
                outputfile.write(chunk)
            except (BrokenPipeError, ConnectionResetError):
                return
            left -= len(chunk)


def pick_port(preferred):
    for port in range(preferred, preferred + 20):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            try:
                s.bind(('127.0.0.1', port))
                return port
            except OSError:
                continue
    return preferred


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    port = pick_port(port)

    server = ThreadingHTTPServer(('127.0.0.1', port), RangeRequestHandler)
    print('=' * 46)
    print('  音乐发现 · 本地服务器已启动')
    print(f'  http://localhost:{port}/')
    print('  支持 Range 请求，可拖动进度条')
    print('  按 Ctrl+C 停止')
    print('=' * 46)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\n已停止')
    finally:
        server.server_close()


if __name__ == '__main__':
    main()
