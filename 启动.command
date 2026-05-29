#!/bin/zsh
cd "$(dirname "$0")"

echo "正在启动星星英语乐园..."

if ! command -v node >/dev/null 2>&1; then
  echo "未检测到 Node.js。请先安装 Node.js LTS 版本：https://nodejs.org/"
  read "?按回车键退出"
  exit 1
fi

if [ ! -d "node_modules" ]; then
  echo "首次运行，正在安装本地依赖..."
  npm install
fi

npm start
