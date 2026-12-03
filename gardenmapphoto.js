// GARDENMAPPHOTO_START — 🗺 Garden map ▸ 🖼 Start from a picture. Her words 2026-12-03: "Would it also be possible to upload a
// picture of GIS and AI maps out the yard for the people? And maybe even if they have the aerial view and you can see some of
// the gardens, it would go ahead and map the gardens." Her "go" 2026-12-03 to the two pieces the hub named:
//   PIECE 1 (no AI) — a picture of the yard from above (a county map (GIS) screenshot, an aerial view, a drawing of the lot)
//     under the yard grid at the right scale: she taps two points on the picture and types how many feet apart they are, turns
//     it a quarter if it is sideways, then lines it up with the yard grid (the grid's top-left corner can sit anywhere on it).
// Her standing wishes, kept here: plain kid-safe words; Mom or Dad (a kid's device reads and writes nothing); a dry run writes
// nothing; nothing of a family's in the code; nothing guessed and dressed up as measured; NO new outside service — she chooses
// a picture she took herself, and this file never fetches a map, a tile or anything from a GIS server.
//
// DATA (every write goes through the page's doors; one record per write; Mom or Dad; never in a dry run)
//   garden/mapbg         {ftPerPx, x0, y0, w, h, turn?, photo?, ts} — ONE small record, written by the page's put():
//                          w, h      the picture's size in pixels as chosen (after shrinking), BEFORE any turn; 16–4096 each
//                          turn      quarter-turns clockwise, 1–3 (none: north is already at the top)
//                          ftPerPx   feet per picture pixel, from her two points and her feet (0.001–50, 6 significant digits)
//                          x0, y0    where the yard's top-left (north-west) corner sits on the TURNED picture, whole pixels inside it
//                          photo     "mp-…" only when she ticked "Keep this picture as the map's background" (off by default)
//   gardenPhotos/<mp-…>  [one picture as a data URL] — its own top-level node, read only while the map is open; through the
//                        page's narrow photo door (putPhoto). Not kept → nothing of the picture is stored anywhere; the
//                        scale still is, and adding the same picture again (same size) picks it back up.
//   🗑 Remove the picture: the record, then the kept picture (two writes, one record each); ↩ Undo writes both back.
//
// GEOMETRY (pure, tested directly): a point on the turned picture (px) ⇄ yard feet: X = (x − x0) × ftPerPx, Y = (y − y0) × ftPerPx.
// The scale is the same whichever way the picture is turned (a distance doesn't change when the picture turns).
//
// HOW garden.js USES IT (not hooked yet — see the patch plan in the report): HA_GARDEN_MAPPHOTO.bind(page) on each draw while the
// map is open, then html() for the picture view and underlayHTML(W, H) inside the yard grid. page = {root(), can(), dry(),
// data() → {spaces, marks, mapbg}, write(path, val) → bool (its put), putPhoto(id, urls|null) → bool, readPhoto(id) → Promise,
// id(prefix), now(), redraw(), back()}. Taps and drags: listeners on page.root() while bound; unbind() takes them off (the map's
// close). Names: classes gph-, data-ph… attributes, nothing on window but HA_GARDEN_MAPPHOTO. Node: require(); browser: window.
(function () {
"use strict";

function SPX() {   // gardenspaces.js (recOk, KINDS, nextOrder) — shared, never copied
  try { if (typeof window !== "undefined" && window.HA_GARDEN_SPACES) return window.HA_GARDEN_SPACES; } catch (e) {}
  try { if (typeof module !== "undefined" && typeof require === "function") return require("./gardenspaces.js"); } catch (e) {}
  return null;
}

const PATH = "garden/mapbg";
const MP_RE = /^mp-[a-z0-9]{4,24}$/;
const LIM = { px: 4096, minPx: 16, fMin: 0.001, fMax: 50, feet: 2000, tap: 10, photo: 600000, long: 1536, area: 1150000, yard: 999 };
const BG_KEYS = ["photo", "ftPerPx", "x0", "y0", "turn", "w", "h", "ts"];
const LIMITS = "Good to know: a picture can be old, trees hide what is under them, small beds may be missed, and lines from a county map are not a survey.";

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
  if (!isInt(r.x0, 0, T.w) || !isInt(r.y0, 0, T.h)) return false;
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

// ── the page and what is open ──
let page = null, rootEl = null, ptr = null;
const fresh = () => ({ open: false, step: "pick", pic: null, pts: [], feet: "", f: 0, x0: 0, y0: 0, keep: false, north: false, msg: "", ok: "", busy: "", undo: null, loadId: "" });
let ui = fresh();
const call = (k, d, ...a) => { try { return page && typeof page[k] === "function" ? page[k](...a) : d; } catch (e) { return d; } };
const can = () => !!call("can", false);
const isDry = () => !!call("dry", false);
function D() { const d = call("data", null) || {}; return { spaces: d.spaces || {}, marks: d.marks || {}, mapbg: d.mapbg || null }; }
function saved() { const b = D().mapbg; return bgOk(b) ? b : null; }
function redraw() { call("redraw", null); }
function now() { return +call("now", 0) || Date.now(); }
function T() { const p = ui.pic; return p ? turnedSize(p.w, p.h, p.turn) : { w: 1, h: 1 }; }
function cur() { const p = ui.pic; return p && ui.f ? { ftPerPx: ui.f, x0: ui.x0, y0: ui.y0, w: p.w, h: p.h, turn: p.turn || 0 } : null; }
function say(m, good) { ui.msg = good ? "" : m; ui.ok = good ? m : ""; }

// open(): the 🖼 button. Picks up a saved scale (and starts reading a kept picture).
function open() {
  if (!can()) return false;
  const b = saved(); ui.open = true; ui.msg = ""; ui.ok = ""; ui.undo = null;
  if (b && !ui.pic) { ui.f = b.ftPerPx; ui.x0 = b.x0; ui.y0 = b.y0; ui.keep = !!b.photo; }
  ui.step = ui.pic && ui.f ? "done" : "pick";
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
      if (ui.open && ui.step === "pick") ui.step = "done";
      redraw();
    });
  }).catch(() => { if (ui.loadId === id) ui.loadId = ""; if (ui.open) { say("The kept picture couldn't be read just now — check the internet and try again."); redraw(); } });
}
function reset() { unbind(); ui = fresh(); page = null; }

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
async function pickFile(file) {
  if (!can() || !file) return;
  if (!/^image\//.test(file.type || "") || /pdf/i.test(file.type || "")) { say("That isn't a picture. A PDF? Take a screenshot of it and choose that."); redraw(); return; }
  ui.busy = "Opening the picture…"; say(""); redraw();
  try {
    const p = await shrinkFile(file); if (p.w < LIM.minPx || p.h < LIM.minPx) throw new Error("small");
    const b = saved(), same = !!b && !b.photo && b.w === p.w && b.h === p.h;   // the same picture again: its saved scale comes back
    ui.pic = { url: p.url, turned: p.url, w: p.w, h: p.h, turn: 0, id: "" }; ui.pts = []; ui.feet = "";
    if (same) { ui.pic.turn = b.turn || 0; ui.pic.turned = await turnUrl(p.url, ui.pic.turn); ui.f = b.ftPerPx; ui.x0 = b.x0; ui.y0 = b.y0; ui.step = "done"; say("✓ This looks like the picture the scale was set on, so the scale is back.", true); }
    else { ui.f = 0; ui.x0 = 0; ui.y0 = 0; ui.step = "scale"; }
    if (p.url.length > LIM.photo) ui.keep = false;
  } catch (e) { say("That picture couldn't be opened — try a different one."); }
  ui.busy = ""; redraw();
}
async function turnPic() {
  const p = ui.pic; if (!p || ui.busy) return;
  ui.busy = "Turning…"; redraw();
  try { const t = (p.turn + 1) % 4, u = await turnUrl(p.url, t); p.turn = t; p.turned = u; ui.pts = []; ui.x0 = 0; ui.y0 = 0; } catch (e) { say("That picture couldn't be turned."); }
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
  if (isDry()) { say("Trying it out (dry run): nothing is saved."); ui.step = "done"; return false; }
  const old = saved(), p = ui.pic, keep = ui.keep && p.url.length <= LIM.photo;
  let id = "";
  if (keep) {
    id = old && old.photo && p.id === old.photo ? old.photo : String(call("id", "", "mp-") || "");
    if (id !== (old && old.photo) && !(photoOk(id, [p.url]) && call("putPhoto", false, id, [p.url]))) { say("The picture didn't save. Try again, or untick Keep."); return false; }
  }
  const rec = bgRec({ f: ui.f, x0: ui.x0, y0: ui.y0, w: p.w, h: p.h, turn: p.turn, photo: id, ts: now() });
  if (!rec || !call("write", false, PATH, rec)) { if (id && id !== (old && old.photo)) call("putPhoto", false, id, null); say("That didn't save. Try again."); return false; }
  if (old && old.photo && old.photo !== id) call("putPhoto", false, old.photo, null);   // the picture it replaced, or the one she un-kept
  p.id = id; ui.step = "done";
  say(keep ? "✓ Saved. The picture now sits under the yard grid." : "✓ Saved the scale. The picture wasn't kept — it stays on this device until you leave the map.", true);
  return true;
}
function removeBg() {
  const old = saved(); if (!can() || !old) return false;
  if (isDry()) { say("Trying it out (dry run): nothing is removed."); return false; }
  if (!call("write", false, PATH, null)) { say("That didn't go through. Try again."); return false; }
  const urls = old.photo && ui.pic && ui.pic.id === old.photo ? [ui.pic.url] : null;
  if (old.photo) call("putPhoto", false, old.photo, null);
  ui.undo = { t: "bg", rec: old, urls }; ui.pic = null; ui.f = 0; ui.x0 = 0; ui.y0 = 0; ui.pts = []; ui.step = "pick";
  say("Removed the picture from the map.", true);
  return true;
}
function undoIt() {
  const u = ui.undo; ui.undo = null; if (!u || !can() || isDry()) return false;
  if (u.t === "bg") {
    const rec = clone(u.rec);
    if (rec.photo && !(u.urls && call("putPhoto", false, rec.photo, u.urls))) delete rec.photo;   // the picture couldn't come back: the scale still does
    if (!call("write", false, PATH, rec)) { say("Undo didn't go through."); return false; }
    if (u.urls && rec.photo) turnUrl(u.urls[0], rec.turn || 0).then(t => { ui.pic = { url: u.urls[0], turned: t, w: rec.w, h: rec.h, turn: rec.turn || 0, id: rec.photo }; ui.step = "done"; redraw(); }).catch(() => {});
    ui.f = rec.ftPerPx; ui.x0 = rec.x0; ui.y0 = rec.y0; say("✓ It's back.", true); return true;
  }
  return false;
}
function nudge(dx, dy) {   // the yard's corner one foot at a time (arrow buttons)
  if (!ui.pic || !ui.f) return;
  const S = T(), step = 1 / ui.f;
  ui.x0 = clamp(Math.round(ui.x0 + dx * step), 0, S.w); ui.y0 = clamp(Math.round(ui.y0 + dy * step), 0, S.h);
}
function tapAt(p) {   // a tap on the picture
  const S = T(); p = { x: clamp(p.x, 0, S.w), y: clamp(p.y, 0, S.h) };
  if (ui.step === "scale") { if (ui.pts.length >= 2) ui.pts = []; ui.pts.push({ x: Math.round(p.x), y: Math.round(p.y) }); say(""); return true; }
  if (ui.step === "line") { ui.x0 = Math.round(p.x); ui.y0 = Math.round(p.y); return true; }
  return false;
}
function dragTo(h, p) {   // a handle dragged to p (picture px)
  const S = T(); p = { x: Math.round(clamp(p.x, 0, S.w)), y: Math.round(clamp(p.y, 0, S.h)) };
  if (h === "a" || h === "b") { const i = h === "a" ? 0 : 1; if (ui.pts[i]) ui.pts[i] = p; return; }
  if (h === "corner") { ui.x0 = p.x; ui.y0 = p.y; }
}

// ── drawing ──
const STEPS = [["pick", "① Picture"], ["scale", "② Scale"], ["line", "③ Line up"], ["done", "④ Done"]];
function btn(text, a, more, cls) { return '<button type="button" class="gph-btn' + (cls ? " " + cls : "") + '" data-ph="' + a + '"' + (more || "") + ">" + text + "</button>"; }
function pc(v, of) { return (Math.round(v / of * 100000) / 1000) + "%"; }
function overlayHTML() {   // everything drawn over the picture, in the picture's own pixels
  const S = T(), bg = cur();
  let svg = "", html = "";
  if (ui.step === "scale") {
    if (ui.pts.length === 2) svg += '<line x1="' + ui.pts[0].x + '" y1="' + ui.pts[0].y + '" x2="' + ui.pts[1].x + '" y2="' + ui.pts[1].y + '" class="gph-ln"/>';
    ui.pts.forEach((p, i) => { html += '<span class="gph-pt" data-phh="' + (i ? "b" : "a") + '" style="left:' + pc(p.x, S.w) + ";top:" + pc(p.y, S.h) + '" aria-label="Point ' + (i ? "B" : "A") + '">' + (i ? "B" : "A") + "</span>"; });
  }
  if (bg && (ui.step === "line" || ui.step === "done")) {
    const E = extentFt(bg), every = Math.max(E.w, E.h) > 300 ? 50 : 10;
    for (let x = 0; x <= E.w + 1e-9; x += every) { const X = bg.x0 + x / bg.ftPerPx; svg += '<line x1="' + X + '" y1="' + bg.y0 + '" x2="' + X + '" y2="' + S.h + '" class="gph-gl"/>'; }
    for (let y = 0; y <= E.h + 1e-9; y += every) { const Y = bg.y0 + y / bg.ftPerPx; svg += '<line x1="' + bg.x0 + '" y1="' + Y + '" x2="' + S.w + '" y2="' + Y + '" class="gph-gl"/>'; }
    const d = D();   // what is already on the map, dashed, so she can line the picture up under it
    Object.keys(d.spaces).forEach(k => { const s = d.spaces[k]; if (!s || s.hid || !Number.isInteger(s.x) || !(+s.w > 0 && +s.l > 0)) return;
      const r = feetRect(bg, s.turn === true ? { x: s.x, y: s.y, w: +s.l, l: +s.w } : { x: s.x, y: s.y, w: +s.w, l: +s.l });
      svg += '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" class="gph-old"/>';
      html += '<span class="gph-lab old" style="left:' + pc(r.x, S.w) + ";top:" + pc(r.y, S.h) + '">' + esc(s.name) + "</span>"; });
    Object.keys(d.marks).forEach(k => { const m = d.marks[k]; if (!m || !Number.isInteger(m.x)) return;
      const r = feetRect(bg, { x: m.x, y: m.y, w: m.w || 1, l: m.l || 1 });
      svg += '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" class="gph-old mk"/>'; });
    if (ui.step === "line") html += '<span class="gph-corner" data-phh="corner" style="left:' + pc(bg.x0, S.w) + ";top:" + pc(bg.y0, S.h) + '" aria-label="The yard\'s top-left corner">✚</span>';
  }
  return '<svg class="gph-svg" viewBox="0 0 ' + S.w + " " + S.h + '" preserveAspectRatio="none" aria-hidden="true">' + svg + "</svg>" + html;
}
function boxHTML() {
  const S = T();
  return '<div class="gph-wrap"><div class="gph-box" data-phbox="1" style="aspect-ratio:' + S.w + " / " + S.h + ";width:min(100%,calc(58vh * " + S.w + " / " + S.h + '))">' +
    '<img src="' + esc(ui.pic.turned) + '" alt="Your picture of the yard" draggable="false"><div class="gph-ov" data-phov="1">' + overlayHTML() + "</div></div></div>";
}
function sizeWords(bg) { const E = extentFt(bg), S = T(); return "1 foot is about " + n1(1 / bg.ftPerPx) + " pixels on this picture, so the whole picture is about " + Math.round(S.w * bg.ftPerPx) + " × " + Math.round(S.h * bg.ftPerPx) + " ft (worked out from your two points)." + (bg.x0 || bg.y0 ? " East and south of the yard's corner it covers about " + Math.round(E.w) + " × " + Math.round(E.h) + " ft." : ""); }
function stepBody() {
  const b = saved(), dry = isDry(), p = ui.pic;
  let h = "";
  if (ui.step === "pick" || !p) {
    if (b && !b.photo) h += '<div class="gph-note">A scale is saved (1 foot ≈ ' + n1(1 / b.ftPerPx) + " pixels), but the picture wasn't kept. Choose the same picture again and the scale comes back.</div>";
    if (b && b.photo && ui.loadId) h += '<div class="gph-note">⏳ Reading the kept picture…</div>';
    h += '<div class="gph-sub">Choose a picture of your yard seen from above: a screenshot of your county\'s map page, an aerial view, or a drawing of your lot. Take the screenshot yourself — the app doesn\'t look anything up.</div>' +
      '<label class="gph-btn main gph-file">' + (ui.busy ? "⏳ " + esc(ui.busy) : "📷 Choose a picture") + '<input type="file" accept="image/*" data-phf="file"></label>' +
      '<div class="gph-sm">A PDF? Take a screenshot of it and choose that.</div>';
    return h;
  }
  if (ui.step === "scale") {
    h += '<div class="gph-sub"><b>Tap both ends of something whose length you know</b> — a wall of the house, a fence, or a property line with its length printed on the county page. Then type the feet between them.</div>';
    h += boxHTML();
    h += '<div class="gph-row"><span class="gph-sm">' + (ui.pts.length === 0 ? "Tap the first end (A)." : ui.pts.length === 1 ? "Now tap the other end (B)." : "A and B are set — drag either one to fix it, or tap again to start over.") + "</span></div>";
    h += '<div class="gph-row"><label class="gph-f">Feet from A to B <input class="gph-in" inputmode="decimal" maxlength="7" data-phf="feet" value="' + esc(ui.feet) + '" placeholder="e.g. 40"></label>' + btn("Set the scale", "scale", "", "main") + "</div>";
    h += '<div class="gph-row">' + btn("↻ Turn a quarter", "turn") + '<label class="gph-chk"><input type="checkbox" data-phf="north"' + (ui.north ? " checked" : "") + "> North is at the top of this picture</label></div>";
    if (!ui.north) h += '<div class="gph-sm">The map has north at the top. County maps usually show a north arrow — turn the picture until it points up.</div>';
    return h;
  }
  const bg = cur();
  if (ui.step === "line") {
    h += '<div class="gph-sub"><b>Line it up with the yard grid.</b> The map counts feet from its top-left (north-west) corner ✚. Tap the spot on the picture where that corner should be, or drag the ✚. Anything already on your map is drawn in dashed lines — move the corner until it sits on top of the real thing.</div>';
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
  // done: an overview of what is set
  h += '<div class="gph-sub">' + (b && b.photo && p.id === b.photo ? "This picture is under the yard grid." : b ? "The scale is saved. The picture isn't kept, so it shows here only until you leave the map." : "The scale is set on this picture, but not saved yet.") + "</div>";
  h += boxHTML() + '<div class="gph-sm">' + esc(sizeWords(bg)) + "</div>";
  h += '<div class="gph-row">' + btn("② Change the scale", "go", ' data-s="scale"') + btn("③ Line up again", "go", ' data-s="line"') + (b ? btn("🗑 Remove the picture", "remove") : "") + "</div>";
  return h;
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
  if (a === "scale") setScale();
  else if (a === "save") saveBg();
  else if (a === "remove") removeBg();
  else if (a === "undo") undoIt();
  else if (a === "nudge") nudge(+ds.dx || 0, +ds.dy || 0);
  else if (a === "go" && ui.pic && (ds.s === "scale" || (ds.s === "line" && ui.f))) { ui.step = ds.s; say(""); }
  redraw();
}
function onClick(e) { if (!mine(e.target)) return; const t = e.target.closest("[data-ph]"); if (!t || t.disabled) return; act(t.getAttribute("data-ph"), t.dataset || {}); }
function onInput(e) {
  if (!mine(e.target)) return; const t = e.target, k = t.getAttribute && t.getAttribute("data-phf"); if (!k) return;
  if (k === "feet") { ui.feet = String(t.value || "").slice(0, 7); return; }   // typing: no redraw under her finger
  if (e.type !== "change") return;
  if (k === "file") { const f = t.files && t.files[0]; try { t.value = ""; } catch (x) {} pickFile(f); return; }
  if (k === "keep") { ui.keep = !!t.checked; return; }
  if (k === "north") { ui.north = !!t.checked; redraw(); }
}
function boxPt(box, e) { const r = box.getBoundingClientRect(), S = T(); return { x: (e.clientX - r.left) / r.width * S.w, y: (e.clientY - r.top) / r.height * S.h }; }
function onDown(e) {
  if (!mine(e.target) || ptr) return; const box = e.target.closest("[data-phbox]"); if (!box || !ui.pic) return;
  const h = e.target.closest("[data-phh]");
  ptr = { box, sx: e.clientX, sy: e.clientY, h: h ? h.getAttribute("data-phh") : "", moved: false, id: e.pointerId };
  if (ptr.h) { try { box.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); }
}
function onMove(e) {
  if (!ptr || e.pointerId !== ptr.id) return;
  if (Math.abs(e.clientX - ptr.sx) + Math.abs(e.clientY - ptr.sy) > 4) ptr.moved = true;
  if (!ptr.h || !ptr.moved) return;
  dragTo(ptr.h, boxPt(ptr.box, e));
  const ov = ptr.box.querySelector("[data-phov]"); if (ov) ov.innerHTML = overlayHTML();   // only the marks over the picture move; no page redraw mid-drag
}
function onUp(e) {
  if (!ptr || e.pointerId !== ptr.id) return; const P = ptr; ptr = null;
  if (!P.moved) { if (tapAt(boxPt(P.box, e))) redraw(); return; }
  if (P.h) { dragTo(P.h, boxPt(P.box, e)); redraw(); }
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
.gph-btn.main{background:#2B7A78;border-color:#2B7A78;color:#fff}.gph-btn.sm{min-height:28px;padding:3px 10px;font-size:12px}.gph-btn:disabled{opacity:.45;cursor:default}
.gph-file{display:inline-flex;align-items:center;align-self:flex-start}.gph-file input{display:none}
.gph-f{display:inline-flex;align-items:center;gap:6px;font-weight:700;color:#475569}
.gph-in{border:1.5px solid #cbd5e1;border-radius:9px;padding:6px 8px;min-height:36px;font:600 14px 'DM Sans',sans-serif;background:#fff;color:#1e293b;width:7em;box-sizing:border-box}
.gph-chk{display:inline-flex;align-items:center;gap:6px;font-weight:700;color:#334155}
.gph-wrap{border:1.5px solid #cbd5e1;border-radius:10px;background:#f1f5f9;padding:4px;display:flex;justify-content:center}
.gph-box{position:relative;max-width:100%;cursor:crosshair;user-select:none;-webkit-user-select:none}
.gph-box img{display:block;width:100%;height:100%;pointer-events:none}
.gph-ov{position:absolute;inset:0}.gph-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.gph-ln{stroke:#dc2626;stroke-width:3;vector-effect:non-scaling-stroke}
.gph-gl{stroke:rgba(255,255,255,.85);stroke-width:1;vector-effect:non-scaling-stroke;filter:drop-shadow(0 0 1px #000)}
.gph-old{fill:none;stroke:#1d4ed8;stroke-width:2;stroke-dasharray:6 4;vector-effect:non-scaling-stroke}.gph-old.mk{stroke:#475569}
.gph-pt,.gph-corner{position:absolute;transform:translate(-50%,-50%);width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:900 13px 'DM Sans',sans-serif;cursor:grab;touch-action:none}
.gph-pt{background:#dc2626;color:#fff;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.5)}
.gph-corner{background:#2563eb;color:#fff;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.5);font-size:16px}
.gph-lab{position:absolute;font:700 11px 'DM Sans',sans-serif;background:rgba(255,255,255,.85);border-radius:4px;padding:0 3px;pointer-events:none;white-space:nowrap}.gph-lab.old{color:#1d4ed8}
.gph-under{position:absolute;max-width:none;pointer-events:none;opacity:.6;z-index:0}
`;
function css() { try { if (typeof document !== "undefined" && document.head && !document.getElementById("gph-style")) { const s = document.createElement("style"); s.id = "gph-style"; s.textContent = CSS; document.head.appendChild(s); } } catch (e) {} }
function bind(p) { page = p || null; const el = call("root", null); if (el && can()) attach(el); css(); }

const API = { version: 1, PATH, MP_RE, LIM, BG_KEYS, LIMITS,
  turnedSize, turnPt, unturnPt, dist, scaleFrom, pxToFt, ftToPx, rectFeet, feetRect, extentFt, underlay, fitSize,
  bgOk, photoOk, putOk, bgRec,
  bind, unbind, open, close, isOpen, prime, reset, html, underlayHTML, yardMin, busy, act, tapAt, dragTo, setScale, saveBg, removeBg, undoIt, nudge,
  _test: { ui: () => ui, set: o => Object.assign(ui, o), pickFile, onInput } };
if (typeof window !== "undefined") window.HA_GARDEN_MAPPHOTO = API;
if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
// GARDENMAPPHOTO_END
