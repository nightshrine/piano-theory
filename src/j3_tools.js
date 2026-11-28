/* ================= メロディの自動生成（お手本・たたき台用） ================= */
function scalePool(key,type,lo,hi){
  const iv=type==='blues'?[0,3,5,6,7,10]:type==='majpent'?[0,2,4,7,9]:MAJ; const out=[];
  for(let m=lo;m<=hi;m++) if(iv.includes(mod(m-key.pc,12))) out.push(m); return out;
}
const RHY=[[0,2,3,4,6],[0,3,4,6,7],[0,2,4,5,6],[0,1,2,4,6],[0,4,6],[0,2,4],[0,3,6],[1,2,4,6,7]];
function genMelody(segs,len,o){
  o=o||{}; const lo=KEY.tonic+4, hi=KEY.tonic+19, pool=scalePool(KEY,o.scale||'major',lo,hi);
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
  $$('input[data-save]',root).forEach(c=>{ if(c._wired) return; c._wired=true; const k='chk:'+c.dataset.save; c.checked=!!store.get(k,false); c.addEventListener('change',()=>{ store.set(k,c.checked); paintMap(); }); });
}

/* ================= 地図（総譜）と駅のステージ ================= */
/* 地図は 1 段の総譜に見立てる。段 = 土台と 4 つの目的、小節 = 段階、音符 = 駅。
   全画面でドラッグ・拡大でき、音符を選ぶと、その駅のステージ（縦にスクロールして読む解説）が重なって開く */
const VIEWS=$$('.view'); let CUR=null, GOAL='', SEL=null;
const GOALS=['耳コピ','伴奏','即興','作曲'];
const STAGES=['音とリズム','キーと三和音','コードの働き','進行を広げる','使い始める','組み合わせる','曲にする'];
const MROWS=[['土台','音 → コード','土台'],['耳コピ','聞いて取る','耳コピ'],['即興伴奏','コードで弾く','伴奏'],['即興演奏','その場で作る','即興'],['作曲','曲にする','作曲']];
/* 駅: [小節（段階）, 段, 地図に出す名前（| で改行）, 先に学ぶ駅] */
const MAPD={
  c01:[0,0,'鍵盤と| 12 音',[]], c02:[0,0,'リズム',[]], c03:[0,0,'音程',['c01']],
  c04:[1,0,'スケール|とキー',['c01']], c05:[1,0,'度数',['c04']], c06:[1,0,'三和音',['c03']],
  c07:[2,0,'コードの|役割',['c05','c06']], c08:[2,0,'転回形',['c07']], c09:[2,0,'セブンス',['c08']],
  c10:[3,0,'定番進行',['c09']], c11:[3,0,'キー外の|コード',['c10']], c12:[3,0,'マイナー|キー',['c11']],
  c14:[2,1,'耳の|トレーナー',['c03','c05']], c13:[4,1,'耳コピの|手順',['c11']],
  c16:[3,2,'コード|付け',['c02','c07']], c15:[4,2,'伴奏|パターン',['c02','c10']], c17:[5,2,'ソロ|ピアノ',['c15','c16']],
  c18:[4,3,'使える音',['c10']], c19:[5,3,'フレーズ',['c02','c18']],
  c20:[6,4,'メロディ|作り',['c16','c19']], c21:[6,4,'曲の構成',['c11','c20']], c22:[6,4,'スケッチ|パッド',['c20']]
};
const GOALT={ear:['耳コピ',['c13','c14']],acc:['即興伴奏',['c17']],imp:['即興演奏',['c19']],comp:['作曲',['c21','c22']]};
const ST=Object.keys(MAPD).sort().map(id=>({id,col:MAPD[id][0],row:MAPD[id][1],lines:MAPD[id][2].split('|').map(s=>s.trim()),short:MAPD[id][2].replace('|',''),pre:MAPD[id][3],next:[],num:+id.slice(1)}));
const byId={}; ST.forEach(t=>{ byId[t.id]=t; }); ST.forEach(t=>t.pre.forEach(p=>byId[p].next.push(t.id)));
function ancestors(id){ const seen=new Set(); (function walk(x){ byId[x].pre.forEach(p=>{ if(!seen.has(p)){ seen.add(p); walk(p); } }); })(id); return seen; }
const isDone=id=>!!store.get('chk:done-'+id,false);
function setDone(id,v){ store.set('chk:done-'+id,!!v); paintMap(); }
const ordered=ids=>ST.filter(t=>ids.has?ids.has(t.id):ids.includes(t.id)).sort((a,b)=>a.col-b.col||a.num-b.num);
function routeOf(goal){ const set=new Set(); GOALT[goal][1].forEach(id=>{ set.add(id); ancestors(id).forEach(x=>set.add(x)); }); return set; }
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const f1=v=>(+v).toFixed(1);

