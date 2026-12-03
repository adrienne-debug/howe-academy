// 🌱 GARDENMAPPHOTO — the checker for 🗺 Garden map ▸ 🖼 Start from a picture (gardenmapphoto.js). Her words 2026-12-03: "Would
// it also be possible to upload a picture of GIS and AI maps out the yard for the people? And maybe even if they have the aerial
// view and you can see some of the gardens, it would go ahead and map the gardens." — her "go" to the two pieces.
// Everything here is made up: made-up pictures (a few bytes of base64), made-up sizes and feet, no family's anything.
//   · geometry: two-point scale both ways round, the quarter-turns there and back, pixels ⇄ feet, a shifted corner;
//   · the saved record garden/mapbg and its check; the kept picture's check; keep is OFF until she ticks it;
//   · the page: Mom or Dad, a kid's device nothing, a dry run writes nothing, one record per write, Remove has ↩ Undo;
//   · purity: no map or GIS server, no storage, nothing on window but HA_GARDEN_MAPPHOTO, one marked block.
//   run: node test_garden_map_photo.js
"use strict";
const fs = require("fs"), path = require("path");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const FILE = path.join(__dirname, "gardenmapphoto.js");
const RAW = fs.readFileSync(FILE, "utf8");
const G = require(FILE);
const SP = require(path.join(__dirname, "gardenspaces.js"));
const J = x => JSON.stringify(x);
const TS = 1767000000000;   // a made-up ts
const near = (a, b, e) => Math.abs(a - b) <= (e || 1e-6);
const PIC = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP" + "A".repeat(40) + "==";   // a made-up picture

console.log("\n── geometry ──");
ok("40 ft between two taps 200 px apart → 0.2 ft per pixel", G.scaleFrom({ x: 100, y: 100 }, { x: 300, y: 100 }, 40) === 0.2);
ok("…the same taps the other way round give the same scale", G.scaleFrom({ x: 300, y: 100 }, { x: 100, y: 100 }, 40) === 0.2);
ok("…a slanted pair (3-4-5: 500 px) with 50 ft → 0.1", G.scaleFrom({ x: 0, y: 0 }, { x: 300, y: 400 }, 50) === 0.1);
ok("…typed feet as text (\"32.5\") count", G.scaleFrom({ x: 0, y: 0 }, { x: 130, y: 0 }, "32.5") === 0.25);
ok("…6 significant digits, never a long tail", G.scaleFrom({ x: 0, y: 0 }, { x: 300, y: 0 }, 100) === 0.333333);
[["taps too close (under 10 px)", [{ x: 0, y: 0 }, { x: 5, y: 5 }, 10]], ["no feet", [{ x: 0, y: 0 }, { x: 100, y: 0 }, ""]], ["zero feet", [{ x: 0, y: 0 }, { x: 100, y: 0 }, 0]],
 ["negative feet", [{ x: 0, y: 0 }, { x: 100, y: 0 }, -4]], ["words", [{ x: 0, y: 0 }, { x: 100, y: 0 }, "forty"]], ["over 2000 ft", [{ x: 0, y: 0 }, { x: 100, y: 0 }, 2500]],
 ["a scale past 50 ft a pixel", [{ x: 0, y: 0 }, { x: 10, y: 0 }, 1000]], ["one tap missing", [{ x: 0, y: 0 }, null, 10]]].forEach(([n, a]) => ok("no scale from " + n, G.scaleFrom(a[0], a[1], a[2]) === 0));

