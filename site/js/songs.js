'use strict';
/* ================= 曲データ =================
   コード進行は、公開されている採譜（コード譜サイト・分析記事・Hooktheory など）を 2 つ以上突き合わせて、一致した区間だけを載せている。
   歌詞とメロディは載せない。
   r: 原曲の高さのコード（空白 = 小節、「,」= 小節の中の区切り、「%」= 前のコードを伸ばす）。番号（度数）はここから計算する
   k: キー（0=C … 11=B）、k2: 正解にする別のキー（録音の高さが半音の中間にある曲）、b: BPM、lv: 1 番号の基本だけ / 2 少し飾り・速い / 3 キーの外のコードが入る */
const GENRES=[['all','すべて'],['voca','ボカロ'],['anime','アニソン'],['toho','東方'],['jpop','J ポップ'],['west','洋楽・ほか']];
const SONGS=[
  /* ---- ボカロ ---- */
  {id:'senbon',t:'千本桜',a:'黒うさP',y:2011,g:'voca',sec:'サビの最初の 4 小節',k:5,b:154,lv:1,r:'Dm,Bb C,F Dm,Bb C,F',tip:'1 小節にコードが 2 つ。ベースは 2 拍ごとに動きます。',s:['https://www.ufret.jp/song.php?data=1472','https://www.hooktheory.com/theorytab/view/whiteflame/senbonzakura']},
  {id:'asuno',t:'アスノヨゾラ哨戒班',a:'Orangestar',y:2014,g:'voca',sec:'サビの最初の 4 小節',k:9,b:185,lv:1,r:'F#m D E A,E/G#',tip:'ほぼ全曲がこのくり返し。1 曲通して弾く最初の目標に向いています。',s:['https://www.ufret.jp/song.php?data=24430','https://ja.chordwiki.org/wiki/アスノヨゾラ哨戒班']},
  {id:'inochi',t:'命に嫌われている。',a:'カンザキイオリ',y:2017,g:'voca',sec:'サビの最初の 4 小節',k:0,b:200,lv:1,r:'F G Am C',tip:'ドが 1 の曲。白鍵だけで弾けます。',s:['https://www.ufret.jp/song.php?data=89929','https://ja.chordwiki.org/wiki/命に嫌われている。']},
  {id:'sand',t:'砂の惑星',a:'ハチ',y:2017,g:'voca',sec:'サビの最初の 4 小節',k:3,b:95,lv:1,r:'Cm,Ab Bb,Eb Cm,Ab Bb,Eb',tip:'千本桜と同じ番号です。速さと音色が違うと、まるで別の景色になります。',s:['https://www.ufret.jp/song.php?data=39231','https://ja.chordwiki.org/wiki/砂の惑星']},
  {id:'happy',t:'ハッピーシンセサイザ',a:'EasyPop',y:2010,g:'voca',sec:'サビの最初の 4 小節（曲の頭も同じ）',k:5,b:127,lv:1,r:'Bb,C F Bb,C F',tip:'同じサビの 9 小節目からは、着く先が別の番号に変わります。聞き取れますか。',s:['https://www.ufret.jp/song.php?data=1772','https://ja.chordwiki.org/wiki/ハッピーシンセサイザ']},
  {id:'ama',t:'天ノ弱',a:'164',y:2011,g:'voca',sec:'サビの最初の 4 小節',k:2,b:200,lv:1,r:'Bm G A D,A',tip:'4 小節目の後ろで、ベースがもう 1 回動きます。',s:['https://www.ufret.jp/song.php?data=1677','https://ja.chordwiki.org/wiki/天ノ弱']},
  {id:'ghost',t:'ゴーストルール',a:'DECO*27',y:2016,g:'voca',sec:'サビの最初の 4 小節',k:9,b:210,lv:2,r:'F#m D E A,E/G#',tip:'A メロとサビでキーが違います。サビに入った所で、家の音を探し直してください。',s:['https://www.ufret.jp/song.php?data=29677','https://www.hooktheory.com/theorytab/view/deco-27/ghost-rule']},
  {id:'rolling',t:'ローリンガール',a:'wowaka',y:2010,g:'voca',sec:'サビの 8 小節',k:2,b:195,lv:2,r:'Bm A G G Bm A F#m G',tip:'前半と後半で、3 つ目だけが違います。',s:['https://www.ufret.jp/song.php?data=1938','https://www.hooktheory.com/theorytab/view/wowaka/rollin-girl']},
  {id:'karakuri',t:'からくりピエロ',a:'40mP',y:2011,g:'voca',sec:'サビの最初の 4 小節',k:5,b:102,lv:2,r:'Dm,Gm7 C,FM7 Dm,Gm7 C,F',tip:'A メロとサビでキーが違います。サビだけを聞いて取ります。',s:['https://www.ufret.jp/song.php?data=1732','https://ja.chordwiki.org/wiki/からくりピエロ']},
  {id:'yomosugara',t:'夜もすがら君想ふ',a:'TOKOTOKO（西沢さんP）',y:2014,g:'voca',sec:'サビの最初の 4 小節',k:3,b:148,lv:2,r:'Ab,Bb Gm,Cm Fm7,Bb Eb,Eb/Db',tip:'王道進行のお手本。最後の低い音だけ、キーの外に出ます。',s:['https://www.ufret.jp/song.php?data=129150','https://ja.chordwiki.org/wiki/夜もすがら君想ふ']},
  {id:'ai3',t:'愛言葉Ⅲ',a:'DECO*27',y:2018,g:'voca',sec:'サビの 8 小節',k:4,b:137,lv:2,r:'E B C#m G#m A G#m,C#m F#m,A B',tip:'カノン進行の仲間。前半の 4 つが取れれば、残りは型から見当がつきます。',s:['https://www.ufret.jp/song.php?data=57155','https://ja.chordwiki.org/wiki/愛言葉Ⅲ']},
  {id:'charles',t:'シャルル',a:'バルーン',y:2016,g:'voca',sec:'サビの最初の 2 小節（flower 版）',k:10,b:145,lv:2,r:'Eb,F Gm,Bb',tip:'本人が歌う版は、キーが違います。flower が歌う版で合わせてください。',s:['https://www.ufret.jp/song.php?data=43554','https://ja.chordwiki.org/wiki/シャルル']},
  {id:'six',t:'六兆年と一夜物語',a:'kemu',y:2012,g:'voca',sec:'サビの最初の 2 小節',k:2,b:186,lv:2,r:'G,A F#m,Bm',tip:'速くて細かいメロディの下で、ベースは王道進行をゆったり歩いています。',s:['https://www.ufret.jp/song.php?data=3755','https://www.hooktheory.com/theorytab/view/kemu-voxx/a-tale-of-six-trillion-years-and-a-night']},
  {id:'king',t:'KING',a:'Kanaria',y:2020,g:'voca',sec:'サビの最初の 4 小節',k:3,b:166,lv:3,r:'Cm Eb Ab G',tip:'ほぼ全曲がこの 4 つ。最後の 1 つが、基本と違って明るくなります。',s:['https://www.ufret.jp/song.php?data=68665','https://www.hooktheory.com/theorytab/view/kanari/king']},
  {id:'taiyo',t:'太陽系デスコ',a:'ナユタン星人',y:2017,g:'voca',sec:'サビの最初の 4 小節',k:11,b:150,lv:3,r:'G#m F# E D#',tip:'ベースが 1 段ずつ下がり続けます。',s:['https://www.ufret.jp/song.php?data=43355','https://ja.chordwiki.org/wiki/太陽系デスコ']},
  {id:'kyofu',t:'強風オールバック',a:'ゆこぴ',y:2023,g:'voca',sec:'曲の頭の 8 小節',k:7,b:135,lv:3,r:'CM7,B7 Em7,D CM7,B7 Em7,D CM7,B7 Em7,D CM7,B7 Em7,G',tip:'丸サ進行の仲間。ゆるい歌の下に、おしゃれなコードが隠れています。',s:['https://www.ufret.jp/song.php?data=136659','https://ja.chordwiki.org/wiki/強風オールバック']},
  {id:'goodbye',t:'グッバイ宣言',a:'Chinozo',y:2020,g:'voca',sec:'サビの最初の 4 小節',k:11,b:170,lv:3,r:'E,D#7 G#m E,D#7 G#m',tip:'2 つ目のコードが、次へ強く引っぱります。',s:['https://www.ufret.jp/song.php?data=62046','https://ja.chordwiki.org/wiki/グッバイ宣言']},
  /* ---- アニソン ---- */
  {id:'thesis',t:'残酷な天使のテーゼ',a:'高橋洋子',y:1995,g:'anime',sec:'サビの最初の 8 小節',w:'新世紀エヴァンゲリオン',k:3,b:128,lv:1,r:'Cm,Fm Bb,Eb Cm,Fm Bb,Eb Cm,Fm Bb,Eb Cm,Fm Bb,Cm',tip:'同じ形を 3 回くり返して、最後の 1 つだけ着く所が変わります。',s:['https://www.ufret.jp/song.php?data=1090','https://www.hooktheory.com/theorytab/view/yoko-takahashi/a-cruel-angels-thesis']},
  {id:'getwild',t:'Get Wild',a:'TM NETWORK',y:1987,g:'anime',sec:'サビの最初の 2 小節（くり返し）',w:'シティーハンター',k:11,b:132,lv:1,r:'G#m,E F#,B',tip:'小室進行の本家。A メロとはキーが違います。',s:['https://www.ufret.jp/song.php?data=2475','https://note.com/yakki_note/n/n20391245b593']},
  {id:'guren',t:'紅蓮華',a:'LiSA',y:2019,g:'anime',sec:'サビの最初の 4 小節（曲の頭も同じ）',w:'鬼滅の刃',k:7,b:135,lv:1,r:'C D Em Bm',tip:'王道進行の後ろ 2 つを入れ替えた形です。',s:['https://www.ufret.jp/song.php?data=50903','https://hatsukoiclub.com/chord-analysis-53']},
  {id:'butterfly',t:'Butter-Fly',a:'和田光司',y:1999,g:'anime',sec:'サビの最初の 8 小節',w:'デジモンアドベンチャー',k:4,b:165,lv:1,r:'E B C#m G#m A E,C#m A B',tip:'カノン進行の仲間。前半の 4 つは、型のとおりです。',s:['https://www.ufret.jp/song.php?data=1478','https://www.hooktheory.com/theorytab/view/kouji-wada/butter-fly']},
  {id:'connect',t:'コネクト',a:'ClariS',y:2011,g:'anime',sec:'サビの最初の 4 小節（曲の頭ではなく、A メロ・B メロのあと）',w:'魔法少女まどか☆マギカ',k:6,b:175,lv:2,r:'B C# A#m D#m',tip:'曲の頭、A メロ、サビで、キーが 3 回変わります。サビだけで家の音を探してください。',s:['https://www.ufret.jp/song.php?data=1867','https://www.hooktheory.com/theorytab/view/claris/connect']},
  {id:'zenzen',t:'前前前世',a:'RADWIMPS',y:2016,g:'anime',sec:'サビの最初の 8 小節',w:'君の名は。',k:11,b:190,lv:2,r:'G#m E B F# G#m E F# F#,B',tip:'前半は 6 → 4 → 1 → 5。後半は、どこが変わったでしょう。',s:['https://www.ufret.jp/song.php?data=32673','https://www.hooktheory.com/theorytab/view/radwimps/zenzenzense']},
  {id:'railgun',t:'only my railgun',a:'fripSide',y:2009,g:'anime',sec:'サビの最初の 4 小節',w:'とある科学の超電磁砲',k:11,b:143,lv:2,r:'G#m E F# B,F#/A#',tip:'小室進行。4 小節目の後ろで、ベースが半音下がります。',s:['https://www.ufret.jp/song.php?data=1500','https://www.hooktheory.com/theorytab/view/fripside/only-my-railgun']},
  {id:'godknows',t:'God knows...',a:'涼宮ハルヒ（平野綾）',y:2006,g:'anime',sec:'サビの最初の 8 小節',w:'涼宮ハルヒの憂鬱',k:4,b:150,lv:3,r:'AM7 B G#m C#m F#m G#m C#m Bm7,E7',tip:'最後の 1 小節だけ、キーの外に出て次の 4 へ飛び込みます。',s:['https://www.ufret.jp/song.php?data=1475','https://akogilog.com/godknows-chordscroll/']},
  {id:'kaibutsu',t:'怪物',a:'YOASOBI',y:2021,g:'anime',sec:'1 回目のサビの最初の 8 小節',w:'BEASTARS',k:4,b:170,lv:3,r:'A B G#m C#m A G#,G#/B# C#m Bm,E',tip:'サビのたびにキーが変わる曲です。必ず 1 回目のサビで。',s:['https://www.ufret.jp/song.php?data=77671','https://hatsukoiclub.com/chord-analysis-88']},
  /* ---- 東方 ---- */
  {id:'hartmann',t:'ハルトマンの妖怪少女',a:'ZUN',y:2008,g:'toho',sec:'サビの最初の 4 小節（1:14 ごろから）',w:'東方地霊殿',k:0,b:163,lv:1,r:'F,G Am,%,%,G F,G Am',tip:'ドが 1。白鍵だけで弾ける東方です。このあと、同じ形のまま半音上がります。',s:['https://www.hooktheory.com/theorytab/view/zun/hartmanns-youkai-girl','https://w.atwiki.jp/tohomusicdb/pages/327.html']},
  {id:'badapple',t:'Bad Apple!! feat. nomico',a:'Alstroemeria Records（原曲 ZUN）',y:2007,g:'toho',sec:'サビの最初の 4 小節',w:'原曲は東方幻想郷',k:6,b:138,lv:1,r:'B C# D#m D#m',tip:'黒鍵の多いキー。黒鍵 5 つだけで、メロディの即興もできます。',s:['https://www.hooktheory.com/theorytab/view/alstroemeria-records/lovelight---bad-apple','https://ja.chordwiki.org/wiki/Bad+Apple!!']},
  {id:'kanjo',t:'感情の摩天楼 〜 Cosmic Mind',a:'ZUN',y:2009,g:'toho',sec:'いちばん盛り上がる所の 4 小節（1:43 ごろから）',w:'東方星蓮船',k:7,b:154,lv:1,r:'C D Em Em',tip:'456 進行そのもの。Bad Apple!! と番号が同じです。',s:['https://www.hooktheory.com/theorytab/view/zun/emotional-skyscraper---cosmic-mind','https://w.atwiki.jp/tohomusicdb/pages/57.html']},
  {id:'koiiro',t:'恋色マスタースパーク',a:'ZUN',y:2004,g:'toho',sec:'サビの 8 小節（0:35 ごろから）',w:'東方永夜抄',k:9,b:168,lv:1,r:'F#m F#m D D E E F#m F#m',tip:'1 つのコードが 2 小節ずつ。曲の頭からサビ、その先へと、キーが半音ずつ上がっていきます。',s:['https://www.hooktheory.com/theorytab/view/zun/love-colored-master-spark','https://w.atwiki.jp/tohomusicdb/pages/276.html']},
  {id:'knights',t:'ナイト・オブ・ナイツ',a:'ビートまりお（原曲 ZUN）',y:2007,g:'toho',sec:'主旋律の 4 小節',w:'原曲はフラワリングナイト、月時計',k:5,b:180,lv:2,r:'Bb,C Dm Bb,C Dm',tip:'右手は難曲でも、左手の番号は 4 → 5 → 6 だけです。',s:['https://www.hooktheory.com/theorytab/view/beatmario/night-of-nights','https://ja.chordwiki.org/wiki/ナイト・オブ・ナイツ']},
  {id:'native',t:'ネイティブフェイス',a:'ZUN',y:2007,g:'toho',sec:'A メロの 8 小節',w:'東方風神録',k:5,b:165,lv:3,r:'Dm,Bb C,F Gm,Am Bb Bb,C A Bb,C Dm',tip:'6 小節目の 1 つだけ、基本と違って明るくなります。',s:['https://www.hooktheory.com/theorytab/view/zun/native-faith','https://w.atwiki.jp/tohomusicdb/pages/308.html']},
  {id:'gensokyo',t:'神々が恋した幻想郷',a:'ZUN',y:2007,g:'toho',sec:'曲の頭の 4 小節',w:'東方風神録',k:5,b:139,lv:3,r:'Bb F/A Gm,Am D',tip:'最後の 6 が明るくなって、ぱっと景色が開けます。',s:['https://www.hooktheory.com/theorytab/view/zun/the-gensokyo-the-gods-loved','https://w.atwiki.jp/tohomusicdb/pages/300.html']},
  {id:'marisa',t:'魔理沙は大変なものを盗んでいきました',a:'IOSYS（原曲 ZUN）',y:2006,g:'toho',sec:'サビの最初の 8 小節',w:'原曲は人形裁判',k:0,b:170,lv:3,r:'Am G F#m7b5 F#m7b5 F G F E7',tip:'ベースがラ → ソ → ファ♯ → ファと下ります。間の黒鍵を聞き逃さないで。',s:['https://www.hooktheory.com/theorytab/view/iosys/marisa-stole-the-precious-thing','https://ja.chordwiki.org/wiki/魔理沙は大変なものを盗んでいきました']},
  {id:'owen',t:'U.N.オーエンは彼女なのか？',a:'ZUN',y:2002,g:'toho',sec:'サビの最初の 4 小節',w:'東方紅魔郷',k:1,k2:2,b:155,lv:3,r:'GbM7,Ab Bbm,Eb/G GbM7,Ab Bbm',tip:'原曲の高さが鍵盤の半音の間にあるため、D♭ でも D でも正解です。電子ピアノなら、チューニングで合わせられます。',s:['https://www.hooktheory.com/theorytab/view/zun/u-n-owen-was-her','https://eyesjapan.hatenablog.com/entry/2012/12/06/151204']},
  {id:'septet',t:'亡き王女の為のセプテット',a:'ZUN',y:2002,g:'toho',sec:'サビの 8 小節（1:23 ごろから）',w:'東方紅魔郷',k:9,k2:10,b:145,lv:3,r:'D D,E F#m F#m B B D,E F#m',tip:'5・6 小節目の 2 が、基本と違って明るくなります。原曲の高さが半音の間にあるため、A でも B♭ でも正解です。',s:['https://eyesjapan.hatenablog.com/entry/2012/12/06/151204','https://www.hooktheory.com/theorytab/view/zun/septette-for-the-dead-princess']},
  /* ---- J ポップ ---- */
  {id:'cherry',t:'チェリー',a:'スピッツ',y:1996,g:'jpop',sec:'サビの最初の 4 小節',k:0,b:97,lv:1,r:'Am,Em F,C Am,Em F,C',tip:'ドが 1。白鍵だけで、弾き語りにもちょうどいい速さです。',s:['https://www.ufret.jp/song.php?data=41','https://www.hooktheory.com/theorytab/view/spitz/cherry']},
  {id:'tegami',t:'手紙 〜拝啓 十五の君へ〜',a:'アンジェラ・アキ',y:2008,g:'jpop',sec:'A メロの最初の 8 小節',k:8,b:126,lv:1,r:'Ab Eb Fm Db Ab Eb Db Ab',tip:'歌い出しの所です。サビは別の進行になります。',s:['https://www.ufret.jp/song.php?data=957','https://ja.chordwiki.org/wiki/手紙+～拝啓+十五の君へ～']},
  {id:'chiisana',t:'小さな恋のうた',a:'MONGOL800',y:2001,g:'jpop',sec:'サビの最初の 8 小節',k:11,b:218,lv:1,r:'E F# G#m D#m E B F# B',tip:'カバーが多い曲です。MONGOL800 の版で合わせてください。',s:['https://www.ufret.jp/song.php?data=798','https://saltmusic-score.com/chiisanakoinouta-score/']},
  {id:'secret',t:'secret base 〜君がくれたもの〜',a:'ZONE',y:2001,g:'jpop',sec:'サビの最初の 2 小節',k:6,b:72,lv:1,r:'B,C# D#m,F#',tip:'ZONE の版で合わせてください。アニメのカバー版は進行が違います。',s:['https://www.ufret.jp/song.php?data=1060','https://akogilog.com/zone-secret-base-hikikata/']},
  {id:'tentai',t:'天体観測',a:'BUMP OF CHICKEN',g:'jpop',sec:'サビの 8 小節',k:1,b:165,lv:2,r:'Db Db Bbm Db/Ab Gb Gb Bbm Ab',tip:'4 小節目は、コードは 1 のまま、低い音だけが 5 です。',s:['https://www.ufret.jp/song.php?data=638','https://hatsukoiclub.com/chord-analysis-89']},
  {id:'marigold',t:'マリーゴールド',a:'あいみょん',y:2018,g:'jpop',sec:'サビの最初の 8 小節',k:2,b:106,lv:2,r:'D A/C# Bm A G D/F#,Bm G A',tip:'ベースが 1 段ずつ下りていきます。ベースを追う練習に最適です。',s:['https://www.ufret.jp/song.php?data=44369','https://hatsukoiclub.com/chord-analysis-10']},
  {id:'hanauta',t:'怪獣の花唄',a:'Vaundy',y:2020,g:'jpop',sec:'サビの最初の 8 小節',k:2,b:150,lv:2,r:'G A Bm D/F# G A Bm D',tip:'4 小節目と 8 小節目は、同じコードで低い音だけが違います。',s:['https://www.ufret.jp/song.php?data=63482','https://hatsukoiclub.com/chord-analysis-130']},
  {id:'sakura',t:'さくら（独唱）',a:'森山直太朗',y:2003,g:'jpop',sec:'サビの最初の 4 小節',k:8,b:66,lv:2,r:'Ab,Eb Fm,Eb Db,Ab/C Bbm7,Eb',tip:'ピアノ 1 台の伴奏のお手本です。',s:['https://www.ufret.jp/song.php?data=918','https://tabatalabo.com/c-g-am-em']},
  {id:'lemon',t:'Lemon',a:'米津玄師',y:2018,g:'jpop',sec:'サビの最初の 4 小節',k:11,b:87,lv:3,r:'E,B F#,G#m E,B F#,D#',tip:'前半と後半で、最後の 1 つだけが違います。その 1 つが、この曲の切なさの芯です。',s:['https://www.ufret.jp/song.php?data=41824','https://www.hooktheory.com/theorytab/view/kenshi-yonezu/lemon']},
  {id:'dry',t:'ドライフラワー',a:'優里',y:2020,g:'jpop',sec:'サビの後ろの 4 小節',k:7,b:74,lv:3,r:'C,G B7,Em Am7 Cm,D',tip:'明るい 3 と、泣きの 4。飾りが 2 つとも入っています。',s:['https://www.ufret.jp/song.php?data=72495','https://er-music.jp/241/']},
  {id:'yoru',t:'夜に駆ける',a:'YOASOBI',y:2019,g:'jpop',sec:'1 番のサビの最初の 4 小節',k:3,b:130,lv:3,r:'AbM7,Bb7 Gm7,Cm7 AbM7,G7 Cm7,%,Bbm7,Eb7',tip:'最後のサビでは、キーが半音下がってから上がります。',s:['https://www.ufret.jp/song.php?data=56999','https://www.hooktheory.com/theorytab/view/yoasobi/racing-into-the-night']},
  {id:'marunouchi',t:'丸ノ内サディスティック',a:'椎名林檎',y:1999,g:'jpop',sec:'サビの最初の 2 小節（くり返し）',k:3,b:100,lv:3,r:'AbM7,G7 Cm7,Eb7',tip:'丸サ進行の名前のもと。1999 年のアルバム版で合わせてください。',s:['https://www.ufret.jp/song.php?data=1057','https://hatsukoiclub.com/chord-analysis-9']},
  {id:'himawari',t:'ひまわりの約束',a:'秦基博',g:'jpop',sec:'サビの最初の 4 小節',k:10,b:79,lv:3,r:'Bb,Eb F,F#dim Gm Fm7,Bb7',tip:'2 小節目の後ろで、ベースが半音上がります。',s:['https://www.ufret.jp/song.php?data=15140','https://hatsukoiclub.com/chord-analysis-12']},
  /* ---- 洋楽・ほか ---- */
  {id:'letitbe',t:'Let It Be',a:'The Beatles',y:1970,g:'west',sec:'A メロの最初の 4 小節',k:0,b:70,lv:1,r:'C,G Am,F C,G F,C',tip:'ドが 1。ピアノの伴奏そのものが曲の顔です。',s:['https://www.hooktheory.com/theorytab/view/the-beatles/let-it-be','https://www.pianote.com/blog/?p=15413']},
  {id:'standby',t:'Stand By Me',a:'Ben E. King',y:1961,g:'west',sec:'全体の 8 小節（ずっとくり返し）',k:9,b:120,lv:1,r:'A A F#m F#m D E A A',tip:'最初から最後までこの 8 小節。止まらずに弾く練習に向いています。',s:['https://www.hooktheory.com/theorytab/view/ben-e-king/stand-by-me','https://en.wikipedia.org/wiki/Stand_by_Me_(Ben_E._King_song)']},
  {id:'someone',t:'Someone Like You',a:'Adele',y:2011,g:'west',sec:'サビの 2 小節（くり返し）',k:9,b:67,lv:1,r:'A,E F#m,D',tip:'右手のアルペジオで弾くと、原曲の雰囲気になります。',s:['https://www.hooktheory.com/theorytab/view/adele/someone-like-you','https://en.wikipedia.org/wiki/Someone_like_You_(Adele_song)']},
  {id:'river',t:'River Flows in You',a:'Yiruma',y:2001,g:'west',sec:'主旋律の 2 小節（くり返し）',k:9,b:65,lv:1,r:'F#m,D A,E',tip:'左手アルペジオのお手本。速さは揺れるので、だいたいで合わせます。',s:['https://www.hooktheory.com/theorytab/view/yiruma/river-flows-in-you','https://www.pianote.com/blog/why-river-flows-in-you-is-so-popular/']},
  {id:'believin',t:"Don't Stop Believin'",a:'Journey',y:1981,g:'west',sec:'曲の頭の 8 小節（ずっとくり返し）',k:4,b:118,lv:1,r:'E B C#m A E B G#m A',tip:'3 つ目と 7 つ目だけが違います。',s:['https://www.hooktheory.com/theorytab/view/journey/dont-stop-believin',"https://en.wikipedia.org/wiki/Don't_Stop_Believin'"]},
  {id:'pachelbel',t:'カノン',a:'パッヘルベル',g:'west',sec:'全体（同じ低音のくり返し）',k:2,b:60,lv:1,r:'D A Bm F#m G D G A',tip:'カノン進行のもと。演奏によって速さが違います。',s:['https://en.wikipedia.org/wiki/Pachelbel%27s_Canon','https://www.hooktheory.com/theorytab/view/johann-pachelbel/canon-in-d-major']},
  {id:'senmeri',t:'戦場のメリークリスマス',a:'坂本龍一',y:1983,g:'west',sec:'主旋律の 4 小節',k:1,b:105,lv:2,r:'GbM7 Ab Bbm Bbm',tip:'456 進行。東方と同じ番号が、まったく違う静けさになります。',s:['https://www.hooktheory.com/theorytab/view/ryuchi-sakamoto/merry-christmas-mr-lawrence','https://ja.chordwiki.org/wiki/戦場のメリークリスマス']},
  {id:'johnny',t:'Johnny B. Goode',a:'Chuck Berry',y:1958,g:'west',sec:'歌の 12 小節',k:10,b:170,lv:2,r:'Bb Bb Bb Bb Eb Eb Bb Bb F F Bb Bb',tip:'12 小節で 1 周。弾けたら、ブルースの音で即興してみてください。',s:['https://www.hooktheory.com/theorytab/view/chuck-berry/johnny-b-goode','https://spytunes.com/johnny-b-goode-chords/']},
  {id:'twoofus',t:'Just the Two of Us',a:'Grover Washington Jr. feat. Bill Withers',y:1981,g:'west',sec:'曲の頭の 4 小節',k:8,b:96,lv:3,r:'DbM7,C7 Fm7,%,Ebm7,Ab7 DbM7,C7 Fm7',tip:'丸サ進行のもとになった曲です。',s:['https://www.hooktheory.com/theorytab/view/grover-washington-jr-and-bill-withers/just-the-two-of-us','https://en.wikipedia.org/wiki/Just_the_Two_of_Us_(Grover_Washington_Jr._song)']},
  {id:'flyme',t:'Fly Me to the Moon',a:'Frank Sinatra & Count Basie',y:1964,g:'west',sec:'歌の最初の 8 小節',k:0,b:118,lv:3,r:'Am7 Dm7 G7 CM7 FM7 Bm7b5 E7 Am7,A7',tip:'歌う人によってキーが違います。シナトラとカウント・ベイシーの版で。',s:['https://www.hooktheory.com/theorytab/view/frank-sinatra/fly-me-to-the-moon','https://learnjazzstandards.com/blog/fly-me-to-the-moon-chords']},
  {id:'howl',t:'人生のメリーゴーランド',a:'久石譲',g:'west',sec:'主旋律の最初の 8 小節（3 拍子）',w:'ハウルの動く城',k:10,b:161,beats:3,lv:3,r:'Cm7 D7 Gm7 Gm7 Cm7 F7 BbM7 Dm',tip:'3 拍子。左手は「ブン・チャッ・チャッ」です。',s:['https://www.hooktheory.com/theorytab/view/joe-hisaishi/merry-go-round-of-life','https://mikulele.hatenablog.com/entry/20120420/p1']},
  {id:'mario',t:'スーパーマリオブラザーズ（コースクリア）',a:'近藤浩治',y:1985,g:'west',sec:'最後の 3 つのコード',k:0,b:150,lv:3,r:'Ab Bb C C',tip:'キーの外の 2 つを通って、1 に着きます。',s:['https://www.mariowiki.com/Course_Clear_(Super_Mario_Bros.)','https://www.fachords.com/chord-progression/mario-cadence/']}
];