/* ---- 配置 ---- */
const MS={G:14,RP:160,TOP:112,L:178,NS:112,MP:34,LY:36};   /* 線の間隔・段の間隔・上の余白・段名の幅・音符の間隔・小節の余白・歌詞の位置 */
const CELLS={}; ST.forEach(t=>{ (CELLS[t.col+'-'+t.row]=CELLS[t.col+'-'+t.row]||[]).push(t); });
/* 音符の高さ（半間隔単位、上が正）。1 小節に 3 つ並ぶ駅は、音階のように上がっていく */
function pitch(t){ const l=CELLS[t.col+'-'+t.row], n=l.length, j=l.indexOf(t); return n>1?j-(n-1)/2+(t.row===0?t.col-1:0):(t.col%2?1:-1); }
const svgM=$('#map'), world=$('#world');
let MW=0,MH=0,vw=0,vh=0,kFit=1,portrait=false,pos={},invs=[],gls=[];
function edgePath(a,b){ const A=pos[a],B=pos[b],dx=B.x-A.x,dy=B.y-A.y;
  if(byId[a].row===byId[b].row&&Math.abs(dy)<40&&dx>0){ const tp=Math.min(A.y,B.y)-30-Math.min(46,dx*.1);   /* 同じ段の次の駅へはスラー */
    return 'M'+f1(A.x+4)+','+f1(A.y-10)+' C'+f1(A.x+dx*.22)+','+f1(tp)+' '+f1(B.x-dx*.22)+','+f1(tp)+' '+f1(B.x-4)+','+f1(B.y-10); }
  if(dx>60) return 'M'+f1(A.x)+','+f1(A.y)+' C'+f1(A.x+dx*.5)+','+f1(A.y)+' '+f1(B.x-dx*.5)+','+f1(B.y)+' '+f1(B.x)+','+f1(B.y);
  const s=dx>=0?1:-1; return 'M'+f1(A.x)+','+f1(A.y)+' C'+f1(A.x+70*s)+','+f1(A.y+dy*.45)+' '+f1(B.x-70*s)+','+f1(B.y-dy*.45)+' '+f1(B.x)+','+f1(B.y); }
