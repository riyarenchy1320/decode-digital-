// One scroll-driven particle field connects all five original service illustrations.
(() => {
 const section=document.querySelector('.dd-services'),stage=section.querySelector('.dd-sticky');
 const panels=[...section.querySelectorAll('.dd-service')],reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const canvas=document.createElement('canvas');canvas.className='dd-pixel-art';canvas.setAttribute('aria-hidden','true');
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const clamp=n=>Math.max(0,Math.min(1,n)),smooth=t=>t*t*(3-2*t),count=2200;
 const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
 let shapes=[],width=0,height=0,queued=false,ready=false;
 function sample(svg){
  const base=svg.getCTM();if(!base)throw new Error('SVG layout not ready');const inverse=base.inverse();
  const paths=[...svg.querySelectorAll('path,rect,circle,ellipse,line,polyline,polygon')].map(el=>{
   try{return {el,length:el.getTotalLength(),matrix:inverse.multiply(el.getCTM())}}catch{return null}
  }).filter(p=>p&&p.length>0);
  const total=paths.reduce((s,p)=>s+p.length,0);if(!total)throw new Error('Empty illustration');
  let path=0,used=0;
  return Array.from({length:count},(_,i)=>{
   const distance=total*(i+.5)/count;
   while(path<paths.length-1&&distance>used+paths[path].length){used+=paths[path].length;path++;}
   const current=paths[path],point=current.el.getPointAtLength(distance-used),p=new DOMPoint(point.x,point.y).matrixTransform(current.matrix);
   return [p.x,p.y];
  }).sort((a,b)=>Math.atan2(a[1]-240,a[0]-280)-Math.atan2(b[1]-240,b[0]-280));
 }
 function position(){
  const active=panels.find(p=>p.classList.contains('is-current'))||panels[0];
  const r=active.querySelector('.dd-art svg').getBoundingClientRect(),s=stage.getBoundingClientRect();
  width=r.width;height=r.height;if(!width||!height)return;
  Object.assign(canvas.style,{left:`${r.left-s.left}px`,top:`${r.top-s.top}px`,width:`${width}px`,height:`${height}px`});
  const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
 }
 function render(){
  queued=false;if(!ready||reduce.matches)return;
  const bounds=section.getBoundingClientRect();if(bounds.top>innerHeight||bounds.bottom<0)return;
  position();ctx.clearRect(0,0,width,height);
  const progress=clamp(-section.getBoundingClientRect().top/Math.max(1,section.offsetHeight-stage.offsetHeight)),x=progress*panels.length;
  let a=Math.min(panels.length-1,Math.floor(x)),b=a,t=0;
  for(let boundary=1;boundary<panels.length;boundary++)if(x>=boundary-.28&&x<=boundary+.28){a=boundary-1;b=boundary;t=clamp((x-boundary+.28)/.56);break;}
  const scale=Math.min(width/560,height/480),ox=(width-560*scale)/2,oy=(height-480*scale)/2;
  for(let i=0;i<count;i++){
   const delay=hash(i+8)*.18,q=smooth(clamp((t-delay)/.82)),burst=Math.sin(q*Math.PI),p=shapes[a][i],next=shapes[b][i];
   const px=p[0]+(next[0]-p[0])*q+(hash(i+29)-.5)*190*burst;
   const py=p[1]+(next[1]-p[1])*q+(hash(i+77)-.5)*190*burst;
   const size=Math.max(.85,scale*(1.45+burst*(1.1+hash(i)*1.8)));
   const r=Math.round(38+burst*115),g=Math.round(38+burst*139),blue=Math.round(38+burst*5);
   ctx.fillStyle=`rgba(${r},${g},${blue},${.78-burst*.15})`;
   ctx.fillRect(ox+px*scale-size/2,oy+py*scale-size/2,size,size);
  }
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(render);}}
 function setup(){
  if(!ready){try{shapes=panels.map(p=>sample(p.querySelector('.dd-art svg')));stage.append(canvas);ready=true;section.classList.add('pixel-ready')}catch{return;}}
  schedule();
 }
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',setup,{passive:true});reduce.addEventListener('change',schedule);
 new MutationObserver(schedule).observe(section,{subtree:true,attributes:true,attributeFilter:['class']});
 document.fonts.ready.then(setup);setup();
})();
