// XAURA: Goldpartikel im Hintergrund und Einblend-Animationen
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Einblenden beim Scrollen
  var items = document.querySelectorAll(".reveal");
  if (!reduce && "IntersectionObserver" in window && items.length) {
    root.classList.add("js");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) { io.observe(el); });
    // Sicherheitsnetz: nach 4 s alles sichtbar
    setTimeout(function () { items.forEach(function (el) { el.classList.add("in"); }); }, 4000);
  }

  // App-Tour: das iPhone zeigt den Screen zum Text, der gerade in der Mitte ist
  var steps = document.querySelectorAll(".step"), imgs = document.querySelectorAll(".tour-img");
  if ("IntersectionObserver" in window && steps.length) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var n = e.target.getAttribute("data-step");
        steps.forEach(function (s) { s.classList.toggle("on", s === e.target); });
        imgs.forEach(function (im) { im.classList.toggle("on", im.getAttribute("data-step") === n); });
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    steps.forEach(function (s) { so.observe(s); });
  }

  // Scroll-Effekte: Fortschrittsbalken, Hero-iPhone kippt, Galerie wandert
  var bar = document.querySelector(".progress"), hero = document.querySelector(".hero-phone"), drift = document.querySelector("[data-drift]");
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : 0);
    if (reduce) return;
    if (hero) {
      var t = Math.min(1, y / 600);
      hero.style.transform = "perspective(1200px) rotateX(" + (t * 14).toFixed(2) + "deg) rotateY(" + (-t * 10).toFixed(2) + "deg) translateY(" + (t * 40).toFixed(1) + "px) scale(" + (1 - t * 0.06).toFixed(3) + ")";
      hero.style.opacity = (1 - t * 0.5).toFixed(3);
    }
    if (drift) {
      var r = drift.getBoundingClientRect();
      var prog = (window.innerHeight - r.top) / (window.innerHeight + r.height);
      var room = Math.max(0, drift.scrollWidth - window.innerWidth);
      drift.style.transform = "translateX(" + (-Math.max(0, Math.min(1, prog)) * room).toFixed(1) + "px)";
    }
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  // Goldpartikel
  var c = document.getElementById("gold-dust");
  if (!c || !c.getContext) return;
  var ctx = c.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2), W, H, parts = [];
  var colors = ["212,175,55", "245,230,184", "138,110,47", "255,244,207"];
  function size() {
    W = window.innerWidth; H = window.innerHeight;
    c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(Math.min(110, (W * H) / 14000));
    while (parts.length < n) parts.push(make(true));
    parts.length = n;
  }
  function make(anywhere) {
    return {
      x: Math.random() * W, y: anywhere ? Math.random() * H : H + 10,
      r: Math.random() * 1.8 + 0.4, vy: -(Math.random() * 0.35 + 0.08), vx: (Math.random() - 0.5) * 0.15,
      a: Math.random() * 0.5 + 0.2, tw: Math.random() * Math.PI * 2, ts: Math.random() * 0.03 + 0.008,
      col: colors[(Math.random() * colors.length) | 0], glow: Math.random() < 0.18
    };
  }
  function draw(p) {
    var alpha = p.a * (0.55 + 0.45 * Math.sin(p.tw));
    if (p.glow) {
      var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 6);
      g.addColorStop(0, "rgba(" + p.col + "," + alpha * 0.55 + ")"); g.addColorStop(1, "rgba(" + p.col + ",0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 6, 0, 6.283); ctx.fill();
    }
    ctx.fillStyle = "rgba(" + p.col + "," + alpha + ")";
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
  }
  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.y += p.vy; p.x += p.vx + Math.sin(p.tw * 0.5) * 0.08; p.tw += p.ts;
      if (p.y < -10 || p.x < -10 || p.x > W + 10) parts[i] = p = make(false);
      draw(p);
    }
    if (!document.hidden) requestAnimationFrame(frame); else waiting = true;
  }
  var waiting = false;
  document.addEventListener("visibilitychange", function () { if (!document.hidden && waiting) { waiting = false; requestAnimationFrame(frame); } });
  window.addEventListener("resize", size);
  size();
  if (reduce) { parts.forEach(draw); } else { requestAnimationFrame(frame); }
})();
