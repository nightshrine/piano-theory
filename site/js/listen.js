'use strict';
/* ================= マイクで手元のピアノを聞く =================
   音は端末の中だけで調べて、録音も送信もしない。
   単音 … 波形の自己相関（MPM 法）で高さを出す
   和音 … 周波数のピークから倍音ぶんを引き、鳴っている音の名前（12 種類）の強さにして、期待するコードと比べる */
const MIC={stream:null,ctx:null,src:null,anT:null,anF:null,timer:0,cb:null,FFT:16384,N:4096};
const micOK=()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);

function pitchOf(x,sr){
  const N=x.length, W=N>>1, maxLag=Math.min(W,Math.floor(sr/50)), minLag=Math.floor(sr/1900); let e=0; for(let i=0;i<N;i++) e+=x[i]*x[i];
  const rms=Math.sqrt(e/N); if(rms<.004) return {rms,m:null};
  /* 前半の波形と、lag だけずらした波形がどれだけ似ているか（−1〜1） */
  const nd=new Float32Array(maxLag+2); let a=0; for(let i=0;i<W;i++) a+=x[i]*x[i];
  for(let lag=0,b=a;lag<=maxLag;lag++){ let ac=0; for(let i=0;i<W;i++) ac+=x[i]*x[i+lag]; nd[lag]=2*ac/(a+b||1); b+=x[W+lag]*x[W+lag]-x[lag]*x[lag]; }
  const pk=[]; let pos=false, best=-1; for(let i=1;i<maxLag;i++){ if(nd[i]<=0){ if(best>0) pk.push(best); best=-1; pos=true; continue; } if(!pos) continue; if(i>=minLag&&nd[i]>nd[i-1]&&nd[i]>=nd[i+1]&&(best<0||nd[i]>nd[best])) best=i; } if(best>0) pk.push(best);
  if(!pk.length) return {rms,m:null}; const mx=Math.max.apply(null,pk.map(i=>nd[i])); if(mx<.72) return {rms,m:null,c:mx};
  const p=pk.find(i=>nd[i]>=mx*.88), y0=nd[p-1],y1=nd[p],y2=nd[p+1], d=(y0-y2)/(2*(y0-2*y1+y2)||1), f=sr/(p+d);
  return {rms,c:mx,f,m:69+12*Math.log2(f/440)};
}
/* mag: 振幅の列（FFT の半分）。返り値 = 12 音の強さ（最大 1）と、音ごとの強さ */
function chromaOf(mag,sr,fft){
  const hz=sr/fft, lo=Math.floor(60/hz), hi=Math.min(mag.length-2,Math.ceil(2300/hz)); let mx=0; for(let i=lo;i<hi;i++) if(mag[i]>mx) mx=mag[i];
  const sal=new Float32Array(110); if(mx<=0) return {ch:new Float32Array(12),sal};
  for(let i=lo;i<hi;i++){ const v=mag[i]; if(v<mx*.012||v<mag[i-1]||v<mag[i+1]) continue; const a=Math.log(mag[i-1]+1e-12),b=Math.log(v+1e-12),c=Math.log(mag[i+1]+1e-12), d=(a-c)/(2*(a-2*b+c)||1);
    const m=69+12*Math.log2((i+clamp(d,-.5,.5))*hz/440), n=Math.round(m); if(n<30||n>106||Math.abs(m-n)>.42) continue; const s=Math.pow(v/mx,.6); if(s>sal[n]) sal[n]=s; }
  /* 低い音から順に、その音の倍音として説明できるぶんを上の音から引く */
  const H=[[12,.55],[19,.46],[24,.36],[28,.32],[31,.27],[34,.21],[36,.18],[38,.15]], raw=sal.slice();
  for(let n=30;n<98;n++){ const s=sal[n]; if(s<.05) continue; for(const [k,w] of H) if(n+k<110) sal[n+k]=Math.max(0,sal[n+k]-s*w); }
  const ch=new Float32Array(12); for(let n=36;n<97;n++) ch[n%12]+=sal[n]; let c=0; for(let i=0;i<12;i++) c=Math.max(c,ch[i]); if(c>0) for(let i=0;i<12;i++) ch[i]/=c; return {ch,sal,raw};
}
/* 期待するコードに聞こえるか。pcs = コードの音。足りない音・余計な音の両方を見る */
function chordFit(ch,pcs){ let tot=0,inn=0,min=1; for(let i=0;i<12;i++){ tot+=ch[i]; if(pcs.includes(i)){ inn+=ch[i]; min=Math.min(min,ch[i]); } }
  return {ok:min>.12&&inn/(tot||1)>.63,min,ratio:inn/(tot||1)}; }
function heardPcs(ch){ const r=[]; for(let i=0;i<12;i++) if(ch[i]>.3) r.push([ch[i],i]); return r.sort((a,b)=>b[0]-a[0]).slice(0,5).map(x=>x[1]).sort((a,b)=>a-b); }

async function micStart(cb){
  micStop(); stopAll(); const c=actx(); audioSession('play-and-record');
  const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}});
  MIC.stream=st; MIC.cb=cb; MIC.src=c.createMediaStreamSource(st);
  MIC.anT=c.createAnalyser(); MIC.anT.fftSize=MIC.N; MIC.anF=c.createAnalyser(); MIC.anF.fftSize=MIC.FFT; MIC.anF.smoothingTimeConstant=0; MIC.anF.minDecibels=-120;
  MIC.src.connect(MIC.anT); MIC.src.connect(MIC.anF); const tb=new Float32Array(MIC.N), fb=new Float32Array(MIC.anF.frequencyBinCount), mg=new Float32Array(fb.length);
  if(c.state!=='running') await c.resume();
  MIC.timer=setInterval(()=>{ if(!MIC.cb) return; MIC.anT.getFloatTimeDomainData(tb); const p=pitchOf(tb,c.sampleRate); let ch=null; if(p.rms>=.004){ MIC.anF.getFloatFrequencyData(fb); for(let i=0;i<fb.length;i++) mg[i]=fb[i]<-115?0:Math.pow(10,fb[i]/20); ch=chromaOf(mg,c.sampleRate,MIC.FFT).ch; } MIC.cb({rms:p.rms,m:p.m,ch}); },70);
}
function micStop(){ clearInterval(MIC.timer); MIC.cb=null; if(MIC.src){ try{ MIC.src.disconnect(); }catch(e){} MIC.src=null; } if(MIC.stream){ MIC.stream.getTracks().forEach(t=>t.stop()); MIC.stream=null; audioSession('playback'); } }

/* 期待する音が続けて聞こえたら ok() を呼ぶ係。want = {pcs:[…]}（和音）か {pc:0}（単音） */
function matcher(ok,show){ let want=null, n=0, hold=0; const api={
    set(w){ want=w; n=0; hold=3; },
    feed(f){ if(show) show(f); if(!want) return; if(hold>0){ hold--; return; } let good=false;
      if(want.pcs&&f.ch) good=chordFit(f.ch,want.pcs).ok; else if(want.pc!=null&&f.m!=null) good=mod(Math.round(f.m),12)===want.pc&&Math.abs(f.m-Math.round(f.m))<.4;
      n=good?n+1:Math.max(0,n-1); if(n>=3){ const w=want; want=null; n=0; ok(w); } } }; return api; }
