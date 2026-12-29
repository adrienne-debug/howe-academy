// 🔢 NT_SHARED46 — 4th- and 6th-grade Number thinking for every kid (route step 2 of the "another family" check; her "Yes, start
// them" 2026-12-02). Run: node test_nt_shared46.js
//  (a) the content: 60 questions at 4th and 60 at 6th, the same shape as the other rungs; ids unique; nothing copied from the
//      private per-kid banks; no kid name; 4th sits between 3rd and 5th, 6th between 5th and 7th; the 480 older questions untouched
//  (b) the code: one small block in index.html, four marked lines in notebooks.js, the generator's block; the engine's default
//      track is EXACTLY the old one (the new rungs only count when the caller asks for { shared: true })
//  (c) the whole app in the demo sandbox, this tree vs the tree minus the feature (block cut, marked lines put back, the file
//      without the two rungs — no git): a kid WITH a bank — every built-in notebook kid, a made-up starter kid and a made-up
//      Pre-K-look kid — gets the same pages, context, Ladders card and placement check, byte for byte
//  (d) made-up kids WITHOUT a bank: each dead end reproduced in the baseline, then gone — the card's bank line, the starter's
//      "no shared questions" line, the picker's disabled "(the question bank)" options, the placement printout's bank words,
//      a 3rd grader stopping at 4th — and the 4th / 6th grader's Number thinking page prints, answers only in the parent guide
//  (e) page fit in Google Chrome headless: every 4th / 6th week + answer page in the starter look, the longest questions in
//      their boxes, whole builds paper and tablet — 11in, nothing clipped (SKIPPED, said plainly, with no Chrome)
// Made-up kids only (nia, oto, pim, kip, kidp); no family data, no Firebase.
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os"), cp = require("child_process");
const SB = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = rd("notebooks.js"), IX = rd("index.html"), GEN = rd("ladders/gen_number_thinking.js");
const NUM = JSON.parse(rd("ladders/number_thinking.json")), READ = JSON.parse(rd("ladders/read_and_answer.json"));
const FX = JSON.parse(rd("test_fixtures/living_demo_family.json"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const J = (x) => JSON.stringify(x), clone = (o) => JSON.parse(J(o));
const num = (s) => Number(String(s).replace(/−/g, "-"));
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const load = (s) => { const w = {}; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB0 = load(SRC);
// the live kids' ids are the built-in notebooks' keys — read from the code, never typed here
const LIVE = Object.keys(NB0.GENERATORS);
const NAMES = new RegExp("\\b(" + LIVE.join("|") + ")\\b", "i");

// ════════════════════════════════════ (a) the content ════════════════════════════════════
console.log("(a) the content — ladders/number_thinking.json");
const NEW = ["g4", "g6"];
ok("levels in ladder order, 4th and 6th in their places", J(Object.keys(NUM.levels)) === J(NUM.order) && J(NUM.order) === J(["prek", "k", "g1", "g2", "g3", "g4", "g5", "g6", "g7", "g8"]));
ok("4th and 6th are still marked as bank rungs (for a kid who has a bank), and the file names no kid", NUM.haveElsewhere && NUM.haveElsewhere.g4 && NUM.haveElsewhere.g6 &&
  !NAMES.test(J(NUM.haveElsewhere) + NUM.note));
const allIds = new Set(), allKeys = new Set();
Object.keys(NUM.levels).forEach((lv) => Object.entries(NUM.levels[lv].items).forEach(([id, x]) => { allIds.add(id); allKeys.add(x.type + "|" + x.text); }));
ok("every id and every question in the file is unique (" + allIds.size + ")", allIds.size === Object.keys(NUM.levels).reduce((n, lv) => n + Object.keys(NUM.levels[lv].items).length, 0) && allKeys.size === allIds.size);
// the private banks beside the app (found by pattern, not by name): not one question copied, even with the spacing changed
const BANKS = fs.readdirSync(__dirname).filter((f) => /_quant_bank\.json$/.test(f));
const squash = (s) => String(s || "").replace(/\s+/g, "").replace(/-/g, "−");
const bankTexts = new Set();
BANKS.forEach((f) => { const walk = (o) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === "object") { if (typeof o.text === "string") bankTexts.add(squash(o.text)); Object.values(o).forEach(walk); } }; walk(JSON.parse(rd(f))); });
for (const lv of NEW) {
  const L = NUM.levels[lv], items = Object.entries(L.items).map(([id, x]) => Object.assign({ id }, x)).sort((a, b) => a.o - b.o);
  ok(lv + ": 60 questions, 5 choices, 5 named stages of 12, no optional stage", items.length === 60 && L.choices === 5 && L.stages.length === 5 && L.optStages === undefined &&
    L.stages.every((s, i) => items.filter((x) => x.st === i + 1).length === 12 && typeof s === "string" && s.length > 8) && items.every((x) => !x.opt));
  ok(lv + ": label, o 1…60 in order, stages only go up", L.label === (lv === "g4" ? "4th grade" : "6th grade") && items.every((x, i) => x.o === i + 1 && x.lv === lv && (i === 0 || x.st >= items[i - 1].st)));
  ok(lv + ": the three kinds take turns — series, pairs, puzzle — like 3rd / 5th / 7th", items.every((x, i) => x.type === ["NS", "NA", "NP"][i % 3]));
  ok(lv + ": ids nt_" + lv + "_<7>", items.every((x) => new RegExp("^nt_" + lv + "_[0-9a-z]{7}$").test(x.id)));
  ok(lv + ": every question has 5 different choices, numbers low → high, an answer letter and a rule line; one ? (puzzle lines split by ' / ')",
    items.every((x) => x.c.length === 5 && new Set(x.c).size === 5 && x.c.map(num).every((v, i, a) => Number.isFinite(v) && (i === 0 || v > a[i - 1])) && /^[A-E]$/.test(x.ans) &&
      typeof x.rule === "string" && x.rule.length > 5 && (x.text.match(/\?/g) || []).length === 1 && !/undefined|NaN/.test(x.text + x.rule + x.c.join())));
  const cnt = {}; items.forEach((x) => (cnt[x.ans] = (cnt[x.ans] || 0) + 1));
  ok(lv + ": the right letter is spread out (each of A–E used, none more than 16 of 60) " + J(cnt), Object.keys(cnt).length === 5 && Math.max(...Object.values(cnt)) <= 16);
  ok(lv + ": no kid or family name, no he/she in any question or rule", items.every((x) => !NAMES.test(x.text + " " + x.rule) && !/\b(he|she|his|her|him)\b/i.test(x.rule)));
  ok(lv + ": nothing copied from the private banks (" + BANKS.length + " bank file" + (BANKS.length === 1 ? "" : "s") + ", " + bankTexts.size + " questions checked)", BANKS.length > 0 && bankTexts.size > 50 && items.every((x) => !bankTexts.has(squash(x.text))));
}
// no second answer a child could defend: a woven strand shown only 3 times must step evenly (1, 2, 4 could be ×2 or +1, +2, +3),
// and a series whose shown numbers also fit equal steps, an equal ratio, steady second steps or "add the two before" must not
// have that other rule's number among its choices (the blind solve found the first trap; this keeps a regeneration from it)
for (const lv of NEW) {
  const bad = [];
  Object.values(NUM.levels[lv].items).filter((x) => x.type === "NS").forEach((x) => {
    const t = x.text.split("  "), key = num(x.c["ABCDE".indexOf(x.ans)]);
    if (/woven/.test(x.rule)) [0, 1].forEach((par) => { const s = t.filter((v, i) => i % 2 === par && v !== "?").map(num), d = s.slice(1).map((v, i) => v - s[i]); if (s.length < 4 && new Set(d).size > 1) bad.push(x.text); });
    else if (t.indexOf("?") === t.length - 1) {
      const s = t.slice(0, -1).map(num), alts = [], E = 1e-9, last = s.length - 1;
      const rules = [(a) => 2 * a[a.length - 1] - a[a.length - 2], (a) => a[a.length - 1] * a[a.length - 1] / a[a.length - 2], (a) => a[a.length - 1] + a[a.length - 2]];
      rules.forEach((f) => { if (s.slice(2).every((v, i) => Math.abs(f(s.slice(0, i + 2)) - v) < E)) alts.push(f(s)); });
      if (s.length >= 3 && s.slice(3).every((v, i) => Math.abs(3 * s[i + 2] - 3 * s[i + 1] + s[i] - v) < E)) alts.push(3 * s[last] - 3 * s[last - 1] + s[last - 2]);
      alts.forEach((a) => { if (Math.abs(a - key) > E && x.c.map(num).some((c) => Math.abs(c - a) < E)) bad.push(x.text + " (also " + a + ")"); });
    }
  });
  ok(lv + ": no series a child could answer two ways from the choices given", !bad.length, bad);
}
// where they sit: 4th = whole numbers and × / ÷ and two-step rules, ◆ only in its bridge stage; 6th = decimals, percent, ratio,
// squares and cubes, nothing below zero (7th's "below zero" stage starts that)
{
  const its = (lv) => Object.values(NUM.levels[lv].items);
  ok("4th: whole numbers only, nothing below zero, no squares / roots / % / ratio; ◆ only in stage 5 (5th grade starts with them)",
    its("g4").every((x) => !/\d\.\d|−\d|[²³√%:]/.test(x.text + x.c.join(" ")) && (x.st === 5 || !/◆/.test(x.text))) && its("g4").some((x) => /◆/.test(x.text)));
  ok("4th climbs from 3rd's top: × and ÷ rules, two steps taking turns, woven patterns, both sides balance",
    ["multiply by", "divide by|halve", "two steps taking turns", "woven", "the right side is|the left side is", "two steps: ×"].every((w) => its("g4").some((x) => new RegExp(w).test(x.rule))));
  ok("6th: nothing below zero; has decimals, a percent, an equal ratio, squares and a cube, a bracket puzzle",
    its("g6").every((x) => !/−\d/.test(x.text)) && ["\\d\\.\\d", "%", " : ", "²|√", "\\(\\? "].every((w) => its("g6").some((x) => new RegExp(w).test(x.text))) && its("g6").some((x) => /cube/.test(x.rule)));
  ok("…and 7th still has what 6th leaves to it (below zero, cubes in its own stage)", its("g7").some((x) => /−\d/.test(x.text)));
}
// the older rungs are exactly as reviewed (the generator made 4th / 6th last, with their own seed)
{
  const core = []; for (const [lv, L] of Object.entries(NUM.levels)) if (!NEW.includes(lv)) for (const [id, x] of Object.entries(L.items)) if (!x.opt) core.push([id, x]);
  const fp = require("crypto").createHash("sha256").update(J(core)).digest("hex").slice(0, 16);
  ok("the 480 older core questions and their ids are unchanged (fingerprint " + fp + ")", core.length === 480 && fp === "8f5520a77296133a");
  const { build } = require(path.join(__dirname, "ladders", "gen_number_thinking.js"));
  ok("the generator still makes this exact file", J(build()) === J(NUM));
  const { check } = require(path.join(__dirname, "ladders", "check_number_thinking.js"));
  const sub = { levels: { g4: NUM.levels.g4, g6: NUM.levels.g6 } }, rep = check(sub);
  ok("the independent checker solves all 120 blind and agrees with every key", rep.total === 120 && rep.agree === 120, rep.problems.slice(0, 4));
}

// ════════════════════════════════════ (b) the code ════════════════════════════════════
console.log("(b) the code");
const I0 = IX.indexOf("// NT_SHARED46_START"), I1 = IX.indexOf("// NT_SHARED46_END\n");
ok("one NT_SHARED46 block in index.html, right after STARTER_LADDERS_END", I0 === IX.indexOf("// STARTER_LADDERS_END\n") + "// STARTER_LADDERS_END\n".length && I1 > I0 && IX.indexOf("NT_SHARED46_START", I0 + 5) < 0);
const ixBlk = IX.slice(I0, I1 + "// NT_SHARED46_END\n".length);
ok("the block: dated, her yes quoted, one function, no write, no name", /2026-12-02/.test(ixBlk) && /"Yes,\s*(\/\/\s*)?start them"/.test(ixBlk) && (ixBlk.match(/^function /gm) || []).length === 1 &&
  !/db\.|nbLadderWrite|HA_LS|\.set\(|\.update\(/.test(ixBlk) && !NAMES.test(ixBlk));
// index.html: the lines that now pass the kid (now → before). The baseline puts them back.
const HOOKS_IX = [
  ['function nbLadderTrack(kind,kid){ const L=nbLadderLib(), d=nbLadderData(kind); return (L&&d)?((typeof nbLadShared==="function"&&nbLadShared(kind,kid))?L.track(kind,d,{shared:true}):L.track(kind,d)):null; }   // 🔢 NT_SHARED46: a kid with no bank → the shared 4th / 6th rungs',
   'function nbLadderTrack(kind){ const L=nbLadderLib(), d=nbLadderData(kind); return (L&&d)?L.track(kind,d):null; }'],
  ['?nsLadState(o,kid):o; }', '?nsLadState(o):o; }'],
  ['if(st.on){ const t=nbLadderTrack(kind,kid); if(t&&L){ ready=true;', 'if(st.on){ const t=nbLadderTrack(kind); if(t&&L){ ready=true;'],
  ['  const t=nbLadderTrack(kind,kid); lv=String(lv==null?"":lv);', '  const t=nbLadderTrack(kind); lv=String(lv==null?"":lv);'],
  ['st=nbLadderState(kid,kind), t=nbLadderTrack(kind,kid), L=nbLadderLib();', 'st=nbLadderState(kid,kind), t=nbLadderTrack(kind), L=nbLadderLib();'],
  ['doc=r[0].ladders.placementDoc(kind,r[1],{lv:lv,kidName:cap(kid),shared:nbLadShared(kind,kid)});', 'doc=r[0].ladders.placementDoc(kind,r[1],{lv:lv,kidName:cap(kid)});'],
  ['const st=nbLadderState(kid,"number"), t=nbLadderTrack("number",kid), L=nbLadderLib(), w=(st.lv&&t&&L)?L.where(t,st):null;', 'const st=nbLadderState(kid,"number"), t=nbLadderTrack("number"), L=nbLadderLib(), w=(st.lv&&t&&L)?L.where(t,st):null;'],
  ['function nsLadState(o,kid){\n  try{ const t=nbLadderTrack("number",kid), L=nbLadderLib();', 'function nsLadState(o){\n  try{ const t=nbLadderTrack("number"), L=nbLadderLib();'],
];
ok("each index.html hook is there exactly once", HOOKS_IX.every(([a]) => IX.split(a).length === 2), HOOKS_IX.map(([a]) => IX.split(a).length - 1));
ok("every nbLadderTrack call for the number ladder passes the kid (none is left on the bank-only track by accident)",
  !/nbLadderTrack\("number"\)/.test(IX) && (IX.match(/nbLadderTrack\(kind\)/g) || []).length === 0);
let BASE_IX = IX.slice(0, I0) + IX.slice(I1 + "// NT_SHARED46_END\n".length);
HOOKS_IX.forEach(([a, b]) => { BASE_IX = BASE_IX.replace(a, () => b); });
BASE_IX = require("./test_fixtures/nb_trail_out.js").out(BASE_IX);   // 🏡 NBOWNREADY (2026-12-28) asks for shared tracks of its own
ok("the index.html baseline has no trace of it", !/NT_SHARED46|nbLadShared|shared:true|nsLadState\(o,kid\)/.test(BASE_IX));
const HOOKS_NB = [
  ["  //  • The number ladder's 4th- and 6th-grade rungs (data.haveElsewhere) are, for a kid WITH their own Number Reasoning bank, the\n  //    question bank Mom keeps on the Notebook tab: reaching one STOPS the ladder and says so (\"next is the 4th-grade question\n  //    bank\"); it is never skipped, and Mom sets the next level when the bank is done. NT_SHARED46 (2026-12-02): the file now has\n  //    shared 4th / 6th rungs too, used only when the caller asks — ladTrack(kind, data, { shared: true }) — for a kid with no bank.\n",
   "  //  • The number ladder's 4th- and 6th-grade rungs are not in the file — they are the question banks Mom keeps on the Notebook\n  //    tab (data.haveElsewhere). Reaching one STOPS the ladder and says so (\"next is the 4th-grade question bank\"); it is never\n  //    skipped. Mom sets the next level when the child is done with the bank.\n"],
  ["  function ladTrack(kind, data, o) {   // NT_SHARED46: o = { shared: true } → the file's own 4th / 6th rungs, not the bank rungs\n", "  function ladTrack(kind, data) {\n"],
  ["      var shared = !!(o && o.shared);   // NT_SHARED46\n", ""],
  ["        if (banks[k] && !shared) { lv[k] = { lv: k, label: ladWord(k), bank: true, items: [] }; order.push(k); }   // NT_SHARED46: a bank rung, as before, even now the file has it\n        else if (L && typeof L === \"object\") {",
   "        if (L && typeof L === \"object\") {"],
  ["    var track = ladTrack(kind, data, opts.shared ? { shared: true } : null), pr = track ? ladderPlacementPair(track, opts.lv) : null;   // NT_SHARED46: opts.shared — a kid with no bank\n",
   "    var track = ladTrack(kind, data), pr = track ? ladderPlacementPair(track, opts.lv) : null;\n"],
];
ok("each notebooks.js marked line is there exactly once, and nothing else in notebooks.js names it", HOOKS_NB.every(([a]) => SRC.split(a).length === 2) &&
  SRC.split("\n").filter((l) => /NT_SHARED46/.test(l)).length === 5, HOOKS_NB.map(([a]) => SRC.split(a).length - 1));
let BASE_NB = SRC; HOOKS_NB.forEach(([a, b]) => { BASE_NB = BASE_NB.replace(a, () => b); });
ok("the notebooks.js baseline has no trace of it", !/NT_SHARED46|shared: true/.test(BASE_NB));
const BASE_NUM = clone(NUM); NEW.forEach((lv) => delete BASE_NUM.levels[lv]);
ok("the generator's NT_SHARED46 block: 4th and 6th made last, own seed", /NT_SHARED46_START/.test(GEN) && /NT_SHARED46_END/.test(GEN) && /seedFor\(lv \+ "-shared"\)/.test(GEN) && !NAMES.test(code(GEN.slice(GEN.indexOf("NT_SHARED46_START"), GEN.indexOf("NT_SHARED46_END")))));
// the engine: the default track is the old one; { shared } climbs the rungs
const NB = load(SRC.replace("_internal: {", "_internal: { lr3Css: lr3Css, lr3AddCss: lr3AddCss, lnFullHtml: lnFullHtml, slNumPage: slNumPage, slNumKey: slNumKey, SL_LNT_CSS: SL_LNT_CSS,")), OLD = load(BASE_NB), L = NB.ladders, I = NB._internal;
const TB = L.track("number", NUM), TS = L.track("number", NUM, { shared: true });
ok("default track (a kid with a bank) = the old engine's track on the old file, exactly", J(TB) === J(OLD.ladders.track("number", BASE_NUM)) && TB.levels.g4.bank && TB.levels.g6.bank && !TB.levels.g4.items.length);
ok("…and = the new engine on the old file (the new rungs change nothing unless asked)", J(TB) === J(L.track("number", BASE_NUM)) && J(L.track("number", BASE_NUM, { shared: true })) === J(TB));
ok("shared track: 4th and 6th are rungs of 60 questions, no bank rung anywhere", !TS.levels.g4.bank && !TS.levels.g6.bank && TS.levels.g4.items.length === 60 && TS.levels.g6.items.length === 60 && TS.order.every((k) => !TS.levels[k].bank) && J(TS.order) === J(TB.order));
ok("reading: { shared } changes nothing", J(L.track("reading", READ, { shared: true })) === J(L.track("reading", READ)));
{
  // LADSTAY (Adrienne 2026-12-27): with no bank a finished level goes round again; Mom moves the child up. It used to climb.
  const nx = L.next(TS, { lv: "g3", cur: { week: 14, lv: "g3", from: 57, adv: 0 } }, 15, 5), nb = L.next(TB, { lv: "g3", cur: { week: 14, lv: "g3", from: 57, adv: 0 } }, 15, 5);
  ok("engine: 3rd without a bank goes round again in 3rd (3 + 2 questions, no stop); with a bank it stops at 4th as before",
    J(nx.items.map((x) => x.lv + ":" + x.num)) === J(["g3:58", "g3:59", "g3:60", "g3:1", "g3:2"]) && !nx.stop && J(nx.cursor) === J({ week: 15, lv: "g3", from: 57, adv: 5, opt: false }) &&
    nb.items.length === 3 && nb.stop && nb.stop.lv === "g4");
  const n5 = L.next(TS, { lv: "g5", cur: { week: 14, lv: "g5", from: 58, adv: 0 } }, 15, 5);
  ok("engine: 5th and 6th without a bank stay where they are", J(n5.items.map((x) => x.lv)) === J(["g5", "g5", "g5", "g5", "g5"]) &&
    J(L.next(TS, { lv: "g6", cur: { week: 14, lv: "g6", from: 58, adv: 0 } }, 15, 5).items.map((x) => x.lv)) === J(["g6", "g6", "g6", "g6", "g6"]));
  const pBank = L.placementDoc("number", NUM, { lv: "g4", kidName: "Nia" }), pOld = OLD.ladders.placementDoc("number", BASE_NUM, { lv: "g4", kidName: "Nia" });
  const pShared = L.placementDoc("number", NUM, { lv: "g4", kidName: "Nia", shared: true });
  ok("placement at 4th: a bank kid's check is the old one byte for byte; without a bank it uses the 4th-grade rung and says nothing of a bank",
    pBank === pOld && /question bank/.test(pOld) && !/question bank/.test(pShared) && TS.levels.g4.items.slice(0, 40).some((it) => pShared.indexOf(it.text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")) >= 0));
  const p6 = L.placementDoc("number", NUM, { lv: "g6", kidName: "Oto", shared: true });
  ok("placement at 6th without a bank: no bank words, 6th-grade questions in it", !/question bank/.test(p6) && TS.levels.g6.items.some((it) => p6.indexOf(it.text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")) >= 0));
}

// ════════════════════════════════════ (c)+(d) the whole app ════════════════════════════════════
console.log("(c) the whole app, made-up family — a kid with a bank is byte for byte the same; (d) kids without one");
const DATES = { monday: "December 7", tuesday: "December 8", wednesday: "December 9", thursday: "December 10", friday: "December 11" };
const NOBANK = [{ id: "nia", grade: "4" }, { id: "oto", grade: "6" }, { id: "pim", grade: "3" }];
const COL = ["#1e3a5f", "#2d5a3d", "#5b3a8c", "#c45e1a", "#475569"];
const ROSTER = NOBANK.concat([{ id: "kip", grade: "4" }]).map((k, i) => ({ id: k.id, name: k.id.charAt(0).toUpperCase() + k.id.slice(1), color: COL[i], badge: "#eee", schoolAge: true, grade: k.grade }));
const FAMILY = Object.assign({}, FX.family, { roster: ROSTER });
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ntshared46-"));
fs.writeFileSync(path.join(dir, "index.html"), BASE_IX);
function boot(indexPath, nbSrc, numData) {
  const clock = SB.makeClock(Date.parse("2026-12-04T19:00:00-05:00")); clock.boot = clock.now;
  const sched = SB.makeScheduler(clock), db = SB.makeDb({}, clock, sched);
  const dev = SB.bootDevice({ name: "A", dev: "devA", clock, sched, db, indexPath, family: FAMILY });
  vm.runInContext(nbSrc, dev.ctx);
  return { dev, db, sched, numData, run: (e) => vm.runInContext(e, dev.ctx) };
}
const NOW = boot(path.join(__dirname, "index.html"), SRC, NUM), BEF = boot(path.join(dir, "index.html"), BASE_NB, BASE_NUM), WORLDS = [NOW, BEF];
const QB = { items: { qa: { o: 1, type: "NS", text: "3  6  9  ?", c: ["10", "11", "12", "13", "15"], ans: "C", rule: "add 3" }, qb: { o: 2, type: "NP", text: "? + 4 = 9", c: ["3", "4", "5", "6", "13"], ans: "C", rule: "9 − 4 = 5" } } };
(async function main() {
  for (const W of WORLDS) {
    W.dev.momOn();
    W.dev.ctx.__lad = { reading: READ, number: W.numData };
    W.run('nbLadderLoad("reading",u=>Promise.resolve({ok:true,json:()=>Promise.resolve(__lad.reading)})).catch(()=>{}); nbLadderLoad("number",u=>Promise.resolve({ok:true,json:()=>Promise.resolve(__lad.number)})).catch(()=>{});');
    await W.sched.drain();
    W.run('nbWeekOverride={wk:"week15",dates:' + J(DATES) + ',tasks:[]};');
  }
  ok("both worlds boot, the files loaded, week 15; only this tree has the feature", WORLDS.every((W) => !!W.run('nbLadderData("number")') && W.run("nbTargetWkNum()") === 15) &&
    NOW.run("typeof nbLadShared") === "function" && BEF.run("typeof nbLadShared") === "undefined" && !BEF.run('nbLadderData("number")').levels.g4 && !!NOW.run('nbLadderData("number")').levels.g4);
  const card = (W, kid) => { W.run("_nbLadOpen[" + J(kid) + "]=true;"); return W.run("nbLadderCardHtml(" + J(kid) + ")"); };
  const txt = (h) => h.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
  const build = (W, kid, extra) => { const c = W.run("haNbContext(" + J(kid) + ")"); Object.assign(c, extra || {}); return W.run("HoweNotebooks").generate(kid, c); };
  const both = (o) => (o.student || "") + "\n<<PARENT>>\n" + (o.parent || "") + "\n<<CUR>>" + J([o.readingCursor, o.numberLadderCursor]);
  const place = (W, kid) => W.run('HoweNotebooks.ladders.placementDoc("number",nbLadderData("number"),{lv:nbLadderLevelOf(' + J(kid) + ',"number").lv,kidName:cap(' + J(kid) + ')' + (W === NOW ? ',shared:nbLadShared("number",' + J(kid) + ')' : '') + '})');
  const set = (kid, v) => WORLDS.forEach((W) => W.run("notebookSettings[" + J(kid) + "]=" + J(v) + ";"));

  // (c) a kid WITH a bank: everything the same, in every ladder state
  {
    const th = Object.keys(NOW.run("HoweNotebooks.themes"))[0];
    const KIDS = LIVE.concat(["kip", "kidp"]);
    const STATES = {
      "3rd, near the end (climbs into 4th)": { reading: { on: true }, number: { on: true, lv: "g3", cur: { week: 14, lv: "g3", from: 57, adv: 0, opt: false } } },
      "4th picked": { number: { on: true, lv: "g4" } },
      "6th picked": { reading: { on: true, lv: "g5" }, number: { on: true, lv: "g6" } },
      "5th, at the end (climbs into 6th)": { number: { on: true, lv: "g5", cur: { week: 14, lv: "g5", from: 58, adv: 0, opt: false } } },
      "no level (the grade's own)": { number: { on: true } },
    };
    const dCtx = [], dPages = [], dCard = [], dPlace = [];
    let stops = 0;
    for (const [sn, lad] of Object.entries(STATES)) for (const kid of KIDS) {
      set(kid, Object.assign({ quantBank: clone(QB), ladders: clone(lad) }, kid === "kidp" ? { notebookTheme: th } : {}));
      if (!NOW.run("nbLadderHasBank(" + J(kid) + ")") || NOW.run('nbLadShared("number",' + J(kid) + ")")) { dCtx.push(kid + " has no bank?"); continue; }
      if (J(NOW.run("haNbContext(" + J(kid) + ").ladders")) !== J(BEF.run("haNbContext(" + J(kid) + ").ladders"))) dCtx.push(kid + " | " + sn);
      if (both(build(NOW, kid)) !== both(build(BEF, kid))) dPages.push(kid + " | " + sn);
      if (card(NOW, kid) !== card(BEF, kid)) dCard.push(kid + " | " + sn);
      const lv = NOW.run('nbLadderLevelOf(' + J(kid) + ',"number").lv');
      if (lv && place(NOW, kid) !== place(BEF, kid)) dPlace.push(kid + " | " + sn);
      const nx = NOW.run("haNbContext(" + J(kid) + ").ladders");
      if (nx && nx.number && nx.number.next && nx.number.next.stop) stops++;
    }
    const n = Object.keys(STATES).length * KIDS.length;
    ok("a kid with a bank — the " + LIVE.length + " built-in notebook kids, a starter kid, a Pre-K-look kid × " + Object.keys(STATES).length + " ladder states: the notebook context's ladders = before (" + n + ")", !dCtx.length, dCtx);
    ok("…every page of the notebook and the parent guide = before, byte for byte", !dPages.length, dPages);
    ok("…the Ladders card = before, byte for byte (bank words, the disabled bank options and all)", !dCard.length, dCard);
    ok("…the number placement check = before, byte for byte", !dPlace.length, dPlace);
    ok("…and the bank rung still stops the ladder for them (the climbs into 4th / 6th and the picks of 4th / 6th: " + stops + " stops)", stops >= KIDS.length * 2);
    set("kip", { quantBank: clone(QB), ladders: { number: { on: true, lv: "g4" } } });
    ok("…e.g. the starter kid with a bank: its card still says the 4th-grade bank line it said before", card(NOW, "kip") === card(BEF, "kip") && /there are no shared 4th-grade number questions yet|question bank/i.test(txt(card(NOW, "kip"))));
    for (const kid of KIDS) set(kid, {});
  }

  // (d) kids WITHOUT a bank: each dead end, then the fix
  const th = Object.keys(NOW.run("HoweNotebooks.themes"))[0];
  set("kidp", { notebookTheme: th, ladders: { number: { on: true, lv: "g4" } } });
  const kpN = txt(card(NOW, "kidp")), kpB = txt(card(BEF, "kidp"));
  ok("dead end 1 (baseline): a Pre-K-look kid at 4th — 'Next is the 4th-grade question bank (its card is on this tab)'", /Next is the 4th-grade question bank \(its card is on this tab\)/.test(kpB), kpB.slice(0, 900));
  ok("…now: 'Starts at question 1 of 60 in 4th grade.' and no bank words", /Starts at question 1 of 60 in 4th grade\./.test(kpN) && !/question bank|its card is on this tab/.test(kpN), kpN.slice(0, 900));
  set("kidp", {});
  for (const k of NOBANK) set(k.id, { ladders: { reading: { on: true }, number: { on: true } } });
  const cN = txt(card(NOW, "nia")), cB = txt(card(BEF, "nia")), hN = card(NOW, "nia"), hB = card(BEF, "nia");
  ok("dead end 2 (baseline): the starter's 'There are no shared 4th-grade number questions yet …' — on the row and in the note", /There are no shared 4th-grade number questions yet, so no Number thinking page prints at this level\./.test(cB) && /Number thinking: there are no shared 4th-grade/.test(cB));
  ok("…now: the 4th grader's row starts the 4th-grade rung, the note says the page prints; no 'no shared'", /Starts at question 1 of 60 in 4th grade\./.test(cN) && /Number thinking: prints in the notebook as a page of its own — one question for each school day, read by the child/.test(cN) && !/no shared|question bank/.test(cN), cN.slice(0, 1500));
  ok("dead end 3 (baseline): the level picker's disabled '4th grade (the question bank)' and '6th grade (the question bank)'", /<option value="g4" disabled>4th grade \(the question bank\)<\/option>/.test(hB) && /<option value="g6" disabled>6th grade \(the question bank\)<\/option>/.test(hB));
  ok("…now: plain '4th grade' and '6th grade', both pickable", /<option value="g4">4th grade<\/option>/.test(hN) && /<option value="g6">6th grade<\/option>/.test(hN) && !/the question bank/.test(hN));
  NOW.run('nbLadderSetLevel("nia","number","g6");'); BEF.run('nbLadderSetLevel("nia","number","g6");');
  ok("…and picking 6th now saves (the baseline refused it for a kid with no bank)", NOW.run('notebookSettings.nia.ladders.number.lv') === "g6" && !BEF.run('notebookSettings.nia.ladders.number.lv'));
  set("nia", { ladders: { reading: { on: true }, number: { on: true } } });
  const plN = place(NOW, "nia"), plB = place(BEF, "nia");
  ok("dead end 4 (baseline): the number placement printout at 4th — 'the question bank on the Notebook tab'", /question bank on the Notebook tab/.test(plB));
  ok("…now: no bank words; the check uses the 4th-grade rung", !/question bank/.test(plN) && /4th grade/.test(plN));
  // the pages: 4th and 6th print, one question per school day, answers only in the parent guide
  for (const k of NOBANK) {
    const o = build(NOW, k.id), b = build(BEF, k.id), want = { nia: "g4", oto: "g6", pim: "g3" }[k.id];
    const nItems = NOW.run('haNbContext(' + J(k.id) + ').ladders.number.next.items');
    const qs = (o.student.match(/<div class="lnt-q">/g) || []).length;
    ok(k.id + " (" + k.grade + "th, no bank): a Number thinking page with 5 questions (one per school day) at " + want + "; the cursor saves " + want, qs === 5 && /Number Thinking — Week 15/.test(o.student) &&
      o.numberLadderCursor && o.numberLadderCursor.lv === want && o.numberLadderCursor.adv === 5 && nItems.every((x) => x.lv === want), [qs, o.numberLadderCursor]);
    if (k.id !== "pim") ok(k.id + ": the baseline printed no number page (the dead end)", !/Number Thinking — Week/.test(b.student) && !b.numberLadderCursor);
    const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    ok(k.id + ": every rule and right answer is in the parent guide only (the Teaching Companion answer page), never on the child's page",
      nItems.every((x) => o.parent.indexOf(esc(x.item.rule)) >= 0 && o.student.indexOf(esc(x.item.rule)) < 0) && /Teaching Companion — Number Thinking · answers/.test(o.parent) && !/lnt-key/.test(o.student.replace(/<style>[\s\S]*?<\/style>/g, "")));
    ok(k.id + ": no dead-end words anywhere (pages, guide, card)", !/no shared|question bank|its card is on this tab/.test(o.student + o.parent + txt(card(NOW, k.id))));
    ok(k.id + ": no live-family name in the pages", !NAMES.test(o.student + o.parent));
  }
  // dead end 5: a 3rd grader who climbs into 4th
  set("pim", { ladders: { number: { on: true, cur: { week: 14, lv: "g3", from: 57, adv: 0, opt: false } } } });
  const pN = build(NOW, "pim"), pB = build(BEF, "pim");
  const pnItems = NOW.run('haNbContext("pim").ladders.number.next');
  ok("dead end 5 (baseline): a 3rd grader at the end of 3rd gets 3 questions and the ladder stops at 4th", (pB.student.match(/<div class="lnt-q">/g) || []).length === 3 && /no shared questions yet, so it stops there/.test(pB.parent) &&
    J(pB.numberLadderCursor) === J({ week: 15, lv: "g3", from: 57, adv: 3, opt: false }));
  ok("…now: 3rd-grade questions 58–60 then 1–2 again, no stop", (pN.student.match(/<div class="lnt-q">/g) || []).length === 5 &&
    J(pnItems.items.map((x) => x.lv + ":" + x.num)) === J(["g3:58", "g3:59", "g3:60", "g3:1", "g3:2"]) && !pnItems.stop && /3rd grade · questions 58–60 of 60 · then /.test(pN.student) && !/4th grade · question/.test(pN.student) &&
    !/stops there/.test(pN.parent) && /finished 3rd grade and is going through it again\. When your child is ready for 4th grade, tap Move up/.test(pN.parent));
  NOW.run('nbWeekOverride={wk:"week16",dates:' + J({ monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" }) + ',tasks:[]};');
  NOW.run('notebookSettings.pim.ladders.number.cur=' + J(pN.numberLadderCursor) + ';');
  const p16 = build(NOW, "pim");
  ok("…and the next week carries on in 3rd (questions 3–7)", J(NOW.run('haNbContext("pim").ladders.number.next.items').map((x) => x.lv + ":" + x.num)) === J(["g3:3", "g3:4", "g3:5", "g3:6", "g3:7"]) && /3rd grade · questions 3–7 of 60/.test(p16.student));
  NOW.run('nbWeekOverride={wk:"week15",dates:' + J(DATES) + ',tasks:[]};');
  ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);

  // ════════════════════════════════════ (e) page fit ════════════════════════════════════
  console.log("(e) page fit (8.5×11in, overflow hidden) — Google Chrome headless, the starter's own CSS");
  const CHROME = process.env.CHROME_BIN || process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (!fs.existsSync(CHROME)) { console.log("  page measurement — SKIPPED (no Google Chrome at " + CHROME + "; set CHROME_BIN)"); return done(); }
  const MEASURE = function () {
    var pages = [].map.call(document.querySelectorAll(".page"), function (pg) {
      var lab = pg.getAttribute("data-lab") || "";
      var b = pg.querySelector(".lnt-body, .body"), r = pg.getBoundingClientRect(), o = { lab: lab, h: Math.round(r.height), wide: pg.scrollWidth - pg.clientWidth, clip: pg.scrollHeight - pg.clientHeight };
      if (b) { var low = 0; [].forEach.call(b.children, function (c) { var y = c.getBoundingClientRect().bottom; if (y > low) low = y; });
        o.spare = Math.round(b.getBoundingClientRect().bottom - parseFloat(getComputedStyle(b).paddingBottom) - low); o.clip = Math.max(o.clip, b.scrollHeight - b.clientHeight); }
      // each question's box: nothing inside it pokes out to the right or below
      o.box = Math.max(0, Math.max.apply(null, [0].concat([].map.call(pg.querySelectorAll(".lnt-q"), function (q) {
        var qr = q.getBoundingClientRect(), worst = Math.max(q.scrollWidth - q.clientWidth, q.scrollHeight - q.clientHeight);
        [].forEach.call(q.querySelectorAll("*"), function (e) { var er = e.getBoundingClientRect(); worst = Math.max(worst, Math.round(er.right - qr.right), Math.round(er.bottom - qr.bottom)); });
        return worst; }))));
      return o;
    });
    return pages;
  };
  const run = (html, tag) => {
    const f = path.join(dir, tag + ".html");
    fs.writeFileSync(f, html.replace(/<link[^>]*fonts\.googleapis[^>]*>/g, "").replace("</body>", "<script>window.addEventListener('load',function(){document.body.setAttribute('data-r',JSON.stringify((" + MEASURE.toString() + ")()));});</script></body>"));
    for (let tryN = 0; tryN < 3; tryN++) {
      const r = cp.spawnSync(CHROME, ["--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check", "--user-data-dir=" + path.join(dir, "prof_" + tag + tryN), "--virtual-time-budget=3000", "--dump-dom", "file://" + f], { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 28, timeout: 120000 });
      const m = /data-r="([^"]*)"/.exec(String(r.stdout || ""));
      if (m) return JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"));
    }
    return null;
  };
  const WIDE = "\n.sl-b, .sl-b * { letter-spacing:0.03em; }\n";
  const lab = (h, s) => h.replace(/<div class="page"/g, '<div class="page" data-lab="' + s + '"');
  const good = (p) => p.h === 1056 && (p.spare === undefined || p.spare >= 0) && p.clip <= 0 && p.wide <= 0 && p.box <= 0;
  console.log("  web fonts NOT loaded (the fallback fonts are used, as in the other notebook fit tests); a second run adds 0.03em to every letter");
  const css = "  .sl-b { --ink:#1e293b; --muted:#475569; }\n" + I.SL_LNT_CSS;
  const wk = (lv, its) => ({ items: its.map((it) => ({ lv, label: TS.levels[lv].label, i: it.o - 1, num: it.o, of: 60, id: it.id, item: it })), cursor: null, stop: null, end: false });
  {
    const pages = [];
    for (const lv of NEW) { const its = TS.levels[lv].items;
      for (let f = 0; f < 60; f += 5) { const w = wk(lv, its.slice(f, f + 5)); pages.push(lab(I.slNumPage(15, "Dec 7–11, 2026", w), "N|" + lv)); pages.push(lab(I.slNumKey(15, "Dec 7–11, 2026", w), "NK|" + lv)); }
      // the five longest questions of the rung together on one page (text + choices), and their answers
      const longest = its.slice().sort((a, b) => (b.text.length + b.c.join("").length) - (a.text.length + a.c.join("").length)).slice(0, 5), w = wk(lv, longest);
      pages.push(lab(I.slNumPage(15, "Dec 7–11, 2026", w), "L|" + lv)); pages.push(lab(I.slNumKey(15, "Dec 7–11, 2026", w), "LK|" + lv));
      console.log("    " + lv + " longest: " + longest.map((x) => "“" + x.text + "”").join(" · "));
    }
    const doc = I.lr3AddCss(I.lnFullHtml("fit", pages.join("\n")), css), res = run(doc, "all"), resW = run(doc.replace("</head>", "<style>" + WIDE + "</style></head>"), "allW");
    if (!res || !resW) { console.log("  page measurement — SKIPPED (Google Chrome would not run headless here)"); return done(); }
    const groups = {};
    res.forEach((p, i) => { const g = p.lab.split("|"), key = { N: "number page", NK: "number answers", L: "the 5 longest questions", LK: "the 5 longest, answers" }[g[0]] + " " + g[1]; (groups[key] = groups[key] || []).push([p, resW[i]]); });
    for (const key of Object.keys(groups)) { const G = groups[key], t = G.slice().sort((a, b) => a[0].spare - b[0].spare)[0], tw = G.slice().sort((a, b) => a[1].spare - b[1].spare)[0];
      ok("starter look, " + key + ": " + G.length + " page" + (G.length > 1 ? "s" : "") + " 11in, nothing clipped, every question inside its box — tightest " + t[0].spare + "px spare; wider letters " + tw[1].spare + "px",
        G.every((pq) => good(pq[0]) && good(pq[1])), G.filter((pq) => !good(pq[0]) || !good(pq[1])).slice(0, 3)); }
  }
  // whole builds, the 4th and 6th grader, both ladders on, paper and tablet, student + parent
  for (const id of ["nia", "oto"]) {
    set(id, { ladders: { reading: { on: true }, number: { on: true } } });
    for (const tab of [false, true]) {
      const o = build(NOW, id, tab ? { nbPageTags: true, pageTurns: null } : {});   // PAGETURNS_WIRE (2026-12-24): pages a day gives a weekly page a day; this check is of the page before that (its own test: test_page_turns.js)
      if (tab) ok(id + " on the tablet: the number page is tagged for the week, a 🔊 line on each question", /data-nb-day="week" data-nb-name="Number thinking"/.test(o.student) && (o.student.match(/<div class="lnt-q" data-nb-say="[^"]+">/g) || []).length === 5);
      for (const part of ["student", "parent"]) {
        const r = run(o[part], "whole_" + id + tab + part), rw = run(o[part].replace("</head>", "<style>" + WIDE + "</style></head>"), "whole_" + id + tab + part + "W");
        ok("whole build, " + id + " (" + (tab ? "tablet" : "paper") + ", " + part + "): " + (r ? r.length : "?") + " pages, every one 11in and unclipped (spare " + (r || []).map((p) => p.spare + "px").join(", ") + ")",
          r && rw && r.length && r.every(good) && rw.every(good), (r || []).filter((p) => !good(p)));
      }
    }
  }
  done();
})().catch((e) => { fail++; console.log("  FAIL- crashed: " + (e && e.stack || e)); done(); });
function done() {
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}
