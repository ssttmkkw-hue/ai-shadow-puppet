#!/bin/bash
# 逐帧渲染整片，标题为 "OK n" 即没有异常。
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=4000 --dump-dom \
  "file://$ROOT/index.html?noui=1&t=0&selftest=1" 2>/dev/null | grep -o '<title>[^<]*</title>'
