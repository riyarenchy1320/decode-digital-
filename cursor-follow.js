(() => {
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(pointer:fine)');
 if(reduce.matches||!fine.matches)return;

 const cursor=document.createElement('span');
 cursor.id='brand-cursor';
 cursor.setAttribute('aria-hidden','true');
 document.body.append(cursor);

 let x=0,y=0,targetX=0,targetY=0,last=0,raf=0,glowTimer=0,visible=false;
 function render(now){
  const blend=1-Math.exp(-Math.min(now-last,50)/35);
  last=now;
  x+=(targetX-x)*blend;
  y+=(targetY-y)*blend;
  cursor.style.setProperty('--cursor-x',`${x}px`);
  cursor.style.setProperty('--cursor-y',`${y}px`);
  if(Math.abs(targetX-x)+Math.abs(targetY-y)>.2)raf=requestAnimationFrame(render);
  else{raf=0;last=0;}
 }
 function show(e){
  if(e.pointerType==='touch')return;
  targetX=e.clientX;targetY=e.clientY;
  if(!visible){x=targetX;y=targetY;visible=true;document.documentElement.classList.add('has-brand-cursor');cursor.classList.add('is-visible');}
  cursor.classList.toggle('is-hovering',!!e.target.closest?.('a,button,[role="button"],input,select,textarea'));
  cursor.classList.add('is-moving');
  clearTimeout(glowTimer);
  glowTimer=setTimeout(()=>cursor.classList.remove('is-moving'),180);
  if(!raf){last=performance.now();raf=requestAnimationFrame(render);}
 }
 function hide(){
  visible=false;
  clearTimeout(glowTimer);
  cancelAnimationFrame(raf);
  raf=0;last=0;
  cursor.classList.remove('is-visible','is-hovering','is-moving');
  document.documentElement.classList.remove('has-brand-cursor');
 }
 addEventListener('pointermove',show,{passive:true});
 addEventListener('pointerover',e=>{if(!visible)show(e);},{passive:true});
 addEventListener('pointerout',e=>{
  if(!e.relatedTarget)hide();
 });
 addEventListener('blur',hide);
})();
