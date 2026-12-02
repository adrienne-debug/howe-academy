// 🌱 GARDENPACK_NC_CENTRAL — the checker for Garden step 0 (PLAN_garden_2026-12-01.md §5; her "Yes, start step 0", 2026-12-01).
// gardenpack_nc_central.js holds NC State AG-756-01 Table 1 (all 56 rows) as data plus the non-NC-State `more` numbers.
// Nothing in the app loads it yet, so this test only checks the data and its helpers:
//   · the pack's shape: 56 crops, unique kebab-case ids, 24 cells each using only the table's codes, every row planted at
//     least once, the 7 ** rows have no seed cell, every code a row uses has its days figure;
//   · a known-answer list of 19 rows, every cell checked by eye on the PDF page images (pages 3–5) on 2026-12-01, plus their
//     days and spacing, and a few derived windows;
//   · windows(): well-formed (real MM-DD dates, from ≤ to, season spring|fall, how matches code), and turning the windows
//     back into cells gives exactly the row's cells (nothing lost, nothing invented);
//   · `more`: every value has a source code from the file's own list and a valid sureness; "read" only from an opened source
//     (never a page the research had only a tool summary of); "quoted" only from a summary, snippet or opened source; the
//     numbers are sane (min ≤ max …);
//   · the file is pure data: no db., fetch(, setInterval, setTimeout, document. or localStorage; it registers on
//     window.HA_GARDEN_PACKS in a browser-like sandbox without disturbing another pack; index.html and sw.js don't name it.
//   run: node test_garden_pack.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const FILE = path.join(__dirname, "gardenpack_nc_central.js");
const RAW = fs.readFileSync(FILE, "utf8");
const P = require(FILE);
const COLS = ["01-01","01-15","02-01","02-15","03-01","03-15","04-01","04-15","05-01","05-15","06-01","06-15",
              "07-01","07-15","08-01","08-15","09-01","09-15","10-01","10-15","11-01","11-15","12-01","12-15"];
const CODES = ["S", "T", "B", "C", "Tu"];
const MDAYS = [31,28,31,30,31,30,31,31,30,31,30,31];
const validMD = s => { const m = /^(\d\d)-(\d\d)$/.exec(s); if (!m) return false; const mo = +m[1], d = +m[2]; return mo >= 1 && mo <= 12 && d >= 1 && d <= MDAYS[mo - 1]; };
const crops = P.crops || [];

console.log("── 1 · the pack ──");
ok("id nc-central, region, name", P.id === "nc-central" && P.region === "North Carolina, central (Piedmont)" && typeof P.name === "string" && P.name.length > 0);
ok("source: AG-756-01, title, NC State URL, read on a date", P.source && P.source.pub === "AG-756-01" && /Central North Carolina Planting Calendar/.test(P.source.title)
  && /^https:\/\/content\.ces\.ncsu\.edu\/central-north-carolina-planting-calendar/.test(P.source.url) && /^\d{4}-\d\d-\d\d$/.test(P.source.read || ""), P.source);
ok("cols = the 24 half-month starts Jan 1 … Dec 15, MM-DD", JSON.stringify(P.cols) === JSON.stringify(COLS), P.cols);
ok("seedlingWeeks = NC State's 6–8 weeks", JSON.stringify(P.seedlingWeeks) === "[6,8]");
ok("exactly 56 crops (the 56 rows of Table 1)", crops.length === 56, crops.length);
const ids = crops.map(c => c.id);
ok("ids unique", new Set(ids).size === ids.length, ids.filter((x, i) => ids.indexOf(x) !== i));
ok("ids are kebab-case", ids.every(i => /^[a-z]+(-[a-z]+)*$/.test(i)), ids.filter(i => !/^[a-z]+(-[a-z]+)*$/.test(i)));
ok("every crop has name, emoji, family, kind, cool", crops.every(c => c.name && c.emoji && /^[A-Z][a-z]+aceae$/.test(c.family) && ["vegetable", "herb", "perennial"].indexOf(c.kind) >= 0 && typeof c.cool === "boolean"),
  crops.filter(c => !(c.name && c.emoji && /aceae$/.test(c.family) && typeof c.cool === "boolean")).map(c => c.id));
