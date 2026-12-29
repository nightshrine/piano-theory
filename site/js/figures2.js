'use strict';
/* ================= メロディの自動生成（お手本・たたき台用） ================= */
function scalePool(key,type,lo,hi){
  const iv=type==='blues'?[0,3,5,6,7,10]:type==='majpent'?[0,2,4,7,9]:MAJ; const out=[];
  for(let m=lo;m<=hi;m++) if(iv.includes(mod(m-key.pc,12))) out.push(m); return out;
}
const RHY=[[0,2,3,4,6],[0,3,4,6,7],[0,2,4,5,6],[0,1,2,4,6],[0,4,6],[0,2,4],[0,3,6],[1,2,4,6,7]];
function genMelody(segs,len,o){
  o=o||{}; const K=o.key||KEY, lo=o.lo!=null?o.lo:K.tonic+4, hi=o.hi!=null?o.hi:K.tonic+19, pool=o.pool?o.pool.filter(m=>m>=lo&&m<=hi):scalePool(K,o.scale||'major',lo,hi);
  const chordAt=t=>{ let s=segs[0]; for(const g of segs) if(t>=g.t-1e-6) s=g; return s.ch; };
  const bars=Math.round(len/4), rA=pick(RHY.slice(0,4)), rB=pick(RHY); let prev=pool[Math.floor(pool.length/2)]; const out=[];
  const near0=(arr,x)=>arr.slice().sort((a,b)=>Math.abs(a-x)-Math.abs(b-x));
  for(let b=0;b<bars;b++){
    const last=(b+1)%4===0, r=last?[0,2,4]:(b%2===0?rA:(Math.random()<.6?rA:rB));
    r.forEach((st,i)=>{ const t=b*4+st*.5, strong=st===0||st===4, ch=chordAt(t);
      let cand=strong?pool.filter(m=>ch.pcs.includes(mod(m,12))===!o.wrong):pool; if(!cand.length) cand=pool;
      const jump=strong?(o.wrong?9:5):3;
      let near=cand.filter(m=>Math.abs(m-prev)<=jump&&(strong||m!==prev)); if(!near.length) near=near0(cand,prev).slice(0,2);
      let m=pick(near);
      if(last&&i===r.length-1&&!o.wrong){ const fin=pool.filter(x=>ch.pcs.includes(mod(x,12))); if(fin.length) m=near0(fin,prev)[0]; }
      const nxt=i<r.length-1?r[i+1]:8; out.push({t,d:(nxt-st)*.5,m}); prev=m; });
  }
  return out;
}

