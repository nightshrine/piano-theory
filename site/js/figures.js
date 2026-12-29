'use strict';
/* ================= ピアノロール描画 ================= */
function drawRoll(notes,o){
  const beats=o.beats||4, len=o.len; let lo=127,hi=0;
  notes.forEach(n=>{ lo=Math.min(lo,n.m); hi=Math.max(hi,n.m); }); if(lo>hi){ lo=60; hi=72; } lo-=2; hi+=2;
  const rows=hi-lo+1, rh=rows>30?5:rows>21?7:10;
  const top=(o.segs?32:6)+(o.ann?13:0)+(o.secs?15:0), bot=5;
  const pxb=clamp((o.width||600)/len,o.minpx||22,64), Wd=Math.ceil(len*pxb)+2, Hd=top+rows*rh+bot;
  const svg=sv('svg',{class:'roll',width:Wd,height:Hd,viewBox:'0 0 '+Wd+' '+Hd});
  const y=m=>top+(hi-m)*rh, secY=o.secs?11:0;
  if(o.secs) o.secs.split(',').forEach(s=>{ const p=s.split(':'); svg.append(sv('text',{x:+p[0]*pxb+4,y:11,class:'r-sec',text:p[1]})); });
  if(o.segs) o.segs.forEach(sg=>{ const x=sg.t*pxb;
    svg.append(sv('rect',{x:x+1,y:secY+2,width:sg.len*pxb-2,height:27,rx:4,class:'r-fn-'+sg.ch.fn}));
    svg.append(sv('text',{x:x+5,y:secY+13,class:'r-ch',text:sg.ch.name}));
    svg.append(sv('text',{x:x+5,y:secY+25,class:'r-rm',text:sg.ch.rom})); });
  for(let b=0;b<=len+1e-6;b++){ const bar=Math.abs(b/beats-Math.round(b/beats))<1e-6; svg.append(sv('line',{x1:b*pxb+.5,x2:b*pxb+.5,y1:top-2,y2:Hd-bot,class:bar?'r-bar':'r-beat'})); }
  for(let m=lo;m<=hi;m++) if(mod(m-KEY.pc,12)===0) svg.append(sv('line',{x1:0,x2:Wd,y1:y(m)+rh/2,y2:y(m)+rh/2,class:'r-ton'}));
  notes.forEach(n=>{ const w=Math.max(3,n.d*pxb-2); const r=sv('rect',{x:n.t*pxb+1,y:y(n.m)+.5,width:w,height:rh-1,rx:2,class:'r-n '+n.cls}); n._r=r; svg.append(r);
    if(n.dg&&rh>=10&&w>=10) svg.append(sv('text',{x:n.t*pxb+1+Math.min(w/2,9),y:y(n.m)+rh-2.4,class:'r-dg',text:n.dg}));
    if(n.lab) svg.append(sv('text',{x:n.t*pxb+w/2+1,y:y(n.m)-3,class:'r-lab'+(n.labT?' t':''),text:n.lab})); });
  const ph=sv('line',{x1:0,x2:0,y1:0,y2:Hd,class:'r-ph',visibility:'hidden'}); svg.append(ph);
  const wrap=h('div',{class:'rollwrap'}); wrap.append(svg);
  return {el:wrap,pxb,
    pos(b){ if(b==null){ ph.setAttribute('visibility','hidden'); return; } const x=b*pxb; ph.setAttribute('visibility','visible'); ph.setAttribute('x1',x); ph.setAttribute('x2',x);
      if(wrap.scrollWidth>wrap.clientWidth+4) wrap.scrollLeft=Math.max(0,x-wrap.clientWidth*.35); },
    note(e,on){ if(e._r) e._r.classList.toggle('on',on); } };
}
const bodyW=b=>Math.max(280,(b.clientWidth||600)-2);

/* ================= 1章: 音名 ================= */
W.notes=(body,el)=>{
  let mode='en', flat=false, grp='2';
  const GI={'':'目印を選ぶと、その鍵盤に色が付きます。鍵盤の下の <b>C4</b> が「真ん中のド」です。',
    '2':'<b>2 つ並んだ黒鍵</b>のすぐ左の白鍵が <b>C（ド）</b>、すぐ右が <b>E（ミ）</b>、間が <b>D（レ）</b>です。',
    '3':'<b>3 つ並んだ黒鍵</b>のすぐ左の白鍵が <b>F（ファ）</b>、すぐ右が <b>B（シ）</b>です。',
    'c':'<b>C（ド）</b>は全部ここです。鍵盤の下の数字は高さの番号で、<b>C4</b> が「真ん中のド」です。',
    'ef':'<b>E–F</b> と <b>B–C</b> の間には黒鍵がありません。白鍵どうしで隣り合っているのは、この 2 か所だけです。'};
  const info=h('div',{class:'info'});
  const kb=makeKB({lo:+el.dataset.lo||48,hi:+el.dataset.hi||83});
  const hl=pc=>grp==='2'?[0,1,3].includes(pc):grp==='3'?[5,6,8,10].includes(pc):grp==='c'?pc===0:grp==='ef'?[4,5,11,0].includes(pc):false;
  const draw=()=>{ const marks=[]; for(let m=kb.lo;m<=kb.hi;m++){ const pc=mod(m,12), bl=isBlack(m);
      const l=mode==='en'?(flat?FLATN:SHARPN)[pc]:(mode==='sol'&&!bl)?SOL[LPC.indexOf(pc)]:''; const c=hl(pc)?'sc':null;
      if(l||c) marks.push({m,c,l}); }
    kb.set(marks); info.innerHTML=GI[grp]; };
  const lit=(e,on)=>on?kb.press(e.m):kb.release(e.m);
  const allC=h('button',{class:'btn pb',type:'button',text:'全部の C（ド）を低い方から'});
  allC.addEventListener('click',()=>togglePlay(allC,()=>{ const ev=[]; let t=0; for(let m=kb.lo;m<=kb.hi;m++) if(mod(m,12)===0){ ev.push({t,d:1,m}); t++; } return {ev,len:t,bpm:80,onNote:lit}; }));
  const chro=h('button',{class:'btn pb',type:'button',text:'12 個を順に（半音ずつ）'});
  chro.addEventListener('click',()=>togglePlay(chro,()=>{ const ev=[]; for(let i=0;i<=12;i++) ev.push({t:i*.5,d:.5,m:60+i}); return {ev,len:6.5,bpm:100,onNote:lit}; }));
  body.append(h('div',{class:'row'},h('span',{class:'lab',text:'目印'}),segBtns([['2','黒鍵 2 つ組'],['3','黒鍵 3 つ組'],['c','全部の C'],['ef','黒鍵のない所'],['','なし']],v=>{ grp=v; draw(); },'2')),
    h('div',{class:'row'},h('span',{class:'lab',text:'鍵盤の文字'}),segBtns([['en','C D E'],['sol','ドレミ'],['none','なし']],v=>{ mode=v; draw(); },'en'),
    segBtns([['s','黒鍵を ♯ で'],['f','黒鍵を ♭ で']],v=>{ flat=v==='f'; draw(); },'s')),kb.el,info,h('div',{class:'row'},allC,chro));
  draw();
};

/* ================= 汎用: 鍵盤つきデモ ================= */
W.kbdemo=(body,el,cfg)=>{
  const kb=makeKB({lo:+el.dataset.lo||48,hi:+el.dataset.hi||84});
  const row=h('div',{class:'row'}), cap=h('div',{class:'info',html:el.dataset.cap||''});
  const show=el.dataset.show||'name';
  $$('button',cfg).forEach(b=>{ b.classList.add('btn','pb'); b.type='button'; b._wired=true; row.append(b);
    b.addEventListener('click',()=>{ const on=togglePlay(b,()=>{ const s=parseSeq(b.dataset.seq,KEY);
        const seen={}; const marks=[]; s.ev.forEach(e=>{ if(seen[e.m]) return; seen[e.m]=1; marks.push({m:e.m,c:b.dataset.c||'sc',l:show==='deg'?degLabel(e.m):show==='none'?'':pcName(e.m)}); });
        kb.set(marks);
        return {ev:s.ev.map(e=>Object.assign(e,{v:.75})),len:s.len,bpm:+b.dataset.bpm||+el.dataset.bpm||88,tail:.8,onNote:(e,o2)=>o2?kb.press(e.m):kb.release(e.m)}; });
      if(on&&b.dataset.cap) cap.innerHTML=b.dataset.cap; }); });
  body.append(row,kb.el,cap); onKey(()=>kb.clear());
};

