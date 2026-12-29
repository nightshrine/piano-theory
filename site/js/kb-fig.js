'use strict';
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