/* ================= 14章: 耳トレ ================= */
W.eartrain=(body,el)=>{
  const only=el.dataset.mode;
  const MODES=[['degree','度数'],['interval','音程'],['quality','コードの種類'],['prog','コード進行'],['melody','メロディ']];
  const LV={degree:[['1・3・5 だけ',[0,2,4]],['1〜5',[0,1,2,3,4]],['7 音ぜんぶ',[0,1,2,3,4,5,6]]],
    interval:[['4 種類',[2,4,7,12]],['7 種類',[1,2,3,4,5,7,12]],['12 種類',[1,2,3,4,5,6,7,8,9,10,11,12]]],
    quality:[['メジャー / マイナー',['','m']],['＋ dim / aug',['','m','dim','aug']],['セブンス 4 種',['M7','7','m7','m7b5']]],
    prog:[['I・IV・V',['I','IV','V']],['＋ VIm',['I','IV','V','VIm']],['6 種類',['I','IIm','IIIm','IV','V','VIm']]],
    melody:[['3 音',3],['4 音',4],['5 音',5]]};
  const INTRO={degree:'カデンツ（I–IV–V–I）でキーを耳に入れてから 1 音が鳴ります。その音がキーの何番目かを当てます。',
    interval:'2 つの音が順番に、次に同時に鳴ります。距離（音程）を当てます。',quality:'コードが 1 つ鳴ります。種類を当てます。',
    prog:'カデンツのあと、4 つのコードが 1 つずつ鳴ります。順番に当てます。',melody:'カデンツのあと、短いメロディが鳴ります。手元のピアノで同じ音を探し、度数（キーの何番目か）を順に選びます。'};
  const DEGTXT=['主音。完全に落ち着く「家」の音。','主音のすぐ上。1 へ下りたがる。','明るさを決める安定した音。','3 へ半音で下りたがる。','主音の次に安定した、力強い音。','5 へ下りたがる。少し切ない。','主音へ半音で上がりたがる（導音）。'];
  let mode=only||'degree', lv=0, q=null, done=true, randKey=false, qKey=KEY, input=[];
  const stats=store.get('ear',{});
  const qEl=h('div',{class:'ear-q'}), ans=h('div',{class:'ans'}), slots=h('div',{class:'slots'}), fb=h('div',{class:'fb'}), sc=h('div',{class:'score'}), lvSeg=h('div',{class:'row'});
  const kb=makeKB({lo:53,hi:84});
  const mkB=(t,c)=>h('button',{class:'btn'+(c?' '+c:''),type:'button',text:t});
  const bNew=mkB('出題する','pb'), bAgain=mkB('もう一度聞く'), bCad=mkB('キーを耳に入れる'), bBass=mkB('ベースだけ聞く'), bHint=mkB('最初の音を見る'), bClr=mkB('入力を消す'), bSee=mkB('合図の鍵盤を見る');
  const cf=cadFig(()=>q?qKey:KEY), cadBox=h('div',{class:'wsec'},h('div',{class:'wh',text:'「キーを耳に入れる」合図（I–IV–V–I）で押している鍵盤'}),cf.el,
    h('div',{class:'info',text:'うすい青が左手、色つきが右手です。合図が鳴っている間、鳴っているコードの鍵盤が黄色く光ります。問題の音は、ここには出ません。'})); cadBox.hidden=true;
  const sk=()=>mode+lv;
  function score(ok){ const s=stats[sk()]||(stats[sk()]={ok:0,n:0,st:0,best:0});
    if(ok!=null){ s.n++; if(ok){ s.ok++; s.st++; s.best=Math.max(s.best,s.st); } else s.st=0; store.set('ear',stats); }
    sc.textContent=s.n?('正解 '+s.ok+' / '+s.n+'（'+Math.round(100*s.ok/s.n)+'%）　連続 '+s.st+'　最高 '+s.best):'この設定ではまだ記録がありません'; }
  function renderLv(){ lvSeg.replaceChildren(h('span',{class:'lab',text:'難しさ'}),segBtns(LV[mode].map((x,i)=>[i,x[0]]),v=>{ lv=v; idle(); },lv)); }
  function idle(){ stopAll(); q=null; done=true; input=[]; ans.replaceChildren(); slots.replaceChildren(); fb.textContent=''; fb.className='fb'; qEl.textContent=INTRO[mode];
    kb.el.hidden=true; kb.clear(); bBass.hidden=mode!=='prog'; bHint.hidden=mode!=='melody'; bClr.hidden=mode!=='melody'&&mode!=='prog'; bCad.hidden=mode==='interval'||mode==='quality'; bSee.hidden=bCad.hidden; if(bSee.hidden) cadBox.hidden=true; bSee.textContent=cadBox.hidden?'合図の鍵盤を見る':'合図の鍵盤を隠す'; cf.draw();
    bAgain.disabled=true; bNew.textContent='出題する'; score(); }
  function ansBtn(label,small,correct,cb,multi){ const b=h('button',{class:'btn',type:'button'},label,small?h('small',{text:small}):null); b._ok=correct;
    b.addEventListener('click',()=>{ if(!q) return; if(multi){ if(!done) cb(); return; } if(done) return; $$('.btn',ans).forEach(x=>{ if(x._ok) x.classList.add('ok'); }); if(!correct) b.classList.add('ng'); cb(); }); ans.append(b); }
  function drawSlots(n){ slots.replaceChildren(); for(let i=0;i<n;i++) slots.append(h('div',{class:'slot',text:'?'})); }
  function finish(ok,text){ done=true; score(ok); fb.className='fb '+(ok?'ok':'ng'); fb.textContent=(ok?'正解。':'おしい。')+text; }
  function newQ(){ kb.el.hidden=true; qKey=randKey?pick(KEYS):KEY; q=q||{}; cf.draw(); const set=LV[mode][lv][1]; input=[]; done=false; fb.textContent=''; fb.className='fb'; kb.clear(); slots.replaceChildren(); ans.replaceChildren(); bAgain.disabled=false; bNew.textContent='次の問題';
    const kn=randKey?'（キー '+qKey.name+'）':'';
    if(mode==='degree'){ let d, g=0; do{ d=pick(set); }while(q&&q.d===d&&g++<5); q={d}; qEl.textContent='最後に鳴った 1 音は、キーの何番目？'+kn;
      set.forEach(i=>ansBtn(String(i+1),SOL[i],i===d,()=>{ finish(i===d,'答えは '+(d+1)+'（'+SOL[d]+'＝'+qKey.deg[d].name+'）。'+DEGTXT[d]); resolve(d); })); }
    else if(mode==='interval'){ const n=pick(set), root=55+rnd(13); q={n,root}; qEl.textContent='2 つの音の距離は？';
      set.forEach(i=>ansBtn(IVN[i][1],IVN[i][0],i===n,()=>finish(i===n,'答えは '+IVN[n][0]+'（半音 '+n+' 個）。'+IVN[n][2]+'。'))); }
    else if(mode==='quality'){ const qq=pick(set), pc=rnd(12); q={qq,pc}; qEl.textContent='このコードの種類は？';
      set.forEach(x=>ansBtn(x===''?'メジャー':(QSHOW[x]||x),x===''?'':QNAME[x],x===qq,()=>finish(x===qq,'答えは '+KEYS[pc].name+(QSHOW[qq]||qq)+'（'+QNAME[qq]+'）。'+QFEEL[qq]+'。'))); }
    else if(mode==='prog'){ const chs=[lv<2?'I':pick(set)]; while(chs.length<4){ const c=pick(set); if(c!==chs[chs.length-1]) chs.push(c); } q={chs};
      qEl.textContent='4 つのコードを順に選んでください。'+kn; drawSlots(4); set.forEach(x=>{ const ch=parseChord(x,qKey); ansBtn(ch.rom,ch.name,false,()=>addProg(x),true); }); }
    else { const n=set; let idx=pick([0,2,4]); const ns=[idx]; while(ns.length<n){ let st=pick([-2,-1,-1,1,1,2]); if(idx+st<-1||idx+st>8) st=-st; idx+=st; ns.push(idx); }
      q={ns:ns.map(i=>qKey.tonic+12*Math.floor(i/7)+MAJ[mod(i,7)])}; qEl.textContent=n+' 音のメロディを手元のピアノで探して、度数を順に選んでください。'+kn; drawSlots(n);
      [0,1,2,3,4,5,6].forEach(i=>ansBtn(String(i+1),qKey.deg[i].name,false,()=>addMel(qKey.tonic+MAJ[i]),true)); }
    playQ(); }
  function resolve(d){ const path=[]; if(d<=3) for(let i=d;i>=0;i--) path.push(i); else for(let i=d;i<=7;i++) path.push(i);
    const ev=path.map((i,j)=>({t:j*.5,d:j===path.length-1?1.5:.5,m:qKey.tonic+(i===7?12:MAJ[i]),v:.8}));
    setTimeout(()=>{ if(done&&mode==='degree') playSeq({ev,len:path.length*.5+1.2,bpm:92}); },350); }
  function addProg(x){ if(input.length>=4) return; const i=input.length; input.push(x); const s=slots.children[i]; s.textContent=parseChord(x,qKey).rom; s.classList.add('f');
    if(input.length===4){ let all=true; q.chs.forEach((c,j)=>{ const ok=c===input[j]; all=all&&ok; const e=slots.children[j]; e.classList.add(ok?'ok':'ng'); e.textContent=parseChord(c,qKey).rom; });
      finish(all,'答えは '+q.chs.map(c=>parseChord(c,qKey).rom).join(' – ')+'（'+q.chs.map(c=>parseChord(c,qKey).name).join(' – ')+'）。'); } }
  function addMel(m){ if(input.length>=q.ns.length) return;  const i=input.length; input.push(m); const s=slots.children[i]; s.textContent=degLabel(m,qKey); s.classList.add('f');
    if(input.length===q.ns.length){ kb.el.hidden=false; let all=true; q.ns.forEach((c,j)=>{ const ok=mod(c,12)===mod(input[j],12); all=all&&ok; const e=slots.children[j]; e.classList.add(ok?'ok':'ng'); e.textContent=degLabel(c,qKey); });
      const seen={}; q.ns.forEach((c,j)=>{ (seen[c]=seen[c]||[]).push(j+1); }); kb.set(Object.keys(seen).map(c=>({m:+c,c:'t',l:seen[c].join('·')}))); finish(all,'答えは度数で '+q.ns.map(c=>degLabel(c,qKey)).join(' → ')+'（'+q.ns.map(c=>pcName(c,qKey)).join(' ')+'）。鍵盤の数字は弾く順番です。'); } }
  function playQ(o){ if(!q) return; o=o||{}; const cad=cadenceEv(qKey); let ev=[],len=0,bpm=96;
    if(mode==='degree'){ ev=cad.ev.slice(); ev.push({t:cad.len,d:2.2,m:qKey.tonic+MAJ[q.d],v:.9}); len=cad.len+2.4; }
    else if(mode==='interval'){ ev=[{t:0,d:1,m:q.root},{t:1,d:1,m:q.root+q.n},{t:2.2,d:2,m:q.root,v:.6},{t:2.2,d:2,m:q.root+q.n,v:.6}]; len=4.4; bpm=80; }
    else if(mode==='quality'){ const r=54+q.pc, ms=QUAL[q.qq].map(v=>r+v); ms.forEach(m=>ev.push({t:0,d:2,m,v:.65})); ms.forEach((m,i)=>ev.push({t:2.3+i*.5,d:.5,m,v:.7})); ms.forEach(m=>ev.push({t:2.6+ms.length*.5,d:2,m,v:.65})); len=5+ms.length*.5; bpm=84; }
    else if(mode==='prog'){ const pg=progSegs(q.chs.join(' '),qKey,{beats:2}); let acc=buildAcc(pg.segs,'whole'); if(o.bass) acc=acc.filter(e=>e.p==='L');
      const off=o.noCad?0:cad.len; ev=(o.noCad?[]:cad.ev.slice()).concat(acc.map(e=>Object.assign({},e,{t:e.t+off}))); len=off+pg.len+.5; bpm=84; }
    else { const off=o.noCad?0:cad.len; ev=(o.noCad?[]:cad.ev.slice()).concat(q.ns.map((m,i)=>({t:off+i,d:1,m,v:.9}))); len=off+q.ns.length+.5; bpm=88; }
    playSeq({ev,len,bpm,tail:.6,onNote:(e,on)=>{ if(e.cad) cf.note(e,on); }}); }
  bNew.addEventListener('click',newQ);
  bAgain.addEventListener('click',()=>playQ({noCad:mode==='prog'||mode==='melody'}));
  bCad.addEventListener('click',()=>{ const c=cadenceEv(q?qKey:KEY); playSeq({ev:c.ev,len:c.len,bpm:96,onNote:cf.note}); });
  bSee.addEventListener('click',()=>{ cadBox.hidden=!cadBox.hidden; bSee.textContent=cadBox.hidden?'合図の鍵盤を見る':'合図の鍵盤を隠す'; });
  bBass.addEventListener('click',()=>playQ({noCad:true,bass:true}));
  bHint.addEventListener('click',()=>{ if(q&&mode==='melody'){ kb.el.hidden=false; kb.set([{m:q.ns[0],c:'t',l:pcName(q.ns[0],qKey)}]); } });
  bClr.addEventListener('click',()=>{ if(!q||done) return; input=[]; drawSlots(mode==='prog'?4:q.ns.length); });
  const rk=h('input',{type:'checkbox',id:'ear-rk-'+(only||'all')}); rk.addEventListener('change',()=>{ randKey=rk.checked; });
  if(!only) body.append(h('div',{class:'row'},h('span',{class:'lab',text:'種目'}),segBtns(MODES,v=>{ mode=v; lv=0; renderLv(); idle(); },mode)));
  body.append(lvSeg,qEl,h('div',{class:'row'},bNew,bAgain,bCad,bSee,bBass,bHint,bClr),cadBox,slots,ans,kb.el,fb,h('div',{class:'row'},sc,h('label',{class:'lab'},rk,' キーを毎回変える（慣れてから）')));
  renderLv(); idle(); onKey(()=>{ if(!randKey) idle(); });
};

