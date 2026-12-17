// XAURA Zertifikats-Prüfung im Browser.
// Der QR-Code auf dem Zertifikat zeigt auf https://xauraapp.de/z/<Prüf-ID>.
// GitHub Pages kennt diese Adresse nicht: 404.html leitet nach /z/#<Prüf-ID> weiter,
// diese Seite schreibt die schöne Adresse zurück in die Adresszeile und fragt den Server (verify_certificate).
(function () {
  "use strict";
  var FALLBACK = { url: "https://kecslipvfhgxyprkitfa.supabase.co", key: "sb_publishable_lJIyGCANW6DB5nSZdnL4zQ_4m-hrS4L" };
  var KINDS = {
    academy: "XAURA Academy Zertifikat",
    journal: "XAURA Trader Zertifikat",
    challenge10k: "XAURA 10K Zertifikat",
    ownChallenge: "Challenge Zertifikat"
  };
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  var root = document.getElementById("verify");

  function show(state) { root.setAttribute("data-state", state); }
  function $(id) { return document.getElementById(id); }

  function readId() {
    var m = location.pathname.match(/^\/z\/([^\/?#]+)\/?$/);
    var raw = (m && m[1]) || location.hash.replace(/^#/, "") || new URLSearchParams(location.search).get("id") || "";
    try { raw = decodeURIComponent(raw); } catch (e) {}
    return raw.trim().replace(/\/+$/, "").toLowerCase();
  }

  function dateText(s) {
    var p = String(s || "").slice(0, 10).split("-");
    return p.length === 3 ? p[2] + "." + p[1] + "." + p[0] : String(s || "");
  }

  function render(c, id) {
    var host = $("cert");
    show("valid");   // erst sichtbar machen, damit die Breite zum Skalieren stimmt
    if (c.kind === "ownChallenge") host.classList.add("silver");
    host.setAttribute("aria-label", KINDS[c.kind] + " für " + (c.handle ? "@" : "") + c.holder + ", " + dateText(c.cert_date) + ", Nr. " + (c.number || ""));
    window.XauraCert.render(host, c, id);
    document.title = "Echtes XAURA Zertifikat · XAURA";
  }

  function server() {
    // Aktuelle Server-Adresse (wie die App), sonst die eingebaute
    return fetch("/server.json", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : FALLBACK; })
      .then(function (s) { return s && s.url && s.key ? s : FALLBACK; })
      .catch(function () { return FALLBACK; });
  }

  function check(id) {
    show("loading");
    return server().then(function (s) {
      return fetch(s.url.replace(/\/+$/, "") + "/rest/v1/rpc/verify_certificate", {
        method: "POST",
        headers: { "apikey": s.key, "Content-Type": "application/json" },
        body: JSON.stringify({ p_id: id }),
        referrerPolicy: "no-referrer"
      });
    }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function (rows) {
      var c = Array.isArray(rows) ? rows[0] : null;
      if (c && KINDS[c.kind] && c.holder) render(c, id); else show("invalid");
    }).catch(function () { show("error"); });
  }

  var id = readId();
  if (UUID.test(id)) {
    // Schöne Adresse wie im QR-Code anzeigen (Neuladen läuft wieder über 404.html)
    if (location.pathname !== "/z/" + id) history.replaceState(null, "", "/z/" + id);
    $("retry").addEventListener("click", function (e) { e.preventDefault(); check(id); });
    check(id);
  } else {
    show("invalid");
  }
})();
