/* d-end.de – lädt die JSON-Dateien und zeichnet Listen, Karte, Rezepte und Formular */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const url = v => /^https?:\/\//.test(v || "") ? esc(v) : "";
const lies = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const merk = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const heute = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-"); };
const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss");
const holen = async n => { try { const r = await fetch(n + ".json", { cache: "no-cache" }); if (!r.ok) throw 0; return await r.json(); } catch (e) { return null; } };
async function kopiere(text, knopf) { const alt = knopf.textContent; try { await navigator.clipboard.writeText(text); knopf.textContent = "Kopiert"; } catch (e) { knopf.textContent = "Kopieren nicht möglich"; } setTimeout(() => knopf.textContent = alt, 1800); }

const STAEDTE = [["Hamburg", 53.553, 9.993], ["Berlin", 52.512, 13.395], ["München", 48.145, 11.575], ["Düsseldorf", 51.233, 6.785], ["Frankfurt am Main", 50.112, 8.675], ["Köln", 50.937, 6.957], ["Stuttgart", 48.765, 9.18], ["Nürnberg", 49.453, 11.075], ["Leipzig", 51.34, 12.375], ["Dresden", 51.055, 13.745], ["Hannover", 52.373, 9.74]];
const STUFE = { 3: ["Drei Sterne", "#8f1230"], 2: ["Zwei Sterne", "#c2571a"], 1: ["Ein Stern", "#9a6a00"], 0: ["Bib Gourmand", "#48702f"] };
const kurz = s => s === "Frankfurt am Main" ? "Frankfurt" : s;
const datei = s => "restaurants-" + kurz(s).toLowerCase().replace(/ü/g, "ue").replace(/ö/g, "oe") + ".html";
let R = [], T = [], M = [], Z = [], B = [], N = [], P = {};
const S = { stadt: document.body.dataset.stadt || "", stufe: "", kueche: "", q: "", auf: {} };
let merkliste = lies("kt_merk", []);

