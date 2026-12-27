/* =========================================================
   BYTOWN MAINTENANCE: common.js
     1. Mobile menu
     2. English / French
   ========================================================= */
(function () {
  'use strict';

  var $  = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };


  /* ---------- 1. Mobile menu ---------- */
  var menu      = $('#menu');
  var menuBtn   = $('.menu-btn');
  var menuClose = $('.menu__close');
  var behindMenu = $$('.skip-link, .header, main, footer');

  function lockPage(locked) {
    behindMenu.forEach(function (el) { el.inert = locked; });
    document.body.classList.toggle('menu-open', locked);
  }
  function openMenu() {
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    menuBtn.setAttribute('aria-expanded', 'true');
    lockPage(true);
    menuClose.focus();
  }
  function closeMenu(returnFocus) {
    if (!menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    menuBtn.setAttribute('aria-expanded', 'false');
    lockPage(false);
    if (returnFocus) menuBtn.focus();
  }

  menuBtn.addEventListener('click', openMenu);
  menuClose.addEventListener('click', function () { closeMenu(true); });
  $$('.menu__nav a').forEach(function (a) { a.addEventListener('click', function () { closeMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(true); });
  window.matchMedia('(min-width: 900px)').addEventListener('change', function () { closeMenu(false); });


  /* ---------- 2. English / French ---------- */
  var fr = (window.translations && window.translations.fr) || {};

  function setLanguage(next) {
    document.documentElement.lang = next;
    try { sessionStorage.setItem('lang', next); } catch (e) {}

    $$('[data-i18n]').forEach(function (el) {
      if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
      var key = el.getAttribute('data-i18n');
      el.innerHTML = (next === 'fr' && fr[key] !== undefined) ? fr[key] : el.dataset.en;
    });

    $$('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(',').forEach(function (pair) {
        var parts  = pair.split(':');
        var attr   = parts[0].trim();
        var key    = parts[1].trim();
        var backup = 'data-en-' + attr;
        if (!el.hasAttribute(backup)) el.setAttribute(backup, el.getAttribute(attr) || '');
        el.setAttribute(attr, (next === 'fr' && fr[key] !== undefined) ? fr[key] : el.getAttribute(backup));
      });
    });

    $$('[data-lang-block]').forEach(function (el) {
      el.hidden = el.getAttribute('data-lang-block') !== next;
    });

    $$('.lang button').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-lang') === next ? 'true' : 'false');
    });
  }

  $$('.lang button').forEach(function (btn) {
    btn.addEventListener('click', function () { setLanguage(btn.getAttribute('data-lang')); });
  });

  // True only when the visitor clicked a link from another page of this site (not on reload or a fresh visit)
  function arrivedFromThisSite() {
    try {
      var nav = performance.getEntriesByType('navigation')[0];
      if (nav && nav.type !== 'navigate') return false;
      return !!document.referrer && new URL(document.referrer).host === location.host;
    } catch (e) { return false; }
  }

  var start = 'en';
  if (arrivedFromThisSite()) {
    try { if (sessionStorage.getItem('lang') === 'fr') start = 'fr'; } catch (e) {}
  }
  setLanguage(start);

})();
