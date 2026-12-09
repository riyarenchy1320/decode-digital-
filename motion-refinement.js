// Scroll-driven transition from the dark introduction to white services.
(()=>{
 const root=document.documentElement,intro=document.querySelector("#services");
 const clamp=n=>Math.max(0,Math.min(1,n)),ease=t=>t*t*(3-2*t);
 function background(){const top=intro.getBoundingClientRect().top,h=innerHeight;const t=ease(clamp((h-top)/(h*1.05)));const rgb=[12,13,12].map(v=>Math.round(v+(255-v)*t));root.style.setProperty('--flow-bg',`rgb(${rgb.join(',')})`);root.style.setProperty('--flow-ink',`rgb(${Math.round(233-216*t)},${Math.round(233-216*t)},${Math.round(228-211*t)})`)}
 let queued=false;addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;background()})}},{passive:true});addEventListener('resize',()=>{background()});background();
})();
