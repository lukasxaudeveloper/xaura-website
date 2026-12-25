// XAURA Startseite: Scroll-Szenen, iPhones passend einsetzen, Zähler und kleine Effekte
(function () {
  var root = document.documentElement;
  var motion = root.classList.contains("motion");
  var finePointer = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  var PW = 417, PH = 876; // iPhone mit Rahmen in Punkten

  // ---------- iPhones und Karte passend einsetzen ----------
  function fit() {
    var wrap = $(".trio-wrap"), trio = $(".trio");
    if (wrap && trio) wrap.style.setProperty("--ts", Math.min(1, wrap.clientWidth / trio.offsetWidth).toFixed(4));

    if (motion) {
      $$(".stage-phone").forEach(function (box) {
        var ph = $(".phone", box), w = box.clientWidth, h = box.clientHeight;
        if (!ph || !w || !h) return;
        ph.style.setProperty("--k", clamp(Math.min(w * 0.96 / PW, h / PH, 0.8), 0.26, 0.8).toFixed(3));
      });
      var card = $("#wk-demo"), box = $(".stage-card"), fl = $(".wkfloat");
      if (card && box && fl) {
        var s = Math.min(1.22, box.clientWidth * 0.9 / 348, (box.clientHeight - 60) / card.offsetHeight);
        fl.style.setProperty("--wks", clamp(s, 0.5, 1.22).toFixed(3));
      }
    }
    [[".duo", ".net-stage", 0.62], [".duo2", null, 0.6]].forEach(function (d) {
      var row = $(d[0]); if (!row) return;
      var phones = $$(".phone", row), n = phones.length;
      var gap = parseFloat(getComputedStyle(row).columnGap) || 0;
      var avail = (d[1] ? row.closest(d[1]) : row).clientWidth;
      var k = Math.min(d[2], (avail - gap * (n - 1)) / (n * PW));
      phones.forEach(function (p) { p.style.setProperty("--k", k.toFixed(3), "important"); });
    });
    $$(".split-phone > .phone").forEach(function (ph) {
      ph.style.setProperty("--k", Math.min(window.innerWidth <= 760 ? 0.56 : 0.7, ph.parentElement.clientWidth / PW).toFixed(3));
    });
  }

  // ---------- Zahlen hochzählen ----------
  function countUp(el, from, to, ms, fmt) {
    var t0 = null;
    function step(t) {
      if (t0 === null) t0 = t;
      var q = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - q, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (q < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function euro(v) {
    var r = Math.round(Math.abs(v) * 100) / 100, s = r.toFixed(2).split(".");
    var int = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return (v > 0.004 ? "+" : v < -0.004 ? "−" : "") + int + "," + s[1] + " €";
  }

  // ---------- Scroll-Szenen ----------
  var scenes = $$(".scrolly").map(function (sec) {
    return {
      el: sec, type: sec.getAttribute("data-scene"), p: -1, steps: $$(".st", sec),
      items: $$("[data-at]", sec).map(function (el) {
        return { el: el, at: parseFloat(el.getAttribute("data-at")), until: el.hasAttribute("data-until") ? parseFloat(el.getAttribute("data-until")) : 9, on: null };
      })
    };
  });

  function onShow(el) {
    $$("[data-n]", el).forEach(function (b) {
      var n = parseInt(b.getAttribute("data-n"), 10);
      countUp(b, 1, n, 900, function (v) { return String(Math.round(v)); });
    });
    if (el.classList.contains("xrx")) $$("span", el).forEach(function (sp, i) {
      setTimeout(function () { sp.classList.remove("pop"); void sp.offsetWidth; sp.classList.add("pop"); }, 140 * i + 120);
    });
  }

  function words(s, p) {
    if (!s.w) s.w = $$(".words span", s.el);
    var n = s.w.length;
    s.w.forEach(function (sp, i) { sp.classList.toggle("on", p >= 0.04 + (i / n) * 0.62); });
  }

  // Wochenkarte: Tage kommen dazu, Samstag läuft der Countdown, Sonntag 0:00 wird sie gold
  var DAYS = [
    { h: 83, c: "u", v: 420, tp: 1, sl: 0, be: 0 },
    { h: 36, c: "d", v: -180, tp: 0, sl: 1, be: 0 },
    { h: 120, c: "u", v: 610, tp: 2, sl: 1, be: 0 },
    { h: 6, c: "b", v: 0, tp: 0, sl: 0, be: 1 },
    { h: 77, c: "u", v: 390, tp: 1, sl: 0, be: 0 }
  ];
  var DAY_AT = [0.07, 0.16, 0.26, 0.35, 0.44];
  function summary(tp, be, sl) {
    if (!tp && !be && !sl) return "Noch keine Trades diese Woche";
    var out = [];
    if (tp) out.push('<b class="xup">' + tp + "x TP</b>");
    if (be) out.push('<b class="xbe">' + be + "x BE</b>");
    if (sl) out.push('<b class="xdn">' + sl + "x SL</b>");
    return out.join(", ");
  }
  function week(s, p) {
    var card = $("#wk-demo"); if (!card) return;
    var W = s.wk || (s.wk = { bars: $$(".bars > div", card), am: $(".am", card), sm: $(".sm", card), lbl: $(".lbl", card), toast: $(".wk-toast", s.el), shown: -1, val: 0, state: "" });
    var shown = 0; DAY_AT.forEach(function (a) { if (p >= a) shown++; });
    if (shown !== W.shown) {
      W.shown = shown;
      var tp = 0, sl = 0, be = 0, sum = 0;
      W.bars.forEach(function (b, i) {
        var d = DAYS[i], on = i < shown, bar = $("i", b), em = $("em", b);
        bar.className = on ? d.c : "";
        bar.style.setProperty("--h", (on ? d.h : 3) + "px");
        em.style.opacity = on ? "1" : "0";
        if (on) { tp += d.tp; sl += d.sl; be += d.be; sum += d.v; }
      });
      W.sm.innerHTML = summary(tp, be, sl);
      var from = W.val; W.val = sum;
      W.am.className = "am " + (sum > 0 ? "xup" : sum < 0 ? "xdn" : "xmu");
      if (W.ready) countUp(W.am, from, sum, 650, euro); else W.am.textContent = euro(sum);
    }
    var state = p < 0.48 ? "run" : p < 0.54 ? "sat" : "done";
    if (state !== W.state) {
      var before = W.state; W.state = state;
      W.lbl.textContent = state === "run" ? "KW 50 · LÄUFT..." : state === "sat" ? "KW 50 · FERTIG IN 2 STD." : "KW 50 · ABGESCHLOSSEN";
      card.classList.toggle("gold", state === "done");
      s.el.classList.toggle("is-gold", state === "done");
      if (state === "done" && before && before !== "done" && W.ready) {
        card.classList.remove("flash"); void card.offsetWidth; card.classList.add("flash");
        if (window.goldBurst) {
          var r = card.getBoundingClientRect();
          window.goldBurst(r.left + r.width / 2, r.top + r.height * 0.4, 80);
        }
      }
    }
    var acts = p >= 0.8; if (acts !== W.acts) { W.acts = acts; card.classList.toggle("acts-on", acts); }
    var sent = p >= 0.88; if (sent !== W.sent) { W.sent = sent; card.classList.toggle("sent", sent); if (W.toast) W.toast.classList.toggle("on", sent); }
    W.ready = true;
  }

  function sceneProgress(s) {
    var r = s.el.getBoundingClientRect(), span = r.height - window.innerHeight;
    if (span > 8) return clamp(-r.top / span, 0, 1);
    // Nicht angeheftet (Handy): läuft mit, während der Abschnitt durchs Bild wandert
    var from = s.type === "conv" ? 0.3 : 0.8;
    return clamp((window.innerHeight * from - r.top) / (window.innerHeight * 0.5), 0, 1);
  }
  function updateScenes() {
    scenes.forEach(function (s) {
      var p = sceneProgress(s);
      if (Math.abs(p - s.p) < 0.0004) return;
      s.p = p;
      s.items.forEach(function (it) {
        var on = p >= it.at && p < it.until;
        if (on !== it.on) { var first = it.on === null; it.on = on; it.el.classList.toggle("on", on); if (on && !first) onShow(it.el); }
      });
      var idx = -1; s.steps.forEach(function (st, i) { if (st.classList.contains("on")) idx = i; });
      if (idx >= 0) s.el.setAttribute("data-step", idx);
      if (s.type === "words") words(s, p);
      else if (s.type === "week") week(s, p);
      else if (s.type === "conv") s.el.style.setProperty("--ct", clamp(p / 0.6, 0, 1).toFixed(4));
    });
  }

  // ---------- Hero: Tiefe beim Scrollen, Neigen mit der Maus ----------
  var tps = $$(".trio .tp"), trio = $(".trio"), FACT = { "tp-l": -0.1, "tp-c": 0.03, "tp-r": -0.16 };
  function hero() {
    var y = window.scrollY;
    if (y > window.innerHeight * 1.4) return;
    tps.forEach(function (tp) {
      var f = FACT[tp.classList[1]] || 0;
      tp.style.setProperty("--py", (y * f).toFixed(1) + "px");
    });
  }
  if (motion && finePointer && trio) {
    window.addEventListener("pointermove", function (e) {
      if (window.scrollY > window.innerHeight) return;
      var x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
      trio.style.setProperty("--rx", (-y * 6).toFixed(2) + "deg");
      trio.style.setProperty("--ry", (x * 9).toFixed(2) + "deg");
    }, { passive: true });
  }

  // ---------- Menü: aktiven Bereich markieren ----------
  var navLinks = $$(".topnav a, .mnav-links a").map(function (a) { return { a: a, t: document.getElementById(a.getAttribute("href").slice(1)) }; })
    .filter(function (n) { return n.t; });
  function nav() {
    var mark = window.innerHeight * 0.4, cur = null;
    navLinks.forEach(function (n) { if (n.t.getBoundingClientRect().top <= mark) cur = n.t; });
    navLinks.forEach(function (n) { n.a.classList.toggle("on", n.t === cur); });
  }

  // ---------- Burger-Menü (Handy und Tablet) ----------
  var burger = $(".burger"), menu = $("#menu"), header = $("header.top"), menuOpen = false;
  function setMenu(open, focusBack) {
    if (!burger || !menu || open === menuOpen) return;
    menuOpen = open;
    if (open) menu.style.setProperty("--mt", Math.max(0, header.getBoundingClientRect().bottom).toFixed(0) + "px");
    root.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
    menu.inert = !open;
    // Solange das Menü offen ist, sind Banner, Seite und Fußzeile auch für Tastatur und Vorlesen gesperrt
    [$(".igbar"), $("main"), $("footer")].forEach(function (el) { if (el) el.inert = open; });
    if (open) menu.scrollTop = 0;
    dock();
    if (!open && focusBack) burger.focus({ preventScroll: true });
  }
  if (burger && menu) {
    menu.inert = true;
    burger.addEventListener("click", function () { setMenu(!menuOpen, true); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menuOpen) setMenu(false, true); });
    // Unter dem Menü darf die Seite nicht mitscrollen (Safari am iPhone)
    [menu, header].forEach(function (el) {
      el.addEventListener("touchmove", function (e) {
        if (menuOpen && (el === header || menu.scrollHeight <= menu.clientHeight)) e.preventDefault();
      }, { passive: false });
    });
    $$(".mnav-links a").forEach(function (a) {
      a.addEventListener("click", function () {
        // Sofort springen statt durch die ganze Seite zu rasen, das Menü blendet darüber aus
        root.style.scrollBehavior = "auto";
        setMenu(false);
        setTimeout(function () { root.style.scrollBehavior = ""; }, 120);
      });
    });
    $$(".mnav-end a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    if (window.matchMedia) {
      var wide = matchMedia("(min-width: 961px)"), close = function () { if (wide.matches) setMenu(false); };
      if (wide.addEventListener) wide.addEventListener("change", close); else wide.addListener(close);
    }
  }

  // ---------- Fester Knopf unten am Handy: erst nach dem Knopf oben, weg beim Knopf ganz unten ----------
  var dockEl = $(".dock"), heroBtn = $(".hero .btn-row"), startBox = $("#start"), dockOn = null;
  if (dockEl) dockEl.inert = true;
  function dock() {
    if (!dockEl || !heroBtn || !startBox) return;
    var on = !menuOpen && heroBtn.getBoundingClientRect().bottom < 0 && startBox.getBoundingClientRect().top > window.innerHeight * 0.75;
    if (on === dockOn) return;
    dockOn = on;
    dockEl.classList.toggle("on", on);
    dockEl.inert = !on;
  }

  // ---------- Beim ersten Sehen: Ringe, Balken, Zähler, Kalender ----------
  $$(".xcal").forEach(function (cal) { $$(":scope > div", cal).forEach(function (d, i) { d.style.setProperty("--i", i); }); });
  if (motion && "IntersectionObserver" in window) {
    var rings = $$("circle.pr[data-ring]"), barsEls = $$(".xbar i");
    rings.forEach(function (c) { c.style.strokeDashoffset = c.getAttribute("stroke-dasharray"); });
    barsEls.forEach(function (b) { b.dataset.v = b.style.getPropertyValue("--v"); b.style.setProperty("--v", "0%"); });
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        seen.unobserve(e.target);
        $$("circle.pr[data-ring]", e.target).forEach(function (c, i) {
          setTimeout(function () { c.style.strokeDashoffset = c.getAttribute("data-ring"); }, 250 + i * 120);
        });
        $$(".xbar i", e.target).forEach(function (b) { setTimeout(function () { b.style.setProperty("--v", b.dataset.v); }, 600); });
        $$("[data-count]", e.target).forEach(function (b) {
          var n = parseInt(b.getAttribute("data-count"), 10);
          countUp(b, 0, n, 1400, function (v) { return String(Math.round(v)); });
        });
      });
    }, { threshold: 0.3 });
    $$(".phone").forEach(function (p) { if ($("circle.pr[data-ring], .xbar i", p)) seen.observe(p); });
    $$(".facts").forEach(function (f) { seen.observe(f); });
  }

  // ---------- Leuchten folgt der Maus auf den Karten ----------
  if (finePointer) $$(".ucard").forEach(function (cd) {
    cd.addEventListener("pointermove", function (e) {
      var r = cd.getBoundingClientRect();
      cd.style.setProperty("--mx", (e.clientX - r.left).toFixed(0) + "px");
      cd.style.setProperty("--my", (e.clientY - r.top).toFixed(0) + "px");
    });
  });

  // ---------- Takt ----------
  var ticking = false;
  function onScroll() { ticking = false; if (motion) { updateScenes(); hero(); } nav(); dock(); }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  var rt = null;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { fit(); onScroll(); }, 80); });
  fit();
  onScroll();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fit(); });
})();
