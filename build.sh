#!/bin/sh
# src/ の部品から 2 つのファイルを作る。使い方: sh build.sh
#   site/index.html      … GitHub Pages で公開する完全な HTML（git に入れる）
#   artifact/index.html  … Claude の Artifact 用（<html> や <body> を持たない中身だけ。git には入れない）
set -eu
cd "$(dirname "$0")"
body() {
  cat src/b_part1.html src/c_part2.html src/d_part3.html src/e_part4.html
  printf '<script>\n'
  cat src/j1_core.js src/j2_widgets.js src/j3_tools.js
  printf '</script>\n'
}
mkdir -p site artifact
{
  printf '<!doctype html>\n<html lang="ja">\n<head>\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
  cat src/a_head.html
  printf '</head>\n<body>\n'
  body
  printf '</body>\n</html>\n'
} > site/index.html
{ cat src/a_head.html; body; } > artifact/index.html
wc -c site/index.html artifact/index.html
