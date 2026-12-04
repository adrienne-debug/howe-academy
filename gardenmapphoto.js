// GARDENMAPPHOTO_START — 🗺 Garden map ▸ 🖼 Start from a picture. Her words 2026-12-03: "Would it also be possible to upload a
// picture of GIS and AI maps out the yard for the people? And maybe even if they have the aerial view and you can see some of
// the gardens, it would go ahead and map the gardens." Her "go" 2026-12-03 to the two pieces the hub named:
//   PIECE 1 (no AI) — a picture of the yard from above (a county map (GIS) screenshot, an aerial view, a drawing of the lot)
//     under the yard grid at the right scale: she taps two points on the picture and types how many feet apart they are, turns
//     it a quarter if it is sideways, then lines it up with the yard grid (the grid's top-left corner can sit anywhere on it).
//   PIECE 2 — ✨ Find things in the picture: the family's own Claude key (kitCapKey(), handed over by garden.js), the same
//     request shape and model as gardenseedphoto.js; ONLY the picture and the prompt go out. Claude answers with upright
//     rectangles in the picture's pixels, each with a kind (house, shed, driveway, tree, garden bed, row plot, lawn) and how sure
//     it is, and is told to list nothing it cannot see. Each one is a SUGGESTION drawn on the picture with its size in feet from
//     her scale, "about … (worked out from the picture)". She taps ✓ Accept, ✏️ Fix (drag its corners, or type the size) or
//     ✕ Dismiss. NOTHING is written before Accept, and Accept writes exactly one record (↩ Undo takes it back out):
//       garden bed / row plot → garden/spaces/<s-…> {name, kind:"bed"|"rows" (she can pick another outdoor kind), w, l, x, y,
//                                order, ts} — whole feet, through gardenspaces.js's own check (recOk); name "Bed from picture 1"
//       tree / house / shed   → garden/marks/<mk-…> {kind:"tree"|"walnut"|"shade" | "house", x, y, w, l, name?, ts} — the
//                                map's own marker record (gardenmap.js's markOk); a shed is a "house" marker named "Shed"
//       driveway / lawn       → shown only: the map has no marker for them (a fence line or a shady spot is not one).
//     Not offered until the scale is set ("Set the scale first, so the sizes mean something"). A dry run never calls the reader.
// Her standing wishes, kept here: plain kid-safe words; Mom or Dad (a kid's device reads and writes nothing); a dry run writes
// nothing; nothing of a family's in the code; nothing guessed and dressed up as measured; NO new outside service — she chooses
// a picture she took herself, and this file never fetches a map, a tile or anything from a GIS server.
//
// DATA (every write goes through the page's doors; one record per write; Mom or Dad; never in a dry run)
//   garden/mapbg         {ftPerPx, x0, y0, w, h, turn?, photo?, ts} — ONE small record, written by the page's put():
//                          w, h      the picture's size in pixels as chosen (after shrinking), BEFORE any turn; 16–4096 each
//                          turn      quarter-turns clockwise, 1–3 (none: north is already at the top)
//                          ftPerPx   feet per picture pixel, from her two points and her feet (0.001–50, 6 significant digits)
//                          x0, y0    where the yard's top-left (north-west) corner sits on the TURNED picture, in whole pixels of it:
//                                    on the picture, or west / north of its edge (below 0, down to −4096) when the picture
//                                    starts inside the yard — so it can be lined up under beds already on the map
//                          photo     "mp-…" only when she ticked "Keep this picture as the map's background" (off by default)
//   gardenPhotos/<mp-…>  [one picture as a data URL] — its own top-level node, read only while the map is open; through the
//                        page's narrow photo door (putPhoto). Not kept → nothing of the picture is stored anywhere; the
//                        scale still is, and adding the same picture again (same size) picks it back up.
//   🗑 Remove the picture: the record, then the kept picture (two writes, one record each); ↩ Undo writes both back.
//
// GEOMETRY (pure, tested directly): a point on the turned picture (px) ⇄ yard feet: X = (x − x0) × ftPerPx, Y = (y − y0) × ftPerPx.
// The scale is the same whichever way the picture is turned (a distance doesn't change when the picture turns).
//
// HOW garden.js USES IT (its GARDENMAPPHOTOHOOK block, 2026-12-03): HA_GARDEN_MAPPHOTO.bind(page) on each draw while the
// map is open, then html() for the picture view and underlayHTML(W, H) inside the yard grid. page = {root(), can(), dry(),
// data() → {spaces, marks, mapbg}, write(path, val) → bool (its put), putPhoto(id, urls|null, onFail?) → bool (onFail: the database refused it later), readPhoto(id) → Promise,
// id(prefix), now(), redraw(), back(), key() → the family's Claude key ("" in a dry run), fetch? (tests inject a fake)}. Taps and drags: listeners on page.root() while bound; unbind() takes them off (the map's
// close). Names: classes gph-, data-ph… attributes, nothing on window but HA_GARDEN_MAPPHOTO. Node: require(); browser: window.
(function () {
"use strict";

function SPX() {   // gardenspaces.js (recOk, KINDS, nextOrder) — shared, never copied
  try { if (typeof window !== "undefined" && window.HA_GARDEN_SPACES) return window.HA_GARDEN_SPACES; } catch (e) {}
  try { if (typeof module !== "undefined" && typeof require === "function") return require("./gardenspaces.js"); } catch (e) {}
  return null;
}
function MAPX() {   // gardenmap.js (markOk, MARKS) — its marker check, never copied; open whenever this file is
  try { if (typeof window !== "undefined" && window.HA_GARDEN_MAP) return window.HA_GARDEN_MAP; } catch (e) {}
  try { if (typeof module !== "undefined" && typeof require === "function") return require("./gardenmap.js"); } catch (e) {}
  return null;
}

const PATH = "garden/mapbg";
const MP_RE = /^mp-[a-z0-9]{4,24}$/;
const LIM = { px: 4096, minPx: 16, fMin: 0.001, fMax: 50, feet: 2000, tap: 10, photo: 600000, long: 1536, area: 1150000, yard: 999,
  pdfLong: 2000, pdfArea: 4000000, pdfScale: 6, pdfPages: 30 };   // GARDENMAPPDF: a page is drawn about 2000 px long (at most 4 MP), then shrunk like any picture
const BG_KEYS = ["photo", "ftPerPx", "x0", "y0", "turn", "w", "h", "ts"];
const LIMITS = "Good to know: a picture can be old, trees hide what is under them, small beds may be missed, and lines from a county map are not a survey.";
const SID_RE = /^s-[a-z0-9]{4,24}$/, MK_RE = /^mk-[a-z0-9]{4,24}$/, SUG_MAX = 40;
// what Claude may name, and what Accept makes of it. save: "space" (a gardenspaces.js record), "mark" (a gardenmap.js marker), "" (shown only)
const SUG = {
  bed:      { em: "🟩", t: "Garden bed", save: "space", sk: "bed",  nm: "Bed from picture" },
  rows:     { em: "🟫", t: "Row plot",   save: "space", sk: "rows", nm: "Rows from picture" },
  tree:     { em: "🌳", t: "Tree",       save: "mark",  mk: "tree", mks: ["tree", "walnut", "shade"] },
  house:    { em: "🏠", t: "House",      save: "mark",  mk: "house", mks: ["house"] },
  shed:     { em: "🛖", t: "Shed",       save: "mark",  mk: "house", mks: ["house"], name: "Shed" },
  driveway: { em: "🚗", t: "Driveway",   save: "" },
  lawn:     { em: "🌾", t: "Lawn",       save: "" }
};
const SAY_KIND = { "garden bed": "bed", "bed": "bed", "row plot": "rows", "rows": "rows", "house": "house", "shed": "shed", "tree": "tree", "driveway": "driveway", "lawn": "lawn" };
const MK_WORDS = { tree: "🌳 Shade tree", walnut: "🌰 Black walnut tree", shade: "⛱ Shady spot", house: "🏠 House or shed" };
const SURE = { high: "looks clear", medium: "fairly sure", low: "not sure" };

// ── small helpers ──
const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const plainObj = v => !!v && typeof v === "object" && !Array.isArray(v);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function clone(v) { return v == null ? v : JSON.parse(JSON.stringify(v)); }
function n1(v) { return String(Math.round(v * 10) / 10); }
function sig(v) { return +(+v).toPrecision(6); }

// ── geometry (pixels on the picture ⇄ feet on the yard; north at the top) ──
function turnedSize(w, h, turn) { return (turn || 0) % 2 ? { w: h, h: w } : { w, h }; }
// a point on the picture (size w × h) → the same point once the picture is turned `turn` quarter-turns clockwise
function turnPt(p, w, h, turn) {
  switch ((turn || 0) % 4) {
    case 1: return { x: h - p.y, y: p.x };
    case 2: return { x: w - p.x, y: h - p.y };
    case 3: return { x: p.y, y: w - p.x };
    default: return { x: p.x, y: p.y };
  }
}
function unturnPt(p, w, h, turn) { const T = turnedSize(w, h, turn); return turnPt(p, T.w, T.h, (4 - (turn || 0) % 4) % 4); }
function dist(a, b) { return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)); }
// two taps and her feet → feet per pixel (0 when the taps are too close or the feet make no sense)
function scaleFrom(a, b, feet) {
  const d = a && b ? dist(a, b) : 0, ft = typeof feet === "string" ? parseFloat(feet) : feet;
  if (!(d >= LIM.tap) || !(typeof ft === "number" && isFinite(ft) && ft > 0 && ft <= LIM.feet)) return 0;
  const f = sig(ft / d);
  return f >= LIM.fMin && f <= LIM.fMax ? f : 0;
}
function pxToFt(bg, p) { return { x: (p.x - bg.x0) * bg.ftPerPx, y: (p.y - bg.y0) * bg.ftPerPx }; }
function ftToPx(bg, f) { return { x: bg.x0 + f.x / bg.ftPerPx, y: bg.y0 + f.y / bg.ftPerPx }; }
// a rectangle on the turned picture (px) → whole feet on the yard {x, y, w, l} (+ the unrounded size)
function rectFeet(bg, r) {
  const a = pxToFt(bg, { x: r.x, y: r.y }), W = r.w * bg.ftPerPx, L = r.h * bg.ftPerPx;
  return { x: Math.round(a.x), y: Math.round(a.y), w: Math.max(1, Math.round(W)), l: Math.max(1, Math.round(L)), rw: W, rl: L };
}
function feetRect(bg, f) { const a = ftToPx(bg, f); return { x: a.x, y: a.y, w: f.w / bg.ftPerPx, h: f.l / bg.ftPerPx }; }
// how much of the yard the picture covers east and south of the corner (feet) — the yard grows to show it, up to 1000 ft
function extentFt(bg) { const T = turnedSize(bg.w, bg.h, bg.turn); return { w: Math.max(0, (T.w - bg.x0) * bg.ftPerPx), h: Math.max(0, (T.h - bg.y0) * bg.ftPerPx) }; }
// where the turned picture sits on a yard grid W × H feet, in % of the grid (may start west / north of it, then it is cut off)
function underlay(bg, W, H) {
  const T = turnedSize(bg.w, bg.h, bg.turn), f = bg.ftPerPx, p = v => Math.round(v * 1000) / 1000;
  return { left: p(-bg.x0 * f / W * 100), top: p(-bg.y0 * f / H * 100), width: p(T.w * f / W * 100), height: p(T.h * f / H * 100) };
}
// the picture's size to keep it small enough to send and to store: long side ≤ 1536 px and at most about 1.15 million pixels
function fitSize(w, h, long, area) {
  long = long || LIM.long; area = area || LIM.area;
  let r = Math.min(1, long / Math.max(w, h)); if (w * h * r * r > area) r = Math.sqrt(area / (w * h));
  return { w: Math.max(1, Math.round(w * r)), h: Math.max(1, Math.round(h * r)) };
}

