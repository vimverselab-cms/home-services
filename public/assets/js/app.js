/* ==========================================================================
   SERA HOME SERVICES — landing page interactions
   Renders categories, the asymmetric popular grid, the filterable catalogue,
   hero search, reviews, FAQ, countdown and the isometric house lighting.
   ========================================================================== */
(function () {
  'use strict';

  var C = window.CONFIG;
  var S = window.Store;
  var services = S.catalogue();
  var categories = S.categories();
  var reviews = Array.isArray(window.REVIEWS) ? window.REVIEWS : [];
  var faqs = Array.isArray(window.GENERAL_FAQS) ? window.GENERAL_FAQS : [];
  var areas = Array.isArray(window.SERVICE_AREAS) ? window.SERVICE_AREAS : [];

  var state = {
    category: 'all',
    query: '',
    sort: 'popular',
    shown: 6
  };
  var reviewIndex = 0;
  var reviewShown = 3;
  var activeSuggest = -1;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function money(n) { return S.money(n); }
  function esc(v) { return S.esc(v); }
  function stars(rating, size) {
    var full = Math.round(rating || 0);
    var out = '<span class="stars" role="img" aria-label="' + rating + ' out of 5">';
    for (var i = 0; i < 5; i += 1) {
      out += '<i data-lucide="star" aria-hidden="true"' + (i >= full ? ' style="opacity:.28"' : '') + '></i>';
    }
    return out + '</span>';
  }

  function fallback() {
    return ' onerror="this.onerror=null;this.src=\'/assets/img/fallback-service.svg\'"';
  }

  function priceHTML(service, compact) {
    if (service.inspectionFirst) {
      return '<strong class="after">After inspection</strong>';
    }
    return '<strong>' + money(service.priceFrom) + ' <em>' + esc(service.unit) + '</em></strong>';
  }

  function categoryName(id) {
    var cat = S.findCategory(id);
    return cat ? cat.name : 'Home service';
  }

  /* --------------------------------------------------------- categories */
  function renderCategories() {
    var box = $('#category-grid');
    if (!box) return;
    box.innerHTML = categories.map(function (cat, index) {
      var catServices = services.filter(function (s) { return s.categoryId === cat.id; });
      var count = catServices.length;
      if (index === 0) {
        var prices = catServices.filter(function (s) { return s.priceFrom; }).map(function (s) { return s.priceFrom; });
        var fromLine = prices.length ? 'from ' + money(Math.min.apply(null, prices)) : 'inspection first';
        return '' +
          '<a class="cat-card cat-feature tilt reveal is-visible" href="/?cat=' + esc(cat.id) + '#services" data-cat-filter="' + esc(cat.id) + '">' +
            '<img src="' + esc(cat.image) + '" alt="' + esc(cat.name) + ' technician at work" width="900" height="600" loading="lazy"' + fallback() + '>' +
            '<span class="cat-content">' +
              '<span class="cat-kicker"><i data-lucide="flame" aria-hidden="true"></i> Most booked</span>' +
              '<span class="cat-icon"><i data-lucide="' + esc(cat.icon) + '" aria-hidden="true"></i></span>' +
              '<span class="cat-name">' + esc(cat.name) + '</span>' +
              '<span class="cat-count">' + count + ' services · ' + fromLine + '</span>' +
            '</span>' +
            '<span class="cat-arrow"><i data-lucide="arrow-up-right" aria-hidden="true"></i></span>' +
          '</a>';
      }
      return '' +
        '<a class="cat-card tilt reveal is-visible" href="/?cat=' + esc(cat.id) + '#services" data-cat-filter="' + esc(cat.id) + '" style="--d:' + (index * 45) + 'ms">' +
          '<span class="cat-icon"><i data-lucide="' + esc(cat.icon) + '" aria-hidden="true"></i></span>' +
          '<span class="cat-arrow"><i data-lucide="arrow-up-right" aria-hidden="true"></i></span>' +
          '<span>' +
            '<span class="cat-name" style="display:block">' + esc(cat.name) + '</span>' +
            '<span class="cat-count">' + count + ' services</span>' +
          '</span>' +
        '</a>';
    }).join('');
    S.refresh(box);
  }

  /* ------------------------------------------------------------ cards */
  function badgeHTML(service) {
    if (!service.badge) return '';
    return '<span class="svc-badge ' + (service.inspectionFirst ? 'inspect' : '') + '">' +
      (service.inspectionFirst ? '<i data-lucide="search" aria-hidden="true"></i>' : '<i data-lucide="sparkles" aria-hidden="true"></i>') +
      esc(service.badge) + '</span>';
  }

  function cardHTML(service, variant) {
    var cat = S.findCategory(service.categoryId);
    var img = service.images && service.images[0] ? service.images[0] : '/assets/img/fallback-service.svg';
    var cls = 'svc-card tilt';
    if (variant === 'feature') cls += ' svc-feature';
    if (variant === 'compact') cls += ' svc-compact';
    var meta = '';
    if (variant !== 'compact') {
      meta = '<div class="svc-meta">' +
        '<span class="rate"><i data-lucide="star" aria-hidden="true"></i> ' + service.rating + '</span>' +
        '<span class="duration"><i data-lucide="clock-3" aria-hidden="true"></i> ' + service.durationMin + ' min</span>' +
        (cat ? '<span><i data-lucide="' + esc(cat.icon) + '" aria-hidden="true"></i> ' + esc(cat.short || cat.name) + '</span>' : '') +
        '</div>';
    }
    var desc = variant === 'compact' ? '' : '<p class="svc-desc">' + esc(service.summary) + '</p>';
    return '' +
      '<article class="' + cls + '">' +
        '<div class="svc-media">' +
          '<a href="/service?id=' + encodeURIComponent(service.id) + '" aria-label="View ' + esc(service.name) + '">' +
            '<img src="' + esc(img) + '" alt="' + esc(service.name) + ' — ' + esc(categoryName(service.categoryId)) + '" width="900" height="675" loading="lazy"' + fallback() + '>' +
          '</a>' +
          badgeHTML(service) +
          '<button type="button" class="svc-fav" aria-label="View ' + esc(service.name) + ' details" onclick="location.href=\'/service?id=' + encodeURIComponent(service.id) + '\'"><i data-lucide="arrow-up-right" aria-hidden="true"></i></button>' +
        '</div>' +
        '<div class="svc-body">' +
          '<p class="svc-cat">' + esc(cat ? cat.name : 'Service') + '</p>' +
          '<h3 class="svc-name"><a href="/service?id=' + encodeURIComponent(service.id) + '">' + esc(service.name) + '</a></h3>' +
          desc + meta +
          '<div class="svc-foot">' +
            '<div class="svc-price"><small>' + (service.inspectionFirst ? 'Final price' : 'Starting from') + '</small>' + priceHTML(service, variant === 'compact') + '</div>' +
            '<button type="button" class="svc-add" data-add="' + esc(service.id) + '" aria-label="Add ' + esc(service.name) + ' to your bag"><i data-lucide="plus" aria-hidden="true"></i> Add</button>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function renderPopular() {
    var box = $('#popular-grid');
    if (!box) return;
    var popular = services.filter(function (s) { return s.popular; }).slice(0, 8);
    if (!popular.length) {
      box.innerHTML = '<p class="muted">Services are being updated. Check back shortly.</p>';
      return;
    }
    var featured = popular[0];
    var stackItems = popular.slice(1, 4);
    var rowItems = popular.slice(4, 8);
    box.innerHTML =
      '<div class="pop-feature">' + cardHTML(featured, 'feature') + '</div>' +
      '<div class="popular-stack">' + stackItems.map(function (s) { return cardHTML(s, 'compact'); }).join('') + '</div>' +
      rowItems.map(function (s) { return '<div class="pop-small">' + cardHTML(s, 'default') + '</div>'; }).join('');
    S.refresh(box);
  }

  /* --------------------------------------------------------- catalogue */
  function matches(service, query) {
    if (!query) return true;
    var cat = S.findCategory(service.categoryId);
    var hay = [
      service.name,
      service.summary,
      service.description,
      service.unit,
      cat ? cat.name : '',
      cat ? (cat.short || '') : ''
    ].join(' ').toLowerCase();
    return query.toLowerCase().split(/\s+/).filter(Boolean).every(function (token) {
      return hay.indexOf(token) !== -1;
    });
  }

  function filteredServices() {
    var list = services.filter(function (service) {
      var catOk = state.category === 'all' || service.categoryId === state.category;
      return catOk && matches(service, state.query);
    });

    if (state.sort === 'price-asc') {
      list.sort(function (a, b) {
        var av = a.priceFrom === null ? Infinity : a.priceFrom;
        var bv = b.priceFrom === null ? Infinity : b.priceFrom;
        return av - bv;
      });
    } else if (state.sort === 'price-desc') {
      list.sort(function (a, b) {
        var av = a.priceFrom === null ? -1 : a.priceFrom;
        var bv = b.priceFrom === null ? -1 : b.priceFrom;
        return bv - av;
      });
    } else if (state.sort === 'rating') {
      list.sort(function (a, b) { return b.rating - a.rating; });
    } else if (state.sort === 'name') {
      list.sort(function (a, b) { return a.name.localeCompare(b.name); });
    } else {
      list.sort(function (a, b) {
        return (b.popular ? 1 : 0) - (a.popular ? 1 : 0) || b.reviewCount - a.reviewCount;
      });
    }
    return list;
  }

  function renderFilters() {
    var box = $('#cat-filters');
    if (!box) return;
    var pills = [{ id: 'all', name: 'All services', icon: 'layout-grid' }].concat(categories.map(function (c) {
      return { id: c.id, name: c.short || c.name, icon: c.icon };
    }));
    box.innerHTML = pills.map(function (p) {
      return '<button type="button" class="filter-pill' + (state.category === p.id ? ' is-active' : '') + '" data-filter="' + esc(p.id) + '" aria-pressed="' + (state.category === p.id) + '">' +
        '<i data-lucide="' + esc(p.icon) + '" aria-hidden="true" style="width:12px;height:12px;display:inline-block;margin-right:.2rem;vertical-align:-1px"></i>' + esc(p.name) +
        '</button>';
    }).join('');
    S.refresh(box);
  }

  function renderQueryChip() {
    var box = $('#query-chip-wrap');
    if (!box) return;
    box.innerHTML = state.query
      ? '<span class="query-chip">Search: “' + esc(state.query) + '”<button type="button" data-clear-query aria-label="Clear search"><i data-lucide="x" aria-hidden="true"></i></button></span>'
      : '';
    S.refresh(box);
  }

  function renderServices() {
    var grid = $('#service-grid');
    var empty = $('#services-empty');
    var count = $('#result-count');
    var more = $('#show-more');
    if (!grid) return;

    var list = filteredServices();
    var visible = list.slice(0, state.shown);
    grid.innerHTML = visible.map(function (s) { return cardHTML(s, 'default'); }).join('');

    if (empty) empty.hidden = list.length !== 0;
    if (count) count.textContent = list.length ? (visible.length + ' of ' + list.length + ' services') : 'No services';
    if (more) {
      more.hidden = visible.length >= list.length;
      more.parentElement.hidden = visible.length >= list.length;
    }
    S.refresh(grid);
  }

  function renderCatalogue() {
    renderFilters();
    renderQueryChip();
    renderServices();
  }

  function setCategory(id, scroll) {
    state.category = id || 'all';
    state.shown = 6;
    renderCatalogue();
    if (scroll) scrollToServices();
  }

  function scrollToServices() {
    var target = document.getElementById('services');
    if (!target) return;
    var top = target.getBoundingClientRect().top + window.scrollY - 82;
    window.scrollTo({ top: top, behavior: S.reduceMotion() ? 'auto' : 'smooth' });
  }

  /* ------------------------------------------------------------- search */
  function suggestList(query) {
    var q = query.trim().toLowerCase();
    var list;
    if (!q) {
      list = services.filter(function (s) { return s.popular; }).slice(0, 4);
    } else {
      list = services.filter(function (s) { return matches(s, q); }).slice(0, 6);
    }
    return list;
  }

  function renderSuggestions(query) {
    var box = $('#hero-suggest');
    var input = $('#hero-q');
    if (!box || !input) return;
    var list = suggestList(query);
    activeSuggest = -1;

    if (!list.length) {
      box.innerHTML = '<div class="suggest-empty">No match. Try “AC”, “clean”, “plumb” or “pest”.</div>';
      box.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      S.refresh(box);
      return;
    }

    box.innerHTML = '<div class="suggest-empty" style="padding:.45rem .65rem .3rem;font-size:.62rem;letter-spacing:.12em;text-transform:uppercase;font-weight:800">' +
      (query.trim() ? 'Matching services' : 'Popular right now') + '</div>' + list.map(function (s, i) {
        var cat = S.findCategory(s.categoryId);
        var price = s.inspectionFirst ? 'After inspection' : money(s.priceFrom);
        return '<button type="button" class="suggest-item" role="option" aria-selected="false" data-suggest="' + esc(s.id) + '" data-index="' + i + '">' +
          '<img src="' + esc(s.images[0]) + '" alt="" width="44" height="44" loading="lazy"' + fallback() + '>' +
          '<span style="min-width:0"><strong>' + esc(s.name) + '</strong><small>' + esc(cat ? cat.name : '') + ' · ' + esc(s.unit) + '</small></span>' +
          '<span class="suggest-price">' + esc(price) + '</span>' +
        '</button>';
      }).join('');
    box.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    S.refresh(box);
  }

  function hideSuggestions() {
    var box = $('#hero-suggest');
    var input = $('#hero-q');
    if (box) box.hidden = true;
    if (input) input.setAttribute('aria-expanded', 'false');
    activeSuggest = -1;
  }

  function chooseSuggestion(id) {
    if (!id) return;
    window.location.href = '/service?id=' + encodeURIComponent(id);
  }

  function moveSuggest(direction) {
    var items = $$('.suggest-item', $('#hero-suggest'));
    if (!items.length) return;
    activeSuggest = (activeSuggest + direction + items.length) % items.length;
    items.forEach(function (item, i) {
      item.classList.toggle('is-active', i === activeSuggest);
      item.setAttribute('aria-selected', i === activeSuggest ? 'true' : 'false');
    });
    items[activeSuggest].scrollIntoView({ block: 'nearest' });
  }

  function submitSearch() {
    var input = $('#hero-q');
    if (!input) return;
    var value = input.value.trim();
    if (activeSuggest >= 0) {
      var active = $$('.suggest-item', $('#hero-suggest'))[activeSuggest];
      if (active) {
        chooseSuggestion(active.getAttribute('data-suggest'));
        return;
      }
    }
    state.query = value;
    state.category = 'all';
    state.shown = 6;
    hideSuggestions();
    renderCatalogue();
    if (value) S.toast('Showing results for “' + value + '”');
    scrollToServices();
  }

  /* --------------------------------------------------------------- areas */
  function renderAreas() {
    var box = $('#area-cloud');
    if (!box) return;
    var active = S.currentArea();
    box.innerHTML = areas.map(function (a) {
      return '<button type="button" class="area-chip' + (a === active ? ' is-active' : '') + '" data-area="' + esc(a) + '" aria-pressed="' + (a === active) + '">' +
        '<i data-lucide="map-pin" aria-hidden="true"></i>' + esc(a) + '</button>';
    }).join('');
    S.refresh(box);
  }

  function setArea(value) {
    try {
      if (value) localStorage.setItem(C.storageKeys.area, value);
      else localStorage.removeItem(C.storageKeys.area);
    } catch (err) {}
    $$('.js-area-select').forEach(function (select) { select.value = value; });
    renderAreas();
    S.toast(value ? 'Area set to ' + value : 'Showing all of Dhaka');
  }

  /* ------------------------------------------------------------- pricing */
  function renderPrices() {
    var box = $('#price-list');
    if (!box) return;
    var picks = services.filter(function (s) { return !s.inspectionFirst; }).slice(0, 6);
    box.innerHTML = picks.map(function (s) {
      var cat = S.findCategory(s.categoryId);
      return '<div class="price-row">' +
        '<a class="pr-name" href="/service?id=' + encodeURIComponent(s.id) + '">' + esc(s.name) + '</a>' +
        '<span class="pr-price">' + money(s.priceFrom) + '<small>' + esc(s.unit) + '</small></span>' +
        '<span class="pr-meta">' + esc(cat ? cat.name : '') + ' · ' + s.durationMin + ' min · ' + s.rating + ' ★</span>' +
      '</div>';
    }).join('');
    S.refresh(box);
  }

  /* ------------------------------------------------------------- reviews */
  function reviewMainHTML(review) {
    return '' +
      '<span class="review-quote-icon" aria-hidden="true"><i data-lucide="quote"></i></span>' +
      stars(review.rating) +
      '<p class="review-text">“' + esc(review.text) + '”</p>' +
      '<div class="review-person">' +
        '<img src="' + esc(review.avatar) + '" alt="' + esc(review.name) + '" width="46" height="46" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback-avatar.svg\'">' +
        '<div><strong>' + esc(review.name) + '</strong><span>' + esc(review.area) + ' · ' + esc(review.service) + ' · ' + esc(review.date) + '</span></div>' +
        '<div class="review-nav">' +
          '<button type="button" class="icon-btn" data-review="-1" aria-label="Previous review"><i data-lucide="chevron-left" aria-hidden="true"></i></button>' +
          '<button type="button" class="icon-btn" data-review="1" aria-label="Next review"><i data-lucide="chevron-right" aria-hidden="true"></i></button>' +
        '</div>' +
      '</div>';
  }

  function miniHTML(review) {
    return '<article class="review-mini">' +
      stars(review.rating) +
      '<p style="margin-top:.4rem">“' + esc(review.text.length > 118 ? review.text.slice(0, 115).trim() + '…' : review.text) + '”</p>' +
      '<div class="mini-person">' +
        '<img src="' + esc(review.avatar) + '" alt="" width="30" height="30" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback-avatar.svg\'">' +
        '<div><strong>' + esc(review.name) + '</strong><span>' + esc(review.area) + ' · ' + esc(review.service) + '</span></div>' +
      '</div>' +
    '</article>';
  }

  function renderReviews() {
    var main = $('#review-main');
    var side = $('#review-side');
    if (!main || !reviews.length) return;
    reviewIndex = (reviewIndex + reviews.length) % reviews.length;
    main.innerHTML = reviewMainHTML(reviews[reviewIndex]);
    var sideList = [];
    for (var i = 1; i <= 2; i += 1) sideList.push(reviews[(reviewIndex + i) % reviews.length]);
    side.innerHTML = sideList.map(miniHTML).join('');

    var more = document.getElementById('review-more');
    if (more) {
      more.innerHTML = reviews.slice(3, reviewShown).map(miniHTML).join('');
    }
    S.refresh(main);
    S.refresh(side);
  }

  function loadMoreReviews() {
    reviewShown = Math.min(reviews.length, reviewShown + 3);
    var shell = $('.review-shell');
    var more = document.getElementById('review-more');
    if (!more && shell) {
      shell.insertAdjacentHTML('afterend', '<div id="review-more" class="review-more" aria-live="polite"></div>');
      more = document.getElementById('review-more');
    }
    if (!more) return;
    more.innerHTML = reviews.slice(3, reviewShown).map(miniHTML).join('');
    S.refresh(more);
    var btn = $('#load-reviews');
    if (btn && reviewShown >= reviews.length) {
      btn.hidden = true;
      btn.parentElement.hidden = true;
    }
  }

  /* ----------------------------------------------------------------- faq */
  function renderFaqs() {
    var box = $('#faq-list');
    if (!box) return;
    box.innerHTML = faqs.map(function (item, i) {
      var id = 'faq-panel-' + i;
      return '<div class="acc' + (i === 0 ? ' is-open' : '') + '">' +
        '<button type="button" class="acc-btn" data-acc aria-expanded="' + (i === 0 ? 'true' : 'false') + '" aria-controls="' + id + '">' +
          '<span>' + esc(item.q) + '</span>' +
          '<span class="acc-icon"><i data-lucide="plus" aria-hidden="true"></i></span>' +
        '</button>' +
        '<div class="acc-panel" id="' + id + '" aria-hidden="' + (i === 0 ? 'false' : 'true') + '">' +
          '<div class="acc-inner"><p class="acc-body">' + esc(item.a) + '</p></div>' +
        '</div>' +
      '</div>';
    }).join('');
    S.refresh(box);
  }

  /* ----------------------------------------------------------- countdown */
  function campaignEnd() {
    var cfg = C.seasonal || { endsMonth: 3, endsDay: 15 };
    var now = new Date();
    var end = new Date(now.getFullYear(), (cfg.endsMonth || 3) - 1, cfg.endsDay || 15, 23, 59, 59);
    if (end.getTime() <= now.getTime()) {
      end = new Date(now.getFullYear() + 1, (cfg.endsMonth || 3) - 1, cfg.endsDay || 15, 23, 59, 59);
    }
    return end;
  }

  function renderSeasonalCopy() {
    var sea = C.seasonal || {};
    var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var dateLabel = (sea.endsDay || 15) + ' ' + months[(sea.endsMonth || 3) - 1];
    $$('[data-seasonal-title]').forEach(function (el) { el.textContent = sea.title || 'AC tune-up'; });
    $$('[data-seasonal-discount]').forEach(function (el) { el.textContent = sea.discount || '20%'; });
    $$('[data-seasonal-code]').forEach(function (el) { el.textContent = sea.code || 'SERA20'; });
    $$('[data-seasonal-date]').forEach(function (el) { el.textContent = dateLabel; });
  }

  function startCountdown() {
    var end = campaignEnd();
    var days = $('#cd-days');
    if (!days) return;
    function pad(n) { return n < 10 ? '0' + n : String(n); }
    function tick() {
      var diff = Math.max(0, end.getTime() - Date.now());
      var d = Math.floor(diff / 86400000);
      var h = Math.floor((diff % 86400000) / 3600000);
      var m = Math.floor((diff % 3600000) / 60000);
      var s = Math.floor((diff % 60000) / 1000);
      $('#cd-days').textContent = pad(d);
      $('#cd-hours').textContent = pad(h);
      $('#cd-mins').textContent = pad(m);
      $('#cd-secs').textContent = pad(s);
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ------------------------------------------------------- hero 3D house */
  function initHeroScene() {
    var scene = $('#hero-scene');
    if (!scene) return;
    var rooms = $$('.room[data-room]', scene);
    var roomKeys = [];
    rooms.forEach(function (r) {
      var key = r.getAttribute('data-room');
      if (roomKeys.indexOf(key) === -1) roomKeys.push(key);
    });

    function light(key) {
      rooms.forEach(function (r) {
        r.classList.toggle('is-lit', r.getAttribute('data-room') === key);
      });
    }

    var timer = null;
    var index = 0;
    function startCycle() {
      if (S.reduceMotion() || timer) return;
      timer = setInterval(function () {
        light(roomKeys[index % roomKeys.length]);
        index += 1;
      }, 2600);
    }
    function stopCycle() {
      clearInterval(timer);
      timer = null;
    }

    $$('.orbit-icon', scene).forEach(function (icon) {
      var key = icon.getAttribute('data-cat-filter');
      icon.addEventListener('mouseenter', function () {
        stopCycle();
        light(key);
      });
      icon.addEventListener('focus', function () {
        stopCycle();
        light(key);
      });
      icon.addEventListener('mouseleave', function () {
        light(null);
        startCycle();
      });
      icon.addEventListener('blur', function () {
        light(null);
        startCycle();
      });
    });

    scene.addEventListener('pointerenter', function () { stopCycle(); });
    scene.addEventListener('pointerleave', function () {
      light(null);
      startCycle();
    });

    startCycle();

    /* mouse parallax via requestAnimationFrame */
    if (!S.reduceMotion() && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      var inner = $('.scene-inner', scene);
      var targetX = 0;
      var targetY = 0;
      var currentX = 0;
      var currentY = 0;
      var raf = null;

      function animate() {
        currentX += (targetX - currentX) * 0.12;
        currentY += (targetY - currentY) * 0.12;
        if (inner) {
          inner.style.setProperty('--px', currentX.toFixed(2) + 'px');
          inner.style.setProperty('--py', currentY.toFixed(2) + 'px');
        }
        if (Math.abs(targetX - currentX) > 0.1 || Math.abs(targetY - currentY) > 0.1) {
          raf = requestAnimationFrame(animate);
        } else {
          raf = null;
        }
      }

      scene.addEventListener('pointermove', function (e) {
        var r = scene.getBoundingClientRect();
        targetX = ((e.clientX - r.left) / r.width - 0.5) * 18;
        targetY = ((e.clientY - r.top) / r.height - 0.5) * 14;
        if (!raf) raf = requestAnimationFrame(animate);
      });

      scene.addEventListener('pointerleave', function () {
        targetX = 0;
        targetY = 0;
        if (!raf) raf = requestAnimationFrame(animate);
      });
    }
  }

  /* ---------------------------------------------------------- URL state */
  function readURL() {
    var params = new URLSearchParams(window.location.search);
    var cat = params.get('cat');
    if (cat && categories.some(function (c) { return c.id === cat; })) state.category = cat;
    var q = params.get('q');
    if (q) {
      state.query = q;
      var input = $('#hero-q');
      if (input) input.value = q;
    }
  }

  /* -------------------------------------------------------------- wiring */
  function bind() {
    document.addEventListener('click', function (e) {
      var catEl = e.target.closest('[data-cat-filter]');
      if (catEl) {
        e.preventDefault();
        setCategory(catEl.getAttribute('data-cat-filter'), true);
        return;
      }

      var pill = e.target.closest('[data-filter]');
      if (pill) {
        e.preventDefault();
        setCategory(pill.getAttribute('data-filter'), false);
        return;
      }

      var chip = e.target.closest('[data-search-chip]');
      if (chip) {
        e.preventDefault();
        var input = $('#hero-q');
        state.query = chip.getAttribute('data-search-chip');
        state.category = 'all';
        state.shown = 6;
        if (input) input.value = state.query;
        renderCatalogue();
        S.toast('Showing results for “' + state.query + '”');
        scrollToServices();
        return;
      }

      var clearQuery = e.target.closest('[data-clear-query]');
      if (clearQuery) {
        e.preventDefault();
        state.query = '';
        var qInput = $('#hero-q');
        if (qInput) qInput.value = '';
        renderCatalogue();
        return;
      }

      var areaBtn = e.target.closest('[data-area]');
      if (areaBtn) {
        e.preventDefault();
        setArea(areaBtn.getAttribute('data-area'));
        return;
      }

      var rev = e.target.closest('[data-review]');
      if (rev) {
        e.preventDefault();
        reviewIndex += Number(rev.getAttribute('data-review'));
        renderReviews();
        return;
      }

      var reset = e.target.closest('#reset-filters');
      if (reset) {
        state.category = 'all';
        state.query = '';
        state.sort = 'popular';
        state.shown = 6;
        var heroInput = $('#hero-q');
        if (heroInput) heroInput.value = '';
        var sortSelect = $('#sort-select');
        if (sortSelect) sortSelect.value = 'popular';
        renderCatalogue();
        return;
      }

      var suggest = e.target.closest('[data-suggest]');
      if (suggest) {
        e.preventDefault();
        chooseSuggestion(suggest.getAttribute('data-suggest'));
      }
    });

    var sortSelect = $('#sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        state.sort = sortSelect.value;
        state.shown = 6;
        renderServices();
      });
    }

    var showMore = $('#show-more');
    if (showMore) {
      showMore.addEventListener('click', function () {
        state.shown += 6;
        renderServices();
      });
    }

    var loadReviews = $('#load-reviews');
    if (loadReviews) loadReviews.addEventListener('click', loadMoreReviews);

    var heroForm = $('#hero-search');
    var heroInput = $('#hero-q');
    var suggestBox = $('#hero-suggest');

    if (heroForm) {
      heroForm.addEventListener('submit', function (e) {
        e.preventDefault();
        submitSearch();
      });
    }

    if (heroInput) {
      heroInput.addEventListener('input', function () { renderSuggestions(heroInput.value); });
      heroInput.addEventListener('focus', function () { renderSuggestions(heroInput.value); });
      heroInput.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          moveSuggest(1);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          moveSuggest(-1);
        } else if (e.key === 'Escape') {
          hideSuggestions();
        }
      });
    }

    document.addEventListener('click', function (e) {
      if (!e.target.closest('#hero-search')) hideSuggestions();
    });

    /* Keep the saved area and the area chips in sync. */
    document.addEventListener('area:change', function (e) {
      var value = e.detail ? e.detail.area : '';
      $$('.js-area-select').forEach(function (sel) { sel.value = value; });
      $$('.area-chip').forEach(function (chip) {
        var on = chip.getAttribute('data-area') === value;
        chip.classList.toggle('is-active', on);
        chip.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });
  }

  /* ----------------------------------------------------------------- boot */
  function init() {
    readURL();
    renderCategories();
    renderPopular();
    renderCatalogue();
    renderPrices();
    renderAreas();
    renderReviews();
    renderFaqs();
    renderSeasonalCopy();
    startCountdown();
    initHeroScene();
    bind();
    S.refresh(document);

    if (window.location.hash === '#services' || state.category !== 'all' || state.query) {
      setTimeout(scrollToServices, 80);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
