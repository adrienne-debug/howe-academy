// GARDENHARVEST_START — 🌱 Garden ▸ Harvest: log a picking in two taps, send it to the Kitchen pantry on her tap, and show about
// how much food the garden has given this year (PLAN_garden_2026-12-01.md §4.1 "Harvest → pantry: your tap", §4.10 "Did the
// garden pay?", §4.11, §4.13, §4.14; plan step 8). Her working answer to Q10 (2026-12-01, "your picks are great"): quick units —
// a count, "a bowl", pounds — and the value from a price list she can edit. Her standing answers: "dad can too" (Mom or Dad keep
// garden records), plain kid-safe words, nothing shaped around one family, a worked-out number says so, Remove has Undo.
//
// Pure: validators, the year's sums and HTML builders. No clock, no database, no network, no storage, no timers: today, the year,
// the data, the family's people and the page's helpers come in as arguments (ctx). garden.js loads this file on demand (FILES)
// and is the only writer: its one door put(path, val) calls putOk() below before every write. Node: require() it; browser:
// window.HA_GARDEN_HARVEST.
//
// DATA (one record or one field per write; Mom or Dad; a kid's device reads and writes nothing; ?dryrun=1 writes nothing)
//   garden/harvest/<hid>          {crop, planting?, qty, unit, iso, by, ts, pantry?} — one picking. hid = "h-" + 4–24 of [a-z0-9].
//                                 crop: a crop id the page knows (a family's own "my-…" crops too) · planting: the planting it
//                                 came from (only one of that crop's, still growing) · qty: more than 0, a whole number for a
//                                 count, up to 2 decimals otherwise · unit: count | bowl | basket | lb | bunch · iso: the day
//                                 picked, never after today · by: "mom" | "dad" | a kid's id from the family's own people list
//                                 (never a built-in name) · ts: when it was saved · pantry: the day it went to the pantry.
//                                 Log and ✏️ Change write the whole record (Change keeps pantry); 🗑 Remove takes it away and
//                                 ↩ Undo puts the same record back.
//   garden/harvest/<hid>/pantry   "YYYY-MM-DD" — one field, written only right after the Kitchen's own panAdd took the line, and
//                                 only once (a line already sent is never sent again).
//   garden/money/prices/<cropId>  {p, unit} — the family's own price for that crop, p dollars per unit (more than 0, at most
//                                 1000, to the cent). Typed by the family; nothing is preloaded, looked up or guessed. Remove
//                                 takes it away (↩ Undo puts it back).
//   garden/plantings/<pid>/did/first "YYYY-MM-DD" — only when she says yes to "first picking?" after logging (never silently);
//                                 the page's own did/ path and check; this file only offers it.
//
// THE PANTRY (her rule 2026-12-01: Harvest → pantry is her tap, never by itself): pantrySend() is the only caller of the Kitchen's
//   panAdd(name, zone, qty, mode), and only from the → Pantry button. It does nothing in a dry run (panAdd writes kitchen/pantry
//   whenever db is there, so the dry-run check has to be here), nothing when the page says the Kitchen isn't on this device
//   (ctx.pantryOk false: the button is not even shown), nothing for a line already sent. name = the crop's plain name; zone = the
//   Kitchen's own guess (ctx.zoneFor, else produce); a count or bunches adds that many (panAdd's "receipt" mode, rounded up);
//   bowls, baskets and pounds add the item with today's date and leave any count alone (panAdd with no count) — a bowl is never
//   turned into a number of things. Then one field, pantry, on the record.
//
// THIS YEAR SO FAR (worked out each time, never stored; labelled 📐 worked out): per crop, how much was picked in the units it was
//   logged in (never a bowl turned into pounds). "About $__ of food" counts only lines whose unit matches that crop's price unit;
//   a crop with no price says "no price set". A spent figure shows only when the page hands one in (ctx.spent, from the money step).
//
// HANDLERS the builders call (garden.js defines them; every name starts gdn): gdnHvCrop(cropId) gdnHvUnit(unit) gdnHvSave()
//   gdnHvNo() gdnHvEdit(hid) gdnHvRemove(hid) gdnHvPantry(hid) gdnHvFirstYes() gdnHvFirstNo() gdnHvPrice(cropId) gdnHvPriceSave()
//   gdnHvPriceNo() gdnHvPriceRemove(cropId) gdnHvAll() gdnHvQuick(cropId).
//   Form box ids: gdn-hvq how much · gdn-hvd day · gdn-hvb who picked · gdn-hvp which planting · gdn-hvpp price · gdn-hvpu price
//   unit. Classes are garden.js's own (gdn-…); this file styles nothing.
(function () {
"use strict";

// [id, button word, one, many, price word]
const UNITS = [
  ["count",  "Count",   "",       "",        "each"],
  ["bowl",   "Bowls",   "bowl",   "bowls",   "a bowl"],
  ["basket", "Baskets", "basket", "baskets", "a basket"],
  ["lb",     "Pounds",  "pound",  "pounds",  "a pound"],
  ["bunch",  "Bunches", "bunch",  "bunches", "a bunch"]
];
const HID_RE = /^h-[a-z0-9]{4,24}$/;
const CROP_RE = /^[a-z0-9-]{1,40}$/;
const PID_RE = /^[A-Za-z0-9_-]{1,40}$/;
const WHO_RE = /^[a-z0-9-]{1,30}$/;
const KEYS = ["crop", "planting", "qty", "unit", "iso", "by", "ts", "pantry"];
const LIM = { qty: 9999, price: 1000 };
const ZONES = ["produce", "fridge", "freezer", "pantry", "counter", "deepfreezer"];   // the Kitchen's food places (not household)
const SHOW = 12;   // lines shown before "Show all"
const HANDLERS = ["gdnHvCrop", "gdnHvUnit", "gdnHvSave", "gdnHvNo", "gdnHvEdit", "gdnHvRemove", "gdnHvPantry", "gdnHvFirstYes",
  "gdnHvFirstNo", "gdnHvPrice", "gdnHvPriceSave", "gdnHvPriceNo", "gdnHvPriceRemove", "gdnHvAll", "gdnHvQuick"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function unitOf(u) { return UNITS.find(x => x[0] === u) || null; }
function isIso(s) {
  if (!/^\d{4}-\d\d-\d\d$/.test(String(s || ""))) return false;
  const d = new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)));
  return d.getUTCFullYear() === +s.slice(0, 4) && d.getUTCMonth() === +s.slice(5, 7) - 1 && d.getUTCDate() === +s.slice(8, 10) && +s.slice(0, 4) >= 2000;
}
function cents(v) { return Math.abs(v * 100 - Math.round(v * 100)) < 1e-6; }
function clone(v) { return v == null ? v : JSON.parse(JSON.stringify(v)); }
function fmtN(n) { return String(Math.round(n * 100) / 100); }
function fmtDay(iso) { return isIso(iso) ? MON[+iso.slice(5, 7) - 1] + " " + (+iso.slice(8)) : ""; }
function money(v) { const r = Math.round(v * 100) / 100; return "$" + (Math.abs(r - Math.round(r)) < 1e-9 ? String(Math.round(r)) : r.toFixed(2)); }
function amount(n, u) {   // "3 bowls", "1 pound", "6 counted"
  const U = unitOf(u);
  if (!U) return fmtN(n);
  if (u === "count") return fmtN(n) + " counted";
  return fmtN(n) + " " + (n === 1 ? U[2] : U[3]);
}
function num(s) {   // a typed box → number | NaN; "" → NaN
  const t = String(s == null ? "" : s).replace(/[$,\s]/g, "");
  if (!t || !/^\d*\.?\d+$|^\d+\.$/.test(t)) return NaN;
  return +t;
}
function qtyOk(v, u) { return typeof v === "number" && isFinite(v) && v > 0 && v <= LIM.qty && (u === "count" ? Number.isInteger(v) : cents(v)); }
function priceOk(r) {
  return !!r && typeof r === "object" && !Array.isArray(r) && Object.keys(r).length === 2 && typeof r.p === "number" && isFinite(r.p)
    && r.p > 0 && r.p <= LIM.price && cents(r.p) && !!unitOf(r.unit);
}

