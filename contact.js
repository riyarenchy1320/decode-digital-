(() => {
  const find = selector => document.querySelector(selector);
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


  const footer = find('.dd-footer');
  function updateHeader() {
    document.body.classList.toggle('white-services', footer.getBoundingClientRect().top > 44);
  }
  addEventListener('scroll', updateHeader, {passive:true});
  addEventListener('resize', updateHeader);
  updateHeader();

  const form = find('#enquiry form');
  const name = form.elements.namedItem('name');
  const message = form.elements.namedItem('message');
  const phone = form.elements.namedItem('phone');
  function validate() {
    name.setCustomValidity(name.value && !name.value.trim() ? 'Enter your name.' : '');
    message.setCustomValidity(message.value && !message.value.trim() ? 'Tell us a little about your project.' : '');
    const digits = phone.value.replace(/[^0-9]/g, '');
    const invalid = digits.length < 7 || digits.length > 15 || /[^0-9+() .-]/.test(phone.value);
    phone.setCustomValidity(phone.value.trim() && invalid ? 'Enter a valid phone number or leave this field blank.' : '');
  }
  const send = form.querySelector('button[type=submit]');
  const label = send.querySelector('.send-label');
  const status = form.querySelector('[role=status]');
  const inbox = find('.contact-details a[href^="mailto:"]');
  form.addEventListener('input', () => {
    validate();
    status.textContent = '';
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (send.disabled) return;
    validate();
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    if (data.get('_honey')) return;
    const services = data.getAll('service');
    data.delete('service');
    if (services.length) data.set('services', services.join(', '));

    const fields = form.querySelectorAll('input, textarea');
    fields.forEach(field => { field.disabled = true; });
    send.disabled = true;
    label.textContent = 'Sending…';
    status.textContent = '';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
        signal: controller.signal
      });
      if (!response.ok) throw new Error('Request failed');
      const result = await response.json();
      if (result.success !== true && result.success !== 'true') throw new Error('Enquiry rejected');
      form.reset();
      status.textContent = 'Thanks for getting in touch. We’ll reply by email.';
    } catch {
      status.replaceChildren('We couldn’t confirm your message. Try again or email ', inbox.cloneNode(true), '.');
    } finally {
      clearTimeout(timeout);
      fields.forEach(field => { field.disabled = false; });
      send.disabled = false;
      label.textContent = 'Send message';
    }
  });
  send.disabled = false;
})();
