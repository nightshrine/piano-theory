'use strict';
/* ================= 音 =================
   ピアノの音は録音素材を使わず、弦の倍音を計算して作る（1 音ずつ、最初に使うときに作って使い回す）。
   tone() が 1 音、drum() がドラム、playSeq() が「時間どおりに並べて鳴らす」係。 */
const AU={ctx:null,bus:null,out:null,vol:store.get('vol',0.85),bufs:{}};

function audioSession(type){ try{ if(navigator.audioSession) navigator.audioSession.type=type; }catch(e){} }

function actx(){
  if(!AU.ctx){
    const C=window.AudioContext||window.webkitAudioContext; const c=AU.ctx=new C({latencyHint:'interactive'});
    audioSession('playback');   /* iPhone の消音スイッチが入っていても鳴るようにする（対応している OS だけ） */
    AU.out=c.createGain(); AU.out.gain.value=AU.vol;
    const comp=c.createDynamicsCompressor(); comp.threshold.value=-14; comp.knee.value=12; comp.ratio.value=4; comp.attack.value=.004; comp.release.value=.2;
    AU.out.connect(comp); comp.connect(c.destination);
    /* 短い響き */
    const n=Math.floor(c.sampleRate*1.3), ir=c.createBuffer(2,n,c.sampleRate);
    for(let k=0;k<2;k++){ const d=ir.getChannelData(k); let lp=0; for(let i=0;i<n;i++){ const x=(Math.random()*2-1)*Math.pow(1-i/n,2.6)*Math.exp(-i/(c.sampleRate*.34)); lp+=(x-lp)*.42; d[i]=lp; } }
    AU.rev=c.createConvolver(); AU.rev.buffer=ir; AU.wet=c.createGain(); AU.wet.gain.value=.34; AU.rev.connect(AU.wet); AU.wet.connect(AU.out);
    const nb=c.createBuffer(1,Math.floor(c.sampleRate*.3),c.sampleRate), ch=nb.getChannelData(0); for(let i=0;i<ch.length;i++) ch[i]=Math.random()*2-1; AU.noise=nb;
    newBus();
    /* よく使う音域を、手が空いたときに先に作っておく */
    const pre=[60,63,66,69,57,54,51,48,45,42,72,75,78,39,36,81]; let i=0;
    const step=()=>{ if(i<pre.length){ pianoBuf(pre[i++]); setTimeout(step,30); } }; setTimeout(step,60);
  }
  if(AU.ctx.state!=='running') AU.ctx.resume();
  return AU.ctx;
}
function newBus(){
  const c=AU.ctx, old=AU.bus; AU.bus=c.createGain(); AU.bus.connect(AU.out); AU.bus.connect(AU.rev);
  if(old){ old.gain.setTargetAtTime(0,c.currentTime,.014); setTimeout(()=>{ try{ old.disconnect(); }catch(e){} },500); }
}

/* 弦 1 本ぶんの倍音を、減っていく正弦波の足し算で作る */
function renderPiano(m,sr){
  const f0=440*Math.pow(2,(m-69)/12), dur=clamp(4.6-(m-36)*.052,1.3,4.6), N=Math.floor(dur*sr), out=new Float32Array(N);
  const B=.00022*Math.pow(2,(m-48)/14), P=Math.min(m<48?30:22,Math.floor(10500/f0)), base=clamp(2.7-(m-36)*.036,.45,2.8);
  for(let n=1;n<=P;n++){
    const fn=n*f0*Math.sqrt(1+B*n*n); if(fn>sr*.44) break;
    let a=Math.pow(n,-1.02)*(.25+Math.abs(Math.sin(Math.PI*n*.118)))*Math.exp(-fn/4200);
    if(n===1) a*=m<50?.55:1; if(m<46&&n===2) a*=1.15;
    const tau=base/(1+.16*(n-1)+fn/5200);
    /* 2 本の弦のわずかなずれと、速く減る成分・長く残る成分 */
    [[1-.00022,.42,.32],[1+.00026,.34,.36],[1,.24,1.5]].forEach((s,si)=>{
      const w=2*Math.PI*fn*s[0]/sr, r=Math.exp(-1/(tau*s[2]*1.15*sr)), k=2*r*Math.cos(w), r2=r*r, ph=(n*1.7+si*.9)%6.283;
      let y1=a*s[1]*Math.sin(ph-w)/r, y2=a*s[1]*Math.sin(ph-2*w)/r2;
      for(let i=0;i<N;i++){ const y=k*y1-r2*y2; out[i]+=y; y2=y1; y1=y; }
    });
  }
  /* ハンマーが当たる音と、立ち上がり・終わりの処理 */
  let lp=0, pk=0; const hn=Math.floor(sr*.03), at=Math.floor(sr*.0016), rl=Math.floor(sr*.08);
  for(let i=0;i<hn;i++){ lp+=((Math.random()*2-1)-lp)*.16; out[i]+=lp*.5*Math.exp(-i/(sr*.0065)); }
  for(let i=0;i<at;i++) out[i]*=i/at;
  for(let i=0;i<rl;i++) out[N-1-i]*=i/rl;
  for(let i=0;i<N;i++) pk=Math.max(pk,Math.abs(out[i]));
  for(let i=0;i<N;i++) out[i]*=.9/pk;
  return out;
}
function pianoBuf(m){ const a=clamp(Math.round(m/3)*3,24,99); let b=AU.bufs[a];
  if(!b){ const d=renderPiano(a,AU.ctx.sampleRate); b=AU.ctx.createBuffer(1,d.length,AU.ctx.sampleRate); b.getChannelData(0).set(d); AU.bufs[a]=b; }
  return {b,rate:Math.pow(2,(m-a)/12)}; }

