// Shared navigation across the home, service, about and contact pages.
document.querySelectorAll('#menu a[href$="#portfolio"], footer a[href$="#portfolio"]').forEach(link => {
  if (/^(Our )?Work$/i.test(link.textContent.trim())) link.href = 'work.html';
});

/* Scroll-driven lime fluid, rendered as a fine dot field on dark surfaces only. */
(() => {
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(pointer:fine)');
 if(reduce.matches||!fine.matches)return;
 const canvas=document.createElement('canvas');canvas.id='brand-cursor-fluid';canvas.setAttribute('aria-hidden','true');document.body.append(canvas);
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});
 if(!gl||!gl.getExtension('EXT_color_buffer_float')){canvas.remove();return;}
 const linear=!!gl.getExtension('OES_texture_float_linear');
 const vertex=`#version 300 es
 in vec2 position;out vec2 uv;void main(){uv=position*.5+.5;gl_Position=vec4(position,0,1);}`;
 const common=`#version 300 es
 precision highp float;in vec2 uv;out vec4 color;
 uniform sampler2D source,field,mask;uniform vec2 texel,point,force,resolution;uniform float dt,decay,aspect,radius;uniform vec3 ink;
 vec4 sampleLinear(sampler2D t,vec2 p){vec2 sz=vec2(textureSize(t,0));vec2 q=p*sz-.5;vec2 f=fract(q);vec2 b=(floor(q)+.5)/sz;return mix(mix(texture(t,b),texture(t,b+vec2(1./sz.x,0)),f.x),mix(texture(t,b+vec2(0,1./sz.y)),texture(t,b+1./sz),f.x),f.y);}
 `;
 function program(body){
  const p=gl.createProgram();for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,common+body]]){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s);}
  gl.bindAttribLocation(p,0,'position');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;
 }
 try{
 const shaders={
  advect:program('void main(){vec2 v=sampleLinear(field,uv).xy; color=sampleLinear(source,clamp(uv-dt*v,vec2(0),vec2(1)))*decay;}'),
  splat:program('void main(){vec2 p=uv-point;p.x*=aspect;float a=exp(-dot(p,p)/radius);color=texture(source,uv)+vec4(ink,0)*a;}'),
  curl:program('void main(){float l=texture(source,uv-vec2(texel.x,0)).y;float r=texture(source,uv+vec2(texel.x,0)).y;float b=texture(source,uv-vec2(0,texel.y)).x;float t=texture(source,uv+vec2(0,texel.y)).x;color=vec4(.5*(r-l-t+b),0,0,1);}'),
  swirl:program('void main(){float l=abs(texture(field,uv-vec2(texel.x,0)).r),r=abs(texture(field,uv+vec2(texel.x,0)).r),b=abs(texture(field,uv-vec2(0,texel.y)).r),t=abs(texture(field,uv+vec2(0,texel.y)).r);float c=texture(field,uv).r;vec2 f=.5*vec2(t-b,r-l);f/=length(f)+.00001;f*=16.*c;f.y*=-1.;color=vec4(clamp(texture(source,uv).xy+f*dt,vec2(-2),vec2(2)),0,1);}'),
  divergence:program('void main(){vec2 l=texture(source,uv-vec2(texel.x,0)).xy,r=texture(source,uv+vec2(texel.x,0)).xy,b=texture(source,uv-vec2(0,texel.y)).xy,t=texture(source,uv+vec2(0,texel.y)).xy;color=vec4(.5*(r.x-l.x+t.y-b.y),0,0,1);}'),
  pressure:program('void main(){float l=texture(source,uv-vec2(texel.x,0)).r,r=texture(source,uv+vec2(texel.x,0)).r,b=texture(source,uv-vec2(0,texel.y)).r,t=texture(source,uv+vec2(0,texel.y)).r;float d=texture(field,uv).r;color=vec4((l+r+b+t-d)*.25,0,0,1);}'),
  project:program('void main(){float l=texture(field,uv-vec2(texel.x,0)).r,r=texture(field,uv+vec2(texel.x,0)).r,b=texture(field,uv-vec2(0,texel.y)).r,t=texture(field,uv+vec2(0,texel.y)).r;color=vec4(texture(source,uv).xy-.5*vec2(r-l,t-b),0,1);}'),
  display:program('void main(){vec2 pixel=vec2(uv.x,1.-uv.y)*resolution;vec2 cell=(floor(pixel/15.)+.5)*15.;vec2 sampleUV=vec2(cell.x/resolution.x,1.-cell.y/resolution.y);float d=max(0.,sampleLinear(source,sampleUV).r);float a=1.-exp(-d*3.2);float dotMask=1.-smoothstep(1.0+a*.65,1.7+a*.65,length(pixel-cell));vec3 lime=vec3(.898039,1.,.321569);color=vec4(lime*a*(dotMask*.62+.012)*texture(mask,vec2(uv.x,1.-uv.y)).r,1.);}'),
 };
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const locations=new Map();function loc(p,k){let m=locations.get(p);if(!m){m=new Map();locations.set(p,m);}if(!m.has(k))m.set(k,gl.getUniformLocation(p,k));return m.get(k);}
 let allocated=[];
 function target(w,h){const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,linear?gl.LINEAR:gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,linear?gl.LINEAR:gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);const fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Fluid framebuffer unavailable');const t={texture,fbo,w,h};allocated.push(t);return t;}
 function pair(w,h){return {read:target(w,h),write:target(w,h),swap(){[this.read,this.write]=[this.write,this.read];}};}
 const maskCanvas=document.createElement('canvas'),mc=maskCanvas.getContext('2d');maskCanvas.width=256;maskCanvas.height=256;const maskTexture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,maskTexture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 let velocity,dye,pressure,curl,divergence,sw,sh,dirty=true,raf=0,last=0,expiry=0,previous=null,pending=[],pointer={x:innerWidth*.65,y:innerHeight*.55},lastScrollY=scrollY,lastPointerAt=-10000;
 const dark=[...document.querySelectorAll('.hero,.about,.marquee-section,.ds-stage,.dx-process-stage,.dx-why-reveal,.ab-team,.ab-quote-stage,[data-fluid],#menu')];
 const light=[...document.querySelectorAll('.pf-stage,.di-section,.dp-stage,.dx-why-track')];
 function updateMask(){mc.fillStyle='#000';mc.fillRect(0,0,256,256);const rect=(e,color)=>{if(getComputedStyle(e).visibility==='hidden'||e.hidden)return;const r=e.getBoundingClientRect();if(r.bottom<=0||r.top>=innerHeight)return;mc.fillStyle=color;mc.fillRect(r.left/innerWidth*256,r.top/innerHeight*256,r.width/innerWidth*256,r.height/innerHeight*256);};dark.forEach(e=>rect(e,'#fff'));light.forEach(e=>rect(e,'#000'));gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,maskTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,maskCanvas);dirty=false;}
 function pass(p,dest,src,field,values={}){gl.useProgram(p);gl.bindFramebuffer(gl.FRAMEBUFFER,dest?.fbo||null);gl.viewport(0,0,dest?.w||canvas.width,dest?.h||canvas.height);[[src,0,'source'],[field,1,'field']].forEach(([t,n,key])=>{if(t){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t.texture);gl.uniform1i(loc(p,key),n);}});gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,maskTexture);gl.uniform1i(loc(p,'mask'),2);gl.uniform2f(loc(p,'texel'),1/sw,1/sh);gl.uniform2f(loc(p,'resolution'),innerWidth,innerHeight);gl.uniform1f(loc(p,'aspect'),innerWidth/innerHeight);for(const [key,value]of Object.entries(values)){const l=loc(p,key);if(Array.isArray(value)){if(value.length===2)gl.uniform2fv(l,value);else gl.uniform3fv(l,value);}else gl.uniform1f(l,value);}gl.drawArrays(gl.TRIANGLES,0,3);}
 function resize(){allocated.forEach(t=>{gl.deleteTexture(t.texture);gl.deleteFramebuffer(t.fbo);});allocated=[];const a=innerWidth/innerHeight;sw=Math.round(a>=1?192*a:192);sh=Math.round(a>=1?192:192/a);canvas.width=Math.round(innerWidth*Math.min(devicePixelRatio,1.5));canvas.height=Math.round(innerHeight*Math.min(devicePixelRatio,1.5));velocity=pair(sw,sh);pressure=pair(sw,sh);curl=target(sw,sh);divergence=target(sw,sh);dye=pair(sw*2,sh*2);dirty=true;previous=null;wake();}
 function frame(now){raf=0;canvas.style.opacity=String(.8*Math.max(0,1-Math.max(0,now-lastPointerAt-120)/650));canvas.dataset.active=now-lastPointerAt<770?'true':'false';const dt=Math.min(.025,(now-last)/1000||.016);last=now;if(dirty)updateMask();
  pass(shaders.advect,velocity.write,velocity.read,velocity.read,{dt,decay:Math.exp(-dt*2.3)});velocity.swap();
  for(const p of pending){pass(shaders.splat,velocity.write,velocity.read,null,{point:p.point,radius:.0036,ink:[p.dx,p.dy,0]});velocity.swap();pass(shaders.splat,dye.write,dye.read,null,{point:p.point,radius:.0027,ink:[p.amount,0,0]});dye.swap();}pending=[];
  pass(shaders.curl,curl,velocity.read);pass(shaders.swirl,velocity.write,velocity.read,curl,{dt});velocity.swap();pass(shaders.divergence,divergence,velocity.read);
  for(let i=0;i<10;i++){pass(shaders.pressure,pressure.write,pressure.read,divergence);pressure.swap();}
  pass(shaders.project,velocity.write,velocity.read,pressure.read);velocity.swap();pass(shaders.advect,dye.write,dye.read,velocity.read,{dt,decay:Math.exp(-dt*2.5)});dye.swap();pass(shaders.display,null,dye.read);
  if(now<expiry&&!document.hidden&&!reduce.matches)raf=requestAnimationFrame(frame);
 }
 function wake(){if(!raf&&!document.hidden&&!reduce.matches){last=performance.now();raf=requestAnimationFrame(frame);}}
 function allowed(){return !reduce.matches&&!document.body.classList.contains('paused')&&!document.documentElement.classList.contains('dd-entering');}
 function inject(x,y,dx,dy,amount){pending.push({point:[x/innerWidth,1-y/innerHeight],dx,dy,amount});expiry=performance.now()+1000;wake();}
 addEventListener('pointermove',e=>{pointer={x:e.clientX,y:e.clientY};if(allowed()&&previous){lastPointerAt=performance.now();inject(pointer.x,pointer.y,(pointer.x-previous.x)/innerWidth*3,-(pointer.y-previous.y)/innerHeight*3,.3);}previous={...pointer};},{passive:true});
 const scrollTrail=!!document.querySelector('[data-fluid]');
 addEventListener('scroll',()=>{
  const delta=scrollY-lastScrollY;
  if(scrollTrail&&delta&&allowed()){
   const phase=scrollY/220;
   const x=pointer.x+Math.sin(phase)*Math.min(100,innerWidth*.1);
   const y=pointer.y+Math.cos(phase*.85)*60;
   const speed=Math.max(-1,Math.min(1,delta/65));
   lastPointerAt=performance.now();
   inject(x,y,.5*speed*Math.cos(phase),speed,.32+.20*Math.abs(speed));
  }
  lastScrollY=scrollY;dirty=true;wake();
 },{passive:true});
 addEventListener('resize',()=>{lastScrollY=scrollY;resize();},{passive:true});
 reduce.addEventListener('change',()=>{canvas.style.display=reduce.matches?'none':'';if(reduce.matches){cancelAnimationFrame(raf);raf=0;}else wake();});
 resize();
 }catch(error){canvas.remove();console.warn('Pointer trail unavailable; keeping the clean background.',error);}
})();