/* Restaurants */
const treffer = (ohneStufe) => { const q = norm(S.q.trim()); return R.filter(r => (!S.stadt || r.o === S.stadt) && (ohneStufe || S.stufe === "" || (S.stufe === "m" ? merkliste.includes(r.m) : r.a === +S.stufe)) && (!S.kueche || r.k === S.kueche) && (!q || norm(r.n + " " + r.o + " " + r.k + " " + r.s).includes(q))); };
const rZeile = r => `<li><button class="r" type="button" data-r="${r.i}"><span class="nr" style="background:${STUFE[r.a][1]}">${r.a ? r.a + "★" : "Bib"}</span><span><b>${esc(r.n)}</b><span>${esc(r.o)} · ${esc(r.k)} · <span class="nb">${"€".repeat(r.e)}</span></span>${r.h ? `<span class="hw">${esc(r.h)}</span>` : ""}</span><span class="go">Details ›</span></button></li>`;
function zeigeStadtBar() {
  const n = s => R.filter(r => r.o === s && r.a).length;
  $("#stadtBar").innerHTML = `<button class="chip" data-s="" aria-pressed="${!S.stadt}">Deutschland <small>${R.filter(r => r.a).length}</small></button>` + STAEDTE.map(([s]) => `<button class="chip" data-s="${s}" aria-pressed="${S.stadt === s}">${kurz(s)} <small>${n(s)}</small></button>`).join("");
}
function zeigeR() {
  const wo = S.stadt ? "in " + S.stadt : "Deutschlands";
  $("#rH").textContent = "Die besten Restaurants " + wo;
  const basis = treffer(true), zahl = a => basis.filter(r => r.a === a).length;
  $("#aBar").innerHTML = [["", "Alle", basis.length], ["3", "★★★ Drei Sterne", zahl(3)], ["2", "★★ Zwei Sterne", zahl(2)], ["1", "★ Ein Stern", zahl(1)], ["0", "Bib Gourmand", zahl(0)], ["m", "♥ Merkliste", basis.filter(r => merkliste.includes(r.m)).length]].map(([k, t, n]) => `<button class="chip" data-a="${k}" aria-pressed="${S.stufe === k}">${t} <small>${n}</small></button>`).join("");
  const l = treffer(), offen = S.stadt || S.stufe !== "" || S.q || S.kueche;
  let h = "";
  for (const a of [3, 2, 1, 0]) {
    const g = l.filter(r => r.a === a); if (!g.length) continue;
    const max = S.auf[a] ? 999 : offen ? 60 : [6, 6, 12, 12][a];
    h += `<div class="grp"><div class="bhead"><h3>${a ? `<span class="st" aria-hidden="true">${"★".repeat(a)}</span>` : ""}${STUFE[a][0]}</h3><span class="muted small">${a ? g.length + (g.length === 1 ? " Haus" : " Häuser") : g.length + " Adressen: sehr gute Küche zum fairen Preis"}</span></div><ul class="rl">${g.slice(0, max).map(rZeile).join("")}</ul>${g.length > max ? `<p class="more"><button class="btn" type="button" data-auf="${a}">Alle ${g.length} zeigen</button></p>` : ""}</div>`;
  }
  $("#rOut").innerHTML = h || `<p class="empty">${S.stufe === "m" ? "Noch nichts gemerkt. Öffnen Sie ein Restaurant und tippen Sie auf „Merken“." : "Nichts gefunden. Ändern Sie die Suche oder wählen Sie „Deutschland“."}</p>`;
}
function auswahlen() {
  const ks = [...new Set(R.map(r => r.k))].sort((a, b) => a.localeCompare(b, "de"));
  $("#rk").innerHTML = `<option value="">Alle Küchen</option>` + ks.map(k => `<option>${esc(k)}</option>`).join("");
  const os = [...new Set(R.map(r => r.o))].sort((a, b) => a.localeCompare(b, "de"));
  $("#ro").innerHTML = `<option value="">Alle Orte</option>` + os.map(o => `<option>${esc(o)}</option>`).join("");
  $("#ro").value = S.stadt;
}
function waehleStadt(s, karte = true) {
  S.stadt = s; S.auf = {}; $("#ro").value = s;
  zeigeStadtBar(); zeigeR(); zeigeNews(); zeigeEvents(); zeigeRezepte();
  if (karte && MAP) zurStadt();
  const bar = $("#stadtBar"), chip = bar.querySelector("[aria-pressed=true]"); if (chip) bar.scrollLeft = chip.offsetLeft - (bar.clientWidth - chip.offsetWidth) / 2;
}

/* Fenster */
const dlg = $("#dlg"); let offenR = null;
const auf = h => { $("#dIn").innerHTML = h; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; };
function zeigeRestaurant(r) {
  offenR = r; const adr = `${r.s}, ${r.p} ${r.o}`, da = merkliste.includes(r.m);
  auf(`<div class="din"><h3 id="dT">${esc(r.n)}</h3><p><span class="tag" style="background:${STUFE[r.a][1]};color:#fff">${r.a ? "★".repeat(r.a) + " " : ""}${STUFE[r.a][0]}</span> <span class="tag">${esc(r.k)}</span></p>${r.h ? `<p class="warn">${esc(r.h)}</p>` : ""}
  <dl><dt>Adresse</dt><dd>${esc(adr)}</dd><dt>Preisniveau</dt><dd>${"€".repeat(r.e)} ${["", "günstig", "mittel", "gehoben", "sehr gehoben"][r.e]}</dd><dt>Auszeichnung</dt><dd>Guide Michelin 2026</dd></dl>
  <div class="acts">${url(r.w) ? `<a class="btn gold" href="${url(r.w)}" target="_blank" rel="noopener">Zum Restaurant</a>` : ""}<button class="btn" type="button" data-karte="1">Auf der Karte</button><a class="btn" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(r.n + ", " + adr)}" target="_blank" rel="noopener">Route</a><button class="btn" type="button" data-merk="1">${da ? "♥ Gemerkt" : "♡ Merken"}</button>${url(r.m) ? `<a class="btn" href="${url(r.m)}" target="_blank" rel="noopener">Beschreibung bei Michelin</a>` : ""}</div></div>`);
}

