'use strict';
/* ================= 道のり（ホーム）とレッスンの再生 ================= */
const isDone=id=>!!REC.lessons[id];
function nextLesson(){ const st=LESSON(store.get('start','')||''); return (st&&LESSONS.slice(st.i).find(l=>!isDone(l.id)))||LESSONS.find(l=>!isDone(l.id))||null; }
const stageOf=n=>COURSE[n-1];

/* きょうの 10 分: 耳・手・曲を 1 つずつ。日付で中身が変わる */
function dayPlan(){
  const d=new Date(), n=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5), nl=nextLesson(), s=nl?nl.s:7;
  const ears=s<=1?['deg','tri']:s<=3?['deg','bass','type','tri']:['bass','deg','mel','type'], ear=ears[n%ears.length];
  const ps=s<=1?['6451','4536','1564']:s<=3?['4536','6451','1564','6415','canon','1645']:['4536s','4566','marusa','naki','andal','canonb','4536','251'], p=PROG(ps[n%ps.length]);
  const lv=s<=2?1:s<=4?2:3, cand=SONGS.filter(x=>x.lv<=lv&&!songDone(x.id)), kept=store.get('daysong',{}); let song=kept.d===today()&&SONG(kept.id); if(!song){ song=cand.length?cand[n%cand.length]:SONGS[n%SONGS.length]; store.set('daysong',{d:today(),id:song.id}); }
  return [{k:'ear',t:'耳',m:3,n:EAR[ear].n,s:EAR[ear].s,href:'#/ear/'+ear},{k:'play',t:'手',m:3,n:p.n+'を 4 周',tiles:p.p,href:'#/play/'+p.id},{k:'song',t:'曲',m:4,n:'「'+song.t+'」を取る',s:song.a,href:'#/songs/'+song.id}];
}
function weekDots(){ const log=store.get('days',{}), out=[]; const d=new Date(); for(let i=6;i>=0;i--){ const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()-i); const k=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); out.push(h('i',{class:(log[k]?'on':'')+(i===0?' td':''),'aria-label':k+(log[k]?' 練習した':' 練習なし')},'日月火水木金土'[x.getDay()])); } return h('div',{class:'week',role:'group','aria-label':'この 1 週間'},out); }

