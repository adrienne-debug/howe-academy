// GARDENMONEY_START — 🌱 Garden ▸ 💰 Money: receipts read from a photo into garden kinds of spending, a budget for each year, and
// the numbers for a read-only 🌱 Garden card on 💰 Budget ▸ 📊 Overview (PLAN_garden_2026-12-01.md §1 "Receipt reader" and
// "Budget page" rows, §4.1 one home per control, §4.10, §4.13, §4.14; plan step 6). Her "do all of them" 2026-12-03 to the rest of
// the plan; her working answer to Q9 (2026-12-01, "your picks are great"): one budget a year with optional lines per kind. Grant
// (ESA) money is NOT handled here — ESA purchases stay in the ESA tracker, and this file never reads or writes ESA data (the hub's
// working answer 2026-12-03 while she is asked).
//
// ON THE PAGE (one home: Garden ▸ 💰 Money; the Overview card only shows the numbers and jumps here)
//   · the year (‹ 2026 ›), then "Spent this year" against the budget, as a whole and by kind — 📐 worked out from the receipts,
//     never stored. Lines marked "Other / not garden" are not counted (a garden receipt from a big store often has milk on it);
//     the page says how much was left out.
//   · 📸 Add a receipt: up to 6 photos (shrunk on this device) or a PDF / screenshot of an online order → ✨ Read it sends them to
//     the family's own Claude key (kitCapKey, the gift tracker's way — no other outside service, nothing of hers but the
//     picture) → a check screen: every line with its price, its kind (Claude's guess is marked ✨ until she changes it), and if
//     she likes a space or a crop. Tax and the order's discount are shared to the cent (the gift tracker's sums, below), each
//     line shows "$4.99 − $0.50 off + $0.31 tax = $4.80", and "Items − off + tax = total" is checked against the receipt.
//     NOTHING is saved until she taps Save. No Claude key: she types it in.  ✍️ Type one in: the same form, no photo.
//   · the photos are kept only if she ticks "Keep the photos with this receipt"; then they go in their own node and are read
//     only when that receipt is opened.
//   · a receipt opens to its lines; ✏️ Change (the same form) and 🗑 Remove, each with ↩ Undo.
//   · 💰 Set the budget: a total for the year and/or an amount per kind (all optional). Mom's (setting up the plan); Dad sees it.
//
// DATA (one record or one field per write; Mom or Dad unless marked; a kid's device reads and writes nothing; ?dryrun=1 nothing)
//   garden/money/receipts/<rid>  {store, iso, total?, tax?, discount?, lines:[{t, p, cat, space?, crop?, tax?, disc?}], photoCount, ts}
//                                rid = "r-" + 4–24 of [a-z0-9]. p = what the line cost before the order's discount and tax (the
//                                plan wrote "$"; Firebase forbids "$" in a key). tax / disc = that line's share, in cents that
//                                add up exactly. cat = one of CATS below. space = a garden/spaces id ("s-…"), crop = a crop id.
//                                Add, ✏️ Change and 🗑 Remove each write the WHOLE record (↩ Undo writes the old one back).
//   gardenPhotos/<rid>           [dataURL, …] — its OWN top node, only when she ticks keep; read only when that receipt is opened.
//                                Removed with the receipt (↩ Undo puts both back; the photos are read first so nothing is lost).
//   garden/money/budget/<yyyy>   {total?, cats:{<cat>:number}} — Mom. An empty budget is removed (null). ↩ Undo puts the old back.
//   Totals are worked out each time, never stored.
//
// HOW garden.js USES IT (its hook, not in this file yet): FILES {money:"gardenmoney.js"} loads only when 💰 Money is drawn or the
// Overview card asks; each draw calls HA_GARDEN_MONEY.bind(page) with
//   {can, isMom, today, money:()=>gd.money, spaces:()=>[{id,name}], crops:()=>[{id,name,emoji}], key:()=>kitCapKey(),
//    put(path,val) (garden.js's one door; it calls putOk below), putPhoto(rid,urls|null), readPhotos(rid)→Promise, redraw, fetch?,
//    toSeeds({text, store}) — a seed line's "→ 🫘 Add to my seeds" (GARDENSEEDPHOTO 2026-12-03: it opens 🫘 Seeds' check screen; nothing is written here)}
// and puts sectionHTML() under the tabs. The Overview card: cardNumbers(money, year) and cardHTML(numbers).
// NAMES: window handlers start gdm, css classes gdm- (garden.js keeps gdn to itself — test_window_names 5d). This file never
// touches the database itself and runs nothing until garden.js asks.
(function () {
"use strict";

// ── the kinds of garden spending (the plan's §4.10 list, plus one for the lines that are not garden things) ──
const CATS = [
  { k: "seeds",      em: "🫘", t: "Seeds" },
  { k: "plants",     em: "🪴", t: "Plants" },
  { k: "soil",       em: "🟫", t: "Soil and compost" },
  { k: "mulch",      em: "🍂", t: "Mulch" },
  { k: "fertilizer", em: "🧪", t: "Fertilizer" },
  { k: "pests",      em: "🐛", t: "Pest control" },
  { k: "tools",      em: "🧰", t: "Tools" },
  { k: "water",      em: "💧", t: "Watering" },
  { k: "pots",       em: "🪣", t: "Pots and trays" },
  { k: "build",      em: "🪵", t: "Structures (beds, greenhouse, fence)" },
  { k: "trees",      em: "🌳", t: "Trees and shrubs" },
  { k: "other",      em: "🧾", t: "Other / not garden" }
];
const CAT = {}; CATS.forEach(c => { CAT[c.k] = c; });
const NOT_COUNTED = "other";   // lines of this kind are shown but never added into garden spending
const RC_MAX = 6, RC_PDF_MAX = 4 * 1024 * 1024, LINES_MAX = 80, MAX_AMT = 100000;
const RID_RE = /^r-[a-z0-9]{4,24}$/, SID_RE = /^s-[a-z0-9]{4,24}$/, CROP_RE = /^[a-z0-9-]{1,40}$/, YEAR_RE = /^\d{4}$/;

// ── the gift tracker's sums, word for word (gifts.js GIFTS_RCPT: num, rcShares, rcDiscShares, rcTaxShares; RCPTTAX, RCPTDISC).
// gifts.js keeps them private inside its own wrapper and is 230 KB, so they are copied here unchanged; test_garden_money.js
// checks the text of each one against gifts.js on every run, so the two can never drift apart. ──
function num(v){v=String(v==null?"":v).replace(/[^0-9.\-]/g,"");return v===""||isNaN(+v)?null:+v;}
function rcShares(rows,amt,on,base){   // share a cents amount across rows by weight (base cents), leftover cents to the nearest-next
  const T=Math.round((num(amt)||0)*100),out=rows.map(()=>0);if(!T)return out;const sum=base.reduce((a,b,i)=>a+(on[i]?b:0),0);if(!sum)return out;
  const fr=[];let given=0;rows.forEach((r,i)=>{if(!on[i])return;const x=T*base[i]/sum;out[i]=Math.floor(x);given+=out[i];fr.push([x-out[i],i]);});
  fr.sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,T-given).forEach(z=>{out[z[1]]++;});return out.map(c=>c/100);
}
function rcDiscShares(rows,disc){const P=rows.map(r=>Math.round((num(r.p)||0)*100));return rcShares(rows,disc,P.map(p=>p>0),P);}
function rcTaxShares(rows,tax,disc){
  const D=rcDiscShares(rows,disc),T=Math.round((num(tax)||0)*100),P=rows.map((r,i)=>Math.max(0,Math.round((num(r.p)||0)*100)-Math.round(D[i]*100))),out=rows.map(()=>0);if(!T)return out;
  const marked=rows.some(r=>r.taxed===true||r.taxed===false),on=rows.map((r,i)=>P[i]>0&&(marked?r.taxed!==false:true));
  const base=P.reduce((a,p,i)=>a+(on[i]?p:0),0);if(!base)return out;
  const fr=[];let given=0;rows.forEach((r,i)=>{if(!on[i])return;const x=T*P[i]/base;out[i]=Math.floor(x);given+=out[i];fr.push([x-out[i],i]);});
  fr.sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,T-given).forEach(z=>{out[z[1]]++;});   // the leftover cents go to the lines closest to the next cent
  return out.map(c=>c/100);
}
function firstJson(txt){   // the first complete top-level {…} (the grocery reader's rule, GR_RCPTLONG) — null when it never closed
  const t=String(txt==null?"":txt),i=t.indexOf("{");if(i<0)return null;let depth=0,inStr=false,bs=false;
  for(let j=i;j<t.length;j++){const c=t[j];if(inStr){if(bs)bs=false;else if(c==="\\")bs=true;else if(c==='"')inStr=false;continue;}
    if(c==='"')inStr=true;else if(c==="{")depth++;else if(c==="}"){depth--;if(depth===0)return t.slice(i,j+1);}}
  return null;
}

