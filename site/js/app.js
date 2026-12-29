'use strict';
/* ================= 起動と画面の切り替え =================
   #/ 道のり  #/play 弾く  #/ear 耳  #/songs 曲  #/why しくみ … 下のタブ
   #/l/1-1 レッスン  #/play/4536 伴奏  #/jam/4536 即興  #/echo まねっこ  #/qa 問いと答え  #/ear/deg  #/songs/senbon  #/my/new 耳コピ帳  #/why/c07 章 … 全画面の層
   古いリンク（#c07）は章へ送る */
const TABS=[['','道のり','road'],['play','弾く','keys'],['ear','耳','ear'],['songs','曲','disc'],['why','しくみ','book']];
const $view=$('#view'), $layer=$('#layer'), $tabs=$('#tabs'); let curTab=null, curLayer=null, layerObj=null, depth=0, swapping=false; const tops={};
const app={
  settings, refresh(){ tops[curTab]=$view.scrollTop; drawTab(curTab); },
  gear(fn){ const s=$('.l-gear',$layer); if(!s) return; s.replaceChildren(); if(fn) s.append(btn(null,'icon',fn,'gear')); },
  slot(el){ const s=$('.l-gear',$layer); if(s) s.replaceChildren(el); }
};
TABS.forEach(([id,t,ic])=>$tabs.append(h('a',{href:'#/'+id,'data-t':id,onclick:()=>{ if(curTab===id) $view.scrollTo({top:0,behavior:calm()?'auto':'smooth'}); }},icon(ic),h('span',{text:t}))));

function drawTab(id){ curTab=id; $view.replaceChildren(); const v=h('div',{class:'page p-'+(id||'road')}); $view.append(v); ({'':viewRoad,play:viewPlay,ear:viewEar,songs:viewSongs,why:viewWhy})[id](v,app); $view.scrollTop=tops[id]||0; $$('a',$tabs).forEach(a=>{ const on=a.dataset.t===id; a.classList.toggle('on',on); if(on) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); }); }
function closeLayer(){ if(layerObj){ try{ layerObj.destroy(); }catch(e){ console.error(e); } layerObj=null; } curLayer=null; $layer.replaceChildren(); $layer.hidden=true; $layer.className=''; document.body.classList.remove('has-layer'); }
function openLayer(hash,title,up,mk,cls){ closeLayer(); curLayer=hash; $layer.hidden=false; $layer.className='ly '+(cls||''); document.body.classList.add('has-layer'); const tt=h('h1',{class:'l-t',text:title||''}), body=h('div',{class:'l-b'});
  $layer.append(h('header',{class:'l-h'},btn(null,'icon',()=>{ if(depth>0) history.back(); else swap(up); },'back'),tt,h('div',{class:'l-gear'})),body); $('.icon',$layer).setAttribute('aria-label','もどる'); layerObj=mk(body)||{destroy(){}}; if(layerObj.title) tt.textContent=layerObj.title; if(layerObj.openSet&&!$('.l-gear *',$layer)) app.gear(()=>layerObj.openSet()); }

