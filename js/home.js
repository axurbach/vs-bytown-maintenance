/* =========================================================
   BYTOWN MAINTENANCE: home.js
   ========================================================= */
(function () {
  'use strict';

  var $  = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };


  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');


  /* ---------- 1. Before / After carousel ----------
     Back / Next changes the cards straight away, with a copy of the old cards laid on top that fades away
     The old cards therefore dissolve into the new ones (a cross-fade) */
  var FADE_TIME = 450;  // ms

  var stage   = $('[data-carousel]');
  var track   = $('.ba__track', stage);
  var slides  = $$('.slide', stage);
  var count   = $('.ba__count', stage);
  var current = 0;

  function showSlide(index) {
    var n = slides.length;
    current = ((index % n) + n) % n;
    slides.forEach(function (slide, i) {
      var offset = i === current ? 0 : ((i - current + 1) % n + n) % n - 1;
      slide.classList.toggle('is-active', offset === 0);
      slide.classList.toggle('is-prev',   offset === -1);
      slide.classList.toggle('is-next',   offset === 1);
      slide.classList.toggle('is-far',    offset > 1);          
      slide.setAttribute('aria-hidden', offset === 0 ? 'false' : 'true');
      slide.inert = offset !== 0;                            
    });
    count.textContent = (current + 1) + ' / ' + n;
  }

  function goTo(index) {
    if (reduceMotion.matches) { showSlide(index); return; }

    var ghost = document.createElement('div');                  
    ghost.className = 'ba__ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.inert = true;
    slides.forEach(function (slide) { ghost.appendChild(slide.cloneNode(true)); });
    track.appendChild(ghost);

    showSlide(index);                                           

    ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_TIME, easing: 'ease-in-out', fill: 'forwards' })
         .onfinish = function () { ghost.remove(); };
  }

  $('.ba__btn--prev', stage).addEventListener('click', function () { goTo(current - 1); });
  $('.ba__btn--next', stage).addEventListener('click', function () { goTo(current + 1); });
  showSlide(0);

  // Photos for jobs 2 and 3 are lazy in the HTML; fetch them as soon as the page has finished loading
  window.addEventListener('load', function () {
    $$('img[loading="lazy"]', stage).forEach(function (img) { img.loading = 'eager'; });
  });


  /* ---------- 2. Before / After image slider ---------- */
  $$('[data-compare]').forEach(function (box) {
    var range  = $('.compare__range', box);
    var shown  = 50;      
    var target = 50;      
    var frame  = null;

    function draw() {
      shown += (target - shown) * 0.3;
      if (reduceMotion.matches || Math.abs(target - shown) < 0.05) shown = target;
      box.style.setProperty('--pos', shown + '%');
      frame = shown === target ? null : requestAnimationFrame(draw);
    }
    function moveTo(value) {
      target = Math.max(0, Math.min(100, value));
      range.value = target;              // keeps the keyboard arrows in step
      if (!frame) frame = requestAnimationFrame(draw);
    }

    range.addEventListener('input', function () { moveTo(parseFloat(range.value)); });

    // Finger and mouse: drag anywhere on the photo (phones can't grab the range input's thin handle)
    var startX = null, startY = 0, dragging = false;
    function follow(e) {
      var rect = box.getBoundingClientRect();
      moveTo((e.clientX - rect.left) / rect.width * 100);
    }
    box.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      startX = e.clientX;
      startY = e.clientY;
      dragging = e.pointerType === 'mouse';
      box.setPointerCapture(e.pointerId);
      if (dragging) { e.preventDefault(); follow(e); }
    });
    box.addEventListener('pointermove', function (e) {
      if (startX === null) return;
      // on touch, wait for a clearly sideways move so scrolling the page doesn't nudge the divider
      var dx = Math.abs(e.clientX - startX), dy = Math.abs(e.clientY - startY);
      if (!dragging) dragging = dx > 6 && dx > dy;
      if (dragging) follow(e);
    });
    box.addEventListener('pointerup', function (e) {
      if (startX !== null) follow(e);    // a simple tap also moves the divider
      startX = null;
    });
    box.addEventListener('pointercancel', function () { startX = null; });   // the page started scrolling

    draw();
  });


  /* ---------- 3. "Show More" / "Show Less" (mobile services) ---------- */
  var cards     = $('#cards');
  var toggle    = $('.show-more');
  var moreLabel = $('.show-more__more', toggle);
  var lessLabel = $('.show-more__less', toggle);
  var extras    = $$('.is-extra', cards);
  var moving    = false;
  var DURATION  = 500;  // ms

  toggle.addEventListener('click', function () {
    if (moving) return;
    var open = !cards.classList.contains('is-expanded');

    moreLabel.hidden = open;
    lessLabel.hidden = !open;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');

    if (reduceMotion.matches) { cards.classList.toggle('is-expanded', open); return; }
    moving = true;

    var from = cards.offsetHeight;                    
    cards.classList.toggle('is-expanded', open);
    var to = cards.offsetHeight;                         
    if (!open) cards.classList.add('is-expanded');      

    cards.classList.add('is-animating');
    var fades = extras.map(function (el) {
      return el.animate([{ opacity: open ? 0 : 1 }, { opacity: open ? 1 : 0 }],
                        { duration: DURATION, easing: 'ease', fill: 'forwards' });
    });
    var grow = cards.animate([{ height: from + 'px' }, { height: to + 'px' }],
                             { duration: DURATION, easing: 'ease-in-out' });

    grow.onfinish = function () {
      if (!open) cards.classList.remove('is-expanded');
      fades.forEach(function (a) { a.cancel(); });
      cards.classList.remove('is-animating');
      moving = false;
      var box = toggle.getBoundingClientRect();        
      if (box.top < 0 || box.bottom > window.innerHeight) toggle.scrollIntoView({ block: 'center', behavior: 'smooth' });
    };
  });


  /* ---------- 4. Contact form ----------
     Sends the form to Formspree without leaving the page, then opens thanks.html */
  var form      = $('#contact');
  var errorBox  = $('#form-error');
  var submitBtn = $('button[type="submit"]', form);

  if (form.action.indexOf('YOUR_ID') !== -1) {
    console.warn('Contact form: replace YOUR_ID in the <form action> in index.html with your Formspree form ID.');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errorBox.hidden = true;
    submitBtn.disabled = true;
    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    }).then(function (res) {
      if (res.ok) { window.location.href = 'thanks.html'; }
      else { throw new Error('failed'); }
    }).catch(function () {
      errorBox.hidden = false;
      submitBtn.disabled = false;
    });
  });

})();