ok("familySrc is N2 / N3 (in the source list) or botany", crops.every(c => c.familySrc === "botany" || (P.sources[c.familySrc] && /^N[23]$/.test(c.familySrc))), crops.map(c => c.familySrc));
ok("byId finds a crop and returns null for an unknown id", P.byId("tomato") === crops.find(c => c.id === "tomato") && P.byId("nope") === null);

console.log("── 2 · the NC State cells ──");
const cellOk = c => c === "" || (() => { const p = c.split(","); return p.every(x => CODES.indexOf(x) >= 0) && new Set(p).size === p.length; })();
ok("every crop's ncs.cells has exactly 24 strings", crops.every(c => c.ncs && Array.isArray(c.ncs.cells) && c.ncs.cells.length === 24 && c.ncs.cells.every(x => typeof x === "string")),
  crops.filter(c => !(c.ncs && c.ncs.cells && c.ncs.cells.length === 24)).map(c => c.id));
const badCells = []; crops.forEach(c => (c.ncs.cells || []).forEach((x, i) => { if (!cellOk(x)) badCells.push(c.id + "@" + COLS[i] + "=" + x); }));
ok("cells use only S, T, B, C, Tu (comma-joined, no spaces, no repeats)", badCells.length === 0, badCells);
ok("every crop has at least one non-empty cell", crops.every(c => c.ncs.cells.some(x => x !== "")), crops.filter(c => !c.ncs.cells.some(x => x)).map(c => c.id));
const ind = crops.filter(c => c.ncs.indoorsOnly === true).map(c => c.id).sort();
ok("indoorsOnly (**) crops have no S cell", crops.filter(c => c.ncs.indoorsOnly).every(c => c.ncs.cells.every(x => P.codesOf(x).indexOf("S") < 0)),
  crops.filter(c => c.ncs.indoorsOnly && c.ncs.cells.some(x => /S/.test(x))).map(c => c.id));
ok("…and they are exactly the 7 rows marked ** (Brussels sprouts, cabbage, celery, eggplant, pac choi, peppers, tomatoes)",
  JSON.stringify(ind) === JSON.stringify(["brussels-sprouts", "cabbage", "celery", "eggplant", "pac-choi", "pepper", "tomato"]), ind);
ok("indoorsOnly is a boolean on every row", crops.every(c => typeof c.ncs.indoorsOnly === "boolean"));
const noDays = []; crops.forEach(c => { const used = new Set(); c.ncs.cells.forEach(x => P.codesOf(x).forEach(k => used.add(k))); used.forEach(k => { if (!(c.ncs.days && c.ncs.days[k])) noDays.push(c.id + ":" + k); }); });
ok("every code a row uses has its days-to-harvest figure", noDays.length === 0, noDays);
ok("days keys are table codes; values are printed figures", crops.every(c => Object.keys(c.ncs.days).every(k => CODES.indexOf(k) >= 0) && Object.values(c.ncs.days).every(v => /^\d+(–\d+)?( (year|years|months))?$/.test(v))),
  crops.filter(c => !Object.values(c.ncs.days).every(v => /^\d+(–\d+)?( (year|years|months))?$/.test(v))).map(c => c.id + JSON.stringify(c.ncs.days)));
ok("space is the printed inches (a number or a range)", crops.every(c => /^\d+(–\d+)?$/.test(c.ncs.space)), crops.filter(c => !/^\d+(–\d+)?$/.test(c.ncs.space)).map(c => c.id));
ok("no crop row carries check:true (all three readings agreed on every cell, 2026-12-01)", crops.every(c => !c.ncs.check && !c.check));