// ── checks (garden.js's put() and photo door call these before every write) ──
function bgOk(r) {
  if (!plainObj(r) || Object.keys(r).some(k => BG_KEYS.indexOf(k) < 0 || r[k] === null || r[k] === undefined)) return false;
  if (!isInt(r.w, LIM.minPx, LIM.px) || !isInt(r.h, LIM.minPx, LIM.px)) return false;
  if (!(typeof r.ftPerPx === "number" && isFinite(r.ftPerPx) && r.ftPerPx >= LIM.fMin && r.ftPerPx <= LIM.fMax)) return false;
  if ("turn" in r && [1, 2, 3].indexOf(r.turn) < 0) return false;
  const T = turnedSize(r.w, r.h, r.turn);
  if (!isInt(r.x0, -LIM.px, T.w) || !isInt(r.y0, -LIM.px, T.h)) return false;
  if ("photo" in r && !(typeof r.photo === "string" && MP_RE.test(r.photo))) return false;
  return typeof r.ts === "number" && isFinite(r.ts) && r.ts > 0;
}
function photoOk(id, urls) {
  if (!(typeof id === "string" && MP_RE.test(id))) return false;
  if (urls === null) return true;
  return Array.isArray(urls) && urls.length === 1 && typeof urls[0] === "string" && urls[0].length <= LIM.photo && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(urls[0]);
}
// putOk(a, val, ctx) — a = path.split("/"); ctx {can, mapbg}. Only garden/mapbg.
function putOk(a, val, ctx) {
  ctx = ctx || {};
  if (!ctx.can || !Array.isArray(a) || a.length !== 2 || a[0] !== "garden" || a[1] !== "mapbg") return false;
  return val === null ? !!ctx.mapbg : bgOk(val);
}
// the record to save from what is on screen (nothing here writes)
function bgRec(o) {
  const r = { ftPerPx: o.f, x0: o.x0, y0: o.y0, w: o.w, h: o.h, ts: o.ts };
  if (o.turn) r.turn = o.turn;
  if (o.photo) r.photo = o.photo;
  return bgOk(r) ? r : null;
}