// ── small helpers ──
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function q(s) { return esc("'" + String(s).replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'"); }   // a value inside onclick="…(…)"
function cents(n) { return Math.round((+n || 0) * 100) / 100; }
function usd(n) { n = cents(n); const neg = n < 0; n = Math.abs(n); return (neg ? "−" : "") + "$" + n.toFixed(2).replace(/\.00$/, "").replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
function isIso(v) { v = String(v || "").trim(); return /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v + "T12:00:00Z")) ? v : ""; }
function amtOk(v) { return typeof v === "number" && isFinite(v) && v >= 0 && v <= MAX_AMT && Math.abs(v * 100 - Math.round(v * 100)) < 1e-6; }
function shortDate(iso) { const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]; return isIso(iso) ? M[+iso.slice(5, 7) - 1] + " " + (+iso.slice(8)) : ""; }
function linesOf(r) { const L = r && r.lines; if (Array.isArray(L)) return L.filter(Boolean); if (L && typeof L === "object") return Object.keys(L).sort((a, b) => a - b).map(k => L[k]).filter(Boolean); return []; }   // the database may hand an array back as {0:…,1:…}
function lineNet(l) { return cents((+l.p || 0) - (+l.disc || 0) + (+l.tax || 0)); }
function has(m, id) { return m == null ? true : typeof m === "function" ? !!m(id) : !!m[id]; }   // ctx.spaces / ctx.crops: a map, a check, or not given
function newRid() { return "r-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

// ── checking every value before it is written (garden.js's put() calls putOk) ──
const REC_KEYS = ["store", "iso", "total", "tax", "discount", "lines", "photoCount", "ts"], LINE_KEYS = ["t", "p", "cat", "space", "crop", "tax", "disc"];
function lineOk(l, ctx) {
  if (!l || typeof l !== "object" || Array.isArray(l)) return false;
  if (Object.keys(l).some(k => LINE_KEYS.indexOf(k) < 0)) return false;
  if (typeof l.t !== "string" || !l.t.trim() || l.t.length > 140) return false;
  if (!amtOk(l.p) || !CAT[l.cat]) return false;
  if (l.tax !== undefined && !(amtOk(l.tax) && l.tax > 0)) return false;
  if (l.disc !== undefined && !(amtOk(l.disc) && l.disc > 0 && l.disc <= l.p + 1e-9)) return false;
  if (l.space !== undefined && !(typeof l.space === "string" && SID_RE.test(l.space) && (!ctx || has(ctx.spaces, l.space)))) return false;
  if (l.crop !== undefined && !(typeof l.crop === "string" && CROP_RE.test(l.crop) && (!ctx || has(ctx.crops, l.crop)))) return false;
  return true;
}
function recOk(r, ctx) {
  if (!r || typeof r !== "object" || Array.isArray(r)) return false;
  if (Object.keys(r).some(k => REC_KEYS.indexOf(k) < 0)) return false;
  if (typeof r.store !== "string" || r.store.length > 60 || !isIso(r.iso) || r.iso !== r.iso.trim()) return false;
  for (const k of ["total", "tax", "discount"]) if (r[k] !== undefined && !amtOk(r[k])) return false;
  if (!Number.isInteger(r.photoCount) || r.photoCount < 0 || r.photoCount > RC_MAX) return false;
  if (typeof r.ts !== "number" || !isFinite(r.ts) || r.ts <= 0) return false;
  const L = r.lines; if (!Array.isArray(L) || !L.length || L.length > LINES_MAX || !L.every(l => lineOk(l, ctx))) return false;
  const sh = (k, tot) => { const s = Math.round(L.reduce((a, l) => a + (l[k] || 0), 0) * 100); return tot === undefined ? s === 0 : s === Math.round(tot * 100); };
  if (!sh("tax", r.tax) && L.some(l => l.tax)) return false;   // a line's share of tax / discount comes only from the receipt's own
  if (!sh("disc", r.discount) && L.some(l => l.disc)) return false;
  return true;
}
function budOk(b) {
  if (!b || typeof b !== "object" || Array.isArray(b)) return false;
  if (Object.keys(b).some(k => k !== "total" && k !== "cats")) return false;
  if (b.total !== undefined && !(amtOk(b.total) && b.total > 0)) return false;
  if (b.cats !== undefined) { if (!b.cats || typeof b.cats !== "object" || Array.isArray(b.cats)) return false;
    if (Object.keys(b.cats).some(k => !CAT[k] || k === NOT_COUNTED || !(amtOk(b.cats[k]) && b.cats[k] > 0))) return false; }
  return b.total !== undefined || (b.cats !== undefined && Object.keys(b.cats).length > 0);
}
function photosOk(rid, urls) {
  if (!RID_RE.test(String(rid || ""))) return false;
  if (urls === null) return true;
  return Array.isArray(urls) && urls.length > 0 && urls.length <= RC_MAX && urls.every(u => typeof u === "string" && /^data:(image\/(jpeg|png|webp)|application\/pdf);base64,[A-Za-z0-9+/=]+$/.test(u) && u.length <= RC_PDF_MAX * 1.4);
}
// a = path.split("/"). ctx: {can, isMom, spaces?, crops?} — each a map {id:…} or a check id→bool (garden.js: any space record, put
// away or not, and any crop it knows, so ↩ Undo of an older receipt still goes through). Only garden/money/receipts/<rid> and garden/money/budget/<yyyy>.
function putOk(a, val, ctx) {
  ctx = ctx || {};
  if (!ctx.can || !Array.isArray(a) || a[0] !== "garden" || a[1] !== "money" || a.length !== 4) return false;
  if (a[2] === "receipts") return RID_RE.test(a[3]) && (val === null || recOk(val, ctx));
  if (a[2] === "budget") return !!ctx.isMom && YEAR_RE.test(a[3]) && +a[3] >= 2000 && +a[3] <= 2200 && (val === null || budOk(val));
  return false;
}

// ── the numbers (worked out each time, never stored) ──
function receiptsIn(money, year) {
  const R = (money && money.receipts) || {}, y = String(year);
  return Object.keys(R).filter(id => R[id] && String(R[id].iso || "").slice(0, 4) === y).map(id => Object.assign({ id }, R[id]))
    .sort((a, b) => String(b.iso || "").localeCompare(String(a.iso || "")) || (b.ts || 0) - (a.ts || 0));
}
function budgetOf(money, year) {
  const b = ((money && money.budget) || {})[String(year)] || null; if (!b) return { total: null, cats: {}, set: false };
  const cats = {}; Object.keys(b.cats || {}).forEach(k => { if (CAT[k] && k !== NOT_COUNTED && +b.cats[k] > 0) cats[k] = +b.cats[k]; });
  return { total: +b.total > 0 ? +b.total : null, cats, set: true };
}
function receiptGarden(r) { return cents(linesOf(r).filter(l => l.cat !== NOT_COUNTED).reduce((a, l) => a + lineNet(l), 0)); }
// totals(money, year) → {year, n, spent, left_out, byCat:{k:spent}, budget, catBudget:{k:amt}, fromCats, left (null = no budget), over}
function totals(money, year) {
  const L = receiptsIn(money, year), byCat = {}; let spent = 0, out = 0;
  L.forEach(r => linesOf(r).forEach(l => { const v = lineNet(l); if (l.cat === NOT_COUNTED || !CAT[l.cat]) { out += v; return; } byCat[l.cat] = cents((byCat[l.cat] || 0) + v); spent += v; }));
  const B = budgetOf(money, year), catSum = cents(Object.keys(B.cats).reduce((a, k) => a + B.cats[k], 0));
  const budget = B.total != null ? B.total : (catSum > 0 ? catSum : null);
  spent = cents(spent);
  return { year: +year, n: L.length, spent, leftOut: cents(out), byCat, budget, catBudget: B.cats, catSum, fromCats: B.total == null && catSum > 0,
    left: budget == null ? null : cents(budget - spent), over: budget != null && spent > budget + 0.004 };
}
// the 📊 Overview card: only these numbers leave this file; index.html never reads garden/
function cardNumbers(money, year) { const T = totals(money, year); return { year: T.year, n: T.n, spent: T.spent, budget: T.budget, left: T.left, over: T.over, fromCats: T.fromCats }; }
function cardHTML(N) {
  const row = (l, v, c, big) => '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:2px 0"><span style="color:#6b6560">' + l + '</span><b style="white-space:nowrap;' + (c ? 'color:' + c + ';' : '') + (big ? 'font-size:16px' : '') + '">' + v + '</b></div>';
  const note = t => '<div style="font-size:11.5px;color:#6b7280;margin-top:4px">' + t + '</div>';
  if (!N) return '<div style="color:#6b7280">Loading…</div>';
  let h = '';
  if (!N.n && N.budget == null) h += '<div style="color:#6b6560">No garden receipts yet this year.</div>';
  else {
    h += row('<b>Spent in ' + esc(N.year) + '</b>', usd(N.spent), null, true);
    if (N.budget != null) { h += row('Budget' + (N.fromCats ? ' (the kinds added up)' : ''), usd(N.budget)); h += N.over ? row('Over by', usd(N.spent - N.budget), '#b91c1c') : row('Left', usd(N.left), '#15803d'); }
    else h += note('No garden budget set for ' + esc(N.year) + '.');
    h += note('📐 Worked out from ' + N.n + ' receipt' + (N.n === 1 ? '' : 's') + '.');
  }
  return h + '<div style="margin-top:8px;font-weight:800;color:#4d7c0f">Open garden money →</div>';
}

// ── reading a receipt with the family's Claude key (the gift reader's way; the categories are the only new words) ──
const RC_PROMPT = 'Read this receipt or online order (photos of ONE paper receipt, a screenshot, or a PDF). The items are mostly for a home vegetable garden. Reply with ONLY strict JSON, no prose:\n'
  + '{"store":"store name","date":"YYYY-MM-DD or null","total":number or null,"subtotal":number or null,"discount":number or null,"tax":number or null,"lines":[{"text":"the item as printed","name":"a short plain name for it (a few words)","qty":whole number,"price":number,"taxed":true or false or null,"cat":"one of the kinds below"}]}\n'
  + 'Kinds (cat): ' + CATS.map(c => c.k + ' = ' + c.t.toLowerCase()).join('; ') + '. Use "other" for anything that is not for the garden.\n'
  + 'price = what was paid for that line after any discount printed ON THAT LINE — always the LINE total for all of its items: when it prints "N @ $X", X is the price of ONE, so price = N × X. A crossed-out or "reference" price is never the price. subtotal = the items subtotal printed (null if none). discount = the total of the ORDER-LEVEL discounts printed below the items (coupons, promo codes, savings, rewards) as a POSITIVE number; never a discount already taken off a line, never a gift card or payment; null if none. qty = how many of the item that line is (1 when no count is printed). tax = the sales tax total printed on it (null if none is shown). taxed = whether that line is marked as taxed (stores print a letter such as T, X or A beside taxed lines; false when it is marked not taxed; null when the receipt does not show). '
  + 'Several photos are one receipt from top to bottom and neighbouring photos may overlap: list each line ONCE. Skip tax, subtotal, total, shipping, bag fees, payment and change lines. Never invent lines or prices.';
function blankRow() { return { t: "", p: "", cat: "", guess: false, space: "", crop: "", taxed: null }; }
// Claude's answer → the form; what she already typed wins. One row per printed line (a garden line needs no splitting: it has one kind).
function loadAnswer(f, d) {
  d = d || {};
  if (!String(f.store || "").trim() && d.store) f.store = String(d.store).slice(0, 60);
  if ((!f.iso || f.iso === f.started) && isIso(d.date)) f.iso = isIso(d.date);
  if (num(f.total) == null && num(d.total) != null && num(d.total) >= 0) f.total = String(num(d.total));
  if (num(f.tax) == null && num(d.tax) != null && num(d.tax) > 0) f.tax = String(num(d.tax));
  if (num(f.discount) == null && num(d.discount) != null && num(d.discount) > 0) f.discount = String(num(d.discount));
  const L0 = (Array.isArray(d.lines) ? d.lines : []).filter(l => l && (l.name || l.text)), sub = num(d.subtotal);
  const qOf = l => Math.max(1, Math.min(99, Math.round(+l.qty) || 1)), s1 = L0.reduce((a, l) => a + (num(l.price) || 0), 0), s2 = L0.reduce((a, l) => a + (num(l.price) || 0) * qOf(l), 0);
  const each = sub != null && Math.abs(s1 - sub) > 0.015 && Math.abs(s2 - sub) <= 0.02;   // RCPTDISC's rule: "3 @ $4.99" read as the line → each × 3
  const keep = (f.rows || []).filter(r => String(r.t || "").trim() || num(r.p) != null);
  f.rows = keep.concat(L0.slice(0, LINES_MAX - keep.length).map(l => {
    const q0 = qOf(l), p = num(l.price), r = blankRow();
    r.t = (String(l.name || l.text).trim() + (q0 > 1 ? " ×" + q0 : "")).slice(0, 140);
    r.p = p == null || p < 0 ? "" : String(cents(each ? p * q0 : p));
    if (CAT[l.cat]) { r.cat = l.cat; r.guess = true; }
    r.taxed = l.taxed === true || l.taxed === false ? l.taxed : null;
    return r;
  }));
  if (!f.rows.length) f.rows = [blankRow()];
  f.read = true;
}
function dataParts(url) { const m = /^data:([^;,]+);base64,(.*)$/.exec(String(url || "")); return m ? { type: m[1], b64: m[2] } : null; }
function requestBody(files) {   // the photos (or PDF) and the prompt — nothing else of hers goes in the request
  const imgs = files.filter(x => !x.pdf), pdfs = files.filter(x => x.pdf), content = [];
  imgs.forEach((x, i) => { const d = dataParts(x.url); if (!d) return; if (imgs.length > 1) content.push({ type: "text", text: "Photo " + (i + 1) + " of " + imgs.length + (i === 0 ? " (top of the receipt)" : i === imgs.length - 1 ? " (bottom)" : "") });
    content.push({ type: "image", source: { type: "base64", media_type: d.type, data: d.b64 } }); });
  pdfs.forEach((x, i) => { const d = dataParts(x.url); if (!d) return; content.push({ type: "text", text: "PDF" + (pdfs.length > 1 ? " " + (i + 1) + " of " + pdfs.length : "") }); content.push({ type: "document", source: { type: "base64", media_type: "application/pdf", data: d.b64 } }); });
  content.push({ type: "text", text: RC_PROMPT });
  return { model: "claude-sonnet-5", max_tokens: 8000, messages: [{ role: "user", content }] };   // the gift reader's model
}
// read(f, key, fetchFn) → resolves with the message to show; fills f from the answer. fetchFn is injected in tests.
async function read(f, key, fetchFn) {
  if (!key) { let w = "Admin ▸ Settings ▸ ✨ AI key"; try { if (typeof hhKeyWhere === "function") w = hhKeyWhere(); } catch (e) {} return "Reading needs the family Claude key (" + w + "). You can still type it in below."; }
  if (!f.files.length) return "Add a photo or a PDF first.";
  const resp = await fetchFn("https://api.anthropic.com/v1/messages", { method: "POST",
    headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
    body: JSON.stringify(requestBody(f.files)) });
  if (!resp.ok) { const t = await resp.text(); throw new Error("Claude " + resp.status + " — " + String(t).slice(0, 120)); }
  const data = await resp.json();
  if (data.stop_reason === "max_tokens") throw new Error("That receipt came back incomplete — try again, or fewer photos at a time.");
  const txt = (data.content || []).filter(b => b && b.type === "text").map(b => b.text).join(""), js = firstJson(txt);
  if (js == null) throw new Error("Claude didn't send back a receipt — try a clearer photo.");
  let d; try { d = JSON.parse(js); } catch (pe) { throw new Error("Claude's answer didn't come out readable — try again."); }
  loadAnswer(f, d);
  const n = f.rows.filter(r => String(r.t || "").trim()).length;
  return n ? "✓ Read " + n + " line" + (n === 1 ? "" : "s") + " — check each one and its kind, then Save." : "Claude found no lines — type them in below.";
}

// ── the form → one record (nothing here writes) ──
// fromForm(f, {now, ctx}) → {rec, err}. The kept photos' count comes from f (photoCount of the old record, or the new files if kept).
function fromForm(f, o) {
  o = o || {};
  const rows = (f.rows || []).filter(r => String(r.t || "").trim() || num(r.p) != null);
  if (!rows.length) return { err: "Add at least one line: what it was, its price and its kind." };
  if (rows.length > LINES_MAX) return { err: "That's more than " + LINES_MAX + " lines — split it into two receipts." };
  for (const r of rows) {
    if (!String(r.t || "").trim()) return { err: "Each line needs a name." };
    const p = num(r.p); if (p == null || !amtOk(cents(p)) || p < 0) return { err: "Each line needs its price (" + String(r.t).trim().slice(0, 30) + ")." };
    if (!CAT[r.cat]) return { err: "Pick what kind each line is (" + String(r.t).trim().slice(0, 30) + ")." };
  }
  const iso = isIso(f.iso); if (!iso) return { err: "Pick the date on the receipt." };
  const tax = num(f.tax), disc = num(f.discount), total = num(f.total);
  for (const [v, w] of [[tax, "tax"], [disc, "discount"], [total, "total"]]) if (v != null && !(v >= 0 && amtOk(cents(v)))) return { err: "The " + w + " doesn't look like an amount." };
  if (disc && Math.round(disc * 100) > Math.round(rows.reduce((a, r) => a + num(r.p), 0) * 100)) return { err: "The order discount is more than the lines add up to." };
  const D = rcDiscShares(rows, disc), X = rcTaxShares(rows, tax, disc), lines = [];
  rows.forEach((r, i) => { const l = { t: String(r.t).trim().slice(0, 140), p: cents(num(r.p)), cat: r.cat };
    if (r.space && SID_RE.test(r.space)) l.space = r.space; if (r.crop && CROP_RE.test(r.crop)) l.crop = r.crop;
    if (D[i]) l.disc = D[i]; if (X[i]) l.tax = X[i]; lines.push(l); });
  const rec = { store: String(f.store || "").trim().slice(0, 60), iso, lines, photoCount: Math.max(0, Math.min(RC_MAX, +f.photoCount || 0)), ts: o.now || Date.now() };
  if (total != null) rec.total = cents(total);
  if (tax) rec.tax = cents(tax);
  if (disc) rec.discount = cents(disc);
  if (!recOk(rec, o.ctx)) return { err: "Something on this receipt doesn't look right — check the space and crop on each line." };
  return { rec };
}
function budFromForm(b) {   // {total:"", cats:{k:""}} → {val} (null = clear) or {err}
  const out = {}, t = num(b.total);
  if (String(b.total || "").trim() !== "") { if (t == null || t < 0 || !amtOk(cents(t))) return { err: "The total doesn't look like an amount." }; if (t > 0) out.total = cents(t); }
  const cats = {};
  for (const c of CATS) { if (c.k === NOT_COUNTED) continue; const raw = String((b.cats || {})[c.k] || "").trim(); if (!raw) continue; const v = num(raw);
    if (v == null || v < 0 || !amtOk(cents(v))) return { err: c.t + " doesn't look like an amount." }; if (v > 0) cats[c.k] = cents(v); }
  if (Object.keys(cats).length) out.cats = cats;
  return { val: Object.keys(out).length ? out : null };
}

// ═══════════════ the screen (only inside the browser; garden.js binds the page) ═══════════════
let page = null;
let ui = { year: null, form: null, bud: null, open: null, msg: "", undo: null, photos: {} };
function call(k, d) { try { return page && typeof page[k] === "function" ? page[k]() : d; } catch (e) { return d; } }
function can() { return !!call("can", false); }
function isMom() { return !!call("isMom", false); }
function today() { const t = call("today", ""); return isIso(t) || new Date().toISOString().slice(0, 10); }
function year() { return ui.year || +today().slice(0, 4); }
function moneyData() { const m = call("money", null); return m && typeof m === "object" ? m : { receipts: {}, budget: {} }; }
function listOf(k) { const L = call(k, []); return Array.isArray(L) ? L.filter(x => x && x.id) : []; }
function ctxNow(old) {   // what a line may be tagged with: the page's spaces and crops, plus whatever the receipt being changed already had
  const sp = {}, cr = {}; listOf("spaces").forEach(s => { sp[s.id] = 1; }); listOf("crops").forEach(c => { cr[c.id] = 1; });
  linesOf(old).forEach(l => { if (l.space) sp[l.space] = 1; if (l.crop) cr[l.crop] = 1; });
  return { can: can(), isMom: isMom(), spaces: sp, crops: cr };
}
function withOld(L, id, label) { return id && !L.some(x => x.id === id) ? L.concat([{ id, name: label }]) : L; }   // an old tag stays choosable
function redraw() { try { if (page && page.redraw) page.redraw(); } catch (e) {} }
function put(path, val) { try { return !!(page && page.put && page.put(path, val)); } catch (e) { return false; } }
function putPhoto(rid, urls) { try { return !!(page && page.putPhoto && page.putPhoto(rid, urls)); } catch (e) { return false; } }
function key() { return String(call("key", "") || ""); }
function fetchFn() { return (page && page.fetch) || (typeof fetch === "function" ? fetch.bind(typeof window !== "undefined" ? window : null) : null); }

function catLabel(k) { const c = CAT[k]; return c ? c.em + " " + c.t : "—"; }
function nameOf(list, id) { const x = listOf(list).find(s => s.id === id); return x ? ((x.emoji ? x.emoji + " " : "") + x.name) : ""; }

function summaryHTML(T) {
  let h = '<div class="gdm-card"><div class="gdm-big"><span>Spent in ' + T.year + '</span><b>' + usd(T.spent) + '</b></div>';
  if (T.budget != null) {
    const pct = T.budget > 0 ? Math.min(100, Math.round(T.spent / T.budget * 100)) : 100;
    h += '<div class="gdm-bar"><i style="width:' + pct + '%" class="' + (T.over ? 'over' : '') + '"></i></div>';
    h += '<div class="gdm-sub">' + (T.over ? '<b class="gdm-red">Over by ' + usd(T.spent - T.budget) + '</b>' : '<b class="gdm-green">' + usd(T.left) + ' left</b>') + ' of a ' + usd(T.budget) + ' budget' + (T.fromCats ? ' (the kinds added up)' : '') + '</div>';
  } else h += '<div class="gdm-sub">No budget for ' + T.year + ' yet.</div>';
  const ks = CATS.filter(c => c.k !== NOT_COUNTED && (T.byCat[c.k] || T.catBudget[c.k]));
  if (ks.length) {
    h += '<div class="gdm-cats">' + ks.map(c => { const s = T.byCat[c.k] || 0, b = T.catBudget[c.k];
      return '<div class="gdm-crow"><span>' + c.em + ' ' + esc(c.t) + '</span><b class="' + (b && s > b ? 'gdm-red' : '') + '">' + usd(s) + (b ? ' <small>of ' + usd(b) + '</small>' : '') + '</b></div>'; }).join("") + '</div>';
  }
  if (T.leftOut) h += '<div class="gdm-sub">' + usd(T.leftOut) + ' on lines marked "Other / not garden" is not counted.</div>';
  h += '<div class="gdm-sub">📐 Worked out from ' + T.n + ' receipt' + (T.n === 1 ? '' : 's') + ' — nothing here is a guess.</div>';
  return h + '</div>';
}
function receiptPhotos(r) {
  const P = ui.photos[r.id]; if (!r.photoCount) return '<div class="gdm-sub">No photo kept.</div>';
  if (P === "loading" || !P) return '<div class="gdm-sub">Loading ' + r.photoCount + ' photo' + (r.photoCount === 1 ? '' : 's') + '…</div>';
  if (P === "err" || !P.length) return '<div class="gdm-sub">The photos couldn\'t load right now.</div>';
  return '<div class="gdm-photos">' + P.map((u, i) => /^data:application\/pdf/.test(u) ? '<button class="gdm-btn sm" onclick="gdmPdf(' + q(r.id) + ',' + i + ')">📄 Open the PDF</button>' : '<img alt="Receipt photo" src="' + esc(u) + '">').join("") + '</div>';
}
function receiptHTML(r) {
  const on = ui.open === r.id, L = linesOf(r), g = receiptGarden(r);
  let h = '<div class="gdm-card"><button class="gdm-row" onclick="gdmOpen(' + q(r.id) + ')"><span class="gdm-em">🧾</span><span class="gdm-rn">' + esc(r.store || "Receipt") +
    '<small>' + esc(shortDate(r.iso)) + ' · ' + L.length + ' line' + (L.length === 1 ? '' : 's') + (r.photoCount ? ' · 📎' : '') + '</small></span><span class="gdm-amt">' + usd(g) +
    (r.total != null && Math.abs(r.total - g) > 0.004 ? '<small>of ' + usd(r.total) + '</small>' : '') + '</span></button>';
  if (on) {
    h += '<div class="gdm-bd">' + receiptPhotos(r) + L.map((l, i) => {
      const tags = [catLabel(l.cat), l.space ? "📍 " + (nameOf("spaces", l.space) || "a space that's gone") : "", l.crop ? (nameOf("crops", l.crop) || "a crop") : ""].filter(Boolean).join(" · ");
      const toS = l.cat === "seeds" && can() && page && typeof page.toSeeds === "function" ? '<button class="gdm-btn sm gdm-tos" onclick="gdmToSeeds(' + q(r.id) + ',' + i + ')">→ 🫘 Add to my seeds</button>' : '';   // PLAN §4.10: a seed line can become a packet
      return '<div class="gdm-line' + (l.cat === NOT_COUNTED ? ' out' : '') + '"><span class="gdm-lt">' + esc(l.t) + '<small>' + esc(tags) + '</small>' + toS + '</span><span class="gdm-amt">' + usd(lineNet(l)) +
        (l.disc || l.tax ? '<small>' + usd(l.p) + (l.disc ? ' − ' + usd(l.disc) + ' off' : '') + (l.tax ? ' + ' + usd(l.tax) + ' tax' : '') + '</small>' : '') + '</span></div>'; }).join("");
    if (r.tax || r.discount) h += '<div class="gdm-sub">' + (r.discount ? 'Order discount ' + usd(r.discount) + ' and ' : '') + (r.tax ? 'tax ' + usd(r.tax) + ' ' : '') + 'shared across the lines by price, to the cent.</div>';
    if (can()) h += '<div class="gdm-acts"><button class="gdm-btn sm" onclick="gdmEdit(' + q(r.id) + ')">✏️ Change</button><button class="gdm-btn sm" onclick="gdmRemove(' + q(r.id) + ')">🗑 Remove</button></div>';
    h += '</div>';
  }
  return h + '</div>';
}
function opt(v, label, cur) { return '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(label) + '</option>'; }
function inp(k, label, ph, type) {
  const f = ui.form, v = f[k] == null ? "" : f[k];
  return '<label class="gdm-f"><span>' + label + '</span><input class="gdm-in" ' + (type === "date" ? 'type="date"' : type === "money" ? 'inputmode="decimal"' : 'type="text"') + ' value="' + esc(v) + '" placeholder="' + esc(ph || "") + '" oninput="gdmSet(' + q(k) + ',this.value)"' + (type === "money" ? ' onchange="gdmRedraw()"' : '') + '></label>';
}
function formHTML() {
  const f = ui.form, k = key();
  let h = '<div class="gdm-card gdm-form"><div class="gdm-h">' + (f.rid ? '✏️ Change this receipt' : f.hand ? '✍️ Type in a receipt' : '📸 Add a receipt') + '</div>';
  if (!f.hand && !f.had) {
    h += '<div class="gdm-f gdm-wide"><span>Photos of the receipt, or a PDF or screenshot of an online order (' + f.files.length + ' of ' + RC_MAX + ')</span><div class="gdm-thumbs">' +
      f.files.map((x, i) => '<div class="gdm-th">' + (x.pdf ? '<div class="gdm-pdf">📄 PDF</div>' : '<img alt="" src="' + esc(x.url) + '">') + '<button aria-label="Take this photo off" onclick="gdmDrop(' + i + ')">✕</button></div>').join("") +
      (f.files.length < RC_MAX ? '<label class="gdm-add"><input type="file" accept="image/*,application/pdf,.pdf" multiple onchange="gdmPick(this)" style="display:none">' + (f.adding ? '⏳' : '＋ 📸') + '</label>' : '') + '</div></div>';
    h += k ? '<div class="gdm-f gdm-wide"><button class="gdm-btn main"' + (f.busy || !f.files.length ? ' disabled' : '') + ' onclick="gdmRead()">' + (f.busy ? '⏳ Reading…' : '✨ Read it') + '</button></div>'
      : call("dry", false) ? '<div class="gdm-sub gdm-wide gdm-warn">Trying it out (dry run): nothing is read or saved here — type the lines in below to see how it works.</div>'
      : '<div class="gdm-sub gdm-wide gdm-warn">No Claude key on this device, so it can\'t read the receipt — type the lines in below.</div>';
    if (f.files.length) h += '<label class="gdm-tick gdm-wide"><input type="checkbox"' + (f.keep ? ' checked' : '') + ' onchange="gdmKeep(this.checked)"> Keep the photos with this receipt (handy for returns)</label>';
  } else if (f.had) {
    h += '<div class="gdm-sub gdm-wide">📎 ' + f.had + ' photo' + (f.had === 1 ? '' : 's') + (f.forget ? ' will be forgotten when you save. <button class="gdm-btn sm" onclick="gdmForget(false)">Keep them</button>' : ' kept with this receipt. <button class="gdm-btn sm" onclick="gdmForget(true)">Forget the photos</button>') + '</div>';
  }
  if (f.msg) h += '<div class="gdm-sub gdm-wide ' + (/^✓/.test(f.msg) ? 'gdm-green' : 'gdm-warn') + '"><b>' + esc(f.msg) + '</b></div>';
  h += inp("store", "Store", "e.g. a garden shop") + inp("iso", "Date", "", "date") + inp("total", "Total $", "", "money") + inp("tax", "Tax $", "", "money") + inp("discount", "Order discount $", "", "money");
  const rows = f.rows, D = rcDiscShares(rows, f.discount), X = rcTaxShares(rows, f.tax, f.discount), anyT = num(f.tax) > 0, anyD = num(f.discount) > 0;
  const it = rows.reduce((a, r) => a + (num(r.p) || 0), 0);
  if (rows.some(r => num(r.p) != null)) { const calc = cents(it - (num(f.discount) || 0) + (num(f.tax) || 0)), tot = num(f.total), okSum = tot == null || Math.abs(calc - tot) <= 0.02;
    h += '<div class="gdm-sub gdm-wide ' + (okSum ? 'gdm-green' : 'gdm-warn') + '"><b>' + (okSum ? '✓ ' : '⚠ ') + 'Items ' + usd(it) + (anyD ? ' − ' + usd(num(f.discount)) + ' off' : '') + (anyT ? ' + ' + usd(num(f.tax)) + ' tax' : '') + ' = ' + usd(calc) +
      (tot != null ? (okSum ? ' — matches the receipt' : ' — the receipt says ' + usd(tot) + '. Check the prices, the discount and the tax before you save.') : '') + '</b></div>'; }
  h += '<div class="gdm-sub gdm-wide">Check every line: its price and what kind it is. A space or a crop is up to you.</div>';
  const S = listOf("spaces"), C = listOf("crops");
  rows.forEach((r, i) => {
    h += '<div class="gdm-lrow' + (r.cat === NOT_COUNTED ? ' out' : '') + '"><div class="gdm-l1"><input class="gdm-in" aria-label="What it was" value="' + esc(r.t) + '" placeholder="What was it?" oninput="gdmRow(' + i + ',\'t\',this.value)">' +
      '<input class="gdm-in gdm-p" aria-label="Price" inputmode="decimal" value="' + esc(r.p) + '" placeholder="$" oninput="gdmRow(' + i + ',\'p\',this.value)" onchange="gdmRedraw()"><button class="gdm-btn sm" aria-label="Take this line off" onclick="gdmRowDel(' + i + ')">✕</button></div>';
    const pn = num(r.p);
    if (pn != null && (anyT || anyD)) h += '<div class="gdm-net">' + usd(pn) + (D[i] ? ' <span class="gdm-green">− ' + usd(D[i]) + ' off</span>' : '') + (anyT ? ' <button class="gdm-chip" onclick="gdmTaxed(' + i + ')">' + (X[i] ? '+ ' + usd(X[i]) + ' tax' : 'no tax') + '</button>' : '') + ' <b>= ' + usd(cents(pn - (D[i] || 0) + (X[i] || 0))) + '</b></div>';
    h += '<div class="gdm-l2"><select class="gdm-sel gdm-cat" aria-label="What kind" onchange="gdmRow(' + i + ',\'cat\',this.value,1)">' + (r.cat ? '' : opt("", "What kind is it?", "")) + CATS.map(c => opt(c.k, c.em + " " + c.t, r.cat)).join("") + '</select>' + (r.guess ? '<span class="gdm-guess" title="Claude\'s guess">✨ guess</span>' : '');
    const S1 = withOld(S, r.space, "a space that's put away"), C1 = withOld(C, r.crop, "a crop no longer on your list");
    if (S1.length) h += '<select class="gdm-sel" aria-label="Which space" onchange="gdmRow(' + i + ',\'space\',this.value,1)">' + opt("", "📍 No space", r.space) + S1.map(s => opt(s.id, "📍 " + s.name, r.space)).join("") + '</select>';
    if (C1.length) h += '<select class="gdm-sel" aria-label="Which crop" onchange="gdmRow(' + i + ',\'crop\',this.value,1)">' + opt("", "🌱 No crop", r.crop) + C1.map(c => opt(c.id, (c.emoji ? c.emoji + " " : "") + c.name, r.crop)).join("") + '</select>';
    h += '</div></div>';
  });
  h += '<div class="gdm-f gdm-wide"><button class="gdm-btn" onclick="gdmRowAdd()">＋ Another line</button></div>';
  h += '<div class="gdm-sub gdm-wide">Bought with the ESA grant? Keep it in 💰 ESA & purchases — it isn\'t counted here.</div>';
  h += '<div class="gdm-acts gdm-wide"><button class="gdm-btn main"' + (f.busy || f.adding ? ' disabled' : '') + ' onclick="gdmSave()">Save</button><button class="gdm-btn" onclick="gdmCancel()">Cancel</button></div>';
  return h + '</div>';
}
function budgetHTML() {
  const b = ui.bud, y = year();
  let h = '<div class="gdm-card gdm-form"><div class="gdm-h">💰 Garden budget for ' + y + '</div><div class="gdm-sub gdm-wide">All optional: a total for the year, and if you like an amount for any kind. Leave a box empty for no budget on it.</div>';
  if (b.msg) h += '<div class="gdm-sub gdm-wide gdm-warn"><b>' + esc(b.msg) + '</b></div>';
  h += '<label class="gdm-f gdm-wide"><span>Total for ' + y + ' $</span><input class="gdm-in" inputmode="decimal" value="' + esc(b.total) + '" oninput="gdmBudSet(\'total\',this.value)"></label>';
  CATS.forEach(c => { if (c.k === NOT_COUNTED) return; h += '<label class="gdm-f"><span>' + c.em + ' ' + esc(c.t) + ' $</span><input class="gdm-in" inputmode="decimal" value="' + esc(b.cats[c.k] || "") + '" oninput="gdmBudSet(' + q(c.k) + ',this.value)"></label>'; });
  return h + '<div class="gdm-acts gdm-wide"><button class="gdm-btn main" onclick="gdmBudSave()">Save</button><button class="gdm-btn" onclick="gdmBudNo()">Cancel</button></div></div>';
}
// the whole 💰 Money section (garden.js puts it under its tabs). A kid's device never gets here: garden.js shows "🔒 Mom and Dad only".
function sectionHTML() {
  style();
  if (!can()) return '<div class="gdm-sub">🔒 Mom and Dad only.</div>';
  let h = '';
  if (ui.undo) h += '<div class="gdm-undo">' + esc(ui.undo.text) + ' <button class="gdm-btn sm" onclick="gdmUndo()">↩ Undo</button></div>';
  if (ui.msg) h += '<div class="gdm-msg">' + esc(ui.msg) + '</div>';
  if (ui.form) return h + formHTML();
  if (ui.bud) return h + budgetHTML();
  const y = year(), M = moneyData(), T = totals(M, y), L = receiptsIn(M, y);
  h += '<div class="gdm-yr"><button class="gdm-btn sm" aria-label="The year before" onclick="gdmYear(-1)">‹</button><b>' + y + '</b><button class="gdm-btn sm" aria-label="The year after" onclick="gdmYear(1)"' + (y >= +today().slice(0, 4) ? ' disabled' : '') + '>›</button></div>';
  h += summaryHTML(T);
  h += '<div class="gdm-acts"><button class="gdm-btn main" onclick="gdmNew(false)">📸 Add a receipt</button><button class="gdm-btn" onclick="gdmNew(true)">✍️ Type one in</button>' + (isMom() ? '<button class="gdm-btn" onclick="gdmBudget()">💰 ' + (budgetOf(M, y).set ? 'Change the budget' : 'Set the budget') + '</button>' : '') + '</div>';
  if (!L.length) h += '<div class="gdm-empty">No garden receipts for ' + y + ' yet. Snap one and Claude reads the lines, or type one in.</div>';
  else h += '<div class="gdm-h3">🧾 Receipts in ' + y + '</div>' + L.map(receiptHTML).join("");
  return h;
}

// ── the buttons (window.gdm…). Each checks Mom or Dad first; every write goes through the page's one door ──
function F() { return ui.form; }
function newForm(hand) { const t = today(); return { rid: null, hand: !!hand, files: [], keep: false, had: 0, forget: false, store: "", iso: t, started: t, total: "", tax: "", discount: "", rows: hand ? [blankRow()] : [], read: false, busy: false, adding: false, msg: "" }; }
function gdmNew(hand) { if (!can()) return; ui.form = newForm(hand); ui.bud = null; ui.msg = ""; redraw(); }
function gdmCancel() { ui.form = null; ui.msg = ""; redraw(); }
function gdmSet(k, v) { const f = F(); if (f && ["store", "iso", "total", "tax", "discount"].indexOf(k) >= 0) f[k] = String(v == null ? "" : v); }
function gdmRow(i, k, v, draw) { const f = F(), r = f && f.rows[i]; if (!r || ["t", "p", "cat", "space", "crop"].indexOf(k) < 0) return; r[k] = String(v == null ? "" : v); if (k === "cat") r.guess = false; if (draw) redraw(); }
function gdmRowAdd() { const f = F(); if (!f || f.rows.length >= LINES_MAX) return; f.rows.push(blankRow()); redraw(); }
function gdmRowDel(i) { const f = F(); if (!f) return; f.rows.splice(i, 1); redraw(); }
function gdmTaxed(i) { const f = F(), r = f && f.rows[i]; if (!r) return; r.taxed = r.taxed === false ? true : false; redraw(); }
function gdmRedraw() { if (F()) redraw(); }
function gdmKeep(on) { const f = F(); if (f) f.keep = !!on; }
function gdmDrop(i) { const f = F(); if (!f) return; f.files.splice(i, 1); redraw(); }
function gdmForget(on) { const f = F(); if (!f || !f.rid) return; if (on && !Array.isArray(ui.photos[f.rid])) { loadPhotos(f.rid); f.msg = "Getting the photos first, so ↩ Undo can put them back — tap Forget again in a moment."; redraw(); return; } f.forget = !!on; f.msg = ""; redraw(); }
function shrinkTo(file, max, qq) { return new Promise((res, rej) => { const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => { try { const r = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", qq)); } catch (e) { rej(e); } };
  img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("Couldn't read a photo.")); }; img.src = url; }); }
async function shrink(file) { let out = await shrinkTo(file, 1600, 0.78); if (out.length > 420000) out = await shrinkTo(file, 1280, 0.65); return out; }   // the gift reader's sizes
function readUrl(file) { return new Promise((res, rej) => { const rd = new FileReader(); rd.onload = () => res(String(rd.result || "")); rd.onerror = () => rej(new Error("Couldn't open that file.")); rd.readAsDataURL(file); }); }
async function gdmPick(input) {
  const f = F(); if (!f || !can()) return; const files = [].slice.call((input && input.files) || []); try { input.value = ""; } catch (e) {}
  const room = RC_MAX - f.files.length; f.msg = files.length > room ? "Only " + RC_MAX + " fit on one receipt — the first " + Math.max(0, room) + " were added." : ""; f.adding = true; redraw();
  for (const x of files.slice(0, Math.max(0, room))) {
    try { if (/pdf/i.test(x.type || "") || /\.pdf$/i.test(x.name || "")) { if (x.size > RC_PDF_MAX) { f.msg = "That PDF is too big to keep (over 4 MB) — a screenshot of the order page works too."; continue; } f.files.push({ url: await readUrl(x), pdf: true }); }
      else f.files.push({ url: await shrink(x), pdf: false }); } catch (e) { f.msg = "One file couldn't be read — try a different one."; }
  }
  f.adding = false; if (ui.form === f) redraw();
}
async function gdmRead() {
  const f = F(); if (!f || !can() || f.busy || call("dry", false)) return;   // a dry run never calls the reader
  const fn = fetchFn(); if (!fn) { f.msg = "Reading isn't available on this device — type it in below."; redraw(); return; }
  f.busy = true; f.msg = ""; redraw();
  try { f.msg = await read(f, key(), fn); } catch (e) { f.msg = String((e && e.message) || e); }
  f.busy = false; if (ui.form === f) redraw();
}
function gdmSave() {
  const f = F(); if (!f || !can()) return;
  if (f.busy || f.adding) { f.msg = "Still reading — one moment."; redraw(); return; }
  const M = moneyData(), old = f.rid ? ((M.receipts || {})[f.rid] || null) : null;
  if (f.rid && !old) { ui.form = null; ui.msg = "That receipt was removed on another device."; redraw(); return; }
  const keepNew = !f.had && f.keep && f.files.length > 0;
  f.photoCount = f.had ? (f.forget ? 0 : f.had) : (keepNew ? f.files.length : 0);
  const R = fromForm(f, { now: Date.now(), ctx: ctxNow(old) }); if (R.err) { f.msg = R.err; redraw(); return; }
  const rid = f.rid || newRid(), path = "garden/money/receipts/" + rid, urls = keepNew ? f.files.map(x => x.url) : null;
  if (urls && !photosOk(rid, urls)) { f.msg = "Those photos are too big to keep — untick Keep, or use fewer."; redraw(); return; }
  if (!put(path, R.rec)) { f.msg = "Couldn't save that — only Mom or Dad can, and every line needs its kind."; redraw(); return; }
  const undo = { text: old ? "✏️ Changed " + (R.rec.store || "the receipt") : "🧾 Saved " + (R.rec.store || "a receipt") + " · " + usd(receiptGarden(R.rec)), writes: [{ path, val: old ? JSON.parse(JSON.stringify(old)) : null }] };
  if (urls) { putPhoto(rid, urls); ui.photos[rid] = urls; undo.photo = { rid, urls: null }; }
  if (f.had && f.forget) { const was = ui.photos[rid]; putPhoto(rid, null); delete ui.photos[rid]; undo.photo = { rid, urls: Array.isArray(was) ? was : null }; }
  ui.undo = undo; ui.form = null; ui.open = rid; ui.year = +R.rec.iso.slice(0, 4); ui.msg = ""; redraw();
}
function loadPhotos(rid) {
  if (ui.photos[rid] && ui.photos[rid] !== "err") return;
  ui.photos[rid] = "loading";
  let p = null; try { p = page && page.readPhotos ? page.readPhotos(rid) : null; } catch (e) { p = null; }
  if (!p || typeof p.then !== "function") { ui.photos[rid] = "err"; return; }
  p.then(v => { ui.photos[rid] = [].concat(v || []).filter(u => typeof u === "string"); redraw(); }).catch(() => { ui.photos[rid] = "err"; redraw(); });
}
function gdmOpen(rid) { const r = (moneyData().receipts || {})[rid]; ui.open = ui.open === rid ? null : rid; if (ui.open && r && r.photoCount) loadPhotos(rid); redraw(); }
function gdmEdit(rid) {
  if (!can()) return; const r = (moneyData().receipts || {})[rid]; if (!r) return;
  const f = newForm(true); f.rid = rid; f.hand = !r.photoCount; f.had = +r.photoCount || 0; f.store = r.store || ""; f.iso = r.iso || f.iso;
  f.total = r.total != null ? String(r.total) : ""; f.tax = r.tax ? String(r.tax) : ""; f.discount = r.discount ? String(r.discount) : "";
  f.rows = linesOf(r).map(l => Object.assign(blankRow(), { t: l.t || "", p: l.p != null ? String(l.p) : "", cat: CAT[l.cat] ? l.cat : "", space: l.space || "", crop: l.crop || "", taxed: l.tax ? true : (r.tax ? false : null) }));
  if (!f.rows.length) f.rows = [blankRow()];
  ui.form = f; ui.msg = ""; redraw();
}
function gdmRemove(rid) {
  if (!can()) return; const r = (moneyData().receipts || {})[rid]; if (!r) return;
  if (r.photoCount && !Array.isArray(ui.photos[rid])) {
    if (ui.photos[rid] === "err") { ui.photos[rid] = null; }
    loadPhotos(rid); ui.msg = ui.photos[rid] === "err" ? "The photos couldn't load, so this receipt stays for now — try again later." : "Getting the photos first, so ↩ Undo can put them back — tap 🗑 Remove again in a moment."; redraw(); return;
  }
  const path = "garden/money/receipts/" + rid, keep = JSON.parse(JSON.stringify(r)), urls = Array.isArray(ui.photos[rid]) ? ui.photos[rid].slice() : null;
  if (!put(path, null)) return;
  if (r.photoCount) { putPhoto(rid, null); delete ui.photos[rid]; }
  ui.undo = { text: "🗑 Removed " + (r.store || "a receipt"), writes: [{ path, val: keep }], photo: r.photoCount && urls && urls.length ? { rid, urls } : null };
  ui.open = null; ui.msg = ""; redraw();
}
function gdmUndo() {
  const U = ui.undo; ui.undo = null; if (!U || !can()) { redraw(); return; }
  U.writes.forEach(w => put(w.path, w.val));
  if (U.photo) { putPhoto(U.photo.rid, U.photo.urls); if (U.photo.urls) ui.photos[U.photo.rid] = U.photo.urls; else delete ui.photos[U.photo.rid]; }
  ui.msg = ""; redraw();
}
function gdmPdf(rid, i) { const u = (ui.photos[rid] || [])[i]; if (!u) return; try { fetch(u).then(r => r.blob()).then(b => { window.open(URL.createObjectURL(b), "_blank"); }); } catch (e) {} }
function gdmToSeeds(rid, i) { const r = (moneyData().receipts || {})[rid], l = r && linesOf(r)[i]; if (!can() || !l || l.cat !== "seeds" || !page || typeof page.toSeeds !== "function") return; try { page.toSeeds({ text: l.t, store: r.store || "" }); } catch (e) {} }   // the line → 🫘 Seeds' check screen (garden.js); nothing written here
function gdmYear(d) { const y = year() + (d > 0 ? 1 : -1); if (y > +today().slice(0, 4) || y < 2000) return; ui.year = y; ui.open = null; redraw(); }
function gdmBudget() { if (!isMom()) return; const B = budgetOf(moneyData(), year()), cats = {}; Object.keys(B.cats).forEach(k => { cats[k] = String(B.cats[k]); }); ui.bud = { total: B.total != null ? String(B.total) : "", cats, msg: "" }; ui.form = null; ui.msg = ""; redraw(); }
function gdmBudSet(k, v) { const b = ui.bud; if (!b) return; v = String(v == null ? "" : v); if (k === "total") b.total = v; else if (CAT[k] && k !== NOT_COUNTED) b.cats[k] = v; }
function gdmBudNo() { ui.bud = null; redraw(); }
function gdmBudSave() {
  const b = ui.bud; if (!b || !isMom()) return;
  const R = budFromForm(b); if (R.err) { b.msg = R.err; redraw(); return; }
  const y = year(), path = "garden/money/budget/" + y, old = ((moneyData().budget || {})[String(y)]) || null;
  if (!put(path, R.val)) { b.msg = "Couldn't save the budget — only Mom can set it."; redraw(); return; }
  ui.undo = { text: R.val ? "💰 Budget for " + y + " saved" : "💰 Budget for " + y + " cleared", writes: [{ path, val: old ? JSON.parse(JSON.stringify(old)) : null }] };
  ui.bud = null; redraw();
}

const CSS = `
.gdm-card{background:#fff;border:1.5px solid #e2e8f0;border-radius:12px;margin:8px 0;overflow:hidden}
.gdm-big{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:12px 14px 4px;font-weight:800;color:#334155}.gdm-big b{font-size:22px;color:#0f172a}
.gdm-bar{height:9px;margin:4px 14px;border-radius:99px;background:#f1f5f9;overflow:hidden}.gdm-bar i{display:block;height:100%;background:#4d7c0f;border-radius:99px}.gdm-bar i.over{background:#b91c1c}
.gdm-sub{font-size:12.5px;color:#64748b;padding:3px 14px;line-height:1.4}.gdm-form .gdm-sub{padding:3px 0}
.gdm-green{color:#15803d}.gdm-red{color:#b91c1c}.gdm-warn{color:#b45309}
.gdm-cats{padding:4px 14px 6px;border-top:1px solid #f1f5f9;margin-top:6px}.gdm-crow{display:flex;justify-content:space-between;gap:10px;padding:4px 0;font-size:13px}.gdm-crow small{font-weight:600;color:#64748b}
.gdm-acts{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.gdm-btn{padding:8px 13px;border-radius:20px;border:2px solid #2B7A78;background:#fff;color:#2B7A78;font:800 13px 'DM Sans',sans-serif;cursor:pointer}.gdm-btn.main{background:#2B7A78;color:#fff}.gdm-btn.sm{padding:4px 10px;font-size:12px}.gdm-btn:disabled{opacity:.45;cursor:default}
.gdm-yr{display:flex;align-items:center;justify-content:center;gap:12px;margin:4px 0;font-size:16px}
.gdm-h{font-weight:900;font-size:15px;grid-column:1/-1}.gdm-h3{font-weight:900;font-size:14px;margin:12px 0 2px;color:#334155}
.gdm-empty{text-align:center;color:#64748b;padding:22px 12px;font-size:13.5px}
.gdm-undo{background:#ecfdf5;border-radius:10px;padding:7px 10px;margin:6px 0;font-size:13px;font-weight:700}.gdm-msg{background:#fffbeb;border-radius:10px;padding:7px 10px;margin:6px 0;font-size:13px;font-weight:700;color:#92400e}
.gdm-row{display:flex;align-items:center;gap:10px;width:100%;border:none;background:none;padding:10px 14px;text-align:left;cursor:pointer;font:inherit;color:inherit}
.gdm-em{font-size:20px}.gdm-rn{flex:1;min-width:0;font-weight:800;font-size:14px;overflow-wrap:anywhere}.gdm-rn small,.gdm-lt small{display:block;font-weight:500;font-size:11.5px;color:#64748b}
.gdm-amt{font-weight:900;white-space:nowrap;text-align:right}.gdm-amt small{display:block;font-weight:500;font-size:11px;color:#64748b}
.gdm-bd{padding:0 14px 10px}.gdm-line{display:flex;align-items:center;gap:8px;border-top:1px solid #f1f5f9;padding:7px 0;font-size:13px}.gdm-line.out{opacity:.6}.gdm-lt{flex:1;min-width:0;overflow-wrap:anywhere}
.gdm-photos{display:flex;flex-direction:column;gap:8px;margin:4px 0 8px}.gdm-photos img{width:100%;border-radius:8px;border:1px solid #e2e8f0}
.gdm-form{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px}.gdm-form .gdm-wide,.gdm-form .gdm-lrow,.gdm-form .gdm-acts{grid-column:1/-1}
.gdm-f{display:flex;flex-direction:column;gap:3px;font-size:12px;font-weight:700;color:#475569;min-width:0}
.gdm-in,.gdm-sel{border:1.5px solid #cbd5e1;border-radius:9px;padding:7px 8px;font:600 14px 'DM Sans',sans-serif;background:#fff;color:inherit;min-width:0;width:100%;box-sizing:border-box}
.gdm-thumbs{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}.gdm-th{position:relative;width:64px;height:64px;border-radius:9px;overflow:hidden;border:1.5px solid #e2e8f0}.gdm-th img{width:100%;height:100%;object-fit:cover;display:block}
.gdm-th button{position:absolute;top:2px;right:2px;border:none;border-radius:99px;width:20px;height:20px;font-size:10px;background:rgba(15,23,42,.7);color:#fff;cursor:pointer;padding:0}
.gdm-pdf{display:flex;align-items:center;justify-content:center;height:100%;font-size:12px;font-weight:800;color:#b91c1c;background:#fef2f2}
.gdm-add{display:flex;align-items:center;justify-content:center;width:64px;height:64px;border-radius:9px;border:1.5px dashed #94a3b8;font-size:13px;font-weight:800;color:#334155;cursor:pointer;background:#f8fafc}
.gdm-tick{display:flex;gap:8px;align-items:center;font-size:13px;font-weight:700}
.gdm-lrow{border:1.5px solid #e2e8f0;border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:6px;min-width:0}.gdm-lrow.out{background:#f8fafc}
.gdm-l1{display:flex;gap:6px;align-items:center}.gdm-l1 .gdm-p{flex:none;width:80px}
.gdm-l2{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.gdm-l2 .gdm-sel{flex:1 1 120px;width:auto}.gdm-l2 .gdm-sel.gdm-cat{flex:1 1 200px}
.gdm-net{font-size:12.5px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.gdm-chip{border:1.5px solid #cbd5e1;border-radius:99px;background:#fff;padding:2px 9px;font:700 11px 'DM Sans',sans-serif;cursor:pointer}
.gdm-tos{display:block;margin-top:4px}
.gdm-guess{font-size:11px;font-weight:800;color:#7c3aed;background:#f5f3ff;border-radius:99px;padding:2px 8px}
`;
function style() { try { if (typeof document !== "undefined" && document.head && !document.getElementById("gdm-style")) { const s = document.createElement("style"); s.id = "gdm-style"; s.textContent = CSS; document.head.appendChild(s); } } catch (e) {} }
// bind(p): garden.js hands over what this file may ask of the page. Called on each draw of 💰 Money (Mom or Dad only).
function bind(p) { page = p || null; style(); }

const handlers = { gdmNew, gdmCancel, gdmSet, gdmRow, gdmRowAdd, gdmRowDel, gdmTaxed, gdmRedraw, gdmKeep, gdmDrop, gdmForget, gdmPick, gdmRead, gdmSave, gdmOpen, gdmEdit, gdmRemove, gdmUndo, gdmPdf, gdmToSeeds, gdmYear, gdmBudget, gdmBudSet, gdmBudNo, gdmBudSave };
const API = {
  bind, sectionHTML, cardNumbers, cardHTML, totals, putOk, recOk, budOk, photosOk, fromForm, budFromForm, loadAnswer, read, requestBody,
  CATS, NOT_COUNTED, RC_PROMPT, RC_MAX, CSS, handlers,
  _test: {
    num, rcShares, rcDiscShares, rcTaxShares, firstJson, linesOf, lineNet, receiptsIn, budgetOf, receiptGarden, usd, newForm, blankRow,
    ui: () => ui, page: () => page,
    reset: () => { ui = { year: null, form: null, bud: null, open: null, msg: "", undo: null, photos: {} }; page = null; }
  }
};
if (typeof window !== "undefined") {
  window.HA_GARDEN_MONEY = API;
  Object.assign(window, {
    gdmNew, gdmCancel, gdmSet, gdmRow, gdmRowAdd, gdmRowDel, gdmTaxed, gdmRedraw, gdmKeep, gdmDrop, gdmForget, gdmPick, gdmRead, gdmSave, gdmOpen, gdmEdit, gdmRemove, gdmUndo, gdmPdf, gdmToSeeds, gdmYear, gdmBudget, gdmBudSet, gdmBudNo, gdmBudSave
  });
}
if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
// GARDENMONEY_END
