# 启动「音乐发现」本地服务器（支持 Range，可拖动进度条）
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Write-Host "启动服务器：http://localhost:8000/" -ForegroundColor Green
python (Join-Path $root 'server.py') 8000
