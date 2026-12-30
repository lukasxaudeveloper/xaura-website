// XAURA: Goldpartikel im Hintergrund, Einblenden beim Scrollen, Kopfzeile und Fortschrittsbalken
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.__xaura = true;
  root.classList.add("js");
  if (!reduce) root.classList.add("motion");

  // ---------- Jahr im Seitenfuß: im HTML steht das Jahr vom Bauen, hier kommt das aktuelle (nie ein früheres, falls die Uhr falsch geht) ----------
  var jahr = document.getElementById("jahr"), jetzt = new Date().getFullYear();
  if (jahr && jetzt > +jahr.textContent) jahr.textContent = jetzt;

  // ---------- Einblenden beim Scrollen ----------
  var items = document.querySelectorAll(".reveal");
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // ---------- Kopfzeile versteckt sich beim Runterscrollen, Fortschrittsbalken ----------
  var hdr = document.querySelector("header.top"), bar = document.querySelector(".progress");
  var lastY = window.scrollY, ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY, max = root.scrollHeight - window.innerHeight;
    if (bar) bar.style.setProperty("--p", max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
    if (hdr && !reduce) {
      if (y > 160 && y > lastY + 6) hdr.classList.add("hide");
      else if (y < lastY - 6 || y < 160) hdr.classList.remove("hide");
    }
    lastY = y;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  // Ein Klick ins Menü zeigt die Kopfzeile nicht ungewollt wieder
  onScroll();

  // ---------- Goldpartikel ----------
  var c = document.getElementById("gold-dust");
  if (!c || !c.getContext) return;
  var ctx = c.getContext("2d");
  var density = parseFloat(c.getAttribute("data-density") || "1") || 1;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var W = 0, H = 0, parts = [], bursts = [];

  function makeSprite(size, draw) {
    var s = document.createElement("canvas"); s.width = s.height = size;
    draw(s.getContext("2d"), size); return s;
  }
  function radial(stops) {
    return makeSprite(64, function (g, n) {
      var gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
      stops.forEach(function (st) { gr.addColorStop(st[0], st[1]); });
      g.fillStyle = gr; g.fillRect(0, 0, n, n);
    });
  }
  var SPR = {
    gold: radial([[0, "rgba(255,248,226,1)"], [0.12, "rgba(250,230,175,.95)"], [0.3, "rgba(212,175,55,.42)"], [0.62, "rgba(212,175,55,.1)"], [1, "rgba(212,175,55,0)"]]),
    warm: radial([[0, "rgba(255,236,190,1)"], [0.14, "rgba(232,188,92,.9)"], [0.34, "rgba(176,136,56,.36)"], [1, "rgba(138,110,47,0)"]]),
    bokeh: makeSprite(128, function (g, n) {
      var gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
      gr.addColorStop(0, "rgba(236,200,115,.5)"); gr.addColorStop(0.68, "rgba(212,175,55,.34)");
      gr.addColorStop(0.86, "rgba(250,232,180,.55)"); gr.addColorStop(0.94, "rgba(212,175,55,.12)"); gr.addColorStop(1, "rgba(212,175,55,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(n / 2, n / 2, n / 2, 0, 6.2832); g.fill();
    }),
    star: makeSprite(96, function (g, n) {
      g.translate(n / 2, n / 2);
      var gr = g.createRadialGradient(0, 0, 0, 0, 0, n / 2);
      gr.addColorStop(0, "rgba(255,251,238,1)"); gr.addColorStop(0.18, "rgba(248,228,172,.55)"); gr.addColorStop(1, "rgba(212,175,55,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, n / 2, 0, 6.2832); g.fill();
      g.fillStyle = "rgba(255,249,228,.95)";
      [0, Math.PI / 2].forEach(function (a) {
        g.save(); g.rotate(a); g.beginPath(); g.moveTo(-n / 2, 0);
        g.quadraticCurveTo(0, -2.2, n / 2, 0); g.quadraticCurveTo(0, 2.2, -n / 2, 0); g.fill(); g.restore();
      });
    })
  };

  function make(fresh, fromTop) {
    var t = Math.random(), z = Math.random();
    var p = { x: Math.random() * W, y: fresh ? Math.random() * H : (fromTop ? -30 : H + 30), z: z,
      tw: Math.random() * 6.2832, ts: 0.006 + Math.random() * 0.028, vx: (Math.random() - 0.5) * 0.14, ox: 0, oy: 0 };
    if (t < 0.09) { p.k = "bokeh"; p.r = 9 + z * 24; p.a = 0.05 + Math.random() * 0.11; p.vy = -(0.04 + z * 0.12); }
    else if (t < 0.19) { p.k = "star"; p.r = 3 + z * 5; p.a = 0.6 + Math.random() * 0.4; p.vy = -(0.08 + z * 0.22); p.ts = 0.018 + Math.random() * 0.03; }
    else { p.k = Math.random() < 0.62 ? "gold" : "warm"; p.r = 0.5 + z * 1.9; p.a = 0.32 + z * 0.62; p.vy = -(0.07 + z * 0.42); }
    return p;
  }
  function count() { return Math.round(Math.max(40, Math.min(300, (W * H) / 6200 * density))); }
  function size() {
    var nw = window.innerWidth, nh = window.innerHeight, widthChanged = nw !== W;
    W = nw; H = nh;
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = count();
    if (widthChanged) { parts = []; }
    while (parts.length < n) parts.push(make(true));
    parts.length = n;
  }

  var sy = window.scrollY, sv = 0, mx = -1e4, my = -1e4;
  if (window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    window.addEventListener("pointermove", function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
    document.addEventListener("pointerleave", function () { mx = my = -1e4; });
  }

  function draw(p, px, py) {
    var spr, s, a;
    if (p.k === "star") {
      var tw = Math.sin(p.tw); if (tw <= 0) return;
      tw = tw * tw * tw; s = p.r * (2 + 5 * tw); a = p.a * tw; spr = SPR.star;
    } else if (p.k === "bokeh") {
      s = p.r * 2; a = p.a * (0.7 + 0.3 * Math.sin(p.tw)); spr = SPR.bokeh;
    } else {
      s = p.r * 7.5; a = p.a * (0.55 + 0.45 * Math.sin(p.tw)); spr = SPR[p.k];
    }
    if (a <= 0.004) return;
    ctx.globalAlpha = a > 1 ? 1 : a;
    ctx.drawImage(spr, px - s / 2, py - s / 2, s, s);
  }

  function frame() {
    var y = window.scrollY, dy = y - sy; sy = y;
    if (dy > 80) dy = 80; else if (dy < -80) dy = -80;
    sv += (dy - sv) * 0.18;
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.tw += p.ts;
      p.y += p.vy - sv * (0.12 + p.z * 0.45);
      p.x += p.vx + Math.sin(p.tw * 0.7) * 0.12 * p.z;
      var ddx = p.x + p.ox - mx, ddy = p.y + p.oy - my, d2 = ddx * ddx + ddy * ddy;
      if (d2 < 19600) {
        var d = Math.sqrt(d2) || 1, f = (1 - d / 140) * 2.2 * (0.4 + p.z);
        p.ox += ddx / d * f; p.oy += ddy / d * f;
      }
      p.ox *= 0.94; p.oy *= 0.94;
      var px = p.x + p.ox, py = p.y + p.oy;
      if (py < -60 || py > H + 60 || px < -60 || px > W + 60) { parts[i] = make(false, sv < -1.5); continue; }
      draw(p, px, py);
    }
    for (var j = bursts.length - 1; j >= 0; j--) {
      var b = bursts[j];
      b.life--; b.x += b.bx; b.y += b.by; b.bx *= 0.955; b.by = b.by * 0.955 + 0.035; b.tw += b.ts;
      if (b.life <= 0) { bursts.splice(j, 1); continue; }
      var keep = b.a; b.a = keep * Math.min(1, b.life / 40); draw(b, b.x, b.y); b.a = keep;
    }
    if (!document.hidden) requestAnimationFrame(frame); else waiting = true;
  }
  var waiting = false;
  document.addEventListener("visibilitychange", function () { if (!document.hidden && waiting) { waiting = false; requestAnimationFrame(frame); } });
  window.addEventListener("resize", size);
  size();

  // Goldregen aus einem Punkt (z. B. wenn die Wochenkarte gold wird)
  window.goldBurst = function (x, y, n) {
    if (reduce) return;
    for (var i = 0; i < (n || 60); i++) {
      var ang = Math.random() * 6.2832, sp = 1.2 + Math.random() * 5.5, star = Math.random() < 0.25;
      bursts.push({ k: star ? "star" : (Math.random() < 0.6 ? "gold" : "warm"), x: x, y: y, bx: Math.cos(ang) * sp, by: Math.sin(ang) * sp - 1.2,
        r: star ? 3 + Math.random() * 4 : 0.8 + Math.random() * 2, a: 0.9, z: 1, tw: Math.PI / 2, ts: star ? 0.05 : 0.02, life: 60 + Math.random() * 70 });
    }
  };

  if (reduce) {
    ctx.globalCompositeOperation = "lighter";
    parts.forEach(function (p) { draw(p, p.x, p.y); });
  } else {
    requestAnimationFrame(frame);
  }
})();
