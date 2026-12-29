'use strict';
/* ================= しくみ（理論の章） =================
   本文は theory.html にあり、開いたときに読み込む。章の中の <div data-w="名前"> は、figures.js / figures2.js の W.名前 が動く図に変える */
const CHAPS=[
  ['音のならび方',[['c01','鍵盤と 12 個の音','半音・全音、音の名前'],['c02','リズム','拍・小節・裏拍・シンコペーション'],['c03','音程','2 つの音の距離と、その響き'],['c04','スケールとキー','メジャーとマイナー、五度圏'],['c05','度数（番号）','番号ごとの役割。このアプリの土台']]],
  ['コード',[['c06','三和音','明るい・暗いを作る 3 つの音'],['c07','ダイアトニックと機能','安定・広がり・緊張'],['c08','転回形とつなぎ方','手を跳ばさない理由、分数コード'],['c09','セブンスと飾りの音','7、9、sus4 の響き'],['c10','定番コード進行','王道・小室・カノン・丸サの中身'],['c11','キーの外のコード','強い 3、泣きの 4、dim、転調'],['c12','マイナーキー','短調のコードと 3 つの短音階']]],
  ['耳コピ',[['c13','耳コピの手順','キー → ベース → コード → 確かめ'],['c14','耳を鍛えるトレーナー','音程やコードの種類まで、細かく鍛える']]],
  ['伴奏とアレンジ',[['c15','伴奏の設計とパターン','12 種類の伴奏の形を聞き比べる'],['c16','メロディにコードを付ける','鼻歌に伴奏を付ける'],['c17','ソロピアノに仕上げる','3 階建て・合いの手・構成']]],
  ['即興と作曲',[['c18','使える音を知る','ペンタトニックとコードの音'],['c19','フレーズの作り方','着地・問いと答え・モチーフ'],['c20','メロディを作る','山の作り方、非和声音'],['c21','曲を組み立てる','A メロ・B メロ・サビの設計'],['c22','作曲スケッチパッド','コードとメロディを並べて鳴らす']]],
  ['付録',[['ref','用語集・早見表・参考資料','言葉に迷ったら、ここ']]]
];
const CHAPL=[].concat.apply([],CHAPS.map(p=>p[1])); const CHAP=id=>CHAPL.find(c=>c[0]===id); const chapTitle=id=>(CHAP(id)||['',''])[1]; const chapNo=id=>id==='ref'?'付録':String(+id.slice(1));
const chapDone=id=>!!store.get('chk:done-'+id,false);
let TH=null;
async function theoryDoc(){ if(!TH){ const r=await fetch('theory.html?v='+(window.VER||'')); if(!r.ok) throw new Error('HTTP '+r.status); TH=new DOMParser().parseFromString(await r.text(),'text/html'); } return TH; }

function viewWhy(host){
  host.append(h('header',{class:'top pg'},h('h1',{text:'しくみ'})),h('p',{class:'lead2',text:'「なぜ？」と思ったときに開く、音楽理論の章です。レッスンだけで弾けるようになるので、順番に全部読む必要はありません。'}));
  CHAPS.forEach(([t,cs])=>host.append(h('section',{class:'chs'},h('h2',{text:t}),cs.map(c=>h('a',{class:'chr'+(chapDone(c[0])?' ok':''),href:'#/why/'+c[0]},h('i',{text:c[0]==='ref'?'A':chapNo(c[0])}),h('span',null,h('b',{text:c[1]}),h('small',{text:c[2]})),chapDone(c[0])?icon('check'):null)))));
}
function mountChapter(host,id,app){
  let dead=false; const box=h('div',{class:'why'},h('p',{class:'loading',text:'読み込んでいます…'})); host.append(box); keyFns.length=0;
  const ks=h('select',{class:'keysel','aria-label':'キー'},KEYS.map((k,i)=>h('option',{value:i,text:k.name}))); ks.value=String(KEYS.indexOf(KEY)); ks.addEventListener('change',()=>setKey(+ks.value)); const rs=h('select',{class:'ratesel','aria-label':'手本の速さ'},RATES.map(r=>h('option',{value:r,text:r+' 倍'}))); rs.value=String(TR.rate); rs.addEventListener('change',()=>setRate(+rs.value)); app.slot(h('div',{class:'ksl'},h('label',null,'速さ',rs),h('label',null,'キー',ks)));
  theoryDoc().then(doc=>{ if(dead) return; const src=doc.getElementById(id); if(!src) throw new Error('章が見つかりません'); const v=document.importNode(src,true); v.hidden=false; $$('.eyebrow,h1,h2.vt',v).forEach(e=>e.remove());
    const hs=$$('h2',v); hs.forEach((e,i)=>{ e.id='s'+i; }); const toc=hs.length>2?h('details',{class:'toc2'},h('summary',{text:'この章の目次'}),hs.map((e,i)=>h('button',{type:'button',onclick:()=>e.scrollIntoView({block:'start',behavior:calm()?'auto':'smooth'})},e.textContent))):null;
    const n=CHAPL.findIndex(c=>c[0]===id), nx=CHAPL[n+1], uses=LESSONS.filter(l=>l.c.some(c=>c.more===id));
    box.replaceChildren(h('header',{class:'vh'},h('p',{class:'kind',text:id==='ref'?'付録':'第 '+chapNo(id)+' 章'}),h('h2',{class:'hero',text:chapTitle(id)})),toc||'',v);
    $$('[data-w]',v).forEach(el=>{ const fn=W[el.dataset.w]; if(!fn) return; el.classList.add('w'); const cfg=h('div'); cfg.append.apply(cfg,Array.from(el.childNodes)); if(el.dataset.title) el.append(h('div',{class:'w-h',text:el.dataset.title})); const b=h('div',{class:'w-b'}); el.append(b);
      try{ fn(b,el,cfg); }catch(e){ console.error(e); b.append(h('div',{class:'info',text:'この図の表示に失敗しました：'+e.message})); } });
    wireInline(v); (function(w){ let t; while((t=w.nextNode())) if(/\d [ぁ-んァ-ヶ一-龠]/.test(t.data)) t.data=nb(t.data); })(document.createTreeWalker(v,NodeFilter.SHOW_TEXT));
    const mk=()=>btn(chapDone(id)?'読んだ印を外す':'読んだ',chapDone(id)?'ghost wide':'pri wide',()=>{ store.set('chk:done-'+id,!chapDone(id)); const b=mk(); $('.ch-end .rd',box).replaceChildren(b); },'check');
    box.append(h('div',{class:'ch-end'},uses.length?h('div',{class:'ch-u'},h('h3',{text:'この章を使うレッスン'}),uses.map(l=>h('a',{class:'lrow d'+l.s+(isDone(l.id)?' ok':''),href:'#/l/'+l.id},h('i',{text:l.id}),h('b',{text:l.t})))):null,id==='ref'?null:h('div',{class:'rd'},mk()),nx?h('a',{class:'b ghost wide','data-swap':true,href:'#/why/'+nx[0]},icon('next'),h('span',{text:'次の章：'+nx[1]})):null));
  }).catch(e=>{ console.error(e); if(!dead) box.replaceChildren(h('p',{class:'loading',text:'読み込めませんでした。通信を確かめて、もう一度開いてください。'})); });
  return {title:chapTitle(id),destroy(){ dead=true; stopAll(); keyFns.length=0; box.remove(); }};
}