const w = 400, h = 300;
ok("an unturned picture keeps its size; a quarter-turn swaps it", J(G.turnedSize(w, h, 0)) === J({ w: 400, h: 300 }) && J(G.turnedSize(w, h, 1)) === J({ w: 300, h: 400 }) && J(G.turnedSize(w, h, 2)) === J({ w: 400, h: 300 }));
ok("a quarter-turn clockwise: the top-left corner goes to the top-right", J(G.turnPt({ x: 0, y: 0 }, w, h, 1)) === J({ x: 300, y: 0 }));
ok("…the top-right corner goes to the bottom-right", J(G.turnPt({ x: 400, y: 0 }, w, h, 1)) === J({ x: 300, y: 400 }));
ok("half a turn: top-left to bottom-right", J(G.turnPt({ x: 0, y: 0 }, w, h, 2)) === J({ x: 400, y: 300 }));
ok("three quarters: top-left to bottom-left", J(G.turnPt({ x: 0, y: 0 }, w, h, 3)) === J({ x: 0, y: 400 }));
let back = true, inside = true;
for (const t of [0, 1, 2, 3]) for (let x = 0; x <= w; x += 50) for (let y = 0; y <= h; y += 50) {
  const q = G.turnPt({ x, y }, w, h, t), S = G.turnedSize(w, h, t), r = G.unturnPt(q, w, h, t);
  if (!near(r.x, x) || !near(r.y, y)) back = false;
  if (q.x < 0 || q.y < 0 || q.x > S.w || q.y > S.h) inside = false;
}
ok("every point turned 0–3 quarters and turned back lands where it started", back);
ok("…and a turned point stays on the turned picture", inside);
const A = { x: 50, y: 60 }, B = { x: 250, y: 210 };
ok("the scale is the same however the picture is turned (a distance doesn't change)", [1, 2, 3].every(t => G.scaleFrom(G.turnPt(A, w, h, t), G.turnPt(B, w, h, t), 25) === G.scaleFrom(A, B, 25)));
const bg = { ftPerPx: 0.2, x0: 0, y0: 0, w: 400, h: 300, ts: TS };
ok("pixels → feet: 100 px east and 50 px south of the corner is 20 × 10 ft", J(G.pxToFt(bg, { x: 100, y: 50 })) === J({ x: 20, y: 10 }));
ok("feet → pixels and back", J(G.ftToPx(bg, G.pxToFt(bg, { x: 123, y: 77 }))) === J({ x: 123, y: 77 }));
const sh = Object.assign({}, bg, { x0: 50, y0: 25 });
ok("a shifted corner: the corner itself is 0, 0 ft", J(G.pxToFt(sh, { x: 50, y: 25 })) === J({ x: 0, y: 0 }));
ok("…a point west or north of the corner is below zero feet", G.pxToFt(sh, { x: 0, y: 0 }).x < 0 && G.pxToFt(sh, { x: 0, y: 0 }).y < 0);
ok("a rectangle on the picture → whole feet on the yard (60 × 30 px at 0.2 → 12 × 6 ft at 10, 5)", J(G.rectFeet(sh, { x: 100, y: 50, w: 60, h: 30 })).indexOf('"x":10,"y":5,"w":12,"l":6') === 1);
ok("…a sliver still gets at least 1 × 1 ft", G.rectFeet(bg, { x: 0, y: 0, w: 1, h: 1 }).w === 1 && G.rectFeet(bg, { x: 0, y: 0, w: 1, h: 1 }).l === 1);
const fr = G.feetRect(sh, { x: 10, y: 5, w: 12, l: 6 });
ok("feet → a rectangle on the picture (the way the map's dashed outlines are drawn)", near(fr.x, 100) && near(fr.y, 50) && near(fr.w, 60) && near(fr.h, 30));
ok("how much yard the picture covers east and south of the corner", J(G.extentFt(sh)) === J({ w: 70, h: 55 }));
ok("…a turned picture's sides swap", J(G.extentFt(Object.assign({}, bg, { turn: 1 }))) === J({ w: 60, h: 80 }));
const u = G.underlay(sh, 100, 80);
ok("under a 100 × 80 ft yard grid the picture starts 10 ft west and 5 ft north of it and is 80 × 60 ft", J(u) === J({ left: -10, top: -6.25, width: 80, height: 75 }));
ok("the picture is shrunk to a long side of 1536 px at most", J(G.fitSize(3072, 1000)) === J({ w: 1536, h: 500 }));
ok("…and to about 1.15 million pixels at most", (s => s.w * s.h <= 1150000 + 2000 && s.w <= 1536)(G.fitSize(1500, 1400)));
ok("…a small picture keeps its size", J(G.fitSize(800, 600)) === J({ w: 800, h: 600 }));

