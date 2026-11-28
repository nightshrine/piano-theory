'use strict';
/* ================= 小道具 ================= */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
function h(tag,attrs,...kids){
  const e=document.createElement(tag);
  if(attrs) for(const k in attrs){ const v=attrs[k]; if(v==null||v===false) continue;
    if(k==='class') e.className=v; else if(k==='text') e.textContent=v; else if(k==='html') e.innerHTML=v;
    else if(k.startsWith('on')) e.addEventListener(k.slice(2),v); else e.setAttribute(k,v===true?'':v); }
  for(const c of kids.flat()){ if(c==null||c===false) continue; e.append(c.nodeType?c:document.createTextNode(String(c))); }
  return e;
}
const NS='http://www.w3.org/2000/svg';
function sv(tag,attrs,...kids){
  const e=document.createElementNS(NS,tag);
  if(attrs) for(const k in attrs){ if(attrs[k]==null) continue; if(k==='text') e.textContent=attrs[k]; else e.setAttribute(k,attrs[k]); }
  for(const c of kids.flat()) if(c) e.append(c);
  return e;
}
const store={
  get(k,d){ try{ const v=localStorage.getItem('pt:'+k); return v==null?d:JSON.parse(v); }catch(e){ return d; } },
  set(k,v){ try{ localStorage.setItem('pt:'+k,JSON.stringify(v)); }catch(e){} }
};
const mod=(n,m)=>((n%m)+m)%m;
const rnd=n=>Math.floor(Math.random()*n);
const pick=a=>a[rnd(a.length)];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function segBtns(items,cb,init,cls){
  const g=h('div',{class:'seg'+(cls?' '+cls:'')});
  items.forEach(([v,label])=>{ const b=h('button',{class:'btn sm'+(v===init?' on':''),type:'button',text:label});
    b.addEventListener('click',()=>{ $$('.btn',g).forEach(x=>x.classList.toggle('on',x===b)); cb(v); }); b._v=v; g.append(b); });
  g.setVal=v=>$$('.btn',g).forEach(x=>x.classList.toggle('on',x._v===v));
  return g;
}

/* ================= 理論 ================= */
const LET=['C','D','E','F','G','A','B'], LPC=[0,2,4,5,7,9,11], MAJ=[0,2,4,5,7,9,11];
const SOL=['ド','レ','ミ','ファ','ソ','ラ','シ'];
const SHARPN=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const FLATN=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const DEGL=['1','♭2','2','♭3','3','4','♯4','5','♭6','6','♭7','7'];
const ROM=['I','II','III','IV','V','VI','VII'];
const accStr=a=>a>0?'♯'.repeat(a):'♭'.repeat(-a);
const isBlack=m=>[1,3,6,8,10].includes(mod(m,12));
function spell(pc,l){ pc=mod(pc,12); const a=mod(pc-LPC[l]+6,12)-6; return {pc,l,a,name:LET[l]+accStr(a)}; }
function plain(pc,flat){ pc=mod(pc,12); const name=(flat?FLATN:SHARPN)[pc]; return {pc,l:LET.indexOf(name[0]),a:name.length>1?(flat?-1:1):0,name}; }
function mkKey(pc,l,a){
  const k={pc:mod(pc,12),l,a,name:LET[l]+accStr(a)};
  k.flat=a<0||(a===0&&l===3);
  k.deg=MAJ.map((iv,i)=>spell(k.pc+iv,(l+i)%7));
  k.tonic=k.pc<=6?60+k.pc:48+k.pc;
  return k;
}
const KEYS=[[0,0,0],[1,1,-1],[2,1,0],[3,2,-1],[4,2,0],[5,3,0],[6,3,1],[7,4,0],[8,5,-1],[9,5,0],[10,6,-1],[11,6,0]].map(d=>mkKey(d[0],d[1],d[2]));
let KEY=KEYS[0];
function relMinor(key){ const d=key.deg[5]; const k=mkKey(d.pc,d.l,d.a); k.tonic=key.tonic-3; k.flat=key.flat; return k; }
function degNote(key,d,acc){
  const b=key.deg[d-1]; const a=b.a+acc;
  if(Math.abs(a)>1) return plain(b.pc+acc,a<0);
  return {pc:mod(b.pc+acc,12),l:b.l,a,name:LET[b.l]+accStr(a)};
}
function pcName(pc,key){ key=key||KEY; pc=mod(pc,12); const d=key.deg.find(x=>x.pc===pc); return d?d.name:(key.flat?FLATN:SHARPN)[pc]; }
function degLabel(pc,key){ return DEGL[mod(pc-(key||KEY).pc,12)]; }
const QUAL={ '':[0,4,7], m:[0,3,7], dim:[0,3,6], aug:[0,4,8], sus4:[0,5,7], sus2:[0,2,7], '6':[0,4,7,9], m6:[0,3,7,9],
  '7':[0,4,7,10], M7:[0,4,7,11], m7:[0,3,7,10], mM7:[0,3,7,11], m7b5:[0,3,6,10], dim7:[0,3,6,9], '7sus4':[0,5,7,10],
  add9:[0,4,7,14], madd9:[0,3,7,14], '9':[0,4,7,10,14], M9:[0,4,7,11,14], m9:[0,3,7,10,14], '7b9':[0,4,7,10,13], aug7:[0,4,8,10] };
