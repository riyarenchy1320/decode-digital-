(() => {
  const hero = document.querySelector('.inside-about');
  const title = hero.querySelector('h1');
  const canvas = hero.querySelector('canvas');
  const ctx = canvas.getContext('2d', {alpha:false});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, current = 0;
  function scrollFrame() {
    frame = 0;
    const distance = Math.max(0, -hero.getBoundingClientRect().top);
    document.body.classList.toggle('at-about-hero', distance < 32);
    const limit = innerWidth <= 760 ? innerWidth * .038 : 68;
    const target = reduce.matches ? 0 : Math.min(limit, distance * .142);
    current += (target-current)*.18;
    if (Math.abs(current-target) < .1) current=target;
    title.style.setProperty('--travel', current+'px');
    if (current !== target) schedule();
  }
  function schedule() {
    if (!frame) frame=requestAnimationFrame(scrollFrame);
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('pageshow',schedule);
  scrollFrame();
  if (!ctx) return;

  // The grain is stationary, so the gradient can be drawn at a much lower resolution.
  const noise = document.createElement('canvas');
  noise.width = noise.height = 180;
  const ink = noise.getContext('2d');
  const tile = ink.createImageData(180,180);
  for (let i=0; i<tile.data.length; i+=4) {
    const grey = Math.random()*255;
    tile.data[i]=tile.data[i+1]=tile.data[i+2]=grey;
    tile.data[i+3]=255;
  }
  ink.putImageData(tile,0,0);
  hero.style.setProperty('--about-grain','url('+noise.toDataURL()+')');

  // A single continuous colour surface extending beyond the four edges.
  // Sample it with a smooth cubic spline so there are no individual spot outlines.
  const colors = [
    [0xb5ca37,0xe5ff52,0xcfceae,0x464833,0x191a14,0x020303],
    [0xe5ff52,0xe2fb54,0x8c9165,0x303326,0x0c0d0a,0x060706],
    [0xbed13d,0x94a244,0x34382c,0x090a07,0x35372c,0x57594c],
    [0x202417,0x252919,0x1d2118,0x272a21,0x747757,0xdaef4e],
    [0x020303,0x0b0c0b,0x252723,0x727360,0xd8ed56,0xe5ff52]
  ];
  const size=128;
  const mesh=new Float32Array(size*size*3);
  function weight(x) {
    x=Math.abs(x);
    return x<1 ? 1-2.5*x*x+1.5*x*x*x : -.5*(x-1)*(2-x)*(2-x);
  }
  for (let j=0;j<size;j++) for (let i=0;i<size;i++) {
    const u=i/(size-1)*5, v=j/(size-1)*4;
    const offset=3*(j*size+i);
    for (let y=Math.floor(v)-1;y<=Math.floor(v)+2;y++) {
      for (let x=Math.floor(u)-1;x<=Math.floor(u)+2;x++) {
        const rgb=colors[Math.min(4,Math.max(0,y))][Math.min(5,Math.max(0,x))];
        const k=weight(u-x)*weight(v-y);
        mesh[offset]+=k*(rgb>>16);
        mesh[offset+1]+=k*((rgb>>8)&255);
        mesh[offset+2]+=k*(rgb&255);
      }
    }
  }

  let w,h,image,flowX,flowY,lastPoint,raf=0,previous=0,time=0,visible=true;
  const clamp=n=>Math.max(0,Math.min(size-1.001,n*(size-1)));
  function draw(now) {
    raf=0;
    const animate=visible && !document.hidden && !reduce.matches;
    if (animate) raf=requestAnimationFrame(draw);
    if (animate && now-previous<30) return;
    const dt=Math.min(0.08,(now-previous)/1000);
    previous=now;
    if (animate) time+=dt;
    const decay=animate ? Math.exp(-4*dt) : 0;
    const out=image.data;
    for (let y=0;y<h;y++) {
      const v=y/h;
      const sway=.094*Math.sin(4*v+time*.19)+.046*Math.cos(6*v-time*.15);
      for (let x=0;x<w;x++) {
        const index=y*w+x;
        const u=x/w-(flowX[index]*=decay);
        const t=v-(flowY[index]*=decay);
        // Unequal periods let the colour change shape slowly instead of sliding as one image.
        const sx=clamp(.5+(u-.5)*.91+sway+.045*Math.sin(7*u+3*t-time*.14));
        const sy=clamp(.5+(t-.5)*.91+.114*Math.sin(5*u-time*.17)+.06*Math.cos(7*t-4*u+time*.23));
        const a=Math.floor(sx), b=Math.floor(sy);
        const px=sx-a, py=sy-b;
        for (let c=0;c<3;c++) {
          const i=(b*size+a)*3+c, j=i+size*3;
          out[4*index+c]=(mesh[i]*(1-px)+mesh[i+3]*px)*(1-py)+(mesh[j]*(1-px)+mesh[j+3]*px)*py;
        }
      }
    }
    ctx.putImageData(image,0,0);
  }
  function refresh() {
    cancelAnimationFrame(raf);
    if (!visible || document.hidden) return;
    previous=0;
    draw(performance.now());
  }
  function resize() {
    w=canvas.width=Math.min(220,Math.ceil(hero.clientWidth/5));
    h=canvas.height=Math.ceil(hero.clientHeight/5);
    image=ctx.createImageData(w,h);
    image.data.fill(255);
    flowX=new Float32Array(w*h);
    flowY=new Float32Array(w*h);
    lastPoint=null;
    refresh();
    schedule();
  }
  hero.addEventListener('pointermove',event=>{
    if (reduce.matches) return;
    const bounds=hero.getBoundingClientRect();
    const x=event.clientX-bounds.left, y=event.clientY-bounds.top;
    const stamp=event.timeStamp;
    if (lastPoint && stamp-lastPoint.stamp<240) {
      const dx=x-lastPoint.x,dy=y-lastPoint.y;
      const radius=Math.min(bounds.width*.42,230);
      const strength=Math.min(.88,90/Math.max(1,Math.hypot(dx,dy)));
      const rx=w/bounds.width,ry=h/bounds.height;
      for(let j=Math.max(0,Math.floor((y-radius)*ry));j<Math.min(h,(y+radius)*ry);j++) {
        for(let i=Math.max(0,Math.floor((x-radius)*rx));i<Math.min(w,(x+radius)*rx);i++) {
          const falloff=1-((i/rx-x)**2+(j/ry-y)**2)/(radius*radius);
          if(falloff<=0) continue;
          const k=strength*falloff**3;
          flowX[j*w+i]+=k*dx/bounds.width;
          flowY[j*w+i]+=k*dy/bounds.height;
        }
      }
    }
    lastPoint={x,y,stamp};
  },{passive:true});
  hero.addEventListener('pointerleave',()=>{lastPoint=null;});
  reduce.addEventListener('change',()=>{refresh();schedule();});
  document.addEventListener('visibilitychange',refresh);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    refresh();
  }).observe(hero);
  new ResizeObserver(resize).observe(hero);
  resize();
})();