console.log("\n── the saved record garden/mapbg and the kept picture ──");
const good = { ftPerPx: 0.2, x0: 0, y0: 0, w: 400, h: 300, ts: TS };
ok("the smallest record is good: scale, corner, picture size, ts", G.bgOk(good));
ok("…with a quarter-turn and a kept picture", G.bgOk(Object.assign({}, good, { turn: 1, photo: "mp-abc123", x0: 300, y0: 400 })));
[["no ts", { ts: undefined }], ["a ts of 0", { ts: 0 }], ["an unknown field", { note: "hi" }], ["a null field", { turn: null }], ["turn 0", { turn: 0 }], ["turn 4", { turn: 4 }],
 ["turn as text", { turn: "1" }], ["half a pixel", { x0: 1.5 }], ["a corner off the picture", { x0: 401 }], ["…below zero", { y0: -1 }],
 ["a corner that only fits once turned", { x0: 350, y0: 0, w: 300, h: 400 }], ["a picture of 10 px", { w: 10 }], ["a picture of 5000 px", { h: 5000 }],
 ["no scale", { ftPerPx: 0 }], ["a scale of 60 ft a pixel", { ftPerPx: 60 }], ["a scale as text", { ftPerPx: "0.2" }], ["NaN", { ftPerPx: NaN }],
 ["a picture id with capitals", { photo: "mp-ABCD" }], ["a receipt's picture id", { photo: "r-abcd1234" }], ["a path in the id", { photo: "mp-ab/cd" }]].forEach(([n, o]) => {
  const r = Object.assign({}, good, o); Object.keys(r).forEach(k => { if (r[k] === undefined) delete r[k]; });
  ok("refused record: " + n, !G.bgOk(r));
});
ok("refused: an array, a string, null", !G.bgOk([]) && !G.bgOk("x") && !G.bgOk(null));
ok("the record built from the screen has only the fields it needs (no turn, no photo when not kept)", J(G.bgRec({ f: 0.2, x0: 0, y0: 0, w: 400, h: 300, turn: 0, photo: "", ts: TS })) === J(good));
ok("a kept picture: one data URL in a list", G.photoOk("mp-abc123", [PIC]) && G.photoOk("mp-abc123", null));
[["two pictures", ["mp-abc123", [PIC, PIC]]], ["a PDF", ["mp-abc123", ["data:application/pdf;base64,AAAA"]]], ["a web address", ["mp-abc123", ["https://example.com/a.jpg"]]],
 ["too big", ["mp-abc123", ["data:image/jpeg;base64," + "A".repeat(600001)]]], ["a bad id", ["r-abc123", [PIC]]], ["an empty list", ["mp-abc123", []]]].forEach(([n, a]) => ok("refused picture: " + n, !G.photoOk(a[0], a[1])));
ok("the write check: only garden/mapbg, only Mom or Dad", G.putOk(["garden", "mapbg"], good, { can: true }) && !G.putOk(["garden", "mapbg"], good, { can: false }) && !G.putOk(["garden", "mapbg", "x0"], 5, { can: true }) && !G.putOk(["garden", "marks"], good, { can: true }));
ok("…removing it only when there is one", G.putOk(["garden", "mapbg"], null, { can: true, mapbg: good }) && !G.putOk(["garden", "mapbg"], null, { can: true, mapbg: null }));