/* ================= 18章: 伴奏を流して、手元のピアノで合わせる ================= */
W.jam=(body,el)=>{
  const PR=[['I VIm IV V','I–VIm–IV–V','eight'],['VIm IV V I','VIm–IV–V–I（小室）','eight'],['IV V IIIm VIm','IV–V–IIIm–VIm（王道）','quarter'],['IIm7 V7 IM7 %','IIm7–V7–IM7','arpR'],['I7 % % % IV7 % I7 % V7 IV7 I7 V7','12 小節ブルース','back']];
  let pi=0, guide=el.dataset.guide||'majpent', bpm=92, drums=true, segs=[], len=0, cur=-1, acc=[];
  const kb=makeKB({lo:55,hi:86,minw:17}); const now=h('div',{class:'big',text:'—'}), nxt=h('div',{class:'info'});
  const pb=h('button',{class:'btn pb',type:'button',text:'伴奏をくり返し再生'});
  const marks=ch=>{ const pool=guide==='chord'?[]:scalePool(KEY,guide,kb.lo,kb.hi); const ms=[];
    for(let m=kb.lo;m<=kb.hi;m++){ const ti=ch?ch.pcs.indexOf(mod(m,12)):-1; if(ti>=0) ms.push({m,c:ch.fn,l:IV_LAB[ch.tones[ti].iv]||''}); else if(pool.includes(m)) ms.push({m,c:'sc',l:''}); } kb.set(ms); };
  function build(){ const p=PR[pi]; const pg=progSegs(p[0],KEY); segs=pg.segs; len=pg.len; acc=buildAcc(segs,p[2]).map(e=>Object.assign(e,{v:e.v*.8})); if(drums) acc=acc.concat(buildDrums(len)); cur=-1; marks(segs[0].ch); now.textContent=segs[0].ch.name+'（'+segs[0].ch.rom+'）'; nxt.textContent='再生すると、いま鳴っているコードに合わせて図の色が変わります。色の付いた鍵盤を、手元のピアノで弾いてください。'; }
  const posFn=l=>b=>{ const bb=b%l; const i=segs.findIndex(s=>bb>=s.t-1e-6&&bb<s.t+s.len-1e-6); if(i>=0&&i!==cur){ cur=i; const ch=segs[i].ch; marks(ch); now.textContent=ch.name+'（'+ch.rom+'）'; const n=segs[(i+1)%segs.length].ch; nxt.textContent='次は '+n.name+'（'+n.rom+'）'; } };
  const start=()=>playSeq({ev:acc,len,bpm,loop:true,btn:pb,onPos:posFn(len),onStop:()=>{ cur=-1; }});
  const re=()=>{ const was=TR.cur&&TR.cur.btn===pb; stopAll(); build(); if(was) start(); };
  pb.addEventListener('click',()=>{ if(TR.cur&&TR.cur.btn===pb){ stopAll(); return; } start(); });
  const demo=(label,wrong)=>{ const b=h('button',{class:'btn pb',type:'button',text:label});
    b.addEventListener('click',()=>togglePlay(b,()=>{ const reps=len<=16?2:1, total=len*reps; let ev=[]; for(let r=0;r<reps;r++) ev=ev.concat(acc.map(e=>Object.assign({},e,{t:e.t+r*len})));
      const sg2=[]; for(let r=0;r<reps;r++) segs.forEach(s=>sg2.push({ch:s.ch,t:s.t+r*len,len:s.len}));
      genMelody(sg2,total,{scale:guide==='chord'?'major':guide,wrong}).forEach(n=>ev.push({t:n.t,d:n.d,m:n.m,v:.9,mel:1}));
      cur=-1; return {ev,len:total,bpm,tail:1,onPos:posFn(len),onNote:(e,on)=>{ if(e.mel) on?kb.press(e.m):kb.release(e.m); },onStop:()=>{ cur=-1; }}; })); return b; };
  const ps=h('select',{'aria-label':'コード進行',id:'jam-prog'}); PR.forEach((p,i)=>ps.append(h('option',{value:i,text:p[1]}))); ps.addEventListener('change',()=>{ pi=+ps.value; if(pi===4){ guide='blues'; gs.setVal('blues'); } re(); });
  const gs=segBtns([['chord','コードの音だけ'],['majpent','＋ペンタトニック'],['major','＋スケール全部'],['blues','＋ブルース']],v=>{ guide=v; marks(segs[Math.max(0,cur)].ch); },guide);
  const bl=h('span',{class:'lab',text:'BPM '+bpm}); const rg=h('input',{type:'range',min:60,max:140,value:bpm,id:'jam-bpm','aria-label':'テンポ'}); rg.addEventListener('input',()=>{ bpm=+rg.value; bl.textContent='BPM '+bpm; }); rg.addEventListener('change',re);
  const dr=h('input',{type:'checkbox',id:'jam-dr',checked:true}); dr.addEventListener('change',()=>{ drums=dr.checked; re(); });
  const bk=h('button',{class:'btn sm ghost',type:'button',text:'黒鍵だけで合うキー（F♯）にする'}); bk.addEventListener('click',()=>setKey(6));
  body.append(h('div',{class:'row'},h('span',{class:'lab',text:'進行'}),ps,bl,rg,h('label',{class:'lab'},dr,' ドラム')),h('div',{class:'row'},h('span',{class:'lab',text:'図に出す音'}),gs),
    h('div',{class:'row'},pb,demo('お手本：強拍でコードの音',false),demo('比較：強拍をわざとコード外に',true)),h('div',{class:'row'},now,nxt),kb.el,
    h('div',{class:'legend',html:'<span><i class="dot t"></i><i class="dot s"></i><i class="dot d"></i>色つき＝いまのコードの音（R＝ルート、3・5・7＝何度か）。どこで伸ばしても合う</span><span><i class="dot sc"></i>うすい色＝つなぎに使える音</span><span><i class="dot h"></i>お手本が弾いている音</span>'}),
    h('div',{class:'row'},bk));
  build(); onKey(re);
};

