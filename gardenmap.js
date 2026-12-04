// GARDENMAP_START — 🌱 Garden ▸ 🗺 the grid map (PLAN_garden_2026-12-01.md §4.7 "Then the map", §4.13, §4.14; plan step 9).
// Her words 2026-12-01: "use the grid-like system to then move things around", perennials included. Her standing wishes, kept
// here: plain kid-safe words; nothing shaped around one family or place; "dad can too" (Mom or Dad); every number or warning
// says where it comes from and how sure it is; Remove has Undo; the phone keeps the list — the map is for tablet and computer.
//
// WHAT IT IS
//   · A YARD grid in feet (north at the top): each space is a rectangle of its real size, placed by dragging (or tap it, then
//     tap a square; or the arrow buttons). A space with no width and length gets a plain dashed marker and a nudge to add them.
//     Plain markers a family can drop: shade tree · black walnut tree · water spigot · shady spot · house or shed · fence line.
//   · A BED grid: one space as square feet. A planting is dropped on it and takes the squares one plant's spacing needs; drag to
//     move, buttons to make it wider or longer. A crop sown thickly in rows is drawn as a row. Plantings with no squares yet sit
//     in a side list for that space. How many fit is gardenspaces.js's own fit() — this file never counts plants itself.
//   · PERENNIALS AND TREES (garden/perms): placed once, drawn at their full-grown size, carried into every year until removed.
//   · YEARS: each year is a layer read from the plantings' own `year` (and a perennial's planted / gone years) — nothing is
//     copied forward or stored twice. Earlier years are for looking back: nothing on them can be moved.
//   · WARNINGS that never block a move, each with its source and how sure it is (§4.7's evidence-backed list): the same plant
//     family in the same squares less than 3 years apart · a tall crop on the south side of a shorter one · corn in one or two
//     long rows instead of a block · blueberries need acid soil · a crop that walnut roots hurt within 60 ft of a walnut tree
//     (only when a walnut marker is on the map). No companion-planting advice (WSU: most pairings have no evidence behind them).
//
// DATA (garden.js's one door put() is the only writer: one record or one field per write; Mom or Dad; a kid's device reads and
// writes nothing; ?dryrun=1 writes nothing). Ids are [a-z0-9-] after their prefix.
//   garden/spaces/<sid>            the space's WHOLE record (as gardenspaces.js writes it) plus x, y (whole feet from the yard's
//                                  top-left corner, 0–999) and turn:true (a quarter-turn: width runs north–south). One write
//                                  when a drag ends, never while dragging. Needs gardenspaces.js to accept and keep x, y, turn.
//   garden/plantings/<pid>/cells   {x, y, w, h} whole squares in the space's OWN frame (x along its width, y along its length,
//                                  from its top-left corner), inside the space; one field; null takes it off the grid. Only for
//                                  this year or later (earlier years are read-only), only in a space that has a grid.
//   garden/perms/<id>              {crop, variety?, space, x?, y?, planted:"YYYY", note?, gone?:"YYYY"} — id "pm-…". x, y = the
//                                  square the plant stands on (own frame); without them it waits in the side list. Remove: a
//                                  perennial placed this year (or later) is deleted; an older one gets gone = this year, so the
//                                  earlier years still show it. ↩ Undo writes the old record back. Its variety and note are
//                                  typed on the add form and changed in its panel (empty takes one away; ↩ Undo). One whole
//                                  record per write. gone = the hub's yes 2026-12-03 (not in §4.13 itself).
//   garden/marks/<id>              {kind, x, y, w?, l?, name?, ts} — id "mk-…"; a yard marker. NOT IN PLAN §4.13 (a new node the
//                                  hub agreed to, 2026-12-03). One whole record per write; Remove has Undo.
//   Not stored: plant counts, warnings, distances, the year layers.
//
// HOW garden.js USES IT: HA_GARDEN_MAP.bind(page) on every draw, then html(). page = {root(), data() → {spaces, plantings,
// perms, marks}, year() → this year, can(), crop(id), crops() → every crop object (for the perennial chooser), badge(sure, src),
// srcName(code), write(path, val) → true|false (its put), undo({path, val, text}), redraw(), back(), id(prefix), now()}.
// Taps and drags are listened for on page.root() once (no window names; classes start gdmp-). busy() is true while a drag is in
// progress, so the page's own redraw waits until the drop. Pure parts (geometry, checks, warnings, years) take their data as
// arguments: no clock, no database, no network, no storage, no timers. Node: require(); browser: window.HA_GARDEN_MAP.
(function () {
"use strict";

function SPX() {   // gardenspaces.js: KINDS, recOk, spacingOf, fit — shared, never copied
  try { if (typeof window !== "undefined" && window.HA_GARDEN_SPACES) return window.HA_GARDEN_SPACES; } catch (e) {}
  try { if (typeof module !== "undefined" && typeof require === "function") return require("./gardenspaces.js"); } catch (e) {}
  return null;
}

const LIM = { yard: 999, side: 999, cells: 10000, name: 40, note: 80 };
const SID_RE = /^s-[a-z0-9]{4,24}$/, PERM_RE = /^pm-[a-z0-9]{4,24}$/, MARK_RE = /^mk-[a-z0-9]{4,24}$/, PID_RE = /^[A-Za-z0-9_-]{1,40}$/, CROP_RE = /^[a-z0-9-]{1,40}$/;
const MARKS = [
  { k: "tree",   em: "🌳", t: "Shade tree",        w: 15, l: 15 },
  { k: "walnut", em: "🌰", t: "Black walnut tree", w: 30, l: 30 },
  { k: "spigot", em: "🚰", t: "Water spigot",      w: 1,  l: 1 },
  { k: "shade",  em: "⛱",  t: "Shady spot",        w: 10, l: 10 },
  { k: "house",  em: "🏠", t: "House or shed",     w: 30, l: 20 },
  { k: "fence",  em: "🚧", t: "Fence line",        w: 20, l: 1 }
];
const MARK_KEYS = ["kind", "x", "y", "w", "l", "name", "ts"];
const PERM_KEYS = ["crop", "variety", "space", "x", "y", "planted", "note", "gone"];
const CELL_KEYS = ["x", "y", "w", "h"];

// ── where each warning's rule comes from (research_E_workload.md part 3 and the corn search, 2026-12-03). A fact is never shown
// as surer than its weakest reading (the hub's rule 2026-12-03): ch. 16 is "quoted" because the crop pack's own source N2 for it
// was a tool summary and nobody re-opened it; ch. 14 is "read" because the pack's S1 for it was opened. ──
const SRC = {
  egh16:  { t: "NC Extension Gardener Handbook, chapter 16 (vegetable gardening)", u: "https://content.ces.ncsu.edu/extension-gardener-handbook/16-vegetable-gardening", sure: "quoted" },
  egh14:  { t: "NC Extension Gardener Handbook, chapter 14 (small fruits)", u: "https://content.ces.ncsu.edu/extension-gardener-handbook/14-small-fruits", sure: "read" },
  corn:   { t: "NC State Extension, Franklin County: sweet corn in the home garden (at least 4–5 rows); Virginia Tech says 3–4 short rows", u: "https://franklin.ces.ncsu.edu/2025/07/sweet-corn-in-the-home-garden", sure: "quoted" },
  walnut: { t: "University of Wisconsin–Madison Extension: black walnut toxicity", u: "https://hort.extension.wisc.edu/articles/black-walnut-toxicity/", sure: "quoted" }
};
const SURE_WORDS = { read: "read on the source's own page", quoted: "from a summary of the page, not checked word for word", "other-region": "from another region's guide", calc: "worked out", guess: "a best guess", yours: "your own number", ncs: "NC State's calendar" };
const FAMILY = { Solanaceae: "tomato family", Brassicaceae: "cabbage family", Cucurbitaceae: "squash and melon family", Fabaceae: "bean and pea family",
  Apiaceae: "carrot family", Amaryllidaceae: "onion family", Asteraceae: "lettuce and sunflower family", Amaranthaceae: "beet and spinach family",
  Poaceae: "corn family", Malvaceae: "okra family", Lamiaceae: "mint family", Convolvulaceae: "sweet potato family", Asparagaceae: "asparagus family",
  Rosaceae: "rose family (strawberries, apples)", Ericaceae: "blueberry family" };
const TALL = ["sweet-corn", "popcorn", "okra", "sunflower", "snap-bean-pole", "lima-bean-pole"];   // EGH ch. 16: corn, okra, sunflowers, trellised vines
const CORN = ["sweet-corn", "popcorn"];
const WALNUT_HURT = ["tomato", "pepper", "potato", "eggplant", "asparagus", "rhubarb"];         // UW Extension's list
const WALNUT_FT = 60, ROT_YEARS = 3, CORN_ROWS = 2, BED_PX = 64;   // BED_PX: a bed's square on screen at most this many pixels
// GARDENMAPFIRST (her words 2026-12-03, first try on a tablet: "the garden map isnt allowing me to actually click"; the grid filled
// the first screen and the things to place sat below it): a grid is drawn no taller than CAP, so the tray, the how-to line and the
// grid share the first screen at 768 × 1024 and 1024 × 768. Zoom still makes it bigger; it then scrolls inside its own frame.
const CAP = "min(44vh,500px)";

// ── small helpers ──
const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const J = v => JSON.stringify(v);
const plainObj = v => !!v && typeof v === "object" && !Array.isArray(v);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function clone(v) { return v == null ? v : JSON.parse(JSON.stringify(v)); }
function n1(v) { return String(Math.round(v * 10) / 10); }
function textOk(v, max) { return typeof v === "string" && !!v.trim() && v.length <= max && v === v.trim() && !/[\u0000-\u001f<>]/.test(v); }
function yearOk(v) { return typeof v === "string" && /^\d{4}$/.test(v) && +v >= 1900 && +v <= 2200; }
function keysOf(c) { return c ? [c.id, c._base].filter(Boolean) : []; }
function cropIs(c, L) { return keysOf(c).some(k => L.indexOf(k) >= 0); }
function label(c) { return c ? (c.emoji ? c.emoji + " " : "") + (c.name || "A crop") : "🌱 A crop"; }

// ── geometry (feet; the yard and every bed are drawn with north at the top) ──
function sized(s) { return !!s && +s.w > 0 && +s.l > 0; }
function kindOf(s) { const SP = SPX(); return SP && s ? SP.kindOf(s.kind) : null; }
function growing(s) { const K = kindOf(s); return !!(K && K.grow); }
function gridable(s) { const K = kindOf(s); return !!(K && K.grow && !K.indoor && !K.many && sized(s)); }   // a bed-like space with a size
function onYardKind(s) { const K = kindOf(s); return !!(K && !K.indoor); }                                 // a light shelf is indoors
function gridSize(s) { return { cols: Math.ceil(+s.w - 1e-9), rows: Math.ceil(+s.l - 1e-9) }; }          // squares, own frame
function dispSize(s) { const G = gridSize(s); return s.turn === true ? { W: +s.l, H: +s.w, cols: G.rows, rows: G.cols } : { W: +s.w, H: +s.l, cols: G.cols, rows: G.rows }; }
function onYard(s) { return !!s && Number.isInteger(s.x) && Number.isInteger(s.y); }
// yardBox(s) → {x, y, w, h, real}: the space's rectangle on the yard. real false: no width and length, drawn as a stand-in
function yardBox(s) {
  let w, h, real = true;
  if (sized(s)) { w = +s.w; h = +s.l; }
  else if (+s.sqft > 0) { w = h = Math.max(1, Math.round(Math.sqrt(+s.sqft) * 10) / 10); real = false; }
  else { w = h = 3; real = false; }
  if (s.turn === true) { const t = w; w = h; h = t; }
  return { x: onYard(s) ? s.x : 0, y: onYard(s) ? s.y : 0, w, h, real };
}
// the bed's own frame ⇄ north-up on the screen. turn = a quarter-turn clockwise: the space's top-left corner goes top-right.
function toDisp(c, s) { if (!s || s.turn !== true) return { x: c.x, y: c.y, w: c.w, h: c.h }; const R = gridSize(s).rows; return { x: R - (c.y + c.h), y: c.x, w: c.h, h: c.w }; }
function fromDisp(d, s) { if (!s || s.turn !== true) return { x: d.x, y: d.y, w: d.w, h: d.h }; const R = gridSize(s).rows; return { x: d.y, y: R - d.x - d.w, w: d.h, h: d.w }; }
function clampRect(c, cols, rows) {
  const w = clamp(Math.round(c.w), 1, cols), h = clamp(Math.round(c.h), 1, rows);
  return { x: clamp(Math.round(c.x), 0, cols - w), y: clamp(Math.round(c.y), 0, rows - h), w, h };
}
function overlap(a, b) { return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h; }
function rectDist(px, py, r) { const dx = Math.max(r.x - px, 0, px - (r.x + r.w)), dy = Math.max(r.y - py, 0, py - (r.y + r.h)); return Math.sqrt(dx * dx + dy * dy); }
function cellsOk(c, s) {
  if (!plainObj(c) || Object.keys(c).length !== 4 || CELL_KEYS.some(k => !(k in c)) || !sized(s)) return false;
  const G = gridSize(s);
  return isInt(c.x, 0, G.cols - 1) && isInt(c.y, 0, G.rows - 1) && isInt(c.w, 1, G.cols) && isInt(c.h, 1, G.rows) &&
    c.x + c.w <= G.cols && c.y + c.h <= G.rows && c.w * c.h <= LIM.cells;
}

// ── plants in squares: gardenspaces.js's spacing and fit maths, given the squares as a little bed (one copy, no drift) ──
function spacing(c) { const SP = SPX(); return SP ? SP.spacingOf(c) : null; }
function cellFit(c, cells) { const SP = SPX(); return SP && cells ? SP.cellsFit(cells, SP.spacingOf(c)) : null; }   // gardenspaces.js's one copy
function isRowCrop(c) { const SP = SPX(); return !!SP && SP.fit({ kind: "bed", w: 4, l: 4 }, SP.spacingOf(c)).why === "perfoot"; }
function footOf(c) { const sp = spacing(c); return !sp || sp.by !== "in" ? 1 : Math.max(1, Math.ceil(sp.hi / 12 - 1e-9)); }   // one plant's squares each way
// defaultCells(crop, space, taken[own rects]) → own-frame squares for a newly dropped planting: one plant's room (a row the
// long way for a crop sown thickly in rows), in the first free spot from the top-left
function defaultCells(c, s, taken) {
  const G = gridSize(s); let w, h;
  if (isRowCrop(c)) { if (G.cols >= G.rows) { w = G.cols; h = 1; } else { w = 1; h = G.rows; } }
  else { w = h = Math.min(footOf(c), G.cols, G.rows); }   // square: one plant's room, held to the bed
  w = Math.min(w, G.cols); h = Math.min(h, G.rows);
  for (let y = 0; y + h <= G.rows; y++) for (let x = 0; x + w <= G.cols; x++) { const r = { x, y, w, h }; if (!(taken || []).some(t => overlap(t, r))) return r; }
  return { x: 0, y: 0, w, h };
}
// grown(crop) → {ft, sure, src, words}: a perennial's or tree's full-grown width, for drawing it
function grown(c) {
  const sp = spacing(c);
  if (sp && sp.by === "in") return { ft: Math.max(1, Math.ceil(sp.hi / 12 - 1e-9)), sure: sp.sure, src: sp.src, words: "from its spacing, " + (sp.lo === sp.hi ? n1(sp.lo) : n1(sp.lo) + "–" + n1(sp.hi)) + " inches between plants" };
  const sz = c && c.size;
  if (sz && sz.v != null) {
    const t = typeof sz.v === "string" ? sz.v : plainObj(sz.v) ? Object.keys(sz.v).map(k => sz.v[k]).join("; ") : "";
    const wide = /(\d+(?:\.\d+)?)(?:\s*[–-]\s*(\d+(?:\.\d+)?))?\s*ft wide/.exec(t);
    let ft = wide ? +(wide[2] || wide[1]) : 0;
    if (!ft) { const re = /(\d+(?:\.\d+)?)(?:\s*[–-]\s*(\d+(?:\.\d+)?))?\s*ft\b/g; let m; while ((m = re.exec(t))) ft = Math.max(ft, +(m[2] || m[1])); }
    if (ft > 0) return { ft: Math.min(LIM.side, Math.ceil(ft)), sure: sz.sure || "guess", src: sz.src, words: "from its size in the crop list (" + t + "), the biggest figure given" };
  }
  return { ft: 1, sure: null, src: null, words: "the crop list gives no full-grown size, so it is drawn as one square" };
}
function isPerennial(c) { return !!c && (c.kind === "perennial" || c.life === "perennial" || /^(tree-fruit|nut|vine|small-fruit|perennial-veg)$/.test(String(c.group || ""))); }

// ── years: a layer is read from the records, never stored ──
function alive(p, Y) { return !!p && yearOk(p.planted) && +p.planted <= Y && !(p.gone && Y >= +p.gone); }
function yearsList(d, thisYear) {
  const S = new Set([thisYear, thisYear + 1]), P = d.plantings || {}, M = d.perms || {};
  Object.keys(P).forEach(k => { const y = +(P[k] || {}).year; if (isInt(y, 1900, 2200)) S.add(y); });
  Object.keys(M).forEach(k => { if (M[k] && yearOk(M[k].planted)) S.add(+M[k].planted); });
  return [...S].sort((a, b) => a - b);
}
function plantsIn(d, sid, Y) { const P = d.plantings || {}; return Object.keys(P).filter(k => P[k] && P[k].crop && P[k].space === sid && +P[k].year === +Y).sort(); }
function permsIn(d, sid, Y) { const M = d.perms || {}; return Object.keys(M).filter(k => M[k] && M[k].space === sid && alive(M[k], +Y)).sort(); }
function spacesFor(d, Y, thisYear) {   // the family's order; a put-away space only on an earlier year it was used in
  const SP = SPX(); if (!SP) return [];
  return SP.list(d.spaces, true).filter(s => !s.hid || (+Y < thisYear && (plantsIn(d, s.sid, Y).length || permsIn(d, s.sid, Y).length)));
}

// ── checks (garden.js's put() calls putOk before every write to these paths) ──
// spaceRecOk(rec): gardenspaces.js's own record check, plus the map's x, y, turn
function spaceRecOk(r) {
  const SP = SPX();
  if (!SP || !plainObj(r)) return false;
  const b = clone(r); delete b.x; delete b.y; delete b.turn;
  if (!SP.recOk(b)) return false;
  if (("x" in r) !== ("y" in r)) return false;
  if ("x" in r && !(isInt(r.x, 0, LIM.yard) && isInt(r.y, 0, LIM.yard))) return false;
  if ("turn" in r && r.turn !== true) return false;
  return true;
}
function permOk(r, ctx) {
  if (!plainObj(r) || Object.keys(r).some(k => PERM_KEYS.indexOf(k) < 0 || r[k] === null || r[k] === undefined)) return false;
  if (typeof r.crop !== "string" || !CROP_RE.test(r.crop) || !yearOk(r.planted)) return false;
  const kc = ctx && typeof ctx.crop === "function" ? ctx.crop(r.crop) : null;   // the page's crop lookup: a known crop must be a perennial or tree
  if (kc && !isPerennial(kc)) return false;
  if ("variety" in r && !textOk(r.variety, LIM.name)) return false;
  if ("note" in r && !textOk(r.note, LIM.note)) return false;
  if ("gone" in r && !(yearOk(r.gone) && +r.gone >= +r.planted)) return false;
  const s = typeof r.space === "string" && SID_RE.test(r.space) ? ((ctx && ctx.spaces) || {})[r.space] : null;
  if (!s || !growing(s)) return false;
  if (("x" in r) !== ("y" in r)) return false;
  if ("x" in r) { if (!gridable(s)) return false; const G = gridSize(s); if (!isInt(r.x, 0, G.cols - 1) || !isInt(r.y, 0, G.rows - 1)) return false; }
  return true;
}
function markOk(r) {
  if (!plainObj(r) || Object.keys(r).some(k => MARK_KEYS.indexOf(k) < 0 || r[k] === null || r[k] === undefined)) return false;
  if (!MARKS.some(m => m.k === r.kind) || !isInt(r.x, 0, LIM.yard) || !isInt(r.y, 0, LIM.yard)) return false;
  if (("w" in r) !== ("l" in r) || ("w" in r && !(isInt(r.w, 1, LIM.side) && isInt(r.l, 1, LIM.side)))) return false;
  if ("name" in r && !textOk(r.name, LIM.name)) return false;
  return typeof r.ts === "number" && isFinite(r.ts) && r.ts > 0;
}
// putOk(a, val, ctx) — a = path.split("/"); ctx {can, spaces, plantings, perms, marks, year (this year)}
function putOk(a, val, ctx) {
  ctx = ctx || {};
  if (!ctx.can || !Array.isArray(a) || a[0] !== "garden") return false;
  if (a[1] === "plantings" && a.length === 4 && a[3] === "cells") {
    const p = PID_RE.test(String(a[2])) ? (ctx.plantings || {})[a[2]] : null;
    if (!plainObj(p) || !(+p.year >= +ctx.year)) return false;                 // earlier years are read-only
    if (val === null) return true;
    const s = typeof p.space === "string" && SID_RE.test(p.space) ? (ctx.spaces || {})[p.space] : null;
    return !!s && !s.hid && gridable(s) && cellsOk(val, s);
  }
  if (a[1] === "perms" && a.length === 3) return PERM_RE.test(String(a[2])) && (val === null ? !!(ctx.perms || {})[a[2]] : permOk(val, ctx));
  if (a[1] === "marks" && a.length === 3) return MARK_RE.test(String(a[2])) && (val === null ? !!(ctx.marks || {})[a[2]] : markOk(val));
  return false;
}

// ── the writes (each returns {path, val} for the page's put(); nothing here writes) ──
function spaceAt(spaces, sid, x, y) { const s = (spaces || {})[sid]; if (!s) return null; const v = clone(s); v.x = clamp(Math.round(x), 0, LIM.yard); v.y = clamp(Math.round(y), 0, LIM.yard); return { path: "garden/spaces/" + sid, val: v, old: clone(s) }; }
function spaceTurn(spaces, sid) { const s = (spaces || {})[sid]; if (!s) return null; const v = clone(s); if (v.turn) delete v.turn; else v.turn = true; return { path: "garden/spaces/" + sid, val: v, old: clone(s) }; }
function spaceOff(spaces, sid) { const s = (spaces || {})[sid]; if (!s) return null; const v = clone(s); delete v.x; delete v.y; delete v.turn; return { path: "garden/spaces/" + sid, val: v, old: clone(s) }; }
function cellsAt(pid, cells) { return { path: "garden/plantings/" + pid + "/cells", val: cells ? { x: cells.x, y: cells.y, w: cells.w, h: cells.h } : null }; }
function permRemove(perms, id, thisYear) {
  const p = (perms || {})[id]; if (!p) return null;
  const path = "garden/perms/" + id, keep = clone(p);
  if (+p.planted >= +thisYear) return { path, val: null, keep, gone: false };
  return { path, val: Object.assign(clone(p), { gone: String(thisYear) }), keep, gone: true };
}
function markNew(kind, x, y, ts) {
  const M = MARKS.find(m => m.k === kind); if (!M) return null;
  return { kind, x: clamp(Math.round(x), 0, LIM.yard), y: clamp(Math.round(y), 0, LIM.yard), w: M.w, l: M.l, ts };
}

// ── warnings: [{k, sid, t:"plant"|"perm", id, text, src:{t,u}, sure, soft?}] — never stored, never blocking ──
function famWords(f) { return FAMILY[f] || "same plant family"; }
function dispCells(d, pid) { const p = d.plantings[pid], s = d.spaces[p.space]; return p.cells && s && sized(s) ? toDisp(p.cells, s) : null; }
function yardRect(d, t, id) {   // where a planting or perennial is on the yard, in feet; null when its space isn't on the map
  const r = t === "plant" ? d.plantings[id] : d.perms[id], s = r && d.spaces[r.space];
  if (!s || !onYard(s)) return null;
  if (t === "plant" && r.cells && gridable(s)) { const c = toDisp(r.cells, s); return { x: s.x + c.x, y: s.y + c.y, w: c.w, h: c.h }; }
  if (t === "perm" && Number.isInteger(r.x) && gridable(s)) { const c = toDisp({ x: r.x, y: r.y, w: 1, h: 1 }, s); return { x: s.x + c.x, y: s.y + c.y, w: 1, h: 1 }; }
  const b = yardBox(s); return { x: b.x, y: b.y, w: b.w, h: b.h };
}
function warnings(data, Y, cropOf, opt) {
  const d = { spaces: data.spaces || {}, plantings: data.plantings || {}, perms: data.perms || {}, marks: data.marks || {} };
  const crop = id => { try { return cropOf ? cropOf(id) : null; } catch (e) { return null; } };
  const out = [], P = d.plantings, srcName = (opt && opt.srcName) || (() => "the crop list's source");
  const mine = Object.keys(P).filter(k => P[k] && P[k].crop && +P[k].year === +Y && d.spaces[P[k].space]).sort();
  mine.forEach(pid => {
    const p = P[pid], c = crop(p.crop), nm = label(c);
    // 1. the same family in the same squares less than 3 years apart (EGH ch. 16: no more often than once every 3 years)
    if (c && c.family) Object.keys(P).forEach(o => {
      const q = P[o]; if (!q || o === pid || q.space !== p.space) return;
      const gap = +Y - (+q.year); if (!(gap >= 1 && gap < ROT_YEARS)) return;
      const qc = crop(q.crop); if (!qc || qc.family !== c.family) return;
      const both = p.cells && q.cells, hit = both && overlap(p.cells, q.cells);
      if (both && !hit) return;
      out.push({ k: "rotate", sid: p.space, t: "plant", id: pid, soft: !both, src: SRC.egh16, sure: SRC.egh16.sure,
        text: nm + ": the " + famWords(c.family) + " (" + label(qc) + ") grew " + (both ? "in these squares" : "in this space") + " in " + q.year + "." +
          (both ? "" : " Its squares weren't marked, so it may have been a different spot.") + " Grow a family in the same spot no more than once every 3 years; it keeps soil diseases and pests down." });
    });
    const dc = dispCells(d, pid);
    // 2. a tall crop on the south side of a shorter one (EGH ch. 16: tall crops and trellised vines go on the north side)
    if (dc && cropIs(c, TALL)) mine.forEach(o => {
      if (o === pid || P[o].space !== p.space) return;
      const oc = crop(P[o].crop), od = dispCells(d, o);
      if (!od || cropIs(oc, TALL)) return;
      if (dc.x < od.x + od.w && od.x < dc.x + dc.w && dc.y >= od.y + od.h)
        out.push({ k: "tall", sid: p.space, t: "plant", id: pid, src: SRC.egh16, sure: SRC.egh16.sure,
          text: nm + " is on the south side of " + label(oc) + " and will grow taller, so it may shade it. Tall crops go on the north side." });
    });
    // 3. corn in one or two long rows (wind carries corn pollen; a block of short rows fills the ears)
    if (p.cells && cropIs(c, CORN)) {
      const sh = Math.min(p.cells.w, p.cells.h), lg = Math.max(p.cells.w, p.cells.h);
      if (sh <= CORN_ROWS && lg > sh) out.push({ k: "corn", sid: p.space, t: "plant", id: pid, src: SRC.corn, sure: SRC.corn.sure,
        text: nm + " is " + (sh === 1 ? "one row" : "two rows") + " across here. Wind carries corn's pollen, so a block of short rows (at least 3–5 across) fills the ears better than long rows." });
    }
  });
  // 4. blueberries need acid soil — a planting or a perennial alive this year
  const acid = (t, id, sid, c) => {
    if (!c || !(c.family === "Ericaceae" || keysOf(c).some(k => /^blueberr/.test(k)))) return;
    const so = c.soil && typeof c.soil.v === "string" ? c.soil : null;
    out.push({ k: "acid", sid, t, id, soft: true, src: so ? { t: srcName(so.src) } : SRC.egh14, sure: so ? (so.sure || "guess") : SRC.egh14.sure,
      text: label(c) + " needs acid soil (" + (so ? so.v : "pH about 4.5–4.8") + "). In clay soil getting there is a big job — test the soil before planting." });
  };
  mine.forEach(pid => acid("plant", pid, P[pid].space, crop(P[pid].crop)));
  const perms = Object.keys(d.perms).filter(k => alive(d.perms[k], +Y) && d.spaces[d.perms[k].space]).sort();
  perms.forEach(id => acid("perm", id, d.perms[id].space, crop(d.perms[id].crop)));
  // 5. near a black walnut tree (only when a walnut marker is on the map)
  const nuts = Object.keys(d.marks).filter(k => d.marks[k] && d.marks[k].kind === "walnut" && Number.isInteger(d.marks[k].x)).sort();
  if (nuts.length) [["plant", mine], ["perm", perms]].forEach(([t, L]) => L.forEach(id => {
    const r = t === "plant" ? P[id] : d.perms[id], c = crop(r.crop);
    if (!c || !(cropIs(c, WALNUT_HURT) || c.family === "Solanaceae")) return;
    const box = yardRect(d, t, id); if (!box) return;
    let best = Infinity;
    nuts.forEach(m => { const M = d.marks[m], w = +M.w || 1, l = +M.l || 1; best = Math.min(best, rectDist(M.x + w / 2, M.y + l / 2, box)); });
    if (best < WALNUT_FT) out.push({ k: "walnut", sid: r.space, t, id, src: SRC.walnut, sure: SRC.walnut.sure, ft: Math.round(best),
      text: label(c) + " is about " + Math.round(best) + " ft from the black walnut tree" + (best >= 50 ? ", near the edge of its roots" : "") +
        ". Walnut roots reach about 50–60 ft and hurt tomatoes, peppers, potatoes, eggplant, asparagus and rhubarb; a raised bed with a liner helps." });
  }));
  return out;
}

// ── the screen: state lives here, in memory only ──
let page = null, drag = null, suppress = false;
const ui = { view: "yard", sid: null, year: null, sel: null, adding: null, permForm: null, zoom: 1, room: 0, msg: "", nudge: false };
function reset() { Object.assign(ui, { view: "yard", sid: null, year: null, sel: null, adding: null, permForm: null, zoom: 1, room: 0, msg: "", nudge: false }); drag = null; suppress = false; }
const call = (k, d, ...a) => { try { return page && typeof page[k] === "function" ? page[k](...a) : d; } catch (e) { return d; } };
function D() { const d = call("data", null) || {}; return { spaces: d.spaces || {}, plantings: d.plantings || {}, perms: d.perms || {}, marks: d.marks || {} }; }
const thisYear = () => +call("year", 0) || 2000;
const curYear = () => ui.year || thisYear();
const can = () => !!call("can", false);
const editable = () => can() && curYear() >= thisYear();
const crop = id => call("crop", null, id);
const badge = (s, src) => call("badge", "", s, src) || "";
function redraw() { call("redraw", null); }
function busy() { return !!drag; }
function write(path, val) { const ok = !!call("write", false, path, val); if (!ok) ui.msg = "That didn't save. Try again."; else ui.msg = ""; return ok; }
function setUndo(u) { call("undo", null, u); }

// ── what a tap, a drop or a button does (the DOM layer below only turns events into these) ──
function curSpace() { const d = D(), s = ui.sid && d.spaces[ui.sid]; return s && gridable(s) ? s : null; }
function placePlant(pid, X, Y) {   // X, Y: the display square for its top-left
  const d = D(), p = d.plantings[pid], s = p && d.spaces[p.space]; if (!s || !gridable(s)) return false;
  const taken = plantsIn(d, p.space, +p.year).filter(o => o !== pid && d.plantings[o].cells).map(o => d.plantings[o].cells);
  const own = p.cells || defaultCells(crop(p.crop), s, taken), dc = toDisp(own, s), S = dispSize(s);
  const nd = clampRect({ x: X, y: Y, w: dc.w, h: dc.h }, S.cols, S.rows), w = cellsAt(pid, fromDisp(nd, s));
  return write(w.path, w.val);
}
function placePerm(id, X, Y) {
  const d = D(), r = d.perms[id], s = r && d.spaces[r.space]; if (!s || !gridable(s)) return false;
  const S = dispSize(s), o = fromDisp({ x: clamp(X, 0, S.cols - 1), y: clamp(Y, 0, S.rows - 1), w: 1, h: 1 }, s);
  return write("garden/perms/" + id, Object.assign(clone(r), { x: o.x, y: o.y }));
}
function placeSpace(sid, X, Y) { const w = spaceAt(D().spaces, sid, Math.max(0, X), Math.max(0, Y)); return !!w && write(w.path, w.val); }
function placeMark(id, X, Y) { const m = D().marks[id]; if (!m) return false; return write("garden/marks/" + id, Object.assign(clone(m), { x: clamp(X, 0, LIM.yard), y: clamp(Y, 0, LIM.yard) })); }
function newMark(kind, X, Y) {
  const M = MARKS.find(m => m.k === kind); if (!M) return false;
  const r = markNew(kind, X - Math.floor(M.w / 2), Y - Math.floor(M.l / 2), +call("now", 0) || 1);
  return write("garden/marks/" + call("id", "mk-x", "mk-"), r);
}
function newPerm(f, X, Y) {
  const s = curSpace(); if (!s || !f) return false;
  const r = { crop: f.crop, space: ui.sid, planted: f.planted };
  if (f.variety) r.variety = f.variety;
  if (f.note) r.note = f.note;
  if (X != null) { const S = dispSize(s), o = fromDisp({ x: clamp(X, 0, S.cols - 1), y: clamp(Y, 0, S.rows - 1), w: 1, h: 1 }, s); r.x = o.x; r.y = o.y; }
  const id = call("id", "pm-x", "pm-"), ok = write("garden/perms/" + id, r);
  if (ok) { ui.sel = X != null ? { t: "perm", id } : null; setUndo({ path: "garden/perms/" + id, val: null, text: "＋ " + label(crop(f.crop)) }); }
  return ok;
}
// dropAt(kind, id, X, Y): a drag ended (or a tap placed something) with the item's top-left (a perennial: its own square) at X, Y
function dropAt(kind, id, X, Y) {
  if (!editable()) return false;
  X = Math.round(X); Y = Math.round(Y); ui.nudge = false;
  let ok = false;
  if (kind === "space" || kind === "tray-space") ok = placeSpace(id, X, Y);
  else if (kind === "mark") ok = placeMark(id, X, Y);
  else if (kind === "tray-mark") ok = newMark(id, X, Y);
  else if (kind === "plant" || kind === "tray-plant") ok = placePlant(id, X, Y);
  else if (kind === "perm" || kind === "tray-perm") ok = placePerm(id, X, Y);
  if (ok && /^tray-(space|plant|perm)$/.test(kind)) ui.sel = { t: kind.slice(5), id };
  ui.adding = null;
  redraw();
  return ok;
}
// tapSquare(X, Y): a square of the grid on screen was tapped (the no-drag way to place or move)
function tapSquare(X, Y) {
  if (!editable()) return false;
  const A = ui.adding, S = ui.sel;
  ui.nudge = false;
  if (A) {
    if (A.t === "newperm") { const ok = newPerm(A, X, Y); ui.adding = null; redraw(); return ok; }
    if (A.t === "newmark") return dropAt("tray-mark", A.k, X, Y);
    return dropAt("tray-" + A.t, A.id, X, Y);
  }
  if (S) return dropAt(S.t, S.id, X, Y);
  ui.nudge = true; redraw(); return false;   // GARDENMAPFIRST: nothing chosen — never silent; the how-to line says what to do
}
function selPos() {   // the selected item's top-left on the current grid (display), for the arrow buttons
  const d = D(), S = ui.sel; if (!S) return null;
  if (S.t === "space") { const s = d.spaces[S.id]; return s && onYard(s) ? { x: s.x, y: s.y } : null; }
  if (S.t === "mark") { const m = d.marks[S.id]; return m ? { x: m.x, y: m.y } : null; }
  if (S.t === "plant") { const p = d.plantings[S.id], s = p && d.spaces[p.space]; return p && p.cells && s ? toDisp(p.cells, s) : null; }
  if (S.t === "perm") { const r = d.perms[S.id], s = r && d.spaces[r.space]; return r && Number.isInteger(r.x) && s ? toDisp({ x: r.x, y: r.y, w: 1, h: 1 }, s) : null; }
  return null;
}
function moveSel(dx, dy) { const p = selPos(); return p ? dropAt(ui.sel.t, ui.sel.id, p.x + dx, p.y + dy) : false; }
function sizeSel(dw, dh) {
  if (!editable() || !ui.sel || ui.sel.t !== "plant") return false;
  const d = D(), p = d.plantings[ui.sel.id], s = p && d.spaces[p.space]; if (!p || !p.cells || !s) return false;
  const c = toDisp(p.cells, s), S = dispSize(s), nd = clampRect({ x: c.x, y: c.y, w: c.w + dw, h: c.h + dh }, S.cols, S.rows);
  const w = cellsAt(ui.sel.id, fromDisp(nd, s)), ok = write(w.path, w.val); redraw(); return ok;
}
function takeOff() {   // the selected thing leaves the grid or the map, or is removed — with ↩ Undo
  if (!editable() || !ui.sel) return false;
  const d = D(), S = ui.sel; let ok = false;
  if (S.t === "plant") { const p = d.plantings[S.id]; if (p && p.cells) { const w = cellsAt(S.id, null), was = clone(p.cells); ok = write(w.path, null); if (ok) setUndo({ path: w.path, val: was, text: "Took " + label(crop(p.crop)) + " off the grid." }); } }
  else if (S.t === "space") { const w = spaceOff(d.spaces, S.id); ok = !!w && write(w.path, w.val); if (ok) setUndo({ path: w.path, val: w.old, text: "Took " + w.old.name + " off the map." }); }
  else if (S.t === "perm") { const R = permRemove(d.perms, S.id, thisYear()); ok = !!R && write(R.path, R.val); if (ok) setUndo({ path: R.path, val: R.keep, text: "🗑 Removed " + label(crop(R.keep.crop)) + (R.gone ? " — earlier years still show it." : ".") }); }
  else if (S.t === "mark") { const m = d.marks[S.id]; ok = !!m && write("garden/marks/" + S.id, null); if (ok) setUndo({ path: "garden/marks/" + S.id, val: clone(m), text: "🗑 Removed the " + (MARKS.find(x => x.k === m.kind) || {}).t.toLowerCase() + "." }); }
  if (ok) ui.sel = null;
  redraw(); return ok;
}
function turnSel() { if (!editable() || !ui.sel || ui.sel.t !== "space") return false; const w = spaceTurn(D().spaces, ui.sel.id), ok = !!w && write(w.path, w.val); redraw(); return ok; }
function markSize(id, w, l) {
  if (!editable()) return false;
  const m = D().marks[id]; if (!m) return false;
  if (!(isInt(w, 1, LIM.side) && isInt(l, 1, LIM.side))) { ui.msg = "Width and length are whole feet, from 1 to " + LIM.side + "."; redraw(); return false; }
  const ok = write("garden/marks/" + id, Object.assign(clone(m), { w, l })); redraw(); return ok;
}
function clean(v, max) { return String(v == null ? "" : v).replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, max).trim(); }
// permEdit(id, {variety, note}) — a perennial's variety and note as typed; empty takes it away. One whole record, ↩ Undo.
function permEdit(id, v) {
  if (!editable()) return false;
  const r = D().perms[id]; if (!r) return false;
  const old = clone(r), n = clone(r), vr = clean(v && v.variety, LIM.name), nt = clean(v && v.note, LIM.note);
  if (vr) n.variety = vr; else delete n.variety;
  if (nt) n.note = nt; else delete n.note;
  if (J(n) === J(old)) { redraw(); return false; }
  const ok = write("garden/perms/" + id, n);
  if (ok) setUndo({ path: "garden/perms/" + id, val: old, text: "✏️ Changed " + label(crop(r.crop)) + "." });
  redraw(); return ok;
}
function permFormGo(v, place) {   // v {crop, variety, planted} as typed; place: tap a square next, else straight into the side list
  const c = crop(v.crop), y = String(v.planted || "").trim(), vr = clean(v.variety, LIM.name);
  if (!c || !isPerennial(c)) { ui.msg = "Pick which perennial or tree it is."; redraw(); return false; }
  if (!yearOk(y) || +y > thisYear() + 1) { ui.msg = "The year it was planted: four numbers, like " + thisYear() + "."; redraw(); return false; }
  const f = { t: "newperm", crop: c.id, planted: y, variety: vr, note: clean(v.note, LIM.note) };
  ui.permForm = null; ui.msg = "";
  if (place) { ui.adding = f; redraw(); return true; }
  const ok = newPerm(f); redraw(); return ok;
}
function act(name, ds) {
  ds = ds || {};
  const was = ui.msg; ui.msg = ""; ui.nudge = false;
  switch (name) {
    case "back": case "spaces": reset(); call("back", null); if (name === "spaces") seeSpaces(); return;
    case "view": ui.view = ds.v === "bed" ? "bed" : "yard"; if (ds.sid) ui.sid = ds.sid; ui.sel = null; ui.adding = null; ui.permForm = null; break;
    case "sel": ui.sel = ui.sel && ui.sel.t === ds.t && ui.sel.id === ds.id ? ui.sel : { t: ds.t, id: ds.id }; ui.adding = null; break;
    case "tray": ui.adding = editable() ? { t: ds.t, id: ds.id } : null; ui.sel = null; break;
    case "addmark": ui.adding = editable() ? { t: "newmark", k: ds.k } : null; ui.sel = null; break;
    case "addperm": ui.permForm = editable() ? {} : null; ui.sel = null; ui.adding = null; break;
    case "permno": ui.permForm = null; ui.adding = null; break;
    case "done": ui.sel = null; ui.adding = null; break;
    case "open": if (ds.sid) { ui.view = "bed"; ui.sid = ds.sid; ui.sel = null; } break;
    case "zoom": ui.zoom = clamp(ui.zoom * (ds.d === "in" ? 1.5 : 1 / 1.5), 1, 5); break;
    case "room": ui.room = Math.min(ui.room + 20, LIM.yard + 1); break;
    case "mv": return moveSel(+ds.dx || 0, +ds.dy || 0);
    case "size": return sizeSel(+ds.dw || 0, +ds.dh || 0);
    case "off": return takeOff();
    case "turn": return turnSel();
    case "picture": if (can()) call("picture", null); return;
    default: ui.msg = was;
  }
  redraw();
}

// ── HTML ──
const sureText = s => SURE_WORDS[s] || "a best guess";
function srcLine(w) { const u = w.src && w.src.u; return '<span class="gdmp-src">📗 Where this comes from: ' + (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(w.src.t) + "</a>" : esc((w.src && w.src.t) || "a named source")) + " — " + esc(sureText(w.sure)) + "</span>"; }
function warnHTML(L) { return L.map(w => '<div class="gdmp-warn' + (w.soft ? " soft" : "") + '">' + (w.soft ? "ℹ️ " : "⚠️ ") + esc(w.text) + (w.k === "walnut" ? " " + badge("calc") : "") + srcLine(w) + "</div>").join(""); }
function pct(v, of) { return (Math.round(v / of * 100000) / 1000) + "%"; }
function gridBox(kind, W, H, inner, ro) {
  const minor = W <= 80 && H <= 80 ? 1 : W <= 300 ? 5 : 10, major = minor * 10;
  const bs = pct(minor, W) + " " + pct(minor, H) + "," + pct(minor, W) + " " + pct(minor, H) + "," + pct(major, W) + " " + pct(major, H) + "," + pct(major, W) + " " + pct(major, H);
  const wide = Math.round(ui.zoom * 100) + "%", px = kind === "bed" ? Math.round(W * BED_PX * ui.zoom) + "px," : "";   // a bed's squares stay hand-sized
  const fit = "calc(" + CAP + " * " + Math.round(W / H * ui.zoom * 1000) / 1000 + ")";   // GARDENMAPFIRST: as wide as fits CAP tall (zoom ×)
  const under = kind === "yard" ? call("under", "", W, H) : "";   // GARDENMAPPHOTO: her picture under the grid lines, or nothing
  return '<div class="gdmp-scroll"><div class="gdmp-box" style="width:min(' + wide + "," + px + fit + ')"><div class="gdmp-ar" style="padding-bottom:' + pct(H, W) + '">' + (under ? '<div class="gdmp-under">' + under + "</div>" : "") +
    '<div class="gdmp-grid ' + kind + (ro ? " ro" : "") + '" data-grid="' + kind + '" data-gw="' + W + '" data-gh="' + H + '" style="background-size:' + bs + '">' + inner + "</div></div></div></div>" +
    '<div class="gdmp-note">North is at the top. ' + (minor === 1 ? "Each square is 1 foot" : "Each small square is " + minor + " feet") + "; darker lines every " + major + " feet.</div>";
}
function itemHTML(o) {   // o {t, id, x, y, w, h, W, H, cls, text, aria, drag, dx?, dy?}
  const S = ui.sel && ui.sel.t === o.t && ui.sel.id === o.id;
  return '<button type="button" class="gdmp-it ' + (o.cls || "") + (S ? " sel" : "") + (o.drag ? "" : " ro") + '" data-act="sel" data-t="' + o.t + '" data-id="' + esc(o.id) + '"' +
    (o.drag ? ' data-drag="' + o.t + '"' : "") + ' data-x="' + (o.dx != null ? o.dx : o.x) + '" data-y="' + (o.dy != null ? o.dy : o.y) + '"' +
    ' style="left:' + pct(o.x, o.W) + ";top:" + pct(o.y, o.H) + ";width:" + pct(Math.max(0.6, Math.min(o.w, o.W - o.x)), o.W) + ";height:" + pct(Math.max(0.6, Math.min(o.h, o.H - o.y)), o.H) + '"' +
    ' aria-label="' + esc(o.aria) + '"' + (S ? ' aria-pressed="true"' : "") + "><span>" + esc(o.text) + "</span></button>";
}
function chip(t, id, text, act, drag) {
  const A = ui.adding, on = !!A && (t === "mark" ? A.t === "newmark" && A.k === id : A.t === t && A.id === id);
  return '<button type="button" class="gdmp-chip' + (on ? " on" : "") + '" data-act="' + act + '" data-t="' + t + '" data-id="' + esc(id) + '" data-k="' + esc(id) + '"' + (drag ? ' data-drag="' + drag + '"' : "") + ">" + esc(text) + "</button>";
}
function btn(text, a, more, aria) { return '<button type="button" class="gdmp-btn" data-act="' + a + '"' + (more || "") + (aria ? ' aria-label="' + esc(aria) + '"' : "") + ">" + text + "</button>"; }
function arrows() {
  return btn("◀", "mv", ' data-dx="-1" data-dy="0"', "Move 1 foot west") + btn("▲", "mv", ' data-dx="0" data-dy="-1"', "Move 1 foot north") +
    btn("▼", "mv", ' data-dx="0" data-dy="1"', "Move 1 foot south") + btn("▶", "mv", ' data-dx="1" data-dy="0"', "Move 1 foot east");
}
// GARDENMAPFIRST: the one-line how-to right above the grid, by state (the hub's words 2026-12-03); after a tap on an empty square
// with nothing chosen (ui.nudge) it is the alert, and the tap handler scrolls it into sight
function thingName(d, o) {
  if (o.t === "newmark" || o.t === "mark") { const m = o.t === "mark" ? d.marks[o.id] || {} : { kind: o.k }, M = MARKS.find(x => x.k === m.kind) || {}; return M.em + " " + (m.name || M.t); }
  if (o.t === "space") return d.spaces[o.id] ? spaceName(d.spaces[o.id]) : "";
  return label(crop(o.t === "newperm" ? o.crop : ((o.t === "plant" ? d.plantings : d.perms)[o.id] || {}).crop));
}
function howTo(d, noun) {   // noun: what waits above to be placed ("one of your spaces"), or "" when everything is placed
  const o = ui.adding || ui.sel;
  return o ? "Now tap the square where " + thingName(d, o) + " goes — or drag it." : noun ? "Tap " + noun + " above, then tap where it goes." : "Tap a thing to move it.";
}
function howHTML(d, noun) { return '<div class="gdmp-how' + (ui.nudge ? ' nudge" role="alert' : "") + '" tabindex="-1">' + (ui.nudge ? "👆 " : "") + esc(howTo(d, noun)) + "</div>"; }
function spaceName(s) { const K = kindOf(s) || {}; return (K.em || "🧺") + " " + s.name; }
function plantWords(d, pid) {   // "2 × 2 ft — up to about 1 plant fits" for a planting with squares
  const p = d.plantings[pid], c = crop(p.crop), s = d.spaces[p.space];
  if (!p.cells || !s) return "not on the grid yet";
  const SP = SPX();
  return (SP && SP.squaresWords(s, p.cells, SP.spacingOf(c))) || "not on the grid yet";   // the same words as the Spaces card (gardenspaces.js)
}
function yardHTML(d, Y, ro, W8, pan) {
  const ty = thisYear(), L = spacesFor(d, Y, ty).filter(onYardKind), placed = L.filter(onYard), marks = Object.keys(d.marks).filter(k => markOk(d.marks[k])).sort();
  let W = 40, H = 30;
  placed.forEach(s => { const b = yardBox(s); W = Math.max(W, b.x + b.w + 10); H = Math.max(H, b.y + b.h + 10); });
  marks.forEach(k => { const m = d.marks[k]; W = Math.max(W, m.x + (m.w || 1) + 10); H = Math.max(H, m.y + (m.l || 1) + 10); });
  // the yard grows to 10 ft past the farthest thing on it; ↘ More room adds 20 ft east and south at a time (the hub's check
  // 2026-12-03: "a real yard must fit"), on this screen only — nothing is stored, up to 1000 ft
  const um = call("underMin", null); if (um) { W = Math.max(W, +um.w || 0); H = Math.max(H, +um.h || 0); }   // GARDENMAPPHOTO: the picture's yard shows whole
  W = Math.min(Math.ceil(W) + ui.room, LIM.yard + 1); H = Math.min(Math.ceil(H) + ui.room, LIM.yard + 1);
  let inner = "";
  marks.forEach(k => { const m = d.marks[k], M = MARKS.find(x => x.k === m.kind);
    inner += itemHTML({ t: "mark", id: k, x: m.x, y: m.y, w: m.w || 1, h: m.l || 1, W, H, cls: "mk " + m.kind, text: M.em + " " + (m.name || M.t), drag: !ro,
      aria: (m.name || M.t) + ", " + (m.w || 1) + " by " + (m.l || 1) + " feet, " + m.x + " feet from the west edge and " + m.y + " feet from the north edge" }); });
  placed.forEach(s => { const b = yardBox(s), n = plantsIn(d, s.sid, Y).length + permsIn(d, s.sid, Y).length, warn = W8.some(w => w.sid === s.sid && !w.soft);
    inner += itemHTML({ t: "space", id: s.sid, x: b.x, y: b.y, w: b.w, h: b.h, W, H, cls: "sp" + (b.real ? "" : " nosize") + (warn ? " warn" : ""), drag: !ro,
      text: (warn ? "⚠️ " : "") + spaceName(s) + (n ? " · " + n + " growing" : ""),
      aria: spaceName(s) + (b.real ? ", " + n1(b.w) + " by " + n1(b.h) + " feet" : ", no size yet") + ", " + b.x + " feet from the west edge and " + b.y + " feet from the north edge" + (n ? ", " + n + " growing in " + Y : "") + (warn ? ", has something to check" : "") }); });
  const off = L.filter(s => !onYard(s) && !s.hid), none = !spacesFor(d, Y, ty).length;
  let h = none ? '<div class="gdmp-panel">You haven\'t added any spaces yet. Add your beds, rows and pots under ⚙ My garden ▸ 🧺 Spaces, then come back to place them.<div class="gdmp-btns">' + btn("← Back to 🧺 Spaces", "spaces") + "</div></div>" : "";
  if (!ro && off.length) h += '<div class="gdmp-h">Not on the map yet</div><div class="gdmp-tray">' + off.map(s => chip("space", s.sid, spaceName(s), "tray", "tray-space")).join("") + "</div>";
  if (!ro) h += '<div class="gdmp-h">Add a marker</div><div class="gdmp-tray">' + MARKS.map(M => chip("mark", M.k, M.em + " " + M.t, "addmark", "tray-mark")).join("") +
    (page && typeof page.picture === "function" ? btn("🖼 Start from a picture", "picture") : "") + "</div>";   // GARDENMAPPHOTO: above the grid, with the markers
  h += pan + (ro ? "" : howHTML(d, off.length ? "one of your spaces" : none ? "a marker" : ""));
  h += gridBox("yard", W, H, inner, ro) + '<div class="gdmp-btns"><span class="gdmp-note">This yard is ' + W + " × " + H + " ft. It grows as you place things.</span> " + btn("↘ More room", "room", "", "20 more feet east and south") + "</div>";
  const nos = L.filter(s => !sized(s) && growing(s) && !(kindOf(s) || {}).many);
  if (nos.length) h += '<div class="gdmp-note">No width and length yet: ' + nos.map(s => esc(s.name)).join(", ") + ". Add them under ⚙ My garden ▸ 🧺 Spaces to draw " + (nos.length === 1 ? "it" : "them") + " at the real size.</div>";
  return h;
}
function bedHTML(d, Y, ro, W8, pan) {
  const ty = thisYear(), L = spacesFor(d, Y, ty).filter(gridable), s = ui.sid && d.spaces[ui.sid];
  let h = '<label class="gdmp-pick">Space <select class="gdmp-in" data-chg="bed"><option value="">Pick a bed</option>' + L.map(x => '<option value="' + esc(x.sid) + '"' + (x.sid === ui.sid ? " selected" : "") + ">" + esc(spaceName(x)) + "</option>").join("") + "</select></label>";
  if (!s) return h + '<div class="gdmp-note">' + (L.length ? "Pick a bed to see it in square feet." : "No bed has a width and length yet. Add them under ⚙ My garden ▸ 🧺 Spaces, and the bed opens here as a grid of square feet.") + "</div>";
  if (!gridable(s)) return h + '<div class="gdmp-note">' + esc(s.name) + " has no width and length, so there's no square-foot grid. Add them under ⚙ My garden ▸ 🧺 Spaces.</div>";
  const S = dispSize(s), pl = plantsIn(d, ui.sid, Y), pm = permsIn(d, ui.sid, Y), warnOn = (t, id) => W8.some(w => w.t === t && w.id === id && !w.soft);
  let inner = "";
  pm.forEach(id => { const r = d.perms[id]; if (!Number.isInteger(r.x)) return; const c = crop(r.crop), g = grown(c), st = toDisp({ x: r.x, y: r.y, w: 1, h: 1 }, s), half = (g.ft - 1) / 2;
    inner += itemHTML({ t: "perm", id, x: Math.max(0, st.x - half), y: Math.max(0, st.y - half), w: g.ft - Math.max(0, half - st.x), h: g.ft - Math.max(0, half - st.y), W: S.W, H: S.H, dx: st.x, dy: st.y,
      cls: "pm" + (warnOn("perm", id) ? " warn" : ""), drag: !ro, text: (warnOn("perm", id) ? "⚠️ " : "") + label(c),
      aria: label(c) + (r.variety ? " " + r.variety : "") + ", planted " + r.planted + ", about " + g.ft + " feet across when grown, standing " + st.x + " feet from the west side and " + st.y + " from the north side" }); });
  pl.forEach(pid => { const p = d.plantings[pid]; if (!p.cells || !cellsOk(p.cells, s)) return; const c = crop(p.crop), dc = toDisp(p.cells, s), row = isRowCrop(c);
    inner += itemHTML({ t: "plant", id: pid, x: dc.x, y: dc.y, w: dc.w, h: dc.h, W: S.W, H: S.H, cls: "pl" + (row ? (dc.w >= dc.h ? " row" : " row v") : "") + (warnOn("plant", pid) ? " warn" : ""), drag: !ro,
      text: (warnOn("plant", pid) ? "⚠️ " : "") + label(c), aria: label(c) + ", " + plantWords(d, pid) + ", " + dc.x + " feet from the west side and " + dc.y + " from the north side" + (warnOn("plant", pid) ? ", has something to check" : "") }); });
  h += '<div class="gdmp-note">' + esc(spaceName(s)) + " · " + n1(S.W) + " ft east–west × " + n1(S.H) + " ft north–south" + (s.turn ? " (turned on the yard map)" : "") + "</div>";
  const noP = pl.filter(pid => !cellsOk(d.plantings[pid].cells, s)), noM = pm.filter(id => !Number.isInteger(d.perms[id].x));
  if (noP.length || noM.length) h += '<div class="gdmp-h">Not on the grid yet</div><div class="gdmp-tray">' + noP.map(pid => chip("plant", pid, label(crop(d.plantings[pid].crop)), "tray", ro ? "" : "tray-plant")).join("") + noM.map(id => chip("perm", id, label(crop(d.perms[id].crop)) + " (lasts)", "tray", ro ? "" : "tray-perm")).join("") + "</div>";
  else if (!pl.length && !pm.length) h += '<div class="gdmp-note">Nothing in ' + esc(s.name) + " in " + Y + ". Give a planting this space on its own page, and it shows up here to place.</div>";
  if (!ro) h += ui.permForm ? permFormHTML() : '<div class="gdmp-btns">' + btn("＋ A perennial or tree", "addperm") + "</div>";
  return h + pan + (ro ? "" : howHTML(d, noP.length || noM.length ? "one of your plantings" : "")) + gridBox("bed", S.W, S.H, inner, ro);
}
function permFormHTML() {
  const L = (call("crops", []) || []).filter(isPerennial).sort((a, b) => String(a.name).localeCompare(String(b.name)));
  return '<div class="gdmp-panel"><b>＋ A perennial or tree</b><div class="gdmp-note">It stays in this spot every year until you remove it, drawn at its full-grown size.</div>' +
    '<label class="gdmp-pick">Which <select class="gdmp-in" data-f="pcrop"><option value="">Pick one</option>' + L.map(c => '<option value="' + esc(c.id) + '">' + esc(label(c)) + "</option>").join("") + "</select></label>" +
    '<label class="gdmp-pick">Variety <input class="gdmp-in" data-f="pvar" maxlength="' + LIM.name + '" placeholder="optional"></label>' +
    '<label class="gdmp-pick">Note <input class="gdmp-in" data-f="pnote" maxlength="' + LIM.note + '" placeholder="optional, like by the gate"></label>' +
    '<label class="gdmp-pick">Year planted <input class="gdmp-in" data-f="pyear" inputmode="numeric" maxlength="4" style="width:5em" value="' + thisYear() + '"></label>' +
    '<div class="gdmp-btns"><button type="button" class="gdmp-btn on" data-act="permgo">Place it: tap a square next</button>' + btn("Put it in the list for now", "permsave") + btn("Cancel", "permno") + "</div></div>";
}
function panelHTML(d, Y, ro, W8) {
  const S = ui.sel, A = ui.adding;
  if (A && !ro) {
    return '<div class="gdmp-panel" role="status"><b>' + esc(thingName(d, A)) + "</b> is picked." + btn("Cancel", "done") + "</div>";
  }
  if (!S) return "";
  let h = '<div class="gdmp-panel" role="status">', mine = W8.filter(w => w.t === S.t && w.id === S.id);
  if (S.t === "space") { const s = d.spaces[S.id]; if (!s) return ""; const b = yardBox(s);
    h += "<b>" + esc(spaceName(s)) + "</b><div class=\"gdmp-note\">" + (b.real ? n1(b.w) + " ft east–west × " + n1(b.h) + " ft north–south" : "No width and length yet — drawn as a stand-in. Add them under ⚙ My garden ▸ 🧺 Spaces.") + "</div>";
    h += '<div class="gdmp-btns">' + (gridable(s) ? btn("Open its grid", "open", ' data-sid="' + esc(S.id) + '"') : "") + (ro ? "" : (sized(s) ? btn("↻ Turn a quarter", "turn") : "") + arrows() + btn("Take off the map", "off")) + btn("Done", "done") + "</div>";
    mine = W8.filter(w => w.sid === S.id);
  } else if (S.t === "mark") { const m = d.marks[S.id]; if (!m) return ""; const M = MARKS.find(x => x.k === m.kind);
    h += "<b>" + M.em + " " + esc(m.name || M.t) + "</b>";
    if (!ro) h += '<div class="gdmp-btns"><label class="gdmp-pick">Width <input class="gdmp-in" data-f="mw" inputmode="numeric" maxlength="3" style="width:4em" value="' + (m.w || 1) + '"></label><label class="gdmp-pick">Length <input class="gdmp-in" data-f="ml" inputmode="numeric" maxlength="3" style="width:4em" value="' + (m.l || 1) + '"></label> feet ' + btn("Save size", "msize") + "</div>";
    h += '<div class="gdmp-btns">' + (ro ? "" : arrows() + btn("🗑 Remove", "off")) + btn("Done", "done") + "</div>";
  } else if (S.t === "plant") { const p = d.plantings[S.id]; if (!p) return ""; const c = crop(p.crop), f = p.cells ? cellFit(c, p.cells) : null;
    h += "<b>" + esc(label(c)) + "</b> · " + esc(String(p.year)) + '<div class="gdmp-note">' + esc(plantWords(d, S.id)) + "</div>";
    if (f) h += '<div class="gdmp-note">' + esc(f.words) + (f.n != null || f.why === "perfoot" ? " " + badge("calc") : "") + (f.because ? " — " + esc(f.because) + "." : "") + (isRowCrop(c) ? " This row is " + Math.max(p.cells.w, p.cells.h) + " ft long." : "") + "</div>";
    h += '<div class="gdmp-btns">' + (ro ? "" : arrows() + btn("Wider", "size", ' data-dw="1" data-dh="0"', "One foot wider, east–west") + btn("Narrower", "size", ' data-dw="-1" data-dh="0"', "One foot narrower, east–west") +
      btn("Longer", "size", ' data-dw="0" data-dh="1"', "One foot longer, north–south") + btn("Shorter", "size", ' data-dw="0" data-dh="-1"', "One foot shorter, north–south") + (p.cells ? btn("Take off the grid", "off") : "")) + btn("Done", "done") + "</div>";
  } else if (S.t === "perm") { const r = d.perms[S.id]; if (!r) return ""; const c = crop(r.crop), g = grown(c);
    h += "<b>" + esc(label(c)) + "</b>" + (r.variety ? " · " + esc(r.variety) : "") + " · planted " + esc(r.planted) + (r.gone ? " · removed " + esc(r.gone) : "");
    h += '<div class="gdmp-note">Drawn about ' + g.ft + " ft across when grown — " + esc(g.words) + " " + (g.sure ? badge(g.sure, g.src) : badge("guess")) + "</div>";
    if (r.note) h += '<div class="gdmp-note">📝 ' + esc(r.note) + "</div>";
    if (!ro) h += '<div class="gdmp-btns"><label class="gdmp-pick">Variety <input class="gdmp-in" data-f="pev" maxlength="' + LIM.name + '" value="' + esc(r.variety || "") + '"></label>' +
      '<label class="gdmp-pick">Note <input class="gdmp-in" data-f="pen" maxlength="' + LIM.note + '" value="' + esc(r.note || "") + '"></label>' + btn("Save", "permedit") + "</div>";
    h += '<div class="gdmp-btns">' + (ro ? "" : arrows() + btn("🗑 Remove", "off")) + btn("Done", "done") + "</div>";
  }
  return h + warnHTML(mine) + "</div>";
}
function listHTML(d, Y, W8) {   // what is where, as words: the whole map for a screen reader, and the phone's view
  const ty = thisYear(), L = spacesFor(d, Y, ty);
  let h = '<div class="gdmp-h">What\'s where in ' + Y + "</div>";
  if (!L.length) return h + '<div class="gdmp-note">No spaces yet. Add your beds and pots under ⚙ My garden ▸ 🧺 Spaces.</div>';
  h += '<ul class="gdmp-list">';
  L.forEach(s => {
    const pl = plantsIn(d, s.sid, Y), pm = permsIn(d, s.sid, Y), K = kindOf(s) || {};
    h += "<li><b>" + esc(spaceName(s)) + "</b> — " + (K.indoor ? "indoors" : onYard(s) ? "on the map" : "not on the map yet") + (s.hid ? " (put away)" : "");
    const parts = pm.map(id => { const r = d.perms[id], c = crop(r.crop); return esc(label(c)) + " (planted " + esc(r.planted) + ", about " + grown(c).ft + " ft across when grown" + (Number.isInteger(r.x) ? "" : ", not on the grid yet") + ")"; })
      .concat(pl.map(pid => esc(label(crop(d.plantings[pid].crop))) + " — " + esc(plantWords(d, pid))));
    if (parts.length) h += ": " + parts.join(" · ");
    h += "</li>";
  });
  const mk = Object.keys(d.marks).filter(k => markOk(d.marks[k])).sort();
  if (mk.length) h += "<li><b>Markers</b>: " + mk.map(k => { const m = d.marks[k], M = MARKS.find(x => x.k === m.kind); return M.em + " " + esc(m.name || M.t); }).join(" · ") + "</li>";
  h += "</ul>";
  if (W8.length) h += '<div class="gdmp-h">Things to check (' + W8.length + ')</div><div class="gdmp-note">These never stop you placing anything.</div>' + warnHTML(W8);
  return h;
}
function html() {
  css();
  const d = D(), ty = thisYear(), Y = curYear(), ro = !editable(), W8 = warnings(d, Y, crop, { srcName: code => call("srcName", "the crop list's source", code) });
  const YL = yearsList(d, ty);
  if (ui.sid && !d.spaces[ui.sid]) { ui.sid = null; if (ui.view === "bed") ui.sel = null; }
  if (ui.sel && !({ space: d.spaces, mark: d.marks, plant: d.plantings, perm: d.perms }[ui.sel.t] || {})[ui.sel.id]) ui.sel = null;
  let h = '<div class="gdmp" data-gm="root"><div class="gdmp-top">' + btn("← Back", "back") + '<b class="gdmp-title">🗺 Garden map</b>' +
    '<label class="gdmp-pick">Year <select class="gdmp-in" data-chg="year">' + YL.map(y => '<option value="' + y + '"' + (y === Y ? " selected" : "") + ">" + y + (y === ty ? " (this year)" : "") + "</option>").join("") + "</select></label></div>";
  if (Y < ty) h += '<div class="gdmp-ro">Looking back at ' + Y + " — nothing can be moved on an earlier year.</div>";
  else if (!can()) h += '<div class="gdmp-ro">Only Mom or Dad can change the map.</div>';
  if (ui.msg) h += '<div class="gdmp-msg" role="alert">' + esc(ui.msg) + "</div>";
  h += '<div class="gdmp-phone">The map opens on a wider screen, like a tablet or a computer. Here is what is where.</div>';
  h += '<div class="gdmp-map"><div class="gdmp-btns">' + '<button type="button" class="gdmp-btn' + (ui.view === "yard" ? " on" : "") + '" data-act="view" data-v="yard">🏡 Yard</button>' +
    '<button type="button" class="gdmp-btn' + (ui.view === "bed" ? " on" : "") + '" data-act="view" data-v="bed">🟩 A bed in square feet</button>' +
    '<span class="gdmp-gap"></span>' + btn("－", "zoom", ' data-d="out"', "Smaller") + btn("＋", "zoom", ' data-d="in"', "Bigger") + "</div>";
  const pan = panelHTML(d, Y, ro, W8);   // GARDENMAPFIRST: the tray and this panel come before the grid
  h += (ui.view === "bed" ? bedHTML(d, Y, ro, W8, pan) : yardHTML(d, Y, ro, W8, pan)) + "</div>" + listHTML(d, Y, ui.view === "bed" && ui.sid ? W8.filter(w => w.sid === ui.sid) : W8) + "</div>";
  return h;
}

// ── taps and drags: one set of listeners on the page's root, added once (pointer events: finger, pen and mouse alike) ──
let rootEl = null;
function attach(el) {
  if (!el || !el.addEventListener) return;
  rootEl = el;
  if (el.__gdmp) return;
  el.__gdmp = true;
  el.addEventListener("click", onClick);
  el.addEventListener("change", onChange);
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerup", onUp);
  el.addEventListener("pointercancel", onCancel);
}
const inMap = t => !!(t && t.closest && t.closest('[data-gm="root"]'));
function fval(k) { try { const e = rootEl.querySelector('[data-f="' + k + '"]'); return e ? String(e.value || "").trim() : ""; } catch (e) { return ""; } }
function square(g, x, y) { const r = g.getBoundingClientRect(), W = +g.getAttribute("data-gw"), H = +g.getAttribute("data-gh");
  if (!(r.width > 0) || x < r.left || x > r.right || y < r.top || y > r.bottom) return null;
  return { X: Math.floor((x - r.left) / r.width * W), Y: Math.floor((y - r.top) / r.height * H), r, W, H }; }
function onClick(e) {
  if (!inMap(e.target)) return;
  if (suppress) { suppress = false; return; }
  const t = e.target.closest("[data-act]");
  if (t) {
    const a = t.getAttribute("data-act"), ds = t.dataset || {};
    if (a === "sel" && ui.adding && editable()) {   // placing something: a tap on top of another thing still means that square
      const g = t.closest("[data-grid]"), sq = g && square(g, e.clientX, e.clientY); if (sq) { tapSquare(sq.X, sq.Y); return; }
    }
    if (a === "permgo" || a === "permsave") { permFormGo({ crop: fval("pcrop"), variety: fval("pvar"), note: fval("pnote"), planted: fval("pyear") }, a === "permgo"); return; }
    if (a === "permedit") { permEdit(ui.sel && ui.sel.id, { variety: fval("pev"), note: fval("pen") }); return; }
    if (a === "msize") { markSize(ui.sel && ui.sel.id, +fval("mw"), +fval("ml")); return; }
    act(a, ds); return;
  }
  const g = e.target.closest("[data-grid]");
  if (g) { const sq = square(g, e.clientX, e.clientY); if (sq) tapSquare(sq.X, sq.Y); if (ui.nudge) seeHow(); }
}
// GARDENMAPFIRST: bring the how-to line (an empty tap) or ⚙ My garden's 🧺 Spaces heading (no spaces yet) into sight
function seeHow() { try { const e = rootEl.querySelector(".gdmp-how"); e.scrollIntoView({ block: "nearest" }); e.focus({ preventScroll: true }); } catch (x) {} }
function seeSpaces() { try { const e = [...rootEl.querySelectorAll("div")].find(x => x.textContent === "🧺 Spaces"); if (e) e.scrollIntoView({ block: "start" }); } catch (x) {} }
function onChange(e) {
  if (!inMap(e.target)) return;
  const k = e.target.getAttribute && e.target.getAttribute("data-chg");
  if (k === "year") { ui.year = +e.target.value || null; ui.sel = null; ui.adding = null; ui.permForm = null; redraw(); }
  else if (k === "bed") { ui.sid = e.target.value || null; ui.view = "bed"; ui.sel = null; ui.adding = null; redraw(); }
}
function onDown(e) {
  suppress = false;
  const it = inMap(e.target) && e.target.closest("[data-drag]");
  if (!it || !editable() || (e.button != null && e.button !== 0)) return;
  const g = it.closest("[data-grid]") || rootEl.querySelector("[data-grid]");
  drag = { it, kind: it.getAttribute("data-drag"), id: it.getAttribute(it.getAttribute("data-drag") === "tray-mark" ? "data-k" : "data-id"), sx: e.clientX, sy: e.clientY, pid: e.pointerId, grid: g, tray: !it.closest("[data-grid]"), moved: false, ghost: null };
  try { it.setPointerCapture(e.pointerId); } catch (x) {}
}
function onMove(e) {
  if (!drag || e.pointerId !== drag.pid) return;
  const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
  if (!drag.moved && Math.sqrt(dx * dx + dy * dy) < 6) return;
  drag.moved = true;
  if (e.cancelable) e.preventDefault();
  if (drag.tray) {
    if (!drag.ghost) { const gh = drag.it.cloneNode(true); gh.removeAttribute("data-drag"); gh.classList.add("gdmp-ghost"); document.body.appendChild(gh); drag.ghost = gh; }
    drag.ghost.style.left = (e.clientX + 8) + "px"; drag.ghost.style.top = (e.clientY + 8) + "px";
  } else { drag.it.style.transform = "translate(" + dx + "px," + dy + "px)"; drag.it.classList.add("gdmp-drag"); }
}
function onUp(e) {
  if (!drag || e.pointerId !== drag.pid) return;
  const g0 = drag; drag = null;
  if (g0.ghost) try { g0.ghost.remove(); } catch (x) {}
  if (!g0.moved) return;   // a tap: the click that follows selects it
  suppress = true;
  if (!g0.grid) { redraw(); return; }
  if (g0.tray) { const sq = square(g0.grid, e.clientX, e.clientY); if (sq) dropAt(g0.kind, g0.id, sq.X, sq.Y); else redraw(); return; }
  const r = g0.grid.getBoundingClientRect(), W = +g0.grid.getAttribute("data-gw"), H = +g0.grid.getAttribute("data-gh");
  dropAt(g0.kind, g0.id, +g0.it.getAttribute("data-x") + (e.clientX - g0.sx) / r.width * W, +g0.it.getAttribute("data-y") + (e.clientY - g0.sy) / r.height * H);   // one write, at the drop
}
function onCancel() { if (!drag) return; const g0 = drag; drag = null; if (g0.ghost) try { g0.ghost.remove(); } catch (x) {} redraw(); }

// ── style (its own prefix) ──
const CSS = `
.gdmp{font-size:13px;line-height:1.4;color:#1e293b}
.gdmp-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:2px 0 8px}.gdmp-title{font-size:16px;flex:1 1 auto}
.gdmp-btns{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 0}.gdmp-gap{flex:1 1 auto}
.gdmp-btn{border:1.5px solid #cbd5e1;background:#fff;color:#334155;border-radius:20px;padding:6px 12px;min-height:36px;font:800 13px 'DM Sans',sans-serif;cursor:pointer}
.gdmp-btn.on{background:#2B7A78;border-color:#2B7A78;color:#fff}
.gdmp-in{border:1.5px solid #cbd5e1;border-radius:9px;padding:6px 8px;min-height:36px;font:600 13px 'DM Sans',sans-serif;background:#fff;color:#1e293b;max-width:100%}
.gdmp-pick{display:inline-flex;align-items:center;gap:6px;margin:4px 8px 4px 0;font-weight:700}
.gdmp-h{font-size:14px;font-weight:800;margin:12px 0 4px}
.gdmp-note{font-size:12px;color:#64748b;margin:4px 0}
.gdmp-ro{background:#fffbeb;border:1.5px solid #fde68a;color:#92400e;border-radius:10px;padding:6px 10px;margin:6px 0;font-weight:700}
.gdmp-msg{background:#fef2f2;border:1.5px solid #fecaca;color:#991b1b;border-radius:10px;padding:6px 10px;margin:6px 0;font-weight:700}
.gdmp-phone{display:none;background:#f0f9ff;border:1.5px solid #bae6fd;border-radius:10px;padding:8px 10px;margin:6px 0;font-weight:700}
.gdmp-scroll{overflow:auto;max-height:${CAP};border:1.5px solid #cbd5e1;border-radius:10px;background:#fbfdf8}
.gdmp-box{margin:0 auto}.gdmp-ar{position:relative;height:0}
.gdmp-grid{position:absolute;left:0;top:0;right:0;bottom:0;cursor:crosshair;background-image:linear-gradient(to right,#e2ead9 1px,transparent 1px),linear-gradient(to bottom,#e2ead9 1px,transparent 1px),linear-gradient(to right,#b9c9ad 1px,transparent 1px),linear-gradient(to bottom,#b9c9ad 1px,transparent 1px)}
.gdmp-grid.ro{cursor:default}.gdmp-under{position:absolute;left:0;top:0;right:0;bottom:0;overflow:hidden;pointer-events:none}
.gdmp-grid.bed{background-color:#f6efe2;box-shadow:inset 0 0 0 2px #a16207}
.gdmp-it{position:absolute;box-sizing:border-box;margin:0;border:2px solid #4d7c0f;background:rgba(190,242,100,.6);border-radius:4px;padding:1px 3px;font:700 11px/1.15 'DM Sans',sans-serif;color:#1a2e05;overflow:hidden;text-align:left;display:flex;align-items:flex-start;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}
.gdmp-it span{overflow:hidden;overflow-wrap:anywhere}
.gdmp-it.ro{cursor:pointer;touch-action:auto}
.gdmp-it.sel{outline:3px solid #2563eb;outline-offset:1px;z-index:3}
.gdmp-it.warn{border-color:#d97706;border-style:dashed}
.gdmp-it.nosize{border-style:dashed;background:rgba(226,232,240,.85);color:#334155}
.gdmp-it.mk{background:rgba(255,255,255,.75);border-color:#64748b;color:#334155}
.gdmp-it.mk.walnut{background:rgba(180,140,100,.25);border-color:#78350f}
.gdmp-it.mk.tree,.gdmp-it.mk.shade{background:rgba(100,116,139,.18)}
.gdmp-it.mk.walnut,.gdmp-it.mk.tree,.gdmp-it.mk.shade{border-radius:50%;justify-content:center;align-items:center;text-align:center}
.gdmp-it.pm{border-radius:50%;background:rgba(134,239,172,.35);border-color:#15803d;justify-content:center;align-items:center;text-align:center}
.gdmp-it.pl{background:rgba(253,224,71,.55);border-color:#a16207;color:#422006}
.gdmp-it.row{background:repeating-linear-gradient(to bottom,rgba(253,224,71,.55) 0 40%,rgba(161,98,7,.45) 40% 60%,rgba(253,224,71,.55) 60% 100%)}
.gdmp-it.row.v{background:repeating-linear-gradient(to right,rgba(253,224,71,.55) 0 40%,rgba(161,98,7,.45) 40% 60%,rgba(253,224,71,.55) 60% 100%)}
.gdmp-drag{z-index:5;opacity:.85;box-shadow:0 6px 16px rgba(0,0,0,.25)}
.gdmp-ghost{position:fixed;z-index:9999;pointer-events:none;opacity:.9;box-shadow:0 6px 16px rgba(0,0,0,.25)}
.gdmp-tray{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 8px}
.gdmp-chip{border:1.5px dashed #94a3b8;background:#fff;border-radius:16px;padding:6px 10px;min-height:36px;font:700 12.5px 'DM Sans',sans-serif;color:#334155;cursor:grab;touch-action:none}
.gdmp-chip:not([data-drag]){touch-action:auto;cursor:pointer}
.gdmp-how{font-weight:800;color:#1e3a8a;margin:8px 0 6px;outline:none}.gdmp-how.nudge{background:#fef3c7;border:1.5px solid #f59e0b;color:#78350f;border-radius:10px;padding:6px 10px}
.gdmp-chip.on{border-style:solid;border-color:#2563eb;background:#eff6ff}
.gdmp-panel{border:1.5px solid #bfdbfe;background:#f8fbff;border-radius:12px;padding:10px;margin:8px 0}
.gdmp-warn{background:#fffbeb;border-left:4px solid #f59e0b;border-radius:8px;padding:6px 9px;margin:6px 0}
.gdmp-warn.soft{border-left-color:#cbd5e1;background:#f8fafc}
.gdmp-src{display:block;font-size:11.5px;color:#475569;margin-top:2px}.gdmp-src a{color:#075985}
.gdmp-list{margin:4px 0;padding-left:18px}.gdmp-list li{margin:3px 0}
@media (max-width:699px){.gdmp-map{display:none}.gdmp-phone{display:block}}
`;
function css() { try { if (typeof document !== "undefined" && document.head && !document.getElementById("gdmp-style")) { const s = document.createElement("style"); s.id = "gdmp-style"; s.textContent = CSS; document.head.appendChild(s); } } catch (e) {} }
function bind(p) { page = p || null; const el = call("root", null); if (el) attach(el); }

const API = { version: 1, LIM, MARKS, SRC, TALL, CORN, WALNUT_HURT, WALNUT_FT, ROT_YEARS, PERM_RE, MARK_RE,
  sized, gridable, gridSize, dispSize, onYard, yardBox, toDisp, fromDisp, clampRect, overlap, rectDist, cellsOk,
  cellFit, isRowCrop, footOf, defaultCells, grown, isPerennial, alive, yearsList, plantsIn, permsIn, spacesFor,
  spaceRecOk, permOk, markOk, putOk, spaceAt, spaceTurn, spaceOff, cellsAt, permRemove, markNew, warnings,
  bind, html, busy, reset, act, tapSquare, dropAt, moveSel, sizeSel, takeOff, turnSel, markSize, permFormGo, permEdit, state: () => ui };
if (typeof window !== "undefined") window.HA_GARDEN_MAP = API;
if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
// GARDENMAP_END
