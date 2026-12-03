// GARDENSEEDPHOTO_START — 🫘 Seeds ▸ packets from a photo (PLAN_garden_2026-12-01.md §4.15 "The step right after it — packets
// from a photo", her words 2026-12-02 "def add to the plan"; §4.10 "a seed line can become a packet"; her "do all of them"
// 2026-12-03 to building it). Three ways in, one check screen:
//   📷 A photo of a packet — front or back, one packet or several in one photo: the reader fills in the crop, the variety, the
//      packed-for year and the seed company. Several packets → several lines.
//   🧾 A photo of a seed receipt or an order page (or a PDF of it) — the same reader pointed at seeds: each seed line becomes a
//      packet line; lines that are not seeds are shown as left alone, with a plain hint that the whole receipt can be added
//      under 💰 Money.
//   → 🫘 Add to my seeds on a seed line of a saved 💰 Money receipt — that one line, checked the same way (no reading).
// She checks each line, fixes anything, and taps Save. NOTHING is saved before that tap. Each saved line is ONE ordinary packet
// record through garden.js's own door (put → seedPutOk): garden/seeds/<id> {crop, name?, variety, year, left, place, from?, ts} —
// the shape the "＋ Add a packet" form writes; the seed company (or the store) goes in `from`, "Where it came from". ↩ Undo takes
// the packets just saved back out, one remove each.
//
// THE RULES (the hub's message 2026-12-03, from her plan):
//   · The reader never picks a crop silently. A line is "matched" only by the rule below, and the line says so; anything else is
//     "not matched" with the crop left empty for her to pick (the closest crops are offered as one-tap choices, and the full
//     list is there). Matching uses both crop lists (the main table and the longer list) and the family's own crops.
//   · A year the reader could not read is left empty, never guessed. She types it from the packet (or taps "Use <this year>").
//   · The photo is read and not kept: it stays on this device only until Save or Cancel. (There is no "keep the photo" here.)
//   · The family's own Claude key through kitCapKey() (garden.js hands it over), the same request shape and model as the 💰 Money
//     reader; no other outside service; nothing of hers in the request but the photo and the prompt (the crop list is NOT sent —
//     matching happens on this device).
//   · Mom or Dad (the Seeds tab's rule); a kid's device gets nothing; a dry run never calls the reader and writes nothing.
//
// MATCHING (on this device, the same every time). The reader's crop words (a receipt line from 💰 Money: the whole line) are
// lower-cased, accents and punctuation dropped, each word made singular ("Tomatoes" → tomato), and filler dropped (seed, organic,
// heirloom, hybrid, F1, packet, numbers…). Each crop is known by its name (the part before any "(…)"; "A / B" is two names), its
// id's words, and a few common other names (ALIAS below: zucchini → summer squash, bok choy → pac choi, cilantro ← coriander…).
//   1. the words ARE one of a crop's names → that crop (two crops with that name → not matched, both offered);
//   2. else the crops whose name's words are ALL in the line ("Cherokee Purple Tomato" ⊇ tomato) — the longest such name wins
//      ("Sweet Potato" is sweet potato, not potato); exactly one → that crop; a tie → not matched, the tied crops offered;
//   3. else not matched; the crops sharing the last word ("Bush Bean" → the beans) are offered, most words in common first.
//
// HOW garden.js USES IT: FILES {seedphoto:"gardenseedphoto.js"} loads only when 📷 or 🧾 is tapped on 🫘 Seeds, or → 🫘 on a
// 💰 Money line (never wake(), the NOW line, or another tab). Each draw of the Seeds tab calls bind(page) with
//   {can, dry, today, key:()=>kitCapKey() ("" in a dry run), crops:()=>[{id,name,emoji}], places:()=>[{id,name}], lastPlace,
//    save(rec)→id|"" (put garden/seeds/<new id>), unsave(id) (put …/<id> null, only a packet that is there), redraw, goMoney, fetch?}
// then start(kind, line?) once, and panelHTML() / barHTML() inside the tab.
// NAMES: window handlers start gsp, css classes gsp- (garden.js keeps gdn to itself — test_window_names 5d). This file never
// touches the database itself and runs nothing until garden.js asks.
(function () {
"use strict";

const PH_MAX = 6, PDF_MAX = 4 * 1024 * 1024, LINES_MAX = 40;
const KINDS = { packet: "📷 Seed packets from a photo", receipt: "🧾 Seeds from a receipt or order page", money: "🫘 A seed line from 💰 Money" };

// ── small helpers ──
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function q(s) { return esc("'" + String(s).replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'"); }   // a value inside onclick="…(…)"
function clip(s, n) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, n); }
function firstJson(txt) {   // the first complete top-level {…} (the grocery reader's rule) — null when it never closed
  const s = String(txt || ""); let i = s.indexOf("{"); if (i < 0) return null;
  let d = 0, inS = false, esc2 = false;
  for (let j = i; j < s.length; j++) { const c = s[j];
    if (inS) { if (esc2) esc2 = false; else if (c === "\\") esc2 = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === "{") d++; else if (c === "}") { d--; if (d === 0) return s.slice(i, j + 1); } }
  return null;
}

// ── matching a crop (see MATCHING above) ──
const FILL = { seed: 1, organic: 1, heirloom: 1, hybrid: 1, f1: 1, open: 1, pollinated: 1, op: 1, pkt: 1, packet: 1, pack: 1, certified: 1, treated: 1,
  untreated: 1, pelleted: 1, non: 1, gmo: 1, variety: 1, the: 1, of: 1, and: 1, a: 1, an: 1, for: 1, with: 1, g: 1, gram: 1, oz: 1, ounce: 1, lb: 1, mg: 1 };
const ALIAS = { "zucchini": "squash-summer", "yellow squash": "squash-summer", "crookneck squash": "squash-summer", "butternut squash": "squash-winter",
  "acorn squash": "squash-winter", "butternut": "squash-winter", "bok choy": "pac-choi", "pak choi": "pac-choi", "coriander": "cilantro", "chard": "swiss-chard",
  "collard": "collards", "scallion": "onion-green", "bunching onion": "onion-green", "green onion": "onion-green", "muskmelon": "cantaloupe",
  "cherry tomato": "tomato", "grape tomato": "tomato", "bell pepper": "pepper", "sweet pepper": "pepper", "hot pepper": "pepper", "chili pepper": "pepper",
  "field pea": "southern-pea", "cowpea": "southern-pea", "black eyed pea": "southern-pea", "crowder pea": "southern-pea", "rapini": "broccoli-raab",
  "corn salad": "mache", "daikon": "daikon", "daikon radish": "daikon", "shiso": "perilla", "spearmint": "mint", "peppermint": "mint", "luffa": "gourd-edible",
  "asparagus bean": "yardlong-bean", "escarole": "endive-escarole", "endive": "endive-escarole", "fennel bulb": "florence-fennel", "pansy": "viola" };
function sing(w) {
  if (w.length > 4 && /(ss|us|is)$/.test(w)) return w;
  if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + "y";
  if (w.length > 4 && /(sh|ch|x|o|s)es$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
  return w;
}
function words(s) {
  let t = String(s == null ? "" : s).toLowerCase();
  try { t = t.normalize("NFD").replace(/[̀-ͯ]/g, ""); } catch (e) {}
  return t.replace(/[^a-z0-9]+/g, " ").split(" ").filter(w => w && !/\d/.test(w)).map(sing).filter(w => !FILL[w]);
}
// each crop → its names as word lists: the name before "(…)", each side of "/", its id's words, and the ALIAS names that point to it
function namesOf(c) {
  const out = [], add = s => { const W = words(s); if (W.length && !out.some(x => x.join(" ") === W.join(" "))) out.push(W); };
  const main = String(c.name || "").replace(/\([^)]*\)/g, " ");
  add(main); main.split("/").forEach(add); add(String(c.id || "").replace(/-/g, " "));
  Object.keys(ALIAS).forEach(a => { if (ALIAS[a] === c.id) add(a); });
  return out;
}
// match(text, crops) → {crop:id|"", cands:[id…]} — crop is set only by rule 1 or 2 with exactly one crop
function match(text, crops) {
  const W = words(text), P = W.join(" "), L = (crops || []).filter(c => c && c.id).map(c => ({ id: c.id, N: namesOf(c) }));
  if (!W.length) return { crop: "", cands: [] };
  const uniq = A => A.filter((x, i) => A.indexOf(x) === i);
  const exact = uniq(L.filter(c => c.N.some(n => n.join(" ") === P)).map(c => c.id));
  if (exact.length === 1) return { crop: exact[0], cands: [] };
  if (exact.length > 1) return { crop: "", cands: exact.slice(0, 8) };
  let best = 0, hit = [];
  L.forEach(c => c.N.forEach(n => { if (!n.every(w => W.indexOf(w) >= 0)) return;
    if (n.length > best) { best = n.length; hit = [c.id]; } else if (n.length === best) hit.push(c.id); }));
  hit = uniq(hit);
  if (hit.length === 1) return { crop: hit[0], cands: [] };
  if (hit.length > 1) return { crop: "", cands: hit.slice(0, 8) };
  const head = W[W.length - 1], score = c => Math.max.apply(null, c.N.map(n => n.filter(w => W.indexOf(w) >= 0).length));
  const near = L.filter(c => c.N.some(n => n.indexOf(head) >= 0)).map(c => ({ id: c.id, s: score(c) })).sort((a, b) => b.s - a.s);
  return { crop: "", cands: uniq(near.map(x => x.id)).slice(0, 8) };
}

// ── the reader (the 💰 Money reader's request shape and model; only the prompt is about seeds) ──
const PACKET_PROMPT = 'Read these photos of seed packets (fronts and/or backs). One photo may show several packets, and the front and back of one packet may be in different photos: list each packet ONCE. Reply with ONLY strict JSON, no prose:\n'
  + '{"packets":[{"crop":"what kind of plant it is, in plain common words as printed (e.g. \\"Tomato\\", \\"Bush Bean\\", \\"Leaf Lettuce\\"); \\"\\" if you cannot tell","variety":"the variety name as printed (e.g. \\"Cherokee Purple\\"); \\"\\" if none","year":the packed-for year as a 4-digit number, or null,"company":"the seed company as printed; \\"\\" if none"}]}\n'
  + 'year = ONLY a year printed as the packed-for year or season ("Packed for 2026", "For sowing in 2026", "2026 season"). A lot number, a germination test date, a price, a "sell by" or any other number is never the year: give null when no packed-for year is printed or you cannot read it. Never guess a crop, a variety, a year or a company that is not printed.';
const RECEIPT_PROMPT = 'Read this receipt or online order for seeds (photos of ONE paper receipt, a screenshot, or a PDF). Reply with ONLY strict JSON, no prose:\n'
  + '{"store":"store or company name","date":"YYYY-MM-DD or null","lines":[{"text":"the item as printed","seed":true or false,"crop":"for a seed line: what kind of plant, in plain common words (e.g. \\"Tomato\\", \\"Bush Bean\\"); \\"\\" if it does not say","variety":"for a seed line: the variety name as printed; \\"\\" if none","company":"the seed company if the line names one; \\"\\" if not","qty":whole number}]}\n'
  + 'seed = true ONLY for seed to plant: seed packets, bulk seed, seed potatoes, onion sets, garlic for planting. Plants, soil, tools, food and everything else are false. Several photos are one receipt from top to bottom and neighbouring photos may overlap: list each line ONCE. Skip tax, subtotal, total, shipping, payment and change lines. Never invent lines, crops or varieties.';
function dataParts(url) { const m = /^data:([^;,]+);base64,(.*)$/.exec(String(url || "")); return m ? { type: m[1], b64: m[2] } : null; }
function requestBody(kind, files) {   // the photos (or PDF) and the prompt — nothing else of hers goes in the request
  const imgs = files.filter(x => !x.pdf), pdfs = files.filter(x => x.pdf), content = [];
  imgs.forEach((x, i) => { const d = dataParts(x.url); if (!d) return; if (imgs.length > 1) content.push({ type: "text", text: "Photo " + (i + 1) + " of " + imgs.length });
    content.push({ type: "image", source: { type: "base64", media_type: d.type, data: d.b64 } }); });
  pdfs.forEach((x, i) => { const d = dataParts(x.url); if (!d) return; content.push({ type: "text", text: "PDF" + (pdfs.length > 1 ? " " + (i + 1) + " of " + pdfs.length : "") }); content.push({ type: "document", source: { type: "base64", media_type: "application/pdf", data: d.b64 } }); });
  content.push({ type: "text", text: kind === "receipt" ? RECEIPT_PROMPT : PACKET_PROMPT });
  return { model: "claude-sonnet-5", max_tokens: 8000, messages: [{ role: "user", content }] };   // the 💰 Money reader's model and size
}
function yearOf(v, now) { const y = typeof v === "number" ? v : /^\s*\d{4}\s*$/.test(String(v == null ? "" : v)) ? +v : NaN; return Number.isInteger(y) && y >= 1990 && y <= now + 1 ? String(y) : ""; }   // never a guess
function newLine(o, crops) {
  o = o || {}; const m = match(o.crop, crops);
  return { text: clip(o.crop, 60), crop: m.crop, how: m.crop ? "matched" : "", cands: m.cands, variety: clip(o.variety, 60), year: o.year || "", from: clip(o.from, 80), src: clip(o.src, 140), qty: o.qty > 1 ? Math.min(99, o.qty | 0) : 0, skip: false };
}
// the reader's answer → the lines to check (nothing is written here)
function loadAnswer(f, d, crops, now) {
  d = d || {}; f.lines = []; f.other = [];
  if (f.kind === "receipt") {
    const store = clip(d.store, 80);
    (Array.isArray(d.lines) ? d.lines : []).forEach(l => {
      if (!l || !(l.text || l.crop)) return;
      if (l.seed !== true) { if (f.other.length < LINES_MAX) f.other.push(clip(l.text || l.crop, 140)); return; }
      if (f.lines.length >= LINES_MAX) return;
      const qy = Math.round(+l.qty) || 1;
      f.lines.push(newLine({ crop: l.crop || "", variety: l.variety, year: "", from: clip(l.company, 80) || store, src: l.text, qty: qy }, crops));
    });
  } else {
    (Array.isArray(d.packets) ? d.packets : []).slice(0, LINES_MAX).forEach(p => {
      if (!p || !(p.crop || p.variety)) return;
      f.lines.push(newLine({ crop: p.crop || "", variety: p.variety, year: yearOf(p.year, now), from: p.company }, crops));
    });
  }
  f.read = true;
}
// read(f, key, fetchFn, crops, now) → the message to show; fills f.lines from the answer. fetchFn is injected in tests.
async function read(f, key, fetchFn, crops, now) {
  if (!key) { let w = "Admin ▸ Settings ▸ ✨ AI key"; try { if (typeof hhKeyWhere === "function") w = hhKeyWhere(); } catch (e) {} return "Reading needs the family Claude key (" + w + "). You can still add a packet by hand with ＋ Add a packet."; }
  if (!f.files.length) return "Add a photo first.";
  const resp = await fetchFn("https://api.anthropic.com/v1/messages", { method: "POST",
    headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
    body: JSON.stringify(requestBody(f.kind, f.files)) });
  if (!resp.ok) { const t = await resp.text(); throw new Error("Claude " + resp.status + " — " + String(t).slice(0, 120)); }
  const data = await resp.json();
  if (data.stop_reason === "max_tokens") throw new Error("That came back incomplete — try again, or fewer photos at a time.");
  const txt = (data.content || []).filter(b => b && b.type === "text").map(b => b.text).join(""), js = firstJson(txt);
  if (js == null) throw new Error("Claude didn't send back anything readable — try a clearer photo.");
  let d; try { d = JSON.parse(js); } catch (pe) { throw new Error("Claude's answer didn't come out readable — try again."); }
  loadAnswer(f, d, crops, now);
  const n = f.lines.length;
  if (f.kind === "receipt") return n ? "✓ Found " + n + " seed line" + (n === 1 ? "" : "s") + " — check each one, then Save." : "No seed lines on that one." + (f.other.length ? " The rest is left alone." : "");
  return n ? "✓ Read " + n + " packet" + (n === 1 ? "" : "s") + " — check each one, then Save." : "Claude found no packets — try a clearer photo, or ＋ Add a packet by hand.";
}

// ── a checked line → one packet record (nothing here writes). {rec} or {err} ──
function recOf(l, o) {
  o = o || {}; const ids = o.ids || {}, now = o.year || new Date().getFullYear();
  const crop = l.crop === "other" ? "other" : ids[l.crop] ? l.crop : "";
  if (!crop) return { err: "pick the crop" };
  const y = parseInt(l.year, 10);
  if (!(Number.isInteger(y) && y >= 1990 && y <= now + 1) || !/^\s*\d{4}\s*$/.test(String(l.year))) return { err: "type the packed-for year (it's printed on the packet)" };
  const rec = { crop, variety: clip(l.variety, 60), year: y, left: "full", place: o.place || "", ts: o.ts || Date.now() };
  if (crop === "other") { const nm = clip(l.text || l.variety || l.src, 60); if (!nm) return { err: "type its name" }; rec.name = nm; }
  const fr = clip(l.from, 80); if (fr) rec.from = fr;
  return { rec };
}

// ── the page (garden.js) and what is open ──
let page = null;
let ui = { form: null, undo: null };
function call(k, d) { try { return page && typeof page[k] === "function" ? page[k]() : d; } catch (e) { return d; } }
function can() { return !!call("can", false); }
function isDry() { return !!call("dry", false); }
function thisYear() { const t = String(call("today", "") || ""); return /^\d{4}-/.test(t) ? +t.slice(0, 4) : new Date().getFullYear(); }
function crops() { const L = call("crops", []); return Array.isArray(L) ? L.filter(c => c && c.id && c.name) : []; }
function places() { const L = call("places", []); return Array.isArray(L) ? L.filter(p => p && p.id) : []; }
function key() { return String(call("key", "") || ""); }
function fetchFn() { return (page && page.fetch) || (typeof fetch === "function" ? fetch.bind(typeof window !== "undefined" ? window : null) : null); }
function redraw() { try { if (page && page.redraw) page.redraw(); } catch (e) {} }
function cropLabel(id) { if (id === "other") return "Something else"; const c = crops().find(x => x.id === id); return c ? (c.emoji ? c.emoji + " " : "") + c.name : ""; }
function F() { return ui.form; }

// start(kind, line?) — garden.js calls it once when a button is tapped. kind: "packet" | "receipt" | "money" (line {text, store})
function start(kind, line) {
  if (!can() || !KINDS[kind]) return;
  const f = { kind, files: [], lines: [], other: [], read: false, busy: false, adding: false, msg: "", place: String(call("lastPlace", "") || "") };
  if (kind === "money") { const L = line || {}; f.lines = [newLine({ crop: L.text, variety: "", year: "", from: L.store, src: L.text }, crops())]; f.read = true; }
  ui.form = f; ui.undo = null;
}
function isOpen() { return !!ui.form; }
function close() { ui.form = null; }

// ── drawing ──
function opt(v, label, cur) { return '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(label) + '</option>'; }
function lineHTML(l, i, C, y) {
  const k = String(i);
  let h = '<div class="gsp-line' + (l.skip ? ' out' : '') + '">';
  if (l.skip) return h + '<div class="gsp-top"><span class="gsp-t">' + esc(l.text || l.variety || l.src || "A line") + ' — left out</span><button class="gsp-btn sm" onclick="gspSkip(' + k + ',false)">Put it back</button></div></div>';
  const nm = l.crop ? cropLabel(l.crop) : "";
  h += '<div class="gsp-top">' + (l.crop && l.how === "matched" ? '<span class="gsp-ok">✓ ' + esc(nm) + '</span><span class="gsp-sm">matched' + (l.text ? ' from “' + esc(l.text) + '”' : '') + '</span>'
    : l.crop ? '<span class="gsp-ok">' + esc(nm) + '</span><span class="gsp-sm">you picked it' + (l.crop === "other" && l.text ? ' — saved as “' + esc(l.text) + '”' : '') + '</span>'
    : '<span class="gsp-warn">⚠ Not matched' + (l.text ? ' — “' + esc(l.text) + '”' : '') + '</span><span class="gsp-sm">pick the crop</span>') + '</div>';
  if (l.src && l.src !== l.text) h += '<div class="gsp-sm">On the receipt: “' + esc(l.src) + '”' + (l.qty > 1 ? ' ×' + l.qty : '') + '</div>';
  if (!l.crop && l.cands.length) h += '<div class="gsp-chips">' + l.cands.map(id => cropLabel(id) ? '<button class="gsp-chip" onclick="gspCrop(' + k + ',' + q(id) + ')">' + esc(cropLabel(id)) + '</button>' : '').join("") + '</div>';
  const cs = l.cands.filter(id => C.some(c => c.id === id));
  h += '<select class="gsp-in" aria-label="Which crop" onchange="gspCrop(' + k + ',this.value)">' + (l.crop ? '' : opt("", "— Pick the crop —", "")) +
    (cs.length ? '<optgroup label="Closest">' + cs.map(id => opt(id, cropLabel(id), l.crop)).join("") + '</optgroup>' : '') +
    '<optgroup label="All crops">' + C.map(c => opt(c.id, (c.emoji ? c.emoji + " " : "") + c.name, l.crop)).join("") + '</optgroup>' +
    '<optgroup label="Not in the list">' + opt("other", l.text ? "Something else: “" + l.text + "”" : "Something else (type its name below)", l.crop) + '</optgroup></select>';
  if (l.crop === "other") h += '<label class="gsp-f"><span>Its name</span><input class="gsp-in" maxlength="60" value="' + esc(l.text) + '" placeholder="e.g. Zinnia" oninput="gspSet(' + k + ',\'text\',this.value)"></label>';
  h += '<div class="gsp-two"><label class="gsp-f"><span>Variety</span><input class="gsp-in" maxlength="60" value="' + esc(l.variety) + '" placeholder="e.g. Cherokee Purple" oninput="gspSet(' + k + ',\'variety\',this.value)"></label>' +
    '<label class="gsp-f"><span>Packed for</span><input class="gsp-in" inputmode="numeric" maxlength="4" value="' + esc(l.year) + '" placeholder="year" oninput="gspSet(' + k + ',\'year\',this.value)"></label></div>';
  if (!l.year) h += '<div class="gsp-sm gsp-warnt">' + (F().kind === "packet" ? 'The year couldn\'t be read — type it from the packet.' : 'A receipt doesn\'t show the packed-for year — type it from the packet.') + ' <button class="gsp-btn sm" onclick="gspYear(' + k + ')">Use ' + y + '</button></div>';
  h += '<label class="gsp-f"><span>Where it came from</span><input class="gsp-in" maxlength="80" value="' + esc(l.from) + '" placeholder="the seed company or the store" oninput="gspSet(' + k + ',\'from\',this.value)"></label>';
  return h + '<div class="gsp-acts"><button class="gsp-btn sm" onclick="gspSkip(' + k + ',true)">✕ Leave this one out</button></div></div>';
}
function panelHTML() {
  style();
  const f = F(); if (!f || !can()) return "";
  const k = key(), dry = isDry(), C = crops(), y = thisYear(), live = f.lines.filter(l => !l.skip).length;
  let h = '<div class="gsp-box"><div class="gsp-h">' + KINDS[f.kind] + '</div>';
  if (f.kind !== "money") {
    h += '<div class="gsp-sub">' + (f.kind === "packet" ? 'Front or back — one packet or several in one photo.' : 'A paper receipt, a screenshot of an order page, or a PDF. Only the seed lines become packets.') + ' The photo is read, then let go — it isn\'t kept.</div>';
    h += '<div class="gsp-thumbs">' + f.files.map((x, i) => '<div class="gsp-th">' + (x.pdf ? '<div class="gsp-pdf">📄 PDF</div>' : '<img alt="" src="' + esc(x.url) + '">') + '<button aria-label="Take this photo off" onclick="gspDrop(' + i + ')">✕</button></div>').join("") +
      (f.files.length < PH_MAX ? '<label class="gsp-add"><input type="file" accept="' + (f.kind === "receipt" ? 'image/*,application/pdf,.pdf' : 'image/*') + '" multiple onchange="gspPick(this)" style="display:none">' + (f.adding ? '⏳' : '＋ 📷') + '</label>' : '') + '</div>';
    h += dry ? '<div class="gsp-sub gsp-warnt">Trying it out (dry run): the photo isn\'t read here, and nothing is saved.</div>'
      : k ? '<div class="gsp-acts"><button class="gsp-btn main"' + (f.busy || f.adding || !f.files.length ? ' disabled' : '') + ' onclick="gspRead()">' + (f.busy ? '⏳ Reading…' : '✨ Read it') + '</button></div>'
      : '<div class="gsp-sub gsp-warnt">No Claude key on this device, so it can\'t read the photo — use ＋ Add a packet instead.</div>';
  }
  if (f.msg) h += '<div class="gsp-sub ' + (/^✓/.test(f.msg) ? 'gsp-okt' : 'gsp-warnt') + '"><b>' + esc(f.msg) + '</b></div>';
  if (f.lines.length) {
    h += '<div class="gsp-sub">Check each line and fix anything. Nothing is saved until you tap Save.</div>';
    h += f.lines.map((l, i) => lineHTML(l, i, C, y)).join("");
  }
  if (f.other.length) h += '<details class="gsp-other"><summary>Left alone — ' + f.other.length + ' line' + (f.other.length === 1 ? '' : 's') + ' that aren\'t seeds</summary>' + f.other.map(t => '<div class="gsp-sm">' + esc(t) + '</div>').join("") + '</details>' +
    '<div class="gsp-sub">The whole receipt can be added under 💰 Money. <button class="gsp-btn sm" onclick="gspMoney()">💰 Open Money</button></div>';
  const P = places();
  if (live && P.length) h += '<label class="gsp-f"><span>Kept in</span><select class="gsp-in" onchange="gspPlace(this.value)">' + opt("", "(not set)", f.place) + P.map(p => opt(p.id, p.name, f.place)).join("") + '</select></label>';
  h += '<div class="gsp-acts">' + (live ? '<button class="gsp-btn main"' + (f.busy || f.adding ? ' disabled' : '') + ' onclick="gspSave()">Save ' + live + ' packet' + (live === 1 ? '' : 's') + '</button>' : '') + '<button class="gsp-btn" onclick="gspCancel()">Cancel</button></div>';
  return h + '</div>';
}
function barHTML() {   // after a Save: what was added, with ↩ Undo (drawn at the top of the Seeds tab)
  style();
  return ui.undo && can() ? '<div class="gsp-undo">' + esc(ui.undo.text) + ' <button class="gsp-btn sm" onclick="gspUndo()">↩ Undo</button></div>' : "";
}

// ── the buttons (window.gsp…). Each checks Mom or Dad first; every write goes through the page's one door ──
function gspSet(i, k, v) { const f = F(), l = f && f.lines[i]; if (!l || ["variety", "year", "from", "text"].indexOf(k) < 0) return; l[k] = String(v == null ? "" : v).slice(0, k === "from" ? 80 : 60); }
function gspCrop(i, id) { const f = F(), l = f && f.lines[i]; if (!l || !can()) return; id = String(id || ""); if (id && id !== "other" && !crops().some(c => c.id === id)) return; l.crop = id; l.how = id ? "picked" : ""; redraw(); }
function gspYear(i) { const f = F(), l = f && f.lines[i]; if (!l) return; l.year = String(thisYear()); redraw(); }
function gspSkip(i, on) { const f = F(), l = f && f.lines[i]; if (!l) return; l.skip = !!on; redraw(); }
function gspPlace(v) { const f = F(); if (f) f.place = places().some(p => p.id === v) ? v : ""; }
function gspDrop(i) { const f = F(); if (!f) return; f.files.splice(i, 1); redraw(); }
function gspCancel() { ui.form = null; redraw(); }
function gspMoney() { ui.form = null; try { if (page && page.goMoney) page.goMoney(); } catch (e) {} }
function shrinkTo(file, max, qq) { return new Promise((res, rej) => { const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => { try { const r = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", qq)); } catch (e) { rej(e); } };
  img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("Couldn't read a photo.")); }; img.src = url; }); }
async function shrink(file) { let out = await shrinkTo(file, 1600, 0.78); if (out.length > 420000) out = await shrinkTo(file, 1280, 0.65); return out; }   // the 💰 Money reader's sizes
function readUrl(file) { return new Promise((res, rej) => { const rd = new FileReader(); rd.onload = () => res(String(rd.result || "")); rd.onerror = () => rej(new Error("Couldn't open that file.")); rd.readAsDataURL(file); }); }
async function gspPick(input) {
  const f = F(); if (!f || !can() || f.kind === "money") return; const files = [].slice.call((input && input.files) || []); try { input.value = ""; } catch (e) {}
  const room = PH_MAX - f.files.length; f.msg = files.length > room ? "Only " + PH_MAX + " photos at a time — the first " + Math.max(0, room) + " were added." : ""; f.adding = true; redraw();
  for (const x of files.slice(0, Math.max(0, room))) {
    try { if (f.kind === "receipt" && (/pdf/i.test(x.type || "") || /\.pdf$/i.test(x.name || ""))) { if (x.size > PDF_MAX) { f.msg = "That PDF is too big (over 4 MB) — a screenshot of the order page works too."; continue; } f.files.push({ url: await readUrl(x), pdf: true }); }
      else f.files.push({ url: await shrink(x), pdf: false }); } catch (e) { f.msg = "One file couldn't be read — try a different one."; }
  }
  f.adding = false; if (ui.form === f) redraw();
}
async function gspRead() {
  const f = F(); if (!f || !can() || f.busy || f.kind === "money" || isDry()) return;   // a dry run never calls the reader
  const fn = fetchFn(); if (!fn) { f.msg = "Reading isn't available on this device."; redraw(); return; }
  f.busy = true; f.msg = ""; redraw();
  try { f.msg = await read(f, key(), fn, crops(), thisYear()); } catch (e) { f.msg = String((e && e.message) || e); }
  f.busy = false; if (ui.form === f) redraw();
}
function gspSave() {
  const f = F(); if (!f || !can()) return;
  if (f.busy || f.adding) { f.msg = "Still reading — one moment."; redraw(); return; }
  const ids = {}; crops().forEach(c => { ids[c.id] = 1; });
  const place = places().some(p => p.id === f.place) ? f.place : "", y = thisYear(), ts = Date.now(), recs = [];
  for (let i = 0; i < f.lines.length; i++) { const l = f.lines[i]; if (l.skip) continue;
    const R = recOf(l, { ids, year: y, place, ts: ts + i }); if (R.err) { f.msg = "Line " + (i + 1) + ": " + R.err + "."; redraw(); return; } recs.push(R.rec); }
  if (!recs.length) { f.msg = "Nothing to save — every line is left out."; redraw(); return; }
  const saved = [];
  recs.forEach(r => { let id = ""; try { id = page && page.save ? String(page.save(r) || "") : ""; } catch (e) { id = ""; } if (id) saved.push(id); });
  if (!saved.length) { f.msg = "Couldn't save those — only Mom or Dad can."; redraw(); return; }
  ui.undo = { text: "＋ Saved " + saved.length + " packet" + (saved.length === 1 ? "" : "s") + (saved.length < recs.length ? " (" + (recs.length - saved.length) + " didn't save)" : ""), ids: saved };
  ui.form = null; redraw();
}
function gspUndo() { const u = ui.undo; ui.undo = null; if (!u || !can()) { redraw(); return; } u.ids.forEach(id => { try { if (page && page.unsave) page.unsave(id); } catch (e) {} }); redraw(); }

const CSS = `
.gsp-box{background:#fff;border:1.5px solid #e2e8f0;border-radius:12px;margin:8px 0;padding:12px;display:flex;flex-direction:column;gap:8px}
.gsp-h{font-weight:900;font-size:15px}.gsp-sub{font-size:12.5px;color:#64748b;line-height:1.4}.gsp-sm{font-size:11.5px;color:#64748b;line-height:1.35;overflow-wrap:anywhere}
.gsp-okt{color:#15803d}.gsp-warnt{color:#b45309}
.gsp-btn{padding:8px 13px;border-radius:20px;border:2px solid #2B7A78;background:#fff;color:#2B7A78;font:800 13px 'DM Sans',sans-serif;cursor:pointer}.gsp-btn.main{background:#2B7A78;color:#fff}.gsp-btn.sm{padding:4px 10px;font-size:12px}.gsp-btn:disabled{opacity:.45;cursor:default}
.gsp-acts{display:flex;flex-wrap:wrap;gap:6px}
.gsp-thumbs{display:flex;flex-wrap:wrap;gap:6px}.gsp-th{position:relative;width:64px;height:64px;border-radius:9px;overflow:hidden;border:1.5px solid #e2e8f0}.gsp-th img{width:100%;height:100%;object-fit:cover;display:block}
.gsp-th button{position:absolute;top:2px;right:2px;border:none;border-radius:99px;width:20px;height:20px;font-size:10px;background:rgba(15,23,42,.7);color:#fff;cursor:pointer;padding:0}
.gsp-pdf{display:flex;align-items:center;justify-content:center;height:100%;font-size:12px;font-weight:800;color:#b91c1c;background:#fef2f2}
.gsp-add{display:flex;align-items:center;justify-content:center;width:64px;height:64px;border-radius:9px;border:1.5px dashed #94a3b8;font-size:13px;font-weight:800;color:#334155;cursor:pointer;background:#f8fafc}
.gsp-line{border:1.5px solid #e2e8f0;border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:6px;min-width:0}.gsp-line.out{background:#f8fafc;opacity:.75}
.gsp-top{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px}.gsp-t{flex:1;min-width:0;font-size:13px;overflow-wrap:anywhere}
.gsp-ok{font-weight:800;color:#15803d}.gsp-warn{font-weight:800;color:#b45309;overflow-wrap:anywhere}
.gsp-chips{display:flex;flex-wrap:wrap;gap:5px}.gsp-chip{border:1.5px solid #cbd5e1;border-radius:99px;background:#fff;padding:3px 10px;font:700 12px 'DM Sans',sans-serif;cursor:pointer}
.gsp-f{display:flex;flex-direction:column;gap:3px;font-size:12px;font-weight:700;color:#475569;min-width:0;flex:1}
.gsp-two{display:flex;gap:8px}.gsp-two .gsp-f:last-child{flex:0 0 92px}
.gsp-in{border:1.5px solid #cbd5e1;border-radius:9px;padding:7px 8px;font:600 14px 'DM Sans',sans-serif;background:#fff;color:inherit;min-width:0;width:100%;box-sizing:border-box}
.gsp-other summary{font-size:12.5px;font-weight:700;color:#475569;cursor:pointer}.gsp-other .gsp-sm{padding:2px 0 2px 12px}
.gsp-undo{background:#ecfdf5;border-radius:10px;padding:7px 10px;margin:6px 0;font-size:13px;font-weight:700}
`;
function style() { try { if (typeof document !== "undefined" && document.head && !document.getElementById("gsp-style")) { const s = document.createElement("style"); s.id = "gsp-style"; s.textContent = CSS; document.head.appendChild(s); } } catch (e) {} }

// bind(p): garden.js hands over what this file may ask of the page. Called on each draw of 🫘 Seeds while this file is in.
function bind(p) { page = p || null; style(); }

const handlers = { gspSet, gspCrop, gspYear, gspSkip, gspPlace, gspDrop, gspCancel, gspMoney, gspPick, gspRead, gspSave, gspUndo };
const API = {
  bind, start, isOpen, close, panelHTML, barHTML, match, words, loadAnswer, read, requestBody, recOf,
  PACKET_PROMPT, RECEIPT_PROMPT, ALIAS, CSS, handlers,
  _test: { ui: () => ui, page: () => page, firstJson, yearOf, namesOf, reset: () => { ui = { form: null, undo: null }; page = null; } }
};
if (typeof window !== "undefined") {
  window.HA_GARDEN_SEEDPHOTO = API;
  Object.assign(window, { gspSet, gspCrop, gspYear, gspSkip, gspPlace, gspDrop, gspCancel, gspMoney, gspPick, gspRead, gspSave, gspUndo });
}
if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
// GARDENSEEDPHOTO_END
