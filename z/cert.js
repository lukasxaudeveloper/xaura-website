// XAURA Zertifikat im Browser, 1:1 nach CertificateCanvas (App: Views/Profile/CertificateView.swift).
// Gezeichnet auf einer 1080 × 1080 Fläche (gleiche Koordinaten wie in der App) und auf die Breite skaliert.
(function () {
  "use strict";

  var C = { bg: "#0B0B0C", surface: "#141416", line2: "#34312A", text: "#F2EFE8", muted: "#9C978B", faint: "#6B675E",
            gold2: "#D4AF37", gold3: "#F5E6B8", silver: "#C9CBD0", ink: "#0B0B0C" };
  var GOLD = [["#8A6E2F", 0], ["#F5E6B8", .45], ["#D4AF37", .62], ["#8A6E2F", 1]];
  var SILVER = [["#7D7F84", 0], ["#ECEDEF", 1 / 3], ["#B4B6BB", 2 / 3], ["#7D7F84", 1]];
  var SVGNS = "http://www.w3.org/2000/svg";

  function css(stops) { return "linear-gradient(135deg, " + stops.map(function (s) { return s[0] + " " + (s[1] * 100) + "%"; }).join(", ") + ")"; }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")"; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function texts(c) {
    var own = c.kind === "ownChallenge" && c.challenge_name ? c.challenge_name + " Challenge" : null;
    return {
      eyebrow: { academy: "XAURA ACADEMY", journal: "XAURA JOURNAL", challenge10k: "XAURA 10K CHALLENGE", ownChallenge: own ? own.toUpperCase() : "XAURA CHALLENGE" }[c.kind],
      headline: {
        academy: "die XAURA Academy erfolgreich abgeschlossen hat.",
        journal: "100 Trades diszipliniert gejournalt hat.",
        challenge10k: "die XAURA 10K Challenge bestanden hat.",
        ownChallenge: own ? "die " + own + " erfolgreich abgeschlossen hat." : "die eigene Challenge erfolgreich abgeschlossen hat."
      }[c.kind],
      detail: {
        academy: "Alle 14 Module absolviert: von den Grundlagen über Marktstruktur,\nLiquidität und Sessions bis zur XAURA Goldstrategie und Risk Management.",
        journal: "Geplant, gehandelt und sauber dokumentiert:\n100 Trades im XAURA Journal.",
        challenge10k: "Jeder Trade mit MetaTrader und TradingView belegt und vom XAURA Founder geprüft.",
        ownChallenge: "Jeder Trade mit MetaTrader und TradingView belegt und vom XAURA Founder geprüft."
      }[c.kind],
      seal: { academy: "ACADEMY · 2026", journal: "JOURNAL · 2026", challenge10k: "10K · 2026", ownChallenge: "CHALLENGE · 2026" }[c.kind]
    };
  }

  // Text, mittig auf (x, y) wie SwiftUI .position
  function label(text, x, y, o) {
    o = o || {};
    var st = "left:" + x + "px;top:" + y + "px;font-size:" + o.size + "px;font-weight:" + (o.weight || 400) + ";" +
      "letter-spacing:" + (o.tracking || 0) + "px;font-family:" + (o.display ? "Cinzel" : "Manrope") + ",serif;";
    if (o.metal) st += "background:" + o.metal + ";-webkit-background-clip:text;background-clip:text;color:transparent;";
    else st += "color:" + o.color + ";";
    if (o.extra) st += o.extra;
    return '<div class="xc-t" style="' + st + '">' + o.html + "</div>";
  }

  function background(cv, kind, tone) {
    var ctx = cv.getContext("2d"), W = 1080, H = 1080, x, y;
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    if (kind === "academy") {
      ctx.strokeStyle = rgba(tone, .035); ctx.lineWidth = 1; ctx.beginPath();
      for (x = -H; x < W; x += 50) { ctx.moveTo(x, H); ctx.lineTo(x + H, 0); }
      ctx.stroke();
    } else if (kind === "journal") {
      var seed = 7n, M = (1n << 64n) - 1n;
      var rnd = function () { seed = (seed * 6364136223846793005n + 1n) & M; return Number(seed >> 33n) / 4294967295; };
      var price = 820;
      for (x = 40; x < W - 20; x += 30) {
        var open = price, close = price - (rnd() * 60 - 22);
        var top = Math.min(open, close) - rnd() * 24, bottom = Math.max(open, close) + rnd() * 24;
        var col = rgba(close < open ? tone : C.muted, .07);
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 7, top); ctx.lineTo(x + 7, bottom); ctx.stroke();
        ctx.fillStyle = col; ctx.fillRect(x, Math.min(open, close), 14, Math.max(4, Math.abs(close - open)));
        price = close;
      }
    } else if (kind === "challenge10k") {
      ctx.fillStyle = rgba(tone, .045); ctx.font = "700 520px Cinzel"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("10K", W / 2, H * .47);
      ctx.strokeStyle = rgba(tone, .08); ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.setLineDash([2, 12]);
      ctx.beginPath(); ctx.moveTo(40, H - 80); ctx.bezierCurveTo(W * .55, H - 90, W * .7, 260, W - 40, 120); ctx.stroke(); ctx.setLineDash([]);
    } else if (kind === "ownChallenge") {
      ctx.fillStyle = rgba(tone, .06);
      for (y = 30; y < H; y += 36) for (x = 30; x < W; x += 36) { ctx.beginPath(); ctx.arc(x, y, 1.5, 0, 2 * Math.PI); ctx.fill(); }
    }
    var g = ctx.createRadialGradient(540, 1080 * .42, 0, 540, 1080 * .42, 650);
    g.addColorStop(0, rgba(tone, .16)); g.addColorStop(1, rgba(tone, 0));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  // Symbol in der Siegelmitte (wie die SF Symbols der App), Mittelpunkt 0,0
  function icon(kind) {
    var ink = C.ink;
    if (kind === "academy") return '<path d="M-18 1 L-6 13 L18 -13" fill="none" stroke="' + ink + '" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>';
    if (kind === "journal") return '<g fill="none" stroke="' + ink + '" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M-19 -18 V18 H19"/><path d="M-12 9 L-3 -1 L4 5 L16 -10"/><path d="M8 -10 H16 V-2"/></g>';
    if (kind === "challenge10k") return '<g fill="' + ink + '"><path d="M-13 -18 H13 V-4 C13 6 7 11 0 11 C-7 11 -13 6 -13 -4 Z"/>' +
      '<rect x="-3" y="10" width="6" height="7"/><rect x="-10" y="16" width="20" height="5" rx="1.5"/></g>' +
      '<path d="M-13 -14 H-19 V-9 C-19 -3 -15 0 -11 0 M13 -14 H19 V-9 C19 -3 15 0 11 0" fill="none" stroke="' + ink + '" stroke-width="4"/>';
    // flag.checkered
    var s = '<g><rect x="-16" y="-19" width="4" height="40" rx="2" fill="' + ink + '"/><g fill="' + ink + '">', cell = 6.5, r, q;
    for (r = 0; r < 4; r++) for (q = 0; q < 5; q++) if ((r + q) % 2 === 0) s += '<rect x="' + (-11 + q * cell) + '" y="' + (-18 + r * cell) + '" width="' + cell + '" height="' + cell + '"/>';
    return s + '</g><rect x="-11" y="-18" width="' + (5 * cell) + '" height="' + (4 * cell) + '" fill="none" stroke="' + ink + '" stroke-width="2"/></g>';
  }

  function arcText(text, top, color) {
    var chars = Array.from(text), n = chars.length, r = 73, step = 15, out = "";
    chars.forEach(function (ch, i) {
      var off = (i - (n - 1) / 2) * step / r;
      var a = top ? -Math.PI / 2 + off : Math.PI / 2 - off;
      var rot = (top ? a + Math.PI / 2 : a - Math.PI / 2) * 180 / Math.PI;
      out += '<text transform="translate(' + (Math.cos(a) * r).toFixed(2) + " " + (Math.sin(a) * r).toFixed(2) + ") rotate(" + rot.toFixed(2) + ')" ' +
        'text-anchor="middle" dominant-baseline="central" font-family="Manrope" font-weight="800" font-size="13" fill="' + color + '">' + esc(ch) + "</text>";
    });
    return out;
  }

  function corner(tx) {
    return '<g transform="' + tx + '"><path d="M0 70 L0 0 L70 0" fill="none" stroke="url(#xc-metal)" stroke-width="3"/>' +
      '<path d="M14 56 L14 14 L56 14" fill="none" stroke="url(#xc-metal)" stroke-width="1.5"/>' +
      '<rect x="-5" y="-5" width="10" height="10" fill="url(#xc-metal)" transform="rotate(45)"/></g>';
  }

  function qrSVG(link) {
    if (typeof qrcode !== "function") return "";
    var q = qrcode(0, "M"); q.addData(link); q.make();
    var n = q.getModuleCount(), m = 1, size = n + 2 * m, d = "";
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += "M" + (c + m) + " " + (r + m) + "h1v1h-1z";
    return '<svg viewBox="0 0 ' + size + " " + size + '" width="180" height="180" shape-rendering="crispEdges"><path d="' + d + '" fill="#0A0A0D"/></svg>';
  }

  function amount(v, cur) {
    var n = Number(v), whole = n === Math.round(n);
    return n.toLocaleString("de-DE", { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 }) + " " + (cur === "USD" ? "$" : "€");
  }

  function dateText(s) {
    var p = String(s || "").slice(0, 10).split("-");
    return p.length === 3 ? p[2] + "." + p[1] + "." + p[0] : String(s || "");
  }

  function render(host, c, id) {
    var silver = c.kind === "ownChallenge";
    var stops = silver ? SILVER : GOLD, metal = css(stops), tone = silver ? C.silver : C.gold2;
    var t = texts(c), isChallenge = c.kind === "challenge10k" || c.kind === "ownChallenge";
    var name = String(c.holder || ""), big = Array.from(name).length > 16;
    var grad = '<linearGradient id="xc-metal" x1="0" y1="0" x2="1" y2="1">' +
      stops.map(function (s) { return '<stop offset="' + s[1] + '" stop-color="' + s[0] + '"/>'; }).join("") + "</linearGradient>";

    var h = '<div class="xc-stage" style="--tone:' + tone + '"><canvas class="xc-bg" width="1080" height="1080"></canvas>';

    // Rahmen, Ecken, Trenner, Siegel, Linien
    h += '<svg class="xc-svg" viewBox="0 0 1080 1080" width="1080" height="1080"><defs>' + grad +
      '<mask id="xc-sig" maskUnits="userSpaceOnUse" x="790" y="759" width="200" height="156"><image href="/z/unterschrift.png?v=1" x="790" y="759.3" width="200" height="155.4"/></mask></defs>' +
      '<rect x="40" y="40" width="1000" height="1000" fill="none" stroke="url(#xc-metal)" stroke-width="2.5"/>' +
      '<rect x="58" y="58" width="964" height="964" fill="none" stroke="' + rgba(tone, .35) + '" stroke-width="1"/>' +
      corner("translate(40 40)") + corner("translate(1040 40) scale(-1 1)") + corner("translate(40 1040) scale(1 -1)") + corner("translate(1040 1040) scale(-1 -1)") +
      '<rect x="380" y="410.25" width="120" height="1.5" fill="' + rgba(tone, .7) + '"/><rect x="580" y="410.25" width="120" height="1.5" fill="' + rgba(tone, .7) + '"/>' +
      '<rect x="-7" y="-7" width="14" height="14" fill="' + tone + '" transform="translate(540 411) rotate(45)"/>' +
      '<rect x="300" y="596.25" width="480" height="1.5" fill="url(#xc-metal)"/>' +
      '<rect x="100" y="921.25" width="180" height="1.5" fill="' + rgba(tone, .6) + '"/><rect x="800" y="921.25" width="180" height="1.5" fill="' + rgba(tone, .6) + '"/>' +
      '<rect x="790" y="759" width="200" height="156" fill="url(#xc-metal)" mask="url(#xc-sig)"/>';
    // Siegel
    h += '<g transform="translate(540 880)"><circle r="112" fill="' + C.bg + '"/>';
    for (var i = 0; i < 36; i++) h += '<rect x="-1.5" y="-106" width="3" height="8" rx="1.5" fill="url(#xc-metal)" transform="rotate(' + (i * 10) + ')"/>';
    h += '<circle r="91" fill="none" stroke="url(#xc-metal)" stroke-width="2.5"/><circle r="52" fill="url(#xc-metal)"/>' + icon(c.kind) +
      arcText("XAURA APPROVED", true, tone) + arcText(t.seal, false, tone) + "</g></svg>";

    // Logo
    h += '<svg class="xc-logo" viewBox="0 0 100 100" width="120" height="120" style="left:480px;top:110px"><defs><linearGradient id="xc-g1" x1="0" y1="0" x2="1" y2="1">' +
      GOLD.map(function (s) { return '<stop offset="' + s[1] + '" stop-color="' + s[0] + '"/>'; }).join("") + '</linearGradient></defs>' +
      '<g fill="url(#xc-g1)"><polygon points="50,3 97,27 3,27"/><rect x="12" y="29" width="76" height="6"/>' +
      [18, 34, 58, 74].map(function (x) { return '<rect x="' + (x - 1.5) + '" y="37" width="11" height="3"/><rect x="' + x + '" y="39" width="8" height="41"/>'; }).join("") +
      '<rect x="10" y="82" width="80" height="6"/><rect x="5" y="90" width="90" height="5"/></g>' +
      '<text x="50" y="21.6" text-anchor="middle" dominant-baseline="central" font-family="Cinzel" font-weight="700" font-size="10.8" letter-spacing="1" fill="' + C.ink + '">XAURA</text></svg>';

    // Texte
    h += label(t.eyebrow, 540, 275, { html: esc(t.eyebrow), size: 20, weight: 800, color: tone, tracking: 9 });
    h += label("", 540, 350, { html: "ZERTIFIKAT", size: 84, weight: 700, display: true, tracking: 10, metal: metal });
    h += label("", 540, 470, { html: "Hiermit wird bestätigt, dass", size: 24, weight: 500, color: C.muted });
    h += '<div class="xc-name" style="left:540px;top:545px"><span class="xc-name-in">' +
      (c.handle ? '<span style="font-family:Manrope,sans-serif;font-weight:600;font-size:' + (big ? 50 : 62) + 'px;color:' + tone + '">@</span>' : "") +
      '<span style="font-family:Cinzel,serif;font-weight:700;font-size:' + (big ? 52 : 64) + 'px;color:' + C.text + '">' + esc(name.toUpperCase()) + "</span></span></div>";
    h += label("", 540, 641, { html: esc(t.headline), size: 26, weight: 700, color: C.text });

    if (isChallenge) {
      var start = c.start_amount != null ? amount(c.start_amount, c.currency) : (c.kind === "challenge10k" ? "100 €" : "– €");
      var target = c.target_amount != null ? amount(c.target_amount, c.currency) : (c.kind === "challenge10k" ? "10.000 €" : "– €");
      h += '<div class="xc-band" style="left:540px;top:704px">' +
        '<div class="xc-box" style="border:1px solid ' + C.line2 + '"><small style="color:' + C.muted + '">START</small><b style="color:' + C.text + '">' + esc(start) + "</b></div>" +
        '<svg width="26" height="26" viewBox="0 0 26 26"><path d="M6 20 L20 6 M9 6 H20 V17" fill="none" stroke="url(#xc-metal)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '<div class="xc-box" style="border:1.5px solid ' + tone + '"><small style="color:' + tone + '">ZIEL ERREICHT</small><b style="background:' + metal + ';-webkit-background-clip:text;background-clip:text;color:transparent">' + esc(target) + "</b></div></div>";
      h += label("", 540, 754, { html: esc(t.detail), size: 15, weight: 500, color: C.faint });
    } else {
      h += label("", 540, 703, { html: esc(t.detail).replace(/\n/g, "<br>"), size: 19, weight: 500, color: C.muted, extra: "line-height:" + (19 * 1.366 + 5).toFixed(1) + "px;text-align:center;" });
    }

    h += label("", 190, 896, { html: esc(dateText(c.cert_date)), size: 24, weight: 700, color: C.text });
    h += label("", 190, 947, { html: "DATUM", size: 14, weight: 700, color: C.muted, tracking: 3 });
    h += label("", 890, 947, { html: "XAURA FOUNDER", size: 14, weight: 700, color: C.muted, tracking: 3 });
    h += label("", 540, 1008, { html: "ZERTIFIKAT-NR. " + esc(c.number || "") + " · XAURAAPP.DE", size: 13, weight: 600, color: C.faint, tracking: 3 });

    // QR-Code rechts oben
    h += '<div class="xc-qr" style="left:890px;top:190px;background:' + C.gold3 + ";border:1.5px solid " + tone + '">' + qrSVG("https://xauraapp.de/z/" + id) + "</div>";
    h += "</div>";

    host.innerHTML = h;
    var stage = host.querySelector(".xc-stage");

    // Name wie in der App: eine Zeile, höchstens 900 breit, notfalls bis 50 % verkleinert
    function fitName() {
      var inner = stage.querySelector(".xc-name-in");
      inner.style.transform = "";
      var w = inner.scrollWidth;
      if (w > 900) inner.style.transform = "scale(" + Math.max(.5, 900 / w) + ")";
    }
    function scale() { stage.style.transform = "scale(" + host.clientWidth / 1080 + ")"; }
    function draw() { background(stage.querySelector(".xc-bg"), c.kind, tone); fitName(); }
    scale(); draw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    if (window.ResizeObserver) new ResizeObserver(scale).observe(host); else window.addEventListener("resize", scale);
  }

  window.XauraCert = { render: render };
})();