const QSHOW={m7b5:'m7(♭5)','7b9':'7(♭9)',madd9:'m(add9)'};
const IV_L={0:0,1:1,2:1,3:2,4:2,5:3,6:4,7:4,8:4,9:5,10:6,11:6,13:1,14:1};
const IV_LAB={0:'R',2:'2',3:'♭3',4:'3',5:'4',6:'♭5',7:'5',8:'♯5',9:'6',10:'♭7',11:'7',13:'♭9',14:'9'};
const RE_CH=/^([b#]?)(VII|VI|IV|V|III|II|I)([^/]*)(?:\/([b#]?)(VII|VI|IV|V|III|II|I))?$/;
const accN=s=>s==='b'?-1:s==='#'?1:0;
function parseChord(tok,key,mode){
  const m=RE_CH.exec(tok); if(!m) return null;
  const q=m[3]; const ivs=QUAL[q]; if(!ivs) return null;
  const acc=accN(m[1]), d=ROM.indexOf(m[2])+1;
  const root=degNote(key,d,acc);
  const tones=ivs.map(iv=>{ const L=(root.l+((q==='dim7'&&iv===9)?6:IV_L[iv]))%7; let sp=spell(root.pc+iv,L); if(Math.abs(sp.a)>1) sp=plain(root.pc+iv,key.flat||sp.a<0); sp.iv=iv; return sp; });
  let bass=root, bassRom='';
  if(m[5]){ bass=degNote(key,ROM.indexOf(m[5])+1,accN(m[4])); bassRom='/'+(m[4]?(m[4]==='b'?'♭':'♯'):'')+m[5]; }
  const qs=QSHOW[q]!=null?QSHOW[q]:q;
  const pcs=tones.map(t=>t.pc), scale=key.deg.map(x=>x.pc), rel=mod(root.pc-key.pc,12);
  const dia=pcs.every(p=>scale.includes(p));
  let fn;
  if(mode==='minor') fn=({0:'t',3:'t',5:'s',2:'s',8:'s',7:'d',10:'d',11:'d'})[rel]||'x';
  else fn=dia?({0:'t',4:'t',9:'t',2:'s',5:'s',7:'d',11:'d'})[rel]:'x';
  return {tok,q,d,acc,root,tones,pcs,bass,dia,fn,
    name:root.name+qs+(m[5]?'/'+bass.name:''),
    rom:(acc<0?'♭':acc>0?'♯':'')+m[2]+qs+bassRom};
}
/* 文字列の小さな記法: 「1 2 3:2 _ 1+3+5:4」= 度数（'で1オクターブ上、,で下、b/#で半音）、:拍数、_は休み、+は同時。C4 のような絶対指定も可 */
function noteTok(n,key){
  let m=/^([A-G])([#b]?)(\d)$/.exec(n);
  if(m) return 12*(+m[3]+1)+LPC[LET.indexOf(m[1])]+accN(m[2]);
  m=/^([b#]?)([1-7])([',]*)$/.exec(n); if(!m) return null;
  let v=key.tonic+MAJ[+m[2]-1]+accN(m[1]);
  for(const c of m[3]) v+=(c==="'")?12:-12;
  return v;
}
function parseSeq(str,key,dflt){
  const ev=[]; let t=0;
  for(const tok of String(str||'').trim().split(/\s+/)){ if(!tok||tok==='|') continue;
    const sp=tok.split(':'); const d=sp[1]?parseFloat(sp[1]):(dflt||1);
    if(sp[0]!=='_') for(const n of sp[0].split('+')){ const m=noteTok(n,key); if(m!=null) ev.push({t,d,m}); }
    t+=d; }
  return {ev,len:t};
}
function progSegs(str,key,o){
  o=o||{}; const beats=o.beats||4; const segs=[]; let t=0, last=null;
  for(const bar of String(str||'').trim().split(/\s+/)){ if(!bar||bar==='|') continue;
    const parts=bar.split(','); const len=beats/parts.length;
    for(const p of parts){ const ch=p==='%'?last:parseChord(p,key,o.mode); if(ch){ segs.push({ch,t,len}); last=ch; } t+=len; } }
  return {segs,len:t};
}
/* 右手の押さえ方: 前のコードから一番動きが少ない転回形を選ぶ */
function voice(ch,prev,o){
  o=o||{}; const lo=o.lo==null?55:o.lo, ctr=o.ctr==null?lo+9:o.ctr;
  let pcs=ch.pcs.slice(); if(pcs.length>4) pcs=pcs.slice(1);
  pcs=pcs.filter((p,i)=>pcs.indexOf(p)===i);
  const n=pcs.length; let best=null,bc=1e9;
  const rots=o.rootpos?[0]:pcs.map((_,i)=>i);
  for(const r of rots) for(let base=lo-9;base<=lo+14;base++){
    if(mod(base,12)!==pcs[r]) continue;
    const v=[base]; for(let i=1;i<n;i++){ let x=v[i-1]+1; while(mod(x,12)!==pcs[(r+i)%n]) x++; v.push(x); }
    const av=v.reduce((a,b)=>a+b,0)/n; let c;
    if(prev&&prev.length&&!o.rootpos){ c=0;
      for(const x of v) c+=Math.min.apply(null,prev.map(p=>Math.abs(p-x)));
      for(const p of prev) c+=Math.min.apply(null,v.map(x=>Math.abs(p-x)));
      c+=Math.abs(av-ctr)*0.2; if(v[0]<lo-7||v[n-1]>lo+26) c+=50; }
    else c=Math.abs(av-ctr);
    if(c<bc){ bc=c; best=v; }
  }
  let bass=36+ch.bass.pc; if(bass<41) bass+=12;
  return {bass,rh:best,ch};
}
function lhTones(vo){
  const b=vo.bass, pcs=vo.ch.pcs;
  const above=min=>{ let x=b+min; for(let i=0;i<24;i++,x++) if(pcs.includes(mod(x,12))) return x; return b+12; };
  return {a1:b,a2:above(6),a3:b+12,a4:above(15)};
}
function partNotes(p,vo){
  const R=vo.rh;
  if(p==='B') return [vo.bass]; if(p==='Bo') return [vo.bass,vo.bass+12];
  if(p==='R') return R; if(p==='R1') return [R[0]]; if(p==='R2') return [R[1]]; if(p==='R3') return [R[Math.min(2,R.length-1)]];
  if(p==='Rt') return [R[R.length-1]];
  if(p[0]==='a') return [lhTones(vo)[p]];
  if(p[0]==='c'){ const ch=vo.ch; let r=48+ch.root.pc; if(r>55) r-=12; const iv=QUAL[ch.q]; return [p==='c1'?r:p==='c3'?r+iv[1]:r+iv[2]]; }
  return [];
}
const isLH=p=>/^(B|Bo|a\d|c\d)$/.test(p);
const rep=(n,step,d,part,vels,t0)=>Array.from({length:n},(_,i)=>[(t0||0)+i*step,d,part,vels[i%vels.length]]);
/* 伴奏パターン: [開始拍, 長さ, どの音, 強さ] */
const PAT={
  bass:{name:'ベースだけ',beats:4,mel:1,bar:[[0,4,'Bo',.8]],half:[[0,2,'Bo',.8]]},
  two:{name:'2分で置く',beats:4,bar:[[0,4,'Bo',.75],[0,2,'R',.7],[2,2,'R',.55]],half:[[0,2,'Bo',.75],[0,2,'R',.7]]},
  whole:{name:'白玉（全音符）',beats:4,mel:1,lv:'★',
    desc:'コードが変わる所で両手を置くだけ。静かな A メロ、歌を聞かせたい所、曲の入り。まずこれで最後まで止まらずに弾けることを目指します。',
    bar:[[0,4,'Bo',.8],[0,4,'R',.7]],half:[[0,2,'Bo',.8],[0,2,'R',.7]]},
  quarter:{name:'4分刻み',beats:4,lv:'★',
    desc:'右手のコードを 1 拍ごとに 4 回。左手は 1・3 拍目。拍がはっきり出るので歌いやすく、ミドルテンポの定番です。',
    bar:[[0,2,'B',.8],[2,2,'B',.65]].concat(rep(4,1,1,'R',[.72,.5,.62,.5])),half:[[0,2,'B',.8]].concat(rep(2,1,1,'R',[.72,.5]))},
  eight:{name:'8分刻み',beats:4,lv:'★★',
    desc:'右手を 8 分音符で 8 回。左手は「ターン・タ・ターン」（付点 4 分＋8 分＋2 分）。ポップスのサビで最もよく使う形です。拍の頭を少し強く弾くと前に進みます。',
    bar:[[0,1.5,'B',.8],[1.5,.5,'B',.55],[2,2,'B',.7]].concat(rep(8,.5,.5,'R',[.72,.42,.56,.42])),half:[[0,1.5,'B',.8],[1.5,.5,'B',.55]].concat(rep(4,.5,.5,'R',[.72,.42,.56,.42]))},
  back:{name:'裏打ち',beats:4,lv:'★★',
    desc:'左手が拍の頭（表）、右手がその間（裏）。「ン・チャ・ン・チャ」。軽く跳ねた感じになり、明るい曲に合います。',
    bar:rep(4,1,1,'B',[.8,.6,.7,.6]).concat(rep(4,1,.5,'R',[.6],.5)),half:rep(2,1,1,'B',[.8,.6]).concat(rep(2,1,.5,'R',[.6],.5))},
  s332:{name:'3-3-2（シンコペーション）',beats:4,mel:1,lv:'★★★',
    desc:'8 分音符 8 個を 3＋3＋2 に区切って打ちます。2 つ目の音が拍の裏に来るので、前のめりの推進力が出ます。J-POP・ラテン・ダンス系で頻出。',
    bar:[[0,1.5,'B',.8],[1.5,1.5,'a3',.6],[3,1,'a2',.65],[0,1.5,'R',.72],[1.5,1.5,'R',.62],[3,1,'R',.6]],half:[[0,1.5,'B',.8],[1.5,.5,'a3',.6],[0,1.5,'R',.72],[1.5,.5,'R',.6]]},
  arpL:{name:'左手アルペジオ（1-5-8-10）',beats:4,mel:1,lv:'★★',
    desc:'左手でルート→5 度→オクターブ→10 度（3 度の 1 オクターブ上）と分けて弾きます。右手は白玉かメロディ。バラードの基本形で、ペダルを踏んで音をつなげます。',
    bar:[[0,1,'a1',.78],[.5,1,'a2',.5],[1,1,'a3',.55],[1.5,1,'a4',.55],[2,1,'a3',.5],[2.5,1,'a2',.45],[3,1,'a3',.5],[3.5,.5,'a2',.45],[0,4,'R',.6]],
    half:[[0,1,'a1',.78],[.5,1,'a2',.5],[1,1,'a3',.55],[1.5,.5,'a2',.5],[0,2,'R',.6]]},
  open:{name:'1-5-10 を伸ばす',beats:4,mel:1,lv:'★★',
    desc:'左手でルート→5 度→10 度と上がって、そのまま伸ばします。音数が少ないのに広く豊かに響くので、ゆっくりした曲のソロピアノに向いています。',
    bar:[[0,4,'a1',.8],[.5,3.5,'a2',.52],[1,3,'a4',.6],[0,4,'R',.55]],half:[[0,2,'a1',.8],[.5,1.5,'a2',.52],[1,1,'a4',.6],[0,2,'R',.55]]},
  arpR:{name:'右手アルペジオ',beats:4,lv:'★★',
    desc:'左手はオクターブで伸ばし、右手のコードを下→中→上→中と 8 分音符でばらします。静かだが動きがあるので、A メロや間奏に合います。',
    bar:[[0,4,'Bo',.78]].concat(['R1','R2','R3','R2','R1','R2','R3','R2'].map((p,i)=>[i*.5,.9,p,i%4===0?.68:.5])),
    half:[[0,2,'Bo',.78]].concat(['R1','R2','R3','R2'].map((p,i)=>[i*.5,.9,p,i===0?.68:.5]))},
  alberti:{name:'アルベルティ・バス',beats:4,mel:1,lv:'★★',
    desc:'左手で「下・上・中・上」（ルート・5 度・3 度・5 度）を 8 分で繰り返すクラシックの定番。真ん中のドより少し下の音域で弾きます。右手は白玉かメロディ。',
    bar:['c1','c5','c3','c5','c1','c5','c3','c5'].map((p,i)=>[i*.5,.5,p,i%4===0?.7:.45]).concat([[0,4,'R',.55]]),
    half:['c1','c5','c3','c5'].map((p,i)=>[i*.5,.5,p,i===0?.7:.45]).concat([[0,2,'R',.55]])},
  boom:{name:'ブン・チャ',beats:4,mel:1,lv:'★★',
    desc:'低いベース音（ブン）と和音（チャ）を交互に。3 拍目のベースは 5 度に替えます。行進曲・ラグタイム・童謡の伴奏に。和音は短めに切ると軽くなります。',
    bar:[[0,1,'B',.82],[1,.6,'R',.55],[2,1,'a2',.7],[3,.6,'R',.55]],half:[[0,1,'B',.82],[1,.6,'R',.55]]},
  rock8:{name:'左手オクターブ 8 分',beats:4,lv:'★★★',
    desc:'左手でルートとその 1 オクターブ上を 8 分で交互に連打し、右手は 2 分で置きます。ロック・アップテンポ向き。手首を固めず、腕の重さで弾きます。',
    bar:rep(8,.5,.5,'a1',[.8,0,.7,0]).filter(x=>x[3]>0).concat(rep(8,.5,.5,'a3',[0,.55,0,.5]).filter(x=>x[3]>0)).concat([[0,2,'R',.7],[2,2,'R',.6]]),
    half:[[0,.5,'a1',.8],[.5,.5,'a3',.55],[1,.5,'a1',.7],[1.5,.5,'a3',.5],[0,2,'R',.7]]},
  waltz:{name:'ワルツ（3 拍子）',beats:3,mel:1,lv:'★★',
    desc:'3 拍子。1 拍目にベース、2・3 拍目に和音。「ブン・チャッ・チャッ」。1 小節が 3 拍になるので、4 拍子の曲には使えません。',
    bar:[[0,1,'B',.82],[1,.7,'R',.52],[2,.7,'R',.52]]}
};
function buildAcc(segs,patId,o){
  o=o||{}; const P=PAT[patId]||PAT.two; const ev=[]; let prev=o.prev||null;
  segs.forEach((sg,ci)=>{
    const vo=voice(sg.ch,prev,{lo:o.mel?50:55,ctr:o.mel?57:64,rootpos:o.rootpos}); prev=vo.rh; sg.vo=vo;
    let t=0, guard=0;
    while(t<sg.len-1e-6&&guard++<16){
      const rest=sg.len-t, full=rest>=P.beats-1e-6;
      const hits=full?P.bar:(P.half||P.bar), span=full?P.beats:Math.min(rest,P.half?P.beats/2:rest);
      for(const hh of hits){ if(hh[0]>=span-1e-6) continue; const d=Math.min(hh[1],span-hh[0]+(hh[1]>span?0:0)); const L=isLH(hh[2]);
        for(const m of partNotes(hh[2],vo)) ev.push({t:sg.t+t+hh[0],d,m,v:(hh[3]||.7)*(o.mel&&!L?.5:1)*(o.vel||1),p:L?'L':'R',ci}); }
      t+=span;
    }
  });
  return ev;
}
function buildDrums(len,beats){
  const ev=[]; beats=beats||4;
  for(let b=0;b<len;b+=beats){
    if(beats===3){ ev.push({t:b,d:.2,k:'k',v:.9},{t:b+1,d:.1,k:'h',v:.5},{t:b+2,d:.1,k:'h',v:.5}); continue; }
    ev.push({t:b,d:.2,k:'k',v:.9},{t:b+2,d:.2,k:'k',v:.8},{t:b+1,d:.2,k:'s',v:.6},{t:b+3,d:.2,k:'s',v:.6});
    for(let i=0;i<beats*2;i++) ev.push({t:b+i*.5,d:.1,k:'h',v:i%2?.25:.4});
  }
  return ev.filter(e=>e.t<len);
}

/* ================= 音 ================= */
const AU={ctx:null,bus:null,out:null,vol:store.get('vol',0.8)};
function actx(){
  if(!AU.ctx){
    const C=window.AudioContext||window.webkitAudioContext; const c=AU.ctx=new C();
    AU.out=c.createGain(); AU.out.gain.value=AU.vol;
    const comp=c.createDynamicsCompressor(); comp.threshold.value=-16; comp.ratio.value=5; comp.attack.value=.004; comp.release.value=.2;
    AU.out.connect(comp); comp.connect(c.destination);
    const mk=amps=>{ const re=new Float32Array(amps.length+1), im=new Float32Array(amps.length+1); amps.forEach((a,i)=>{ im[i+1]=a; }); return c.createPeriodicWave(re,im); };
    AU.wLow=mk([1,.78,.58,.4,.28,.2,.14,.1,.07,.05,.03,.02]); AU.wMid=mk([1,.52,.3,.16,.09,.05,.03]); AU.wHi=mk([1,.32,.11,.04]);
    const nb=c.createBuffer(1,Math.floor(c.sampleRate*.3),c.sampleRate), ch=nb.getChannelData(0); for(let i=0;i<ch.length;i++) ch[i]=Math.random()*2-1; AU.noise=nb;
    newBus();
  }
  if(AU.ctx.state==='suspended') AU.ctx.resume();
  return AU.ctx;
}
function newBus(){
  const c=AU.ctx, old=AU.bus; AU.bus=c.createGain(); AU.bus.connect(AU.out);
  if(old){ old.gain.setTargetAtTime(0,c.currentTime,.012); setTimeout(()=>{ try{ old.disconnect(); }catch(e){} },400); }
}
function tone(m,t,dur,vel){
  const c=AU.ctx; vel=vel==null?.7:vel; const f=440*Math.pow(2,(m-69)/12);
  const o=c.createOscillator(), g=c.createGain(), lp=c.createBiquadFilter();
  o.setPeriodicWave(m<54?AU.wLow:m<77?AU.wMid:AU.wHi); o.frequency.value=f;
  const peak=vel*.24*(m<54?1.3:m>84?.8:1), tau=clamp(1.7-(m-40)*.024,.28,1.9);
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(peak,t+.006); g.gain.setTargetAtTime(0,t+.006,tau); g.gain.setTargetAtTime(0,t+dur,.07);
  lp.type='lowpass'; lp.Q.value=.4; lp.frequency.setValueAtTime(Math.min(12000,f*7+1500*vel+500),t); lp.frequency.setTargetAtTime(f*2.3+350,t+.01,.32);
  o.connect(lp); lp.connect(g); g.connect(AU.bus); o.start(t); o.stop(t+dur+.55);
}
function drum(k,t,vel){
  const c=AU.ctx; vel=vel==null?1:vel; const g=c.createGain(); g.connect(AU.bus);
  if(k==='k'){ const o=c.createOscillator(); o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(46,t+.11);
    g.gain.setValueAtTime(.55*vel,t); g.gain.exponentialRampToValueAtTime(.001,t+.17); o.connect(g); o.start(t); o.stop(t+.2); return; }
  if(k==='c'||k==='C'){ const o=c.createOscillator(); o.frequency.value=k==='C'?1900:1300; g.gain.setValueAtTime(.28*vel,t); g.gain.exponentialRampToValueAtTime(.001,t+.05); o.connect(g); o.start(t); o.stop(t+.06); return; }
  const s=c.createBufferSource(); s.buffer=AU.noise; const f=c.createBiquadFilter();
  if(k==='h'){ f.type='highpass'; f.frequency.value=7500; g.gain.setValueAtTime(.16*vel,t); g.gain.exponentialRampToValueAtTime(.001,t+.045); }
  else { f.type='bandpass'; f.frequency.value=1900; f.Q.value=.7; g.gain.setValueAtTime(.34*vel,t); g.gain.exponentialRampToValueAtTime(.001,t+.13); }
  s.connect(f); f.connect(g); s.start(t); s.stop(t+.2);
}
function hit(m,dur,vel){ const c=actx(); tone(m,c.currentTime+.004,dur||1.3,vel==null?.8:vel); }
function hitChord(ch,o){
  const c=actx(), t=c.currentTime+.01; const vo=voice(ch,null,o||{rootpos:true});
  tone(vo.bass,t,1.8,.7); vo.rh.forEach(m=>tone(m,t,1.8,.62)); return vo;
}

/* ================= 再生の進行役（同時に鳴らすのは 1 つだけ） ================= */
/* 再生速度: 手本ごとのテンポに掛ける倍率。再生中に変えても、その場から速さが変わる */
const RATES=[.75,1,1.25,1.5,2];
const TR={cur:null,rate:RATES.includes(+store.get('rate',1))?+store.get('rate',1):1};
function setRate(r){
  r=RATES.includes(+r)?+r:1; const s=TR.cur;
  if(s&&AU.ctx&&s._spb){ const now=AU.ctx.currentTime, b=(now-s._t0)/s._spb; s._spb=60/(s.bpm*r); s._t0=now-b*s._spb; }
  TR.rate=r; store.set('rate',r); $$('.ratesel').forEach(x=>{ x.value=String(r); });
}
function stopAll(cut){
  const s=TR.cur; TR.cur=null;
  if(s){ clearInterval(s._iv); cancelAnimationFrame(s._raf);
    if(s.onNote) for(const v of s._vis) if(v.st===1) s.onNote(v.e,false);
    if(s.btn) s.btn.classList.remove('on');
    if(s.onStop) s.onStop(); }
  if(cut!==false&&AU.ctx) newBus();
}
function playSeq(seq){
  stopAll(); const c=actx(); seq._spb=60/(seq.bpm*TR.rate);
  const evs=seq.ev.slice().sort((a,b)=>a.t-b.t); seq._t0=c.currentTime+.1; let idx=0,lp=0;
  const vis=seq._vis=[]; TR.cur=seq; if(seq.btn) seq.btn.classList.add('on');
  const sched=()=>{
    if(TR.cur!==seq) return; const hz=c.currentTime+.22, spb=seq._spb, t0=seq._t0; let guard=0;
    while(guard++<800){
      if(idx>=evs.length){ if(seq.loop&&evs.length){ idx=0; lp++; } else break; }
      const e=evs[idx], tt=t0+(lp*seq.len+e.t)*spb; if(tt>hz) break;
      if(e.k) drum(e.k,tt,e.v); else { tone(e.m,tt,Math.max(.06,e.d*spb*(seq.leg||1)),e.v==null?.7:e.v); vis.push({e,on:tt,off:tt+e.d*spb,st:0}); }
      idx++;
    }
    if(!seq.loop&&c.currentTime>t0+seq.len*spb+(seq.tail==null?.35:seq.tail)) stopAll(false);
  };
  const frame=()=>{
    if(TR.cur!==seq) return; const now=c.currentTime, spb=seq._spb, t0=seq._t0;
    if(seq.onNote){
      for(let i=vis.length-1;i>=0;i--){ const v=vis[i]; if(v.st===1&&now>=v.off-.03){ seq.onNote(v.e,false); vis.splice(i,1); } }
      for(const v of vis){ if(v.st===0&&now>=v.on){ v.st=1; seq.onNote(v.e,true); } }
    } else vis.length=0;
    if(seq.onPos){ const b=(now-t0)/spb; if(b>=0) seq.onPos(seq.loop?b%seq.len:Math.min(b,seq.len),b); }
    seq._raf=requestAnimationFrame(frame);
  };
  sched(); seq._iv=setInterval(sched,40); seq._raf=requestAnimationFrame(frame);
  return seq;
}
function togglePlay(btn,mk){
  if(TR.cur&&TR.cur.btn===btn){ stopAll(); return null; }
  const s=mk(); if(!s) return null; s.btn=btn; return playSeq(s);
}
function cadenceEv(key,mode){
  const {segs,len}=progSegs(mode==='minor'?'Im IVm V7 Im':'I IV V I',key,{beats:1.4,mode});
  const ev=buildAcc(segs,'whole'); ev.forEach(e=>{ e.v*=.8; e.cad=1; }); return {ev,len:len+.8,segs};
}

/* ================= 鍵盤（見るための図。押しても鳴らない） ================= */
function makeKB(o){
  o=o||{}; let lo=o.lo==null?48:o.lo, hi=o.hi==null?84:o.hi; if(isBlack(lo)) lo--; if(isBlack(hi)) hi++;
  const WW=24,WH=104,BW=14,BH=64; const whites=[]; for(let m=lo;m<=hi;m++) if(!isBlack(m)) whites.push(m);
  const Wd=whites.length*WW;
  const svg=sv('svg',{class:'kb',viewBox:'0 0 '+Wd+' '+(WH+15),role:'img','aria-label':'鍵盤'});
  svg.style.minWidth=(whites.length*(o.minw||15))+'px'; svg.style.maxWidth=(whites.length*(o.maxw||32))+'px';
  const keys={}, gW=sv('g'), gB=sv('g'), gO=sv('g'), gL=sv('g');
  whites.forEach((m,i)=>{ const r=sv('rect',{x:i*WW+.5,y:.5,width:WW-1,height:WH,rx:3,class:'wk'}); r.dataset.m=m; gW.append(r); keys[m]={r,x:i*WW+WW/2,b:false,n:0};
    if(mod(m,12)===0) gO.append(sv('text',{x:i*WW+WW/2,y:WH+11,class:'ko',text:'C'+(m/12-1)})); });
  for(let m=lo;m<=hi;m++) if(isBlack(m)){ const wi=whites.indexOf(m-1); const x=(wi+1)*WW-BW/2; const r=sv('rect',{x,y:.5,width:BW,height:BH,rx:2,class:'bk'}); r.dataset.m=m; gB.append(r); keys[m]={r,x:x+BW/2,b:true,n:0}; }
  svg.append(gW,gB,gO,gL);
  let marked=[];
  const api={lo,hi,keys,svg,
    set(list){ api.clear(); for(const it of list){ const k=keys[it.m]; if(!k) continue;
        if(it.c){ k.r.classList.add('m-'+it.c); marked.push([k.r,'m-'+it.c]); }
        if(it.l!=null&&it.l!==''){ const fn=it.c&&'tsdx'.includes(it.c); gL.append(sv('text',{x:k.x,y:k.b?BH-7:WH-9,class:'kl'+(k.b?' b':'')+(fn?' on':it.c==='sc'?' onsc':it.c==='mel'?' onm':''),text:it.l})); } } },
    clear(){ marked.forEach(([r,c])=>r.classList.remove(c)); marked=[]; gL.replaceChildren(); },
    press(m){ const k=keys[m]; if(k){ k.n++; k.r.classList.add('hot'); } },
    release(m){ const k=keys[m]; if(k){ k.n=Math.max(0,k.n-1); if(!k.n) k.r.classList.remove('hot'); } },
    flash(m,ms){ api.press(m); setTimeout(()=>api.release(m),ms||260); }
  };
  api.el=h('div',{class:'kbwrap'}); api.el.append(svg);
  return api;
}

/* ================= キーの切り替えと部品の登録 ================= */
const W={}, keyFns=[];
const onKey=fn=>{ keyFns.push(fn); };
function setKey(i){
  KEY=KEYS[i]; store.set('key',i); $$('.keysel').forEach(x=>{ x.value=String(i); });
  stopAll(); keyFns.forEach(f=>{ try{ f(); }catch(e){ console.error(e); } });
}
