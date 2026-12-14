/* Original local implementation of a scroll-led arc index and pixel morph. */
(() => {
 const section=document.querySelector('.ds-services'),stage=section.querySelector('.ds-stage'),panels=[...section.querySelectorAll('.ds-service')],buttons=[...section.querySelectorAll('[data-service]')];
 const visual=section.querySelector('.ds-visual'),svgs=[...visual.querySelectorAll('svg')],canvas=visual.querySelector('canvas'),ctx=canvas.getContext('2d'),ring=section.querySelector('.ds-orbit-ring'),counter=section.querySelector('.ds-count'),exitHeading=panels[4].querySelector('h3');
 const portfolio=document.querySelector('#portfolio'),portfolioStage=portfolio.querySelector('.pf-stage'),main=document.querySelector('main');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>{n=clamp(n);return n*n*(3-2*n)},mix=(a,b,t)=>a+(b-a)*t,hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
 const count=3600;let shapes=[],w=0,h=0,vw=0,vh=0,scale=1,ox=0,oy=0,value=0,raf=0,last=0,active=-1,headingZoom=null;
 function resetHeadingZoom(){['position','left','top','width','font-size','transform','background-color'].forEach(property=>exitHeading.style.removeProperty(property));headingZoom=null;}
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
   const brightness=Math.round(128+hash(i)*60),alpha=(.88-cloud*.20)*(1-ease((exit-.88)/.12));
   ctx.fillStyle=`rgba(${brightness},${brightness+2},${brightness},${alpha})`;const size=Math.max(.8,scale*(1.35+cloud*.75));ctx.fillRect(ox+x*scale,oy+y*scale,size,size);
  }
 }
 function render(p){
  if(reduce.matches)document.body.classList.remove('services-white');
  if(reduce.matches){resetHeadingZoom();visual.style.opacity='';section.classList.remove('ds-portfolio-handoff');panels.forEach(e=>{e.inert=false;e.removeAttribute('aria-hidden')});return;}
  const raw=Math.max(0,p)/1.1,base=Math.floor(raw),u=Math.min(4,base+ease((raw-base-.45)/.55)),exit=ease((p-5.6)/.7),index=Math.round(u),mobile=w<=700;
  if(index!==active){active=index;counter.textContent=`0${index+1} / 05`;panels.forEach((e,i)=>{e.inert=i!==index;e.setAttribute('aria-hidden',String(i!==index))});buttons.forEach((e,i)=>e.setAttribute('aria-current',String(i===index)));}
  panels.forEach((e,i)=>{const distance=i-u,opacity=clamp(1-Math.abs(distance)*1.65)*(i===4?1:1-ease(exit/.3));e.style.visibility=Math.abs(distance)<1.2?'visible':'hidden';e.style.opacity=String(opacity);e.style.transform=`translateY(calc(-50% + ${distance*h*(mobile?.48:.62)}px))`;e.style.filter=`blur(${Math.min(10,Math.abs(distance)*10)}px)`;e.style.pointerEvents=i===index&&exit===0?'auto':'none';});
  const radius=Math.max(h*.65,w*.35),cx=w*.15-radius,cy=h*.54;
  Object.assign(ring.style,{width:`${radius*2}px`,height:`${radius*2}px`,left:`${cx-radius}px`,top:`${cy-radius}px`});
  buttons.forEach((e,i)=>{const a=(i-u)*.38;e.style.left=`${mobile?w*(.1+i*.19):cx+radius*Math.cos(a)}px`;e.style.top=`${mobile?h*.155:cy+radius*Math.sin(a)}px`;e.style.opacity=String((mobile?1:clamp(1-Math.abs(i-u)*.25))*(1-ease(exit/.25)));e.inert=exit>0;});
  section.querySelector('.ds-top').style.opacity=String(1-ease(exit/.3));
  svgs.forEach((e,i)=>e.style.opacity=i===index?'1':'0');draw(u,exit);
  visual.style.opacity=String(1-ease(exit/.16));
  const white=ease((exit-.72)/.28);
  document.body.classList.toggle('services-white',white>.05&&section.getBoundingClientRect().bottom>0);
  if(exit===0){resetHeadingZoom();}else{
   if(!headingZoom){
    const rect=exitHeading.getBoundingClientRect(),stageRect=stage.getBoundingClientRect(),centerX=rect.left+rect.width/2-stageRect.left,centerY=rect.top+rect.height/2-stageRect.top;
    headingZoom={left:exitHeading.offsetLeft,top:exitHeading.offsetTop,width:exitHeading.offsetWidth,height:exitHeading.offsetHeight,fontSize:parseFloat(getComputedStyle(exitHeading).fontSize),centerX,centerY};
    headingZoom.coverScale=Math.max(centerX/(headingZoom.width/2),(w-centerX)/(headingZoom.width/2),centerY/(headingZoom.height/2),(h-centerY)/(headingZoom.height/2))*1.03;
   }
   const zoom=1+ease(exit)*(headingZoom.coverScale-1);
   if(mobile){
    // Keep the heading in flow: its original line breaks and anchor must not move.
    exitHeading.style.transform=`scale(${zoom})`;
   }else{
   exitHeading.style.position='absolute';
   exitHeading.style.left=`${headingZoom.left-(zoom-1)*headingZoom.width/2}px`;
   exitHeading.style.top=`${headingZoom.top-(zoom-1)*headingZoom.height/2}px`;
   exitHeading.style.width=`${headingZoom.width*zoom}px`;
   exitHeading.style.fontSize=`${headingZoom.fontSize*zoom}px`;
   }
   exitHeading.style.backgroundColor=`rgba(255,255,255,${white})`;
  }
  panels[4].querySelectorAll(':scope > *:not(h3)').forEach(e=>e.style.opacity=String(1-ease(exit/.22)));
  const portfolioTop=portfolio.getBoundingClientRect().top,handoff=exit>.97,showPortfolio=handoff&&portfolioTop>0;
  section.classList.toggle('ds-portfolio-handoff',handoff);
  if(showPortfolio){
   const reveal=ease((exit-.97)/.03);
   Object.assign(portfolioStage.style,{position:'fixed',top:'0',left:'50%',width:'100vw',height:'100svh',transform:'translateX(-50%)',zIndex:'6',opacity:String(reveal),pointerEvents:reveal>.95?'auto':'none'});
   main.style.overflow='visible';
  }else{
   ['position','top','left','width','height','transform','z-index','opacity','pointer-events'].forEach(property=>portfolioStage.style.removeProperty(property));
   main.style.removeProperty('overflow');
  }
  document.body.classList.toggle('services-exiting',exit>.04&&section.getBoundingClientRect().bottom>0);
  section.dataset.service=String(index);section.dataset.phase=exit>.999?'portfolio':exit>0?'zoom':'services';
 }
 function target(){const travel=section.offsetHeight-stage.clientHeight;return travel>0?Math.max(0,-section.getBoundingClientRect().top)/travel*6.3:0;}
 function tick(now){raf=0;const dt=Math.min(.05,(now-(last||now-16))/1000);last=now;const goal=target();value=reduce.matches?goal:mix(value,goal,1-Math.exp(-dt*12));if(Math.abs(goal-value)<.0001)value=goal;render(value);if(value!==goal)raf=requestAnimationFrame(tick);}
 function queue(){if(!raf)raf=requestAnimationFrame(tick);}
 function resize(){resetHeadingZoom();w=stage.clientWidth;h=stage.clientHeight;vw=visual.clientWidth;vh=visual.clientHeight;scale=Math.min(vw/560,vh/480);ox=(vw-560*scale)/2;oy=(vh-480*scale)/2;const dpr=Math.min(devicePixelRatio,2);canvas.width=Math.round(vw*dpr);canvas.height=Math.round(vh*dpr);ctx?.setTransform(dpr,0,0,dpr,0,0);value=target();queue();}
 buttons.forEach((button,i)=>button.addEventListener('click',()=>{const top=scrollY+section.getBoundingClientRect().top;window.scrollTo({top:top+(i*1.1+.18)*h,behavior:reduce.matches?'instant':'smooth'});}));
 try{shapes=svgs.map(samples);if(ctx)section.classList.add('ds-pixel-ready');}catch(error){console.warn('Using the service SVG illustrations.',error);}
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',resize,{passive:true});reduce.addEventListener('change',()=>{active=-1;resize()});new ResizeObserver(resize).observe(stage);resize();
})();
