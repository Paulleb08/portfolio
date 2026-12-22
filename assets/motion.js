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

// Boutons (vidéo d'idkwebstuff envoyée par Paul le 07/12/2026) : au survol, un petit marteau tape les lettres une à une,
// elles tremblent de plus en plus fort ; au 14e coup elles volent en éclats puis se remettent en place.
// Le libellé n'est découpé en lettres que pendant le survol (sinon la traduction automatique ne le lirait plus).
(function () {
  if (!document.documentElement.classList.contains('mo') || !matchMedia('(hover: hover)').matches || !document.body.animate) return;
  var HAMMER = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="8" y="10.5" width="15" height="3" rx="1"/><rect x="2" y="4" width="7" height="16" rx="1.5"/></svg>', SHATTER = 14;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  [].slice.call(document.querySelectorAll('.btn')).forEach(function (b) {
    if (b.children.length) return;
    var text, letters, hm, hits = 0, cur = 0, over = false;
    function aim() { // le marteau se place au-dessus d'une lettre (pas une espace)
      var i = 0; do { cur = Math.floor(Math.random() * letters.length); } while (letters[cur].textContent === ' ' && ++i < 20);
      hm.style.left = (letters[cur].getBoundingClientRect().left - b.getBoundingClientRect().left + letters[cur].offsetWidth / 2 - 5) + 'px';
    }
    function hit() {
      if (!letters) return;
      hits++;
      if (hits >= SHATTER) { // éclats puis retour
        hits = 0;
        letters.forEach(function (l) {
          l.animate([{ transform: 'none' }, { transform: 'translate(' + rnd(-34, 34) + 'px,' + rnd(-30, 18) + 'px) rotate(' + rnd(-120, 120) + 'deg)', opacity: .5, offset: .3 }, { transform: 'none', opacity: 1 }],
            { duration: 1100, easing: 'cubic-bezier(.2,.8,.3,1)' });
        });
      } else {
        var k = 1 + hits / SHATTER * 2.5;
        [cur, cur - 1, cur + 1].forEach(function (i, n) {
          var l = letters[i]; if (!l) return;
          l.animate([{ transform: 'translate(' + rnd(-2, -4) * k / (n + 1) + 'px,' + rnd(1, 4) * k / (n + 1) + 'px) rotate(' + rnd(-14, 14) * k / (n + 1) + 'deg)' }, { transform: 'none' }],
            { duration: 380, easing: 'cubic-bezier(.3,1.7,.5,1)' });
        });
      }
      aim();
    }
    b.addEventListener('mouseenter', function () {
      over = true;
      if (!letters) {
        text = b.textContent; b.setAttribute('aria-label', text.trim()); b.textContent = '';
        var w = document.createElement('span'); w.className = 'bw'; w.setAttribute('aria-hidden', 'true'); b.appendChild(w); // un seul bloc : le bouton est en flex, sinon chaque lettre serait espacée
        letters = [].map.call(text, function (ch) { var l = document.createElement('span'); l.className = 'bl'; l.textContent = ch; w.appendChild(l); return l; });
      }
      if (!hm) {
        hm = document.createElement('span'); hm.className = 'hm'; hm.setAttribute('aria-hidden', 'true'); hm.innerHTML = HAMMER;
        b.appendChild(hm); aim(); hm.addEventListener('animationiteration', hit);
      }
    });
    b.addEventListener('mouseleave', function () {
      over = false;
      if (hm) { hm.remove(); hm = null; }
      setTimeout(function () { if (!over && letters) { b.textContent = text; b.removeAttribute('aria-label'); letters = null; hits = 0; } }, 1200);
    });
  });
})();

// Ticket de contact : s'imprime quand il arrive à l'écran
(function () {
  var w = document.querySelector('.receipt-wrap'); if (!w) return;
  if (!('IntersectionObserver' in window)) { w.classList.add('in'); return; }
  var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { w.classList.add('in'); io.disconnect(); } }, { threshold: .15 });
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

// Swiss punk (22/12/2026) : les lettres du nom échangent leurs dessins (graisse et chasse) deux par deux, tant que la couverture est à l'écran
(function () {
  if (!document.documentElement.classList.contains('mo') || !('IntersectionObserver' in window)) return;
  var h = document.querySelector('.pill h1'), lines = [].map.call(document.querySelectorAll('.pill h1 span'), function (l) { return [].slice.call(l.children); }), timer;
  if (!h || !lines.length) return;
  function swap(a, b) { ['--wt', '--wd'].forEach(function (k) { var t = a.style.getPropertyValue(k); a.style.setProperty(k, b.style.getPropertyValue(k)); b.style.setProperty(k, t); }); }
  function beat() { lines.forEach(function (l) { var i = Math.floor(Math.random() * l.length); swap(l[i], l[(i + 1 + Math.floor(Math.random() * (l.length - 1))) % l.length]); }); }
  new IntersectionObserver(function (es) { clearInterval(timer); if (es[0].isIntersecting) timer = setInterval(beat, 2200); }).observe(h);
})();
