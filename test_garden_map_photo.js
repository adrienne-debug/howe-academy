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
const MAP = require(path.join(__dirname, "gardenmap.js"));         // read only: its marker check
const SEED = require(path.join(__dirname, "gardenseedphoto.js")); // read only: the model its reader uses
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
ok("…with the yard's corner west and north of the picture's edge (the picture starts inside the yard)", G.bgOk(Object.assign({}, good, { x0: -150, y0: -30 })));
ok("…with a quarter-turn and a kept picture", G.bgOk(Object.assign({}, good, { turn: 1, photo: "mp-abc123", x0: 300, y0: 400 })));
[["no ts", { ts: undefined }], ["a ts of 0", { ts: 0 }], ["an unknown field", { note: "hi" }], ["a null field", { turn: null }], ["turn 0", { turn: 0 }], ["turn 4", { turn: 4 }],
 ["turn as text", { turn: "1" }], ["half a pixel", { x0: 1.5 }], ["a corner east of the picture", { x0: 401 }], ["…more than 4096 px west of it", { x0: -4097 }],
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
    write: (p, v) => {
      const a = p.split("/"), sp = o.spaces || (o.spaces = {}), mk = o.marks || (o.marks = {});
      const good = a[1] === "mapbg" ? G.putOk(a, v, { can: pg.can(), mapbg: db[p] }) : a[1] === "spaces" ? SP.putOk(a, v, { can: pg.can() }) && (v !== null || !!sp[a[2]])
        : a[1] === "marks" ? MAP.putOk(a, v, { can: pg.can(), marks: mk }) : false;
      if (!good) return false; writes.push([p, v]);
      if (a[1] === "spaces") { if (v === null) delete sp[a[2]]; else sp[a[2]] = v; } else if (a[1] === "marks") { if (v === null) delete mk[a[2]]; else mk[a[2]] = v; }
      else if (v === null) delete db[p]; else db[p] = v;
      return true;
    },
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
ok("…a picture or a PDF she chooses: the chooser takes both (GARDENMAPPDF), no screenshot hint any more", /accept="image\/\*,application\/pdf,\.pdf"/.test(G.html()) && /Choose a picture or PDF/.test(G.html()) && /saved as a PDF works too/.test(G.html()) && !/Take a screenshot/.test(G.html()));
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
G.pan({ x: 50, y: 26 }, { x: -200, y: -60.4 });
ok("dragging the picture shifts the grid with it, past the picture's edge if need be", G._test.ui().x0 === -150 && G._test.ui().y0 === -34 && /corner is about 30 ft west and about 7 ft north of the picture/.test(G.html()));
G.nudge(-1, 0);
ok("…the arrows go on past the edge too", G._test.ui().x0 === -155);
G.dragTo("corner", { x: 50.4, y: 25.6 });
ok("…and a drag lands on whole pixels", G._test.ui().x0 === 50 && G._test.ui().y0 === 26);
ok("Save, not kept: ONE write — the small record, no picture anywhere", G.saveBg() && K.writes.length === 1 && K.pw.length === 0 && K.writes[0][0] === "garden/mapbg" && J(K.writes[0][1]) === J({ ftPerPx: 0.2, x0: 50, y0: 26, w: 400, h: 300, ts: TS }));
ok("…and says the picture wasn't kept, then goes on to ④ Find things", /wasn't kept/.test(G._test.ui().ok) && G._test.ui().step === "find");
ok("④ Find things: back to ② Scale or ③ Line up, and 🗑 Remove", (h => /data-s="scale"/.test(h) && /data-s="line"/.test(h) && /Remove the picture/.test(h))(G.html()));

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
ok("dry run: Save writes nothing (no record, no picture) and says so plainly (not as an error)", !G.saveBg() && K.writes.length === 0 && K.pw.length === 0 && /dry run/.test(G._test.ui().ok) && !G._test.ui().msg && /dry run/.test(G.html()));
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
  ok("opening with a kept picture reads it once and goes to ④ Find things with the saved scale and corner", G._test.ui().step === "find" && G._test.ui().pic && G._test.ui().pic.id === "mp-abc123" && G._test.ui().x0 === 40 && G._test.ui().f === 0.2);
  const U = G.underlayHTML(100, 80);
  ok("the picture under a 100 × 80 ft yard grid: 8 ft west, 6 ft north, 80 × 60 ft", /class="gph-under"/.test(U) && /left:-8%;top:-7.5%;width:80%;height:75%/.test(U));
  ok("the yard grows to show the picture east and south of the corner", J(G.yardMin()) === J({ w: 72, h: 54 }));

  console.log("\n── ✨ Find things: the reader (a fake one — never the real service) ──");
  const P = G.findPrompt(300, 400);
  ok("the prompt gives the picture's size in pixels and asks for upright rectangles in them", /300 pixels wide and 400 pixels tall/.test(P) && /"x":left edge in pixels/.test(P));
  ok("…names the seven kinds", ["house", "shed", "driveway", "tree", "garden bed", "row plot", "lawn"].every(k => P.indexOf('"' + k + '"') >= 0));
  ok("…and says never invent a bed: list only what it can see, an empty list is fine", /Never invent a garden bed/.test(P) && /actually SEE/.test(P) && /empty list is a fine answer/.test(P) && /Never guess/.test(P));
  const RB = G.requestBody(PIC, 300, 400);
  ok("the request: ONE message with the picture and the prompt — nothing else", RB.messages.length === 1 && RB.messages[0].content.length === 2 && RB.messages[0].content[0].type === "image" &&
    RB.messages[0].content[0].source.media_type === "image/jpeg" && RB.messages[0].content[0].source.data === PIC.split(",")[1] && RB.messages[0].content[1].text === P && J(Object.keys(RB)) === J(["model", "max_tokens", "messages"]));
  ok("…the same model as the seed packet reader", RB.model === SEED.requestBody("packet", [{ url: PIC }]).model);
  let calls = [];
  const fakeFetch = answer => (url, init) => { calls.push({ url, init }); return Promise.resolve({ ok: true, json: () => Promise.resolve({ content: [{ type: "text", text: typeof answer === "string" ? answer : J(answer) }] }), text: () => Promise.resolve("") }); };
  const ANSWER = { things: [
    { kind: "garden bed", x: 100, y: 50, w: 40, h: 20, sure: "high" }, { kind: "Row plot", x: 200, y: 60, w: 60, h: 100, sure: "medium" }, { kind: "tree", x: 10, y: 300, w: 50, h: 50, sure: "low" },
    { kind: "shed", x: 250, y: 300, w: 30, h: 25, sure: "high" }, { kind: "driveway", x: 0, y: 380, w: 90, h: 20, sure: "high" }, { kind: "pool", x: 1, y: 1, w: 9, h: 9 },
    { kind: "house", x: 280, y: 0, w: 100, h: 50, sure: "maybe" }, { kind: "tree", x: "5", y: 1, w: 1, h: 1 }, { kind: "lawn", x: 0, y: 0, w: 0, h: 50 } ] };
  const R1 = await G.read(PIC, 300, 400, "test-key-made-up", fakeFetch("Here you go: " + J(ANSWER) + " done"));
  ok("read: one request to Claude's messages address with the family's key in the header", calls.length === 1 && calls[0].url === "https://api.anthropic.com/v1/messages" && calls[0].init.headers["x-api-key"] === "test-key-made-up");
  ok("…its body is exactly the picture and the prompt", calls[0].init.body === J(G.requestBody(PIC, 300, 400)));
  ok("…an unknown kind (pool), a size of 0 and a number as text are dropped; the rest kept in order", J(R1.sugs.map(g => g.k)) === J(["bed", "rows", "tree", "shed", "driveway", "house"]));
  ok("…a rectangle running off the picture is cut at its edge (house: 280 + 100 → 20 wide)", R1.sugs[5].x === 280 && R1.sugs[5].w === 20);
  ok("…\"maybe\" is not a sureness it may give: it becomes \"not sure\"", R1.sugs[5].sure === "low");
  ok("…the message: found N, nothing goes on the map until Accept", /Found 6 things/.test(R1.msg) && /until you tap Accept/.test(R1.msg));
  calls = [];
  const R0 = await G.read(PIC, 300, 400, "", fakeFetch(ANSWER));
  ok("no family key: no request at all, and a plain way on", calls.length === 0 && R0.sugs.length === 0 && /needs the family Claude key/.test(R0.msg) && /by hand/.test(R0.msg));
  const RE = await G.read(PIC, 300, 400, "k", fakeFetch({ things: [] }));
  ok("an empty answer is fine and says so plainly", RE.sugs.length === 0 && /didn't find anything it could clearly see/.test(RE.msg));
  let threw = ""; try { await G.read(PIC, 300, 400, "k", fakeFetch("no json here")); } catch (e) { threw = e.message; }
  ok("an unreadable answer is an error she sees, never a guess", /didn't send back anything readable/.test(threw));
  ok("at most 40 suggestions", G.loadAnswer({ things: Array.from({ length: 60 }, (_, i) => ({ kind: "tree", x: i, y: i, w: 5, h: 5 })) }, 300, 400).length === 40);

  console.log("\n── ✨ the screen: suggestions, Accept / Fix / Dismiss ──");
  const bgF = { ftPerPx: 0.2, x0: 0, y0: 0, w: 300, h: 400, ts: TS };   // made up: 1 px = 0.2 ft
  function findPage(o) {
    G.reset(); calls = [];
    const k = mkPage(Object.assign({ bg: bgF }, o || {})); k.pg.key = () => (o && o.dry) ? "" : "test-key-made-up"; k.pg.fetch = fakeFetch(ANSWER);
    G.bind(k.pg); G.open(); G._test.set({ pic: { url: PIC, turned: PIC, w: 300, h: 400, turn: 0, id: "" }, f: 0.2, x0: 0, y0: 0, step: "find" });
    return k;
  }
  G.reset(); calls = []; K = mkPage(); K.pg.key = () => "k"; K.pg.fetch = fakeFetch(ANSWER); G.bind(K.pg); G.open(); G._test.set({ pic: { url: PIC, turned: PIC, w: 300, h: 400, turn: 0, id: "" }, step: "scale" });
  ok("no scale yet: no ✨ button — \"Set the scale first, so the sizes mean something\"", !/data-ph="find"/.test(G.html()) && /set the scale first, so the sizes mean something/i.test(G.html()));
  G._test.set({ step: "find" });
  ok("…even if asked, it says so and nothing goes out", !/data-ph="find"/.test(G.html()) && /Set the scale first/.test(G.html()) && (await G.find()) === false && calls.length === 0);
  K = findPage();
  ok("with a scale: ✨ Find things in the picture, and only the picture goes", /✨ Find things in the picture/.test(G.html()) && /Only the picture goes to Claude/.test(G.html()));
  await G.find();
  let U2 = G._test.ui();
  ok("✨ Find: six suggestions, ZERO writes", U2.sugs.length === 6 && K.writes.length === 0 && calls.length === 1);
  let H2 = G.html();
  ok("each is drawn on the picture with its number", (H2.match(/class="gph-sg /g) || []).length === 6 && /#1 🟩/.test(H2));
  ok("…with its size in feet from the scale, marked about … (worked out from the picture)", /about 8 × 4 ft \(worked out from the picture\)/.test(H2) && /about 20 ft east and 10 ft south/.test(H2));
  ok("…how sure Claude is, in plain words", /Claude: looks clear/.test(H2) && /Claude: fairly sure/.test(H2) && /Claude: not sure/.test(H2));
  ok("…beds get a name she can change: Bed from picture 1, Rows from picture 1", U2.sugs[0].name === "Bed from picture 1" && U2.sugs[1].name === "Rows from picture 1" && /value="Bed from picture 1"/.test(H2));
  ok("…a driveway is shown only, with no Accept", /Shown only, not saved — the map has no marker for a driveway/.test(H2) && !/data-ph="accept" data-i="4"/.test(H2));
  ok("Dismiss writes nothing and takes it off the picture", G.act("dismiss", { i: "4" }) === undefined && U2.sugs[4].st === "gone" && K.writes.length === 0 && (G.html().match(/class="gph-sg /g) || []).length === 5);
  ok("nothing on the map yet: no \"already on your map\" hint", !/already on your map/.test(H2));
  ok("Accept a garden bed → exactly ONE write: a space record", G.accept(0) && K.writes.length === 1 && /^garden\/spaces\/s-[a-z0-9]{4,24}$/.test(K.writes[0][0]));
  const bedRec = K.writes[0][1];
  ok("…with the right whole feet and its place on the yard", J(bedRec) === J({ name: "Bed from picture 1", kind: "bed", w: 8, l: 4, x: 20, y: 10, order: 0, ts: TS }));
  ok("…that gardenspaces.js's own check and the map's both pass", SP.recOk(bedRec) && MAP.spaceRecOk(bedRec));
  ok("…the screen says it is on the map, with ↩ Undo", /Added Bed from picture 1 to the map \(8 × 4 ft\)/.test(G.html()) && /data-ph="undo"/.test(G.html()) && /✓ On the map as Bed from picture 1/.test(G.html()));
  ok("…its outline isn't drawn twice (once as the accepted suggestion only)", (G.html().match(/gph-lab old/g) || []).length === 0);
  ok("…tapping Accept again writes nothing more", !G.accept(0) && K.writes.length === 1);
  ok("↩ Undo takes that one space back out (one write)", G.undoIt() && K.writes.length === 2 && K.writes[1][0] === K.writes[0][0] && K.writes[1][1] === null && U2.sugs[0].st === "new");
  G.act("fix", { i: "1" });
  ok("✏️ Fix: the corner handles and the move grip show on the picture, and the size boxes", (h => /data-phh="nw"/.test(h) && /data-phh="se"/.test(h) && /data-phh="mv"/.test(h) && /data-phf="fw"/.test(h))(G.html()));
  G.dragTo("se", { x: 250, y: 110 });
  ok("…dragging the far corner changes its size (50 × 50 px → 10 × 10 ft)", J([U2.sugs[1].w, U2.sugs[1].h]) === J([50, 50]) && /about 10 × 10 ft/.test(G.html()));
  G.dragTo("mv", { x: 150, y: 150 }, { x: 25, y: 25 });
  ok("…the grip moves the whole box", U2.sugs[1].x === 125 && U2.sugs[1].y === 125);
  G._test.onInput({ type: "input", target: { closest: () => ({}), getAttribute: k => ({ "data-phf": "fw", "data-i": "1" })[k], value: "12" } });
  G._test.onInput({ type: "input", target: { closest: () => ({}), getAttribute: k => ({ "data-phf": "fl", "data-i": "1" })[k], value: "6.5" } });
  ok("…typing its size (12 ft east–west, 6.5 north–south) shows as her own size, rounded to whole feet", /12 × 7 ft \(your size\)/.test(G.html()));
  G._test.onInput({ type: "change", target: { closest: () => ({}), getAttribute: k => ({ "data-phf": "sk", "data-i": "1" })[k], value: "herb" } });
  ok("Accept the fixed row plot, picked as an herb bed → ONE write with her size", G.accept(1) && K.writes.length === 3 && (r => r.kind === "herb" && r.w === 12 && r.x === 25 && r.y === 25 && r.name === "Rows from picture 1" && r.order === 0)(K.writes[2][1]));
  ok("Accept a tree → ONE write: a map marker the map's own check passes", G.accept(2) && K.writes.length === 4 && /^garden\/marks\/mk-[a-z0-9]{4,24}$/.test(K.writes[3][0]) && J(K.writes[3][1]) === J({ kind: "tree", x: 2, y: 60, w: 10, l: 10, ts: TS }) && MAP.markOk(K.writes[3][1]));
  ok("Accept a shed → a house-or-shed marker named Shed", G.accept(3) && J(K.writes[4][1]) === J({ kind: "house", x: 50, y: 60, w: 6, l: 5, ts: TS, name: "Shed" }));
  ok("a driveway can't be accepted, even if asked", !G.accept(4) && !G.accept(99) && K.writes.length === 5);
  G._test.set({ x0: 290 });   // move the yard's corner east of the house's west wall (made up: x0 = 290 px)
  ok("something north or west of the yard's corner is refused with a plain way out, nothing written", !G.accept(5) && K.writes.length === 5 && /north or west of the yard's corner/.test(G._test.ui().msg));
  G._test.set({ x0: 0 });
  ok("the ✨ button now says Look again; looking again keeps what she accepted", /✨ Look again/.test(G.html()) && (await G.find()) && G._test.ui().sugs.filter(g => g.st === "added").length === 3 && G._test.ui().sugs.length === 9);
  K = findPage({ spaces: { "s-abcd1": { name: "Bed from picture 1", kind: "bed", order: 0, ts: TS } } });
  await G.find();
  ok("…a bed is numbered on when \"Bed from picture 1\" is already a space's name", G._test.ui().sugs[0].name === "Bed from picture 2");
  {   // GARDENSAMEAS (the hub 2026-12-03): "already on your map" only for the same sort of thing that mostly overlaps it, of a similar size
    const S0 = { "s-abcd2": { name: "Old bed", kind: "bed", w: 8, l: 4, x: 20, y: 10, order: 0, ts: TS } }, TREE6 = { "mk-abcd1": { kind: "tree", x: 21, y: 11, w: 6, l: 3, ts: TS } };
    const sa = (g, d) => G.sameAs(g, bgF, Object.assign({ spaces: {}, marks: {} }, d));
    ok("a bed suggestion on top of a bed already there (8 × 4 ft on 8 × 4 ft) says so (without blocking it)", sa({ k: "bed", x: 100, y: 50, w: 40, h: 20 }, { spaces: S0 }) === "Old bed");
    ok("…a row plot on the same spot too (a bed and a row plot are both spaces)", sa({ k: "rows", x: 100, y: 50, w: 40, h: 20 }, { spaces: S0 }) === "Old bed");
    ok("…a bed somewhere else: nothing said", sa({ k: "bed", x: 0, y: 300, w: 40, h: 20 }, { spaces: S0 }) === "");
    ok("a LAWN covering the whole picture, the bed inside it: nothing said (a lawn is not a bed, and nothing of it is saved)", sa({ k: "lawn", x: 0, y: 0, w: 300, h: 400 }, { spaces: S0 }) === "" && sa({ k: "driveway", x: 100, y: 50, w: 40, h: 20 }, { spaces: S0 }) === "");
    ok("a big row plot (60 × 40 ft) merely holding the small bed: nothing said (not a similar size)", sa({ k: "rows", x: 0, y: 0, w: 300, h: 200 }, { spaces: S0 }) === "");
    ok("…but a bed only a little bigger than the one there (10 × 5 on 8 × 4) still says so", sa({ k: "bed", x: 95, y: 45, w: 50, h: 25 }, { spaces: S0 }) === "Old bed");
    ok("a bed suggestion over a TREE marker: nothing said (a bed is not a tree)", sa({ k: "bed", x: 100, y: 50, w: 40, h: 20 }, { marks: TREE6 }) === "");
    ok("a tree suggestion over a sized tree marker: says so", sa({ k: "tree", x: 100, y: 50, w: 40, h: 20 }, { marks: TREE6 }) === "Shade tree");
    ok("…over a tree marker placed with one tap (no size of its own), its spot inside the suggestion: says so", sa({ k: "tree", x: 100, y: 50, w: 40, h: 20 }, { marks: { "mk-abcd3": { kind: "walnut", x: 22, y: 12, ts: TS } } }) === "Black walnut tree");
    ok("…a tree over a HOUSE marker, or a house over a tree marker: nothing said", sa({ k: "tree", x: 100, y: 50, w: 40, h: 20 }, { marks: { "mk-abcd4": { kind: "house", x: 20, y: 10, w: 8, l: 4, ts: TS } } }) === "" && sa({ k: "house", x: 100, y: 50, w: 40, h: 20 }, { marks: TREE6 }) === "");
    ok("…a shed over a house marker says so (a shed is a house marker)", sa({ k: "shed", x: 100, y: 50, w: 40, h: 20 }, { marks: { "mk-abcd4": { kind: "house", x: 20, y: 10, w: 8, l: 4, ts: TS, name: "Shed" } } }) === "Shed");
    // on the screen: accept a bed, then a lawn over it says nothing, a second bed on top of it does, and a tree over a placed tree does
    const ANS2 = { things: [{ kind: "garden bed", x: 100, y: 50, w: 40, h: 20, sure: "high" }, { kind: "garden bed", x: 102, y: 52, w: 38, h: 18, sure: "medium" },
      { kind: "lawn", x: 0, y: 0, w: 300, h: 200, sure: "low" }, { kind: "tree", x: 10, y: 300, w: 50, h: 50, sure: "high" }] };
    const K2 = findPage({ marks: { "mk-tree9": { kind: "tree", x: 2, y: 60, w: 10, l: 10, ts: TS } } }); K2.pg.fetch = fakeFetch(ANS2); await G.find();
    ok("…on the screen: Accept the first bed (one write)", G.accept(0) && K2.writes.length === 1 && K2.writes[0][1].name === "Bed from picture 1");
    const card = n => (G.html().match(new RegExp('data-phcard="' + n + '"[\\s\\S]*?(?=data-phcard="|$)')) || [""])[0];
    ok("…the LAWN over it: no “already on your map” (and still shown only, not saved)", !/already on your map/.test(card(2)) && /Shown only, not saved/.test(card(2)), card(2).slice(0, 300));
    ok("…the second bed on top of it: “This looks like Bed from picture 1, already on your map”", /This looks like Bed from picture 1, already on your map/.test(card(1)), card(1).slice(0, 300));
    ok("…the tree over the tree already placed: “This looks like Shade tree, already on your map”", /This looks like Shade tree, already on your map/.test(card(3)), card(3).slice(0, 300));
    K = findPage({ spaces: { "s-abcd1": { name: "Bed from picture 1", kind: "bed", order: 0, ts: TS } } }); await G.find();
  }
  ok("…and its order comes after the spaces already there", G.accept(0) && K.writes[0][1].order === 1);
  K = findPage({ dry: true });
  ok("dry run: no ✨ button, the reader is never called, Accept writes nothing", !/data-ph="find"/.test(G.html()) && /isn't sent to Claude/.test(G.html()) && (await G.find()) === false && calls.length === 0 &&
    (G._test.set({ sugs: G.loadAnswer(ANSWER, 300, 400) }), !G.accept(0)) && K.writes.length === 0);
  K = findPage({ can: false });
  ok("a kid's device: nothing drawn, no reader, no Accept", G.html() === "" && (await G.find()) === false && calls.length === 0 && (G._test.set({ sugs: G.loadAnswer(ANSWER, 300, 400), f: 0.2 }), !G.accept(0)) && K.writes.length === 0);
  K = findPage();
  await G.find();
  ok("Dad (can() on his own link): find and Accept the same way", calls.length === 1 && G.accept(0) && K.writes.length === 1);

  // ── the page: garden.js's GARDENMAPPHOTOHOOK, in a sandbox (a stub db that records writes, listens, let-gos and reads; a stub
  // document that records <script>s; a fake fetch). Made-up family, made-up data, a made-up key. ──
  console.log("\n── the page: garden.js's GARDENMAPPHOTOHOOK ──");
  const vm = require("vm"), GSRC = fs.readFileSync(path.join(__dirname, "garden.js"), "utf8"), GM = fs.readFileSync(path.join(__dirname, "gardenmap.js"), "utf8");
  const tick = () => new Promise(r => setTimeout(r, 5));
  function boot(o) {
    o = o || {};
    const S = { writes: [], listens: [], offs: [], reads: [], fns: {}, scripts: [], calls: [], photos: o.photos || {}, refuse: false, mom: o.mom !== false, kiosk: !!o.kiosk, dry: !!o.dry };
    const nodes = {}, el = id => ({ id, tagName: "DIV", innerHTML: "", value: "", checked: false, style: {}, focus() {}, appendChild() {}, contains() { return false; }, addEventListener() {}, removeEventListener() {} });
    const document = { getElementById: id => nodes[id] || (nodes[id] = el(id)), createElement: t => { const e = el(t); e.tag = t; return e; },
      head: { appendChild: e => { if (e.tag === "script") S.scripts.push(e); } }, activeElement: null };
    const db = { ref(p) { return { set(v) { S.writes.push({ op: "set", path: p, val: JSON.parse(J(v)) }); return S.refuse && /^gardenPhotos\//.test(p) ? Promise.reject(new Error("PERMISSION_DENIED")) : Promise.resolve(); },
      update() { S.writes.push({ op: "update", path: p }); return Promise.resolve(); }, remove() { S.writes.push({ op: "remove", path: p }); return Promise.resolve(); },
      on(ev, fn) { S.listens.push(p); S.fns[p] = fn; }, off(ev, fn) { S.offs.push(p); if (S.fns[p] === fn) delete S.fns[p]; },
      once() { S.reads.push(p); const id = p.split("/")[1]; return Promise.resolve({ val: () => (S.photos[id] ? JSON.parse(J(S.photos[id])) : null) }); } }; } };
    const ctx = { console: { log() {}, warn() {} }, Date, Math, JSON, Promise, document, db, _todayStr: () => "2026-12-03", _dryRun: () => S.dry, momHere: () => S.mom, _kioskD: () => S.kiosk,
      gwShowToast() {}, giftNowRepaint() {}, HA_LS: { getItem: () => null, setItem() {} }, kitCapKey: () => "test-key-made-up",
      fetch: (url, init) => { S.calls.push({ url, init }); return Promise.resolve({ ok: true, json: () => Promise.resolve({ content: [{ type: "text", text: J(ANSWER) }] }), text: () => Promise.resolve("") }); },
      tab: "moms-plan", mpSubView: "garden", location: { hostname: "localhost" } };
    ctx.window = ctx; vm.createContext(ctx);
    vm.runInContext(GSRC, ctx, { filename: "garden.js" });
    S.ctx = ctx; S.T = ctx._gdTest; S.root = el("content");
    S.load = () => { for (let k = 0; k < 5; k++) S.scripts.filter(e => !e.done).forEach(e => { e.done = true; const f = e.src.split("?")[0]; vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), ctx, { filename: f }); if (e.onload) e.onload(); }); };
    S.files = () => S.scripts.map(e => e.src.split("?")[0]);
    S.html = () => S.root.innerHTML;
    S.feed = (k, v) => { const f = S.fns["garden/" + k]; if (f) f({ val: () => (v === undefined ? null : JSON.parse(J(v))) }); };
    S.M = () => ctx.HA_GARDEN_MAP; S.X = () => ctx.HA_GARDEN_MAPPHOTO;
    S.ready = () => {   // the page open on ⚙ My garden, then 🗺 Open the map, everything in
      ctx.renderGarden(S.root, "<nav/>", o.role); S.load(); ["place", "picks", "dates", "plantings", "snooze"].forEach(k => S.feed(k, null)); S.load();
      S.T.setData({ place: { pack: "nc-central" }, spaces: { "s-bed1aa": { name: "Bed 1", kind: "bed", w: 4, l: 8, x: 2, y: 2, order: 0, ts: TS } } }); S.T.reset(); ctx.gdnSec("mine"); S.load();
      ctx.gdnMapOpen(); S.load(); S.feed("perms", null); S.feed("marks", null); S.load(); return S;
    };
    return S;
  }
  const GOK = new RegExp(GSRC.match(/const GD_OK=(\/.*\/);/)[1].slice(1, -1)), GMOM = new RegExp(GSRC.match(/const GD_MOM=(\/.*\/);/)[1].slice(1, -1));
  ok("GD_OK takes garden/mapbg and nothing under it; GD_MOM leaves it out (Dad keeps the map too)", GOK.test("garden/mapbg") && !GOK.test("garden/mapbg/photo") && !GOK.test("garden/mapbgx") && !GMOM.test("garden/mapbg"));
  {
    const S = boot().ready(), Bg = { ftPerPx: 0.2, x0: 40, y0: 30, w: 400, h: 300, ts: TS };
    ok("the map opens with no picture: gardenmapphoto.js NOT loaded, garden/mapbg listened to once", S.files().indexOf("gardenmapphoto.js") < 0 && S.listens.filter(p => p === "garden/mapbg").length === 1 && /data-gm="root"/.test(S.html()));
    const H = S.html(), iB = H.indexOf("🖼 Start from a picture"), iT = H.indexOf("Add a marker"), iG = H.indexOf('class="gdmp-grid');
    ok("…🖼 Start from a picture is in the Add a marker row, ABOVE the grid (GARDENMAPFIRST's order)", iB > iT && iB < iG && H.slice(iT, iB).split("</div>").length === 2 && !/gdmp-under/.test(H));
    S.feed("mapbg", Bg); S.load();
    ok("a saved scale with NO kept picture: still not loaded (nothing to draw)", S.files().indexOf("gardenmapphoto.js") < 0 && S.T.data().mapbg.ftPerPx === 0.2);
    S.M().act("picture"); S.load();
    ok("tapping 🖼: the file loads once and the picture view takes the map's place (the Garden's tabs stay)", S.files().filter(f => f === "gardenmapphoto.js").length === 1 && /data-gph="root"/.test(S.html()) && /🖼 Start from a picture/.test(S.html()) && /gdn-tabs/.test(S.html()) && !/data-gm="root"/.test(S.html()));
    ok("…it picked up the saved scale", S.X()._test.ui().f === 0.2 && S.X()._test.ui().x0 === 40);
    S.X().act("back");
    ok("← Back to the map: the map again, the file still loaded (not twice)", /data-gm="root"/.test(S.html()) && !/data-gph="root"/.test(S.html()) && S.files().filter(f => f === "gardenmapphoto.js").length === 1);
    // a picture on screen, saved with Keep through the page's doors
    S.writes.length = 0; const place0 = J(S.T.data().place);
    S.X().open(); S.X()._test.set({ pic: { url: PIC, turned: PIC, w: 400, h: 300, turn: 0, id: "" }, f: 0.2, x0: 40, y0: 30, step: "line", keep: true });
    ok("Save with Keep: TWO writes, one record each — the picture at gardenPhotos/mp-…, then garden/mapbg pointing at it", S.X().saveBg() && S.writes.length === 2 && S.writes[0].op === "set" && /^gardenPhotos\/mp-[a-z0-9]{4,24}$/.test(S.writes[0].path) && J(S.writes[0].val) === J([PIC])
      && S.writes[1].path === "garden/mapbg" && S.writes[1].val.photo === S.writes[0].path.split("/")[1] && S.writes[1].val.ftPerPx === 0.2, S.writes);
    ok("…this device's place is untouched (GARDENPUT2) and its mapbg is the new record", J(S.T.data().place) === place0 && S.T.data().mapbg.photo === S.writes[1].val.photo);
    S.X().act("back"); const H2 = S.html();
    ok("back on the map: the picture is under the yard grid (its own layer, before the grid lines)", /<div class="gdmp-under"><img class="gph-under"/.test(H2) && H2.indexOf("gdmp-under") < H2.indexOf('class="gdmp-grid'));
    ok("…the yard grew to show the picture east and south of the corner ((400 − 40) × 0.2 = 72 ft, (300 − 30) × 0.2 = 54 ft; it was 40 × 30)", /This yard is 72 × 54 ft/.test(H2), (H2.match(/This yard is [^.]*/) || [""])[0]);
    // ✨ Find through the page: the family's key, one call; Accept → one space record through put()
    S.writes.length = 0; S.X().open(); S.X()._test.set({ pic: { url: PIC, turned: PIC, w: 300, h: 400, turn: 0, id: "" }, f: 0.2, x0: 0, y0: 0, step: "find" }); await S.X().find();
    ok("✨ Find: ONE call to Claude's messages address with the family's key (kitCapKey), and nothing written", S.calls.length === 1 && S.calls[0].url === "https://api.anthropic.com/v1/messages" && S.calls[0].init.headers["x-api-key"] === "test-key-made-up" && S.writes.length === 0);
    const bi = S.X()._test.ui().sugs.findIndex(g => g.k === "bed");
    ok("…Accept a bed: ONE write, garden/spaces/s-…, 'Bed from picture 1', gardenspaces.js's check passes it", S.X().accept(bi) && S.writes.length === 1 && /^garden\/spaces\/s-[a-z0-9]{4,24}$/.test(S.writes[0].path) && S.writes[0].val.name === "Bed from picture 1" && SP.recOk(S.writes[0].val), S.writes);
    const ti = S.X()._test.ui().sugs.findIndex(g => g.k === "tree"); S.writes.length = 0;
    ok("…Accept a tree: ONE write, garden/marks/mk-…, the map's marker check passes it", S.X().accept(ti) && S.writes.length === 1 && /^garden\/marks\/mk-[a-z0-9]{4,24}$/.test(S.writes[0].path) && MAP.markOk(S.writes[0].val), S.writes);
    const di = S.X()._test.ui().sugs.findIndex(g => g.k === "driveway"); S.writes.length = 0;
    ok("…a driveway: shown only, not saved", /Shown only, not saved/.test(S.X().html()) && !S.X().accept(di) && S.writes.length === 0);
    ok("put() refuses a bad mapbg (no scale), and a picture at a receipt's id through the map's door", S.T.put("garden/mapbg", { x0: 0, y0: 0, w: 400, h: 300, ts: TS }) === false && S.T.putMapPhoto("r-abc123", [PIC]) === false && S.T.putMapPhoto("mp-abc123", ["https://example.com/x.jpg"]) === false && S.writes.length === 0);
    // leaving the map lets go
    S.ctx.gdnMapBack();
    ok("← Back to My garden: garden/mapbg let go, the picture view closed and forgotten", S.offs.indexOf("garden/mapbg") >= 0 && !S.fns["garden/mapbg"] && S.X().isOpen() === false && !S.X()._test.ui().pic);
  }
  {
    const S = boot({ photos: { "mp-kept01": [PIC] } }).ready();
    S.feed("mapbg", { ftPerPx: 0.2, x0: 40, y0: 30, w: 400, h: 300, photo: "mp-kept01", ts: TS }); S.load(); await tick();
    ok("the map opens and garden/mapbg has a KEPT picture: the file loads once (to draw it), the picture is read once", S.files().filter(f => f === "gardenmapphoto.js").length === 1 && J(S.reads) === J(["gardenPhotos/mp-kept01"]));
    ok("…and it is under the yard grid, with the map (not the picture view) on screen", /<div class="gdmp-under"><img class="gph-under"/.test(S.html()) && /data-gm="root"/.test(S.html()) && !/data-gph="root"/.test(S.html()));
    S.T.draw(); S.T.draw(); await tick();
    ok("…redrawing never reads it again", S.reads.length === 1);
  }
  {
    const S = boot().ready(); S.feed("mapbg", null); S.M().act("picture"); S.load(); S.refuse = true; S.writes.length = 0;
    S.X()._test.set({ pic: { url: PIC, turned: PIC, w: 400, h: 300, turn: 0, id: "" }, f: 0.2, x0: 0, y0: 0, step: "line", keep: true });
    const saved = S.X().saveBg(); await tick();
    const last = S.writes[S.writes.length - 1];
    ok("the database refuses the picture (its rules): seen and said plainly — “Couldn't keep the picture — try again”", saved && /Couldn&#39;t keep the picture — try again/.test(S.html()) && S.X()._test.ui().keep === false);
    ok("…the scale stays saved without it: garden/mapbg written again with no photo (one record)", S.writes.length === 3 && last.path === "garden/mapbg" && !("photo" in last.val) && last.val.ftPerPx === 0.2 && !("photo" in S.T.data().mapbg), S.writes);
    S.X().act("back");
    ok("…and the map still works, the picture still under it on this device", /data-gm="root"/.test(S.html()) && /gdmp-under/.test(S.html()));
  }
  {
    const S = boot({ mom: false, kiosk: true, role: "dad" }).ready(); S.M().act("picture"); S.load(); S.writes.length = 0;
    S.X()._test.set({ pic: { url: PIC, turned: PIC, w: 400, h: 300, turn: 0, id: "" }, f: 0.2, x0: 0, y0: 0, step: "line", keep: false });
    ok("Dad's own link: 🖼 opens, and Save writes garden/mapbg (one record, no picture kept)", /data-gph="root"/.test(S.html()) && S.X().saveBg() && S.writes.length === 1 && S.writes[0].path === "garden/mapbg" && !("photo" in S.writes[0].val));
  }
  {
    const S = boot({ dry: true }).ready(); S.M().act("picture"); S.load(); S.writes.length = 0;
    S.X()._test.set({ pic: { url: PIC, turned: PIC, w: 400, h: 300, turn: 0, id: "" }, f: 0.2, x0: 0, y0: 0, step: "line", keep: true });
    S.X().saveBg(); await S.X().find();
    ok("dry run: Save writes nothing, the reader is never called, no ✨ button", S.writes.length === 0 && S.calls.length === 0 && !/data-ph="find"/.test(S.X().html()));
    ok("…and the doors themselves write nothing (put says yes for the screen; the photo door too)", S.T.put("garden/mapbg", { ftPerPx: 0.2, x0: 0, y0: 0, w: 400, h: 300, ts: TS }) === true && S.T.putMapPhoto("mp-abc123", [PIC]) === true && S.writes.length === 0);
  }
  {
    const S = boot({ mom: false, kiosk: false }); S.ctx.renderGarden(S.root, "<nav/>"); S.load(); S.ctx.gdnMapOpen(); S.load();
    ok("a kid's device: no map, gardenmapphoto.js never loaded, garden/mapbg never read", /Mom and Dad only/.test(S.html()) && S.files().indexOf("gardenmapphoto.js") < 0 && S.listens.indexOf("garden/mapbg") < 0);
    ok("…and every door refuses (mapbg, the picture, reading it)", S.T.put("garden/mapbg", { ftPerPx: 0.2, x0: 0, y0: 0, w: 400, h: 300, ts: TS }) === false && S.T.putMapPhoto("mp-abc123", [PIC]) === false && S.writes.length === 0
      && await S.T.readMapPhoto("mp-abc123").then(() => false, () => true));
  }
  {
    const S = boot(); S.T.setData({ picks: { tomato: { on: true } } }); S.ctx.gardenNowLines(); S.load(); S.ctx.gardenNowLines();
    ok("the 🔴 NOW line never loads gardenmapphoto.js and never reads garden/mapbg or a map picture", S.files().indexOf("gardenmapphoto.js") < 0 && S.listens.indexOf("garden/mapbg") < 0 && S.reads.length === 0);
  }
  ok("garden.js: loaded only through FILES.mapphoto, one GARDENMAPPHOTOHOOK block; busy() asks the picture view too", /mapphoto:\{f:"gardenmapphoto\.js",ok:\(\)=>!!window\.HA_GARDEN_MAPPHOTO\}/.test(GSRC) && GSRC.split("GARDENMAPPHOTOHOOK_START").length === 2 && GSRC.split("GARDENMAPPHOTOHOOK_END").length === 2 && /M\.busy\(\)\)\|\|mphBusy\(\)/.test(GSRC));
  ok("…its fail screen doesn't wait on it; index.html and sw.js don't name it", /k!=="mapphoto"&&fst\[k\]==="fail"/.test(GSRC) && !/gardenmapphoto/.test(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")) && !/gardenmapphoto/.test(fs.readFileSync(path.join(__dirname, "sw.js"), "utf8")));
  ok("gardenmap.js asks the page for the button and the picture and never names this file", /page\.picture/.test(GM) && /call\("under", "", W, H\)/.test(GM) && /call\("underMin", null\)/.test(GM) && !/MAPPHOTO|gardenmapphoto|gph-/.test(GM.replace(/\/\/[^\n]*/g, "")));

  // ── GARDENMAPPDF: a PDF (her words 2026-12-04: "could we make where a pdf works as well?"). A fake pdf.js behind a stand-in
  // nbLoadPdfJs (the app's own loader in index.html), a fake canvas and a fake Image — no real PDF reader, no network. ──
  console.log("\n── 📄 a PDF: the app's own PDF reader, only when she picks a PDF ──");
  {
    const tick = () => new Promise(r => setTimeout(r, 5));
    let loads = 0, destroyed = 0, rendered = [];
    const canvas = () => { const c = { width: 0, height: 0, mark: "" }; c.getContext = () => ({ canvas: c, fillRect() {}, translate() {}, rotate() {}, drawImage(src) { c.mark = src.mark || c.mark; }, set fillStyle(v) {} });
      c.toDataURL = () => "data:image/jpeg;base64,PAGE" + (c.mark || "X") + "W" + c.width + "H" + c.height + "AAAA"; return c; };
    global.document = { createElement: t => (t === "canvas" ? canvas() : {}) };
    global.Image = class { set src(v) { this.naturalWidth = 800; this.naturalHeight = 600; this.mark = "IMG"; setTimeout(() => this.onload && this.onload(), 0); } };
    const LIB = { getDocument({ data }) {
      const n = data[0];
      if (n === 0) return { promise: Promise.reject(Object.assign(new Error("Invalid PDF structure"), { name: "InvalidPDFException" })) };
      if (n === 255) return { promise: Promise.reject(Object.assign(new Error("No password given"), { name: "PasswordException" })) };
      return { promise: Promise.resolve({ numPages: n, destroy() { destroyed++; }, getPage: k => Promise.resolve({
        getViewport: ({ scale }) => ({ width: 612 * scale, height: 792 * scale }),
        render: ({ canvasContext }) => ({ promise: Promise.resolve().then(() => { rendered.push(k); canvasContext.canvas.mark = "P" + k; }) }), cleanup() {} }) }) };
    } };
    global.nbLoadPdfJs = () => { loads++; return Promise.resolve(LIB); };
    const pdfFile = n => ({ name: "made-up-plat.pdf", type: "application/pdf", arrayBuffer: () => Promise.resolve(Uint8Array.from([n]).buffer) });
    const pdfPage = (o) => { G.reset(); const k = mkPage(o); k.pg.key = () => "test-key-made-up"; k.pg.fetch = fakeFetch({ things: [{ kind: "garden bed", x: 100, y: 100, w: 40, h: 80, sure: "high" }] }); G.bind(k.pg); G.open(); calls = []; return k; };

    let P = pdfPage();
    await G._test.pickFile(new Blob(["made-up"], { type: "image/png" })); await tick();
    ok("a picture (not a PDF): opens as before, and the PDF reader is NEVER asked for", loads === 0 && G._test.ui().step === "scale" && /PAGEIMG/.test(G._test.ui().pic.url));

    P = pdfPage(); const going = G._test.pickFile(pdfFile(1));
    ok("a PDF: “Opening the PDF…” while it is drawn", /Opening the PDF…/.test(G.html()) && G._test.ui().busy === "Opening the PDF…");
    await going; await tick(); const u1 = G._test.ui();
    ok("…the app's own PDF reader is asked for once (nbLoadPdfJs), page 1 drawn", loads === 1 && J(rendered) === J([1]));
    ok("a ONE-page PDF goes straight to ② Scale, with no page buttons", u1.step === "scale" && /Tap both ends/.test(G.html()) && !/data-ph="pdfpg"/.test(G.html()) && !/pages\. Tap the page/.test(G.html()));
    ok("…the drawn page is the picture, shrunk like any picture by the same fitSize (a letter page is drawn 1545 × 1999, then 943 × 1220: long side ≤ 1536 px, about 1.15 MP at most)", /^data:image\/jpeg;base64,PAGEP1W/.test(u1.pic.url) && J({ w: u1.pic.w, h: u1.pic.h }) === J(G.fitSize(1545, 1999)) && Math.max(u1.pic.w, u1.pic.h) <= 1536 && u1.pic.w * u1.pic.h <= 1150000 + 2000 && u1.pic.h > 1100 && u1.pic.w < u1.pic.h, [u1.pic.w, u1.pic.h]);
    ok("…drawn about 2000 px long first (at most 4 MP) — never bigger, so a phone keeps its memory", G.LIM.pdfLong === 2000 && G.LIM.pdfArea === 4000000);
    ok("…nothing written by opening it", P.writes.length === 0 && P.pw.length === 0);

    P = pdfPage(); rendered = []; await G._test.pickFile(pdfFile(3)); await tick();
    const H3 = G.html();
    ok("a THREE-page PDF: page 1 drawn, and “This PDF has 3 pages. Tap the page with the map: 1 · 2 · 3” on ② Scale", G._test.ui().step === "scale" && /This PDF has 3 pages\. Tap the page with the map:/.test(H3)
      && (H3.match(/data-ph="pdfpg"/g) || []).length === 3 && /class="gph-btn sm on" data-ph="pdfpg" data-n="1"/.test(H3) && J(rendered) === J([1]));
    G._test.set({ pts: [{ x: 10, y: 10 }] });
    G.act("pdfpg", { n: "2" }); await tick(); await tick();
    const u2 = G._test.ui();
    ok("…tap page 2: that page is drawn and becomes the picture, the two points start over, page 2 is marked", J(rendered) === J([1, 2]) && /PAGEP2W/.test(u2.pic.url) && u2.pts.length === 0 && u2.pdf.at === 2 && /class="gph-btn sm on" data-ph="pdfpg" data-n="2"/.test(G.html()));
    ok("…a page that isn't there does nothing", (G.act("pdfpg", { n: "9" }), J(rendered) === J([1, 2])));
    G._test.set({ f: 0.2, x0: 0, y0: 0, step: "line", keep: true });
    ok("…then everything goes on as for a picture: Save with Keep keeps the DRAWN PAGE (one picture, then the record)", G.saveBg() && P.pw.length === 1 && P.pw[0][1][0] === u2.pic.url && /PAGEP2/.test(P.pw[0][1][0]) && P.writes.length === 1 && P.writes[0][0] === "garden/mapbg");
    await G.find();
    const body = calls.length ? JSON.parse(calls[0].init.body) : null;
    ok("…✨ Find sends the DRAWN PAGE (never the PDF), at its own pixel size, so the boxes match what she tapped", calls.length === 1 && body.messages[0].content[0].source.media_type === "image/jpeg" && body.messages[0].content[0].source.data === u2.pic.turned.split(",")[1]
      && new RegExp("It is " + u2.pic.w + " pixels wide and " + u2.pic.h + " pixels tall").test(body.messages[0].content[1].text) && !/pdf/i.test(body.messages[0].content[0].source.media_type));
    const d0 = destroyed; G.reset();
    ok("…leaving lets the PDF go from memory (nothing of it is saved)", destroyed === d0 + 1);

    for (const [what, n] of [["a broken PDF", 0], ["a locked PDF", 255]]) {
      P = pdfPage(); await G._test.pickFile(pdfFile(n)); await tick();
      ok(what + ": “Couldn't open that PDF — try a screenshot of it instead.”, nothing written, the picture step still there", /Couldn&#39;t open that PDF — try a screenshot of it instead\./.test(G.html()) && !G._test.ui().pic && G._test.ui().step === "pick" && /data-phf="file"/.test(G.html()) && !G._test.ui().busy && P.writes.length === 0 && P.pw.length === 0);
    }
    const keepLoader = global.nbLoadPdfJs; global.nbLoadPdfJs = () => Promise.reject(new Error("could not load the PDF reader (offline?)"));
    P = pdfPage(); await G._test.pickFile(pdfFile(1)); await tick();
    ok("the PDF reader doesn't load (offline): the same plain sentence, nothing written", /Couldn&#39;t open that PDF/.test(G.html()) && !G._test.ui().pic && P.writes.length === 0);
    delete global.nbLoadPdfJs;
    P = pdfPage(); await G._test.pickFile(pdfFile(1)); await tick();
    ok("…and where there is no PDF reader at all: the same sentence", /Couldn&#39;t open that PDF/.test(G.html()) && !G._test.ui().pic);
    global.nbLoadPdfJs = keepLoader;

    loads = 0; P = pdfPage({ can: false }); await G._test.pickFile(pdfFile(1)); await tick();
    ok("a kid's device: a PDF does nothing — the reader is never asked for, nothing drawn", loads === 0 && !G._test.ui().pic && P.writes.length === 0);
    P = pdfPage({ dry: true }); await G._test.pickFile(pdfFile(1)); await tick(); G._test.set({ f: 0.2, step: "line", keep: true });
    ok("dry run: the PDF opens on this device, but Save writes nothing and the reader is never called", !!G._test.ui().pic && !G.saveBg() && (await G.find()) === false && calls.length === 0 && P.writes.length === 0 && P.pw.length === 0);
    P = pdfPage(); await G._test.pickFile(pdfFile(3)); await tick(); const d1 = destroyed;
    await G._test.pickFile(new Blob(["made-up"], { type: "image/png" })); await tick();
    ok("choosing a picture after a PDF lets the PDF go and drops its page buttons", destroyed === d1 + 1 && !G._test.ui().pdf && !/data-ph="pdfpg"/.test(G.html()));
    ok("the file asks only for the app's own loader: no pdf.js address, no second copy of the reader", /typeof nbLoadPdfJs === "function"/.test(RAW) && !/pdf\.min\.js|pdf\.worker|cdnjs|pdfjs-dist/i.test(RAW) && RAW.split("GARDENMAPPDF_START").length === 2);
    G.reset(); delete global.document; delete global.Image; delete global.nbLoadPdfJs;
  }

  console.log("\n── purity and names ──");
  ok("the only outside address is Claude's messages address", J(RAW.match(/https?:\/\/[^\s"'`]+/g)) === J(["https://api.anthropic.com/v1/messages"]));
  ok("one marked block, nothing outside it", RAW.trim().startsWith("// GARDENMAPPHOTO_START") && RAW.trim().endsWith("// GARDENMAPPHOTO_END") && RAW.split("GARDENMAPPHOTO_START").length === 2);
  ok("no map, tile or GIS server anywhere (she brings the picture)", !/arcgis|tile\.|tiles\/|maps\.google|mapbox|openstreetmap|geocod|\/MapServer|wms|bing\.com/i.test(RAW));
  ok("no storage, no timers, no database of its own", !/localStorage|sessionStorage|indexedDB|setTimeout|setInterval|firebase|db\.ref/.test(RAW));
  ok("nothing on window but HA_GARDEN_MAPPHOTO", (RAW.match(/window\.[A-Za-z_]+\s*=/g) || []).join() === "window.HA_GARDEN_MAPPHOTO =");
  ok("its classes all start gph- (garden.js keeps gdn, the map gdmp)", (RAW.match(/\.gph[-a-z]*|\.gdn-|\.gdmp-/g) || []).every(c => /^\.gph(-|$)/.test(c)));
  ok("no 🔀 anywhere", RAW.indexOf("🔀") < 0);
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
