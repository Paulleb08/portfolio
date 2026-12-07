// Animations du portfolio pro, façon Shopify Editions (demandé par Paul le 26/11/2026), en style affiche soviétique :
// intro tracée au compas, fusées en parallaxe, chapitres plein écran collants dont le titre monte et grandit au défilement,
// blocs qui glissent à l'arrivée. Rien ne bouge si l'utilisateur réduit les animations ; tout est visible à l'impression.
(function () {
  var root = document.documentElement, on = root.classList.contains('mo');
  var fly = [].slice.call(document.querySelectorAll('.fly > span'));

  // Blocs qui arrivent en glissant (et ceux déjà dépassés s'affichent tout de suite : un défilement rapide ne doit rien sauter)
  var REV = '.ch-stick,.cartouche,.toc>li,.about-title,.about-pts li,.about figure,.strengths article,.stats>div,.pitch,.banner p,.hero-band,.table-wrap,.annexes article,.contact-box,footer .disp';
  var items = on ? [].slice.call(document.querySelectorAll(REV)) : [];
  items.forEach(function (el, i) { el.classList.add('rv'); el.style.setProperty('--d', (i % 4) * 70 + 'ms'); });
  function showAll() { items.forEach(function (el) { el.classList.add('in'); }); }
  if (items.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else showAll();
  addEventListener('beforeprint', showAll);

  // Défilement : parallaxe des fusées et blocs déjà dépassés (liste gardée en mémoire, pas de recherche dans la page à chaque image)
  var ticking = false;
  function frame() {
    ticking = false;
    var y = scrollY;
    fly.forEach(function (f) { f.style.setProperty('--sy', (y * (+f.style.getPropertyValue('--k') || 1) * -0.35).toFixed(1) + 'px'); });
    if (items.length) items = items.filter(function (el) { if (el.classList.contains('in')) return false; if (el.getBoundingClientRect().bottom < 0) { el.classList.add('in'); return false; } return true; });
  }
  function ask() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  if (on) { addEventListener('scroll', ask, { passive: true }); frame(); }

  // Page de garde façon carlesfaus.com : les photos flottent et suivent le défilement avec de l'inertie (lissage « lerp »)
  var field = document.querySelector('.cf-field');
  if (field) {
    var imgs = [].slice.call(field.querySelectorAll('img')), cur = imgs.map(function () { return 0; });
    setTimeout(function () { field.classList.add('on'); }, on ? 150 : 0);
    // la boucle ne tourne que lorsque la page de garde est à l'écran (sinon elle occupait le processeur en continu)
    var raf = 0;
    function drift(t) {
      var y = scrollY;
      imgs.forEach(function (im, i) {
        var k = +im.style.getPropertyValue('--k') || 1, target = -y * k * 0.55 + Math.sin(t / 2600 + i * 1.7) * 14;
        cur[i] += (target - cur[i]) * 0.07;
        im.style.setProperty('--dy', cur[i].toFixed(1) + 'px');
      });
      raf = requestAnimationFrame(drift);
    }
    if (on && 'IntersectionObserver' in window) new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { if (!raf) raf = requestAnimationFrame(drift); } else { cancelAnimationFrame(raf); raf = 0; }
    }).observe(field);
  }

  // Intro : écran bleu nuit, épure au compas qui se trace, nom, puis rideau qui se lève (une fois par visite)
  var seen; try { seen = sessionStorage.getItem('intro'); } catch (e) {}
  if (!on || seen || location.hash.length > 1) return;
  try { sessionStorage.setItem('intro', '1'); } catch (e) {}
  var o = document.createElement('div'); o.className = 'mo-intro'; o.setAttribute('aria-hidden', 'true');
  o.innerHTML = '<svg viewBox="0 0 800 500" fill="none" stroke="#f2b705" stroke-width="1.4">' +
    '<circle cx="400" cy="250" r="170"/><circle cx="400" cy="250" r="110"/><path d="M80 420 L720 80"/><path d="M80 80 L720 420"/>' +
    '<path d="M400 20 V480"/><path d="M60 250 H740"/><path d="M230 250 A170 170 0 0 1 570 250" stroke="#c8331f" stroke-width="3"/>' +
    '<path d="M400 250 L560 120" stroke="#c8331f" stroke-width="3"/></svg><p class="disp notranslate">Paul Signe</p><small>Portfolio 2026 – 2027</small>';
  document.body.appendChild(o);
  function close() { o.classList.add('out'); setTimeout(function () { o.remove(); }, 900); }
  o.addEventListener('click', close);
  setTimeout(close, 2300);
})();

// Liste des fiches (07/12/2026, demandé par Paul à la place de l'anneau) : au survol, la photo de la ligne suit la souris
(function () {
  var list = document.querySelector('.mlist'); if (!list) return;
  list.addEventListener('pointermove', function (e) {
    list.style.setProperty('--mx', e.clientX + 'px'); list.style.setProperty('--my', e.clientY + 'px');
  });
})();