function buildMap(){
  vw=svgM.clientWidth; vh=svgM.clientHeight; portrait=vw<720||vw<vh*.9; pos={};
  const {G,RP,NS,MP}=MS, SH=4*G; let lines='',deco='',edges='',notes='';
  const staff=(x1,x2,y)=>{ let s=''; for(let k=0;k<5;k++) s+='<line class="sl" x1="'+x1+'" y1="'+(y+k*G)+'" x2="'+x2+'" y2="'+(y+k*G)+'"/>'; return s; };
  const bar=(x,y1,y2,c)=>'<line class="'+(c||'bl')+'" x1="'+x+'" y1="'+y1+'" x2="'+x+'" y2="'+y2+'"/>';
  const reh=(x,y,c)=>'<g transform="translate('+x+','+y+')"><g class="inv"><rect class="rh-b" x="0" y="-15" width="22" height="21" rx="3"/><text class="rh-n" x="11" y="0">'+(c+1)+'</text><text class="rh-t" x="31" y="0">'+STAGES[c]+'</text></g></g>';
  const rowLab=(x,y,r,sm)=>'<g transform="translate('+x+','+y+')"><g class="inv">'+(sm?'<text class="rl" y="5">'+MROWS[r][2]+'</text>':'<text class="rl" y="0">'+MROWS[r][0]+'</text><text class="rl-s" y="16">'+MROWS[r][1]+'</text>')+'</g></g>';
  const place=(t,cx,top)=>{ const l=CELLS[t.col+'-'+t.row], j=l.indexOf(t), n=l.length; pos[t.id]={x:cx+(j-(n-1)/2)*NS,y:top+2*G-pitch(t)*G/2,ly:top+SH+MS.LY}; };
  if(!portrait){   /* 横長：1 つの段組に 7 小節 */
    const nc=STAGES.map((_,c)=>Math.max(1,...MROWS.map((_,r)=>(CELLS[c+'-'+r]||[]).length)));
    const mw=n=>Math.max(MP*2+n*NS,250);   /* 駅が 1 つの小節も、段階の名前が入る幅にする */
    const xs=[]; let x=MS.L; nc.forEach((n,c)=>{ xs[c]=x; x+=mw(n); }); const xe=x;
    const top=r=>MS.TOP+r*RP, yb=top(MROWS.length-1)+SH; MW=xe+70; MH=yb+130;
    MROWS.forEach((_,r)=>{ lines+=staff(MS.L,xe,top(r)); deco+=rowLab(MS.L-24,top(r)+2*G-3,r,false); });
    deco+='<line class="brk" x1="'+(MS.L-10)+'" y1="'+top(0)+'" x2="'+(MS.L-10)+'" y2="'+yb+'"/>'+bar(MS.L,top(0),yb);
    xs.forEach((xx,c)=>{ if(c) deco+=bar(xx,top(0),yb); deco+=reh(xx+12,MS.TOP-38,c); });
    deco+=bar(xe-7,top(0),yb)+bar(xe-1.5,top(0),yb,'bl-end');
    ST.forEach(t=>place(t,xs[t.col]+mw(nc[t.col])/2,top(t.row)));
  } else {         /* 縦長（スマホ）：1 小節ずつ段組を折り返す。駅のない段は省く（楽譜の慣習と同じ） */
    const L=86, cw=MP*2+3*NS, xe=L+cw; MW=xe+26; let y=MS.TOP-24;
    STAGES.forEach((_,c)=>{ const rows=MROWS.map((_,r)=>r).filter(r=>CELLS[c+'-'+r]);
      deco+=reh(L+4,y,c); y+=36; const y0=y;
      rows.forEach((r,k)=>{ const yt=y0+k*RP; lines+=staff(L,xe,yt); deco+=rowLab(L-12,yt+2*G,r,true); CELLS[c+'-'+r].forEach(t=>place(t,L+cw/2,yt)); });
      const y1=y0+(rows.length-1)*RP+SH;
      if(rows.length>1) deco+='<line class="brk" x1="'+(L-6)+'" y1="'+y0+'" x2="'+(L-6)+'" y2="'+y1+'"/>';
      deco+=bar(L,y0,y1)+(c===STAGES.length-1?bar(xe-7,y0,y1)+bar(xe-1.5,y0,y1,'bl-end'):bar(xe,y0,y1));
      y=y1+MS.LY+96; });
    MH=y;
  }
  ST.forEach(t=>t.pre.forEach(p=>{ edges+='<path class="edge" data-a="'+p+'" data-b="'+t.id+'" d="'+edgePath(p,t.id)+'"/>'; }));
  ST.forEach(t=>{ const P=pos[t.id], dn=pitch(t)>0, sx=dn?-8.6:8.6;   /* 真ん中の線より上の音符は、符尾を下に向ける */
    notes+='<g class="nt" data-id="'+t.id+'" tabindex="0" role="button" aria-label="'+t.num+' '+t.short+'">'+
      '<g transform="translate('+f1(P.x)+','+f1(P.y)+')"><g class="gl"><circle class="halo" r="30"/><circle class="hit" r="24"/>'+
      '<ellipse class="head" rx="9.6" ry="6.6" transform="rotate(-20)"/><line class="stem" x1="'+sx+'" y1="'+(dn?2.5:-2.5)+'" x2="'+sx+'" y2="'+(dn?40:-40)+'"/></g></g>'+
      '<g transform="translate('+f1(P.x)+','+f1(P.ly)+')"><g class="inv"><text class="no" y="0">'+t.num+'</text>'+t.lines.map((l,i)=>'<text class="lb" y="'+(17+i*16)+'">'+l+'</text>').join('')+'</g></g></g>'; });
  const grad=(id,c)=>'<radialGradient id="'+id+'"><stop offset="0" style="stop-color:'+c+';stop-opacity:.95"/><stop offset=".32" style="stop-color:'+c+';stop-opacity:.38"/><stop offset="1" style="stop-color:'+c+';stop-opacity:0"/></radialGradient>';
  world.innerHTML='<defs>'+grad('g-hot','var(--hot)')+grad('g-ivo','var(--ink)')+'</defs><g>'+lines+'</g><g>'+edges+'</g>'+deco+notes;
  invs=$$('.inv',world); gls=$$('.gl',world);
  paintMap(); fit(false);
}

