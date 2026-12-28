// 📚 STARTER_LADDERS — the starter notebook prints the two ladders (route step 1 of the "another family" check; her "Yes, start
// it" 2026-12-02). Run: node test_starter_ladders.js
//  (a) the blocks: one in each file, short headers, no family names, no DOM / Firebase in notebooks.js, no write of their own
//  (b) notebooks.js alone, this tree vs the tree minus the feature (block + marked lines cut — no git): every built-in notebook,
//      every Pre-K look, and a starter kid with the ladders off / not loaded / no level / only a level with no shared questions →
//      byte for byte; ladderPages answers truthfully (starter: both, starter:true; everyone else: as before)
//  (c) the WHOLE app in the demo sandbox (test_fixtures/demo_week_sandbox.js) with a made-up family — Sam 7th, Ava 4th, Ben 2nd,
//      Max 1st, Zed (no grade); grades on the roster the way Settings ▸ Family saves them; no banks — both worlds side by side:
//      what prints for each kid with reading On, number On, both, neither; the level; the same days and items as the grade
//      notebooks' own rule; answers only in the parent guide; the tablet tags + 🔊 words; a reprint; the places saved through the
//      app's own writer (Mom only, one field each, nothing under ?dryrun=1); next week picks up after; no live-family word anywhere
//  (d) the Ladders card: a true line per kid (Ava: the shared 4th-grade rung since NT_SHARED46); the five built-in kids and a Pre-K look = before
//  (e) page fit in Google Chrome headless (starter's own CSS): every passage in the starter look (plain / write-first front and back),
//      the reading answer page per level, every Number thinking week at every level + its answer page, and whole builds of the
//      four kids — 11in, nothing clipped; a second run with wider letters (the starter has one look: no colour sets to vary)
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os"), cp = require("child_process");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = rd("notebooks.js"), IX = rd("index.html"), READ = JSON.parse(rd("ladders/read_and_answer.json")), NUM = JSON.parse(rd("ladders/number_thinking.json"));
const FX = JSON.parse(rd("test_fixtures/living_demo_family.json"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const J = (x) => JSON.stringify(x), clone = (o) => JSON.parse(J(o));
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;
const THEME = /snake|serpent|anaconda|cobra|reptile|transformer|autobot|decepticon|optimus|cybertron|unicorn|\bdino|dinosaur|\bcogat\b|\biowa\b|🐍|🦄|🤖|🦕|🚜/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const words = (s) => (code(s).match(/'[^']*'|"[^"]*"/g) || []).join(" ").replace(/<[^>]*>/g, " ");

// ════════════════════════════════════ (a) the blocks ════════════════════════════════════
console.log("(a) the blocks");
const B0 = SRC.indexOf("  // STARTER_LADDERS_START"), B1 = SRC.indexOf("  // STARTER_LADDERS_END\n");
const I0 = IX.indexOf("// STARTER_LADDERS_START"), I1 = IX.indexOf("// STARTER_LADDERS_END\n");
ok("one block in notebooks.js, right after the starter's own (GENERICNB_END)", B0 === SRC.indexOf("  // GENERICNB_END\n") + "  // GENERICNB_END\n".length && B1 > B0 && SRC.indexOf("STARTER_LADDERS_START", B0 + 20) < 0);
ok("one block in index.html, right after NSLADLVL_END (the number ladder's last app block)", I0 === IX.indexOf("// NSLADLVL_END\n") + "// NSLADLVL_END\n".length && I1 > I0 && IX.indexOf("STARTER_LADDERS_START", I0 + 20) < 0);
const nbBlk = SRC.slice(B0, B1), ixBlk = IX.slice(I0, I1);
const head = (b) => { const L = b.split("\n"); let n = 0; while (n < L.length && /^\s*\/\//.test(L[n])) n++; return n; };
ok("each header is at most 6 comment lines, dated, quoting her yes", head(nbBlk) <= 6 && head(ixBlk) <= 6 && /2026-12-02/.test(nbBlk) && /"Yes, start it"/.test(nbBlk.replace(/\n\s*\/\/\s*/g, " ")) && /"Yes, start it"/.test(ixBlk), [head(nbBlk), head(ixBlk)]);
ok("no kid or family name in either block", !NAMES.test(code(nbBlk)) && !NAMES.test(ixBlk));
ok("no theme word in either block", !THEME.test(code(nbBlk)) && !THEME.test(code(ixBlk)));
ok("no he/his/him/she/her in either block's words", !/\b(he|his|him|she|her)\b/i.test(words(nbBlk)) && !/\b(he|his|him|she|her)\b/i.test(words(ixBlk)));
ok("notebooks.js block: no DOM, no Firebase, no new renderer (lrText / lrChoices / lntQ are only called, never defined)",
  !/db\.ref|firebase|document\.|getElementById|window\./i.test(code(nbBlk)) && !/function (lr|lnt|lad)[A-Z]/.test(nbBlk) && /lr3Push\(/.test(nbBlk) && /lr3Parent\(/.test(nbBlk) && /lntQs\(/.test(nbBlk) && /lntKeyRows\(/.test(nbBlk));
ok("index.html block: no db, no write of its own, no ladder path", !/db\.|nbLadderWrite|HA_LS|\/ladders\//.test(ixBlk));
const mk = (s) => s.split("\n").filter((l) => /STARTER_LADDERS/.test(l) && !/STARTER_LADDERS_(START|END)/.test(l) && !/§ STARTER_LADDERS/.test(l));
const mkN = mk(SRC.slice(0, B0) + SRC.slice(B1)), mkI = mk(IX.slice(0, I0) + IX.slice(I1));
ok("marked lines outside the blocks: 4 in notebooks.js (ladderPages + 3 in generateGeneric), 2 in index.html (the card's two dead-end lines)",
  mkN.length === 4 && mkI.length === 2 && mkN.concat(mkI).every((l) => /\/\/ (📓 )?STARTER_LADDERS/.test(l)), [mkN.length, mkI.length]);
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);

// ════════════════════════════════════ the baseline: the trees minus the feature ════════════════════════════════════
const cutOut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b); return s.slice(0, i) + s.slice(j + b.length); };
const BASE_NB = cutOut(SRC, "  // STARTER_LADDERS_START", "  // STARTER_LADDERS_END\n").split("\n").filter((l) => !/\/\/ STARTER_LADDERS/.test(l)).join("\n");
const BASE_IX = cutOut(IX, "// STARTER_LADDERS_START", "// STARTER_LADDERS_END\n").split("\n").filter((l) => !/\/\/ 📓 STARTER_LADDERS/.test(l)).join("\n");
ok("the baselines hold nothing of the feature (STARTERTIDY's typeof-guarded nbLadStarter calls elsewhere aside)", !/STARTER_LADDERS|slWeek|slPush|slFinish|LR3_LOOKS\.gn|nbLadStarter/.test((BASE_NB + BASE_IX).split('typeof nbLadStarter==="function"&&nbLadStarter(').join("")));
ok("the baselines are the trees with exactly the block + the marked lines out", BASE_NB.length === SRC.length - nbBlk.length - "  // STARTER_LADDERS_END\n".length - mkN.reduce((a, l) => a + l.length + 1, 0) &&
  BASE_IX.length === IX.length - ixBlk.length - "// STARTER_LADDERS_END\n".length - mkI.reduce((a, l) => a + l.length + 1, 0));
const HOOK = "_internal: {";
const T_HOOK = HOOK + " lr3Page: lr3Page, lr3Css: lr3Css, lr3AddCss: lr3AddCss, lr3Parent: lr3Parent, lnFullHtml: lnFullHtml, slNumPage: slNumPage, slNumKey: slNumKey, lntWeek: lntWeek, lrWeek: lrWeek, SL_LNT_CSS: SL_LNT_CSS,";
const load = (s) => { const w = {}; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC.replace(HOOK, T_HOOK)), OLD = load(BASE_NB), I = NB._internal, L = NB.ladders;
const TR = L.track("reading", READ), TN = L.track("number", NUM);

// ════════════════════════════════════ (b) notebooks.js alone: before vs now ════════════════════════════════════
console.log("(b) notebooks.js: every other notebook byte for byte; the starter with nothing to print byte for byte");
const DATES = { monday: "December 7", tuesday: "December 8", wednesday: "December 9", thursday: "December 10", friday: "December 11" };
const T5 = ["📖 Morning Notebook — Morning Notebook", "📄 Math Book — p. 12", "📖 Closing Notebook — Closing Notebook"];
const mkCtx = (kid, extra) => Object.assign({ nbKidName: "Sam", weekNum: "week15", weekDates: "Dec 7–11, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: Object.keys(DATES).flatMap((d) => T5.map((t) => ({ who: kid, day: d, title: t, time: "8:00 AM" }))) } }, extra || {});
const lad = (kind, st, wk) => { st = Object.assign({ on: true, lv: null, opt: false, cur: null, days: null, wf: null }, st || {}); return Object.assign({}, st, { ready: true, next: L.next(kind === "reading" ? TR : TN, st, wk || 15, L.perWeek[kind]) }); };
const both = (o) => (o.student || "") + "\n<<PARENT>>\n" + (o.parent || "") + "\n<<CUR>>" + J([o.readingCursor, o.numberLadderCursor]);
const LADS = {
  "no ladders": {},
  "reading 1st": { ladders: { reading: lad("reading", { lv: "g1" }) } },
  "reading 4th, write-first both": { ladders: { reading: lad("reading", { lv: "g4", wf: "both" }) } },
  "reading 7th–8th, days Mon + Wed": { ladders: { reading: lad("reading", { lv: "g78", days: "monday wednesday" }) } },
  "number Pre-K": { ladders: { number: lad("number", { lv: "prek" }) } },
  "number 2nd + reading 2nd": { ladders: { reading: lad("reading", { lv: "g2" }), number: lad("number", { lv: "g2" }) } },
  "number 5th, harder stage on": { ladders: { number: lad("number", { lv: "g5", opt: true }) } },
  "both, tablet tags": { nbPageTags: true, ladders: { reading: lad("reading", { lv: "g3", wf: "one" }), number: lad("number", { lv: "g1" }) } },
};
{
  const themes = Object.keys(NB.themes || {});
  const GENS = Object.keys(NB.GENERATORS).map((k) => [k, {}]).concat(themes.map((th) => ["kidt", { notebookTheme: th, nbGrade: "Pre-K", kidName: "Sam" }]));
  for (const [name, extra] of Object.entries(LADS)) {
    const diff = [];
    for (const [kid, ex2] of GENS) { const c = mkCtx(kid, Object.assign({}, clone(extra), ex2)); if (both(NB.generate(kid, clone(c))) !== both(OLD.generate(kid, clone(c)))) diff.push(kid + (ex2.notebookTheme ? ":" + ex2.notebookTheme : "")); }
    ok(name + ": all " + GENS.length + " (the five built-in notebooks, every Pre-K look) = before", !diff.length, diff);
  }
  const byKid = {}; Object.keys(NB.GENERATORS).forEach((k) => (byKid[k] = mkCtx(k, clone(LADS["number 2nd + reading 2nd"]))));
  ok("the combined parent packet = before", NB.combinedParent(clone(byKid)) === OLD.combinedParent(clone(byKid)));
  ok("ladderPages: the five built-in kids and every Pre-K look answer as before",
    Object.keys(NB.GENERATORS).every((k) => J(NB.ladderPages(k)) === J(OLD.ladderPages(k))) && themes.every((th) => J(NB.ladderPages("kidt", { notebookTheme: th })) === J(OLD.ladderPages("kidt", { notebookTheme: th }))));
  ok("ladderPages: a starter kid → reading, number, starter (before: neither)", J(NB.ladderPages("kidz")) === J({ reading: true, number: true, starter: true }) && J(OLD.ladderPages("kidz")) === J({ reading: false, number: false }));
  // the starter with nothing to print: byte for byte, and no cursor
  const r2 = lad("reading", { lv: "g2" }), NOTHING = {
    "no ladders": {}, "ladders null": { ladders: null },
    "both saved but off": { ladders: { reading: Object.assign({}, r2, { on: false }), number: Object.assign(lad("number", { lv: "g2" }), { on: false }) } },
    "on, files not loaded": { ladders: { reading: Object.assign({}, r2, { ready: false, next: null }), number: { on: true, lv: "g2", ready: false, next: null } } },
    "on, no level (no grade set, none picked)": { ladders: { reading: lad("reading", {}), number: lad("number", {}) } },
    "number at 4th grade only, the bank rung (a kid with a bank)": { ladders: { number: lad("number", { lv: "g4" }) } },
    "number at 6th grade only, the bank rung": { ladders: { number: lad("number", { lv: "g6" }) } },
    "reading past the last passage": { ladders: { reading: Object.assign({}, r2, { next: { kind: "reading", items: [], stop: null, end: true, cursor: null } }) } },   // 🪜 LADSTAY (2026-12-27): the app no longer hands this over; a page handed it still prints nothing
    "a week with no dates": { weekData: { dates: {}, tasks: [] }, ladders: { reading: r2, number: lad("number", { lv: "g2" }) } },
    "with a unit + the tablet tags, ladders off": { nbPageTags: true, units: [{ title: "Backyard Birds", emoji: "🐦", days: { tuesday: true }, cards: [] }] },
  };
  ok("the 'past the last passage' fixture really is finished", NOTHING["reading past the last passage"].ladders.reading.next.end === true && !NOTHING["reading past the last passage"].ladders.reading.next.items.length);
  for (const [name, extra] of Object.entries(NOTHING)) {
    const c = mkCtx("kidz", extra), a = NB.generate("kidz", clone(c)), b = OLD.generate("kidz", clone(c));
    ok("starter, " + name + ": byte for byte, no place to save", both(a) === both(b) && !("readingCursor" in a) && !("numberLadderCursor" in a));
  }
}

// ════════════════════════════════════ (c) the whole app, made-up family ════════════════════════════════════
console.log("(c) the whole app in the demo sandbox — Sam 7th, Ava 4th, Ben 2nd, Max 1st, Zed (no grade)");
const KIDS = [{ id: "sam", grade: "7", lv: { reading: "g78", number: "g7" } }, { id: "ava", grade: "4", lv: { reading: "g4", number: "g4" } },
  { id: "ben", grade: "2", lv: { reading: "g2", number: "g2" } }, { id: "max", grade: "1", lv: { reading: "g1", number: "g1" } }];
const COL = ["#1e3a5f", "#2d5a3d", "#5b3a8c", "#c45e1a", "#475569"];
const ROSTER = KIDS.map((k, i) => ({ id: k.id, name: k.id.charAt(0).toUpperCase() + k.id.slice(1), color: COL[i], badge: "#eee", schoolAge: true, grade: k.grade }))
  .concat([{ id: "zed", name: "Zed", color: COL[4], badge: "#eee", schoolAge: true }]);
const FAMILY = Object.assign({}, FX.family, { roster: ROSTER });
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "starterlad-"));
fs.writeFileSync(path.join(dir, "index.html"), BASE_IX);
function boot(indexPath, nbSrc) {
  const clock = S.makeClock(Date.parse("2026-12-04T19:00:00-05:00")); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), db = S.makeDb({}, clock, sched);
  const dev = S.bootDevice({ name: "A", dev: "devA", clock, sched, db, indexPath, family: FAMILY });
  vm.runInContext(nbSrc, dev.ctx);
  return { dev, db, sched, run: (e) => vm.runInContext(e, dev.ctx) };
}
const NOW = boot(path.join(__dirname, "index.html"), SRC.replace(HOOK, T_HOOK)), BEF = boot(path.join(dir, "index.html"), BASE_NB);
const WORLDS = [NOW, BEF];
(async function main() {
  for (const W of WORLDS) {
    W.dev.momOn();
    W.dev.ctx.__lad = { reading: READ, number: NUM };
    W.run('nbLadderLoad("reading",u=>Promise.resolve({ok:true,json:()=>Promise.resolve(__lad.reading)})).catch(()=>{}); nbLadderLoad("number",u=>Promise.resolve({ok:true,json:()=>Promise.resolve(__lad.number)})).catch(()=>{});');
    await W.sched.drain();
    W.run('nbWeekOverride={wk:"week15",dates:' + J(DATES) + ',tasks:[]};');
  }
  ok("both worlds boot with the made-up roster, the ladder files loaded and week 15 set", WORLDS.every((W) => W.run('ROSTER.join(",")') === "sam,ava,ben,max,zed" && !!W.run('nbLadderData("reading")') && !!W.run('nbLadderData("number")') && W.run("nbTargetWkNum()") === 15) &&
    NOW.run("typeof nbLadStarter") === "function" && BEF.run("typeof nbLadStarter") === "undefined");
  ok("the grade comes from the roster (Settings ▸ Family), not an override", KIDS.every((k) => NOW.run('nbLevelGrade(' + J(k.id) + ').from') === "family" && NOW.run('nbLevelGrade(' + J(k.id) + ').key') === k.grade) && NOW.run('nbLevelGrade("zed")') === null);
  const setLad = (W, kid, r, n) => W.run('notebookSettings[' + J(kid) + ']={ladders:{' + (r ? 'reading:{on:true}' : '') + (r && n ? ',' : '') + (n ? 'number:{on:true}' : '') + '}};');
  const build = (W, kid, extra) => { const c = W.run("haNbContext(" + J(kid) + ")"); Object.assign(c, extra || {}); return W.run("HoweNotebooks").generate(kid, c); };
  const pagesOf = (html) => { const out = [], re = /(?:<div class="page-label">([^<]*)<\/div>\s*)?<div class="page"((?: data-nb-day="([^"]*)" data-nb-name="([^"]*)")?)[ >]/g; let m;
    while ((m = re.exec(html))) out.push({ lab: m[1] || "", day: m[3] || "", name: m[4] || "" }); return out; };
  const CASES = [["neither", false, false], ["reading", true, false], ["number", false, true], ["both", true, true]];
  const out = {}, outB = {};
  for (const k of KIDS) for (const [cn, r, n] of CASES) {
    for (const W of WORLDS) setLad(W, k.id, r, n);
    out[k.id + "|" + cn] = build(NOW, k.id); outB[k.id + "|" + cn] = build(BEF, k.id);
  }
  // what each kid gets
  const SUM = {};
  for (const k of KIDS) for (const [cn, r, n] of CASES) {
    const o = out[k.id + "|" + cn], b = outB[k.id + "|" + cn], P = pagesOf(o.student), PP = pagesOf(o.parent);
    const ra = P.filter((p) => /^Read and Answer — /.test(p.lab)), nt = P.filter((p) => /^Number Thinking — /.test(p.lab));
    const wantR = r, wantN = n && !!k.lv.number, any = wantR || wantN;
    SUM[k.id + "|" + cn] = P.map((p) => p.lab).join(" / ") + "  ||  guide: " + PP.map((p) => p.lab).join(" / ");
    if (!any) { ok(k.id + " (" + k.grade + "), " + cn + ": nothing prints → byte for byte as before (the 'Nothing to print' page), no place to save", both(o) === both(b) && /Nothing to print yet this week/.test(o.student)); continue; }
    ok(k.id + ", " + cn + ": " + (wantR ? "2 Read and answer pages (Tuesday, Thursday)" : "no reading page") + ", " + (wantN ? "1 Number thinking page" : "no number page") + ", nothing else new, no 'Nothing to print'",
      ra.length === (wantR ? 2 : 0) && (!wantR || (ra[0].lab === "Read and Answer — Tuesday" && ra[1].lab === "Read and Answer — Thursday")) && nt.length === (wantN ? 1 : 0) &&
      P.length === ra.length + nt.length && !/Nothing to print yet this week/.test(o.student), P.map((p) => p.lab));
    ok(k.id + ", " + cn + ": the level is the kid's own (" + [wantR ? k.lv.reading : "", wantN ? k.lv.number : ""].filter(Boolean).join(" + ") + ")",
      (!wantR || (o.readingCursor && o.readingCursor.lv === k.lv.reading && o.readingCursor.adv === 2 && o.readingCursor.week === 15)) && (wantR || !o.readingCursor) &&
      (!wantN || (o.numberLadderCursor && o.numberLadderCursor.lv === k.lv.number && o.numberLadderCursor.adv === 5)) && (wantN || !o.numberLadderCursor), [o.readingCursor, o.numberLadderCursor]);
    ok(k.id + ", " + cn + ": the parent guide = the guide page + " + [wantR ? "the reading answers" : "", wantN ? "the number answers" : ""].filter(Boolean).join(" + ") + "; its line names the ladder pages",
      PP.length === 1 + (wantR ? 1 : 0) + (wantN ? 1 : 0) && /^Parent guide — Week/.test(PP[0].lab) && /Ladder pages: /.test(o.parent) && !/No add-on pages this week/.test(o.parent) &&
      (!wantR || PP.some((p) => p.lab === "Teaching Companion — Read and Answer · answers")) && (!wantN || PP.some((p) => p.lab === "Teaching Companion — Number Thinking · answers")), PP.map((p) => p.lab));
    // answers only in the parent guide
    const rItems = wantR ? L.next(TR, { lv: k.lv.reading }, 15, 2).items : [], nItems = wantN ? L.next(TN, { lv: k.lv.number }, 15, 5).items : [];
    // a why line that quotes the passage (or a question) word for word is on the page as the passage: those are left out
    const whys = rItems.flatMap((x) => x.item.q.map((q) => q.why).filter((s) => s && s.length > 15 && x.item.text.indexOf(s) < 0 && x.item.q.every((q2) => (q2.text + q2.c.join(" ")).indexOf(s) < 0))), rules = nItems.map((x) => x.item.rule).filter((s) => s && s.length > 12);
    const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    ok(k.id + ", " + cn + ": no answer, why line or rule on the child's pages; all of them in the parent guide (" + whys.length + " why lines, " + rules.length + " rules)",
      whys.concat(rules).every((s) => o.student.indexOf(esc(s)) < 0 && o.parent.indexOf(esc(s)) >= 0) && !/key-ans|lnt-key|written first|lr-why/.test(o.student.replace(/<style>[\s\S]*?<\/style>/g, "")));
    ok(k.id + ", " + cn + ": the same passages / questions as the grade notebooks' engine (titles, in order)",
      rItems.every((x) => o.student.indexOf('<div class="lr-title">' + esc(x.item.title) + "</div>") >= 0) && (!wantN || (o.student.match(/<div class="lnt-q">/g) || []).length === 5));
    ok(k.id + ", " + cn + ": no live-family name, theme word or test word anywhere (child's pages + guide)", !NAMES.test(o.student + o.parent) && !THEME.test((o.student + o.parent).replace(/<style>[\s\S]*?<\/style>/g, "")),
      ((o.student + o.parent).match(NAMES) || (o.student + o.parent).replace(/<style>[\s\S]*?<\/style>/g, "").match(THEME) || [])[0]);
    setLad(NOW, k.id, r, n);
    ok(k.id + ", " + cn + ": a reprint (built again) is the same pages", both(build(NOW, k.id)) === both(o));
  }
  // the same rule as the grade notebooks (days, items, cursors): build the 1st-grade notebook on the same app context
  {
    const same = [];
    for (const k of KIDS) {
      setLad(NOW, k.id, true, true);
      const c = NOW.run("haNbContext(" + J(k.id) + ")"), o = NOW.run("HoweNotebooks").generate(k.id, clone(c)), g1 = NOW.run("HoweNotebooks")._internal.generateLucy(clone(c));
      const d = (h) => pagesOf(h).filter((p) => /^Read and Answer — /.test(p.lab)).map((p) => p.lab);
      same.push(J(d(o.student)) === J(d(g1.student)) && J(o.readingCursor) === J(g1.readingCursor) && J(o.numberLadderCursor || null) === J(g1.numberLadderCursor || null));
    }
    ok("each kid's reading days, reading place and number place = what the 1st-grade notebook's own rule gives on the same app context", same.every(Boolean), same);
    // ticked days and a short week: still the grade notebooks' rule
    const days = (W, kid, ext) => pagesOf(build(W, kid, ext).student).filter((p) => /^Read and Answer — /.test(p.lab)).map((p) => p.lab.replace("Read and Answer — ", ""));
    NOW.run('notebookSettings.ben={ladders:{reading:{on:true,days:"monday wednesday"},number:{on:true}}};');
    ok("Ben with Monday + Wednesday ticked on the card → the pages move to Monday and Wednesday", J(days(NOW, "ben")) === J(["Monday", "Wednesday"]));
    NOW.run('notebookSettings.ben={ladders:{reading:{on:true},number:{on:true}}};');
    const three = { weekData: { dates: { monday: DATES.monday, tuesday: DATES.tuesday, wednesday: DATES.wednesday }, tasks: [] } };
    const o3 = build(NOW, "ben", three), g3 = NOW.run("HoweNotebooks")._internal.generateLucy(Object.assign(NOW.run('haNbContext("ben")'), three));
    ok("a 3-day week: reading on the same days as the grade notebooks' rule (Tuesday, Wednesday), number = one question per school day (3)",
      J(days(NOW, "ben", three)) === J(["Tuesday", "Wednesday"]) && (o3.student.match(/<div class="lnt-q">/g) || []).length === 3 && o3.numberLadderCursor.adv === 3 && J(o3.numberLadderCursor) === J(g3.numberLadderCursor));
    NOW.run('notebookSettings.ava={ladders:{reading:{on:true,wf:"one"},number:{on:true}}};');
    const wf = pagesOf(build(NOW, "ava", { pageTurns: null }).student).map((p) => p.lab);   // PAGETURNS part 3 (2026-12-25): with pages a day on the paper goes in day order; this check is of the sheet rule before that
    const wfOn = pagesOf(build(NOW, "ava").student).map((p) => p.lab);
    ok("…and with pages a day on (day order): the number page comes on its day, and Thursday's front still lands on a front with its back behind it", wfOn.indexOf("Read and Answer — Thursday") % 2 === 0 && wfOn[wfOn.indexOf("Read and Answer — Thursday") + 1] === "Read and Answer — Thursday (back)" && wfOn.indexOf("Read and Answer — Tuesday") < wfOn.indexOf("Read and Answer — Thursday"), wfOn);
    ok("Ava (4th) with write-first 'one day a week': Tuesday plain, then a Notes pad, Thursday's front and its back (the grade notebooks' sheet rule)",
      J(wf) === J(["Read and Answer — Tuesday", "Notes", "Read and Answer — Thursday", "Read and Answer — Thursday (back)", "Number Thinking — Week 15"]), wf);
  }
  // the tablet: day tags, 🔊 words; paper untouched (READSTEP 2026-12-27: but for the read-it-to-Mom strip, which has no circles on the tablet)
  const RSTRIP = /  <div class="rs-strip"[\s\S]*?<\/div>\n/g;
  {
    const tags = [];
    for (const k of KIDS) {
      setLad(NOW, k.id, true, true);
      const t = build(NOW, k.id, { nbPageTags: true, pageTurns: null }) /* PAGETURNS_WIRE (2026-12-24): pages a day gives a weekly page a day; this check is of the page before that (test_page_turns.js) */, P = pagesOf(t.student), paper = out[k.id + "|both"];
      const ra = P.filter((p) => /^Read and Answer — /.test(p.lab)), nt = P.filter((p) => /^Number Thinking — /.test(p.lab));
      tags.push(k.id + ": " + P.map((p) => p.day + "/" + p.name).join(", "));
      ok(k.id + " on the tablet: each reading page tagged for its own day, the number page an any-time page of the week; every page tagged",
        ra.every((p) => p.name === "Read and answer" && p.day === p.lab.replace("Read and Answer — ", "").toLowerCase()) && nt.every((p) => p.day === "week" && p.name === "Number thinking") && P.every((p) => p.day && p.name));
      const says = (t.student.match(/<div class="lnt-q" data-nb-say="[^"]+">/g) || []).length;
      ok(k.id + " on the tablet: " + (k.lv.number ? "a 🔊 line on each of the 5 questions (done alone)" : "no number page, no 🔊") + "; the paper copy has no tags and no 🔊",
        says === (k.lv.number ? 5 : 0) && !/data-nb-(day|say|name)/.test(paper.student) && build(NOW, k.id, { nbPageTags: true, nbDayOrder: true }).student.replace(/ data-nb-(day|name|say)="[^"]*"/g, "").replace(/ data-lr-(id|at)="[^"]*"/g, "").replace(RSTRIP, "") === paper.student.replace(RSTRIP, ""));   // PAGETURNS part 3 (2026-12-25): the paper is in day order, so it is compared with the tagged copy in that order
    }
    console.log("    tablet tags: " + tags.join(" · "));
  }
  // the places saved through the app's own writer; next week continues
  {
    const kid = "ben";
    setLad(NOW, kid, true, true);
    const o = build(NOW, kid), mark = NOW.db.log.length;
    NOW.run("nbLadReadPersist(" + J(kid) + ", " + J({ readingCursor: o.readingCursor, numberLadderCursor: o.numberLadderCursor }) + ")");
    await NOW.sched.drain();
    const w = NOW.db.log.slice(mark).filter((e) => /notebookSettings\//.test(e.path));
    ok("after Mom's print the app saves both places through nbLadderWrite: exactly two targeted writes (…/ladders/reading/cur, …/ladders/number/cur)",
      w.length === 2 && w.map((e) => e.path).sort().join(",") === "notebookSettings/ben/ladders/number/cur,notebookSettings/ben/ladders/reading/cur" && w.every((e) => !e.whole), w.map((e) => e.op + " " + e.path));
    ok("…holding exactly the places the build returned", J(NOW.run("notebookSettings.ben.ladders.reading.cur")) === J(o.readingCursor) && J(NOW.run("notebookSettings.ben.ladders.number.cur")) === J(o.numberLadderCursor));
    const re = build(NOW, kid), m2 = NOW.db.log.length;
    NOW.run("nbLadReadPersist(" + J(kid) + ", " + J({ readingCursor: re.readingCursor, numberLadderCursor: re.numberLadderCursor }) + ")"); await NOW.sched.drain();
    ok("a reprint of the saved week: the same pages, and nothing written again", both(re) === both(o) && NOW.db.log.length === m2);
    NOW.run('nbWeekOverride={wk:"week16",dates:' + J({ monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" }) + ',tasks:[]};');
    const nx = build(NOW, kid);
    ok("next week picks up right after: passages 3–4, questions 6–10 of the 2nd-grade rungs", nx.readingCursor.from === 2 && nx.readingCursor.lv === "g2" && nx.numberLadderCursor.from === 5 && nx.numberLadderCursor.week === 16 &&
      /passage 3 of /.test(nx.student) && /passage 4 of /.test(nx.student) && /questions 6–10 of/.test(nx.student));
    NOW.run('nbWeekOverride={wk:"week15",dates:' + J(DATES) + ',tasks:[]};');
    NOW.run('notebookSettings.ben={ladders:{reading:{on:true},number:{on:true}}};');
    // not Mom → no write; ?dryrun → no write
    const m3 = NOW.db.log.length;
    NOW.run("__mh=momHere; momHere=function(){return false;};");
    NOW.run("nbLadReadPersist(" + J(kid) + ", " + J({ readingCursor: o.readingCursor, numberLadderCursor: o.numberLadderCursor }) + ")"); await NOW.sched.drain();
    NOW.run("momHere=__mh;");
    ok("not Mom → nothing written (the same gate as every kid's)", NOW.db.log.length === m3);
    ok("(the dry-run gate is the shared one: nbLadReadPersist / nbLadNumPersist return before any write when _dryRun())", /_dryRun\(\)\) return;\n    const oc=nbLadderSaved\(kid,"reading"\)/.test(IX) && /_dryRun\(\)\) return;\n    const oc=nbLadderSaved\(kid,"number"\)/.test(IX));
  }
  // Zed: no grade set → nothing prints, ladders on or off, byte for byte
  for (const [cn, r, n] of CASES) {
    for (const W of WORLDS) setLad(W, "zed", r, n);
    ok("Zed (no grade set, no level picked), " + cn + ": byte for byte as before", both(build(NOW, "zed")) === both(build(BEF, "zed")));
  }
  // a reading level Mom picks on the card wins over the grade (Sam at 5th)
  NOW.run('notebookSettings.sam={ladders:{reading:{on:true,lv:"g5"}}};');
  ok("Sam with 5th grade picked on the Ladders card → 5th-grade passages", build(NOW, "sam").readingCursor.lv === "g5");

  // ════════════════════════════════════ (d) the Ladders card ════════════════════════════════════
  console.log("(d) the Ladders card");
  const card = (W, kid) => { W.run("_nbLadOpen[" + J(kid) + "]=true;"); return W.run("nbLadderCardHtml(" + J(kid) + ")"); };
  const txt = (h) => h.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
  for (const k of KIDS) for (const W of WORLDS) setLad(W, k.id, true, true);
  const cA = txt(card(NOW, "ava")), cS = txt(card(NOW, "sam")), cB = txt(card(NOW, "ben")), cM = txt(card(NOW, "max"));
  fs.writeFileSync(path.join(dir, "card_ava.html"), card(NOW, "ava"));
  ok("Ava (4th, no bank): the number row starts the shared 4th-grade rung and says it prints; no 'no shared questions', no bank words (NT_SHARED46)", /Starts at question 1 of 60 in 4th grade\./.test(cA) &&
    /Number thinking: prints in the notebook as a page of its own — one question for each school day, read by the child/.test(cA) && !/no shared|its card is on this tab|question bank/.test(cA), cA.slice(0, 2400));
  ok("…and her reading line is true: prints on the 2nd and 4th school day, answers on a Teaching Companion page; no 'doesn't print anything'", /Reading passages: prints in the notebook on the 2nd and 4th school day of the week \(Tuesday and Thursday in a full week\) — one passage a day, with the answers on a Teaching Companion page\./.test(cA) && !/doesn’t print anything/.test(cA));
  ok("Sam, Ben, Max: reading + number lines say what prints (number: a page of its own, one question each school day, read by the child, answers for you)",
    [cS, cB, cM].every((c) => /Reading passages: prints in the notebook on the 2nd and 4th school day/.test(c) && /Number thinking: prints in the notebook as a page of its own — one question for each school day, read by the child — with the answers on a page for you in the parent copy\./.test(c) && !/doesn’t print anything/.test(c)));
  ok("the card shows the day ticks for a starter kid now (before: none, and the 'not yet' note)", /nbLadReadSetDay\('ben'/.test(card(NOW, "ben")) && !/nbLadReadSetDay/.test(card(BEF, "ben")) && /doesn’t print anything in the notebook yet/.test(card(BEF, "ben")));
  ok("the answer pages really are named Teaching Companion (so the card's line is true)", /Teaching Companion — Read and Answer · answers/.test(out["ava|reading"].parent));
  for (const W of WORLDS) { W.run('notebookSettings.zed={ladders:{reading:{on:false},number:{on:false}}};'); }
  ok("Zed (no grade): the card asks for a level and says when it would print", /Pick a level to start\./.test(txt(card(NOW, "zed"))) && /when it’s on, it prints in the notebook on/.test(txt(card(NOW, "zed"))));
  // the five built-in kids + a Pre-K look: the card byte for byte
  {
    const G = Object.keys(NOW.run("HoweNotebooks.GENERATORS")), th = Object.keys(NOW.run("HoweNotebooks.themes"))[0], diff = [];
    const states = [{ reading: { on: true }, number: { on: true } }, { reading: { on: true, lv: "g4" }, number: { on: true, lv: "g3" } }, { reading: { on: false }, number: { on: true, lv: "g4" } }];
    for (const st of states) for (const kid of G.concat(["kidp"])) {
      for (const W of WORLDS) W.run("notebookSettings[" + J(kid) + "]=" + J(Object.assign({ ladders: clone(st) }, kid === "kidp" ? { notebookTheme: th } : {})) + ";");
      if (card(NOW, kid) !== card(BEF, kid)) diff.push(kid + " " + J(st));
    }
    ok("the five built-in kids and a Pre-K-look kid: the Ladders card byte for byte as before (3 states each)", !diff.length, diff);
  }

  // ════════════════════════════════════ what each kid gets (printed for the report) ════════════════════════════════════
  console.log("  what prints (made-up family, week 15):");
  Object.keys(SUM).forEach((k) => console.log("    " + k + ": " + SUM[k]));

  // ════════════════════════════════════ (e) page fit ════════════════════════════════════
  console.log("(e) page fit (8.5×11in, overflow hidden) — Google Chrome headless, the starter's own CSS");
  const CHROME = process.env.CHROME_BIN || process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (!fs.existsSync(CHROME)) { console.log("  page measurement — SKIPPED (no Google Chrome at " + CHROME + "; set CHROME_BIN)"); return done(); }
  const MEASURE = function () {
    return [].map.call(document.querySelectorAll(".page"), function (pg) {
      var lab = pg.getAttribute("data-lab") || "";
      var b = pg.querySelector(".lr-body, .lr-kbody, .lnt-body, .body"), r = pg.getBoundingClientRect(), o = { lab: lab, h: Math.round(r.height), wide: pg.scrollWidth - pg.clientWidth, clip: pg.scrollHeight - pg.clientHeight };
      if (b) { var low = 0; [].forEach.call(b.children, function (c) { var y = c.getBoundingClientRect().bottom; if (y > low) low = y; });
        o.spare = Math.round(b.getBoundingClientRect().bottom - parseFloat(getComputedStyle(b).paddingBottom) - low); o.clip = Math.max(o.clip, b.scrollHeight - b.clientHeight); }
      return o;
    });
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
  console.log("  web fonts NOT loaded (Fraunces, DM Sans/Mono are not on this Mac — the fallback fonts are used, as in the other notebook fit tests); a second run adds 0.03em to every letter");
  const good = (p) => p.h === 1056 && (p.spare === undefined || p.spare >= 0) && p.clip <= 0 && p.wide <= 0;   // the starter guide page has no body box (spare undefined): its height and clip still count
  const LOOK = { k: "gn", wn: 15, dates: DATES };
  const hasWf = (x) => !/^g[12]$/.test(x.lv) && x.item.q.some((q) => q.writeFirst === true);
  // every passage, every mode; each level's two longest question sets on the parent page
  {
    const pages = [], ALL = [];
    TR.order.forEach((lv) => TR.levels[lv].items.forEach((it, i) => ALL.push({ lv, label: TR.levels[lv].label, i, num: i + 1, of: TR.levels[lv].items.length, id: it.id, item: it })));
    for (const x of ALL) for (const mode of ["plain", "front", "back"]) { if (mode !== "plain" && !hasWf(x)) continue; pages.push(lab(I.lr3Page(LOOK, "thursday", x, mode), "R|" + x.lv + "|" + x.id + "|" + mode)); }
    TR.order.forEach((lv) => { const two = TR.levels[lv].items.slice().sort((a, b) => J(b.q).length - J(a.q).length).slice(0, 2);
      pages.push(lab(I.lr3Parent(LOOK, "Dec 7–11, 2026", { look: LOOK, pages: two.map((it, k) => ({ day: k ? "thursday" : "tuesday", wf: !/^g[12]$/.test(lv), x: { lv, label: TR.levels[lv].label, num: 1, of: 11, item: it } })) }), "RP|" + lv)); });
    // every Number thinking week at every level (5 at a time, the harder stage too) + its answer page
    TN.order.forEach((lv) => { if (TN.levels[lv].bank) return; const its = TN.levels[lv].items, n = its.length;
      for (let f = 0; f < n; f += 5) { const items = its.slice(f, f + 5).map((it, k) => ({ lv, label: TN.levels[lv].label, i: f + k, num: f + k + 1, of: n, id: it.id, item: it }));
        const w = { items, cursor: null, stop: null, end: false };
        pages.push(lab(I.slNumPage(15, "Dec 7–11, 2026", w), "N|" + lv + "|" + f)); pages.push(lab(I.slNumKey(15, "Dec 7–11, 2026", w), "NK|" + lv + "|" + f)); } });
    const css = "  .sl-b { --ink:#1e293b; --muted:#475569; }\n" + I.lr3Css("gn") + I.SL_LNT_CSS;
    const doc = I.lr3AddCss(I.lnFullHtml("fit", pages.join("\n")), css), res = run(doc, "all"), resW = run(doc.replace("</head>", "<style>" + WIDE + "</style></head>"), "allW");
    if (!res || !resW) { console.log("  page measurement — SKIPPED (Google Chrome would not run headless here)"); return done(); }
    const groups = {};
    res.forEach((p, i) => { const g = p.lab.split("|"), key = g[0] === "R" ? "reading " + g[1] + " " + g[3] : g[0] === "RP" ? "reading answers " + g[1] : g[0] === "N" ? "number " + g[1] : "number answers " + g[1];
      (groups[key] = groups[key] || []).push([p, resW[i]]); });
    for (const key of Object.keys(groups)) { const G = groups[key], t = G.slice().sort((a, b) => a[0].spare - b[0].spare)[0], tw = G.slice().sort((a, b) => a[1].spare - b[1].spare)[0];
      ok("starter look, " + key + ": " + G.length + " page" + (G.length > 1 ? "s" : "") + " 11in, nothing clipped — tightest " + t[0].spare + "px spare; wider letters " + tw[1].spare + "px",
        G.every((pq) => good(pq[0]) && good(pq[1])), G.filter((pq) => !good(pq[0]) || !good(pq[1])).slice(0, 3)); }
  }
  // whole builds, the four kids, both ladders on (Ava: write-first both), student + parent
  {
    for (const k of KIDS) { setLad(NOW, k.id, true, true); if (k.id === "ava") NOW.run('notebookSettings.ava.ladders.reading.wf="both";'); }
    for (const k of KIDS) {
      const o = build(NOW, k.id);
      for (const part of ["student", "parent"]) {
        const r = run(o[part], "whole_" + k.id + "_" + part), rw = run(o[part].replace("</head>", "<style>" + WIDE + "</style></head>"), "whole_" + k.id + "_" + part + "W");
        ok("whole build, " + k.id + " (" + part + "): " + (r ? r.length : "?") + " pages, every one 11in and unclipped (spare " + (r || []).map((p) => p.spare + "px").join(", ") + "; wider letters " + (rw || []).map((p) => p.spare + "px").join(", ") + ")",
          r && rw && r.length && r.every(good) && rw.every(good));
      }
    }
  }
  done();
})().catch((e) => { fail++; console.log("  FAIL- crashed: " + (e && e.stack || e)); done(); });
function done() {
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}