function route(){
  const raw=location.hash.replace(/^#/,''); if(/^(c\d\d|ref)$/.test(raw)){ swap(raw==='c23'?'#/':'#/why/'+raw); return; } if(raw==='home'){ swap('#/'); return; }
  const p=raw.replace(/^\//,'').split('/'), a=p[0]||'', b=p[1]?decodeURIComponent(p[1]):''; stopAll(); micStop(); wake(false); $$('.sheet-bg').forEach(e=>e.remove());
  const key='#/'+p.join('/');
  const tabFor={l:'',jam:'play',echo:'play',qa:'play',my:'songs'}; const tab=a in tabFor?tabFor[a]:TABS.some(t=>t[0]===a)?a:''; const layered=(a in tabFor)||(!!b&&tab===a&&a!=='');
  if(curTab!=null&&!curLayer) tops[curTab]=$view.scrollTop;
  if(!layered){ closeLayer(); drawTab(tab); document.title=(tab?TABS.find(t=>t[0]===tab)[1]+' ｜ ':'')+'番号で弾くピアノ'; return; }
  if(curTab!==tab&&!curLayer) drawTab(tab);
  if(a==='l') openLayer(key,'','#/',el=>mountLesson(el,b,app),'');
  else if(a==='play'||a==='jam'){ const P=PROG(b); if(!P){ swap('#/play'); return; } openLayer(key,P.n,'#/play',el=>mountPlay(el,P,a==='jam'),'full'); }
  else if(a==='echo'||a==='qa') openLayer(key,a==='qa'?'問いと答え':'まねっこ','#/play',el=>mountTalk(el,a==='qa'),'');
  else if(a==='ear'&&EAR[b]) openLayer(key,EAR[b].n,'#/ear',el=>{ const w=h('div',{class:'earw'}); el.append(w); const m=mountEar(w,{mode:b,n:10,back:()=>{ location.hash='#/ear'; }}); m.openSet=()=>earSettings(b,m); return m; },'');
  else if(a==='songs'&&SONG(b)&&songPlays(SONG(b))[p[2]]) openLayer(key,SONG(b).t,'#/songs/'+b,el=>mountSongPlay(el,SONG(b),p[2]),'full');
  else if(a==='songs'&&SONG(b)) openLayer(key,'曲を取る','#/songs',el=>{ const w=h('div',{class:'pad'}); el.append(w); return mountSong(w,SONG(b)); },'');
  else if(a==='my'&&(p[2]==='play'||p[2]==='jam')&&MINE.get(b)&&MINE.get(b).bars.length) openLayer(key,MINE.get(b).t||'名前のない曲','#/my/'+b,el=>mountMinePlay(el,b,p[2]==='jam'),'full');
  else if(a==='my') openLayer(key,'耳コピ帳','#/songs',el=>{ const w=h('div',{class:'pad'}); el.append(w); return mountMine(w,b,app); },'');
  else if(a==='why'&&CHAP(b)) openLayer(key,chapTitle(b),'#/why',el=>mountChapter(el,b,app),'');
  else { swap('#/'+tab); return; }
  document.title=($('.l-t',$layer)||{textContent:''}).textContent+' ｜ 番号で弾くピアノ';
}
/* 「もどる」で帰れる深さを、履歴の各ページに番号で付けておく。同じ層の中の「次へ」は履歴を増やさずに入れ替える */
function swap(hash){ swapping=true; location.replace(hash); }
try{ if(history.state&&history.state.n!=null) depth=history.state.n; else history.replaceState({n:0},''); }catch(e){}
window.addEventListener('hashchange',()=>{ const s=history.state; if(s&&s.n!=null) depth=s.n; else { if(!swapping) depth++; try{ history.replaceState({n:depth},''); }catch(e){} } swapping=false; route(); });
document.addEventListener('click',e=>{ const a=e.target.closest&&e.target.closest('a[data-swap]'); if(a){ e.preventDefault(); swap(a.getAttribute('href')); } });

/* ---- 弾く ---- */
function viewPlay(host){
  let mode=store.get('pmode','play'); const body=h('div'); host.append(h('header',{class:'top pg'},h('h1',{text:'弾く'})),pills([['play','伴奏する'],['jam','即興する']],mode,v=>{ mode=v; store.set('pmode',v); draw(); },'wide2'),body);
  function draw(){ body.replaceChildren(h('p',{class:'lead2',text:mode==='jam'?'伴奏は流れっぱなし。色のついた鍵盤を、右手で好きに弾きます。':'番号に合わせて両手で伴奏します。1 つずつ確かめてから、流して弾きます。'}));
    if(mode==='jam') body.append(h('div',{class:'duo'},h('a',{class:'dcard',href:'#/echo'},h('b',{text:'まねっこ'}),h('span',{text:'聞いて、すぐ弾き返す'})),h('a',{class:'dcard',href:'#/qa'},h('b',{text:'問いと答え'}),h('span',{text:'自分のフレーズで返す'}))));
    body.append(h('div',{class:'plist'},PROGS.map(p=>h('a',{class:'prow2',href:'#/'+mode+'/'+p.id},h('div',{class:'pr-h'},h('b',{text:p.n}),h('span',{text:p.f})),tilesOf(p.p.split(' ').slice(0,8).join(' '),KEYS[0],{name:false}),h('small',{html:p.g})))));
    body.append(h('a',{class:'addrow',href:'#/my/new'},h('b',{text:'＋ 自分で並べる'}),h('span',{text:'好きな曲の番号を並べて、伴奏と即興ができます'}))); }
  draw(); }
function mountPlay(el,P,jam){
  const pf=store.get('pf:'+(jam?'jam':'play'),{}); const s=mountStage(el,Object.assign({prog:P.p,key:0,bpm:jam?88:72,pat:jam?'eight':'whole',step:false,jam,pool:P.id==='blues'?'blues':P.id==='4566'?'toho':P.id==='andal'?'harm':'penta',jlo:jam?57:60,jhi:jam?77:79},{key:pf.key||0,pat:pf.pat&&PAT[pf.pat]?pf.pat:jam?'eight':'whole',bpm:pf.bpm||(jam?88:72)},{goal:4,onGoal:()=>{ REC.mark('play'); toast('4 周。きょうの「手」はできました'); }}));
  const d=s.destroy; return {title:P.n,openSet:s.openSet,destroy(){ const S=s.S; store.set('pf:'+(jam?'jam':'play'),{key:S.key,pat:S.pat,bpm:S.bpm}); d(); }};
}
function mountTalk(el,qa){ const w=h('div',{class:'pad'}); el.append(w); let m=null, lv=1, k=0; const box=h('div'); const mk=()=>{ if(m) m.destroy(); box.replaceChildren(); m=mountEcho(box,{qa,easy:lv===0,key:k,rounds:4,prog:pick(['I VIm IV V','VIm IV V I','IV V IIIm VIm','I V VIm IV']),onDone:()=>REC.mark('play')}); };
  w.append(h('p',{class:'lp',html:rich(qa?'2 小節の問いに、2 小節で答えます。使うのは色のついた 5 つの音だけ。<strong>最後が [1] になる</strong>と、答えらしく聞こえます。':'2 小節聞いたら、次の 2 小節でまねします。分からなければ、リズムだけでもまねしてください。')}),pills([[0,'短い'],[1,'ふつう']],lv,v=>{ lv=v; mk(); }),box); mk();
  return {openSet(){ sheet('設定',s=>{ const sel=h('select',{'aria-label':'キー'},KEYS.map((x,i)=>h('option',{value:i,text:x.name+' メジャー'}))); sel.value=k; sel.addEventListener('change',()=>{ k=+sel.value; mk(); }); s.append(field('キー',sel)); }); },destroy(){ if(m) m.destroy(); }}; }

/* ---- 耳 ---- */
const EG={deg:[[5,100]],bass:[[6,30],[4,22],[5,26],[1,18]],type:[[4,100],[5,100],[3,100],[6,100]],tri:[[1,100],[6,55]],mel:[[1,26,0],[3,26,34],[5,26,68]]};
function viewEar(host){ host.append(h('header',{class:'top pg'},h('h1',{text:'耳'})),h('p',{class:'lead2',html:rich('絶対音感は要りません。鍛えるのは、<strong>家の音 [1] からの番号を聞く力</strong>。1 セット 10 問、3 分ほどです。')}));
  host.append(h('div',{class:'elist'},Object.keys(EAR).map((k,i)=>{ const M=EAR[k], s=earSt(k); const r=s.all?Math.round(s.ok/s.all*100):null; return h('a',{class:'erow',href:'#/ear/'+k},h('span',{class:'eg','aria-hidden':'true'},EG[k].map(([d,p,q])=>h('i',{class:'d'+d,style:'height:'+p+'%;margin-bottom:'+(q||0)+'%'}))),h('span',{class:'er-m'},h('b',{text:M.n}),h('small',{text:M.s}),h('em',{text:M.use})),h('span',{class:'er-l'},h('b',{text:'Lv '+(s.lv+1)}),h('span',{class:'lvb'},M.lv.map((_,j)=>h('i',{class:j<=s.lv?'on':''}))),r!=null?h('small',{text:'正解率 '+r+'%'}):null)); })));
  host.append(h('p',{class:'note2',text:'音程やコードの種類まで細かく鍛えたいときは、「しくみ」の第 14 章にもっと種目があります。'})); }
function earSettings(k,m){ sheet(EAR[k].n+'の設定',(s,close)=>{ s.append(field('レベル',pills(EAR[k].lv.map((l,i)=>[i,(i+1)+'　'+l[0]]),m.lv,v=>{ m.setLv(v); close(); }),'8 問以上で 8 割当たると、自動で上がります')); if(k!=='tri') s.append(field('キー',pills([['fix','ずっと C'],['move','毎回変える']],m.keyMode,v=>m.setKeyMode(v)),'慣れたら「毎回変える」に。どのキーでも番号で聞こえるようになります')); s.append(field('番号の下の名前',pills([['cde','C D E'],['doremi','ドレミ']],LABEL.mode==='cde'?'cde':'doremi',v=>{ LABEL.mode=v; store.set('label',v); }))); }); }

/* ---- 曲 ---- */
function viewSongs(host){
  let g=store.get('sg','all'), lv=store.get('slv',0); const list=h('div',{class:'slist'}); const n=SONGS.filter(s=>songDone(s.id)).length; host.append(h('header',{class:'top pg'},h('h1',{text:'曲'}),h('span',{class:'cnt',text:n+' / '+SONGS.length+' 曲'})),h('p',{class:'lead2',text:'原曲を聞きながら、家の音 → ベース → コードの順に自分で取って、答え合わせします。取れた曲は色が灯ります。'}));
  const mine=MINE.all(); host.append(h('section',{class:'mylist'},h('a',{class:'addrow',href:'#/my/new'},h('b',{text:'＋ 耳コピ帳に書く'}),h('span',{text:'ここにない曲を取って、番号で書きとめる'})),mine.map(x=>h('div',{class:'mrow2'},h('a',{class:'srow lit',href:'#/my/'+x.id},h('div',{class:'sm'},h('b',{text:x.t||'名前のない曲'}),h('span',{text:KEYS[x.k].name+' が 1　BPM '+x.b})),h('div',{class:'stl'},progSegs(mineProg(x),KEYS[x.k]).segs.slice(0,8).map(s=>h('i',{class:'d'+s.ch.d})))),btn(null,'icon sm2',()=>{ sheet('消しますか？',(s,close)=>{ s.append(h('p',{text:'「'+(x.t||'名前のない曲')+'」を耳コピ帳から消します。元には戻せません。'}),h('div',{class:'btns'},btn('消す','pri',()=>{ MINE.del(x.id); close(); app.refresh(); }),btn('やめる','ghost',close))); }); },'close')))));
  host.append(pills(GENRES,g,v=>{ g=v; store.set('sg',v); draw(); },'gen'),pills([[0,'ぜんぶ'],[1,'やさしい'],[2,'ふつう'],[3,'むずかしい']],lv,v=>{ lv=v; store.set('slv',v); draw(); },'gen'),list);
  function draw(){ const l=SONGS.filter(s=>(g==='all'||s.g===g)&&(!lv||s.lv===lv)).slice().sort((a,b)=>a.lv-b.lv); list.replaceChildren.apply(list,l.length?l.map(s=>songRow(s)):[h('p',{class:'note2',text:'この組み合わせの曲は、まだありません。'})]); } draw();
  host.append(h('p',{class:'note2',text:'載せているのは、公開されている採譜を 2 つ以上突き合わせて一致した区間のコードだけです。歌詞とメロディは載せていません。'})); }

/* ---- 設定 ---- */
function settings(){ sheet('設定',(s,close)=>{
    const v=h('input',{type:'range',min:0,max:100,value:Math.round(AU.vol*100),'aria-label':'音量'}); v.addEventListener('input',()=>{ AU.vol=v.value/100; store.set('vol',AU.vol); if(AU.out) AU.out.gain.value=AU.vol; }); v.addEventListener('change',()=>hitNotes([60,64,67],1.2,.6));
    s.append(field('音量',v),field('鍵盤の文字',pills([['cde','C D E'],['doremi','ドレミ'],['num','番号']],LABEL.mode,x=>{ LABEL.mode=x; store.set('label',x); app.refresh(); })),field('お手本の速さ',pills(RATES.map(r=>[r,r+' 倍']),TR.rate,r=>setRate(r)),'レッスンの「聞く」と、「しくみ」の手本に効きます'));
    s.append(h('div',{class:'about'},h('b',{text:'ホーム画面に置くと、アプリのように全画面で使えます'}),h('p',{text:'iPhone は Safari の共有ボタン →「ホーム画面に追加」。Android は Chrome のメニュー →「ホーム画面に追加」。'}),h('b',{text:'マイクについて'}),h('p',{text:'「弾くと進む」を押したときだけ、手元のピアノの音を聞き取ります。音はこの端末の中で調べるだけで、録音も送信もしません。'}),h('b',{text:'記録について'}),h('p',{text:'進み具合と耳コピ帳は、このブラウザの中だけに保存されます。'})));
    s.append(btn('記録をすべて消す','ghost sm',()=>sheet('記録を消しますか？',(q,c2)=>{ q.append(h('p',{text:'レッスンの印、耳の成績、曲の記録、耳コピ帳をすべて消します。元には戻せません。'}),h('div',{class:'btns'},btn('消す','pri',()=>{ Object.keys(localStorage).filter(k=>k.startsWith('pt:')).forEach(k=>localStorage.removeItem(k)); location.hash='#/'; location.reload(); }),btn('やめる','ghost',c2))); }))); }); }

/* ---- 起動 ---- */
(function boot(){
  setRate(TR.rate); const k=+store.get('key',0); if(KEYS[k]) KEY=KEYS[k];
  route(); document.documentElement.classList.add('ready');
  document.documentElement.classList.toggle('kp',!!KP);
  /* 2 回目からは通信がなくても開けるように、最初の 1 回だけ、使うファイルを控えに入れる */
  if('serviceWorker' in navigator&&window.isSecureContext){ const first=!navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js').catch(()=>{});
    if(first) navigator.serviceWorker.addEventListener('controllerchange',()=>{ performance.getEntriesByType('resource').map(r=>r.name).filter(u=>u.startsWith(location.origin)||/^https:\/\/fonts\./.test(u)).concat('./','theory.html','manifest.webmanifest').forEach(u=>{ fetch(u,{mode:/fonts\./.test(u)?'cors':'same-origin'}).catch(()=>{}); }); },{once:true}); }
})();
