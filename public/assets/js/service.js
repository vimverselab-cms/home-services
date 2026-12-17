/* ==========================================================================
   SERA HOME SERVICES — service detail page
   Reads ?id=..., renders the gallery, live options, total, tabs, related
   services and recently viewed strip. All pricing comes from services.js.
   ========================================================================== */
(function () {
  'use strict';

  var C = window.CONFIG;
  var S = window.Store;
  var root = document.getElementById('pdp-content');
  var params = new URLSearchParams(window.location.search);
  var service = S.findService(params.get('id'));

  var gallery = [];
  var galleryIndex = 0;
  var qty = 1;
  var viewerIndex = 0;
  var viewerOpen = false;
  var viewerFocus = null;

  function $(sel, r) { return (r || document).querySelector(sel); }
  function $$(sel, r) { return Array.prototype.slice.call((r || document).querySelectorAll(sel)); }
  function esc(v) { return S.esc(v); }
  function money(n) { return S.money(n); }
  function fb() { return ' onerror="this.onerror=null;this.src=\'/assets/img/fallback-service.svg\'"'; }

  function setMeta(selector, attr, value) {
    var el = document.querySelector(selector);
    if (el) el.setAttribute(attr, value);
  }

  function stars(rating) {
    var full = Math.round(rating || 0);
    var out = '<span class="stars" role="img" aria-label="' + rating + ' out of 5">';
    for (var i = 0; i < 5; i += 1) {
      out += '<i data-lucide="star" aria-hidden="true"' + (i >= full ? ' style="opacity:.26"' : '') + '></i>';
    }
    return out + '</span>';
  }

  function notFound() {
    document.title = 'Service not found — ' + C.brandName;
    root.innerHTML =
      '<nav class="crumbs" aria-label="Breadcrumb">' +
        '<a href="/">Home</a><i data-lucide="chevron-right" aria-hidden="true"></i>' +
        '<a href="/#services">Services</a><i data-lucide="chevron-right" aria-hidden="true"></i>' +
        '<span>Not found</span>' +
      '</nav>' +
      '<div class="empty-state" style="margin-top:1.5rem">' +
        '<span class="empty-icon"><i data-lucide="search-x" aria-hidden="true"></i></span>' +
        '<h1 style="font-size:clamp(1.6rem,3.4vw,2.3rem);margin-top:1rem">That service is not here</h1>' +
        '<p>The link may be old, or the service may have moved. Browse the full list and pick what you need.</p>' +
        '<a class="btn btn-primary" href="/#services" style="margin-top:1.1rem">Browse all services <i data-lucide="arrow-right" aria-hidden="true"></i></a>' +
      '</div>';
    var sticky = document.getElementById('sticky-bar');
    if (sticky) sticky.hidden = true;
    S.refresh(root);
  }

  if (!service) {
    notFound();
    return;
  }

  var category = S.findCategory(service.categoryId);
  gallery = service.images && service.images.length ? service.images.slice(0, 4) : ['/assets/img/fallback-service.svg'];

  /* ------------------------------------------------------------- gallery */
  function galleryHTML() {
    return '' +
      '<div class="gallery">' +
        '<div class="gallery-main" id="gallery-main">' +
          '<img id="gallery-img" src="' + esc(gallery[0]) + '" alt="' + esc(service.name) + ' in Dhaka" width="900" height="675" class="img-fade"' + fb() + '>' +
          '<div class="zoom-lens" id="zoom-lens" aria-hidden="true"></div>' +
          '<button type="button" class="view-btn" id="open-viewer"><i data-lucide="maximize-2" aria-hidden="true"></i> View photos</button>' +
        '</div>' +
        '<div class="gallery-thumbs" id="gallery-thumbs">' +
          gallery.map(function (src, i) {
            return '<button type="button" class="thumb' + (i === 0 ? ' is-active' : '') + '" data-thumb="' + i + '" aria-label="Show photo ' + (i + 1) + ' of ' + gallery.length + '">' +
              '<img src="' + esc(src) + '" alt="" width="300" height="225" loading="lazy"' + fb() + '>' +
            '</button>';
          }).join('') +
        '</div>' +
      '</div>';
  }

  /* --------------------------------------------------------------- info */
  function optionGroupsHTML() {
    if (!service.options || !service.options.length) return '';
    return service.options.map(function (group, gi) {
      return '<div class="option-group">' +
        '<div class="option-label"><span>' + esc(group.name) + '</span><small>' + (service.inspectionFirst ? 'Choose your unit' : esc(service.unit)) + '</small></div>' +
        '<div class="option-grid" id="opt-group-' + gi + '">' +
          group.choices.map(function (choice, ci) {
            var checked = ci === 0;
            return '<label class="opt' + (checked ? ' is-picked' : '') + '">' +
              '<input type="radio" name="opt-' + gi + '" value="' + esc(choice.label) + '" data-group="' + esc(group.name) + '" data-price="' + esc(choice.price) + '"' + (checked ? ' checked' : '') + '>' +
              '<span class="opt-dot" aria-hidden="true"></span>' +
              '<span class="opt-text">' + esc(choice.label) + '</span>' +
              (!service.inspectionFirst && Number(choice.price) > 0 ? '<span class="opt-price">' + money(choice.price) + '</span>' : '') +
            '</label>';
          }).join('') +
        '</div>' +
      '</div>';
    }).join('');
  }

  function infoHTML() {
    return '' +
      '<div class="pdp-info">' +
        '<div class="pdp-badges">' +
          '<span class="pill pill-primary"><i data-lucide="' + esc(category ? category.icon : 'wrench') + '" aria-hidden="true"></i>' + esc(category ? category.name : 'Service') + '</span>' +
          (service.inspectionFirst ? '<span class="pill pill-accent"><i data-lucide="search" aria-hidden="true"></i>Inspection first</span>' : '') +
          '<span class="pill pill-ok"><i data-lucide="shield-check" aria-hidden="true"></i>' + (C.warrantyDays || 30) + '-day warranty</span>' +
          (service.popular ? '<span class="pill"><i data-lucide="flame" aria-hidden="true"></i>Popular</span>' : '') +
        '</div>' +
        '<h1 class="pdp-title">' + esc(service.name) + '</h1>' +
        '<div class="pdp-rating">' +
          stars(service.rating) +
          '<span class="rate">' + service.rating + '</span>' +
          '<span>' + service.reviewCount + ' reviews</span>' +
          '<span><i data-lucide="clock-3" aria-hidden="true"></i> ' + service.durationMin + ' min</span>' +
          '<span><i data-lucide="map-pin" aria-hidden="true"></i> Dhaka</span>' +
        '</div>' +
        '<p class="lede" style="margin-top:.8rem;font-size:.88rem">' + esc(service.summary) + '</p>' +

        '<div class="pdp-price-box">' +
          '<div class="pdp-price-line">' +
            '<span class="from">' + (service.inspectionFirst ? 'Final price' : 'Starting from') + '</span>' +
            (service.inspectionFirst
              ? '<strong class="after-inspect">After inspection</strong>'
              : '<strong id="pdp-price">' + money(service.priceFrom) + '</strong><em id="pdp-unit">' + esc(service.unit) + '</em>') +
          '</div>' +
          '<p class="pdp-price-note" id="pdp-note">' +
            (service.inspectionFirst
              ? 'The technician diagnoses the fault first, then quotes parts and labour. You approve the final price before any work starts.'
              : 'Labour price for the standard job. Parts, gas or extra work are quoted on site and only added with your approval.') +
          '</p>' +
        '</div>' +

        '<div id="pdp-options">' + optionGroupsHTML() + '</div>' +

        '<div class="qty-row">' +
          '<div class="qty-lg" role="group" aria-label="Quantity">' +
            '<button type="button" id="pdp-dec" aria-label="Decrease quantity"><i data-lucide="minus" aria-hidden="true"></i></button>' +
            '<span id="pdp-qty" aria-live="polite">1</span>' +
            '<button type="button" id="pdp-inc" aria-label="Increase quantity"><i data-lucide="plus" aria-hidden="true"></i></button>' +
          '</div>' +
          '<div style="margin-left:auto;text-align:right">' +
            '<span style="display:block;font-size:.58rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)">Estimated total</span>' +
            '<strong id="pdp-total" style="display:block;font-family:Outfit, sans-serif;font-size:1.2rem;letter-spacing:-.02em;line-height:1.3"></strong>' +
          '</div>' +
        '</div>' +

        '<div class="pdp-actions">' +
          '<button type="button" class="btn btn-primary" id="pdp-add"><i data-lucide="shopping-bag" aria-hidden="true"></i> Add to bag</button>' +
          '<button type="button" class="btn btn-wa" id="pdp-book"><i data-lucide="message-circle" aria-hidden="true"></i> Book on WhatsApp</button>' +
        '</div>' +

        '<div class="pdp-assurance">' +
          '<p><i data-lucide="shield-check" aria-hidden="true"></i> ' + (C.warrantyDays || 30) + '-day workmanship warranty on this service.</p>' +
          '<p><i data-lucide="user-check" aria-hidden="true"></i> Verified, ID-checked technician — rated after every job.</p>' +
          '<p><i data-lucide="wallet" aria-hidden="true"></i> Nothing is charged online. Pay the technician after the work.</p>' +
          '<p><i data-lucide="message-circle" aria-hidden="true"></i> Final scope and any extra cost confirmed on WhatsApp.</p>' +
        '</div>' +
      '</div>';
  }

  /* -------------------------------------------------------------- details */
  function detailsHTML() {
    var faqs = (window.SERVICE_FAQS && window.SERVICE_FAQS[service.faqKey]) || [];
    var includes = service.includes || [];
    var excludes = service.excludes || [];

    return '' +
      '<div class="pdp-section">' +
        '<div class="tabs" role="tablist" aria-label="Service details">' +
          '<button type="button" class="tab is-active" role="tab" id="tab-btn-overview" aria-selected="true" aria-controls="tab-overview" data-tab="overview">Overview</button>' +
          '<button type="button" class="tab" role="tab" id="tab-btn-included" aria-selected="false" aria-controls="tab-included" data-tab="included">What is included</button>' +
          '<button type="button" class="tab" role="tab" id="tab-btn-faq" aria-selected="false" aria-controls="tab-faq" data-tab="faq">Questions</button>' +
        '</div>' +

        '<div class="tab-panel" id="tab-overview" role="tabpanel" aria-labelledby="tab-btn-overview">' +
          '<div class="prose-block">' +
            '<p>' + esc(service.description) + '</p>' +
            '<p>' + (service.inspectionFirst
              ? 'This is an inspection-first service. The visit charge covers diagnosis and a written quote; if you approve the repair on the same visit, the visit charge is adjusted against the final bill.'
              : 'The listed price is for labour and the standard consumables described below. If the job needs a part or extra material, the technician shows you the price before using it.') + '</p>' +
            '<p>Your booking goes to our WhatsApp with a reference ID. A coordinator confirms the technician and time slot with you there — nothing is charged on this website.</p>' +
          '</div>' +
          '<div class="spec-grid" style="margin-top:1.25rem">' +
            '<div class="spec-card">' +
              '<h3><i data-lucide="clock-3" aria-hidden="true"></i> Usual duration</h3>' +
              '<p style="margin-top:.5rem;font-size:.8rem;color:var(--muted)">About ' + service.durationMin + ' minutes for the standard ' + esc(service.unit) + '. Difficult access or extra units can take longer.</p>' +
            '</div>' +
            '<div class="spec-card">' +
              '<h3><i data-lucide="badge-check" aria-hidden="true"></i> Our promise</h3>' +
              '<p style="margin-top:.5rem;font-size:.8rem;color:var(--muted)">If the same workmanship issue returns within ' + (C.warrantyDays || 30) + ' days, we come back and fix it at no labour charge.</p>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="tab-panel" id="tab-included" role="tabpanel" aria-labelledby="tab-btn-included" hidden>' +
          '<div class="spec-grid">' +
            '<div class="spec-card include">' +
              '<h3><i data-lucide="check-circle-2" aria-hidden="true"></i> Included</h3>' +
              '<ul>' + includes.map(function (item) { return '<li><i data-lucide="check" aria-hidden="true"></i>' + esc(item) + '</li>'; }).join('') + '</ul>' +
            '</div>' +
            '<div class="spec-card exclude">' +
              '<h3><i data-lucide="circle-minus" aria-hidden="true"></i> Not included</h3>' +
              '<ul>' + excludes.map(function (item) { return '<li><i data-lucide="minus" aria-hidden="true"></i>' + esc(item) + '</li>'; }).join('') + '</ul>' +
            '</div>' +
          '</div>' +
          '<p class="form-note" style="margin-top:1rem">Not sure if your job is covered? Send a photo on WhatsApp and a coordinator will confirm before you book.</p>' +
        '</div>' +

        '<div class="tab-panel" id="tab-faq" role="tabpanel" aria-labelledby="tab-btn-faq" hidden>' +
          '<div class="faq-list" data-acc-group>' +
            faqs.map(function (item, i) {
              var pid = 'svc-faq-' + i;
              return '<div class="acc' + (i === 0 ? ' is-open' : '') + '">' +
                '<button type="button" class="acc-btn" data-acc aria-expanded="' + (i === 0 ? 'true' : 'false') + '" aria-controls="' + pid + '">' +
                  '<span>' + esc(item.q) + '</span><span class="acc-icon"><i data-lucide="plus" aria-hidden="true"></i></span>' +
                '</button>' +
                '<div class="acc-panel" id="' + pid + '" aria-hidden="' + (i === 0 ? 'false' : 'true') + '">' +
                  '<div class="acc-inner"><p class="acc-body">' + esc(item.a) + '</p></div>' +
                '</div>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>' +
      '</div>';
  }

  /* -------------------------------------------------------------- related */
  function relatedCard(s) {
    var cat = S.findCategory(s.categoryId);
    return '<article class="svc-card tilt">' +
      '<div class="svc-media"><a href="/service?id=' + encodeURIComponent(s.id) + '"><img src="' + esc(s.images[0]) + '" alt="' + esc(s.name) + '" width="900" height="675" loading="lazy"' + fb() + '></a></div>' +
      '<div class="svc-body">' +
        '<p class="svc-cat">' + esc(cat ? cat.name : '') + '</p>' +
        '<h3 class="svc-name"><a href="/service?id=' + encodeURIComponent(s.id) + '">' + esc(s.name) + '</a></h3>' +
        '<div class="svc-meta"><span class="rate"><i data-lucide="star" aria-hidden="true"></i> ' + s.rating + '</span><span><i data-lucide="clock-3" aria-hidden="true"></i> ' + s.durationMin + ' min</span></div>' +
        '<div class="svc-foot"><div class="svc-price"><small>' + (s.inspectionFirst ? 'Final price' : 'From') + '</small>' +
          (s.inspectionFirst ? '<strong class="after">After inspection</strong>' : '<strong>' + money(s.priceFrom) + ' <em>' + esc(s.unit) + '</em></strong>') +
        '</div><button type="button" class="svc-add" data-add="' + esc(s.id) + '" aria-label="Add ' + esc(s.name) + ' to bag"><i data-lucide="plus" aria-hidden="true"></i> Add</button></div>' +
      '</div>' +
    '</article>';
  }

  function relatedHTML() {
    var related = S.catalogue().filter(function (s) {
      return s.id !== service.id && s.categoryId === service.categoryId;
    }).slice(0, 3);
    if (related.length < 3) {
      S.catalogue().forEach(function (s) {
        if (related.length >= 3) return;
        if (s.id !== service.id && related.indexOf(s) === -1) related.push(s);
      });
    }
    if (!related.length) return '';
    return '<div class="pdp-section">' +
      '<div class="section-head" style="margin-bottom:1.25rem">' +
        '<div><span class="eyebrow">Keep going</span><h2 class="display" style="margin-top:.5rem;font-size:clamp(1.5rem,3vw,2.1rem)">More in ' + esc(category ? category.name : 'services') + '</h2></div>' +
        '<a class="link-arrow" href="/?cat=' + esc(service.categoryId) + '#services">See all <i data-lucide="arrow-right" aria-hidden="true"></i></a>' +
      '</div>' +
      '<div class="services-grid">' + related.map(relatedCard).join('') + '</div>' +
    '</div>';
  }

  function recentHTML() {
    var recent = S.recent().filter(function (id) { return id !== service.id; }).slice(0, 5);
    if (!recent.length) return '';
    return '<div class="pdp-section">' +
      '<div class="section-head" style="margin-bottom:1rem">' +
        '<div><span class="eyebrow">Pick up where you left off</span><h2 class="display" style="margin-top:.5rem;font-size:clamp(1.4rem,2.6vw,1.9rem)">Recently viewed</h2></div>' +
      '</div>' +
      '<div class="recent-strip">' +
        recent.map(function (id) {
          var s = S.findService(id);
          if (!s) return '';
          return '<a class="recent-card" href="/service?id=' + encodeURIComponent(s.id) + '">' +
            '<img src="' + esc(s.images[0]) + '" alt="" width="52" height="52" loading="lazy"' + fb() + '>' +
            '<span><strong>' + esc(s.name) + '</strong><span>' + (s.inspectionFirst ? 'After inspection' : 'From ' + money(s.priceFrom)) + '</span></span>' +
          '</a>';
        }).join('') +
      '</div>' +
    '</div>';
  }

  /* ---------------------------------------------------------------- render */
  function renderPage() {
    var crumbs =
      '<nav class="crumbs" aria-label="Breadcrumb">' +
        '<a href="/">Home</a><i data-lucide="chevron-right" aria-hidden="true"></i>' +
        '<a href="/?cat=' + esc(service.categoryId) + '#services">' + esc(category ? category.name : 'Services') + '</a>' +
        '<i data-lucide="chevron-right" aria-hidden="true"></i>' +
        '<span aria-current="page">' + esc(service.name) + '</span>' +
      '</nav>';

    root.innerHTML =
      crumbs +
      '<div class="pdp" style="margin-top:1.15rem">' + galleryHTML() + infoHTML() + '</div>' +
      detailsHTML() +
      relatedHTML() +
      recentHTML() +
      '<div class="cta-strip" style="margin-top:2.5rem">' +
        '<div><h2>Not sure this is the right service?</h2><p>Send a photo or describe the problem on WhatsApp. A coordinator will point you to the right visit.</p></div>' +
        '<a class="btn btn-accent" data-wa="Hi, I am not sure which service I need. Here is the problem:" href="https://wa.me/"><i data-lucide="message-circle" aria-hidden="true"></i> Ask a coordinator</a>' +
      '</div>';

    S.refresh(root);
    wireGallery();
    wireOptions();
    wireTabs();
    wireActions();
    updateTotal();
    wireViewer();
  }

  /* --------------------------------------------------------------- totals */
  function selectedChoices() {
    var picked = {};
    $$('#pdp-options input[type="radio"]:checked').forEach(function (input) {
      picked[input.getAttribute('data-group')] = input.value;
    });
    return picked;
  }

  function currentUnit() {
    return S.unitPrice(service, selectedChoices());
  }

  function updateTotal() {
    var unit = currentUnit();
    var total = unit === null ? null : unit * qty;
    var totalEl = $('#pdp-total');
    var qtyEl = $('#pdp-qty');
    var priceEl = $('#pdp-price');
    var stickyPrice = $('#sb-price');
    var stickyLabel = $('#sb-label');

    if (qtyEl) qtyEl.textContent = qty;
    if (totalEl) totalEl.textContent = total === null ? 'After inspection' : money(total);
    if (priceEl) priceEl.textContent = money(unit);
    if (stickyPrice) stickyPrice.textContent = total === null ? 'After inspection' : money(unit);
    if (stickyLabel) stickyLabel.textContent = total === null ? 'Final price' : (qty > 1 ? 'Total for ' + qty : 'Starting from');

    $$('#pdp-options .opt').forEach(function (label) {
      var input = label.querySelector('input');
      label.classList.toggle('is-picked', !!(input && input.checked));
    });
  }

  /* -------------------------------------------------------------- gallery */
  function setGallery(index) {
    galleryIndex = (index + gallery.length) % gallery.length;
    var img = $('#gallery-img');
    if (img) {
      img.classList.remove('loaded');
      img.src = gallery[galleryIndex];
      img.alt = service.name + ' — photo ' + (galleryIndex + 1);
      if (img.complete) img.classList.add('loaded');
    }
    $$('#gallery-thumbs .thumb').forEach(function (thumb, i) {
      thumb.classList.toggle('is-active', i === galleryIndex);
    });
  }

  function wireGallery() {
    var main = $('#gallery-main');
    var lens = $('#zoom-lens');
    var openBtn = $('#open-viewer');

    if (openBtn) {
      openBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        openViewer(galleryIndex);
      });
    }
    if (main) {
      main.addEventListener('click', function () { openViewer(galleryIndex); });

      if (lens && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !S.reduceMotion()) {
        main.addEventListener('mousemove', function (e) {
          var r = main.getBoundingClientRect();
          var x = e.clientX - r.left;
          var y = e.clientY - r.top;
          var w = 150;
          var h = 150;
          var left = Math.max(0, Math.min(r.width - w, x - w / 2));
          var top = Math.max(0, Math.min(r.height - h, y - h / 2));
          lens.style.left = left + 'px';
          lens.style.top = top + 'px';
          lens.style.backgroundImage = 'url("' + gallery[galleryIndex] + '")';
          lens.style.backgroundSize = r.width * 2 + 'px ' + r.height * 2 + 'px';
          lens.style.backgroundPosition = '-' + (x * 2 - w / 2) + 'px -' + (y * 2 - h / 2) + 'px';
        });
      }
    }

    document.addEventListener('click', function (e) {
      var thumb = e.target.closest('[data-thumb]');
      if (!thumb) return;
      setGallery(Number(thumb.getAttribute('data-thumb')));
    });
  }

  /* -------------------------------------------------------------- options */
  function wireOptions() {
    var options = $('#pdp-options');
    if (options) {
      options.addEventListener('change', function () {
        updateTotal();
      });
    }
    var dec = $('#pdp-dec');
    var inc = $('#pdp-inc');
    if (dec) dec.addEventListener('click', function () { qty = Math.max(1, qty - 1); updateTotal(); });
    if (inc) inc.addEventListener('click', function () { qty = Math.min(20, qty + 1); updateTotal(); });
  }

  /* ---------------------------------------------------------------- tabs */
  function wireTabs() {
    $$('.tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        var name = tab.getAttribute('data-tab');
        $$('.tab').forEach(function (t) {
          var active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        $$('.tab-panel').forEach(function (panel) {
          panel.hidden = panel.id !== 'tab-' + name;
        });
      });
    });
  }

  /* -------------------------------------------------------------- actions */
  function addToBag(source) {
    S.add(service.id, selectedChoices(), qty, source);
  }

  function wireActions() {
    var add = $('#pdp-add');
    if (add) {
      add.addEventListener('click', function () {
        addToBag(add);
        if (!add.dataset.label) add.dataset.label = add.innerHTML;
        add.classList.add('is-added');
        add.innerHTML = '<i data-lucide="check" aria-hidden="true"></i> Added to bag';
        S.refresh(add);
        clearTimeout(add._t);
        add._t = setTimeout(function () {
          add.classList.remove('is-added');
          add.innerHTML = add.dataset.label;
          S.refresh(add);
        }, 1700);
      });
    }

    var book = $('#pdp-book');
    if (book) {
      book.addEventListener('click', function () {
        addToBag(book);
        setTimeout(function () { window.location.href = '/checkout'; }, 180);
      });
    }

    var sticky = document.getElementById('sticky-bar');
    if (sticky) {
      sticky.hidden = false;
      document.body.classList.add('has-sticky-bar');
      var sb = $('#sb-book');
      if (sb) {
        sb.addEventListener('click', function () {
          addToBag(sb);
          setTimeout(function () { window.location.href = '/checkout'; }, 180);
        });
      }
    }
  }

  /* -------------------------------------------------------------- viewer */
  function updateViewer() {
    var img = document.getElementById('viewer-img');
    var count = document.getElementById('viewer-count');
    if (img) {
      img.src = gallery[viewerIndex];
      img.alt = service.name + ' — photo ' + (viewerIndex + 1);
    }
    if (count) count.textContent = (viewerIndex + 1) + ' / ' + gallery.length;
  }

  function openViewer(index) {
    var viewer = document.getElementById('viewer');
    if (!viewer) return;
    viewerFocus = document.activeElement;
    viewerIndex = index || 0;
    viewerOpen = true;
    updateViewer();
    viewer.classList.add('is-open');
    viewer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    var close = document.getElementById('viewer-close');
    if (close) close.focus({ preventScroll: true });
  }

  function closeViewer() {
    var viewer = document.getElementById('viewer');
    if (!viewer) return;
    viewerOpen = false;
    viewer.classList.remove('is-open');
    viewer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    if (viewerFocus && typeof viewerFocus.focus === 'function') viewerFocus.focus({ preventScroll: true });
  }

  function stepViewer(step) {
    viewerIndex = (viewerIndex + step + gallery.length) % gallery.length;
    updateViewer();
  }

  function wireViewer() {
    var viewer = document.getElementById('viewer');
    var close = document.getElementById('viewer-close');
    var prev = document.getElementById('viewer-prev');
    var next = document.getElementById('viewer-next');
    var stage = document.getElementById('viewer-stage');
    if (!viewer) return;

    if (close) close.addEventListener('click', closeViewer);
    if (prev) prev.addEventListener('click', function () { stepViewer(-1); });
    if (next) next.addEventListener('click', function () { stepViewer(1); });
    if (stage) {
      stage.addEventListener('click', function (e) {
        if (e.target === stage) closeViewer();
      });

      var startX = null;
      stage.addEventListener('touchstart', function (e) {
        startX = e.changedTouches[0].clientX;
      }, { passive: true });
      stage.addEventListener('touchend', function (e) {
        if (startX === null) return;
        var delta = e.changedTouches[0].clientX - startX;
        if (Math.abs(delta) > 45) stepViewer(delta > 0 ? -1 : 1);
        startX = null;
      });
    }

    document.addEventListener('keydown', function (e) {
      if (!viewerOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeViewer();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepViewer(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepViewer(1);
      } else if (e.key === 'Tab') {
        var focusables = $$('button', viewer);
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ----------------------------------------------------------------- meta */
  function updateMeta() {
    var title = service.name + ' in Dhaka — ' + C.brandName;
    var url = 'https://serahome.services/service.html?id=' + encodeURIComponent(service.id);
    document.title = title;
    setMeta('meta[name="description"]', 'content', service.summary);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', service.summary);
    setMeta('meta[property="og:url"]', 'content', url);
    setMeta('meta[property="og:image"]', 'content', gallery[0]);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', service.summary);
    setMeta('meta[name="twitter:image"]', 'content', gallery[0]);
    setMeta('link[rel="canonical"]', 'href', url);

    var schema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          name: service.name,
          serviceType: category ? category.name : 'Home service',
          description: service.summary,
          image: gallery,
          areaServed: 'Dhaka',
          provider: {
            '@type': 'HomeAndConstructionBusiness',
            name: C.brandName,
            telephone: '+' + C.whatsappNumber,
            address: C.address
          },
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: String(service.rating),
            reviewCount: String(service.reviewCount),
            bestRating: '5'
          },
          offers: service.inspectionFirst
            ? {
                '@type': 'Offer',
                priceCurrency: 'BDT',
                availability: 'https://schema.org/InStock',
                url: url,
                description: 'Final price quoted after on-site inspection.'
              }
            : {
                '@type': 'Offer',
                priceCurrency: 'BDT',
                price: String(service.priceFrom),
                availability: 'https://schema.org/InStock',
                url: url,
                priceSpecification: {
                  '@type': 'UnitPriceSpecification',
                  price: String(service.priceFrom),
                  priceCurrency: 'BDT',
                  unitText: service.unit
                }
              }
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://serahome.services/' },
            { '@type': 'ListItem', position: 2, name: category ? category.name : 'Services', item: 'https://serahome.services/index.html?cat=' + encodeURIComponent(service.categoryId) + '#services' },
            { '@type': 'ListItem', position: 3, name: service.name, item: url }
          ]
        }
      ]
    };
    var schemaEl = document.getElementById('service-schema');
    if (schemaEl) schemaEl.textContent = JSON.stringify(schema);
  }

  /* ----------------------------------------------------------------- boot */
  S.addRecent(service.id);
  renderPage();
  updateMeta();
})();
