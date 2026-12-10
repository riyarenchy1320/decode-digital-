import * as THREE from './vendor/three.module.js';
const section=document.querySelector('#portfolio'),stage=section.querySelector('.pf-stage'),cards=[...section.querySelectorAll('.pf-card')];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>n*n*(3-2*n),mix=(a,b,t)=>a+(b-a)*t;
const scrollNote=section.querySelector('.pf-scroll-note');
let renderer,scene,camera,meshes=[],w=0,h=0,value=0,raf=0,ribbonFit=1;
try{
 renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0xffffff,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.domElement.className='pf-ribbon-canvas';renderer.domElement.setAttribute('aria-hidden','true');stage.append(renderer.domElement);
 scene=new THREE.Scene();camera=new THREE.OrthographicCamera();camera.position.z=3000;camera.near=.1;camera.far=6000;
 const loader=new THREE.TextureLoader(),textures=cards.map(c=>{const t=loader.load(c.querySelector('img').src,queue);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t});
 meshes=Array.from({length:12},(_,i)=>{const geo=new THREE.PlaneGeometry(1,1,32,8);const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:textures[i%6],side:THREE.DoubleSide,transparent:true}));m.userData.base=geo.attributes.position.array.slice();m.frustumCulled=false;scene.add(m);return m});
}catch(e){console.warn('Showing accessible portfolio grid.',e)}
function progress(){return reduce||!renderer?1:clamp(-section.getBoundingClientRect().top/Math.max(1,section.offsetHeight-h))}
function draw(p){
 const mobile=w<701,cols=mobile?2:3,rows=6/cols,gap=mobile?16:24,gw=Math.min(w*(mobile?.88:.68),1200),cw=(gw-(cols-1)*gap)/cols,ch=Math.min(cw*.7,(h*.66-(rows-1)*46)/rows),gridTop=h*.20;
 const text= ease(clamp(p/.65));
 const design=section.querySelector('.pf-design'),motion=section.querySelector('.pf-motion');
 design.style.transform=`translateX(${mix(-w*.56,w*.95,text)}px)`;motion.style.transform=`translateX(${mix(w*.56,-w*.95,text)}px)`;
 section.querySelector('.pf-intro').style.opacity=String(1-ease(clamp((p-.55)/.13)));
 if(scrollNote)scrollNote.style.opacity=String(1-ease(clamp((p-.65)/.15)));
 // The strip enters once, then stays centred while its cards circulate.
 const entry=ease(clamp((p-.12)/.18)),frozenFlight=clamp((Math.min(p,.70)-.12)/.58),rotation=1.1-frozenFlight*Math.PI*2.05;
 const scale=mix(.62,1,entry),radius=w*(mobile?.69:.32)*scale,stripHeight=w*(mobile?.36:.155)*scale;
 const yCenter=mix(-h*1.12,0,entry),roll=.06;
 section.dataset.ribbonAnchor=entry===1?'center':'entering';
 let complete=true;
 meshes.forEach((mesh,i)=>{
  const isMain=i<6,local=clamp((p-(.69+(i%6)*.024))/.14),settle=isMain?ease(local):0;
  const gx=-gw/2+cw/2+(i%cols)*(cw+gap),gy=h/2-gridTop-ch/2-Math.floor(i/cols)*(ch+46);
  mesh.visible=isMain?settle<1:p<.76;mesh.material.opacity=isMain?1:1-ease(clamp((p-.69)/.06));
  const pos=mesh.geometry.attributes.position,base=mesh.userData.base;
  for(let j=0;j<pos.count;j++){
   const lx=base[j*3],ly=base[j*3+1],angle=(i+lx*.985)*.43+rotation;
   // An open ascending strip: adjacent tiles share curvature and pitch.
   // The depth tilt separates near and far portions without closing into a ring.
   const x=Math.sin(angle)*radius,z=Math.cos(angle)*radius;
   const y=ly*stripHeight+(i+lx-5.5)*h*.027-z*.22;
   const c=Math.cos(roll),s=Math.sin(roll),rx=x*c-y*s,ry=x*s+y*c;
   const perspective=1600/(1600-z),px=rx*perspective*ribbonFit,py=ry*perspective*ribbonFit+yCenter;
   // At the end of the rotation, each card untwists and lands independently.
   pos.setXYZ(j,mix(px,gx+lx*cw,settle),mix(py,gy+ly*ch,settle),mix(z,0,settle));
  }pos.needsUpdate=true;
  if(isMain){const card=cards[i],done=settle===1;complete=complete&&done;card.style.width=cw+'px';card.style.height=ch+'px';card.style.transform=`translate(-50%,-50%) translate(${gx}px,${-gy}px)`;card.style.visibility=done?'visible':'hidden';card.style.opacity=done?'1':'0';card.style.pointerEvents=done?'auto':'none';card.tabIndex=done?0:-1;card.style.setProperty('--pf-grid',String(ease(clamp((local-.7)/.3))))}
 });
 if(!renderer){cards.forEach((card,i)=>{const gx=-gw/2+cw/2+(i%cols)*(cw+gap),gy=gridTop+ch/2+Math.floor(i/cols)*(ch+46)-h/2;Object.assign(card.style,{width:cw+'px',height:ch+'px',transform:`translate(-50%,-50%) translate(${gx}px,${gy}px)`,visibility:'visible',opacity:'1',pointerEvents:'auto'});card.tabIndex=0});complete=true}
 section.style.setProperty('--pf-grid',complete?'1':'0');section.dataset.phase=complete?'grid':'ribbon';section.classList.add('pf-ready');if(renderer)renderer.render(scene,camera);
}
function tick(){raf=0;const target=progress();value=reduce?target:mix(value,target,.14);if(Math.abs(target-value)<.00005)value=target;draw(value);if(value!==target)raf=requestAnimationFrame(tick)}
function queue(){if(!raf)raf=requestAnimationFrame(tick)}
function resize(){w=stage.clientWidth;h=stage.clientHeight;
 // Fit the entire rotating strip once per viewport, avoiding scroll-time resizing.
 const mobile=w<701,radius=w*(mobile?.69:.32),stripHeight=w*(mobile?.36:.155);
 let boundX=0,boundY=0;
 for(let a=0;a<Math.PI*2;a+=Math.PI/180){
  const x=Math.sin(a)*radius,z=Math.cos(a)*radius,perspective=1600/(1600-z);
  for(const edge of [-1,1])for(const end of [-1,1]){
   const y=edge*stripHeight/2+end*6*h*.027-z*.22;
   boundX=Math.max(boundX,Math.abs((x*Math.cos(.06)-y*Math.sin(.06))*perspective));
   boundY=Math.max(boundY,Math.abs((x*Math.sin(.06)+y*Math.cos(.06))*perspective));
  }
 }
 ribbonFit=Math.min(1,w*.44/boundX,h*.36/boundY);
if(renderer){renderer.setSize(w,h,false);camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix()}queue()}
addEventListener('scroll',queue,{passive:true});addEventListener('resize',resize);resize();value=progress();draw(value);