/* ---- カメラ（移動・拡大） ---- */
const cam={x:0,y:0,k:1}; let anim=0;
function apply(){
  cam.k=clamp(cam.k,kFit*.75,2.6); cam.x=clamp(cam.x,0,MW); cam.y=clamp(cam.y,0,MH);
  world.setAttribute('transform','translate('+(vw/2-cam.x*cam.k).toFixed(2)+','+(vh/2-cam.y*cam.k).toFixed(2)+') scale('+cam.k.toFixed(4)+')');
  /* 縮小しても文字が読めるように、文字は逆に拡大する。音符は五線との釣り合いを保つため、少しだけ */
  const sc=(clamp(vw/1450,1,1.6)*Math.pow(cam.k,-.72)).toFixed(3), sg=clamp(Math.pow(cam.k,-.4),.8,1.3).toFixed(3);
  for(const g of invs) g.setAttribute('transform','scale('+sc+')'); for(const g of gls) g.setAttribute('transform','scale('+sg+')');
  const px=clamp(-(cam.x-MW/2)*cam.k*.03,-36,36), py=clamp(-(cam.y-MH/2)*cam.k*.03,-36,36);
  $('#sky').style.transform='translate('+px.toFixed(1)+'px,'+py.toFixed(1)+'px)';
}
function fly(x,y,k,ms,cb){
  cancelAnimationFrame(anim);
  if(calm()||!ms){ cam.x=x; cam.y=y; cam.k=k; apply(); if(cb) cb(); return; }
  const a={x:cam.x,y:cam.y,k:cam.k}, t0=performance.now();
  (function step(t){ const u=Math.min(1,(t-t0)/ms), e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
    cam.x=a.x+(x-a.x)*e; cam.y=a.y+(y-a.y)*e; cam.k=a.k+(k-a.k)*e; apply();
    if(u<1) anim=requestAnimationFrame(step); else if(cb) cb(); })(t0);
}
const bandTop=()=>$('.hud').getBoundingClientRect().height, bandBot=()=>$('.mlegend').getBoundingClientRect().height;
function fit(animate){
  const top=bandTop(), bot=bandBot();
  if(portrait){ kFit=vw/MW; fly(MW/2,(vh/2-top)/kFit,kFit,animate?500:0); }
  else { kFit=Math.min(vw/MW,(vh-top-bot)/MH); fly(MW/2,MH/2-(top-bot)/2/kFit,kFit,animate?500:0); }
}
function zoomAt(sx,sy,fz){ const r=svgM.getBoundingClientRect(), wx=cam.x+(sx-r.left-vw/2)/cam.k, wy=cam.y+(sy-r.top-vh/2)/cam.k;
  cam.k=clamp(cam.k*fz,kFit*.75,2.6); cam.x=wx-(sx-r.left-vw/2)/cam.k; cam.y=wy-(sy-r.top-vh/2)/cam.k; apply(); }
function hoverEdges(id){ $$('.edge',world).forEach(e=>e.classList.toggle('hov',!!id&&(e.dataset.a===id||e.dataset.b===id))); }
function pickNote(id){ const p=pos[id]; SEL=id; paintMap(); if(!p){ openView(id,0,false); return; }
  fly(p.x,p.y,Math.max(cam.k,Math.min(1.5,kFit*1.8)),380,()=>openView(id,0,false)); }
(function wireMap(){
  const pts=new Map(); let moved=0,pinch=0;
  svgM.addEventListener('pointerdown',e=>{ svgM.setPointerCapture(e.pointerId); pts.set(e.pointerId,{x:e.clientX,y:e.clientY}); moved=0; cancelAnimationFrame(anim); closeSheets();
    if(pts.size===2){ const [a,b]=[...pts.values()]; pinch=Math.hypot(a.x-b.x,a.y-b.y); } });
  svgM.addEventListener('pointermove',e=>{ const p=pts.get(e.pointerId); if(!p) return; const dx=e.clientX-p.x, dy=e.clientY-p.y; p.x=e.clientX; p.y=e.clientY;
    if(pts.size===1){ moved+=Math.abs(dx)+Math.abs(dy); if(moved>6){ svgM.classList.add('drag'); cam.x-=dx/cam.k; cam.y-=dy/cam.k; apply(); } }
    else if(pts.size===2){ const [a,b]=[...pts.values()], d=Math.hypot(a.x-b.x,a.y-b.y); if(pinch) zoomAt((a.x+b.x)/2,(a.y+b.y)/2,d/pinch); pinch=d; moved=99; } });
  const up=e=>{ const had=pts.has(e.pointerId); pts.delete(e.pointerId); pinch=0; svgM.classList.remove('drag');
    if(had&&moved<=6&&e.type==='pointerup'){ const el=document.elementFromPoint(e.clientX,e.clientY), g=el&&el.closest&&el.closest('.nt');
      if(g) pickNote(g.dataset.id); else if(SEL){ SEL=null; paintMap(); } } };
  svgM.addEventListener('pointerup',up); svgM.addEventListener('pointercancel',up);
  svgM.addEventListener('wheel',e=>{ e.preventDefault(); zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*(e.ctrlKey?.012:.0016))); },{passive:false});
  svgM.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ const g=e.target.closest&&e.target.closest('.nt'); if(g){ e.preventDefault(); pickNote(g.dataset.id); } } });
  svgM.addEventListener('pointerover',e=>{ if(e.pointerType!=='mouse') return; const g=e.target.closest&&e.target.closest('.nt'); hoverEdges(g?g.dataset.id:null); });
  svgM.addEventListener('pointerleave',()=>hoverEdges(null));
})();