/* Karte */
let MAP = null, EB = null, NAH = null, basisOk = false;
const EBENEN = [["3", "Drei Sterne", STUFE[3][1]], ["2", "Zwei Sterne", STUFE[2][1]], ["1", "Ein Stern", "#e0a020"], ["0", "Bib Gourmand", STUFE[0][1]], ["m", "Märkte & Hallen", "#1f6fb2"], ["e", "Events", "#7a3fa0"]];
const an = { 3: true, 2: true, 1: true, 0: true, m: true, e: true };
const NAHE = [["Wochenmärkte", '["amenity"="marketplace"]'], ["Weinläden", '["shop"="wine"]'], ["Feinkost & Käse", '["shop"~"^(deli|cheese)$"]'], ["Hofläden", '["shop"="farm"]'], ["Weingüter", '["craft"="winery"]'], ["Kochschulen", '["amenity"="cooking_school"]']];
const mst = t => $("#mSt").textContent = t;
function mBar() {
  const up = T.filter(e => e.bis >= heute()).length, n = { 3: 0, 2: 0, 1: 0, 0: 0, m: M.length, e: up }; R.forEach(r => n[r.a]++);
  $("#mBar").innerHTML = EBENEN.map(([k, t, f]) => `<button class="chip" style="background:var(--bg);color:var(--ink);border-color:var(--line)" data-e="${k}" aria-pressed="${an[k]}"><i class="dot" style="background:${f}"></i>${t} <small>${n[k]}</small></button>`).join("");
}
const punkt = (p, f, g, h) => L.circleMarker([p.lat, p.lon], { radius: g, color: "#fff", weight: 2, fillColor: f, fillOpacity: .95 }).bindPopup(h);
function mZeichne() {
  if (!MAP) return; EB.clearLayers();
  for (const a of [0, 1, 2, 3]) if (an[a]) for (const r of R) if (r.a === a) punkt(r, EBENEN[3 - a][2], [6, 7, 9, 12][a], `<b>${esc(r.n)}</b><br>${a ? "★".repeat(a) : "Bib Gourmand"} · ${esc(r.k)}<br>${esc(r.s)}, ${esc(r.o)}<br><button type="button" data-r="${r.i}">Details</button>`).addTo(EB);
  if (an.m) for (const m of M) punkt(m, "#1f6fb2", 9, `<b>${esc(m.n)}</b><br>${esc(m.o)}<br>${esc(m.d)}`).addTo(EB);
  if (an.e) for (const e of T) if (e.bis >= heute()) punkt(e, "#7a3fa0", 10, `<b>${esc(e.n)}</b><br>${esc(datum(e))}, ${esc(e.o)}<br><a href="${url(e.l)}" target="_blank" rel="noopener">Zum Veranstalter</a>`).addTo(EB);
}
function zurStadt() {
  const c = STAEDTE.find(x => x[0] === S.stadt); if (NAH) NAH.clearLayers(); mst("");
  if (c) return MAP.setView([c[1], c[2]], 12);
  if (S.stadt) { const l = R.filter(r => r.o === S.stadt); if (l.length) return MAP.fitBounds(L.latLngBounds(l.map(r => [r.lat, r.lon])).pad(.4), { maxZoom: 14 }); }
  MAP.fitBounds([[47.3, 5.9], [55.05, 15]]);
}
async function karteStart() {
  if (MAP || typeof L === "undefined") return;
  MAP = L.map("map", { scrollWheelZoom: false, preferCanvas: false });
  MAP.createPane("umriss").style.zIndex = 150; MAP.createPane("orte").style.zIndex = 160;
  const u = await holen("umriss");
  if (u) L.geoJSON(u, { pane: "umriss", interactive: false, style: { color: "#a9938c", weight: 1.2, fillColor: "#f3ece2", fillOpacity: 1 }, onEachFeature: (f, l) => {} }).addTo(MAP);
  STAEDTE.forEach(([s, a, o]) => L.tooltip({ permanent: true, direction: "right", offset: [12, 0], pane: "orte", className: "ort" }).setLatLng([a, o]).setContent(kurz(s)).addTo(MAP));
  const k = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(MAP);
  k.on("tileload", () => { basisOk = true; });
  k.once("tileerror", () => setTimeout(() => { if (!basisOk) mst("Vorschau mit vereinfachter Karte. Straßen und Gebäude erscheinen auf der veröffentlichten Seite."); }, 600));
  EB = L.layerGroup().addTo(MAP); NAH = L.layerGroup().addTo(MAP); zurStadt(); mZeichne();
}
async function suchNah(i, b) {
  if (!MAP) return; if (MAP.getZoom() < 10) { mst("Bitte erst näher an eine Stadt heranzoomen."); return; }
  $$("#nBar .chip").forEach(x => x.setAttribute("aria-pressed", x === b)); NAH.clearLayers(); mst(NAHE[i][0] + " werden gesucht …");
  const g = MAP.getBounds(), bb = [g.getSouth(), g.getWest(), g.getNorth(), g.getEast()].map(x => x.toFixed(4)).join(",");
  try {
    const frage = "?data=" + encodeURIComponent(`[out:json][timeout:25];nwr${NAHE[i][1]}(${bb});out center tags 400;`);
    let r = null;
    for (const s of ["overpass-api.de", "overpass.private.coffee"]) { try { r = await fetch(`https://${s}/api/interpreter${frage}`); if (r.ok) break; } catch (e) { r = null; } }
    if (!r?.ok) throw 0;
    const l = ((await r.json()).elements || []).map(e => ({ lat: e.lat ?? e.center?.lat, lon: e.lon ?? e.center?.lon, t: e.tags || {} })).filter(p => p.lat != null);
    l.forEach(p => { const w = url(p.t.website || p.t["contact:website"]); punkt(p, "#0f8a7d", 7, `<b>${esc(p.t.name || NAHE[i][0])}</b><br>${esc([p.t["addr:street"], p.t["addr:housenumber"]].filter(Boolean).join(" "))}${p.t.opening_hours ? "<br>" + esc(p.t.opening_hours) : ""}${w ? `<br><a href="${w}" target="_blank" rel="noopener">Webseite</a>` : ""}`).addTo(NAH); });
    mst(l.length ? `${l.length} Treffer: ${NAHE[i][0]}` : `Keine ${NAHE[i][0]} in diesem Ausschnitt eingetragen.`);
  } catch (e) { mst("OpenStreetMap antwortet gerade nicht. Bitte in einer Minute noch einmal versuchen."); }
}

