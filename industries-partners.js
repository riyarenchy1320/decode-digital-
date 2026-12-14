(() => {
 const industry=document.querySelector('.di-section'),stage=industry.querySelector('.di-stage'),panel=industry.querySelector('.di-panel'),inner=industry.querySelector('.di-inner'),windowEl=industry.querySelector('.di-window'),track=industry.querySelector('.di-list');
 const partners=industry.querySelector('.dp-section'),title=partners.querySelector('.dp-title'),grid=partners.querySelector('.dp-grid');
 const sides=[...industry.querySelectorAll('.di-side')],copy=industry.querySelector('.di-copy'),origin=industry.querySelector('.di-origin'),bridge=industry.querySelector('.di-partner-bridge'),from=bridge.querySelector('.di-bridge-from'),to=bridge.querySelector('.di-bridge-to');
 const pause=industry.querySelector('.di-pause'),details=[industry.querySelector('.di-label'),copy,pause].filter(Boolean);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>{n=clamp(n);return n*n*(3-2*n)},mix=(a,b,t)=>a+(b-a)*t;
 let paused=false,visible=false,phase=0,last=0,frame=0,pending=false,w=0,h=0,source={x:0,y:0,font:32},titleFont=100,position=0,previousRender=0;
 function tick(time){frame=0;if(visible&&!paused&&!reduce.matches&&!document.hidden){phase=(phase+Math.min(time-(last||time),50)*.000023)%1;windowEl.style.setProperty('--di-y',`${-phase*track.offsetHeight}px`);frame=requestAnimationFrame(tick);}last=time;}
 function start(){last=0;if(!frame)frame=requestAnimationFrame(tick);}
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)start();}).observe(industry);
 if(pause)pause.addEventListener('click',()=>{paused=!paused;pause.setAttribute('aria-pressed',String(paused));pause.innerHTML=paused?'Resume motion <span aria-hidden="true">▷</span>':'Pause motion <span aria-hidden="true">Ⅱ</span>';start();});
 windowEl.addEventListener('pointermove',e=>{const r=windowEl.getBoundingClientRect();windowEl.style.setProperty('--reveal-x',`${e.clientX-r.left}px`);windowEl.style.setProperty('--reveal-y',`${e.clientY-r.top}px`);windowEl.style.setProperty('--reveal-alpha','1');});
 windowEl.addEventListener('pointerleave',()=>windowEl.style.setProperty('--reveal-alpha','0'));
 function render(time=performance.now()){
  pending=false;if(reduce.matches){industry.classList.add('di-static');partners.inert=false;grid.inert=false;return;}industry.classList.remove('di-static');
  const target=Math.max(0,-industry.getBoundingClientRect().top)/h,dt=Math.min((time-(previousRender||time-16))/1000,.05);previousRender=time;position=mix(position,target,1-Math.exp(-dt*10));if(Math.abs(position-target)<.0001)position=target;const p=position;
  // A small window opens, pauses for the side copy, then fills the viewport.
  const first=smooth((p-.08)/.58),expand=smooth((p-.85)/1.15),grow=mix(.30*first,1,expand),handoff=smooth((p-2.55)/1.1),after=clamp((p-3.65)/1.35),mobile=w<=700;
  const bw=mix(mobile?38:48,w,grow),bh=mix(mobile?38:48,h,grow);
  panel.style.width=`${bw}px`;panel.style.height=`${bh}px`;panel.style.left=`${(w-bw)/2}px`;panel.style.top=`${(h-bh)/2-h*handoff}px`;
  inner.style.width=`${bw}px`;inner.style.height=`${bh}px`;
  const settle=smooth((grow-.7)/.3),show=smooth((grow-.82)/.18),font=mix(13,mobile?Math.min(58,w*.087):Math.min(76,Math.max(46,w*.051)),grow);
  const listTop=mobile?Math.max(20,156/h*100):0;
  windowEl.style.left=`${(mobile?7:50)*settle}%`;windowEl.style.top=`${listTop*settle}%`;windowEl.style.height=`${mobile?100-(41+listTop)*settle:100}%`;windowEl.style.setProperty('--di-type',`${font}px`);
  details.forEach(e=>{e.style.opacity=String(show);e.style.visibility=show===0?'hidden':'visible';});
  const reveal=smooth((p-.18)/.38),leave=smooth((p-1.03)/.48),sideAlpha=1-leave;sides.forEach((e,i)=>{e.style.opacity=String(sideAlpha);e.style.clipPath=`inset(${(1-reveal)*100}% 0 0 0)`;e.style.transform=`translate(${(i?1:-1)*leave*w*.12}px,calc(-50% + ${(1-reveal)*24}px))`;});
  const overlap=Math.min(mobile?w*.04:90,bw*.1);
  sides[0].style.right=`${(w+bw)/2-overlap}px`;sides[0].style.top=`${h*.42}px`;
  sides[1].style.left=`${(w+bw)/2-overlap}px`;sides[1].style.top=`${h*.58}px`;
  partners.style.transform=`translateY(${h*(1-handoff)}px)`;partners.inert=handoff===0;
  origin.style.opacity=handoff>0?'0':'1';bridge.style.visibility=handoff>0&&handoff<1?'visible':'hidden';
  if(handoff>0&&handoff<1){const t=handoff,one=1-t,y=one*one*source.y+2*one*t*h*.95+t*t*h*.5;bridge.style.left=`${mix(source.x,w*.5,smooth(t))}px`;bridge.style.top=`${y}px`;bridge.style.fontSize=`${mix(source.font,titleFont,smooth(t))}px`;from.style.opacity=String(1-smooth((t-.18)/.18));to.style.opacity=String(smooth((t-.36)/.2));bridge.style.letterSpacing=`${mix(-.045,-.065,smooth(t))}em`;}
  title.style.visibility=handoff>=1?'visible':'hidden';
  const fade=clamp(after/.38),shade=Math.round(17+(249-17)*fade);title.style.color=`rgb(${shade},${shade},${shade})`;
  const rise=smooth((after-.12)/.65);grid.style.transform=`translateY(${(1-rise)*h*.9}px)`;grid.style.opacity=String(clamp(after/.12));grid.inert=after<.12;
  partners.querySelector('.dp-foot').style.opacity=String(smooth((after-.35)/.4));
  if(position!==target)schedule();
 }
 function schedule(){if(!pending){pending=true;requestAnimationFrame(render);}}
 function measure(){w=stage.clientWidth;h=stage.clientHeight||innerHeight;panel.style.width=inner.style.width=`${w}px`;panel.style.height=inner.style.height=`${h}px`;panel.style.left='0px';panel.style.top='0px';const r=origin.getBoundingClientRect(),sr=stage.getBoundingClientRect();source={x:r.left-sr.left+r.width/2,y:r.top-sr.top+r.height/2,font:parseFloat(getComputedStyle(origin).fontSize)};titleFont=parseFloat(getComputedStyle(title).fontSize);position=Math.max(0,-industry.getBoundingClientRect().top)/h;render();}
 new ResizeObserver(measure).observe(stage);addEventListener('scroll',schedule,{passive:true});addEventListener('resize',measure,{passive:true});document.addEventListener('visibilitychange',start);reduce.addEventListener('change',()=>{measure();start();});document.fonts.ready.then(measure);measure();
})();
