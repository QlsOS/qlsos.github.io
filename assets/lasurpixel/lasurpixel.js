/*! LasurPixel 3.0 — theme, adaptive quality (FPS tiers), inertial scroll, spotlight, starfield, scroll depth. No dependencies. */
(()=>{
const PROTECT=false; // set false to allow selecting and copying text
const R=document.documentElement;let t;try{t=localStorage.getItem('t')}catch(e){}
R.dataset.theme=t||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');
const LP=window.LP={};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,weak=(navigator.hardwareConcurrency||4)<=2||(navigator.deviceMemory||4)<=2,BG={dark:'#03050a',light:'#e9eff8'};

// ---- adaptive quality: measure FPS once per load, then High / Medium / Low ----
// High: everything. Medium: ~45% of the stars, 1x canvas, lighter blur. Low: few static stars, no blur, no spotlight, no inertial scroll, no WebGL (LP.gl = false).
const TIERS=['low','medium','high'];let pref='auto',cache;
try{pref=localStorage.getItem('q')||'auto';cache=localStorage.getItem('qa')}catch(e){}
{const u=/[?&]q=(auto|high|medium|low)\b/.exec(location.search);if(u)pref=u[1]}
if(pref!=='auto'&&TIERS.indexOf(pref)<0)pref='auto';
const CAP=weak?1:2; // weak hardware (<=2 cores or <=2 GB) never gets High
let tier=pref!=='auto'?pref:(TIERS.indexOf(cache)>-1?cache:(weak?'low':'medium'));
if(pref==='auto'&&TIERS.indexOf(tier)>CAP)tier=TIERS[CAP];
const subs=[];
const put=x=>{R.dataset.q=x;R.dataset.gl=x==='high'?'1':'0';LP.tier=x;LP.gl=x==='high'};
put(tier);LP.pref=pref;LP.fps=0;LP.stars=0;LP.tiers=TIERS;
LP.onQuality=f=>{subs.push(f)};
const apply=x=>{if(x===LP.tier)return;put(x);subs.forEach(f=>f(x))};
// one rAF sampler for ms milliseconds -> {fps, p90 frame time}; frames after a pause (hidden tab) are thrown away
const sample=(ms,cb)=>{let prev=0,t0=0,d=[];requestAnimationFrame(function f(now){
 if(prev&&now-prev>250){d=[];t0=0}
 if(prev)d.push(now-prev);prev=now;if(!t0)t0=now;
 if(now-t0<ms){requestAnimationFrame(f);return}
 const a=d.slice(3).sort((x,y)=>x-y);if(a.length<8){cb(null);return}
 cb({fps:1000/(a.reduce((s,x)=>s+x,0)/a.length),p90:a[Math.floor(a.length*.9)]})})};
const rate=r=>r.fps>=52&&r.p90<=28?2:r.fps>=30&&r.p90<=42?1:0;
const keep=x=>{try{localStorage.setItem('qa',x)}catch(e){}};
// two quiet re-checks right after load: if the page still stutters, step down once more
const watch=n=>{if(n>=2||pref!=='auto')return;setTimeout(()=>sample(1500,r=>{const i=TIERS.indexOf(LP.tier);
 if(pref==='auto'&&r&&i>0&&rate(r)<i){keep(TIERS[i-1]);apply(TIERS[i-1])}watch(n+1)}),n?6000:3000)};
const auto=()=>sample(1200,r=>{if(!r)return;LP.fps=Math.round(r.fps);const x=TIERS[Math.min(rate(r),CAP)];keep(x);apply(x);watch(0)});
if(pref==='auto'){const go=()=>setTimeout(auto,600);document.readyState==='complete'?go():addEventListener('load',go,{once:true})}
LP.setQuality=p=>{if(p!=='auto'&&TIERS.indexOf(p)<0)return;pref=p;LP.pref=p;try{localStorage.setItem('q',p)}catch(e){}if(p==='auto')auto();else apply(p)};
// live meter (only runs while somebody listens): cb({fps,p90}) every ~0.5 s, returns stop()
LP.meter=cb=>{let on=1;const go=()=>sample(500,r=>{if(!on)return;if(r){LP.fps=Math.round(r.fps);cb(r)}go()});go();return()=>{on=0}};
// live switches from the gear panel: stars, glow, blur, motion. Stored as the ones that are OFF.
const FX=['stars','aurora','blur','motion'];let off={stars:1,aurora:1};try{const q=localStorage.getItem('lpx');if(q)off=JSON.parse(q)||{}}catch(e){} // calm by default: stars and glow are opt-in in the gear panel
FX.forEach(k=>{R.dataset[k]=off[k]?'0':'1'});
LP.fx=(k,on)=>{off[k]=on?0:1;R.dataset[k]=on?'1':'0';try{localStorage.setItem('lpx',JSON.stringify(off))}catch(e){}subs.forEach(f=>f(LP.tier))};
const mkVeil=bg=>{const v=document.createElement('div');v.id='lp-veil';if(bg)v.style.background=bg;R.appendChild(v);return v};
// arriving after a language switch: start covered, then fade out smoothly
let st=0;try{st=+sessionStorage.getItem('lpv')||0}catch(e){}
if(!reduced&&st&&Date.now()-st<4000){const v=mkVeil();v.style.transition='none';v.style.opacity=1;
 const out=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{try{sessionStorage.removeItem('lpv')}catch(e){}v.style.transition='';v.style.opacity=0;setTimeout(()=>v.remove(),700)}));
 (document.fonts&&document.fonts.ready||Promise.resolve()).then(()=>document.readyState==='complete'?out():addEventListener('load',out,{once:true}));setTimeout(()=>v.remove(),4500)}