/* 初めての人に見せる表紙。鳴らすと、画面がコードになる */
function coverField(onStart){
  const segs=progSegs('IV V IIIm VIm',KEYS[0]).segs, f=h('div',{class:'cover'}), num=h('div',{class:'num',text:'4'}), nm=h('span',{class:'cv-n',text:'F'}); let last=0;
  const set=i=>{ last=i; f.style.setProperty('--c','var(--d'+segs[i].ch.d+')'); num.textContent=segs[i].ch.d; nm.textContent=segs[i].ch.name; num.classList.remove('pop'); void num.offsetWidth; num.classList.add('pop'); }; f.style.setProperty('--c','var(--d4)');
  const b=btn('鳴らす','ink',null,'play'); b.addEventListener('click',()=>togglePlay(b,()=>({ev:buildAcc(segs,'eight',{lo:60,ctr:67,low:true}).concat(buildDrums(16)),len:16,bpm:120,loop:true,fixed:true,onPos:x=>{ const i=Math.min(3,Math.floor(x/4)); if(i!==last) set(i); if(b.lastChild.textContent!=='止める') b.lastChild.textContent='止める'; },onStop:()=>{ b.lastChild.textContent='鳴らす'; }})));
  f.append(h('div',{class:'cv-t'},h('h1',null,'好きな曲を、',h('br'),'聞いて、弾く。'),h('p',null,['J ポップもアニソンもボカロも、','伴奏は番号の並びです。','番号が聞こえれば、弾けます。'].map(t=>h('span',{class:'ph',text:t})))),h('div',{class:'cv-b'},num,h('div',null,nm,b)));
  return f;
}
function viewRoad(host,app){
  const nl=nextLesson(), fresh=!Object.keys(REC.lessons).length&&!store.get('start','');
  host.append(h('header',{class:'top'},h('div',{class:'brand','aria-label':'番号で弾くピアノ'},h('span',{class:'bm','aria-hidden':'true'},[4,5,3,6].map(n=>h('i',{class:'d'+n,text:String(n)}))),h('b',{text:'番号で弾くピアノ'})),btn(null,'icon',()=>app.settings(),'gear')));
  if(fresh){ host.append(coverField()); const go=id=>{ store.set('start',id); location.hash='#/l/'+id; };
    host.append(h('section',{class:'pickst'},h('h2',{text:'どこから始める？'}),[['1-1','鍵盤のドの場所から','はじめて、または久しぶり'],['1-5','コードを 1 つずつなら押さえられる','4 つのコードを止まらずに弾く所から'],['2-1','コード譜を見れば伴奏できる','耳でコードを取る所から']].map(([id,t,s])=>h('button',{type:'button',class:'pk',onclick:()=>go(id)},h('b',{text:t}),h('span',{text:s}),icon('next'))))); }
  else if(nl){ const s=stageOf(nl.s); host.append(h('a',{class:'hero2 d'+nl.s,href:'#/l/'+nl.id},h('span',{class:'hk1',text:Object.keys(REC.lessons).length?'つづき':'最初のレッスン'}),h('b',{class:'hn',text:nl.id}),h('span',{class:'ht',text:nl.t}),h('span',{class:'hs',text:s.t+'　約 '+nl.m+' 分'}),h('span',{class:'hgo'},icon('play'),'はじめる'))); }
  else host.append(h('div',{class:'hero2 d4'},h('span',{class:'hk1',text:'全レッスン終了'}),h('span',{class:'ht',text:'あとは好きな曲で、同じことをくり返すだけです。'}),h('a',{class:'hgo',href:'#/songs'},icon('disc'),'曲をえらぶ')));
  if(!fresh){ const plan=dayPlan(); host.append(h('section',{class:'today'},h('div',{class:'sec-h'},h('h2',{text:'きょうの 10 分'}),weekDots()),plan.map(p=>{ const ok=REC.got(p.k)>0; return h('a',{class:'td-r'+(ok?' ok':''),href:p.href},h('span',{class:'td-k'},ok?icon('check'):p.t),h('span',{class:'td-m'},h('b',{text:p.n}),p.tiles?tilesOf(p.tiles.split(' ').slice(0,8).join(' '),KEYS[0],{name:false}):h('small',{text:p.s})),h('em',{text:p.m+' 分'})); }))); }
  const road=h('section',{class:'road'},h('div',{class:'sec-h'},h('h2',{text:'道のり'}),h('span',{class:'cnt',text:LESSONS.filter(l=>isDone(l.id)).length+' / '+LESSONS.length})));
  COURSE.forEach(s=>{ const dn=s.ls.filter(l=>isDone(l.id)).length, open=!fresh&&nl&&nl.s===s.n; const bar=h('span',{class:'sbar'},s.ls.map(l=>h('i',{class:isDone(l.id)?'on':''})));
    const det=h('details',{class:'stage d'+s.n+(dn===s.ls.length?' all':'')},h('summary',null,h('b',{class:'sn',text:String(s.n)}),h('span',{class:'st-t'},h('b',{text:s.t}),h('small',{text:s.s}),bar)),
      h('div',{class:'lrs'},s.ls.map(l=>h('a',{class:'lrow'+(isDone(l.id)?' ok':'')+(nl&&nl.id===l.id?' nx':''),href:'#/l/'+l.id},h('i',null,isDone(l.id)?icon('check'):l.id.split('-')[1]),h('b',{text:l.t}),h('em',{text:l.m+' 分'}))),
        h('button',{type:'button',class:'skip',onclick:()=>{ const all=dn===s.ls.length; s.ls.forEach(l=>{ if(all) delete REC.lessons[l.id]; else if(!isDone(l.id)) REC.lessons[l.id]='skip'; }); store.set('lessons',REC.lessons); app.refresh(); }},dn===s.ls.length?'このステージの印を外す':'もうできるので、このステージは済みにする')));
    if(open) det.open=true; road.append(det); });
  host.append(road);
}