console.log("── 3 · known answers, checked on the page images ──");
// "col code, col code, …" with col = month + day; every cell not listed is empty
const MON = { Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06", Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12" };
function expand(spec) {
  const cells = Array(24).fill("");
  spec.split(/\s*;\s*/).filter(Boolean).forEach(part => {
    const m = /^(\w{3}) (\d+)(?:–(\w{3}) (\d+))? (.+)$/.exec(part);
    const a = COLS.indexOf(MON[m[1]] + "-" + String(m[2]).padStart(2, "0")), b = m[3] ? COLS.indexOf(MON[m[3]] + "-" + String(m[4]).padStart(2, "0")) : a;
    if (a < 0 || b < 0) throw new Error("bad spec " + part);
    for (let i = a; i <= b; i++) cells[i] = m[5];
  });
  return cells;
}
const KNOWN = {   // ranges are cell STARTS ("Apr 15–Jun 15 T" = the Apr 15, May 1, May 15, Jun 1 and Jun 15 cells)
  "tomato":         ["Apr 15–Jul 1 T; Aug 1 T", { T: "75–85", S: "125–135" }, "18", true],     // the Jul 15 cell is empty
  "pepper":         ["Apr 15–Jun 1 T; Aug 1 T", { T: "75–80", S: "145–150" }, "18", true],
  "broccoli":       ["Feb 15–Apr 1 T; Aug 1–Sep 1 T", { T: "70–80" }, "18", false],
  "cabbage":        ["Feb 1–Apr 1 T; Jul 15–Sep 1 T", { T: "63–75", S: "90–120" }, "12", true],
  "pea-bush":       ["Jan 1–Apr 1 S; Aug 1–Sep 15 S", { S: "54–60" }, "4", false],
  "pea-vining":     ["Jan 1–Apr 1 S; Aug 1–Sep 15 S", { S: "54–72" }, "2–3", false],
  "onion-bulb":     ["Jan 1–Feb 15 S; Mar 1–Mar 15 S,B; Aug 1–Dec 15 S", { B: "75–105", S: "90–120" }, "4", false],
  "garlic":         ["Sep 15–Nov 15 B", { B: "180–210" }, "4–6", false],
  "spinach":        ["Feb 15–Jun 15 S; Aug 1–Oct 1 S", { S: "50–60" }, "6", false],
  "lettuce-head":   ["Feb 1–Mar 1 S; Mar 15–Apr 15 T; Aug 15–Sep 1 S; Sep 15–Oct 1 T", { T: "45–60", S: "70–85" }, "10", false],
  "carrot":         ["Feb 1–Mar 15 S; Jun 15–Sep 1 S", { S: "75–80" }, "2", false],
  "sweet-potato":   ["May 1–Jul 1 T", { T: "95–125" }, "10", false],
  "okra":           ["May 1–May 15 S,T; Aug 1–Aug 15 S", { T: "18–28", S: "60–70" }, "12", false],
  "cucumber":       ["Apr 15–Aug 1 S,T", { T: "28–37", S: "56–65" }, "12", false],
  "kale":           ["Feb 15–Jun 15 S,T; Aug 1–Sep 15 S,T", { T: "14–22", S: "40–50" }, "6", false],
  "potato":         ["Feb 15–Mar 15 Tu", { Tu: "95–120" }, "10", false],
  "lima-bean-pole": ["Apr 15–Jun 1 S; Jul 15 S", { S: "75–95" }, "6", false],
  "onion-green":    ["Feb 1–Feb 15 S; Mar 1–Mar 15 S,T; Aug 15 T; Sep 1 S,T", { T: "42–56", S: "60–70" }, "1–2", false],
  "squash-summer":  ["Apr 1–Aug 1 S,T", { T: "30–40", S: "50–60" }, "24", false],   // the PDF's "S. T" typo cell (May 1) is S,T
};
Object.keys(KNOWN).forEach(id => {
  const c = P.byId(id), [spec, days, space, ind] = KNOWN[id];
  const want = expand(spec);
  ok(id + ": all 24 cells as on the page", !!c && JSON.stringify(c.ncs.cells) === JSON.stringify(want), c && COLS.map((k, i) => c.ncs.cells[i] !== want[i] ? k + " " + c.ncs.cells[i] + "≠" + want[i] : "").filter(Boolean));
  ok(id + ": days " + JSON.stringify(days) + ", " + space + " in, ** " + ind, !!c && JSON.stringify(c.ncs.days) === JSON.stringify(days) && c.ncs.space === space && c.ncs.indoorsOnly === ind, c && [c.ncs.days, c.ncs.space, c.ncs.indoorsOnly]);
});
ok("19 known-answer rows (at least 15 asked)", Object.keys(KNOWN).length >= 15);
const W = id => P.windows(P.byId(id)).map(w => w.how + " " + w.season + " " + w.from + "→" + w.to + (w.wrap ? " wrap" : "")).join(" | ");
ok("windows: tomato = transplant spring Apr 15→Jul 14, fall Aug 1→Aug 14", W("tomato") === "transplant spring 04-15→07-14 | transplant fall 08-01→08-14", W("tomato"));
ok("windows: bush snap beans never break through the summer → ONE spring window Mar 15→Sep 30", W("snap-bean-bush") === "seed spring 03-15→09-30", W("snap-bean-bush"));
ok("windows: carrots' second window opens Jun 15 and is fall", W("carrot") === "seed spring 02-01→03-31 | seed fall 06-15→09-14", W("carrot"));
ok("windows: bulb onion seed runs across New Year → two wrap pieces; sets Mar 1→Mar 31", W("onion-bulb") === "seed spring 01-01→03-31 wrap | bulb spring 03-01→03-31 | seed fall 08-01→12-31 wrap", W("onion-bulb"));
ok("windows: broccoli Feb 15→Apr 14 and Aug 1→Sep 14 (Feb 15 cell ends Feb 28)", W("broccoli") === "transplant spring 02-15→04-14 | transplant fall 08-01→09-14", W("broccoli"));
ok("windows: an S,T cell gives a seed AND a transplant window (cucumber Apr 15→Aug 14)", W("cucumber") === "seed spring 04-15→08-14 | transplant spring 04-15→08-14", W("cucumber"));
ok("windows: garlic bulbs fall Sep 15→Nov 30", W("garlic") === "bulb fall 09-15→11-30", W("garlic"));

