// 🌱 GARDENSPACES — the checker for the Garden's Spaces list (gardenspaces.js; PLAN_garden_2026-12-01.md §4.7, §4.13, §4.14,
// plan step 5). Her working answer to Q6: the list first, fast on a phone; "dad can too"; every family owns different things.
// garden.js does not load the file yet (the hook comes after the Steps build merges), so this drives its pure parts:
//   · the kinds: the plan's whole list, and each one is growing / not growing exactly as gardenwork.js reads it;
//   · the record: recOk / putOk accept what the form makes and refuse everything else (no Mom or Dad, a bad id, a bad number,
//     an unknown kind or field, two sizes, a count on a bed, a space for a planting that isn't there, a put-away or
//     not-growing space); every write the file plans (add, change, move, remove, undo) passes putOk;
//   · a record goes straight into gardenwork.js (area, mulch, water, raised read as written);
//   · how many fit: the two worked examples, ranges, a narrow strip, containers × count, plants per square foot, no size,
//     no spacing, a shelf, a compost heap; every NC State crop's spacing reads; an own crop's number wins and says ✏️ yours;
//   · remove: unused → removed; used (any year) → put away, its plantings keep its name; ↩ Undo writes the record back;
//   · the HTML: plain words, empty state, escaped names, no buttons without Mom or Dad, only gdn handlers the page will own,
//     the chooser offers only growing spaces that are not put away;
//   · purity (no clock, database, network, storage, timers), registration, one marked block, nothing else names the file yet.
//   run: node test_garden_spaces.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const FILE = path.join(__dirname, "gardenspaces.js");
const RAW = fs.readFileSync(FILE, "utf8");
const GSRC = fs.readFileSync(path.join(__dirname, "garden.js"), "utf8");
const G = require(FILE);
const W = require(path.join(__dirname, "gardenwork.js"));
const P = require(path.join(__dirname, "gardenpack_nc_central.js"));
const X = require(path.join(__dirname, "gardenpack_nc_central_extra.js"));
const J = x => JSON.stringify(x);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const q = s => esc("'" + String(s).replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'");
const badge = s => '<span class="gdn-b ' + s + '">' + (s === "calc" ? "📐 worked out" : s) + "</span>";
const T = 1767000000000;   // a made-up ts
const ctx0 = () => ({ year: 2027, can: true, esc, q, badge, crop: id => P.byId(id) || X.byId(id) || null, form: null, msg: "" });

console.log("\n── the kinds ──");
const PLAN = ["rows", "bed", "container", "trellis", "herb", "perennial", "berry", "vines", "trees", "greenhouse", "cold-frame", "shelf", "compost", "barrel", "potting", "fence", "flowers"];
ok("every kind in the plan's list is offered (17), each id plain [a-z-]", G.KINDS.length === 17 && PLAN.every(k => G.kindOf(k)) && G.KINDS.every(x => /^[a-z-]+$/.test(x.k) && x.t && x.em), G.KINDS.map(x => x.k));
ok("no kind is a default or preloaded: the file holds no space records", !/order\s*:\s*0\s*,\s*ts/.test(RAW) && G.list({}).length === 0);
G.KINDS.forEach(K => {
  const st = W.spaceType({ kind: K.k, w: 4, l: 8 }, 2027);
  ok("gardenwork reads kind " + K.k + " as " + (K.grow ? "a growing space" : "not growing"), K.grow ? st.cat !== "none" : st.cat === "none", st);
});
ok("…the shelf is gardenwork's indoor kind, containers its container kind, greenhouse and cold frame its greenhouse kind, a raised bed raised",
  W.spaceType({ kind: "shelf" }).cat === "indoor" && W.spaceType({ kind: "container" }).cat === "container" && W.spaceType({ kind: "greenhouse" }).cat === "greenhouse"
  && W.spaceType({ kind: "cold-frame" }).cat === "greenhouse" && W.spaceType({ kind: "bed" }).cat === "raised" && W.spaceType({ kind: "herb", raised: true }).cat === "raised" && W.spaceType({ kind: "rows" }).cat === "ground");

console.log("\n── the record ──");
const bed = { name: "Bed 1", kind: "bed", w: 4, l: 8, sun: 8, mulch: "organic", water: "drip", order: 0, ts: T };
const pots = { name: "Patio pots", kind: "container", sqft: 2, count: 5, sun: 6, water: "hand", order: 1, ts: T };
ok("a bed and a pot group are good records", G.recOk(bed) && G.recOk(pots));
const bad = [
  ["no name", Object.assign({}, bed, { name: "" })], ["a name of spaces", Object.assign({}, bed, { name: "   " })], ["a name too long", Object.assign({}, bed, { name: "x".repeat(41) })],
  ["a name with <", Object.assign({}, bed, { name: "<b>x" })], ["an unknown kind", Object.assign({}, bed, { kind: "moat" })], ["width without length", (() => { const r = Object.assign({}, bed); delete r.l; return r; })()],
  ["w × l and sqft both", Object.assign({}, bed, { sqft: 32 })], ["a zero width", Object.assign({}, bed, { w: 0 })], ["a width over 1000 ft", Object.assign({}, bed, { w: 1001 })],
  ["a width as text", Object.assign({}, bed, { w: "4" })], ["a width of 4.25 (tenths only)", Object.assign({}, bed, { w: 4.25 })], ["a count on a bed", Object.assign({}, bed, { count: 2 })],
  ["a count of 0", Object.assign({}, pots, { count: 0 })], ["a count of 2.5", Object.assign({}, pots, { count: 2.5 })], ["25 hours of sun", Object.assign({}, bed, { sun: 25 })],
  ["sun on a shelf", { name: "Shelf", kind: "shelf", sun: 4, order: 0, ts: T }], ["an unknown mulch", Object.assign({}, bed, { mulch: "gravel" })], ["an unknown watering", Object.assign({}, bed, { water: "hose" })],
  ["raised as text", Object.assign({}, bed, { raised: "yes" })], ["no order", (() => { const r = Object.assign({}, bed); delete r.order; return r; })()], ["order -1", Object.assign({}, bed, { order: -1 })],
  ["no ts", (() => { const r = Object.assign({}, bed); delete r.ts; return r; })()], ["an unknown field", Object.assign({}, bed, { zz: 3 })], ["a null field", Object.assign({}, bed, { sun: null })],
  ["hid not a date", Object.assign({}, bed, { hid: "yes" })], ["an array", [bed]], ["a string", "Bed 1"]];
bad.forEach(([n, r]) => ok("refused: " + n, !G.recOk(r)));
// 🗺 the map's place on the yard (gardenmap.js; patch A, the hub's yes 2026-12-03): x, y whole feet 0–999, both or neither; turn only true
ok("a space may carry its place on the map: x, y (and turn: true for a quarter turn)", G.recOk(Object.assign({}, bed, { x: 3, y: 0 })) && G.recOk(Object.assign({}, bed, { x: 0, y: 999, turn: true })) && G.recOk(Object.assign({}, pots, { x: 12, y: 40 })));
[["x without y", { x: 3 }], ["y without x", { y: 3 }], ["half a foot", { x: 2.5, y: 1 }], ["x of 1000", { x: 1000, y: 0 }], ["a negative y", { x: 1, y: -1 }],
  ["x as text", { x: "3", y: 1 }], ["turn: false", { x: 1, y: 1, turn: false }], ["turn as text", { x: 1, y: 1, turn: "yes" }], ["a null x", { x: null, y: 1 }]]
  .forEach(([n, v]) => ok("refused on the map: " + n, !G.recOk(Object.assign({}, bed, v))));
ok("putOk takes a placed space record (whole record, one write)", G.putOk("garden/spaces/s-new0001".split("/"), Object.assign({}, bed, { x: 4, y: 9, turn: true }), { can: true, spaces: {}, plantings: {} }));

const SP = { "s-bed1aa": bed, "s-pots01": pots, "s-comp01": { name: "Heap", kind: "compost", order: 2, ts: T }, "s-old001": Object.assign({}, bed, { name: "Old bed", order: 3, hid: "2026-11-01" }) };
const PL = { p1: { crop: "tomato", year: 2027, season: "spring", how: "plant", space: "s-bed1aa" }, p2: { crop: "lettuce-leaf", year: 2026, season: "fall", space: "s-old001" }, p3: { crop: "pepper", year: 2027, season: "spring" } };
const C = { can: true, spaces: SP, plantings: PL };
const pa = p => p.split("/");
ok("putOk: Mom or Dad may write a space record, and remove one (null)", G.putOk(pa("garden/spaces/s-new0001"), bed, C) && G.putOk(pa("garden/spaces/s-bed1aa"), null, C));
ok("putOk: nobody else (can false / no ctx) writes anything", !G.putOk(pa("garden/spaces/s-new0001"), bed, { can: false, spaces: SP, plantings: PL }) && !G.putOk(pa("garden/spaces/s-new0001"), bed) && !G.putOk(pa("garden/plantings/p3/space"), "s-bed1aa", { spaces: SP, plantings: PL }));
ok("putOk: ids are s- and [a-z0-9] only", !G.putOk(pa("garden/spaces/bed1"), bed, C) && !G.putOk(pa("garden/spaces/s-Bed1x"), bed, C) && !G.putOk(pa("garden/spaces/s-ab"), bed, C) && !G.putOk(pa("garden/spaces/s-ab_cd"), bed, C));
ok("putOk: no field of a space is written alone (whole records only)", !G.putOk(pa("garden/spaces/s-bed1aa/name"), "x", C) && !G.putOk(pa("garden/spaces/s-bed1aa/order"), 3, C));
ok("putOk: a bad record is refused", !G.putOk(pa("garden/spaces/s-new0001"), Object.assign({}, bed, { kind: "moat" }), C));
ok("putOk: a planting gets a growing space, and clearing it is fine", G.putOk(pa("garden/plantings/p3/space"), "s-bed1aa", C) && G.putOk(pa("garden/plantings/p3/space"), "s-pots01", C) && G.putOk(pa("garden/plantings/p1/space"), null, C));
ok("putOk: not a planting that isn't there", !G.putOk(pa("garden/plantings/p9/space"), "s-bed1aa", C) && !G.putOk(pa("garden/plantings/p9/space"), null, C));
ok("putOk: not a space that isn't there, is put away, or isn't for growing (compost)", !G.putOk(pa("garden/plantings/p3/space"), "s-zzzz99", C) && !G.putOk(pa("garden/plantings/p3/space"), "s-old001", C) && !G.putOk(pa("garden/plantings/p3/space"), "s-comp01", C));
ok("putOk: not a number, an object or a bad id as the space", !G.putOk(pa("garden/plantings/p3/space"), 3, C) && !G.putOk(pa("garden/plantings/p3/space"), { sid: "s-bed1aa" }, C) && !G.putOk(pa("garden/plantings/p3/space"), "Bed 1", C));
ok("putOk: no other garden path and no other planting field", !G.putOk(pa("garden/place"), {}, C) && !G.putOk(pa("garden/plantings/p3/qty"), "4", C) && !G.putOk(pa("garden/plantings/p3"), PL.p3, C) && !G.putOk(pa("kitchen/spaces/s-bed1aa"), bed, C));

console.log("\n── the form ──");
const fF = (v, base, at) => G.fromForm(v, base, at || { order: 4, ts: T });
let r = fF({ name: " Bed 2 ", kind: "bed", w: "4", l: "8", sqft: "", sun: "6.5", mulch: "fabric", water: "drip", raised: true });
ok("a typed bed becomes a clean record (numbers as numbers, raised left off a raised bed, order and ts from the page)", r.rec && J(r.rec) === J({ name: "Bed 2", kind: "bed", w: 4, l: 8, sun: 6.5, mulch: "fabric", water: "drip", order: 4, ts: T }), r);
r = fF({ name: "Herbs", kind: "herb", w: "3,5", l: "10", raised: true, mulch: "", water: "" });
ok("an herb bed: 3,5 reads as 3.5, raised kept, empty mulch and watering left off", r.rec && r.rec.w === 3.5 && r.rec.raised === true && !("mulch" in r.rec) && !("water" in r.rec), r);
r = fF({ name: "Pots", kind: "container", sqft: "2", count: "5", sun: "" });
ok("containers: one container's square feet and how many", r.rec && r.rec.sqft === 2 && r.rec.count === 5 && !("w" in r.rec), r);
r = fF({ name: "Shelf", kind: "shelf", w: "2", l: "4", sun: "8", mulch: "bare", water: "hand", raised: true });
ok("a shelf keeps its size but no sun, mulch, watering or raised", r.rec && r.rec.w === 2 && !("sun" in r.rec) && !("mulch" in r.rec) && !("water" in r.rec) && !("raised" in r.rec), r);
r = fF({ name: "Heap", kind: "compost", w: "3", l: "3", sun: "5" });
ok("compost: only its name and kind (nothing grows there)", r.rec && J(Object.keys(r.rec)) === J(["name", "kind", "order", "ts"]), r);
r = fF({ name: "Rows", kind: "rows", w: "20", l: "30", count: "4", raised: true });
ok("in-ground rows: no count, no raised tick", r.rec && !("count" in r.rec) && !("raised" in r.rec), r);
r = fF({ name: "Bed 1", kind: "bed", w: "5", l: "8" }, bed, { order: 9, ts: T + 5 });
ok("changing a space keeps its place in the list and takes the new ts", r.rec && r.rec.order === 0 && r.rec.ts === T + 5 && r.rec.w === 5, r);
r = fF({ name: "Bed 1", kind: "bed", w: "5", l: "8" }, Object.assign({}, bed, { x: 7, y: 12, turn: true }), { order: 9, ts: T + 5 });
ok("✏️ Change keeps its place on the map (x, y, turn)", r.rec && r.rec.x === 7 && r.rec.y === 12 && r.rec.turn === true && G.recOk(r.rec), r);
r = fF({ name: "Bed 1", kind: "bed", w: "5", l: "8" }, Object.assign({}, bed, { x: 7, y: 12 }), { order: 9, ts: T + 5 });
ok("…and leaves turn off when it wasn't turned", r.rec && r.rec.x === 7 && !("turn" in r.rec), r);
ok("a new space from the form is not on the map, and the form never takes x or y from what is typed", (() => { const x = fF({ name: "N", kind: "bed", x: "3", y: "4", turn: true }); return x.rec && !("x" in x.rec) && !("y" in x.rec) && !("turn" in x.rec); })());
[["no name", { name: "", kind: "bed" }], ["no kind", { name: "X", kind: "" }], ["width only", { name: "X", kind: "bed", w: "4" }], ["both sizes", { name: "X", kind: "bed", w: "4", l: "8", sqft: "32" }],
  ["a word for a size", { name: "X", kind: "bed", w: "four", l: "8" }], ["a size of 0", { name: "X", kind: "bed", w: "0", l: "8" }], ["half a container", { name: "X", kind: "container", count: "2.5" }],
  ["30 hours of sun", { name: "X", kind: "bed", sun: "30" }], ["a negative size", { name: "X", kind: "bed", w: "-4", l: "8" }]].forEach(([n, v]) => {
  const x = fF(v); ok("form refuses " + n + " with a plain sentence", !x.rec && typeof x.err === "string" && x.err.length > 10 && !/[{}<>]|NaN|undefined/.test(x.err), x);
});
ok("form strips < > from a name instead of storing them", fF({ name: "<Bed>", kind: "bed" }).rec.name === "Bed");
ok("every record the form makes is one putOk accepts", [{ name: "A", kind: "bed" }, { name: "B", kind: "container", sqft: "1.5", count: "3", sun: "6", water: "drip" }, { name: "C", kind: "trees", w: "30", l: "60", mulch: "living" }, { name: "D", kind: "fence" }]
  .every(v => { const x = fF(v); return x.rec && G.putOk(pa("garden/spaces/s-test0001"), x.rec, C); }));

console.log("\n── gardenwork reads a record as written ──");
// GARDENWORKPAGE 2026-12-03: gardenwork counts a container group's whole area (5 pots of 2 sq ft = 10); area() stays one pot's
ok("area: 4 × 8 = 32; 5 pots of 2 sq ft = 10 to gardenwork, one pot's 2 here; mulch, water and raised read through", W.spaceArea(bed) === 32 && W.spaceArea(pots) === 10 && G.area(bed) === 32 && G.area(pots) === 2);
{
  const year = 2027;
  let fine = true, why = "";
  try {
    const sp = Object.assign({ id: "s-bed1aa" }, bed), pl = { id: "p1", crop: "tomato", space: "s-bed1aa", how: "plant", year, did: { out: "2027-05-01" } };
    const res = W.spaceWeek(sp, [pl], "2027-06-07", { packs: [P, X] });
    const because = J(res.plantings.map(x => x.parts.map(y => y.because)));
    fine = res && res.total > 0 && isFinite(res.total) && /straw or leaf mulch/.test(because) && /drip/.test(because) && /raised bed/.test(because); why = res;
  } catch (e) { fine = false; why = String(e && e.stack || e); }
  ok("gardenwork.spaceWeek takes a saved bed record and a planting with that space and gives minutes, reading its straw mulch, drip and raised bed", fine, why);
}

console.log("\n── spacing ──");
const ncsWith = P.crops.filter(c => c.ncs && c.ncs.space);
ok("every NC State crop's spacing reads (" + ncsWith.length + " of " + P.crops.length + "), as inches in the row, ✅", ncsWith.length >= 50 && ncsWith.every(c => { const s = G.spacingOf(c); return s && s.by === "in" && s.sure === "ncs" && s.lo > 0 && s.hi >= s.lo; }), ncsWith.filter(c => !G.spacingOf(c)).map(c => c.id));
ok("a range reads as a range (Brussels sprouts 14–18)", J(G.spacingOf(P.byId("brussels-sprouts"))) === J({ by: "in", lo: 14, hi: 18, sure: "ncs" }));
const tomato = P.byId("tomato"), pepper = P.byId("pepper");
const ownKind = Object.assign({}, tomato, { id: "my-cherokee", name: "Cherokee Purple", _my: true, ncs: Object.assign({}, tomato.ncs), space: { inRow: { v: "24", src: "yours", sure: "yours" } } });
delete ownKind.ncs.space;   // what garden.js's ownBuild does when she sets her own spacing
ok("an own crop's own number wins and says yours", J(G.spacingOf(ownKind)) === J({ by: "in", lo: 24, hi: 24, sure: "yours", src: "yours" }));
ok("an own crop from scratch with no number: no spacing (no guess)", G.spacingOf({ id: "my-thing", name: "Thing", _my: true, space: {} }) === null && G.spacingOf(null) === null);
const xIn = X.crops.find(c => c.space && c.space.inRow && /^\d/.test(String(c.space.inRow.v))), xWord = X.crops.find(c => c.space && c.space.inRow && !/\d/.test(String(c.space.inRow.v))), xSq = X.crops.find(c => c.space && !c.space.inRow && c.space.sqft);
ok("a longer-list crop keeps its own number's label (" + (xIn && xIn.id) + ": " + (xIn && xIn.space.inRow.sure) + ")", xIn && G.spacingOf(xIn).sure === xIn.space.inRow.sure && G.spacingOf(xIn).sure !== "ncs");
ok("a spacing in words (\"" + (xWord && xWord.space.inRow.v) + "\") is no spacing, not a guess", xWord && (G.spacingOf(xWord) === null || G.spacingOf(xWord).by === "sqft"));
ok("plants per square foot read (" + (xSq && xSq.id) + ")", xSq && G.spacingOf(xSq).by === "sqft");

console.log("\n── how many fit ──");
let f = G.fit(bed, G.spacingOf(tomato));
ok("worked example 1: 4 × 8 ft bed, tomatoes 18 in → up to about 10 (2 across × 5 along), 📐 worked out", f.n === 10 && f.lo === 10 && f.sure === "calc" && /Up to about 10 plants fit/.test(f.words) && /4 × 8 ft/.test(f.because) && /18 inches apart each way/.test(f.because), f);
f = G.fit(pots, G.spacingOf(pepper));
ok("worked example 2: 5 grow bags of 2 sq ft, peppers 18 in → 1 a bag → up to about 5", f.n === 5 && /Up to about 5 plants fit/.test(f.words) && /5 containers, 2 sq ft each/.test(f.because), f);
f = G.fit(bed, G.spacingOf(P.byId("brussels-sprouts")));
ok("a range of spacing gives a range of counts (14–18 in → 2×5=10 to 3×6=18)", f.lo === 10 && f.hi === 18 && /Up to about 10–18 plants fit/.test(f.words), f);
f = G.fit({ name: "Strip", kind: "flowers", w: 1, l: 20, order: 0, ts: T }, G.spacingOf(P.byId("sunflower")));
ok("a narrow strip still holds one row (1 × 20 ft, sunflowers 9–24 in: 1 × 10 to 1 × 26)", f.lo === 10 && f.hi === 26, f);
f = G.fit({ name: "Patch", kind: "rows", w: 2, l: 2, order: 0, ts: T }, G.spacingOf(P.byId("watermelon")));
ok("too small: a 2 × 2 ft spot for a watermelon (60 in) says so, no count", f.n === 0 && /Too small/.test(f.words) && /60 inches/.test(f.words), f);
f = G.fit({ name: "Bit", kind: "bed", sqft: 10, order: 0, ts: T }, G.spacingOf(tomato));
ok("square feet only: floor(10 × 144 ÷ 324) = 4", f.n === 4, f);
f = G.fit({ name: "Bit", kind: "bed", w: 2, l: 2, order: 0, ts: T }, { by: "sqft", lo: 4, hi: 9, sure: "guess" });
ok("plants per square foot: 4 sq ft × 4–9 = 16–36", f.lo === 16 && f.hi === 36 && /4–9 plants a square foot/.test(f.because), f);
f = G.fit({ name: "Bed", kind: "bed", order: 0, ts: T }, G.spacingOf(tomato));
ok("no size: says to add it, no number", f.n === null && f.why === "nosize" && /Add this space's size/.test(f.words));
f = G.fit(bed, null);
ok("no spacing: says so, no number", f.n === null && f.why === "nospace" && /no spacing/.test(f.words));
ok("a shelf and a compost heap get no count", G.fit({ name: "S", kind: "shelf", w: 2, l: 4 }, G.spacingOf(tomato)).why === "shelf" && G.fit({ name: "H", kind: "compost", w: 3, l: 3 }, G.spacingOf(tomato)).why === "notgrow");
ok("a big garden computes (100 × 200 ft rows, sweet corn 12 in → 100 × 200)", G.fit({ name: "Field", kind: "rows", w: 100, l: 200 }, G.spacingOf(P.byId("sweet-corn"))).n === 20000);
ok("every NC State crop in a 4 × 8 bed gives a whole number, says too small, or (under 6 in) a per-foot line — never NaN", ncsWith.every(c => { const x = G.fit(bed, G.spacingOf(c)), sp = G.spacingOf(c);
  return sp.lo < 6 ? (x.n === null && x.why === "perfoot" && x.perFoot.every(isFinite)) : (Number.isInteger(x.n) && x.n >= 0 && Number.isInteger(x.lo) && x.lo <= x.hi); }));

console.log("\n── thickly sown row crops (the hub's rule 2026-12-02: no total under 6 in along the row) ──");
f = G.fit(bed, G.spacingOf(P.byId("carrot")));
ok("carrots at 2 in (NC State, along the row only): no total, \"about 6 plants per foot of row\", says why, worked out", f.n === null && f.why === "perfoot" && f.sure === "calc"
  && f.words === "Sown in rows: about 6 plants per foot of row. NC State gives the spacing along the row only, so no total is worked out." && !/1,?152/.test(J(f)), f);
ok("…and the short form for the list: \"about 6 per foot of row\"", G.fitShort(f) === "about 6 per foot of row");
f = G.fit(bed, G.spacingOf(P.byId("onion-green")));
ok("a range under 6 (green onions 1–2 in): about 6–12 per foot of row", f.why === "perfoot" && /about 6–12 plants per foot of row/.test(f.words), f);
f = G.fit(bed, G.spacingOf(P.byId("basil")));
ok("a range that starts under 6 (basil 2–8 in) counts as thick: about 1.5–6 per foot, no total", f.why === "perfoot" && /about 1\.5–6 plants per foot/.test(f.words), f);
f = G.fit(bed, G.spacingOf(P.byId("lettuce-leaf")));
ok("6 inches exactly (leaf lettuce) keeps the total: 8 × 16 = up to about 128", f.n === 128 && /Up to about 128 plants fit/.test(f.words), f);
f = G.fit(bed, G.spacingOf(tomato));
ok("tomatoes at 18 in keep the total (up to about 10)", f.n === 10, f);
const ownThick = { id: "my-radish", name: "French radish", _my: true, space: { inRow: { v: "3", src: "yours", sure: "yours" } } };
f = G.fit(bed, G.spacingOf(ownThick));
ok("an own crop at 3 in with no other figure: per foot, and it says the spacing is hers", f.why === "perfoot" && /about 4 plants per foot of row\. Your spacing is along the row only, so no total is worked out\./.test(f.words), f);
const eda = X.byId("edamame");
f = G.fit(bed, G.spacingOf(eda));
ok("a crop with a between-row figure keeps a total (edamame 3 in along, 36 in between): 1 row × 32 = up to about 32", f.n === 32 && /3 inches apart in rows 36 inches apart/.test(f.because), f);
const sqOnly = { id: "x", name: "Thick thing", space: { inRow: { v: "2", sure: "read", src: "Z" }, sqft: { v: "16", sure: "quoted", src: "Z" } } };
f = G.fit(bed, G.spacingOf(sqOnly));
ok("under 6 in with a per-square-foot figure: that figure gives the total (32 sq ft × 16 = 512)", f.n === 512 && /16 plants a square foot/.test(f.because), f);
f = G.fit(bed, G.spacingOf(X.byId("strawberry-matted")));
ok("wide plants with a between-row figure use it (strawberries 18–30 in, rows 36–48 in, 4 × 8 bed → 1 row × 3–5)", f.lo === 3 && f.hi === 5, f);
f = G.fit({ name: "Patch", kind: "rows", sqft: 100 }, G.spacingOf(eda));
ok("between-row figure with only square feet: floor(100 × 144 ÷ (3 × 36)) = 133", f.n === 133, f);
{
  const sp2 = { "s-bed1aa": bed }, pl2 = { c1: { crop: "carrot", year: 2027, space: "s-bed1aa" } };
  const c2 = Object.assign(ctx0(), { spaces: sp2, plantings: pl2 });
  const L = G.listHTML(c2), Wh = G.whereHTML(c2, "c1");
  ok("on screen: the list says \"🥕 Carrots — about 6 per foot of row\" with 📐 worked out; the chooser gives the whole sentence", /Carrots — about 6 per foot of row/.test(L) && /📐 worked out/.test(L) && /Sown in rows: about 6 plants per foot of row\./.test(Wh) && /📐 worked out/.test(Wh) && !/Up to about/.test(Wh), [L.replace(/<[^>]*>/g, " ").slice(0, 400), Wh.replace(/<[^>]*>/g, " ")]);
}

console.log("\n── list, order, remove ──");
ok("the list is in the family's order and leaves out what was put away", J(G.list(SP).map(s => s.sid)) === J(["s-bed1aa", "s-pots01", "s-comp01"]) && G.list(SP, true).length === 4);
ok("a new space goes last (order = highest + 1, put-away ones counted)", G.nextOrder(SP) === 4 && G.nextOrder({}) === 0);
ok("in it this year: Bed 1 has the 2027 tomatoes; the old bed's 2026 lettuce is not this year", J(G.inYear(PL, "s-bed1aa", 2027)) === J(["p1"]) && G.inYear(PL, "s-old001", 2027).length === 0);
let M = G.move(SP, "s-pots01", -1);
ok("move up: two whole-record writes that swap the order", M.length === 2 && M[0].path === "garden/spaces/s-pots01" && M[0].val.order === 0 && M[1].val.order === 1 && M.every(w => G.putOk(pa(w.path), w.val, C)), M);
ok("move at either end: nothing", G.move(SP, "s-bed1aa", -1).length === 0 && G.move(SP, "s-comp01", 1).length === 0);
const tie = { "s-aaaa01": { name: "A", kind: "bed", order: 0, ts: T }, "s-bbbb01": { name: "B", kind: "bed", order: 0, ts: T } };
M = G.move(tie, "s-bbbb01", -1);
ok("two with the same order still move (B above A)", M.length === 2 && (() => { const n = JSON.parse(J(tie)); M.forEach(w => { n[w.path.split("/")[2]] = w.val; }); return J(G.list(n).map(s => s.name)) === J(["B", "A"]); })(), M);
let R = G.removePlan(SP, PL, "s-pots01", "2027-03-01");
ok("remove a space no planting uses: the record goes, ↩ Undo has the whole record", R && R.val === null && !R.hide && J(R.keep) === J(pots) && /Removed Patio pots/.test(R.text) && G.putOk(pa(R.path), R.val, C) && G.putOk(pa(R.path), R.keep, C), R);
R = G.removePlan(SP, PL, "s-bed1aa", "2027-03-01");
ok("remove a space a planting uses: put away (hid = today), its planting keeps its name, ↩ Undo writes it back without hid", R && R.hide && R.n === 1 && R.val.hid === "2027-03-01" && R.val.name === "Bed 1" && !("hid" in R.keep) && G.putOk(pa(R.path), R.val, C) && G.putOk(pa(R.path), R.keep, C) && /keeps its name/.test(R.text), R);
ok("a planting from an earlier year counts too (history keeps its space's name)", G.removePlan({ "s-x00001": bed }, { p: { crop: "tomato", year: 2020, space: "s-x00001" } }, "s-x00001", "2027-03-01").hide === true);
ok("remove: nothing for a space that isn't there, or without today", G.removePlan(SP, PL, "s-zzzz99", "2027-03-01") === null && G.removePlan(SP, PL, "s-pots01", "") === null);

{
  const P2 = { a: { crop: "tomato", year: 2027, space: "s-x00001" }, b: { crop: "pepper", year: 2026, space: "s-x00001", did: { done: "2026-10-01" } },
    c: { crop: "carrot", year: 2026, space: "s-x00001", did: { done: "2026-06-01" } }, d: { crop: "lettuce-leaf", year: 2025, space: "s-x00001", did: { done: "2025-11-01" } },
    e: { crop: "kale", year: 2025, space: "s-x00001" }, f: { crop: "beet", year: 2027, space: "s-other1" } };
  ok("on a card (this year 2026): unfinished of any year (2025 kale, 2027 tomatoes) and this year's finished (2026 pepper, carrot); never a past year's finished one or another space's", J(G.onCard(P2, "s-x00001", 2026)) === J(["e", "b", "c", "a"]), G.onCard(P2, "s-x00001", 2026));
}

console.log("\n── the HTML ──");
const crop = id => P.byId(id) || X.byId(id) || null;
const ctx = (o) => Object.assign({ spaces: SP, plantings: PL, year: 2027, can: true, esc, q, badge, crop, form: null, msg: "" }, o || {});
const strip = h => h.replace(/<[^>]*>/g, " ");
ok("GARDENWORKHOOK: ctx.top goes after the intro, ctx.more(sid) on each growing space's card (not a compost heap's), and both are optional",
  (() => { const sp = { "s-bed00001": { name: "Bed A", kind: "bed", w: 4, l: 8, order: 0, ts: T }, "s-heap0001": { name: "Heap", kind: "compost", order: 1, ts: T } };
    const h = G.listHTML(ctx({ spaces: sp, plantings: {}, top: "<i>TOP</i>", more: sid => "<i>MORE " + sid + "</i>" }));
    return h.indexOf("<i>TOP</i>") > h.indexOf("gdn-sub") && h.indexOf("<i>TOP</i>") < h.indexOf("Bed A") && h.includes("MORE s-bed00001") && !h.includes("MORE s-heap0001")
      && h.indexOf("MORE s-bed00001") < h.indexOf("Heap") && !/TOP|MORE/.test(G.listHTML(ctx({ spaces: sp, plantings: {} }))); })());
// 🗺 squares on the map (the hub's check 2026-12-03): the card, the planting's page and the map say the same count
{
  const sq = { "s-sq000001": { name: "Bed Q", kind: "bed", w: 4, l: 8, order: 0, ts: T } };
  const pq = { t1: { crop: "tomato", year: 2027, season: "spring", space: "s-sq000001", cells: { x: 0, y: 0, w: 2, h: 2 } },
    t2: { crop: "pepper", year: 2027, season: "spring", space: "s-sq000001", cells: { x: 2, y: 0, w: 2, h: 2 } },
    t3: { crop: "lettuce-leaf", year: 2027, season: "spring", space: "s-sq000001", cells: { x: 0, y: 2, w: 2, h: 1 } } };
  const h = strip(G.listHTML(ctx({ spaces: sq, plantings: pq })));
  ok("three crops on the map in a 4 × 8 bed: the card counts each in its own squares, with their size (not the whole bed)",
    /🍅 Tomatoes — 2 × 2 ft — up to about 1 fit/.test(h) && /Peppers — 2 × 2 ft — up to about \d+(–\d+)? fit/.test(h) && /Lettuce, leaf — 2 × 1 ft — up to about \d+(–\d+)? fit/.test(h) && !/up to about 10 fit|128/.test(h), h.slice(0, 700));
  const tom = crop("tomato"), sp2 = G.spacingOf(tom);
  ok("…the same shared fit maths: tomatoes in 2 × 2 squares = fit() of a 2 × 2 bed", J(G.cellsFit({ x: 0, y: 0, w: 2, h: 2 }, sp2)) === J(G.fit({ kind: "bed", w: 2, l: 2 }, sp2)));
  const mixed = Object.assign({}, pq, { t3: Object.assign({}, pq.t3) }); delete mixed.t3.cells;
  const hm = strip(G.listHTML(ctx({ spaces: sq, plantings: mixed })));
  ok("one with squares beside one without in the same bed: squares for the first, today's whole-bed line for the other",
    /Tomatoes — 2 × 2 ft — up to about 1 fit/.test(hm) && /Lettuce, leaf — up to about 128 fit/.test(hm), hm.slice(0, 700));
  const w1 = strip(G.whereHTML(ctx({ spaces: sq, plantings: pq }), "t1")), w3 = strip(G.whereHTML(ctx({ spaces: sq, plantings: mixed }), "t3"));
  ok("📍 Where it grows: with squares, 'On the map: 2 × 2 ft — up to about 1 fit of Bed Q', worked out from those squares", /On the map: 2 × 2 ft — up to about 1 fit of Bed Q/.test(w1) && /worked out from 2 × 2 ft/.test(w1) && !/Up to about 10/.test(w1), w1);
  ok("…without squares: today's whole-bed line", /Up to about 128 plants fit in Bed Q/.test(w3), w3);
  const turned = { "s-sq000001": Object.assign({}, sq["s-sq000001"], { turn: true }) };
  ok("a turned bed shows the squares as the map draws them (north-up): 2 × 1 own → 1 × 2 ft", /Lettuce, leaf — 1 × 2 ft/.test(strip(G.listHTML(ctx({ spaces: turned, plantings: pq })))));
  const shrunk = { "s-sq000001": Object.assign({}, sq["s-sq000001"], { w: 2, l: 2 }) };
  ok("squares that no longer fit the bed (made smaller): the whole-bed line again, as on the map", /Peppers — up to about/.test(strip(G.listHTML(ctx({ spaces: shrunk, plantings: pq })))) && !/Peppers — 2 × 2 ft/.test(strip(G.listHTML(ctx({ spaces: shrunk, plantings: pq })))));
  ok("a row crop on squares says so: carrots 1 × 8 ft (a row) — per foot of row", /^1 × 8 ft \(a row\) — about [\d.–]+ per foot of row$/.test(G.squaresWords(sq["s-sq000001"], { x: 3, y: 0, w: 1, h: 8 }, G.spacingOf(crop("carrot")))));
  ok("no squares, pots or a shelf: no squares words", G.squaresWords(sq["s-sq000001"], null, sp2) === "" && G.squares({ name: "P", kind: "container", w: 2, l: 2, order: 0, ts: T }, { x: 0, y: 0, w: 1, h: 1 }) === null && G.squares({ name: "S", kind: "shelf", w: 2, l: 4, order: 0, ts: T }, { x: 0, y: 0, w: 1, h: 1 }) === null);
}
let H = G.listHTML(ctx({ spaces: {}, plantings: {} }));
ok("empty: a plain sentence and ＋ Add a space", /No spaces yet\. Add each bed, row, group of pots or other spot you grow in — only a name is needed\./.test(H) && /gdnSpcAdd\(\)/.test(H));
H = G.listHTML(ctx());
ok("the list shows each space with its details, in order, not the put-away one", H.indexOf("Bed 1") < H.indexOf("Patio pots") && H.indexOf("Patio pots") < H.indexOf("Heap") && H.indexOf("Old bed") < 0 && /Raised bed · 4 × 8 ft · 8 h sun · straw or chip mulch · drip/.test(H) && /5 containers, 2 sq ft each/.test(H));
ok("…what is in it (this year's: no year shown), with the count and 📐 worked out", /In it:<\/b> 🍅 Tomatoes — up to about 10 fit/.test(H) && /📐 worked out/.test(H) && /Nothing in it\./.test(H), strip(H).slice(0, 600));
ok("…change, move and remove buttons; ▲ not on the first, ▼ not on the last", /gdnSpcEdit\('s-bed1aa'\)/.test(H.replace(/&#39;/g, "'")) && !/gdnSpcMove\(&#39;s-bed1aa&#39;,-1\)/.test(H) && !/gdnSpcMove\(&#39;s-comp01&#39;,1\)/.test(H) && /gdnSpcMove\(&#39;s-pots01&#39;,-1\)/.test(H) && /gdnSpcRemove/.test(H));
ok("without Mom or Dad: the list reads, with no buttons and no add", (() => { const h = G.listHTML(ctx({ can: false })); return /Bed 1/.test(h) && !/<button/.test(h); })());
H = G.listHTML(ctx({ spaces: { "s-evil001": { name: "<img src=x onerror=alert(1)>", kind: "bed", order: 0, ts: T } }, plantings: {} }));
{
  const D2 = { "s-bed1aa": bed }, P3 = { n1: { crop: "tomato", year: 2027, space: "s-bed1aa" } };
  let h2 = G.listHTML(ctx({ spaces: D2, plantings: P3, year: 2026 }));
  ok("December, planning ahead: next year's tomatoes show on the bed's card with their year (\"🍅 Tomatoes — 2027 — up to about 10 fit\"), not \"Nothing in it\"", /In it:<\/b> 🍅 Tomatoes — 2027 — up to about 10 fit/.test(h2) && !/Nothing in it/.test(h2), strip(h2).slice(0, 400));
  h2 = G.listHTML(ctx({ spaces: D2, plantings: { n2: { crop: "tomato", year: 2025, space: "s-bed1aa", did: { done: "2025-10-01" } } }, year: 2026 }));
  ok("a finished planting from a past year is not on the card: \"Nothing in it.\"", /Nothing in it\./.test(h2) && !/Tomatoes/.test(h2));
  h2 = G.listHTML(ctx({ spaces: D2, plantings: { n3: { crop: "tomato", year: 2026, space: "s-bed1aa" }, n4: { crop: "pepper", year: 2026, space: "s-bed1aa", did: { done: "2026-10-01" } } }, year: 2026 }));
  ok("this year's read as before: no year shown, a finished one says (finished)", /🍅 Tomatoes — up to about 10 fit/.test(h2) && /Peppers \(finished\) — up to about 10 fit/.test(h2) && !/2026/.test(strip(h2)), strip(h2).slice(0, 400));
}
ok("a name is escaped", H.indexOf("<img") < 0 && H.indexOf("&lt;img") >= 0);
H = G.listHTML(ctx({ form: { sid: "new", kind: "container" } }));
ok("the add form for containers: name, kind, one container's size, how many, sun, mulch, watering", ["gdn-spn", "gdn-spk", "gdn-spw", "gdn-spl", "gdn-sps", "gdn-spc", "gdn-spu", "gdn-spm", "gdn-spa"].every(id => H.indexOf('id="' + id + '"') >= 0) && /Size of one container/.test(H) && /gdnSpcSave\(\)/.test(H) && /gdnSpcNo\(\)/.test(H) && !/gdnSpcAdd\(\)/.test(H));
H = G.listHTML(ctx({ form: { sid: "new", kind: "compost" } }));
ok("the add form for compost: only name and kind", H.indexOf('id="gdn-spw"') < 0 && H.indexOf('id="gdn-spu"') < 0 && H.indexOf('id="gdn-spn"') >= 0);
H = G.listHTML(ctx({ form: { sid: "new", kind: "herb", draft: { name: "Herbs", w: 3, raised: true } }, msg: "Give both the width and the length, in feet." }));
ok("the form keeps what was typed when the kind changes, and shows the message", /value="Herbs"/.test(H) && /id="gdn-spr" checked/.test(H) && /Give both the width and the length/.test(H));
H = G.listHTML(ctx({ form: { sid: "s-bed1aa" } }));
ok("✏️ Change opens the form in place, filled in", /value="Bed 1"/.test(H) && /id="gdn-spw"[^>]*/.test(H) && /value="4"/.test(H) && /<option value="organic" selected>/.test(H));
H = G.whereHTML(ctx(), "p1");
ok("where it grows: a chooser of growing spaces (not compost, not put away), the current one picked, and its count", /📍 Where it grows/.test(H) && /<option value="s-bed1aa" selected>/.test(H) && /s-pots01/.test(H) && !/s-comp01/.test(H) && !/s-old001/.test(H) && /Up to about 10 plants fit in Bed 1/.test(H) && /📐 worked out/.test(H) && /gdnSpcSet\(&#39;p1&#39;,this.value\)/.test(H));
H = G.whereHTML(ctx(), "p2");
ok("a planting in a put-away space keeps showing its name", /Old bed \(put away\)/.test(H) && /<option value="s-old001" selected>/.test(H));
H = G.whereHTML(ctx({ spaces: {} }), "p3");
ok("no spaces yet: a plain line pointing to ⚙ My garden", /Add your beds and pots under/.test(H) && /gdnSec\(\\?'mine\\?'\)/.test(H) && !/<select/.test(H));
ok("a removed space: says so", /Its space was removed/.test(G.whereHTML(ctx({ spaces: {} }), "p1")));
ok("without Mom or Dad: the space's name, no chooser", (() => { const h = G.whereHTML(ctx({ can: false }), "p1"); return /Bed 1/.test(h) && !/<select/.test(h) && !/<button/.test(h); })());
ok("the card's planting line word: \"in Bed 1\" / \"in Old bed (put away)\" / nothing", G.whereWord(ctx(), "p1") === "in Bed 1" && G.whereWord(ctx(), "p2") === "in Old bed (put away)" && G.whereWord(ctx(), "p3") === "");
{
  const all = [G.listHTML(ctx()), G.listHTML(ctx({ spaces: {}, plantings: {} })), G.listHTML(ctx({ form: { sid: "new", kind: "bed" } })), G.listHTML(ctx({ form: { sid: "new", kind: "container" } })), G.whereHTML(ctx(), "p1"), G.whereHTML(ctx({ spaces: {} }), "p3")].join("");
  const calls = (all.match(/on(?:click|change)="([A-Za-z]+)\(/g) || []).map(s => s.replace(/^on\w+="|\($/g, ""));
  ok("every handler the HTML calls is one garden.js will own (gdn…, listed in HANDLERS)", calls.length > 5 && calls.every(n => /^gdn[A-Z]/.test(n) && G.HANDLERS.indexOf(n) >= 0), calls);
  ok("every class the HTML uses is garden.js's own (gdn-…)", (all.replace(/<span class="gdn-b [^"]*">/g, "").match(/class="([^"]+)"/g) || []).every(s => s.slice(7, -1).split(" ").every(c => /^gdn-/.test(c) || /^(sm|main|wide|on)$/.test(c))));
  const words = strip(all);
  ok("plain words on screen: no research, pack, §, sqft, null, undefined, NaN", !/research|\bpack\b|§|sqft|\bnull\b|undefined|NaN/i.test(words), words.match(/research|\bpack\b|§|sqft|\bnull\b|undefined|NaN/i));
  ok("no 🔀 anywhere in the file", RAW.indexOf("🔀") < 0);
}

console.log("\n── purity, registration, the block ──");
const code = RAW.replace(/\/\/[^\n]*/g, "");
ok("pure: no clock, database, network, storage or timers", !/Date\.now|new Date|Math\.random|\bdb\b|firebase|fetch\(|XMLHttpRequest|localStorage|HA_LS|setTimeout|setInterval|document\./.test(code), code.match(/Date\.now|new Date|Math\.random|\bdb\b|firebase|fetch\(|XMLHttpRequest|localStorage|HA_LS|setTimeout|setInterval|document\./));
ok("pure: the file puts only HA_GARDEN_SPACES on window, and no handler", (code.match(/window\.[A-Za-z_$]+\s*=(?!=)/g) || []).join() === "window.HA_GARDEN_SPACES =" && !/Object\.assign\(window/.test(code));
ok("one marked block: GARDENSPACES_START at the top, GARDENSPACES_END at the end", RAW.indexOf("// GARDENSPACES_START") === 0 && RAW.trim().endsWith("// GARDENSPACES_END") && RAW.split("GARDENSPACES_START").length === 2);
{
  const w = {}; vm.runInNewContext(RAW, { window: w });
  ok("in a browser it registers window.HA_GARDEN_SPACES with the same functions", w.HA_GARDEN_SPACES && typeof w.HA_GARDEN_SPACES.fit === "function" && w.HA_GARDEN_SPACES.version === 1);
}
ok("no family's name, town or ZIP in the file", !/\b\d{5}\b/.test(RAW) && !/\b(Howe|Lincoln|Ellis|Lucy|Julian|Adrienne|Salisbury|Rowan)\b/i.test(RAW));
ok("small: under 34 KB (was 30; +x, y, turn and the squares count for the 🗺 map, 2026-12-03)", Buffer.byteLength(RAW) < 34 * 1024, Buffer.byteLength(RAW));
["index.html", "sw.js"].forEach(fn => {
  const t = fs.readFileSync(path.join(__dirname, fn), "utf8");
  ok(fn + " does not name gardenspaces.js (only garden.js loads it)", t.indexOf("gardenspaces") < 0 && t.indexOf("HA_GARDEN_SPACES") < 0);
});
ok("garden.js loads it through FILES (GARDENSPACESPAGE block)", /spaces:\{f:"gardenspaces\.js",ok:\(\)=>!!window\.HA_GARDEN_SPACES\}/.test(GSRC) && GSRC.split("GARDENSPACESPAGE_START").length === 2 && GSRC.split("GARDENSPACESPAGE_END").length === 2);

// ── the page: garden.js with the hook, in a sandbox (a stub db that records writes and listens, a stub document that records
// <script>s). Made-up family, made-up data; the clock is passed in. ──
console.log("\n── the page (garden.js's hook) ──");
function boot(o) {
  o = o || {};
  const S = { writes: [], listens: [], fns: {}, scripts: [], mom: o.mom !== false, kiosk: !!o.kiosk, dry: !!o.dry, today: o.today || "2026-12-01" };
  const nodes = {}, el = id => ({ id, tagName: "DIV", innerHTML: "", value: "", checked: false, style: {}, focus() {}, appendChild() {}, contains() { return false; } });
  const document = { getElementById: id => nodes[id] || (nodes[id] = el(id)), createElement: t => { const e = el(t); e.tag = t; return e; },
    head: { appendChild: e => { if (e.tag === "script") S.scripts.push(e); } }, activeElement: null };
  const db = { ref(p) { return { set(v) { S.writes.push({ op: "set", path: p, val: JSON.parse(J(v)) }); }, update(v) { S.writes.push({ op: "update", path: p }); },
    remove() { S.writes.push({ op: "remove", path: p }); }, push() { S.writes.push({ op: "push", path: p }); }, on(ev, fn) { S.listens.push(p); S.fns[p] = fn; }, once() {} }; } };
  const LS = {};
  const ctx = { console: { log() {}, warn() {} }, Date, Math, JSON, document, db, _todayStr: () => S.today, _dryRun: () => S.dry, momHere: () => S.mom, _kioskD: () => S.kiosk,
    gwShowToast() {}, giftNowRepaint() {}, HA_LS: { getItem: k => (k in LS ? LS[k] : null), setItem: (k, v) => { LS[k] = String(v); } },
    tab: "moms-plan", mpSubView: "garden", location: { hostname: "localhost" } };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(GSRC, ctx, { filename: "garden.js" });
  S.ctx = ctx; S.T = ctx._gdTest; S.root = el("content"); S.doc = document;
  S.load = () => { let n = 0; S.scripts.filter(e => !e.done).forEach(e => { e.done = true; n++; const f = e.src.split("?")[0]; vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), ctx, { filename: f }); if (e.onload) e.onload(); }); return n; };
  S.files = () => S.scripts.map(e => e.src.split("?")[0]);
  S.open = role => { ctx.renderGarden(S.root, "<nav/>", role); return S.root.innerHTML; };
  S.html = () => S.root.innerHTML;
  S.type = v => Object.keys(v).forEach(k => { const n = document.getElementById(k); if (typeof v[k] === "boolean") n.checked = v[k]; else n.value = v[k]; });
  return S;
}
function ready(d, o) {
  const S = boot(o); S.open(o && o.role); S.load();
  ["place", "picks", "dates", "plantings", "snooze"].forEach(k => { const f = S.fns["garden/" + k]; if (f) f({ val: () => null }); });
  S.load(); S.T.setData(d || {}); S.T.reset(); S.T.draw(); S.writes.length = 0; return S;
}
const PG = {
  spaces: { "s-bed1aa": { name: "Bed 1", kind: "bed", w: 4, l: 8, sun: 8, mulch: "organic", water: "drip", order: 0, ts: T },
    "s-pots01": { name: "Patio pots", kind: "container", sqft: 2, count: 5, order: 1, ts: T },
    "s-heap01": { name: "Heap", kind: "compost", order: 2, ts: T },
    "s-old001": { name: "Old bed", kind: "bed", w: 4, l: 4, order: 3, ts: T, hid: "2026-06-01" } },
  plantings: { p1: { crop: "tomato", year: 2026, season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2026-03-01" }, space: "s-bed1aa", ts: T },
    p2: { crop: "lettuce-leaf", year: 2025, season: "fall", how: "seed", key: "seed-fall", did: { sown: "2025-09-01" }, space: "s-old001", ts: T },
    p3: { crop: "pepper", year: 2026, season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2026-03-01" }, ts: T } }
};
const OKR = new RegExp(GSRC.match(/const GD_OK=(\/.*\/);/)[1].slice(1, -1));
ok("GD_OK takes garden/spaces/<s-…> and garden/plantings/<pid>/space, and nothing looser", OKR.test("garden/spaces/s-ab12cd") && OKR.test("garden/plantings/p1/space")
  && !OKR.test("garden/spaces/s-ab12cd/name") && !OKR.test("garden/spaces/bed1") && !OKR.test("garden/spaces/s-AB12cd") && !OKR.test("garden/spaces") && !OKR.test("garden/plantings/p1/qty") && !OKR.test("garden/plantings/p1/space/x"));
ok("spaces are not Mom-only (Dad keeps them too): GD_MOM leaves them out", !/spaces/.test(GSRC.match(/const GD_MOM=(\/.*\/);/)[1]));
{
  const S = boot(); S.open(); S.load();
  ["place", "picks", "dates", "plantings", "snooze"].forEach(k => { const f = S.fns["garden/" + k]; if (f) f({ val: () => null }); });
  S.load();
  ok("opening the page listens to garden/spaces (once) but does not load gardenspaces.js", S.listens.filter(p => p === "garden/spaces").length === 1 && S.files().indexOf("gardenspaces.js") < 0, [S.listens, S.files()]);
  S.T.setData(PG); S.T.draw();
  ["crops", "seeds", "week"].forEach(k => S.ctx.gdnSec(k));
  S.ctx.gdnOpen("tomato"); S.load(); S.ctx.gdnBack(); S.load();
  ok("This week, Crops, Seeds and a crop's card never load it", S.files().indexOf("gardenspaces.js") < 0, S.files());
  S.ctx.gdnSec("mine");
  ok("⚙ My garden loads it (once) and says it is loading", S.files().filter(f => f === "gardenspaces.js").length === 1 && /Loading the spaces/.test(S.html()));
  S.load();
  ok("…then 🧺 Spaces shows the family's list, not the put-away one", /🧺 Spaces/.test(S.html()) && /Bed 1/.test(S.html()) && /Patio pots/.test(S.html()) && !/Old bed/.test(S.html()));
  ok("opening it wrote nothing", S.writes.length === 0);
}
{
  const S = boot(); S.T.setData({ picks: { tomato: { on: true } } });
  S.ctx.gardenNowLines(); S.load(); S.ctx.gardenNowLines();
  ok("the 🔴 NOW line never reads garden/spaces and never loads gardenspaces.js", S.listens.indexOf("garden/spaces") < 0 && S.files().indexOf("gardenspaces.js") < 0, [S.listens, S.files()]);
}
{
  const S = ready({ plantings: PG.plantings }); S.ctx.gdnSec("mine"); S.load();
  ok("no spaces yet: the plain empty line and ＋ Add a space", /No spaces yet/.test(S.html()) && /gdnSpcAdd\(\)/.test(S.html()));
  S.ctx.gdnSpcAdd();
  ok("＋ Add opens the form", /id="gdn-spn"/.test(S.html()) && /gdnSpcSave\(\)/.test(S.html()));
  S.type({ "gdn-spn": "Back rows", "gdn-spk": "rows", "gdn-spw": "10", "gdn-spl": "20", "gdn-spu": "7", "gdn-spm": "bare", "gdn-spa": "overhead" });
  S.ctx.gdnSpcSave();
  const w = S.writes;
  ok("Save: ONE write, a whole record at garden/spaces/s-…", w.length === 1 && w[0].op === "set" && /^garden\/spaces\/s-[a-z0-9]{4,24}$/.test(w[0].path) && G.recOk(w[0].val)
    && w[0].val.name === "Back rows" && w[0].val.w === 10 && w[0].val.sun === 7 && w[0].val.water === "overhead" && w[0].val.order === 0, w);
  ok("…the form closes, the list shows it, and ↩ Undo is offered", S.T.spcForm() === null && /Back rows/.test(S.html()) && /＋ Back rows/.test(S.html()) && /gdnUndoIt/.test(S.html()));
  const path = w[0].path; S.ctx.gdnUndoIt();
  ok("↩ Undo: one remove of that record", S.writes.length === 2 && S.writes[1].op === "remove" && S.writes[1].path === path);
  S.writes.length = 0; S.ctx.gdnSpcAdd(); S.type({ "gdn-spn": "Bed", "gdn-spk": "bed", "gdn-spw": "4", "gdn-spl": "" }); S.ctx.gdnSpcSave();
  ok("a bad size: nothing written, a plain message in the form, what was typed kept", S.writes.length === 0 && /Give both the width and the length/.test(S.html()) && /value="Bed"/.test(S.html()) && S.T.spcForm());
  S.ctx.gdnSpcNo(); S.ctx.gdnSpcAdd(); S.type({ "gdn-spn": "Pots", "gdn-spw": "", "gdn-spl": "" }); S.ctx.gdnSpcKind("container");
  ok("changing the kind redraws the form for it and keeps the name", /How many containers/.test(S.html()) && /value="Pots"/.test(S.html()));
}
{
  const S = ready(PG); S.ctx.gdnSec("mine"); S.load();
  S.ctx.gdnSpcEdit("s-pots01"); S.type({ "gdn-spn": "Porch pots", "gdn-spk": "container", "gdn-sps": "2", "gdn-spc": "6" }); S.ctx.gdnSpcSave();
  ok("✏️ Change: one whole-record write, its place kept", S.writes.length === 1 && S.writes[0].path === "garden/spaces/s-pots01" && S.writes[0].val.name === "Porch pots" && S.writes[0].val.count === 6 && S.writes[0].val.order === 1, S.writes);
  S.ctx.gdnUndoIt();
  ok("…↩ Undo writes the old record back", S.writes.length === 2 && J(S.writes[1].val) === J(PG.spaces["s-pots01"]));
  S.writes.length = 0; S.ctx.gdnSpcMove("s-pots01", -1);
  ok("▲: two whole-record writes that swap places", S.writes.length === 2 && S.writes.every(x => x.op === "set" && G.recOk(x.val)) && S.T.data().spaces["s-pots01"].order === 0 && S.T.data().spaces["s-bed1aa"].order === 1);
  S.writes.length = 0; S.ctx.gdnSpcRemove("s-heap01");
  ok("🗑 a space no planting uses: one remove, ↩ Undo offered", S.writes.length === 1 && S.writes[0].op === "remove" && S.writes[0].path === "garden/spaces/s-heap01" && /Removed Heap/.test(S.html()));
  S.ctx.gdnUndoIt();
  ok("…↩ Undo puts it back", S.writes.length === 2 && S.writes[1].op === "set" && J(S.writes[1].val) === J(PG.spaces["s-heap01"]));
  S.writes.length = 0; S.ctx.gdnSpcRemove("s-bed1aa");
  ok("🗑 a space a planting uses: put away (one write with hid = today), not removed; it leaves the list", S.writes.length === 1 && S.writes[0].op === "set" && S.writes[0].val.hid === "2026-12-01" && S.writes[0].val.name === "Bed 1" && !/🟩 Bed 1/.test(S.html().split("gdn-undo")[1] || ""), S.writes);
  S.ctx.gdnUndoIt();
  ok("…↩ Undo writes it back without hid", S.writes.length === 2 && S.writes[1].op === "set" && !("hid" in S.writes[1].val));
}
{
  const S = ready(PG); S.ctx.gdnChain("p1"); S.load(); S.load();
  let h = S.html();
  ok("a planting's page: 📍 Where it grows, its space picked, the count (📐 worked out)", /📍 Where it grows/.test(h) && /<option value="s-bed1aa" selected>/.test(h) && /Up to about 10 plants fit in Bed 1/.test(h) && /📐 worked out/.test(h), h.replace(/<[^>]*>/g, " ").slice(0, 600));
  ok("…the chooser offers growing spaces only, never the put-away one or the compost heap", /s-pots01/.test(h) && !/value="s-old001"/.test(h) && !/value="s-heap01"/.test(h));
  S.ctx.gdnSpcSet("p1", "s-pots01");
  ok("choosing a space: ONE write, one field", S.writes.length === 1 && S.writes[0].op === "set" && S.writes[0].path === "garden/plantings/p1/space" && S.writes[0].val === "s-pots01", S.writes);
  S.ctx.gdnSpcSet("p1", "");
  ok("choosing Not set: one remove of that field", S.writes.length === 2 && S.writes[1].op === "remove" && S.writes[1].path === "garden/plantings/p1/space");
  S.writes.length = 0; S.ctx.gdnSpcSet("p1", "s-old001"); S.ctx.gdnSpcSet("p1", "s-heap01"); S.ctx.gdnSpcSet("p9", "s-bed1aa"); S.ctx.gdnSpcSet("p1", "s-zzzz99");
  ok("refused: a put-away space, the compost heap, a planting that isn't there, a space that isn't there", S.writes.length === 0);
  S.ctx.gdnBack(); S.ctx.gdnChain("p2"); S.load(); h = S.html();
  ok("an old planting in a put-away space still names it", /<option value="s-old001" selected>[^<]*Old bed \(put away\)/.test(h), h.replace(/<[^>]*>/g, " ").slice(0, 400));
  S.writes.length = 0;
  ok("put() refuses a space write before the file is in, and a bad record after", (() => { const B = ready(PG); return B.T.put("garden/spaces/s-new0001", { name: "X", kind: "bed", order: 0, ts: T }) === false; })()
    && S.T.put("garden/spaces/s-new0001", { name: "X", kind: "moat", order: 0, ts: T }) === false && S.T.put("garden/spaces/s-new0001/name", "X") === false && S.writes.length === 0);
}
{
  const S = ready({ spaces: { "s-bed1aa": PG.spaces["s-bed1aa"] }, plantings: { n1: { crop: "tomato", year: 2027, season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2027-02-01" }, space: "s-bed1aa", ts: T } } }, { today: "2026-12-02" });
  S.ctx.gdnSec("mine"); S.load();
  ok("the page on Dec 2, 2026: Bed 1's card shows the 2027 tomatoes with their year and count", /🍅 Tomatoes — 2027 — up to about 10 fit/.test(S.html()) && !/Nothing in it/.test(S.html()), S.html().replace(/<[^>]*>/g, " ").slice(-700));
}
{
  const D = ready(PG, { mom: false, kiosk: true, role: "dad" }); D.ctx.gdnSec("mine"); D.load();
  D.ctx.gdnSpcAdd(); D.type({ "gdn-spn": "Dad's bed", "gdn-spk": "bed" }); D.ctx.gdnSpcSave();
  ok("Dad on his own link adds a space (one write)", D.T.role() === "dad" && D.writes.length === 1 && /^garden\/spaces\//.test(D.writes[0].path), D.writes);
  D.ctx.gdnChain("p3"); D.load(); D.ctx.gdnSpcSet("p3", "s-bed1aa");
  ok("…and gives a planting a space", D.writes.length === 2 && D.writes[1].path === "garden/plantings/p3/space");
}
{
  const K = boot({ mom: false, kiosk: false }); const h = K.open();
  ["gdnSpcAdd", "gdnSpcSave", "gdnSpcNo"].forEach(f => K.ctx[f]());
  K.ctx.gdnSpcRemove("s-bed1aa"); K.ctx.gdnSpcMove("s-bed1aa", 1); K.ctx.gdnSpcSet("p1", "s-bed1aa"); K.ctx.gdnSpcEdit("s-bed1aa");
  ok("a kid's device: locked page, nothing read, nothing loaded, nothing written", /Mom and Dad only/.test(h) && K.listens.length === 0 && K.scripts.length === 0 && K.writes.length === 0);
  K.T.setData(PG); K.load();
  ok("…even with data in memory, put() refuses (not Mom, not Dad)", K.T.put("garden/plantings/p1/space", "s-pots01") === false && K.writes.length === 0);
}
{
  const S = ready(PG); S.ctx.gdnSec("mine"); S.load(); S.ctx.gdnChain("p3"); S.load();
  S.mom = false;   // the device leaves Mom mode with the file already in
  S.ctx.gdnSpcSet("p3", "s-bed1aa"); S.ctx.gdnSpcRemove("s-heap01"); S.ctx.gdnSpcMove("s-pots01", -1);
  ok("once Mom mode is off (file loaded, data in): every space write is refused", S.writes.length === 0 && S.T.put("garden/plantings/p3/space", "s-bed1aa") === false && S.T.put("garden/spaces/s-new0001", { name: "X", kind: "bed", order: 0, ts: T }) === false);
}
{
  const S = ready(PG, { dry: true }); S.ctx.gdnSec("mine"); S.load();
  S.ctx.gdnSpcAdd(); S.type({ "gdn-spn": "Dry bed", "gdn-spk": "bed" }); S.ctx.gdnSpcSave(); S.ctx.gdnSpcRemove("s-heap01"); S.ctx.gdnSpcMove("s-pots01", -1);
  S.ctx.gdnChain("p3"); S.load(); S.ctx.gdnSpcSet("p3", "s-bed1aa");
  ok("dry run: the screen follows along, the database gets nothing", S.writes.length === 0 && Object.values(S.T.data().spaces).some(x => x.name === "Dry bed") && S.T.data().plantings.p3.space === "s-bed1aa");
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