/* ---- 1 音ずつ弾くカード ---- */
function mountNotes(host,cfg){
  const key=KEYS[cfg.key||0], ts=toks(cfg.seq.replace(/:\S+/g,'')), ns=ts.map(t=>({m:noteTok(t,key),d:+t.replace(/[^1-7]/g,''),l:t.replace('b','♭').replace('#','♯').replace(/[',]/g,'')})); let i=0, micOn=false, dead=false, done=false;
  const num=h('div',{class:'num'}), nm=h('b',{class:'cname'}), msg=h('div',{class:'fmsg','aria-live':'polite'}), line=h('div',{class:'nline'},ns.map(n=>h('b',{class:'dg d'+n.d,text:n.l}))), R=fitRange(ns.map(n=>n.m),10), kb=kbBox('',w=>handKB({lo:R.lo,hi:R.hi,w,h:innerWidth>innerHeight&&innerHeight<560?clamp(innerHeight*.33,84,150):innerHeight<600?104:innerHeight<720?128:160}));
  const micB=btn('弾くと進む','micb',()=>micOn?off():on(),'mic'), go=h('button',{type:'button',class:'go','aria-label':'次の音へ',onclick:()=>adv(false)},icon('next')); micB.hidden=!micOK();
  const f=h('div',{class:'field',onclick:()=>adv(false)},h('div',{class:'numbox'},num),h('div',{class:'side'},nm),msg), root=h('div',{class:'stg in-lesson stepping notes'},h('div',{class:'nwrap'},line),f,h('div',{class:'deck'},h('div',{class:'kbs'},h('div',{class:'hand r wide'},kb))),h('div',{class:'ctl2'},h('div',{class:'c-l'},btn('通して聞く','modeb',function(){ togglePlay(this,()=>({ev:ns.map((n,j)=>({t:j,d:.95,m:n.m,v:.75,j})),len:ns.length,bpm:112,fixed:true,onNote:(e,o)=>{ if(o) show(e.j); },onStop:()=>show(i)})); },'play')),go,h('div',{class:'c-r'},micB))); host.append(root);
  const show=j=>{ const n=ns[j]; root.style.setProperty('--c','var(--d'+n.d+')'); num.textContent=n.l; num.classList.remove('pop'); void num.offsetWidth; num.classList.add('pop'); nm.textContent=noteName(n.m,key); Array.from(line.children).forEach((e,k)=>{ e.classList.toggle('now',k===j); e.classList.toggle('past',k<j); }); if(kb.kb) kb.kb.set([{m:n.m,l:noteName(n.m,key),c:n.d}]); };
  kb.after=()=>show(i);
  const mt=matcher(()=>{ f.classList.remove('good'); void f.offsetWidth; f.classList.add('good'); setTimeout(()=>{ if(!dead&&micOn) adv(true); },200); },x=>{ micB.style.setProperty('--lv',clamp(x.rms*9,0,1).toFixed(2)); msg.textContent=x.m!=null?'聞こえた音　'+noteName(Math.round(x.m),key):''; });
  const want=()=>({pc:mod(ns[i].m,12)});
  function adv(q){ i++; if(i>=ns.length){ i=0; if(!done){ done=true; if(cfg.onDone) cfg.onDone(); } } show(i); if(!q&&!micOn) hit(ns[i].m,1,.75); if(micOn) mt.set(want()); }
  async function on(){ try{ micOn=true; micB.classList.add('on'); msg.textContent='聞いています…'; await micStart(x=>mt.feed(x)); if(dead||!micOn){ micStop(); return; } mt.set(want()); }catch(e){ micOn=false; micB.classList.remove('on'); msg.textContent=''; toast('マイクが使えませんでした。ブラウザの設定で、このサイトのマイクを許可してください'); } }
  function off(){ micOn=false; micStop(); mt.set(null); micB.classList.remove('on'); msg.textContent=''; }
  show(0); return {destroy(){ dead=true; if(micOn) off(); stopAll(); root.remove(); }};
}

/* ---- レッスン ---- */
function mountLesson(host,id,app){
  const L=LESSON(id); if(!L){ swap('#/'); return {destroy(){}}; } const S=stageOf(L.s), N=L.c.length; let i=0, cur=null, dead=false; const pos=store.get('lpos',{}); if(pos.id===id&&pos.i<N&&!pos.end) i=pos.i;
  const segs=h('div',{class:'lsegs'},L.c.map(()=>h('i'))), body=h('div',{class:'lbody'}), back=btn('もどる','ghost',()=>show(i-1)), next=btn('つぎへ','pri',()=>i+1<N?show(i+1):end(),'next'), foot=h('div',{class:'lfoot'},back,next);
  host.classList.add('lesson','d'+L.s); host.append(segs,body,foot);
  const hot=v=>{ next.classList.toggle('hot',v); };
  function show(n){ if(n<0) return; if(cur&&cur.destroy) cur.destroy(); cur=null; stopAll(); i=n; store.set('lpos',{id,i}); const c=L.c[i]; body.replaceChildren(); body.scrollTop=0; body.className='lbody k-'+c.k; foot.hidden=false; back.style.visibility=i?'':'hidden'; next.lastChild.textContent=i+1<N?'つぎへ':'おわる'; hot(c.k==='say'); Array.from(segs.children).forEach((e,j)=>e.className=j<i?'on':j===i?'cur':'');
    const card=h('div',{class:'lcard'}); body.append(card); const head=()=>{ if(c.h) card.append(h('h2',{html:rich(c.h)})); if(c.p) card.append(h('div',{class:'lp',html:rich(c.p)})); };
    KIND[c.k](c,card,head); app.gear(cur&&cur.openSet?()=>cur.openSet():null); }
  const more=(c,card)=>{ if(c.more) card.append(h('a',{class:'more',href:'#/why/'+c.more},icon('book'),h('span',{text:'しくみ：'+chapTitle(c.more)}))); };
  const KIND={
    say(c,card,head){ head(); const fs=c.fig?[c.fig]:c.figs||[]; if(fs.length) card.append(h('div',{class:'lfigs'+(fs.length>1?' many':'')},fs.map(f=>figure(f)))); if(c.after) card.append(h('div',{class:'lp af',html:rich(c.after)})); more(c,card); },
    quiz(c,card){ card.append(h('p',{class:'qk',text:'たしかめ'}),h('h2',{html:rich(c.q)})); const out=h('div',{class:'qout'}), g=h('div',{class:'qa'},c.a.map((a,j)=>{ const b=h('button',{type:'button',class:'qb',html:rich(a)}); b.addEventListener('click',()=>{ if(g._d) return; g._d=true; Array.from(g.children).forEach((e,k)=>e.classList.add(k===c.ok?'ok':e===b?'ng':'dim')); out.append(h('p',{class:j===c.ok?'good':'',html:(j===c.ok?'<strong>正解。</strong>':'<strong>おしい。</strong>')+rich(c.why)})); if(c.fig) out.append(figure(c.fig)); hot(true); }); return b; })); card.append(g,out); },
    notes(c,card,head){ head(); cur=mountNotes(card,{seq:c.seq,key:c.key,onDone:()=>{ hot(true); toast('弾けました'); }}); },
    stage(c,card,head){ head(); cur=mountStage(card,Object.assign({},c.cfg,{lesson:true,goal:c.goal,onGoal:()=>{ hot(true); toast(c.goal+' 周、クリア'); }})); if(c.cfg.hide){ const s=cur; let v=false; card.append(h('div',{class:'peek'},btn('印を見る','ghost sm',function(){ v=!v; s.peek(v); this.lastChild.textContent=v?'印を隠す':'印を見る'; }))); } },
    ear(c,card,head){ if(c.h) card.append(h('h2',{html:rich(c.h)})); if(c.p) card.append(h('div',{class:'lp',html:rich(c.p)})); const w=h('div'); card.append(w); cur=mountEar(w,{mode:c.mode,lv:c.lv,n:c.n,compact:true,onDone:r=>{ hot(true); const good=r.ok/r.n>=.7; w.replaceChildren(h('div',{class:'eres'},h('div',{class:'big2'},h('b',{text:String(r.ok)}),h('span',{text:'/ '+r.n})),h('p',{text:good?'よく聞けています。先へ進みましょう。':'全部当たらなくて大丈夫。「耳」のタブで、毎日少しずつ続けると伸びます。'}),btn('もう一度','ghost sm',()=>show(i),'again'))); }}); },
    echo(c,card,head){ head(); cur=mountEcho(card,Object.assign({},c.cfg,{onDone:()=>{ hot(true); toast('やりとり、できています'); }})); },
    do(c,card,head){ card.append(h('p',{class:'qk',text:'ピアノでやってみる'})); head(); const k='do:'+id+'-'+i; let st=store.get(k,[]); const ul=h('ol',{class:'dolist'},c.list.map((t,j)=>{ const ck=h('input',{type:'checkbox'}); ck.checked=!!st[j]; ck.addEventListener('change',()=>{ st[j]=ck.checked; store.set(k,st); hot(c.list.every((_,q)=>st[q])); }); return h('li',null,h('label',null,ck,h('span',{html:rich(t)}))); })); card.append(ul); hot(c.list.every((_,q)=>st[q])); },
    songs(c,card,head){ head(); const list=(c.tag==='easy'?SONGS.filter(s=>s.lv===1):SONGS.filter(s=>s.lv===3)); const un=list.filter(s=>!songDone(s.id)); const by=[]; ['voca','anime','toho','jpop','west'].forEach(g=>{ const x=(un.length>4?un:list).filter(s=>s.g===g); by.push.apply(by,x.slice(0,2)); }); card.append(h('div',{class:'slist'},by.slice(0,8).map(s=>songRow(s,{lv:false})))); card.append(h('a',{class:'more',href:'#/songs'},icon('disc'),h('span',{text:'すべての曲を見る'}))); hot(true); }
  };
  function end(){ if(cur&&cur.destroy) cur.destroy(); cur=null; stopAll(); app.gear(null); const first=!isDone(id)||REC.lessons[id]==='skip'; REC.doneLesson(id); store.set('lpos',{id,i:0,end:1}); Array.from(segs.children).forEach(e=>e.className='on'); const nx=LESSONS[L.i+1], sEnd=!nx||nx.s!==L.s; foot.hidden=true; body.className='lbody k-end'; body.scrollTop=0;
    body.replaceChildren(h('div',{class:'lend'},h('div',{class:'le-f'},h('b',{class:'hn',text:L.id}),h('span',{text:first?'できた':'おさらい完了'})),h('h2',{text:sEnd?'ステージ '+L.s+'「'+S.t+'」終わり':L.t}),sEnd?h('p',{text:S.s.replace(/ようになる$/,'')+'ところまで来ました。'}):null,nx?h('a',{class:'b pri wide','data-swap':true,href:'#/l/'+nx.id},icon('next'),h('span',{text:(sEnd?'次のステージへ：':'次：')+nx.t})):h('a',{class:'b pri wide','data-swap':true,href:'#/songs'},icon('disc'),h('span',{text:'曲をえらぶ'})),h('a',{class:'b ghost wide','data-swap':true,href:'#/'},h('span',{text:'きょうはここまで'})))); }
  show(i);
  return {title:L.id+'　'+L.t,destroy(){ dead=true; if(cur&&cur.destroy) cur.destroy(); stopAll(); }};
}

/* ================= 耳コピ帳: 自分の曲を番号で書きとめて、そのまま弾く ================= */
const MINE={all:()=>store.get('mine',[]),save(l){ store.set('mine',l); },get(id){ return this.all().find(x=>x.id===id); },put(x){ const l=this.all(), i=l.findIndex(y=>y.id===x.id); if(i<0) l.unshift(x); else l[i]=x; this.save(l); },del(id){ this.save(this.all().filter(x=>x.id!==id)); }};
const mineProg=x=>x.bars.map(b=>b.join(',')).join(' ');
function mountMine(host,id,app){
  let x=MINE.get(id); if(!x){ x={id:'m'+Date.now().toString(36),t:'',k:0,b:100,bars:[],at:today()}; } let sel=null, half=false;
  const root=h('div',{class:'mine'}), tiles=h('div',{class:'mtiles'}), edit=h('div',{class:'medit'}), pad=h('div',{class:'epad nums n7'}), foot=h('div',{class:'btns'}), info=h('p',{class:'minfo'}); host.append(root);
  const save=()=>{ if(!x.t&&!x.bars.length) return; MINE.put(x); if(id!==x.id){ id=x.id; try{ history.replaceState(history.state,'','#/my/'+x.id); }catch(e){} } };
  const name=h('input',{type:'text',class:'tin',placeholder:'曲名（例：好きな曲のサビ）','aria-label':'曲名',value:x.t}); name.addEventListener('input',()=>{ x.t=name.value; save(); });
  const ks=h('select',{'aria-label':'キー'},KEYS.map((k,i)=>h('option',{value:i,text:k.name}))); ks.value=x.k; ks.addEventListener('change',()=>{ x.k=+ks.value; save(); draw(); });
  const bv=h('b',{text:String(x.b)}), bp=d=>{ x.b=clamp(x.b+d,40,220); bv.textContent=x.b; save(); };
  const hb=h('div',{class:'mhalf'},h('span',{text:'番号 1 つの長さ'}),pills([[false,'1 小節'],[true,'半小節']],half,v=>{ half=v; }));
  [1,2,3,4,5,6,7].forEach(d=>pad.append(h('button',{type:'button',class:'nk d'+d,onclick:()=>add(d)},h('b',{text:String(d)}),h('small',{text:''}))));
  root.append(h('p',{class:'lp',html:rich('耳で取った番号を書きとめる所です。家の音を [1] にして、<strong>ベースの番号</strong>を順に押してください。基本と違うコードは、札を押して直せます。')}),name,h('div',{class:'mrow'},h('label',null,h('span',{html:rich('[1] の音')}),ks),h('div',{class:'bpm'},btn('−','rnd',()=>bp(-4)),h('div',{class:'bv'},bv,h('small',{text:'BPM'})),btn('＋','rnd',()=>bp(4)))),tiles,edit,hb,pad,info,foot);
  const natTok=d=>ROM[d-1]+NATQ[d][0];
  function add(d){ const t=natTok(d), l=x.bars[x.bars.length-1]; if(half&&l&&l.length===1&&l._h) { l.push(t); delete l._h; } else { const b=[t]; if(half) Object.defineProperty(b,'_h',{value:1,configurable:true}); x.bars.push(b); } sel=null; save(); const ch=parseChord(t,KEYS[x.k]); hitNotes([36+ch.bass.pc,48+ch.bass.pc].concat(voice(ch,null,{lo:60,ctr:67,rootpos:true}).rh),1.2,.6); draw(); }
  function draw(){ const K=KEYS[x.k]; Array.from(pad.children).forEach((b,i)=>{ b.lastChild.textContent=noteName(K.deg[i].pc,K); }); tiles.replaceChildren(); if(!x.bars.length) tiles.append(h('p',{class:'mt0',text:'まだ空です。下の番号を押すと、ここに並びます。'}));
    x.bars.forEach((b,bi)=>tiles.append(h('div',{class:'mbar'},b.map((t,ti)=>{ const c=parseChord(t,K); return h('button',{type:'button',class:'tile d'+c.d+(c.dia?'':' alt')+(sel&&sel[0]===bi&&sel[1]===ti?' sel':''),onclick:()=>{ sel=sel&&sel[0]===bi&&sel[1]===ti?null:[bi,ti]; draw(); }},h('b',{html:numHTML(c)}),h('i',{text:c.name})); }))));
    edit.replaceChildren(); pad.hidden=hb.hidden=!!(sel&&x.bars[sel[0]]); if(pad.hidden) editor(); const P=PROGS.find(p=>x.bars.length>1&&mineProg(x).replace(/M7|(m)?7/g,(_,m)=>m||'').replace(/,/g,' ').startsWith(p.p.replace(/M7|(m)?7/g,(_,m)=>m||'').replace(/,/g,' '))); info.innerHTML=P?rich('この並びは<strong>「'+P.n+'」</strong>です。'+P.f+'。'):'';
    const lb=btn('聞く','sm ghost',null,'play'); lb.addEventListener('click',()=>togglePlay(lb,()=>{ const g=progSegs(mineProg(x),K), T=$$('.tile',tiles); return {ev:buildAcc(g.segs,'two',{lo:60,ctr:67,low:true}),len:g.len,bpm:x.b,fixed:true,tail:1,onPos:p=>{ const i=g.segs.findIndex(s=>p>=s.t-1e-6&&p<s.t+s.len-1e-6); T.forEach((e,j)=>e.classList.toggle('now',i===j)); },onStop:()=>T.forEach(e=>e.classList.remove('now'))}; }));
    foot.replaceChildren(); if(x.bars.length) foot.append(lb,btn('最後を消す','sm ghost',()=>{ const l=x.bars[x.bars.length-1]; if(l.length>1) l.pop(); else x.bars.pop(); sel=null; save(); draw(); }),h('a',{class:'b sm pri',href:'#/my/'+x.id+'/play'},icon('keys'),h('span',{text:'伴奏する'})),h('a',{class:'b sm',href:'#/my/'+x.id+'/jam'},h('span',{text:'この上で即興'}))); }
  function editor(){ const K=KEYS[x.k], [bi,ti]=sel, tok=x.bars[bi][ti], m=RE_CH.exec(tok), c=parseChord(tok,K); const put=(a,r,q,b)=>{ const t=a+r+q+(b||''); if(!parseChord(t,K)) return; x.bars[bi][ti]=t; save(); const v=parseChord(t,K); hitNotes([36+v.bass.pc,48+v.bass.pc].concat(voice(v,null,{lo:60,ctr:67,rootpos:true}).rh),1.4,.6); draw(); }; const bass=m[5]?'/'+m[4]+m[5]:'', nat=NATQ[c.d][0];
    edit.append(h('div',{class:'mb'},h('div',{class:'mb-h'},h('b',{text:c.name}),btn('できた','sm pri',()=>{ sel=null; draw(); }),btn('消す','sm ghost',()=>{ x.bars[bi].splice(ti,1); if(!x.bars[bi].length) x.bars.splice(bi,1); sel=null; save(); draw(); })),
      field('色',pills([['','明るい'],['m','暗い'],['7','7'],['M7','M7'],['m7','m7'],['sus4','sus4'],['add9','add9'],['dim','dim']],m[3],q=>put(m[1],m[2],q,bass)),nat===m[3]?'これが基本の形です':'基本は「'+(nat==='m'?'暗い':nat==='dim'?'dim':'明るい')+'」'),
      field('半音ずらす',pills([['b','♭'],['','そのまま'],['#','♯']],m[1],a=>put(a,m[2],m[3],bass))),
      field('左手の音',pills([['','同じ']].concat([1,2,3,4,5,6,7].filter(d=>d!==c.d).map(d=>['/'+ROM[d-1],String(d)])),bass,b=>put(m[1],m[2],m[3],b))))); }
  draw(); return {destroy(){ stopAll(); }};
}
function mountMinePlay(host,id,jam){ const x=MINE.get(id); return mountStage(host,Object.assign({prog:mineProg(x),key:x.k,bpm:x.b>130?Math.round(x.b/2):x.b,pat:jam?'eight':'whole',jam,step:false},jam?{jlo:57,jhi:77}:{})); }