// ── who picked: Mom, Dad, then the family's own people (ctx.people [{id, name}], from the page's roster) ──
function whoList(ctx) {
  const L = [["mom", "Mom"], ["dad", "Dad"]];
  (ctx.people || []).forEach(p => { if (p && WHO_RE.test(String(p.id)) && p.id !== "mom" && p.id !== "dad" && p.name) L.push([p.id, String(p.name)]); });
  return L;
}
function whoName(ctx, by) { const w = whoList(ctx).find(x => x[0] === by); return w ? w[1] : "someone"; }

// ── crops ──
function cropOf(ctx, id) { try { return ctx.crop ? ctx.crop(id) || null : null; } catch (e) { return null; } }
function cropName(ctx, id, plainOnly) { const c = cropOf(ctx, id); return c ? (!plainOnly && c.emoji ? c.emoji + " " : "") + c.name : "A crop"; }
// a planting still growing: there, not finished
function growingP(p) { return !!(p && typeof p === "object" && p.crop && !(p.did && p.did.done)); }
function pRank(p) { const d = p.did || {}; return d.first ? 0 : d.out ? 1 : 2; }
// candidates(ctx, crop, iso) → the plantings this picking could have come from, likeliest first
function candidates(ctx, crop, iso) {
  const P = ctx.plantings || {}, y = isIso(iso) ? +iso.slice(0, 4) : Infinity;
  return Object.keys(P).filter(pid => PID_RE.test(pid) && growingP(P[pid]) && P[pid].crop === crop && !(+P[pid].year > y))
    .sort((a, b) => (pRank(P[a]) - pRank(P[b])) || ((+P[a].year || 0) - (+P[b].year || 0)) || (a < b ? -1 : 1));
}
// cropOrder(ctx) → {growing, mine, rest}: what is growing now first, then the crops the family ticked, then every other crop
function cropOrder(ctx) {
  const P = ctx.plantings || {}, seen = {}, growing = [], mine = [], rest = [];
  Object.keys(P).filter(pid => growingP(P[pid])).sort((a, b) => pRank(P[a]) - pRank(P[b]) || (a < b ? -1 : 1)).forEach(pid => {
    const c = P[pid].crop;
    if (!seen[c] && CROP_RE.test(c) && cropOf(ctx, c)) { seen[c] = 1; growing.push(c); }
  });
  Object.keys(ctx.picks || {}).forEach(c => { if (!seen[c] && CROP_RE.test(c) && cropOf(ctx, c)) { seen[c] = 1; mine.push(c); } });
  mine.sort((a, b) => cropName(ctx, a, 1).localeCompare(cropName(ctx, b, 1)));
  (ctx.crops || []).forEach(c => { const id = c && c.id; if (id && !seen[id] && CROP_RE.test(id)) { seen[id] = 1; rest.push(id); } });
  rest.sort((a, b) => cropName(ctx, a, 1).localeCompare(cropName(ctx, b, 1)));
  return { growing, mine, rest };
}
function lastUnit(harvest, crop) {   // the unit last used for this crop, else a bowl
  const H = harvest || {};
  let best = null;
  Object.keys(H).forEach(k => { const r = H[k]; if (r && r.crop === crop && unitOf(r.unit) && (!best || (r.iso || "") > (best.iso || "") || ((r.iso || "") === (best.iso || "") && (+r.ts || 0) > (+best.ts || 0)))) best = r; });
  return best ? best.unit : "bowl";
}

