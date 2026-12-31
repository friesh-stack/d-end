#!/usr/bin/env python3
"""Sammelt täglich Gastro-Meldungen (nur Überschrift, Quelle, Datum, Link) und schreibt news.json. Nur Standardbibliothek."""
import json, os, re, sys, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def parse(xml, ort, grenze):
    out = []
    for i in ET.fromstring(xml).findall(".//item"):
        t, l, q = (i.findtext("title") or "").strip(), (i.findtext("link") or "").strip(), (i.findtext("source") or "").strip()
        try: d = parsedate_to_datetime(i.findtext("pubDate"))
        except (TypeError, ValueError): continue
        if d.tzinfo is None: d = d.replace(tzinfo=timezone.utc)
        if q and t.endswith(" - " + q): t = t[:-len(q) - 3]
        if t and l.startswith("http") and d >= grenze:
            out.append({"titel": re.sub(r"\s+", " ", t)[:200], "quelle": q[:80], "datum": d.isoformat(), "o": ort, "link": l})
    return sorted(out, key=lambda x: x["datum"], reverse=True)
def main():
    c = json.load(open(f"{B}/quellen.json", encoding="utf-8")); grenze = datetime.now(timezone.utc) - timedelta(days=c["max_alter_tage"])
    alle, da = [], set()
    for f in c["suchen"]:
        u = "https://news.google.com/rss/search?" + urllib.parse.urlencode({"q": f["suche"] + f" when:{c['max_alter_tage']}d", "hl": "de", "gl": "DE", "ceid": "DE:de"})
        try:
            with urllib.request.urlopen(u, timeout=25) as r: m = parse(r.read(), f.get("ort", ""), grenze)
        except Exception as ex: print("  !", f["suche"], ex, file=sys.stderr); continue
        n = 0
        for x in m:
            k = re.sub(r"\W", "", x["titel"].lower())[:60]
            if k in da or n >= c["max_pro_suche"]: continue
            da.add(k); alle.append(x); n += 1
        print(f"  {n:2d}  {f['suche']}")
    if len(alle) < 3: print("Zu wenig Meldungen, news.json bleibt unverändert."); return
    alle.sort(key=lambda x: x["datum"], reverse=True)
    json.dump({"aktualisiert": datetime.now(timezone.utc).isoformat(), "meldungen": alle}, open(f"{B}/news.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
if __name__ == "__main__": main()