console.log("\n── the page: Mom or Dad, a kid, a dry run, one record per write ──");
function mkPage(o) {
  o = o || {};
  const db = { "garden/mapbg": o.bg || null }, photos = Object.assign({}, o.photos || {}), writes = [], pw = [];
  let n = 0;
  const pg = {
    can: () => o.can !== false, dry: () => !!o.dry, root: () => null,
    data: () => ({ spaces: o.spaces || {}, marks: o.marks || {}, mapbg: db["garden/mapbg"] }),
    write: (p, v) => { if (!G.putOk(p.split("/"), v, { can: pg.can(), mapbg: db[p] }) && !o.loose) return false; writes.push([p, v]); if (v === null) delete db[p]; else db[p] = v; return true; },
    putPhoto: (id, urls) => { if (!G.photoOk(id, urls)) return false; pw.push([id, urls]); if (urls === null) delete photos[id]; else photos[id] = urls; return true; },
    readPhoto: id => Promise.resolve(photos[id] || null),
    id: p => p + "t" + (++n) + "abcd", now: () => TS, redraw: () => {}, back: () => { pg.backed = true; }
  };
  return { pg, db, photos, writes, pw };
}
function withPic(o) { G._test.set(Object.assign({ pic: { url: PIC, turned: PIC, w: 400, h: 300, turn: 0, id: "" }, step: "scale", pts: [], feet: "", f: 0, x0: 0, y0: 0 }, o || {})); }
G.reset();
let K = mkPage(); G.bind(K.pg);
ok("open: no saved picture → step ① Picture, with the chooser and the limits once", G.open() && G._test.ui().step === "pick" && /Choose a picture/.test(G.html()) && G.html().split("Good to know").length === 2);
ok("…the limits in plain words: old pictures, trees hide, small beds, not a survey", /can be old/.test(G.LIMITS) && /trees hide/.test(G.LIMITS) && /small beds may be missed/.test(G.LIMITS) && /not a survey/.test(G.LIMITS));
ok("…only a picture she chooses: an image chooser, a PDF gets the screenshot hint", /accept="image\/\*"/.test(G.html()) && /A PDF\? Take a screenshot/.test(G.html()));
withPic();
ok("② Scale: the picture with the tap-two-ends words, the feet box, Turn and North", (h => /Tap both ends/.test(h) && /data-phf="feet"/.test(h) && /Turn a quarter/.test(h) && /North is at the top/.test(h))(G.html()));
G.tapAt({ x: 100, y: 100 }); G.tapAt({ x: 300, y: 100 });
ok("two taps set A and B (whole pixels)", J(G._test.ui().pts) === J([{ x: 100, y: 100 }, { x: 300, y: 100 }]));
ok("Set the scale with no feet → a plain message, no scale", !G.setScale() && /Type how many feet/.test(G._test.ui().msg));
G._test.set({ feet: "40" });
ok("…with 40 ft → 0.2 ft a pixel, on to ③ Line up", G.setScale() && G._test.ui().f === 0.2 && G._test.ui().step === "line");
ok("a third tap would start the two points over (scale step)", (() => { G._test.set({ step: "scale" }); G.tapAt({ x: 5, y: 5 }); const r = G._test.ui().pts.length === 1; G._test.set({ step: "line", pts: [{ x: 100, y: 100 }, { x: 300, y: 100 }] }); return r; })());
ok("③ Line up: the corner ✚, the arrows, the size worked out from the two points", (h => /data-phh="corner"/.test(h) && /1 foot west/.test(h) && /worked out from your two points/.test(h))(G.html()));
ok("…Keep this picture is NOT ticked to start with", /data-phf="keep">/.test(G.html()) && !/data-phf="keep" checked/.test(G.html()) && G._test.ui().keep === false);
G.tapAt({ x: 50, y: 25 });
ok("a tap on the picture moves the yard's corner there", G._test.ui().x0 === 50 && G._test.ui().y0 === 25);
G.nudge(1, 0); G.nudge(0, -1);
ok("the arrows move it one foot (5 px at 0.2 ft a pixel)", G._test.ui().x0 === 55 && G._test.ui().y0 === 20);
G.dragTo("corner", { x: 999, y: -7 });
ok("a drag can't take the corner off the picture", G._test.ui().x0 === 400 && G._test.ui().y0 === 0);
G.dragTo("corner", { x: 50.4, y: 25.6 });
ok("…and a drag lands on whole pixels", G._test.ui().x0 === 50 && G._test.ui().y0 === 26);
ok("Save, not kept: ONE write — the small record, no picture anywhere", G.saveBg() && K.writes.length === 1 && K.pw.length === 0 && K.writes[0][0] === "garden/mapbg" && J(K.writes[0][1]) === J({ ftPerPx: 0.2, x0: 50, y0: 26, w: 400, h: 300, ts: TS }));
ok("…and says the picture wasn't kept", /wasn't kept/.test(G._test.ui().ok) && G._test.ui().step === "done");
ok("④ Done: Change the scale, Line up again, Remove", (h => /Change the scale/.test(h) && /Line up again/.test(h) && /Remove the picture/.test(h))(G.html()));

G.reset(); K = mkPage(); G.bind(K.pg); G.open(); withPic({ step: "line", f: 0.2, x0: 0, y0: 0, keep: true });
ok("Save, kept: the picture once (its own node, mp-…), then the record pointing at it", G.saveBg() && K.pw.length === 1 && /^mp-[a-z0-9]+$/.test(K.pw[0][0]) && J(K.pw[0][1]) === J([PIC]) &&
  K.writes.length === 1 && K.writes[0][1].photo === K.pw[0][0]);
const kept = K.pw[0][0];
ok("…saving again with the same picture doesn't write the picture twice", (G._test.set({ step: "line", x0: 10 }), G.saveBg()) && K.pw.length === 1 && K.writes.length === 2 && K.writes[1][1].photo === kept);
ok("…un-ticking Keep and saving lets the kept picture go (record first, then the picture: one record each)", (G._test.set({ step: "line", keep: false }), G.saveBg()) && K.writes.length === 3 && !("photo" in K.writes[2][1]) && J(K.pw[1]) === J([kept, null]));

G.reset(); K = mkPage(); G.bind(K.pg); G.open(); withPic({ step: "line", f: 0.2, keep: true }); G.saveBg();
const rec0 = K.db["garden/mapbg"], pid = rec0.photo;
ok("🗑 Remove the picture: the record goes, then the kept picture — two writes, one record each", G.removeBg() && K.db["garden/mapbg"] === undefined && !K.photos[pid] && K.writes[K.writes.length - 1][1] === null && J(K.pw[K.pw.length - 1]) === J([pid, null]));
ok("…the screen says so, with ↩ Undo", /Undo/.test(G.html()) && G._test.ui().step === "pick");
ok("↩ Undo writes both back: the picture first, then the same record", G.undoIt() && J(K.db["garden/mapbg"]) === J(rec0) && J(K.photos[pid]) === J([PIC]));

G.reset(); K = mkPage({ dry: true }); G.bind(K.pg); G.open(); withPic({ step: "line", f: 0.2, keep: true });
ok("dry run: Save writes nothing (no record, no picture) and says so", !G.saveBg() && K.writes.length === 0 && K.pw.length === 0 && /dry run/.test(G._test.ui().msg) && /dry run/.test(G.html()));
G.reset(); K = mkPage({ dry: true, bg: good }); G.bind(K.pg); G.open();
ok("dry run: Remove writes nothing", !G.removeBg() && K.writes.length === 0);

G.reset(); K = mkPage({ can: false, bg: Object.assign({}, good, { photo: "mp-abc123" }), photos: { "mp-abc123": [PIC] } });
let reads = 0; K.pg.readPhoto = () => { reads++; return Promise.resolve([PIC]); };
G.bind(K.pg);
ok("a kid's device: nothing opens, nothing is drawn, the kept picture is never read", !G.open() && G.html() === "" && reads === 0 && G.underlayHTML(100, 100) === "");
withPic({ step: "line", f: 0.2 });
ok("…and no write goes out even if asked", !G.saveBg() && !G.removeBg() && !G.setScale() && K.writes.length === 0 && K.pw.length === 0);
G.reset(); K = mkPage({ can: true }); G.bind(K.pg); G.open(); withPic({ step: "line", f: 0.2 });
ok("Dad (can() on his own link) saves the same way", G.saveBg() && K.writes.length === 1);

(async () => {
  G.reset(); K = mkPage({ bg: Object.assign({}, good, { photo: "mp-abc123", x0: 40, y0: 30 }), photos: { "mp-abc123": [PIC] } }); G.bind(K.pg);
  G.open(); await new Promise(r => setTimeout(r, 5));
  ok("opening with a kept picture reads it once and goes to ④ Done with the saved scale and corner", G._test.ui().step === "done" && G._test.ui().pic && G._test.ui().pic.id === "mp-abc123" && G._test.ui().x0 === 40 && G._test.ui().f === 0.2);
  const U = G.underlayHTML(100, 80);
  ok("the picture under a 100 × 80 ft yard grid: 8 ft west, 6 ft north, 80 × 60 ft", /class="gph-under"/.test(U) && /left:-8%;top:-7.5%;width:80%;height:75%/.test(U));
  ok("the yard grows to show the picture east and south of the corner", J(G.yardMin()) === J({ w: 72, h: 54 }));

  console.log("\n── purity and names ──");
  ok("one marked block, nothing outside it", RAW.trim().startsWith("// GARDENMAPPHOTO_START") && RAW.trim().endsWith("// GARDENMAPPHOTO_END") && RAW.split("GARDENMAPPHOTO_START").length === 2);
  ok("no map, tile or GIS server anywhere (she brings the picture)", !/arcgis|tile\.|tiles\/|maps\.google|mapbox|openstreetmap|geocod|\/MapServer|wms|bing\.com/i.test(RAW));
  ok("no storage, no timers, no database of its own", !/localStorage|sessionStorage|indexedDB|setTimeout|setInterval|firebase|db\.ref/.test(RAW));
  ok("nothing on window but HA_GARDEN_MAPPHOTO", (RAW.match(/window\.[A-Za-z_]+\s*=/g) || []).join() === "window.HA_GARDEN_MAPPHOTO =");
  ok("its classes all start gph- (garden.js keeps gdn, the map gdmp)", (RAW.match(/\.gph[-a-z]*|\.gdn-|\.gdmp-/g) || []).every(c => /^\.gph(-|$)/.test(c)));
  ok("no 🔀 anywhere", RAW.indexOf("🔀") < 0);
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