// ── PIECE 2: the reader (gardenseedphoto.js's request shape and model; only the prompt is about the yard) ──
function findPrompt(W, H) {
  return "This is a picture of a yard seen from above: a screenshot of a county map (GIS) page, an aerial photo, or a drawing of a lot. It is " + W + " pixels wide and " + H +
    " pixels tall: x runs from 0 at the left edge to " + W + " at the right, y from 0 at the top to " + H + " at the bottom. List the things you can actually SEE. Reply with ONLY strict JSON, no prose:\n" +
    '{"things":[{"kind":"house" | "shed" | "driveway" | "tree" | "garden bed" | "row plot" | "lawn","x":left edge in pixels,"y":top edge in pixels,"w":width in pixels,"h":height in pixels,"sure":"high" | "medium" | "low"}]}\n' +
    "One upright rectangle around each thing (for a round tree crown, the square around it). garden bed = a bed or small planted plot with clear edges; row plot = ground with planted rows you can see. " +
    "Never invent a garden bed or a row plot: if you cannot clearly see one, leave it out — an empty list is a fine answer. Never guess at what is hidden under trees or roofs. " +
    "Do not list roads, property lines, text, labels, arrows, a scale bar or a legend. At most " + SUG_MAX + " things.";
}
function dataParts(url) { const m = /^data:([^;,]+);base64,(.*)$/.exec(String(url || "")); return m ? { type: m[1], b64: m[2] } : null; }
function requestBody(url, W, H) {   // the picture and the prompt — nothing else of hers goes in the request
  const d = dataParts(url); if (!d) return null;
  return { model: "claude-sonnet-5", max_tokens: 4000, messages: [{ role: "user", content: [{ type: "image", source: { type: "base64", media_type: d.type, data: d.b64 } }, { type: "text", text: findPrompt(W, H) }] }] };
}
function firstJson(txt) {   // the first complete top-level {…} (gardenseedphoto.js's rule) — null when it never closed
  const s = String(txt || ""); let i = s.indexOf("{"); if (i < 0) return null;
  let d = 0, inS = false, e2 = false;
  for (let j = i; j < s.length; j++) { const c = s[j];
    if (inS) { if (e2) e2 = false; else if (c === "\\") e2 = true; else if (c === '"') inS = false; continue; }
    if (c === '"') inS = true; else if (c === "{") d++; else if (c === "}") { d--; if (d === 0) return s.slice(i, j + 1); } }
  return null;
}
// the reader's answer → suggestions (nothing is written here). Kinds it may not name are dropped; rectangles are kept on the picture.
function loadAnswer(d, W, H) {
  const out = [];
  (Array.isArray(d && d.things) ? d.things : []).forEach(t => {
    if (!t || out.length >= SUG_MAX) return;
    const k = SAY_KIND[String(t.kind || "").toLowerCase().trim()]; if (!k) return;
    const n = v => (typeof v === "number" && isFinite(v) ? v : NaN);
    let x = n(t.x), y = n(t.y), w = n(t.w), h = n(t.h); if ([x, y, w, h].some(isNaN)) return;
    const x1 = clamp(x + w, 0, W), y1 = clamp(y + h, 0, H); x = clamp(x, 0, W); y = clamp(y, 0, H);
    if (x1 - x < 2 || y1 - y < 2) return;
    out.push({ k, x: Math.round(x), y: Math.round(y), w: Math.round(x1 - x), h: Math.round(y1 - y), sure: SURE[t.sure] ? t.sure : "low", st: "new" });
  });
  return out;
}
// read(url, W, H, key, fetchFn) → {sugs, msg}. fetchFn is injected in tests (never the real service there).
async function read(url, W, H, key, fetchFn) {
  if (!key) { let w = "Admin ▸ Settings ▸ ✨ AI key"; try { if (typeof hhKeyWhere === "function") w = hhKeyWhere(); } catch (e) {} return { sugs: [], msg: "Finding things needs the family Claude key (" + w + "). You can still place things by hand on the map." }; }
  const body = requestBody(url, W, H); if (!body) return { sugs: [], msg: "Choose the picture again first." };
  const resp = await fetchFn("https://api.anthropic.com/v1/messages", { method: "POST",
    headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
    body: JSON.stringify(body) });
  if (!resp.ok) { const t = await resp.text(); throw new Error("Claude " + resp.status + " — " + String(t).slice(0, 120)); }
  const data = await resp.json();
  if (data.stop_reason === "max_tokens") throw new Error("That came back incomplete — try again.");
  const txt = (data.content || []).filter(b => b && b.type === "text").map(b => b.text).join(""), js = firstJson(txt);
  if (js == null) throw new Error("Claude didn't send back anything readable — try again, or a clearer picture.");
  let d; try { d = JSON.parse(js); } catch (pe) { throw new Error("Claude's answer didn't come out readable — try again."); }
  const sugs = loadAnswer(d, W, H), n = sugs.length;
  return { sugs, msg: n ? "✓ Found " + n + " thing" + (n === 1 ? "" : "s") + " — check each one. Nothing goes on the map until you tap Accept."
    : "Claude didn't find anything it could clearly see. That happens with old pictures or trees over the beds — you can still place things by hand on the map." };
}
// a suggestion → the ONE record Accept writes: {path, val} or {err}. data {spaces, marks}; o {ts, id(prefix)}
function recFor(s, bg, data, o) {
  const K = SUG[s && s.k]; o = o || {};
  if (!K || !K.save) return { err: "The map has no marker for a " + (K ? K.t.toLowerCase() : "thing like this") + " — it is shown here only." };
  if (!bgOk(bg)) return { err: "Set the scale first, so the sizes mean something." };
  const F = rectFeet(bg, s);
  if (F.x < 0 || F.y < 0) return { err: "This one is north or west of the yard's corner. Move the corner (③ Line up) so it is inside the yard." };
  if (F.x > LIM.yard || F.y > LIM.yard || F.w > LIM.yard || F.l > LIM.yard) return { err: "This one is more than 1000 feet out — the map only goes that far." };
  const ts = o.ts || Date.now();
  if (K.save === "space") {
    const SP = SPX(); if (!SP) return { err: "The spaces list isn't open yet — try again." };
    const sk = s.sk || K.sk, KS = SP.kindOf(sk);
    if (!KS || !KS.grow || KS.indoor || KS.many) return { err: "Pick what kind of space it is." };
    const name = String(s.name == null ? "" : s.name).replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 40);
    if (!name) return { err: "Give it a name." };
    const val = { name, kind: sk, w: F.w, l: F.l, x: F.x, y: F.y, order: SP.nextOrder(data.spaces || {}), ts };
    const id = String((o.id && o.id("s-")) || "");
    if (!SID_RE.test(id) || !SP.recOk(val)) return { err: "That didn't come out right — try Fix." };
    return { path: "garden/spaces/" + id, val, what: name };
  }
  const mk = s.mk || K.mk; if ((K.mks || []).indexOf(mk) < 0) return { err: "Pick what kind of marker it is." };
  const val = { kind: mk, x: F.x, y: F.y, w: F.w, l: F.l, ts }; if (K.name) val.name = K.name;
  const id = String((o.id && o.id("mk-")) || ""), M = MAPX();
  if (!MK_RE.test(id) || !M || !M.markOk(val)) return { err: "That didn't come out right — try Fix." };
  return { path: "garden/marks/" + id, val, what: K.name || MK_WORDS[mk].replace(/^\S+ /, "") };
}
// what is already placed on the map, as feet rectangles {id, name, x, y, w, l}
function placed(data) {
  const out = [], S = (data && data.spaces) || {}, M = (data && data.marks) || {};
  Object.keys(S).forEach(id => { const s = S[id]; if (!s || s.hid || !Number.isInteger(s.x) || !Number.isInteger(s.y) || !(+s.w > 0 && +s.l > 0)) return;
    out.push(s.turn === true ? { id, name: s.name, x: s.x, y: s.y, w: +s.l, l: +s.w } : { id, name: s.name, x: s.x, y: s.y, w: +s.w, l: +s.l }); });
  Object.keys(M).forEach(id => { const m = M[id]; if (!m || !Number.isInteger(m.x) || !Number.isInteger(m.y)) return;
    out.push({ id, name: m.name || (MK_WORDS[m.kind] || "A marker").replace(/^\S+ /, ""), x: m.x, y: m.y, w: m.w || 1, l: m.l || 1, mk: true, kind: m.kind, sized: +m.w > 0 && +m.l > 0 }); });
  return out;
}
// sameAs(g, bg, data, skip) → the name of THE SAME SORT of thing already on the map that mostly overlaps the suggestion, else "".
// The hub 2026-12-03, after a lawn said "This looks like Bed from picture 1": a bed or row plot only against a space; a tree, house
// or shed only against a marker of its own kinds; a driveway or lawn never (nothing of theirs is saved). And only when most of the
// smaller one lies inside the other (SAME_IN) AND they are of a similar size (SAME_SIZE) — a big area merely holding a small bed is
// not the same thing. A marker placed with one tap has no size of its own: it counts when its spot is inside the suggestion.
const SAME_IN = 0.6, SAME_SIZE = 0.4;
function sameAs(g, bg, data, skip) {
  const K = g && SUG[g.k]; if (!K || !K.save || !bg) return "";
  const F = pxToFt(bg, { x: g.x, y: g.y }), W = g.w * bg.ftPerPx, L = g.h * bg.ftPerPx, A = W * L;
  const hit = placed(data).find(r => {
    if (r.id === skip || (K.save === "space" ? r.mk : !(r.mk && K.mks.indexOf(r.kind) >= 0))) return false;
    if (r.mk && !r.sized) return r.x + 0.5 >= F.x && r.x + 0.5 <= F.x + W && r.y + 0.5 >= F.y && r.y + 0.5 <= F.y + L;
    const ix = Math.max(0, Math.min(F.x + W, r.x + r.w) - Math.max(F.x, r.x)), iy = Math.max(0, Math.min(F.y + L, r.y + r.l) - Math.max(F.y, r.y));
    const a = r.w * r.l, small = Math.min(A, a), big = Math.max(A, a);
    return big > 0 && ix * iy >= SAME_IN * small && small >= SAME_SIZE * big; });
  return hit ? hit.name : "";
}
function nameFor(k, sugs, spaces) {   // "Bed from picture 1", the next number no space or other suggestion already has
  const K = SUG[k], used = {}; if (!K || !K.nm) return "";
  Object.keys(spaces || {}).forEach(id => { const s = spaces[id]; if (s && s.name) used[s.name] = 1; });
  (sugs || []).forEach(s => { if (s.name) used[s.name] = 1; });
  for (let i = 1; i < 1000; i++) if (!used[K.nm + " " + i]) return K.nm + " " + i;
  return K.nm;
}

// ── the page and what is open ──
let page = null, rootEl = null, ptr = null;
const fresh = () => ({ open: false, step: "pick", pic: null, pts: [], feet: "", f: 0, x0: 0, y0: 0, keep: false, north: false, msg: "", ok: "", busy: "", undo: null, loadId: "",
  sugs: [], fix: -1, hi: -1, reading: false, found: false, pdf: null, seq: 0 });
let ui = fresh();
const call = (k, d, ...a) => { try { return page && typeof page[k] === "function" ? page[k](...a) : d; } catch (e) { return d; } };
const can = () => !!call("can", false);
const isDry = () => !!call("dry", false);
const key = () => String(call("key", "") || "");
function fetchFn() { return (page && page.fetch) || (typeof fetch === "function" ? fetch.bind(typeof window !== "undefined" ? window : null) : null); }
function D() { const d = call("data", null) || {}; return { spaces: d.spaces || {}, marks: d.marks || {}, mapbg: d.mapbg || null }; }
function saved() { const b = D().mapbg; return bgOk(b) ? b : null; }
function redraw() { call("redraw", null); }
function now() { return +call("now", 0) || Date.now(); }
function T() { const p = ui.pic; return p ? turnedSize(p.w, p.h, p.turn) : { w: 1, h: 1 }; }
function cur() { const p = ui.pic; return p && ui.f ? bgRec({ f: ui.f, x0: ui.x0, y0: ui.y0, w: p.w, h: p.h, turn: p.turn, ts: 1 }) : null; }   // what is on screen, in the saved record's shape
function say(m, good) { ui.msg = good ? "" : m; ui.ok = good ? m : ""; }

// open(): the 🖼 button. Picks up a saved scale (and starts reading a kept picture).
function open() {
  if (!can()) return false;
  const b = saved(); ui.open = true; ui.msg = ""; ui.ok = ""; ui.undo = null;
  if (b && !ui.pic) { ui.f = b.ftPerPx; ui.x0 = b.x0; ui.y0 = b.y0; ui.keep = !!b.photo; }
  ui.step = ui.pic && ui.f ? "find" : "pick";
  prime();
  return true;
}
function close() { ui.open = false; ui.msg = ""; ui.ok = ""; ptr = null; }
function isOpen() { return !!ui.open; }
// prime(): the map just opened (or the picture view did) — read the kept picture once, for the map's background
function prime() {
  const b = saved();
  if (!b || !b.photo || !can() || (ui.pic && ui.pic.id === b.photo) || ui.loadId === b.photo) return;
  const id = b.photo; ui.loadId = id;
  let pr; try { pr = page && page.readPhoto ? page.readPhoto(id) : null; } catch (e) { pr = null; }
  if (!pr || typeof pr.then !== "function") { ui.loadId = ""; return; }
  pr.then(urls => {
    if (ui.loadId !== id) return; ui.loadId = "";
    const u = Array.isArray(urls) ? urls[0] : null, b2 = saved();
    if (!u || !b2 || b2.photo !== id) return;
    return turnUrl(u, b2.turn || 0).then(t => {
      ui.pic = { url: u, turned: t, w: b2.w, h: b2.h, turn: b2.turn || 0, id };
      ui.f = b2.ftPerPx; ui.x0 = b2.x0; ui.y0 = b2.y0; ui.keep = true;
      if (ui.open && ui.step === "pick") ui.step = "find";
      redraw();
    });
  }).catch(() => { if (ui.loadId === id) ui.loadId = ""; if (ui.open) { say("The kept picture couldn't be read just now — check the internet and try again."); redraw(); } });
}
function reset() { unbind(); pdfFree(); ui = fresh(); page = null; }