/* ================= 2章: リズム格子 ================= */
W.rhythm=(body)=>{
  const PRE=[['4分','x...x...x...x...','1 拍に 1 つ。「1・2・3・4」と数える基準の長さ。'],['8分','x.x.x.x.x.x.x.x.','1 拍を 2 つに割る。「1 と 2 と 3 と 4 と」。'],
    ['16分','xxxxxxxxxxxxxxxx','1 拍を 4 つに割る。「タカタカ」。'],['2分','x.......x.......','2 拍のばす。'],['全音符','x...............','4 拍（1 小節）のばす。'],
    ['付点','x.....x.x.....x.','付点 4 分（1.5 拍）＋ 8 分。「ターン・タ」。'],['休符入り','x...r...x.x.r...','点線のマスは休符。音を止める場所もリズムの一部です。'],
    ['裏打ち','r.x.r.x.r.x.r.x.','拍の頭を休んで「と」だけ鳴らす。裏拍の感覚をつかむ練習に。'],['3-3-2','x.....x.....x...','8 分 8 個を 3＋3＋2 に区切る。2 つ目が裏に来る。'],
    ['シンコペーション','x.x...x...x...x.','3 拍目・4 拍目の頭より 8 分早く入って伸ばす（「食う」）。強拍をまたぐので前に引っぱられる感じが出ます。']];
  let cells=[], bpm=84, cur=-1;
  const grid=h('div',{class:'rg'}), cap=h('div',{class:'info'}), btns=[], cts=[];
  for(let i=0;i<16;i++){ const b=h('button',{type:'button',class:i%4===0?'b1':'','aria-label':'マス '+(i+1)}); b.addEventListener('click',()=>{ cells[i]=(cells[i]+1)%3; paint(); restart(); }); btns.push(b); grid.append(b); }
  for(let i=0;i<16;i++){ const c=h('div',{class:'ct'+(i%4===0?' bt':''),text:i%4===0?String(i/4+1):i%4===2?'と':'・'}); cts.push(c); grid.append(c); }
  const setPre=s=>{ cells=s.split('').map(c=>c==='x'?1:c==='r'?2:0); paint(); };
  function paint(){ let sus=false; btns.forEach((b,i)=>{ const v=cells[i]; if(v===1) sus=true; if(v===2) sus=false; b.className=(i%4===0?'b1 ':'')+(v===1?'on':v===2?'rs':sus?'su':'')+(i===cur?' now':''); }); }
  function mk(){ const ev=[]; for(let i=0;i<16;i++) if(cells[i]===1){ let j=i+1; while(j<16&&cells[j]===0) j++; ev.push({t:i*.25,d:(j-i)*.25,m:67,v:.8}); }
    for(let b=0;b<4;b++) ev.push({t:b,d:.1,k:b===0?'C':'c',v:.8});
    return {ev,len:4,bpm,loop:true,leg:.92,onPos:b=>{ const i=Math.floor(b*4)%16; if(i!==cur){ cur=i; paint(); } },onStop:()=>{ cur=-1; paint(); }}; }
  const pb=h('button',{class:'btn pb',type:'button',text:'くり返し再生'}); pb.addEventListener('click',()=>togglePlay(pb,mk));
  const restart=()=>{ if(TR.cur&&TR.cur.btn===pb){ const s=mk(); s.btn=pb; playSeq(s); } };
  const pres=h('div',{class:'row'}); PRE.forEach(p=>{ const b=h('button',{class:'btn sm ghost',type:'button',text:p[0]}); b.addEventListener('click',()=>{ setPre(p[1]); cap.textContent=p[2]; restart(); }); pres.append(b); });
  const bl=h('span',{class:'lab',text:'BPM '+bpm}); const rg=h('input',{type:'range',min:50,max:150,value:bpm,id:'rh-bpm','aria-label':'テンポ'}); rg.addEventListener('input',()=>{ bpm=+rg.value; bl.textContent='BPM '+bpm; restart(); });
  setPre(PRE[0][1]); cap.textContent=PRE[0][2]+'　マスを押すと「音を出す → 休む → 空」に切り替わります。';
  body.append(pres,grid,cap,h('div',{class:'row'},pb,bl,rg,h('span',{class:'lab',text:'カチカチ鳴るのが拍（高い音が 1 拍目）'})));
};

/* ================= 3章: 音程 ================= */
const IVN=[['完全1度','P1','同じ音'],['短2度','m2','強くぶつかる'],['長2度','M2','隣どうし。軽くぶつかる'],['短3度','m3','暗い・切ない'],['長3度','M3','明るい'],['完全4度','P4','澄んでいるが落ち着かない'],
  ['増4度（減5度）','TT','とても不安定。トライトーン'],['完全5度','P5','澄んで力強い'],['短6度','m6','切なく広い'],['長6度','M6','明るく広い'],['短7度','m7','渋い緊張'],['長7度','M7','鋭い緊張'],['完全8度','P8','同じ名前の音（オクターブ）']];
W.interval=(body)=>{
  let a=60,n=7; const info=h('div',{class:'info'}); const kb=makeKB({lo:48,hi:84});
  const roots=h('div',{class:'row'},h('span',{class:'lab',text:'下の音'}));
  const rb=KEYS.map((k,i)=>{ const b=h('button',{class:'btn sm',type:'button',text:k.name}); b.addEventListener('click',()=>{ a=60+i; draw(); }); roots.append(b); return b; });
  const quick=h('div',{class:'row'},h('span',{class:'lab',text:'音程'}));
  const qb=[]; for(let i=1;i<=12;i++){ const q=h('button',{class:'btn sm',type:'button',text:IVN[i][0]}); q.addEventListener('click',()=>{ n=i; draw(); }); quick.append(q); qb.push(q); }
  function draw(){ stopAll(); const b=a+n, k0=KEYS[a-60]; rb.forEach((x,i)=>x.classList.toggle('on',i===a-60)); qb.forEach((x,i)=>x.classList.toggle('on',i+1===n));
    const marks=[{m:a,c:'t',l:pcName(a,k0)}]; for(let i=1;i<n;i++) marks.push({m:a+i,c:'sc',l:String(i)}); marks.push({m:b,c:'d',l:String(n)}); kb.set(marks);
    const nm=IVN[n];
    info.innerHTML='<b class="big">'+pcName(a,k0)+' → '+pcName(b,k0)+'　半音 '+n+' 個 ＝ '+nm[0]+'</b>　<span class="m">'+nm[1]+'</span>　・　'+nm[2]+'<br>鍵盤の数字は、下の音から白鍵も黒鍵も飛ばさずに数えた半音の数です。'; }
  const lit=(e,on)=>on?kb.press(e.m):kb.release(e.m);
  const p1=h('button',{class:'btn pb',type:'button',text:'順番に → 同時に'}); p1.addEventListener('click',()=>togglePlay(p1,()=>({ev:[{t:0,d:1,m:a},{t:1,d:1,m:a+n},{t:2.2,d:2,m:a,v:.6},{t:2.2,d:2,m:a+n,v:.6}],len:4.2,bpm:100,onNote:lit})));
  const p2=h('button',{class:'btn pb',type:'button',text:'同時に'}); p2.addEventListener('click',()=>togglePlay(p2,()=>({ev:[{t:0,d:2,m:a,v:.65},{t:0,d:2,m:a+n,v:.65}],len:2,bpm:100,onNote:lit})));
  body.append(roots,quick,kb.el,info,h('div',{class:'row'},p1,p2)); draw();
};

/* ================= 4章: スケール ================= */
const SCALES={ major:['メジャー',[0,2,4,5,7,9,11]], natmin:['ナチュラルマイナー',[0,2,3,5,7,8,10]], harmin:['ハーモニックマイナー',[0,2,3,5,7,8,11]], melmin:['メロディックマイナー（上り）',[0,2,3,5,7,9,11]],
  majpent:['メジャーペンタトニック',[0,2,4,7,9]], minpent:['マイナーペンタトニック',[0,3,5,7,10]], blues:['ブルース',[0,3,5,6,7,10]],
  dorian:['ドリアン',[0,2,3,5,7,9,10]], mixo:['ミクソリディアン',[0,2,4,5,7,9,10]], lydian:['リディアン',[0,2,4,6,7,9,11]] };
