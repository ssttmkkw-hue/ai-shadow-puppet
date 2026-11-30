#!/bin/bash
# 逐帧渲染整片，标题为 "OK n" 即没有异常。用法: tools/selftest.sh [剧目id ...]（不给则测全部剧目）
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
plays=("$@")
[ ${#plays[@]} -eq 0 ] && plays=($(grep -ho "^PLAYS\.[a-z0-9_]*" "$ROOT"/js/plays/*.js | cut -d. -f2) $(grep -o ": '[a-z]*'" "$ROOT"/js/plays/ideal.js | tr -d ": '"))
for p in "${plays[@]}"; do
  r=$(google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=6000 --dump-dom \
    "file://$ROOT/index.html?noui=1&t=0&selftest=1&play=$p" 2>/dev/null | grep -o '<title>[^<]*</title>')
  echo "$p: $r"
done