console.log("── 4 · windows() on every row ──");
const HOW = { S: "seed", T: "transplant", B: "bulb", C: "crown", Tu: "tuber" };
const wbad = [], rtBad = [];
crops.forEach(c => {
  const ws = P.windows(c);
  if (!ws.length) wbad.push(c.id + ": no windows");
  ws.forEach(w => {
    if (!validMD(w.from) || !validMD(w.to) || !(w.from <= w.to) || ["spring", "fall"].indexOf(w.season) < 0 || HOW[w.code] !== w.how) wbad.push(c.id + " " + JSON.stringify(w));
    if (w.season !== (w.from < "06-15" ? "spring" : "fall")) wbad.push(c.id + " season " + JSON.stringify(w));
    if (COLS.indexOf(w.from) < 0) wbad.push(c.id + " from is not a column start " + w.from);
  });
  // windows → cells round trip
  const back = Array(24).fill(null).map(() => []);
  ws.forEach(w => { for (let i = 0; i < 24; i++) if (COLS[i] >= w.from && COLS[i] <= w.to) back[i].push(w.code); });
  const want = c.ncs.cells.map(x => P.codesOf(x).slice().sort().join(","));
  const got = back.map(a => a.slice().sort().join(","));
  if (JSON.stringify(want) !== JSON.stringify(got)) rtBad.push(c.id);
  // same-code windows never touch (they would have been joined), except the wrap pair at the year's ends
  CODES.forEach(k => { const v = ws.filter(w => w.code === k); for (let i = 1; i < v.length; i++) { const prevEndCol = COLS.indexOf(v[i - 1].to.slice(0, 3) + (v[i - 1].to.slice(3) === "14" ? "01" : "15")); if (COLS[prevEndCol + 1] === v[i].from) wbad.push(c.id + " unjoined " + k + " " + v[i].from); } });
  const wr = ws.filter(w => w.wrap); if (wr.length && !(wr.length === 2 && wr.some(w => w.from === "01-01") && wr.some(w => w.to === "12-31"))) wbad.push(c.id + " wrap " + JSON.stringify(wr));
});
ok("every window is well-formed: real MM-DD dates, from ≤ to, from on a column start, season by the Jun 15 rule, how = code", wbad.length === 0, wbad.slice(0, 8));
ok("windows → cells gives back every row's cells exactly", rtBad.length === 0, rtBad);
ok("only bulb onion wraps across New Year", crops.filter(c => P.windows(c).some(w => w.wrap)).map(c => c.id).join() === "onion-bulb");
ok("windows() of nothing is []", JSON.stringify(P.windows(null)) === "[]" && JSON.stringify(P.windows({})) === "[]");
// made-up rows for the edges no real row reaches (no real window ends in the Feb 15 cell)
const fake = spec => ({ ncs: { cells: expand(spec) } });
const FW = spec => P.windows(fake(spec)).map(w => w.code + " " + w.season + " " + w.from + "→" + w.to + (w.wrap ? " wrap" : "")).join(" | ");
ok("made-up row: a Feb 15 cell ends Feb 28", FW("Feb 15 S") === "S spring 02-15→02-28", FW("Feb 15 S"));
ok("made-up row: each month's 15th cell ends on its last day (Apr 30, Jun 30, Sep 30, Nov 30, Dec 31)",
  FW("Apr 15 S; Jun 15 T; Sep 15 B; Nov 15 C; Dec 15 Tu") === "S spring 04-15→04-30 | T fall 06-15→06-30 | B fall 09-15→09-30 | C fall 11-15→11-30 | Tu fall 12-15→12-31", FW("Apr 15 S; Jun 15 T; Sep 15 B; Nov 15 C; Dec 15 Tu"));