const MINROOT=[[0,0,0],[1,0,1],[2,1,0],[3,2,-1],[4,2,0],[5,3,0],[6,3,1],[7,4,0],[8,4,1],[9,5,0],[10,6,-1],[11,6,0]];
function scaleNotes(pc,type){
  const iv=SCALES[type][1], minor=iv.includes(3)&&!iv.includes(4);
  const rd=minor?MINROOT[pc]:[KEYS[pc].pc,KEYS[pc].l,KEYS[pc].a]; const root=spell(rd[0],rd[1]);
  const flat=root.a<0||(minor&&[0,2,5,7].includes(pc))||(!minor&&pc===5);
  return iv.map((v,i)=>{ let sp=spell(pc+v,(root.l+(iv.length===7?i:IV_L[v]))%7); if(Math.abs(sp.a)>1) sp=plain(pc+v,flat); sp.iv=v; return sp; });
}
function stepsEl(items){ // items: [{t:'C',s:'1'},gap,{...}]
  const d=h('div',{class:'steps'}); items.forEach(it=>{ if(typeof it==='number') d.append(h('div',{class:'gp g'+Math.min(4,it)},h('span',{text:it===1?'半':it===2?'全':it===3?'全＋半':String(it)}))); else d.append(h('div',{class:'nd'},it.t,h('small',{text:it.s||''}))); }); return d;
}
W.scale=(body,el)=>{
  const types=(el.dataset.types||'major').split(','); const rootOf=()=>el.dataset.root==='rel'?relMinor(KEY).pc:KEY.pc; let type=types[0], pc=rootOf(); const follow=el.dataset.free==null;
  const holder=h('div'), info=h('div',{class:'info'}); const kb=makeKB({lo:48,hi:84});
  const roots=h('div',{class:'row'}); roots.append(h('span',{class:'lab',text:'始まりの音'}));
  const rb=KEYS.map((k,i)=>{ const b=h('button',{class:'btn sm',type:'button',text:k.name}); b.addEventListener('click',()=>{ pc=i; draw(); }); roots.append(b); return b; });
  const tsel=types.length>1?segBtns(types.map(t=>[t,SCALES[t][0]]),v=>{ type=v; draw(); },type):null;
  let ns=[],base=60;
  function draw(){ ns=scaleNotes(pc,type); base=pc<=6?60+pc:48+pc; const iv=SCALES[type][1];
    rb.forEach((b,i)=>{ b.classList.toggle('on',i===pc); b.textContent=(iv.includes(3)&&!iv.includes(4))?spell(MINROOT[i][0],MINROOT[i][1]).name:KEYS[i].name; });
    const items=[]; ns.forEach((n,i)=>{ items.push({t:n.name,s:DEGL[n.iv]}); items.push((i<iv.length-1?iv[i+1]:12)-iv[i]); }); items.push({t:ns[0].name,s:'1'});
    holder.replaceChildren(stepsEl(items));
    const marks=ns.map((n,i)=>({m:base+n.iv,c:i===0?'t':'sc',l:n.name})); marks.push({m:base+12,c:'t',l:ns[0].name}); kb.set(marks);
    const bl=ns.filter(n=>n.a!==0).length;
    info.innerHTML='<b>'+ns[0].name+' '+SCALES[type][0]+'</b>：'+ns.map(n=>n.name).join(' ')+'　・　黒鍵 '+ns.filter(n=>isBlack(n.pc)).length+' 個'+(iv.length===7?'（♯♭の付く音 '+bl+' 個）':''); }
  const pb=h('button',{class:'btn pb',type:'button',text:'上って下りる'});
  pb.addEventListener('click',()=>togglePlay(pb,()=>{ const up=SCALES[type][1].map(v=>base+v).concat([base+12]); const seq=up.concat(up.slice(0,-1).reverse());
    return {ev:seq.map((m,i)=>({t:i*.5,d:.5,m,v:.75})),len:seq.length*.5+.5,bpm:96,onNote:(e,on)=>on?kb.press(e.m):kb.release(e.m)}; }));
  body.append(roots); if(tsel) body.append(h('div',{class:'row'},h('span',{class:'lab',text:'種類'}),tsel)); body.append(holder,kb.el,info,h('div',{class:'row'},pb));
  draw(); if(follow) onKey(()=>{ pc=rootOf(); draw(); });
};

/* ================= 4章: 五度圏 ================= */
W.fifths=(body)=>{
  const order=[0,7,2,9,4,11,6,1,8,3,10,5]; const R=150, svg=sv('svg',{class:'fif',viewBox:'-160 -160 320 320',role:'img','aria-label':'五度圏'});
  const info=h('div',{class:'info'}); const segs=[];
  const arc=(r1,r2,a1,a2)=>{ const p=(r,a)=>(r*Math.sin(a)).toFixed(2)+' '+(-r*Math.cos(a)).toFixed(2); return 'M'+p(r2,a1)+'A'+r2+' '+r2+' 0 0 1 '+p(r2,a2)+'L'+p(r1,a2)+'A'+r1+' '+r1+' 0 0 0 '+p(r1,a1)+'Z'; };
  order.forEach((pc,i)=>{ const a1=(i-.5)*Math.PI/6, a2=(i+.5)*Math.PI/6, am=i*Math.PI/6;
    const p1=sv('path',{d:arc(96,R,a1,a2),class:'mj'}), p2=sv('path',{d:arc(52,96,a1,a2),class:'mn'});
    const t1=sv('text',{x:(123*Math.sin(am)).toFixed(1),y:(-123*Math.cos(am)).toFixed(1),'font-size':17,text:KEYS[pc].name});
    const mn=relMinor(KEYS[pc]); const t2=sv('text',{x:(74*Math.sin(am)).toFixed(1),y:(-74*Math.cos(am)).toFixed(1),'font-size':11,text:mn.name+'m'});
    [p1,p2].forEach(p=>p.addEventListener('click',()=>{ setKey(pc); hitChord(parseChord('I',KEYS[pc])); }));
    svg.append(p1,p2,t1,t2); segs.push({pc,p1,p2,t1,i}); });
  const c1=sv('text',{x:0,y:-10,class:'ctr',text:'外＝メジャー'}), c2=sv('text',{x:0,y:8,class:'ctr',text:'内＝平行調の'}), c3=sv('text',{x:0,y:24,class:'ctr',text:'マイナー'}); svg.append(c1,c2,c3);
  function draw(){ const ci=order.indexOf(KEY.pc);
    segs.forEach(s=>{ const d=Math.min(mod(s.i-ci,12),mod(ci-s.i,12)); s.p1.setAttribute('class','mj'+(d===0?' cu':d===1?' nb':'')); s.t1.setAttribute('class',d===0?'cu':''); });
    const acc=KEY.deg.filter(x=>x.a!==0); const ord=acc.length&&acc[0].a>0?'FCGDAEB':'BEADGCF'; acc.sort((p,q)=>ord.indexOf(p.name[0])-ord.indexOf(q.name[0]));
    const up=KEYS[mod(KEY.pc+7,12)], dn=KEYS[mod(KEY.pc+5,12)];
    info.innerHTML='<b class="big">キー '+KEY.name+' メジャー</b><br>調号：'+(acc.length?(acc[0].a>0?'♯':'♭')+' '+acc.length+' 個（'+acc.map(x=>x.name).join(' ')+'）':'なし（白鍵だけ）')+
      '<br>スケール：<span class="m">'+KEY.deg.map(x=>x.name).join(' ')+'</span><br>平行調：'+relMinor(KEY).name+' マイナー（同じ 7 音）<br>隣のキー：'+dn.name+' と '+up.name+'（どちらも音が 1 つ違うだけ）'; }
  draw(); onKey(draw);
  body.append(h('div',{class:'two'},svg,info),h('div',{class:'info',text:'キーを押すと、その主和音が鳴り、このページ全体のキーが切り替わります。'}));
};