/* Nachrichten */
function zeigeNews() {
  const l = S.stadt ? N.filter(n => n.o === S.stadt) : N, zeig = l.length ? l : N;
  $("#nH").textContent = S.stadt && l.length ? "Neues aus " + S.stadt : "Neues aus der Gastronomie";
  $("#nGrid").innerHTML = zeig.slice(0, 12).map(n => `<a class="card" href="${url(n.link)}" target="_blank" rel="noopener"><div class="meta">${new Date(n.datum.slice(0, 10) + "T12:00").toLocaleDateString("de-DE", { day: "numeric", month: "long" })}${n.o ? `<span class="tag" style="background:#ffffff26;color:#fff">${esc(n.o)}</span>` : ""}</div><h3>${esc(n.titel)}</h3><span class="src">${esc(n.quelle)} ›</span></a>`).join("") || `<p class="empty">Gerade keine Meldungen.</p>`;
  $("#nNote").textContent = S.stadt && !l.length ? `Für ${S.stadt} gibt es heute keine eigene Meldung, deshalb sehen Sie alle.` : "";
}

/* Rezepte */
let zArt = "", korb = lies("kt_korb", []), offenZ = null, port = 4;
const zahl = n => { const v = Math.round(n * 100) / 100; if (v >= 20) return String(Math.round(v / 5) * 5 || v); return ({ .25: "¼", .5: "½", .75: "¾" })[v] || v.toLocaleString("de-DE", { maximumFractionDigits: v < 10 ? 1 : 0 }); };
const menge = (z, f) => z[0] ? `${zahl(z[0] * f)}${z[1] ? " " + z[1] : ""}` : "";
function zeigeRezepte() {
  const ks = [...new Set(Z.map(z => z.k))];
  $("#zBar").innerHTML = ["", ...ks].map(k => `<button class="chip" data-z="${esc(k)}" aria-pressed="${zArt === k}">${esc(k || "Alle")} <small>${k ? Z.filter(z => z.k === k).length : Z.length}</small></button>`).join("");
  const l = Z.filter(z => !zArt || z.k === zArt).sort((a, b) => (b.ort === S.stadt) - (a.ort === S.stadt));
  $("#zGrid").innerHTML = l.map(z => `<button class="card rz" type="button" data-rz="${z.id}"><img src="bilder/${z.bild}.jpg" alt="${esc(z.t)}" loading="lazy"><span><span class="meta"><span class="tag">${esc(z.r)}</span>${esc(z.k)} · ${dauer(z.min)}</span><h3>${esc(z.t)}</h3><p>${esc(z.d)}</p></span></button>`).join("");
}
const dauer = m => m < 60 ? m + " Min." : (m / 60).toLocaleString("de-DE", { maximumFractionDigits: 1 }) + " Std.";
function zeigeRezept(z) {
  offenZ = z; const f = port / (z.port || 4);
  auf(`<img class="dimg" src="bilder/${z.bild}.jpg" alt="${esc(z.t)}"><div class="din"><h3 id="dT">${esc(z.t)}</h3><p>${esc(z.d)}</p><p class="muted small">${esc(z.r)} · ${dauer(z.min)}${z.warte ? " " + esc(z.warte) : ""}</p>
  <div class="por"><button class="btn" type="button" data-p="-1" aria-label="Weniger">−</button><span>${port} ${esc(z.einh || (port === 1 ? "Person" : "Personen"))}</span><button class="btn" type="button" data-p="1" aria-label="Mehr">+</button></div>
  <ul class="zt">${z.z.map(x => `<li><b>${menge(x, f)}</b><span>${esc(x[2])}</span></li>`).join("")}</ul>
  <div class="acts"><button class="btn gold" type="button" data-korb="1">Auf die Einkaufsliste</button></div>
  <h4 style="font-size:21px">Zubereitung</h4><ol>${z.s.map(s => `<li>${esc(s)}</li>`).join("")}</ol><p class="note">Backzeiten hängen vom Ofen ab, bei anderen Mengen auch von der Form. Foto: ${esc(z.f)}, Wikimedia Commons.</p></div>`);
}
function zeigeKorb() {
  $("#ein").hidden = !korb.length; $("#einL").innerHTML = korb.map((k, i) => `<li><label><input type="checkbox" data-k="${i}" ${k.ok ? "checked" : ""}><span>${esc([k.m, k.n].filter(Boolean).join(" "))}</span></label></li>`).join("");
  $("#einW").href = "https://wa.me/?text=" + encodeURIComponent(korbText()); merk("kt_korb", korb);
}
const korbText = () => "Einkaufsliste\n" + korb.filter(k => !k.ok).map(k => "• " + [k.m, k.n].filter(Boolean).join(" ")).join("\n");

