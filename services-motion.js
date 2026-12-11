/* Original local implementation of a scroll-led arc index and pixel morph. */
(() => {
 const section=document.querySelector('.ds-services'),stage=section.querySelector('.ds-stage'),panels=[...section.querySelectorAll('.ds-service')],buttons=[...section.querySelectorAll('[data-service]')];
 const visual=section.querySelector('.ds-visual'),svgs=[...visual.querySelectorAll('svg')],canvas=visual.querySelector('canvas'),ctx=canvas.getContext('2d'),portal=section.querySelector('.ds-white-portal'),ring=section.querySelector('.ds-orbit-ring'),counter=section.querySelector('.ds-count');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>{n=clamp(n);return n*n*(3-2*n)},mix=(a,b,t)=>a+(b-a)*t,hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
 const count=3600;let shapes=[],w=0,h=0,vw=0,vh=0,scale=1,ox=0,oy=0,value=0,raf=0,last=0,active=-1;
 // Preserve every line and detail of the user's original five illustrations.
 function samples(svg){
  const base=svg.getCTM();if(!base)throw Error('SVG layout not ready');const inverse=base.inverse();
  const paths=[...svg.querySelectorAll('path,rect,circle,ellipse,line,polyline,polygon')].map(el=>{try{return {el,length:el.getTotalLength(),matrix:inverse.multiply(el.getCTM())}}catch{return null}}).filter(p=>p&&p.length>0);
  const total=paths.reduce((sum,p)=>sum+p.length,0);let path=0,used=0;
  return Array.from({length:count},(_,i)=>{const distance=total*(i+.5)/count;while(path<paths.length-1&&distance>used+paths[path].length){used+=paths[path].length;path++;}const current=paths[path],point=current.el.getPointAtLength(distance-used),p=new DOMPoint(point.x,point.y).matrixTransform(current.matrix);return [p.x,p.y];}).sort((a,b)=>Math.atan2(a[1]-240,a[0]-280)-Math.atan2(b[1]-240,b[0]-280));
 }
 function draw(u,exit){
  if(!ctx||!shapes.length||reduce.matches)return;ctx.clearRect(0,0,vw,vh);
  const a=Math.floor(u),b=Math.min(4,a+1),t=u-a;
  for(let i=0;i<count;i++){
   const q=ease(clamp((t-hash(i+9)*.12)/.88)),cloud=Math.sin(Math.PI*q),p=shapes[a][i],next=shapes[b][i],angle=hash(i+5)*Math.PI*2+q*1.4;
   const radius=(45+hash(i+33)*175)*cloud;
   const x=mix(p[0],next[0],q)+Math.cos(angle)*radius,y=mix(p[1],next[1],q)+Math.sin(angle)*radius;
   const brightness=Math.round(128+hash(i)*60),alpha=(.88-cloud*.20)*(1-ease(exit/.45));
   ctx.fillStyle=`rgba(${brightness},${brightness+2},${brightness},${alpha})`;const size=Math.max(.8,scale*(1.35+cloud*.75));ctx.fillRect(ox+x*scale,oy+y*scale,size,size);
  }
 }
 function render(p){
  if(reduce.matches){panels.forEach(e=>{e.inert=false;e.removeAttribute('aria-hidden')});return;}
  const raw=Math.max(0,p)/1.1,base=Math.floor(raw),u=Math.min(4,base+ease((raw-base-.45)/.55)),exit=ease((p-5.2)/1),index=Math.round(u),mobile=w<=700;
  if(index!==active){active=index;counter.textContent=`0${index+1} / 05`;panels.forEach((e,i)=>{e.inert=i!==index;e.setAttribute('aria-hidden',String(i!==index))});buttons.forEach((e,i)=>e.setAttribute('aria-current',String(i===index)));}
  panels.forEach((e,i)=>{const distance=i-u,opacity=clamp(1-Math.abs(distance)*1.65)*(1-ease(exit/.3));e.style.visibility=Math.abs(distance)<1.2?'visible':'hidden';e.style.opacity=String(opacity);e.style.transform=`translateY(calc(-50% + ${distance*h*(mobile?.48:.62)}px))`;e.style.filter=`blur(${Math.min(10,Math.abs(distance)*10)}px)`;e.style.pointerEvents=i===index&&exit===0?'auto':'none';});
  const radius=Math.max(h*.65,w*.35),cx=w*.15-radius,cy=h*.54;
  Object.assign(ring.style,{width:`${radius*2}px`,height:`${radius*2}px`,left:`${cx-radius}px`,top:`${cy-radius}px`});
  buttons.forEach((e,i)=>{const a=(i-u)*.38;e.style.left=`${mobile?w*(.1+i*.19):cx+radius*Math.cos(a)}px`;e.style.top=`${mobile?h*.155:cy+radius*Math.sin(a)}px`;e.style.opacity=String((mobile?1:clamp(1-Math.abs(i-u)*.25))*(1-ease(exit/.25)));e.inert=exit>0;});
  section.querySelector('.ds-top').style.opacity=String(1-ease(exit/.3));
  svgs.forEach((e,i)=>e.style.opacity=i===index?'1':'0');draw(u,exit);
  const r=visual.getBoundingClientRect(),sr=stage.getBoundingClientRect(),x=r.left-sr.left+ox+359*scale,y=r.top-sr.top+oy+250*scale;
  const cover=Math.hypot(Math.max(x,w-x),Math.max(y,h-y))+24;
  portal.style.visibility=u>3.75?'visible':'hidden';portal.style.opacity=String(clamp((u-3.75)*4));portal.style.clipPath=`circle(${mix(6,cover,exit)}px at ${x}px ${y}px)`;portal.dataset.x=String(x);portal.dataset.y=String(y);portal.dataset.radius=String(mix(6,cover,exit));document.body.classList.toggle('services-exiting',exit>.04&&section.getBoundingClientRect().bottom>0);
  section.dataset.service=String(index);section.dataset.phase=exit===1?'white':exit>0?'zoom':'services';
 }
 function target(){return Math.max(0,-section.getBoundingClientRect().top)/h;}
 function tick(now){raf=0;const dt=Math.min(.05,(now-(last||now-16))/1000);last=now;const goal=target();value=reduce.matches?goal:mix(value,goal,1-Math.exp(-dt*12));if(Math.abs(goal-value)<.0001)value=goal;render(value);if(value!==goal)raf=requestAnimationFrame(tick);}
 function queue(){if(!raf)raf=requestAnimationFrame(tick);}
 function resize(){w=stage.clientWidth;h=stage.clientHeight;vw=visual.clientWidth;vh=visual.clientHeight;scale=Math.min(vw/560,vh/480);ox=(vw-560*scale)/2;oy=(vh-480*scale)/2;const dpr=Math.min(devicePixelRatio,2);canvas.width=Math.round(vw*dpr);canvas.height=Math.round(vh*dpr);ctx?.setTransform(dpr,0,0,dpr,0,0);value=target();queue();}
 buttons.forEach((button,i)=>button.addEventListener('click',()=>{const top=scrollY+section.getBoundingClientRect().top;window.scrollTo({top:top+(i*1.1+.18)*h,behavior:reduce.matches?'instant':'smooth'});}));
 try{shapes=svgs.map(samples);if(ctx)section.classList.add('ds-pixel-ready');}catch(error){console.warn('Using the service SVG illustrations.',error);}
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',resize,{passive:true});reduce.addEventListener('change',()=>{active=-1;resize()});new ResizeObserver(resize).observe(stage);resize();
})();
