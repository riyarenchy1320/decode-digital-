(() => {
 const process=document.querySelector('.dx-process'),ps=process.querySelector('.dx-process-stage');
 const words=process.querySelector('.dx-process-words'),labels=[...words.children],cards=[...process.querySelectorAll('.dx-process-card')];
 const why=document.querySelector('.dx-why'),ws=why.querySelector('.dx-why-stage'),track=why.querySelector('.dx-why-track'),panels=[...track.querySelectorAll('.dx-why-panel')];
 const digital=why.querySelector('.dx-why-intro h3 mark');
 const line=why.querySelector('.dx-line-draw'),reveal=why.querySelector('.dx-why-reveal'),whyChrome=[...ws.querySelectorAll('.dx-section-top,.dx-section-bottom')];
 const chrome=[...ps.children].filter(e=>e.classList.contains('dx-section-top')||e.classList.contains('dx-section-bottom'));
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
 let queued=false,travel=0,run=0,lineLengths=[],totalLength=1;
 function render(){
  queued=false;
  if(reduce.matches){digital.style.removeProperty('--underline');document.body.classList.remove('why-white-header','why-footer-active');ws.style.visibility='visible';cards.forEach(c=>c.inert=false);panels.forEach(p=>p.inert=false);reveal.inert=false;return;}
  const distance=Math.max(0,-process.getBoundingClientRect().top),h=ps.offsetHeight,p=clamp(distance/run),phase=p*6;
  let active=0;
  cards.forEach((card,i)=>{
   const t=phase-i,anchor=parseFloat(getComputedStyle(card).top)||h*.5,middle=-card.offsetHeight*.5;
   let y;
   if(t<.24)y=(h-anchor+30)*(1-smooth(t/.24))+middle*smooth(t/.24);
   else if(t<.67)y=middle;
   else y=middle+(-anchor-card.offsetHeight-30-middle)*smooth((t-.67)/.33);
   const visible=t>=0&&t<1;
   card.style.transform=`translateY(${y}px) rotate(${Math.sin(clamp(t)*Math.PI*2)*(i%2?2:-2)}deg)`;
   card.style.opacity=visible?'1':'0';card.inert=!visible;if(visible)active=i;
  });
  labels.forEach((label,i)=>label.classList.toggle('is-active',p<1&&i===Math.floor(active/2)));
  process.querySelector('.dx-process-count').textContent=`0${Math.min(6,Math.floor(phase)+1)} / 06`;
  const w=ws.clientWidth,x=Math.min(travel,Math.max(0,distance-run)-w),started=distance>=run;
  const whyHeaderWhite=started&&process.getBoundingClientRect().bottom>0;
  ws.style.visibility=started?'visible':'hidden';why.style.pointerEvents=started?'auto':'none';
  track.style.transform=`translate3d(${-x}px,0,0)`;
  // Draw the accent as the opening panel slides into place.
  const underline=smooth(clamp((x/w+.55)/.5));
  digital.style.setProperty('--underline',underline*100+'%');
  const step=clamp((x/w+.85)/panels.length)*panels.length,index=Math.min(lineLengths.length-1,Math.floor(step));
  const drawn=lineLengths.slice(0,index).reduce((a,b)=>a+b,0)+(lineLengths[index]||0)*Math.min(1,step-index);
  line.style.strokeDashoffset=String(1-clamp(drawn/totalLength));
  const recession=smooth((x+w)/w);
  words.style.transform=`scale(${1-recession*.25})`;words.style.opacity=String(1-recession);
  chrome.forEach(e=>e.style.visibility=started?'hidden':'visible');
  reveal.style.visibility=x>=0?'visible':'hidden';
  why.querySelector('.dx-why-progress i').style.transform=`scaleX(${clamp(x/travel)})`;
  panels.forEach((panel,i)=>panel.inert=!started||(i+1)*w<=x||i*w>=x+w);
  const uncover=clamp((x-(panels.length-1)*w)/w);
  document.body.classList.toggle('why-white-header',whyHeaderWhite&&uncover<=.05);
  document.body.classList.toggle('why-footer-active',whyHeaderWhite&&uncover>.05);
  reveal.inert=uncover<.9;
  whyChrome.forEach(e=>e.style.visibility=started&&uncover<=.05?'visible':'hidden');
  why.querySelector('.dx-why-count').textContent=uncover>.99?'WHAT’S NEXT':x<w*.55?'SCROLL TO DISCOVER':`0${Math.min(5,Math.max(1,Math.floor(x/w+.45)))} / 05`;
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(render);}}
 function measure(){
  lineLengths=[...why.querySelectorAll('.dx-line-measure')].map(p=>p.getTotalLength());totalLength=lineLengths.reduce((a,b)=>a+b,0)||1;
  const w=ps.clientWidth,h=ps.offsetHeight;why.style.setProperty('--dx-panel-width',`${w}px`);travel=w*panels.length;run=h*5.5;
  if(!reduce.matches)process.style.height=`${run+travel+w+h*1.3}px`;else process.style.removeProperty('height');
  schedule();
 }
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',measure,{passive:true});reduce.addEventListener('change',measure);document.fonts.ready.then(measure);measure();
})();
