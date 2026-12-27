// Group-buy page (mock-up): quantity steppers and an order list kept in this browser.
// "Place order" opens a short contact form and posts the list to /api/inquiry, which emails it
// to COMMECT. There is no payment.
(() => {
  'use strict';
  const root = document.querySelector('[data-groupbuy]');
  const source = document.getElementById('groupbuy-data');
  if (!root || !source) return;
  const { lots, t } = JSON.parse(source.textContent);
  const byId = new Map(lots.map(lot => [lot.id, lot]));
  const KEY = 'commect-groupbuy-cart';
  const number = n => n.toLocaleString('en-US');
  const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);
  const money = n => fill(t.money, { n: number(n) });
  const now = Date.now();
  const closed = lot => lot.closed || new Date(`${lot.deadline}T23:59:59+09:00`).getTime() < now;
  const room = lot => closed(lot) ? 0 : lot.max;

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY)) || {};
      const clean = {};
      for (const [id, value] of Object.entries(raw)) {
        const lot = byId.get(id);
        const n = Math.floor(Number(value));
        if (lot && n >= 1 && room(lot)) clean[id] = Math.min(n, room(lot));
      }
      return clean;
    } catch { return {}; }
  }
  let cart = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* private mode: keep in memory */ } }

  const list = root.querySelector('[data-cart-items]');
  const empty = root.querySelector('[data-cart-empty]');
  const summary = root.querySelector('[data-cart-summary]');
  const cartStatus = root.querySelector('[data-cart-status]');
  const bar = document.querySelector('[data-cart-bar]');

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function stepButton(step, label) {
    const button = el('button', '', step < 0 ? '−' : '+');
    button.type = 'button';
    button.dataset.step = String(step);
    button.setAttribute('aria-label', label);
    return button;
  }

  function render() {
    const ids = Object.keys(cart);
    list.replaceChildren(...ids.map(id => {
      const lot = byId.get(id);
      const n = cart[id];
      const item = el('li', 'cart-item');
      item.dataset.id = id;
      const head = el('div', 'cart-item-head');
      const name = el('p', 'cart-item-name');
      name.append(el('span', '', lot.origin), el('strong', '', lot.name));
      const remove = el('button', 'cart-remove', t.remove);
      remove.type = 'button';
      remove.dataset.remove = '';
      remove.setAttribute('aria-label', `${lot.name} ${t.remove}`);
      const thumb = el('img', 'cart-thumb');
      thumb.src = lot.thumbnail;
      thumb.alt = '';
      thumb.width = 56;
      thumb.height = 56;
      head.append(thumb, name, remove);
      const foot = el('div', 'cart-item-foot');
      const stepper = el('div', 'stepper stepper-small');
      const value = el('output', '', String(n));
      value.setAttribute('aria-label', t.quantity);
      stepper.append(stepButton(-1, t.decrease), value, stepButton(1, t.increase));
      const amount = el('p', 'cart-item-amount');
      amount.append(el('span', '', fill(t.line, { n, kg: number(n * lot.packing) })), el('strong', '', money(n * lot.packing * lot.price)));
      foot.append(stepper, amount);
      item.append(head, foot);
      return item;
    }));
    const bags = ids.reduce((sum, id) => sum + cart[id], 0);
    const kg = ids.reduce((sum, id) => sum + cart[id] * byId.get(id).packing, 0);
    const amount = ids.reduce((sum, id) => sum + cart[id] * byId.get(id).packing * byId.get(id).price, 0);
    empty.hidden = ids.length > 0;
    summary.hidden = ids.length === 0;
    summary.querySelector('[data-total-bags]').textContent = fill(t.totalBagsValue, { n: number(bags) });
    summary.querySelector('[data-total-kg]').textContent = fill(t.totalKgValue, { n: number(kg) });
    summary.querySelector('[data-total-amount]').textContent = money(amount);
    if (bar) {
      bar.hidden = ids.length === 0;
      bar.querySelector('span').textContent = fill(t.bar, { n: number(bags), amount: money(amount) });
    }
    root.querySelectorAll('[data-lot]').forEach(card => {
      const n = cart[card.dataset.lot] || 0;
      const note = card.querySelector('[data-in-cart]');
      note.textContent = n ? fill(t.inCart, { n }) : '';
      note.hidden = !n;
    });
  }
  function setQuantity(id, n) {
    const lot = byId.get(id);
    if (n < 1) delete cart[id];
    else cart[id] = Math.min(n, room(lot));
    cartStatus.textContent = '';
    cartStatus.classList.remove('is-error');
    save();
    render();
  }

  root.querySelectorAll('[data-lot]').forEach(card => {
    const lot = byId.get(card.dataset.lot);
    const input = card.querySelector('input');
    const status = card.querySelector('[data-lot-status]');
    const add = card.querySelector('[data-add]');
    if (closed(lot)) {
      card.querySelector('[data-deadline]').textContent = t.closed;
      card.querySelectorAll('button, input').forEach(control => { control.disabled = true; });
      add.textContent = t.closed;
      return;
    }
    const days = Math.floor((new Date(`${lot.deadline}T23:59:59+09:00`).getTime() - now) / 86400000);
    card.querySelector('[data-dday]').textContent = days > 0 ? `D-${days}` : 'D-DAY';
    const clamp = value => Math.min(Math.max(Math.floor(Number(value)) || 1, 1), lot.max);
    card.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => {
      input.value = clamp(Number(input.value) + Number(button.dataset.step));
    }));
    input.addEventListener('change', () => { input.value = clamp(input.value); });
    add.addEventListener('click', () => {
      const left = lot.max - (cart[lot.id] || 0);
      const n = Math.min(clamp(input.value), left);
      if (n < 1) { status.textContent = t.full; return; }
      setQuantity(lot.id, (cart[lot.id] || 0) + n);
      status.textContent = fill(t.added, { n });
      input.value = 1;
    });
  });

  list.addEventListener('click', event => {
    const item = event.target.closest('.cart-item');
    if (!item) return;
    const id = item.dataset.id;
    if (event.target.closest('[data-remove]')) setQuantity(id, 0);
    const step = event.target.closest('[data-step]');
    if (step) {
      const direction = Number(step.dataset.step);
      setQuantity(id, cart[id] + direction);
      // The list is rebuilt, so put the focus back on the same control.
      list.querySelector(`[data-id="${id}"] [data-step="${direction}"]`)?.focus();
    }
  });
  root.querySelector('[data-clear]').addEventListener('click', () => {
    cart = {};
    notify('');
    showForm(false);
    save();
    render();
  });

  // Order request: contact details + the order list, emailed through /api/inquiry.
  const checkout = root.querySelector('[data-checkout]');
  const form = root.querySelector('[data-order-form]');
  const submit = form.querySelector('[data-submit]');
  const submitLabel = submit.querySelector('span');
  const openedAt = Date.now();   // the server ignores forms submitted implausibly fast
  let pending = false;
  function notify(message, error = false) {
    cartStatus.textContent = message;
    cartStatus.classList.toggle('is-error', error);
    if (message) cartStatus.focus({ preventScroll: true });
  }
  function showForm(show) {
    form.hidden = !show;
    checkout.hidden = show;
  }
  checkout.addEventListener('click', () => {
    notify('');
    showForm(true);
    form.elements.namedItem('company').focus();
  });
  form.addEventListener('input', event => {
    event.target.removeAttribute('aria-invalid');
    if (event.target.setCustomValidity) event.target.setCustomValidity('');
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending) return;
    const items = Object.entries(cart).map(([id, bags]) => ({ id, bags }));
    if (!items.length) return;
    const data = new FormData(form);
    const payload = Object.fromEntries(['name', 'company', 'phone', 'email', 'website'].map(key => [key, String(data.get(key) || '').trim()]));
    payload.kind = t.orderKind;
    payload.items = items;
    payload.consent = Boolean(form.elements.namedItem('consent').checked);
    payload.lang = document.documentElement.lang === 'en' ? 'en' : 'ko';
    for (const key of ['name', 'company', 'email', 'phone']) {
      const input = form.elements.namedItem(key);
      input.setCustomValidity(payload[key] ? '' : t.invalid);
      input.setAttribute('aria-invalid', String(!input.validity.valid));
    }
    if (!form.checkValidity()) {
      cartStatus.textContent = t.invalid;
      cartStatus.classList.add('is-error');
      form.reportValidity();
      return;
    }
    if (payload.website) { notify(t.failure, true); return; }
    if (!navigator.onLine) { notify(t.offline, true); return; }
    pending = true;
    submit.disabled = true;
    form.setAttribute('aria-busy', 'true');
    submitLabel.textContent = t.sending;
    notify('');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      payload.elapsed = Date.now() - openedAt;
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload), signal: controller.signal,
      });
      if (response.status === 400) { notify(t.invalid, true); return; }
      if (response.status === 429) { notify(t.busy, true); return; }
      if (!response.ok) throw new Error('Order was not delivered');
      cart = {};
      save();
      render();
      form.reset();
      form.querySelectorAll('[aria-invalid]').forEach(input => input.removeAttribute('aria-invalid'));
      showForm(false);
      notify(t.orderSuccess);
    } catch {
      notify(t.failure, true);   // the order list and the entries stay as they are
    } finally {
      clearTimeout(timeout);
      pending = false;
      submit.disabled = false;
      form.removeAttribute('aria-busy');
      submitLabel.textContent = t.orderSubmit;
    }
  });
  render();
})();
