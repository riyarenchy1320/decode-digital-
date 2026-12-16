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

  // Keep the original values in the document and roll each visible digit once.
  const stats = find('.ab-details dl');
  const numbers = Array.from(stats.querySelectorAll('dd'));
  function finishNumbers() {
    for (const el of numbers) {
      if (el.dataset.value) el.textContent = el.dataset.value;
      el.removeAttribute('aria-label');
    }
  }
  const counter = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    counter.disconnect();
    if (reduced.matches) return;
    const rolling = [];
    numbers.forEach((el, index) => {
      const value = el.textContent;
      el.dataset.value = value;
      el.setAttribute('aria-label',value);
      el.replaceChildren();
      Array.from(value).forEach((ch,i) => {
        if (!/\d/.test(ch)) return el.append(ch);
        const window = document.createElement('span');
        window.className = 'ab-digit';
        window.setAttribute('aria-hidden','true');
        const strip = document.createElement('span');
        const steps = 10 + Number(ch);
        strip.textContent = Array.from({length:steps+1},(_,n) => n%10).join('\n');
        window.append(strip);
        el.append(window);
        rolling.push(strip.animate([{transform:'translateY(0)'},{transform:'translateY(-'+steps+'em)'}],
          {duration:1230+i*90,delay:index*130+i*55,fill:'both',easing:'cubic-bezier(.18,.75,.22,1)'}).finished);
      });
    });
    Promise.allSettled(rolling).then(finishNumbers);
  },{threshold:.35});
  counter.observe(stats);

  // Each original review has two distinct excerpts, both opening the complete text.
  const review = find('.ab-review');
  const excerpts = Array.from(document.querySelectorAll('.ab-stream figure'));
  excerpts.forEach(card => {
    card.querySelector('button').onclick = () => {
      const parts = excerpts.filter(item => item.dataset.review === card.dataset.review)
        .sort((a,b) => Number(a.dataset.part) - Number(b.dataset.part))
        .map(item => item.querySelector('blockquote').textContent.slice(1,-1));
      review.querySelector('blockquote').textContent = '“' + parts.join(' ') + '”';
      review.querySelector('p').textContent = card.querySelector('figcaption').textContent;
      review.showModal();
    };
  });

  // The first card can be dragged, swiped, tapped or moved with the arrow buttons.
  const deck = find('.ab-deck'), controls = find('.ab-controls');
  const cards = Array.from(deck.children);
  let drag, busy = false;
  function stack() {
    const current = cards[0];
    controls.querySelector('output').textContent = '0'+(Array.from(deck.children).indexOf(current)+1)+' / 05';
    cards.forEach((card, i) => {
      card.style.zIndex = cards.length-i;
      card.style.visibility = i > 2 ? 'hidden' : 'visible';
      card.style.setProperty('--angle', [0,5,-6,0,0][i]+'deg');
      card.style.setProperty('--offset', i ? '-2%' : '0%');
      card.setAttribute('aria-hidden', String(i!==0));
    });
    controls.querySelector('output').setAttribute('aria-label', current.querySelector('h3').textContent);
  }
  async function turn(direction) {
    if (busy || drag) return;
    busy = true;
    const top = cards[0];
    const from = top.style.transform || 'none';
    const end = 'translateX('+(-direction*128)+'%) rotate('+(-direction*19)+'deg)';
    if (!reduced.matches) {
      await top.animate([{transform:from, opacity:1},{transform:end, opacity:0}],{duration:300,easing:'ease-in'}).finished;
    }
    top.style.transform = '';
    if (direction>0) cards.push(cards.shift());
    else cards.unshift(cards.pop());
    const start = getComputedStyle(cards[0]).transform;
    stack();
    if (!reduced.matches) cards[0].animate([{transform:start,opacity:1},{transform:'none',opacity:1}],{duration:230,easing:'ease-out'});
    busy = false;
  }
  controls.querySelector('button:first-child').onclick = () => turn(-1);
  controls.querySelector('button:last-child').onclick = () => turn(1);
  deck.addEventListener('pointerdown', e => {
    if (busy || !e.isPrimary || e.button!==0) return;
    drag = {id:e.pointerId, x:e.clientX};
    deck.setPointerCapture(e.pointerId);
  });
  deck.addEventListener('pointermove', e => {
    if (e.pointerId!==drag?.id || reduced.matches) return;
    const dx = e.clientX - drag.x;
    cards[0].style.transform = 'translateX('+dx+'px) rotate('+dx*.055+'deg)';
  });
  deck.addEventListener('pointerup', e => {
    if (e.pointerId!==drag?.id) return;
    const dx = e.clientX - drag.x;
    drag = null;
    if (Math.abs(dx)>45 || Math.abs(dx)<7) turn(dx>45?-1:1);
    else cards[0].style.transform = '';
  });
  deck.addEventListener('pointercancel', () => { drag=null; cards[0].style.transform=''; });
  stack();
  root.classList.add('ab-ready');

  // Scroll distance drives the split and the three alternating columns, in either direction.
  const split = find('.ab-split'), quotes = find('.ab-quotes'), title = find('#quotes-title');
  const header = find('header'), stage = find('.ab-quote-stage'), focus = find('.ab-quote-focus');
  const streams = Array.from(document.querySelectorAll('.ab-stream'));
  const surfaces = Array.from(document.querySelectorAll('main > .ab-light, .ab-split, .ab-values'));
  const clamp = v => Math.max(0,Math.min(1,v));
  const smooth = t => t*t*(3-2*t);
  const progress = element => {
    const r = element.getBoundingClientRect();
    return clamp(-r.top/Math.max(1,r.height-element.firstElementChild.offsetHeight));
  };
  let frame = 0, pinned = false;
  function render() {
    frame = 0;
    const light = surfaces.find(section => {
      const r = section.getBoundingClientRect();
      return r.top <= 44 && r.bottom > 44;
    });
    const amount = pinned ? smooth(clamp((progress(split)-.11)/.74)) : 0;
    document.body.classList.toggle('white-services', light===split ?
      (pinned ? amount>.89 : find('.ab-values').getBoundingClientRect().top<=44) : !!light);
    if (pinned) split.style.setProperty('--slide', (amount*100)+'%');
    if (reduced.matches) return;

    const bounds = stage.getBoundingClientRect();
    const height = bounds.height;
    if (bounds.top >= height || bounds.bottom <= 0) return;
    const section = quotes.getBoundingClientRect();
    const distance = Math.max(0,-section.top);
    const zoomDistance = height * .63;
    const grow = smooth(clamp(distance / zoomDistance));
    const enter = smooth(clamp((.45 - bounds.top / height) / .23));
    const dim = smooth(clamp((distance - zoomDistance) / (height * .34)));
    const travel = clamp((distance - zoomDistance) / Math.max(1,section.height-height-zoomDistance));

    // The focus frame stays stationary. Only the text size changes.
    focus.style.setProperty('--entry', -Math.max(0,bounds.top)+'px');
    title.style.setProperty('--zoom', .34 + .66*grow);
    focus.style.opacity = enter * (1-.82*dim) * (1-smooth(clamp((travel-.91)/.09)));
    streams.forEach((column,i) => {
      const phase = i===1 ? 1-travel : travel;
      column.style.transform = 'translate3d(0,'+(height-phase*(height+column.offsetHeight))+'px,0)';
    });
  }
  function queue() { if (!frame) frame=requestAnimationFrame(render); }
  function resize() {
    const values = find('.ab-values .ab-wrap');
    pinned = !reduced.matches && innerHeight >= 540 && values.offsetHeight+112 <= innerHeight;
    root.classList.toggle('ab-pinned',pinned);
    root.classList.toggle('ab-reviews-moving', !reduced.matches);
    if (reduced.matches) {
      focus.removeAttribute('style');
      title.removeAttribute('style');
      streams.forEach(column => column.style.removeProperty('transform'));
    } else {
      quotes.style.setProperty('--header-height',header.getBoundingClientRect().bottom+'px');
      const longest = Math.max(...streams.map(column => column.offsetHeight));
      quotes.style.setProperty('--review-travel', (longest + stage.offsetHeight)*1.22+'px');
    }
    queue();
  }
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',resize);
  const layout = new ResizeObserver(resize);
  [header,stage,...streams,find('.ab-values .ab-wrap')].forEach(el => layout.observe(el));
  reduced.addEventListener('change', () => {
    if (reduced.matches) finishNumbers();
    resize();
  });
  resize();
})();
