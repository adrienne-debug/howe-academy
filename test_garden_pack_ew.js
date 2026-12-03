// 🌱 GARDENPACK_NC_EAST / GARDENPACK_NC_WEST — the checker for Garden step 12 part C (hub brief 2026-12-03): NC State's eastern
// (AG-756-02) and western (AG-756-03) calendars as data, in gardenpack_nc_central.js's shape. Nothing loads them yet, so this
// checks the data and its helpers, in the style of test_garden_pack.js:
//   · the pack's shape: 56 crops with the central pack's ids, names, emoji, families and cool/warm, in the same order; 24
//     cells each using only the table's codes; days, spacing and the ** / * marks equal to the central row's;
//   · what was left out: exactly the two places where the web table and the PDF disagree (eastern asparagus Feb 1; watermelon's
//     transplant days on both), each a null cell or a missing days figure, with both readings listed in ncs.unread;
//   · known answers for 19 rows in each region, written from the PDF's text layer (an independent reading from the web table
//     the packs were built from), with the print-only marks noted;
//   · windows(): well-formed, and turning windows back into cells gives every row's cells exactly; a null cell gives no window;
//   · NC State's regional differences as part A's note states them (eastern = central in 106 of 119 windows);
//   · gardenstart.js reads both packs;
//   · pure data: no db., fetch(, timers, document. or storage; registers on window.HA_GARDEN_PACKS beside another pack;
//     index.html and sw.js don't name them; no family's name, town or ZIP.
//   run: node test_garden_pack_ew.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const COLS = ["01-01","01-15","02-01","02-15","03-01","03-15","04-01","04-15","05-01","05-15","06-01","06-15",
              "07-01","07-15","08-01","08-15","09-01","09-15","10-01","10-15","11-01","11-15","12-01","12-15"];
const CODES = ["S", "T", "B", "C", "Tu"];
const HOW = { S: "seed", T: "transplant", B: "bulb", C: "crown", Tu: "tuber" };
const MDAYS = [31,28,31,30,31,30,31,31,30,31,30,31];
const validMD = s => { const m = /^(\d\d)-(\d\d)$/.exec(s); if (!m) return false; const mo = +m[1], d = +m[2]; return mo >= 1 && mo <= 12 && d >= 1 && d <= MDAYS[mo - 1]; };
const MON = { Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06", Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12" };
function expand(spec) {   // "Apr 15–Jul 1 T; Aug 1 T": ranges are cell STARTS; every cell not listed is empty
  const cells = Array(24).fill("");
  spec.split(/\s*;\s*/).filter(Boolean).forEach(part => {
    const m = /^(\w{3}) (\d+)(?:–(\w{3}) (\d+))? (.+)$/.exec(part);
    const a = COLS.indexOf(MON[m[1]] + "-" + String(m[2]).padStart(2, "0")), b = m[3] ? COLS.indexOf(MON[m[3]] + "-" + String(m[4]).padStart(2, "0")) : a;
    if (a < 0 || b < 0) throw new Error("bad spec " + part);
    for (let i = a; i <= b; i++) cells[i] = m[5] === "null" ? null : m[5];
  });
  return cells;
}
const C = require(path.join(__dirname, "gardenpack_nc_central.js"));
const S = require(path.join(__dirname, "gardenstart.js"));