/* ================= カデンツ（I–IV–V–I）で実際に押している鍵盤を 4 枚で見せる ================= */
function cadFig(getKey){
  const grid=h('div',{class:'figs n4 cad'}); let P=[]; const ORD=['1 つ目','2 つ目','3 つ目','4 つ目'];
  function draw(){ const key=getKey(), segs=cadenceEv(key).segs; let mn=127,mx=0;
    segs.forEach(sg=>[sg.vo.bass].concat(sg.vo.rh).forEach(m=>{ mn=Math.min(mn,m); mx=Math.max(mx,m); }));
    /* 黒鍵のまとまりの切れ目（下は C か F、上は E か B）で切り、4 枚を同じ音域にそろえる */
    let lo=mn; while(![0,5].includes(mod(lo,12))) lo--; let hi=mx; while(![4,11].includes(mod(hi,12))) hi++;
    let w=0; for(let m=lo;m<=hi;m++) if(!isBlack(m)) w++;
    P=segs.map((sg,i)=>{ const vo=sg.vo, ch=sg.ch, kb=makeKB({lo,hi,minw:13,maxw:27});
      kb.set([{m:vo.bass,c:'sc',l:pcName(vo.bass,key)}].concat(vo.rh.map(m=>({m,c:ch.fn,l:pcName(m,key)}))));
      const fg=h('figure',{class:'fig'},h('figcaption',{text:ORD[i]+'　'+ch.rom+' ＝ '+ch.name}),kb.el,
        h('div',{class:'fsub',text:'左手 '+pcName(vo.bass,key)+'　／　右手 '+vo.rh.map(m=>pcName(m,key)).join('・')+'（キーの '+vo.rh.map(m=>degLabel(m,key)).join('・')+' 番目）'}));
      return {kb,fg,n:0}; });
    grid.style.setProperty('--fw',(w*17)+'px'); grid.replaceChildren.apply(grid,P.map(p=>p.fg)); }
  function note(e,on){ const p=P[e.ci]; if(!p) return; if(on){ p.kb.press(e.m); p.n++; } else { p.kb.release(e.m); p.n=Math.max(0,p.n-1); } p.fg.classList.toggle('now',p.n>0); }
  draw();
  return {el:grid,draw,note};
}

/* ================= 5章: 度数と引力 ================= */
W.degrees=(body)=>{
  const svg=sv('svg',{class:'deg',viewBox:'0 0 400 150'}); const X=i=>30+i*48.5, Y=78; let res=true; const nodes=[];
  const info=h('div',{class:'info',text:'丸を押すと、低い 1 と 5（うすい青の鍵盤。キーの土台として鳴らします）の上で、その度数の音が鳴ります。赤い丸（不安定な音）は、矢印の先の音へ進んで落ち着くところまで鳴らします。鳴っている鍵盤は黄色く光ります。'});
  const TG={1:0,3:2,5:4,6:7}, stable=[0,2,4,7];
  [[6,7,'半音'],[3,2,'半音'],[1,0,''],[5,4,'']].forEach(a=>{ const x1=X(a[0]),x2=X(a[1]),mx=(x1+x2)/2;
    svg.append(sv('path',{d:'M'+x1+' '+(Y-21)+'Q'+mx+' '+(Y-50)+' '+x2+' '+(Y-23),class:'ar'}));
    const dir=x2>x1?1:-1; svg.append(sv('path',{d:'M'+x2+' '+(Y-20)+'l'+(-dir*9)+' -3l'+(dir*6)+' -7z',class:'arh'}));
    if(a[2]) svg.append(sv('text',{x:mx,y:Y-40,class:'al',text:a[2]})); });
  for(let i=0;i<8;i++){ const st=stable.includes(i);
    const c=sv('circle',{cx:X(i),cy:Y,r:18,class:st?'st':'un'}); const t=sv('text',{x:X(i),y:Y,class:'dn '+(st?'st':'un'),text:String(i===7?1:i+1)});
    const s1=sv('text',{x:X(i),y:Y+36,class:'ds',text:SOL[i%7]}), s2=sv('text',{x:X(i),y:Y+52,class:'dm'});
    c.addEventListener('click',()=>play(i)); svg.append(c,t,s1,s2); nodes.push({c,s2,st}); }
  const names=()=>nodes.forEach((n,i)=>{ n.s2.textContent=KEY.deg[i%7].name; });
  const dm=i=>KEY.tonic+(i===7?12:MAJ[i]);
  /* 鍵盤: 上の 1 オクターブに度数、下に土台の 1 と 5。鳴っている音が光る */
  const kbHold=h('div'); let kb=null;
  function drawKB(){ const t=KEY.tonic; let lo=t-12; while(![0,5].includes(mod(lo,12))) lo--; let hi=t+12; while(![4,11].includes(mod(hi,12))) hi++;
    kb=makeKB({lo,hi,minw:13,maxw:27});
    const marks=[{m:t-12,c:'sc',l:'1'},{m:t-5,c:'sc',l:'5'}]; for(let i=0;i<8;i++) marks.push({m:dm(i),c:stable.includes(i)?'t':'d',l:String(i===7?1:i+1)});
    kb.set(marks); kbHold.replaceChildren(kb.el); }
  const light=(e,on)=>{ if(e.i!=null) nodes[e.i].c.classList.toggle('hot',on); if(kb) on?kb.press(e.m):kb.release(e.m); };
  function play(i){ const tg=res?TG[i]:null; const ev=[{t:0,d:tg!=null?4:2.4,m:KEY.tonic-12,v:.5},{t:0,d:tg!=null?4:2.4,m:KEY.tonic-5,v:.35},{t:0,d:tg!=null?2:2.4,m:dm(i),v:.85,i}];
    if(tg!=null) ev.push({t:2,d:2,m:dm(tg),v:.8,i:tg});
    playSeq({ev,len:tg!=null?4:2.4,bpm:96,onNote:light}); }
  const all=h('button',{class:'btn pb',type:'button',text:'1 から順に上る'}); all.addEventListener('click',()=>togglePlay(all,()=>({ev:[0,1,2,3,4,5,6,7].map(i=>({t:i*.75,d:.75,m:dm(i),i})),len:6.5,bpm:96,onNote:light})));
  /* 「キーを耳に入れる」で押している鍵盤 */
  const cf=cadFig(()=>KEY), cinfo=h('div',{class:'info'});
  const cad=h('button',{class:'btn pb',type:'button',text:'キーを耳に入れる（I–IV–V–I）'}); cad.addEventListener('click',()=>togglePlay(cad,()=>Object.assign(cadenceEv(KEY),{bpm:100,onNote:cf.note})));
  const ctext=()=>{ const n=d=>KEY.deg[d-1].name;
    cinfo.innerHTML='<b>このボタンで鳴るのは、上の 4 つの形です。</b>うすい青が左手（1 音）、色つきが右手（3 音）で、鳴っているコードは鍵盤が黄色く光ります。'+
      'I・IV・V は、キーの 1・4・5 番目の音から、スケールの音を 1 つ飛ばしで 3 つ重ねたコードです（I ＝ 1・3・5 ＝ '+[1,3,5].map(n).join('・')+'、IV ＝ 4・6・1 ＝ '+[4,6,1].map(n).join('・')+'、V ＝ 5・7・2 ＝ '+[5,7,2].map(n).join('・')+'）。3 つ合わせるとキーの 7 音がすべて出てくるので、聞くだけで耳がキーを覚えます。'+
      '右手は、手があまり動かない並び順にしてあります（並べ替えても同じコードです）。コードの作り方は <a href="#c06">三和音</a>、I・IV・V の働きは <a href="#c07">コードの役割</a>、並び順は <a href="#c08">転回形</a> の駅で扱います。ここでは「キーを知らせる合図」と分かれば十分です。'; };
  const redraw=()=>{ names(); drawKB(); cf.draw(); ctext(); };
  redraw(); onKey(redraw);
  body.append(kbHold,h('div',{class:'info',text:'鍵盤の数字は度数です。青が安定した音（1・3・5）、赤が不安定な音（2・4・6・7）。7 と 1、4 と 3 が隣どうし（半音）になっていることを、手元のピアノでも確かめてください。'}),
    svg,h('div',{class:'legend'},h('span',{html:'<i class="dot t"></i>安定（1・3・5）'}),h('span',{html:'<i class="dot" style="border:2px solid var(--d)"></i>不安定（2・4・6・7）→ 矢印の先へ進みたがる'}),h('span',{html:'<i class="dot sc"></i>土台の低い 1 と 5'}),h('span',{html:'<i class="dot h"></i>いま鳴っている音'})),
    h('div',{class:'row'},all,segBtns([['y','解決まで鳴らす'],['n','その音だけ']],v=>{ res=v==='y'; },'y')),info,
    h('div',{class:'wsec'},h('div',{class:'wh',text:'「キーを耳に入れる」で押している鍵盤（I–IV–V–I ＝ 1・4・5・1 番目のコード）'}),h('div',{class:'row'},cad),cf.el,cinfo));
};

