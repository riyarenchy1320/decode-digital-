(() => {
  const industry = document.querySelector('.di-section');
  const windowEl = industry.querySelector('.di-window');
  const track = industry.querySelector('.di-list');
  const partners = document.querySelector('.dp-section');
  const stage = partners.querySelector('.dp-stage');
  const title = partners.querySelector('.dp-title');
  const grid = partners.querySelector('.dp-grid');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.max(0, Math.min(1, n));
  let paused = false, visible = false, offset = 0, last = 0, frame = 0, listHeight = 1;
  function tick(time) {
    frame = 0;
    if (visible && !paused && !reduce.matches && !document.hidden) {
      offset = (offset + Math.min(time - (last || time), 50) * .027) % listHeight;
      windowEl.style.setProperty('--di-y', `${-offset}px`);
      frame = requestAnimationFrame(tick);
    }
    last = time;
  }
  function start() { last = 0; if (!frame) frame = requestAnimationFrame(tick); }
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); }).observe(industry);
  const pause = industry.querySelector('.di-pause');
  pause.addEventListener('click', () => { paused = !paused; pause.setAttribute('aria-pressed', String(paused)); pause.innerHTML = paused ? 'Resume motion <span aria-hidden="true">▷</span>' : 'Pause motion <span aria-hidden="true">Ⅱ</span>'; start(); });
  windowEl.addEventListener('pointermove', e => {
    const r = windowEl.getBoundingClientRect();
    windowEl.style.setProperty('--reveal-x', `${e.clientX-r.left}px`);
    windowEl.style.setProperty('--reveal-y', `${e.clientY-r.top}px`);
    windowEl.style.setProperty('--reveal-alpha', '1');
  });
  windowEl.addEventListener('pointerleave', () => windowEl.style.setProperty('--reveal-alpha','0'));
  function render() {
    if (reduce.matches) return;
    const p = clamp(-partners.getBoundingClientRect().top / Math.max(1,partners.offsetHeight-stage.offsetHeight));
    const fade = clamp(p/.38);
    const shade = Math.round(17+(249-17)*fade);
    title.style.color = `rgb(${shade},${shade},${shade})`;
    const rise = clamp((p-.12)/.52);
    grid.style.transform = `translateY(${(1-rise)*stage.offsetHeight*.9}px)`;
  }
  let pending = false;
  function schedule(){if (!pending) {pending=true;requestAnimationFrame(()=>{pending=false;render();});}}
  function measure(){listHeight=track.offsetHeight||1;schedule();}
  new ResizeObserver(measure).observe(industry);
  addEventListener('resize',measure,{passive:true});
  addEventListener('scroll',schedule,{passive:true});
  document.addEventListener('visibilitychange',start);
  reduce.addEventListener('change',()=>{start();schedule();});
  document.fonts.ready.then(measure);measure();
})();
