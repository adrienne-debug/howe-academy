// 🎲 MPGRADE — the Math play page of a 3rd grade and older 📚 library notebook follows the grade as well as the stage
// (Adrienne 2026-12-26, "lets get the brand new families scores up on these": the walk as a new 3rd–4th grade family, trip-up
// 14 — "Write 345 in hundreds, tens and ones" beside "Draw 10 things. Cross out 1."). Made-up kids only.
// Run: node test_mp_grade.js
//  (a) the marks: one MPGRADE block, right after LOOK34; the fixture cuts exactly it; no DOM, no Firebase, no kid name;
//      index.html does not know about it
//  (b) the notebooks it is not for print byte for byte what the tree without the block prints: no Math Fluency Path, the page
//      switched off, a Pre-K / K notebook at every stage, the 1st–2nd library notebook at every stage, and a 3rd–8th library
//      notebook for a child still on stage 1 to 6
//  (c) 3rd–4th, 5th–6th and 7th–8th library notebooks, stage 7 and 8: five asks a week, none of the little children's asks,
//      still a look back; the tree without the block did print them (so this test would notice)
//  (d) the grown-up's page lists the same asks as the child's page; the engine's list of asks is put back after each week
//  (e) a week that cannot be filled without the young asks prints as it did
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = rd("notebooks.js"), HTML = rd("index.html"), FX = require("./test_fixtures/mp_grade_out.js"), BASE = FX.nb(SRC);
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const J = (x) => JSON.stringify(x);
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const END = "  // MPGRADE_END\n", B0 = SRC.indexOf("  // MPGRADE_START"), B1 = SRC.indexOf(END), PRE = "  // LOOK34_END\n";
ok("one MPGRADE block, right after LOOK34", B0 > 0 && B1 > B0 && SRC.split("MPGRADE_START").length === 2 && B0 === SRC.indexOf(PRE) + PRE.length);
const BLK = SRC.slice(B0, B1 + END.length), BC = code(BLK);
ok("the fixture cuts exactly the block; a tree without it is returned as it is", BASE === SRC.slice(0, B0) + SRC.slice(B1 + END.length) && FX.nb(BASE) === BASE && !/MPGRADE|MPG_|\bmpg[A-Z]/.test(BASE));
ok("the block dates her words", /2026-12-26/.test(BLK) && /lets get the brand new families scores up on these/.test(BLK.replace(/\n\s*\/\/ /g, " ")));
ok("no DOM, no Firebase, no storage, no window in the block", !/db\.ref|firebase|document\.|getElementById|window\.|localStorage|\.set\(|\.update\(/i.test(BC));
ok("no kid or family name in the block's code", !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(BC));
ok("the hook-up waits on what it wraps; the engine's list is put back in a finally", /if \(typeof nbLibGen === "function" && typeof lbMpWeek === "function" && typeof mpWeek === "function"\) \{/.test(BLK) && /finally \{ MP_KINDS = all; \}/.test(BLK));
ok("index.html does not know about it, and has no 🔀", !/MPGRADE|MPG_/.test(HTML) && HTML.indexOf("\u{1F500}") < 0 && BLK.indexOf("\u{1F500}") < 0);

// ── the two trees, and ctx.mathPlay from the real 🧮 Math Fluency Path (as test_nblib_mp.js builds it) ──────────────────────
const TYPES = { b12: "lib12", b34: "lib34", b56: "lib56", b78: "lib78" };
const load = (s) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), OLD = load(BASE);
const fnSrc = (s, n) => { const i = s.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (!d) return s.slice(i, k + 1); } } };
const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible"].map((n) => fnSrc(HTML, n)).join("\n");
const VOCAB = HTML.slice(HTML.indexOf("const MAST_VOCAB_DEFS={"), HTML.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const SU = HTML.slice(HTML.indexOf("// STARTER_UNITS_START"), HTML.indexOf("// STARTER_UNITS_END"));
const WIRE = HTML.slice(HTML.indexOf("// NB_MATHPLAY_WIRE_START"), HTML.indexOf("// NB_MATHPLAY_WIRE_END"));
const G = { masteryData: { sam: [], sam_custom_items: [], sam_settings: {} }, unitStudies: {}, nbs: {} };
const Wd = new Function("G", `
  const masteryData=G.masteryData, currData={subjects:{},done:{}}, notebookSettings=G.nbs; let unitStudies=G.unitStudies;
  function momHere(){ return false; } function _dryRun(){ return true; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
  function esc(s){ return String(s||""); } function renderUnits(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>null }; const db=null; let tab="units";
  function renderNotebook(){} function ldPin(){ return null; } let masteryKid="sam"; function subjName(k,s){ return s; } const MAST_BANK_MAP={};
  ${VOCAB}
  ${GATE}
  ${SU}
  ${WIRE}
  return { STARTER_UNITS, nbMathPlayCtx };`)(G);
const U = Wd.STARTER_UNITS.math_fluency_path();
G.unitStudies.math_fluency_path = U; U.enrolled = { sam: true };
const PV = (name, fam, st) => ({ deck: "Place Value", name: name, family: fam, stage: st, strand: "bignum", forms: ["say"], when: "now" });   // the Numbers to 1,000 pack's cards
const MPC = {};
for (let n = 1; n <= 8; n++) { U.kidStage = { sam: { stage: n } }; MPC[n] = JSON.parse(J(Wd.nbMathPlayCtx("sam"))); if (n >= 4) MPC[n].cards = MPC[n].cards.concat([7, 9, 12, 14, 18, 20, 36].map((v) => PV(v + ": even or odd?", "Even or odd", n))); }
ok("the app hands a ctx.mathPlay at stages 1–8", [1, 2, 3, 4, 5, 6, 7, 8].every((n) => MPC[n] && MPC[n].on === true && MPC[n].stage === n && MPC[n].cards.length));
const WEEK = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const GRADE = { b12: "2nd Grade", b34: "3rd Grade", b56: "5th Grade", b78: "7th Grade" };
const ctxFor = (kid, extra, wk) => Object.assign({ nbKidName: "Sam", kidName: "Sam", grade: GRADE[kid] || "", weekNum: wk || "week16", weekDates: "Dec 14–18, 2026", weekData: { dates: Object.assign({}, WEEK), tasks: [] }, extraPages: {}, units: [],
  personal: { name: "Kid Example", address: ["1 Elm St"] } }, extra || {});
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") : "null");
const gen = (N, kid, extra, wk) => { try { return both(N.generate(kid, ctxFor(kid, extra, wk))); } catch (e) { return "THROW " + e.message; } };
const mp = (n) => ({ mathPlay: JSON.parse(J(MPC[n])) });
const kinds = (h) => { const s = h.split("<<P>>")[0], i = s.indexOf('<div class="page-label">Math Play'); if (i < 0) return null; const j = s.indexOf('<div class="page-label">', i + 10); return (s.slice(i, j < 0 ? s.length : j).match(/class="mp-ask lnt-q mp-(\w+)"/g) || []).map((x) => /mp-(\w+)"$/.exec(x)[1]); };
const YOUNG = ["dots", "color", "more", "less", "line", "linepair", "bond", "bondcolor", "bondpart", "tbuild", "tread", "tenml", "tsame", "path", "draw", "hop"];
const young = (k) => (k || []).filter((x) => YOUNG.indexOf(x) >= 0);
const WEEKS = ["week1", "week2", "week3", "week5", "week8", "week11", "week16", "week20", "week27", "week33"];
const OLDER = ["b34", "b56", "b78"];

console.log("(b) the notebooks it is not for");
ok("no Math Fluency Path, or the page switched off: as before, in every library notebook", ["b12"].concat(OLDER).every((k) => gen(NB, k, {}) === gen(OLD, k, {}) && gen(NB, k, { mathPlay: { on: false, stage: 7 } }) === gen(OLD, k, { mathPlay: { on: false, stage: 7 } }) &&
  gen(NB, k, Object.assign({ extraPages: { mathPlay: { on: false } } }, mp(7))) === gen(OLD, k, Object.assign({ extraPages: { mathPlay: { on: false } } }, mp(7))) && kinds(gen(NB, k, Object.assign({ extraPages: { mathPlay: { on: false } } }, mp(7)))) === null));
ok("a Pre-K / K notebook, stages 1–8: byte for byte", [1, 2, 3, 4, 5, 6, 7, 8].every((n) => ["week3", "week16"].every((wk) => gen(NB, "julian", mp(n), wk) === gen(OLD, "julian", mp(n), wk))) && kinds(gen(NB, "julian", mp(3))) !== null);
ok("the 1st–2nd library notebook, stages 1–8: byte for byte", [1, 2, 3, 4, 5, 6, 7, 8].every((n) => ["week3", "week16"].every((wk) => gen(NB, "b12", mp(n), wk) === gen(OLD, "b12", mp(n), wk))));
ok("3rd–8th library notebooks, a child still on stage 1 to 6: byte for byte, young asks and all", OLDER.every((k) => [1, 2, 3, 4, 5, 6].every((n) => ["week3", "week16"].every((wk) => gen(NB, k, mp(n), wk) === gen(OLD, k, mp(n), wk)))) &&
  young(kinds(gen(NB, "b34", mp(6)))).length > 0);

console.log("(c) 3rd grade and up, stage 7 and 8");
const runs = []; OLDER.forEach((k) => [7, 8].forEach((n) => WEEKS.forEach((wk) => runs.push({ k, n, wk, now: gen(NB, k, mp(n), wk), was: gen(OLD, k, mp(n), wk) }))));
ok("the page prints every week, five asks, as many as before", runs.every((r) => { const a = kinds(r.now), b = kinds(r.was); return a && b && a.length === 5 && b.length === 5; }), runs.filter((r) => (kinds(r.now) || []).length !== 5).map((r) => [r.k, r.n, r.wk, kinds(r.now)]).slice(0, 4));
ok("none of the little children's asks on any of them", runs.every((r) => young(kinds(r.now)).length === 0), runs.filter((r) => young(kinds(r.now)).length).map((r) => [r.k, r.n, r.wk, kinds(r.now)]).slice(0, 4));
ok("the tree without the block did print them, in most weeks", runs.filter((r) => young(kinds(r.was)).length > 0).length > runs.length / 2, runs.filter((r) => young(kinds(r.was)).length > 0).length + " of " + runs.length);
ok("no \"Draw … things. Cross out\" and no dots to draw in a frame", runs.every((r) => !/things\. Cross out|in the (five|ten)-frames?\./.test(r.now.split("<<P>>")[0])) && runs.some((r) => /things\. Cross out|in the (five|ten)-frames?\./.test(r.was.split("<<P>>")[0])));
ok("the week still looks back at an earlier stage, in the older asks", runs.filter((r) => /look back · stage \d/.test(r.now)).length > runs.length / 2);
ok("what is left is the older work: fact families, rows, sharing, counting by, the big numbers, fractions and beyond", (() => { const seen = new Set(); runs.forEach((r) => kinds(r.now).forEach((x) => seen.add(x))); return ["family", "array", "share", "skip"].every((x) => seen.has(x)) && seen.has("evod"); })(),
  (() => { const seen = new Set(); runs.forEach((r) => kinds(r.now).forEach((x) => seen.add(x))); return [...seen]; })());
ok("the rest of the child's book is as before: only the Math play page changed", runs.every((r) => { const cut = (h) => { const s = h.split("<<P>>")[0], i = s.indexOf('<div class="page-label">Math Play'), j = s.indexOf('<div class="page-label">', i + 10); return s.slice(0, i) + (j < 0 ? "" : s.slice(j)); }; return cut(r.now) === cut(r.was); }));

console.log("(c2) 5th grade and up on stage 8 (her words 2026-12-26; the walk again as a new 5th–6th grade family)");
{ const OLDK = ["family", "array", "share"], has = (r) => (kinds(r.now) || []).filter((x) => OLDK.indexOf(x) >= 0);
  const up = runs.filter((r) => (r.k === "b56" || r.k === "b78") && r.n === 8), rest = runs.filter((r) => !((r.k === "b56" || r.k === "b78") && r.n === 8));
  ok("the block dates it", /2026-12-26, "5th to 6th what do we need to do to get it higher"/.test(BLK));
  ok("5th–6th and 7th–8th, stage 8: no fact family, no rows of dots, no sharing, in any week; still five asks", up.length === 20 && up.every((r) => has(r).length === 0 && kinds(r.now).length === 5), up.filter((r) => has(r).length).map((r) => [r.k, r.wk, kinds(r.now)]).slice(0, 4));
  ok("no \"rows of … dots\" on those pages, child's or grown-up's; the 3rd–4th rule alone did print them", up.every((r) => !/rows of <b class="mp-num">\d+<\/b> dots/.test(r.now)) && rest.some((r) => /rows of <b class="mp-num">\d+<\/b> dots/.test(r.now)));
  ok("those weeks do stage 8's own work, and look back only in the Numbers to 1,000 pack that is on for this child", (() => { const seen = new Set(); up.forEach((r) => kinds(r.now).forEach((x) => seen.add(x))); return !seen.has("skip") && seen.has("evod") && ["fshade", "fline", "pgrid", "sqr", "prime", "pow", "ihop", "utab"].filter((x) => seen.has(x)).length >= 6; })(),
    (() => { const seen = new Set(); up.forEach((r) => kinds(r.now).forEach((x) => seen.add(x))); return [...seen]; })());
  // 2026-12-27 ("lets get the number up by doing those fixes in notebooks"): no "Count by 5s / 10s" for a 5th grader on stage 8
  const noPack = (n) => { const m = mp(n); m.mathPlay.cards = m.mathPlay.cards.filter((c) => c.deck !== "Place Value"); return m; };   // a brand-new child: the stage's cards, no extra pack
  const fresh = []; ["b56", "b78"].forEach((k) => WEEKS.forEach((wk) => fresh.push({ k, wk, now: gen(NB, k, noPack(8), wk), was: gen(OLD, k, noPack(8), wk) })));
  const S8 = ["fshade", "fline", "pgrid", "sqr", "prime", "pow", "ihop", "utab"];
  ok("the block dates the Count by rule", /2026-12-27, "lets get the number up by doing those fixes in notebooks"/.test(BLK) && /var MPG_OLDER = \{ family: 1, array: 1, share: 1, skip: 1 \};/.test(BLK));
  ok("a brand-new 5th to 8th grader on stage 8: five asks every week, every one of them stage 8's own work", fresh.every((r) => { const a = kinds(r.now); return a && a.length === 5 && a.every((x) => S8.indexOf(x) >= 0); }), fresh.filter((r) => !(kinds(r.now) || []).every((x) => S8.indexOf(x) >= 0)).map((r) => [r.k, r.wk, kinds(r.now)]).slice(0, 4));
  ok("no \"Count by\" on the child's page or the grown-up's, in any of those weeks or the ones with the pack; the 12-26 rule alone did print it, 5s and 10s", fresh.concat(up).every((r) => !/Count by <b class="mp-num">\d+<\/b>s\. Fill in the boxes/.test(r.now) && kinds(r.now).indexOf("skip") < 0) && (() => { const PREV = load(SRC.replace("share: 1, skip: 1 };", "share: 1 };")); return fresh.filter((r) => /Count by <b class="mp-num">(5|10)<\/b>s\. Fill in the boxes/.test(gen(PREV, r.k, noPack(8), r.wk))).length > 3; })());
  ok("a week does not lean on one kind: at least three different asks", fresh.every((r) => new Set(kinds(r.now)).size >= 3), fresh.filter((r) => new Set(kinds(r.now)).size < 3).map((r) => [r.k, r.wk, kinds(r.now)]).slice(0, 4));
  ok("a 3rd–4th notebook on stage 8, and a 5th–8th one on stage 7, keep Count by (the × tables are that child's drill or grade)", runs.filter((r) => r.k === "b34" && r.n === 8).some((r) => kinds(r.now).indexOf("skip") >= 0) && ["b56", "b78"].every((k) => runs.filter((r) => r.k === k && r.n === 7).some((r) => kinds(r.now).indexOf("skip") >= 0)));
  ok("only the Math play page changed in those weeks", fresh.every((r) => { const cut = (h) => { const s = h.split("<<P>>")[0], i = s.indexOf('<div class="page-label">Math Play'), j = s.indexOf('<div class="page-label">', i + 10); return s.slice(0, i) + (j < 0 ? "" : s.slice(j)); }; return cut(r.now) === cut(r.was); }));
  ok("a 3rd–4th notebook on stage 8, and a 5th–8th one on stage 7, keep those three asks", ["b34"].every((k) => runs.filter((r) => r.k === k && r.n === 8).some((r) => has(r).length > 0)) && ["b56", "b78"].every((k) => runs.filter((r) => r.k === k && r.n === 7).some((r) => has(r).length > 0)));
  ok("the 5th grade rule is tried first and falls back a step: to the 3rd–4th rule, then to the week as it was; the list is put back each time",
    /if \(MPG_OLDER_BANDS\[MPG_LIB\] && lv >= 8\) \{\n\s+MP_KINDS = all\.filter\(function \(K\) \{ return !mpgYoung\(K\) && !\(K && MPG_OLDER\[K\.id\] === 1\); \}\);\n\s+try \{ w = mpgWeek0\(ctx, days, kid, wn, xpOk\); \} finally \{ MP_KINDS = all; \}\n\s+if \(w && Array\.isArray\(w\.asks\) && w\.asks\.length >= want\) return w;\n\s+w = null;\n\s+\}\n\s+MP_KINDS = all\.filter\(function \(K\) \{ return !mpgYoung\(K\); \}\);/.test(BLK));
  const thin8 = mp(8); thin8.mathPlay.cards = thin8.mathPlay.cards.filter((c) => c.stage <= 5 || c.stage === 8).filter((c, i, a) => c.stage <= 5 || a.filter((x) => x.stage === 8).indexOf(c) < 2);   // two stage 8 cards and early ones only
  ok("a 5th grade week with almost nothing to draw from still prints what the old tree prints, or its own full week", (() => { const n = kinds(gen(NB, "b56", thin8)), o = kinds(gen(OLD, "b56", thin8)); return (n === null && o === null) || (n && o && n.length === o.length); })());
}

console.log("(c3) 4th grade (2026-12-27): no + − fact family; a 3rd grader keeps it");
{ const g4 = (N, n, wk, pack) => { const m = mp(n); if (!pack) m.mathPlay.cards = m.mathPlay.cards.filter((c) => c.deck !== "Place Value"); try { return both(N.generate("b34", Object.assign(ctxFor("b34", m, wk), { grade: "4th Grade" }))); } catch (e) { return "THROW " + e.message; } };
  const PREV = load(SRC.replace('if (MPG_LIB === "3-4" && parseInt(', 'if (false && parseInt('));
  const r4 = []; [7, 8].forEach((n) => [false, true].forEach((pack) => WEEKS.forEach((wk) => r4.push({ n, wk, pack, now: g4(NB, n, wk, pack), was: g4(PREV, n, wk, pack) }))));
  ok("the block dates it and reads the grade from the notebook's own ctx", /4th grade \(the same day/.test(BLK.replace(/\n\s*\/\/ /g, " ")) && /if \(MPG_LIB === "3-4" && parseInt\(String\(\(ctx && ctx\.grade\) \|\| ""\), 10\) === 4\) \{/.test(BLK));
  ok("a 4th grader, stage 7 and 8, with or without the pack: five asks every week, no fact family, no young ask", r4.length === 40 && r4.every((r) => { const a = kinds(r.now); return a && a.length === 5 && a.indexOf("family") < 0 && young(a).length === 0; }), r4.filter((r) => (kinds(r.now) || []).indexOf("family") >= 0 || (kinds(r.now) || []).length !== 5).map((r) => [r.n, r.wk, kinds(r.now)]).slice(0, 4));
  ok("no \"Write the fact family\" on the child's page or the grown-up's; without the rule most weeks had one", r4.every((r) => !/Write the fact family/.test(r.now)) && r4.filter((r) => /Write the fact family/.test(r.was)).length > r4.length / 2);
  ok("a new 4th grader's week is the × ÷ work of the stage: rows, sharing, counting by", (() => { const seen = new Set(); r4.filter((r) => r.n === 7 && !r.pack).forEach((r) => kinds(r.now).forEach((x) => seen.add(x))); return J([...seen].sort()) === J(["array", "share", "skip"]); })());
  ok("a week does not lean on one kind", r4.every((r) => new Set(kinds(r.now)).size >= 3));
  ok("a 3rd grader's page is what it was, fact families and all (the runs above are 3rd grade)", runs.filter((r) => r.k === "b34").every((r) => r.now === gen(PREV, "b34", mp(r.n), r.wk)) && runs.filter((r) => r.k === "b34").some((r) => kinds(r.now).indexOf("family") >= 0));
  ok("a 4th grader still on stage 1 to 6 keeps every ask", [3, 6].every((n) => g4(NB, n, "week3", true) === g4(OLD, n, "week3", true)) && WEEKS.some((wk) => (kinds(g4(NB, 6, wk, true)) || []).indexOf("family") >= 0));
  ok("only the Math play page changed", r4.every((r) => { const cut = (h) => { const s = h.split("<<P>>")[0], i = s.indexOf('<div class="page-label">Math Play'), j = s.indexOf('<div class="page-label">', i + 10); return s.slice(0, i) + (j < 0 ? "" : s.slice(j)); }; return cut(r.now) === cut(r.was); }));
}

console.log("(d) the grown-up's page; the engine's list");
ok("the grown-up's page has a line for each ask on the child's page, and no line for a young ask", runs.every((r) => { const p = r.now.split("<<P>>")[1], rows = p.split('class="mp-key"').length - 1; return rows === 5 && !/things\. Cross out/.test(p); }));
ok("a reprint of the same week is the same page", gen(NB, "b34", mp(7), "week8") === gen(NB, "b34", mp(7), "week8"));
ok("after a 3rd grade week is built, a 1st–2nd and a Pre-K / K week still print every ask as before", (() => { gen(NB, "b34", mp(7)); return gen(NB, "b12", mp(7)) === gen(OLD, "b12", mp(7)) && gen(NB, "julian", mp(5)) === gen(OLD, "julian", mp(5)) && gen(NB, "b34", mp(5)) === gen(OLD, "b34", mp(5)); })());

console.log("(e) a week that cannot be filled without them");
{ const thin = mp(7); thin.mathPlay.cards = thin.mathPlay.cards.filter((c) => c.stage <= 5);   // on stage 7 by the app's word, but only early cards handed over
  ok("only early cards to draw from: the week prints as it did, rather than short or empty", kinds(gen(OLD, "b34", thin)) !== null && gen(NB, "b34", thin) === gen(OLD, "b34", thin)); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
