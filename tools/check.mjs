// 曲とレッスンのデータを機械で確かめる。使い方: node tools/check.mjs
//  1. 曲: 原曲の高さのコードから計算した番号が、採譜から控えた番号（下の表）と同じか
//  2. レッスン・定番進行・図: 書いてあるコードや音の記法が、すべて読めるか。メロディと伴奏の長さが合うか
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const dir = new URL('../site/js/', import.meta.url);
const ctx = { console, document: { querySelectorAll: () => [], addEventListener() {} }, localStorage: { getItem: () => null, setItem() {} }, matchMedia: () => ({ matches: false }), window: {}, navigator: {}, setTimeout, clearInterval, cancelAnimationFrame: () => {}, requestAnimationFrame: () => 0 };
vm.createContext(ctx);
const load = f => vm.runInContext(readFileSync(new URL(f, dir), 'utf8').replace("'use strict';", '').replace(/^(const|let) /gm, 'var '), ctx, { filename: f });
['core.js', 'audio.js', 'ui.js', 'listen.js', 'stage.js', 'ear.js', 'songs.js', 'lessons.js'].forEach(load);
const { SONGS, songProg, songSegs, KEYS, progSegs, parseSeq, noteTok, PROGS, PAT, LESSONS, EAR, POOLS } = ctx;