// ── validators ──
// recOk(rec, ctx) — ctx {today?, people?, plantings?, crop?, oldBy?}: a whole harvest record this app may write
function recOk(r, ctx) {
  ctx = ctx || {};
  if (!r || typeof r !== "object" || Array.isArray(r)) return false;
  if (Object.keys(r).some(k => KEYS.indexOf(k) < 0 || r[k] === null || r[k] === undefined)) return false;
  if (typeof r.crop !== "string" || !CROP_RE.test(r.crop)) return false;
  if (typeof ctx.crop === "function" && !cropOf(ctx, r.crop)) return false;
  if (!unitOf(r.unit) || !qtyOk(r.qty, r.unit)) return false;
  if (!isIso(r.iso) || (isIso(ctx.today) && r.iso > ctx.today)) return false;
  if (typeof r.by !== "string" || !WHO_RE.test(r.by)) return false;
  if (!whoList(ctx).some(w => w[0] === r.by) && r.by !== ctx.oldBy) return false;   // an old line keeps its picker even if the list changed
  if (!(typeof r.ts === "number" && isFinite(r.ts) && r.ts > 0)) return false;
  if ("pantry" in r && !isIso(r.pantry)) return false;
  if ("planting" in r) {
    if (typeof r.planting !== "string" || !PID_RE.test(r.planting)) return false;
    if (ctx.plantings) { const p = ctx.plantings[r.planting]; if (!p || p.crop !== r.crop) return false; }
  }
  return true;
}
// putOk(a, val, ctx) — a = path.split("/"); ctx {can, harvest, prices?, people, today, plantings, crop?}. garden.js's put() calls this
// for garden/harvest/… and garden/money/prices/… before every write.
function putOk(a, val, ctx) {
  ctx = ctx || {};
  if (!ctx.can || !Array.isArray(a) || a[0] !== "garden") return false;
  const H = ctx.harvest || {};
  if (a[1] === "harvest" && a.length === 3) {
    if (!HID_RE.test(a[2])) return false;
    if (val === null) return true;
    const old = H[a[2]];
    return recOk(val, Object.assign({}, ctx, { oldBy: old && old.by }));
  }
  if (a[1] === "harvest" && a.length === 4 && a[3] === "pantry") {
    const r = H[a[2]];
    return HID_RE.test(a[2]) && !!r && !r.pantry && isIso(val) && (!isIso(ctx.today) || val <= ctx.today);   // once, on a line that is there
  }
  if (a[1] === "money" && a[2] === "prices" && a.length === 4) return CROP_RE.test(a[3]) && (val === null || priceOk(val));
  return false;
}