/* Kochbücher */
let bArt = "";
function shops(b) {
  const q = encodeURIComponent((b.t + " " + (b.a || "").split(",")[0]).trim()), a = P.amazon?.tags?.["amazon.de"], id = P.awin?.affid;
  return (P.shops || []).map(s => { let u = s.suche.replace("{amazon}", "amazon.de").replace("{q}", q), aff = false; if (s.id === "amazon" && a) { u += "&tag=" + encodeURIComponent(a); aff = true; } if (s.awin_mid && id) { u = `https://www.awin1.com/cread.php?awinmid=${s.awin_mid}&awinaffid=${id}&ued=${encodeURIComponent(u)}`; aff = true; } return `<a href="${esc(u)}" target="_blank" rel="noopener${aff ? " sponsored" : ""}">${esc(s.id === "genialokal" ? "Buchladen vor Ort" : s.name)}${aff ? "*" : ""}</a>`; }).join("");
}
function zeigeB() {
  const ks = [...new Set(B.map(b => b.k))];
  $("#bBar").innerHTML = ["", ...ks].map(k => `<button class="chip" data-b="${esc(k)}" aria-pressed="${bArt === k}">${esc(k || "Alle")} <small>${k ? B.filter(b => b.k === k).length : B.length}</small></button>`).join("");
  $("#bOut").innerHTML = B.map((b, i) => [b, i + 1]).filter(([b]) => !bArt || b.k === bArt).map(([b, i]) => `<li class="bk"><span class="nr">${i}</span><div><b>${esc(b.t)}</b><span class="muted small">${b.a ? esc(b.a) + " · " : ""}${esc(b.k)} · ${esc(b.p)}</span><div class="sh">${shops(b)}</div></div></li>`).join("");
}