/* inst: なし＝ピアノ / 'b'＝ベース / 'l'＝主旋律のシンセ */
function tone(m,t,dur,vel,inst){
  const c=AU.ctx; vel=vel==null?.7:vel; const g=c.createGain(), lp=c.createBiquadFilter(); lp.type='lowpass'; lp.Q.value=.3; lp.connect(g); g.connect(AU.bus);
  const f=440*Math.pow(2,(m-69)/12);
  if(inst){
    const o=c.createOscillator(), pk=(inst==='b'?.34:.13)*vel; o.type=inst==='b'?'sawtooth':'square'; o.frequency.value=f;
    lp.frequency.setValueAtTime(inst==='b'?f*7+200:f*5+900,t); if(inst==='b') lp.frequency.setTargetAtTime(f*3+120,t+.01,.18);
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(pk,t+.008); g.gain.setTargetAtTime(pk*.62,t+.02,.25); g.gain.setTargetAtTime(0,t+Math.max(.05,dur-.03),.035);
    o.connect(lp); o.start(t); o.stop(t+dur+.35); return;
  }
  const s=c.createBufferSource(), p=pianoBuf(m); s.buffer=p.b; s.playbackRate.value=p.rate;
  lp.frequency.value=Math.min(16000,f*(1.6+vel*6)+500+vel*4200);
  const pk=(.1+.42*vel*vel+.1*vel)*(m<48?1.05:m>80?.8:.92);
  g.gain.setValueAtTime(pk,t); g.gain.setTargetAtTime(0,t+dur,.09);
  s.connect(lp); s.start(t); s.stop(t+dur+.7);
}
function drum(k,t,vel){
  const c=AU.ctx; vel=vel==null?1:vel; const g=c.createGain(); g.connect(AU.bus);
  if(k==='k'){ const o=c.createOscillator(); o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(46,t+.11);
    g.gain.setValueAtTime(.55*vel,t); g.gain.exponentialRampToValueAtTime(.001,t+.17); o.connect(g); o.start(t); o.stop(t+.2); return; }
  if(k==='c'||k==='C'){ const o=c.createOscillator(); o.frequency.value=k==='C'?1760:1175; g.gain.setValueAtTime(.3*vel,t); g.gain.exponentialRampToValueAtTime(.001,t+.06); o.connect(g); o.start(t); o.stop(t+.07); return; }
  const s=c.createBufferSource(); s.buffer=AU.noise; const f=c.createBiquadFilter();
  if(k==='h'){ f.type='highpass'; f.frequency.value=7500; g.gain.setValueAtTime(.13*vel,t); g.gain.exponentialRampToValueAtTime(.001,t+.045); }
  else { f.type='bandpass'; f.frequency.value=1900; f.Q.value=.7; g.gain.setValueAtTime(.32*vel,t); g.gain.exponentialRampToValueAtTime(.001,t+.13); }
  s.connect(f); f.connect(g); s.start(t); s.stop(t+.2);
}
function hit(m,dur,vel){ const c=actx(); tone(m,c.currentTime+.004,dur||1.3,vel==null?.8:vel); }
function hitNotes(ms,dur,vel){ const c=actx(), t=c.currentTime+.01; ms.forEach(m=>tone(m,t,dur||1.8,vel==null?.66:vel)); }
function hitChord(ch,o){ const vo=voice(ch,null,o||{rootpos:true}); hitNotes([vo.bass].concat(vo.rh)); return vo; }

