/*! LasurPixel showcase: reads the live tokens from CSS, runs the FPS meter, switches quality tiers. No dependencies. */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const LP=window.LP||{};
const hex=c=>{const m=(c.match(/[\d.]+/g)||[]).map(Number);if(m.length<3||/color\(/.test(c))return c;const h=n=>Math.round(n).toString(16).padStart(2,'0');return '#'+h(m[0])+h(m[1])+h(m[2])+(m.length>3&&m[3]<1?h(m[3]*255):'')};
// ---- quality panel ----
const fps=$('#q-fps'),bar=$('#q-bar'),tier=$('#q-tier'),stars=$('#q-stars'),p90=$('#q-p90'),segs=$$('.seg button');
const paintQ=()=>{if(tier)tier.textContent=LP.tier||'—';if(stars)stars.textContent=LP.stars!=null?LP.stars:'—';segs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.q===LP.pref)))};
segs.forEach(b=>b.addEventListener('click',()=>{LP.setQuality&&LP.setQuality(b.dataset.q);paintQ()}));
if(LP.onQuality)LP.onQuality(()=>setTimeout(paintQ,60));
paintQ();
if(LP.meter&&fps){let stop=LP.meter(r=>{fps.textContent=Math.round(r.fps);p90.textContent=r.p90.toFixed(1);bar.style.setProperty('--s',Math.min(1,r.fps/60));paintQ()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&stop){stop();stop=0}else if(!document.hidden&&!stop){stop=LP.meter(r=>{fps.textContent=Math.round(r.fps);p90.textContent=r.p90.toFixed(1);bar.style.setProperty('--s',Math.min(1,r.fps/60));paintQ()})}})}
// ---- colour tokens, re-read when the theme changes ----
const probe=document.createElement('i');probe.style.cssText='position:absolute;width:0;height:0;visibility:hidden';document.body.appendChild(probe);
const colours=()=>$$('.sw[data-v]').forEach(s=>{probe.style.background='var('+s.dataset.v+')';s.querySelector('span').textContent=hex(getComputedStyle(probe).backgroundColor)});
colours();new MutationObserver(()=>setTimeout(colours,50)).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
// ---- type scale and radii: show what the browser actually computed ----
const sizes=()=>$$('[data-fs]').forEach(e=>{const p=e.querySelector('p'),px=parseFloat(getComputedStyle(p).fontSize);e.querySelector('span').textContent=(Math.round(px*10)/10)+' px'});
sizes();addEventListener('resize',sizes);
$$('[data-r]').forEach(e=>{e.querySelector('span').textContent=getComputedStyle(e).borderTopLeftRadius});
// ---- motion demo: transform and opacity only ----
const mo=$('.mo'),play=$('#mo-play');if(mo&&play)play.addEventListener('click',()=>mo.classList.toggle('go'));
})();
