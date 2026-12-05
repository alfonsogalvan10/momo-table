/* Momo Table · interaction layer */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 1. Scroll reveal ───────────────────────────────────── */
  var revealables = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  var pending = revealables.slice();
  var rafId = 0;

  function show(el) {
    el.classList.add('is-in');
    pending = pending.filter(function (p) { return p !== el; });
  }

  // Anything already at or above the fold gets revealed on the next frame, and a
  // throttled scroll sweep rescues elements a fast jump skips over (anchor links,
  // End key, restored scroll position).
  function sweep() {
    rafId = 0;
    var limit = window.innerHeight * 0.94;
    pending.slice().forEach(function (el) {
      if (el.getBoundingClientRect().top < limit) show(el);
    });
    // once everything has been revealed the scroll listener has nothing left to do
    if (!pending.length) {
      window.removeEventListener('scroll', queueSweep);
      window.removeEventListener('resize', queueSweep);
    }
  }

  function queueSweep() {
    if (!rafId) rafId = requestAnimationFrame(sweep);
  }

  if (reduced || !('IntersectionObserver' in window)) {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
    pending = [];
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { show(entry.target); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });

    revealables.forEach(function (el) { io.observe(el); });
    window.addEventListener('scroll', queueSweep, { passive: true });
    window.addEventListener('resize', queueSweep, { passive: true });
    sweep();
  }

  /* ── 2. Nav: glass density once the page moves ──────────── */
  var nav = document.getElementById('nav');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      nav.classList.toggle('is-stuck', window.scrollY > 12);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── 3. Overlay menu ───────────────────────────────────── */
  var burger = document.getElementById('burger');
  var overlay = document.getElementById('menu-overlay');
  var overlayLinks = overlay.querySelectorAll('a');
  var lastFocused = null;
  var focusTimer = 0;

  function focusables() {
    return Array.prototype.slice.call(overlay.querySelectorAll('a[href], button'))
      .filter(function (el) { return el.offsetWidth > 0; });
  }

  function openMenu() {
    lastFocused = document.activeElement;
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('is-locked');
    focusTimer = window.setTimeout(function () { overlayLinks[0].focus(); }, 380);
  }

  function closeMenu(returnFocus) {
    window.clearTimeout(focusTimer);
    // move focus out before hiding, so nothing focused ends up inside aria-hidden
    if (overlay.contains(document.activeElement)) {
      (returnFocus && lastFocused ? lastFocused : burger).focus();
    }
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('is-locked');
    if (returnFocus && lastFocused) lastFocused.focus();
  }

  burger.addEventListener('click', function () {
    if (burger.getAttribute('aria-expanded') === 'true') closeMenu(true);
    else openMenu();
  });

  overlayLinks.forEach(function (a) {
    a.addEventListener('click', function () { closeMenu(false); });
  });

  document.addEventListener('keydown', function (e) {
    if (!overlay.classList.contains('is-open')) return;
    if (e.key === 'Escape') { closeMenu(true); return; }
    if (e.key !== 'Tab') return;

    var trap = focusables();
    if (!trap.length) return;
    var first = trap[0];
    var last = trap[trap.length - 1];
    var active = document.activeElement;

    if (e.shiftKey && (active === first || !overlay.contains(active))) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault(); first.focus();
    }
  });

  /* ── 4. Smooth anchor scroll with nav offset ───────────── */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top: top, behavior: reduced ? 'auto' : 'smooth' });
      if (history.replaceState) history.replaceState(null, '', id);
    });
  });

  /* ── 5. Booking form ───────────────────────────────────── */
  var form = document.getElementById('booking');
  var done = document.getElementById('form-done');
  var summary = document.getElementById('form-summary');
  var resend = document.getElementById('resend-form');
  var reset = document.getElementById('reset-form');
  var dateInput = document.getElementById('f-date');
  var lastRequest = null;

  if (dateInput) {
    var today = new Date();
    dateInput.min = today.toISOString().slice(0, 10);
  }

  function setErr(name, msg) {
    var el = form.querySelector('[data-err="' + name + '"]');
    var field = form.querySelector('[name="' + name + '"]');
    if (el) {
      el.textContent = msg || '';
      if (el.id && field) {
        if (msg) field.setAttribute('aria-describedby', el.id);
        else field.removeAttribute('aria-describedby');
      }
    }
    if (field) field.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }

  function buildMailto(req) {
    var subject = 'Momo Table class, ' + req.name + ', ' + req.size + ' people';
    var body = [
      'Name: ' + req.name,
      'Email: ' + req.email,
      'People: ' + req.size,
      'Preferred date: ' + req.date,
      '',
      req.message || '(no extra notes)'
    ].join('\n');
    return 'mailto:hola@momotable.es?subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(body);
  }

  function buildSummary(req) {
    return [
      'Name: ' + req.name,
      'Email: ' + req.email,
      'People: ' + req.size,
      'Preferred date: ' + req.date,
      'Notes: ' + (req.message || 'none')
    ].join('\n');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = new FormData(form);
    var req = {
      name: (data.get('name') || '').toString().trim(),
      email: (data.get('email') || '').toString().trim(),
      size: parseInt(data.get('size'), 10),
      date: (data.get('date') || '').toString(),
      message: (data.get('message') || '').toString().trim()
    };
    var ok = true;

    setErr('name'); setErr('email'); setErr('size'); setErr('date');

    if (req.name.length < 2) { setErr('name', 'Add the name we should write back to.'); ok = false; }
    if (!validEmail(req.email)) { setErr('email', 'That email looks incomplete.'); ok = false; }
    if (!req.size || req.size < 8 || req.size > 20) {
      setErr('size', 'Eight to twenty people per class.');
      ok = false;
    }
    if (!req.date) { setErr('date', 'Pick a date, even a rough one.'); ok = false; }

    if (!ok) {
      var firstBad = form.querySelector('[aria-invalid="true"]');
      if (firstBad) firstBad.focus();
      return;
    }

    lastRequest = req;
    try { localStorage.setItem('momotable:last-request', JSON.stringify(req)); } catch (err) {}

    window.location.href = buildMailto(req);

    summary.textContent = buildSummary(req);
    form.hidden = true;
    done.hidden = false;
    done.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  });

  resend.addEventListener('click', function () {
    if (!lastRequest) return;
    window.location.href = buildMailto(lastRequest);
  });

  reset.addEventListener('click', function () {
    done.hidden = true;
    form.hidden = false;
    var name = form.querySelector('#f-name');
    if (name) name.focus();
  });

  /* ── 6. FAQ: one open at a time ────────────────────────── */
  var items = document.querySelectorAll('.faq__list details');
  items.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      items.forEach(function (other) {
        if (other !== d && other.open) other.open = false;
      });
    });
  });
})();