// ── plans: what to write, and the ↩ Undo for it ({path, val?, text}: no val = remove) ──
// fromForm(v, old, ctx) → {err} | {rec}. v {crop, qty, unit, iso, by, planting?} as typed; planting undefined = no chooser was shown
function fromForm(v, old, ctx) {
  ctx = ctx || {};
  v = v || {};
  const crop = String(v.crop || "");
  if (!CROP_RE.test(crop) || !cropOf(ctx, crop)) return { err: "Pick a crop." };
  const unit = String(v.unit || "");
  if (!unitOf(unit)) return { err: "Pick how it was measured." };
  const qty = num(v.qty);
  if (!(qty > 0)) return { err: "Type how much was picked." };
  if (unit === "count" && !Number.isInteger(qty)) return { err: "A count is a whole number." };
  if (qty > LIM.qty) return { err: "That's more than this can keep — check the number." };
  if (!cents(qty)) return { err: "Use at most two numbers after the point." };
  const iso = String(v.iso || "");
  if (!isIso(iso)) return { err: "Pick the day it was picked." };
  if (isIso(ctx.today) && iso > ctx.today) return { err: "That day hasn't come yet." };
  const by = String(v.by || "");
  if (!whoList(ctx).some(w => w[0] === by) && !(old && old.by === by)) return { err: "Pick who picked it." };
  const rec = { crop, qty, unit, iso, by, ts: +ctx.ts || 1 };
  const C = candidates(ctx, crop, iso);
  let pl = v.planting;
  if (pl === undefined) pl = old && old.crop === crop && old.planting && C.indexOf(old.planting) >= 0 ? old.planting : (C.length === 1 ? C[0] : "");
  if (pl) { if (C.indexOf(pl) < 0 && !(old && old.planting === pl && (ctx.plantings || {})[pl])) return { err: "Pick which planting it came from." }; rec.planting = pl; }
  if (old && isIso(old.pantry)) rec.pantry = old.pantry;
  return { rec };
}
// savePlan(ctx, v, newId, ts) → {err} | {path, val, undo, offer}. ctx.form.hid = "new" or the line being changed
function savePlan(ctx, v, newId, ts) {
  if (!ctx || !ctx.can) return { err: "Only Mom or Dad can log a picking." };
  const F = ctx.form || {}, H = ctx.harvest || {}, isNew = !F.hid || F.hid === "new";
  const hid = isNew ? String(newId || "") : F.hid, old = isNew ? null : H[hid];
  if (!HID_RE.test(hid) || (!isNew && !old) || (isNew && H[hid])) return { err: "That picking isn't there any more." };
  v = Object.assign({}, v);   // what the form showed when no chip was tapped: its crop, and the unit it had chosen
  if (!v.crop) v.crop = F.crop || (old && old.crop) || "";
  if (!v.unit) v.unit = unitOf(F.unit) ? F.unit : (old && old.crop === v.crop ? old.unit : lastUnit(H, v.crop));
  const r = fromForm(v, old, Object.assign({}, ctx, { ts }));
  if (r.err) return r;
  const path = "garden/harvest/" + hid, nm = cropName(ctx, r.rec.crop, 1);
  if (!putOk(path.split("/"), r.rec, ctx)) return { err: "That couldn't be saved — check each box." };
  const undo = old ? { path, val: clone(old), text: "✏️ Changed " + nm + ", " + fmtDay(r.rec.iso) } : { path, text: "🥕 " + amount(r.rec.qty, r.rec.unit) + " of " + nm + ", " + fmtDay(r.rec.iso) };
  return { path, val: r.rec, undo, offer: isNew ? firstOffer(ctx, r.rec) : null, hid };
}
// firstOffer(ctx, rec) → null | {pid, path, val, text} — the planting's first picking isn't marked yet: ask, never mark it silently
function firstOffer(ctx, rec) {
  if (!rec || !rec.planting) return null;
  const p = (ctx.plantings || {})[rec.planting];
  if (!growingP(p) || (p.did && p.did.first) || !isIso(rec.iso)) return null;
  return { pid: rec.planting, path: "garden/plantings/" + rec.planting + "/did/first", val: rec.iso,
    text: "Is this the first picking from " + cropName(ctx, rec.crop) + "? Mark its first picking as " + fmtDay(rec.iso) + "." };
}
function removePlan(ctx, hid) {
  const r = (ctx.harvest || {})[hid];
  if (!ctx.can || !r || !HID_RE.test(hid)) return null;
  const path = "garden/harvest/" + hid;
  return { path, val: null, undo: { path, val: clone(r), text: "🗑 Removed " + cropName(ctx, r.crop, 1) + ", " + amount(r.qty, r.unit) + " on " + fmtDay(r.iso) } };
}
function zoneFor(ctx, name) { let z = ""; try { z = ctx.zoneFor ? String(ctx.zoneFor(name) || "") : ""; } catch (e) { z = ""; } return ZONES.indexOf(z) >= 0 ? z : "produce"; }
// pantryPlan(ctx, hid) → {err} | {call:{name, zone, qty?, mode?}, path, val}
function pantryPlan(ctx, hid) {
  ctx = ctx || {};
  if (!ctx.can) return { err: "Only Mom or Dad can send to the pantry." };
  if (ctx.dry) return { err: "Dry run — nothing is sent to the pantry." };
  if (!ctx.pantryOk) return { err: "The Kitchen pantry isn't on this device, so nothing was sent." };
  const r = (ctx.harvest || {})[hid];
  if (!r || !HID_RE.test(hid)) return { err: "That picking isn't there any more." };
  if (r.pantry) return { err: "That one is already in the pantry." };
  const path = "garden/harvest/" + hid + "/pantry", val = ctx.today;
  if (!putOk(path.split("/"), val, ctx)) return { err: "That couldn't be sent." };
  const name = cropName(ctx, r.crop, 1);
  if (name === "A crop") return { err: "That crop isn't in the lists on this device." };
  const call = { name, zone: zoneFor(ctx, name) };
  if (r.unit === "count" || r.unit === "bunch") { call.qty = Math.ceil(r.qty); call.mode = "receipt"; }   // that many more in the pantry
  return { call, path, val };
}
// pantrySend(ctx, hid, fns {panAdd, put}) → {ok, msg, toast?}. The ONLY place the Kitchen's panAdd is called, and only on her tap.
function pantrySend(ctx, hid, fns) {
  const P = pantryPlan(ctx, hid);
  if (P.err) return { ok: false, msg: P.err };
  if (!fns || typeof fns.panAdd !== "function" || typeof fns.put !== "function") return { ok: false, msg: "The Kitchen pantry isn't on this device, so nothing was sent." };
  let id = null;
  try { id = P.call.qty != null ? fns.panAdd(P.call.name, P.call.zone, P.call.qty, P.call.mode) : fns.panAdd(P.call.name, P.call.zone); } catch (e) { id = null; }
  if (!id) return { ok: false, msg: "The pantry didn't take it — try again." };
  fns.put(P.path, P.val);
  return { ok: true, msg: "", toast: "🥫 " + P.call.name + " → pantry" };
}
// pricePlan(ctx, crop, v {p, unit}) → {err} | {path, val, undo}
function pricePlan(ctx, crop, v) {
  if (!ctx || !ctx.can) return { err: "Only Mom or Dad can set a price." };
  if (!CROP_RE.test(String(crop || "")) || !cropOf(ctx, crop)) return { err: "Pick a crop." };
  v = v || {};
  const p = num(v.p);
  if (!(p > 0)) return { err: "Type a price, like 2.50." };
  if (p > LIM.price) return { err: "That price is too big — check the number." };
  if (!cents(p)) return { err: "Use dollars and cents, like 2.50." };
  if (!unitOf(v.unit)) return { err: "Pick what the price is for." };
  const val = { p, unit: String(v.unit) }, path = "garden/money/prices/" + crop, old = (ctx.prices || {})[crop], nm = cropName(ctx, crop, 1);
  return { path, val, undo: priceOk(old) ? { path, val: clone(old), text: "✏️ " + nm + ": " + money(p) + " " + unitOf(val.unit)[4] } : { path, text: "💲 " + nm + ": " + money(p) + " " + unitOf(val.unit)[4] } };
}
function priceRemovePlan(ctx, crop) {
  const old = ((ctx && ctx.prices) || {})[crop];
  if (!ctx || !ctx.can || !CROP_RE.test(String(crop || "")) || !old) return null;
  const path = "garden/money/prices/" + crop;
  return { path, val: null, undo: { path, val: clone(old), text: "🗑 Took away the price for " + cropName(ctx, crop, 1) } };
}

