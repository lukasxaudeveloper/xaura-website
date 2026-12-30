# XAURA Website

Statische Website für xauraapp.de, gehostet über GitHub Pages.

- `index.html` Startseite
- `impressum.html`, `datenschutz.html`, `nutzungsbedingungen.html`, `risikohinweis.html` Rechtstexte
- `wissen/` Ratgeber-Artikel „Gold-Wissen“ (Übersicht und je Artikel ein Ordner). Werden gebaut, nicht von Hand ändern. Neue Artikel auch in `sitemap.xml`
- `gold-rechner/` Rechner für die Lot-Größe, gerechnet wird in `assets/rechner.js` nur im Browser. Seite wird mit `wissen/` gebaut
- `confirm/` Bestätigungsseite nach der Registrierung (bleibt immer noindex)
- `z/` Prüfseite für Zertifikats-QR-Codes (`/z/<Prüf-ID>` über `404.html`, bleibt noindex)
- `sitemap.xml`, `robots.txt` für Google
- `assets/style.css` Seitenstil, `assets/phone.css` iPhone-Rahmen und App-Screens
- `assets/site.js` Goldpartikel, Kopfzeile, Einblenden (alle Seiten); `assets/home.js` Scroll-Szenen, Burger-Menü und fester Knopf am Handy (nur Startseite)
- `assets/` außerdem Logo, Icons, Vorschaubild für geteilte Links (`og-image.jpg`, bei neuem Bild auf allen Seiten `?v=` hochzählen), Schriften (Cinzel, Manrope, SIL Open Font License)
- `CNAME` eigene Domain

## Google

Seit 18.12.2026 für Suchmaschinen freigeschaltet: Startseite, Risikohinweis, die Artikel unter `wissen/` und der Gold-Rechner.

Auf `noindex` stehen `404.html`, `confirm/`, `z/` und seit 22.12.2026 auch `impressum.html`, `datenschutz.html` und `nutzungsbedingungen.html` (bewusst, Rechtstexte brauchen keine Suchtreffer). Diese drei bleiben über den Footer erreichbar, stehen nicht in `sitemap.xml` und dürfen in `robots.txt` **nicht** gesperrt werden, sonst sieht Google das `noindex` nicht.

Der Seitenfuß ist auf allen 13 Seiten gleich: oben die vier Rechtsseiten, dann eine goldene Linie, darunter die weiteren Seiten (`.f-pages`), eine Linie mit „Socials“, die Kanäle und ©. Das Jahr hält `assets/site.js` aktuell. Neue Seiten kommen in `.f-pages`, auf jeder Seite.

Noch offen:
1. Die Domain ist in der Google Search Console bestätigt (DNS-TXT bei checkdomain, drin lassen), die Sitemap ist eingereicht. Dasselbe fehlt noch in den Bing Webmaster Tools.
2. Zum App-Start: App-Store-Link in die Buttons (im Quelltext mit `LAUNCH` markiert: oben, im Menü, unten am Handy und im letzten Abschnitt, dazu der Kasten unter jedem Artikel in `wissen/` und unter dem Gold-Rechner) und in die strukturierten Daten (`MobileApplication`, Feld `downloadUrl`) eintragen.

Die Website setzt keine Cookies und kein Tracking. Nichts einbauen, was Cookies oder ein Einwilligungs-Banner braucht.


## App-Screens auf der Startseite

Die iPhones sind kein Bild, sondern HTML (Rahmen 417 × 876, Bildschirm 393 × 852, skaliert über `--k`). Farben und Abstände kommen aus der App (`Theme.swift`). Beispieldaten müssen zusammenpassen: KW 50 von goldjunge = +1.240,00 € (4x TP, 1x BE, 2x SL), KW 49 = +465,50 €, Dezember = +1.705,50 € mit 13 Trades.

Ohne JavaScript oder mit „Bewegung reduzieren“ zeigt die Seite alle Szenen im Endzustand.