// Ouverture d'une fiche : numérote ses blocs dans l'ordre de lecture (--k = délai), puis rejoue l'animation à chaque ouverture
(function () {
  var sp = window.showPanel;
  if (!sp || !document.documentElement.classList.contains('mo')) return;
  [].slice.call(document.querySelectorAll('.panel[data-group="missions"]')).forEach(function (p) {
    var n = 0; // en-tête, mission puis rubriques : un seul compteur, dans l'ordre de lecture
    [].slice.call(p.querySelectorAll('.fhead>div,.mission,.fields>.field')).forEach(function (el) { el.style.setProperty('--k', n++); });
    ['.flow li', '.photos figure'].forEach(function (sel) { // étapes et photos : leur propre cadence
      [].slice.call(p.querySelectorAll(sel)).forEach(function (el, k) { el.style.setProperty('--k', k); });
    });
  });
  function fx(p) { p.classList.remove('fx'); void p.offsetWidth; p.classList.add('fx'); }
  window.showPanel = function (id) {
    var p = document.getElementById(id), was = p && !p.hidden;
    sp(id);
    if (p && p.dataset.group === 'missions' && !was) fx(p); // fiche déjà ouverte : on ne rejoue pas l'animation (sinon elle se chargeait deux fois)
  };
  // la fiche ouverte au chargement s'anime une seule fois, quand elle arrive à l'écran
  var first = document.querySelector('.panel[data-group="missions"]:not([hidden])');
  if (first && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); if (!first.classList.contains('fx') && !first.hidden) fx(first); } }, { threshold: .05 });
    io.observe(first);
  }
})();

// Ouverture d'une fiche : numérote ses blocs dans l'ordre de lecture (--k = délai), puis rejoue l'animation à chaque ouverture
(function () {
  var sp = window.showPanel;
  if (!sp || !document.documentElement.classList.contains('mo')) return;
  [].slice.call(document.querySelectorAll('.panel[data-group="missions"]')).forEach(function (p) {
    var n = 0; // en-tête, mission puis rubriques : un seul compteur, dans l'ordre de lecture
    [].slice.call(p.querySelectorAll('.fhead>div,.mission,.fields>.field')).forEach(function (el) { el.style.setProperty('--k', n++); });
    ['.flow li', '.photos figure'].forEach(function (sel) { // étapes et photos : leur propre cadence
      [].slice.call(p.querySelectorAll(sel)).forEach(function (el, k) { el.style.setProperty('--k', k); });
    });
  });
  window.showPanel = function (id) {
    sp(id);
    var p = document.getElementById(id); if (!p || p.dataset.group !== 'missions') return;
    p.classList.remove('fx'); void p.offsetWidth; p.classList.add('fx');
  };
})();

// Ticket de contact : s'imprime quand il arrive à l'écran
(function () {
  var w = document.querySelector('.receipt-wrap'); if (!w) return;
  if (!('IntersectionObserver' in window)) { w.classList.add('in'); return; }
  var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { w.classList.add('in'); io.disconnect(); } }, { threshold: .35 });
  io.observe(w);
})();

// Console d'accueil rétro : l'écran tape un message ; une touche survolée (ou la lettre tapée au clavier) décrit sa rubrique
(function () {
  var dev = document.querySelector('.device'); if (!dev) return;
  var txt = dev.querySelector('.dv-txt'), keys = [].slice.call(dev.querySelectorAll('.key')), still = matchMedia('(prefers-reduced-motion: reduce)').matches, timer;
  function type(s) {
    clearInterval(timer);
    if (still) { txt.textContent = s; return; }
    var i = 0; txt.textContent = '';
    timer = setInterval(function () { txt.textContent = s.slice(0, ++i); if (i >= s.length) clearInterval(timer); }, 28);
  }
  var intro = ['> Bonjour, je suis Paul Signe.', '> Futur technicien en conception mécanique.', '> Touchez une lettre de mon nom.'], k = 0, loop;
  function next() { type(intro[k++ % intro.length]); }
  function start() { if (!still) { next(); loop = setInterval(next, 3400); } }
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { start(); io.disconnect(); } }); io.observe(dev); } else start();
  keys.forEach(function (key) {
    function show() { clearInterval(loop); type('> ' + key.querySelector('b').textContent + ' — ' + key.dataset.desc); }
    key.addEventListener('mouseenter', show); key.addEventListener('focus', show);
  });
  addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    var r = dev.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; // seulement quand la console est à l'écran
    var key = keys.filter(function (x) { return x.querySelector('b').textContent === e.key.toUpperCase() || (e.key === 'Enter' && x.classList.contains('key-enter')); })[0];
    if (!key) return;
    key.classList.add('hit'); setTimeout(function () { key.classList.remove('hit'); }, 160);
    clearInterval(loop); type('> ' + key.querySelector('b').textContent + ' — ' + key.dataset.desc);
    if (e.key === 'Enter') key.click();
  });
})();
