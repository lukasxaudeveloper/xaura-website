# XAURA Website

Statische Website für xauraapp.de, gehostet über GitHub Pages.

- `index.html` Startseite
- `impressum.html`, `datenschutz.html`, `nutzungsbedingungen.html`, `risikohinweis.html` Rechtstexte
- `confirm/` Bestätigungsseite nach der Registrierung (bleibt immer noindex)
- `z/` Prüfseite für Zertifikats-QR-Codes (`/z/<Prüf-ID>` über `404.html`, bleibt noindex)
- `sitemap.xml`, `robots.txt` für Google
- `assets/style.css` Seitenstil, `assets/phone.css` iPhone-Rahmen und App-Screens
- `assets/site.js` Goldpartikel, Kopfzeile, Einblenden (alle Seiten); `assets/home.js` Scroll-Szenen der Startseite
- `assets/` außerdem Logo, Icons, Vorschaubild (`og-image.jpg`), Schriften (Cinzel, Manrope, SIL Open Font License)
- `CNAME` eigene Domain

## Google

Seit 18.12.2026 für Suchmaschinen freigeschaltet (noindex nur noch auf `404.html`, `confirm/`, `z/`).

Noch offen:
1. In der Google Search Console die Domain xauraapp.de bestätigen (DNS-TXT bei checkdomain) und `https://xauraapp.de/sitemap.xml` einreichen. Dasselbe in den Bing Webmaster Tools.
2. Zum App-Start: App-Store-Link in die Buttons und in die strukturierten Daten (`MobileApplication`, Feld `downloadUrl`) eintragen.

Die Website setzt keine Cookies und kein Tracking. Nichts einbauen, was Cookies oder ein Einwilligungs-Banner braucht.


## App-Screens auf der Startseite

Die iPhones sind kein Bild, sondern HTML (Rahmen 417 × 876, Bildschirm 393 × 852, skaliert über `--k`). Farben und Abstände kommen aus der App (`Theme.swift`). Beispieldaten müssen zusammenpassen: KW 50 von goldjunge = +1.240,00 € (4x TP, 1x BE, 2x SL), KW 49 = +465,50 €, Dezember = +1.705,50 € mit 13 Trades.

Ohne JavaScript oder mit „Bewegung reduzieren“ zeigt die Seite alle Szenen im Endzustand.