/* 原曲の高さのコード名 → 番号の記法。例: キー F の「Bb/D」→「IV/VI」 */
const RE_REAL=/^([A-G])([#b]?)([^/]*)(?:\/([A-G])([#b]?))?$/;
function realToDeg(tok,key){
  if(tok==='%') return '%'; const m=RE_REAL.exec(tok); if(!m) throw new Error('読めないコード: '+tok);
  const one=(L,a)=>{ const l=LET.indexOf(L), pc=mod(LPC[l]+accN(a),12); let d=mod(l-key.l,7), acc=mod(pc-key.pc-MAJ[d]+6,12)-6; if(Math.abs(acc)>1){ const i=mod(pc-key.pc,12); d=[0,1,1,2,2,3,3,4,5,5,6,6][i]; acc=i-MAJ[d]; } return (acc<0?'b':acc>0?'#':'')+ROM[d]; };
  return one(m[1],m[2])+m[3]+(m[4]?'/'+one(m[4],m[5]):'');
}
const songProg=s=>s.p||(s.p=s.r.split(/\s+/).map(b=>b.split(',').map(t=>realToDeg(t,KEYS[s.k])).join(',')).join(' '));
const songSegs=(s,k)=>progSegs(songProg(s),KEYS[k==null?s.k:k],{beats:s.beats||4}).segs;
const SONG=id=>SONGS.find(s=>s.id===id);
const LVN=['','番号の基本だけ','少し飾りあり','キーの外も出る'];
const ytURL=s=>'https://www.youtube.com/results?search_query='+encodeURIComponent(s.t+' '+s.a.replace(/（.*?）/g,'')+(s.g==='toho'&&s.a==='ZUN'?' 東方 原曲':''));
const songDone=id=>!!(REC.songs[id]&&REC.songs[id].st>=4);

/* 一覧の 1 行。取れた曲は番号の色が灯る */
function songRow(s,o){
  o=o||{}; const st=(REC.songs[s.id]||{}).st||0; const segs=songSegs(s).slice(0,8);
  return h('a',{class:'srow'+(st>=4?' lit':''),href:'#/songs/'+s.id,'data-swap':!!o.swap},h('div',{class:'sm'},h('b',{text:s.t}),h('span',{text:s.a+(s.w&&!/^原曲/.test(s.w)?'　'+s.w:'')})),
    h('div',{class:'stl','aria-hidden':'true'},segs.map(x=>h('i',{class:st>=4?'d'+x.ch.d:''}))),o.lv===false?null:h('em',{class:'slv',text:['','やさしい','ふつう','むずかしい'][s.lv]}));
}

/* ================= 曲ページ: 家 → ベース → コード → 合わせて弾く ================= */
function mountSong(host,s){
  const key=KEYS[s.k], segs=songSegs(s), root=h('div',{class:'song'}); let step=1, dead=false, mkey=(REC.songs[s.id]||{}).k??s.k; host.append(root);
  const rec=()=>REC.songs[s.id]||{}; const save=n=>{ if((rec().st||0)<n) REC.song(s.id,{st:n,d:today()}); };
  const alt=k=>k===s.k||(s.k2!=null&&k===s.k2);
  const yt=()=>h('a',{class:'b yt',href:ytURL(s),target:'_blank',rel:'noopener'},icon('out'),h('span',{text:'原曲を YouTube で探す'}));
  root.append(h('div',{class:'s-hd'},h('h2',{text:s.t}),h('p',{text:s.a+(s.y?'　'+s.y:'')+(s.w?'　'+s.w:'')}),h('p',{class:'s-sec'},h('b',{text:'取る所'}),h('span',{text:s.sec})),yt()));
  const steps=h('ol',{class:'s-steps'}), box=h('div',{class:'s-box'}); root.append(steps,box);
  const NAMES=['家の音','ベース','コード','弾く'];
  function nav(){ steps.replaceChildren.apply(steps,NAMES.map((n,i)=>h('li',null,h('button',{type:'button',class:(step===i+1?'on':'')+((rec().st||0)>i?' ok':''),onclick:()=>{ go(i+1); top(); }},h('b',{text:String(i+1)}),n)))); }
  const top=()=>steps.scrollIntoView({block:'start',behavior:calm()?'auto':'smooth'});
  function go(n){ stopAll(); step=n; nav(); box.replaceChildren(); [s1,s2,s3,s4][n-1](); }
  const nextB=(t,n)=>btn(t,'pri wide',()=>{ go(n); top(); },'next');
  const reveal=(t,fn)=>btn(t,'ghost sm',fn);

  function s1(){ const out=h('div',{class:'s-out'});
    const grid=h('div',{class:'k12'},KEYS.map((k,i)=>{ const b=h('button',{type:'button',class:isBlack(i)?'bk':'',text:noteName(k.pc,k)}); b.addEventListener('click',()=>{ hitNotes([48+i>=55?36+i+12:48+i,60+i],1.6,.6); if(alt(i)){ $$('button',grid).forEach(x=>x.classList.remove('ok','ng')); b.classList.add('ok'); mkey=i; save(1); REC.song(s.id,{k:i}); done(true,i); }
        else if(i===mod(s.k+9,12)){ b.classList.add('ng'); out.replaceChildren(h('p',{html:rich('近い。それは暗いほうの家 [6] です。この曲は [6] にも帰りますが、番号を振るときは、そこから黒鍵も数えて <strong>3 つ右</strong>を [1] にします。')})); }
        else { b.classList.add('ng'); out.replaceChildren(h('p',{text:'違うようです。原曲を止めて、「ここで終われる」と感じる音を鼻歌で伸ばしてから、もう一度。'})); } }); return b; }));
    const done=(ok,i)=>{ out.replaceChildren(h('p',{class:'good',html:rich('<strong>'+KEYS[i].name+'</strong> が [1]。'+(s.k2!=null?'この曲は、原曲の高さが半音の間にあるので、'+KEYS[s.k].name+' と '+KEYS[s.k2].name+' のどちらでも正解です。':'これで、残りの音に番号が振れます。'))}),figure({n:"1 2 3 4 5 6 7 1'",key:i,lab:'num',play:'このキーの音を聞く'}),nextB('ベースを取る',2)); };
    box.append(h('h3',{text:'家の音は、どれ？'}),h('p',{html:rich('原曲を流し、区切りの所で止めて、<strong>終われる音</strong>を鍵盤で探します。見つけた音を選んでください。')}),grid,out);
    if((rec().st||0)>=1){ const i=mkey; grid.children[i].classList.add('ok'); done(true,i); } else out.append(reveal('降参して答えを見る',()=>{ grid.children[s.k].classList.add('ok'); save(1); done(false,s.k); })); }

  /* ベース。長い曲は最初の 8 つまで */
  function s2(){ const Q=segs.slice(0,8), want=Q.map(x=>{ const r=mod(x.ch.bass.pc-key.pc,12), n=MAJ.indexOf(r); return n>=0?String(n+1):DEGL[r]; }); let ans=[], lock=false; const extra=Array.from(new Set(want.filter(w=>w.length>1)));
    const row=h('div',{class:'sls s'+want.length}), pad=h('div',{class:'epad nums n7'}), out=h('div',{class:'s-out'}); const K=KEYS[mkey];
    const cls=v=>'d'+v.replace(/[^1-7]/g,'')+(v.length>1?' alt':'');
    const draw=chk=>{ row.replaceChildren.apply(row,want.map((w,i)=>{ const a=ans[i], e=h('div',{class:'sl'+(a?' '+cls(a):'')+(i===ans.length&&!chk?' cur':'')+(chk?(a===w?' ok':' ng'):'')+(Q[i].t%(s.beats||4)===0&&i?' bar':'')},h('b',{text:a||''})); if(chk&&a!==w) e.append(h('small',{class:'dg '+cls(w),text:w})); return e; })); };
    const put=v=>{ if(lock||ans.length>=want.length) return; ans.push(v); const pc=mod(K.pc+DEGL.indexOf(v),12); hitNotes([36+pc,48+pc],.9,.7); draw(); if(ans.length===want.length){ lock=true; setTimeout(()=>!dead&&check(),350); } };
    const vals=['1','2','3','4','5','6','7'].concat(extra); pad.className='epad nums n'+(vals.length>7?8:7); vals.forEach(v=>pad.append(h('button',{type:'button',class:'nk '+cls(v),onclick:()=>put(v)},h('b',{text:v}),h('small',{text:noteName(K.pc+DEGL.indexOf(v),K)}))));
    const check=()=>{ const ok=ans.filter((a,i)=>a===want[i]).length; draw(true); save(2); out.replaceChildren(h('p',{class:ok===want.length?'good':'',html:ok===want.length?'<strong>全部正解。</strong>もう耳でベースが取れています。':'<strong>'+want.length+' 個中 '+ok+' 個。</strong>違った所を、もう一度原曲で聞いてみてください。'}),h('div',{class:'btns'},btn('正しいベースを聞く','sm ghost',null,'play'),btn('もう一度','sm ghost',()=>{ ans=[]; lock=false; out.replaceChildren(hint()); draw(); },'again')),nextB('コードを決める',3)); const pb=$('.b',out); pb.addEventListener('click',()=>togglePlay(pb,()=>bassSeq())); };
    const bassSeq=()=>({ev:Q.reduce((e,x)=>e.concat([{t:x.t,d:x.len*.95,m:36+mod(x.ch.bass.pc-key.pc+K.pc,12),v:.85},{t:x.t,d:x.len*.95,m:48+mod(x.ch.bass.pc-key.pc+K.pc,12),v:.6}]),[]),len:Q[Q.length-1].t+Q[Q.length-1].len,bpm:Math.min(s.b,120),fixed:true,onPos:b=>{ const i=Q.findIndex(x=>b>=x.t&&b<x.t+x.len); Array.from(row.children).forEach((e,j)=>e.classList.toggle('now',i===j)); },onStop:()=>Array.from(row.children).forEach(e=>e.classList.remove('now'))});
    const hint=()=>h('div',{class:'btns'},btn('1 つ消す','sm ghost',()=>{ if(!lock){ ans.pop(); draw(); } }),btn('1 つだけ教えて','sm ghost',()=>{ if(!lock) put(want[ans.length]); }),btn('ベースだけ鳴らす','sm ghost',function(){ togglePlay(this,bassSeq); },'play'));
    box.append(h('h3',{text:'ベースは、どう動く？'}),h('p',{html:rich('コードが変わる所の<strong>いちばん低い音</strong>を、'+(segs.length>8?'最初の 8 つだけ、':'')+'順に番号で押します。'+(extra.length?'キーの外の低い音が混ざっています（斜線の札）。':'')+'分からない音は、歌ってから鍵盤で探します。')}),row,pad,out); out.append(hint()); draw(); }

  function s3(){ save(3); const K=KEYS[mkey], sg=songSegs(s,mkey), odd=[]; sg.forEach(x=>{ if(!x.ch.dia&&!odd.some(o=>o.tok===x.ch.tok)) odd.push(x.ch); });
    const t=tilesOf(songProg(s),K,{cls:'big wrap'}), out=h('div',{class:'s-out'}); const type=PROGS.find(p=>songProg(s).replace(/M7|m7|7/g,x=>x==='m7'?'m':'').replace(/[ ,]+/g,' ').startsWith(p.p.replace(/M7|m7|7/g,x=>x==='m7'?'m':'').replace(/[ ,]+/g,' ')));
    const show=()=>{ out.replaceChildren(h('div',{class:'fg-tiles'},t,playProg({tiles:songProg(s),bpm:Math.min(s.b,132),pat:s.beats===3?'waltz':'two',beats:s.beats},K,t)),type?h('p',{html:rich('型は<strong>「'+type.n+'」</strong>。'+type.f+'。')}):null,h('p',{html:rich(s.tip)}),odd.length?h('p',{html:rich('斜線の札が、基本と違うコードです。'+odd.map(c=>'<strong>'+c.name+'</strong>').join('、')+'。<a href="#/why/c11">しくみを見る</a>')}):null,nextB('合わせて弾く',4)); };
    const uniq=[]; sg.forEach(x=>{ if(!uniq.some(u=>u.d===x.ch.d&&u.acc===x.ch.acc)) uniq.push(x.ch); });
    box.append(h('h3',{text:'右手のコードは？'}),h('p',{html:rich('まず基本どおりに当てはめます。[1][4][5] は明るい、[2][3][6] は暗い。原曲と一緒に弾いて、'+(odd.length?'<strong>濁る所が '+odd.length+' 種類</strong>あるはずです。':'そのまま合うはずです。'))}),h('div',{class:'guess'},uniq.filter(c=>!c.acc).sort((a,b)=>a.d-b.d).map(c=>{ const base=parseChord(ROM[c.d-1]+NATQ[c.d][0],K); return h('span',{class:'tile d'+c.d},h('b',{text:String(c.d)}),h('i',{text:base.name})); })),out);
    out.append(btn('答え合わせをする','pri wide',show)); }

  function s4(){ const P=songPlays(s); box.append(h('h3',{text:'合わせて弾く'}),h('p',{text:'上から順に。最後は、原曲を流して重ねます。'}),h('div',{class:'ways'},Object.keys(P).map((k,i)=>h('a',{class:'way',href:'#/songs/'+s.id+'/'+k},icon(P[k].ic),h('b',{text:P[k].n}),h('span',{text:P[k].s})))));
    const nx=SONGS.filter(x=>x.id!==s.id&&!songDone(x.id)&&x.lv<=s.lv+0).sort((a,b)=>(b.g===s.g)-(a.g===s.g))[0]; box.append(nx?h('div',{class:'s-nx'},h('p',{text:'つぎの 1 曲'}),songRow(nx,{swap:true})):null||'');
    box.append(h('details',{class:'src'},h('summary',{text:'コードの出典'}),h('p',{text:'公開されている採譜を 2 つ以上突き合わせました。公式の譜面ではないので、耳で聞いて違うと思ったら、あなたの耳を信じてください。'}),h('ul',null,s.s.map(u=>h('li',null,h('a',{href:u,target:'_blank',rel:'noopener',text:decodeURI(u).replace(/^https?:\/\/(www\.)?/,'')})))))); }
  go((rec().st||0)>=4?4:Math.min(4,(rec().st||0)+1));
  return {destroy(){ dead=true; stopAll(); root.remove(); }};
}
/* 曲を弾く画面（全画面）。4 つの弾き方 */
const songPlays=s=>{ const slow=Math.round(clamp(s.b>130?s.b/2:s.b*.7,46,96)); return {step:{n:'1 つずつ',s:'弾いたら次へ。押さえ方を確かめる',ic:'next'},slow:{n:'ゆっくり流して',s:'BPM '+slow+'。止まらずに弾く',ic:'play',bpm:slow},full:{n:'原曲の速さで',s:'BPM '+s.b+'。弾けたら原曲を流して重ねる',ic:'disc',bpm:s.b},jam:{n:'この上で即興',s:'伴奏は流れっぱなし。右手だけ',ic:'keys',bpm:s.b>150?Math.round(s.b/2):Math.round(s.b*.8)}}; };
function mountSongPlay(host,s,way){ const P=songPlays(s)[way], r=REC.songs[s.id]||{}, jam=way==='jam', w3=s.beats===3; if((r.st||0)<4) REC.song(s.id,{st:4,d:today()}); REC.mark('song');
  const g=mountStage(host,Object.assign({prog:songProg(s),key:r.k??s.k,bpm:P.bpm||72,step:way==='step',jam,pat:w3?'waltz':jam?'eight':'whole'},jam?{pool:s.g==='toho'?'toho':'penta',jlo:57,jhi:77}:{})); return g; }
