// 🚗 TRIPPAGES — printed road-trip pages per kid (Trip planner slice 11; DESIGN_trip_planner_2026-11-30.md §2.3, §3.6).
// Runs the REAL notebooks.js on a made-up family (four kids, one per grade band) and a made-up trip; no real names or places.
//  · pure: the same input gives the same pages, byte for byte; bingo differs between two kids and is stable for one kid
//  · every band gives 4–6 pages; the document is the family page + every kid's pages, the kid's name on each of their pages
//  · the pages carry the trip's own stop names, place and start — and no name or place that was not in the input
//  · the math page gives the stretches and NEVER an answer (totals, gallons, cost, speed, arrival time)
//  · a leg with no stops (and a leg with nothing at all) still prints, with blank "our stops" rows
//  · nothing touches a database or storage; window.tripPagesPrint exists and is safe with missing pieces
// Page overflow (8.5×11in, clipped silently) is measured in headless Chrome — see the hand-over note; this file checks content.
//   run: node test_trip_pages.js
const fs = require("fs"), path = require("path");
const nbSrc = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };

// every touch of a database, storage or the network is recorded (and fails the test)
const touched = [];
const trap = name => new Proxy(function () {}, { get(t, k) { touched.push(name + "." + String(k)); return trap(name + "." + String(k)); }, apply() { touched.push(name + "()"); return trap(name + "()"); } });
const load = () => {
  const w = { db: trap("db"), firebase: trap("firebase"), localStorage: trap("localStorage"), fetch: trap("fetch") };
  (new Function("window", "document", "db", "firebase", "localStorage", "fetch", nbSrc))(w, {}, w.db, w.firebase, w.localStorage, w.fetch);
  return w;
};
const W = load(), NB = W.HoweNotebooks;
const text = h => String(h).replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&quot;/g, '"').replace(/\s+/g, " ");
const block = (() => { const a = nbSrc.indexOf("// TRIPPAGES_START"), b = nbSrc.indexOf("// TRIPPAGES_END"); return a >= 0 && b > a ? nbSrc.slice(a, b) : ""; })();

const KIDS = [
  { id: "kq1", name: "Pip", kind: "kid", band: "little" },
  { id: "kq2", name: "Wren", kind: "kid", band: "early" },
  { id: "kq3", name: "Rowan", kind: "kid", band: "middle" },
  { id: "kq4", name: "Sage", kind: "kid", band: "upper" }
];
const CTX = { tid: "trZ9", trip: { name: "Snowy lake getaway", place: "Bluewater Cabins", from: "Oakvale" }, days: { start: "2026-12-19", end: "2026-12-27", home: "2026-12-27", n: 9 },
  people: [{ id: "pm", name: "Parent One", kind: "mom" }, { id: "pd", name: "Parent Two", kind: "dad" }].concat(KIDS), role: "mom", me: "pm" };
const LEG = { date: "2026-12-18", leave: "07:10", miles: 437, mpg: 23, gas: 3.17, last: 64,
  stops: { sB: { name: "Juniper Rest Area", kind: "bathroom", mins: 15, leg: 97 }, sA: { name: "Thistle Picnic Grove", kind: "food", mins: 45, leg: 83, note: "bring the cooler" },
    sC: { name: "Copperline Fuel", kind: "gas", mins: 30, leg: 121 }, sDead: null },
  order: ["sB", "sA", "sDead", "sC"] };
const STOPS = ["Juniper Rest Area", "Thistle Picnic Grove", "Copperline Fuel"];

