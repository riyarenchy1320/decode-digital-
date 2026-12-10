/* Original Decode entrance: typing, bracket join, compass and scroll zoom. */
(() => {
 const root=document.documentElement,overlay=document.querySelector('.dd-entrance'),scene=overlay.querySelector('.de-scroll-scene'),canvas=overlay.querySelector('.de-canvas'),cue=overlay.querySelector('.de-cue'),bar=overlay.querySelector('.de-progress');
 const ctx=canvas.getContext('2d'),clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>{n=clamp(n);return n*n*(3-2*n)},out=n=>1-Math.pow(1-clamp(n),4),mix=(a,b,t)=>a+(b-a)*t;
 const lime='#e5ff52',paper='#f8f8f4',ink='#050505';
 const shape=new Path2D('M161.422 0L196.293 34.871L151.827 151.827L34.871 196.294L0 161.422L44.465 44.466Z M77.77 77.771L146.1 50.2L118.146 118.674L50.2 146.1Z');
 let raf=0,start=performance.now(),ready=false,closing=false,stopped=false,w=0,h=0,dpr=1;
 const reset=()=>{if(window.ddStartAtHome)window.scrollTo({top:0,left:0,behavior:'instant'});};
 reset();addEventListener('load',reset,{once:true});
 function finish(){if(stopped)return;stopped=true;cancelAnimationFrame(raf);clearTimeout(window.ddIntroFailsafe);overlay.hidden=true;root.classList.remove('dd-entering','dd-intro-revealing');root.style.removeProperty('--de-hero-scale');root.style.removeProperty('--de-copy-opacity');window.ddIntroFinishedAt=performance.now();reset();}
 function close(){if(closing||stopped)return;closing=true;root.classList.add('dd-intro-revealing');overlay.classList.add('de-closing');setTimeout(finish,320);}
 overlay.querySelector('.de-skip').addEventListener('click',close);
 if(!root.classList.contains('dd-entering')||!ctx){finish();return;}
 // Keep keyboard focus in the temporary intro while the page is hidden.
 overlay.focus({preventScroll:true});overlay.addEventListener('keydown',e=>{if(e.key==='Escape')close();if(e.key==='Tab'){e.preventDefault();overlay.querySelector('.de-skip').focus();}});
 clearTimeout(window.ddIntroFailsafe);window.ddIntroFailsafe=setTimeout(finish,45000);
 function size(){w=overlay.clientWidth;h=overlay.clientHeight;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);queue();}
 function logo(cx,cy,size,angle,alpha=1,half=0){
  ctx.save();ctx.translate(cx,cy);ctx.globalAlpha=alpha;
  if(half){ctx.beginPath();ctx.rect(half<0?-size:-.5,-size, size+.5,size*2);ctx.clip();}
  ctx.rotate(angle*Math.PI/180);ctx.scale(size/196.294,size/196.294);ctx.translate(-98.147,-98.147);ctx.fillStyle=lime;ctx.fill(shape,'evenodd');ctx.restore();
 }
 function typeAt(t,start,text,type,hold,erase){const p=t-start;if(p<0)return '';if(p<type)return text.slice(0,Math.min(text.length,Math.floor(p/type*text.length)+1));if(p<type+hold)return text;if(p<type+hold+erase)return text.slice(0,Math.max(0,text.length-Math.floor((p-type-hold)/erase*text.length)-1));return '';}
 function clear(){ctx.fillStyle=ink;ctx.fillRect(0,0,w,h);}
 function intro(t){
  clear();const cx=w/2,cy=h/2,scale=Math.min(1,Math.max(.65,Math.min(w/1280,h/720))),mark=185*scale;
  let fs=Math.min(32,Math.max(20,w*.025));ctx.font=`400 ${fs}px Arial,Helvetica,sans-serif`;ctx.textBaseline='middle';
  const phases=[[.55,'WEB',.34,.24,.22],[1.38,'SEO',.34,.24,.22],[2.21,'ADS',.34,.24,.22],[3.04,'DECODE DIGITAL',.76,.30,.42]];
  let word='';for(const phase of phases){word=typeAt(t,...phase);if(word)break;}
  const full=ctx.measureText('DECODE DIGITAL').width,short=ctx.measureText('WEB').width;
  const width=mix(short,full,out((t-3.04)/.28)),gap=22*scale,enter=out(t/.58),merge=smooth((t-4.54)/.95);
  const left=mix(-40,cx-width/2-gap,enter),right=mix(w+40,cx+width/2+gap,enter);
  ctx.textAlign='center';ctx.fillStyle=paper;ctx.globalAlpha=1-merge;ctx.fillText('<',mix(left,cx-mark*.36,merge),cy);ctx.fillText('>',mix(right,cx+mark*.36,merge),cy);ctx.globalAlpha=1;
  if(merge>0&&t<5.54){const offset=(1-merge)*Math.max(40,width*.55);logo(cx-offset,cy,mark,-45,merge,-1);logo(cx+offset,cy,mark,-45,merge,1);}
  if(t>=5.54)logo(cx,cy,mark,mix(-45,0,smooth((t-5.54)/.62)));
  if(word){ctx.fillStyle=paper;ctx.fillText(word,cx,cy);if(Math.floor(t*8)%2===0){ctx.fillStyle=lime;ctx.fillRect(cx+ctx.measureText(word).width/2+6,cy-fs*.5,2,fs);}}
  bar.style.transform=`scaleX(${.55*clamp(t/6.24)})`;
 }
 function orbit(p){
  clear();const scale=Math.min(1,Math.max(.65,Math.min(w/1280,h/720))),cx=w/2,cy=h/2;
  const angle=360*smooth(p/.48),zoom=p<.28?1+.06*out(p/.28):1.06+8*Math.pow(clamp((p-.28)/.72),2.15);
  const radius=118*scale*zoom,fade=1-smooth((p-.78)/.22),show=out(p/.12);
  ctx.save();ctx.translate(cx,cy);ctx.rotate(angle*Math.PI/180);ctx.globalAlpha=show*fade;
  ctx.strokeStyle='#c9cbc0';ctx.lineWidth=Math.max(.8,scale*zoom*.7);ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle='#677628';ctx.beginPath();ctx.arc(0,0,radius*.77,0,Math.PI*2);ctx.stroke();
  for(let d=0;d<360;d+=10){const a=d*Math.PI/180,major=d%30===0;ctx.strokeStyle=major?'#c9cbc0':'#54564b';ctx.lineWidth=Math.max(.7,scale*Math.min(zoom,3)*(major?1.5:.7));ctx.beginPath();ctx.moveTo(Math.cos(a)*radius*(major?.89:.94),Math.sin(a)*radius*(major?.89:.94));ctx.lineTo(Math.cos(a)*radius*.985,Math.sin(a)*radius*.985);ctx.stroke();}ctx.restore();
  logo(cx,cy,185*scale*zoom,angle,1-smooth((p-.82)/.18));cue.classList.toggle('de-cue-hidden',p>.02);bar.style.transform=`scaleX(${.55+.45*p})`;if(p>=.995)close();
 }
 function render(now){raf=0;if(stopped||closing)return;const t=(now-start)/1000;
  if(t<6.24){intro(t);raf=requestAnimationFrame(render);return;}
  if(!ready){ready=true;overlay.classList.add('de-ready');cue.classList.add('is-visible');}
  orbit(clamp(overlay.scrollTop/Math.max(1,scene.offsetHeight-h)));
 }
 function queue(){if(!raf&&!stopped&&!closing)raf=requestAnimationFrame(render);}
 overlay.addEventListener('scroll',()=>{if(!ready)overlay.scrollTop=0;queue();},{passive:true});addEventListener('resize',size,{passive:true});size();
})();