/* ================= 22章: 作曲スケッチパッド ================= */
W.sketch=(body)=>{
  const ROWS=15, CW=22, RH=16, LW=44;
  const OPT=[['ダイアトニック',['I','IIm','IIIm','IV','V','VIm']],['セブンス',['IM7','IIm7','IIIm7','IVM7','V7','VIm7']],['分数コード',['I/III','V/VII','IV/V','I/V']],['キーの外',['III7','VI7','II7','I7','IVm','bVI','bVII']]];
  const PRE=[['IV V IIIm VIm','王道 4536'],['VIm IV V I','小室 6451'],['I VIm IV V','1645'],['I V VIm IV','1564'],['IVM7 III7 VIm7 I7','丸サ風'],['I V/VII VIm IIIm IV I/III IIm V','カノン（8 小節）']];
  const DEF={bars:4,chords:['IV','V','IIIm','VIm'],style:'arpL',bpm:96,drums:false,
    notes:[10,null,null,8,8,null,7,null, 9,null,null,7,7,null,6,null, 7,null,9,null,12,null,11,null, 10,null,null,null,8,null,null,-1]};
  let st=store.get('sketch',null); if(!st||!Array.isArray(st.notes)||!Array.isArray(st.chords)||!PAT[st.style]) st=JSON.parse(JSON.stringify(DEF));
  const save=()=>store.set('sketch',st);
  const rowMidi=r=>{ const i=r-3; return KEY.tonic+12*Math.floor(i/7)+MAJ[mod(i,7)]; };
  const rowLab=r=>{ const i=r-3; return String(mod(i,7)+1)+(i>=7?"'":i<0?',':''); };
  const chRow=h('div',{class:'sk-ch'}), gridWrap=h('div',{class:'rollwrap'}), out=h('div',{class:'out'});
  let segs=[],svg=null,gN=null,ph=null,noteEls={};
  function fit(){ const n=st.bars*8; while(st.chords.length<st.bars) st.chords.push(st.chords[st.chords.length%4]||'I'); st.chords.length=st.bars; while(st.notes.length<n) st.notes.push(null); st.notes.length=n; }
  function spans(){ const n=st.notes.length, res=[]; for(let s=0;s<n;s++){ const r=st.notes[s]; if(r==null||r<0) continue; let e=s+1; while(e<n&&st.notes[e]==null&&e-s<8) e++; res.push({s,r,l:e-s}); } return res; }
  function drawNotes(){ gN.replaceChildren(); noteEls={};
    spans().forEach(sp=>{ const y=(ROWS-1-sp.r)*RH; const e=sv('rect',{x:LW+sp.s*CW+1.5,y:y+2,width:sp.l*CW-3,height:RH-4,rx:3,class:'n'}); noteEls[sp.s]=e; gN.append(e); });
    st.notes.forEach((r,s)=>{ if(r===-1) gN.append(sv('rect',{x:LW+s*CW+6,y:ROWS*RH+5,width:CW-12,height:RH-10,rx:2,class:'n r'})); });
    const key=KEY; out.textContent='コード：| '+st.chords.map(c=>c.split(',').map(x=>{ const p=parseChord(x,key); return p?p.name:x; }).join(' ')).join(' | ')+' |\n度数　：| '+st.chords.map(c=>c.split(',').map(x=>{ const p=parseChord(x,key); return p?p.rom:x; }).join(' ')).join(' | ')+' |\nメロディ（度数）：'+spans().map(sp=>rowLab(sp.r)).join(' '); }
  function drawGrid(){ fit(); const n=st.bars*8, Wd=LW+n*CW+1, Hd=(ROWS+1)*RH+16; const pg=progSegs(st.chords.join(' '),KEY); segs=pg.segs;
    svg=sv('svg',{class:'skg',width:Wd,height:Hd,viewBox:'0 0 '+Wd+' '+Hd}); const gC=sv('g'); gN=sv('g');
    for(let r=ROWS-1;r>=0;r--){ const y=(ROWS-1-r)*RH, pc=mod(rowMidi(r),12);
      svg.append(sv('text',{x:4,y:y+RH-4.5,text:rowLab(r)+' '+pcName(pc)}));
      for(let s=0;s<n;s++){ const t=s*.5, sg=segs.find(g=>t>=g.t-1e-6&&t<g.t+g.len-1e-6); const ct=sg&&sg.ch.pcs.includes(pc);
        const c=sv('rect',{x:LW+s*CW,y,width:CW,height:RH,class:'c'+(ct?' ct-'+sg.ch.fn:(s%4===0?' st':''))}); c.dataset.s=s; c.dataset.r=r; gC.append(c); } }
    svg.append(sv('text',{x:4,y:ROWS*RH+RH-4.5,text:'休符'}));
    for(let s=0;s<n;s++){ const c=sv('rect',{x:LW+s*CW,y:ROWS*RH,width:CW,height:RH,class:'c rest'}); c.dataset.s=s; c.dataset.r=-1; gC.append(c);
      if(s%2===0) svg.append(sv('text',{x:LW+s*CW+CW/2-3,y:(ROWS+1)*RH+11,text:s%8===0?String(s/8+1):String((s%8)/2+1)})); }
    svg.append(gC);
    for(let b=0;b<=st.bars;b++) svg.append(sv('line',{x1:LW+b*8*CW,x2:LW+b*8*CW,y1:0,y2:(ROWS+1)*RH,class:'bl'}));
    svg.append(gN); ph=sv('line',{x1:0,x2:0,y1:0,y2:(ROWS+1)*RH,class:'ph',visibility:'hidden'}); svg.append(ph);
    svg.addEventListener('click',e=>{ const d=e.target&&e.target.dataset; if(!d||d.s==null) return; const s=+d.s, r=+d.r;
      if(st.notes[s]===r) st.notes[s]=null; else { st.notes[s]=r; if(r>=0) hit(rowMidi(r),.6); }
      save(); drawNotes(); refresh(); });
    gridWrap.replaceChildren(svg); drawNotes();
    chRow.style.gridTemplateColumns='repeat('+st.bars+',minmax(0,1fr))'; chRow.replaceChildren();
    st.chords.forEach((c,i)=>{ const s=h('select',{'aria-label':(i+1)+' 小節目のコード',id:'sk-c'+i}); let found=false;
      OPT.forEach(g=>{ const og=h('optgroup',{label:g[0]}); g[1].forEach(t=>{ const p=parseChord(t,KEY); og.append(h('option',{value:t,text:p.name+'  '+p.rom})); if(t===c) found=true; }); s.append(og); });
      if(!found) s.append(h('option',{value:c,text:c.split(',').map(x=>{ const p=parseChord(x,KEY); return p?p.name:x; }).join(' ')}));
      s.value=c; s.addEventListener('change',()=>{ st.chords[i]=s.value; save(); const was=playing(); stopAll(); drawGrid(); if(was) start(); }); chRow.append(s); }); }
  function mkSeq(){ const P=PAT[st.style]||PAT.arpL; let ev=buildAcc(segs,st.style,{mel:true}); if(st.drums) ev=ev.concat(buildDrums(st.bars*4));
    spans().forEach(sp=>ev.push({t:sp.s*.5,d:sp.l*.5,m:rowMidi(sp.r),v:.9,ns:sp.s}));
    return {ev,len:st.bars*4,bpm:st.bpm,loop:true,leg:.95,onNote:(e,on)=>{ if(e.ns!=null&&noteEls[e.ns]) noteEls[e.ns].classList.toggle('on',on); },
      onPos:b=>{ const x=LW+b*2*CW; ph.setAttribute('visibility','visible'); ph.setAttribute('x1',x); ph.setAttribute('x2',x); if(gridWrap.scrollWidth>gridWrap.clientWidth+4) gridWrap.scrollLeft=Math.max(0,x-gridWrap.clientWidth*.4); },
      onStop:()=>{ if(ph) ph.setAttribute('visibility','hidden'); }}; }
  const pb=h('button',{class:'btn pb',type:'button',text:'くり返し再生'});
  const playing=()=>!!(TR.cur&&TR.cur.btn===pb);
  const start=()=>{ const s=mkSeq(); s.btn=pb; playSeq(s); };
  const refresh=()=>{ if(playing()) start(); };
  pb.addEventListener('click',()=>{ if(playing()){ stopAll(); return; } start(); });
  const bars=segBtns([[4,'4 小節'],[8,'8 小節']],v=>{ st.bars=v; save(); stopAll(); drawGrid(); },st.bars);
  const pre=h('select',{'aria-label':'進行のひな形',id:'sk-pre'}); pre.append(h('option',{value:'',text:'進行のひな形を入れる…'})); PRE.forEach(p=>pre.append(h('option',{value:p[0],text:p[1]})));
  pre.addEventListener('change',()=>{ if(!pre.value) return; const a=pre.value.split(' '); st.bars=a.length>4?8:4; bars.setVal(st.bars); st.chords=a.slice(); save(); pre.value=''; stopAll(); drawGrid(); });
  const ss=h('select',{'aria-label':'左手の形',id:'sk-style'}); ['bass','whole','arpL','open','alberti','boom','s332'].forEach(i=>ss.append(h('option',{value:i,text:PAT[i].name}))); ss.value=st.style; ss.addEventListener('change',()=>{ st.style=ss.value; save(); refresh(); });
  const bl=h('span',{class:'lab',text:'BPM '+st.bpm}); const rg=h('input',{type:'range',min:60,max:160,value:st.bpm,id:'sk-bpm','aria-label':'テンポ'}); rg.addEventListener('input',()=>{ st.bpm=+rg.value; bl.textContent='BPM '+st.bpm; }); rg.addEventListener('change',()=>{ save(); refresh(); });
  const dr=h('input',{type:'checkbox',id:'sk-dr',checked:st.drums}); dr.addEventListener('change',()=>{ st.drums=dr.checked; save(); refresh(); });
  const gen=h('button',{class:'btn',type:'button',text:'メロディのたたき台を作る'});
  gen.addEventListener('click',()=>{ const ms=genMelody(segs,st.bars*4,{scale:'major'}); st.notes=st.notes.map(()=>null);
    ms.forEach(n=>{ for(let r=0;r<ROWS;r++) if(rowMidi(r)===n.m){ st.notes[Math.round(n.t*2)]=r; break; } }); save(); drawNotes(); refresh(); });
  const clr=h('button',{class:'btn',type:'button',text:'メロディを消す'}); clr.addEventListener('click',()=>{ st.notes=st.notes.map(()=>null); save(); drawNotes(); refresh(); });
  const rst=h('button',{class:'btn ghost',type:'button',text:'見本に戻す'}); rst.addEventListener('click',()=>{ stopAll(); st=JSON.parse(JSON.stringify(DEF)); save(); bars.setVal(4); ss.value=st.style; rg.value=st.bpm; bl.textContent='BPM '+st.bpm; dr.checked=false; drawGrid(); });
  body.append(h('div',{class:'row'},bars,pre,h('span',{class:'lab',text:'左手'}),ss,bl,rg,h('label',{class:'lab'},dr,' ドラム')),
    h('div',{class:'lab',text:'小節ごとのコード'}),chRow,h('div',{class:'row'},pb,gen,clr,rst),gridWrap,
    h('div',{class:'legend',html:'<span><i class="dot t"></i><i class="dot s"></i><i class="dot d"></i>色の付いたマス＝その小節のコードの音</span><span><i class="dot" style="background:var(--ink)"></i>置いた音（次の音か休符まで伸びます。最長 1 小節）</span><span>灰色の列＝拍の頭</span>'}),out,
    h('div',{class:'info',text:'最初に入っているのは見本です。マスを押すと音を置けます（同じマスをもう一度押すと消えます）。内容はこのブラウザに保存されます。'}));
  drawGrid(); onKey(()=>{ const was=playing(); stopAll(); drawGrid(); if(was) start(); });
};

