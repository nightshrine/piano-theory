'use strict';
/* ================= 弾く画面（譜面台） =================
   いまのコードの番号が、画面いっぱいの色と数字になる。下に右手と左手の鍵盤。
   mountStage(host,cfg) → {destroy}
   cfg: hands('R'なら右手だけ), tune(メロディ。番号の列), thick(メロディの下に和音), lh(即興で左手の鍵盤も出す),
        prog, title, key(0〜11), bpm, pat, step(1 つずつ進む), jam(即興), goal(周回数), onGoal, hide(鍵盤を隠して始める), rootpos, lesson(部品を減らす) */
const PROGS=[
  {id:'4536',n:'王道進行',p:'IV V IIIm VIm',f:'明るいのに、どこか切ない',g:'アニソン・J ポップのサビ',c:'c10'},
  {id:'6451',n:'小室進行',p:'VIm IV V I',f:'切なく始まり、明るく着く',g:'ボカロ・アニソン・90 年代 J ポップ',c:'c10'},
  {id:'1564',n:'1564 進行',p:'I V VIm IV',f:'まっすぐ前向き',g:'洋楽・J ポップ',c:'c10'},
  {id:'6415',n:'6415 進行',p:'VIm IV I V',f:'切ないまま走り続ける',g:'ボカロ・ロック・洋楽',c:'c10'},
  {id:'4566',n:'456 進行',p:'IV V VIm VIm',f:'階段を上って、暗い家に着く',g:'東方・ボカロ・アニソン',c:'c12'},
  {id:'1645',n:'1645 進行',p:'I VIm IV V',f:'素直でなつかしい',g:'バラード・オールディーズ',c:'c10'},
  {id:'canon',n:'カノン進行',p:'I V VIm IIIm IV I IV V',f:'ゆっくり下りて、また上る',g:'卒業ソング・バラード',c:'c10'},
  {id:'canonb',n:'下がるベースのカノン',p:'I V/VII VIm I/V IV I/III IIm V',f:'左手が階段を 1 段ずつ下りる',g:'バラード・アニソン',c:'c08'},
  {id:'marusa',n:'丸サ進行',p:'IVM7 III7 VIm7 Vm7,I7',f:'夜の街のおしゃれさ',g:'シティポップ・ボカロ・R&amp;B',c:'c10'},
  {id:'4536s',n:'王道進行・強い 3',p:'IV V III7 VIm',f:'3 で胸がぎゅっとする',g:'アニソンのサビ前',c:'c11'},
  {id:'naki',n:'泣きの 4',p:'IV IVm I I',f:'明るい 4 が、ふっと暗くなる',g:'バラードの終わり',c:'c11'},
  {id:'andal',n:'6543 進行',p:'VIm V IV III7',f:'情熱的に下りていく',g:'東方・ラテン・アニソン',c:'c12'},
  {id:'251',n:'2-5-1',p:'IIm7 V7 IM7 IM7',f:'いちばん自然な帰り道',g:'ジャズ・全ジャンルの区切り',c:'c10'},
  {id:'mario',n:'♭6 ♭7 1',p:'bVI bVII I I',f:'ステージクリア',g:'ゲーム音楽・ロック',c:'c11'},
  {id:'blues',n:'12 小節ブルース',p:'I7 I7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7',f:'ずっと少しざらつく',g:'ブルース・ロック・ジャズ',c:'c10'}
];
const PROG=id=>PROGS.find(p=>p.id===id);
const PATS=[['whole','置くだけ'],['quarter','4 つ刻み'],['eight','8 ビート'],['arpL','左手アルペジオ'],['s332','3-3-2'],['rock8','疾走オクターブ'],['back','裏打ち'],['arpR','右手アルペジオ'],['open','1-5-10'],['boom','ブン・チャ'],['alberti','アルベルティ'],['waltz','ワルツ']];
const PATN=id=>(PATS.find(p=>p[0]===id)||['',''])[1];
/* 即興で使う音の組。番号で持つ */
const POOLS={one:['1 だけ',[0]],three:['1・2・3',[0,2,4]],penta:['5 つの音（1 2 3 5 6）',[0,2,4,7,9]],wa:['和の音（6 7 1 3 4）',[9,11,0,4,5]],toho:['東方ふう（6 7 1 2 3 5）',[9,11,0,2,4,7]],all:['7 つ全部',[0,2,4,5,7,9,11]],blues:['ブルース',[0,3,5,6,7,10]],harm:['妖しい音（5 を ♯ に）',[0,2,4,5,8,9,11]]};
const poolOf=(id,key,lo,hi)=>{ const out=[]; for(let m=lo;m<=hi;m++) if(POOLS[id][1].includes(mod(m-key.pc,12))) out.push(m); return out; };

