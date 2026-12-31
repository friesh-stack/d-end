#!/usr/bin/env python3
"""Schreibt die Restaurantliste fest ins HTML (für Google) und erzeugt je Stadt eine eigene Seite aus index.html."""
import html, json, os, re
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STAEDTE = ["Hamburg", "Berlin", "München", "Düsseldorf", "Frankfurt am Main", "Köln", "Stuttgart", "Nürnberg", "Leipzig", "Dresden", "Hannover"]
STUFE = {3: "Drei Sterne", 2: "Zwei Sterne", 1: "Ein Stern", 0: "Bib Gourmand"}
kurz = lambda s: "Frankfurt" if s == "Frankfurt am Main" else s
datei = lambda s: "restaurants-" + kurz(s).lower().replace("ü", "ue").replace("ö", "oe") + ".html"
e = html.escape
def liste(rs):
    out = ""
    for a in (3, 2, 1, 0):
        g = [r for r in rs if r["a"] == a]
        if g:
            out += f'<div class="grp"><h3>{STUFE[a]}</h3><ul>' + "".join(f'<li><b>{e(r["n"])}</b>, {e(r["s"])}, {e(r["o"])} ({e(r["k"])})</li>' for r in g) + "</ul></div>"
    return out
def main():
    rs = json.load(open(f"{B}/restaurants.json", encoding="utf-8"))["restaurants"]
    s = open(f"{B}/index.html", encoding="utf-8").read()
    setze = lambda t, l: re.sub(r"<!--LISTE-->.*?<!--/LISTE-->", lambda m: "<!--LISTE-->" + l + "<!--/LISTE-->", t, flags=re.S)
    s = setze(s, liste([r for r in rs if r["a"] >= 2]))
    open(f"{B}/index.html", "w", encoding="utf-8").write(s)
    for st in STAEDTE:
        l = [r for r in rs if r["o"] == st]; n = sum(r["a"] > 0 for r in l); k = kurz(st)
        t = setze(s, liste(l)).replace('data-stadt=""', f'data-stadt="{st}"')
        t = re.sub(r"<title>.*?</title>", f"<title>Die besten Restaurants in {k}</title>", t)
        t = re.sub(r'(<meta name="description" content=")[^"]*', rf"\g<1>{n} Sterne-Restaurants in {st} mit Adresse und Karte, dazu Bib-Gourmand-Adressen, Rezepte und Gourmet-Events.", t)
        t = t.replace('rel="canonical" href="https://d-end.de/"', f'rel="canonical" href="https://d-end.de/{datei(st)}"')
        t = re.sub(r'(<h1 id="h1">).*?(</h1>)', rf"\g<1>Die besten Restaurants in {k}\g<2>", t)
        t = re.sub(r'(<p id="heroP">).*?(</p>)', rf"\g<1>{n} Sterne-Restaurants der Stadt auf einer Karte. Dazu Rezepte aus den Regionen und die nächsten Gourmet-Events.\g<2>", t)
        open(f"{B}/{datei(st)}", "w", encoding="utf-8").write(t)
        print(datei(st), n)
if __name__ == "__main__": main()
