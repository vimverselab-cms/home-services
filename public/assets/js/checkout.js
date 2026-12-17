/* ==========================================================================
   SERA HOME SERVICES — checkout
   Saved addresses, date/slot validation, WhatsApp message, reference ID and
   the local booking history. No server, no payment, no fetch.
   ========================================================================== */
(function () {
  'use strict';

  var C = window.CONFIG;
  var S = window.Store;
  var areas = Array.isArray(window.SERVICE_AREAS) ? window.SERVICE_AREAS : [];

  var form;
  var fields = {};
  var summary;
  var today = S.todayISO();
  var showingSuccess = false;

  function $(sel) { return document.querySelector(sel); }
  function esc(v) { return S.esc(v); }
  function money(n) { return S.money(n); }

  function isOutside() {
    return fields.area && fields.area.value === '__outside__';
  }

  function areaLabel() {
    if (isOutside()) return C.outsideAreaLabel || 'Outside coverage';
    return fields.area ? fields.area.value : '';
  }

  function visitFee() {
    return isOutside() ? Number(C.visitChargeOutsideArea) || 0 : 0;
  }

  function currentLift() {
    var picked = document.querySelector('#chk-lift input:checked');
    return picked ? picked.value : 'lift yes';
  }

  function currentSlot() {
    var picked = document.querySelector('#chk-slots input:checked');
    return picked ? picked.value : '';
  }

  /* ------------------------------------------------------------ populate */
  function renderAreas() {
    var saved = S.currentArea();
    fields.area.innerHTML = '<option value="" disabled' + (!saved ? ' selected' : '') + '>Choose your area</option>' +
      areas.map(function (a) {
        return '<option value="' + esc(a) + '"' + (a === saved ? ' selected' : '') + '>' + esc(a) + '</option>';
      }).join('') +
      '<option value="__outside__">' + esc(C.outsideAreaLabel || 'Other area (outside coverage)') + '</option>';
    if (saved && areas.indexOf(saved) === -1) fields.area.value = '';
    updateAreaNote();
  }

  function updateAreaNote() {
    var note = $('#area-note');
    if (!note) return;
    note.hidden = !isOutside();
    if (isOutside()) note.textContent = 'Outside our regular coverage — a ' + money(visitFee()) + ' visit charge is added to the estimate.';
  }

  function renderSlots() {
    var box = $('#chk-slots');
    if (!box) return;
    var slots = Array.isArray(C.slots) ? C.slots : [];
    box.innerHTML = slots.map(function (slot, i) {
      return '<label class="slot' + (i === 0 ? ' is-picked' : '') + '">' +
        '<input type="radio" name="slot" value="' + esc(slot) + '"' + (i === 0 ? ' checked' : '') + '>' +
        '<i data-lucide="clock-3" aria-hidden="true"></i>' + esc(slot) +
      '</label>';
    }).join('');
    S.refresh(box);
  }

  function syncPicked(container) {
    if (!container) return;
    container.querySelectorAll('.opt, .slot').forEach(function (label) {
      var input = label.querySelector('input');
      label.classList.toggle('is-picked', !!(input && input.checked));
    });
  }

  /* ------------------------------------------------------------- summary */
  function renderSummary() {
    summary = $('#checkout-summary');
    if (!summary) return;
    var items = S.entries();
    var subtotal = S.subtotal();
    var fee = visitFee();
    var hasInspection = S.hasInspection();
    var inspectionCount = items.filter(function (e) { return e.unit === null; }).length;

    if (!items.length) {
      summary.innerHTML = '<div class="summary-head"><h2>Your booking</h2><span>Empty</span></div>' +
        '<p class="summary-policy" style="padding-top:.9rem">Add a service to begin. Your bag is saved in this browser.</p>';
      toggleEmpty();
      return;
    }

    summary.innerHTML =
      '<div class="summary-head"><h2>Your booking</h2><span>' + items.length + (items.length === 1 ? ' service' : ' services') + '</span></div>' +
      '<div class="summary-items">' +
        items.map(function (e) {
          var img = e.service.images && e.service.images[0] ? e.service.images[0] : '/assets/img/fallback-service.svg';
          var price = e.unit === null
            ? 'After inspection<small>quoted on site</small>'
            : money(e.total) + '<small>' + e.qty + ' × ' + money(e.unit) + '</small>';
          return '<div class="summary-line">' +
            '<img src="' + esc(img) + '" alt="" width="50" height="50" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback-service.svg\'">' +
            '<div style="min-width:0"><p class="sl-name">' + esc(e.service.name) + '</p><p class="sl-opts">' + esc(S.choiceSummary(e.choices)) + ' · ' + esc(e.service.unit) + '</p></div>' +
            '<div class="sl-price">' + price + '</div>' +
          '</div>';
        }).join('') +
      '</div>' +
      '<div class="summary-totals">' +
        '<div class="row"><span>Services (priced)</span><strong>' + money(subtotal) + '</strong></div>' +
        (inspectionCount ? '<div class="row"><span>After inspection</span><strong>' + inspectionCount + (inspectionCount === 1 ? ' item' : ' items') + '</strong></div>' : '') +
        (fee > 0 ? '<div class="row"><span>Outside-area visit</span><strong>' + money(fee) + '</strong></div>' : '') +
        '<div class="row total"><span>Estimated total</span>' +
          (hasInspection && subtotal === 0 && fee === 0
            ? '<strong class="after">After inspection</strong>'
            : '<strong>' + money(subtotal + fee) + '</strong>') +
        '</div>' +
      '</div>' +
      '<p class="summary-policy">Final price is confirmed on site. ' +
        (hasInspection ? 'Inspection-first items are quoted before work starts. ' : '') +
        'Nothing is charged on this website — pay the technician after the work.</p>' +
      '<div class="summary-trust">' +
        '<p><i data-lucide="shield-check" aria-hidden="true"></i> ' + (C.warrantyDays || 30) + '-day workmanship warranty</p>' +
        '<p><i data-lucide="user-check" aria-hidden="true"></i> Verified, ID-checked technician</p>' +
        '<p><i data-lucide="message-circle" aria-hidden="true"></i> Coordinator confirms on WhatsApp</p>' +
      '</div>' +
      '<p class="summary-policy" style="margin-top:.7rem">Read the <a href="/policy#booking">booking policy</a> and <a href="/policy#refund">refund policy</a>.</p>';

    S.refresh(summary);
    toggleEmpty();
  }

  function toggleEmpty() {
    if (showingSuccess) return;
    var empty = !S.entries().length;
    var grid = $('#checkout-grid');
    var emptyBox = $('#checkout-empty');
    if (grid) grid.hidden = empty;
    if (emptyBox) emptyBox.hidden = !empty;
  }

  /* ------------------------------------------------------------ addresses */
  function addressText(a) {
    return [a.address, a.area].filter(Boolean).join(', ');
  }

  function renderSaved() {
    var wrap = $('#saved-wrap');
    var grid = $('#saved-grid');
    var list = S.addresses();
    var clearBtn = $('#clear-saved-bottom');
    var hasProfile = Object.keys(S.profile() || {}).length > 0;
    if (clearBtn) clearBtn.hidden = !(list.length || hasProfile);
    if (!wrap || !grid) return;

    if (!list.length) {
      wrap.hidden = true;
      grid.innerHTML = '';
      return;
    }
    wrap.hidden = false;
    grid.innerHTML = list.map(function (a, i) {
      return '<div class="pick-wrap">' +
        '<button type="button" class="pick-card" data-use-address="' + i + '">' +
          '<span class="pc-icon"><i data-lucide="house" aria-hidden="true"></i></span>' +
          '<span style="min-width:0"><strong>' + esc(a.name || 'Saved address') + '</strong>' +
            '<span>' + esc(a.phone || '') + '</span>' +
            '<span>' + esc(addressText(a)) + (a.floor ? ' · floor ' + esc(a.floor) : '') + '</span>' +
          '</span>' +
        '</button>' +
        '<button type="button" class="pc-drop" data-drop-address="' + i + '" aria-label="Remove saved address for ' + esc(a.name || 'this contact') + '"><i data-lucide="x" aria-hidden="true"></i></button>' +
      '</div>';
    }).join('');
    S.refresh(grid);
  }

  function applyPick(a) {
    if (!a) return;
    fields.name.value = a.name || '';
    fields.phone.value = a.phone || '';
    fields.address.value = a.address || '';
    fields.floor.value = a.floor || '';
    if (a.area && (areas.indexOf(a.area) !== -1 || a.area === '__outside__')) fields.area.value = a.area;
    var lift = a.lift || 'lift yes';
    document.querySelectorAll('#chk-lift input[name="lift"]').forEach(function (input) {
      input.checked = input.value === lift;
    });
    syncPicked($('#chk-lift'));
    updateAreaNote();
    renderSummary();
    clearError();
    S.toast('Saved address filled');
    fields.name.focus({ preventScroll: true });
  }

  function fillProfile() {
    var p = S.profile();
    if (!p) return;
    if (p.name) fields.name.value = p.name;
    if (p.phone) fields.phone.value = p.phone;
    if (p.address) fields.address.value = p.address;
    if (p.floor) fields.floor.value = p.floor;
    if (p.area && (areas.indexOf(p.area) !== -1 || p.area === '__outside__')) fields.area.value = p.area;
    updateAreaNote();
    if (p.lift) {
      document.querySelectorAll('#chk-lift input[name="lift"]').forEach(function (input) {
        input.checked = input.value === p.lift;
      });
      syncPicked($('#chk-lift'));
    }
  }

  /* -------------------------------------------------------------- history */
  function renderHistory() {
    var wrap = $('#checkout-history-wrap');
    if (!wrap) return;
    var list = S.history();
    if (!list.length) {
      wrap.innerHTML = '';
      return;
    }
    wrap.innerHTML = '<div class="history-block" style="margin-bottom:3rem">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap">' +
        '<h2>Recent bookings</h2>' +
        '<button type="button" class="clear-saved" data-clear-history>Clear history</button>' +
      '</div>' +
      list.slice(0, 6).map(function (h) {
        var total = h.hasInspection && !h.total ? 'After inspection' : money(h.total || 0);
        return '<div class="history-row">' +
          '<div><strong>' + esc(h.ref) + '</strong><span> · ' + esc(S.prettyDate(h.date)) + ' · ' + esc(h.slot) + '</span></div>' +
          '<span>' + (h.itemCount || 1) + (h.itemCount === 1 ? ' service · ' : ' services · ') + total + '</span>' +
        '</div>';
      }).join('') +
    '</div>';
    S.refresh(wrap);
  }

  /* --------------------------------------------------------------- errors */
  function clearError() {
    var box = $('#chk-error');
    var text = $('#chk-error-text');
    if (box) box.hidden = true;
    if (text) text.textContent = '';
    Object.keys(fields).forEach(function (key) {
      if (fields[key]) fields[key].classList.remove('is-invalid');
    });
  }

  function showError(message, field) {
    var box = $('#chk-error');
    var text = $('#chk-error-text');
    if (text) text.textContent = message;
    if (box) {
      box.hidden = false;
      box.scrollIntoView({ block: 'nearest', behavior: S.reduceMotion() ? 'auto' : 'smooth' });
    }
    if (field) {
      field.classList.add('is-invalid');
      field.focus({ preventScroll: true });
      if (field.scrollIntoView) field.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
    S.refresh(box);
  }

  function normalizedPhone(value) {
    var d = String(value || '').replace(/\D/g, '');
    if (d.indexOf('880') === 0) d = '0' + d.slice(3);
    else if (d.indexOf('88') === 0 && d.length === 13) d = '0' + d.slice(2);
    return d;
  }

  function validate() {
    var data = {
      name: fields.name.value.trim(),
      phone: fields.phone.value.trim(),
      area: fields.area.value,
      address: fields.address.value.trim(),
      floor: fields.floor.value.trim(),
      lift: currentLift(),
      date: fields.date.value,
      slot: currentSlot(),
      note: fields.note.value.trim()
    };

    if (data.name.length < 2) return { field: fields.name, message: 'Please add your name so the coordinator knows who to call.' };
    if (!/^01[3-9]\d{8}$/.test(normalizedPhone(data.phone))) {
      return { field: fields.phone, message: 'That phone number does not look right. Use a valid Bangladeshi number, for example 01712345678.' };
    }
    if (!data.area) return { field: fields.area, message: 'Please choose your area so we can assign the nearest technician.' };
    if (data.address.length < 8) return { field: fields.address, message: 'Please add your full address — house, road and a nearby landmark help a lot.' };
    if (!data.date) return { field: fields.date, message: 'Please choose a preferred date.' };
    if (data.date < today) return { field: fields.date, message: 'The date has already passed. Please pick today or a later date.' };
    if (!data.slot) return { field: null, message: 'Please choose a time slot.' };
    return { data: data };
  }

  /* --------------------------------------------------------------- message */
  function buildMessage(order) {
    var lines = [];
    var place = [order.address, order.area].filter(Boolean).join(', ');
    var access = [];
    if (order.floor) access.push('floor ' + order.floor);
    if (order.lift) access.push(order.lift);
    if (access.length) place += ' (' + access.join(', ') + ')';

    lines.push('🛠️ SERVICE BOOKING — Ref: ' + order.ref);
    lines.push('👤 ' + order.name + ' · 📞 ' + order.phone);
    lines.push('📍 ' + place);
    lines.push('📅 ' + S.prettyDate(order.date) + ', ' + order.slot);
    lines.push('🔧 Services:');

    order.items.forEach(function (item, i) {
      var opts = S.choiceSummary(item.choices);
      var detail = 'ID: ' + item.id + (opts ? ' · ' + opts : '');
      var line = (i + 1) + '. ' + item.name + ' (' + detail + ') × ' + item.qty;
      if (item.unit === null) line += ' — price after inspection';
      else line += ' = ' + money(item.unit * item.qty);
      lines.push(line);
    });

    if (order.fee > 0) lines.push('🚗 Outside-area visit charge: ' + money(order.fee));

    var estimate = order.hasInspection && order.subtotal === 0 && order.fee === 0
      ? 'price after inspection'
      : money(order.subtotal + order.fee) + (order.hasInspection ? ' + inspection items' : '');
    lines.push('Estimated total: ' + estimate + ' (final price confirmed on site)');
    lines.push('Payment: after the work');
    if (order.note) lines.push('Notes: ' + order.note);
    lines.push('Time: ' + S.prettyNow());

    return lines.join('\n');
  }

  /* -------------------------------------------------------------- success */
  function showSuccess(order, url, win) {
    showingSuccess = true;
    var grid = $('#checkout-grid');
    var empty = $('#checkout-empty');
    var wrap = $('#checkout-success-wrap');
    var ref = $('#success-ref');
    var link = $('#success-wa');
    var meta = $('#success-meta');

    if (grid) grid.hidden = true;
    if (empty) empty.hidden = true;
    if (wrap) wrap.hidden = false;
    if (ref) ref.textContent = order.ref;
    if (link) link.href = url;

    if (meta) {
      meta.innerHTML =
        '<div class="sm-row"><span>Name</span><span>' + esc(order.name) + '</span></div>' +
        '<div class="sm-row"><span>Phone</span><span>' + esc(order.phone) + '</span></div>' +
        '<div class="sm-row"><span>Address</span><span>' + esc(order.address) + ', ' + esc(order.area) + '</span></div>' +
        '<div class="sm-row"><span>Date and slot</span><span>' + esc(S.prettyDate(order.date)) + ' · ' + esc(order.slot) + '</span></div>' +
        '<div class="sm-row"><span>Services</span><span>' + order.itemCount + (order.itemCount === 1 ? ' service' : ' services') + (order.hasInspection ? ' · some after inspection' : '') + '</span></div>' +
        '<div class="sm-row"><span>Estimated total</span><span>' + (order.hasInspection && order.subtotal === 0 && order.fee === 0 ? 'After inspection' : money(order.subtotal + order.fee)) + '</span></div>';
    }

    S.refresh(wrap);
    if (wrap) wrap.scrollIntoView({ block: 'start', behavior: S.reduceMotion() ? 'auto' : 'smooth' });
    if (link) link.focus({ preventScroll: true });
    S.toast(win ? 'WhatsApp opened with your booking' : 'Booking ready — tap Open WhatsApp again');
  }

  /* ----------------------------------------------------------------- form */
  function readProfile() {
    return {
      name: fields.name.value.trim(),
      phone: fields.phone.value.trim(),
      area: fields.area.value,
      address: fields.address.value.trim(),
      floor: fields.floor.value.trim(),
      lift: currentLift()
    };
  }

  function handleSubmit(e) {
    e.preventDefault();
    clearError();

    var check = validate();
    if (!check.data) {
      showError(check.message, check.field);
      return;
    }

    var items = S.entries();
    if (!items.length) {
      showError('Your service bag is empty. Add a service and come back.', null);
      return;
    }

    var data = check.data;
    var subtotal = S.subtotal();
    var hasInspection = S.hasInspection();
    var fee = visitFee();
    var ref = S.generateRef();
    var itemCount = items.reduce(function (sum, item) { return sum + item.qty; }, 0);

    var order = {
      ref: ref,
      at: new Date().toISOString(),
      name: data.name,
      phone: data.phone,
      area: areaLabel(),
      address: data.address,
      floor: data.floor,
      lift: data.lift,
      date: data.date,
      slot: data.slot,
      note: data.note,
      items: items.map(function (item) {
        return {
          id: item.id,
          name: item.service.name,
          choices: item.choices,
          qty: item.qty,
          unit: item.unit
        };
      }),
      subtotal: subtotal,
      fee: fee,
      hasInspection: hasInspection,
      itemCount: itemCount,
      total: subtotal + fee,
      status: 'sent-to-whatsapp'
    };

    if ($('#chk-save') && $('#chk-save').checked) {
      S.saveAddress(readProfile());
      S.saveProfile(readProfile());
    }

    S.recordBooking({
      ref: order.ref,
      at: order.at,
      name: order.name,
      phone: order.phone,
      area: order.area,
      date: order.date,
      slot: order.slot,
      itemCount: order.itemCount,
      total: order.total,
      hasInspection: order.hasInspection,
      status: order.status
    });

    var message = buildMessage(order);
    var url = S.waUrl(message);
    var win = null;
    try {
      win = window.open(url, '_blank');
      if (win) win.opener = null;
    } catch (err) {}

    showSuccess(order, url, win);
    renderHistory();
    S.clear();
  }

  /* ----------------------------------------------------------------- boot */
  function init() {
    form = $('#checkout-form');
    if (!form) return;
    summary = $('#checkout-summary');

    fields = {
      name: $('#chk-name'),
      phone: $('#chk-phone'),
      area: $('#chk-area'),
      address: $('#chk-address'),
      floor: $('#chk-floor'),
      note: $('#chk-note'),
      date: $('#chk-date')
    };

    fields.date.min = today;

    renderAreas();
    renderSlots();
    renderSaved();
    fillProfile();
    renderSummary();
    renderHistory();
    toggleEmpty();

    /* Keep summary in sync when the drawer changes the bag. */
    S.onChange(function () {
      renderSummary();
    });

    fields.area.addEventListener('change', function () {
      updateAreaNote();
      renderSummary();
      clearError();
    });

    document.getElementById('chk-lift').addEventListener('change', function (e) {
      syncPicked(document.getElementById('chk-lift'));
    });

    document.getElementById('chk-slots').addEventListener('change', function (e) {
      if (e.target && e.target.name === 'slot') syncPicked(document.getElementById('chk-slots'));
    });

    form.addEventListener('input', function (e) {
      if (e.target && e.target.classList) e.target.classList.remove('is-invalid');
    });

    form.addEventListener('submit', handleSubmit);

    document.addEventListener('click', function (e) {
      var use = e.target.closest('[data-use-address]');
      if (use) {
        e.preventDefault();
        var list = S.addresses();
        applyPick(list[Number(use.getAttribute('data-use-address'))]);
        return;
      }
      var drop = e.target.closest('[data-drop-address]');
      if (drop) {
        e.preventDefault();
        S.removeAddress(drop.getAttribute('data-drop-address'));
        renderSaved();
        S.toast('Saved address removed');
        return;
      }
      if (e.target.closest('#clear-saved') || e.target.closest('#clear-saved-bottom')) {
        e.preventDefault();
        S.clearSaved();
        ['name', 'phone', 'address', 'floor'].forEach(function (key) { fields[key].value = ''; });
        fields.area.value = '';
        document.querySelectorAll('#chk-lift input[name="lift"]').forEach(function (input) {
          input.checked = input.value === 'lift yes';
        });
        syncPicked(document.getElementById('chk-lift'));
        updateAreaNote();
        renderSaved();
        renderSummary();
        S.toast('Saved details cleared from this browser');
        return;
      }
      if (e.target.closest('[data-clear-history]')) {
        e.preventDefault();
        try { localStorage.removeItem(C.storageKeys.history); } catch (err) {}
        renderHistory();
        S.toast('Local booking history cleared');
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
