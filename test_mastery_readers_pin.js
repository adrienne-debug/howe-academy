/* test_mastery_readers_pin.js — slice 1 of PLAN_mastery_per_kid_2026-12-15.md (her "do step 1" 2026-12-15: Mastery per kid)
 *
 * Today every device loads the WHOLE `mastery` node at start (one listener, 2.6 MB on 2026-12-15) and every Mastery
 * function reads it from memory (`masteryData`). Before a device may load only part of it, every function that reads or
 * writes Mastery has to be known — so that none is forgotten, and so a NEW one cannot be added unseen later.
 *
 * This test changes nothing in the app. It reads the code as text (test_fixtures/mastery_scan.js) and pins:
 *   1. the files that name masteryData, and the ONE listener on the node
 *   2. every function that touches masteryData, with how it reaches in and what it writes (test_fixtures/mastery_readers.json)
 *   3. the kinds of record under mastery/: a kid's own records (<kid>, <kid>_settings …), the per-kid logs one level down
 *      (history/<kid> …) and the few family-wide ones (printLog …) — a per-kid load is built from exactly this list
 *   4. the groups: one kid at a time · walks every kid itself · the whole node · family-wide only · only checks it is there
 *   5. the write rules the plan leans on: the write gate (MASTGATE) is in place; no write replaces a kid's whole card list
 *
 * When this test fails after a real change: read the message, decide which group the new/changed function is in (does a
 * kid's tablet that holds only its own kid's cards still get the right answer from it?), then run
 *     node test_mastery_readers_pin.js --update
 * and commit the changed test_fixtures/mastery_readers.json with the change. A new KIND of record (step 3) or a new
 * roster-walker / whole-node user (step 4) is added to the lists in this file by hand — that is the point of the pin.
 *
 *   run: node test_mastery_readers_pin.js
 */
"use strict";
const fs = require("fs"), path = require("path");
const SCAN = require(path.join(__dirname, "test_fixtures", "mastery_scan.js"));
const PIN_PATH = path.join(__dirname, "test_fixtures", "mastery_readers.json");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 1500) + ")" : "")); } };

// ── 3. the kinds of record under mastery/ ───────────────────────────────────────────────────────────────────────
// a kid's own records: mastery/<kid> (the cards) and mastery/<kid>_<one of these>
const KID_SUFFIXES = ["bank_order", "checkup", "comebacks", "custom_items", "envstars", "idflash", "ourwords", "paperDrills", "sessions", "settings",
  "skills", "spelltests", "teacherDrills", "tests", "visuals"];
// per-kid logs one level down: mastery/<log>/<kid>
const KID_LOGS = ["gameLog", "history", "matchLog", "retrievalPlan", "sprintLog", "studyBack", "studyLog"];
// family-wide, small: mastery/<name>
const SHARED = ["_genCache", "printLog", "studyReview"];

