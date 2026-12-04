// 🌱 GARDENMAP — the checker for the Garden's grid map (gardenmap.js; PLAN_garden_2026-12-01.md §4.7 "Then the map", §4.13,
// §4.14; plan step 9). Her words 2026-12-01: "use the grid-like system to then move things around", perennials included;
// "dad can too"; every number or warning says where it comes from and how sure it is; Remove has Undo; the phone keeps the list.
// It drives the file itself with made-up data, then the page (garden.js's GARDENMAPPAGE hook) in a sandbox:
//   · geometry: a space's real size on the yard, a quarter-turn, the bed's own squares ⇄ north-up on screen, squares inside;
//   · how many fit comes from gardenspaces.js's fit() (one copy): the same answer, and no counting maths of its own;
//   · full-grown sizes of perennials and trees from the crop packs, each with its own source;
//   · years: a layer is read from the records; perennials carried until removed; earlier years read-only;
//   · the checks: every record and field this file plans passes, anything else (no Mom or Dad, an earlier year, a square
//     outside, a half square, an unknown field, a bad id) is refused;
//   · the writes: one record or one field each; a drag writes once, at the drop; Remove and "take off" offer ↩ Undo;
//   · the five warnings, each with a worked example, its source and how sure it is — and none of them blocks a move;
//   · the screen: plain words, read-only looking back, nothing for a kid, the phone line, no Garden (gdn) names;
//   · the page: the 🗺 button on ⚙ My garden ▸ 🧺 Spaces, the file loaded only once it is tapped, garden/perms and garden/marks read
//     only while the map is open, one write per action through put(), Undo, earlier years read-only, Dad can, a kid's device
//     reads and writes nothing, a dry run writes nothing, no redraw mid-drag;
//   · purity (no clock, database, network, storage, timers), one marked block, loaded only by garden.js.
//   run: node test_garden_map.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const FILE = path.join(__dirname, "gardenmap.js");
const RAW = fs.readFileSync(FILE, "utf8");
const GSRC = fs.readFileSync(path.join(__dirname, "garden.js"), "utf8");
const M = require(FILE);
const SP = require(path.join(__dirname, "gardenspaces.js"));
const P = require(path.join(__dirname, "gardenpack_nc_central.js"));
const X = require(path.join(__dirname, "gardenpack_nc_central_extra.js"));
const J = x => JSON.stringify(x);
const crop = id => P.byId(id) || X.byId(id) || null;
const T = 1767000000000;   // a made-up ts
const sp = (o) => Object.assign({ name: "Bed 1", kind: "bed", w: 4, l: 8, order: 0, ts: T }, o);

console.log("\n── geometry ──");
const bed = sp({}), turned = sp({ turn: true, x: 10, y: 5 });
ok("a 4 × 8 bed is 4 squares across and 8 down in its own frame", J(M.gridSize(bed)) === J({ cols: 4, rows: 8 }));
ok("a 3.5 × 8 bed has 4 columns (the last one half a foot)", M.gridSize(sp({ w: 3.5 })).cols === 4);
ok("on the yard it is its real size at x, y", J(M.yardBox(sp({ x: 3, y: 7 }))) === J({ x: 3, y: 7, w: 4, h: 8, real: true }));
ok("…a quarter-turn swaps width and length on the yard", J(M.yardBox(turned)) === J({ x: 10, y: 5, w: 8, h: 4, real: true }));
ok("…a space with only square feet is a stand-in square (real: false)", M.yardBox({ name: "P", kind: "bed", sqft: 16, order: 0, ts: T }).real === false && M.yardBox({ name: "P", kind: "bed", sqft: 16, order: 0, ts: T }).w === 4);
ok("…a space with no size is a 3 × 3 stand-in (real: false)", J(M.yardBox({ name: "C", kind: "compost", order: 0, ts: T })) === J({ x: 0, y: 0, w: 3, h: 3, real: false }));
let round = true, inside = true;
for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) for (const w of [1, 2]) for (const h of [1, 3]) {
  if (x + w > 4 || y + h > 8) continue;
  const c = { x, y, w, h }, d = M.toDisp(c, turned);
  if (J(M.fromDisp(d, turned)) !== J(c)) round = false;
  if (d.x < 0 || d.y < 0 || d.x + d.w > 8 || d.y + d.h > 4) inside = false;
}
ok("turned bed: every own-frame rectangle goes to the screen and back unchanged", round);
ok("…and lands inside the 8 × 4 turned grid", inside);
ok("…the bed's top-left square goes to the top-right when turned (a quarter-turn clockwise)", J(M.toDisp({ x: 0, y: 0, w: 1, h: 1 }, turned)) === J({ x: 7, y: 0, w: 1, h: 1 }));
ok("…an unturned bed is drawn as stored", J(M.toDisp({ x: 1, y: 2, w: 2, h: 3 }, bed)) === J({ x: 1, y: 2, w: 2, h: 3 }));
ok("clampRect keeps a dragged rectangle inside and whole", J(M.clampRect({ x: 3.6, y: -2, w: 2, h: 9 }, 4, 8)) === J({ x: 2, y: 0, w: 2, h: 8 }));
ok("squares inside the bed are good", M.cellsOk({ x: 0, y: 0, w: 4, h: 8 }, bed) && M.cellsOk({ x: 3, y: 7, w: 1, h: 1 }, bed));
[["one square past the side", { x: 3, y: 0, w: 2, h: 1 }], ["one past the end", { x: 0, y: 7, w: 1, h: 2 }], ["half a square", { x: 0.5, y: 0, w: 1, h: 1 }],
 ["zero wide", { x: 0, y: 0, w: 0, h: 1 }], ["below zero", { x: -1, y: 0, w: 1, h: 1 }], ["an extra field", { x: 0, y: 0, w: 1, h: 1, z: 1 }],
 ["a missing field", { x: 0, y: 0, w: 1 }], ["text", { x: "0", y: 0, w: 1, h: 1 }]].forEach(([n, c]) => ok("refused squares: " + n, !M.cellsOk(c, bed)));
ok("distance from a point to a rectangle (0 inside, straight line outside)", M.rectDist(1, 1, { x: 0, y: 0, w: 4, h: 4 }) === 0 && M.rectDist(7, 8, { x: 0, y: 0, w: 4, h: 4 }) === 5);

