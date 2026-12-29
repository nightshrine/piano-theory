'use strict';
/* ================= 画面の小さな部品 ================= */
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const ICON={
  back:'<path d="M15 5l-7 7 7 7"/>', close:'<path d="M6 6l12 12M18 6L6 18"/>', gear:'<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2.2"/><circle cx="9" cy="16" r="2.2"/>',
  play:'<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>', stop:'<rect x="6.5" y="6.5" width="11" height="11" rx="1.5" fill="currentColor"/>', next:'<path d="M9 5l7 7-7 7"/>',
  road:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5" fill="currentColor"/>',
  keys:'<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M9.2 5v8M14.8 5v8M9.2 13v6M14.8 13v6" /><path d="M7.7 5h3v7h-3zM13.3 5h3v7h-3z" fill="currentColor" stroke="none"/>',
  ear:'<path d="M7 10a5.5 5.5 0 1111 0c0 4-4 4.6-4 8a3 3 0 01-5.6 1.3"/><path d="M10 10.5a2.6 2.6 0 115 .3c-.3 1.4-1.8 1.7-1.9 3.2"/>',
  disc:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/><path d="M12 6.2a5.8 5.8 0 015.8 5.8"/>',
  book:'<path d="M5 5.5C7.500 4.500 10 4.700 12 6c2-1.300 4.500-1.500 7-.5V18c-2.500-1-5-.8-7 .5-2-1.300-4.500-1.500-7-.5z"/><path d="M12 6v12.500"/>',
  mic:'<rect x="9" y="3.500" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0013 0M12 18v3"/>', again:'<path d="M19 12a7 7 0 11-2.200-5.100M19 4v4.500h-4.500"/>', check:'<path d="M5 12.500l4.700 4.700L19.500 7.500"/>', out:'<path d="M14 5h5v5M19 5l-8 8M17 14v5H5V7h5"/>'
};
function icon(n){ return h('span',{class:'ic','aria-hidden':'true',html:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+ICON[n]+'</svg>'}); }
function btn(label,cls,fn,ic){ const b=h('button',{type:'button',class:'b '+(cls||'')},ic?icon(ic):null,label==null?null:h('span',{text:label})); if(fn) b.addEventListener('click',fn); return b; }

/* 番号の札。[4] [♭7] [3:7] [4:m] のように書くと、色つきの札になる（: の後ろは「基本と違う」印） */
const DEG_NAME=['','ド','レ','ミ','ファ','ソ','ラ','シ'];
function chipHTML(acc,n,suf){ return '<b class="dg d'+n+(acc||suf==='7x'?' alt':'')+'">'+(acc?'<sup class="pre">'+acc+'</sup>':'')+n+(suf?'<sup>'+suf+'</sup>':'')+'</b>'; }
/* 「3 拍目」のような、数字と助数詞の間では行を変えない */
const nb=s=>String(s).replace(/(\d) (?=[ぁ-んァ-ヶ一-龠])/g,'$1\u00a0');
/* Safari には文節で折り返す機能（word-break:auto-phrase）がないので、折り返してよい所にだけ幅 0 の空白を入れる。見た目は css の .kp */
let KP=!(window.CSS&&CSS.supports('word-break','auto-phrase'))&&window.Intl&&Intl.Segmenter?new Intl.Segmenter('ja',{granularity:'word'}):null;
function phrase(s){ if(!KP) return s;
  return s.split(/(<[^>]*>|\[[^\]]*\]|&[a-z]+;)/).map((t,i)=>{ if(i%2||!t) return t; let out='', a=''; for(const {segment:b} of KP.segment(t)){ const cut=/[ぁ-ん]$/.test(a)&&!/^[おご]$/.test(a)&&(/^[ァ-ヶ一-龠々A-Za-z0-9「（『]/.test(b)||(/^(を|は|が|に|で|と|も|の|へ|から|まで)$/.test(a)&&/^[ぁ-ん]{3,}$/.test(b))); out+=(cut?'\u200b':'')+b; a=b; } return out; }).join(''); }
function rich(s){ return phrase(nb(s)).replace(/\[(♭|♯)?([1-7])(?::([^\]]+))?\]/g,(_,a,n,x)=>chipHTML(a||'',n,x||'')); }
const NATQ={1:['','M7'],2:['m','m7'],3:['m','m7'],4:['','M7'],5:['','7'],6:['m','m7'],7:['dim','m7b5']};
/* コードを「番号＋印」にする。基本どおりの三和音なら番号だけ */
function numOf(ch){ const a=ch.acc<0?'♭':ch.acc>0?'♯':'', nat=!a&&NATQ[ch.d][0]===ch.q; let suf=nat?'':(QSHOW[ch.q]!=null?QSHOW[ch.q]:ch.q);
  if(!nat&&ch.q==='') suf=a?'':'M'; const b=ch.tok.split('/')[1]; const bass=b?b.replace('b','♭').replace('#','♯').replace(/[IV]+/,r=>String(ROM.indexOf(r)+1)):''; return {a,n:ch.d,suf,bass,dia:ch.dia}; }