const REGIONS = {
  east: {
    file: "gardenpack_nc_east.js", id: "nc-east", mark: "GARDENPACK_NC_EAST", pub: "AG-756-02", region: "North Carolina, eastern (Coastal Plain)",
    slug: "eastern-north-carolina-planting-calendar", unreadCells: { asparagus: [{ col: "02-01", web: "", pdf: "C" }] },
    KNOWN: {   // from the PDF text layer; the comments say where the web table (what the pack holds) reads a print mark differently
      "tomato":        "Apr 15–Jul 1 T; Aug 1 T",
      "pepper":        "Apr 15–Jun 1 T; Aug 1 T",
      "broccoli":      "Feb 15–Apr 1 T; Aug 1–Sep 1 T",
      "cabbage":       "Feb 1–Apr 1 T; Jul 15–Sep 1 T",
      "pea-bush":      "Jan 1–Mar 15 S; Aug 1–Oct 1 S",
      "onion-bulb":    "Jan 1–Feb 15 S; Mar 1–Mar 15 S,B; Aug 1–Dec 15 S",
      "garlic":        "Sep 15–Nov 15 B",
      "spinach":       "Feb 15–Jun 15 S; Aug 1–Oct 1 S",
      "lettuce-head":  "Feb 1–Mar 1 S; Mar 15–Apr 15 T; Aug 15–Sep 1 S; Sep 15–Oct 1 T",
      "carrot":        "Feb 1–Mar 15 S; Jun 15–Sep 1 S",
      "sweet-potato":  "May 1–Jul 1 T",
      "okra":          "May 1–May 15 S,T; Aug 1–Aug 15 S",
      "kale":          "Feb 15–Jun 15 S,T; Aug 1–Sep 15 S,T; Oct 1 S",
      "potato":        "Feb 15–Mar 15 Tu",
      "onion-green":   "Feb 1–Feb 15 S; Mar 1–Mar 15 S,T; Aug 15 T; Sep 1 S,T",
      "squash-summer": "Apr 1–Aug 1 S,T",                 // the PDF's May 1 cell prints "S. T" (as in the central PDF): S,T
      "asparagus":     "Feb 1 null; Feb 15–Mar 15 C; Nov 15–Dec 15 C",   // Feb 1: PDF C, web empty → left out (null)
      "snap-bean-bush":"Mar 15–Jun 1 S; Aug 1–Oct 1 S",
      "arugula":       "Feb 1–Mar 15 S; Aug 1–Oct 1 S"
    }
  },
  west: {
    file: "gardenpack_nc_west.js", id: "nc-west", mark: "GARDENPACK_NC_WEST", pub: "AG-756-03", region: "North Carolina, western (mountains)",
    slug: "western-north-carolina-planting-calendar", unreadCells: {},
    KNOWN: {
      "tomato":        "May 1–Jun 15 T",
      "pepper":        "May 15–Jun 15 T",
      "broccoli":      "Apr 15–May 15 T; Jul 15–Aug 1 T",
      "cabbage":       "Mar 1–Apr 1 T; Jul 1–Aug 1 T",
      "pea-bush":      "Feb 15–Apr 1 S",
      "onion-bulb":    "Feb 15 S; Mar 1–Mar 15 S,B; Aug 1–Aug 15 S",
      "garlic":        "Sep 1–Nov 1 B",
      "spinach":       "Mar 1–May 15 S; Aug 1–Aug 15 S",
      "lettuce-head":  "Mar 15–Apr 15 S; Jul 15–Aug 15 S",
      "carrot":        "Mar 1–May 15 S; Jul 15–Aug 1 S",
      "sweet-potato":  "Jun 1–Jun 15 T",
      "okra":          "May 15–Jul 15 S,T",
      "kale":          "Mar 15–Apr 15 S,T; Aug 1–Aug 15 S,T",
      "potato":        "Mar 15–Apr 1 Tu",
      "onion-green":   "Feb 15 S; Mar 1–Apr 1 S,T; Aug 15 T; Sep 1 S,T; Sep 15 T",   // the PDF prints Feb 15 as "S,": S
      "squash-summer": "May 15–Jul 15 S,T",
      "asparagus":     "Mar 15–May 1 C; Nov 15–Dec 15 C",
      "snap-bean-bush":"May 1–Jul 1 S",
      "arugula":       "Apr 1–Apr 15 S; Aug 1–Sep 15 S"
    }
  }
};
const packs = {};

