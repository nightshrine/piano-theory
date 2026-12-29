'use strict';
/* ================= 耳の練習 =================
   mountEar(host,{mode,lv,n,onDone}) … n 問で 1 セット。直近 10 問の正解率で難しさが上下する */
const FEEL=['','家に帰った音。ここで終われる','半端な音。[1] か [3] へ動きたい','明るくてやわらかい音','重たい音。[3] へ下りたい','まっすぐで堂々とした音','少し切ない音','[1] へ上がりたくて仕方ない音'];
const EAR={
  deg:{n:'番号あて',s:'鳴った 1 音が、キーの何番か',use:'メロディもベースも、これで聞き取る',c:'c05',icon:'5',lv:[['1・3・5',[1,3,5]],['1 〜 5',[1,2,3,4,5]],['1 〜 6',[1,2,3,4,5,6]],['7 つ全部',[1,2,3,4,5,6,7]]]},
  bass:{n:'ベースを追う',s:'4 つの低い音を、番号で追いかける',use:'耳コピの本体。ベースが分かればコードが決まる',c:'c13',icon:'4',lv:[['1 4 5 6 だけ',[1,4,5,6]],['1 〜 6',[1,2,3,4,5,6]],['バンドの音で',[1,2,3,4,5,6]],['7 や下がるベースも',[1,2,3,4,5,6,7]]]},
  type:{n:'型あて',s:'どの定番進行かを当てる',use:'型が分かると、4 小節が一瞬で取れる',c:'c10',icon:'6',lv:[['4 つの型',['4536','6451','1564','1645']],['＋切ない型',['4536','6451','1564','6415','4566','andal']],['バンドの音で',['4536','6451','1564','6415','4566','1645','251']],['飾りつき',['4536','4536s','naki','marusa','mario','251','andal']]]},
  tri:{n:'明るい？ 暗い？',s:'コードの色を聞き分ける',use:'ベースが同じでも、コードを間違えなくなる',c:'c06',icon:'3',lv:[['明るい / 暗い',['','m']],['＋ 7（せき立てる）',['','m','7']],['＋おしゃれな M7・m7',['','m','7','M7','m7']],['＋ sus4・dim',['','m','7','M7','m7','sus4','dim']]]},
  mel:{n:'メロディを取る',s:'短いフレーズを番号で書き取る',use:'耳コピの仕上げ。サビのメロディが弾ける',c:'c14',icon:'1',lv:[['3 音・となりへ',{len:3,leap:0}],['5 音・となりへ',{len:5,leap:0}],['5 音・1 回跳ぶ',{len:5,leap:1}],['7 音・自由',{len:7,leap:2}]]}
};
const TRIN={'':['明るい','メジャー'],m:['暗い','マイナー'],'7':['せき立てる','7'],M7:['透き通る','M7'],m7:['やわらかく暗い','m7'],sus4:['宙ぶらりん','sus4'],dim:['不安','dim']};
const EARS=store.get('ear2',{}); const earSt=m=>EARS[m]||(EARS[m]={lv:0,h:[],ok:0,all:0});
const earSave=()=>store.set('ear2',EARS);

