# d-end.de: Eat and Drink
Gourmet-Portal nach dem Vorbild von db2r.de.

- `restaurants.json`: Sterne- und Bib-Gourmand-Adressen. Hinweis zu einer Schließung im Feld `h`
- `rezepte.json`, `kochbuecher.json`, `termine.json`, `maerkte.json`: Inhalte der Rubriken
- `news.json`: wird täglich automatisch geschrieben, Suchbegriffe in `quellen.json`
- `partner.json`: Partner-IDs für Amazon und Awin
- `kontakt.json`: E-Mail-Adresse für das Formular
- `restaurants-*.html`: entstehen aus `index.html` mit `python scripts/statisch.py`, nicht von Hand ändern
