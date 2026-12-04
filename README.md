# XAURA Website

Statische Website für xauraapp.de, gehostet über GitHub Pages.

- `index.html` Startseite
- `impressum.html`, `datenschutz.html`, `nutzungsbedingungen.html`, `risikohinweis.html` Rechtstexte
- `confirm/` Bestätigungsseite nach der Registrierung (bleibt immer noindex)
- `sitemap.xml`, `robots-launch.txt` für den Launch vorbereitet
- `assets/` Stil, Logo, Schriften (Cinzel, Manrope, SIL Open Font License)
- `CNAME` eigene Domain

## Zum Launch (Seite für Google freischalten)

1. In allen Seiten außer `404.html` und `confirm/index.html` die Zeile `<meta name="robots" content="noindex, nofollow">` entfernen.
2. `robots.txt` durch den Inhalt von `robots-launch.txt` ersetzen, danach `robots-launch.txt` löschen.
3. In der Google Search Console die Domain xauraapp.de bestätigen (DNS-TXT bei checkdomain) und `https://xauraapp.de/sitemap.xml` einreichen. Dasselbe in den Bing Webmaster Tools.
4. App-Store-Link in die Buttons und in die strukturierten Daten (`MobileApplication`, Feld `downloadUrl`) eintragen.

Die Website setzt keine Cookies und kein Tracking. Nichts einbauen, was Cookies oder ein Einwilligungs-Banner braucht.