ok("made-up row: Dec 15 + Jan 1 join across New Year as two wrap pieces", FW("Jan 1 S; Dec 15 S") === "S spring 01-01→01-14 wrap | S fall 12-15→12-31 wrap", FW("Jan 1 S; Dec 15 S"));
ok("made-up row: a window opening Jun 1 is spring, Jun 15 is fall", FW("Jun 1 S") === "S spring 06-01→06-14" && FW("Jun 15 S") === "S fall 06-15→06-30");

console.log("── 5 · `more`: sources and sureness ──");
const SURE = ["read", "quoted", "calc", "guess"];
const S = P.sources || {};
ok("source list: every entry has how (opened|summary|snippet|research) and a title", Object.keys(S).length > 0 && Object.values(S).every(s => ["opened", "summary", "snippet", "research"].indexOf(s.how) >= 0 && s.t), Object.keys(S));
ok("the Handbook (N2) and AG-12 (N3) are \"summary\" sources: research B had only a tool summary of those pages", S.N2 && S.N2.how === "summary" && S.N3 && S.N3.how === "summary", [S.N2 && S.N2.how, S.N3 && S.N3.how]);
const vals = []; crops.forEach(c => { Object.keys(c.more || {}).forEach(k => vals.push([c.id, k, c.more[k]])); });
ok("every crop has a more object", crops.every(c => c.more && typeof c.more === "object"));
ok("more uses only the known fields", vals.every(([, k]) => ["start", "weeks", "germ", "emerge", "heatMat", "light", "pretreat", "nightMinF", "soil", "frost", "seedYears"].indexOf(k) >= 0), vals.map(x => x[1]).filter((k, i, a) => a.indexOf(k) === i));
const noSrc = vals.filter(([, , m]) => !(m && typeof m.src === "string" && S[m.src]));
ok("every more value has src, and the code is in the file's source list", noSrc.length === 0, noSrc.map(x => x[0] + "." + x[1] + ":" + (x[2] && x[2].src)));
const badSure = vals.filter(([, , m]) => !m || SURE.indexOf(m.sure) < 0);
ok("every more value has a valid sure (read | quoted | calc | guess)", badSure.length === 0, badSure.map(x => x[0] + "." + x[1]));
const readBad = vals.filter(([, , m]) => m && m.sure === "read" && !(S[m.src] && S[m.src].how === "opened"));
ok("no value marked \"read\" without an opened source from the list", readBad.length === 0, readBad.map(x => x[0] + "." + x[1] + ":" + x[2].src));
const quotedBad = vals.filter(([, , m]) => m && m.sure === "quoted" && !(S[m.src] && ["opened", "summary", "snippet"].indexOf(S[m.src].how) >= 0));
ok("no value marked \"quoted\" on a research-only source", quotedBad.length === 0, quotedBad.map(x => x[0] + "." + x[1]));
const whyBad = vals.filter(([, k, m]) => k === "start" && m.whySure === "read" && !(S[m.src] && S[m.src].how === "opened"));
ok("no start reason marked \"read\" unless its source is opened (a summarized page is at most \"quoted\")", whyBad.length === 0, whyBad.map(x => x[0] + ":" + x[2].src));
const confBad = vals.filter(([, , m]) => m && m.conflict && !(S[m.conflict.src] && (m.conflict.v !== undefined || m.conflict.note)));
ok("every conflict names a listed source and says what it says (v or note)", confBad.length === 0, confBad.map(x => x[0] + "." + x[1]));
const seenBad = []; crops.forEach(c => { const f = c.more.frost; (f && f.seen || []).forEach(s => { if (!S[s.src] || S[s.src].how !== "opened" || !s.t) seenBad.push(c.id); }); });
ok("frost.seen groups cite opened sources", seenBad.length === 0, seenBad);
const startBad = vals.filter(([, k, m]) => k === "start" && (["indoors", "either", "direct", "vegetative"].indexOf(m.v) < 0 || (m.v === "direct" && !(m.why && SURE.indexOf(m.whySure) >= 0))));
ok("start is indoors | either | direct | vegetative, and every direct one says why (with its own sureness)", startBad.length === 0, startBad.map(x => x[0]));
ok("every crop has a start class", crops.every(c => c.more.start), crops.filter(c => !c.more.start).map(c => c.id));
ok("no indoorsOnly crop is classed direct", crops.filter(c => c.ncs.indoorsOnly).every(c => c.more.start.v !== "direct"));
ok("no crop classed direct has a T (transplant) cell in the NC State row", crops.filter(c => c.more.start.v === "direct").every(c => c.ncs.cells.every(x => P.codesOf(x).indexOf("T") < 0)),
  crops.filter(c => c.more.start.v === "direct" && c.ncs.cells.some(x => /T/.test(x))).map(c => c.id));
