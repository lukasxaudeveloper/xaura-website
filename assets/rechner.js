/* Gold-Rechner (/gold-rechner/): Risiko in Dollar ÷ (Abstand zum Stop-Loss × 100 Unzen) = Lot, abgerundet auf 0,01.
   Rechnet nur im Browser: nichts wird gespeichert oder verschickt. Test: App-Repo, docs/audit/tools/website/rechner_test.js */
(function (root) {
  "use strict";

  /* „2.000“, „2.000,50“, „2000.50“ und „2 000“ → Zahl. Sonst null.
     Ein einzelner Punkt vor genau drei Ziffern trennt Tausender, außer beim Eurokurs (1.150 = 1,15) */
  function zahl(text, kurs) {
    var s = String(text).replace(/[\s'’€$%]/g, "");
    if (!/^\d[\d.,]*$|^[.,]\d+$/.test(s)) return null;
    var punkt = s.lastIndexOf("."), komma = s.lastIndexOf(",");
    var trenner = "";
    if (punkt >= 0 && komma >= 0) trenner = punkt > komma ? "." : ",";
    else if (komma >= 0) trenner = ",";
    else if (punkt >= 0 && (kurs || !/^[1-9]\d{0,2}(\.\d{3})+$/.test(s))) trenner = ".";
    var teile = trenner ? s.split(trenner) : [s];
    if (teile.length > 2) return null;
    var tausender = trenner === "." ? "," : ".";
    if (teile[0].indexOf(tausender) >= 0 && !/^\d{1,3}([.,]\d{3})+$/.test(teile[0])) return null;
    if (teile[1] && !/^\d*$/.test(teile[1])) return null;
    var n = Number((teile[0].replace(/[.,]/g, "") || "0") + "." + (teile[1] || "0"));
    return isFinite(n) ? n : null;
  }

  /* 0,01 Lot = 1 Unze: Hundertstel-Lot = Risiko ÷ Abstand. Der kleine Zuschlag gleicht Rechenfehler wie 0,30 ÷ 0,10 = 2,9999… aus */
  function rechne(risikoDollar, abstand) {
    var genau = risikoDollar / abstand;
    return { unzen: Math.floor(genau + 1e-9 + genau * 1e-14), genau: genau };
  }

  if (typeof module !== "undefined" && module.exports) { module.exports = { zahl: zahl, rechne: rechne }; return; }

  var form = document.getElementById("gold-rechner");
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  var felder = ["konto", "risiko", "abstand", "kurs"], fertig = {};   // fertig: Feld verlassen, dann darf ein Fehler stehen
  var fmt = function (n, stellen) { return (n * (1 + 1e-12)).toLocaleString("de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen }); };
  var gewaehlt = function (name) { return form.querySelector('input[name="' + name + '"]:checked').value; };

  function fehlerVon(feld, n, euro, prozent) {
    if (n === null) return "Bitte nur eine Zahl eingeben, zum Beispiel " + (feld === "kurs" ? "1,15." : "4,50.");
    if (n === 0) return "Die Zahl muss größer als 0 sein.";
    if (feld === "konto" && n > 1e9) return "So hoch rechnet der Rechner nicht.";
    if (feld === "risiko" && prozent && n > 100) return "Mehr als 100 % geht nicht.";
    if (feld === "abstand" && n >= 1000) return "Hier kommt nur der Abstand rein, nicht der Goldpreis.";
    if (feld === "abstand" && n < 0.01) return "Der kleinste Abstand ist 0,01 Dollar.";
    if (feld === "kurs" && (n < 0.5 || n > 2)) return "Der Kurs liegt normalerweise zwischen 0,50 und 2 Dollar.";
    return "";
  }

  function zeige(zahlText, text, weg) {
    var neu = [zahlText, text, weg].join("|");
    if (form.dataset.stand === neu) return;   // sonst liest ein Screenreader dasselbe noch einmal vor
    form.dataset.stand = neu;
    $("gr-zahl").textContent = zahlText;
    $("gr-text").textContent = text;
    $("gr-weg").textContent = weg;
    $("gr-weg").hidden = !weg;
  }

  function neu() {
    var euro = gewaehlt("waehrung") === "eur", prozent = gewaehlt("risikoart") === "prozent", wert = {}, leer = false, falsch = false;
    form.querySelectorAll("[data-waehrung]").forEach(function (e) { e.textContent = euro ? "€" : "$"; });
    $("gr-kurs-feld").hidden = !euro;
    felder.forEach(function (f) {
      var ein = $("gr-" + f), hinweis = $("gr-" + f + "-h"), text = ein.value.trim(), fehler = "";
      if (f === "kurs" && !euro) return;
      if (!text) leer = true;
      else {
        wert[f] = zahl(text, f === "kurs");
        fehler = fehlerVon(f, wert[f], euro, prozent);
        if (f === "risiko" && !fehler && !prozent && wert.konto && wert[f] > wert.konto) fehler = "Das ist mehr, als auf dem Konto ist.";
        if (fehler) falsch = true;
      }
      var zeigen = fehler && fertig[f];
      ein.setAttribute("aria-invalid", zeigen ? "true" : "false");
      hinweis.classList.toggle("gr-fehler", !!zeigen);
      hinweis.textContent = zeigen ? fehler : hinweis.dataset.hilfe || "";
    });
    if (falsch) return zeige("–", "Schau noch mal auf deine Eingaben.", "");
    if (leer) return zeige("–", euro && !$("gr-kurs").value.trim() ? "Trag noch ein, wie viel Dollar 1 Euro wert ist." : "Füll noch alle Felder aus.", "");

    var name = euro ? "\u00a0Euro" : "\u00a0Dollar", kurs = euro ? wert.kurs : 1;
    var risiko = prozent ? wert.konto * wert.risiko / 100 : wert.risiko;
    var r = rechne(risiko * kurs, wert.abstand);
    var betrag = function (unzen) { return fmt(unzen * wert.abstand / kurs, 2) + name; };
    var weg = (euro ? fmt(risiko, 2) + " € × " + fmt(kurs, Math.max(2, Math.min(5, (String(kurs).split(".")[1] || "").length))) + " = " + fmt(risiko * kurs, 2) + " $\n" : "")
      + fmt(risiko * kurs, 2) + " ÷ (" + fmt(wert.abstand, 2) + " × 100) = " + fmt(r.genau / 100, r.genau >= 1 && Math.abs(r.genau - r.unzen) < 1e-6 ? 2 : 4);
    if (r.unzen < 1) {
      return zeige("unter 0,01\u00a0Lot", "Schon mit 0,01\u00a0Lot verlierst du am Stop-Loss " + betrag(1) + ". Das ist mehr als dein Risiko von " + fmt(risiko, 2) + name + ".", weg);
    }
    var anteil = r.unzen * wert.abstand / kurs / wert.konto * 100;
    zeige(fmt(r.unzen / 100, 2) + "\u00a0Lot", "Am Stop-Loss verlierst du damit " + betrag(r.unzen) + ". Das sind " + fmt(anteil, anteil < 0.1 ? 3 : 2) + "\u00a0% deines Kontos.", weg);
  }

  form.addEventListener("submit", function (e) { e.preventDefault(); });
  form.addEventListener("input", neu);
  form.addEventListener("change", function (e) {
    if (e.target.id) fertig[e.target.id.slice(3)] = true;
    neu();
  });
  neu();
})(this);