function mountStage(host,cfg){
  const S=Object.assign({key:0,bpm:80,pat:'whole',step:false,jam:false,hear:'both',drums:null,pool:'penta',title:''},cfg);
  if(S.drums==null) S.drums=S.jam||!S.step; let key=KEYS[S.key], segs=[], len=0, ev=[], cur=-1, si=0, laps=0, playing=false, Rbox,Lbox, dead=false, micOn=false, goalHit=false, mel=[], tn=0, tune=[], showKeys=!S.hide;
  const root=h('div',{class:'stg'+(S.jam?' jam':'')+(S.lesson?' in-lesson':'')});
  const strip=h('div',{class:'strip'}), num=h('div',{class:'num'}), cname=h('b',{class:'cname'}), cnotes=h('span',{class:'cnotes'}), nextT=h('div',{class:'nx'}), beats=h('div',{class:'beats'}), msg=h('div',{class:'fmsg','aria-live':'polite'}), lapEl=h('div',{class:'laps'});
  const fieldEl=h('div',{class:'field'},h('div',{class:'numbox'},num),h('div',{class:'side'},cname,cnotes,nextT),beats,lapEl,msg);
  const tl=h('div',{class:'tl'}), lane=h('div',{class:'lane'}), kbs=h('div',{class:'kbs'});
  const pbtn=h('button',{type:'button',class:'go','aria-label':'再生'}), bpmV=h('b'), bpmBox=h('div',{class:'bpm'},btn('−','rnd',()=>chBpm(-4)),h('div',{class:'bv'},bpmV,h('small',{text:'BPM'})),btn('＋','rnd',()=>chBpm(4)));
  const modeB=btn('1 つずつ','modeb',()=>{ stop(); S.step=!S.step; draw(); }), hearB=btn('','modeb',null), micB=btn('弾くと進む','micb',()=>micOn?micOff():micGo(),'mic');
  const ctl=h('div',{class:'ctl2'},h('div',{class:'c-l'},S.jam?hearB:modeB,S.jam?null:hearB),pbtn,h('div',{class:'c-r'},bpmBox,micB));
  root.append(strip,fieldEl,h('div',{class:'deck'},tl,lane,kbs),ctl); host.append(root);

  const HEAR=S.jam?[['both','伴奏＋お手本'],['none','伴奏だけ']]:[['both','お手本 両手'],['L','お手本 左だけ'],['R','お手本 右だけ'],['none','拍だけ']];
  if(S.jam&&S.hear==='both'&&!S.demo) S.hear='none';
  hearB.addEventListener('click',()=>{ const i=HEAR.findIndex(x=>x[0]===S.hear); S.hear=HEAR[(i+1)%HEAR.length][0]; labels(); toast(S.jam?(S.hear==='both'?'お手本のメロディも鳴ります':'伴奏だけ鳴ります。右手は自由に'):{both:'お手本は両手とも鳴ります',L:'お手本は左手だけ。右手はあなたが弾く番',R:'お手本は右手だけ。左手はあなたが弾く番',none:'お手本なし。拍だけに合わせて弾く'}[S.hear]); });
  const gate=e=>e.k?(e.k==='c'||e.k==='C'||S.drums||S.hear==='none'):e.mel?S.hear==='both':S.jam?true:(S.hands==='R'&&e.p==='L')?false:S.hear==='both'||S.hear===e.p;
  function labels(){ modeB.classList.toggle('on',S.step); modeB.setAttribute('aria-pressed',String(!!S.step)); hearB.lastChild.textContent=HEAR.find(x=>x[0]===S.hear)[1]; bpmV.textContent=S.bpm; bpmBox.hidden=S.step; micB.hidden=!S.step||!micOK(); micB.classList.toggle('on',micOn); pbtn.innerHTML=''; pbtn.append(icon(S.step?'next':playing?'stop':'play')); pbtn.setAttribute('aria-label',S.step?'次のコードへ':playing?'止める':'再生'); root.classList.toggle('stepping',S.step); root.classList.toggle('playing',playing); }
  function chBpm(d){ S.bpm=clamp(S.bpm+d,40,200); bpmV.textContent=S.bpm; if(playing) setBpm(S.bpm); }

  function build(){ key=KEYS[S.key]; const P=PAT[S.pat]||PAT.whole; const pg=progSegs(S.prog,key,{beats:P.beats}); segs=pg.segs; len=pg.len; S.beats=P.beats;
    ev=buildAcc(segs,S.pat,{lo:60,ctr:S.jam?64:67,low:true,rootpos:S.rootpos,vel:S.jam?.8:1}); if(S.jam){ ev.forEach(e=>{ if(e.p==='R') e.m-=e.m>64?12:0; }); }
    tl.hidden=!S.tune; if(S.tune){ ev=ev.filter(e=>e.p==='L'); const sq=parseSeq(S.tune.replace(/\|/g,' '),key); const ciAt=t=>{ let i=0; segs.forEach((g,j)=>{ if(t>=g.t-1e-6) i=j; }); return i; };
      tune=sq.ev.map((e,i)=>({t:e.t,d:e.d*.96,m:e.m,v:.9,p:'R',ci:ciAt(e.t),ti:i,under:[]}));
      if(S.thick) tune.forEach(n=>{ if(n.t%2===0||n.d>=1.4){ const pcs=segs[n.ci].ch.pcs; let x=n.m-3,c=[]; while(c.length<2&&x>n.m-12){ if(pcs.includes(mod(x,12))) c.push(x); x--; } n.under=c; c.forEach(m=>ev.push({t:n.t,d:n.d,m,v:.5,p:'R',ci:n.ci,ti:n.ti})); } });
      ev=ev.concat(tune); tn=0; tlDraw(0,true); }
    if(S.drums) ev=ev.concat(buildDrums(len,P.beats).map(e=>Object.assign(e,{v:e.v*.7}))); else for(let b=0;b<len;b++) ev.push({t:b,d:.1,k:b%P.beats?'c':'C',v:.35});
    if(S.jam) newMel();
    strip.replaceChildren.apply(strip,segs.map((s,i)=>h('button',{type:'button',class:'st d'+s.ch.d+(s.ch.dia?'':' alt')+(numOf(s.ch).suf.length+(numOf(s.ch).bass?2:0)>2?' long':''),style:'flex:'+s.len,'aria-label':s.ch.name,onclick:()=>{ if(!playing){ show(i); if(S.step||!S.jam) ring(i); } }},h('b',{html:numHTML(s.ch)}),h('i',{class:'fill'})))); strip.classList.toggle('two',segs.length>6);
    beats.replaceChildren.apply(beats,Array.from({length:P.beats},()=>h('i'))); laneDraw(P); ranges(); show(clamp(si,0,segs.length-1)); }
  function newMel(){ ev=ev.filter(e=>!e.mel); const pool=poolOf(S.pool,key,S.jlo||60,S.jhi||79); mel=S.pool==='one'?oneNote():genMelody(segs,len,{key,pool,lo:S.jlo||60,hi:S.jhi||79,free:['three'].includes(S.pool)}).map(n=>({t:n.t,d:n.d*.95,m:n.m})); mel.forEach(n=>ev.push(Object.assign(n,{v:.95,mel:1,p:'M'}))); }
  function oneNote(){ const m=poolOf('one',key,60,79)[0], out=[]; for(let b=0;b<len;b+=4) pick([[0,1,1.5,2.5],[0,.5,1,2],[.5,1.5,2],[0,1.5,3]]).forEach((t,i,a)=>out.push({t:b+t,d:((a[i+1]||3.6)-t)*.8,m})); return out; }
  /* メロディを、番号の札で 2 小節ずつ見せる。横幅が音の長さ */
  function tlDraw(b,force){ const W2=S.beats*2, w0=Math.floor(b/W2+1e-6)*W2; if(!force&&tl._w===w0) return; tl._w=w0; const ns=tune.filter(n=>n.t>=w0-1e-6&&n.t<w0+W2-1e-6); tl.replaceChildren.apply(tl,ns.map(n=>{ const L=degLabel(n.m,key), d=+L.replace(/[^1-7]/g,''), up=Math.floor((n.m-key.tonic)/12); const e=h('b',{class:'tn d'+d+(up>0?' up':up<0?' dn':''),style:'left:'+((n.t-w0)/W2*100)+'%;width:'+(Math.min(n.d,W2-(n.t-w0))/W2*100)+'%',text:L}); e._ti=n.ti; return e; })); }
  function tlNow(i){ Array.from(tl.children).forEach(e=>e.classList.toggle('now',e._ti===i)); }
  function laneDraw(P){ if(S.jam||S.tune||(S.lesson&&S.pat==='whole')){ lane.hidden=true; return; } const N=P.beats*2, rowOf=f=>{ const r=h('div',{class:'lr'}); const hits=P.bar.filter(x=>f(isLH(x[2]))); const c=Array.from({length:N},()=>h('i')); hits.forEach(x=>{ const a=Math.round(x[0]*2), L=Math.max(1,Math.round(x[1]*2)); if(!c[a]) return; c[a].classList.add('hit'); for(let i=a+1;i<Math.min(N,a+L);i++) if(!c[i].classList.contains('hit')) c[i].classList.add('sus'); }); hits.forEach(x=>{ const a=c[Math.round(x[0]*2)]; if(a) a.classList.remove('sus'); }); r.append.apply(r,c); return r; };
    lane.hidden=false; lane.classList.toggle('one',S.hands==='R'); const cnt=h('div',{class:'lr cnt'},Array.from({length:N},(_,i)=>h('i',{text:i%2?'と':String(i/2+1)}))); const rs=[h('span',{class:'ll',text:'右'}),rowOf(l=>!l)]; if(S.hands!=='R') rs.push(h('span',{class:'ll',text:'左'}),rowOf(l=>l)); lane.replaceChildren.apply(lane,rs.concat([h('span'),cnt])); lane.style.setProperty('--n',N); }
  function laneAt(b){ const i=b==null?-1:Math.floor((b%S.beats)*2+1e-6); if(i===lane._i) return; lane._i=i; $$('.lr',lane).forEach(r=>Array.from(r.children).forEach((c,j)=>c.classList.toggle('now',j===i))); }

  function ranges(){ kbs.replaceChildren(); /* 鍵盤の高さは、画面の高さに合わせる（スマホのブラウザは、上下の帯のぶん低い） */
    const H=()=>{ const ih=innerHeight, land=innerWidth>ih&&ih<560; if(land) return clamp(ih*.33,84,150); return S.lesson?(ih<600?72:ih<720?84:ih<790?102:118):(ih<600?84:ih<720?104:ih<790?120:136); };
    if(S.jam){ const lo=S.jlo||60, hi=S.jhi||79; Rbox=kbBox('',w=>handKB({lo,hi,w,h:H()+(S.lh?14:46),label:'即興で使う鍵盤'})); Lbox=S.lh?kbBox('',w=>handKB(Object.assign(fitRange([].concat.apply([],segs.map((s,i)=>lhNotes(i))),8),{w,h:H()-20,label:'左手の鍵盤'}))):null; kbs.append(h('div',{class:'hand r wide'},h('div',{class:'hcap',text:S.pool==='one'||S.pool==='three'?'色の付いた鍵盤だけで弾く':'濃い鍵盤 = 落ち着く音　うすい鍵盤 = 通りぬける音'}),Rbox)); if(Lbox) kbs.append(h('div',{class:'hand l'},h('span',{class:'ll',text:'左'}),Lbox)); }
    else { const Rm=[],Lm=[]; ev.forEach(e=>{ if(e.p==='R') Rm.push(e.m); else if(e.p==='L') Lm.push(e.m); }); if(!S.tune) segs.forEach(s=>{ s.vo.rh.forEach(m=>Rm.push(m)); });
      const R=fitRange(Rm,10), L=fitRange(Lm.length?Lm:[48],8); Rbox=kbBox('',w=>handKB({lo:R.lo,hi:R.hi,w,h:H(),label:'右手の鍵盤'})); Lbox=S.hands==='R'?null:kbBox('',w=>handKB({lo:L.lo,hi:L.hi,w,h:H()-14,label:'左手の鍵盤'}));
      kbs.append(h('div',{class:'hand r'},h('span',{class:'ll',text:'右'}),Rbox)); if(Lbox) kbs.append(h('div',{class:'hand l'},h('span',{class:'ll',text:'左'}),Lbox)); }
    [Rbox,Lbox].forEach(b=>{ if(b) b.after=()=>marks(); }); }
  const lb=m=>LABEL.mode==='num'?degLabel(m,key):noteName(m,key);
  function lhNotes(i){ const s=segs[i], set=new Set(); ev.forEach(e=>{ if(e.p==='L'&&e.ci===i) set.add(e.m); }); return Array.from(set).sort((a,b)=>a-b); }
  function marks(){ const i=Math.max(0,cur), s=segs[i]; if(!s||!Rbox||!Rbox.kb) return; if(!showKeys){ Rbox.kb.set([]); if(Lbox&&Lbox.kb) Lbox.kb.set([]); return; }
    if(S.jam){ const ms=[], pool=poolOf(S.pool,key,Rbox.kb.lo,Rbox.kb.hi); for(let m=Rbox.kb.lo;m<=Rbox.kb.hi;m++){ const inC=s.ch.pcs.includes(mod(m,12)), inP=pool.includes(m); if(S.pool==='one'||S.pool==='three'?inP&&inC:inC) ms.push({m,l:lb(m)}); else if(inP) ms.push({m,soft:true,l:lb(m)}); } Rbox.kb.set(ms); if(Lbox&&Lbox.kb) Lbox.kb.set(lhNotes(i).map(m=>({m,l:lb(m)}))); return; }
    if(S.tune){ const cur1=S.step?tune[tn]:null; if(cur1){ Rbox.kb.set([{m:cur1.m,l:lb(cur1.m)}].concat(cur1.under.map(m=>({m,l:lb(m)})))); const nx=tune[tn+1]; Rbox.kb.ghost(nx&&nx.m!==cur1.m?[nx.m]:[]); } else { const b0=segs[i].t, set=new Set(); ev.forEach(e=>{ if(e.p==='R'&&e.ci===i) set.add(e.m); }); Rbox.kb.set(Array.from(set).map(m=>({m,soft:true,l:lb(m)}))); } if(Lbox&&Lbox.kb) Lbox.kb.set(lhNotes(i).map(m=>({m,l:lb(m)}))); return; }
    Rbox.kb.set(s.vo.rh.map(m=>({m,l:lb(m)}))); if(Lbox&&Lbox.kb) Lbox.kb.set(lhNotes(i).map(m=>({m,l:lb(m)}))); }
  function ghost(i){ if(S.jam||S.tune||!showKeys||!Rbox.kb) return; const s=i==null?null:segs[i]; Rbox.kb.ghost(s?s.vo.rh:[]); if(Lbox&&Lbox.kb) Lbox.kb.ghost(s?lhNotes(i):[]); }
  function show(i){ if(cur!==i||!num.firstChild){ cur=i; const c=segs[i].ch, n=segs[(i+1)%segs.length].ch; root.style.setProperty('--c','var(--d'+c.d+')'); root.style.setProperty('--nc','var(--d'+n.d+')'); fieldEl.classList.toggle('alt',!c.dia);
      num.innerHTML=numHTML(c); num.classList.remove('pop'); void num.offsetWidth; num.classList.add('pop'); num.dataset.len=String(numOf(c).suf.length+(numOf(c).bass?2:0)); cname.textContent=c.name; cnotes.textContent=c.tones.map(t=>noteName(t.pc,key)).join(' '); nextT.innerHTML='<small>つぎ</small><b class="dg d'+n.d+(n.dia?'':' alt')+'">'+numHTML(n)+'</b><span>'+n.name+'</span>';
      Array.from(strip.children).forEach((e,j)=>{ e.classList.toggle('now',j===i); if(j!==i) e.lastChild.style.width='0'; }); } marks(); ghost(null); }
  function ring(i){ if(S.hear==='none') return; const s=segs[i]; hitNotes([].concat(S.hear!=='R'&&S.hands!=='R'?[s.vo.bass,s.vo.bass+12]:[],S.hear!=='L'?s.vo.rh:[]),1.9,.62); }

  /* 1 つずつ進む */
  const mt=matcher(()=>{ flash('それ！'); setTimeout(()=>{ if(!dead&&micOn) adv(true); },260); },f=>{ if(!micOn) return; const lv=clamp(f.rms*9,0,1); micB.style.setProperty('--lv',lv.toFixed(2)); if(f.ch) { const t=heardPcs(f.ch).map(p=>noteName(p,key)).join(' '); msg.textContent=t?'聞こえた音　'+t:''; } });
  const wantNow=()=>S.tune?{pc:mod(tune[tn].m,12)}:{pcs:Array.from(new Set(segs[cur].ch.pcs.concat(S.hands==='R'?[]:[segs[cur].ch.bass.pc])))};
  function flash(t){ msg.textContent=t; fieldEl.classList.remove('good'); void fieldEl.offsetWidth; fieldEl.classList.add('good'); }
  function advTune(quiet){ tn++; if(tn>=tune.length){ tn=0; laps++; lapDraw(); goal(); } const n=tune[tn]; tlDraw(n.t); show(n.ci); marks(); tlNow(n.ti); if(!quiet&&!micOn){ const first=tn===0||tune[tn-1].ci!==n.ci; hitNotes([n.m].concat(n.under,first?[segs[n.ci].vo.bass]:[]),1.2,.7); } if(micOn) mt.set(wantNow()); }
  function adv(quiet){ if(S.tune) return advTune(quiet); si=(cur+1)%segs.length; if(si===0){ laps++; lapDraw(); goal(); } show(si); if(!quiet&&!micOn) ring(si); if(micOn) mt.set(wantNow()); }
  async function micGo(){ try{ stopAll(); micOn=true; labels(); msg.textContent='聞いています…'; await micStart(f=>mt.feed(f)); if(dead||!micOn){ micStop(); return; } mt.set(wantNow()); }catch(e){ micOn=false; labels(); msg.textContent=''; toast('マイクが使えませんでした。ブラウザの設定でこのサイトのマイクを許可してください'); } }
  function micOff(){ micOn=false; micStop(); mt.set(null); msg.textContent=''; labels(); }
  function lapDraw(){ lapEl.textContent=S.goal?Math.min(laps,S.goal)+' / '+S.goal+' 周':laps?laps+' 周':''; }
  function goal(){ if(S.goal&&laps>=S.goal&&!goalHit){ goalHit=true; if(S.onGoal) S.onGoal(); } }

  function start(){ if(!S.step&&micOn) micOff(); laps=0; lapDraw(); let last=-1; playing=true; labels(); wake(true); if(S.jam) newMel();
    playSeq({ev,len,bpm:S.bpm,fixed:true,loop:true,pre:S.beats,beats:S.beats,gate,
      onPre:b=>{ msg.textContent=String(Math.ceil(-b)>S.beats?S.beats:Math.max(1,S.beats-Math.ceil(-b)+1)); beatAt(S.beats+b); if(cur!==0) show(0); },
      onPos:(b,abs)=>{ const i=segs.findIndex(s=>b>=s.t-1e-6&&b<s.t+s.len-1e-6); if(i<0) return; const L=Math.floor(abs/len+1e-6); if(L!==last){ if(last>=0){ laps=L; lapDraw(); goal(); if(S.jam&&S.hear==='both'){ /* お手本は周ごとに変えない（覚えられるように） */ } } last=L; msg.textContent=''; }
        if(i!==cur) show(i); const s=segs[i], x=b-s.t; strip.children[i].lastChild.style.width=(x/s.len*100)+'%'; beatAt(b%S.beats); laneAt(b); if(S.tune) tlDraw(b); const pre=s.len>=4?1.5:.75; if(s.len-x<=pre&&segs.length>1){ if(!s._g){ s._g=true; ghost((i+1)%segs.length); } } else s._g=false; root.classList.toggle('soon',s.len-x<=1); },
      onNote:(e,on)=>{ if(S.tune&&e.ti!=null&&on) tlNow(e.ti); const kb=e.p==='L'?(Lbox&&Lbox.kb):Rbox.kb; if(!kb||(S.jam&&!e.mel)||!showKeys||(S.jam&&S.hear!=='both')) return; kb.hit(e.m,on); },
      onStop:()=>{ playing=false; if(dead) return; labels(); laneAt(null); beatAt(-1); msg.textContent=''; root.classList.remove('soon'); ghost(null); wake(false); }}); }
  function stop(){ if(TR.cur) stopAll(); if(micOn) micOff(); }
  function beatAt(b){ const i=Math.floor(b+1e-6); if(i===beats._i) return; beats._i=i; Array.from(beats.children).forEach((e,j)=>e.classList.toggle('on',j===i)); }
  pbtn.addEventListener('click',()=>{ if(S.step) adv(false); else if(playing) stop(); else start(); });
  fieldEl.addEventListener('click',()=>{ if(S.step) adv(false); else if(!playing) start(); });

  function draw(){ laps=0; si=0; cur=-1; num.replaceChildren(); lapDraw(); build(); labels(); if(S.step){ msg.textContent=''; if(S.tune) tlNow(0); } }
  function openSet(){ const was=playing; if(was) stop(); sheet('弾き方の設定',(s,close)=>{
      const sel=h('select',{'aria-label':'キー'},KEYS.map((k,i)=>h('option',{value:i,text:k.name+' メジャー（'+relMinor(k).name+' マイナー）'}))); sel.value=S.key; sel.addEventListener('change',()=>{ S.key=+sel.value; draw(); if(S.onChange) S.onChange(S); });
      s.append(field('キー',sel,'歌いやすい高さや、原曲の高さに合わせる'));
      if(!S.jam) s.append(field('伴奏の形',pills(PATS,S.pat,v=>{ S.pat=v; draw(); })),field('右手の形',pills([[false,'近い形でつなぐ'],[true,'いつも基本形']],!!S.rootpos,v=>{ S.rootpos=v; draw(); })));
      else s.append(field('使う音',pills(Object.keys(POOLS).map(k=>[k,POOLS[k][0]]),S.pool,v=>{ S.pool=v; draw(); })),field('伴奏の形',pills(PATS.filter(p=>p[0]!=='waltz'),S.pat,v=>{ S.pat=v; draw(); })));
      s.append(field('鍵盤の文字',pills([['cde','C D E'],['doremi','ドレミ'],['num','番号']],LABEL.mode,v=>{ LABEL.mode=v; store.set('label',v); draw(); })),field('鍵盤の印',pills([[true,'見せる'],[false,'隠して弾く']],showKeys,v=>{ showKeys=v; root.classList.toggle('nokeys',!v); marks(); })),field('ドラム',pills([[true,'あり'],[false,'メトロノーム']],S.drums,v=>{ S.drums=v; draw(); })));
    }); }
  function peek(v){ showKeys=v; root.classList.toggle('nokeys',!v); marks(); }
  root.classList.toggle('nokeys',!showKeys); draw();
  return {root,openSet,peek,get S(){ return S; },isPlaying:()=>playing,start,stop,set(o){ stop(); Object.assign(S,o); draw(); },destroy(){ dead=true; stop(); wake(false); root.remove(); }};
}