// ── 4. the groups ───────────────────────────────────────────────────────────────────────────────────────────────
// these walk the roster THEMSELVES and read each kid's Mastery (every other "all the kids" answer is a caller looping
// over a one-kid function — test_mastery_kid_view.js watches those at run time, screen by screen)
const ROSTER_WALKERS = ["_renderMasteryInner", "digestGatherData", "draw", "haKeyHeal", "haKeyHealHTML", "masteryFromApp", "mlsNowHTML", "paMomDayHtml", "srRows", "suPlan"];
// these take, hand on, replace or walk the WHOLE node
const WHOLE = {
  "whole:assign": ["boot", "guestStart", "initFb", "setWalletScope"],
  "whole:alias": ["_gdMD", "_mldMD", "_mpMD", "cpPaceSumCore", "cpWatchSum", "cpWeekPub", "cvNow", "haKeyHeal", "haKeyHealHTML", "initFb", "mhqMigrationPreview", "picMoveScan"],
  "whole:keys": ["digestFreezeIfNeeded", "mastMatchLogResult", "msaysSave", "mstAlertKids", "sprintLogResult", "srRows", "whichLogResult"]
};
const ROSTER_RE = /\bROSTER\b|\bKIDS\b|SCHOOL_KIDS|schoolKids\(|rosterKids|kidList|allKids|\bkids\.(forEach|map|filter|some)|Object\.keys\((M|md|masteryData)\.(history|studyLog|sprintLog|matchLog|gameLog|studyBack|retrievalPlan)/;

function needOf(e) {
  const r = e.reach.filter(t => t !== "whole:mirror");
  if (!r.length) return "guard";                                           // only checks it is there / keeps the old local-copy line
  if (r.some(t => /^whole:/.test(t))) return "whole";
  if (ROSTER_WALKERS.indexOf(e.name) >= 0) return "all";
  if (r.every(t => SHARED.indexOf(t.slice(1)) >= 0 && t[0] === ".")) return "shared";
  return "one";                                                            // every reach is keyed by a kid the caller (or the screen) names
}

const found = SCAN.scan(__dirname);
const byName = {}; found.forEach(e => { byName[e.name] = e; });

if (process.argv.indexOf("--update") >= 0) {
  const out = {}; found.slice().sort((a, b) => a.name < b.name ? -1 : 1).forEach(e => { out[e.name] = { file: e.file, need: needOf(e), reach: e.reach, writes: e.writes }; });
  fs.writeFileSync(PIN_PATH, "{\n" + Object.keys(out).map(k => JSON.stringify(k) + ":" + JSON.stringify(out[k])).join(",\n") + "\n}\n");
  console.log("wrote " + PIN_PATH + " (" + Object.keys(out).length + " functions)"); process.exit(0);
}
const PIN = JSON.parse(fs.readFileSync(PIN_PATH, "utf8"));

console.log("── 1. the files and the listener ──");
{
  const naming = SCAN.appFiles(__dirname).filter(f => /\bmasteryData\b/.test(fs.readFileSync(path.join(__dirname, f), "utf8").split("\n").map(SCAN.stripComments).join("\n")));
  ok("the app files that name masteryData are the seven this test scans", JSON.stringify(naming) === JSON.stringify(SCAN.FILES.slice().sort()), naming);
  const L = SCAN.listeners(__dirname);
  ok("ONE listener on the mastery node: the whole node, in index.html (a second one is a design change — see the plan)", L.length === 1 && L[0].file === "index.html" && L[0].path === "mastery" && L[0].how === "on", L);
  const names = found.map(e => e.name);
  ok("no two of these functions share a name (the pin is keyed by name)", new Set(names).size === names.length, names.filter((n, i) => names.indexOf(n) !== i));
  ok("no code outside a function touches masteryData", !byName["(top level)"], byName["(top level)"]);
}

console.log("\n── 2. every function that touches masteryData ──");
{
  const now = Object.keys(byName).sort(), was = Object.keys(PIN).sort();
  const added = now.filter(n => !PIN[n]), gone = was.filter(n => !byName[n]);
  ok("no NEW function touches masteryData unseen (" + was.length + " pinned)", !added.length, "new: " + added.join(", ") + " — decide its group, then --update");
  ok("no pinned function has stopped touching it (or was renamed)", !gone.length, "gone: " + gone.join(", ") + " — --update if that is intended");
  const reachDiff = now.filter(n => PIN[n] && JSON.stringify(PIN[n].reach) !== JSON.stringify(byName[n].reach));
  ok("each one reaches in the same way as pinned", !reachDiff.length, reachDiff.slice(0, 8).map(n => n + ": " + JSON.stringify(PIN[n].reach) + " → " + JSON.stringify(byName[n].reach)).join(" | "));
  const wDiff = now.filter(n => PIN[n] && JSON.stringify(PIN[n].writes) !== JSON.stringify(byName[n].writes));
  ok("each one writes the same Mastery paths as pinned", !wDiff.length, wDiff.slice(0, 8).map(n => n + ": " + JSON.stringify(PIN[n].writes) + " → " + JSON.stringify(byName[n].writes)).join(" | "));
  const needDiff = now.filter(n => PIN[n] && PIN[n].need !== needOf(byName[n]));
  ok("each one is in the same group as pinned", !needDiff.length, needDiff.slice(0, 12).map(n => n + ": " + PIN[n].need + " → " + needOf(byName[n])).join(" | "));
  const fileDiff = now.filter(n => PIN[n] && PIN[n].file !== byName[n].file);
  ok("each one lives in the same file as pinned", !fileDiff.length, fileDiff);
}

console.log("\n── 3. the kinds of record ──");
{
  const suffixes = new Set(), dots = new Set(), odd = [];
  found.forEach(e => e.reach.forEach(t => {
    if (/^whole:/.test(t)) return;
    if (t[0] === ".") { dots.add(t.slice(1)); return; }
    const m = /\+"_([A-Za-z_]+)"\]$/.exec(t);
    if (m) { suffixes.add(m[1]); return; }
    if (/"/.test(t) && !/\|\|"[a-z]+"\)?\+?/.test(t)) odd.push(e.name + " " + t);          // a quoted key that is not a "_suffix"
  }));
  const sx = [...suffixes].sort();
  ok("a kid's own records are the pinned list (<kid>_" + KID_SUFFIXES.length + " kinds)", JSON.stringify(sx) === JSON.stringify(KID_SUFFIXES), sx);
  const dd = [...dots].sort(), want = KID_LOGS.concat(SHARED).sort();
  ok("the records named outright are the per-kid logs + the family-wide ones", JSON.stringify(dd) === JSON.stringify(want), dd);
  ok("no function reads a quoted top-level key of another kind", !odd.length, odd);
  // the write paths name the same kinds
  const tops = new Set(); found.forEach(e => e.writes.forEach(w => { const p = w.split(" ")[1].split("/"); tops.add(p[1] === undefined ? "(multi-path)" : p[1]); }));
  const bad = [...tops].filter(t => t !== "(multi-path)" && t !== "<v>" && !(/^<v>_/.test(t) && KID_SUFFIXES.indexOf(t.slice(4)) >= 0) && KID_LOGS.indexOf(t) < 0 && SHARED.indexOf(t) < 0);
  ok("every write goes to one of those kinds (or is a multi-path update)", !bad.length, bad);
  const multi = found.filter(e => e.writes.indexOf("update mastery") >= 0).map(e => e.name).sort();
  ok("the multi-path updates (paths built in the function — read each before a per-kid load ships)", JSON.stringify(multi) === JSON.stringify(["_rbGo", "haKeyHeal", "mfpNum100Add", "mfpQlAdd", "mfpToAdd", "paGo"]), multi);
}

console.log("\n── 4. the groups ──");
{
  const count = {}; found.forEach(e => { const g = needOf(e); count[g] = (count[g] || 0) + 1; });
  const pinCount = {}; Object.keys(PIN).forEach(n => { pinCount[PIN[n].need] = (pinCount[PIN[n].need] || 0) + 1; });
  ok("group sizes as pinned: " + JSON.stringify(pinCount), JSON.stringify(Object.keys(count).sort().map(k => [k, count[k]])) === JSON.stringify(Object.keys(pinCount).sort().map(k => [k, pinCount[k]])), count);
  // a function that loops over the roster and reads Mastery must be on the walkers list
  const src = {}; SCAN.FILES.forEach(f => SCAN.chunks(fs.readFileSync(path.join(__dirname, f), "utf8")).forEach(c => { src[c.name] = c.src; }));
  const walkers = found.filter(e => e.reach.some(t => t !== "whole:mirror") && ROSTER_RE.test(src[e.name])).map(e => e.name).sort();
  ok("the functions that walk every kid themselves are the pinned " + ROSTER_WALKERS.length, JSON.stringify(walkers) === JSON.stringify(ROSTER_WALKERS.slice().sort()), walkers);
  Object.keys(WHOLE).forEach(t => {
    const got = found.filter(e => e.reach.indexOf(t) >= 0).map(e => e.name).sort();
    ok("whole-node users (" + t + ") are the pinned " + WHOLE[t].length, JSON.stringify(got) === JSON.stringify(WHOLE[t].slice().sort()), got);
  });
  const writers = found.filter(e => e.writes.length).length;
  ok("(count) " + found.length + " functions touch Mastery; " + writers + " of them write to it", writers > 100 && found.length > 400, { n: found.length, writers });
}

console.log("\n── 5. the write rules the plan leans on ──");
{
  const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  const g0 = html.indexOf("// MASTGATE — no Mastery write until"), g1 = html.indexOf("mastgate patch failed");
  const gate = g0 >= 0 && g1 > g0 ? html.slice(g0, g1) : "";
  ok("MASTGATE wraps every write under mastery/ (set, update, remove, transaction, push, child) until the data is in", gate.indexOf('["set","update","remove"]') > 0 && /ref\.transaction=/.test(gate) && /ref\.push=/.test(gate) && /ref\.child=/.test(gate) && gate.indexOf('path==="mastery"||path.indexOf("mastery/")===0') > 0);
  ok("the gate opens only in the listener (its first value)", (html.match(/_haMastReady\s*=\s*true/g) || []).length === 1 && html.indexOf("_haMastReady=true;   // MASTGATE") > html.indexOf('db.ref("mastery").on("value"'));
  const all = []; found.forEach(e => e.writes.forEach(w => all.push(w)));
  const wholeSet = all.filter(w => /^(set|remove) mastery(\/<v>(_[A-Za-z_]+)?)?$/.test(w) || /^(set|remove) mastery\/(history|studyLog|gameLog|matchLog|sprintLog|studyBack|retrievalPlan)(\/<v>)?$/.test(w));
  ok("no write replaces or removes a kid's whole record or a whole log (bank_order is one deck: <kid>_bank_order/<deck>)", !wholeSet.length, wholeSet);
  const wholeUpd = found.filter(e => e.writes.some(w => /^update mastery\/<v>$/.test(w))).length;
  ok("(count) " + wholeUpd + " functions write cards by list position (update mastery/<kid> {index: card}) — the reason a partial load must never be written from", wholeUpd > 10, wholeUpd);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