/* ================= 再生の進行役（同時に鳴らすのは 1 つだけ） =================
   seq = {ev:[{t,d,m,v,i}|{t,k,v}], len, bpm, loop, pre:前拍の数, onPos, onNote, onStop, btn} */
const RATES=[.75,1,1.25,1.5,2];
const TR={cur:null,rate:RATES.includes(+store.get('rate',1))?+store.get('rate',1):1};
const spbOf=s=>60/(s.bpm*(s.fixed?1:TR.rate));
function retime(){ const s=TR.cur; if(s&&AU.ctx&&s._spb){ const now=AU.ctx.currentTime, b=(now-s._t0)/s._spb; s._spb=spbOf(s); s._t0=now-b*s._spb; } }
function setRate(r){ r=RATES.includes(+r)?+r:1; TR.rate=r; retime(); store.set('rate',r); $$('.ratesel').forEach(x=>{ x.value=String(r); }); }
function setBpm(b){ if(TR.cur){ TR.cur.bpm=b; retime(); } }
function stopAll(cut){
  const s=TR.cur; TR.cur=null;
  if(s){ clearInterval(s._iv); cancelAnimationFrame(s._raf);
    if(s.onNote) for(const v of s._vis) if(v.st===1) s.onNote(v.e,false);
    if(s.btn) s.btn.classList.remove('on');
    if(s.onStop) s.onStop(s._ended===true); }
  if(cut!==false&&AU.ctx) newBus();
}
function playSeq(seq){
  stopAll(); const c=actx(); const spb0=seq._spb=spbOf(seq), pre=seq.pre||0;
  const evs=seq.ev.slice().sort((a,b)=>a.t-b.t); seq._t0=c.currentTime+.12+pre*spb0; let idx=0,lp=0;
  for(let i=0;i<pre;i++) drum(i%(seq.beats||4)===0?'C':'c',c.currentTime+.12+i*spb0,.9);
  const vis=seq._vis=[]; TR.cur=seq; if(seq.btn) seq.btn.classList.add('on');
  const sched=()=>{
    if(TR.cur!==seq) return; const hz=c.currentTime+.24, spb=seq._spb, t0=seq._t0; let guard=0;
    while(guard++<800){
      if(idx>=evs.length){ if(seq.loop&&evs.length){ idx=0; lp++; } else break; }
      const e=evs[idx], tt=t0+(lp*seq.len+e.t)*spb; if(tt>hz) break; idx++;
      if(tt<c.currentTime-.15) continue;
      const snd=!seq.gate||seq.gate(e);   /* 音を消していても、鍵盤の動きは見せる */
      if(e.k){ if(snd) drum(e.k,tt,e.v); } else { if(snd) tone(e.m,tt,Math.max(.06,e.d*spb*(seq.leg||1)),e.v==null?.7:e.v,e.i); vis.push({e,on:tt,off:tt+e.d*spb,st:0}); }
    }
    if(!seq.loop&&c.currentTime>t0+seq.len*spb+(seq.tail==null?.35:seq.tail)){ seq._ended=true; stopAll(false); }
  };
  const frame=()=>{
    if(TR.cur!==seq) return; const lat=c.outputLatency>0&&c.outputLatency<.4?c.outputLatency:0, now=c.currentTime-lat, spb=seq._spb, t0=seq._t0;
    if(seq.onNote){
      for(let i=vis.length-1;i>=0;i--){ const v=vis[i]; if(v.st===1&&now>=v.off-.03){ seq.onNote(v.e,false); vis.splice(i,1); } }
      for(const v of vis){ if(v.st===0&&now>=v.on){ v.st=1; seq.onNote(v.e,true); } }
    } else vis.length=0;
    if(seq.onPos){ const b=(now-t0)/spb; if(b>=0) seq.onPos(seq.loop?b%seq.len:Math.min(b,seq.len),b); else if(seq.onPre) seq.onPre(b); }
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

/* 練習中に画面が消えないようにする */
const WAKE={s:null,want:false};
async function wake(on){ WAKE.want=on; try{ if(on&&!WAKE.s&&navigator.wakeLock&&document.visibilityState==='visible'){ WAKE.s=await navigator.wakeLock.request('screen'); WAKE.s.addEventListener('release',()=>{ WAKE.s=null; }); if(!WAKE.want) WAKE.s.release(); }
  else if(!on&&WAKE.s){ await WAKE.s.release(); WAKE.s=null; } }catch(e){} }
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible'){ if(WAKE.want) wake(true); if(AU.ctx&&AU.ctx.state!=='running') AU.ctx.resume(); } else stopAll(); });