console.log("TRIPPAGES block and wiring");
ok("the block is marked TRIPPAGES_START … TRIPPAGES_END", block.length > 1000);
ok("HoweNotebooks exposes tripPages / tripPagesDoc / tripFamilyPage", typeof NB.tripPages === "function" && typeof NB.tripPagesDoc === "function" && typeof NB.tripFamilyPage === "function");
ok("window.tripPagesPrint exists", typeof W.tripPagesPrint === "function");
ok("the block never names db / firebase / storage / fetch / a write", !/\bdb\b|firebase|localStorage|sessionStorage|fetch\(|\.ref\(|\.set\(|\.update\(|\.remove\(|XMLHttpRequest/.test(block.replace(/^\s*\/\/.*$/gm, "")));

console.log("pure: same input → same pages");
const docA = NB.tripPagesDoc(CTX, LEG), docB = NB.tripPagesDoc(JSON.parse(JSON.stringify(CTX)), JSON.parse(JSON.stringify(LEG)));
ok("the document is the same twice, byte for byte", docA === docB && docA.length > 10000);
KIDS.forEach(k => ok(k.band + ": the same kid's pages are the same twice", JSON.stringify(NB.tripPages(k, CTX.trip, LEG, { tid: CTX.tid })) === JSON.stringify(NB.tripPages(Object.assign({}, k), Object.assign({}, CTX.trip), JSON.parse(JSON.stringify(LEG)), { tid: CTX.tid }))));
const legCopy = JSON.stringify(LEG), ctxCopy = JSON.stringify(CTX);
NB.tripPagesDoc(CTX, LEG);
ok("the input is not changed", JSON.stringify(LEG) === legCopy && JSON.stringify(CTX) === ctxCopy);

console.log("bands: 4–6 pages each, plus the family page");
const pagesOf = h => (String(h).match(/<div class="page"/g) || []).length;
const byBand = {};
KIDS.forEach(k => {
  const P = NB.tripPages(k, CTX.trip, LEG, { tid: CTX.tid }); byBand[k.band] = P;
  ok(k.band + ": " + P.length + " pages (4–6)", P.length >= 4 && P.length <= 6);
  ok(k.band + ": each item is one page", P.every(p => pagesOf(p) === 1));
  ok(k.band + ": the kid's name is on every page", P.every(p => text(p).includes(k.name)));
  const others = KIDS.filter(o => o !== k).map(o => o.name);
  ok(k.band + ": no other kid's name on this kid's pages", P.every(p => others.every(n => !text(p).includes(n))));
});
const want = { little: ["road", "find", "tally", "window"], early: ["bingo", "line", "abc", "sign"], middle: ["route", "plates", "want", "twenty"], upper: ["math", "log", "truths", "plan"] };
Object.keys(want).forEach(b => ok(b + ": the band's own pages, in order", JSON.stringify(byBand[b].map(p => (/data-tp-page="([^"]+)"/.exec(p) || [])[1])) === JSON.stringify(want[b]), byBand[b].map(p => (/data-tp-page="([^"]+)"/.exec(p) || [])[1])));
ok("a kid with no band gets the middle pages", JSON.stringify(NB.tripPages({ id: "x", name: "Nobody" }, CTX.trip, LEG).map(p => /data-tp-page="([^"]+)"/.exec(p)[1])) === JSON.stringify(want.middle));
ok("the document = family page + every kid's pages (" + pagesOf(docA) + ")", pagesOf(docA) === 1 + KIDS.reduce((n, k) => n + NB.tripPages(k, CTX.trip, LEG).length, 0));
ok("the family page comes first", docA.indexOf('data-tp-page="family"') >= 0 && docA.indexOf('data-tp-page="family"') < docA.indexOf('data-tp-page="road"'));
ok("parents get no pages of their own", !text(docA).includes("Parent One") && !text(docA).includes("Parent Two"));
ok("kids come in the order of ctx.people", ["road", "bingo", "route", "math"].map(k => docA.indexOf('data-tp-page="' + k + '"')).every((x, i, a) => x > 0 && (i === 0 || x > a[i - 1])));

console.log("filled from the trip's own data");
const fam = NB.tripFamilyPage(CTX, LEG), famT = text(fam);
ok("the family page lists the stops in the leg's order (dead ids skipped)", STOPS.map(s => famT.indexOf(s)).every((x, i, a) => x >= 0 && (i === 0 || x > a[i - 1])));
ok("the family page has the start, the place, the date, the leave time and the miles", ["Oakvale", "Bluewater Cabins", "Friday, December 18", "7:10 AM", "about 437 miles"].every(s => famT.includes(s)), famT.slice(0, 400));
ok("the family page has three car games", (fam.match(/I Spy|The Alphabet Game|Story Chain/g) || []).length === 3);
ok("the family page's time boxes are empty (no clock worked out)", !/\b(8|9|10|11|12|1|2|3|4):\d\d\s?(AM|PM)/.test(famT.replace("7:10 AM", "")));
["little", "early", "middle", "upper"].forEach(b => {
  const stopPage = byBand[b][b === "little" ? 0 : b === "early" ? 1 : b === "middle" ? 0 : 1];
  ok(b + ": the stop page carries every stop name", STOPS.every(s => text(stopPage).includes(s)));
});
ok("the trip name is on every page", docA.split('<div class="page"').slice(1).every(p => p.includes("Snowy lake getaway")));
ok("middle: three things I want to see at the trip's place", text(byBand.middle[2]).includes("Three things I want to see at Bluewater Cabins"));
const homeLeg = Object.assign(JSON.parse(legCopy), { which: "home" });
const homeDoc = text(NB.tripPagesDoc(CTX, homeLeg));
ok("the way home starts at the place and ends at home", homeDoc.includes("Bluewater Cabins → Oakvale") && homeDoc.includes("The drive home") && homeDoc.includes("Three things I loved at Bluewater Cabins"));
// no name or place that was not in the input: every capitalised word on the pages is in the input or in the pages' own fixed words
const INPUT = JSON.stringify(CTX) + JSON.stringify(LEG);
const FIXED = new Set(("Road Trip Name For Everyone Color Find Count Out My Draw The Look When Make At Every Find Write Spot How Which Hardest Best Fill Work Blanks Keep Two Then Who Where If Sketch What Why " +
  "Leave Arrive Stop State Note Time Round Got There Left We Our Car Games I Spy Alphabet Game Story Chain One Play Q Z Pick Guess Silly Twenty Questions Questions Twenty " +
  "BINGO Four It A B C D E F G H J K L M N O P R S T U V W X Y Bingo Crossed Line Hunt Sign Route License Plates Three Things Want See To Trip Math Travel Log Truths Lie Plan Stops In Order " +
  "Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February March April May June July August September October November December AM PM End Start Lie " +
  "Welcome Follow Remember Show Spot Make Pitch Circle Between And How Gas Our Gallons Miles MPG ROUND WHO WHAT GOT MY THE NOTE TIME PLACE ODOMETER MILE MARKER STATE TALLY FROM DRIVING STOP THERE MILES WE OUR CAR GAS COSTS LEAVE AT WHOLE DRIVE WORK MARKS HOW MANY QUESTIONS PICKED IT WAS GUESS WHOSE TURN LIE START END MADE STOPS IN ORDER LEFT WRITE THEM IT BINGO STOP ABOUT MIN TO FOR NAME OUR " +
  "Whoever Call GETS Favorite Kids Corner Getting Road-trip Nothing Add Is Hi Yes No Q Twenty I'm Pages").split(/\s+/));
const caps = new Set((text(docA + NB.tripPagesDoc(CTX, homeLeg)).match(/\b[A-Z][A-Za-z'’-]+/g) || []).filter(w => !FIXED.has(w) && !INPUT.includes(w)));
ok("no name or place on the pages that was not in the input", caps.size === 0, [...caps]);
const REAL = ["Spencer", "Disney", "Orlando", "Savannah", "Buc", "EPCOT", "Georgia", "Florida", "Carolina", "Julian", "Lincoln", "Ellis", "Lucy", "Howe", "Adrienne", "Peach"];
ok("no real family name or place baked into the block", REAL.every(r => !block.includes(r)), REAL.filter(r => block.includes(r)));

console.log("the trip's math: given numbers, never an answer");
const math = byBand.upper[0], mathT = text(math), docT = text(docA);
const drive = 97 + 83 + 121 + 64, stay = 15 + 45 + 30, gal = 437 / 23, cost = gal * 3.17, hrs = drive / 60, arrive = 7 * 60 + 10 + drive + stay;
const clock = m => ((Math.floor(m / 60) % 12) || 12) + ":" + String(m % 60).padStart(2, "0");
const ANSWERS = [String(drive), Math.floor(hrs) + " h " + (drive % 60), String(stay), String(Math.round(gal)), gal.toFixed(1), String(Math.round(cost)), cost.toFixed(2), String(Math.round(437 / hrs)), (437 / hrs).toFixed(1), clock(arrive)];
ok("the stretches' minutes are given (97, 83, 121, 64) and the stops' (15, 45, 30)", ["97", "83", "121", "64", "15", "45", "30"].every(n => new RegExp("\\b" + n + "\\b").test(mathT)));
ok("the givens are there: leave, miles, mpg, price", ["7:10 AM", "about 437 miles", "23 mpg", "$3.17 a gallon"].every(s => mathT.includes(s)));
ANSWERS.forEach(a => ok("no answer “" + a + "” on the math page or anywhere in the document", !new RegExp("(^|[^0-9.:$])\\$?" + a.replace(/[.$]/g, "\\$&") + "(?![0-9])").test(mathT) && !new RegExp("(^|[^0-9.:$])\\$?" + a.replace(/[.$]/g, "\\$&") + "(?![0-9])").test(docT)));
const bare = text(NB.tripPages(KIDS[3], CTX.trip, { stops: LEG.stops, order: LEG.order })[0]);
ok("missing miles / mpg / price / leave → blanks to fill from the dashboard, the driver or the pump", ["trip meter at the end", "mpg — ask the driver", "$ — the gas-station sign", "the clock"].every(s => bare.includes(s)) && !/about \d+ miles/.test(bare));
const perMiles = JSON.parse(legCopy); perMiles.stops.sB.miles = 112; perMiles.stops.sA.miles = 96; perMiles.stops.sC.miles = 141;
const pmT = text(NB.tripPages(KIDS[3], CTX.trip, perMiles)[0]), pmDoc = text(NB.tripPagesDoc(CTX, perMiles));
ok("stretch miles given → the whole drive's miles are NOT printed anywhere (it would hand over the sum)", ["112", "96", "141"].every(n => pmT.includes(n)) && !/\b437\b/.test(pmDoc) && pmT.includes("add the stretches"));
const sleepLeg = JSON.parse(legCopy); sleepLeg.stops.sA.kind = "sleep";
const slT = text(NB.tripPages(KIDS[3], CTX.trip, sleepLeg)[0]);
ok("an overnight stop → no arrival-time question, a per-day one instead", slT.includes("overnight") && slT.includes("each day") && !slT.includes("What time will we get there"));

console.log("bingo: per kid");
const cellsOf = h => ((/data-tp-bingo="1"[\s\S]*$/.exec(h) || [""])[0].match(/font-size:16px;font-weight:700;text-align:center;line-height:1.1">([^<]+)</g) || []).map(s => s.replace(/.*>/, "").replace(/<$/, ""));
const b1 = cellsOf(byBand.early[0]), twin = cellsOf(NB.tripPages(Object.assign({}, KIDS[1], { id: "kq9", name: "Fern" }), CTX.trip, LEG, { tid: CTX.tid })[0]);
ok("the card has 16 different squares", b1.length === 16 && new Set(b1).size === 16, b1);
ok("two kids' cards differ", b1.join() !== twin.join(), [b1, twin]);
ok("one kid's card is the same every print", b1.join() === cellsOf(NB.tripPages(KIDS[1], CTX.trip, LEG, { tid: CTX.tid })[0]).join());
ok("internal bingo: stable and different by seed", NB._internal.trip.bingo("a").join() === NB._internal.trip.bingo("a").join() && NB._internal.trip.bingo("a").join() !== NB._internal.trip.bingo("b").join());

console.log("a leg with no stops");
["none", "nothing"].forEach(kind => {
  const leg = kind === "none" ? { date: "2026-12-19", stops: {} } : undefined;
  let doc = "", err = null; try { doc = NB.tripPagesDoc(CTX, leg); } catch (e) { err = e.message; }
  ok(kind + ": the document prints (" + pagesOf(doc) + " pages)", !err && pagesOf(doc) === pagesOf(docA), err);
  ok(kind + ": blank 'our stops' rows to fill in", /OUR STOPS — WRITE THEM IN/.test(doc) && /OUR STOP 1/.test(doc));
  ok(kind + ": no 'undefined' / 'null' / 'NaN' printed", !/\bundefined\b|\bnull\b|\bNaN\b/.test(text(doc)));
});
let solo = ""; try { solo = NB.tripPagesDoc({ trip: {}, people: [{ id: "z", kind: "kid", name: "Z", band: "upper" }] }, {}); } catch (e) { solo = "ERR " + e.message; }
ok("no trip name / place / from: still prints, with plain words", pagesOf(solo) === 5 && text(solo).includes("Our trip") && !/\bundefined\b|\bnull\b|\bNaN\b/.test(text(solo)));
ok("no undefined / null / NaN anywhere in the full document", !/\bundefined\b|\bnull\b|\bNaN\b/.test(docT));
const many = JSON.parse(legCopy); many.stops = {}; many.order = []; for (let i = 0; i < 20; i++) { many.stops["m" + i] = { name: "Waypoint " + i, kind: "bathroom", mins: 15, leg: 40 }; many.order.push("m" + i); }
const manyDoc = NB.tripPagesDoc(CTX, many);
ok("20 stops: the lists are capped with “+ N more”", (manyDoc.match(/\+ \d+ more stop/g) || []).length >= 3 && pagesOf(manyDoc) === pagesOf(docA));

console.log("print: safe, writes nothing");
let built = null; W.ucPrintWin = b => { built = b(); };
ok("tripPagesPrint with no ctx → false, nothing opened", W.tripPagesPrint() === false && built === null);
ok("tripPagesPrint(ctx, leg) → the unit pages' print window gets the document", W.tripPagesPrint(CTX, LEG) === true && built === docA);
built = null; ok("tripPagesPrint(ctx) with no leg → prints blank-stop pages", W.tripPagesPrint(CTX) === true && /OUR STOPS — WRITE THEM IN/.test(built));
built = null; ok("tripPagesPrint({}) (no trip, no people) → the family page only", W.tripPagesPrint({}, null) === true && pagesOf(built) === 1);
delete W.ucPrintWin;
let wrote = ""; W.open = () => ({ document: { open() {}, write(s) { wrote += s; }, close() {} } });
ok("no ucPrintWin → its own window, the same document + print", W.tripPagesPrint(CTX, LEG) === true && wrote.includes('data-tp-page="family"') && wrote.includes("window.print()"));
W.open = () => null; ok("a blocked pop-up → false, no throw", W.tripPagesPrint(CTX, LEG) === false);
delete W.open; ok("no window.open at all → false, no throw", W.tripPagesPrint(CTX, LEG) === false);
W.ucPrintWin = () => { throw new Error("boom"); }; ok("an opener that throws → false, no throw", W.tripPagesPrint(CTX, LEG) === false);
ok("no database, storage or network was touched by any of it", touched.length === 0, touched.slice(0, 5));

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