Object.keys(REGIONS).forEach(rk => {
  const R = REGIONS[rk];
  const FILE = path.join(__dirname, R.file);
  const RAW = fs.readFileSync(FILE, "utf8");
  const P = require(FILE); packs[rk] = P;
  const crops = P.crops || [];
  console.log("══ " + R.id + " ══");

  console.log("── 1 · the pack ──");
  ok("id, region, name", P.id === R.id && P.region === R.region && /North Carolina \(NC State\)$/.test(P.name));
  ok("source: " + R.pub + ", NC State URL, PDF, read 2026-12-03", P.source && P.source.pub === R.pub && P.source.url.indexOf("https://content.ces.ncsu.edu/" + R.slug) === 0 && /show_ep3_pdf/.test(P.source.pdf) && P.source.read === "2026-12-03", P.source);
  ok("sources.NCS is this publication (gardenstart's default src for a window)", P.sources.NCS && P.sources.NCS.how === "opened" && P.sources.NCS.t.indexOf(R.pub) >= 0 && P.sources.NCS.u === P.source.url);
  ok("cols = the 24 half-month starts; seedlingWeeks 6–8 (the table's own note)", JSON.stringify(P.cols) === JSON.stringify(COLS) && JSON.stringify(P.seedlingWeeks) === "[6,8]");
  ok("56 crops, the central pack's ids in the same order", crops.length === 56 && crops.map(c => c.id).join() === C.crops.map(c => c.id).join());
  ok("names, emoji, family, familySrc, kind, cool, coolNote and NC State row name are the central pack's", crops.every((c, i) => { const k = C.crops[i]; return c.name === k.name && c.emoji === k.emoji && c.family === k.family && c.familySrc === k.familySrc && c.kind === k.kind && c.cool === k.cool && c.coolNote === k.coolNote && c.ncs.row === k.ncs.row; }));
  ok("familySrc is in this pack's source list, or botany", crops.every(c => c.familySrc === "botany" || P.sources[c.familySrc]));
  ok("moreFrom nc-central; every more is {} (no non-NC-State number copied)", P.moreFrom === "nc-central" && crops.every(c => c.more && Object.keys(c.more).length === 0));
  ok("byId finds a crop and returns null for an unknown id", P.byId("tomato") === crops.find(c => c.id === "tomato") && P.byId("nope") === null);

  console.log("── 2 · the cells ──");
  const cellOk = c => c === "" || (() => { const p = c.split(","); return p.every(x => CODES.indexOf(x) >= 0) && new Set(p).size === p.length; })();
  const bad = []; crops.forEach(c => { if (!Array.isArray(c.ncs.cells) || c.ncs.cells.length !== 24) bad.push(c.id + " length"); else c.ncs.cells.forEach((x, i) => { if (x !== null && (typeof x !== "string" || !cellOk(x))) bad.push(c.id + "@" + COLS[i] + "=" + x); }); });
  ok("24 cells each; only S, T, B, C, Tu (comma-joined), or null", bad.length === 0, bad);
  const nulls = []; crops.forEach(c => c.ncs.cells.forEach((x, i) => { if (x === null) nulls.push(c.id + "@" + COLS[i]); }));
  const wantNulls = []; Object.keys(R.unreadCells).forEach(id => R.unreadCells[id].forEach(u => wantNulls.push(id + "@" + u.col)));
  ok("null cells are exactly the left-out ones: " + (wantNulls.join(", ") || "none"), nulls.join() === wantNulls.join(), nulls);
  ok("every crop is planted at least once", crops.every(c => c.ncs.cells.some(x => x)));
  ok("** rows: the same 7 as central, and none has a seed cell", crops.filter(c => c.ncs.indoorsOnly).map(c => c.id).join() === C.crops.filter(c => c.ncs.indoorsOnly).map(c => c.id).join()
    && crops.filter(c => c.ncs.indoorsOnly).every(c => c.ncs.cells.every(x => P.codesOf(x).indexOf("S") < 0)));
  const dd = crops.filter((c, i) => { const k = C.crops[i]; const kd = Object.assign({}, k.ncs.days); if (c.id === "watermelon") delete kd.T; return JSON.stringify(c.ncs.days) !== JSON.stringify(kd) || c.ncs.space !== k.ncs.space || c.ncs.note !== k.ncs.note; }).map(c => c.id);
  ok("days, spacing and the * note equal the central row's (all three web tables print the same), watermelon's T days aside", dd.length === 0, dd);
  const noDays = []; crops.forEach(c => { const used = new Set(); c.ncs.cells.forEach(x => P.codesOf(x).forEach(k => used.add(k))); used.forEach(k => { if (!(c.ncs.days && c.ncs.days[k])) noDays.push(c.id + ":" + k); }); });
  ok("every code a row uses has its days figure — except watermelon T, left out", noDays.join() === "watermelon:T", noDays);

  console.log("── 3 · what was left out, with both readings ──");
  const withUnread = crops.filter(c => c.ncs.unread).map(c => c.id);
  ok("ncs.unread on exactly " + ["watermelon"].concat(Object.keys(R.unreadCells)).sort().join(" and "), withUnread.sort().join() === ["watermelon"].concat(Object.keys(R.unreadCells)).sort().join(), withUnread);
  const wm = P.byId("watermelon");
  ok("watermelon: days has S 90–100 only; unread = T, web 60–72, PDF 62–72", JSON.stringify(wm.ncs.days) === '{"S":"90–100"}' && JSON.stringify(wm.ncs.unread) === '[{"days":"T","web":"60–72","pdf":"62–72"}]', wm.ncs);
  Object.keys(R.unreadCells).forEach(id => {
    const c = P.byId(id);
    ok(id + ": unread lists the cell with both readings", JSON.stringify(c.ncs.unread) === JSON.stringify(R.unreadCells[id]), c.ncs.unread);
    ok(id + ": the left-out cell gives no window (crowns from Feb 15, not Feb 1)", P.windows(c).filter(w => w.season === "spring").map(w => w.from + "→" + w.to).join() === "02-15→03-31", P.windows(c));
  });
  ok("the header lists every left-out item with both readings", /LEFT OUT/.test(RAW) && /60–72/.test(RAW) && /62–72/.test(RAW) && (rk !== "east" || /Asparagus, Feb 1 column/.test(RAW)));

  console.log("── 4 · known answers (from the PDF's text layer) ──");
  Object.keys(R.KNOWN).forEach(id => {
    const c = P.byId(id), want = expand(R.KNOWN[id]);
    ok(id + ": all 24 cells", !!c && JSON.stringify(c.ncs.cells) === JSON.stringify(want), c && COLS.map((k, i) => c.ncs.cells[i] !== want[i] ? k + " " + c.ncs.cells[i] + "≠" + want[i] : "").filter(Boolean));
  });

  console.log("── 5 · windows() on every row ──");
  const wbad = [], rtBad = [];
  crops.forEach(c => {
    const ws = P.windows(c);
    if (!ws.length) wbad.push(c.id + ": no windows");
    ws.forEach(w => {
      if (!validMD(w.from) || !validMD(w.to) || !(w.from <= w.to) || HOW[w.code] !== w.how || COLS.indexOf(w.from) < 0) wbad.push(c.id + " " + JSON.stringify(w));
      if (w.season !== (w.from < "06-15" ? "spring" : "fall")) wbad.push(c.id + " season " + JSON.stringify(w));
    });
    const back = Array(24).fill(null).map(() => []);
    ws.forEach(w => { for (let i = 0; i < 24; i++) if (COLS[i] >= w.from && COLS[i] <= w.to) back[i].push(w.code); });
    if (JSON.stringify(c.ncs.cells.map(x => P.codesOf(x).slice().sort().join(","))) !== JSON.stringify(back.map(a => a.slice().sort().join(",")))) rtBad.push(c.id);
    const wr = ws.filter(w => w.wrap); if (wr.length && !(wr.length === 2 && wr.some(w => w.from === "01-01") && wr.some(w => w.to === "12-31"))) wbad.push(c.id + " wrap");
  });
  ok("every window well-formed (real dates, from ≤ to, column start, season by the Jun 15 rule, how = code)", wbad.length === 0, wbad.slice(0, 6));
  ok("windows → cells gives back every row's cells exactly", rtBad.length === 0, rtBad);
  ok("windows() of nothing is []", JSON.stringify(P.windows(null)) === "[]" && JSON.stringify(P.windows({})) === "[]");
  ok("the same windows rule as the central pack (same cells → same windows)", C.crops.every(k => JSON.stringify(P.windows(k)) === JSON.stringify(C.windows(k))));

  console.log("── 6 · gardenstart.js reads it ──");
  const prof = S.profileDefault(P);
  let rowsOk = true, srcOk = true;
  crops.forEach(c => { const rs = S.rowsFor(c, P, prof); if (!Array.isArray(rs) || !rs.length) rowsOk = false; rs.filter(r => r.place === "plant").forEach(r => { if (r.sure !== "ncs" || r.src !== "NCS") srcOk = false; }); });
  ok("rowsFor gives rows for every crop", rowsOk);
  ok("plant rows are NC State's (sure ncs, src NCS = this pack's publication)", srcOk);
  const tw = S.thisWeek({ tomato: { on: true }, kale: { on: true } }, P, prof, {}, "2027-04-20", { has: { shelf: true } });
  ok("thisWeek runs on it", !tw.error && tw.unknown.length === 0);

  console.log("── 7 · the file ──");
  ok("marked block " + R.mark + "_START … END", RAW.indexOf("// " + R.mark + "_START") === 0 && RAW.trim().endsWith("// " + R.mark + "_END"));
  const code = RAW.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
  ok("pure data: no db., fetch(, timers, document. or storage", !/fetch\(|\bdb\.|localStorage|sessionStorage|document\.|setTimeout|setInterval|Date\.now|new Date\(/.test(code));
  ok("no family's name, town or ZIP", !/28159|spencer|salisbury|rowan|howe/i.test(RAW));
  const sb = { window: { HA_GARDEN_PACKS: { other: { id: "other" } } } }; vm.createContext(sb); vm.runInContext(RAW, sb);
  ok("registers window.HA_GARDEN_PACKS[\"" + R.id + "\"] and leaves another pack alone", sb.window.HA_GARDEN_PACKS[R.id] && sb.window.HA_GARDEN_PACKS[R.id].crops.length === 56 && sb.window.HA_GARDEN_PACKS.other.id === "other");
  ok("index.html and sw.js don't name it (nothing loads it yet)", ["index.html", "sw.js"].every(f => !fs.existsSync(path.join(__dirname, f)) || fs.readFileSync(path.join(__dirname, f), "utf8").indexOf(R.file) < 0));
});

console.log("══ the regions side by side (NOTES_garden_offsets.md §6) ══");
const key = w => w.code + w.season + w.from + w.to;
const same = P => { let n = 0; C.crops.forEach(k => { const a = C.windows(k).map(key), b = P.windows(P.byId(k.id)).map(key); a.forEach(x => { if (b.indexOf(x) >= 0) n++; }); }); return n; };
ok("eastern = central in 106 of 119 windows (asparagus read without its left-out Feb 1 cell)", same(packs.east) === 106, same(packs.east));
ok("western = central in only 10 of 119", same(packs.west) === 10, same(packs.west));
ok("eastern spring windows never start earlier or later than central's", C.crops.every(k => { const a = C.windows(k).filter(w => w.season === "spring"), b = packs.east.windows(packs.east.byId(k.id)).filter(w => w.season === "spring"); return a.every(w => { const m = b.find(x => x.code === w.code); return !m || m.from === w.from || k.id === "asparagus"; }); }));
ok("western tomato goes out May 1 – Jun 30, central Apr 15 – Jul 14", packs.west.windows(packs.west.byId("tomato")).map(w => w.from + "→" + w.to).join() === "05-01→06-30");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
