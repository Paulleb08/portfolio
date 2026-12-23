// Objets 3D du portfolio pro (demandés par Paul le 22/12/2026), rendus en trame d'imprimerie façon affiche « swiss punk ».
// Un seul rendu WebGL partagé, recopié dans chaque <canvas class="o3" data-o="…"> visible. Glisser = tourner l'objet.
// Sans WebGL ou sans Three.js, les photos des chapitres restent affichées (classe .d3 absente).
(function () {
  var cvs = [].slice.call(document.querySelectorAll('canvas.o3'));
  if (!cvs.length || !window.THREE) return;
  var T3 = THREE, gl;
  try { gl = new T3.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return; }
  gl.setClearColor(0, 0);
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, dpr = Math.min(devicePixelRatio || 1, 2);
  var css = getComputedStyle(document.documentElement), pal = function (n) { return css.getPropertyValue(n).trim(); };
  var SOFT = pal('--soft'), WHITE = pal('--light'), INK = pal('--dark'), DARK = .56; // DARK : pièce sombre = trame plus dense

  // Trame : le ton de chaque face devient la taille d'un point d'encre
  var VS = 'varying vec3 vN;void main(){vN=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  var FS = 'uniform vec3 uC;uniform vec3 uI;uniform float uK;uniform float uD;varying vec3 vN;void main(){' +
    'vec3 n=normalize(vN)*(gl_FrontFacing?1.:-1.);float l=clamp((dot(n,normalize(vec3(-.45,.75,.6)))*.66+.4)*uK,0.,1.);' +
    'vec2 g=fract(mat2(.7071,-.7071,.7071,.7071)*gl_FragCoord.xy/uD)-.5;float r=l>.86?0.:sqrt(1.-l)*.78;' +
    'float ink=1.-smoothstep(r-.09,r+.09,length(g));if(r==0.)ink=0.;gl_FragColor=vec4(mix(uC,uI,ink),1.);}';
  function mat(c, k) {
    return new T3.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, side: T3.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
      uniforms: { uC: { value: new T3.Color(c) }, uI: { value: new T3.Color(INK) }, uK: { value: k || 1 }, uD: { value: 4.5 * dpr } } });
  }
  var line = new T3.LineBasicMaterial({ color: INK });
  function part(geo, c, k) { // facettes nettes + arêtes tracées, comme une vue CATIA
    geo = geo.index ? geo.toNonIndexed() : geo; geo.computeVertexNormals();
    var m = new T3.Mesh(geo, mat(c, k)); m.add(new T3.LineSegments(new T3.EdgesGeometry(geo, 28), line)); return m;
  }
  function group(list) { var g = new T3.Group(); list.forEach(function (m) { g.add(m); }); return g; }
  function at(m, x, y, z) { m.position.set(x, y, z); return m; }
  function rot(m, x, y, z) { m.rotation.set(x, y, z); return m; }
  function box(w, h, d, c, k) { return part(new T3.BoxGeometry(w, h, d), c, k); }
  function cyl(r, h, c, k, n) { return part(new T3.CylinderGeometry(r, r, h, n || 48), c, k); }
  function lathe(pts, c, k) { return part(new T3.LatheGeometry(pts.map(function (p) { return new T3.Vector2(p[0], p[1]); }), 72), c, k); }
  function ring(a, b, h, c, k) { return lathe([[a, 0], [b, 0], [b, h], [a, h], [a, 0]], c, k); }
  function plate(w, h, d, holes, c, k) { // plaque percée
    var s = new T3.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.lineTo(-w / 2, -h / 2);
    holes.forEach(function (o) { var p = new T3.Path(); p.absarc(o[0], o[1], o[2], 0, Math.PI * 2, true); s.holes.push(p); });
    return part(new T3.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 28 }), c, k);
  }

  var MAKE = {
    // Haut-parleur : vue éclatée le long de l'axe
    hp: function () {
      var spokes = group([ring(1.32, 1.62, .1, WHITE), at(ring(.55, 1, .1, WHITE), 0, -.85, 0)]);
      for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3, s = box(.2, 1.02, .07, WHITE); s.position.set(Math.cos(a) * 1.17, -.4, Math.sin(a) * 1.17); s.rotation.set(0, -a, -.42); spokes.add(s); }
      var wave = []; for (var r = .36; r <= .98; r += .02) wave.push([r, Math.sin(r * 42) * .045]);
      var sur = []; for (var t = 0; t <= 12; t++) sur.push([1.36 - Math.cos(t / 12 * Math.PI) * .13, Math.sin(t / 12 * Math.PI) * .13]);
      var cap = []; for (t = 0; t <= 10; t++) cap.push([.42 * Math.sin(t / 10 * Math.PI / 2), .3 * Math.cos(t / 10 * Math.PI / 2)]);
      var L = [ // [pièce, position montée, position éclatée]
        [group([at(cyl(.95, .16, WHITE), 0, 0, 0), at(cyl(.27, .7, WHITE), 0, .4, 0)]), -1.55, -3.3],
        [ring(.42, 1, .36, WHITE, DARK), -1.45, -2.35], [ring(.36, .92, .12, WHITE), -1.08, -1.6],
        [group([lathe([[.32, 0], [.32, .75]], WHITE), at(lathe([[.335, 0], [.335, .34]], SOFT), 0, .04, 0)]), -1, -1], [lathe(wave, SOFT), -.62, -.05],
        [spokes, 0, .8], [lathe([[.33, -.72], [.5, -.62], [.85, -.34], [1.24, .02]], SOFT), .02, 2.05], [lathe(cap, WHITE, DARK), -.6, 2.35], [lathe(sur, WHITE, DARK), .06, 2.95]];
      var g = group(L.map(function (p) { return p[0]; }));
      g.userData.tick = function (e) { L.forEach(function (p) { p[0].position.y = p[1] + (p[2] - p[1]) * e; }); };
      return { o: g, tilt: [.35, 0, -.98], dist: 12.6, axis: 1 };
    },
    // Casque audio
    casque: function () {
      function cup(s) { return at(rot(group([at(lathe([[.3, 0], [.62, 0], [.7, .12], [.7, .34], [.55, .42], [0, .42]], WHITE), 0, 0, 0), at(rot(part(new T3.TorusGeometry(.5, .17, 14, 40), WHITE, DARK), Math.PI / 2, 0, 0), 0, -.08, 0), at(cyl(.3, .06, SOFT), 0, .45, 0)]), 0, 0, s * -Math.PI / 2), s * 1.12, -.75, 0); }
      var band = part(new T3.TorusGeometry(1.4, .1, 12, 60, Math.PI), WHITE, DARK), pad = part(new T3.TorusGeometry(1.27, .1, 12, 40, Math.PI * .5), SOFT); pad.rotation.z = Math.PI * .25;
      band.scale.z = pad.scale.z = 2.4;
      return { o: group([cup(1), cup(-1), at(band, 0, .05, 0), at(pad, 0, .05, 0), at(box(.1, .8, .22, WHITE), 1.4, -.35, 0), at(box(.1, .8, .22, WHITE), -1.4, -.35, 0)]), tilt: [.25, .6, .12], dist: 8.4 };
    },
    // Boîtier du prototype mécatronique (d'après la photo : bac ouvert, deux trous, roue sur le côté, semelle)
    boitier: function () {
      var w = 1.5, h = 1.9, t = .1, eyes = [[-.32, .45, .19], [.32, .45, .19]];
      return { o: at(group([at(box(2.5, .12, 2, WHITE), .3, -1.2, 0), at(box(w, t, w, WHITE), 0, -h / 2, 0),
        at(plate(w, h, t, [], WHITE), 0, 0, w / 2 - t), at(plate(w, h, t, [[0, .4, .22]], WHITE), 0, 0, -w / 2),
        at(rot(plate(w - 2 * t, h, t, eyes, WHITE), 0, Math.PI / 2, 0), w / 2 - t, 0, 0), at(rot(plate(w - 2 * t, h, t, [], WHITE), 0, Math.PI / 2, 0), -w / 2, 0, 0),
        at(rot(cyl(.46, .2, WHITE, DARK), 0, 0, Math.PI / 2), w / 2 + .16, -.35, 0), at(rot(cyl(.1, .5, WHITE), 0, 0, Math.PI / 2), w / 2 + .3, -.35, 0),
        at(box(.16, 1.35, .4, WHITE), w / 2 + .42, -.5, 0)]), 0, .1, 0), tilt: [.5, -.75, 0], dist: 7.6 };
    },
    // Carte Arduino et capteur à ultrasons
    arduino: function () {
      var L = [box(2.7, .1, 2, SOFT), at(box(.5, .36, .48, WHITE), -1.2, .22, -.5), at(box(.6, .34, .36, WHITE, DARK), -1.1, .22, .65), at(box(1.3, .14, .34, WHITE, DARK), .45, .13, .3),
        at(box(1.5, .24, .13, WHITE, DARK), .35, .17, -.88), at(box(1.2, .24, .13, WHITE, DARK), .6, .17, .88), at(box(.2, .1, .2, WHITE), -.35, .1, -.35), at(cyl(.12, .24, WHITE), -.55, .17, .45), at(cyl(.12, .24, WHITE), -.55, .17, .12)];
      for (var i = 0; i < 10; i++) [-1, 1].forEach(function (s) { L.push(at(box(.04, .1, .07, WHITE), -.1 + i * .12, .1, .3 + s * .2)); });
      var hc = group([box(1.5, .7, .08, WHITE), at(rot(ring(.16, .28, .34, WHITE, DARK), Math.PI / 2, 0, 0), -.4, 0, .04), at(rot(ring(.16, .28, .34, WHITE, DARK), Math.PI / 2, 0, 0), .4, 0, .04)]);
      L.push(rot(at(hc, .3, 1.15, -.9), -.1, .15, 0));
      return { o: at(group(L), 0, -.25, 0), tilt: [.62, -.5, 0], dist: 7.4 };
    },
    // Pièce étagée en aluminium tournée par Paul (épaulements, gorges, chanfreins, alésage)
    tournage: function () {
      return { o: lathe([[.38, -1.2], [1.3, -1.2], [1.3, -.98], [1.16, -.98], [1.16, -.5], [.98, -.38], [.98, -.1], [.9, -.1], [.9, 0], [.98, 0], [.95, .3], [.8, .3], [.8, .42], [.88, .42], [.86, .66], [.74, .66], [.74, .78], [.76, .78], [.76, 1.08], [.64, 1.2], [.46, 1.2], [.38, 1.12], [.38, -1.2]], WHITE), tilt: [.72, 0, -.42], dist: 7.2 };
    },
    // Deux roues dentées qui s'engrènent
    engrenages: function () {
      function gear(n, c, k) {
        var s = new T3.Shape(), m = .17, R = n * m / 2;
        for (var i = 0; i < n; i++) [[-.3, -.2], [-.13, .16], [.13, .16], [.3, -.2]].forEach(function (p, j) { var a = (i + p[0]) / n * Math.PI * 2, r = R + p[1]; s[i + j ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); });
        s.closePath(); var h = new T3.Path(); h.absarc(0, 0, R * .28, 0, Math.PI * 2, true); s.holes.push(h);
        for (i = 0; i < 5; i++) { h = new T3.Path(); h.absarc(Math.cos(i * 1.2566) * R * .6, Math.sin(i * 1.2566) * R * .6, R * .17, 0, Math.PI * 2, true); s.holes.push(h); }
        return part(new T3.ExtrudeGeometry(s, { depth: .42, bevelEnabled: false, curveSegments: 20 }), c, k);
      }
      var a = at(gear(16, WHITE), -.75, -.35, -.2), b = at(gear(11, SOFT), -.75 + 2.295 * .86, -.35 + 2.295 * .51, -.2), t0 = Math.atan2(.51, .86);
      var g = group([a, b]);
      g.userData.tick = function (e, t) { a.rotation.z = t * .5; b.rotation.z = t0 + Math.PI + Math.PI / 11 - (t * .5 - t0) * 16 / 11; };
      return { o: g, tilt: [-.35, .55, 0], dist: 8.6, sway: 1 };
    }
  };

  var views = cvs.map(function (c) {
    var m = MAKE[c.dataset.o](), scene = new T3.Scene(), pivot = new T3.Group(), spin = new T3.Group();
    spin.add(m.o); pivot.add(spin); pivot.rotation.set(m.tilt[0], m.tilt[1], m.tilt[2]); scene.add(pivot);
    var v = { c: c, x: c.getContext('2d'), m: m, scene: scene, spin: spin, pivot: pivot, cam: new T3.PerspectiveCamera(28, 1, .1, 60), a: 0, va: 0, on: false, e: still ? 1 : 0 };
    v.cam.position.z = m.dist;
    // glisser horizontalement pour tourner, avec de l'élan ; le défilement vertical reste libre
    var px = null;
    c.addEventListener('pointerdown', function (e) { px = e.clientX; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', function (e) { if (px === null) return; v.va = (e.clientX - px) * .012; v.a += v.va; px = e.clientX; if (still) draw(v, 0); });
    ['pointerup', 'pointercancel'].forEach(function (n) { c.addEventListener(n, function () { px = null; }); });
    v.held = function () { return px !== null; };
    return v;
  });

  var MW = 0, MH = 0;
  function size(v) {
    var w = Math.round(v.c.clientWidth * dpr), h = Math.round(v.c.clientHeight * dpr); if (!w || !h) return false;
    if (v.c.width !== w || v.c.height !== h) { v.c.width = w; v.c.height = h; v.cam.aspect = w / h; v.cam.position.z = v.m.dist * Math.max(1, (v.m.fit || 1) * h / w); v.cam.updateProjectionMatrix(); }
    if (w > MW || h > MH) { MW = Math.max(w, MW); MH = Math.max(h, MH); gl.setSize(MW, MH, false); }
    return true;
  }
  function draw(v, t) {
    if (!size(v)) return;
    var w = v.c.width, h = v.c.height;
    if (v.m.o.userData.tick) v.m.o.userData.tick(v.e, t);
    if (v.m.sway) v.spin.rotation.y = Math.sin(t * .6) * .35 + v.a; else v.spin.rotation.y = v.a;
    gl.setViewport(0, 0, w, h); gl.setScissor(0, 0, w, h); gl.setScissorTest(true); gl.clear(); gl.render(v.scene, v.cam);
    v.x.clearRect(0, 0, w, h); v.x.drawImage(gl.domElement, 0, MH - h, w, h, 0, 0, w, h);
  }

  document.documentElement.classList.add('d3');
  gl.setPixelRatio(1);
  function all() { views.forEach(function (v) { draw(v, 0); }); }
  addEventListener('beforeprint', function () { // papier : un canvas s'imprime sur fond blanc, on le remplace par une image détourée
    var v = views.filter(function (v) { return v.m.axis; })[0], im = document.querySelector('img.hp'); if (!v) return;
    v.e = 1; draw(v, 0);
    if (!im) { im = new Image(); im.className = 'hp'; im.alt = ''; v.c.after(im); }
    if (v.c.width) im.src = v.c.toDataURL();
  });
  if (still || !('IntersectionObserver' in window)) { views.forEach(function (v) { v.e = 1; }); all(); addEventListener('resize', all); return; }

  var raf = 0, last = 0;
  function loop(now) {
    var dt = Math.min(.05, (now - last) / 1000 || 0), any = false; last = now;
    views.forEach(function (v) {
      if (!v.on) return; any = true;
      if (!v.held()) { v.va *= .94; v.a += v.va + (v.m.sway ? 0 : dt * .35); }
      if (v.m.axis) { var goal = Math.max(0, 1 - scrollY / (innerHeight * .75)); v.e += (goal - v.e) * Math.min(1, dt * 3.2); } // éclaté en haut de page, se remonte au défilement
      draw(v, now / 1000);
    });
    raf = any ? requestAnimationFrame(loop) : 0;
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { views.forEach(function (v) { if (v.c === e.target) v.on = e.isIntersecting; }); });
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  });
  views.forEach(function (v) { io.observe(v.c); });
})();
