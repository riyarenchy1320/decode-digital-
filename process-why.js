(() => {
 const process=document.querySelector('.dx-process'),ps=process.querySelector('.dx-process-stage');
 const words=process.querySelector('.dx-process-words'),labels=[...words.children],cards=[...process.querySelectorAll('.dx-process-card')];
 const why=document.querySelector('.dx-why'),ws=why.querySelector('.dx-why-stage'),track=why.querySelector('.dx-why-track'),panels=[...track.querySelectorAll('.dx-why-panel')];
 const lines=[...why.querySelectorAll('.dx-line-draw')],reveal=why.querySelector('.dx-why-reveal');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
 let queued=false,travel=0;
 function progress(section,stage){return clamp(-section.getBoundingClientRect().top/Math.max(1,section.offsetHeight-stage.offsetHeight));}
 function render(){
  queued=false;
  if(reduce.matches){cards.forEach(c=>c.inert=false);panels.forEach(p=>p.inert=false);reveal.inert=false;return;}
  const p=progress(process,ps),h=ps.offsetHeight,phase=p*6.12;
  let active=0;
  cards.forEach((card,i)=>{
   const t=phase-i,anchor=parseFloat(getComputedStyle(card).top)||h*.5;
   const middle=-card.offsetHeight*.5;
   let y;
   if(t<.24)y=(h-anchor+30)*(1-smooth(t/.24))+middle*smooth(t/.24);
   else if(t<.67)y=middle;
   else y=middle+(-anchor-card.offsetHeight-30-middle)*smooth((t-.67)/.33);
   const visible=t>=0&&t<1;
   card.style.transform=`translateY(${y}px) rotate(${Math.sin(clamp(t)*Math.PI*2)*(i%2?2:-2)}deg)`;
   card.style.opacity=visible?'1':'0';card.inert=!visible;
   if(visible)active=i;
  });
  labels.forEach((label,i)=>label.classList.toggle('is-active',p<.99&&i===Math.floor(active/2)));
  process.querySelector('.dx-process-count').textContent=`0${Math.min(6,Math.floor(phase)+1)} / 06`;
  const q=progress(why,ws),w=ws.clientWidth;
  // The last full viewport uncovers the stationary text underneath the track.
  // A short ending hold allows the revealed message to settle before normal scroll resumes.
  const x=Math.min(travel,q*(travel+ws.offsetHeight*.3));
  track.style.transform=`translate3d(${-x}px,0,0)`;
  lines.forEach((line,i)=>{const drawn=i===0?clamp(x/(w*.6)):clamp((x/w-i+.8)/.8);line.style.strokeDashoffset=String(1-drawn);});
  why.querySelector('.dx-why-progress i').style.transform=`scaleX(${clamp(x/travel)})`;
  panels.forEach((panel,i)=>panel.inert=(i+1)*w<=x||i*w>=x+w);
  const uncover=clamp((x-(panels.length-1)*w)/w);
  reveal.inert=uncover<.9;
  why.querySelector('.dx-why-count').textContent=uncover>.99?'WHAT’S NEXT':x<w*.55?'SCROLL TO DISCOVER':`0${Math.min(5,Math.max(1,Math.floor(x/w)))} / 05`;
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(render);}}
 function measure(){
  const w=ws.clientWidth;why.style.setProperty('--dx-panel-width',`${w}px`);
  travel=w*panels.length;
  if(!reduce.matches)why.style.height=`${travel+ws.offsetHeight*1.3}px`;else why.style.removeProperty('height');
  schedule();
 }
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',measure,{passive:true});reduce.addEventListener('change',measure);document.fonts.ready.then(measure);measure();
})();
