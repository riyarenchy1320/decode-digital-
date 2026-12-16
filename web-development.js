(() => {
  const find = selector => document.querySelector(selector);
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const menu = find('#menu'), toggle = find('#menu-toggle'), close = find('#menu-close');
  const services = find('#menu-services-toggle'), list = find('#menu-services-list');
  function showServices(open) {
    services.setAttribute('aria-expanded', String(open));
    list.hidden = !open;
  }
  function showMenu(open) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
    if (open) close.focus();
    else showServices(false);
  }
  toggle.onclick = () => showMenu(menu.hidden);
  services.onclick = () => showServices(list.hidden);
  close.onclick = () => { showMenu(false); toggle.focus(); };
  menu.addEventListener('click', e => { if (e.target.closest('a')) showMenu(false); });
  document.addEventListener('pointerdown', e => {
    if (!menu.hidden && !menu.contains(e.target) && !toggle.contains(e.target)) showMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (menu.hidden) return;
    if (e.key === 'Escape') close.click();
    if (e.key === 'Tab') {
      const last = menu.querySelector('.menu-social a:last-child');
      if (e.shiftKey && document.activeElement === close) { e.preventDefault(); last.focus(); }
      if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); close.focus(); }
    }
  });

  const area = find('.wd-services');
  const stage = find('.wd-stage');
  const panels = [...area.querySelectorAll('.wd-panel')];
  const choices = [...area.querySelectorAll('.wd-index button')];
  const [previous,next] = area.querySelectorAll('.wd-controls button');
  const count = area.querySelector('output');
  const light = [...document.querySelectorAll('main > .ab-light')];
  let current = -1, step = 0, frame = 0;
  const number = n => String(n).padStart(2,'0');
  const clamp = n => Math.max(0,Math.min(1,n));

  function show(i) {
    if (i === current) return;
    current = i;
    for (const [j,panel] of panels.entries()) {
      panel.inert = j !== i;
      panel.classList.toggle('is-active',j === i);
      choices[j].setAttribute('aria-pressed',String(j === i));
    }
    count.value = number(i+1)+' / '+number(panels.length);
    previous.disabled = i === 0;
    next.disabled = i === panels.length-1;
  }
  const hero = find('.ab-hero');
  const cards = [...document.querySelectorAll('.wd-card')];
  const grid = find('.wd-cards');
  const headings = [...light,stage.firstElementChild,find('.wd-build .ab-wrap')];
  const code = find('.wd-code');
  const mark = find('.wd-intro mark');
  const ease = n => n*n*(3-2*n);
  const processSection = find('.wd-process');
  const processFrame = find('.wd-process-frame');
  const processTitle = find('#process-title');
  const steps = [...processSection.querySelectorAll('.wd-steps li')];
  const stackSteps = matchMedia('(max-width:760px)');

  function measureProcess() {
    processSection.classList.remove('is-tracing');
    if (!stackSteps.matches && !reduced.matches && processFrame.offsetHeight <= innerHeight) {
      processSection.classList.add('is-tracing');
    }
  }
  function drawProcess() {
    const rect = processSection.getBoundingClientRect();
    if (!reduced.matches && (rect.bottom < 0 || rect.top > innerHeight)) return;
    const pinned = processSection.classList.contains('is-tracing');
    const progress = pinned ? -rect.top / (rect.height - processFrame.offsetHeight) : 0;
    const underline = reduced.matches ? 1 : ease(clamp((.9 - processTitle.getBoundingClientRect().top / innerHeight) / .45));
    processSection.style.setProperty('--underline',underline*100+'%');
    const positions = steps.map((step,i) => {
      if (reduced.matches) return 1;
      if (pinned) return clamp(progress * 3.3 + .04 - i);
      const row = step.getBoundingClientRect();
      return clamp((innerHeight * .88 - row.top) / row.height);
    });
    steps.forEach((step,i) => {
      const amount = positions[i];
      const line = ease(amount);
      const style = step.style;
      style.setProperty('--number',ease(clamp(amount / .27)));
      style.setProperty('--title',ease(clamp((amount - .16) / .52)));
      style.setProperty('--copy',ease(clamp((amount - .29) / .55)));
      style.setProperty('--line',line);
      style.setProperty('--marker',clamp(amount * 15));
      style.setProperty('--turn',line * 270 + 'deg');
    });
  }
  function animatePage() {
    const h = innerHeight;
    if (reduced.matches) return;
    hero.style.setProperty('--drift',Math.min(500,scrollY)*.15+'px');
    for (const heading of headings) {
      const remaining = clamp((heading.getBoundingClientRect().top/h-.58)/.42);
      heading.style.setProperty('--rise',32*ease(remaining)+'px');
    }
    const introTop = light[0].getBoundingClientRect().top;
    mark.style.setProperty('--underline',100*ease(clamp((.8-introTop/h)/.45))+'%');
    code.style.setProperty('--draw',ease(clamp((code.getBoundingClientRect().top/h-.44)/.55)));
    const top = grid.getBoundingClientRect().top;
    const columns = innerWidth>1000 ? 3 : innerWidth>760 ? 2 : 1;
    cards.forEach((card,i)=>{
      const rowTop = top + (columns===3 ? 0 : card.offsetTop);
      const start = .98 - (i%columns)*.16;
      const progress = ease(clamp((start-rowTop/h)/.22));
      card.style.setProperty('--reveal',progress);
      card.style.setProperty('--rise',(1-progress)*68+'px');
      card.toggleAttribute('data-waiting',progress<.6);
    });
  }
  let trail, timer;
  function scrollEffect() {
    queue();
    if (reduced.matches || find('#brand-cursor-fluid')) return;
    if (!trail) {
      trail = document.createElement('div');
      trail.className = 'wd-trail';
      trail.setAttribute('aria-hidden','true');
      document.body.append(trail);
    }
    const phase = scrollY/310;
    // Mask the touch trail where it passes over light content.
    const y = (.52+.19*Math.cos(phase*.8))*innerHeight;
    let top = 0, bottom = 0;
    for (const section of light) {
      const r = section.getBoundingClientRect();
      if (y < r.top) bottom = Math.max(bottom,innerHeight-r.top);
      else top = Math.max(top,r.bottom);
    }
    trail.style.clipPath = 'inset('+top+'px 0 '+bottom+'px)';
    trail.style.setProperty('--x', (55+33*Math.sin(phase))+'%');
    trail.style.setProperty('--y', y+'px');
    trail.classList.add('is-moving');
    clearTimeout(timer);
    timer = setTimeout(()=>trail.classList.remove('is-moving'),110);
  }
  function render() {
    animatePage();
    drawProcess();
    frame = 0;
    document.body.classList.toggle('white-services',light.some(el=>{
      const rect = el.getBoundingClientRect();
      return rect.top <= 44 && rect.bottom > 44;
    }));
    if (step) {
      const index = Math.floor(-area.getBoundingClientRect().top / step);
      show(Math.max(0, Math.min(index, panels.length - 1)));
    }
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function measure() {
    measureProcess();
    // Leave short viewports in normal document flow if a full service won't fit.
    area.classList.toggle('is-pinned',!reduced.matches);
    if (reduced.matches || stage.scrollHeight > stage.clientHeight+2 ||
        stage.firstElementChild.offsetHeight + find('header').offsetHeight + 12 > stage.clientHeight) {
      area.classList.remove('is-pinned');
      panels.forEach(panel=>panel.inert=false);
      step = 0;
      current = -1;
    } else {
      // The stage follows the mobile toolbar, but each scroll step stays one small viewport tall.
      area.style.setProperty('--travel', (100 * panels.length) + 'svh');
      step = (area.getBoundingClientRect().height - stage.getBoundingClientRect().height) / panels.length;
    }
    queue();
  }
  function jump(i) {
    if (!step || !panels[i]) return;
    const top = scrollY + area.getBoundingClientRect().top + step * (i + .5);
    window.scrollTo({top,behavior:'smooth'});
  }
  choices.forEach((choice,i)=>choice.addEventListener('click',()=>jump(i)));
  previous.onclick = ()=>jump(current-1);
  next.onclick = ()=>jump(current+1);
  area.addEventListener('keydown',e=>{
    if (!step || !['ArrowUp','ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const i = current + (e.key==='ArrowDown'?1:-1);
    if (!choices[i]) return;
    if (e.target.closest('.wd-index')) choices[i].focus({preventScroll:true});
    jump(i);
  });
  addEventListener('scroll',scrollEffect,{passive:true});
  addEventListener('resize',measure);
  reduced.addEventListener('change',measure);
  document.fonts.ready.then(measure);
  measure();

  find('.wd-build').classList.add('is-interactive');
  for (const card of document.querySelectorAll('.wd-card')) {
    const back = card.querySelector('.wd-back');
    const front = card.querySelector('.wd-front');
    function flip(open) {
      card.setAttribute('aria-expanded',String(open));
      back.setAttribute('aria-hidden',String(!open));
      front.setAttribute('aria-hidden',String(open));
    }
    card.addEventListener('pointerenter',e=>{ if (e.pointerType==='mouse') flip(true); });
    card.addEventListener('pointerleave',e=>{ if (e.pointerType==='mouse') flip(false); });
    card.addEventListener('click',()=>flip(card.getAttribute('aria-expanded')!=='true'));
    card.addEventListener('keydown',e=>{if(e.key==='Escape') flip(false);});
    card.addEventListener('blur',()=>flip(false));
  }

  const picker = find('#project-type');
  const request = find('.wd-quote');
  function updateRequest() {
    const text = 'Hi Decode Digital, I need '+picker.value+'. Could you send me a proposal?';
    request.href = 'https://wa.me/919833263344?text='+encodeURIComponent(text);
  }
  picker.addEventListener('change',updateRequest);
  area.querySelectorAll('[data-choice]').forEach(link=>link.addEventListener('click',()=>{
    picker.selectedIndex = Number(link.dataset.choice);
    updateRequest();
  }));
  updateRequest();
})();