/* ================= 6・9章: コードを組み立てる ================= */
const QNAME={'':'メジャー',m:'マイナー',dim:'ディミニッシュ',aug:'オーギュメント',M7:'メジャーセブンス',7:'セブンス',m7:'マイナーセブンス',m7b5:'マイナーセブンス・フラットファイブ',dim7:'ディミニッシュセブンス',sus4:'サスフォー',sus2:'サスツー',add9:'アドナインス',6:'シックス',mM7:'マイナーメジャーセブンス','9':'ナインス',M9:'メジャーナインス',m9:'マイナーナインス'};
const QFEEL={'':'明るい・安定',m:'暗い・切ない',dim:'不安・縮こまった感じ',aug:'浮いて落ち着かない',M7:'おしゃれ・透明',7:'次へ進みたい緊張',m7:'柔らかい暗さ',m7b5:'暗く不安定',dim7:'強い不安・つなぎ役',sus4:'3 度がなく宙づり',sus2:'3 度がなく開放的',add9:'きらっとする',6:'懐かしい・軽い',mM7:'ミステリアス','9':'ファンキーな緊張',M9:'広がるおしゃれ',m9:'深い柔らかさ'};
W.chord=(body,el)=>{
  const qs=(el.dataset.q||',m,dim,aug').split(','); let pc=0,q=qs[0],inv=0,notes=[];
  const kb=makeKB({lo:48,hi:84}), holder=h('div'), info=h('div',{class:'info'});
  const roots=h('div',{class:'row'}); roots.append(h('span',{class:'lab',text:'ルート'}));
  const rb=KEYS.map((k,i)=>{ const b=h('button',{class:'btn sm',type:'button',text:k.name}); b.addEventListener('click',()=>{ pc=i; draw(true); }); roots.append(b); return b; });
  const qsel=segBtns(qs.map(x=>[x,x===''?'メジャー':x==='m'?'m（マイナー）':(QSHOW[x]||x)]),v=>{ q=v; inv=0; isel.setVal(0); draw(true); },q);
  const isel=segBtns([[0,'基本形'],[1,'第 1 転回'],[2,'第 2 転回'],[3,'第 3 転回']],v=>{ inv=v; draw(true); },0);
  function draw(sound){ rb.forEach((b,i)=>b.classList.toggle('on',i===pc));
    const ch=parseChord('I'+q,KEYS[pc]); const r=pc<=7?60+pc:48+pc; const iv=QUAL[q]; const n=iv.length; const k=Math.min(inv,n-1);
    $$('.btn',isel).forEach((b,i)=>{ b.disabled=i>=n; });
    notes=iv.map((v,i)=>({m:r+v+(i<k?12:0),t:ch.tones[i],lab:(q==='dim7'&&v===9)?'°7':IV_LAB[v]}));
    kb.set(notes.map((x,i)=>({m:x.m,c:i===0?'t':'sc',l:x.lab})));
    const items=[]; ch.tones.forEach((t,i)=>{ items.push({t:t.name,s:notes[i].lab==='R'?'ルート':notes[i].lab}); if(i<n-1) items.push(iv[i+1]-iv[i]); });
    holder.replaceChildren(stepsEl(items));
    info.innerHTML='<b class="big">'+ch.name+'</b>　'+(QNAME[q]||'')+'　・　'+ch.tones.map(t=>t.name).join(' – ')+'　・　半音の積み方 '+iv.slice(1).map((v,i)=>v-iv[i]).join('＋')+'　・　'+(QFEEL[q]||'')+(k?'　・　一番下は '+notes[k%n].t.name:'');
    if(sound){ stopAll(); const c=actx(), t=c.currentTime+.01; notes.forEach(x=>tone(x.m,t,1.6,.7)); notes.forEach(x=>kb.flash(x.m,500)); } }
  const p2=h('button',{class:'btn pb',type:'button',text:'下から 1 音ずつ → 同時に'});
  p2.addEventListener('click',()=>togglePlay(p2,()=>{ const s=notes.slice().sort((a,b)=>a.m-b.m); const ev=s.map((x,i)=>({t:i*.5,d:.5,m:x.m})); s.forEach(x=>ev.push({t:s.length*.5,d:2,m:x.m,v:.65}));
    return {ev,len:s.length*.5+2,bpm:92,onNote:(e,on)=>on?kb.press(e.m):kb.release(e.m)}; }));
  body.append(roots,h('div',{class:'row'},h('span',{class:'lab',text:'種類'}),qsel),h('div',{class:'row'},h('span',{class:'lab',text:'並べ方'}),isel),holder,kb.el,info,h('div',{class:'row'},p2)); draw(false);
};

/* ================= 7章: ダイアトニックコード ================= */
W.diatonic=(body,el)=>{
  const T3=['I','IIm','IIIm','IV','V','VIm','VIIdim'], T7=['IM7','IIm7','IIIm7','IVM7','V7','VIm7','VIIm7b5']; let sev=el.dataset.seventh!=null, sel=0;
  const grid=h('div',{class:'dia'}), kb=makeKB({lo:48,hi:84}), info=h('div',{class:'info'}); const FN={t:'T 安定',s:'S 広がる',d:'D 緊張'};
  let chs=[];
  const mnotes=i=>{ const r=KEY.tonic+MAJ[i]; return QUAL[chs[i].q].map(v=>r+v); };
  function show(i,sound){ sel=i; const ch=chs[i], ms=mnotes(i); $$('.cc',grid).forEach((c,j)=>c.classList.toggle('now',j===i));
    const marks=KEY.deg.map((d,j)=>({m:KEY.tonic+MAJ[j],c:'lo',l:''}));
    kb.set(ms.map((m,j)=>({m,c:ch.fn,l:ch.tones[j].name})));
    info.innerHTML='<b>'+ch.rom+' ＝ '+ch.name+'</b>：スケールの '+ch.tones.map(t=>degLabel(t.pc)).join('・')+' 番目（'+ch.tones.map(t=>t.name).join(' ')+'）。1 つ飛ばしで積んでいます。';
    if(sound){ stopAll(); const c=actx(), t=c.currentTime+.01; let b=ms[0]-12; if(b<41) b+=12; tone(b>=ms[0]?ms[0]-12:b,t,1.6,.6); ms.forEach(m=>{ tone(m,t,1.6,.65); kb.flash(m,500); }); } }
  function draw(){ chs=(sev?T7:T3).map(t=>parseChord(t,KEY)); grid.replaceChildren();
    chs.forEach((ch,i)=>{ const c=h('button',{class:'cc fn-'+ch.fn,type:'button'},h('b',{text:ch.rom}),h('i',{text:ch.name}),h('small',{text:FN[ch.fn]})); c.addEventListener('click',()=>show(i,true)); grid.append(c); });
    show(Math.min(sel,6),false); }
  const all=h('button',{class:'btn pb',type:'button',text:'7 つを順に鳴らす'});
  all.addEventListener('click',()=>togglePlay(all,()=>{ const ev=[]; chs.forEach((ch,i)=>mnotes(i).forEach(m=>ev.push({t:i*2,d:1.8,m,v:.65,i}))); let last=-1;
    return {ev,len:14,bpm:100,onNote:(e,on)=>{ if(on&&e.i!==last){ last=e.i; show(e.i,false); } on?kb.press(e.m):kb.release(e.m); }}; }));
  body.append(h('div',{class:'row'},segBtns([['3','三和音（3 音）'],['7','セブンス（4 音）']],v=>{ sev=v==='7'; draw(); },sev?'7':'3'),all),grid,kb.el,info); draw(); onKey(draw);
};