/* ================= 本文中の小さな部品 ================= */
function kText(spec){
  const i=spec.indexOf(':'), k=i<0?spec:spec.slice(0,i), arg=i<0?'':spec.slice(i+1);
  if(k==='name') return KEY.name+' メジャー'; if(k==='key') return KEY.name; if(k==='rel') return relMinor(KEY).name+' マイナー';
  if(k==='d') return arg.split(/\s+/).map(x=>{ const m=/^([b#]?)([1-7])/.exec(x); return m?degNote(KEY,+m[2],accN(m[1])).name:x; }).join('・');
  if(k==='ch') return arg.split(/\s+/).map(x=>{ const c=parseChord(x,KEY); return c?c.name:x; }).join(' – ');
  return '';
}
function wireInline(root){
  $$('button[data-ch]',root).forEach(el=>{ if(el._wired) return; el._wired=true; el.type='button';
    const render=()=>{ const md=el.closest('[data-mode]'), mode=md?md.dataset.mode:null, key=mode==='minor'?relMinor(KEY):KEY; const ch=parseChord(el.dataset.ch,key,mode);
      if(!ch){ el.textContent=el.dataset.ch; return; } el._ch=ch; el.className='cc fn-'+ch.fn; el.replaceChildren(h('b',{text:ch.rom}),h('i',{text:ch.name})); };
    render(); onKey(render); el.addEventListener('click',()=>{ if(el._ch){ stopAll(); hitChord(el._ch); } }); });
  $$('button[data-seq]',root).forEach(b=>{ if(b._wired) return; b._wired=true; b.type='button'; b.classList.add('btn','pb','sm');
    b.addEventListener('click',()=>togglePlay(b,()=>{ const s=parseSeq(b.dataset.seq,KEY); return {ev:s.ev.map(e=>Object.assign(e,{v:.78})),len:s.len,bpm:+b.dataset.bpm||92,tail:.8}; })); });
  $$('[data-k]',root).forEach(el=>{ if(el._wired) return; el._wired=true; const r=()=>{ el.textContent=kText(el.dataset.k); }; r(); onKey(r); });
  $$('input[data-save]',root).forEach(c=>{ if(c._wired) return; c._wired=true; const k='chk:'+c.dataset.save; c.checked=!!store.get(k,false); c.addEventListener('change',()=>{ store.set(k,c.checked); }); });
}

