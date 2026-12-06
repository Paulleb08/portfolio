// Animations du portfolio pro, façon Shopify Editions (demandé par Paul le 26/11/2026), en style affiche soviétique :
// intro tracée au compas, fusées en parallaxe, chapitres plein écran collants dont le titre monte et grandit au défilement,
// blocs qui glissent à l'arrivée. Rien ne bouge si l'utilisateur réduit les animations ; tout est visible à l'impression.
(function () {
  var root = document.documentElement, on = root.classList.contains('mo');
  var chapters = [].slice.call(document.querySelectorAll('.chapter'));
  var fly = [].slice.call(document.querySelectorAll('.fly > span'));

  // Blocs qui arrivent en glissant (et ceux déjà dépassés s'affichent tout de suite : un défilement rapide ne doit rien sauter)
  var REV = '.cartouche,.toc>li,.about-title,.about-pts li,.about figure,.strengths article,.stats>div,.pitch,.banner p,.hero-band,.panel:not([hidden]) .sheet,.panel:not([hidden]).sheet,.table-wrap,.annexes article,.contact-box,footer .disp';
  var items = on ? [].slice.call(document.querySelectorAll(REV)) : [];
  items.forEach(function (el, i) { el.classList.add('rv'); el.style.setProperty('--d', (i % 4) * 70 + 'ms'); });
  function showAll() { items.forEach(function (el) { el.classList.add('in'); }); }
  if (items.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else showAll();
  addEventListener('beforeprint', showAll);

  // Défilement : progression de chaque chapitre (0 → 1 pendant qu'il reste collé) et parallaxe des fusées
  var ticking = false;
  function frame() {
    ticking = false;
    var vh = innerHeight, y = scrollY;
    chapters.forEach(function (c) {
      var r = c.getBoundingClientRect(), run = Math.max(1, r.height - vh);
      var p = Math.min(1, Math.max(0, -r.top / run));
      if (r.top > 0) p = Math.max(0, 1 - r.top / vh) * 0.25; // le titre commence à monter quand le chapitre arrive
      c.style.setProperty('--p', p.toFixed(3));
    });
    fly.forEach(function (f) { f.style.setProperty('--sy', (y * (+f.style.getPropertyValue('--k') || 1) * -0.35).toFixed(1) + 'px'); });
    document.querySelectorAll('.rv:not(.in)').forEach(function (el) { if (el.getBoundingClientRect().bottom < 0) el.classList.add('in'); });
  }
  function ask() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  if (on) { addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); frame(); }
  else chapters.forEach(function (c) { c.style.setProperty('--p', 1); });

  // Page de garde façon carlesfaus.com : les photos flottent et suivent le défilement avec de l'inertie (lissage « lerp »)
  var field = document.querySelector('.cf-field');
  if (field) {
    var imgs = [].slice.call(field.querySelectorAll('img')), cur = imgs.map(function () { return 0; });
    setTimeout(function () { field.classList.add('on'); }, on ? 150 : 0);
    if (on) (function drift(t) {
      var y = scrollY;
      if (y < innerHeight * 1.3) imgs.forEach(function (im, i) {
        var k = +im.style.getPropertyValue('--k') || 1, target = -y * k * 0.55 + Math.sin(t / 2600 + i * 1.7) * 14;
        cur[i] += (target - cur[i]) * 0.07;
        im.style.setProperty('--dy', cur[i].toFixed(1) + 'px');
      });
      requestAnimationFrame(drift);
    })(0);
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

// Fiches sur un anneau 3D (vidéos envoyées par Paul le 06/12/2026) : glisser ou flèches pour tourner,
// clic sur la carte de face = ouvrir la fiche, clic sur une carte de côté = l'amener de face. Bouton Grille / Anneau.
(function () {
  var stage = document.querySelector('.ring-stage'), ring = stage && stage.querySelector('.picker');
  if (!ring) return;
  var picks = [].slice.call(ring.querySelectorAll('.pick')), n = picks.length, step = 360 / n, sec = document.getElementById('missions');
  var mode = document.querySelector('.ring-mode'), cur = 0, angle = 0;
  picks.forEach(function (p, i) { p.style.setProperty('--i', i); });
  ring.style.setProperty('--step', step + 'deg');
  function go(i) {
    var d = ((i - cur) % n + n + n / 2) % n - n / 2; // plus court chemin
    cur = (i + n) % n; angle -= d * step;
    ring.style.setProperty('--a', angle + 'deg');
    picks.forEach(function (p, k) { p.classList.toggle('front', k === cur); p.tabIndex = k === cur ? 0 : -1; });
  }
  function on(v) {
    sec.classList.toggle('ring-on', v); mode.textContent = v ? 'Grille' : 'Anneau'; mode.setAttribute('aria-pressed', String(!v));
    picks.forEach(function (p) { p.tabIndex = 0; });
    if (v) go(cur);
  }
  // Un clic sur une carte de côté la fait tourner au lieu d'ouvrir la fiche (écouteur en capture, avant celui de la carte)
  var moved = false;
  ring.addEventListener('click', function (e) {
    if (!sec.classList.contains('ring-on')) return;
    var p = e.target.closest('.pick'); if (!p) return;
    if (moved || !p.classList.contains('front')) { e.stopPropagation(); e.preventDefault(); if (!moved) go(picks.indexOf(p)); return; }
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && play(p)) { e.stopPropagation(); e.preventDefault(); }
  }, true);
  // La fiche de face devient un disque qui sort du carnet, tourne et entre dans le lecteur, puis la fiche s'ouvre
  var player = document.querySelector('.player'), busy = false;
  function play(p) {
    if (busy || !player || !player.animate) return false;
    busy = true;
    var c = p.querySelector('.card').getBoundingClientRect(), s = player.querySelector('.pl-slot').getBoundingClientRect(), d = document.createElement('div');
    var size = Math.min(c.width * .82, 220), x0 = c.left + c.width / 2 - size / 2, y0 = c.top + c.height / 2 - size / 2;
    var dx = s.left + s.width / 2 - size / 2 - x0, dy = s.top - size / 2 - y0;
    d.className = 'disc'; d.style.cssText = 'left:' + x0 + 'px;top:' + y0 + 'px;width:' + size + 'px;height:' + size + 'px';
    d.style.setProperty('--img', 'url("' + p.querySelector('img').src + '")'); // adresse complète : sinon résolue depuis assets/
    document.body.appendChild(d);
    var lcd = player.querySelector('.pl-t'), n = String(picks.indexOf(p) + 1).padStart(2, '0');
    d.animate([
      { transform: 'translate(0,0) scale(.55) rotate(0deg)', opacity: 0 },
      { transform: 'translate(0,' + (-c.height * .32) + 'px) scale(1) rotate(200deg)', opacity: 1, offset: .32 },
      { transform: 'translate(' + dx + 'px,' + (dy - 30) + 'px) scale(.92) rotate(620deg)', opacity: 1, offset: .72 },
      { transform: 'translate(' + dx + 'px,' + (dy + size * .45) + 'px) scale(.92,.08) rotate(760deg)', opacity: 0 }
    ], { duration: 1500, easing: 'cubic-bezier(.65,0,.25,1)' }).onfinish = function () {
      d.remove(); player.classList.add('playing');
      lcd.textContent = '▶ ' + n + ' — ' + p.querySelector('.t').textContent;
      setTimeout(function () {
        busy = false; showPanel(p.dataset.show);
        var f = document.getElementById(p.dataset.show); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 450);
    };
    return true;
  }
  var x0 = 0, a0 = 0;
  stage.addEventListener('pointerdown', function (e) { if (!sec.classList.contains('ring-on')) return; x0 = e.clientX; a0 = angle; moved = false; stage.classList.add('drag'); });
  stage.addEventListener('pointermove', function (e) {
    if (!stage.classList.contains('drag')) return;
    var dx = e.clientX - x0;
    if (!moved && Math.abs(dx) > 6) { moved = true; try { stage.setPointerCapture(e.pointerId); } catch (er) {} } // capture seulement en glissant, sinon le clic n'atteint plus la carte
    ring.style.setProperty('--a', (a0 + dx * 0.35) + 'deg');
  });
  function end(e) {
    if (!stage.classList.contains('drag')) return; stage.classList.remove('drag');
    var a = a0 + (e.clientX - x0) * 0.35, k = Math.round(-a / step); angle = -k * step; cur = ((k % n) + n) % n;
    ring.style.setProperty('--a', angle + 'deg');
    picks.forEach(function (p, j) { p.classList.toggle('front', j === cur); p.tabIndex = j === cur ? 0 : -1; });
    setTimeout(function () { moved = false; }, 0);
  }
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  document.querySelector('.ring-prev').addEventListener('click', function () { go(cur - 1); });
  document.querySelector('.ring-next').addEventListener('click', function () { go(cur + 1); });
  stage.addEventListener('keydown', function (e) { if (!sec.classList.contains('ring-on')) return; if (e.key === 'ArrowLeft') { go(cur - 1); e.preventDefault(); } if (e.key === 'ArrowRight') { go(cur + 1); e.preventDefault(); } });
  mode.addEventListener('click', function () { on(!sec.classList.contains('ring-on')); });
  on(!matchMedia('(prefers-reduced-motion: reduce)').matches);
  addEventListener('beforeprint', function () { sec.classList.remove('ring-on'); });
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