/* ================= コード進行プレイヤー ================= */
const STYLE_PICK=['two','whole','quarter','eight','arpR','arpL','s332'];
W.prog=(body,el,cfg)=>{
  const mode=el.dataset.mode;
  const vars=$$('[data-v]',cfg).map(d=>({prog:d.dataset.v,name:d.dataset.name||'',note:d.innerHTML.trim(),rootpos:d.dataset.rootpos!=null,style:d.dataset.style}));
  if(!vars.length) vars.push({prog:el.dataset.prog,name:el.dataset.name||'',note:'',rootpos:el.dataset.rootpos!=null});
  let style=el.dataset.style||'two', bpm=+el.dataset.bpm||100, rot=0; const loop=el.dataset.loop!=null;
  const kb=el.dataset.nokb==null?makeKB({lo:41,hi:81}):null; const rows=h('div',{class:'prows'}), ctl=h('div',{class:'row'});
  const key=()=>mode==='minor'?relMinor(KEY):KEY;
  const rotated=p=>{ const a=p.trim().split(/\s+/); const r=rot%a.length; return a.slice(r).concat(a.slice(0,r)).join(' '); };
  const kbShow=(vo,ch)=>{ if(!kb) return; kb.set([{m:vo.bass,c:ch.fn,l:pcName(vo.bass,key())}].concat(vo.rh.map(m=>({m,c:ch.fn,l:pcName(m,key())})))); };
  if(el.dataset.pick!=null){ const s=h('select',{'aria-label':'伴奏の形'}); STYLE_PICK.forEach(id=>s.append(h('option',{value:id,text:PAT[id].name}))); s.value=style; s.addEventListener('change',()=>{ style=s.value; stopAll(); render(); }); ctl.append(h('span',{class:'lab',text:'伴奏の形'}),s); }
  if(el.dataset.rot!=null){ const n=vars[0].prog.trim().split(/\s+/).length; ctl.append(h('span',{class:'lab',text:'何番目のコードから始めるか'}),segBtns(Array.from({length:n},(_,i)=>[i,String(i+1)+' 番目']),v=>{ rot=v; stopAll(); render(); },0)); }
  function render(){ rows.replaceChildren();
    vars.forEach(v=>{ const P=PAT[v.style||style]; const pg=progSegs(rotated(v.prog),key(),{mode,beats:P.beats}); v.segs=pg.segs; v.len=pg.len; v.ev=buildAcc(v.segs,v.style||style,{rootpos:v.rootpos});
      const chips=h('div',{class:'chips'});
      v.segs.forEach(sg=>{ const c=h('button',{class:'cc fn-'+sg.ch.fn+(sg.len<P.beats?' half':''),type:'button',title:'押すと、このコードだけ鳴って鍵盤に出ます'},h('b',{text:sg.ch.rom}),h('i',{text:sg.ch.name}));
        c.addEventListener('click',()=>{ stopAll(); const c2=actx(), t=c2.currentTime+.01; tone(sg.vo.bass,t,1.8,.7); sg.vo.rh.forEach(m=>tone(m,t,1.8,.62)); kbShow(sg.vo,sg.ch); }); sg.chip=c; chips.append(c); });
      const pb=h('button',{class:'btn pb',type:'button',text:v.name||'再生'});
      pb.addEventListener('click',()=>togglePlay(pb,()=>({ev:v.ev,len:v.len,bpm,loop,tail:.9,
        onNote:(e,on)=>{ if(kb) on?kb.press(e.m):kb.release(e.m); },
        onPos:b=>{ const i=v.segs.findIndex(s=>b>=s.t-1e-6&&b<s.t+s.len-1e-6); if(i!==v._cur){ v._cur=i; v.segs.forEach((s,j)=>s.chip.classList.toggle('now',j===i)); if(i>=0) kbShow(v.segs[i].vo,v.segs[i].ch); } },
        onStop:()=>{ v._cur=-1; v.segs.forEach(s=>s.chip.classList.remove('now')); } })));
      const r=h('div',{class:'prow'},pb,chips);
      if(el.dataset.showmove!=null){ let mv=0; for(let i=1;i<v.segs.length;i++){ const a=v.segs[i-1].vo.rh, b=v.segs[i].vo.rh; if(a.length===b.length) a.forEach((x,j)=>{ mv+=Math.abs(x-b[j]); }); } r.append(h('span',{class:'move',text:'右手の移動 合計 '+mv+' 半音'})); }
      rows.append(r); if(v.note) rows.append(h('div',{class:'pnote',html:v.note})); });
    if(kb) kb.clear(); }
  render(); onKey(render);
  if(ctl.childNodes.length) body.append(ctl); body.append(rows); if(kb) body.append(kb.el);
  if(el.dataset.legend!=null) body.append(h('div',{class:'legend',html:'<span><i class="dot t"></i>T トニック（安定）</span><span><i class="dot s"></i>S サブドミナント（広がる）</span><span><i class="dot d"></i>D ドミナント（緊張）</span><span><i class="dot x"></i>キーの外から来たコード</span><span><i class="dot h"></i>いま鳴っている音</span>'}));
};

/* ================= ピアノロール（メロディの例） ================= */
W.roll=(body,el,cfg)=>{
  const g=(d,k)=>d.dataset[k]!=null?d.dataset[k]:el.dataset[k];
  let vars=$$('[data-v]',cfg).map(d=>({mel:g(d,'mel'),prog:g(d,'prog'),name:d.dataset.name,ann:d.dataset.ann,style:g(d,'style'),secs:d.dataset.secs,note:d.innerHTML.trim()}));
  if(!vars.length) vars=[{mel:el.dataset.mel,prog:el.dataset.prog,name:el.dataset.name,ann:el.dataset.ann,style:el.dataset.style,secs:el.dataset.secs,note:''}];
  const bpm=+el.dataset.bpm||96; let cur=0,R=null,data=null; const holder=h('div'), row=h('div',{class:'row'}), note=h('div',{class:'pnote'}); const btns=[];
  function build(){ const v=vars[cur], st=v.style||'whole', P=PAT[st]||PAT.whole, beats=P.beats;
    const mel=v.mel?parseSeq(v.mel,KEY):{ev:[],len:0}, pg=v.prog?progSegs(v.prog,KEY,{beats}):{segs:[],len:0};
    const len=Math.max(Math.ceil(mel.len/beats-1e-6)*beats,pg.len)||beats;
    const acc=(pg.segs.length&&st!=='none')?buildAcc(pg.segs,st,{mel:!!v.mel}):[];
    const ann={}; String(v.ann||'').split(',').forEach(s=>{ const p=s.split(':'); if(p[1]) ann[+p[0]]=p[1]; });
    const notes=acc.map(e=>Object.assign(e,{cls:e.p==='L'?'lh':'rh'}));
    mel.ev.forEach((e,i)=>{ const a=ann[i], star=!!a&&a[0]==='*'; e.cls='mel'+(a?(star?' ct':' ann'):''); e.lab=a?(star?a.slice(1):a):null; e.labT=star; e.dg=degLabel(e.m); e.v=.85; notes.push(e); });
    data={notes,len}; R=drawRoll(notes,{len,beats,segs:pg.segs.length?pg.segs:null,width:bodyW(body),ann:Object.keys(ann).length>0,secs:v.secs});
    holder.replaceChildren(R.el); note.innerHTML=v.note||''; btns.forEach((b,i)=>b.classList.toggle('sel',i===cur)); }
  vars.forEach((v,i)=>{ const b=h('button',{class:'btn pb',type:'button',text:v.name||'再生'}); btns.push(b);
    b.addEventListener('click',()=>{ if(TR.cur&&TR.cur.btn===b){ stopAll(); return; } stopAll(); cur=i; build(); const r=R;
      playSeq({ev:data.notes,len:data.len,bpm,btn:b,tail:.9,onNote:(e,on)=>r.note(e,on),onPos:x=>r.pos(x),onStop:()=>r.pos(null)}); }); row.append(b); });
  body.append(row,holder,note); build(); onKey(()=>{ build(); });
  if(el.dataset.legend!=null) body.append(h('div',{class:'legend',html:'<span><i class="dot" style="background:var(--ink)"></i>メロディ（中の数字は度数）</span><span><i class="dot" style="background:var(--ink3)"></i>伴奏</span><span><i class="dot x"></i>コードの音ではない音</span><span>点線＝主音の高さ</span>'}));
};

