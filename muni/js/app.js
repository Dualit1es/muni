/* ==========================================================================
   MUNI — site script (no dependencies)
   Sections: 1 helpers · 2 menu data · 3 cart · 4 UI bits · 5 customizer
             6 product lists · 7 forms/auth · 8 page controllers
   NOTE: sign-in, orders and payment are stored in the browser only so the
   whole flow can be clicked through. Swap the marked "BACKEND" spots for
   real API calls before taking real orders or payments.
   ========================================================================== */
(() => {
  'use strict';

  /* ---------- 1. Helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const peso = (n) => {
    const v = Math.round(n * 100) / 100;
    return '₱' + v.toLocaleString('en-PH', { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 });
  };
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } },
  };
  const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const X_ICON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  /* ---------- 2. Menu data (SAMPLE — edit names, prices, dietary tags) ---------- */
  const ICONS = {
    hot: '<svg viewBox="0 0 120 120" aria-hidden="true"><g class="steam" fill="none" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"><path d="M44 32c-6-6 6-10 0-20"/><path d="M60 32c-6-6 6-10 0-20"/><path d="M76 32c-6-6 6-10 0-20"/></g><ellipse cx="60" cy="110" rx="46" ry="5" fill="#3a2418" opacity=".2"/><path d="M94 54h6a13 13 0 0 1 0 26H90" fill="none" stroke="#fffaf0" stroke-width="7" stroke-linecap="round"/><path d="M24 46h72v30a32 32 0 0 1-32 32H56a32 32 0 0 1-32-32z" fill="#fffaf0"/><ellipse cx="60" cy="46" rx="36" ry="6" fill="#5a3320"/></svg>',
    iced: '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M78 6L70 40" stroke="#c1432f" stroke-width="5" stroke-linecap="round"/><path d="M30 34h60l-7 70a6 6 0 0 1-6 5H43a6 6 0 0 1-6-5z" fill="#fffaf0" fill-opacity=".55" stroke="#fffaf0" stroke-width="4" stroke-linejoin="round"/><path d="M34 52h52l-4 50H38z" fill="#6b3d22"/><g fill="#fffaf0" fill-opacity=".8"><rect x="44" y="58" width="16" height="16" rx="3" transform="rotate(-10 52 66)"/><rect x="62" y="70" width="16" height="16" rx="3" transform="rotate(12 70 78)"/></g></svg>',
    tea: '<svg viewBox="0 0 120 120" aria-hidden="true"><g class="steam" fill="none" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"><path d="M52 32c-6-6 6-10 0-20"/><path d="M68 32c-6-6 6-10 0-20"/></g><ellipse cx="60" cy="110" rx="46" ry="5" fill="#3a2418" opacity=".2"/><path d="M94 54h6a13 13 0 0 1 0 26H90" fill="none" stroke="#fffaf0" stroke-width="7" stroke-linecap="round"/><path d="M24 46h72v30a32 32 0 0 1-32 32H56a32 32 0 0 1-32-32z" fill="#fffaf0"/><ellipse cx="60" cy="46" rx="36" ry="6" fill="#7a9a4e"/><path d="M60 52c-14 6-18 18-12 28 12-2 20-14 12-28z" fill="#4e6b4a"/></svg>',
    pastry: '<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="102" rx="46" ry="5" fill="#3a2418" opacity=".2"/><path d="M14 80C14 50 36 30 60 30s46 20 46 50c-8-4-14-12-14-12s-6 12-16 12-10-10-16-10-6 10-16 10-14-8-16-12-12 12-14 12z" fill="#c98a45"/><path d="M34 46c10-8 42-8 52 0M28 62c14-10 50-10 64 0" fill="none" stroke="#8d5524" stroke-width="4" stroke-linecap="round"/><path d="M42 40c6 8 8 20 4 30M60 36v34M78 40c-6 8-8 20-4 30" fill="none" stroke="#a96a2d" stroke-width="3" stroke-linecap="round"/></svg>',
    cookie: '<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="104" rx="42" ry="5" fill="#3a2418" opacity=".2"/><circle cx="60" cy="60" r="42" fill="#d9a35b"/><g fill="#5a3320"><circle cx="44" cy="46" r="5.5"/><circle cx="76" cy="44" r="5"/><circle cx="62" cy="64" r="6"/><circle cx="42" cy="76" r="5"/><circle cx="80" cy="76" r="5.5"/><circle cx="58" cy="38" r="3.5"/></g></svg>',
  };


  // More illustrations, one per kind of item, so the menu does not look repetitive.
  Object.assign(ICONS, {
    latte: ICONS.hot.replace('<ellipse cx="60" cy="46" rx="36" ry="6" fill="#5a3320"/>', '<ellipse cx="60" cy="46" rx="36" ry="6" fill="#a8683d"/><path d="M60 49c-5-5-12-2-9 3l9 6 9-6c3-5-4-8-9-3z" fill="#fffaf0"/>'),
    chai: ICONS.tea.replace('#7a9a4e', '#a8683d').replace('<path d="M60 52c-14 6-18 18-12 28 12-2 20-14 12-28z" fill="#4e6b4a"/>', '<path d="M60 54l5 9 10 1-7 7 2 10-10-5-10 5 2-10-7-7 10-1z" fill="#8d5524"/>'),
    cortado: '<svg viewBox="0 0 120 120" aria-hidden="true"><g class="steam" fill="none" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"><path d="M52 30c-6-6 6-10 0-18"/><path d="M68 30c-6-6 6-10 0-18"/></g><ellipse cx="60" cy="108" rx="38" ry="5" fill="#3a2418" opacity=".2"/><path d="M34 38h52l-5 62a6 6 0 0 1-6 5H45a6 6 0 0 1-6-5z" fill="#fffaf0" fill-opacity=".55" stroke="#fffaf0" stroke-width="4" stroke-linejoin="round"/><path d="M38 56h44l-3 42H41z" fill="#c68b59"/><path d="M38 56h44l-1 16H39z" fill="#6b3d22"/></svg>',
    tonic: '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M78 6L70 40" stroke="#c1432f" stroke-width="5" stroke-linecap="round"/><path d="M30 34h60l-7 70a6 6 0 0 1-6 5H43a6 6 0 0 1-6-5z" fill="#fffaf0" fill-opacity=".55" stroke="#fffaf0" stroke-width="4" stroke-linejoin="round"/><path d="M34 52h52l-4 50H38z" fill="#b8844a"/><path d="M34 52h52l-1 12H35z" fill="#5a3320"/><g fill="#fffaf0" fill-opacity=".8"><rect x="44" y="68" width="14" height="14" rx="3" transform="rotate(-10 51 75)"/><rect x="64" y="80" width="14" height="14" rx="3" transform="rotate(12 71 87)"/></g><circle cx="88" cy="36" r="13" fill="#f2d45c" stroke="#fffaf0" stroke-width="3"/><path d="M88 24v24M76 36h24M79.5 27.5l17 17M96.5 27.5l-17 17" stroke="#fffaf0" stroke-width="1.6" opacity=".8"/></svg>',
    croissant: '<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="104" rx="46" ry="5" fill="#3a2418" opacity=".2"/><path d="M8 82c2-26 16-44 34-48 5 14 5 30-2 46-10 3-22 3-32 2z" fill="#c98a45"/><path d="M112 82c-2-26-16-44-34-48-5 14-5 30 2 46 10 3 22 3 32 2z" fill="#c98a45"/><path d="M36 86c-5-28 2-52 24-54s29 26 24 54c-15 7-33 7-48 0z" fill="#dba25a"/><path d="M42 46c9 10 9 26 4 40M60 36v52M78 46c-9 10-9 26-4 40" fill="none" stroke="#a96a2d" stroke-width="3.5" stroke-linecap="round"/></svg>',
    bun: '<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="104" rx="46" ry="5" fill="#3a2418" opacity=".2"/><path d="M14 80c0-28 20-46 46-46s46 18 46 46c0 12-18 20-46 20S14 92 14 80z" fill="#e2b06a"/><path d="M24 70c12-8 60-8 72 0M22 84c14-8 62-8 76 0" fill="none" stroke="#b9803c" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="60" cy="50" rx="30" ry="11" fill="#fffaf0" opacity=".92"/><g fill="#f4d98a"><circle cx="46" cy="49" r="3"/><circle cx="60" cy="46" r="3"/><circle cx="74" cy="50" r="3"/><circle cx="54" cy="54" r="2.5"/><circle cx="68" cy="54" r="2.5"/></g></svg>',
    loaf: '<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="104" rx="46" ry="5" fill="#3a2418" opacity=".2"/><path d="M14 98V62c0-22 20-34 46-34s46 12 46 34v36z" fill="#8d5524"/><path d="M24 98V64c0-15 16-25 36-25s36 10 36 25v34z" fill="#e6bb74"/><g fill="#b9803c"><circle cx="44" cy="62" r="2.6"/><circle cx="62" cy="54" r="2.6"/><circle cx="78" cy="66" r="2.6"/><circle cx="54" cy="78" r="2.6"/><circle cx="72" cy="86" r="2.6"/><circle cx="38" cy="86" r="2.6"/></g></svg>',
    brownie: '<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="104" rx="46" ry="5" fill="#3a2418" opacity=".2"/><path d="M18 52l48-12 38 14v40L56 98 18 86z" fill="#3b2013"/><path d="M18 52l48-12 38 14-46 14z" fill="#5a3320"/><path d="M30 54l24-6M62 52l22 6M48 60l26 6" stroke="#7a4a2d" stroke-width="2.5" stroke-linecap="round"/><g fill="#f0d9a8"><ellipse cx="44" cy="56" rx="6" ry="3" transform="rotate(-14 44 56)"/><ellipse cx="68" cy="52" rx="6" ry="3" transform="rotate(10 68 52)"/><ellipse cx="82" cy="60" rx="6" ry="3" transform="rotate(-8 82 60)"/></g></svg>',
    oatcookie: '<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="104" rx="42" ry="5" fill="#3a2418" opacity=".2"/><circle cx="60" cy="60" r="42" fill="#d8b27a"/><g fill="#5b3a5a"><ellipse cx="44" cy="46" rx="6" ry="4.5"/><ellipse cx="78" cy="46" rx="5.5" ry="4"/><ellipse cx="62" cy="66" rx="6" ry="4.5"/><ellipse cx="42" cy="78" rx="5" ry="4"/><ellipse cx="80" cy="76" rx="5.5" ry="4"/></g><g stroke="#f5e3bd" stroke-width="3" stroke-linecap="round"><path d="M56 38l5 3M70 56l6 2M50 58l4 4M60 82l5-2M88 62l3 4"/></g></svg>',
  });
  // A soft tint per item, blended into the card colour so it works in light and dark mode.
  const TONES = { hot: '#d9a874', latte: '#e0b27a', iced: '#c9b08a', tonic: '#cfd6a3', cortado: '#e2b6a0', tea: '#a9c98a', chai: '#d9a27a', croissant: '#f0c068', bun: '#f2b6a6', loaf: '#e0a85a', brownie: '#c79a7a', cookie: '#e6b96a', oatcookie: '#d9b6d0', pastry: '#f0c068' };

  const SIZES = [{ id: 'small', label: 'Small', extra: -15 }, { id: 'regular', label: 'Regular', extra: 0 }, { id: 'large', label: 'Large', extra: 25 }];
  const MILKS = [{ id: 'whole', label: 'Whole', extra: 0 }, { id: 'oat', label: 'Oat', extra: 25 }, { id: 'almond', label: 'Almond', extra: 25 }, { id: 'soy', label: 'Soy', extra: 20 }];
  const SWEET = [{ id: '0', label: 'None' }, { id: '50', label: 'Half' }, { id: '100', label: 'Regular' }];
  const SHOT_PRICE = 30;
  const DELIVERY_FEE = 49;
  const PROMOS = { MUNI10: { pct: 10, label: '10% off' }, WELCOME: { flat: 50, label: '₱50 off' } };
  const REWARD_LADDER = [{ pts: 100, name: 'a free hot coffee' }, { pts: 150, name: 'a free cold brew' }, { pts: 250, name: 'a seasonal drink' }];

  // Add `img: 'images/your-photo.jpg'` to any product to show a real photo instead of the illustration.
  const PRODUCTS = [
    { id: 'classic-latte', name: 'Classic latte', cat: 'coffee', temp: 'Hot', price: 140, icon: 'latte', best: true, milk: true, diet: [], desc: 'Smooth espresso and silky steamed milk. The cozy classic.' },
    { id: 'cold-brew', name: 'Cold brew', cat: 'coffee', temp: 'Iced', price: 150, icon: 'iced', best: true, milk: false, diet: ['vegan', 'dairy-free', 'gluten-free', 'low-sugar'], desc: 'Steeped slowly for a smooth, strong cup. Poured over ice.' },
    { id: 'maple-latte', name: 'Maple latte', cat: 'coffee', temp: 'Seasonal', price: 165, icon: 'latte', best: true, milk: true, diet: ['gluten-free'], desc: 'Espresso, steamed milk and a drizzle of warm maple.' },
    { id: 'flat-white', name: 'Flat white', cat: 'coffee', temp: 'Hot', price: 150, icon: 'latte', best: true, milk: true, diet: ['gluten-free'], desc: 'Double ristretto with velvety microfoam.' },
    { id: 'vanilla-oat', name: 'Vanilla oat latte', cat: 'coffee', temp: 'Hot', price: 160, icon: 'latte', best: true, milk: true, defaultMilk: 'oat', diet: ['vegan', 'dairy-free'], desc: 'Espresso, oat milk and a hug of vanilla.' },
    { id: 'espresso-tonic', name: 'Espresso tonic', cat: 'coffee', temp: 'Iced', price: 155, icon: 'tonic', best: true, milk: false, diet: ['vegan', 'dairy-free', 'gluten-free', 'low-sugar'], desc: 'Bright, bubbly and refreshing. Espresso over tonic and ice.' },
    { id: 'cortado', name: 'MUNI signature cortado', cat: 'coffee', temp: 'Hot', price: 130, icon: 'cortado', sizes: false, milk: true, diet: ['gluten-free'], desc: 'Equal parts espresso and warm milk, served in a 4 oz glass.' },
    { id: 'matcha-latte', name: 'Matcha latte', cat: 'tea', temp: 'Hot', price: 170, icon: 'tea', milk: true, defaultMilk: 'oat', diet: ['vegan', 'dairy-free'], desc: 'Ceremonial-grade matcha whisked with steamed milk.' },
    { id: 'spiced-chai', name: 'Spiced chai', cat: 'tea', temp: 'Hot', price: 150, icon: 'chai', milk: true, diet: ['gluten-free'], desc: 'Black tea simmered with cinnamon, cardamom and ginger.' },
    { id: 'butter-croissant', name: 'Butter croissant', cat: 'pastry', temp: '', price: 95, icon: 'croissant', diet: [], desc: 'Flaky, golden and baked fresh every morning.' },
    { id: 'ensaymada', name: 'Ensaymada', cat: 'pastry', temp: '', price: 110, icon: 'bun', diet: [], desc: 'Soft, buttery brioche topped with sugar and cheese.' },
    { id: 'banana-bread', name: 'Banana bread', cat: 'pastry', temp: '', price: 105, icon: 'loaf', diet: [], desc: 'Moist, spiced and wonderful with a flat white.' },
    { id: 'choc-cookie', name: 'Chocolate chip cookie', cat: 'pastry', temp: '', price: 85, icon: 'cookie', diet: [], desc: 'Crisp edges, gooey middle, big chocolate chunks.' },
    { id: 'oat-cookie', name: 'Oat & raisin cookie', cat: 'pastry', temp: '', price: 90, icon: 'oatcookie', diet: ['vegan', 'dairy-free'], desc: 'Chewy, plant-based and not too sweet.' },
    { id: 'almond-brownie', name: 'Almond flour brownie', cat: 'pastry', temp: '', price: 100, icon: 'brownie', diet: ['gluten-free'], desc: 'Fudgy, rich and made without wheat flour.' },
  ];
  const byId = (id) => PRODUCTS.find((p) => p.id === id);
  const isDrink = (p) => p.cat !== 'pastry';
  const DIET_LABEL = { vegan: 'Vegan', 'dairy-free': 'Dairy-free', 'gluten-free': 'Gluten-free', 'low-sugar': 'Low sugar' };

  const defaults = (p) => ({
    size: 'regular',
    milk: p.milk ? (p.defaultMilk || 'whole') : '',
    sweet: '100',
    shot: false,
    warm: false,
  });
  const unitPrice = (p, c) => {
    let n = p.price;
    if (isDrink(p) && p.sizes !== false) n += (SIZES.find((s) => s.id === c.size) || { extra: 0 }).extra;
    if (p.milk) n += (MILKS.find((m) => m.id === c.milk) || { extra: 0 }).extra;
    if (c.shot) n += SHOT_PRICE;
    return n;
  };
  const describe = (p, c) => {
    const bits = [];
    if (isDrink(p) && p.sizes !== false) bits.push((SIZES.find((s) => s.id === c.size) || SIZES[1]).label);
    if (p.milk && c.milk) bits.push((MILKS.find((m) => m.id === c.milk) || MILKS[0]).label + ' milk');
    if (isDrink(p) && c.sweet !== '100') bits.push((c.sweet === '0' ? 'No' : 'Half') + ' sugar');
    if (c.shot) bits.push('Extra shot');
    if (c.warm) bits.push('Warmed');
    return bits.join(' · ');
  };
  const lineKey = (id, c) => [id, c.size, c.milk, c.sweet, c.shot ? 1 : 0, c.warm ? 1 : 0].join('|');

  /* ---------- 3. Cart ---------- */
  const Cart = {
    lines: [],
    load() {
      const raw = store.get('muni.cart', []);
      this.lines = Array.isArray(raw) ? raw.filter((l) => l && byId(l.id) && l.qty > 0) : [];
    },
    save() {
      store.set('muni.cart', this.lines);
      updateBadges();
      document.dispatchEvent(new CustomEvent('cart:change'));
    },
    add(id, cfg, qty = 1) {
      const key = lineKey(id, cfg);
      const hit = this.lines.find((l) => l.key === key);
      if (hit) hit.qty = Math.min(20, hit.qty + qty);
      else this.lines.push({ key, id, cfg, qty });
      this.save();
    },
    setQty(key, qty) {
      const l = this.lines.find((x) => x.key === key);
      if (!l) return;
      l.qty = Math.max(0, Math.min(20, qty));
      if (l.qty === 0) this.lines = this.lines.filter((x) => x.key !== key);
      this.save();
    },
    remove(key) { this.lines = this.lines.filter((l) => l.key !== key); this.save(); },
    replace(oldKey, id, cfg, qty) {
      const i = this.lines.findIndex((l) => l.key === oldKey);
      const key = lineKey(id, cfg);
      const merge = this.lines.find((l) => l.key === key && l.key !== oldKey);
      if (merge) { merge.qty = Math.min(20, merge.qty + qty); this.lines = this.lines.filter((l) => l.key !== oldKey); }
      else if (i > -1) this.lines[i] = { key, id, cfg, qty };
      this.save();
    },
    clear() { this.lines = []; this.save(); },
    count() { return this.lines.reduce((n, l) => n + l.qty, 0); },
    subtotal() { return this.lines.reduce((n, l) => n + unitPrice(byId(l.id), l.cfg) * l.qty, 0); },
  };
  Cart.load();

  /* ---------- 4. UI bits ---------- */
  function updateBadges(bump) {
    const n = Cart.count();
    $$('[data-cart-count]').forEach((el) => {
      el.textContent = n;
      el.dataset.zero = n === 0 ? 'true' : 'false';
      if (bump) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    });
    $$('[data-basket-link]').forEach((a) => a.setAttribute('aria-label', `Basket, ${n} ${n === 1 ? 'item' : 'items'}`));
  }

  function toast(message, href, linkText) {
    const region = $('#toast-region');
    if (!region) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span>${esc(message)}</span>${href ? `<a href="${href}">${esc(linkText)}</a>` : ''}`;
    region.appendChild(el);
    while (region.children.length > 3) region.firstChild.remove();
    setTimeout(() => el.remove(), 5000);
  }

  function initNav() {
    const btn = $('.nav-toggle');
    const nav = $('#site-nav');
    if (!btn || !nav) return;
    const set = (open) => {
      btn.setAttribute('aria-expanded', String(open));
      if (open) nav.dataset.open = 'true'; else delete nav.dataset.open;
    };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); }
    });
    document.addEventListener('click', (e) => {
      if (btn.getAttribute('aria-expanded') === 'true' && !nav.contains(e.target) && !btn.contains(e.target)) set(false);
    });
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  }

  function initComfort() {
    const root = document.documentElement;
    const mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : { matches: false };
    const isDark = () => root.dataset.theme === 'dark' || (!root.dataset.theme && mq.matches);
    const sync = () => {
      $$('[data-theme-toggle]').forEach((b) => b.setAttribute('aria-pressed', String(isDark())));
      $$('[data-text-toggle]').forEach((b) => b.setAttribute('aria-pressed', String(root.dataset.text === 'large')));
    };
    $$('[data-theme-toggle]').forEach((b) => b.addEventListener('click', () => {
      const next = isDark() ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('muni.theme', next); } catch (e) { /* ignore */ }
      sync();
    }));
    $$('[data-text-toggle]').forEach((b) => b.addEventListener('click', () => {
      if (root.dataset.text === 'large') { delete root.dataset.text; try { localStorage.removeItem('muni.text'); } catch (e) { /* ignore */ } }
      else { root.dataset.text = 'large'; try { localStorage.setItem('muni.text', 'large'); } catch (e) { /* ignore */ } }
      sync();
    }));
    sync();
  }

  let revealObserver;
  function observeReveals() {
    const els = $$('.reveal:not(.in)');
    if (!('IntersectionObserver' in window) || reduceMotion) { els.forEach((el) => el.classList.add('in')); return; }
    revealObserver = revealObserver || new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); revealObserver.unobserve(en.target); } });
    }, { rootMargin: '0px 0px 20% 0px' });
    els.forEach((el) => revealObserver.observe(el));
    // Safety nets so fast scrolling, jumping to a section or printing never leaves empty gaps.
    if (!observeReveals.armed) {
      observeReveals.armed = true;
      let idle;
      const sweep = () => $$('.reveal:not(.in)').forEach((el) => { if (el.getBoundingClientRect().top < innerHeight * 1.2) el.classList.add('in'); });
      addEventListener('scroll', () => { clearTimeout(idle); idle = setTimeout(sweep, 80); }, { passive: true });
      addEventListener('hashchange', () => setTimeout(sweep, 50));
      addEventListener('beforeprint', () => $$('.reveal').forEach((el) => el.classList.add('in')));
      setTimeout(() => $$('.reveal').forEach((el) => el.classList.add('in')), 4000);
    }
  }

  const fmtTime = (hhmm) => {
    const [h, m] = hhmm.split(':').map(Number);
    return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
  };
  function initStoreStatus() {
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    const toMin = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
    $$('.store[data-open]').forEach((card) => {
      const status = $('[data-status]', card);
      if (!status) return;
      const open = mins >= toMin(card.dataset.open) && mins < toMin(card.dataset.close);
      status.dataset.open = String(open);
      status.textContent = open ? `Open now · until ${fmtTime(card.dataset.close)}` : `Closed · opens ${fmtTime(card.dataset.open)}`;
    });
  }

  function initIcons() {
    $$('[data-icon]').forEach((el) => { el.innerHTML = ICONS[el.dataset.icon] || ''; });
  }

  function initGallery() {
    const track = $('[data-gallery-track]');
    if (!track) return;
    $$('[data-gallery]').forEach((b) => b.addEventListener('click', () => {
      track.scrollBy({ left: Number(b.dataset.gallery) * track.clientWidth * 0.8, behavior: reduceMotion ? 'auto' : 'smooth' });
    }));
  }

  /* ---------- 5. Customizer dialog ---------- */
  let dlg;
  const choice = (type, name, value, label, checked, extra) =>
    `<label class="choice"><input type="${type}" name="${name}" value="${value}"${checked ? ' checked' : ''}><span class="choice-box">${label}${extra ? `<span class="choice-extra">${extra}</span>` : ''}</span></label>`;
  const extraTxt = (n) => (n > 0 ? '+' + peso(n) : n < 0 ? '−' + peso(-n) : '');

  function readCfg(form, p) {
    const fd = new FormData(form);
    return {
      size: fd.get('size') || 'regular',
      milk: p.milk ? (fd.get('milk') || 'whole') : '',
      sweet: fd.get('sweet') || '100',
      shot: fd.get('shot') === 'on',
      warm: fd.get('warm') === 'on',
    };
  }

  function openCustomize(p, edit) {
    if (typeof HTMLDialogElement === 'undefined') { addQuick(p); return; }
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.setAttribute('aria-labelledby', 'cz-title');
      document.body.appendChild(dlg);
      dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    }
    const drink = isDrink(p);
    const cfg = edit ? Object.assign({}, edit.cfg) : defaults(p);
    let qty = edit ? edit.qty : 1;
    dlg.innerHTML = `
      <form data-cz novalidate>
        <div class="dialog-head">
          <h2 id="cz-title">${edit ? 'Edit' : 'Customize'} ${esc(p.name)}</h2>
          <button class="icon-btn" type="button" data-close aria-label="Close">${X_ICON}</button>
        </div>
        <div class="dialog-body">
          ${drink && p.sizes !== false ? `<fieldset><legend>Size</legend><div class="choice-group choice-group--row">${SIZES.map((s) => choice('radio', 'size', s.id, s.label, cfg.size === s.id, extraTxt(s.extra))).join('')}</div></fieldset>` : ''}
          ${p.milk ? `<fieldset><legend>Milk</legend><div class="choice-group choice-group--row">${MILKS.map((m) => choice('radio', 'milk', m.id, m.label, cfg.milk === m.id, extraTxt(m.extra))).join('')}</div></fieldset>` : ''}
          ${drink ? `<fieldset><legend>Sweetness</legend><div class="choice-group choice-group--row">${SWEET.map((s) => choice('radio', 'sweet', s.id, s.label, cfg.sweet === s.id)).join('')}</div></fieldset>` : ''}
          ${p.cat === 'coffee' ? `<div class="choice-group">${choice('checkbox', 'shot', 'on', 'Add an extra shot of espresso', cfg.shot, '+' + peso(SHOT_PRICE))}</div>` : ''}
          ${!drink ? `<div class="choice-group">${choice('checkbox', 'warm', 'on', 'Warm it up for me', cfg.warm, 'Free')}</div>` : ''}
          <div class="cluster" style="justify-content:space-between">
            <span class="label" id="cz-qty-l" style="font-weight:800">Quantity</span>
            <div class="stepper" role="group" aria-labelledby="cz-qty-l">
              <button type="button" data-q="-1" aria-label="Decrease quantity">−</button>
              <output data-qty aria-live="polite">${qty}</output>
              <button type="button" data-q="1" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <button class="btn btn--block" type="submit">${edit ? 'Update basket' : 'Add to basket'} · <span data-cz-total></span></button>
        </div>
      </form>`;
    const form = $('form', dlg);
    const total = $('[data-cz-total]', dlg);
    const recalc = () => { total.textContent = peso(unitPrice(p, readCfg(form, p)) * qty); };
    form.addEventListener('change', recalc);
    form.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) dlg.close();
      const q = e.target.closest('[data-q]');
      if (q) { qty = Math.max(1, Math.min(20, qty + Number(q.dataset.q))); $('[data-qty]', dlg).textContent = qty; recalc(); }
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const c = readCfg(form, p);
      if (edit) Cart.replace(edit.key, p.id, c, qty); else Cart.add(p.id, c, qty);
      dlg.close();
      if (edit) toast(`Updated ${p.name}`);
      else { updateBadges(true); toast(`Added ${qty > 1 ? qty + ' × ' : ''}${p.name} to your basket`, 'basket.html', 'View basket'); }
    });
    recalc();
    dlg.showModal();
  }

  function addQuick(p) {
    Cart.add(p.id, defaults(p), 1);
    updateBadges(true);
    toast(`Added ${p.name} to your basket`, 'basket.html', 'View basket');
  }

  document.addEventListener('click', (e) => {
    const q = e.target.closest('[data-quick-add]');
    if (q) { const p = byId(q.dataset.quickAdd); if (p) addQuick(p); return; }
    const c = e.target.closest('[data-customize]');
    if (c) { const p = byId(c.dataset.customize); if (p) openCustomize(p); }
  });

  /* ---------- 6. Product lists ---------- */
  function productCard(p, reveal = true) {
    const drink = isDrink(p);
    const tags = p.diet.map((d) => `<span class="tag">${DIET_LABEL[d]}</span>`).join('');
    return `
    <article class="card product${reveal ? ' reveal' : ''}" data-cat="${p.cat}">
      <div class="product-media" style="--tone:${TONES[p.icon] || 'transparent'}">
        ${p.img ? `<img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy">` : ICONS[p.icon]}
        ${p.temp ? `<span class="tag tag--accent product-badge">${p.temp}</span>` : ''}
      </div>
      <div class="product-body">
        <h3>${esc(p.name)}</h3>
        <p class="product-desc">${esc(p.desc)}</p>
        ${tags ? `<div class="product-tags">${tags}</div>` : ''}
        <div class="product-foot">
          <span class="price">${peso(p.price)}</span>
          <div class="product-actions">
            <button class="btn btn--small" type="button" data-quick-add="${p.id}" aria-label="Add to basket: ${esc(p.name)}">Add to basket</button>
            ${drink ? `<button class="btn btn--secondary btn--small" type="button" data-customize="${p.id}" aria-label="Customize ${esc(p.name)}">Customize</button>` : ''}
          </div>
        </div>
      </div>
    </article>`;
  }

  function initBestsellers() {
    const el = $('[data-products="bestsellers"]');
    if (el) el.innerHTML = PRODUCTS.filter((p) => p.best).slice(0, 6).map((p) => productCard(p)).join('');
  }

  function initBuilder() {
    const form = $('[data-builder]');
    if (!form) return;
    const sel = $('[data-builder-drink]', form);
    const sizesWrap = $('[data-builder-sizes]', form);
    const milksWrap = $('[data-builder-milks]', form);
    const milkFs = $('[data-builder-milk-wrap]', form);
    const price = $('[data-builder-price]', form);
    const drinks = PRODUCTS.filter(isDrink);
    sel.innerHTML = drinks.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
    const current = () => byId(sel.value);
    const cfgNow = (p) => {
      const fd = new FormData(form);
      return { size: fd.get('b-size') || 'regular', milk: p.milk ? (fd.get('b-milk') || defaults(p).milk) : '', sweet: '100', shot: false, warm: false };
    };
    const renderOptions = () => {
      const p = current();
      const d = defaults(p);
      sizesWrap.closest('fieldset').hidden = p.sizes === false;
      sizesWrap.innerHTML = SIZES.map((s) => choice('radio', 'b-size', s.id, s.label, s.id === d.size, extraTxt(s.extra))).join('');
      milkFs.hidden = !p.milk;
      milksWrap.innerHTML = p.milk ? MILKS.map((m) => choice('radio', 'b-milk', m.id, m.label, m.id === d.milk, extraTxt(m.extra))).join('') : '';
      recalc();
    };
    const recalc = () => { const p = current(); price.textContent = peso(unitPrice(p, cfgNow(p))); };
    sel.addEventListener('change', renderOptions);
    form.addEventListener('change', (e) => { if (e.target !== sel) recalc(); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const p = current();
      Cart.add(p.id, cfgNow(p), 1);
      updateBadges(true);
      toast(`Added ${p.name} to your basket`, 'basket.html', 'View basket');
    });
    renderOptions();
  }

  function initMenuPage() {
    const grid = $('[data-products="menu"]');
    const filters = $('[data-menu-filters]');
    if (!grid || !filters) return;
    const q = $('#menu-q');
    const count = $('[data-menu-count]');
    const empty = $('[data-menu-empty]');
    const state = { q: '', cat: 'all', diets: new Set() };
    const render = () => {
      const term = state.q.trim().toLowerCase();
      const list = PRODUCTS.filter((p) =>
        (state.cat === 'all' || p.cat === state.cat) &&
        [...state.diets].every((d) => p.diet.includes(d)) &&
        (!term || (p.name + ' ' + p.desc + ' ' + p.cat + ' ' + p.temp).toLowerCase().includes(term)));
      grid.innerHTML = list.map((p) => productCard(p, false)).join('');
      empty.hidden = list.length > 0;
      count.textContent = list.length === 0 ? 'No items found.' : `Showing ${list.length} of ${PRODUCTS.length} items`;
    };
    filters.addEventListener('submit', (e) => e.preventDefault());
    q.addEventListener('input', () => { state.q = q.value; render(); });
    $('[data-cat-chips]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-cat]'); if (!b) return;
      state.cat = b.dataset.cat;
      $$('[data-cat]', filters).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      render();
    });
    $('[data-diet-chips]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-diet]'); if (!b) return;
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(on));
      on ? state.diets.add(b.dataset.diet) : state.diets.delete(b.dataset.diet);
      render();
    });
    $('[data-clear-filters]').addEventListener('click', () => {
      state.q = ''; state.cat = 'all'; state.diets.clear(); q.value = '';
      $$('[data-cat]', filters).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.cat === 'all')));
      $$('[data-diet]', filters).forEach((x) => x.setAttribute('aria-pressed', 'false'));
      render(); q.focus();
    });
    render();
  }

  /* ---------- 7. Forms & auth ---------- */
  const getUser = () => store.get('muni.user', null);
  const saveUser = (u) => store.set('muni.user', u);
  const nameFromEmail = (email) => {
    const s = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
    return s ? s.replace(/\b\w/g, (c) => c.toUpperCase()) : 'Friend';
  };

  function initAuthLinks() {
    const u = getUser();
    if (!u) return;
    $$('[data-auth-link]').forEach((a) => { a.textContent = 'My account'; a.setAttribute('href', 'account.html'); });
  }

  const labelOf = (el) => {
    const l = el.id && $(`label[for="${el.id}"]`);
    return l ? l.textContent.replace(/\(optional\)/i, '').trim().toLowerCase() : 'this field';
  };
  function setError(el, msg) {
    const wrap = el.closest('.field');
    const err = el.id && document.getElementById(el.id + '-err');
    if (!wrap || !err) return !msg;
    if (msg) { el.setAttribute('aria-invalid', 'true'); wrap.classList.add('has-error'); err.textContent = msg; }
    else { el.removeAttribute('aria-invalid'); wrap.classList.remove('has-error'); err.textContent = ''; }
    return !msg;
  }
  function checkField(el) {
    if (el.disabled || el.closest('[hidden]')) return setError(el, '');
    const v = el.validity;
    if (v.valid) return setError(el, '');
    let msg = 'Please check this field.';
    if (v.valueMissing) msg = el.type === 'checkbox' ? 'Please accept the terms to continue.' : `Please enter your ${labelOf(el)}.`;
    else if (v.typeMismatch && el.type === 'email') msg = "That email doesn't look right. It should look like you@example.com.";
    else if (v.tooShort) msg = `Please use at least ${el.minLength} characters.`;
    return setError(el, msg);
  }
  function validateForm(form) {
    let first = null;
    $$('input, select, textarea', form).forEach((el) => {
      if (!el.id || !document.getElementById(el.id + '-err')) return;
      if (!checkField(el) && !first) first = el;
    });
    return first;
  }
  function liveValidate(form) {
    form.addEventListener('input', (e) => { const el = e.target; if (el.closest('.field.has-error')) checkField(el); });
    form.addEventListener('change', (e) => { const el = e.target; if (el.closest('.field.has-error')) checkField(el); });
  }
  function status(form, message, isError) {
    const box = $('.form-status', form);
    if (!box) return;
    box.hidden = false;
    box.classList.toggle('is-error', !!isError);
    box.innerHTML = message;
  }

  function initForms() {
    $$('form[data-form]').forEach((form) => {
      liveValidate(form);
      const kind = form.dataset.form;
      if (kind === 'profile') {
        const u = getUser();
        if (u) { $('#pf-name').value = u.name || ''; $('#pf-email').value = u.email || ''; }
      }
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const bad = validateForm(form);
        if (bad) { bad.focus(); return; }
        const val = (id) => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
        if (kind === 'signin') {
          // BACKEND: verify credentials with your server here.
          const email = val('si-email');
          const existing = getUser();
          const u = existing && existing.email === email ? existing : { name: nameFromEmail(email), email, since: new Date().toISOString(), points: 0, orders: 0 };
          saveUser(u);
          status(form, `Welcome back, ${esc(u.name.split(' ')[0])}! Taking you to your account…`);
          setTimeout(() => { location.href = 'account.html'; }, 700);
        } else if (kind === 'signup') {
          // BACKEND: create the account on your server here.
          const name = [val('ca-first'), val('ca-last')].filter(Boolean).join(' ') || val('join-name');
          const email = val('ca-email') || val('join-email');
          saveUser({ name: name || nameFromEmail(email), email, since: new Date().toISOString(), points: 0, orders: 0 });
          initAuthLinks();
          status(form, `${esc(form.dataset.success)} <a href="account.html">Go to your account</a>`);
        } else if (kind === 'profile') {
          const u = getUser() || { since: new Date().toISOString(), points: 0, orders: 0 };
          u.name = val('pf-name'); u.email = val('pf-email');
          saveUser(u);
          status(form, esc(form.dataset.success));
          const g = $('[data-greeting]'); if (g) fillAccount();
        } else {
          status(form, esc(form.dataset.success));
          form.reset();
        }
      });
    });
    $$('[data-toggle-password]').forEach((b) => {
      b.removeAttribute('aria-pressed');
      b.addEventListener('click', () => {
        const input = document.getElementById(b.dataset.togglePassword);
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        b.textContent = show ? 'Hide' : 'Show';
        b.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      });
    });
  }

  function initTabs() {
    const list = $('[data-tabs]');
    if (!list) return;
    const tabs = $$('[role="tab"]', list);
    const activate = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => activate(t));
      t.addEventListener('keydown', (e) => {
        const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); activate(tabs[(i + k + tabs.length) % tabs.length], true); }
        if (e.key === 'Home') { e.preventDefault(); activate(tabs[0], true); }
        if (e.key === 'End') { e.preventDefault(); activate(tabs[tabs.length - 1], true); }
      });
    });
    const fromHash = () => { if (location.hash === '#create') activate($('#tab-create')); else if (location.hash === '#signin') activate($('#tab-signin')); };
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }

  /* ---------- 8. Page controllers ---------- */
  function fillAccount() {
    const u = getUser();
    const out = $('#signed-out');
    const inn = $('[data-signed-in]');
    if (!u) { out.hidden = false; inn.hidden = true; $('[data-greeting]').textContent = 'Hello there'; $('[data-member-line]').textContent = 'Sign in to see your rewards and favorites.'; return; }
    out.hidden = true; inn.hidden = false;
    const h = new Date().getHours();
    const part = h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening';
    $('[data-greeting]').textContent = `Good ${part}, ${(u.name || 'friend').split(' ')[0]}`;
    const since = new Date(u.since || Date.now()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    $('[data-member-line]').textContent = `Member since ${since}. Your coffee is waiting.`;

    const pts = u.points || 0;
    const next = REWARD_LADDER.find((r) => pts < r.pts);
    $('[data-stat="points"]').textContent = pts;
    $('[data-stat="orders"]').textContent = u.orders || 0;
    const bar = $('[data-progress]');
    if (next) {
      const togo = next.pts - pts;
      $('[data-stat="togo"]').textContent = togo;
      $('[data-stat-note="points"]').textContent = `You are ${togo} points from ${next.name}`;
      $('[data-stat-note="togo"]').textContent = `${next.name.replace(/^a /, 'One ')} is within reach`;
      const pct = Math.round((pts / next.pts) * 100);
      bar.setAttribute('aria-valuenow', pct);
      $('span', bar).style.width = pct + '%';
      $('[data-progress-label]').textContent = `${pts} of ${next.pts} points toward ${next.name}`;
    } else {
      $('[data-stat="togo"]').textContent = 0;
      $('[data-stat-note="points"]').textContent = 'You can redeem any reward right now';
      $('[data-stat-note="togo"]').textContent = 'Treat yourself';
      bar.setAttribute('aria-valuenow', 100); $('span', bar).style.width = '100%';
      $('[data-progress-label]').textContent = `${pts} points. Every reward is unlocked.`;
    }

    // Favorites: most-ordered items, or bestsellers until there is history.
    const orders = store.get('muni.orders', []);
    const tally = {};
    orders.forEach((o) => o.items.forEach((i) => { tally[i.id] = (tally[i.id] || 0) + i.qty; }));
    let favs = Object.keys(tally).sort((a, b) => tally[b] - tally[a]).map(byId).filter(Boolean).slice(0, 4);
    const fgrid = $('[data-products="favorites"]');
    if (!favs.length) favs = PRODUCTS.filter((p) => p.best).slice(0, 3);
    fgrid.innerHTML = favs.map((p) => productCard(p, false)).join('');

    // History
    const hist = $('[data-history]');
    hist.innerHTML = orders.length ? orders.map((o) => `
      <article class="card">
        <div class="cluster" style="justify-content:space-between"><h3 style="margin:0">${esc(o.no)}</h3><span class="muted small">${new Date(o.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })} · ${esc(o.mode)} · ${peso(o.total)}</span></div>
        <ul class="muted" style="margin:.75rem 0;padding-left:1.1rem">${o.items.map((i) => `<li>${i.qty} × ${esc(i.name)}${i.desc ? ` <span class="small">(${esc(i.desc)})</span>` : ''}</li>`).join('')}</ul>
        <button class="btn btn--secondary btn--small" type="button" data-reorder="${esc(o.no)}">Reorder</button>
      </article>`).join('') : '<div class="card"><p class="muted" style="margin:0">No orders yet. Your first one is just a few taps away. <a href="menu.html">Browse the menu</a></p></div>';
  }

  function initAccount() {
    if (document.body.dataset.page !== 'account') return;
    fillAccount();
    $('[data-logout]').addEventListener('click', () => { store.del('muni.user'); location.href = 'index.html'; });
    const copy = $('[data-copy-referral]');
    copy.addEventListener('click', async () => {
      const link = new URL('sign-in.html#create', location.href).href;
      try { await navigator.clipboard.writeText(link); toast('Link copied. Share it with a friend!'); }
      catch (e) { toast('Copy this link: ' + link); }
    });
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-reorder]');
      if (!b) return;
      const o = store.get('muni.orders', []).find((x) => x.no === b.dataset.reorder);
      if (!o) return;
      o.items.forEach((i) => { if (byId(i.id)) Cart.add(i.id, i.cfg, i.qty); });
      location.href = 'basket.html';
    });
  }

  function initBasket() {
    const main = $('[data-basket-main]');
    if (!main) return;
    const empty = $('[data-basket-empty]');
    const linesEl = $('[data-basket-lines]');
    const totalsEl = $('[data-totals]');
    const form = $('[data-checkout]');
    const confirmEl = $('[data-confirm]');
    const payBtn = $('[data-pay-btn]');
    const promoInput = $('#promo');
    const promoMsg = $('#promo-msg');
    let promo = null;
    let done = false;

    const mode = () => form.elements.mode.value;
    const pay = () => form.elements.pay.value;
    const calc = () => {
      const sub = Cart.subtotal();
      let disc = 0;
      if (promo) disc = promo.pct ? Math.round(sub * promo.pct) / 100 : Math.min(promo.flat, sub);
      const fee = mode() === 'delivery' && sub > 0 ? DELIVERY_FEE : 0;
      const total = Math.max(0, sub - disc + fee);
      const vat = Math.round(((sub - disc + fee) * 12 / 112) * 100) / 100;
      return { sub, disc, fee, total, vat };
    };

    const renderLines = () => {
      linesEl.innerHTML = Cart.lines.map((l) => {
        const p = byId(l.id);
        const unit = unitPrice(p, l.cfg);
        return `
        <div class="line" data-cat="${p.cat}" data-key="${esc(l.key)}">
          <div class="line-thumb">${ICONS[p.icon]}</div>
          <div>
            <h3>${esc(p.name)}</h3>
            <p class="line-opts">${esc(describe(p, l.cfg)) || '&nbsp;'}</p>
            <div class="line-bottom">
              <div class="stepper" role="group" aria-label="Quantity for ${esc(p.name)}">
                <button type="button" data-minus aria-label="Decrease quantity of ${esc(p.name)}">−</button>
                <output aria-live="polite">${l.qty}</output>
                <button type="button" data-plus aria-label="Increase quantity of ${esc(p.name)}">+</button>
              </div>
              <strong class="price" style="font-size:1.15rem">${peso(unit * l.qty)}</strong>
            </div>
            <div class="cluster" style="margin-top:.4rem">
              <button class="link-btn" type="button" data-edit>Edit<span class="sr-only"> ${esc(p.name)}</span></button>
              <button class="link-btn" type="button" data-remove>Remove<span class="sr-only"> ${esc(p.name)}</span></button>
            </div>
          </div>
        </div>`;
      }).join('');
    };

    const renderTotals = () => {
      const t = calc();
      totalsEl.innerHTML = `
        <div><span>Subtotal</span><span>${peso(t.sub)}</span></div>
        ${t.disc ? `<div class="discount"><span>Discount (${esc(promo.label)})</span><span>−${peso(t.disc)}</span></div>` : ''}
        <div><span>${mode() === 'delivery' ? 'Delivery fee' : 'Pickup'}</span><span>${t.fee ? peso(t.fee) : 'Free'}</span></div>
        <div class="muted small"><span>VAT (12%) included</span><span>${peso(t.vat)}</span></div>
        <div class="grand"><span>Total</span><span>${peso(t.total)}</span></div>`;
      payBtn.textContent = `Pay ${peso(t.total)}`;
    };

    const renderAll = () => {
      if (done) return;
      const has = Cart.lines.length > 0;
      empty.hidden = has; main.hidden = !has;
      if (has) { renderLines(); renderTotals(); }
    };

    linesEl.addEventListener('click', (e) => {
      const row = e.target.closest('.line'); if (!row) return;
      const key = row.dataset.key;
      const l = Cart.lines.find((x) => x.key === key); if (!l) return;
      if (e.target.closest('[data-plus]')) Cart.setQty(key, l.qty + 1);
      else if (e.target.closest('[data-minus]')) Cart.setQty(key, l.qty - 1);
      else if (e.target.closest('[data-remove]')) { Cart.remove(key); toast(`Removed ${byId(l.id).name}`); }
      else if (e.target.closest('[data-edit]')) {
        const p = byId(l.id);
        if (isDrink(p) || p.cat === 'pastry') openCustomize(p, l);
      }
    });
    document.addEventListener('cart:change', renderAll);

    // fulfillment & payment toggles
    const syncMode = () => {
      const delivery = mode() === 'delivery';
      $('[data-mode-pickup]').hidden = delivery;
      $('[data-mode-delivery]').hidden = !delivery;
      $('#address').required = delivery;
      renderTotals();
    };
    const syncPay = () => {
      const card = pay() === 'card';
      $('[data-pay-card]').hidden = !card;
      ['cc-number', 'cc-exp', 'cc-csc', 'cc-billing'].forEach((id) => { document.getElementById(id).required = card; });
    };
    form.addEventListener('change', (e) => {
      if (e.target.name === 'mode') syncMode();
      if (e.target.name === 'pay') syncPay();
    });

    // promo
    const applyPromo = () => {
      const code = promoInput.value.trim().toUpperCase();
      if (!code) { promo = null; promoMsg.textContent = 'Enter a code first.'; renderTotals(); return; }
      if (PROMOS[code]) { promo = PROMOS[code]; promoMsg.textContent = `Code ${code} applied: ${promo.label}.`; }
      else { promo = null; promoMsg.textContent = "Hmm, we don't recognize that code. Check for typos and try again."; }
      renderTotals();
    };
    $('[data-apply-promo]').addEventListener('click', applyPromo);
    promoInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); applyPromo(); } });

    // card input formatting
    $('#cc-number').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim(); });
    $('#cc-exp').addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '').slice(0, 4);
      if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2);
      e.target.value = v;
    });
    $('#cc-csc').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); });

    // prefill from signed-in user
    const u = getUser();
    if (u) { $('#c-name').value = u.name || ''; $('#c-email').value = u.email || ''; }

    liveValidate(form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const errBox = $('[data-checkout-error]');
      errBox.hidden = true;
      let first = validateForm(form);
      if (pay() === 'card') {
        const num = $('#cc-number'), exp = $('#cc-exp'), csc = $('#cc-csc');
        if (num.value && num.value.replace(/\s/g, '').length < 13) { setError(num, 'Please enter the full card number.'); first = first || num; }
        if (exp.value) {
          const m = /^(\d{2})\/(\d{2})$/.exec(exp.value);
          const now = new Date();
          const ok = m && +m[1] >= 1 && +m[1] <= 12 && (2000 + +m[2] > now.getFullYear() || (2000 + +m[2] === now.getFullYear() && +m[1] >= now.getMonth() + 1));
          if (!ok) { setError(exp, 'Use a future date like 08/29.'); first = first || exp; }
        }
        if (csc.value && csc.value.length < 3) { setError(csc, 'The CVV is 3 or 4 digits.'); first = first || csc; }
      }
      if (!Cart.lines.length) return;
      if (first) {
        errBox.textContent = 'Almost there. Please fix the highlighted fields.';
        errBox.hidden = false;
        first.focus();
        return;
      }
      // BACKEND: send the order and take payment here. Never store card details yourself.
      const t = calc();
      const no = 'MUNI-' + Math.floor(1000 + Math.random() * 9000);
      const items = Cart.lines.map((l) => ({ id: l.id, name: byId(l.id).name, qty: l.qty, cfg: l.cfg, desc: describe(byId(l.id), l.cfg) }));
      const storeName = $('#store').selectedOptions[0].textContent.split(' — ')[0];
      const orders = store.get('muni.orders', []);
      orders.unshift({ no, date: new Date().toISOString(), total: t.total, mode: mode() === 'delivery' ? 'Delivery' : 'Pickup', store: storeName, items });
      store.set('muni.orders', orders.slice(0, 20));
      const user = getUser();
      const earned = Math.floor(t.total / 10);
      if (user) { user.points = (user.points || 0) + earned; user.orders = (user.orders || 0) + 1; saveUser(user); }
      done = true;
      Cart.clear();
      main.hidden = true; empty.hidden = true;
      $('[data-order-no]').textContent = no;
      $('[data-eta]').textContent = mode() === 'delivery' ? 'about 35 minutes' : '15 minutes';
      const note = document.createElement('p');
      note.className = 'muted';
      note.textContent = user ? `You earned ${earned} reward points with this order.` : 'Create an account next time to earn reward points on every order.';
      confirmEl.querySelector('.lede').after(note);
      confirmEl.hidden = false;
      confirmEl.focus();
      confirmEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    });

    syncMode(); syncPay(); renderAll();
  }

  /* ---------- Boot ---------- */
  function boot() {
    initIcons();
    initNav();
    initComfort();
    initAuthLinks();
    updateBadges();
    $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
    initStoreStatus();
    initGallery();
    initBestsellers();
    initBuilder();
    initMenuPage();
    initForms();
    initTabs();
    initAccount();
    initBasket();
    observeReveals();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.addEventListener('storage', (e) => { if (e.key === 'muni.cart') { Cart.load(); updateBadges(); document.dispatchEvent(new CustomEvent('cart:change')); } });
})();