// ── pictures on this device (browser only: a canvas) ──
function canvasOf(img, w, h, turn) {
  const c = document.createElement("canvas"), t = (turn || 0) % 4, S = turnedSize(w, h, t);
  c.width = S.w; c.height = S.h; const g = c.getContext("2d");
  g.translate(S.w / 2, S.h / 2); g.rotate(t * Math.PI / 2); g.drawImage(img, -w / 2, -h / 2, w, h);
  return c;
}
function imgOf(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("Couldn't open that picture.")); i.src = src; }); }
function turnUrl(url, turn) { if (!((turn || 0) % 4)) return Promise.resolve(url); return imgOf(url).then(i => canvasOf(i, i.naturalWidth, i.naturalHeight, turn).toDataURL("image/jpeg", 0.85)); }
function shrinkFile(file) {
  const src = URL.createObjectURL(file);
  return imgOf(src).then(i => {
    URL.revokeObjectURL(src);
    const go = (long, area, qq) => { const S = fitSize(i.naturalWidth, i.naturalHeight, long, area); return { url: canvasOf(i, S.w, S.h, 0).toDataURL("image/jpeg", qq), w: S.w, h: S.h }; };
    let out = go(LIM.long, LIM.area, 0.8); if (out.url.length > 560000) out = go(1280, 900000, 0.68);
    return out;
  }, e => { URL.revokeObjectURL(src); throw e; });
}
// usePic(p): a picture on this device (from a photo or a drawn PDF page) — the same size as a saved, un-kept scale brings it back
async function usePic(p) {
  if (p.w < LIM.minPx || p.h < LIM.minPx) throw new Error("small");
  const b = saved(), same = !!b && !b.photo && b.w === p.w && b.h === p.h;
  ui.pic = { url: p.url, turned: p.url, w: p.w, h: p.h, turn: 0, id: "" }; ui.pts = []; ui.feet = ""; ui.sugs = []; ui.fix = -1; ui.hi = -1; ui.found = false;
  if (same) { ui.pic.turn = b.turn || 0; ui.pic.turned = await turnUrl(p.url, ui.pic.turn); ui.f = b.ftPerPx; ui.x0 = b.x0; ui.y0 = b.y0; ui.step = "find"; say("✓ This looks like the picture the scale was set on, so the scale is back.", true); }
  else { ui.f = 0; ui.x0 = 0; ui.y0 = 0; ui.step = "scale"; }
  if (p.url.length > LIM.photo) ui.keep = false;
}
const isPdf = f => /pdf/i.test(f.type || "") || /\.pdf$/i.test(f.name || "");
async function pickFile(file) {
  if (!can() || !file) return;
  if (isPdf(file)) return pickPdf(file);
  if (!/^image\//.test(file.type || "")) { say("That isn't a picture or a PDF. Choose a picture of the yard, or a PDF of the county map page."); redraw(); return; }
  const seq = ++ui.seq; pdfFree();
  ui.busy = "Opening the picture…"; say(""); redraw();
  try { const p = await shrinkFile(file); if (seq !== ui.seq) return; await usePic(p); }
  catch (e) { if (seq === ui.seq) say("That picture couldn't be opened — try a different one."); }
  if (seq === ui.seq) { ui.busy = ""; redraw(); }
}
// GARDENMAPPDF_START — her words 2026-12-04: "could we make where a pdf works as well?" (a county map page or a plat saved as a PDF).
// The app's own PDF reader (index.html's nbLoadPdfJs(): pdf.js 3.11.174 and its worker, the notebooks' and workbooks' copy) is
// asked for ONLY when she picks a PDF — never for a picture, never otherwise; this file brings no pdf.js of its own. Page 1 is drawn
// on a canvas in the browser (about 2000 px on its long side, at most 4 MP so a phone keeps its memory), on white, then shrunk
// exactly like a picture (long side ≤ 1536 px, ≤ 1.15 MP): that drawn page IS the picture from then on — the scale, the lining
// up, "Keep this picture" (the drawn page is what is kept) and ✨ Find (the drawn page goes to the reader, never the PDF, so its
// pixels are the ones she tapped). More than one page: page buttons on the scale step. Nothing new is saved; the PDF itself
// stays in this device's memory only while the picture view is open. Locked, broken, or no reader: one plain sentence.
const PDF_FAIL = "Couldn't open that PDF — try a screenshot of it instead.";
function pdfLib() {
  try { if (typeof nbLoadPdfJs === "function") return Promise.resolve(nbLoadPdfJs()); } catch (e) { return Promise.reject(e); }
  return Promise.reject(new Error("no PDF reader here"));
}
function pdfFree() { const P = ui.pdf; ui.pdf = null; try { if (P && P.doc && typeof P.doc.destroy === "function") P.doc.destroy(); } catch (e) {} }
function readBytes(file) { return typeof file.arrayBuffer === "function" ? file.arrayBuffer() : new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsArrayBuffer(file); }); }
function pdfScale(w, h) { return Math.min(LIM.pdfLong / Math.max(w, h), Math.sqrt(LIM.pdfArea / (w * h)), LIM.pdfScale); }
function pdfCanvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
// drawPage(doc, n) → {url, w, h}: page n drawn, then shrunk like any picture
async function drawPage(doc, n) {
  const pg = await doc.getPage(n), v1 = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: pdfScale(v1.width, v1.height) });
  const c = pdfCanvas(Math.max(1, Math.floor(vp.width)), Math.max(1, Math.floor(vp.height))), g = c.getContext("2d");
  g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);   // a PDF page has no background: white, not black, in a JPEG
  await pg.render({ canvasContext: g, viewport: vp }).promise;
  try { if (typeof pg.cleanup === "function") pg.cleanup(); } catch (e) {}
  const go = (long, area, qq) => { const S = fitSize(c.width, c.height, long, area); return { url: canvasOf(c, S.w, S.h, 0).toDataURL("image/jpeg", qq), w: S.w, h: S.h }; };
  let out = go(LIM.long, LIM.area, 0.85); if (out.url.length > 560000) out = go(1280, 900000, 0.7);
  return out;
}
async function pickPdf(file) {
  const seq = ++ui.seq; pdfFree();
  ui.busy = "Opening the PDF…"; say(""); redraw();
  try {
    const lib = await pdfLib(); if (seq !== ui.seq) return;
    const doc = await lib.getDocument({ data: new Uint8Array(await readBytes(file)) }).promise;
    if (seq !== ui.seq) { try { doc.destroy(); } catch (e) {} return; }
    const n = Math.max(1, +doc.numPages || 1);
    ui.pdf = { doc, n, at: 1 };
    await usePic(await drawPage(doc, 1));
    if (seq !== ui.seq) return;
  } catch (e) { if (seq !== ui.seq) return; pdfFree(); say(PDF_FAIL); }
  ui.busy = ""; redraw();
}
async function pdfPage(n) {   // a page button: draw that page instead; the two points start over
  const P = ui.pdf; n = Math.round(+n);
  if (!can() || !P || !(n >= 1 && n <= Math.min(P.n, LIM.pdfPages)) || n === P.at || ui.busy) return;
  const seq = ++ui.seq;
  ui.busy = "Opening page " + n + "…"; say(""); redraw();
  try { const p = await drawPage(P.doc, n); if (seq !== ui.seq) return; P.at = n; await usePic(p); }
  catch (e) { if (seq !== ui.seq) return; say("Couldn't open page " + n + " of that PDF — try another page, or a screenshot of it."); }
  ui.busy = ""; redraw();
}
function pagesHTML() {   // "This PDF has 3 pages — the one with the map: [1] [2] [3]" on the scale step
  const P = ui.pdf; if (!P || P.n < 2) return "";
  const m = Math.min(P.n, LIM.pdfPages);
  let h = '<div class="gph-row gph-pages"><span class="gph-sm">This PDF has ' + P.n + " pages. Tap the page with the map:</span>";
  for (let i = 1; i <= m; i++) h += '<button type="button" class="gph-btn sm' + (i === P.at ? " on" : "") + '" data-ph="pdfpg" data-n="' + i + '"' + (i === P.at ? ' aria-pressed="true"' : "") + ' aria-label="Page ' + i + '">' + i + "</button>";
  return h + (P.n > m ? '<span class="gph-sm">Only the first ' + m + " pages can be picked here.</span>" : "") + "</div>";
}
// GARDENMAPPDF_END
async function turnPic() {
  const p = ui.pic; if (!p || ui.busy) return;
  ui.busy = "Turning…"; redraw();
  try { const t = (p.turn + 1) % 4, u = await turnUrl(p.url, t); p.turn = t; p.turned = u; ui.pts = []; ui.x0 = 0; ui.y0 = 0; ui.sugs = []; ui.fix = -1; ui.hi = -1; ui.found = false; } catch (e) { say("That picture couldn't be turned."); }
  ui.busy = ""; redraw();
}