/* ================= 15章: 伴奏パターン ================= */
W.patterns=(body)=>{
  const ids=['whole','quarter','eight','back','s332','arpR','arpL','open','alberti','boom','rock8','waltz'];
  const progs=[['I VIm IV V','I–VIm–IV–V'],['IV V IIIm VIm','IV–V–IIIm–VIm（王道）'],['VIm IV V I','VIm–IV–V–I（小室）'],['I V VIm IV','I–V–VIm–IV'],['IM7 VIm7 IIm7 V7','IM7–VIm7–IIm7–V7']];
  let id='whole', prog=progs[0][0], bpm=92, R=null, data=null;
  const holder=h('div'), desc=h('div',{class:'info'}), pbtns=h('div',{class:'row'}); const kb=makeKB({lo:36,hi:84}), hand=h('div',{class:'info'}); let segs=[], cur=-1;
  const pb=h('button',{class:'btn pb',type:'button',text:'くり返し再生'});
  function hands(i){ cur=i; const sg=segs[i]; if(!sg) return; const L=[],R=[]; data.ev.forEach(e=>{ if(e.ci!==i) return; const a=e.p==='L'?L:R; if(!a.includes(e.m)) a.push(e.m); });
    kb.set(L.map(m=>({m,c:'sc',l:pcName(m)})).concat(R.map(m=>({m,c:sg.ch.fn,l:pcName(m)}))));
    hand.innerHTML='<b>'+sg.ch.name+'（'+sg.ch.rom+'）</b>　左手：'+L.sort((a,b)=>a-b).map(m=>pcName(m)).join(' ')+'　／　右手：'+R.sort((a,b)=>a-b).map(m=>pcName(m)).join(' '); }
  function build(){ const P=PAT[id]; const pg=progSegs(prog,KEY,{beats:P.beats}); const ev=buildAcc(pg.segs,id).map(e=>Object.assign(e,{cls:e.p==='L'?'lh':'rh'}));
    data={ev,len:pg.len}; R=drawRoll(ev,{len:pg.len,beats:P.beats,segs:pg.segs,width:bodyW(body)}); holder.replaceChildren(R.el); segs=pg.segs; hands(0);
    desc.innerHTML='<b>'+P.name+'</b>　難しさ '+P.lv+'<br>'+P.desc; $$('.btn',pbtns).forEach(b=>b.classList.toggle('on',b._id===id)); }
  const start=()=>{ const r=R; playSeq({ev:data.ev,len:data.len,bpm,loop:true,btn:pb,onNote:(e,on)=>{ r.note(e,on); on?kb.press(e.m):kb.release(e.m); },
    onPos:x=>{ r.pos(x); const i=segs.findIndex(s=>x>=s.t-1e-6&&x<s.t+s.len-1e-6); if(i>=0&&i!==cur) hands(i); },onStop:()=>{ r.pos(null); hands(0); }}); };
  const re=()=>{ const was=TR.cur&&TR.cur.btn===pb; stopAll(); build(); if(was) start(); };
  ids.forEach(i=>{ const b=h('button',{class:'btn sm',type:'button',text:PAT[i].name}); b._id=i; b.addEventListener('click',()=>{ id=i; re(); }); pbtns.append(b); });
  const ps=h('select',{'aria-label':'コード進行',id:'pat-prog'}); progs.forEach(p=>ps.append(h('option',{value:p[0],text:p[1]}))); ps.addEventListener('change',()=>{ prog=ps.value; re(); });
  const bl=h('span',{class:'lab',text:'BPM '+bpm}); const rg=h('input',{type:'range',min:56,max:150,value:bpm,id:'pat-bpm','aria-label':'テンポ'}); rg.addEventListener('input',()=>{ bpm=+rg.value; bl.textContent='BPM '+bpm; }); rg.addEventListener('change',re);
  pb.addEventListener('click',()=>{ if(TR.cur&&TR.cur.btn===pb){ stopAll(); return; } start(); });
  body.append(pbtns,h('div',{class:'row'},pb,h('span',{class:'lab',text:'コード進行'}),ps,bl,rg),desc,holder,
    h('div',{class:'legend',html:'<span><i class="dot" style="background:var(--ink3)"></i>上の濃いかたまり＝右手</span><span><i class="dot" style="background:var(--ink3);opacity:.55"></i>下の薄い音＝左手</span><span>横 1 マス＝1 拍、太い縦線＝小節の頭</span>'}),
    h('div',{class:'lab',text:'手の形（そのコードで両手が押さえる鍵盤。再生中はコードが変わるたびに切り替わります）'}),kb.el,hand,
    h('div',{class:'legend',html:'<span><i class="dot sc"></i>左手</span><span><i class="dot t"></i><i class="dot s"></i><i class="dot d"></i>右手（色はコードの役割）</span><span><i class="dot h"></i>いま鳴っている音</span>'}));
  build(); onKey(re);
};

/* ================= 16章: メロディにコードを付ける ================= */
W.harmonize=(body)=>{
  const MEL='5 3 1:2 6 4 6:2 5 4 2:2 3 2 1:2 1\' 1\' 6:2 5 6:.5 5:.5 3:2 4 3 2:1.5 7,:.5 1:4';
  const OPTS=['I','IIm','IIIm','IV','V','VIm'];
  const PRE=[['まず I・IV・V だけ','I IV V I IV I V I'],['代理コードに替える','I IIm V VIm IV IIIm IIm,V I'],['セブンスとキー外を足す','IM7 IIm7 V7 I,I7 IVM7 IIIm7 IIm7,V7 I'],['わざと合わないコード','IIm V I IV V IIm IV IIIm']];
  let chords=PRE[0][1].split(' '), style='arpL', R=null, data=null;
  const holder=h('div'), selRow=h('div',{class:'sk-ch'}), fit=h('div',{class:'info'}); selRow.style.gridTemplateColumns='repeat(8,minmax(0,1fr))';
  const sels=chords.map((c,i)=>{ const s=h('select',{'aria-label':(i+1)+' 小節目のコード',id:'hz-'+i}); s.addEventListener('change',()=>{ chords[i]=s.value; re(); }); selRow.append(s); return s; });
  function fillSel(){ sels.forEach((s,i)=>{ s.replaceChildren(); const list=OPTS.slice(); if(!list.includes(chords[i])) list.push(chords[i]);
      list.forEach(t=>{ const name=t.split(',').map(x=>parseChord(x,KEY).name).join(' '); s.append(h('option',{value:t,text:name})); }); s.value=chords[i]; }); }
  function build(){ const mel=parseSeq(MEL,KEY), pg=progSegs(chords.join(' '),KEY); const acc=buildAcc(pg.segs,style,{mel:true}).map(e=>Object.assign(e,{cls:e.p==='L'?'lh':'rh'}));
    let good=0,tens=0,bad=0; const msgs=[];
    mel.ev.forEach(e=>{ const sg=pg.segs.find(s=>e.t>=s.t-1e-6&&e.t<s.t+s.len-1e-6); const strong=(mod(e.t,2)<1e-6)||e.d>=2; const pc=mod(e.m,12);
      e.cls='mel'; e.dg=degLabel(e.m); e.v=.85;
      if(sg&&strong){ if(sg.ch.pcs.includes(pc)){ good++; e.cls='mel ct'; } else if(sg.ch.pcs.some(p=>mod(pc-p,12)===1)){ bad++; e.cls='mel ann'; e.lab='ぶつかる'; } else { tens++; e.cls='mel ann'; } } });
    fit.innerHTML='強拍（1・3 拍目）と長い音 '+(good+tens+bad)+' 個のうち：<b class="tT">コードの音 '+good+'</b>　・　<b class="tX">コード外 '+tens+'</b>　・　<b class="tD">半音でぶつかる '+bad+'</b>'+
      (bad?'　→ ぶつかっている小節のコードを替えてみてください。':tens>4?'　→ コード外が多いと、伴奏とメロディが別々に聞こえます。':'　→ 伴奏とメロディがよく噛み合っています。');
    const notes=acc.concat(mel.ev); data={notes,len:Math.max(mel.len,pg.len)};
    R=drawRoll(notes,{len:data.len,beats:4,segs:pg.segs,width:bodyW(body),ann:true,minpx:24}); holder.replaceChildren(R.el); }
  const pb=h('button',{class:'btn pb',type:'button',text:'再生'});
  const start=()=>{ const r=R; playSeq({ev:data.notes,len:data.len,bpm:104,btn:pb,tail:1,onNote:(e,on)=>r.note(e,on),onPos:x=>r.pos(x),onStop:()=>r.pos(null)}); };
  const re=()=>{ const was=TR.cur&&TR.cur.btn===pb; stopAll(); fillSel(); build(); if(was) start(); };
  pb.addEventListener('click',()=>{ if(TR.cur&&TR.cur.btn===pb){ stopAll(); return; } start(); });
  const pre=h('div',{class:'row'}); PRE.forEach(p=>{ const b=h('button',{class:'btn sm ghost',type:'button',text:p[0]}); b.addEventListener('click',()=>{ chords=p[1].split(' '); re(); }); pre.append(b); });
  const ss=h('select',{'aria-label':'左手の形',id:'hz-style'}); ['bass','whole','arpL','open','alberti','boom'].forEach(i=>ss.append(h('option',{value:i,text:PAT[i].name}))); ss.value=style; ss.addEventListener('change',()=>{ style=ss.value; re(); });
  body.append(pre,h('div',{class:'lab',text:'小節ごとのコード（1〜8 小節目）。選び直すと下の判定が変わります。'}),selRow,h('div',{class:'row'},pb,h('span',{class:'lab',text:'左手'}),ss),holder,fit,
    h('div',{class:'legend',html:'<span><i class="dot t"></i>強拍でコードの音</span><span><i class="dot x"></i>強拍でコード外</span><span><i class="dot" style="background:var(--ink)"></i>弱拍（つなぎ）</span><span><i class="dot" style="background:var(--ink3)"></i>伴奏</span>'}));
  fillSel(); build(); onKey(re);
};