function mountEar(host,cfg){
  const M=EAR[cfg.mode], st=earSt(cfg.mode), N=cfg.n||10; let lv=cfg.lv!=null?cfg.lv:st.lv, qi=0, okN=0, q=null, dead=false, ans=[], locked=false, keyMode=store.get('earkey','fix'), key=KEYS[0];
  const res=[]; const root=h('div',{class:'ear'}); const dots=h('div',{class:'edots'}), fieldE=h('div',{class:'efield'}), say=h('p',{class:'esay','aria-live':'polite'}), tools=h('div',{class:'etools'}), pad=h('div',{class:'epad'}), foot=h('div',{class:'efoot'});
  root.append(dots,fieldE,say,tools,pad,foot); host.append(root);
  const newKey=()=>{ key=keyMode==='fix'?KEYS[0]:KEYS[pick([0,2,3,4,5,7,8,9,10])]; };
  const bandOn=()=>(cfg.mode==='bass'||cfg.mode==='type')&&lv>=2;

  function dotsDraw(){ dots.replaceChildren.apply(dots,Array.from({length:N},(_,i)=>h('i',{class:i<res.length?(res[i]?'ok':'ng'):i===qi?'cur':''}))); }
  /* 問題を作る */
  function make(){
    const L=M.lv[lv][1]; ans=[]; locked=false; if(qi===0||keyMode==='move') newKey();
    if(cfg.mode==='deg'){ let d; do d=pick(L); while(q&&q.d===d&&Math.random()<.8); q={d,m:noteNear(d)}; }
    if(cfg.mode==='tri'){ const t=pick(L); q={t,r:pick([55,57,58,60,62,63,65])}; }
    if(cfg.mode==='type'){ const ids=L.slice().sort(()=>Math.random()-.5).slice(0,4); q={id:pick(ids),ids}; q.p=PROG(q.id).p; }
    if(cfg.mode==='bass'){ q={}; if(lv<1) q.p=pick(['VIm IV V I','I VIm IV V','IV V VIm VIm','I V VIm IV','VIm IV I V','IV I V VIm','I IV V V','VIm V IV V','I IV I V']); else if(lv<3) q.p=pick(['IV V IIIm VIm','VIm IV V I','I V VIm IV','VIm IIm V I','I VIm IIm V','IV IIIm IIm V','IIm V I VIm','VIm V IV IIIm','VIm IIIm IV V','I IIIm IV V','IV V VIm I']); else q.p=pick(['I V/VII VIm V','I V/VII VIm I/V','IV I/III IIm V','IV V VIm V/VII','VIm V IV I/III','I I/III IV V','IV V I/III VIm']);
      q.want=progSegs(q.p,key).segs.map(s=>degOfPc(s.ch.bass.pc)); ans=[q.want[0]]; }
    if(cfg.mode==='mel'){ const o=L; const w=[pick([1,3,5])]; let leaps=o.leap; while(w.length<o.len){ const c=w[w.length-1]; let n; if(leaps>0&&Math.random()<.35){ n=c+pick([-4,-3,-2,2,3,4]); leaps--; } else n=c+pick([-1,1,1,-1,0].slice(0,o.len>3?5:4)); if(n<1||n>8) continue; w.push(n); } const last=w[w.length-1]; if(o.len>3&&![1,3,5,8].includes(last)){ const t=[1,3,5,8].sort((a,b)=>Math.abs(a-last)-Math.abs(b-last))[0]; w[w.length-1]=t; }
      const R=pick(o.len===3?[[1,1,2],[1.5,.5,2],[1,1,2]]:o.len===5?[[1,.5,.5,1,2],[.5,.5,1,1,2],[1,1,.5,.5,2]]:[[.5,.5,1,.5,.5,1,2],[1,.5,.5,1,.5,.5,2]]); q={steps:w,R,want:w.map(x=>x===8?1:x)}; ans=[q.want[0]]; }
    draw(); play();
  }
  const noteNear=d=>{ const t=key.tonic+MAJ[d-1]; return t>key.tonic+7?(Math.random()<.5?t-12:t):t; };
  const degOfPc=pc=>key.deg.findIndex(x=>x.pc===mod(pc,12))+1;
  const cad=()=>{ const g=progSegs('I IV V I',key,{beats:1}); const e=buildAcc(g.segs,'whole',{lo:55,low:true}); e.forEach(x=>{ x.v*=.72; }); return {ev:e,len:4.6}; };
  function play(o){ o=o||{}; let ev=[],len=0,bpm=112; const T=[];
    if(cfg.mode==='deg'){ if(!o.short){ const c=cad(); ev=c.ev; len=c.len; } ev.push({t:len,d:2.2,m:q.m,v:.9,q:0}); len+=2.4; bpm=126; }
    if(cfg.mode==='tri'){ const iv=QUAL[q.t]; if(o.arp) iv.forEach((v,i)=>ev.push({t:i,d:1,m:q.r+v,v:.75})); const t0=o.arp?iv.length:0; ev.push({t:t0,d:3,m:q.r-12,v:.6}); iv.forEach(v=>ev.push({t:t0,d:3,m:q.r+v,v:.66})); len=t0+3; bpm=100; }
    if(cfg.mode==='mel'){ if(!o.short){ const c=cad(); ev=c.ev; len=c.len; } q.steps.forEach((s,i)=>{ ev.push({t:len,d:q.R[i]*.95,m:key.tonic+(s===8?12:MAJ[s-1]),v:.9,q:i}); len+=q.R[i]; }); bpm=o.slow?66:108; }
    if(cfg.mode==='bass'||cfg.mode==='type'){ const beats=q.p.split(/\s+/).length>8?4:4, pg=progSegs(q.p,key,{beats}); len=pg.len; const band=bandOn(); let a=buildAcc(pg.segs,band?'eight':'two',{lo:60,ctr:67,low:true}); if(o.bass) a=a.filter(e=>e.p==='L'); else if(!band) a.forEach(e=>{ if(e.p==='R') e.v*=.72; });
      a.forEach(e=>{ if(e.p==='L'){ if(band||o.bass) e.i=band?'b':null; e.v*=1.1; } }); ev=a; if(band&&!o.bass){ ev=ev.concat(buildDrums(len)); genMelody(pg.segs,len,{key,lo:67,hi:84,scale:'majpent'}).forEach(n=>ev.push({t:n.t,d:n.d*.9,m:n.m,v:.6,i:'l'})); } bpm=o.slow?72:band?126:104; T.push.apply(T,pg.segs); }
    playSeq({ev,len,bpm,tail:.5,fixed:true,onNote:(e,on)=>{ if(e.q!=null) slotNow(on?e.q:-1); },onPos:b=>{ if(T.length) slotNow(T.findIndex(s=>b>=s.t-1e-6&&b<s.t+s.len-1e-6)); },onStop:()=>slotNow(-1)}); }
  function slotNow(i){ $$('.sl',fieldE).forEach((e,j)=>e.classList.toggle('now',j===i)); fieldE.classList.toggle('ring',i>=0); }

  function draw(){ dotsDraw(); say.innerHTML={deg:'いまの音は何番？',bass:'低い音だけを追いかけて、番号を順に押す',type:'どの型？',tri:'このコードの色は？',mel:'1 音目は見せています。続きの番号を順に押す'}[cfg.mode]; say.className='esay'; fieldE.className='efield'; fieldE.style.removeProperty('--c'); foot.replaceChildren(); fieldE.replaceChildren();
    if(cfg.mode==='bass'||cfg.mode==='mel') slots(); else fieldE.append(h('div',{class:'eq',text:'？'}));
    const t=[btn('もう一度','sm ghost',()=>play(),'again')]; if(cfg.mode==='deg'||cfg.mode==='mel') t.push(btn(cfg.mode==='deg'?'この音だけ':'フレーズだけ','sm ghost',()=>play({short:true}))); if(cfg.mode==='tri') t.push(btn('1 音ずつ','sm ghost',()=>play({arp:true}))); if(cfg.mode==='bass') t.push(btn('ベースだけ','sm ghost',()=>play({bass:true}))); if(cfg.mode==='bass'||cfg.mode==='mel') t.push(btn('ゆっくり','sm ghost',()=>play({slow:true,short:true}))); tools.replaceChildren.apply(tools,t);
    if(cfg.mode==='type'){ pad.className='epad types'; pad.replaceChildren.apply(pad,q.ids.map(id=>{ const P=PROG(id); const b=h('button',{type:'button',class:'tp'},tilesOf(P.p.split(' ').slice(0,8).join(' '),key,{name:false}),h('span',{text:P.n})); b.addEventListener('click',()=>judge(id,b)); b._v=id; return b; })); }
    else if(cfg.mode==='tri'){ pad.className='epad tris'; pad.replaceChildren.apply(pad,M.lv[lv][1].map(k=>{ const b=h('button',{type:'button',class:'tr2 q-'+(k||'M')},h('b',{text:TRIN[k][0]}),h('small',{text:TRIN[k][1]})); b.addEventListener('click',()=>judge(k,b)); b._v=k; return b; })); }
    else { const set=cfg.mode==='mel'?[1,2,3,4,5,6,7]:M.lv[lv][1]; pad.className='epad nums n'+set.length; pad.replaceChildren.apply(pad,set.map(d=>{ const b=h('button',{type:'button',class:'nk d'+d},h('b',{text:String(d)}),h('small',{text:LABEL.mode==='cde'?noteName(key.deg[d-1].pc,key):DEG_NAME[d]})); b.addEventListener('click',()=>cfg.mode==='deg'?judge(d,b):put(d)); b._v=d; return b; })); }
  }
  function slots(chk){ const w=q.want; fieldE.replaceChildren(h('div',{class:'sls s'+w.length},w.map((d,i)=>{ const a=ans[i], e=h('div',{class:'sl'+(a?' d'+a:'')+(i===0?' given':'')+(chk?(a===d?' ok':' ng'):'')},h('b',{text:a?String(a):''})); if(chk&&a!==d) e.append(h('small',{class:'dg d'+d,text:String(d)})); return e; })), chk?null:h('button',{type:'button',class:'del','aria-label':'1 つ消す',onclick:()=>{ if(ans.length>1&&!locked){ ans.pop(); slots(); } }},'1 つ消す')); }
  function put(d){ if(locked||ans.length>=q.want.length) return; stopAll(); ans.push(d); const c=actx(); tone(cfg.mode==='bass'?36+key.deg[d-1].pc:key.tonic+MAJ[d-1],c.currentTime+.01,.5,.7); slots(); if(ans.length===q.want.length){ locked=true; setTimeout(()=>{ if(dead) return; const good=ans.every((a,i)=>a===q.want[i]); slots(true); after(good); },420); } }
  function judge(v,b){ if(locked) return; locked=true; const right=cfg.mode==='deg'?q.d:cfg.mode==='tri'?q.t:q.id, good=v===right; Array.from(pad.children).forEach(x=>{ if(x._v===right) x.classList.add('ok'); else if(x===b) x.classList.add('ng'); else x.classList.add('dim'); });
    if(cfg.mode==='deg'){ fieldE.style.setProperty('--c','var(--d'+q.d+')'); fieldE.classList.add('lit'); const box=kbBox('',w=>handKB({lo:key.tonic-(isBlack(key.tonic)?1:0)-5,hi:key.tonic+14,w,h:92})); box.after=k=>k.set([{m:key.tonic,soft:true,l:noteName(key.pc,key)},{m:q.m,l:noteName(q.m,key),c:q.d}]); fieldE.replaceChildren(h('div',{class:'eq',text:String(q.d)}),box); }
    if(cfg.mode==='tri'){ fieldE.classList.add('lit'); fieldE.style.setProperty('--c',q.t===''||q.t==='M7'?'var(--d4)':q.t==='7'||q.t==='dim'?'var(--d5)':'var(--d6)'); fieldE.replaceChildren(h('div',{class:'eq w',text:TRIN[q.t][0]}),h('p',{text:TRIN[q.t][1]})); }
    if(cfg.mode==='type'){ fieldE.replaceChildren(tilesOf(q.p,key,{cls:'big'}),h('p',{class:'ename',text:PROG(q.id).n+'　'+PROG(q.id).f})); }
    after(good); }
  function after(good){ res.push(good); if(good) okN++; st.all++; if(good) st.ok++; if(cfg.lv==null){ st.h.push(good?1:0); if(st.h.length>10) st.h.shift(); } earSave(); dotsDraw();
    let t=good?'正解！':'おしい。'; if(cfg.mode==='deg') t+='['+q.d+']'+' は'+FEEL[q.d]; if(cfg.mode==='tri') t+='答えは「'+TRIN[q.t][0]+'」'; if(cfg.mode==='bass'){ const P=PROGS.find(p=>p.p===q.p); t+=q.want.map(d=>'['+d+']').join('')+(P?'　'+P.n:''); } if(cfg.mode==='mel') t+=q.want.map(d=>'['+d+']').join(''); if(cfg.mode==='type') t+='「'+PROG(q.id).n+'」'; say.innerHTML=rich(t); say.classList.add(good?'ok':'ng');
    /* 不安定な音は、家に帰るまでを聞かせる */
    if(cfg.mode==='deg'){ const path={1:[1],2:[2,1],3:[3,2,1],4:[4,3],5:[5,1],6:[6,5],7:[7,8]}[q.d], off=q.m-(key.tonic+MAJ[q.d-1]); playSeq({ev:path.map((d,i)=>({t:i*.8,d:i===path.length-1?1.8:.8,m:key.tonic+(d===8?12:MAJ[d-1])+off,v:.8})),len:path.length*.8+1,bpm:110,fixed:true}); }
    else if(!good&&cfg.mode!=='tri') setTimeout(()=>{ if(!dead&&locked) play({short:true,slow:cfg.mode==='mel',bass:cfg.mode==='bass'}); },500);
    foot.replaceChildren(btn(res.length>=N?'結果を見る':'つぎの問題','pri',next,'next')); if(cfg.compact) foot.scrollIntoView({block:'end'}); }
  function next(){ if(dead) return; stopAll(); qi++; if(res.length>=N) return finish(); make(); }
  function finish(){ let up=0; if(cfg.lv==null){ const s=st.h.reduce((a,b)=>a+b,0); if(st.h.length>=8&&s/st.h.length>=.8&&st.lv<M.lv.length-1){ st.lv++; st.h=[]; up=1; } else if(st.h.length>=8&&s/st.h.length<=.4&&st.lv>0){ st.lv--; st.h=[]; up=-1; } earSave(); }
    REC.mark('ear'); if(cfg.onDone){ cfg.onDone({ok:okN,n:N,up}); if(cfg.compact) return; }
    root.replaceChildren(h('div',{class:'eres'},h('div',{class:'big2'},h('b',{text:String(okN)}),h('span',{text:'/ '+N})),h('p',{html:rich(up>0?'レベルが上がりました。次は「'+M.lv[st.lv][0]+'」です。':up<0?'1 つ前のレベルに戻して、耳を固めます。':okN/N>=.8?'この調子なら、もうすぐ次のレベルです。':'間違えた音ほど、答えのあとの「帰り道」をよく聞いてください。')}),btn('もう 1 セット','pri',()=>{ qi=0; okN=0; res.length=0; lv=cfg.lv!=null?cfg.lv:st.lv; root.replaceChildren(dots,fieldE,say,tools,pad,foot); make(); },'again'),cfg.back?btn('耳の練習へ戻る','ghost',cfg.back):null)); }
  function intro(){ root.classList.add('pre'); fieldE.replaceChildren(h('div',{class:'eq',text:'♪'})); say.innerHTML=rich(M.s+'<br><small>'+M.use+'</small>'); pad.className='epad'; pad.replaceChildren(); tools.replaceChildren(h('span',{class:'lvn',text:'レベル '+(lv+1)+'　'+M.lv[lv][0]})); dotsDraw(); foot.replaceChildren(btn('はじめる','pri',()=>{ root.classList.remove('pre'); make(); },'play')); }
  intro();
  return {setLv(v){ st.lv=v; st.h=[]; earSave(); lv=v; qi=0; okN=0; res.length=0; stopAll(); intro(); },setKeyMode(v){ keyMode=v; store.set('earkey',v); },get lv(){ return lv; },get keyMode(){ return keyMode; },destroy(){ dead=true; stopAll(); root.remove(); }};
}

