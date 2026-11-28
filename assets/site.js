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
