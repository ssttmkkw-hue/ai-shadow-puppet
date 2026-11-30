#!/bin/bash
# 联系表：多个时间点拼成一张图。用法: tools/contact.sh 输出.png 4 8 12 ...  （需要 ImageMagick 的 montage）
DIR="$(cd "$(dirname "$0")" && pwd)"
out=$1; shift
files=()
for t in "$@"; do f=/tmp/shadow_c_$t.png; "$DIR/shot.sh" "$f" "t=$t" 960 540; files+=("$f"); done
montage "${files[@]}" -tile 3x -geometry 640x360+3+3 -background '#111' "$out"