/* ---- 背景：照明の中に舞う細かい光 ---- */
function sky(){ const c=$('#sky'), d=Math.min(devicePixelRatio||1,2), w=c.clientWidth, hh=c.clientHeight; c.width=w*d; c.height=hh*d;
  const g=c.getContext('2d'); let seed=7; const r=()=>(seed=seed*16807%2147483647)/2147483647;
  for(let i=0,n=Math.round(w*hh/4200);i<n;i++){ const x=r()*w, y=Math.pow(r(),1.5)*hh, near=Math.max(.18,1-Math.abs(x-w/2)/(w*.75)-y/hh*.55);
    g.beginPath(); g.arc(x*d,y*d,(r()*1.1+.3)*d,0,7); g.fillStyle='rgba(255,'+(222+r()*28|0)+','+(178+r()*50|0)+','+((r()*.5+.1)*near).toFixed(3)+')'; g.fill(); } }

/* ---- 地図の状態（選んだ駅・目的・学習済み） ---- */
function chipEl(id){ const t=byId[id]; const c=h('a',{class:'chip',href:'#'+id},h('span',{class:'nn',text:String(t.num)}),t.short,h('i',{class:'sd'})); c.dataset.id=id; return c; }
function chipRow(label,ids,none){ const r=h('div',{class:'rrow'},h('span',{class:'lab',text:label})); if(ids.length) r.append(h('div',{class:'chipsr'},ids.map(chipEl))); else r.append(h('span',{class:'none',text:none})); return r; }
function paintMap(){
  if(!world.firstChild) return;
  const sel=SEL&&byId[SEL]?SEL:null, anc=sel?ancestors(sel):new Set(), route=GOAL?routeOf(GOAL):null;
  world.classList.toggle('dim',!!(sel||route));
  ST.forEach(t=>{ const g=$('.nt[data-id="'+t.id+'"]',world); if(!g) return; const dn=isDone(t.id), av=!dn&&t.pre.every(isDone);
    const isSel=t.id===sel, isPre=!!sel&&byId[sel].pre.includes(t.id), isAnc=anc.has(t.id), isNext=!!sel&&byId[sel].next.includes(t.id);
    g.setAttribute('class','nt'+(dn?' is-done':av?' is-avail':'')+(isSel?' sel':'')+(route?(route.has(t.id)?' lit':''):(isPre?' pre lit':isAnc?' lit':isNext?' next lit':'')));
    g.setAttribute('aria-pressed',isSel?'true':'false'); });
  $$('.edge',world).forEach(e=>{ const a=e.dataset.a,b=e.dataset.b; let on=false,pre=false;
    if(route) on=route.has(a)&&route.has(b); else if(sel){ pre=(b===sel||anc.has(b))&&anc.has(a); on=pre||a===sel; }
    e.classList.toggle('on',on); e.classList.toggle('pre',pre); });
  $('#doneCount').textContent=ST.filter(t=>isDone(t.id)).length; $('#allCount').textContent=ST.length;
  const nx=route?ordered(route).find(t=>!isDone(t.id)&&t.pre.every(isDone)):ST.filter(t=>!isDone(t.id)&&t.pre.every(isDone)).sort((a,b)=>a.num-b.num)[0];
  const nb=$('#nextBtn'); nb.hidden=!nx; if(nx){ nb.dataset.id=nx.id; nb.replaceChildren(h('small',{text:'次は'}),' '+nx.num+' '+nx.short); }
  $$('.chip[data-id]').forEach(c=>{ const id=c.dataset.id; c.classList.toggle('is-done',isDone(id)); c.classList.toggle('is-avail',!isDone(id)&&byId[id].pre.every(isDone)); });
}