/* ================= まねっこ・問いと答え（即興の対話） =================
   2 小節: 画面のフレーズ → 2 小節: あなた。伴奏はずっと流れる */
function mountEcho(host,cfg){
  const key=KEYS[cfg.key||0], prog=cfg.prog||'I VIm IV V', bpm=cfg.bpm||84, poolId=cfg.pool||'penta'; const {segs,len}=progSegs(prog,key,{beats:4}); let ph=[], shown=false, dead=false, playing=false, n=0;
  const turn=h('div',{class:'turn'}), dots=h('div',{class:'beats'},[0,1,2,3].map(()=>h('i'))), line=h('div',{class:'eline'}), kb=kbBox('',w=>handKB({lo:60,hi:79,w,h:136})), root=h('div',{class:'echo'});
  const go=btn('はじめる','pri',()=>playing?stop():start(),'play'), rev=btn('答えを見る','ghost sm',()=>{ shown=!shown; draw(); }), nw=btn('新しいフレーズ','ghost sm',()=>{ make(); if(playing) start(); });
  root.append(h('div',{class:'tbox'},turn,dots),line,kb,h('div',{class:'etools'},rev,nw),h('div',{class:'efoot'},go)); host.append(root);
  function make(){ const pool=poolOf(poolId,key,key.tonic,key.tonic+12), sc=pool.length; const R=pick(cfg.easy?[[1,1,2],[2,1,1],[1,.5,.5,2],[1.5,.5,2]]:[[1,.5,.5,1,1,2],[1.5,.5,1,1,2],[.5,.5,1,1,.5,.5,2],[1,1,.5,.5,1,2]]); let i=clamp(Math.floor(sc/2)+rnd(3)-1,0,sc-1); ph=[]; let t=0; R.forEach((d,k)=>{ ph.push({t,d:d*.92,m:pool[i]}); t+=d; let s; do s=pick([-1,1,-1,1,-2,2,0]); while(i+s<0||i+s>=sc); i+=s; });
    if(cfg.qa){ const bad=pool.filter(m=>[2,9,11].includes(mod(m-key.pc,12))), l=ph[ph.length-1]; if(bad.length) l.m=bad.sort((a,b)=>Math.abs(a-l.m)-Math.abs(b-l.m))[0]; } shown=!!cfg.show; draw(); }
  function draw(){ rev.lastChild.textContent=shown?'答えを隠す':'答えを見る'; line.innerHTML=shown?ph.map(x=>chipHTML('',DEGL.indexOf(degLabel(x.m,key))>=0?degLabel(x.m,key).replace(/[♭♯]/,''):1,'')).join(''):ph.map(()=>'<b class="dg q">？</b>').join(''); base(); }
  function base(){ if(!kb.kb) return; const pool=poolOf(poolId,key,60,79); kb.kb.set(pool.map(m=>({m,soft:true,l:noteName(m,key)}))); } kb.after=base;
  function start(){ stopAll(); playing=true; go.lastChild.textContent='止める'; wake(true); let ev=buildAcc(segs,cfg.pat||'whole',{lo:52,ctr:58,low:true,vel:.62}).concat(buildDrums(len).map(e=>Object.assign(e,{v:e.v*.55}))); const L=8; for(let b=0;b<len;b+=L*2) ph.forEach((x,i)=>ev.push({t:b+x.t,d:x.d,m:x.m,v:.95,mel:1,qi:i}));
    playSeq({ev,len,bpm,fixed:true,loop:true,pre:4,beats:4,onPre:b=>{ turn.textContent='聞く番まで '+Math.ceil(-b); },onPos:(b,abs)=>{ const mine=(b%16)>=8; const k=mine?'you':'me'; if(root.dataset.t!==k){ root.dataset.t=k; turn.textContent=mine?(cfg.qa?'あなたの答え':'まねして弾く'):'聞く'; if(mine) n++; if(n>=(cfg.rounds||4)&&!mine&&cfg.onDone){ const f=cfg.onDone; cfg.onDone=null; f(); } } const i=Math.floor(b%4); if(dots._i!==i){ dots._i=i; Array.from(dots.children).forEach((e,j)=>e.classList.toggle('on',i===j)); } },
      onNote:(e,on)=>{ if(!e.mel) return; const c=line.children[e.qi]; if(c) c.classList.toggle('now',on); if(shown&&kb.kb) kb.kb.hit(e.m,on); },onStop:()=>{ playing=false; root.dataset.t=''; dots._i=-1; Array.from(dots.children).forEach(e=>e.classList.remove('on')); if(!dead){ go.lastChild.textContent='もう一度'; turn.textContent=cfg.qa?'問いと答え':'まねっこ'; wake(false); } }}); }
  function stop(){ stopAll(); }
  turn.textContent=cfg.qa?'問いと答え':'まねっこ'; make();
  return {destroy(){ dead=true; stopAll(); wake(false); root.remove(); }};
}