/* ================= 説明用の鍵盤図（複数枚を横に並べる。キーに連動） =================
   <div data-w="fig" data-cap="説明"><i data-ch="V7" data-lab="iv"></i><i data-n="1 3 5" data-n2="6," data-lab="deg" data-t="見出し" data-play></i></div>
   data-ch＝コード（度数記法。data-inv＝転回、data-lh＝左手のルートも出す、分数コードはベースも出す）
   data-n・n2・n3＝音の並び（度数か C4 形式）／data-c・c2・c3＝色（t s d x sc mel）
   data-lab＝name deg iv none／data-labs＝「,」区切りの手書きラベル（低い音から順。指番号など）
   data-play＝▶ を付ける（data-arp で 1 音ずつ → 同時、data-arp="only" で 1 音ずつだけ）／{ch:V7} {d:5} {key} は見出しの中でキーに合わせて置き換わる */
W.fig=(body,el,cfg)=>{
  const panels=$$('i',cfg).map(d=>({d:d.dataset}));
  const grid=h('div',{class:'figs'});
  const toks=s=>String(s||'').trim().split(/[\s+]+/).filter(Boolean);
  const sub=t=>String(t).replace(/\{([^}]+)\}/g,(_,x)=>kText(x));
  function marksOf(P){ const d=P.d, mode=d.mode||el.dataset.mode||null, key=mode==='minor'?relMinor(KEY):KEY; let marks=[], order=[]; const lab=d.lab||'name'; P.title=d.t||'';
    if(d.ch){ const ch=parseChord(d.ch,key,mode); if(ch){ const iv=QUAL[ch.q], n=iv.length, inv=Math.min(+d.inv||0,n-1);
        let r=key.tonic+mod(ch.root.pc-key.pc,12); if(r>key.tonic+7) r-=12;
        iv.forEach((v,i)=>{ const m=r+v+(i<inv?12:0); marks.push({m,c:d.c||ch.fn,l:lab==='iv'?((ch.q==='dim7'&&v===9)?'°7':IV_LAB[v]):lab==='deg'?degLabel(m,key):lab==='none'?'':ch.tones[i].name}); });
        if(ch.tok.includes('/')||d.lh!=null){ let b=r-5; while(mod(b,12)!==ch.bass.pc) b--; marks.push({m:b,c:'sc',l:lab==='none'?'':lab==='deg'?degLabel(b,key):ch.bass.name}); }
        order=marks.map(x=>x.m); if(!d.t) P.title=ch.rom+' ＝ '+ch.name; } }
    ['n','n2','n3'].forEach((k,gi)=>{ if(!d[k]) return; const c=d[gi?'c'+(gi+1):'c']||(gi===0?(d.ch?'sc':'t'):gi===1?'d':'s');
      toks(d[k]).forEach(tk=>{ const m=noteTok(tk,key); if(m==null) return; marks=marks.filter(x=>x.m!==m);
        marks.push({m,c,l:lab==='deg'?degLabel(m,key):lab==='none'?'':pcName(m,key)}); if(!order.includes(m)) order.push(m); }); });
    if(d.labs){ const ls=d.labs.split(','); marks.slice().sort((p,q)=>p.m-q.m).forEach((x,i)=>{ if(ls[i]!=null) x.l=ls[i]; }); }
    P.marks=marks; P.order=order.slice().sort((x,y)=>x-y);
    const all=marks.map(x=>x.m), mn=all.length?Math.min.apply(null,all):60, mx=all.length?Math.max.apply(null,all):72;
    P.fixed=!!(d.lo||d.hi); P.mn=mn; P.mx=mx; P.lo=d.lo?+d.lo:mn-mod(mn,12); P.hi=d.hi?+d.hi:mx+(11-mod(mx,12)); }
  function figOf(P){ const d=P.d; const kb=makeKB({lo:P.lo,hi:P.hi,minw:13,maxw:27}); kb.set(P.marks); P.kb=kb;
    const fg=h('figure',{class:'fig'}); if(P.title) fg.append(h('figcaption',{html:sub(P.title)})); fg.append(kb.el);
    if(d.sub) fg.append(h('div',{class:'fsub',html:sub(d.sub)}));
    if(d.play!=null){ const b=h('button',{class:'btn pb sm',type:'button',text:d.play||'聞く'});
      b.addEventListener('click',()=>togglePlay(b,()=>{ const o=P.order, ev=[], arp=d.arp!=null;
        if(arp) o.forEach((m,i)=>ev.push({t:i*.5,d:.5,m,v:.75})); const t0=arp?o.length*.5:0; if(d.arp!=='only') o.forEach(m=>ev.push({t:t0,d:2,m,v:.62}));
        return {ev,len:t0+(d.arp==='only'?.5:2),bpm:96,tail:.6,onNote:(e,on)=>on?P.kb.press(e.m):P.kb.release(e.m)}; })); fg.append(b); }
    return fg; }
  const draw=()=>{ panels.forEach(marksOf); const fl=panels.filter(P=>!P.fixed);
    if(fl.length){ /* 並べた図は同じ音域にそろえ、最低 2 オクターブを見せる */
      let lo=Math.min.apply(null,fl.map(P=>P.lo)), hi=Math.max.apply(null,fl.map(P=>P.hi));
      if(hi-lo<23){ const mn=Math.min.apply(null,fl.map(P=>P.mn)), mx=Math.max.apply(null,fl.map(P=>P.mx)); if(mn-lo>hi-mx) hi+=12; else lo-=12; }
      fl.forEach(P=>{ P.lo=lo; P.hi=hi; }); }
    let wmax=0; panels.forEach(P=>{ let w=0; for(let m=P.lo;m<=P.hi;m++) if(!isBlack(m)) w++; wmax=Math.max(wmax,w); });
    grid.style.setProperty('--fw',(wmax*17)+'px'); grid.classList.toggle('n4',panels.length===4&&wmax>=14); grid.replaceChildren.apply(grid,panels.map(figOf)); };
  draw(); onKey(draw); body.append(grid);
  if(el.dataset.cap) body.append(h('div',{class:'info',html:el.dataset.cap}));
};
