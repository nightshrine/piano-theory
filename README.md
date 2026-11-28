# 弾いてわかる音楽理論

音楽理論ゼロから、ピアノで耳コピ・即興伴奏・即興演奏・作曲ができるようになるまでを、22 の駅でたどる学習ページです。

公開先: https://nightshrine.github.io/piano-theory/

## 内容

- **地図は 1 段の総譜**に見立ててあります。段 = 土台と 4 つの目的（耳コピ・即興伴奏・即興演奏・作曲）、小節 = 7 つの段階、音符 = 駅（章）。弧の線が「先に学ぶ駅 → 次の駅」のつながりです。
- 地図はドラッグで動かし、ピンチやホイールで拡大できます。音符を選ぶと、その駅の解説（ステージ）が開き、縦にスクロールして読み進めます。
- 説明は鍵盤の図で行い、手本は ▶ で聞けます（Web Audio の簡単な音源）。弾くのは手元のピアノです。
- 右上の「キー」で、図と手本を 12 のキーに切り替えられます。「速さ」で手本の再生速度を 0.75〜2 倍に変えられます（再生中でも変わります）。
- 学習済みの印・キー・速さ・音量は、ブラウザの中だけに保存されます。

## 構成

公開されるのは `site/` の中身だけです。`site/index.html` は `src/` から `build.sh` で作ります。

| ファイル | 内容 |
|---|---|
| `src/a_head.html` | タイトルとスタイル（テーマの色、地図、ステージ、本文、鍵盤の図） |
| `src/b_part1.html` 〜 `src/e_part4.html` | 画面の骨組みと、駅ごとの本文（`<section class="view" id="c01">` …） |
| `src/j1_core.js` | 小道具、音楽理論（キー・コード）、音源、再生の進行役（速さを含む）、鍵盤の図 |
| `src/j2_widgets.js` | 各章の動く図（音程、スケール、コード、進行、鍵盤の説明図 `W.fig` など） |
| `src/j3_tools.js` | 耳トレ、伴奏を流す図、作曲スケッチパッド、地図（総譜）とステージ、起動 |
| `build.sh` | `src/` から `site/index.html` と `artifact/index.html`（Claude の Artifact 用、git には入れない）を作る |

地図の駅と前提のつながりは、`src/j3_tools.js` の `MAPD`（`id: [小節, 段, 地図に出す名前, 先に学ぶ駅]`）にまとめてあります。

## 手元で見る

```sh
sh build.sh
cd site && python3 -m http.server 8000
```

ブラウザで http://localhost:8000 を開きます。

## 直す

1. `src/` を直す（`site/index.html` を直接直さない）
2. `sh build.sh` で `site/index.html` を作り直す
3. `src/` と `site/index.html` を一緒にコミットする

## デプロイ

`main` に入ると、GitHub Actions（`.github/workflows/deploy.yml`）が `site/` を GitHub Pages に公開します。