/* Events */
let eArt = "";
const tag = (s, o) => new Date(s + "T12:00").toLocaleDateString("de-DE", o);
function datum(e) { return e.von === e.bis ? tag(e.von, { day: "numeric", month: "long", year: "numeric" }) : tag(e.von, { day: "numeric", month: "long" }) + " bis " + tag(e.bis, { day: "numeric", month: "long", year: "numeric" }); }
function zeigeEvents() {
  const l0 = T.map((e, i) => ({ ...e, i })).filter(e => e.bis >= heute()).sort((a, b) => a.von.localeCompare(b.von)), ks = [...new Set(l0.map(e => e.art))];
  $("#eBar").innerHTML = ["", ...ks].map(k => `<button class="chip" data-ev="${esc(k)}" aria-pressed="${eArt === k}">${esc(k || "Alle")} <small>${k ? l0.filter(e => e.art === k).length : l0.length}</small></button>`).join("");
  const l = l0.filter(e => !eArt || e.art === eArt).sort((a, b) => (b.o === S.stadt) - (a.o === S.stadt) || a.von.localeCompare(b.von));
  $("#stE").textContent = l0.length;
  $("#eOut").innerHTML = l.map(e => `<article class="e"><div class="d">${tag(e.von, { day: "numeric", month: "short" })}<small>${e.bis === e.von ? tag(e.von, { weekday: "long" }) : "bis " + tag(e.bis, { day: "numeric", month: "short" })}</small></div><div><h3>${esc(e.n)}</h3><div class="meta" style="margin-top:5px"><span class="tag">${esc(e.o)}</span>${esc(e.art)}</div><p>${esc(e.d)}</p></div><div class="acts"><button class="btn" type="button" data-em="${e.i}">Karte</button><a class="btn" href="${url(e.l)}" target="_blank" rel="noopener">Webseite</a></div></article>`).join("") || `<p class="empty">Keine kommenden Termine in dieser Rubrik.</p>`;
}

