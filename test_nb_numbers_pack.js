// 🧮 Number of the Day with the Numbers 21–100 pack — notebooks.js JU_NUMBERS_PACK (inside JU_NUMBERS_AHEAD's juNumbersRunAhead
// and NB_FOLLOWDRILL's fdPlanNumbers cap). Her answer 2026-11-30, "Yes, from 21", to "Should Number of the Day count on from 21
// while the drill teaches the tens first?" The pack (index.html MFP_NUM100) stays tens-first.
// Run: node test_nb_numbers_pack.js   (NO_CHROME=1 skips the page-fit measurement)
//   1. a kid WITH pack cards (tens learning or known, 21–29 not started): the first print starts at 21, not 40
//   2. no rewind: week after week the paper counts on; when 21–29 start in the drill a place past 21 keeps going
//   3. a kid with NO number card above 20 gets exactly today's pages (baseline = this notebooks.js minus the change) —
//      stage 1, stage 2 mid-way, all of 1–20 known, a deck with a hole (never added / parked), follow on and off
//   4. nothing else: the change is only inside JU_NUMBERS_AHEAD / NB_FOLLOWDRILL, no Firebase, no names
//   5. pages still fit (headless Google Chrome): a pre-K notebook for a pack kid, numbers 21+ with tens and ones
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)) : "")); } }
const J = (o) => JSON.stringify(o);

