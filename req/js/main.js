/* main.js — nav, live clock, magnetic, decode, reveals, marquee, meters,
 * and the hero infra-topology canvas. Vanilla JS; Lenis is progressive. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ── Smooth scroll (Lenis) ─────────────────────────────────── */
  var lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.1, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
  }
  function scrollToEl(el) {
    if (lenis) lenis.scrollTo(el, { offset: -76 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  $$('a[href^="#"]').forEach(function (a) {
    var id = a.getAttribute('href');
    if (id.length < 2) return;
    a.addEventListener('click', function (e) {
      var el = $(id);
      if (!el) return;
      e.preventDefault();
      closeMenu();
      scrollToEl(el);
      history.replaceState(null, '', id);
    });
  });

  /* ── Navigation ────────────────────────────────────────────── */
  var header = $('#siteHeader'), nav = $('#nav'), toggle = $('#navToggle');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
    if (nav) {
      var max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      nav.style.setProperty('--scroll', Math.min(1, window.scrollY / max).toFixed(4));
    }
  }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  function closeMenu() { if (nav) nav.classList.remove('is-open'); if (toggle) toggle.setAttribute('aria-expanded', 'false'); }
  if (toggle) toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  var links = $$('.nav__link');
  var sections = links.map(function (l) { return $(l.getAttribute('href')); }).filter(Boolean);
  if (sections.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) {
          var on = l.getAttribute('href') === '#' + en.target.id;
          l.classList.toggle('is-active', on);
          if (on) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ── Theme toggle (dark ⇄ light) ───────────────────────────── */
  var themeBtn = $('#themeToggle');
  var themeMeta = $('meta[name="theme-color"]');
  var themeAnimT = null;
  function applyTheme(t, persist) {
    document.documentElement.setAttribute('data-theme', t);
    if (persist) { try { localStorage.setItem('theme', t); } catch (e) {} }
    if (themeMeta) themeMeta.setAttribute('content', t === 'light' ? '#f2f5f2' : '#08090b');
    if (themeBtn) themeBtn.setAttribute('aria-label', t === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    window.dispatchEvent(new CustomEvent('themechange'));
  }
  applyTheme(document.documentElement.getAttribute('data-theme') || 'light', false);
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    if (!reduce) {
      document.documentElement.classList.add('theme-anim');
      clearTimeout(themeAnimT);
      themeAnimT = setTimeout(function () { document.documentElement.classList.remove('theme-anim'); }, 420);
    }
    applyTheme(next, true);
  });
  /* ── Live clock (IST) ──────────────────────────────────────── */
  var clocks = $$('[data-clock]');
  if (clocks.length) {
    var fmt = null;
    try { fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }); } catch (e) {}
    var tick = function () {
      var t = fmt ? fmt.format(new Date()) : new Date().toTimeString().slice(0, 8);
      clocks.forEach(function (c) { c.textContent = t; });
    };
    tick(); setInterval(tick, 1000);
  }

  /* ── Magnetic buttons ──────────────────────────────────────── */
  if (finePointer && !reduce) {
    $$('.magnetic').forEach(function (el) {
      var strength = 0.32, r = 90;
      el.addEventListener('pointermove', function (e) {
        var b = el.getBoundingClientRect();
        var mx = e.clientX - (b.left + b.width / 2);
        var my = e.clientY - (b.top + b.height / 2);
        var f = Math.max(0, 1 - Math.hypot(mx, my) / (r + b.width / 2));
        el.style.setProperty('--mx', (mx * strength * f).toFixed(1) + 'px');
        el.style.setProperty('--my', (my * strength * f).toFixed(1) + 'px');
      });
      el.addEventListener('pointerleave', function () { el.style.setProperty('--mx', '0px'); el.style.setProperty('--my', '0px'); });
    });

    /* 3D tilt on the identity card — cursor steers the plane, ±4° */
    var idcard = $('.idcard');
    if (idcard) {
      idcard.addEventListener('pointermove', function (e) {
        var r = idcard.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width;
        var y = (e.clientY - r.top) / r.height;
        idcard.style.setProperty('--ry', ((x - 0.5) * 8).toFixed(2) + 'deg');
        idcard.style.setProperty('--rx', ((0.5 - y) * 8).toFixed(2) + 'deg');
      }, { passive: true });
      idcard.addEventListener('pointerleave', function () {
        idcard.style.setProperty('--rx', '0deg');
        idcard.style.setProperty('--ry', '0deg');
      });
    }

    $$('.idcard, .principle, .spec, .stack-card, .crow, .aw, .edu, .copyline').forEach(function (el) {
      el.classList.add('has-spotlight');
      if (!el.querySelector(':scope > .spotlight')) {
        var s = document.createElement('span');
        s.className = 'spotlight';
        s.setAttribute('aria-hidden', 'true');
        el.appendChild(s);
      }
      el.addEventListener('pointermove', function (e) {
        var b = el.getBoundingClientRect();
        el.style.setProperty('--px', (((e.clientX - b.left) / b.width) * 100).toFixed(2) + '%');
        el.style.setProperty('--py', (((e.clientY - b.top) / b.height) * 100).toFixed(2) + '%');
      }, { passive: true });
    });
  }

  /* ── Text decode (scramble → settle, L→R) ─────────────────── */
  var GLYPHS = '#</>{}[]=+*^:~10';
  function decode(el, duration) {
    var final = el.getAttribute('data-decode') || el.textContent;
    var len = final.length, t0 = null;
    duration = duration || 900;
    function frame(now) {
      if (t0 === null) t0 = now;
      var p = Math.min((now - t0) / duration, 1);
      var settled = Math.floor(p * len);
      var out = final.slice(0, settled);
      for (var i = settled; i < len; i++) {
        out += final[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(frame);
      else el.textContent = final;
    }
    requestAnimationFrame(frame);
  }
  function runDecodes() {
    if (reduce) return;
    $$('[data-decode]').forEach(function (el, i) {
      var final = el.getAttribute('data-decode') || el.textContent;
      el.textContent = final; // width-stable: same glyph count from frame 1
      setTimeout(function () { decode(el, 850 + i * 150); }, i * 130);
    });
  }
  var decoded = false;
  function heroIn() {
    if (decoded) return; decoded = true;
    var hero = $('#hero') || $('.hero') || $('#home');
    if (hero) hero.classList.add('is-in');
    runDecodes();
  }
  document.addEventListener('preloader:done', heroIn);
  // Fallbacks: preloader already gone, or something stalled.
  if (!document.getElementById('preloader')) heroIn();
  setTimeout(heroIn, 4600);

  // Hovering a title line re-runs the scramble (throttled per line).
  if (finePointer && !reduce) {
    $$('.hero__title [data-decode]').forEach(function (el) {
      var last = 0;
      el.parentElement.addEventListener('pointerenter', function () {
        var now = Date.now();
        if (!decoded || now - last < 2600) return;
        last = now;
        decode(el, 650);
      });
    });
  }

  /* ── Marquee: duplicate track for seamless loop ────────────── */
  var track = $('#marqueeTrack');
  if (track) {
    var firstHalf = track.children.length;
    track.innerHTML += track.innerHTML;
    Array.prototype.slice.call(track.children, firstHalf).forEach(function (c) {
      c.setAttribute('aria-hidden', 'true');
    });
  }

  /* ── Stack: card ↔ yaml cross-highlight ───────────────────── */
  var spec = $('#stack .spec');
  var stackCards = $$('#stack .stack-card');
  if (spec && stackCards.length) {
    var lnByKey = {};
    $$('.ln', spec).forEach(function (ln) {
      var k = ln.querySelector('.k');
      if (k) lnByKey[k.textContent.trim()] = ln;
    });
    var cardsByKey = {};
    stackCards.forEach(function (card) {
      var keys = (card.getAttribute('data-keys') || '').split(',');
      keys.forEach(function (key) { cardsByKey[key.trim()] = card; });
      card.addEventListener('pointerenter', function () {
        spec.classList.add('is-linking');
        keys.forEach(function (key) {
          var ln = lnByKey[key.trim()];
          if (ln) ln.classList.add('is-hot');
        });
      });
      card.addEventListener('pointerleave', function () {
        spec.classList.remove('is-linking');
        $$('.ln.is-hot', spec).forEach(function (l) { l.classList.remove('is-hot'); });
      });
    });
    /* reverse: yaml line lights its card; `mode: automate_everything` lights all */
    Object.keys(lnByKey).forEach(function (key) {
      var targets = key === 'mode' ? stackCards : (cardsByKey[key] ? [cardsByKey[key]] : []);
      if (!targets.length) return;
      lnByKey[key].addEventListener('pointerenter', function () {
        targets.forEach(function (c) { c.classList.add('is-hot'); });
      });
      lnByKey[key].addEventListener('pointerleave', function () {
        targets.forEach(function (c) { c.classList.remove('is-hot'); });
      });
    });
  }

  /* ── Reveal on scroll ──────────────────────────────────────── */
  if ('IntersectionObserver' in window) {
    var rev = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-visible');
        rev.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    $$('[data-reveal], [data-stagger]').forEach(function (el) { rev.observe(el); });

    /* segmented meters — fill segment by segment when visible */
    var segObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var seg = en.target;
        segObs.unobserve(seg);
        var bars = $$('i', seg);
        var n = parseInt(seg.getAttribute('data-fill') || '0', 10);
        bars.forEach(function (b, i) {
          if (i < n) setTimeout(function () {
            b.classList.add('on');
            seg.classList.add('is-on');
          }, reduce ? 0 : 60 * i + 150);
        });
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    $$('.seg').forEach(function (s) { segObs.observe(s); });
  } else {
    $$('[data-reveal], [data-stagger]').forEach(function (el) { el.classList.add('is-visible'); });
    $$('.seg').forEach(function (seg) {
      seg.classList.add('is-on');
      var n = parseInt(seg.getAttribute('data-fill') || '0', 10);
      $$('i', seg).forEach(function (b, i) { if (i < n) b.classList.add('on'); });
    });
  }

  /* ── Copy email to clipboard ───────────────────────────────── */
  $$('[data-copy]').forEach(function (btn) {
    var t = null;
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      function done() {
        btn.classList.add('is-copied');
        clearTimeout(t);
        t = setTimeout(function () { btn.classList.remove('is-copied'); }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () { fallback(); });
      } else { fallback(); }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  });

  /* ── Hero canvas — a live request network ────────────────────
   * An ambient backdrop of service nodes wired into a sparse
   * mesh, with data packets travelling the edges and an
   * occasional cross-canvas "ping" flare. Abstract, not literal —
   * it reads as distributed systems, not a specific diagram.
   * Subtle by design; theme-aware. */
  var canvas = $('#heroCanvas');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    var W = 0, H = 0, frameN = 0;
    var dust = [], nodes = [], edges = [], packets = [], flares = [], lastSpawn = 0;
    var mouse = { x: -9999, y: -9999, active: false };
    var ox = 0, oy = 0;

    /* Node field (fractions of W,H) — a loose, fixed mesh so the
     * backdrop reads the same shape every load, only ever moving
     * with gentle drift and pointer parallax. */
    var FIELD = [
      [0.06, 0.16], [0.17, 0.38], [0.08, 0.64], [0.22, 0.84],
      [0.34, 0.1],  [0.4, 0.3],   [0.3, 0.56],  [0.42, 0.74],
      [0.56, 0.2],  [0.6, 0.46],  [0.52, 0.68], [0.68, 0.88],
      [0.78, 0.12], [0.86, 0.34], [0.74, 0.58], [0.9, 0.78],
      [0.62, 0.94], [0.14, 0.06]
    ];

    function palette() {
      return document.documentElement.getAttribute('data-theme') === 'light'
        ? { ink: '18,15,36', acc: '91,61,240', acc2: '8,145,168', dim: 0.8 }
        : { ink: '243,240,252', acc: '124,92,255', acc2: '34,211,238', dim: 1 };
    }
    var PAL = palette();
    window.addEventListener('themechange', function () {
      PAL = palette();
      if (reduce) draw(false);
    });

    function size() {
      var r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = Math.floor(W * DPR); canvas.height = Math.floor(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      build();
    }

    function build() {
      dust = []; packets = []; flares = [];
      var n = Math.min(150, Math.round((W * H) / 9000));
      for (var i = 0; i < n; i++) {
        var deep = Math.random() < 0.55;
        dust.push({
          x: Math.random() * W, y: Math.random() * H,
          r: 0.4 + Math.pow(Math.random(), 2.2) * (deep ? 0.6 : 1.0),
          a: 0.1 + Math.random() * (deep ? 0.2 : 0.3),
          tw: 0.35 + Math.random() * 1.15,
          ph: Math.random() * 6.283,
          acc: Math.random() < 0.12,
          deep: deep
        });
      }

      nodes = FIELD.map(function (p, idx) {
        return { x: p[0] * W, y: p[1] * H, hub: idx % 4 === 0, ph: Math.random() * 6.283 };
      });

      /* each node links to its two nearest neighbours — a sparse,
       * deterministic mesh rather than a fully-connected graph */
      edges = [];
      var seen = {};
      nodes.forEach(function (a, ai) {
        var dists = nodes.map(function (b, bi) {
          return { i: bi, d: bi === ai ? Infinity : (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y) };
        }).sort(function (p, q) { return p.d - q.d; });
        for (var k = 0; k < 2; k++) {
          var bi = dists[k].i;
          var key = Math.min(ai, bi) + ':' + Math.max(ai, bi);
          if (!seen[key]) { seen[key] = 1; edges.push({ a: ai, b: bi }); }
        }
      });

      packets = edges.slice(0, Math.min(6, edges.length)).map(function (e, i) {
        return { edge: e, t: Math.random(), speed: 0.09 + Math.random() * 0.07, acc2: i % 2 === 0 };
      });

      lastSpawn = Date.now();
    }

    function spawnFlare() {
      var ltr = Math.random() < 0.6;
      flares.push({
        x: W * (0.05 + Math.random() * 0.5), y: H * (0.05 + Math.random() * 0.35),
        vx: (ltr ? 1 : -1) * (5 + Math.random() * 3), vy: 2 + Math.random() * 1.5,
        life: 0, max: 34 + ((Math.random() * 20) | 0)
      });
    }

    function draw(animate) {
      ctx.clearRect(0, 0, W, H);
      var t = performance.now() / 1000;
      var dim = PAL.dim, i;

      /* parallax drifts toward the pointer, far layer less */
      var ptx = mouse.active ? ((mouse.x / W) - 0.5) * 2 : 0;
      var pty = mouse.active ? ((mouse.y / H) - 0.5) * 2 : 0;
      if (animate) { ox += (ptx - ox) * 0.03; oy += (pty - oy) * 0.03; }

      /* atmosphere — faint dust, two parallax depths */
      for (i = 0; i < dust.length; i++) {
        var s = dust[i];
        var al = s.a;
        if (animate) al *= 0.7 + 0.3 * Math.sin(s.ph + t * s.tw * 3.2);
        var px = s.x + ox * (s.deep ? 4 : 9);
        var py = s.y + oy * (s.deep ? 3 : 6);
        ctx.fillStyle = 'rgba(' + (s.acc ? PAL.acc : PAL.ink) + ',' + (al * dim).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(px, py, s.r, 0, 6.2832); ctx.fill();
      }

      /* the mesh — edges, nodes, travelling packets */
      var sx = ox * 7, sy = oy * 4.5;
      ctx.save();
      ctx.translate(sx, sy);

      ctx.strokeStyle = 'rgba(' + PAL.ink + ',' + (0.1 * dim).toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (i = 0; i < edges.length; i++) {
        var A = nodes[edges[i].a], B = nodes[edges[i].b];
        ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y);
      }
      ctx.stroke();

      for (i = 0; i < nodes.length; i++) {
        var nd = nodes[i];
        var r = nd.hub ? 2.6 : 1.6;
        var a2 = nd.hub ? 0.46 : 0.26;
        if (animate) a2 *= 0.8 + 0.2 * Math.sin(nd.ph + t * 1.1);
        if (mouse.active) {
          var dx = nd.x + sx - mouse.x, dy = nd.y + sy - mouse.y;
          var d2 = dx * dx + dy * dy;
          if (d2 < 8100) a2 = Math.min(1, a2 + (1 - Math.sqrt(d2) / 90) * 0.4);
        }
        if (nd.hub) {
          ctx.fillStyle = 'rgba(' + PAL.acc + ',' + (0.08 * dim).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(nd.x, nd.y, r + 5, 0, 6.2832); ctx.fill();
        }
        ctx.fillStyle = 'rgba(' + (nd.hub ? PAL.acc : PAL.ink) + ',' + (a2 * dim).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(nd.x, nd.y, r, 0, 6.2832); ctx.fill();
      }

      for (i = 0; i < packets.length; i++) {
        var pk = packets[i];
        if (animate) { pk.t += pk.speed * 0.016; if (pk.t > 1) pk.t -= 1; }
        var A2 = nodes[pk.edge.a], B2 = nodes[pk.edge.b];
        var px2 = A2.x + (B2.x - A2.x) * pk.t, py2 = A2.y + (B2.y - A2.y) * pk.t;
        var glow = Math.sin(3.1416 * pk.t);
        var col = pk.acc2 ? PAL.acc2 : PAL.acc;
        ctx.fillStyle = 'rgba(' + col + ',' + (0.75 * (0.4 + 0.6 * glow) * dim).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(px2, py2, 2.1, 0, 6.2832); ctx.fill();
      }
      ctx.restore();

      /* a stray packet occasionally crosses the whole canvas */
      for (i = flares.length - 1; i >= 0; i--) {
        var f = flares[i];
        if (animate) { f.x += f.vx; f.y += f.vy; f.life++; }
        if (f.life >= f.max) { flares.splice(i, 1); continue; }
        var k = Math.sin(3.1416 * (f.life / f.max));
        var tailX = f.x - f.vx * 9, tailY = f.y - f.vy * 9;
        var lg = ctx.createLinearGradient(f.x, f.y, tailX, tailY);
        lg.addColorStop(0, 'rgba(' + PAL.acc + ',' + (0.5 * k * dim).toFixed(3) + ')');
        lg.addColorStop(1, 'rgba(' + PAL.acc + ',0)');
        ctx.strokeStyle = lg;
        ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(tailX, tailY); ctx.stroke();
        ctx.fillStyle = 'rgba(' + PAL.ink + ',' + (0.8 * k * dim).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(f.x, f.y, 1.2, 0, 6.2832); ctx.fill();
      }
    }

    var running = false;
    function loop() {
      if (document.hidden) { running = false; return; }
      frameN++;
      if (frameN % 320 === 0 && Math.random() < 0.55 && flares.length < 2) spawnFlare();
      draw(true);
      requestAnimationFrame(loop);
    }
    function start() { if (!running && !reduce) { running = true; requestAnimationFrame(loop); } }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });

    canvas.style.pointerEvents = 'none';
    document.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      if (e.clientY < r.bottom && e.clientY > r.top) { mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.active = true; }
      else { mouse.active = false; }
    }, { passive: true });

    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 200); });
    size();
    if (reduce) draw(false); else start();
  }
})();