/* ---- ステージ（駅の解説） ---- */
const elS=$('#stage'), sgBody=$('.sg-body',elS), tocEl=$('.toc',elS), ret=[];
const ltimer={};
function showL(){ clearTimeout(ltimer.s); elS.classList.remove('out'); elS.hidden=false; }
function hideL(){ if(elS.hidden) return; clearTimeout(ltimer.s); if(calm()){ elS.hidden=true; return; }
  elS.classList.add('out'); ltimer.s=setTimeout(()=>{ elS.hidden=true; elS.classList.remove('out'); },190); }
function closeSheets(){ $$('.sheet').forEach(s=>{ s.hidden=true; }); $$('#menuBtn,#sndBtn,#preBtn').forEach(b=>b.setAttribute('aria-expanded','false')); }
function toggleSheet(sh,btn,before){ const open=sh.hidden; closeSheets(); if(!open) return; if(before) before(); sh.hidden=false; btn.setAttribute('aria-expanded','true'); }
const titleOf=id=>byId[id]?byId[id].num+' '+byId[id].short:(document.getElementById(id)||{dataset:{}}).dataset.title||id;
function initView(v){
  if(v._init) return; v._init=true; const t=byId[v.id];
  const vt=$('h2.vt',v), title=vt?vt.textContent:v.dataset.title; if(vt) vt.remove();
  const head=h('header',{class:'vh'},h('p',{class:'kind',text:t?('第 '+t.num+' 駅　'+MROWS[t.row][0]+' ／ '+(t.col+1)+'. '+STAGES[t.col]):(v.dataset.part||'地図の外のページ')}),h('h2',{class:'hero',text:title}));
  if(v.dataset.goals!=null){ const on=v.dataset.goals.split(','); head.append(h('div',{class:'goals'},GOALS.map(g=>h('span',{class:on.includes(g)?'':'off',text:g+(on.includes(g)?' に効く':'')})))); }
  const intro=h('div',{class:'blk blk-intro'},head); intro.dataset.toc='はじめに'; const blocks=[intro]; let cur=intro;
  Array.from(v.childNodes).forEach(n=>{ if(n.nodeType===1&&n.tagName==='H2'){ cur=h('div',{class:'blk'}); cur.dataset.toc=n.textContent; blocks.push(cur); } cur.append(n); });
  if(t){ const anc=ordered(ancestors(t.id)).map(x=>x.id).filter(x=>!t.pre.includes(x));
    const box=h('div',{class:'route card'},chipRow('先に学ぶ駅',t.pre,'なし。ここから始められます。'),chipRow('この先で使う駅',t.next,'なし。'));
    if(anc.length) box.append(chipRow('さらにさかのぼると',anc,'')); intro.append(box); }
  const end=h('div',{class:'blk blk-end'},h('div',{class:'end'})); end.dataset.toc=t?'学習済みにする':'地図に戻る'; blocks.push(end);
  v.replaceChildren.apply(v,blocks);
  $$('[data-w]',v).forEach(el=>{ const fn=W[el.dataset.w]; if(!fn) return; el.classList.add('w'); const cfg=h('div'); cfg.append.apply(cfg,Array.from(el.childNodes));
    if(el.dataset.title) el.append(h('div',{class:'w-h',text:el.dataset.title})); const b=h('div',{class:'w-b'}); el.append(b);
    try{ fn(b,el,cfg); }catch(e){ console.error(e); b.append(h('div',{class:'info',text:'この部品の表示に失敗しました：'+e.message})); } });
  wireInline(v);
}
const NOTE_SVG='<svg viewBox="-34 -48 68 72" aria-hidden="true"><ellipse rx="15" ry="10.4" transform="rotate(-20)"/><line x1="13.4" y1="-3" x2="13.4" y2="-46"/></svg>';
function drawEnd(v,burst){
  const t=byId[v.id], el=$('.end',v); el.replaceChildren();
  const btn=(text,cls,fn)=>{ const b=h('button',{type:'button',class:'btn '+cls,text}); b.addEventListener('click',fn); return b; };
  const row=h('div',{class:'row c'});
  if(!t){ if(v.id==='home') row.append(btn('最初の駅へ：1 鍵盤と 12 音','fill big',()=>openView('c01',0,false)));
    row.append(btn('地図に戻る','ghost',toMap)); el.append(h('h3',{text:v.id==='home'?'準備ができたら、地図に戻って最初の駅へ':'地図に戻って続けましょう'}),row); return; }
  const dn=isDone(t.id);
  if(dn){ const b=h('div',{class:'burst'+(burst?' go':''),html:NOTE_SVG}); el.append(b,h('h3',{text:'〈'+t.num+' '+t.short+'〉を学習済みにしました'}),h('p',{class:'note',text:'地図の音符が塗りつぶされました。'})); }
  else el.append(h('h3',{text:'読み終えて、手元のピアノで試せたら学習済みにしましょう'}),h('p',{class:'note',text:'地図の音符が塗りつぶされます（このブラウザに保存されます）。'}));
  if(!dn) row.append(btn('この駅を学習済みにする','fill big',()=>{ setDone(t.id,true); drawEnd(v,true); }));
  const ready=t.next.filter(id=>!isDone(id)&&byId[id].pre.every(isDone)), later=t.next.filter(id=>!ready.includes(id));
  if(dn) ready.forEach(id=>row.append(btn('次の駅へ：'+byId[id].num+' '+byId[id].short,'fill big',()=>openView(id,0,false))));
  row.append(btn('地図に戻る','ghost',toMap));
  if(dn) row.append(btn('学習済みを取り消す','ghost',()=>{ setDone(t.id,false); drawEnd(v,false); }));
  el.append(row);
  if(dn&&later.length) el.append(h('div',{class:'card endnx'},h('h4',{text:'この先の駅'}),h('div',{class:'chipsr'},later.map(chipEl))));
  paintMap();
}
function renderRet(){ const host=$('#retHost'); host.replaceChildren(); if(!ret.length) return;
  const r=ret[ret.length-1], b=h('button',{type:'button',class:'ret',text:'↩ 〈'+titleOf(r.id)+'〉の続きに戻る'});
  b.addEventListener('click',()=>{ const x=ret.pop(); openView(x.id,x.top,false); }); host.append(b); }