function numHTML(ch){ const x=numOf(ch); return (x.a?'<sup class="pre">'+x.a+'</sup>':'')+x.n+(x.suf?'<sup>'+x.suf+'</sup>':'')+(x.bass?'<sub>/'+x.bass+'</sub>':''); }
function tilesOf(prog,key,o){ o=o||{}; const {segs}=progSegs(prog,key,{beats:o.beats||4}); return h('div',{class:'tiles'+(o.cls?' '+o.cls:'')},segs.map(s=>h('span',{class:'tile d'+s.ch.d+(s.ch.dia?'':' alt')+(s.len<4?' half':'')},h('b',{html:numHTML(s.ch)}),o.name===false?null:h('i',{text:s.ch.name})))); }

/* 音の名前（設定で C D E / ドレミ を切り替える） */
const LABEL={mode:store.get('label','cde')};
const DOREMI={C:'ド',D:'レ',E:'ミ',F:'ファ',G:'ソ',A:'ラ',B:'シ'};
function noteName(pc,key,mode){ const n=pcName(pc,key); return (mode||LABEL.mode)==='doremi'?n.replace(/[A-G]/,c=>DOREMI[c]):n; }

/* ================= 鍵盤（大きく、必要な所だけ） =================
   画面の幅に合わせて実寸で描く。set([{m,l,c,soft,ring}]) で印を付ける。
   c＝色の番号（1〜7）。なければ、その場の色（--c） */
function whitesIn(lo,hi){ let n=0; for(let m=lo;m<=hi;m++) if(!isBlack(m)) n++; return n; }
function fitRange(ms,min,o){ o=o||{}; let lo=Math.min.apply(null,ms), hi=Math.max.apply(null,ms); if(isBlack(lo)) lo--; if(isBlack(hi)) hi++;
  if(isBlack(lo-1)&&o.pad) lo-=2; let side=0;
  while(whitesIn(lo,hi)<min){ if(side++%2===0){ hi++; if(isBlack(hi)) hi++; } else { lo--; if(isBlack(lo)) lo--; } } return {lo,hi}; }
