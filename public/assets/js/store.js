/* ==========================================================================
   SERA HOME SERVICES — shared store + shell
   Exposes window.Store. Every page loads this file, so the bag, saved
   addresses, theme, menu, drawer and toasts behave identically everywhere.
   ========================================================================== */
(function () {
  'use strict';

  var C = window.CONFIG || {};
  var KEYS = C.storageKeys || {};
  var money = function (n) {
    if (n === null || n === undefined || n === '' || isNaN(Number(n))) return '';
    var num = Math.round(Number(n));
    var sign = num < 0 ? '−' : '';
    var s = String(Math.abs(num));
    var last = s.slice(-3);
    var rest = s.slice(0, -3);
    if (rest) rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    return sign + (C.currency || '৳') + (rest ? rest + ',' : '') + last;
  };

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (err) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function reduceMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function catalogue() {
    return Array.isArray(window.SERVICES) ? window.SERVICES : [];
  }

  function categories() {
    return Array.isArray(window.SERVICE_CATEGORIES) ? window.SERVICE_CATEGORIES : [];
  }

  function findService(id) {
    return catalogue().filter(function (s) { return s.id === id; })[0] || null;
  }

  function findCategory(id) {
    return categories().filter(function (c) { return c.id === id; })[0] || null;
  }

  function findChoice(service, choices) {
    var picked = {};
    (service.options || []).forEach(function (group, index) {
      var wanted = choices && choices[group.name];
      var choice = group.choices.filter(function (c) { return c.label === wanted; })[0] || group.choices[0];
      if (choice) picked[group.name] = choice.label;
    });
    return picked;
  }

  function unitPrice(service, choices) {
    if (!service) return 0;
    if (service.inspectionFirst) return null;
    var unit = Number(service.priceFrom) || 0;
    (service.options || []).forEach(function (group, index) {
      var chosen = choices && choices[group.name];
      var choice = group.choices.filter(function (c) { return c.label === chosen; })[0] || group.choices[0];
      if (!choice) return;
      if (index === 0) unit = Number(choice.price) || 0;
      else unit += Number(choice.price) || 0;
    });
    return unit;
  }

  function lineKey(id, choices) {
    var suffix = Object.keys(choices || {}).sort().map(function (k) {
      return choices[k];
    }).join('~');
    return id + '|' + suffix;
  }

  function choiceSummary(choices) {
    return Object.keys(choices || {}).map(function (k) { return choices[k]; }).join(' · ');
  }

  /* ---------------------------------------------------------------- cart */
  var cart = new Map();
  var listeners = [];

  function loadCart() {
    cart.clear();
    var stored = read(KEYS.cart, []);
    if (!Array.isArray(stored)) return;
    stored.forEach(function (row) {
      if (!row || !row.id) return;
      var service = findService(row.id);
      if (!service) return;
      var choices = findChoice(service, row.choices || {});
      var qty = Math.max(1, Math.min(99, parseInt(row.qty, 10) || 1));
      cart.set(lineKey(row.id, choices), { id: row.id, qty: qty, choices: choices });
    });
  }

  function persistCart() {
    var rows = [];
    cart.forEach(function (line) {
      rows.push({ id: line.id, qty: line.qty, choices: line.choices });
    });
    write(KEYS.cart, rows);
  }

  function entries() {
    var list = [];
    cart.forEach(function (line, key) {
      var service = findService(line.id);
      if (!service) return;
      var unit = unitPrice(service, line.choices);
      list.push({
        key: key,
        id: line.id,
        qty: line.qty,
        choices: line.choices,
        service: service,
        unit: unit,
        total: unit === null ? null : unit * line.qty
      });
    });
    return list;
  }

  function count() {
    var total = 0;
    cart.forEach(function (line) { total += line.qty; });
    return total;
  }

  function subtotal() {
    return entries().reduce(function (sum, e) { return sum + (e.total || 0); }, 0);
  }

  function hasInspection() {
    return entries().some(function (e) { return e.unit === null; });
  }

  function notify() {
    listeners.forEach(function (fn) {
      try { fn(); } catch (err) {}
    });
    renderCartUI();
  }

  /* ---------------------------------------------------------------- toast */
  var toastTimer = null;

  function toast(message, kind) {
    var el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.className = 'toast' + (kind ? ' toast-' + kind : '');
    el.innerHTML =
      '<span class="toast-icon"><i data-lucide="' + (kind === 'error' ? 'circle-alert' : 'check') + '"></i></span>' +
      '<span class="toast-text">' + esc(message) + '</span>';
    if (window.lucide) lucide.createIcons();
    void el.offsetWidth;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-visible'); }, 2800);
  }

  /* ------------------------------------------------------------ fly to bag */
  function bagTarget() {
    return document.querySelector('[data-open-drawer]') || document.getElementById('cart-badge');
  }

  function bumpBag() {
    document.querySelectorAll('[data-open-drawer]').forEach(function (btn) {
      btn.classList.remove('is-bumped');
      void btn.offsetWidth;
      btn.classList.add('is-bumped');
      setTimeout(function () { btn.classList.remove('is-bumped'); }, 520);
    });
  }

  function flyToBag(source) {
    if (!source || reduceMotion()) return;
    var target = bagTarget();
    if (!target || !source.getBoundingClientRect) return;
    var from = source.getBoundingClientRect();
    var to = target.getBoundingClientRect();
    var img = source.querySelector ? source.querySelector('img') : null;
    var ghost = document.createElement(img ? 'img' : 'span');
    if (img) ghost.src = img.currentSrc || img.src;
    ghost.className = 'fly-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    var size = Math.min(from.width || 80, 90);
    ghost.style.cssText =
      'position:fixed;z-index:120;left:' + (from.left + from.width / 2 - size / 2) + 'px;' +
      'top:' + (from.top + from.height / 2 - size / 2) + 'px;width:' + size + 'px;height:' + size + 'px;' +
      'border-radius:16px;object-fit:cover;pointer-events:none;box-shadow:0 18px 40px -12px rgba(11,27,50,.45);background:var(--primary)';
    document.body.appendChild(ghost);
    var dx = to.left + to.width / 2 - (from.left + from.width / 2);
    var dy = to.top + to.height / 2 - (from.top + from.height / 2);
    var anim = ghost.animate(
      [
        { transform: 'translate3d(0,0,0) scale(1)', opacity: 0.95 },
        { transform: 'translate3d(' + dx * 0.55 + 'px,' + (dy * 0.55 - 70) + 'px,0) scale(.62)', opacity: 0.9, offset: 0.55 },
        { transform: 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(.12)', opacity: 0.1 }
      ],
      { duration: 620, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }
    );
    anim.onfinish = function () { ghost.remove(); };
    anim.oncancel = function () { ghost.remove(); };
  }

  /* --------------------------------------------------------------- actions */
  function add(id, choices, qty, source) {
    var service = findService(id);
    if (!service) return null;
    qty = Math.max(1, parseInt(qty, 10) || 1);
    var picked = findChoice(service, choices || {});
    var key = lineKey(id, picked);
    var existing = cart.get(key);
    if (existing) existing.qty = Math.min(99, existing.qty + qty);
    else cart.set(key, { id: id, qty: qty, choices: picked });
    persistCart();
    notify();
    bumpBag();
    flyToBag(source);
    toast(service.name + ' added to your bag');
    return entries().filter(function (e) { return e.key === key; })[0] || null;
  }

  function setQty(key, qty) {
    var line = cart.get(key);
    if (!line) return;
    qty = parseInt(qty, 10) || 0;
    if (qty <= 0) cart.delete(key);
    else line.qty = Math.min(99, qty);
    persistCart();
    notify();
  }

  function remove(key) {
    cart.delete(key);
    persistCart();
    notify();
  }

  function clear() {
    cart.clear();
    persistCart();
    notify();
  }

  /* ------------------------------------------------------------- saved data */
  function addresses() {
    var list = read(KEYS.address, []);
    if (!Array.isArray(list)) return [];
    return list.filter(function (a) {
      return a && typeof a === 'object' && a.address && (a.name || a.phone);
    }).slice(0, C.maxSavedAddresses || 6);
  }

  function saveAddress(data) {
    var list = addresses();
    var record = {
      name: String(data.name || '').trim(),
      phone: String(data.phone || '').trim(),
      area: String(data.area || '').trim(),
      address: String(data.address || '').trim(),
      floor: String(data.floor || '').trim(),
      lift: String(data.lift || '').trim()
    };
    if (!record.address) return list;
    var key = (record.phone.replace(/\D/g, '') + '|' + record.address.toLowerCase()).trim();
    var found = -1;
    list.forEach(function (a, i) {
      if ((String(a.phone || '').replace(/\D/g, '') + '|' + String(a.address || '').toLowerCase()) === key) found = i;
    });
    if (found >= 0) list[found] = record;
    else list.unshift(record);
    write(KEYS.address, list.slice(0, C.maxSavedAddresses || 6));
    return addresses();
  }

  function removeAddress(index) {
    var list = addresses().filter(function (_, i) { return i !== Number(index); });
    write(KEYS.address, list);
    return list;
  }

  function profile() {
    var p = read(KEYS.profile, {});
    return p && typeof p === 'object' && !Array.isArray(p) ? p : {};
  }

  function saveProfile(data) {
    var next = Object.assign({}, profile(), data || {});
    write(KEYS.profile, next);
    return next;
  }

  function clearSaved() {
    try {
      localStorage.removeItem(KEYS.address);
      localStorage.removeItem(KEYS.profile);
    } catch (err) {}
    return true;
  }

  function recordBooking(order) {
    var list = read(KEYS.history, []);
    if (!Array.isArray(list)) list = [];
    list.unshift(order);
    write(KEYS.history, list.slice(0, C.maxHistory || 20));
    return list.slice(0, C.maxHistory || 20);
  }

  function history() {
    var list = read(KEYS.history, []);
    return Array.isArray(list) ? list.slice(0, C.maxHistory || 20) : [];
  }

  function addRecent(id) {
    var list = read(KEYS.recent, []);
    if (!Array.isArray(list)) list = [];
    list = list.filter(function (x) { return x !== id; });
    list.unshift(id);
    write(KEYS.recent, list.slice(0, 8));
  }

  function recent() {
    var list = read(KEYS.recent, []);
    if (!Array.isArray(list)) return [];
    return list.filter(function (id) { return !!findService(id); }).slice(0, 8);
  }

  /* ----------------------------------------------------------------- dates */
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function generateRef() {
    var d = new Date();
    var alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var tail = '';
    for (var i = 0; i < 4; i += 1) tail += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
    return (C.refPrefix || 'HS') + '-' + String(d.getFullYear()).slice(-2) + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + tail;
  }

  function prettyDate(iso) {
    if (!iso) return '';
    var parts = String(iso).split('-');
    if (parts.length !== 3) return iso;
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(d.getTime())) return iso;
    return d.getDate() + ' ' + d.toLocaleDateString('en-GB', { month: 'short' });
  }

  function prettyNow() {
    var d = new Date();
    var time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();
    return d.getDate() + ' ' + d.toLocaleDateString('en-GB', { month: 'short' }) + ' ' + d.getFullYear() + ', ' + time;
  }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  /* -------------------------------------------------------------- whatsapp */
  function waUrl(text) {
    var body = String(text || '');
    if (body.length > 1800) body = body.slice(0, 1740).trim() + '\n… (message shortened)';
    return 'https://wa.me/' + (C.whatsappNumber || '') + '?text=' + encodeURIComponent(body);
  }

  /* --------------------------------------------------------------- drawer UI */
  function rowHTML(e) {
    var s = e.service;
    var img = s.images && s.images[0] ? s.images[0] : '/assets/img/fallback-service.svg';
    var price = e.unit === null ? '<span class="cart-after">After inspection</span>' : money(e.total);
    return '' +
      '<div class="cart-row">' +
        '<img src="' + esc(img) + '" alt="' + esc(s.name) + '" width="72" height="72" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback-service.svg\'">' +
        '<div class="cart-row-body">' +
          '<div class="cart-row-top">' +
            '<div>' +
              '<p class="cart-row-cat">' + esc((findCategory(s.categoryId) || {}).name || 'Service') + '</p>' +
              '<p class="cart-row-name">' + esc(s.name) + '</p>' +
              '<p class="cart-row-opts">' + esc(choiceSummary(e.choices)) + '</p>' +
            '</div>' +
            '<button type="button" data-remove="' + esc(e.key) + '" aria-label="Remove ' + esc(s.name) + '" class="cart-remove"><i data-lucide="x"></i></button>' +
          '</div>' +
          '<div class="cart-row-bottom">' +
            '<div class="qty" role="group" aria-label="Quantity for ' + esc(s.name) + '">' +
              '<button type="button" data-dec="' + esc(e.key) + '" aria-label="Decrease quantity"><i data-lucide="minus"></i></button>' +
              '<span aria-live="polite">' + e.qty + '</span>' +
              '<button type="button" data-inc="' + esc(e.key) + '" aria-label="Increase quantity"><i data-lucide="plus"></i></button>' +
            '</div>' +
            '<span class="cart-row-price">' + price + '</span>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  var EMPTY_HTML =
    '<div class="cart-empty">' +
      '<span class="cart-empty-icon"><i data-lucide="shopping-bag"></i></span>' +
      '<h3>Your service bag is empty</h3>' +
      '<p>Add a service and it will wait here while you decide on a date.</p>' +
      '<a href="/#services" class="btn btn-primary btn-sm">Browse services <i data-lucide="arrow-right"></i></a>' +
    '</div>';

  function renderCartUI() {
    var itemsEl = document.getElementById('cart-items');
    if (!itemsEl) return;
    var list = entries();
    var bagCount = count();
    var total = subtotal();

    document.querySelectorAll('[data-bag-count]').forEach(function (badge) {
      badge.textContent = bagCount;
      badge.classList.toggle('is-empty', bagCount === 0);
    });
    document.querySelectorAll('[data-open-drawer]').forEach(function (btn) {
      btn.setAttribute('aria-label', 'Bag, ' + bagCount + (bagCount === 1 ? ' item' : ' items'));
    });
    var titleCount = document.getElementById('cart-title-count');
    if (titleCount) titleCount.textContent = bagCount ? '(' + bagCount + ')' : '';

    itemsEl.innerHTML = list.length ? list.map(rowHTML).join('') : EMPTY_HTML;

    var totalEl = document.getElementById('cart-subtotal');
    if (totalEl) totalEl.textContent = money(total);
    var noteEl = document.getElementById('cart-note');
    if (noteEl) {
      noteEl.textContent = hasInspection()
        ? 'Items marked “after inspection” are quoted on site before any work.'
        : 'Final price is confirmed on site. Nothing is charged on this website.';
    }
    var footer = document.getElementById('cart-footer');
    if (footer) footer.classList.toggle('is-hidden', list.length === 0);
    var checkoutBtn = document.getElementById('cart-checkout');
    if (checkoutBtn) checkoutBtn.classList.toggle('is-disabled', list.length === 0);
    if (window.lucide) lucide.createIcons();
  }

  /* --------------------------------------------------------------- overlays */
  var scrim = null;
  var currentOverlay = null;
  var lastFocus = null;
  var hideTimer = null;

  function focusables(el) {
    return Array.prototype.slice.call(
      el.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter(function (node) { return node.offsetParent !== null; });
  }

  function setScrim(open) {
    if (!scrim) scrim = document.getElementById('scrim');
    if (!scrim) return;
    clearTimeout(hideTimer);
    if (open) {
      scrim.hidden = false;
      requestAnimationFrame(function () { scrim.classList.add('is-visible'); });
    } else {
      scrim.classList.remove('is-visible');
      hideTimer = setTimeout(function () { scrim.hidden = true; }, 280);
    }
  }

  function unlockIfClear() {
    var drawer = document.getElementById('cart-drawer');
    var menu = document.getElementById('mobile-menu');
    var drawerOpen = drawer && drawer.classList.contains('is-open');
    var menuOpen = menu && menu.classList.contains('is-open');
    if (!drawerOpen && !menuOpen) document.body.classList.remove('is-locked');
  }

  function openOverlay(el) {
    if (!el) return;
    if (currentOverlay && currentOverlay !== el) closeOverlay(currentOverlay, true);
    if (!currentOverlay) lastFocus = document.activeElement;
    currentOverlay = el;
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    setScrim(true);
    setTimeout(function () {
      var target = el.querySelector('[data-overlay-close]') || focusables(el)[0];
      if (target) target.focus({ preventScroll: true });
    }, 70);
  }

  function closeOverlay(el, keepScrim) {
    if (!el) return;
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    if (el.id === 'mobile-menu') {
      var menuBtn = document.querySelector('[data-menu-open]');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    }
    if (currentOverlay === el) currentOverlay = null;
    if (!keepScrim) {
      setScrim(false);
      unlockIfClear();
      if (lastFocus && typeof lastFocus.focus === 'function' && document.contains(lastFocus)) {
        lastFocus.focus({ preventScroll: true });
      }
    }
  }

  function openDrawer(source) {
    var el = document.getElementById('cart-drawer');
    if (!el) return;
    if (source) lastFocus = source;
    openOverlay(el);
    renderCartUI();
  }

  function closeDrawer() {
    closeOverlay(document.getElementById('cart-drawer'));
  }

  function openMenu() {
    var el = document.getElementById('mobile-menu');
    if (!el) return;
    openOverlay(el);
    var btn = document.querySelector('[data-menu-open]');
    if (btn) btn.setAttribute('aria-expanded', 'true');
  }

  function closeMenu() {
    closeOverlay(document.getElementById('mobile-menu'));
    var btn = document.querySelector('[data-menu-open]');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function closeTop() {
    if (currentOverlay) closeOverlay(currentOverlay);
  }

  /* ---------------------------------------------------------------- theme */
  function themeMeta(dark) {
    var meta = document.getElementById('theme-color-meta');
    if (meta) meta.setAttribute('content', dark ? '#07111F' : '#F2F6FA');
    var scheme = document.querySelector('meta[name="color-scheme"]');
    if (scheme) scheme.setAttribute('content', dark ? 'dark light' : 'light dark');
  }

  function syncThemeButtons(dark) {
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      btn.classList.toggle('is-dark', dark);
    });
  }

  function setTheme(dark, animate) {
    var root = document.documentElement;
    if (animate && !reduceMotion()) {
      root.classList.add('theme-anim');
      setTimeout(function () { root.classList.remove('theme-anim'); }, 320);
    }
    root.classList.toggle('dark', dark);
    root.style.colorScheme = dark ? 'dark' : 'light';
    try { localStorage.setItem(KEYS.theme, dark ? 'dark' : 'light'); } catch (err) {}
    syncThemeButtons(dark);
    themeMeta(dark);
    document.dispatchEvent(new CustomEvent('theme:change', { detail: { dark: dark } }));
  }

  /* ----------------------------------------------------------------- areas */
  function currentArea() {
    var value = '';
    try { value = localStorage.getItem(KEYS.area) || ''; } catch (err) {}
    return value;
  }

  function populateAreas() {
    var areas = Array.isArray(window.SERVICE_AREAS) ? window.SERVICE_AREAS : [];
    var saved = currentArea();
    document.querySelectorAll('.js-area-select').forEach(function (select) {
      var html = '<option value="">All Dhaka</option>' + areas.map(function (a) {
        return '<option value="' + esc(a) + '"' + (a === saved ? ' selected' : '') + '>' + esc(a) + '</option>';
      }).join('');
      select.innerHTML = html;
      if (saved && areas.indexOf(saved) === -1) select.value = '';
    });
  }

  /* ---------------------------------------------------------- misc UI wiring */
  function initImageFade(root) {
    (root || document).querySelectorAll('img.img-fade').forEach(function (img) {
      if (img.classList.contains('loaded')) return;
      var done = function () { img.classList.add('loaded'); };
      if (img.complete && img.naturalWidth) done();
      else {
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', function () { done(); }, { once: true });
      }
    });
  }

  function initTilt(root) {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches || reduceMotion()) return;
    (root || document).querySelectorAll('.tilt:not([data-tilt-ready])').forEach(function (el) {
      el.setAttribute('data-tilt-ready', '1');
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
        el.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
        el.style.setProperty('--gx', ((x + 0.5) * 100).toFixed(1) + '%');
        el.style.setProperty('--gy', ((y + 0.5) * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--ry', '0deg');
        el.style.setProperty('--rx', '0deg');
      });
    });
  }

  var revealObserver = null;
  function initReveal(root) {
    if (reduceMotion()) {
      (root || document).querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    if (!('IntersectionObserver' in window)) {
      (root || document).querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (items) {
        items.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    }
    (root || document).querySelectorAll('.reveal:not(.is-visible)').forEach(function (el) { revealObserver.observe(el); });
  }

  function initAccordions() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-acc]');
      if (!btn) return;
      var item = btn.closest('.acc');
      if (!item) return;
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (panel) panel.setAttribute('aria-hidden', open ? 'false' : 'true');
      var group = item.closest('[data-acc-group]');
      if (group && open) {
        group.querySelectorAll('.acc.is-open').forEach(function (other) {
          if (other === item) return;
          other.classList.remove('is-open');
          var otherBtn = other.querySelector('[data-acc]');
          var otherPanel = otherBtn ? document.getElementById(otherBtn.getAttribute('aria-controls')) : null;
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          if (otherPanel) otherPanel.setAttribute('aria-hidden', 'true');
        });
      }
    });
  }

  function initHeader() {
    var onScroll = function () {
      document.documentElement.classList.toggle('has-scrolled', window.scrollY > 10);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function initWhatsAppBubble() {
    var bubble = document.getElementById('wa-bubble');
    if (!bubble) return;
    bubble.href = waUrl('Hi, I need a home service');
    var seen = false;
    try { seen = localStorage.getItem(KEYS.waTip) === '1'; } catch (err) {}
    if (!seen && !reduceMotion()) {
      setTimeout(function () {
        bubble.classList.add('is-tip');
        try { localStorage.setItem(KEYS.waTip, '1'); } catch (err) {}
        setTimeout(function () { bubble.classList.remove('is-tip'); }, 4200);
      }, 4000);
    }
  }

  function safeLucide() {
    if (window.lucide) lucide.createIcons();
  }

  function populateDynamicLists() {
    var cats = categories();
    var areas = Array.isArray(window.SERVICE_AREAS) ? window.SERVICE_AREAS : [];

    document.querySelectorAll('[data-menu-categories]').forEach(function (box) {
      box.innerHTML = cats.map(function (c) {
        return '<a href="/?cat=' + encodeURIComponent(c.id) + '#services"><i data-lucide="' + esc(c.icon) + '"></i>' + esc(c.short || c.name) + '</a>';
      }).join('');
    });

    document.querySelectorAll('[data-footer-services]').forEach(function (box) {
      box.innerHTML = cats.map(function (c) {
        return '<a class="footer-link" href="/?cat=' + encodeURIComponent(c.id) + '#services">' + esc(c.name) + '</a>';
      }).join('');
    });

    document.querySelectorAll('[data-footer-areas]').forEach(function (box) {
      box.innerHTML = areas.slice(0, 6).map(function (a) {
        return '<a class="footer-link" href="/#areas">' + esc(a) + '</a>';
      }).join('') + '<a class="footer-link" href="/#areas">All 16 areas →</a>';
    });

    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });

    document.querySelectorAll('[data-wa]').forEach(function (a) {
      a.href = waUrl(a.getAttribute('data-wa') || 'Hi, I need a home service');
      a.target = '_blank';
      a.rel = 'noopener';
    });

    document.querySelectorAll('[data-phone]').forEach(function (a) {
      a.href = 'tel:+' + (C.whatsappNumber || '');
      a.innerHTML = '<i data-lucide="phone" aria-hidden="true"></i> ' + esc(C.phoneDisplay || '');
    });

    document.querySelectorAll('[data-email]').forEach(function (a) {
      a.href = 'mailto:' + (C.email || '');
      if (a.querySelector('svg, i[data-lucide]')) {
        a.innerHTML = '<i data-lucide="mail" aria-hidden="true"></i> ' + esc(C.email || '');
      } else {
        a.textContent = C.email || '';
      }
    });

    document.querySelectorAll('[data-address]').forEach(function (el) {
      el.innerHTML = '<i data-lucide="map-pin" aria-hidden="true"></i> ' + esc(C.address || '');
    });

    document.querySelectorAll('[data-hours]').forEach(function (el) {
      el.innerHTML = '<i data-lucide="clock-3" aria-hidden="true"></i> ' + esc(C.hours || '');
    });

    document.querySelectorAll('[data-brand-name]').forEach(function (el) { el.textContent = C.brandName || ''; });
    document.querySelectorAll('[data-address-text]').forEach(function (el) { el.textContent = C.address || ''; });
    document.querySelectorAll('[data-hours-text]').forEach(function (el) { el.textContent = C.hours || ''; });
    document.querySelectorAll('[data-phone-text]').forEach(function (el) { el.textContent = C.phoneDisplay || ''; });
  }

  function refresh(root) {
    initImageFade(root);
    initTilt(root);
    initReveal(root);
    safeLucide();
  }

  /* ------------------------------------------------------------------- boot */
  function init() {
    loadCart();
    populateAreas();
    var dark = document.documentElement.classList.contains('dark');
    syncThemeButtons(dark);
    themeMeta(dark);
    renderCartUI();
    initHeader();
    initAccordions();
    initWhatsAppBubble();
    populateDynamicLists();
    refresh(document);

    /* overlays */
    document.addEventListener('click', function (e) {
      if (currentOverlay && currentOverlay.id === 'mobile-menu' && e.target.closest('a')) {
        closeMenu();
      }
      if (e.target.closest('[data-open-drawer]')) {
        e.preventDefault();
        openDrawer(e.target.closest('[data-open-drawer]'));
        return;
      }
      if (e.target.closest('[data-theme-toggle]')) {
        e.preventDefault();
        setTheme(!document.documentElement.classList.contains('dark'), true);
        return;
      }
      if (e.target.closest('[data-menu-open]')) {
        e.preventDefault();
        openMenu();
        return;
      }
      if (e.target.closest('[data-menu-close]')) {
        e.preventDefault();
        closeMenu();
        return;
      }
      if (e.target.closest('[data-overlay-close]') || (scrim && e.target === scrim)) {
        e.preventDefault();
        closeTop();
        return;
      }
      if (e.target.closest('[data-clear-bag]')) {
        e.preventDefault();
        clear();
        toast('Service bag cleared');
        return;
      }
      if (e.target.closest('[data-top]')) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
        return;
      }
      var addBtn = e.target.closest('[data-add]');
      if (addBtn) {
        e.preventDefault();
        var id = addBtn.getAttribute('data-add');
        var choiceRaw = addBtn.getAttribute('data-choice');
        var choices = {};
        if (choiceRaw) {
          try { choices = JSON.parse(choiceRaw); } catch (err) {}
        }
        add(id, choices, 1, addBtn);
        if (!addBtn.dataset.label) addBtn.dataset.label = addBtn.innerHTML;
        addBtn.classList.add('is-added');
        addBtn.innerHTML = '<i data-lucide="check"></i><span>Added</span>';
        safeLucide();
        clearTimeout(addBtn._addedTimer);
        addBtn._addedTimer = setTimeout(function () {
          if (!document.contains(addBtn)) return;
          addBtn.classList.remove('is-added');
          addBtn.innerHTML = addBtn.dataset.label;
          safeLucide();
        }, 1700);
        return;
      }
      var inc = e.target.closest('[data-inc]');
      if (inc) {
        var key = inc.getAttribute('data-inc');
        var line = entries().filter(function (x) { return x.key === key; })[0];
        if (line) setQty(key, line.qty + 1);
        return;
      }
      var dec = e.target.closest('[data-dec]');
      if (dec) {
        var dkey = dec.getAttribute('data-dec');
        var dline = entries().filter(function (x) { return x.key === dkey; })[0];
        if (dline) setQty(dkey, dline.qty - 1);
        return;
      }
      var rem = e.target.closest('[data-remove]');
      if (rem) {
        remove(rem.getAttribute('data-remove'));
        toast('Removed from bag');
        return;
      }
      if (e.target.closest('#cart-checkout') && !entries().length) {
        e.preventDefault();
        toast('Add a service before booking.');
      }
    });

    document.addEventListener('change', function (e) {
      if (e.target.classList && e.target.classList.contains('js-area-select')) {
        var value = e.target.value;
        try {
          if (value) localStorage.setItem(KEYS.area, value);
          else localStorage.removeItem(KEYS.area);
        } catch (err) {}
        document.querySelectorAll('.js-area-select').forEach(function (sel) { sel.value = value; });
        toast(value ? 'Area set to ' + value : 'Showing all of Dhaka');
        document.dispatchEvent(new CustomEvent('area:change', { detail: { area: value } }));
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && currentOverlay) {
        e.preventDefault();
        closeOverlay(currentOverlay);
        return;
      }
      if (e.key === 'Tab' && currentOverlay) {
        var items = focusables(currentOverlay);
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    window.addEventListener('storage', function (e) {
      if (e.key === KEYS.cart) {
        loadCart();
        renderCartUI();
      }
      if (e.key === KEYS.theme) {
        var isDark = e.newValue === 'dark';
        document.documentElement.classList.toggle('dark', isDark);
        document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
        syncThemeButtons(isDark);
        themeMeta(isDark);
      }
    });

    /* Re-scan lazy content after any dynamic render. */
    document.addEventListener('store:render', function () { refresh(document); });
  }

  window.Store = {
    /* formatting */
    money: money,
    esc: esc,
    /* catalogue */
    catalogue: catalogue,
    categories: categories,
    findService: findService,
    findCategory: findCategory,
    unitPrice: unitPrice,
    findChoice: findChoice,
    choiceSummary: choiceSummary,
    /* bag */
    add: add,
    setQty: setQty,
    remove: remove,
    clear: clear,
    entries: entries,
    count: count,
    subtotal: subtotal,
    hasInspection: hasInspection,
    toast: toast,
    onChange: function (fn) { listeners.push(fn); },
    renderCartUI: renderCartUI,
    /* overlays */
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    openMenu: openMenu,
    closeMenu: closeMenu,
    /* saved details */
    addresses: addresses,
    saveAddress: saveAddress,
    removeAddress: removeAddress,
    profile: profile,
    saveProfile: saveProfile,
    clearSaved: clearSaved,
    history: history,
    recordBooking: recordBooking,
    recent: recent,
    addRecent: addRecent,
    /* dates + whatsapp */
    generateRef: generateRef,
    prettyDate: prettyDate,
    prettyNow: prettyNow,
    todayISO: todayISO,
    waUrl: waUrl,
    currentArea: currentArea,
    /* ui */
    refresh: refresh,
    reduceMotion: reduceMotion,
    setTheme: setTheme
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