function renderPre(){ const t=byId[CUR], s=$('#preSheet'); s.replaceChildren(h('h4',{text:'先に学ぶ駅'})); if(!t) return;
  s.append(t.pre.length?h('div',{class:'chipsr'},t.pre.map(chipEl)):h('p',{class:'note',text:'この駅に前提はありません。ここから始められます。'}));
  const anc=ordered(ancestors(t.id)).map(x=>x.id).filter(x=>!t.pre.includes(x)); if(anc.length) s.append(h('h4',{text:'さらにさかのぼると'}),h('div',{class:'chipsr'},anc.map(chipEl)));
  s.append(h('p',{class:'note',text:'選ぶとその駅に移ります。「続きに戻る」で、いまの場所に戻れます。'})); paintMap(); }
function openView(id,top,push){
  const v=document.getElementById(id); if(!v||!v.classList.contains('view')) return;
  if(push&&CUR&&CUR!==id&&!elS.hidden) ret.push({id:CUR,top:sgBody.scrollTop});
  stopAll(); closeSheets(); CUR=id; if(byId[id]) SEL=id;
  VIEWS.forEach(x=>{ x.hidden=x!==v; }); initView(v);
  const t=byId[id];
  $('#sgCrumb').textContent=t?(MROWS[t.row][0]+' ／ '+(t.col+1)+'. '+STAGES[t.col]):'地図の外のページ';
  $('#sgTitle').textContent=(t?t.num+'　':'')+v.dataset.title;
  $('#preBtn').hidden=!t;
  tocEl.replaceChildren.apply(tocEl,$$('.blk',v).map((b,i)=>{ const x=h('button',{type:'button',text:b.dataset.toc}); x.dataset.i=i; return x; }));
  renderRet(); drawEnd(v,false); showL(); syncHash();
  sgBody.scrollTop=top||0;
  const bh=sgBody.clientHeight; $$('.blk',v).forEach(b=>b.classList.toggle('pre',!calm()&&b.offsetTop>sgBody.scrollTop+bh));
  onScroll(); paintMap();
}
let tick=0;
function onScroll(){ if(tick) return; tick=requestAnimationFrame(()=>{ tick=0; const v=CUR&&document.getElementById(CUR); if(!v||elS.hidden) return;
  const top=sgBody.scrollTop, bh=sgBody.clientHeight, max=sgBody.scrollHeight-bh;
  $('.prog i',elS).style.width=(max>0?Math.min(1,top/max)*100:100)+'%';
  let curI=0; $$('.blk',v).forEach((b,i)=>{ if(b.offsetTop<top+bh-70) b.classList.remove('pre'); if(b.offsetTop<=top+bh*.35) curI=i; });
  $$('button',tocEl).forEach(b=>b.classList.toggle('on',+b.dataset.i===curI)); }); }