// ── actions (each checks Mom or Dad; every write through the page's doors; a dry run writes nothing) ──
function setScale() {
  if (!can() || !ui.pic) return false;
  if (ui.pts.length < 2) { say("Tap both ends of something on the picture first."); return false; }
  const f = scaleFrom(ui.pts[0], ui.pts[1], ui.feet);
  if (!f) { say(dist(ui.pts[0], ui.pts[1]) < LIM.tap ? "Those two taps are too close together — pick two points farther apart." : "Type how many feet apart the two points are (a number, like 32 or 32.5)."); return false; }
  ui.f = f; ui.step = "line"; say("");
  return true;
}
function saveBg() {
  if (!can() || !ui.pic || !ui.f) return false;
  if (isDry()) { say("Trying it out (dry run): the scale is set on this picture, but nothing is saved.", true); ui.step = "find"; return false; }
  const old = saved(), p = ui.pic, keep = ui.keep && p.url.length <= LIM.photo;
  let id = "";
  if (keep) {
    id = old && old.photo && p.id === old.photo ? old.photo : String(call("id", "", "mp-") || "");
    if (id !== (old && old.photo) && !(photoOk(id, [p.url]) && call("putPhoto", false, id, [p.url], () => photoRefused(id)))) { say("Couldn't keep the picture — try again, or untick Keep."); return false; }
  }
  const rec = bgRec({ f: ui.f, x0: ui.x0, y0: ui.y0, w: p.w, h: p.h, turn: p.turn, photo: id, ts: now() });
  if (!rec || !call("write", false, PATH, rec)) { if (id && id !== (old && old.photo)) call("putPhoto", false, id, null); say("That didn't save. Try again."); return false; }
  if (old && old.photo && old.photo !== id) call("putPhoto", false, old.photo, null);   // the picture it replaced, or the one she un-kept
  p.id = id; ui.step = "find";
  say(keep ? "✓ Saved. The picture now sits under the yard grid." : "✓ Saved the scale. The picture wasn't kept — it stays on this device until you leave the map.", true);
  return true;
}
// photoRefused(id): the database said no to keeping the picture, after Save (the hub 2026-12-03: "a refused write is seen and said
// plainly … and the map still works with the scale alone"): the record loses its photo (one write), the scale stays
function photoRefused(id) {
  const b = saved();
  if (b && b.photo === id && can() && !isDry()) { const r = clone(b); delete r.photo; call("write", false, PATH, r); }
  if (ui.pic && ui.pic.id === id) ui.pic.id = "";
  ui.keep = false; say("Couldn't keep the picture — try again. The scale is still saved."); redraw();
}
function removeBg() {
  const old = saved(); if (!can() || !old) return false;
  if (isDry()) { say("Trying it out (dry run): nothing is removed."); return false; }
  if (!call("write", false, PATH, null)) { say("That didn't go through. Try again."); return false; }
  const urls = old.photo && ui.pic && ui.pic.id === old.photo ? [ui.pic.url] : null;
  if (old.photo) call("putPhoto", false, old.photo, null);
  ui.undo = { t: "bg", rec: old, urls }; ui.pic = null; ui.sugs = []; ui.fix = -1; ui.hi = -1; ui.found = false; ui.f = 0; ui.x0 = 0; ui.y0 = 0; ui.pts = []; ui.step = "pick";
  say("Removed the picture from the map.", true);
  return true;
}
function undoIt() {
  const u = ui.undo; ui.undo = null; if (!u || !can() || isDry()) return false;
  if (u.t === "bg") {
    const rec = clone(u.rec);
    if (rec.photo && !(u.urls && call("putPhoto", false, rec.photo, u.urls))) delete rec.photo;   // the picture couldn't come back: the scale still does
    if (!call("write", false, PATH, rec)) { say("Undo didn't go through."); return false; }
    if (u.urls && rec.photo) turnUrl(u.urls[0], rec.turn || 0).then(t => { ui.pic = { url: u.urls[0], turned: t, w: rec.w, h: rec.h, turn: rec.turn || 0, id: rec.photo }; ui.step = "find"; redraw(); }).catch(() => {});
    ui.f = rec.ftPerPx; ui.x0 = rec.x0; ui.y0 = rec.y0; say("✓ It's back.", true); return true;
  }
  if (u.t === "add") {   // take back out the one record Accept wrote
    const s = ui.sugs[u.i];
    if (!call("write", false, u.path, null)) { say("Undo didn't go through."); return false; }
    if (s) { s.st = "new"; delete s.path; }
    say("✓ Taken back off the map.", true); return true;
  }
  return false;
}
// ── PIECE 2: the suggestions ──
async function find() {
  if (!can() || !ui.pic || ui.reading || isDry()) return false;   // a dry run never calls the reader
  if (!ui.f) { say("Set the scale first, so the sizes mean something."); return false; }
  const fn = fetchFn(); if (!fn) { say("Finding things isn't available on this device."); return false; }
  const S = T(), pic = ui.pic; ui.reading = true; say(""); redraw();
  try {
    const r = await read(pic.turned, S.w, S.h, key(), fn);
    if (ui.pic === pic) {
      const keep = ui.sugs.filter(s => s.st === "added");   // what she already accepted stays; the rest is replaced
      r.sugs.forEach(s => { if (SUG[s.k].nm) s.name = nameFor(s.k, keep.concat(r.sugs.filter(x => x.name)), D().spaces); });
      ui.sugs = keep.concat(r.sugs); ui.fix = -1; ui.hi = -1; ui.found = true;
      say(r.msg, /^✓/.test(r.msg));
    }
  } catch (e) { say(String((e && e.message) || e)); }
  ui.reading = false; redraw();
  return true;
}
function accept(i) {
  const s = ui.sugs[i]; if (!can() || !s || s.st !== "new") return false;
  if (isDry()) { say("Trying it out (dry run): nothing is saved."); return false; }
  const R = recFor(s, cur(), D(), { ts: now(), id: p => String(call("id", "", p) || "") });
  if (R.err) { say(R.err); ui.hi = i; return false; }
  if (!call("write", false, R.path, R.val)) { say("That didn't save. Try again."); return false; }
  s.st = "added"; s.path = R.path; ui.fix = -1; ui.hi = -1; ui.undo = { t: "add", path: R.path, i };
  say("✓ Added " + R.what + " to the map (" + R.val.w + " × " + R.val.l + " ft).", true);
  return true;
}
function dismiss(i) { const s = ui.sugs[i]; if (!s || s.st !== "new") return false; s.st = "gone"; if (ui.fix === i) ui.fix = -1; if (ui.hi === i) ui.hi = -1; return true; }
function fixSize(i, which, v) {   // her typed width (east–west) or length (north–south), in feet
  const s = ui.sugs[i], f = parseFloat(v); if (!s || !ui.f || !(f > 0 && f <= LIM.yard)) return false;
  if (which === "w") s.w = f / ui.f; else s.h = f / ui.f; s.typed = true; return true;
}
function nudge(dx, dy) {   // the yard's corner one foot at a time (arrow buttons)
  if (!ui.pic || !ui.f) return;
  const S = T(), step = 1 / ui.f;
  ui.x0 = clamp(Math.round(ui.x0 + dx * step), -LIM.px, S.w); ui.y0 = clamp(Math.round(ui.y0 + dy * step), -LIM.px, S.h);
}
function tapAt(p) {   // a tap on the picture
  const S = T(); p = { x: clamp(p.x, 0, S.w), y: clamp(p.y, 0, S.h) };
  if (ui.step === "scale") { if (ui.pts.length >= 2) ui.pts = []; ui.pts.push({ x: Math.round(p.x), y: Math.round(p.y) }); say(""); return true; }
  if (ui.step === "line") { ui.x0 = Math.round(p.x); ui.y0 = Math.round(p.y); return true; }
  if (ui.step === "find") {   // a tap on a suggestion picks it out in the list (the smallest one under the finger)
    let best = -1, area = Infinity;
    ui.sugs.forEach((s, i) => { if (s.st === "gone") return; if (p.x >= s.x && p.x <= s.x + s.w && p.y >= s.y && p.y <= s.y + s.h && s.w * s.h < area) { best = i; area = s.w * s.h; } });
    ui.hi = best; return true;
  }
  return false;
}
// pan(start, d): a drag on the picture in ③ Line up shifts the yard grid (and what is already on the map) with the finger, by d px
function pan(start, d) { const S = T(); ui.x0 = clamp(Math.round(start.x + d.x), -LIM.px, S.w); ui.y0 = clamp(Math.round(start.y + d.y), -LIM.px, S.h); }
function dragTo(h, p, off) {   // a handle dragged to p (picture px); off: where the grip was taken, for a whole-box move
  const S = T(); p = { x: Math.round(clamp(p.x, 0, S.w)), y: Math.round(clamp(p.y, 0, S.h)) };
  if (h === "a" || h === "b") { const i = h === "a" ? 0 : 1; if (ui.pts[i]) ui.pts[i] = p; return; }
  if (h === "corner") { ui.x0 = p.x; ui.y0 = p.y; return; }
  if (h === "pan") return;   // a drag on the picture itself: see pan()
  const s = ui.sugs[ui.fix]; if (!s || s.st !== "new") return;
  if (h === "nw") { const x1 = s.x + s.w, y1 = s.y + s.h; s.x = Math.min(p.x, x1 - 2); s.y = Math.min(p.y, y1 - 2); s.w = x1 - s.x; s.h = y1 - s.y; }
  else if (h === "se") { s.w = Math.max(2, p.x - s.x); s.h = Math.max(2, p.y - s.y); }
  else if (h === "mv") { const o = off || { x: s.w / 2, y: s.h / 2 }; s.x = Math.round(clamp(p.x - o.x, 0, S.w - s.w)); s.y = Math.round(clamp(p.y - o.y, 0, S.h - s.h)); }
  s.typed = false;
}

