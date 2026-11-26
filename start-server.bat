@echo off
chcp 65001 >nul
echo 启动「音乐发现」本地服务器...
echo.
python --version >nul 2>&1
if errorlevel 1 (
    echo 错误: 未找到 Python，请先安装 Python 3
    pause
    exit /b 1
)
python "%~dp0server.py" 8000
pause