console.log("\n── how many fit: gardenspaces.js's fit(), shared ──");
const tom = crop("tomato"), car = crop("carrot") || crop("carrots"), let_ = crop("lettuce-leaf") || crop("lettuce");
ok("the test crops are in the packs (tomato, carrots, lettuce)", !!tom && !!car && !!let_);
ok("2 × 2 squares of tomatoes: the same answer as gardenspaces.fit for a 2 × 2 bed", J(M.cellFit(tom, { x: 0, y: 0, w: 2, h: 2 })) === J(SP.fit({ kind: "bed", w: 2, l: 2 }, SP.spacingOf(tom))));
ok("4 × 8 squares of tomatoes: up to about 10 fit (the Spaces list's worked example)", M.cellFit(tom, { x: 0, y: 0, w: 4, h: 8 }).n === 10);
ok("carrots are a crop sown thickly in rows; tomatoes are not", M.isRowCrop(car) && !M.isRowCrop(tom));
ok("the file calls gardenspaces' fit and spacingOf, and has no counting maths of its own", /SP\.fit\(/.test(RAW) && /SP\.spacingOf\(/.test(RAW) && !/function (perOne|inRows|side)\b/.test(RAW) && !/144/.test(RAW));
ok("dropped tomatoes take one plant's room: 18 inches → 2 × 2 squares", J(M.defaultCells(tom, bed, [])) === J({ x: 0, y: 0, w: 2, h: 2 }));
ok("…the next one goes in the first free spot", J(M.defaultCells(tom, bed, [{ x: 0, y: 0, w: 2, h: 2 }])) === J({ x: 2, y: 0, w: 2, h: 2 }));
ok("dropped carrots are a row the long way of the bed (1 × 8)", J(M.defaultCells(car, bed, [])) === J({ x: 0, y: 0, w: 1, h: 8 }));
ok("…in a wide bed the row runs across (8 × 1)", J(M.defaultCells(car, sp({ w: 8, l: 4 }), [])) === J({ x: 0, y: 0, w: 8, h: 1 }));
ok("a crop with no spacing takes one square", J(M.defaultCells({ name: "Mystery" }, bed, [])) === J({ x: 0, y: 0, w: 1, h: 1 }));
const wm = crop("watermelon");
ok("a watermelon (60 in) in a 4 × 8 bed is held to the bed's width (4 × 4, not 5 × 5)", J(M.defaultCells(wm, bed, [])) === J({ x: 0, y: 0, w: 4, h: 4 }));

console.log("\n── full-grown sizes (perennials and trees) ──");
const g = id => M.grown(crop(id));
ok("rabbiteye blueberry: 6 ft across, from its spacing (60–72 in), read", g("blueberry-rabbiteye").ft === 6 && g("blueberry-rabbiteye").sure === "read");
ok("asparagus: 2 ft (NC State's 18 in)", g("asparagus").ft === 2 && g("asparagus").sure === "ncs");
ok("pecan: 70 ft (the biggest figure in its size)", g("pecan").ft === 70);
ok("apple: 25 ft (the biggest rootstock figure), says so", g("apple").ft === 25 && /biggest/.test(g("apple").words));
ok("jujube: 30 ft (its width, not its height)", g("jujube").ft === 30);
ok("serviceberry: 15 ft wide", g("serviceberry").ft === 15);
ok("fig: 20 ft", g("fig").ft === 20);
ok("a perennial with no size: one square, and it says so", M.grown({ name: "Goji" }).ft === 1 && /no full-grown size/.test(M.grown({ name: "Goji" }).words));
ok("perennials: asparagus, blueberries, apple, muscadine yes; tomato, carrots no", ["asparagus", "blueberry-rabbiteye", "apple", "muscadine"].every(id => M.isPerennial(crop(id))) && !M.isPerennial(tom) && !M.isPerennial(car));

console.log("\n── years: layers read from the records ──");
const CAR = car.id;
const D0 = () => ({
  spaces: { "s-bed1": sp({ x: 2, y: 2 }), "s-bed2": sp({ name: "Bed 2", w: 4, l: 4, order: 1, x: 10, y: 2 }), "s-old1": sp({ name: "Old bed", order: 2, hid: "2026-05-01" }),
    "s-pots": { name: "Pots", kind: "container", sqft: 2, count: 5, order: 3, ts: T }, "s-comp": { name: "Heap", kind: "compost", order: 4, ts: T }, "s-noms": { name: "Back rows", kind: "rows", order: 5, ts: T } },
  plantings: {
    p1: { crop: "tomato", year: 2026, season: "spring", space: "s-bed1", cells: { x: 0, y: 0, w: 2, h: 2 } },
    p2: { crop: CAR, year: 2026, season: "spring", space: "s-bed1" },
    p3: { crop: "pepper", year: 2025, season: "spring", space: "s-bed1", cells: { x: 0, y: 0, w: 2, h: 2 } },
    p4: { crop: "tomato", year: 2024, season: "spring", space: "s-old1" },
    p5: { crop: "tomato", year: 2027, season: "spring", space: "s-bed2" } },
  perms: { "pm-aspa1": { crop: "asparagus", space: "s-bed2", x: 0, y: 0, planted: "2024" }, "pm-gone1": { crop: "rhubarb", space: "s-bed2", x: 3, y: 3, planted: "2023", gone: "2026" } },
  marks: {}
});
const d0 = D0();
ok("a perennial planted in 2024 shows in 2024, 2026 and 2030", [2024, 2026, 2030].every(y => M.alive(d0.perms["pm-aspa1"], y)) && !M.alive(d0.perms["pm-aspa1"], 2023));
ok("…one removed in 2026 shows in 2023–2025 and not from 2026 on", M.alive(d0.perms["pm-gone1"], 2025) && !M.alive(d0.perms["pm-gone1"], 2026) && !M.alive(d0.perms["pm-gone1"], 2027));
ok("the years list: every planting and perennial year, plus this year and next", J(M.yearsList(d0, 2026)) === J([2023, 2024, 2025, 2026, 2027]));
ok("Bed 1 in 2026 holds tomatoes and carrots; in 2025 peppers", J(M.plantsIn(d0, "s-bed1", 2026)) === J(["p1", "p2"]) && J(M.plantsIn(d0, "s-bed1", 2025)) === J(["p3"]));
ok("Bed 2's perennials in 2025: asparagus and rhubarb; in 2026: asparagus only", J(M.permsIn(d0, "s-bed2", 2025)) === J(["pm-aspa1", "pm-gone1"]) && J(M.permsIn(d0, "s-bed2", 2026)) === J(["pm-aspa1"]));
ok("a put-away bed shows only on an earlier year it was used in", !M.spacesFor(d0, 2026, 2026).some(s => s.sid === "s-old1") && M.spacesFor(d0, 2024, 2026).some(s => s.sid === "s-old1") && !M.spacesFor(d0, 2025, 2026).some(s => s.sid === "s-old1"));
ok("nothing is copied forward: the only planting path the file writes is a planting's squares (no whole planting, no year)", (RAW.match(/"garden\/plantings\/"[^;]*/g) || []).every(m => /^"garden\/plantings\/" \+ pid \+ "\/cells"/.test(m)) && !/\byear\s*:(?!\s*null\b)/.test(RAW.replace(/\/\/.*$/gm, "")));

console.log("\n── the checks ──");
const ctx = (o) => Object.assign({ can: true, year: 2026 }, D0(), o || {});
const A = p => p.split("/");
ok("a space record with x, y and a quarter-turn passes the map's check", M.spaceRecOk(sp({ x: 0, y: 999, turn: true })) && M.spaceRecOk(sp({ x: 3, y: 4 })) && M.spaceRecOk(sp({})));
[["x without y", sp({ x: 3 })], ["x of 1000", sp({ x: 1000, y: 0 })], ["half a foot", sp({ x: 1.5, y: 0 })], ["x below zero", sp({ x: -1, y: 0 })], ["turn: false", sp({ turn: false })],
 ["x as text", sp({ x: "3", y: 3 })], ["a bad space otherwise (no name)", sp({ name: "", x: 1, y: 1 })]].forEach(([n, r]) => ok("refused space record: " + n, !M.spaceRecOk(r)));
ok("gardenspaces.js (patch A) takes the same placed records and refuses the same bad ones as the map", SP.recOk(sp({ x: 3, y: 4 })) && SP.recOk(sp({ x: 0, y: 999, turn: true })) && !SP.recOk(sp({ x: 3 })) && !SP.recOk(sp({ x: 1000, y: 0 })) && !SP.recOk(sp({ turn: false })));
ok("squares for this year's tomatoes: one field, passes", M.putOk(A("garden/plantings/p1/cells"), { x: 2, y: 2, w: 2, h: 2 }, ctx()));
ok("…for next year's planting too", M.putOk(A("garden/plantings/p5/cells"), { x: 0, y: 0, w: 2, h: 2 }, ctx()));
ok("…taking it off the grid (null) passes", M.putOk(A("garden/plantings/p1/cells"), null, ctx()));
[["no Mom or Dad", "garden/plantings/p1/cells", { x: 0, y: 0, w: 1, h: 1 }, { can: false }],
 ["an earlier year (2025 is read-only)", "garden/plantings/p3/cells", { x: 0, y: 0, w: 1, h: 1 }],
 ["an earlier year, even null", "garden/plantings/p3/cells", null],
 ["squares outside the bed", "garden/plantings/p1/cells", { x: 3, y: 0, w: 2, h: 1 }],
 ["a planting that isn't there", "garden/plantings/zz/cells", { x: 0, y: 0, w: 1, h: 1 }],
 ["a bad planting id", "garden/plantings/p.1/cells", { x: 0, y: 0, w: 1, h: 1 }],
 ["a planting in a put-away space", "garden/plantings/p4/cells", { x: 0, y: 0, w: 1, h: 1 }, { year: 2024 }],
 ["a deeper path", "garden/plantings/p1/cells/x", 1],
 ["another node", "garden/place/cells", { x: 0, y: 0, w: 1, h: 1 }]].forEach(([n, p, v, o]) => ok("refused: " + n, !M.putOk(A(p), v, ctx(o))));
const c2 = ctx(); c2.plantings.p6 = { crop: "pepper", year: 2026, space: "s-pots" }; c2.plantings.p7 = { crop: "pepper", year: 2026, space: "s-noms" };
ok("refused: squares in a group of pots (no grid) or a space with no size", !M.putOk(A("garden/plantings/p6/cells"), { x: 0, y: 0, w: 1, h: 1 }, c2) && !M.putOk(A("garden/plantings/p7/cells"), { x: 0, y: 0, w: 1, h: 1 }, c2));
const perm = { crop: "blueberry-rabbiteye", variety: "Premier", space: "s-bed1", x: 1, y: 6, planted: "2026", note: "by the gate" };
ok("a perennial record passes; so does one waiting in the side list (no x, y)", M.putOk(A("garden/perms/pm-abcd1"), perm, ctx()) && M.putOk(A("garden/perms/pm-abcd1"), { crop: "asparagus", space: "s-bed2", planted: "2024" }, ctx()));
ok("…and one removed (gone)", M.putOk(A("garden/perms/pm-aspa1"), Object.assign({}, perm, { planted: "2024", gone: "2026" }), ctx()));
[["no Mom or Dad", "pm-abcd1", perm, { can: false }], ["a bad id", "pm-AB", perm], ["an id without pm-", "abcd1234", perm],
 ["x without y", "pm-abcd1", Object.assign({}, perm, { y: undefined })], ["a square outside", "pm-abcd1", Object.assign({}, perm, { x: 4 })],
 ["planted as a number", "pm-abcd1", Object.assign({}, perm, { planted: 2026 })], ["gone before planted", "pm-abcd1", Object.assign({}, perm, { gone: "2020" })],
 ["an unknown field", "pm-abcd1", Object.assign({}, perm, { qty: 3 })], ["a space that isn't there", "pm-abcd1", Object.assign({}, perm, { space: "s-zzzz" })],
 ["a compost heap", "pm-abcd1", { crop: "asparagus", space: "s-comp", planted: "2026" }], ["x, y in a space with no size", "pm-abcd1", { crop: "asparagus", space: "s-noms", planted: "2026", x: 0, y: 0 }],
 ["a variety with <", "pm-abcd1", Object.assign({}, perm, { variety: "<b>" })], ["a crop id with capitals", "pm-abcd1", Object.assign({}, perm, { crop: "Apple" })],
 ["removing one that isn't there", "pm-zzzz1", null]].forEach(([n, id, v, o]) => { const r = v && J(v) !== undefined ? JSON.parse(J(v)) : v; ok("refused perennial: " + n, !M.putOk(A("garden/perms/" + id), r, ctx(o))); });
ok("removing one that is there (null) passes", M.putOk(A("garden/perms/pm-aspa1"), null, ctx()));
const mk = { kind: "walnut", x: 30, y: 0, w: 30, l: 30, ts: T };
ok("a marker passes; so does one with a name", M.putOk(A("garden/marks/mk-abcd1"), mk, ctx()) && M.putOk(A("garden/marks/mk-abcd1"), Object.assign({}, mk, { name: "Big walnut" }), ctx()));
[["no Mom or Dad", mk, { can: false }], ["an unknown kind", Object.assign({}, mk, { kind: "pond" })], ["w without l", { kind: "tree", x: 1, y: 1, w: 3, ts: T }],
 ["x of 1000", Object.assign({}, mk, { x: 1000 })], ["no ts", { kind: "tree", x: 1, y: 1 }], ["a name with <", Object.assign({}, mk, { name: "<i>" })], ["an extra field", Object.assign({}, mk, { year: 2026 })]]
  .forEach(([n, v, o]) => ok("refused marker: " + n, !M.putOk(A("garden/marks/mk-abcd1"), v, ctx(o))));
ok("refused: a space path (that check is gardenspaces.js's, through the page's put)", !M.putOk(A("garden/spaces/s-bed1"), sp({ x: 1, y: 1 }), ctx()));

ok("with the page's crop lookup, a perennial record for a known crop that isn't one (tomatoes) is refused; an unknown id is left to the format check", !M.permOk({ crop: "tomato", space: "s-bed1", planted: "2026" }, Object.assign({ crop }, D0()))
  && M.permOk({ crop: "asparagus", space: "s-bed1", planted: "2026" }, Object.assign({ crop }, D0())) && M.permOk({ crop: "my-ab12cd", space: "s-bed1", planted: "2026" }, Object.assign({ crop }, D0())));
console.log("\n── the writes ──");
const S0 = D0().spaces;
const w1 = M.spaceAt(S0, "s-bed1", 12, 3);
ok("placing a space writes its WHOLE record with x, y — nothing it had is lost", w1.path === "garden/spaces/s-bed1" && w1.val.x === 12 && w1.val.y === 3 && Object.keys(S0["s-bed1"]).every(k => k === "x" || k === "y" || J(w1.val[k]) === J(S0["s-bed1"][k])));
ok("…and the record passes the map's check", M.spaceRecOk(w1.val));
ok("a quarter-turn adds turn: true; a second one takes it away", M.spaceTurn(S0, "s-bed1").val.turn === true && !("turn" in M.spaceTurn({ a: Object.assign({}, S0["s-bed1"], { turn: true }) }, "a").val));
ok("taking a space off the map drops x, y and turn, keeps the rest, and hands back the old record for ↩ Undo", (() => { const w = M.spaceOff({ a: sp({ x: 1, y: 2, turn: true }) }, "a"); return !("x" in w.val) && !("turn" in w.val) && w.val.name === "Bed 1" && w.old.x === 1; })());
ok("squares: one field at garden/plantings/<pid>/cells", J(M.cellsAt("p1", { x: 1, y: 2, w: 2, h: 2 })) === J({ path: "garden/plantings/p1/cells", val: { x: 1, y: 2, w: 2, h: 2 } }));
const r1 = M.permRemove(D0().perms, "pm-aspa1", 2026), r2 = M.permRemove({ "pm-new01": { crop: "asparagus", space: "s-bed2", planted: "2026" } }, "pm-new01", 2026);
ok("removing an older perennial keeps it for earlier years (gone = this year); ↩ Undo writes the old record back", r1.val.gone === "2026" && r1.gone && !("gone" in r1.keep));
ok("removing one placed this year deletes it; ↩ Undo writes it back", r2.val === null && r2.keep.crop === "asparagus");
ok("a new marker gets the kind's usual size", J(M.markNew("walnut", 5, 5, T)) === J({ kind: "walnut", x: 5, y: 5, w: 30, l: 30, ts: T }) && M.markNew("pond", 1, 1, T) === null);

console.log("\n── the warnings (worked examples) ──");
const W = (d, y) => M.warnings(d, y, crop, { srcName: c => "source " + c });
let d1 = D0();
let w = W(d1, 2026).filter(x => x.k === "rotate");
ok("rotation: tomatoes in 2026 on the same squares as peppers in 2025 → one warning", w.length === 1 && w[0].id === "p1" && /tomato family/.test(w[0].text) && /2025/.test(w[0].text) && !w[0].soft, w);
ok("…it names its source (NC Extension Gardener Handbook ch. 16) and how sure: \"quoted\" — the crop pack's own reading of that chapter was a summary (never surer than the weakest reading)", w[0] && /Gardener Handbook, chapter 16/.test(w[0].src.t) && w[0].sure === "quoted" && P.sources.N2.how === "summary");
ok("…chapter 14 (the blueberry fallback) stays \"read\": the pack's S1 for it was opened", M.SRC.egh14.sure === "read" && X.sources.S1.how === "opened");
d1.plantings.p3.cells = { x: 2, y: 4, w: 2, h: 2 };
ok("…squares that don't touch: no warning", W(d1, 2026).filter(x => x.k === "rotate").length === 0);
d1 = D0(); delete d1.plantings.p3.cells;
w = W(d1, 2026).filter(x => x.k === "rotate");
ok("…last year's squares weren't marked: a soft note that it may have been a different spot", w.length === 1 && w[0].soft && /may have been a different spot/.test(w[0].text));
d1 = D0(); d1.plantings.p3.year = 2023;
ok("…three years apart (2023 → 2026) is fine: no warning", W(d1, 2026).filter(x => x.k === "rotate").length === 0);
d1 = D0(); d1.plantings.p3.crop = "sweet-corn";
ok("…a different family: no warning", W(d1, 2026).filter(x => x.k === "rotate").length === 0);
const corn = (cells, o) => { const d = D0(); d.plantings = { c1: Object.assign({ crop: "sweet-corn", year: 2026, space: "s-bed1", cells }, o || {}) }; return d; };
w = W(corn({ x: 0, y: 0, w: 1, h: 8 }), 2026).filter(x => x.k === "corn");
ok("corn in a 1 × 8 row → \"one row across\", with the NC State and Virginia Tech source, from a summary", w.length === 1 && /one row/.test(w[0].text) && /Franklin County/.test(w[0].src.t) && w[0].sure === "quoted", w);
ok("corn 2 × 6 → \"two rows\"; corn in a 4 × 4 block or a 3 × 8 patch → nothing", /two rows/.test((W(corn({ x: 0, y: 0, w: 2, h: 6 }), 2026).find(x => x.k === "corn") || {}).text || "") &&
  !W(corn({ x: 0, y: 0, w: 4, h: 4 }), 2026).some(x => x.k === "corn") && !W(corn({ x: 0, y: 0, w: 3, h: 8 }), 2026).some(x => x.k === "corn"));
const tall = (cornY, lettY, s) => { const d = D0(); if (s) d.spaces["s-bed1"] = s; d.plantings = { c1: { crop: "sweet-corn", year: 2026, space: "s-bed1", cells: { x: 0, y: cornY, w: 4, h: 2 } }, l1: { crop: let_.id, year: 2026, space: "s-bed1", cells: { x: 0, y: lettY, w: 2, h: 2 } } }; return W(d, 2026).filter(x => x.k === "tall"); };
w = tall(6, 0);
ok("tall: corn on the south end of the bed, lettuce on the north end → corn may shade it", w.length === 1 && w[0].id === "c1" && /south side/.test(w[0].text) && /north side/.test(w[0].text), w);
ok("…corn on the north end: nothing", tall(0, 6).length === 0);
ok("…a turned bed: the bed's far end now points west, so the same squares are side by side — nothing", tall(6, 0, sp({ turn: true, x: 2, y: 2 })).length === 0);
ok("…in a turned bed, corn at the bed's x 2–3 sits south of lettuce at x 0–1", (() => { const d = D0(); d.spaces["s-bed1"] = sp({ turn: true }); d.plantings = { c1: { crop: "sweet-corn", year: 2026, space: "s-bed1", cells: { x: 2, y: 0, w: 2, h: 4 } }, l1: { crop: let_.id, year: 2026, space: "s-bed1", cells: { x: 0, y: 0, w: 2, h: 4 } } }; return W(d, 2026).filter(x => x.k === "tall").length === 1; })());
const dB = D0(); dB.perms = { "pm-blue1": { crop: "blueberry-rabbiteye", space: "s-bed2", x: 1, y: 1, planted: "2025" } };
w = W(dB, 2026).filter(x => x.k === "acid");
ok("blueberries: acid soil, with the crop's own figure (pH about 4.5) and its own source and sureness", w.length === 1 && /acid soil/.test(w[0].text) && /4\.5/.test(w[0].text) && w[0].src.t === "source S1" && w[0].sure === "read", w);
ok("…not before it was planted (2024)", W(dB, 2024).filter(x => x.k === "acid").length === 0);
const nut = (mx, my, o) => { const d = D0(); d.perms = {}; d.plantings = { t1: Object.assign({ crop: "tomato", year: 2026, space: "s-bed1", cells: { x: 0, y: 0, w: 2, h: 2 } }, o || {}) }; if (mx != null) d.marks = { "mk-nut01": { kind: "walnut", x: mx, y: my, w: 30, l: 30, ts: T } }; return W(d, 2026).filter(x => x.k === "walnut"); };
ok("walnut: no walnut marker on the map → nothing", nut(null).length === 0);
w = nut(30, 0);   // trunk at (45, 15); tomatoes on the yard at (2, 2)–(4, 4): 41 ft across, 11 ft down → about 42 ft
ok("…a walnut whose trunk is about 42 ft from the tomatoes → warning, with the distance worked out", w.length === 1 && w[0].ft === 42 && /about 42 ft/.test(w[0].text) && /Wisconsin/.test(w[0].src.t) && w[0].sure === "quoted", w);
ok("…55 ft away: still warned, \"near the edge of its roots\"", /near the edge/.test((nut(42, 0)[0] || {}).text || ""), nut(42, 0));
ok("…70 ft away: nothing", nut(75, 50).length === 0);
ok("…beans (not on the list of plants it hurts): nothing", nut(30, 0, { crop: "snap-bean-bush" }).length === 0 || !crop("snap-bean-bush"));
ok("…a bed that isn't on the yard map: nothing (no distance to measure)", (() => { const d = D0(); d.perms = {}; delete d.spaces["s-bed1"].x; delete d.spaces["s-bed1"].y; d.marks = { "mk-nut01": { kind: "walnut", x: 0, y: 0, w: 30, l: 30, ts: T } }; return W(d, 2026).filter(x => x.k === "walnut").length === 0; })());
ok("every warning has plain words, a source with a name, and a sureness", (() => { const d = D0(); d.marks = { "mk-nut01": { kind: "walnut", x: 30, y: 0, w: 30, l: 30, ts: T } }; d.perms["pm-blue1"] = { crop: "blueberry-rabbiteye", space: "s-bed2", planted: "2025" }; const L = W(d, 2026); return L.length >= 3 && L.every(x => x.text && x.src && x.src.t && x.sure && !/undefined|null|NaN/.test(x.text)); })());
ok("no companion-planting advice anywhere in the file", !/companion|good neighbou?r|bad neighbou?r|marigold/i.test(RAW.replace(/No companion-planting advice \(WSU[^)]*\)/, "")));

console.log("\n── the screen, with a made-up page ──");
function fakePage(o) {
  const st = { data: D0(), writes: [], undo: null, draws: 0, can: true, year: 2026, ok: true, back: 0 };
  Object.assign(st, o || {});
  let n = 0;
  const pg = { data: () => st.data, year: () => st.year, can: () => st.can, crop, crops: () => P.crops.concat(X.crops),
    badge: (s) => '<span class="b">' + (s === "calc" ? "📐 worked out" : s) + "</span>", srcName: c => "source " + c,
    write: (p, v) => { if (!st.ok) return false; st.writes.push([p, v]); const a = p.split("/"); let c = st.data; for (let i = 1; i < a.length - 1; i++) c = c[a[i]] = c[a[i]] || {}; if (v === null) delete c[a[a.length - 1]]; else c[a[a.length - 1]] = JSON.parse(J(v)); return true; },
    undo: u => { st.undo = u; }, redraw: () => { st.draws++; }, back: () => { st.back++; }, id: p => p + "test" + (++n), now: () => T };
  M.reset(); M.bind(pg);
  return st;
}
let st = fakePage();
let h = M.html();
ok("the map draws: title, year picker with this year, yard and bed buttons, north-up note", /🗺 Garden map/.test(h) && /2026 \(this year\)/.test(h) && /🏡 Yard/.test(h) && /square feet/.test(h) && /North is at the top/.test(h));
ok("…the phone line is there (shown only on a narrow screen) with the list of what's where", /The map opens on a wider screen/.test(h) && /What's where in 2026/.test(h) && /@media \(max-width:699px\)\{\.gdmp-map\{display:none\}\.gdmp-phone\{display:block\}\}/.test(RAW));
ok("…both beds are on the yard, each a button a screen reader can read (its name and size)", /data-t="space" data-id="s-bed1"/.test(h) && /aria-label="🟩 Bed 1, 4 by 8 feet/.test(h));
ok("…spaces not on the map wait in a list; markers can be added", /Not on the map yet/.test(h) && /data-drag="tray-space"/.test(h) && /🌰 Black walnut tree/.test(h));
ok("…a space with no size gets a nudge to add one", /No width and length yet: Back rows/.test(h));
ok("…the pots' group and the compost heap are offered for the yard; the put-away bed is not", /data-id="s-pots"/.test(h) && /data-id="s-comp"/.test(h) && !/data-id="s-old1"/.test(h));
ok("…no developer words on screen", !/undefined|NaN|\bnull\b|cells|perms?\b|\bsid\b|\bpid\b|Solanaceae|\bdata\b(?!-)/.test(h.replace(/<[^>]*>/g, " ")));
// drag a space: one write, at the drop
M.dropAt("space", "s-bed1", 20.4, 6.6);
ok("dragging Bed 1 on the yard: ONE write — its whole record with x 20, y 7", st.writes.length === 1 && st.writes[0][0] === "garden/spaces/s-bed1" && st.writes[0][1].x === 20 && st.writes[0][1].y === 7 && st.writes[0][1].name === "Bed 1");
ok("…the map never writes while dragging: busy() is false outside a drag and the move handler never calls write", M.busy() === false && !/function onMove[\s\S]*?write\([\s\S]*?\nfunction onUp/.test(RAW));
// tap a tray space, then a square
st.writes = []; M.act("tray", { t: "space", id: "s-pots" }); M.tapSquare(30, 4);
ok("no-drag way: tap the pots in the list, then tap a square → one write at that square", st.writes.length === 1 && st.writes[0][1].x === 30 && st.writes[0][1].y === 4 && M.state().sel.id === "s-pots");
st.writes = []; M.act("mv", { dx: "1", dy: "0" });
ok("…the ▶ button moves it 1 foot east (one write)", st.writes.length === 1 && st.writes[0][1].x === 31);
st.writes = []; M.act("turn");
ok("…↻ Turn a quarter: one write with turn: true", st.writes.length === 1 && st.writes[0][1].turn === true);
st.writes = []; M.act("sel", { t: "space", id: "s-pots" }); M.act("off");
ok("…Take off the map: one write without x, y, and ↩ Undo puts the old record back", st.writes.length === 1 && !("x" in st.writes[0][1]) && st.undo && st.undo.val.x === 31 && /off the map/.test(st.undo.text));
// the yard's size (the hub's check 2026-12-03: "a real yard must fit")
st = fakePage(); const gw = () => { const m = M.html().match(/data-grid="yard" data-gw="(\d+)" data-gh="(\d+)"/); return m ? [+m[1], +m[2]] : null; };
st.data.spaces["s-bed1"].x = 0; st.data.spaces["s-bed1"].y = 0; st.data.spaces["s-bed2"].x = 0; st.data.spaces["s-bed2"].y = 0; st.data.marks = {};
ok("an empty-ish yard is 40 × 30 ft, and says so", J(gw()) === J([40, 30]) && /This yard is 40 × 30 ft/.test(M.html()));
st.data.spaces["s-bed2"].x = 95; st.data.spaces["s-bed2"].y = 60;
ok("a bed at 95 ft east, 60 ft south: the yard grows to 10 ft past it (109 × 74 ft) — nothing is ever beyond the edge", J(gw()) === J([109, 74]));
st.writes = []; M.act("room"); M.act("room");
ok("↘ More room twice: 40 more feet east and south, on screen only (nothing written)", J(gw()) === J([149, 114]) && st.writes.length === 0);
st.data.spaces["s-bed2"].x = 999; st.data.spaces["s-bed2"].y = 999;
ok("…never past 1000 ft", J(gw()) === J([1000, 1000]));
M.reset(); M.bind({ data: () => st.data, year: () => 2026, can: () => true, crop, crops: () => [] });
ok("…and the extra room is forgotten when the map closes", M.state().room === 0);
// GARDENMAPPHOTO (the hub 2026-12-03): the page may hand the map 🖼 picture(), under(W, H) and underMin(); with none of them the
// map is exactly as before; with them: the button sits in the Add a marker row above the grid, her picture in its own layer under it
{
  st = fakePage(); const plain = M.html();
  ok("no picture() / under() / underMin() on the page: no 🖼 button, no picture layer", !/Start from a picture/.test(plain) && !/gdmp-under/.test(plain));
  let asked = 0, sz = [];
  const pg2 = { data: () => st.data, year: () => 2026, can: () => true, crop, crops: () => [], write: () => true, redraw() {}, back() {}, id: p => p + "t", now: () => T,
    picture: () => { asked++; }, under: (W, H) => { sz.push([W, H]); return '<img class="test-under">'; }, underMin: () => ({ w: 300, h: 250 }) };
  M.reset(); M.bind(pg2); const h2 = M.html();
  ok("with them: 🖼 Start from a picture in the Add a marker row, before the grid; the picture layer before the grid lines", h2.indexOf("🖼 Start from a picture") > h2.indexOf("Add a marker") && h2.indexOf("🖼 Start from a picture") < h2.indexOf('class="gdmp-grid') && /<div class="gdmp-under"><img class="test-under"><\/div><div class="gdmp-grid yard/.test(h2));
  ok("…the yard grows to the picture's size (300 × 250 ft) and under() is asked with that size", /This yard is 300 × 250 ft/.test(h2) && J(sz[sz.length - 1]) === J([300, 250]));
  M.act("picture");
  ok("…tapping 🖼 asks the page once; the layer never takes a tap (pointer-events:none)", asked === 1 && /\.gdmp-under\{[^}]*pointer-events:none/.test(RAW) && /\.gdmp-under\{[^}]*overflow:hidden/.test(RAW));
  M.act("view", { v: "bed" }); M.act("open", { sid: "s-bed1" });
  ok("…a bed's square-foot grid never gets the picture", !/gdmp-under/.test(M.html()));
  st.can = false; M.reset(); M.bind(Object.assign({}, pg2, { can: () => false })); M.act("picture");
  ok("…not Mom or Dad: no 🖼 button, and the act asks nothing", !/Start from a picture/.test(M.html()) && asked === 1);
}
// the map's words for a planting's squares are gardenspaces.js's own (one copy, the same as the Spaces card)
st = fakePage(); M.act("open", { sid: "s-bed1" });
ok("the map's \"2 × 2 ft — up to about 1 fit\" is gardenspaces.squaresWords, word for word", M.html().indexOf(SP.squaresWords(st.data.spaces["s-bed1"], st.data.plantings.p1.cells, SP.spacingOf(crop("tomato")))) >= 0 && /2 × 2 ft — up to about 1 fit/.test(M.html()) && !/function plantWords[^}]*fitShort/.test(RAW));
st = fakePage();
// a marker
st.writes = []; M.act("addmark", { k: "walnut" }); M.tapSquare(50, 10);
ok("a walnut marker: tap its kind, tap the map → one new record, centred on the tap", st.writes.length === 1 && /^garden\/marks\/mk-test/.test(st.writes[0][0]) && st.writes[0][1].x === 35 && st.writes[0][1].kind === "walnut" && M.markOk(st.writes[0][1]));
const mkid = st.writes[0][0].split("/")[2];
st.writes = []; M.act("sel", { t: "mark", id: mkid }); M.markSize(mkid, 40, 40);
ok("…its size: one write", st.writes.length === 1 && st.writes[0][1].w === 40);
st.writes = []; M.markSize(mkid, 0, 40);
ok("…a size of 0 writes nothing and says why in plain words", st.writes.length === 0 && /whole feet/.test(M.state().msg));
st.writes = []; M.act("off");
ok("…🗑 Remove: one write (null) with ↩ Undo", st.writes.length === 1 && st.writes[0][1] === null && st.undo.val.kind === "walnut");
// the bed
st = fakePage(); M.act("open", { sid: "s-bed1" }); h = M.html();
ok("opening Bed 1: its squares, tomatoes on the grid, carrots waiting in the side list", /data-grid="bed"/.test(h) && /data-t="plant" data-id="p1"/.test(h) && /Not on the grid yet/.test(h) && /data-drag="tray-plant"/.test(h));
ok("…the tomatoes carry a warning mark (peppers grew there last year) and the bed lists it with its source", /⚠️ 🍅 Tomatoes/.test(h) && /tomato family/.test(h) && /Where this comes from/.test(h));
st.writes = []; M.dropAt("tray-plant", "p2", 3, 0);
ok("dropping the carrots: ONE field write, a row 1 × 8 the long way", st.writes.length === 1 && st.writes[0][0] === "garden/plantings/p2/cells" && J(st.writes[0][1]) === J({ x: 3, y: 0, w: 1, h: 8 }));
h = M.html();
ok("…drawn as a row, and the panel says how many per foot of row with 📐 worked out", /gdmp-it pl row v/.test(h) && /per foot of row/.test(h) && /📐 worked out/.test(h) && /This row is 8 ft long/.test(h));
st.writes = []; M.act("sel", { t: "plant", id: "p1" }); M.act("size", { dw: "1", dh: "0" });
ok("Wider: one write, 3 × 2", st.writes.length === 1 && J(st.writes[0][1]) === J({ x: 0, y: 0, w: 3, h: 2 }));
st.writes = []; M.dropAt("plant", "p1", 9, 9);
ok("a drop past the edge is held inside the bed (one write)", st.writes.length === 1 && J(st.writes[0][1]) === J({ x: 1, y: 6, w: 3, h: 2 }));
st.writes = []; M.act("off");
ok("Take off the grid: one write (null) with ↩ Undo", st.writes.length === 1 && st.writes[0][1] === null && J(st.undo.val) === J({ x: 1, y: 6, w: 3, h: 2 }));
// a turned bed: the grid on screen is north-up, the record stays in the bed's own frame
st = fakePage(); st.data.spaces["s-bed1"].turn = true; M.act("open", { sid: "s-bed1" });
st.writes = []; M.dropAt("plant", "p1", 0, 0);
ok("turned bed: dropping the tomatoes at the screen's top-left writes the bed's own top-RIGHT... squares (x 0, y 6)", st.writes.length === 1 && J(st.writes[0][1]) === J({ x: 0, y: 6, w: 2, h: 2 }));
// perennials
st = fakePage(); M.act("open", { sid: "s-bed1" }); M.act("addperm"); h = M.html();
ok("＋ A perennial or tree: the chooser offers perennials and trees, not tomatoes", /value="asparagus"/.test(h) && /value="apple"/.test(h) && !/value="tomato"/.test(h));
st.writes = []; M.permFormGo({ crop: "blueberry-rabbiteye", variety: "Premier", planted: "2026" }, true); M.tapSquare(1, 6);
ok("…pick blueberries, then tap a square → one new record at that square, ↩ Undo removes it", st.writes.length === 1 && /^garden\/perms\/pm-test/.test(st.writes[0][0]) && J(st.writes[0][1]) === J({ crop: "blueberry-rabbiteye", space: "s-bed1", planted: "2026", variety: "Premier", x: 1, y: 6 }) && st.undo.val === null);
h = M.html();
ok("…drawn at its full-grown size (about 6 ft across) with its source, and the acid-soil warning", /about 6 ft across when grown/.test(h) && /needs acid soil/.test(h));
st.writes = []; M.permFormGo({ crop: "tomato", planted: "2026" }, true);
ok("…tomatoes are refused as a perennial, in plain words; nothing written", st.writes.length === 0 && /Pick which perennial or tree/.test(M.state().msg));
st.writes = []; M.permFormGo({ crop: "asparagus", planted: "20x6" }, false);
ok("…a year that isn't four numbers is refused; nothing written", st.writes.length === 0 && /four numbers/.test(M.state().msg));
st.writes = []; M.permFormGo({ crop: "asparagus", planted: "2025" }, false);
ok("…Put it in the list for now: one record without x, y", st.writes.length === 1 && !("x" in st.writes[0][1]) && st.writes[0][1].planted === "2025");
// a perennial's variety and note
st = fakePage(); st.data.perms["pm-aspa1"].variety = "Jersey Knight"; M.act("open", { sid: "s-bed2" }); M.act("sel", { t: "perm", id: "pm-aspa1" }); h = M.html();
ok("a perennial's panel has Variety and Note boxes, filled in, and a Save button", /data-f="pev"[^>]*value="Jersey Knight"/.test(h) && /data-f="pen"/.test(h) && /data-act="permedit"/.test(h));
st.writes = []; M.permEdit("pm-aspa1", { variety: "Jersey Knight", note: "  by the <gate>  " });
ok("…Save: one whole record, the note cleaned of < >, ↩ Undo writes the old record back", st.writes.length === 1 && st.writes[0][0] === "garden/perms/pm-aspa1" && st.writes[0][1].note === "by the gate" && st.writes[0][1].variety === "Jersey Knight" && st.writes[0][1].crop === "asparagus" && st.writes[0][1].x === 0 && !("note" in st.undo.val) && M.permOk(st.writes[0][1], st.data));
ok("…the note shows in the panel", /📝 by the gate/.test(M.html()));
st.writes = []; M.permEdit("pm-aspa1", { variety: "", note: "by the gate" });
ok("…an empty variety takes it away (one write)", st.writes.length === 1 && !("variety" in st.writes[0][1]) && st.writes[0][1].note === "by the gate");
st.writes = []; M.permEdit("pm-aspa1", { variety: "", note: "by the gate" });
ok("…nothing changed: nothing written", st.writes.length === 0);
st.writes = []; M.permEdit("pm-aspa1", { variety: "x".repeat(60), note: "y".repeat(120) });
ok("…long text is cut to 40 and 80 letters and still passes the check", st.writes.length === 1 && st.writes[0][1].variety.length === 40 && st.writes[0][1].note.length === 80 && M.permOk(st.writes[0][1], st.data));
st = fakePage(); M.act("open", { sid: "s-bed1" }); st.writes = []; M.permFormGo({ crop: "asparagus", planted: "2026", note: "from the sale" }, false);
ok("the add form's note goes into the new record", st.writes.length === 1 && st.writes[0][1].note === "from the sale" && /data-f="pnote"/.test((M.act("addperm"), M.html())));
st = fakePage({ can: false }); M.state().sel = { t: "perm", id: "pm-aspa1" }; M.state().view = "bed"; M.state().sid = "s-bed2"; h = M.html();
ok("without Mom or Dad: no boxes, and permEdit writes nothing", !/data-f="pev"/.test(h) && !M.permEdit("pm-aspa1", { variety: "Mary", note: "" }) && st.writes.length === 0);
st = fakePage(); M.state().year = 2025; M.state().view = "bed"; M.state().sid = "s-bed2"; M.state().sel = { t: "perm", id: "pm-aspa1" }; h = M.html();
ok("looking back: no boxes, and permEdit writes nothing", !/data-f="pev"/.test(h) && !M.permEdit("pm-aspa1", { variety: "Mary", note: "" }) && st.writes.length === 0);
// looking back
st = fakePage(); M.act("open", { sid: "s-bed1" }); M.state().year = 2025; h = M.html();
ok("looking back at 2025: read-only line, peppers drawn, nothing draggable, no add buttons", /Looking back at 2025/.test(h) && /data-id="p3"/.test(h) && !/data-drag=/.test(h) && !/＋ A perennial/.test(h));
st.writes = []; M.dropAt("plant", "p3", 1, 1); M.tapSquare(1, 1); M.act("sel", { t: "plant", id: "p3" }); M.act("off"); M.act("mv", { dx: "1", dy: "0" });
ok("…and every way of moving writes nothing", st.writes.length === 0);
// a kid, or another link
st = fakePage({ can: false }); h = M.html();
ok("without Mom or Dad: the map shows, says only Mom or Dad can change it, nothing draggable", /Only Mom or Dad can change the map/.test(h) && !/data-drag=/.test(h));
M.dropAt("space", "s-bed1", 1, 1); M.act("tray", { t: "space", id: "s-pots" }); M.tapSquare(3, 3); M.act("addmark", { k: "tree" }); M.tapSquare(5, 5); M.permFormGo({ crop: "asparagus", planted: "2026" }, false);
ok("…and nothing writes", st.writes.length === 0);
// a refused write
st = fakePage({ ok: false }); M.dropAt("space", "s-bed1", 3, 3);
ok("a write the page refuses (a dry run, or the space check) changes nothing and says so plainly", /didn't save/.test(M.state().msg) && /role="alert"/.test(M.html()));
M.act("back");
ok("← Back hands the page back and forgets the map's choices", st.back === 1 && M.state().view === "yard" && M.state().sel === null);

// ── GARDENMAPFIRST: the first screen (her words 2026-12-03, first try on a tablet: "the garden map isnt allowing me to actually
// click" — the grid filled the first screen and the things to place sat below it, and a tap on an empty square said nothing) ──
console.log("\n── the first screen: what to place comes first, a how-to line, an empty tap is never silent ──");
const at = (h, re) => { const m = re.exec(h); return m ? m.index : -1; };
const before = (h, a, b) => at(h, a) >= 0 && at(h, b) >= 0 && at(h, a) < at(h, b);
const HOW = h => { const m = /<div class="gdmp-how[^>]*>([^<]*)<\/div>/.exec(h); return m ? m[1].replace(/&#39;/g, "'") : null; };
st = fakePage(); h = M.html();
ok("yard: \"Not on the map yet\" (the family's spaces), then \"Add a marker\", then the how-to line, then the grid", before(h, /Not on the map yet/, /Add a marker/) && before(h, /Add a marker/, /class="gdmp-how/) && before(h, /class="gdmp-how/, /data-grid="yard"/));
ok("…the yard's size line, \"What's where\" and \"Things to check\" stay below the grid", before(h, /data-grid="yard"/, /This yard is/) && before(h, /data-grid="yard"/, /What's where in 2026/) && before(h, /data-grid="yard"/, /Things to check/));
ok("how-to, nothing chosen: \"Tap one of your spaces above, then tap where it goes.\"", HOW(h) === "Tap one of your spaces above, then tap where it goes.", HOW(h));
M.act("tray", { t: "space", id: "s-pots" }); h = M.html();
ok("how-to, a space picked from the tray: \"Now tap the square where 🪣 Pots goes — or drag it.\"", HOW(h) === "Now tap the square where 🪣 Pots goes — or drag it.", HOW(h));
ok("…its panel (\"is picked\", Cancel) sits above the grid too", before(h, /🪣 Pots<\/b> is picked/, /data-grid="yard"/) && /data-act="done">Cancel/.test(h));
M.act("addmark", { k: "walnut" });
ok("how-to, a marker picked: \"Now tap the square where 🌰 Black walnut tree goes — or drag it.\"", HOW(M.html()) === "Now tap the square where 🌰 Black walnut tree goes — or drag it.", HOW(M.html()));
M.act("sel", { t: "space", id: "s-bed1" }); h = M.html();
ok("how-to, a placed space tapped: \"Now tap the square where 🟩 Bed 1 goes — or drag it.\" and its panel (Open its grid … Done) above the grid", HOW(h) === "Now tap the square where 🟩 Bed 1 goes — or drag it." && before(h, /data-act="open"/, /data-grid="yard"/) && before(h, /data-act="done">Done/, /class="gdmp-how/));
M.act("done"); Object.keys(st.data.spaces).forEach((k, i) => { st.data.spaces[k].x = i * 10; st.data.spaces[k].y = 40; }); h = M.html();
ok("how-to, everything on the map: \"Tap a thing to move it.\" (and no \"Not on the map yet\")", HOW(h) === "Tap a thing to move it." && !/Not on the map yet/.test(h), HOW(h));
// an empty tap with nothing chosen
st = fakePage(); st.writes = []; const tap0 = M.tapSquare(25, 20); h = M.html();
ok("an empty square tapped with nothing chosen: nothing written, and it says what to do — the same line, as an alert by the grid", tap0 === false && st.writes.length === 0 && M.state().nudge === true &&
  /<div class="gdmp-how nudge" role="alert" tabindex="-1">👆 Tap one of your spaces above, then tap where it goes\.<\/div>/.test(h) && before(h, /gdmp-how nudge/, /data-grid="yard"/) && st.draws > 0);
ok("…the tap handler brings that line into sight (scrolls to it and moves focus there)", /if \(sq\) tapSquare\(sq\.X, sq\.Y\); if \(ui\.nudge\) seeHow\(\);/.test(RAW) && /function seeHow\(\) \{[^\n]*scrollIntoView\(\{ block: "nearest" \}\)[^\n]*focus\(/.test(RAW));
M.act("tray", { t: "space", id: "s-pots" }); h = M.html();
ok("…picking something clears the alert", M.state().nudge === false && !/gdmp-how nudge/.test(h) && !/role="alert"/.test(h));
st.writes = []; M.tapSquare(30, 4);
ok("…and the next square tapped places it (one write)", st.writes.length === 1 && st.writes[0][0] === "garden/spaces/s-pots" && st.writes[0][1].x === 30);
st = fakePage({ can: false }); M.tapSquare(5, 5); h = M.html();
ok("without Mom or Dad: no how-to line and no alert (the map only says who can change it)", !/class="gdmp-how/.test(h) && M.state().nudge === false && st.writes.length === 0);
st = fakePage(); M.state().year = 2025; M.tapSquare(5, 5);
ok("looking back at an earlier year: an empty tap writes nothing and no how-to line shows", !/class="gdmp-how/.test(M.html()) && st.writes.length === 0);
// the bed
st = fakePage(); M.act("open", { sid: "s-bed1" }); h = M.html();
ok("bed: \"Not on the grid yet\" (the carrots), then \"＋ A perennial or tree\", then the how-to line, then the bed's grid", before(h, /Not on the grid yet/, /data-act="addperm"/) && before(h, /data-act="addperm"/, /class="gdmp-how/) && before(h, /class="gdmp-how/, /data-grid="bed"/));
ok("how-to on a bed with plantings to place: \"Tap one of your plantings above, then tap where it goes.\"", HOW(h) === "Tap one of your plantings above, then tap where it goes.", HOW(h));
M.act("tray", { t: "plant", id: "p2" }); h = M.html();
ok("…a planting picked: \"Now tap the square where 🥕 Carrots goes — or drag it.\", its panel above the grid", /^Now tap the square where .*Carrots goes — or drag it\.$/.test(HOW(h)) && before(h, /is picked/, /data-grid="bed"/), HOW(h));
M.act("done"); M.act("sel", { t: "plant", id: "p1" }); h = M.html();
ok("…a planting on the grid tapped: its panel (Wider … Done) and its warning sit above the grid", before(h, /data-act="size"/, /data-grid="bed"/) && before(h, /tomato family/, /data-grid="bed"/));
M.act("done"); M.act("addperm"); h = M.html();
ok("…the ＋ perennial form opens above the grid", before(h, /data-f="pcrop"/, /data-grid="bed"/));
M.act("permno"); st.writes = []; M.tapSquare(2, 5);
ok("…an empty square tapped with nothing chosen: nothing written, the alert by the bed's grid", st.writes.length === 0 && /gdmp-how nudge" role="alert"[^>]*>👆 Tap one of your plantings above/.test(M.html()));
st.data.plantings.p2.cells = { x: 3, y: 0, w: 1, h: 8 }; M.act("done");
ok("…everything on the grid: \"Tap a thing to move it.\"", HOW(M.html()) === "Tap a thing to move it.", HOW(M.html()));
// no spaces yet
st = fakePage(); st.data.spaces = {}; st.data.plantings = {}; st.data.perms = {}; h = M.html();
ok("no spaces yet: the yard says so, word for word, before anything else on the map", h.indexOf("You haven't added any spaces yet. Add your beds, rows and pots under ⚙ My garden ▸ 🧺 Spaces, then come back to place them.") >= 0 && before(h, /haven't added any spaces/, /Add a marker/) && before(h, /haven't added any spaces/, /data-grid="yard"/));
ok("…with a button back to 🧺 Spaces; the marker buttons are still offered and the how-to says to tap one", /data-act="spaces">← Back to 🧺 Spaces<\/button>/.test(h) && /data-drag="tray-mark"/.test(h) && HOW(h) === "Tap a marker above, then tap where it goes." && !/Not on the map yet/.test(h));
M.act("spaces");
ok("…the button hands the page back (to ⚙ My garden, where 🧺 Spaces is) and forgets the map's choices; nothing written", st.back === 1 && st.writes.length === 0 && M.state().view === "yard" && /function seeSpaces\(\) \{[^\n]*"🧺 Spaces"[^\n]*scrollIntoView/.test(RAW));
st = fakePage(); h = M.html();
ok("…with spaces, no such message", !/haven't added any spaces/.test(h) && !/data-act="spaces"/.test(h));
// the grid's height on screen
const css = RAW.slice(RAW.indexOf("const CSS = `"), RAW.indexOf("`;", RAW.indexOf("const CSS = `")));
ok("the grid's frame is capped at CAP = min(44vh, 500px) tall (was 72vh): the tray, the how-to line and the grid share the first screen", /const CAP = "min\(44vh,500px\)";/.test(RAW) && /\.gdmp-scroll\{overflow:auto;max-height:\$\{CAP\};/.test(css) && !/72vh/.test(RAW));
ok("…and at zoom 1 the yard is drawn as wide as fits that height, so all of it shows (40 × 30 ft: width min(100%, CAP × 4/3))", /class="gdmp-box" style="width:min\(100%,calc\(min\(44vh,500px\) \* 1\.333\)\)"/.test(h));
M.act("zoom", { d: "in" });
ok("…＋ zoom still makes it bigger (it then scrolls inside its own frame)", /class="gdmp-box" style="width:min\(150%,calc\(min\(44vh,500px\) \* 2\)\)"/.test(M.html()));
st = fakePage(); M.act("open", { sid: "s-bed1" });
ok("…a 4 × 8 bed: still at most 64 px a square, and no taller than the cap (min(100%, 256px, CAP × 1/2))", /class="gdmp-box" style="width:min\(100%,256px,calc\(min\(44vh,500px\) \* 0\.5\)\)"/.test(M.html()));
// real input (item 6 of the brief): what makes a finger drag on a thing not scroll the page, and a jittery tap still a tap
ok("touch: a draggable thing and a tray chip take the finger (touch-action:none), so a drag that starts on one never scrolls the page", /\.gdmp-it\{[^}]*touch-action:none/.test(css) && /\.gdmp-chip\{[^}]*touch-action:none/.test(css));
ok("…a finger on empty grid may still scroll (the grid and its frame don't block it), and a chip that can't be dragged lets the page scroll", !/\.gdmp-grid[^{]*\{[^}]*touch-action/.test(css) && !/\.gdmp-scroll\{[^}]*touch-action/.test(css) && /\.gdmp-chip:not\(\[data-drag\]\)\{touch-action:auto/.test(css) && /\.gdmp-it\.ro\{[^}]*touch-action:auto/.test(css));
ok("a press that wanders under 6 px before it lifts (a trackpad tap) is still a tap: no drag, and the click that follows picks the thing", /if \(!drag\.moved && Math\.sqrt\(dx \* dx \+ dy \* dy\) < 6\) return;/.test(RAW) && /if \(!g0\.moved\) return;   \/\/ a tap/.test(RAW));
ok("a swallowed click after a drag never eats the next tap: every press clears it", /function onDown\(e\) \{\n  suppress = false;/.test(RAW));


// ── the page: garden.js with the hook, in a sandbox (a stub db that records writes, listens and let-gos; a stub document that
// records <script>s). Made-up family, made-up data; the day is passed in. ──
console.log("\n── the page (garden.js's GARDENMAPPAGE hook) ──");
function boot(o) {
  o = o || {};
  const S = { writes: [], listens: [], offs: [], fns: {}, scripts: [], mom: o.mom !== false, kiosk: !!o.kiosk, dry: !!o.dry, today: o.today || "2026-12-03" };
  const nodes = {}, el = id => ({ id, tagName: "DIV", innerHTML: "", value: "", checked: false, style: {}, focus() {}, appendChild() {}, contains() { return false; } });
  const document = { getElementById: id => nodes[id] || (nodes[id] = el(id)), createElement: t => { const e = el(t); e.tag = t; return e; },
    head: { appendChild: e => { if (e.tag === "script") S.scripts.push(e); } }, activeElement: null };
  const db = { ref(p) { return { set(v) { S.writes.push({ op: "set", path: p, val: JSON.parse(J(v)) }); }, update() { S.writes.push({ op: "update", path: p }); },
    remove() { S.writes.push({ op: "remove", path: p }); }, push() { S.writes.push({ op: "push", path: p }); }, on(ev, fn) { S.listens.push(p); S.fns[p] = fn; },
    off(ev, fn) { S.offs.push(p); if (S.fns[p] === fn) delete S.fns[p]; }, once() {} }; } };
  const LS = {};
  const ctx = { console: { log() {}, warn() {} }, Date, Math, JSON, document, db, _todayStr: () => S.today, _dryRun: () => S.dry, momHere: () => S.mom, _kioskD: () => S.kiosk,
    gwShowToast() {}, giftNowRepaint() {}, HA_LS: { getItem: k => (k in LS ? LS[k] : null), setItem: (k, v) => { LS[k] = String(v); } },
    tab: "moms-plan", mpSubView: "garden", location: { hostname: "localhost" } };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(GSRC, ctx, { filename: "garden.js" });
  S.ctx = ctx; S.T = ctx._gdTest; S.root = el("content");
  S.load = () => { let n = 0; for (let k = 0; k < 5; k++) S.scripts.filter(e => !e.done).forEach(e => { e.done = true; n++; const f = e.src.split("?")[0]; vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), ctx, { filename: f }); if (e.onload) e.onload(); }); return n; };
  S.files = () => S.scripts.map(e => e.src.split("?")[0]);
  S.open = role => { ctx.renderGarden(S.root, "<nav/>", role); return S.root.innerHTML; };
  S.html = () => S.root.innerHTML;
  S.feed = (k, v) => { const f = S.fns["garden/" + k]; if (f) f({ val: () => (v === undefined ? null : JSON.parse(J(v))) }); };
  S.M = () => ctx.HA_GARDEN_MAP;
  return S;
}
const PD = {
  spaces: { "s-bed1aa": { name: "Bed 1", kind: "bed", w: 4, l: 8, x: 2, y: 2, order: 0, ts: T },
    "s-bed2bb": { name: "Bed 2", kind: "bed", w: 4, l: 4, order: 1, ts: T },
    "s-pots01": { name: "Patio pots", kind: "container", sqft: 2, count: 5, order: 2, ts: T } },
  plantings: { p1: { crop: "tomato", year: 2026, season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2026-03-01" }, space: "s-bed1aa", cells: { x: 0, y: 0, w: 2, h: 2 }, ts: T },
    p2: { crop: "carrot", year: 2026, season: "spring", how: "seed", key: "seed-spring", did: { sown: "2026-03-20" }, space: "s-bed1aa", ts: T },
    p3: { crop: "pepper", year: 2025, season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2025-03-01" }, space: "s-bed1aa", cells: { x: 2, y: 2, w: 2, h: 2 }, ts: T } }
};
const PERMS0 = { "pm-aspa01": { crop: "asparagus", space: "s-bed2bb", x: 0, y: 0, planted: "2024" } };
const MARKS0 = { "mk-tree01": { kind: "tree", x: 30, y: 30, ts: T } };
function mapReady(o) {   // the page open on ⚙ My garden with the map open and everything in
  const S = boot(o); S.open(o && o.role); S.load();
  ["place", "picks", "dates", "plantings", "snooze"].forEach(k => S.feed(k, null));
  S.load(); S.T.setData(PD); S.T.reset(); S.ctx.gdnSec("mine"); S.load();
  S.ctx.gdnMapOpen(); S.load(); S.feed("perms", PERMS0); S.feed("marks", MARKS0); S.load();
  S.writes.length = 0; return S;
}
const GOK = new RegExp(GSRC.match(/const GD_OK=(\/.*\/);/)[1].slice(1, -1)), GMOM = GSRC.match(/const GD_MOM=(\/.*\/);/)[1];
ok("GD_OK takes plantings/<pid>/cells, perms/<pm-…> and marks/<mk-…>, and nothing looser", GOK.test("garden/plantings/p1/cells") && GOK.test("garden/perms/pm-ab12cd") && GOK.test("garden/marks/mk-ab12cd")
  && !GOK.test("garden/plantings/p1/cells/x") && !GOK.test("garden/perms/pm-ab12cd/x") && !GOK.test("garden/perms/ab12cd") && !GOK.test("garden/marks/mk-AB12cd") && !GOK.test("garden/perms") && !GOK.test("garden/marks/mk-ab"));
ok("…none of them is Mom-only (Dad keeps the map too): GD_MOM leaves them out", !/perms|marks|cells/.test(GMOM));
{
  const S = boot(); S.open(); S.load(); ["place", "picks", "dates", "plantings", "snooze"].forEach(k => S.feed(k, null)); S.load();
  S.T.setData(PD); S.T.reset();
  ["week", "crops", "seeds", "harvest", "money"].forEach(k => { S.ctx.gdnSec(k); S.load(); });
  S.ctx.gdnSec("mine"); S.load();
  ok("⚙ My garden ▸ 🧺 Spaces: a 🗺 Open the map button under the heading, and a phone line saying it opens on a wider screen", /onclick="gdnMapOpen\(\)">🗺 Open the map/.test(S.html()) && S.html().indexOf("🧺 Spaces") < S.html().indexOf("🗺 Open the map")
    && /gdn-mapnar">The map opens on a wider screen/.test(S.html()) && /\.gdn-mapnar\{display:none\}\n@media \(max-width:699px\)\{\.gdn-mapnar\{display:block\}\}/.test(GSRC));
  ok("…until it is tapped: gardenmap.js is never loaded and garden/perms and garden/marks are never read (every tab opened)", S.files().indexOf("gardenmap.js") < 0 && S.listens.indexOf("garden/perms") < 0 && S.listens.indexOf("garden/marks") < 0, [S.files(), S.listens]);
  S.ctx.gdnMapOpen();
  ok("tapping it: gardenmap.js loads once, perms and marks are listened to once, and the page says it is opening", S.files().filter(f => f === "gardenmap.js").length === 1 && S.listens.filter(p => p === "garden/perms").length === 1 && S.listens.filter(p => p === "garden/marks").length === 1 && /Opening the map/.test(S.html()) && /gdnMapBack\(\)/.test(S.html()));
  S.load(); S.feed("perms", PERMS0);
  ok("…still opening until garden/marks is in too", /Opening the map/.test(S.html()));
  S.feed("marks", MARKS0);
  ok("…then the full-page map, with its own ← Back, the Garden's tabs still above it", /data-gm="root"/.test(S.html()) && /🗺 Garden map/.test(S.html()) && /data-act="back"/.test(S.html()) && /gdn-tabs/.test(S.html()) && S.T.mapOpen() === true);
  ok("…opening it wrote nothing", S.writes.length === 0);
  ok("…the perennial chooser has the extra pack's trees (it waits for that list)", S.files().indexOf("gardenpack_nc_central_extra.js") >= 0 && (S.T.mapPage().crops().some(c => c.id === "apple")));
  S.M().act("back");
  ok("← Back: back on ⚙ My garden, the map closed, perms and marks let go", S.T.mapOpen() === false && S.T.sec() === "mine" && /🗺 Open the map/.test(S.html()) && S.offs.indexOf("garden/perms") >= 0 && S.offs.indexOf("garden/marks") >= 0 && !S.fns["garden/perms"]);
  S.ctx.gdnMapOpen(); S.feed("perms", PERMS0); S.feed("marks", MARKS0);
  ok("opening it again listens again (once more), and loads nothing twice", S.listens.filter(p => p === "garden/perms").length === 2 && S.files().filter(f => f === "gardenmap.js").length === 1 && /data-gm="root"/.test(S.html()));
  S.ctx.gdnSec("week");
  ok("a Garden tab also closes the map and lets go", S.T.mapOpen() === false && S.offs.filter(p => p === "garden/perms").length === 2 && !/data-gm="root"/.test(S.html()));
}
{
  const S = boot(); S.T.setData({ picks: { tomato: { on: true } } });
  S.ctx.gardenNowLines(); S.load(); S.ctx.gardenNowLines();
  ok("the 🔴 NOW line never reads garden/perms or garden/marks and never loads gardenmap.js", S.listens.indexOf("garden/perms") < 0 && S.listens.indexOf("garden/marks") < 0 && S.files().indexOf("gardenmap.js") < 0, [S.listens, S.files()]);
}
{
  const S = mapReady(), Mp = S.M(), w = () => S.writes.splice(0), one = (L, path) => L.length === 1 && L[0].op === "set" && L[0].path === path;
  let L;
  Mp.dropAt("tray-space", "s-bed2bb", 20, 3); L = w();
  ok("place a space: ONE write, its whole record with x, y (gardenspaces.js's check passes it)", one(L, "garden/spaces/s-bed2bb") && L[0].val.x === 20 && L[0].val.y === 3 && L[0].val.name === "Bed 2" && SP.recOk(L[0].val), L);
  Mp.dropAt("space", "s-bed2bb", 24, 9); L = w();
  ok("move it: ONE write", one(L, "garden/spaces/s-bed2bb") && L[0].val.x === 24 && L[0].val.y === 9, L);
  Mp.act("sel", { t: "space", id: "s-bed2bb" }); Mp.act("turn"); L = w();
  ok("turn it: ONE write with turn: true", one(L, "garden/spaces/s-bed2bb") && L[0].val.turn === true, L);
  ok("…the page's own copy follows (x 24, turned)", S.T.data().spaces["s-bed2bb"].x === 24 && S.T.data().spaces["s-bed2bb"].turn === true);
  Mp.act("off"); L = w();
  ok("take it off the map: ONE write, and ↩ Undo on the page puts it back in ONE write", one(L, "garden/spaces/s-bed2bb") && !("x" in L[0].val) && /off the map/.test(S.T.undo().text) && /gdnUndoIt/.test(S.html()));
  S.ctx.gdnUndoIt(); L = w();
  ok("…↩ Undo: one write, x, y and turn back", one(L, "garden/spaces/s-bed2bb") && L[0].val.x === 24 && L[0].val.turn === true, L);
  Mp.act("open", { sid: "s-bed1aa" });
  Mp.dropAt("tray-plant", "p2", 3, 0); L = w();
  ok("place a planting in its bed: ONE field write (cells)", one(L, "garden/plantings/p2/cells") && J(L[0].val) === J({ x: 3, y: 0, w: 1, h: 8 }), L);
  Mp.dropAt("plant", "p1", 0, 4); L = w();
  ok("move it: ONE write", one(L, "garden/plantings/p1/cells") && J(L[0].val) === J({ x: 0, y: 4, w: 2, h: 2 }), L);
  Mp.act("sel", { t: "plant", id: "p1" }); Mp.act("size", { dw: "1", dh: "1" }); L = w();
  ok("resize it: ONE write", one(L, "garden/plantings/p1/cells") && J(L[0].val) === J({ x: 0, y: 4, w: 3, h: 3 }), L);
  Mp.act("off"); L = w();
  ok("take it off the grid: ONE remove, ↩ Undo writes the squares back in one", L.length === 1 && L[0].op === "remove" && L[0].path === "garden/plantings/p1/cells");
  S.ctx.gdnUndoIt(); L = w();
  ok("…↩ Undo: one write", one(L, "garden/plantings/p1/cells") && J(L[0].val) === J({ x: 0, y: 4, w: 3, h: 3 }), L);
  Mp.act("open", { sid: "s-bed2bb" }); Mp.permFormGo({ crop: "blueberry-rabbiteye", planted: "2026", variety: "Premier" }, true); Mp.tapSquare(3, 3); L = w();
  const pmid = L.length ? L[0].path.split("/")[2] : "";
  ok("add a perennial: ONE whole record at garden/perms/pm-… (the page's own id)", L.length === 1 && /^pm-[a-z0-9]{4,24}$/.test(pmid) && L[0].val.crop === "blueberry-rabbiteye" && L[0].val.space === "s-bed2bb" && Mp.permOk(L[0].val, S.T.data()), L);
  Mp.dropAt("perm", pmid, 1, 2); L = w();
  ok("move it: ONE write, the whole record", one(L, "garden/perms/" + pmid) && L[0].val.crop === "blueberry-rabbiteye" && L[0].val.variety === "Premier", L);
  Mp.act("sel", { t: "perm", id: pmid }); Mp.act("off"); L = w();
  ok("remove it (planted this year): ONE remove, ↩ Undo writes it back in one", L.length === 1 && L[0].op === "remove" && L[0].path === "garden/perms/" + pmid);
  S.ctx.gdnUndoIt(); L = w();
  ok("…↩ Undo: one write, the same record", one(L, "garden/perms/" + pmid) && L[0].val.variety === "Premier", L);
  Mp.act("sel", { t: "perm", id: "pm-aspa01" }); Mp.act("off"); L = w();
  ok("remove one planted in an earlier year: ONE write, gone this year (earlier years still show it)", one(L, "garden/perms/pm-aspa01") && L[0].val.gone === "2026" && L[0].val.planted === "2024", L);
  Mp.act("view", { v: "yard" }); Mp.act("addmark", { k: "spigot" }); Mp.tapSquare(10, 10); L = w();
  const mkid = L.length ? L[0].path.split("/")[2] : "";
  ok("add a marker: ONE record at garden/marks/mk-…", L.length === 1 && /^mk-[a-z0-9]{4,24}$/.test(mkid) && L[0].val.kind === "spigot" && Mp.markOk(L[0].val), L);
  Mp.dropAt("mark", mkid, 12, 11); L = w();
  ok("move it: ONE write", one(L, "garden/marks/" + mkid) && L[0].val.x === 12 && L[0].val.y === 11, L);
  Mp.act("sel", { t: "mark", id: mkid }); Mp.act("off"); L = w();
  ok("remove it: ONE remove, ↩ Undo writes it back", L.length === 1 && L[0].op === "remove" && S.T.undo() && S.T.undo().val.kind === "spigot");
  S.ctx.gdnUndoIt(); L = w();
  ok("…↩ Undo: one write", one(L, "garden/marks/" + mkid), L);
  Mp.act("open", { sid: "s-bed1aa" }); Mp.state().year = 2025; S.T.draw();
  ok("looking back at 2025 on the page: read-only line, nothing draggable", /Looking back at 2025/.test(S.html()) && !/data-drag=/.test(S.html()));
  Mp.dropAt("plant", "p3", 0, 0); Mp.act("sel", { t: "plant", id: "p3" }); Mp.act("off"); Mp.act("mv", { dx: "1", dy: "0" });
  ok("…every way of moving writes nothing", w().length === 0);
  ok("…and put() itself refuses squares for an earlier year's planting", S.T.put("garden/plantings/p3/cells", { x: 0, y: 0, w: 1, h: 1 }) === false && w().length === 0);
  ok("put() refuses a bad perennial, a bad marker and squares outside the bed", S.T.put("garden/perms/pm-zz0001", { crop: "tomato", space: "s-bed1aa", planted: "2026" }) === false
    && S.T.put("garden/marks/mk-zz0001", { kind: "moat", x: 1, y: 1, ts: T }) === false && S.T.put("garden/plantings/p2/cells", { x: 3, y: 0, w: 2, h: 8 }) === false && w().length === 0);
}
{
  const S = mapReady({ mom: false, kiosk: true, role: "dad" }), Mp = S.M();
  ok("Dad's own link: the map opens for him too", /data-gm="root"/.test(S.html()) && !/Only Mom or Dad/.test(S.html()));
  Mp.dropAt("space", "s-bed1aa", 5, 5); Mp.act("open", { sid: "s-bed1aa" }); Mp.dropAt("plant", "p1", 1, 1);
  ok("…and his moves write (one each)", S.writes.length === 2 && S.writes[0].path === "garden/spaces/s-bed1aa" && S.writes[1].path === "garden/plantings/p1/cells", S.writes);
}
{
  const S = boot({ mom: false, kiosk: false }); S.open();
  S.ctx.gdnMapOpen(); S.load();
  ok("a kid's device: the page is locked, the button does nothing, nothing is read or loaded", /Mom and Dad only/.test(S.html()) && S.listens.length === 0 && S.files().length === 0 && S.T.mapOpen() === false, [S.listens, S.files()]);
  ok("…and put() refuses every map path", S.T.put("garden/plantings/p1/cells", { x: 0, y: 0, w: 1, h: 1 }) === false && S.T.put("garden/marks/mk-ab12cd", { kind: "tree", x: 1, y: 1, ts: T }) === false && S.T.put("garden/perms/pm-ab12cd", null) === false && S.writes.length === 0);
}
{
  const S = mapReady(); S.mom = false;   // Mom mode goes off with the map open
  const Mp = S.M(); Mp.dropAt("space", "s-bed1aa", 5, 5); Mp.act("open", { sid: "s-bed1aa" }); Mp.dropAt("plant", "p1", 1, 1);
  S.T.draw();
  ok("once Mom mode is off with the map open: nothing writes, and the page says Mom and Dad only", S.writes.length === 0 && /Mom and Dad only/.test(S.html()) && !/data-drag=/.test(S.html()));
}
{
  const S = mapReady({ dry: true }), Mp = S.M();
  Mp.dropAt("space", "s-bed1aa", 9, 9); Mp.act("open", { sid: "s-bed1aa" }); Mp.dropAt("tray-plant", "p2", 3, 0);
  Mp.permFormGo({ crop: "asparagus", planted: "2026" }, false); Mp.act("view", { v: "yard" }); Mp.act("addmark", { k: "tree" }); Mp.tapSquare(40, 40);
  ok("dry run: the map follows along on screen, the database gets nothing", S.writes.length === 0 && S.T.data().spaces["s-bed1aa"].x === 9 && J(S.T.data().plantings.p2.cells) === J({ x: 3, y: 0, w: 1, h: 8 })
    && Object.keys(S.T.data().perms).length === 2 && Object.keys(S.T.data().marks).length === 2);
}
{
  const S = mapReady(), Mp = S.M(), real = Mp.busy;
  const before = S.html(); Mp.busy = () => true;   // a finger is down on the map
  S.feed("plantings", Object.assign({}, PD.plantings, { p9: { crop: "okra", year: 2026, season: "spring", how: "seed", key: "seed-spring", space: "s-bed1aa", ts: T } }));
  ok("mid-drag: news from the database doesn't redraw the page under her finger", S.html() === before && !!S.T.data().plantings.p9);
  Mp.busy = real; S.feed("marks", MARKS0);
  ok("…once the finger is up, the next news redraws it with what arrived", S.html() !== before && /data-gm="root"/.test(S.html()));
  ok("garden.js's busy() asks the map while it is open", /function busy\(\)\{if\(mapBusy\(\)\)return true;/.test(GSRC) && /function mapBusy\(\)\{try\{const M=MAP\(\);return !!\(mapOpen&&M&&M\.busy\(\)\)/.test(GSRC));
}

console.log("\n── the file ──");
ok("one marked block: GARDENMAP_START … GARDENMAP_END", RAW.split("// GARDENMAP_START").length === 2 && RAW.trim().endsWith("// GARDENMAP_END") && RAW.startsWith("// GARDENMAP_START"));
ok("pure: no clock, random, database, network, storage or timers", !/Date\.now|new Date|Math\.random|\bdb\.|firebase|fetch\(|XMLHttpRequest|localStorage|sessionStorage|HA_LS|setTimeout|setInterval|requestAnimationFrame/.test(RAW));
ok("registers window.HA_GARDEN_MAP and nothing else on window", (RAW.match(/window\.([A-Za-z_$][\w$]*)\s*=(?!=)/g) || []).join() === "window.HA_GARDEN_MAP =" && !/Object\.assign\(window/.test(RAW));
ok("its own names: classes gdmp-, no Garden page (gdn) names", !/\bgdn[A-Z]|(?<![A-Za-z0-9_])gdn-/.test(RAW) && (RAW.match(/\.([a-z][a-z0-9]*-[a-z0-9-]+)\{/g) || []).every(c => c.startsWith(".gdmp-")));
ok("no onclick in its HTML (taps are listened for on the page's root)", !/onclick=|onchange=|oninput=/.test(RAW));
ok("nothing shaped around one family or place in the map file (no family name, town or ZIP)", !/Howe|Adrienne|Lincoln|Ellis|Lucy|Julian|28159|Salisbury|Spencer|Rowan|Cabarrus/.test(RAW));
ok("only garden.js loads it (FILES.map, GARDENMAPPAGE block); index.html and sw.js don't name it", /map:\{f:"gardenmap\.js",ok:\(\)=>!!window\.HA_GARDEN_MAP\}/.test(GSRC) && GSRC.split("GARDENMAPPAGE_START").length === 2 && GSRC.split("GARDENMAPPAGE_END").length === 2
  && !/gardenmap\.js/.test(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")) && !/gardenmap\.js/.test(fs.readFileSync(path.join(__dirname, "sw.js"), "utf8")));
ok("size: under 70 KB", RAW.length < 70 * 1024, RAW.length);

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