function handKB(o){
  const lo=o.lo, hi=o.hi, H=o.h||130, n=whitesIn(lo,hi), Wd=Math.max(160,o.w||340), ww=Wd/n, bw=ww*.6, bh=H*.6;
  const r=Math.min(ww*.4,H*.13,17), rb=Math.min(bw*.46,r), svg=sv('svg',{class:'hk',viewBox:'0 0 '+Wd+' '+H,width:Wd,height:H,role:'img','aria-label':o.label||'鍵盤の図'});
  const gW=sv('g'),gB=sv('g'),gM=sv('g'),gG=sv('g'),K={}; let i=0;
  for(let m=lo;m<=hi;m++) if(!isBlack(m)){ const x=i*ww; const e=sv('rect',{x:x+.75,y:0,width:ww-1.5,height:H-1,rx:Math.min(6,ww*.18),class:'w'}); gW.append(e); K[m]={e,x:x+ww/2,b:false};
    if(m%12===0) gW.append(sv('text',{x:x+ww/2,y:H-6,class:'cm'+(m===60?' mid':''),text:m===60?'●':'C'+(m/12-1)})); i++; }
  for(let m=lo;m<=hi;m++) if(isBlack(m)&&K[m-1]){ const x=K[m-1].x+ww/2; const e=sv('rect',{x:x-bw/2,y:0,width:bw,height:bh,rx:Math.min(4,bw*.2),class:'k'}); gB.append(e); K[m]={e,x,b:true}; }
  svg.append(gW,gB,gG,gM); const hot={}; let on=[];
  const api={svg,lo,hi,K,
    set(marks){ on.forEach(k=>{ k.e.setAttribute('class',k.b?'k':'w'); k.e.style.removeProperty('--kc'); }); on=[]; gM.replaceChildren(); for(const k in hot) delete hot[k];
      marks.forEach(t=>{ const k=K[t.m]; if(!k) return; k.e.setAttribute('class',(k.b?'k':'w')+(t.soft?' soft':' on')); if(t.c) k.e.style.setProperty('--kc','var(--d'+t.c+')'); on.push(k);
        const y=k.b?bh-rb-7:H-r-(t.m%12===0?18:12), g=sv('g',{class:'mk'+(t.soft?' soft':'')+(k.b?' b':''),transform:'translate('+k.x+' '+y+')'});
        const inner=sv('g',{class:'mi'}); if(!t.soft) inner.append(sv('circle',{r:k.b?rb:r})); const L=String(t.l==null?'':t.l); if(L) inner.append(sv('text',{'font-size':(k.b?rb:r)*(L.length>2?.72:L.length>1?.92:1.12),dy:'.36em',text:L}));
        if(t.f&&!k.b) g.append(sv('text',{class:'fg',y:-r-8,text:t.f})); g.append(inner); gM.append(g); (hot[t.m]=hot[t.m]||[]).push(g); }); },
    ghost(ms){ gG.replaceChildren(); (ms||[]).forEach(m=>{ const k=K[m]; if(!k) return; const y=k.b?bh-rb-7:H-r-(m%12===0?18:12); gG.append(sv('circle',{class:'gh'+(k.b?' b':''),cx:k.x,cy:y,r:(k.b?rb:r)+1})); }); },
    hit(m,v){ const k=K[m]; if(!k) return; k.e.classList.toggle('hit',v); (hot[m]||[]).forEach(g=>g.classList.toggle('hit',v)); }
  };
  return api;
}
/* 幅が決まってから描き、向きが変わったら描き直す箱 */
function kbBox(cls,mk){ const box=h('div',{class:'kbx '+(cls||'')}); let w=0; box.kb=null;
  box.draw=()=>{ w=box.clientWidth; if(!w) return; box.kb=mk(w,box); box.replaceChildren(box.kb.svg); if(box.after) box.after(box.kb); };
  if(window.ResizeObserver){ const ro=new ResizeObserver(()=>{ if(Math.abs(box.clientWidth-w)>1||(box.dataset.h&&box._h!==box.clientHeight)){ box._h=box.clientHeight; box.draw(); } }); ro.observe(box); }
  return box; }

/* 度数の文字列 "1 3 5" "6, 1 3" を、キーに合わせた音にする */
const toks=s=>String(s||'').trim().split(/[\s+]+/).filter(Boolean);
/* 静かな図（レッスンの説明用）。spec:
   {ch:'IV'}                コードの形（基本形）。{lh:1} で左手のオクターブも出す
   {n:'1 3 5',soft:'2 4'}   番号で指定した鍵盤。lab:'num'|'name'
   {tiles:'IV V IIIm VIm'}  番号の札だけ
   {cmp:[spec,spec]}        2 つ並べて比べる
   {html:'...'}             自由な HTML */