const isN = x => typeof x === "number" && isFinite(x);
const rng = r => Array.isArray(r) && r.length === 2 && isN(r[0]) && isN(r[1]) && r[0] <= r[1];
const numBad = [];
vals.forEach(([id, k, m]) => {
  const v = m.v;
  if (k === "weeks" && !(rng(v) && v[0] >= 1 && v[1] <= 16)) numBad.push(id + ".weeks");
  if (k === "germ") [v].concat(m.conflict && m.conflict.v ? [m.conflict.v] : []).forEach(g => {
    if (!isN(g.min) || (g.best && !rng(g.best)) || (g.max !== undefined && !(isN(g.max) && g.max >= g.min)) || (g.best && g.best[0] < g.min) || (g.best && isN(g.max) && g.best[1] > g.max)) numBad.push(id + ".germ " + JSON.stringify(g)); });
  if (k === "emerge") [v].concat(m.conflict && m.conflict.v ? [m.conflict.v] : []).forEach(e => {
    if (!Object.keys(e).length || !Object.keys(e).every(t => ["50", "59", "68", "77", "86"].indexOf(t) >= 0 && (e[t] === "none" || (isN(e[t]) && e[t] > 0)))) numBad.push(id + ".emerge " + JSON.stringify(e)); });
  if (k === "heatMat" && (["yes", "no", "optional", "mild"].indexOf(v) < 0 || (m.setF && !rng(m.setF)))) numBad.push(id + ".heatMat");
  if (k === "light" && ["cover", "barely", "surface"].indexOf(v) < 0) numBad.push(id + ".light");
  if (k === "nightMinF" && !(isN(v) && v >= 32 && v <= 75 && rng(m.dayF) && m.dayF[0] >= v)) numBad.push(id + ".nightMinF");
  if (k === "seedYears" && !(Number.isInteger(v) && v >= 1 && v <= 10)) numBad.push(id + ".seedYears");
  if (k === "pretreat" && !(typeof v === "string" && v.length > 5)) numBad.push(id + ".pretreat");
  if (k === "frost") { const f = v || {}; const lo = x => (Array.isArray(x) ? x[0] : x), hi = x => (Array.isArray(x) ? x[1] : x);
    if (f.cls !== null && (["tender", "semi-hardy", "hardy"].indexOf(f.cls) < 0 || !(hi(f.killF) <= lo(f.damageF)) || !(isN(lo(f.killF)) && isN(lo(f.damageF))))) numBad.push(id + ".frost " + JSON.stringify(f));
    if (f.cls === null && !(m.seen && m.seen.length)) numBad.push(id + ".frost has neither numbers nor source groups"); }
});
ok("more numbers are sane (weeks 1–16, germ min ≤ best ≤ max, emerge keys 50–86 °F, night ≤ day, frost kill ≤ damage, seed 1–10 yr)", numBad.length === 0, numBad.slice(0, 8));
ok("tender crops: kill 32 °F, damage 33 °F (tomato, pepper, cucumber, sweet potato)", ["tomato", "pepper", "cucumber", "sweet-potato"].every(id => { const f = P.byId(id).more.frost.v; return f.cls === "tender" && f.killF === 32 && f.damageF === 33; }));
ok("lettuce seed life keeps both sources (Illinois 6 · Colorado State 1), marked calc", (() => { const s = P.byId("lettuce-head").more.seedYears; return s.sure === "calc" && /6/.test(s.conflict.note) && /1/.test(s.conflict.note); })());
ok("eggplant's two days-to-emerge printings are both kept and called unsettled", (() => { const e = P.byId("eggplant").more.emerge; return e.conflict && e.conflict.src === "UC" && /not settled/.test(e.note || ""); })());
ok("broccoli weeks keep Johnny's 3–4 beside the extension 4–7", (() => { const w = P.byId("broccoli").more.weeks; return JSON.stringify(w.v) === "[4,7]" && w.conflict && JSON.stringify(w.conflict.v) === "[3,4]"; })());
const counts = {}; vals.forEach(([, , m]) => { counts[m.sure] = (counts[m.sure] || 0) + 1; });
console.log("     more values by sureness: " + JSON.stringify(counts) + " (" + vals.length + " values)");