// ── the baseline: this tree's notebooks.js with JU_NUMBERS_PACK cut out ─────────────────────────────────────────────
const once = (s, a) => s.split(a).length === 2;
const PACK_A = "    // JU_NUMBERS_PACK — her answer 2026-11-30", PACK_B = "    cur.numbersFront = front;\n    return cur;\n  }\n  // Where this week's numbers start.";
const FRONT_NEW = "    var front = learning.length ? ", FRONT_OLD = "    cur.numbersFront = learning.length ? ";
const CAP_NEW = /    var cap = Math\.min\(100, Math\.max\(front, o\.cur\.numbersTens \|\| 0\) \+ FD_AHEAD\);[^\n]*\n/, CAP_OLD = "    var cap = Math.min(100, front + FD_AHEAD);\n";
const HDR = /  \/\/     \(JU_NUMBERS_PACK, her "Yes, from 21"[^\n]*\n[^\n]*cur\.numbersTens[^\n]*\n/;
console.log("\nThe change and its baseline");
ok(once(SRC, FRONT_NEW) && SRC.indexOf(FRONT_OLD) < 0 && once(SRC, PACK_A) && once(SRC, PACK_B) && SRC.indexOf(PACK_A) < SRC.indexOf(PACK_B) && SRC.indexOf(PACK_B) - SRC.indexOf(PACK_A) < 3000, "one JU_NUMBERS_PACK piece, at the end of juNumbersRunAhead (its one numbersFront assignment kept, now after the piece)");
ok((SRC.match(CAP_NEW) || []).length === 1 && SRC.indexOf(CAP_OLD) < 0, "one changed cap line in fdPlanNumbers");
ok((SRC.match(HDR) || []).length === 1, "one dated note under NB_FOLLOWDRILL's rule d");
const BASE = (SRC.slice(0, SRC.indexOf(PACK_A)) + SRC.slice(SRC.indexOf(PACK_B) + "    cur.numbersFront = front;\n".length)).replace(FRONT_NEW, FRONT_OLD).replace(CAP_NEW, CAP_OLD).replace(HDR, "");
ok(BASE.indexOf("JU_NUMBERS_PACK") < 0 && BASE.indexOf("numbersTens") < 0, "the baseline has none of it");
const blk = (s, n) => s.slice(s.indexOf("// " + n + "_START"), s.indexOf("// " + n + "_END"));
const outside = (s) => s.replace(blk(s, "JU_NUMBERS_AHEAD"), "").replace(blk(s, "NB_FOLLOWDRILL"), "");
ok(outside(SRC) === outside(BASE), "outside JU_NUMBERS_AHEAD and NB_FOLLOWDRILL, notebooks.js is byte for byte the baseline");
const added = SRC.length > BASE.length ? SRC.slice(SRC.indexOf(PACK_A), SRC.indexOf(PACK_B)) + (SRC.match(CAP_NEW) || [""])[0] + (SRC.match(HDR) || [""])[0] : "";
ok(!/db\.ref|firebase|\.set\(|\.update\(|localStorage/i.test(added), "no Firebase or storage in the change");
ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i.test(added), "no family or kid name in the change");

function load(src) { const ctx = { window: {}, console }; vm.createContext(ctx); vm.runInContext(src, ctx); return ctx.window.HoweNotebooks; }
const NEW = load(SRC), OLD = load(BASE);
const G = NEW.GENERATORS, kids = Object.keys(G);
const preK = kids.find((k) => G[k].prek && G[k].prek.ownPlanner);   // the dinosaur (pre-K) notebook
ok(!!preK, "found the pre-K notebook");

// ── made-up decks (no real names) ────────────────────────────────────────────────────────────────────────────────────
const card = (subject, prompt, status, tier) => ({ id: subject.slice(0, 3).toLowerCase() + "_" + prompt, subject, prompt: String(prompt), status, tier, drop_count: 0, recentMiss: 0 });
const other = [].concat(
  ["A", "B", "C", "D"].map((l) => card("Letters", l, "active", "monthly")), [card("Letters", "E", "introduction", "daily")],
  ["Circle", "Square", "Triangle"].map((s) => card("Shapes", s, "active", "graduated")), [card("Shapes", "Star", "introduction", "daily")],
  ["Red", "Blue", "Green", "Yellow"].map((c) => card("Colors", c, "active", "graduated")),
  ["Lion", "Giraffe", "Shark", "Dog"].map((a) => card("Animals", a, "active", "graduated")));
const K = (n) => card("Numbers", n, "active", "monthly"), Wk = (n) => card("Numbers", n, "active", "weekly"), L = (n) => card("Numbers", n, "introduction", "daily"), P = (n) => card("Numbers", n, "parked", "daily");
const R = (a, b, f) => { const o = []; for (let i = a; i <= b; i++) o.push(f(i)); return o; };
const ASOF = "2026-11-30";
// one drill session last Thursday where a numbers card moved up a rung → the deck has data and is not stalled
const histFor = (items) => { const mv = items.find((i) => i.subject === "Numbers" && i.status === "active"), sh = items.filter((i) => i.subject === "Numbers" && i.status === "introduction");
  return { "20261126": { date: "2026-11-26", items: (mv ? [{ id: mv.id, prompt: mv.prompt, result: "c", oldTier: "every_third_day" }] : []).concat(sh.map((i) => ({ id: i.id, result: "shown", tier: "daily" }))) } }; };
const DATES = { monday: "Nov 30", tuesday: "Dec 1", wednesday: "Dec 2", thursday: "Dec 3", friday: "Dec 4" };
const ctxOf = (N, nums, extra, follow) => { const items = other.concat(nums);
  const c = Object.assign({ weekNum: "week12", weekDates: "Nov 30–Dec 4, 2026", weekData: { dates: DATES, tasks: [] }, masteryItems: items, reviewCap: 2, extraPages: {},
    letterCursor: { week: 11, idx: 2, adv: 1 }, numberCursor: null }, extra || {});
  if (follow) c.followDrills = { on: true, decks: N.followDrillsDecks(items, histFor(items), { asOf: ASOF }) };
  return c; };
const nums = (N, nm, extra, follow) => { const p = N.juPlanPreview(ctxOf(N, nm, extra, follow)); return p.subjects.numbers.slots.map((s) => s.prompt); };

// ── 3. no number card above 20 → exactly today's pages ─────────────────────────────────────────────────────────────
console.log("\n3. A kid with no number card above 20: exactly today's pages (this tree vs the baseline)");
const NOPACK = {
  "stage 1 (1–3 known, 4–6 learning)": R(1, 3, K).concat(R(4, 6, L)),
  "stage 2 mid-way (1–12 known, 13–15 learning)": R(1, 12, K).concat(R(13, 15, L)),
  "all of 1–20 known": R(1, 20, K),
  "a hole: 7 never added, 9 parked, 16–17 learning": R(1, 6, K).concat([K(8), P(9)], R(10, 15, K), R(16, 17, L)),
  "a hole and nothing learning (12 never added, 1–15 otherwise known)": R(1, 11, K).concat(R(13, 15, K)),
  "1–20 known except 20 parked": R(1, 19, K).concat([P(20)]),
};
const CURSORS = [null, { week: 11, from: 13, adv: 5 }, { week: 11, from: 19, adv: 5, fd: { nx: 24 } }, { week: 11, from: 28, adv: 5 }];
Object.keys(NOPACK).forEach((name) => {
  const nm = NOPACK[name], bad = [];
  CURSORS.forEach((cur) => [false, true].forEach((follow) => ["week12", "week13"].forEach((wk) => {
    const e = { numberCursor: cur, weekNum: wk };
    const a = NEW.generate(preK, ctxOf(NEW, nm, e, follow)), b = OLD.generate(preK, ctxOf(OLD, nm, e, follow));
    const pa = NEW.juPlanPreview(ctxOf(NEW, nm, e, follow)), pb = OLD.juPlanPreview(ctxOf(OLD, nm, e, follow));
    if (a.student !== b.student || a.parent !== b.parent || J(a.numberCursor) !== J(b.numberCursor) || J(pa) !== J(pb)) bad.push((follow ? "follow" : "off") + " " + wk + " " + J(cur));
  })));
  ok(!bad.length, name + ": notebook, guide, planner and saved place byte for byte (4 places × follow on/off × 2 weeks) — Number of the Day " + nums(NEW, nm, {}, true).join(" "), bad.join(" | "));
});
ok(J(NEW._internal.juCurriculumFromMastery(other.concat(NOPACK["all of 1–20 known"]))) === J(OLD._internal.juCurriculumFromMastery(other.concat(NOPACK["all of 1–20 known"]))), "the curriculum object itself is the same (no numbersTens without a card above 20)");

// ── 1. a pack kid: the first print starts at 21 ────────────────────────────────────────────────────────────────────
console.log("\n1. A kid with pack cards: the first print counts on from 21");
const tensLearning = R(1, 20, K).concat([Wk(30)], [40, 50, 60].map(L));          // (b) a week after the tap: 30 on the ladder, 40/50/60 learning
const tensOnly1 = R(1, 20, K).concat([30].map(L));                               //     the tens one at a time (a learning cap of 1)
const tensFar = R(1, 20, K).concat([30, 40, 50, 60, 70].map(Wk), [80, 90, 100].map(L));
[["30 on the ladder, 40/50/60 learning", tensLearning, "40 41 42 43 44"], ["30 learning (one at a time)", tensOnly1, "30 31 32 33 34"], ["30–70 on the ladder, 80/90/100 learning", tensFar, "80 81 82 83 84"]].forEach(([nm, it, was]) => {
  [true, false].forEach((follow) => {
    const a = nums(NEW, it, {}, follow), b = nums(OLD, it, {}, follow);
    ok(a.slice(0, 5).join(" ") === "21 22 23 24 25" && b.slice(0, 5).join(" ") === was, nm + (follow ? " (follow the drills on)" : " (follow off)") + ": was " + b.slice(0, 5).join(" ") + ", now " + a.slice(0, 5).join(" "), a);
  });
});
const cur1 = NEW._internal.juCurriculumFromMastery(other.concat(tensLearning));
ok(cur1.numbersFront === 21 && cur1.numbersTens === 60, "front 21, tens reach 60 (" + cur1.numbersFront + ", " + cur1.numbersTens + ")");
ok(NEW._internal.juCurriculumFromMastery(other.concat(R(1, 20, K), [P(30)], [L(40)])).numbersTens === 40, "a parked ten doesn't count toward the reach");
ok(NEW._internal.juCurriculumFromMastery(other.concat(R(1, 15, K), R(16, 18, L))).numbersFront === 16, "pack still waiting in the bank (16–18 learning): front 16, as today");
const stillLearning = R(1, 15, K).concat(R(16, 18, L), [L(30)]);   // a pack card started by hand while 1–20 still learn
ok(NEW._internal.juCurriculumFromMastery(other.concat(stillLearning)).numbersFront === 16, "a ten started while 16–18 still learn: the front stays 16");
const allIn = R(1, 20, K).concat(R(21, 100, (n) => n % 10 ? Wk(n) : K(n)));
ok(nums(NEW, allIn, {}, true).join() === nums(OLD, allIn, {}, true).join() && NEW._internal.juCurriculumFromMastery(other.concat(allIn)).numbersFront === 101, "every card 1–100 on the ladder: front 101, the plain review rotation as before");

// ── 2. no rewind: weeks in a row, the drill moving on ─────────────────────────────────────────────────────────────
console.log("\n2. Week after week, the drill moving on: the paper counts on and never drops back");
const TIMELINE = [
  ["wk12 tap a week ago: 30 on the ladder, 40/50/60 learning", tensLearning],
  ["wk13 30–40 on, 50/60/70 learning", R(1, 20, K).concat([30, 40].map(Wk), [50, 60, 70].map(L))],
  ["wk14 30–60 on, 70/80/90 learning", R(1, 20, K).concat([30, 40, 50, 60].map(Wk), [70, 80, 90].map(L))],
  ["wk15 30–80 on, 90/100 + 21 learning", R(1, 20, K).concat([30, 40, 50, 60, 70, 80].map(Wk), [90, 100, 21].map(L))],
  ["wk16 all tens on, 21–23 learning", R(1, 20, K).concat([30, 40, 50, 60, 70, 80, 90, 100].map(Wk), [21, 22, 23].map(L))],
  ["wk17 21–22 on, 23–25 learning", R(1, 20, K).concat([30, 40, 50, 60, 70, 80, 90, 100].map(Wk), [21, 22].map(Wk), [23, 24, 25].map(L))],
  ["wk18 21–25 on, 26–28 learning", R(1, 20, K).concat([30, 40, 50, 60, 70, 80, 90, 100].map(Wk), R(21, 25, Wk), R(26, 28, L))],
];
function walk(N, follow) {
  let nc = null; const rows = [];
  TIMELINE.forEach(([nm, it], i) => {
    const e = { weekNum: "week" + (12 + i), numberCursor: nc };
    const p = N.juPlanPreview(ctxOf(N, it, e, follow)), r = N.generate(preK, ctxOf(N, it, e, follow));
    rows.push({ nm, run: p.subjects.numbers.slots.map((s) => s.prompt), first: +p.subjects.numbers.slots[0].prompt, from: r.numberCursor && r.numberCursor.from });
    nc = r.numberCursor;
  });
  return rows;
}
[true, false].forEach((follow) => {
  const a = walk(NEW, follow), b = walk(OLD, follow), drops = [];
  for (let i = 1; i < a.length; i++) if (a[i].from < a[i - 1].from) drops.push(a[i].nm + ": " + a[i - 1].from + " → " + a[i].from);
  console.log("    " + (follow ? "follow on " : "follow off") + "  before → after (the week's Number of the Day)");
  a.forEach((r, i) => console.log("      " + r.nm.padEnd(58) + (b[i].run.join(" ")).padEnd(20) + " → " + r.run.join(" ")));
  ok(a[0].first === 21, (follow ? "follow on" : "follow off") + ": week 1 starts at 21");
  ok(!drops.length, (follow ? "follow on" : "follow off") + ": the saved place never goes back, week after week (" + a.map((r) => r.from).join(" → ") + ")", drops.join(" | "));
  ok(a[a.length - 1].from > 21 && a.slice(3).every((r) => r.first > 21), (follow ? "follow on" : "follow off") + ": when 21–29 start in the drill the paper keeps going from where it is (not back to 21)", a.map((r) => r.first));
});
// the paper is already past 21 when 21 starts (a place saved from 33): it keeps going
const startedLate = TIMELINE[4][1];
const keep = nums(NEW, startedLate, { weekNum: "week16", numberCursor: { week: 15, from: 33, adv: 5, fd: { nx: 38 } } }, true), keepOld = nums(OLD, startedLate, { weekNum: "week16", numberCursor: { week: 15, from: 33, adv: 5, fd: { nx: 38 } } }, true);
ok(keep[0] === "38", "21–23 learning, place saved at 33 (+5): was " + keepOld.slice(0, 5).join(" ") + ", now " + keep.slice(0, 5).join(" "), keep);
// the within-ten rule still holds from the tens' reach: a place far past the furthest ten starts again at the front
const far = nums(NEW, tensLearning, { weekNum: "week13", numberCursor: { week: 12, from: 75, adv: 5, fd: { nx: 80 } } }, true);
ok(far[0] === "21", "a place past the tens' reach + 10 (80 with 60 the furthest ten) still starts again at the front (her Q7 \"within ten\")", far);
// Number of the Day never jumps to 100
const jumps = [tensLearning, tensOnly1, tensFar, TIMELINE[3][1], R(1, 20, K).concat([L(100)])].filter((it) => nums(NEW, it, {}, true)[0] === "100" || nums(NEW, it, {}, false)[0] === "100");
ok(!jumps.length, "a first print never opens on 100 (even with only 100 learning)");

// ── 5. pages still fit ─────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n5. Pages still fit (headless Google Chrome)");
(function chromeMeasure() {
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (process.env.NO_CHROME || !fs.existsSync(chrome)) { console.log("  Chrome page measurement — SKIPPED (" + (process.env.NO_CHROME ? "NO_CHROME" : "no Google Chrome") + ")"); return; }
  const docs = [];
  [["pack kid, first print (21–25)", tensLearning, {}], ["pack kid, place at 95 (95–99)", allIn.filter((i) => +i.prompt < 95).concat(R(95, 99, L)), { weekNum: "week13", numberCursor: { week: 12, from: 90, adv: 5 } }],
   ["pack kid, 21–23 learning, place 38", startedLate, { weekNum: "week16", numberCursor: { week: 15, from: 33, adv: 5, fd: { nx: 38 } } }]].forEach(([nm, it, e]) => {
    [true, false].forEach((follow) => { const r = NEW.generate(preK, ctxOf(NEW, it, e, follow)); docs.push({ name: nm + (follow ? " · follow" : " · off") + " student", html: r.student }); docs.push({ name: nm + (follow ? " · follow" : " · off") + " guide", html: r.parent }); });
  });
  const M = "function(doc){var out=[];doc.querySelectorAll('.page').forEach(function(pg){var worst=pg.scrollHeight-pg.clientHeight;" +
    "pg.querySelectorAll('.body,.card,.p-sec,.p-sec-b,.col2,.key-section').forEach(function(el){var h=el.scrollHeight-el.clientHeight;if(h>worst)worst=h;});" +
    "var b=pg.querySelector('.body');if(b){var br=b.getBoundingClientRect(),low=br.top;Array.from(b.children).forEach(function(c){var r=c.getBoundingClientRect();if(r.height>0)low=Math.max(low,r.bottom);});worst=Math.max(worst,Math.round(low-br.bottom));}" +
    "out.push(worst);});return out;}";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nb-numpack-"));
  fs.writeFileSync(path.join(dir, "m.html"), '<!doctype html><meta charset="utf-8"><pre id="out">PENDING</pre><script>var D=' + JSON.stringify(docs.map((d) => d.html)).replace(/</g, "\\u003c") + ",M=" + M + ";" +
    "(async function(){var res=[];for(var h of D){var f=document.createElement('iframe');f.style.cssText='position:absolute;left:0;top:0;width:1000px;height:1200px;border:0';document.body.appendChild(f);" +
    "await new Promise(function(r){f.onload=r;f.srcdoc=h;});var d=f.contentDocument;try{await Promise.race([d.fonts.ready,new Promise(function(r){setTimeout(r,6000);})]);}catch(e){}" +
    "await new Promise(function(r){setTimeout(r,60);});res.push(M(d));f.remove();}document.getElementById('out').textContent='RESULT'+JSON.stringify(res)+'ENDRESULT';})()" +
    ".catch(function(e){document.getElementById('out').textContent='RESULT'+JSON.stringify({error:String(e)})+'ENDRESULT';});</script>");
  let dom = "";
  try { dom = cp.execFileSync(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile"), "--allow-file-access-from-files", "--virtual-time-budget=600000", "--dump-dom", "file://" + path.join(dir, "m.html")],
    { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024, timeout: 300000 }).toString(); }
  catch (e) { dom = String((e && e.stdout) || ""); if (!/RESULT[\s\S]*ENDRESULT/.test(dom)) { console.log("  Chrome page measurement — SKIPPED: " + String(e.message).split("\n")[0].slice(0, 120)); return; } }
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
  const m = /RESULT([\s\S]*?)ENDRESULT/.exec(dom); let res = null; try { res = JSON.parse(m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")); } catch (e) {}
  if (!res || res.error) { ok(false, "Chrome page measurement ran", res && res.error); return; }
  const over = [], summary = [];
  docs.forEach((d, i) => { const a = res[i]; a.forEach((v, p) => { if (v > 2) over.push(d.name + " page " + p + " +" + v + "px"); }); summary.push(d.name + " " + a.length + "p max " + Math.max.apply(null, a) + "px"); });
  console.log("  measured: " + summary.join(" · "));
  ok(!over.length, "every page of a pack kid's pre-K notebook and guide fits (21–25, 95–99, 38–42; follow on and off)", over.join(" | "));
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