// ── drawing ──
const STEPS = [["pick", "① Picture"], ["scale", "② Scale"], ["line", "③ Line up"], ["find", "④ Find things"]];
function btn(text, a, more, cls) { return '<button type="button" class="gph-btn' + (cls ? " " + cls : "") + '" data-ph="' + a + '"' + (more || "") + ">" + text + "</button>"; }
function pc(v, of) { return (Math.round(v / of * 100000) / 1000) + "%"; }
function overlayHTML() {   // everything drawn over the picture, in the picture's own pixels
  const S = T(), bg = cur();
  let svg = "", html = "";
  if (ui.step === "scale") {
    if (ui.pts.length === 2) svg += '<line x1="' + ui.pts[0].x + '" y1="' + ui.pts[0].y + '" x2="' + ui.pts[1].x + '" y2="' + ui.pts[1].y + '" class="gph-ln"/>';
    ui.pts.forEach((p, i) => { html += '<span class="gph-pt" data-phh="' + (i ? "b" : "a") + '" style="left:' + pc(p.x, S.w) + ";top:" + pc(p.y, S.h) + '" aria-label="Point ' + (i ? "B" : "A") + '">' + (i ? "B" : "A") + "</span>"; });
  }
  if (bg && (ui.step === "line" || ui.step === "find")) {
    const E = extentFt(bg), every = Math.max(E.w, E.h) > 300 ? 50 : 10;
    const k0 = v => Math.max(0, Math.ceil(-v * bg.ftPerPx / every - 1e-9)) * every, gy = Math.max(0, bg.y0), gx = Math.max(0, bg.x0);   // grid lines on the picture only
    if (ui.step === "line") for (let x = k0(bg.x0); x <= E.w + 1e-9; x += every) { const X = bg.x0 + x / bg.ftPerPx; svg += '<line x1="' + X + '" y1="' + gy + '" x2="' + X + '" y2="' + S.h + '" class="gph-gl"/>'; }
    if (ui.step === "line") for (let y = k0(bg.y0); y <= E.h + 1e-9; y += every) { const Y = bg.y0 + y / bg.ftPerPx; svg += '<line x1="' + gx + '" y1="' + Y + '" x2="' + S.w + '" y2="' + Y + '" class="gph-gl"/>'; }
    const mine = {}; ui.sugs.forEach(g => { if (g.path) mine[g.path.split("/")[2]] = 1; });   // just accepted here: drawn as the suggestion
    placed(D()).forEach(o => { if (mine[o.id]) return;   // what is already on the map, dashed, so she can line the picture up under it
      const r = feetRect(bg, o);
      svg += '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" class="gph-old' + (o.mk ? " mk" : "") + '"/>';
      if (!o.mk) html += '<span class="gph-lab old" style="left:' + pc(r.x, S.w) + ";top:" + pc(r.y, S.h) + '">' + esc(o.name) + "</span>"; });
    if (ui.step === "line" && bg.x0 >= 0 && bg.y0 >= 0) html += '<span class="gph-corner" data-phh="corner" style="left:' + pc(bg.x0, S.w) + ";top:" + pc(bg.y0, S.h) + '" aria-label="The yard\'s top-left corner">✚</span>';
  }
  if (ui.step === "find") ui.sugs.forEach((g, i) => {   // the suggestions: numbered boxes; the one being fixed has its handles
    if (g.st === "gone") return;
    const on = i === ui.hi || i === ui.fix;
    svg += '<rect x="' + g.x + '" y="' + g.y + '" width="' + g.w + '" height="' + g.h + '" class="gph-sg ' + g.k + (g.st === "added" ? " ok" : "") + (on ? " hi" : "") + '"/>';
    html += '<span class="gph-lab sg' + (g.st === "added" ? " ok" : "") + (on ? " hi" : "") + '" style="left:' + pc(g.x, S.w) + ";top:" + pc(g.y, S.h) + '">' + (g.st === "added" ? "✓" : "#" + (i + 1)) + " " + SUG[g.k].em + "</span>";
    if (i === ui.fix && g.st === "new") [["nw", g.x, g.y, "Drag this corner"], ["se", g.x + g.w, g.y + g.h, "Drag this corner"], ["mv", g.x + g.w / 2, g.y + g.h / 2, "Drag to move it"]].forEach(([k, x, y, t]) => {
      html += '<span class="gph-hd' + (k === "mv" ? " mv" : "") + '" data-phh="' + k + '" style="left:' + pc(x, S.w) + ";top:" + pc(y, S.h) + '" aria-label="' + t + '">' + (k === "mv" ? "✥" : "") + "</span>"; });
  });
  return '<svg class="gph-svg" viewBox="0 0 ' + S.w + " " + S.h + '" preserveAspectRatio="none" aria-hidden="true">' + svg + "</svg>" + html;
}
function boxHTML() {
  const S = T();
  return '<div class="gph-wrap"><div class="gph-box' + (ui.step === "line" ? " pan" : "") + '" data-phbox="1" style="aspect-ratio:' + S.w + " / " + S.h + ";width:min(100%,calc(58vh * " + S.w + " / " + S.h + '))">' +
    '<img src="' + esc(ui.pic.turned) + '" alt="Your picture of the yard" draggable="false"><div class="gph-ov" data-phov="1">' + overlayHTML() + "</div></div></div>";
}
function sizeWords(bg) { const E = extentFt(bg), S = T(); return "1 foot is about " + n1(1 / bg.ftPerPx) + " pixels on this picture, so the whole picture is about " + Math.round(S.w * bg.ftPerPx) + " × " + Math.round(S.h * bg.ftPerPx) + " ft (worked out from your two points)." + (bg.x0 || bg.y0 ? " East and south of the yard's corner it covers about " + Math.round(E.w) + " × " + Math.round(E.h) + " ft." : "") +
  (bg.x0 < 0 || bg.y0 < 0 ? " The yard's corner is " + [bg.x0 < 0 ? "about " + Math.round(-bg.x0 * bg.ftPerPx) + " ft west" : "", bg.y0 < 0 ? "about " + Math.round(-bg.y0 * bg.ftPerPx) + " ft north" : ""].filter(Boolean).join(" and ") + " of the picture's edge." : ""); }
