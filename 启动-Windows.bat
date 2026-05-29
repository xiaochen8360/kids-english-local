@echo off
cd /d "%~dp0"
echo 正在启动星星英语乐园...

where node >nul 2>nul
if errorlevel 1 (
  echo 未检测到 Node.js。请先安装 Node.js LTS 版本：https://nodejs.org/
  pause
  exit /b 1
)

if not exist node_modules (
  echo 首次运行，正在安装本地依赖...
  call npm install
)

call npm start
pause