/* Klicks */
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-s],[data-a],[data-auf],[data-r],[data-e],[data-n],[data-z],[data-rz],[data-b],[data-ev],[data-em],[data-mm],[data-art],[data-karte],[data-merk],[data-p],[data-korb]"); if (!b) return; const d = b.dataset;
  if ("s" in d) waehleStadt(d.s);
  else if ("a" in d) { S.stufe = d.a; zeigeR(); }
  else if (d.auf) { S.auf[d.auf] = 1; zeigeR(); }
  else if (d.r) zeigeRestaurant(R[+d.r]);
  else if (d.e) { an[d.e] = !an[d.e]; mBar(); mZeichne(); }
  else if (d.n) suchNah(+d.n, b);
  else if ("z" in d) { zArt = d.z; zeigeRezepte(); }
  else if (d.rz) { const z = Z.find(x => x.id === d.rz); port = z.port || 4; zeigeRezept(z); }
  else if ("b" in d) { bArt = d.b; zeigeB(); }
  else if ("ev" in d) { eArt = d.ev; zeigeEvents(); }
  else if (d.em || d.mm) aufKarte(d.em ? T[+d.em] : M[+d.mm], 13);
  else if (d.art) { $("#fArt").value = d.art; entwurf(); }
  else if (d.karte) { dlg.close(); aufKarte(offenR, 16); }
  else if (d.merk) { const m = offenR.m; merkliste = merkliste.includes(m) ? merkliste.filter(x => x !== m) : [...merkliste, m]; merk("kt_merk", merkliste); b.textContent = merkliste.includes(m) ? "♥ Gemerkt" : "♡ Merken"; zeigeR(); }
  else if (d.p) { port = Math.min(48, Math.max(1, port + +d.p)); const y = dlg.scrollTop; zeigeRezept(offenZ); dlg.scrollTop = y; }
  else if (d.korb) { const f = port / (offenZ.port || 4); for (const x of offenZ.z) korb.push({ m: menge(x, f), n: x[2] }); zeigeKorb(); b.textContent = "Steht auf der Liste"; b.disabled = true; }
});
async function aufKarte(p, z) { $("#karte").scrollIntoView(); await karteStart(); if (!MAP) return; MAP.setView([p.lat, p.lon], z); EB.eachLayer(l => { const c = l.getLatLng(); if (c.lat === p.lat && c.lng === p.lon) l.openPopup(); }); }
$("#dX").onclick = () => dlg.close(); dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
$("#rq").oninput = e => { S.q = e.target.value; zeigeR(); }; $("#rk").onchange = e => { S.kueche = e.target.value; zeigeR(); }; $("#ro").onchange = e => waehleStadt(e.target.value);
$("#einL").onchange = e => { korb[+e.target.dataset.k].ok = e.target.checked; zeigeKorb(); }; $("#einX").onclick = () => { korb = []; zeigeKorb(); }; $("#einC").onclick = e => kopiere(korbText(), e.target);
$("#meBtn").onclick = async () => { await karteStart(); if (!navigator.geolocation) return mst("Ihr Gerät gibt keinen Standort frei."); navigator.geolocation.getCurrentPosition(p => MAP.setView([p.coords.latitude, p.coords.longitude], 13), () => mst("Der Standort ist hier nicht freigegeben. Wählen Sie oben eine Stadt.")); };
const schieb = n => $("#gal").scrollBy({ left: n * 366, behavior: "smooth" }); $("#gP").onclick = () => schieb(-1); $("#gN").onclick = () => schieb(1);
$("#gal").addEventListener("keydown", e => { if (e.key === "ArrowRight") schieb(1); if (e.key === "ArrowLeft") schieb(-1); });

/* Formular */
const F = ["fArt", "fTitel", "fOrt", "fLink", "fText", "fName"];
const entwurf = () => merk("kt_form", Object.fromEntries(F.map(i => [i, $("#" + i).value])));
Object.entries(lies("kt_form", {})).forEach(([i, v]) => { if (F.includes(i)) $("#" + i).value = v; });
$("#form").addEventListener("input", entwurf);
const fText = () => `Art: ${$("#fArt").value}\nTitel: ${$("#fTitel").value}\nOrt: ${$("#fOrt").value}\nLink: ${$("#fLink").value}\nName: ${$("#fName").value}\n\n${$("#fText").value}`;
const fGut = () => { const m = !$("#fTitel").value.trim() ? "Bitte einen Titel oder Namen eintragen." : !$("#fText").value.trim() ? "Bitte eine kurze Beschreibung schreiben." : !$("#fOk").checked ? "Bitte das Häkchen bei den Rechten setzen." : ""; $("#fMsg").textContent = m; return !m; };
let KONTAKT = "";
$("#form").addEventListener("submit", e => { e.preventDefault(); if (!fGut()) return; if (!KONTAKT) { $("#fMsg").textContent = "Bitte den Text kopieren und an die Adresse im Impressum schicken."; return; } location.href = `mailto:${KONTAKT}?subject=${encodeURIComponent("d-end.de: " + $("#fArt").value + " – " + $("#fTitel").value)}&body=${encodeURIComponent(fText())}`; $("#fMsg").textContent = "Ihr E-Mail-Programm sollte sich öffnen. Falls nicht: Text kopieren und an die Adresse im Impressum schicken."; });
$("#fC").onclick = e => { if (fGut()) kopiere(fText(), e.target); };