const C0=()=>KEYS[0];
function figure(spec,key){
  key=key||C0(); if(spec.key!=null) key=KEYS[spec.key];
  if(spec.html) return h('div',{class:'fg-html',html:rich(spec.html)});
  if(spec.cmp) return h('div',{class:'fg-cmp'},spec.cmp.map(s=>figure(s,key)));
  if(spec.roll) return rollFig(spec,key);
  if(spec.table) return h('div',{class:'fg-tab'},spec.table.map(r=>h('div',{class:'tr'},r.map(c=>h('span',{html:rich(c)})))));
  if(spec.tiles){ const t=tilesOf(spec.tiles,key,{cls:'big'}); const w=h('div',{class:'fg-tiles'},spec.t?h('p',{class:'fcap',html:rich(spec.t)}):null,t); if(spec.play!==false) w.append(playProg(spec,key,t)); return w; }
  const lab=spec.lab||'name'; const tl=t=>t.replace('b','♭').replace('#','♯').replace(/[',]/g,''); const L=m=>lab==='num'?degLabel(m,key):lab==='none'?'':noteName(m,key); let marks=[],order=[],color=null;
  if(spec.ch){ const ch=parseChord(spec.ch,key); color=ch.d; const iv=QUAL[ch.q], inv=spec.inv||0; let r=60+ch.root.pc; if(r>69) r-=12; if(spec.up) r+=12;
    const F=spec.fing?String(spec.fing).split(''):[]; const ns=iv.map((v,i)=>r+v+(i<inv?12:0)).sort((a,b)=>a-b);
    ns.forEach((m,i)=>marks.push({m,l:lab==='num'?degLabel(m,key):noteName(m,key),f:F[i]})); order=ns.slice();
    if(spec.lh){ let b=36+ch.bass.pc; marks.push({m:b,l:L(b)}); marks.push({m:b+12,l:L(b+12)}); order=[b,b+12].concat(order); } }
  if(spec.soft) toks(spec.soft).forEach(t=>{ const m=noteTok(t,key); if(m!=null) marks.push({m,soft:true,l:L(m)}); });
  if(spec.n) toks(spec.n).forEach(t=>{ const m=noteTok(t,key); if(m==null) return; marks=marks.filter(x=>x.m!==m); const d=/^[b#]?([1-7])/.exec(t); marks.push({m,l:lab==='num'?tl(t):L(m),c:spec.c||(d&&spec.color!==false?+d[1]:null)}); order.push(m); });
  const hands=spec.lh&&spec.ch, all=marks.map(x=>x.m); const wrap=h('figure',{class:'fig2'}); if(color) wrap.style.setProperty('--c','var(--d'+color+')');
  if(spec.t) wrap.append(h('figcaption',{class:'fcap',html:rich(spec.t)}));
  const boxes=[]; const add=(ms,min,cls,cap,hh)=>{ const R=spec.lo?{lo:spec.lo,hi:spec.hi}:fitRange(ms.map(x=>x.m),min,{}); const b=kbBox(cls,w=>handKB({lo:R.lo,hi:R.hi,w,h:hh,label:cap||'鍵盤の図'})); b.after=k=>k.set(ms); boxes.push(b); if(cap) wrap.append(h('div',{class:'hcap',text:cap})); wrap.append(b); };
  if(hands){ add(marks.filter(x=>x.m>=59),spec.min||10,'','右手',spec.h||118); add(marks.filter(x=>x.m<59),spec.min||10,'','左手',spec.h||96); }
  else add(marks,spec.min||10,'','',spec.h||132);
  if(spec.sub) wrap.append(h('p',{class:'fsub',html:rich(spec.sub)}));
  if(spec.play!==false){ const b=btn(spec.play||'聞く','sm ghost',null,'play');
    b.addEventListener('click',()=>togglePlay(b,()=>{ const ev=[]; const arp=spec.seq||(!spec.ch); let t=0;
      if(arp){ order.forEach(m=>{ ev.push({t,d:.95,m,v:.72}); t+=1; }); } else { order.forEach((m,i)=>ev.push({t:i*.5,d:.6,m,v:.6})); t=order.length*.5; order.forEach(m=>ev.push({t,d:2.4,m,v:.62})); t+=2.4; }
      return {ev,len:t,bpm:spec.bpm||112,tail:.7,onNote:(e,on)=>boxes.forEach(x=>x.kb&&x.kb.hit(e.m,on))}; })); wrap.append(h('div',{class:'fbtn'},b)); }
  return wrap;
}
function playProg(spec,key,tiles){ const b=btn(spec.play||'聞く','sm ghost',null,'play');
  b.addEventListener('click',()=>togglePlay(b,()=>{ const {segs,len}=progSegs(spec.tiles,key,{beats:spec.beats||4}); const ev=buildAcc(segs,spec.pat||'two',{lo:60,ctr:67,low:true}); const T=$$('.tile',tiles);
    return {ev,len,bpm:spec.bpm||104,tail:1,onPos:x=>{ const i=segs.findIndex(s=>x>=s.t-1e-6&&x<s.t+s.len-1e-6); T.forEach((e,j)=>e.classList.toggle('now',j===i)); },onStop:()=>T.forEach(e=>e.classList.remove('now'))}; }));
  return h('div',{class:'fbtn'},b); }

/* メロディの図: 横が時間、縦が高さ、札が番号。prog があれば伴奏も鳴らす */
function rollFig(spec,key){
  const sq=parseSeq(spec.roll,key), pg=spec.prog?progSegs(spec.prog,key,{beats:4}):null, len=Math.max(sq.len,pg?pg.len:0), toksR=spec.roll.trim().split(/\s+/).map(x=>x.split(':')[0]).filter(x=>x!=='_'&&x!=='|');
  const rows=len>8?2:1, W2=len/rows, ms=sq.ev.map(e=>e.m), lo=Math.min.apply(null,ms), hi=Math.max.apply(null,ms), span=Math.max(5,hi-lo), wrap=h('figure',{class:'fig2 rollf'}); if(spec.t) wrap.append(h('figcaption',{class:'fcap',html:rich(spec.t)}));
  const T=[],G=[]; for(let r=0;r<rows;r++){ const t0=r*W2, lane=h('div',{class:'rl-n'}); sq.ev.forEach((e,i)=>{ if(e.t<t0-1e-6||e.t>=t0+W2-1e-6) return; const tk=toksR[i], n=+tk.replace(/[^1-7]/g,''), b=h('b',{class:'tn d'+n+(/[b#]/.test(tk)?' alt':''),style:(e.d<.4?'font-size:11px;overflow:visible;z-index:1;':'')+'left:'+((e.t-t0)/W2*100)+'%;width:'+(Math.min(e.d,W2)/W2*100)+'%;bottom:'+((e.m-lo)/span*72)+'%',text:tk.replace('b','♭').replace('#','♯').replace(/[',]/g,'')}); T[i]=b; lane.append(b); });
    for(let b=4;b<W2;b+=4) lane.append(h('i',{class:'rl-b',style:'left:'+(b/W2*100)+'%'}));
    const row=h('div',{class:'rl-r'},lane); if(pg) row.append(h('div',{class:'rl-c'},pg.segs.filter(s=>s.t>=t0-1e-6&&s.t<t0+W2-1e-6).map(s=>{ const e=h('span',{class:'d'+s.ch.d+(s.ch.dia?'':' alt'),style:'flex:'+s.len,html:numHTML(s.ch)}); G.push(e); return e; }))); wrap.append(row); }
  if(spec.sub) wrap.append(h('p',{class:'fsub',html:rich(spec.sub)}));
  const b=btn('聞く','sm ghost',null,'play'); b.addEventListener('click',()=>togglePlay(b,()=>{ let ev=sq.ev.map((e,i)=>({t:e.t,d:e.d*.95,m:e.m,v:.9,i2:i})); if(pg) ev=ev.concat(buildAcc(pg.segs,spec.pat||'whole',{lo:50,ctr:55,low:true,vel:.6}));
    return {ev,len,bpm:spec.bpm||100,tail:.8,onNote:(e,on)=>{ if(e.i2!=null&&T[e.i2]) T[e.i2].classList.toggle('now',on); },onPos:x=>{ if(pg){ const i=pg.segs.findIndex(s=>x>=s.t-1e-6&&x<s.t+s.len-1e-6); G.forEach((e,j)=>e.classList.toggle('now',i===j)); } },onStop:()=>G.forEach(e=>e.classList.remove('now'))}; }));
  wrap.append(h('div',{class:'fbtn'},b)); return wrap;
}

/* 下から出る設定の板 */
function sheet(title,build){ const back=h('div',{class:'sheet-bg'}), s=h('div',{class:'sheet2',role:'dialog','aria-label':title}); const close=()=>{ back.classList.add('out'); setTimeout(()=>back.remove(),calm()?0:180); };
  s.append(h('div',{class:'sh-h'},h('b',{text:title}),btn(null,'icon',close,'close'))); build(s,close); back.append(s); back.addEventListener('click',e=>{ if(e.target===back) close(); }); document.body.append(back); return close; }
function field(label,el,note){ return h('div',{class:'fld'},h('span',{class:'fl',text:label}),el,note?h('small',{text:note}):null); }
function pills(items,val,cb,cls){ const g=h('div',{class:'pills '+(cls||''),role:'group'}); items.forEach(([v,l])=>{ const b=h('button',{type:'button',class:'pl'+(v===val?' on':''),'aria-pressed':String(v===val),html:l}); b._v=v; b.addEventListener('click',()=>{ g.setVal(v); cb(v); }); g.append(b); });
  g.setVal=v=>Array.from(g.children).forEach(x=>{ x.classList.toggle('on',x._v===v); x.setAttribute('aria-pressed',String(x._v===v)); }); return g; }
function toast(t){ const e=h('div',{class:'toast',role:'status',html:rich(t)}); document.body.append(e); setTimeout(()=>e.classList.add('out'),1700); setTimeout(()=>e.remove(),2100); }

/* ================= 記録（この端末の中だけ） ================= */
const today=()=>{ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
const REC={
  lessons:store.get('lessons',{}), songs:store.get('songs2',{}), day:store.get('day',{}),
  doneLesson(id){ this.lessons[id]=today(); store.set('lessons',this.lessons); this.mark('lesson'); },
  mark(k){ const t=today(); if(this.day.d!==t) this.day={d:t}; this.day[k]=(this.day[k]||0)+1; store.set('day',this.day);
    const log=store.get('days',{}); log[t]=(log[t]||0)+1; store.set('days',log); },
  got(k){ return this.day.d===today()?(this.day[k]||0):0; },
  song(id,v){ this.songs[id]=Object.assign({},this.songs[id],v); store.set('songs2',this.songs); }
};