// ── this year ──
function yearRows(ctx) {   // [{hid, …rec}] picked in ctx.year, newest first
  const H = ctx.harvest || {}, y = String(ctx.year || "");
  return Object.keys(H).filter(k => HID_RE.test(k) && H[k] && typeof H[k] === "object" && unitOf(H[k].unit) && typeof H[k].qty === "number" && String(H[k].iso || "").slice(0, 4) === y)
    .map(k => Object.assign({ hid: k }, H[k]))
    .sort((a, b) => (a.iso < b.iso ? 1 : a.iso > b.iso ? -1 : 0) || ((+b.ts || 0) - (+a.ts || 0)) || (a.hid < b.hid ? -1 : 1));
}
// yearSum(ctx) → {rows:[{crop, units:[[unit, qty]…], price, value, matched, other:[units not priced]}], total, priced, unpriced}
function yearSum(ctx) {
  const by = {}, P = ctx.prices || {};
  yearRows(ctx).forEach(r => { const o = by[r.crop] || (by[r.crop] = {}); o[r.unit] = (o[r.unit] || 0) + r.qty; });
  let total = 0, priced = 0, unpriced = 0;
  const rows = Object.keys(by).map(crop => {
    const u = by[crop], units = UNITS.filter(x => u[x[0]] > 0).map(x => [x[0], Math.round(u[x[0]] * 100) / 100]);
    const price = priceOk(P[crop]) ? P[crop] : null;
    let value = null, matched = 0, other = units.map(x => x[0]);
    if (price) {
      matched = u[price.unit] || 0;
      other = units.map(x => x[0]).filter(x => x !== price.unit);
      if (matched > 0) { value = Math.round(matched * price.p * 100) / 100; total += value; priced++; }
    }
    if (value == null) unpriced++;
    return { crop, units, price, value, matched, other };
  }).sort((a, b) => cropName(ctx, a.crop, 1).localeCompare(cropName(ctx, b.crop, 1)));
  return { rows, total: Math.round(total * 100) / 100, priced, unpriced };
}