/* Start */
(async () => {
  $("#nBar").innerHTML = NAHE.map(([t], i) => `<button class="chip" type="button" data-n="${i}" aria-pressed="false">${t}</button>`).join("");
  const [r, t, m, z, b, n, p, ko] = await Promise.all(["restaurants", "termine", "maerkte", "rezepte", "kochbuecher", "news", "partner", "kontakt"].map(holen));
  R = (r?.restaurants || []).map((x, i) => ({ ...x, i })); T = t?.termine || []; M = m?.maerkte || []; Z = z?.rezepte || []; B = b?.buecher || []; N = n?.meldungen || []; P = p || {}; KONTAKT = ko?.email || ""; $("#fS").hidden = !KONTAKT; if (!KONTAKT) $("#fC").classList.add("gold");
  if (!R.length) $("#rOut").innerHTML = `<p class="empty">Die Restaurantliste konnte nicht geladen werden. Bitte laden Sie die Seite neu.</p>`;
  else { $("#stR").textContent = R.filter(x => x.a).length; $("#stB").textContent = R.filter(x => !x.a).length; auswahlen(); }
  waehleStadt(S.stadt, false); mBar(); zeigeB(); zeigeKorb();
  if (b) { $("#bSt").textContent = "Stand: " + tag(b.stand, { day: "numeric", month: "long", year: "numeric" }); $("#bNote").innerHTML = `Rangliste: <a href="${url(b.link)}" target="_blank" rel="noopener">${esc(b.quelle)}</a>. Preise vom Stand der Liste. Bei Links mit * erhalten wir eine Provision, Sie zahlen nicht mehr.`; }
  $("#stadtLinks").innerHTML = "Eigene Seiten: " + STAEDTE.map(([s]) => `<a href="${datei(s)}">${kurz(s)}</a>`).join(" · ");
  $("#gal").innerHTML = M.map((x, i) => `<figure>${x.b ? `<img src="bilder/${x.b}.jpg" alt="${esc(x.n)}" loading="lazy">` : `<div class="ph"><svg viewBox="0 0 80 60" aria-hidden="true"><path d="M8 24 14 8h52l6 16z" fill="#e9a42a"/><path d="M8 24q5 8 10.700 0 5 8 10.700 0 5 8 10.600 0 5 8 10.700 0 5 8 10.700 0 5 8 10.600 0" fill="#fff"/><path d="M14 32v24M66 32v24M10 42h60" stroke="#fff" stroke-width="3"/><circle cx="26" cy="38" r="4" fill="#d8402f"/><circle cx="35" cy="38" r="4" fill="#7ba23f"/><circle cx="44" cy="38" r="4" fill="#e9a42a"/><circle cx="53" cy="38" r="4" fill="#d8402f"/></svg></div>`}<figcaption><h3>${esc(x.n)} <small>${esc(x.o)}</small></h3><span>${esc(x.d)}</span><span class="acts" style="margin-top:6px"><button class="btn" type="button" data-mm="${i}">Karte</button><a class="btn" href="${url(x.w)}" target="_blank" rel="noopener">Mehr</a></span>${x.f ? `<span class="c">Foto: ${esc(x.f)}</span>` : ""}</figcaption></figure>`).join("");
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { karteStart(); io.disconnect(); } }, { rootMargin: "400px" }); io.observe($("#karte"));
})();
}