// language switch: fade to the page colour, reload, fade back in (compositor-only, cheap on weak PCs)
LP.reload=()=>{if(reduced){location.reload();return}const v=mkVeil();v.style.transition='opacity .22s ease';requestAnimationFrame(()=>{v.style.opacity=1});setTimeout(()=>{try{sessionStorage.setItem('lpv',Date.now())}catch(e){}location.reload()},240)};
// theme switch: View Transitions cross-fade where available, otherwise a light fade through the new colour
LP.theme=n=>{const apply=()=>{R.dataset.theme=n;try{localStorage.setItem('t',n)}catch(e){}};
 if(reduced||LP.tier==='low'){apply();return}
 if(document.startViewTransition&&LP.tier==='high'){document.startViewTransition(apply);return}
 const v=mkVeil(BG[n]);v.style.transition='opacity .16s ease';requestAnimationFrame(()=>{v.style.opacity=1;setTimeout(()=>{apply();requestAnimationFrame(()=>{v.style.transition='opacity .45s ease';v.style.opacity=0;setTimeout(()=>v.remove(),520)})},170)})};
document.addEventListener('DOMContentLoaded',()=>{
 const bg=document.querySelector('.bg');const tb=document.getElementById('theme');
 if(tb){let rot=0,busy=0;tb.onclick=()=>{if(busy)return;busy=1;setTimeout(()=>busy=0,650);LP.theme(R.dataset.theme==='light'?'dark':'light');rot+=180;tb.style.rotate=rot+'deg'}}
 // the logo always takes you to the very top (also on the landing page itself)
 {const br=document.querySelector('.brand');if(br)br.addEventListener('click',e=>{const h=br.getAttribute('href')||'';if(/^(#top|(\.\.\/|\.\/)?index\.html#top)$/.test(h)&&(h==='#top'||/index\.html/.test(location.pathname)||location.pathname.endsWith('/'))&&document.getElementById('top')){e.preventDefault();scrollTo({top:0,behavior:LP.tier==='low'?'auto':'smooth'});try{history.replaceState(null,'',location.pathname+location.search)}catch(x){}}})}
 // gear: settings panel with live switches
 {const tl=document.querySelector('.tl');if(tl){
  const ru=(window.QLS_LANG||((()=>{try{return localStorage.getItem('l')}catch(e){}})()||navigator.language||'')).slice(0,2)==='ru',T=(a,b)=>ru?b:a;
  const gb=document.createElement('button');gb.id='gear';gb.className='lp-ib';gb.setAttribute('aria-label',T('Settings','Настройки'));gb.setAttribute('aria-expanded','false');gb.setAttribute('aria-controls','lp-set');
  gb.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
  tl.insertBefore(gb,document.getElementById('theme')||null);
  {const tb=document.getElementById('theme');if(tb)tb.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>'}
  const P=document.createElement('div');P.id='lp-set';P.className='lp-set';P.setAttribute('role','dialog');P.setAttribute('aria-label',T('Settings','Настройки'));
  const seg=(g,items)=>'<div class="lp-seg" data-g="'+g+'">'+items.map(i=>'<button type="button" data-v="'+i[0]+'">'+i[1]+'</button>').join('')+'</div>';
  const sw=(k,a,b)=>'<div class="lp-tg"><span>'+T(a,b)+'</span><button type="button" class="lp-sw" role="switch" data-k="'+k+'" aria-label="'+T(a,b)+'"><i></i></button></div>';
  P.innerHTML='<div class="lp-row"><b>'+T('Theme','Тема')+'</b>'+seg('theme',[['dark',T('Dark','Тёмная')],['light',T('Light','Светлая')]])+'</div>'+
   '<div class="lp-row"><b>'+T('Language','Язык')+'</b>'+seg('lang',[['en','EN'],['ru','RU']])+'</div>'+
   '<div class="lp-row col"><b>'+T('Quality','Качество')+'<em class="lp-fps"></em></b>'+seg('q',[['auto','Auto'],['high','High'],['medium','Medium'],['low','Low']])+'</div>'+
   '<div class="lp-sep"></div>'+sw('stars','Stars','Звёзды')+sw('aurora','Background glow','Свечение фона')+sw('blur','Blur','Размытие')+sw('motion','Motion and depth','Движение и глубина');
  document.body.appendChild(P);
  const fpsEl=P.querySelector('.lp-fps');let stop=0;
  const sync=()=>{P.querySelectorAll('.lp-seg').forEach(g=>{const cur=g.dataset.g==='theme'?R.dataset.theme:g.dataset.g==='lang'?(ru?'ru':'en'):LP.pref;g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===cur)))});
   P.querySelectorAll('.lp-sw').forEach(b=>b.setAttribute('aria-checked',String(R.dataset[b.dataset.k]!=='0')));
   fpsEl.textContent=' · '+LP.tier+(LP.fps?' · '+LP.fps+' fps':'')};
  const open=o=>{P.classList.toggle('open',o);gb.setAttribute('aria-expanded',String(o));
   if(o){sync();if(LP.meter&&!stop)stop=LP.meter(()=>sync())}else if(stop){stop();stop=0}};
  gb.onclick=e=>{e.stopPropagation();open(!P.classList.contains('open'))};
  document.addEventListener('click',e=>{if(P.classList.contains('open')&&!P.contains(e.target))open(false)});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&P.classList.contains('open')){open(false);gb.focus()}});
  P.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const g=b.closest('.lp-seg');
   if(g){const v=b.dataset.v;if(g.dataset.g==='theme')LP.theme(v);else if(g.dataset.g==='q')LP.setQuality(v);else if(g.dataset.g==='lang'){if(v!==(ru?'ru':'en')){try{localStorage.setItem('l',v)}catch(x){}LP.reload()}}setTimeout(sync,80)}
   else if(b.dataset.k){LP.fx(b.dataset.k,R.dataset[b.dataset.k]==='0');sync()}});
  LP.onQuality(sync);
 }}
 // spotlight follows the pointer
 const sel='.btn,.card,.stat,.step,.rg,.layer,.lp-ib,.oc,.mc,.pdet,.lp-spot';
 document.querySelectorAll(sel).forEach(e=>e.classList.add('lp-spot'));
 addEventListener('pointermove',e=>{if(LP.tier==='low')return;const el=e.target.closest&&e.target.closest(sel);if(!el)return;const r=el.getBoundingClientRect();el.style.setProperty('--mx',e.clientX-r.left+'px');el.style.setProperty('--my',e.clientY-r.top+'px')},{passive:true});
 document.querySelectorAll('.btn,.lp-ib,.chip').forEach(b=>b.addEventListener('pointerup',()=>setTimeout(()=>b.blur(),0)));
 if(PROTECT){R.setAttribute('data-protect','');const ok=t=>t&&t.closest&&t.closest('input,textarea,[contenteditable]');
  ['copy','cut','dragstart','selectstart'].forEach(ev=>document.addEventListener(ev,e=>{if(!ok(e.target))e.preventDefault()}))}
 // LasurSky: stars at different depths, slower than the page, so scrolling feels like falling deeper. Star count, pixel ratio and frame rate follow the quality tier.
 const cv=document.createElement('canvas');cv.id='lp-sky';if(bg)bg.after(cv);else document.body.prepend(cv);
 const g=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)').matches,PR={high:{k:1,dpr:2,step:32},medium:{k:.45,dpr:1,step:50},low:{k:.16,dpr:1,step:0}},pr=()=>PR[LP.tier]||PR.medium;let W,H,S=[],last=0,running=0;
 const fit=()=>{const p=pr(),d=Math.min(devicePixelRatio||1,p.dpr);W=cv.width=innerWidth*d;H=cv.height=innerHeight*d;cv.dpr=d;const n=Math.round(p.k*Math.min(240,innerWidth*innerHeight/9000));LP.stars=n;
  S=Array.from({length:n},()=>{const z=Math.random()**1.6*.9+.1;return{x:Math.random()*W,y:Math.random()*H,z,p:Math.random()*6.28,v:.4+Math.random()*1.2,c:Math.random()<.07?'255,200,130':Math.random()<.18?'140,200,255':Math.random()<.1?'190,160,255':'255,255,255'}})};
 const draw=t=>{if(!g||document.hidden)return;g.clearRect(0,0,W,H);if(R.dataset.stars==='0')return;const d=cv.dpr,sy=scrollY*d;
  for(const s of S){const y=((s.y-sy*s.z*.22)%H+H)%H,a=(.35+.65*(.5+.5*Math.sin(t/1000*s.v+s.p)))*(.25+s.z*.75),r=(.5+s.z*1.3)*d;g.fillStyle='rgba('+s.c+','+a.toFixed(2)+')';g.fillRect(s.x,y,r,r)}};
 const loop=t=>{const st=pr().step;if(!st){running=0;return}if(t-last>st){last=t;draw(t)}requestAnimationFrame(loop)};
 const kick=()=>{if(still||running||!pr().step)return;running=1;requestAnimationFrame(loop)};
 fit();draw(0);kick();addEventListener('resize',()=>{fit();draw(0)});
 LP.onQuality(()=>{fit();draw(0);kick()});
 // scroll depth: far layers lag behind the page, near layers run ahead. transform only, nothing slides in.
 const Z=[...document.querySelectorAll('[data-z],[data-zh]')];
 const depth=()=>{const off=LP.tier==='low'||still||R.dataset.motion==='0',vh=innerHeight,w=[];
  for(const e of Z){if(off){if(e.style.transform)e.style.transform='';continue}
   if(e.dataset.zh!==undefined){const p=Math.min(1,Math.max(0,scrollY/(vh*.9)));w.push([e,'translate3d(0,'+(p*+e.dataset.zh*46).toFixed(1)+'px,0)'+(e.dataset.zs?' scale('+(1+p*+e.dataset.zs).toFixed(3)+')':'')])}
   else{const r=e.parentElement.getBoundingClientRect();if(r.bottom<-240||r.top>vh+240)continue;const p=Math.max(-1,Math.min(1,(r.top+r.height/2-vh/2)/(vh/2+r.height/2)));w.push([e,'translate3d(0,'+(-p*+e.dataset.z*30).toFixed(1)+'px,0)'])}}
  for(const x of w)x[0].style.transform=x[1]};
 // aurora parallax (transform only, clamped so the layer never leaves the screen)
 let pend=0;
 const par=()=>{pend=0;if(bg)bg.style.transform='translate3d(0,'+(-Math.min(scrollY*.05,innerHeight*.28)).toFixed(1)+'px,0)';depth();if(!pr().step)draw(0)};
 addEventListener('scroll',()=>{if(!pend){pend=1;requestAnimationFrame(par)}},{passive:true});par();LP.onQuality(par);addEventListener('resize',()=>{if(!pend){pend=1;requestAnimationFrame(par)}});
});
// inertial scroll for mouse wheels
if(matchMedia('(prefers-reduced-motion: reduce)').matches||matchMedia('(pointer: coarse)').matches)return;
R.classList.add('lp-smooth');
let tgt=scrollY,cur=scrollY,run=false;
const max=()=>R.scrollHeight-innerHeight;
const tick=()=>{cur+=(tgt-cur)*.12;if(Math.abs(tgt-cur)<.5){cur=tgt;run=false}scrollTo({top:cur,behavior:'instant'});if(run)requestAnimationFrame(tick)};
const go=y=>{tgt=Math.max(0,Math.min(max(),y));if(!run){cur=scrollY;run=true;requestAnimationFrame(tick)}};
LP.scrollTo=go;
addEventListener('wheel',e=>{if(e.ctrlKey||e.defaultPrevented||LP.tier==='low'||R.dataset.motion==='0')return;
 for(let el=e.target;el&&el!==document.body&&el!==R;el=el.parentElement){const s=getComputedStyle(el);
  if(/(auto|scroll)/.test(s.overflowY)&&el.scrollHeight>el.clientHeight+1){const up=e.deltaY<0;if((up&&el.scrollTop>0)||(!up&&el.scrollTop+el.clientHeight<el.scrollHeight-1))return}}
 e.preventDefault();let d=e.deltaY;if(e.deltaMode===1)d*=34;else if(e.deltaMode===2)d*=innerHeight;
 go((run?tgt:scrollY)+d)},{passive:false});
addEventListener('scroll',()=>{if(!run){cur=tgt=scrollY}},{passive:true});
addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey)return;
 let el;try{el=document.querySelector(a.hash)}catch(x){}if(!el)return;e.preventDefault();
 go(el.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(el).scrollMarginTop)||0));history.replaceState(null,'',a.hash)});
})();