// ── HTML. ctx: {can, me, today, year, harvest, prices, plantings, picks, crops:[{id}], crop(id) → {name, emoji} | null,
// people:[{id, name}], esc, q (a value inside onclick), badge(sure), form: null | {hid:"new"|hid, crop, unit?, draft?}, msg,
// priceForm: null | cropId, priceMsg, offer: null | firstOffer(), all, pantryOk, spent?} ──
function opts(L, cur, e) { return L.map(([v, t]) => '<option value="' + e(v) + '"' + (v === cur ? " selected" : "") + ">" + e(t) + "</option>").join(""); }
function chipsHTML(ctx, ids) {
  const e = ctx.esc, q = ctx.q;
  return '<div class="gdn-btns">' + ids.map(id => '<button class="gdn-btn" onclick="gdnHvCrop(' + q(id) + ')">' + e(cropName(ctx, id)) + "</button>").join("") + "</div>";
}
function chooserHTML(ctx) {
  const e = ctx.esc, O = cropOrder(ctx);
  let h = "";
  if (O.growing.length) h += '<div class="gdn-note" style="font-weight:700;margin-top:4px">🌱 Growing now</div>' + chipsHTML(ctx, O.growing);
  if (O.mine.length) h += '<div class="gdn-note" style="font-weight:700;margin-top:4px">Your crops</div>' + chipsHTML(ctx, O.mine);
  if (O.rest.length) h += '<label class="gdn-note" style="display:block;margin-top:6px;font-weight:700">' + (O.growing.length || O.mine.length ? "Another crop" : "Which crop?")
    + ' <select class="gdn-in" onchange="if(this.value)gdnHvCrop(this.value)"><option value="">Choose…</option>' + O.rest.map(id => '<option value="' + e(id) + '">' + e(cropName(ctx, id)) + "</option>").join("") + "</select></label>";
  if (!h) h = '<div class="gdn-empty">The crop lists are still opening…</div>';
  return h;
}
function formHTML(ctx, old) {
  const e = ctx.esc, q = ctx.q, F = ctx.form || {}, d = F.draft || old || {};
  const crop = F.crop || (old && old.crop) || "", unit = unitOf(F.unit) ? F.unit : (old ? old.unit : lastUnit(ctx.harvest, crop));
  const iso = isIso(d.iso) ? d.iso : ctx.today, by = d.by || (old && old.by) || ctx.me || "mom";
  const qty = d.qty != null && d.qty !== "" ? d.qty : (old ? old.qty : 1);
  let h = '<div class="gdn-form"><div class="gdn-lt"><b>' + (old ? "✏️ " : "") + e(cropName(ctx, crop)) + "</b>"
    + (old ? "" : ' <button class="gdn-lnk" onclick="gdnHvNo()">another crop</button>') + "</div>";
  h += '<label>How much <input class="gdn-in" id="gdn-hvq" inputmode="' + (unit === "count" ? "numeric" : "decimal") + '" maxlength="7" style="width:5em" value="' + e(qty) + '"></label>';
  h += '<div class="gdn-btns" role="group" aria-label="Measured in">' + UNITS.map(U => '<button class="gdn-btn sm' + (U[0] === unit ? " main" : "") + '" aria-pressed="' + (U[0] === unit) + '" onclick="gdnHvUnit(' + q(U[0]) + ')">' + e(U[1]) + "</button>").join("") + "</div>";
  h += '<div class="gdn-pick"><label>Day <input type="date" class="gdn-in" id="gdn-hvd" value="' + e(iso) + '"' + (isIso(ctx.today) ? ' max="' + e(ctx.today) + '"' : "") + "></label>";
  const W = whoList(ctx);
  if (!W.some(w => w[0] === by)) W.push([by, "someone"]);   // an old line whose picker left the list keeps them
  h += '<label>Who picked <select class="gdn-in" id="gdn-hvb">' + opts(W, by, e) + "</select></label></div>";
  const C = candidates(ctx, crop, iso);
  if (old && old.planting && C.indexOf(old.planting) < 0 && (ctx.plantings || {})[old.planting]) C.push(old.planting);
  if (C.length > 1) {
    const cur = d.planting !== undefined ? d.planting : (old ? old.planting || "" : C[0]);
    h += '<label>From which planting <select class="gdn-in" id="gdn-hvp">' + C.map(pid => { const p = ctx.plantings[pid];
      return '<option value="' + e(pid) + '"' + (pid === cur ? " selected" : "") + ">" + e(plantingWords(ctx, p)) + "</option>"; }).join("")
      + '<option value=""' + (cur === "" ? " selected" : "") + ">Not one of these</option></select></label>";
  }
  if (ctx.msg) h += '<div class="gdn-msg">' + e(ctx.msg) + "</div>";
  return h + '<div class="gdn-btns"><button class="gdn-btn main" onclick="gdnHvSave()">Save</button><button class="gdn-btn" onclick="gdnHvNo()">Cancel</button></div></div>';
}
function plantingWords(ctx, p) {
  const d = (p && p.did) || {}, first = d.sown || d.out || "";
  return (p.year ? p.year + " " : "") + (p.season ? p.season + " " : "") + "planting" + (isIso(d.out) ? ", planted out " + fmtDay(d.out) : isIso(first) ? ", started " + fmtDay(first) : "");
}
function lineHTML(ctx, r) {
  const e = ctx.esc, q = ctx.q;
  let h = '<div class="gdn-line"><div class="gdn-lt"><b>' + e(cropName(ctx, r.crop)) + "</b> — " + e(amount(r.qty, r.unit)) + "</div>"
    + '<div class="gdn-note">' + e(fmtDay(r.iso)) + " · picked by " + e(whoName(ctx, r.by)) + (r.pantry ? " · 🥫 in the pantry " + e(fmtDay(r.pantry)) : "") + "</div>";
  if (ctx.can) h += '<div class="gdn-btns">' + (ctx.pantryOk && !r.pantry ? '<button class="gdn-btn sm main" onclick="gdnHvPantry(' + q(r.hid) + ')">🥫 → Pantry</button>' : "")
    + '<button class="gdn-btn sm" onclick="gdnHvEdit(' + q(r.hid) + ')">✏️ Change</button><button class="gdn-btn sm" onclick="gdnHvRemove(' + q(r.hid) + ')">🗑 Remove</button></div>';
  return h + "</div>";
}
function listHTML(ctx) {
  const e = ctx.esc, L = yearRows(ctx), F = ctx.form;
  let h = '<div class="gdn-h3">📋 Picked in ' + e(ctx.year) + "</div>";
  if (!L.length) h += '<div class="gdn-empty">Nothing logged yet this year.</div>';
  const shown = ctx.all ? L : L.slice(0, SHOW);
  shown.forEach(r => { h += F && F.hid === r.hid ? '<div class="gdn-line">' + formHTML(ctx, (ctx.harvest || {})[r.hid]) + "</div>" : lineHTML(ctx, r); });
  if (L.length > shown.length) h += '<button class="gdn-btn" onclick="gdnHvAll()">Show all ' + L.length + "</button>";
  const H = ctx.harvest || {}, older = Object.keys(H).filter(k => H[k] && String(H[k].iso || "").slice(0, 4) < String(ctx.year)).length;
  if (older) h += '<div class="gdn-note" style="margin-top:6px">' + older + (older === 1 ? " picking" : " pickings") + " from earlier years " + (older === 1 ? "is" : "are") + " kept.</div>";
  return h;
}
function priceFormHTML(ctx, crop, def) {
  const e = ctx.esc, q = ctx.q, old = (ctx.prices || {})[crop], unit = priceOk(old) ? old.unit : def;
  let h = '<div class="gdn-form"><div class="gdn-pick"><label>$ <input class="gdn-in" id="gdn-hvpp" inputmode="decimal" maxlength="8" style="width:5em" placeholder="2.50" value="' + e(priceOk(old) ? old.p : "") + '"></label>'
    + '<label><select class="gdn-in" id="gdn-hvpu">' + opts(UNITS.map(U => [U[0], U[4]]), unit, e) + "</select></label></div>"
    + '<div class="gdn-note">Your own price — what it would cost you to buy. Nothing is looked up.</div>';
  if (ctx.priceMsg) h += '<div class="gdn-msg">' + e(ctx.priceMsg) + "</div>";
  return h + '<div class="gdn-btns"><button class="gdn-btn sm main" onclick="gdnHvPriceSave()">Save</button><button class="gdn-btn sm" onclick="gdnHvPriceNo()">Cancel</button>'
    + (old ? '<button class="gdn-btn sm" onclick="gdnHvPriceRemove(' + q(crop) + ')">🗑 Take away the price</button>' : "") + "</div></div>";
}
function sumHTML(ctx) {
  const e = ctx.esc, q = ctx.q, S = yearSum(ctx), calc = ctx.badge ? ctx.badge("calc") : "";
  let h = '<div class="gdn-h3">🧮 This year so far</div>';
  if (!S.rows.length) return h + '<div class="gdn-sub">Log a picking and it adds up here.</div>';
  if (S.priced) h += '<div class="gdn-rw" style="font-size:15px;margin:2px 0 4px"><b>About ' + e(money(S.total)) + " of food</b> " + calc + "</div>"
    + '<div class="gdn-note">From the prices you set' + (S.unpriced ? "; crops with no price aren't counted." : ".") + "</div>";
  else h += '<div class="gdn-note">Set a price on a crop to see about how much food that is worth.</div>';
  if (typeof ctx.spent === "number" && isFinite(ctx.spent) && ctx.spent >= 0) h += '<div class="gdn-rw" style="margin:2px 0 6px">Spent ' + e(money(ctx.spent)) + " on the garden this year.</div>";
  S.rows.forEach(r => {
    const P = r.price, U = P ? unitOf(P.unit) : null;
    h += '<div class="gdn-line"><div class="gdn-lt"><b>' + e(cropName(ctx, r.crop)) + "</b></div>"
      + '<div class="gdn-rw">' + e(r.units.map(x => amount(x[1], x[0])).join(" · ")) + "</div>";
    let w;
    if (!P) w = "No price set.";
    else if (r.value != null) w = "About " + money(r.value) + " of food (" + money(P.p) + " " + U[4] + ")" + (r.other.length ? " — the " + r.other.map(u => u === "count" ? "counted ones" : unitOf(u)[3]).join(" and ") + " aren't counted: the price is " + (P.unit === "count" ? "for each one" : "per " + U[2]) + "." : ".");
    else w = money(P.p) + " " + U[4] + " — nothing logged that way yet, so it isn't counted.";
    h += '<div class="gdn-note">' + e(w) + (r.value != null ? " " + calc : "") + "</div>";
    if (ctx.can) h += ctx.priceForm === r.crop ? priceFormHTML(ctx, r.crop, r.units[0][0])
      : '<div class="gdn-btns"><button class="gdn-btn sm" onclick="gdnHvPrice(' + q(r.crop) + ')">' + (P ? "✏️ Change the price" : "💲 Set a price") + "</button></div>";
    h += "</div>";
  });
  return h;
}
function offerHTML(ctx) {
  const O = ctx.offer;
  if (!O) return "";
  return '<div class="gdn-ask">' + ctx.esc(O.text) + '<div class="gdn-btns" style="margin-top:5px"><button class="gdn-btn sm main" onclick="gdnHvFirstYes()">✓ Yes, mark it</button><button class="gdn-btn sm" onclick="gdnHvFirstNo()">Not now</button></div></div>';
}
// pageHTML(ctx) — the whole Harvest section (the page draws its own title, tabs, ↩ Undo and message above it)
function pageHTML(ctx) {
  if (!ctx || !ctx.can) return '<div class="gdn-empty">🔒 Mom and Dad only</div>';
  const F = ctx.form;
  let h = '<div class="gdn-h3">🥕 Log a picking</div>' + offerHTML(ctx);
  if (F && (F.hid === "new" || !F.hid) && F.crop) h += formHTML(ctx, null);
  else h += '<div class="gdn-sub">Tap the crop, then Save. Change how much, the day or who picked if you like.</div>' + chooserHTML(ctx);
  return h + listHTML(ctx) + sumHTML(ctx);
}
// quickBtnHTML(ctx, crop) — "🥕 Picked some" for a growing crop's line on This week (jumps to Harvest with that crop chosen)
function quickBtnHTML(ctx, crop) {
  if (!ctx || !ctx.can || !CROP_RE.test(String(crop || ""))) return "";
  return '<button class="gdn-btn sm" onclick="gdnHvQuick(' + ctx.q(crop) + ')">🥕 Picked some</button>';
}

const API = { version: 1, UNITS, HID_RE, CROP_RE, KEYS, LIM, ZONES, HANDLERS,
  unitOf, amount, money, whoList, whoName, candidates, cropOrder, lastUnit, recOk, putOk, fromForm, savePlan, firstOffer,
  removePlan, pantryPlan, pantrySend, pricePlan, priceRemovePlan, yearRows, yearSum,
  chooserHTML, formHTML, listHTML, sumHTML, pageHTML, quickBtnHTML };
if (typeof window !== "undefined") window.HA_GARDEN_HARVEST = API;
if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
// GARDENHARVEST_END