function stepBody() {
  const b = saved(), dry = isDry(), p = ui.pic;
  let h = "";
  if (ui.step === "pick" || !p) {
    if (b && !b.photo) h += '<div class="gph-note">A scale is saved (1 foot ≈ ' + n1(1 / b.ftPerPx) + " pixels), but the picture wasn't kept. Choose the same picture again and the scale comes back.</div>";
    if (b && b.photo && ui.loadId) h += '<div class="gph-note">⏳ Reading the kept picture…</div>';
    h += '<div class="gph-sub">Choose a picture of your yard seen from above: a screenshot of your county\'s map page, an aerial view, or a drawing of your lot. Take the screenshot yourself — the app doesn\'t look anything up.</div>' +
      '<label class="gph-btn main gph-file">' + (ui.busy ? "⏳ " + esc(ui.busy) : "📷 Choose a picture or PDF") + '<input type="file" accept="image/*,application/pdf,.pdf" data-phf="file"></label>' +
      '<div class="gph-sm">A county map page or a plat saved as a PDF works too: its page is drawn here as a picture.</div>';
    return h;
  }
  if (ui.step === "scale") {
    h += '<div class="gph-sub"><b>Tap both ends of something whose length you know</b> — a wall of the house, a fence, or a property line with its length printed on the county page. Then type the feet between them.</div>';
    h += pagesHTML() + (ui.busy ? '<div class="gph-note">⏳ ' + esc(ui.busy) + "</div>" : "") + boxHTML();
    h += '<div class="gph-row"><span class="gph-sm">' + (ui.pts.length === 0 ? "Tap the first end (A)." : ui.pts.length === 1 ? "Now tap the other end (B)." : "A and B are set — drag either one to fix it, or tap again to start over.") + "</span></div>";
    h += '<div class="gph-row"><label class="gph-f">Feet from A to B <input class="gph-in" inputmode="decimal" maxlength="7" data-phf="feet" value="' + esc(ui.feet) + '" placeholder="e.g. 40"></label>' + btn("Set the scale", "scale", "", "main") + "</div>";
    h += '<div class="gph-row">' + btn("↻ Turn a quarter", "turn") + '<label class="gph-chk"><input type="checkbox" data-phf="north"' + (ui.north ? " checked" : "") + "> North is at the top of this picture</label></div>";
    if (!ui.north) h += '<div class="gph-sm">The map has north at the top. County maps usually show a north arrow — turn the picture until it points up.</div>';
    h += '<div class="gph-sm">④ Find things comes after this step: set the scale first, so the sizes mean something.</div>';
    return h;
  }
  const bg = cur();
  if (ui.step === "line") {
    h += '<div class="gph-sub"><b>Line it up with the yard grid.</b> The map counts feet from its top-left (north-west) corner ✚. Tap the spot on the picture where that corner should be, or drag the picture to shift the grid. Anything already on your map is drawn in dashed lines — shift it until it sits on top of the real thing.</div>';
    h += boxHTML();
    h += '<div class="gph-row"><span class="gph-sm">Move the corner 1 foot:</span>' + btn("◀", "nudge", ' data-dx="-1" data-dy="0" aria-label="1 foot west"') + btn("▲", "nudge", ' data-dx="0" data-dy="-1" aria-label="1 foot north"') +
      btn("▼", "nudge", ' data-dx="0" data-dy="1" aria-label="1 foot south"') + btn("▶", "nudge", ' data-dx="1" data-dy="0" aria-label="1 foot east"') + "</div>";
    h += '<div class="gph-sm">' + esc(sizeWords(bg)) + "</div>";
    const big = p.url.length > LIM.photo;
    h += '<label class="gph-chk"><input type="checkbox" data-phf="keep"' + (ui.keep && !big ? " checked" : "") + (big ? " disabled" : "") + "> Keep this picture as the map's background</label>" +
      '<div class="gph-sm">' + (big ? "This picture is too big to keep — the scale can still be saved." : "Kept, it is saved with the map and read only when the map is open. Not kept, only the scale is saved and the picture stays on this device until you leave the map.") + "</div>";
    h += '<div class="gph-row">' + btn(dry ? "Save (trying it out)" : "Save", "save", "", "main") + btn("← Scale", "go", ' data-s="scale"') + "</div>";
    return h;
  }
  // ④ find: what is set, then ✨ Find things and the suggestions
  h += '<div class="gph-sub">' + (b && b.photo && p.id === b.photo ? "This picture is under the yard grid." : b ? "The scale is saved. The picture isn't kept, so it shows here only until you leave the map." : "The scale is set on this picture, but not saved yet.") +
    " " + btn("② Scale", "go", ' data-s="scale"', "sm") + btn("③ Line up", "go", ' data-s="line"', "sm") + (b ? btn("🗑 Remove the picture", "remove", "", "sm") : "") + "</div>";
  if (!bg) return h + '<div class="gph-note">Set the scale first, so the sizes mean something.</div>';
  const k = key(), live = ui.sugs.filter(g => g.st === "new").length;
  h += '<div class="gph-row">' + (dry ? '<span class="gph-dry">Trying it out (dry run): the picture isn\'t sent to Claude here.</span>'
    : k ? btn(ui.reading ? "⏳ Looking…" : ui.found ? "✨ Look again" : "✨ Find things in the picture", "find", ui.reading ? " disabled" : "", "main")
    : '<span class="gph-sm">No Claude key on this device, so it can\'t look at the picture — you can still place things by hand on the map.</span>') + "</div>";
  if (!dry && k) h += '<div class="gph-sm">Only the picture goes to Claude, with the family\'s own key. Each thing it finds is a suggestion: nothing goes on the map until you tap Accept.</div>';
  h += boxHTML() + '<div class="gph-sm">' + esc(sizeWords(bg)) + "</div>";
  if (ui.sugs.some(g => g.st !== "gone")) h += '<div class="gph-cards">' + ui.sugs.map((g, i) => cardHTML(g, i, bg)).join("") + "</div>";
  else if (ui.found && !live) h += '<div class="gph-sm">Nothing left to check.</div>';
  return h;
}
function feetWords(g, bg) {
  const F = rectFeet(bg, g);
  return (g.typed ? F.w + " × " + F.l + " ft (your size)" : "about " + F.w + " × " + F.l + " ft (worked out from the picture)") +
    (F.x < 0 || F.y < 0 ? " · north or west of the yard's corner" : " · about " + F.x + " ft east and " + F.y + " ft south of the yard's corner");
}
function opt(v, label, cur) { return '<option value="' + esc(v) + '"' + (v === cur ? " selected" : "") + ">" + esc(label) + "</option>"; }
function cardHTML(g, i, bg) {
  if (g.st === "gone") return "";
  const K = SUG[g.k], on = i === ui.hi || i === ui.fix, d = ' data-i="' + i + '"';
  let h = '<div class="gph-card' + (on ? " hi" : "") + (g.st === "added" ? " ok" : "") + '" data-phcard="' + i + '"><div class="gph-ct"><b>#' + (i + 1) + " " + K.em + " " + esc(K.t) + "</b>" +
    '<span class="gph-sm">' + esc(feetWords(g, bg)) + '</span><span class="gph-sm">Claude: ' + esc(SURE[g.sure]) + "</span></div>";
  if (g.st === "added") return h + '<div class="gph-sm gph-okt">✓ On the map' + (g.name ? " as " + esc(g.name) : "") + ".</div></div>";
  const twin = sameAs(g, bg, D());
  if (twin) h += '<div class="gph-sm gph-warnt">This looks like ' + esc(twin) + ", already on your map. Dismiss it unless it is a different one.</div>";
  if (!K.save) return h + '<div class="gph-sm">Shown only, not saved — the map has no marker for a ' + esc(K.t.toLowerCase()) + ".</div>" + '<div class="gph-row">' + btn("✕ Dismiss", "dismiss", d, "sm") + "</div></div>";
  if (K.save === "space") {
    const SP = SPX(), kinds = SP ? SP.KINDS.filter(x => x.grow && !x.indoor && !x.many) : [];
    h += '<div class="gph-row"><label class="gph-f">Name <input class="gph-in wide" maxlength="40" data-phf="nm"' + d + ' value="' + esc(g.name) + '"></label>' +
      '<label class="gph-f">Kind <select class="gph-in wide" data-phf="sk"' + d + ">" + kinds.map(x => opt(x.k, x.em + " " + x.t, g.sk || K.sk)).join("") + "</select></label></div>";
  } else if (K.mks.length > 1) h += '<div class="gph-row"><label class="gph-f">Marker <select class="gph-in wide" data-phf="mk"' + d + ">" + K.mks.map(m => opt(m, MK_WORDS[m], g.mk || K.mk)).join("") + "</select></label></div>";
  if (i === ui.fix) {
    const F = rectFeet(bg, g);
    h += '<div class="gph-row"><span class="gph-sm">Drag its corners on the picture, or type its size:</span><label class="gph-f">East–west <input class="gph-in" inputmode="decimal" maxlength="5" data-phf="fw"' + d + ' value="' + F.w + '"> ft</label>' +
      '<label class="gph-f">North–south <input class="gph-in" inputmode="decimal" maxlength="5" data-phf="fl"' + d + ' value="' + F.l + '"> ft</label></div>';
  }
  return h + '<div class="gph-row">' + btn(isDry() ? "✓ Accept (trying it out)" : "✓ Accept", "accept", d, "main sm") + (i === ui.fix ? btn("Done fixing", "fix", d + ' data-off="1"', "sm") : btn("✏️ Fix", "fix", d, "sm")) + btn("✕ Dismiss", "dismiss", d, "sm") + "</div></div>";
}
function html() {
  css();
  if (!can()) return "";
  let h = '<div class="gph" data-gph="root"><div class="gph-top">' + btn("← Back to the map", "back") + '<b class="gph-title">🖼 Start from a picture</b></div>';
  const at = STEPS.findIndex(s => s[0] === (ui.pic ? ui.step : "pick"));
  h += '<div class="gph-steps">' + STEPS.map((s, i) => '<span class="gph-st' + (i === at ? " on" : i < at ? " did" : "") + '">' + s[1] + "</span>").join("") + "</div>";
  h += '<div class="gph-limits">' + esc(LIMITS) + "</div>";
  if (isDry()) h += '<div class="gph-dry">Trying it out (dry run): nothing here is saved.</div>';
  if (ui.undo) h += '<div class="gph-okm">' + esc(ui.ok || "Done.") + " " + btn("↩ Undo", "undo", "", "sm") + "</div>";
  else if (ui.ok) h += '<div class="gph-okm">' + esc(ui.ok) + "</div>";
  if (ui.msg) h += '<div class="gph-msg" role="alert">' + esc(ui.msg) + "</div>";
  return h + stepBody() + "</div>";
}
// underlayHTML(W, H): the picture under the yard grid (W × H feet), for gardenmap.js to put first inside its grid; "" when none
function underlayHTML(W, H) {
  css();
  const bg = cur(); if (!bg || !ui.pic || !(W > 0 && H > 0)) return "";
  const u = underlay(bg, W, H);
  return '<img class="gph-under" alt="" aria-hidden="true" draggable="false" src="' + esc(ui.pic.turned) + '" style="left:' + u.left + "%;top:" + u.top + "%;width:" + u.width + "%;height:" + u.height + '%">';
}
// yardMin(): the yard size (feet) the map should grow to so the picture's part east and south of the corner shows (≤ 1000)
function yardMin() { const bg = cur(); if (!bg || !ui.pic) return null; const E = extentFt(bg); return { w: Math.min(LIM.yard + 1, Math.ceil(E.w)), h: Math.min(LIM.yard + 1, Math.ceil(E.h)) }; }