sgBody.addEventListener('scroll',onScroll,{passive:true});
tocEl.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; const v=document.getElementById(CUR), t=$$('.blk',v)[+b.dataset.i];
  if(t){ t.classList.remove('pre'); sgBody.scrollTo({top:t.offsetTop-8,behavior:calm()?'auto':'smooth'}); } });
function toMap(){ stopAll(); closeSheets(); ret.length=0; hideL(); CUR=null; syncHash(); paintMap(); }
function syncHash(){ try{ const want=CUR||''; if(location.hash.slice(1)!==want) location.hash=want; }catch(e){} $('#app').scrollTop=0; }   /* 駅の id と同じ # にすると、ブラウザが舞台ごとスクロールしてしまうのを戻す */
function route(hh){ const v=hh&&document.getElementById(hh); if(v&&v.classList.contains('view')){ if(hh!==CUR) openView(hh,0,false); } else if(!elS.hidden) toMap(); }
window.addEventListener('hashchange',()=>{ const hh=location.hash.slice(1); if(hh!==(CUR||'')) route(hh); });
document.addEventListener('click',e=>{ const a=e.target.closest&&e.target.closest('a[href^="#"]'); if(!a) return; const id=a.getAttribute('href').slice(1), v=document.getElementById(id);
  if(v&&v.classList.contains('view')){ e.preventDefault(); openView(id,0,true); } });
document.addEventListener('keydown',e=>{ if(e.key!=='Escape') return; if($$('.sheet').some(s=>!s.hidden)){ closeSheets(); return; } if(!elS.hidden) toMap(); });

/* ================= 起動 ================= */
(function boot(){
  const k0=clamp(+store.get('key',0)||0,0,11); KEY=KEYS[k0];
  $$('.keysel').forEach(sel=>{ KEYS.forEach((k,i)=>sel.append(h('option',{value:i,text:k.name}))); sel.value=String(k0); sel.addEventListener('change',()=>setKey(+sel.value)); });
  $$('.ratesel').forEach(sel=>{ RATES.forEach(r=>sel.append(h('option',{value:String(r),text:r+'×'}))); sel.value=String(TR.rate); sel.addEventListener('change',()=>setRate(+sel.value)); });
  $$('.volr').forEach(vr=>{ vr.value=Math.round(AU.vol*100); vr.addEventListener('input',()=>{ AU.vol=vr.value/100; store.set('vol',AU.vol); if(AU.out) AU.out.gain.value=AU.vol; $$('.volr').forEach(o=>{ if(o!==vr) o.value=vr.value; }); }); });
  $('#stopBtn').addEventListener('click',()=>stopAll());
  $('#closeBtn').addEventListener('click',toMap);
  $('#sndBtn').addEventListener('click',()=>toggleSheet($('#sndSheet'),$('#sndBtn')));
  $('#preBtn').addEventListener('click',()=>toggleSheet($('#preSheet'),$('#preBtn'),renderPre));
  $('#menuBtn').addEventListener('click',()=>toggleSheet($('#menuSheet'),$('#menuBtn'),()=>{ const r=$('#menuBtn').getBoundingClientRect(); $('#menuSheet').style.top=Math.round(r.bottom+8)+'px'; }));
  $('#menuSheet').addEventListener('click',e=>{ if(e.target.closest('a')) closeSheets(); });
  $('#fitBtn').addEventListener('click',()=>{ SEL=null; paintMap(); fit(true); });
  $('#nextBtn').addEventListener('click',()=>{ const id=$('#nextBtn').dataset.id; if(id) pickNote(id); });
  $('#goalSeg').append(segBtns([['','すべて']].concat(Object.keys(GOALT).map(k=>[k,GOALT[k][0]])),v=>{ GOAL=v; SEL=null; paintMap(); },''));
  let rz=0, lastW=0, lastP=null;
  window.addEventListener('resize',()=>{ clearTimeout(rz); rz=setTimeout(()=>{ const w=svgM.clientWidth, hh=svgM.clientHeight, p=w<720||w<hh*.9;
    if(w!==lastW||p!==lastP){ lastW=w; lastP=p; sky(); buildMap(); } else { vh=hh; apply(); } },180); });
  sky(); buildMap(); lastW=svgM.clientWidth; lastP=portrait;
  const id=location.hash.slice(1); if(id) route(id);
})();
