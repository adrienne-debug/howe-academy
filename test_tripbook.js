/*
 * Node tests for 🧳 Trips — slice 13, tripbook.js: 📓 the trip book, 🖨 print the book, 🧭 wrap-up
 * (her ask 2026-11-30; DESIGN_trip_planner_2026-11-30.md §3.9 "Wrap-up", §3.11, §3.14, §4).
 *   · a kid's device reads and writes ONLY trips/book/<tid>/<ISO>/<me> — one small listener per trip day so far, never the book
 *   · a "little" kid is told to tell a grown-up; no typing box. The app never suggests what to write.
 *   · grown-ups: every day so far as a row of people; own line + a kid's line (by records who typed); future days not offered
 *   · put(): ONE multi-path update, only under trips/book/<tid>/ or trips/wrap/<tid>/; ?dryrun=1 writes nothing
 *   · print: a cover and a page per day, every person's line, a photo box; nothing that clips
 *   · wrap-up: from the home day, three boxes saved in ONE update; per-person didn't need / wished we had; "Mark finished" via ctx
 * Made-up roster (Ava / Ben / Cora / Dot) — no family's names, places or dates.
 *
 *   run:  node test_tripbook.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }

function el(id) { return { id, tagName: "DIV", innerHTML: "", isConnected: true, focus() {}, contains() { return false; } }; }
const nodes = {};
const document = { activeElement: null, getElementById(id) { return nodes[id] || null; }, createElement(t) { return el(t); }, head: { appendChild(e) { nodes[e.id] = e; } } };
const writes = [], subs = [], offs = [], onces = [];
let dryRun = false, TODAY = "2027-01-18";
const db = { ref(p) { const P = p === undefined ? "" : p; return {
  set(v) { writes.push({ op: "set", path: P, val: v }); }, remove() { writes.push({ op: "remove", path: P }); }, push(v) { writes.push({ op: "push", path: P, val: v }); },
  update(v) { writes.push({ op: "update", path: P, val: JSON.parse(JSON.stringify(v)) }); },
  on(ev, fn) { subs.push({ path: P, fn }); }, off(ev, fn) { offs.push(P); const i = subs.findIndex(s => s.path === P && s.fn === fn); if (i >= 0) subs.splice(i, 1); },
  once(ev, fn) { onces.push(P); } }; } };
const emit = (p, v) => subs.filter(s => s.path === p).forEach(s => s.fn({ val: () => (v === undefined ? null : JSON.parse(JSON.stringify(v))) }));
let opened = null;
const ctx = { console: { log: console.log, warn() {} }, Date, Math, JSON, RegExp, document, db, _todayStr: () => TODAY, _dryRun: () => dryRun, gwShowToast() {},
  open: () => { opened = { html: "", document: { write(h) { opened.html += h; }, close() {} } }; return opened; } };
ctx.window = ctx; vm.createContext(ctx);
const SRC = fs.readFileSync(path.join(__dirname, "tripbook.js"), "utf8");
vm.runInContext(SRC, ctx, { filename: "tripbook.js" });
const T = ctx._tpbTest, W = ctx;

const PEOPLE = [{ id: "ava", name: "Ava", kind: "kid", band: "upper" }, { id: "ben", name: "Ben", kind: "kid", band: "middle" }, { id: "cora", name: "Cora", kind: "kid", band: "early" },
  { id: "dot", name: "Dot", kind: "kid", band: "little" }, { id: "mom", name: "Mom", kind: "mom" }, { id: "dad", name: "Dad", kind: "dad" }];
const DAYS = { start: "2027-01-16", end: "2027-01-25", home: "2027-01-25", n: 10 };
const C = (role, me, more) => Object.assign({ tid: "t1", trip: { name: "Winter trip", emoji: "🎢", place: "A park town", who: {} }, days: Object.assign({}, DAYS), people: PEOPLE.map(p => Object.assign({}, p)), role, me, redraw() {} }, more || {});
let root;
const fresh = () => { W.tripBookLeave(); T.reset(); writes.length = 0; subs.length = 0; offs.length = 0; onces.length = 0; dryRun = false; TODAY = "2027-01-18"; root = el("tp-part"); };
const last = () => writes[writes.length - 1];
const paths = () => subs.map(s => s.path).sort();
const refuse = up => { const n = writes.length; return T.put(up) === false && writes.length === n; };

console.log("\n# 🧒 a kid's device: only their own line, one small record per day");
{
  fresh(); W.renderTripBook(root, C("kid", "ben"));
  ok("listens to trips/book/t1/<day>/ben for each trip day so far (3) — and nothing else", JSON.stringify(paths()) === JSON.stringify(["trips/book/t1/2027-01-16/ben", "trips/book/t1/2027-01-17/ben", "trips/book/t1/2027-01-18/ben"]), paths());
  ok("never the whole book, another person's line, or the wrap-up", !subs.some(s => s.path === "trips/book/t1" || /\/(ava|cora|dot|mom|dad)$/.test(s.path) || /^trips\/wrap/.test(s.path)) && onces.length === 0);
  ok("a trip day → the one friendly box, with no suggestion of what to write", /What was the best part of today\?/.test(root.innerHTML) && /<textarea id="tpb-kid"/.test(root.innerHTML) && !/placeholder/.test(root.innerHTML.slice(root.innerHTML.indexOf("tpb-kid"), root.innerHTML.indexOf("</textarea>"))));
  emit("trips/book/t1/2027-01-16/ben", { t: "The big wave pool", by: "ben", ts: 1 });
  emit("trips/book/t1/2027-01-17/ben", { t: "Pancakes", by: "mom", ts: 2 });
  ok("their earlier lines to read back, newest first", /My best parts/.test(root.innerHTML) && root.innerHTML.indexOf("Pancakes") < root.innerHTML.indexOf("The big wave pool"));
  W.tpbKidF("  Seeing   the fireworks "); W.tpbKidSave();
  const up = last().val, k = Object.keys(up);
  ok("Save → ONE update: exactly trips/book/t1/<today>/ben = {t, by:'ben', ts}", writes.length === 1 && k.length === 1 && k[0] === "trips/book/t1/2027-01-18/ben" && up[k[0]].t === "Seeing the fireworks" && up[k[0]].by === "ben" && typeof up[k[0]].ts === "number", up);
  ok("… shows Saved ✓ and keeps the line in the box", /Saved ✓/.test(root.innerHTML) && /Seeing the fireworks<\/textarea>/.test(root.innerHTML));
  W.tpbKidSave();
  ok("saving the same words again writes nothing", writes.length === 1);
  ok("a kid can't write anyone else's line", refuse({ "trips/book/t1/2027-01-18/ava": { t: "x", by: "ben" } }) && refuse({ "trips/book/t1/2027-01-18/mom": null }));
  ok("… nor the wrap-up, the whole book, a day, or another trip", refuse({ "trips/wrap/t1/do": "x" }) && refuse({ "trips/book/t1": null }) && refuse({ "trips/book/t1/2027-01-18": null }) && refuse({ "trips/book/t2/2027-01-18/ben": { t: "x" } }));
  ok("one bad path refuses the whole update", refuse({ "trips/book/t1/2027-01-18/ben": { t: "ok" }, "trips/book/t1/2027-01-18/ava": { t: "no" } }));
  ok("a kid sees no 🖨 print and no wrap-up", !/tpbPrint|Wrap-up/.test(root.innerHTML));
  W.tpbPrint();
  ok("… and tpbPrint does nothing for a kid", opened === null);
  // the Kids' Corner draws again with a NEW element: no new listeners
  const n = subs.length; root = el("tpc-book"); W.renderTripBook(root, C("kid", "ben"));
  ok("drawn again (a new element) → the same listeners, none added", subs.length === n && /Seeing the fireworks/.test(root.innerHTML));
  TODAY = "2027-01-19"; W.renderTripBook(root, C("kid", "ben"));
  ok("the next day adds just that day's own record", subs.length === n + 1 && paths().indexOf("trips/book/t1/2027-01-19/ben") >= 0);
  root.isConnected = false; emit("trips/book/t1/2027-01-19/ben", null);
  ok("the element is gone → every listener is dropped at the next snapshot", subs.length === 0 && offs.length === n + 1);
}

console.log("\n# 🧒 a little kid, before the trip, a kid not going, after the trip");
{
  fresh(); W.renderTripBook(root, C("kid", "dot"));
  ok("band little: 'Tell a grown-up your best part', no box", /Tell a grown-up your best part/.test(root.innerHTML) && !/<textarea/.test(root.innerHTML));
  W.tpbKidF("x"); W.tpbKidSave();
  ok("… and nothing can be saved from it", writes.length === 0);
  emit("trips/book/t1/2027-01-18/dot", { t: "The fish", by: "mom", ts: 1 });
  ok("a grown-up typed Dot's line → Dot sees it", /⭐ The fish/.test(root.innerHTML));
  fresh(); TODAY = "2026-12-01"; W.renderTripBook(root, C("kid", "ava"));
  ok("before the trip: 'opens on the first day', no box, no listener at all", /opens on the first day/.test(root.innerHTML) && !/<textarea/.test(root.innerHTML) && subs.length === 0);
  fresh(); W.renderTripBook(root, C("kid", "zed"));
  ok("a kid who isn't on the trip: nothing drawn, nothing read", root.innerHTML === "" && subs.length === 0);
  fresh(); TODAY = "2027-01-27"; W.renderTripBook(root, C("kid", "cora"));
  ok("after the trip: no box (it isn't a trip day), the earlier lines still read back (10 days)", !/<textarea/.test(root.innerHTML) && subs.length === 10);
  W.tpbKidF("late"); W.tpbKidSave();
  ok("… and nothing is saved off a trip day", writes.length === 0);
  W.tripBookLeave();
  ok("tripBookLeave() drops every listener", subs.length === 0 && offs.length === 10);
}

console.log("\n# 👪 grown-ups: every day so far, own line + a kid's line");
{
  fresh(); W.renderTripBook(root, C("mom", "mom"));
  ok("Mom listens to trips/book/t1 and trips/wrap/t1 — that's all", JSON.stringify(paths()) === JSON.stringify(["trips/book/t1", "trips/wrap/t1"]));
  emit("trips/book/t1", { "2027-01-16": { ava: { t: "The boat", by: "ava", ts: 1 }, dad: { t: "Coffee by the lake", by: "dad", ts: 2 } } });
  const h = root.innerHTML;
  ok("the days so far, today first: Day 3 · Mon Jan 18 (Today), Day 2, Day 1", /Day 3 · Mon Jan 18 <span class="tpb-pill">Today/.test(h) && h.indexOf("Day 3 ·") < h.indexOf("Day 2 ·") && h.indexOf("Day 2 ·") < h.indexOf("Day 1 ·"));
  ok("future days are not offered", !/Day 4|Tue Jan 19/.test(h) && JSON.stringify(T.offered()) === JSON.stringify(["2027-01-16", "2027-01-17", "2027-01-18"]));
  ok("a row of people each day (6 × 3)", (h.match(/class="tpb-who"/g) || []).length === 18);
  ok("Mom can write her own and the kids' lines, not Dad's", /tpbEdit\('2027-01-18','ava'\)/.test(h) && /tpbEdit\('2027-01-18','mom'\)/.test(h) && !/tpbEdit\('2027-01-18','dad'\)/.test(h) && /Coffee by the lake/.test(h));
  W.tpbEdit("2027-01-16", "dad");
  ok("… tpbEdit on Dad's line does nothing", T.edit() === null);
  W.tpbEdit("2027-01-19", "mom");
  ok("… nor on a day still to come", T.edit() === null);
  W.tpbEdit("2027-01-18", "cora"); W.tpbF("She told me: the train"); W.tpbSave();
  const k = Object.keys(last().val);
  ok("typing FOR a kid → ONE update at the kid's line with by:'mom'", writes.length === 1 && k.join() === "trips/book/t1/2027-01-18/cora" && last().val[k[0]].by === "mom" && last().val[k[0]].t === "She told me: the train");
  ok("… shown as 'typed by Mom'", /the train <span class="tpb-by">typed by Mom/.test(root.innerHTML));
  W.tpbEdit("2027-01-16", "ava"); W.tpbF("The boat ride"); W.tpbSave();
  ok("a past day stays editable", JSON.stringify(Object.keys(last().val)) === JSON.stringify(["trips/book/t1/2027-01-16/ava"]) && last().val["trips/book/t1/2027-01-16/ava"].t === "The boat ride");
  W.tpbEdit("2027-01-16", "ava"); W.tpbSave();
  ok("Save with nothing changed writes nothing", writes.length === 2);
  W.tpbEdit("2027-01-16", "ava"); W.tpbF("   "); W.tpbSave();
  ok("emptying a line removes it", JSON.stringify(last().val) === JSON.stringify({ "trips/book/t1/2027-01-16/ava": null }));
  ok("put() refuses another trip, trips/list, another part, a whole node", refuse({ "trips/book/t2/2027-01-16/ava": {} }) && refuse({ "trips/list/t1/closed": true }) && refuse({ "trips/pack/t1/ava/x": null }) && refuse({ "trips/book": null }) && refuse({ "trips/wrap/t1": null }) && refuse({ "calendar/x": 1 }));
  ok("a long line is cut to the limit", (W.tpbEdit("2027-01-17", "mom"), W.tpbF("a".repeat(400)), W.tpbSave(), last().val["trips/book/t1/2027-01-17/mom"].t.length === T.MAX));
  fresh(); W.renderTripBook(root, C("dad", "dad")); emit("trips/book/t1", {});
  ok("Dad: his own line and the kids', not Mom's", /tpbEdit\('2027-01-18','dad'\)/.test(root.innerHTML) && /tpbEdit\('2027-01-18','dot'\)/.test(root.innerHTML) && !/tpbEdit\('2027-01-18','mom'\)/.test(root.innerHTML));
  W.tpbEdit("2027-01-18", "dot"); W.tpbF("Dot said: the duck"); W.tpbSave();
  ok("… a line he types for a kid records by:'dad'", last().val["trips/book/t1/2027-01-18/dot"].by === "dad");
  fresh(); TODAY = "2027-01-10"; W.renderTripBook(root, C("mom", "mom"));
  ok("before the trip: 'opens on the first day', no rows", /opens on the first day of the trip, Sat Jan 16/.test(root.innerHTML) && !/tpb-who/.test(root.innerHTML));
  fresh(); dryRun = true; W.renderTripBook(root, C("mom", "mom")); emit("trips/book/t1", {});
  W.tpbEdit("2027-01-18", "ben"); W.tpbF("x"); W.tpbSave();
  ok("?dryrun=1: nothing written to the database (the page still shows it)", writes.length === 0 && /<span class="tpb-t">x/.test(root.innerHTML));
  fresh(); W.renderTripBook(root, C("guest", "x"));
  ok("any other role: nothing drawn, nothing read", root.innerHTML === "" && subs.length === 0);
}

console.log("\n# 🖨 print the book");
{
  fresh(); W.renderTripBook(root, C("mom", "mom"));
  emit("trips/book/t1", { "2027-01-16": { ava: { t: "The boat <b>", by: "ava" } }, "2027-01-25": { mom: { t: "Home", by: "mom" } } });
  opened = null; W.tpbPrint();
  const H = opened && opened.html;
  ok("opens a plain document the way the other print views do (window.open + document.write)", !!H && /^<!doctype html>/.test(H));
  ok("a cover: trip name, place, dates", /<section class="pg cover">[\s\S]*Winter trip[\s\S]*A park town[\s\S]*Saturday, January 16 – Monday, January 25/.test(H));
  ok("a page for every day of the trip (10), each with the photo box", (H.match(/<section class="pg">/g) || []).length === 10 && (H.match(/glue a photo or draw here/g) || []).length === 10 && [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every(i => H.indexOf("Day " + i + " <span>") > 0));
  ok("each person's line (escaped), a blank to write on when there's none", /<div class="nm">Ava<\/div><div class="tx">The boat &lt;b&gt;<\/div>/.test(H) && (H.match(/class="blank"/g) || []).length === 60 - 2);
  ok("nothing clipped: no overflow:hidden, no fixed height — a full page grows instead of cutting", !/overflow\s*:\s*hidden/.test(H) && !/[^-]height\s*:\s*\d/.test(H.replace(/min-height:[^;}]+/g, "").replace(/\.blank\{[^}]*\}/, "")) && /size:letter/.test(H));
  ok("black-and-white: no colors but black, white and grey", !/#(?!000\b|fff\b|444\b)[0-9a-f]{3,6}\b/i.test(H.replace(/<body>[\s\S]*$/, "")));
}

console.log("\n# 🧭 wrap-up — grown-ups, from the home day");
{
  fresh(); W.renderTripBook(root, C("mom", "mom")); emit("trips/book/t1", {}); emit("trips/wrap/t1", {});
  ok("before the home day: a short line only, no boxes", /once you're home \(Mon Jan 25\)/.test(root.innerHTML) && !/tpb-w-do/.test(root.innerHTML));
  W.tpbWrapF("do", "x"); W.tpbWrapSave();
  ok("… and nothing can be saved", writes.length === 0);
  let closed = 0;
  fresh(); TODAY = "2027-01-25";
  W.renderTripBook(root, C("mom", "mom", { closeTrip: () => { closed++; }, packRows: { ava: [{ id: "r1", t: "Swimsuit", emoji: "👙" }, { id: "r2", t: "Hat" }], mom: [{ id: "r9", t: "Book" }] } }));
  emit("trips/book/t1", {}); emit("trips/wrap/t1", {});
  const h = root.innerHTML;
  ok("the home day: three boxes", ["Next time we&#39;d do differently", "Next time we&#39;d pack differently", "Next time we&#39;d spend differently"].every(l => h.indexOf(l) > 0) && /id="tpb-w-do"/.test(h) && /id="tpb-w-pack"/.test(h) && /id="tpb-w-spend"/.test(h));
  ok("no 'Mark this trip finished' until the wrap-up is saved", !/tpbFinish/.test(h));
  W.tpbWrapF("do", " Rest on day three "); W.tpbWrapF("pack", "Fewer shoes"); W.tpbWrapF("spend", "Snacks from home"); W.tpbWrapSave();
  ok("Save → ONE update: do, pack, spend and the day", writes.length === 1 && JSON.stringify(last().val) === JSON.stringify({ "trips/wrap/t1/do": "Rest on day three", "trips/wrap/t1/pack": "Fewer shoes", "trips/wrap/t1/spend": "Snacks from home", "trips/wrap/t1/at": "2027-01-25" }), last().val);
  W.tpbWrapSave();
  ok("saving again with nothing changed writes nothing", writes.length === 1 && /Nothing changed/.test(root.innerHTML));
  ok("each person going has the two lists; Mom's pack rows are offered as taps", (root.innerHTML.match(/class="tpb-pp"/g) || []).length === 6 && /tpbList\('ava','no','r_r1'\)">👙 Swimsuit/.test(root.innerHTML) && /tpbList\('mom','no','r_r9'\)/.test(root.innerHTML));
  W.tpbList("ava", "no", "r_r1");
  ok("tap a row → ONE path: lists/ava/no/r_r1 = its name", JSON.stringify(last().val) === JSON.stringify({ "trips/wrap/t1/lists/ava/no/r_r1": "Swimsuit" }) && /tpb-chip on" onclick="tpbList\('ava','no','r_r1'\)/.test(root.innerHTML));
  W.tpbList("ava", "no", "r_r1");
  ok("tap again → taken off", JSON.stringify(last().val) === JSON.stringify({ "trips/wrap/t1/lists/ava/no/r_r1": null }));
  const n = writes.length; W.tpbList("ava", "no", "r_nope"); W.tpbList("zed", "no", "r_r1"); W.tpbList("ava", "maybe", "r_r1");
  ok("a row that isn't theirs, a person not going, or a list that isn't one → nothing", writes.length === n);
  W.tpbListF("ben", "yes", "  Rain coat "); W.tpbListAdd("ben", "yes");
  const k = Object.keys(last().val)[0];
  ok("free typing (no pack rows for Ben) → ONE new item in his 'wished we had'", /^trips\/wrap\/t1\/lists\/ben\/yes\/w[a-z0-9]+$/.test(k) && last().val[k] === "Rain coat" && /Rain coat ✕/.test(root.innerHTML));
  ok("the finish button shows once saved; tapping it reports back through ctx.closeTrip (no trips/list write here)", /tpbFinish\(\)/.test(root.innerHTML) && (W.tpbFinish(), closed === 1) && !writes.some(w => Object.keys(w.val).some(p => /^trips\/list/.test(p))) && /This trip is finished/.test(root.innerHTML));
  fresh(); TODAY = "2027-01-25"; W.renderTripBook(root, C("dad", "dad")); emit("trips/wrap/t1", { do: "x", at: "2027-01-25" });
  ok("Dad sees the wrap-up too; no closeTrip handed in → no finish button", /id="tpb-w-do"/.test(root.innerHTML) && !/tpbFinish/.test(root.innerHTML));
  fresh(); TODAY = "2027-01-25"; W.renderTripBook(root, C("kid", "ava"));
  ok("a kid never sees the wrap-up, and can't write it", !/Wrap-up|tpb-w-/.test(root.innerHTML) && (W.tpbWrapF("do", "x"), W.tpbWrapSave(), W.tpbListF("ava", "yes", "x"), W.tpbListAdd("ava", "yes"), writes.length === 0));
}

console.log("\n# the file");
{
  const low = (SRC + fs.readFileSync(__filename, "utf8").split("\n").filter(l => l.indexOf("no Howe names") < 0).join("\n")).toLowerCase();
  ok("no Howe names or places (tripbook.js and this test)", !["lincoln", "ellis", "lucy", "julian", "adrienne", "disney", "magicband", "spencer", "savannah", "orlando"].some(w => low.indexOf(w) >= 0));
  ok("no 🔀", SRC.indexOf("\u{1F500}") < 0);
  ok("no photo is stored (no storage, no image data)", !/firebase\.storage|storage\(\)|data:image|toDataURL/.test(SRC));
  ok("writes only through put() → db.ref().update (no set/remove/push)", !/\.(set|remove|push|transaction)\(/.test(SRC.replace(/^\s*\/\/.*$/gm, "").replace(/\b(bRefs|L)\.push\(/g, "")) && (SRC.match(/db\.ref\(\)\.update\(/g) || []).length === 1);
  ok("the marked block is there", SRC.indexOf("// TRIPBOOK_START") > 0 && SRC.indexOf("// TRIPBOOK_END") > SRC.indexOf("// TRIPBOOK_START"));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