// ── taps, typing and drags: listeners on the page's root while bound ──
const mine = t => !!(t && t.closest && t.closest('[data-gph="root"]'));
function act(a, ds) {
  if (!can()) return;
  if (a === "back") { close(); call("back", null); return; }
  if (a === "turn") { turnPic(); return; }
  if (a === "find") { find(); return; }
  const i = +ds.i;
  if (a === "scale") setScale();
  else if (a === "save") saveBg();
  else if (a === "remove") removeBg();
  else if (a === "undo") undoIt();
  else if (a === "nudge") nudge(+ds.dx || 0, +ds.dy || 0);
  else if (a === "go" && ui.pic && (ds.s === "scale" || (ds.s === "line" && ui.f))) { ui.step = ds.s; say(""); }
  else if (a === "pdfpg") { pdfPage(ds.n); return; }
  else if (a === "accept") accept(i);
  else if (a === "dismiss") dismiss(i);
  else if (a === "fix") { ui.fix = ds.off ? -1 : i; ui.hi = ui.fix; }
  redraw();
}
function onClick(e) { if (!mine(e.target)) return; const t = e.target.closest("[data-ph]"); if (!t || t.disabled) return; act(t.getAttribute("data-ph"), t.dataset || {}); }
function onInput(e) {
  if (!mine(e.target)) return; const t = e.target, k = t.getAttribute && t.getAttribute("data-phf"); if (!k) return;
  if (k === "feet") { ui.feet = String(t.value || "").slice(0, 7); return; }   // typing: no redraw under her finger
  const g = ui.sugs[+t.getAttribute("data-i")];
  if (g && k === "nm") { g.name = String(t.value || "").slice(0, 40); return; }
  if (g && (k === "fw" || k === "fl")) { if (fixSize(+t.getAttribute("data-i"), k === "fw" ? "w" : "l", t.value)) { const ov = rootEl && rootEl.querySelector("[data-phov]"); if (ov) ov.innerHTML = overlayHTML(); } return; }   // the box on the picture follows; the card waits
  if (e.type !== "change") return;
  if (k === "file") { const f = t.files && t.files[0]; try { t.value = ""; } catch (x) {} pickFile(f); return; }
  if (k === "keep") { ui.keep = !!t.checked; return; }
  if (k === "north") { ui.north = !!t.checked; redraw(); return; }
  if (g && k === "sk") { g.sk = String(t.value || ""); return; }
  if (g && k === "mk") { g.mk = String(t.value || ""); return; }
}
function boxPt(box, e) { const r = box.getBoundingClientRect(), S = T(); return { x: (e.clientX - r.left) / r.width * S.w, y: (e.clientY - r.top) / r.height * S.h }; }
function onDown(e) {
  if (!mine(e.target) || ptr) return; const box = e.target.closest("[data-phbox]"); if (!box || !ui.pic) return;
  const h = e.target.closest("[data-phh]");
  ptr = { box, sx: e.clientX, sy: e.clientY, h: h ? h.getAttribute("data-phh") : "", moved: false, id: e.pointerId };
  const g = ui.sugs[ui.fix]; if (ptr.h === "mv" && g) { const q = boxPt(box, e); ptr.off = { x: q.x - g.x, y: q.y - g.y }; }
  if (!ptr.h && ui.step === "line") { ptr.h = "pan"; ptr.start = { x: ui.x0, y: ui.y0 }; ptr.p0 = boxPt(box, e); try { box.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); }
  if (ptr.h) { try { box.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); }
}
function onMove(e) {
  if (!ptr || e.pointerId !== ptr.id) return;
  if (Math.abs(e.clientX - ptr.sx) + Math.abs(e.clientY - ptr.sy) > 4) ptr.moved = true;
  if (!ptr.h || !ptr.moved) return;
  const q = boxPt(ptr.box, e); if (ptr.h === "pan") pan(ptr.start, { x: q.x - ptr.p0.x, y: q.y - ptr.p0.y }); else dragTo(ptr.h, q, ptr.off);
  const ov = ptr.box.querySelector("[data-phov]"); if (ov) ov.innerHTML = overlayHTML();   // only the marks over the picture move; no page redraw mid-drag
}
function onUp(e) {
  if (!ptr || e.pointerId !== ptr.id) return; const P = ptr; ptr = null;
  if (!P.moved) {
    if (!tapAt(boxPt(P.box, e))) return;
    redraw();
    if (ui.step === "find" && ui.hi >= 0) try { const c = rootEl && rootEl.querySelector('[data-phcard="' + ui.hi + '"]'); if (c && c.scrollIntoView) c.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (x) {}   // its card, below the picture
    return;
  }
  const q = boxPt(P.box, e); if (P.h === "pan") pan(P.start, { x: q.x - P.p0.x, y: q.y - P.p0.y }); else if (P.h) dragTo(P.h, q, P.off);
  redraw();
}
function onCancel() { if (ptr) { ptr = null; redraw(); } }
const LISTEN = [["click", onClick], ["input", onInput], ["change", onInput], ["pointerdown", onDown], ["pointermove", onMove], ["pointerup", onUp], ["pointercancel", onCancel]];
function attach(el) { if (!el || !el.addEventListener || rootEl === el) return; unbind(); rootEl = el; LISTEN.forEach(([k, f]) => el.addEventListener(k, f)); }
function unbind() { if (rootEl) { const el = rootEl; LISTEN.forEach(([k, f]) => { try { el.removeEventListener(k, f); } catch (e) {} }); } rootEl = null; ptr = null; }
function busy() { return !!ptr; }

// ── style (its own prefix) ──
const CSS = `
.gph{font-size:13px;line-height:1.4;color:#1e293b;display:flex;flex-direction:column;gap:8px}
.gph-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.gph-title{font-size:16px;flex:1 1 auto}
.gph-steps{display:flex;flex-wrap:wrap;gap:6px}.gph-st{font-size:12px;font-weight:700;color:#94a3b8;border:1.5px solid #e2e8f0;border-radius:99px;padding:3px 10px}
.gph-st.on{color:#fff;background:#2B7A78;border-color:#2B7A78}.gph-st.did{color:#15803d;border-color:#bbf7d0}
.gph-limits{font-size:12px;color:#475569;background:#f8fafc;border:1.5px solid #e2e8f0;border-radius:10px;padding:6px 10px}
.gph-dry{font-size:12.5px;font-weight:700;color:#b45309}
.gph-msg{background:#fef2f2;border:1.5px solid #fecaca;color:#991b1b;border-radius:10px;padding:6px 10px;font-weight:700}
.gph-okm{background:#ecfdf5;border:1.5px solid #bbf7d0;color:#166534;border-radius:10px;padding:6px 10px;font-weight:700}
.gph-note{background:#fffbeb;border:1.5px solid #fde68a;color:#92400e;border-radius:10px;padding:6px 10px;font-weight:700}
.gph-sub{font-size:13px;color:#334155}.gph-sm{font-size:12px;color:#64748b}
.gph-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.gph-btn{border:1.5px solid #cbd5e1;background:#fff;color:#334155;border-radius:20px;padding:6px 12px;min-height:36px;font:800 13px 'DM Sans',sans-serif;cursor:pointer}
.gph-btn.main,.gph-btn.on{background:#2B7A78;border-color:#2B7A78;color:#fff}.gph-btn.sm{min-height:28px;padding:3px 10px;font-size:12px}.gph-btn:disabled{opacity:.45;cursor:default}
.gph-file{display:inline-flex;align-items:center;align-self:flex-start}.gph-file input{display:none}
.gph-f{display:inline-flex;align-items:center;gap:6px;font-weight:700;color:#475569}
.gph-in{border:1.5px solid #cbd5e1;border-radius:9px;padding:6px 8px;min-height:36px;font:600 14px 'DM Sans',sans-serif;background:#fff;color:#1e293b;width:7em;box-sizing:border-box}
.gph-chk{display:inline-flex;align-items:center;gap:6px;font-weight:700;color:#334155}
.gph-wrap{border:1.5px solid #cbd5e1;border-radius:10px;background:#f1f5f9;padding:16px;display:flex;justify-content:center}
.gph-box{position:relative;max-width:100%;cursor:crosshair;user-select:none;-webkit-user-select:none}
.gph-box.pan{cursor:move;touch-action:none}.gph-box img{display:block;width:100%;height:100%;pointer-events:none}
.gph-ov{position:absolute;inset:0}.gph-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.gph-ln{stroke:#dc2626;stroke-width:3;vector-effect:non-scaling-stroke}
.gph-gl{stroke:rgba(255,255,255,.85);stroke-width:1;vector-effect:non-scaling-stroke;filter:drop-shadow(0 0 1px #000)}
.gph-old{fill:none;stroke:#1d4ed8;stroke-width:2;stroke-dasharray:6 4;vector-effect:non-scaling-stroke}.gph-old.mk{stroke:#475569}
.gph-pt,.gph-corner{position:absolute;transform:translate(-50%,-50%);width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:900 13px 'DM Sans',sans-serif;cursor:grab;touch-action:none}
.gph-pt{background:#dc2626;color:#fff;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.5)}
.gph-corner{background:#2563eb;color:#fff;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.5);font-size:16px}
.gph-lab{position:absolute;font:700 11px 'DM Sans',sans-serif;background:rgba(255,255,255,.85);border-radius:4px;padding:0 3px;pointer-events:none;white-space:nowrap}.gph-lab.old{color:#1d4ed8}
.gph-sg{fill:rgba(250,204,21,.18);stroke:#ca8a04;stroke-width:2;vector-effect:non-scaling-stroke}.gph-sg.bed,.gph-sg.rows{stroke:#16a34a;fill:rgba(74,222,128,.2)}
.gph-sg.tree{stroke:#065f46}.gph-sg.house,.gph-sg.shed{stroke:#7c3aed;fill:rgba(167,139,250,.18)}.gph-sg.driveway,.gph-sg.lawn{stroke:#64748b;stroke-dasharray:4 3;fill:none}
.gph-sg.ok{stroke:#15803d;stroke-width:3;fill:rgba(34,197,94,.3)}.gph-sg.hi{stroke:#2563eb;stroke-width:4}
.gph-lab.sg{color:#1e293b}.gph-lab.sg.hi{background:#2563eb;color:#fff}.gph-lab.sg.ok{background:#15803d;color:#fff}
.gph-hd{position:absolute;transform:translate(-50%,-50%);width:26px;height:26px;border-radius:6px;background:#2563eb;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.5);cursor:grab;touch-action:none;color:#fff;font-size:15px;display:flex;align-items:center;justify-content:center}.gph-hd.mv{border-radius:50%}
.gph-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:8px}
.gph-card{border:1.5px solid #e2e8f0;border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:6px;background:#fff;min-width:0}.gph-card.hi{border-color:#2563eb;box-shadow:0 0 0 2px #bfdbfe}.gph-card.ok{background:#f0fdf4;border-color:#bbf7d0}
.gph-ct{display:flex;flex-direction:column;gap:1px}.gph-okt{color:#15803d;font-weight:700}.gph-warnt{color:#b45309;font-weight:700}
.gph-in.wide{width:auto;min-width:0;max-width:100%}
.gph-under{position:absolute;max-width:none;pointer-events:none;opacity:.6;z-index:0}
`;
function css() { try { if (typeof document !== "undefined" && document.head && !document.getElementById("gph-style")) { const s = document.createElement("style"); s.id = "gph-style"; s.textContent = CSS; document.head.appendChild(s); } } catch (e) {} }
function bind(p) { page = p || null; const el = call("root", null); if (el && can()) attach(el); css(); }

const API = { version: 1, PATH, MP_RE, LIM, BG_KEYS, LIMITS,
  turnedSize, turnPt, unturnPt, dist, scaleFrom, pxToFt, ftToPx, rectFeet, feetRect, extentFt, underlay, fitSize,
  bgOk, photoOk, putOk, bgRec, SUG, findPrompt, requestBody, loadAnswer, read, recFor, nameFor, placed, sameAs, find, accept, dismiss, fixSize,
  pan, bind, unbind, open, close, isOpen, prime, reset, html, underlayHTML, yardMin, busy, act, tapAt, dragTo, setScale, saveBg, removeBg, undoIt, nudge,
  _test: { ui: () => ui, set: o => Object.assign(ui, o), pickFile, onInput } };
if (typeof window !== "undefined") window.HA_GARDEN_MAPPHOTO = API;
if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
// GARDENMAPPHOTO_END
