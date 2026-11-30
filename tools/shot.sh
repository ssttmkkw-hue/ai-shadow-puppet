#!/bin/bash
# 无头 Chrome 截图。用法: tools/shot.sh 输出.png "t=30.05&vb=0,0,640,360" [宽 高]
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
W=${3:-1280}; H=${4:-720}
google-chrome --headless=new --no-sandbox --disable-gpu --hide-scrollbars --window-size=$W,$H \
  --virtual-time-budget=1500 --screenshot="$1" "file://$ROOT/index.html?noui=1&$2" >/dev/null 2>&1