let bad = 0; const ng = (...a) => { bad++; console.log('NG', ...a); };
const EXPECT = {
  senbon: 'VIm,IV V,I VIm,IV V,I', asuno: 'VIm IV V I,V/VII', inochi: 'IV V VIm I', sand: 'VIm,IV V,I VIm,IV V,I', happy: 'IV,V I IV,V I', ama: 'VIm IV V I,V', ghost: 'VIm IV V I,V/VII',
  rolling: 'VIm V IV IV VIm V IIIm IV', karakuri: 'VIm,IIm7 V,IM7 VIm,IIm7 V,I', yomosugara: 'IV,V IIIm,VIm IIm7,V I,I/bVII', ai3: 'I V VIm IIIm IV IIIm,VIm IIm,IV V', charles: 'IV,V VIm,I', six: 'IV,V IIIm,VIm',
  king: 'VIm I IV III', taiyo: 'VIm V IV III', kyofu: 'IVM7,III7 VIm7,V IVM7,III7 VIm7,V IVM7,III7 VIm7,V IVM7,III7 VIm7,I', goodbye: 'IV,III7 VIm IV,III7 VIm',
  thesis: 'VIm,IIm V,I VIm,IIm V,I VIm,IIm V,I VIm,IIm V,VIm', getwild: 'VIm,IV V,I', guren: 'IV V VIm IIIm', butterfly: 'I V VIm IIIm IV I,VIm IV V', connect: 'IV V IIIm VIm', zenzen: 'VIm IV I V VIm IV V V,I', railgun: 'VIm IV V I,V/VII',
  godknows: 'IVM7 V IIIm VIm IIm IIIm VIm Vm7,I7', kaibutsu: 'IV V IIIm VIm IV III,III/#V VIm Vm,I',
  hartmann: 'IV,V VIm,%,%,V IV,V VIm', badapple: 'IV V VIm VIm', kanjo: 'IV V VIm VIm', koiiro: 'VIm VIm IV IV V V VIm VIm', knights: 'IV,V VIm IV,V VIm', native: 'VIm,IV V,I IIm,IIIm IV IV,V III IV,V VIm', gensokyo: 'IV I/III IIm,IIIm VI',
  marisa: 'VIm V #IVm7b5 #IVm7b5 IV V IV III7', owen: 'IVM7,V VIm,II/#IV IVM7,V VIm', septet: 'IV IV,V VIm VIm II II IV,V VIm',
  cherry: 'VIm,IIIm IV,I VIm,IIIm IV,I', tegami: 'I V VIm IV I V IV I', chiisana: 'IV V VIm IIIm IV I V I', secret: 'IV,V VIm,I', tentai: 'I I VIm I/V IV IV VIm V', marigold: 'I V/VII VIm V IV I/III,VIm IV V', hanauta: 'IV V VIm I/III IV V VIm I',
  sakura: 'I,V VIm,V IV,I/III IIm7,V', lemon: 'IV,I V,VIm IV,I V,III', dry: 'IV,I III7,VIm IIm7 IVm,V', yoru: 'IVM7,V7 IIIm7,VIm7 IVM7,III7 VIm7,%,Vm7,I7', marunouchi: 'IVM7,III7 VIm7,I7', himawari: 'I,IV V,#Vdim VIm Vm7,I7',
  letitbe: 'I,V VIm,IV I,V IV,I', standby: 'I I VIm VIm IV V I I', someone: 'I,V VIm,IV', river: 'VIm,IV I,V', believin: 'I V VIm IV I V IIIm IV', pachelbel: 'I V VIm IIIm IV I IV V', senmeri: 'IVM7 V VIm VIm', johnny: 'I I I I IV IV I I V V I I',
  twoofus: 'IVM7,III7 VIm7,%,Vm7,I7 IVM7,III7 VIm7', flyme: 'VIm7 IIm7 V7 IM7 IVM7 VIIm7b5 III7 VIm7,VI7', howl: 'IIm7 III7 VIm7 VIm7 IIm7 V7 IM7 IIIm', mario: 'bVI bVII I I'
};
for (const s of SONGS) {
  let p; try { p = songProg(s); } catch (e) { ng(s.id, e.message); continue; }
  if (!EXPECT[s.id]) ng(s.id, '控えの番号がない'); else if (p !== EXPECT[s.id]) ng(s.id, '\n  計算', p, '\n  控え', EXPECT[s.id]);
  const n = p.split(/[ ,]/).filter(x => x !== '%').length, segs = songSegs(s); if (segs.length !== n) ng(s.id, '読めないコードがある', segs.length, n);
  const real = s.r.split(/[ ,]/).filter(x => x !== '%').map(x => x.replace(/#/g, '♯').replace(/b(?!5)/g, '♭').replace('m7b5', 'm7(♭5)'));
  segs.forEach((x, i) => { if (x.ch.name !== real[i]) ng(s.id, 'コード名が原曲の表記と違う', x.ch.name, real[i]); });
  if (s.s.length < 2) ng(s.id, '出典が 2 つない');
}
const prog = (p, w, beats) => { const n = String(p).trim().split(/[\s,]+/).filter(x => x !== '%').length, g = progSegs(p, KEYS[0], { beats: beats || 4 }); if (g.segs.length !== n) ng(w, '読めないコード', p); return g; };
const seq = (str, w) => { for (const t of String(str).trim().split(/[\s]+/)) { const x = t.split(':')[0]; if (x === '_' || x === '|') continue; for (const y of x.split('+')) if (noteTok(y, KEYS[0]) == null) ng(w, '読めない音', y); } return parseSeq(str, KEYS[0]); };
PROGS.forEach(p => prog(p.p, p.id));
const fig = (f, w) => { if (!f) return; if (f.ch) prog(f.ch, w); if (f.tiles) { prog(f.tiles, w); if (f.pat && !PAT[f.pat]) ng(w, '伴奏の形', f.pat); } if (f.prog) prog(f.prog, w); if (f.n) seq(f.n, w); if (f.soft) seq(f.soft, w); if (f.roll) { const a = seq(f.roll, w); if (f.prog) { const b = prog(f.prog, w); if (Math.abs(a.len - b.len) > .02) ng(w, '図のメロディと伴奏の長さが違う', a.len, b.len); } } };
let cards = 0, min = 0;
for (const l of LESSONS) { min += l.m; l.c.forEach((c, i) => { cards++; const w = l.id + ' #' + (i + 1); fig(c.fig, w); (c.figs || []).forEach(f => fig(f, w));
  if (c.more && !/^c(0\d|1\d|2[0-2])$/.test(c.more)) ng(w, '章のリンク', c.more);
  if (c.k === 'quiz' && !(c.a[c.ok] != null)) ng(w, '答え'); if (c.k === 'notes') seq(c.seq, w);
  if (c.k === 'ear' && !(EAR[c.mode] && EAR[c.mode].lv[c.lv])) ng(w, '耳のレベル');
  if (c.k === 'stage' || c.k === 'echo') { const S = c.cfg; if (S.prog) { const g = prog(S.prog, w); if (S.tune) { const t = seq(S.tune, w); if (Math.abs(t.len - g.len) > .02) ng(w, 'メロディと伴奏の長さが違う', t.len, g.len); } } if (S.pat && !PAT[S.pat]) ng(w, '伴奏の形', S.pat); if (S.pool && !POOLS[S.pool]) ng(w, '音の組', S.pool); } }); }
console.log(bad ? bad + ' 件の間違い' : 'OK', '曲', SONGS.length, 'レッスン', LESSONS.length, 'カード', cards, '合計', min, '分');
process.exit(bad ? 1 : 0);