console.log("── 6 · pure data, registered, not wired in ──");
const startI = RAW.indexOf("// GARDENPACK_NC_CENTRAL_START"), endI = RAW.indexOf("// GARDENPACK_NC_CENTRAL_END");
ok("the file is one GARDENPACK_NC_CENTRAL_START … _END block (starts with START, ends with END)", startI === 0 && endI > 0 && RAW.trimEnd().endsWith("// GARDENPACK_NC_CENTRAL_END")
  && RAW.split("GARDENPACK_NC_CENTRAL_START").length === 2 && RAW.split("GARDENPACK_NC_CENTRAL_END").length === 2);
ok("the header cites AG-756-01, the NC State URL and the date read", /AG-756-01/.test(RAW.slice(0, 3000)) && /content\.ces\.ncsu\.edu\/central-north-carolina-planting-calendar/.test(RAW.slice(0, 3000)) && /Read 2026-12-01/.test(RAW.slice(0, 3000)));
const FORBID = ["db.", "fetch(", "setInterval", "setTimeout", "document.", "localStorage"];
const hits = FORBID.filter(t => RAW.indexOf(t) >= 0);
ok("no db., fetch(, setInterval, setTimeout, document. or localStorage anywhere in the file", hits.length === 0, hits);
ok("no 🔀 emoji (the house rule)", RAW.indexOf("🔀") < 0);
ok("the five Handbook Table 16-4 differences are noted as comments (cabbage, celery, collards, green onion, bulb onion)",
  ["90–100", "60–70", "32–73", "42–50", "B=75-10"].every(s => RAW.split("\n").some(l => /^\s*\/\/ Handbook Table 16-4 prints/.test(l) && l.indexOf(s) >= 0)));
{ // browser-like: no module, a window that already holds another pack
  const win = { HA_GARDEN_PACKS: { other: { id: "other" } } };
  const ctx = { window: win };
  let threw = null; try { vm.runInNewContext(RAW, ctx, { filename: "gardenpack_nc_central.js" }); } catch (e) { threw = String(e); }
  const pk = win.HA_GARDEN_PACKS && win.HA_GARDEN_PACKS["nc-central"];
  ok("in a browser-like sandbox it registers window.HA_GARDEN_PACKS[\"nc-central\"] and keeps the other pack", !threw && !!pk && pk.id === "nc-central" && pk.crops.length === 56 && !!(win.HA_GARDEN_PACKS.other && win.HA_GARDEN_PACKS.other.id === "other"), threw);
  ok("…and adds no other global", Object.keys(ctx).sort().join() === "window" && Object.keys(win).join() === "HA_GARDEN_PACKS", [Object.keys(ctx), Object.keys(win)]);
  const win2 = {}; let pk2 = null; try { vm.runInNewContext(RAW, { window: win2 }); pk2 = win2.HA_GARDEN_PACKS && win2.HA_GARDEN_PACKS["nc-central"]; } catch (e) { /* reported below */ }
  ok("…and creates HA_GARDEN_PACKS when it is not there yet", !!pk2 && pk2.crops.length === 56 && typeof pk2.windows === "function");
}
for (const f of ["index.html", "sw.js"]) {
  const t = fs.readFileSync(path.join(__dirname, f), "utf8");
  ok(f + " does not mention the pack yet (step 0 changes no behaviour)", t.indexOf("gardenpack_nc_central") < 0 && t.indexOf("HA_GARDEN_PACKS") < 0);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
