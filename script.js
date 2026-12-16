const object=document.querySelector('#object'),sculpture=document.querySelector('.sculpture');
// Thirty-two radial shards cover the supplied ring without empty grid cells.
const shardCount=32;
for(let j=0;j<shardCount;j++){
 const start=j/shardCount*Math.PI*2,end=(j+1)/shardCount*Math.PI*2;
 const clip=`polygon(50% 50%,${50+150*Math.cos(start)}% ${50+150*Math.sin(start)}%,${50+150*Math.cos(end)}% ${50+150*Math.sin(end)}%)`;
 const piece=document.createElement('div');piece.className='piece';piece.dataset.angle=String((start+end)/2);
 for(let i=0;i<8;i++){const layer=document.createElement('div');layer.className='layer';layer.style.clipPath=clip;layer.style.transform=`translateZ(${i*5.8-20}px)`;piece.append(layer)}object.append(piece)
}
const pieces=[...object.children],marquee=document.querySelector('#capabilities');
const solid=document.createElement('div');solid.className='piece solid';
for(let i=0;i<18;i++){const layer=document.createElement('div');layer.className='layer';layer.style.transform=`translateZ(${i*2.4-20}px)`;solid.append(layer)}object.append(solid);

const menu=document.querySelector('#menu'),toggle=document.querySelector('#menu-toggle'),closeButton=document.querySelector('#menu-close'),servicesToggle=document.querySelector('#menu-services-toggle'),servicesList=document.querySelector('#menu-services-list');
function closeMenu(){menu.hidden=true;toggle.setAttribute('aria-expanded','false');servicesToggle.setAttribute('aria-expanded','false');servicesList.hidden=true;document.body.classList.remove('menu-open')}
toggle.addEventListener('click',()=>{if(menu.hidden){menu.hidden=false;toggle.setAttribute('aria-expanded','true');document.body.classList.add('menu-open');closeButton.focus()}else closeMenu()});
closeButton.addEventListener('click',()=>{closeMenu();toggle.focus()});
servicesToggle.addEventListener('click',()=>{const open=servicesToggle.getAttribute('aria-expanded')==='true';servicesToggle.setAttribute('aria-expanded',String(!open));servicesList.hidden=open});
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',e=>{if(a.hasAttribute('data-menu-service')){e.preventDefault();document.querySelector(`.ds-orbit [data-service="${a.dataset.menuService}"]`)?.click()}closeMenu()}));
document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!toggle.contains(e.target))closeMenu()});
document.addEventListener('keydown', e => {
  if (menu.hidden) return;
  if (e.key === 'Escape') closeButton.click();
  if (e.key === 'Tab') {
    const last = menu.querySelector('.menu-social a:last-child');
    if (e.shiftKey && document.activeElement === closeButton) { e.preventDefault(); last.focus(); }
    if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); closeButton.focus(); }
  }
});
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let paused=reduced;const motion=document.querySelector('#motion');function labelMotion(){if(motion){motion.setAttribute('aria-pressed',String(paused));motion.innerHTML=paused?'PLAY MOTION <span>▷</span>':'PAUSE MOTION <span>Ⅱ</span>'}document.body.classList.toggle('paused',paused)}labelMotion();if(motion)motion.addEventListener('click',()=>{paused=!paused;labelMotion()});
const heading=document.querySelector('.about h2');const text=heading.textContent;heading.textContent='';heading.setAttribute('aria-label',text);text.trim().split(/\s+/).forEach(w=>{let span=document.createElement('span');span.className='word'+(['digital','agency.'].includes(w)?' brand-word':'');span.textContent=w+' ';span.setAttribute('aria-hidden','true');heading.append(span)});const words=[...heading.children];
const canvas=document.createElement('canvas');canvas.id='threads';canvas.setAttribute('aria-hidden','true');document.body.prepend(canvas);const ctx=canvas.getContext('2d');let width=innerWidth,height=innerHeight,dpr=Math.min(devicePixelRatio,2);function resize(){width=innerWidth;height=innerHeight;canvas.width=width*dpr;canvas.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}resize();addEventListener('resize',resize);
let mx=.5,my=.5,held=false,blast=0,time=0,last=performance.now(),scroll=scrollY;
addEventListener('pointermove',e=>{mx=e.clientX/width;my=e.clientY/height});addEventListener('pointerdown',e=>{if(e.target.closest('a,button,nav'))return;held=true});addEventListener('pointerup',()=>held=false);addEventListener('pointercancel',()=>held=false);addEventListener('blur',()=>held=false);
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
function frame(now){const dt=Math.min((now-last)/1000,.05);last=now;if(!paused)time+=dt;scroll+=(scrollY-scroll)*.12;const p=scroll/height;const about=document.querySelector('.about').getBoundingClientRect();const progress=clamp((height*.8-about.top)/(height*.65));words.forEach((w,i)=>w.style.opacity=reduced?1:.14+.86*clamp(progress*1.5-i/words.length));
if(!paused){
 blast+=((held?1:0)-blast)*.06;
 // Reassembly follows the actual marquee position on every screen size.
 const marqueeTop=marquee.getBoundingClientRect().top;
 const join=clamp((height*1.3-marqueeTop)/(height*.65));
 const easeJoin=join*join*(3-2*join);
 const spread=(clamp((p-.3)*.85)*350+blast*380)*(1-easeJoin);
 const rx=(-12+Math.sin(time*.31)*18+my*6)*(1-easeJoin);
 const freeAngle=time*7+p*30;const alignedAngle=12+Math.ceil((freeAngle-12)/180)*180;const ry=freeAngle+(alignedAngle-freeAngle)*easeJoin;
 object.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${(-12+p*38)*(1-easeJoin)}deg)`;
 sculpture.style.marginTop='0';
 const size=sculpture.getBoundingClientRect().width;
 const initialTop=(width<760?.44:.25)*height-clamp(p)*height*.1;
 sculpture.style.top=`${initialTop*(1-easeJoin)+(height-size)*.5*easeJoin}px`;
 sculpture.style.opacity='1';
 solid.style.visibility=spread<.5?'visible':'hidden';pieces.forEach(piece=>piece.style.visibility=spread<.5?'hidden':'visible');object.dataset.assembled=String(join===1);object.dataset.spread=spread.toFixed(2);
 pieces.forEach((piece,i)=>{const angle=Number(piece.dataset.angle),radius=spread*(.7+(i%5)*.12);const rotation=(1-easeJoin)*(clamp((p-.3)*1.8)+blast);piece.style.transform=`translate3d(${Math.cos(angle)*radius}px,${Math.sin(angle)*radius}px,${Math.sin(i*2.4)*spread*.6}px) rotateX(${Math.sin(angle)*rotation*65}deg) rotateY(${Math.cos(angle)*rotation*40}deg) rotateZ(${Math.sin(i)*rotation*55}deg)`});
}

document.querySelector('.hero-copy').style.opacity=String(clamp(1-p*1.7));document.querySelector('.hero-copy').style.transform=`translateY(${-p*90}px)`;
ctx.clearRect(0,0,width,height);for(let i=0;i<6;i++){const offset=i*height*.11;ctx.beginPath();ctx.moveTo(-60,height*.9-offset*.25);ctx.quadraticCurveTo(width*mx,height*(.5+Math.sin(time*.2+i)*.08)+(my-.5)*70,width+60,offset-height*.15);ctx.strokeStyle=`rgba(133,147,156,${.075+i*.008})`;ctx.lineWidth=.7;ctx.stroke();const t=(time*.035+i*.17)%1;const px=width*t,py=height*.9*(1-t)+offset*t-height*.15*t;ctx.fillStyle=i===2?'#b4bc75':'#626d77';ctx.fillRect(px,py,1.5,1.5)}requestAnimationFrame(frame)}requestAnimationFrame(frame);

// Fade the hero sculpture before the pinned dark services begin.
const serviceIntro=document.querySelector('#services'),portfolioSection=document.querySelector('#portfolio'),processSection=document.querySelector('#process');
function renderServices(){const rect=serviceIntro.getBoundingClientRect(),fade=clamp(rect.top/innerHeight);sculpture.style.visibility=fade<=0?'hidden':'visible';canvas.style.opacity=String(fade);const whiteSurface=portfolioSection.getBoundingClientRect().top<90&&processSection.getBoundingClientRect().top>90;document.body.classList.toggle('white-services',whiteSurface)}
let servicesQueued=false;function queueServices(){if(!servicesQueued){servicesQueued=true;requestAnimationFrame(()=>{renderServices();servicesQueued=false})}}addEventListener('scroll',queueServices,{passive:true});addEventListener('resize',queueServices);renderServices();

// Staggered letter replacement in the last headline word.
const changingWord=document.querySelector('#changing-word');const headlineWords=['growth.','impact.','future.'];let headlineIndex=0;function paintHeadline(){changingWord.classList.remove('out');changingWord.replaceChildren(...[...headlineWords[headlineIndex]].map((char,i)=>{const span=document.createElement('span');span.className='letter';span.style.setProperty('--letter',i);span.textContent=char;return span}))}paintHeadline();if(!reduced)setInterval(()=>{if(document.hidden||document.documentElement.classList.contains('dd-entering')||performance.now()-(window.ddIntroFinishedAt||0)<2000||document.body.classList.contains('paused'))return;changingWord.classList.add('out');setTimeout(()=>{headlineIndex=(headlineIndex+1)%headlineWords.length;paintHeadline()},600)},3700);

