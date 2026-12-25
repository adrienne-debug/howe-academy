// 📓 STARTERTIDY — four wording faults on a starter kid's tab and pages (route step 3 of the "another family" check, 2026-12-02).
// Run: node test_starter_tidy.js
//  (a) the marks: STARTERTIDY on every changed line, no family or child name, no he/his/she/her in the new words
//  (b) notebooks.js alone, this tree vs the tree minus STARTERTIDY (cut back by exact text — no git): every built-in notebook and
//      every Pre-K look byte for byte (unit + Spelling + ladder states, paper and tablet); the starter = before with ONLY the
//      week's key turned into its number ("Week week15" → "Week 15"), on every page: guide, "Nothing to print", unit, Spelling
//  (c) the WHOLE app in the demo sandbox (test_fixtures/demo_week_sandbox.js) with a made-up family — Sam 7th, Ava 4th, Ben 2nd,
//      Max 1st, Zed (no grade) on the starter; Pip on a Pre-K look; plus the built-in notebook kids (ids read from GENERATORS):
//      the Notebook tab for every kid — built-in and Pre-K-look kids byte for byte; a starter kid's tab = before with only the
//      chip's grade, "their" and the tip's lines changed; the chip's grade word = the Customize card's "follows the Family grade"
//  (d) page fit in Google Chrome headless: the starter's whole build for the 7th, 4th, 2nd and 1st grader (unit + Spelling +
//      both ladders on, and with nothing on), student + parent — every .page 11in with 0 px over
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os"), cp = require("child_process");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = rd("notebooks.js"), IX = rd("index.html"), READ = JSON.parse(rd("ladders/read_and_answer.json")), NUM = JSON.parse(rd("ladders/number_thinking.json"));
const FX = JSON.parse(rd("test_fixtures/living_demo_family.json"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const J = (x) => JSON.stringify(x), clone = (o) => JSON.parse(J(o));
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;
const once = (s, a) => s.split(a).length - 1 === 1;

// ════════════════════════════════════ (a) the marks ════════════════════════════════════
console.log("(a) the marks");
const tagN = SRC.split("\n").filter((l) => /STARTERTIDY/.test(l)), tagI = IX.split("\n").filter((l) => /STARTERTIDY/.test(l));
ok("notebooks.js: one STARTERTIDY note, inside generateGeneric (GENERICNB)", tagN.length === 1 && SRC.indexOf("STARTERTIDY") > SRC.indexOf("function generateGeneric(") && SRC.indexOf("STARTERTIDY") < SRC.indexOf("  // GENERICNB_END"), tagN.length);
ok("index.html: 4 STARTERTIDY lines (the chip, the drills line, the tip's call, the tip's starter lines)", tagI.length === 4, tagI.length);
ok("no kid or family name on any STARTERTIDY line", !NAMES.test(tagN.concat(tagI).join("\n")));
const TIP0 = IX.indexOf("function notebookTipHtml(kid){"), TIP1 = IX.indexOf('  return firstTipBox("notebook"', TIP0);
const tipNew = IX.slice(TIP0, TIP1);
ok("the starter tip's words: no he/his/she/her", TIP0 > 0 && TIP1 > TIP0 && !/\b(he|his|him|she|her)\b/i.test((tipNew.match(/"[^"]*"/g) || []).join(" ").replace(/<[^>]*>/g, " ")));
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);

// ════════════════════════════════════ the baselines: the trees minus STARTERTIDY (exact text, each found once) ═════════════════
function cutNb(s) {
  const a = s.indexOf("    // STARTERTIDY:"), b = s.indexOf("\n", s.indexOf("ctx = Object.assign({}, ctx, { weekNum:", a)) + 1;
  if (a < 0 || b <= a) throw new Error("notebooks.js STARTERTIDY lines not found");
  s = s.slice(0, a) + s.slice(b);
  const w = 'var name = ctx.nbKidName || "Student", wn = ctx.weekNum, T = UNIT_INSERT_THEMES.generic';
  if (!once(s, w)) throw new Error("notebooks.js wn line not found once");
  return s.replace(w, 'var name = ctx.nbKidName || "Student", wn = ctx.weekNum || "", T = UNIT_INSERT_THEMES.generic');
}
function cutIx(s) {
  const L = s.split("\n"), i = L.findIndex((l) => /^  if\(\/ \\\(starter notebook\\\)\$\/\.test\(label\)/.test(l) && /STARTERTIDY/.test(l));
  if (i < 0) throw new Error("chip line not found"); L.splice(i, 1); s = L.join("\n");
  const d0 = "'’s pages come straight from '+((meta.generic&&((typeof nbLadStarter===\"function\"&&nbLadStarter(sel))||!!(typeof nbLookOpts===\"function\"&&(nbLookOpts(sel)||{}).prek)))?'their':'his')+' drills — no personal info needed.</div>';   // STARTERTIDY";
  const k = s.indexOf(d0); if (k < 0 || !once(s, d0)) throw new Error("drills line not found once");
  s = s.slice(0, k) + "'’s pages come straight from his drills — no personal info needed.</div>';" + s.slice(s.indexOf("\n", k));
  const c0 = '(typeof notebookTipHtml==="function"?notebookTipHtml(sel):"")+   // 💡 FIRST_TIPS · STARTERTIDY', c = s.indexOf(c0);
  if (c < 0 || !once(s, c0)) throw new Error("tip call not found once");
  s = s.slice(0, c) + '(typeof notebookTipHtml==="function"?notebookTipHtml():"")+   // 💡 FIRST_TIPS' + s.slice(s.indexOf("\n", c));
  const t0 = s.indexOf("function notebookTipHtml(kid){\n"), t1 = s.indexOf('  return firstTipBox("notebook"', t0);
  if (t0 < 0 || t1 < 0) throw new Error("tip function not found");
  return s.slice(0, t0) + "function notebookTipHtml(){\n" + s.slice(t1);
}
const BASE_NB = cutNb(SRC), BASE_IX = cutIx(IX);
ok("the baselines hold nothing of STARTERTIDY", !/STARTERTIDY/.test(BASE_NB + BASE_IX) && !/notebookTipHtml\(kid\)|'their':'his'/.test(BASE_IX));
ok("…and differ from the trees only by the changed lines (notebooks.js 3 lines in, 1 changed; index.html 4 changed + 1 + 8 lines in)",
  SRC.split("\n").length - BASE_NB.split("\n").length === 3 && IX.split("\n").length - BASE_IX.split("\n").length === 9, [SRC.split("\n").length - BASE_NB.split("\n").length, IX.split("\n").length - BASE_IX.split("\n").length]);

// ════════════════════════════════════ (b) notebooks.js alone ════════════════════════════════════
console.log("(b) notebooks.js: every other notebook byte for byte; the starter prints the week's number");
const load = (s) => { const w = {}; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), OLD = load(BASE_NB), L = NB.ladders;
const TR = L.track("reading", READ), TN = L.track("number", NUM);
const DATES = { monday: "December 7", tuesday: "December 8", wednesday: "December 9", thursday: "December 10", friday: "December 11" };
const T5 = ["📖 Morning Notebook — Morning Notebook", "📄 Math Book — p. 12", "📖 Closing Notebook — Closing Notebook"];
const SPELL = { title: "Spelling", sections: [{ label: "Lesson 18", lesson: 18, words: ["sand", "hand", "land", "band", "stand", "grand"] }, { label: "Lesson 19", lesson: 19, words: ["went", "tent", "sent"] }], practice: ["said", "they"] };
const UNIT = { unitId: "birds", title: "Backyard Birds", emoji: "🐦", learning: [{ name: "Bird 1", group: "songbird", bio: "A small bird that sings in the morning.", portrait: { emoji: "🐦" } }, { name: "Bird 2", group: "songbird", bio: "A bird with a red chest.", portrait: { emoji: "🐦" } }], learned: [{ name: "Bird 3" }], next: [{ name: "Bird 4" }], extras: [], activities: [] };
const mkCtx = (kid, extra) => Object.assign({ nbKidName: "Sam", weekNum: "week15", weekDates: "Dec 7–11, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: Object.keys(DATES).flatMap((d) => T5.map((t) => ({ who: kid, day: d, title: t, time: "8:00 AM" }))) } }, extra || {});
const lad = (kind, st) => { st = Object.assign({ on: true, lv: null, opt: false, cur: null, days: null, wf: null }, st || {}); return Object.assign({}, st, { ready: true, next: L.next(kind === "reading" ? TR : TN, st, 15, L.perWeek[kind]) }); };
const both = (o) => (o.student || "") + "\n<<PARENT>>\n" + (o.parent || "") + "\n<<CUR>>" + J([o.readingCursor, o.numberLadderCursor]);
const STATES = {
  "nothing on": {},
  "unit + Spelling": { units: [UNIT], spelling: SPELL },
  "unit + Spelling + reading 4th": { units: [UNIT], spelling: SPELL, ladders: { reading: lad("reading", { lv: "g4" }) } },
  "Spelling + reading 7th–8th + number 7th": { spelling: SPELL, ladders: { reading: lad("reading", { lv: "g78" }), number: lad("number", { lv: "g7" }) } },
  "unit + number 2nd": { units: [UNIT], ladders: { number: lad("number", { lv: "g2" }) } },
  "number Pre-K": { ladders: { number: lad("number", { lv: "prek" }) } },
};
{
  const themes = Object.keys(NB.themes || {});
  const GENS = Object.keys(NB.GENERATORS).map((k) => [k, {}]).concat(themes.map((th) => ["kidt", { notebookTheme: th, nbGrade: "Pre-K", kidName: "Sam" }]));
  for (const [name, extra] of Object.entries(STATES)) for (const tablet of [false, true]) {
    const diff = [];
    for (const [kid, ex2] of GENS) { const c = mkCtx(kid, Object.assign({}, clone(extra), ex2, tablet ? { nbPageTags: true } : {})); if (both(NB.generate(kid, clone(c))) !== both(OLD.generate(kid, clone(c)))) diff.push(kid + (ex2.notebookTheme ? ":" + ex2.notebookTheme : "")); }
    ok(name + (tablet ? " (tablet)" : "") + ": all " + GENS.length + " built-in notebooks and Pre-K looks = before", !diff.length, diff);
  }
  // the starter: before, with only the week's key turned into its number
  const pagesOf = (h) => (h.match(/<div class="page-label">[^<]*<\/div>\s*<div class="page"[^>]*>[\s\S]*?(?=<div class="page-label">|<\/body>)/g) || []);
  for (const [name, extra] of Object.entries(STATES)) for (const tablet of [false, true]) {
    const c = mkCtx("kidz", Object.assign({}, clone(extra), tablet ? { nbPageTags: true } : {})), a = NB.generate("kidz", clone(c)), b = OLD.generate("kidz", clone(c));
    const was = both(b), now = both(a), P = pagesOf(a.student).concat(pagesOf(a.parent));
    ok("starter, " + name + (tablet ? " (tablet)" : "") + ": = before with only “week15” → “15” (" + (was.split("week15").length - 1) + " spots), no “Week week” left",
      now === was.split("week15").join("15") && /Week week15/.test(was) && !/[Ww]eek week/.test(now) && P.length > 0);
    ok("starter, " + name + (tablet ? " (tablet)" : "") + ": every page (" + P.length + ") that names a week says “Week 15”: " + P.map((p) => (/class="page-label">([^<]*)/.exec(p) || [])[1]).join(" / "),
      P.every((p) => !/Week /.test(p.replace(/<div class="page-label">[^<]*<\/div>/, "")) || /Week 15\b/.test(p)));
  }
  // the pages the study names, by name
  const c = mkCtx("kidz", { units: [UNIT], spelling: SPELL }), o = NB.generate("kidz", c), n0 = NB.generate("kidz", mkCtx("kidz"));
  const hdrWeek = (p) => (/color:[^;"]*">Week ([^<]*)<\/div>/.exec(p) || [])[1];
  const sp = pagesOf(o.student).find((p) => /Spelling — Week/.test(p)), un = pagesOf(o.student).find((p) => /Unit Study/.test(p)), gd = pagesOf(o.parent)[0], nt = pagesOf(n0.student)[0];
  ok("the Spelling page's header: “Week 15” (was “Week week15”)", sp && hdrWeek(sp) === "15" && /Spelling — Week 15</.test(sp), sp && hdrWeek(sp));
  ok("the unit page: “Week 15” where it names the week", un && /Week 15\b/.test(un) && !/week15/.test(un));
  ok("the parent guide page: “Parent guide — Week 15” and its header “Week 15”", gd && /Parent guide — Week 15</.test(gd) && hdrWeek(gd) === "15");
  ok("the “Nothing to print” page: “Sam — Week 15” and its header “Week 15”", nt && /Sam — Week 15</.test(nt) && hdrWeek(nt) === "15" && /Nothing to print yet this week/.test(nt));
  ok("the documents' titles: “Sam's Notebook — Week 15”, “Sam's Parent Guide — Week 15”", /<title>Sam's Notebook — Week 15<\/title>/.test(o.student) && /<title>Sam's Parent Guide — Week 15<\/title>/.test(o.parent));
  ok("a week handed as a number (15) or as “Week 15” prints the same pages as “week15”", [15, "Week 15", "15"].every((w) => both(NB.generate("kidz", mkCtx("kidz", { weekNum: w, units: [UNIT], spelling: SPELL }))) === both(o)));
  ok("no week at all → “Week 1”, the ladder pages' and the app's own rule (it printed “Week ” with nothing after)", /Sam — Week 1</.test(NB.generate("kidz", mkCtx("kidz", { weekNum: undefined })).student) && /Sam — Week </.test(OLD.generate("kidz", mkCtx("kidz", { weekNum: undefined })).student));
  ok("the caller's ctx is not changed (the starter reads a copy)", (() => { const k = mkCtx("kidz", { spelling: SPELL }); NB.generate("kidz", k); return k.weekNum === "week15"; })());
}

// ════════════════════════════════════ (c) the whole app, made-up family ════════════════════════════════════
console.log("(c) the whole app in the demo sandbox — the Notebook tab");
const BUILT = Object.keys(NB.GENERATORS);   // the built-in notebook kids, by id (no names typed here)
const KIDS = [{ id: "sam", grade: "7", w: "7th" }, { id: "ava", grade: "4", w: "4th" }, { id: "ben", grade: "2", w: "2nd" }, { id: "max", grade: "1", w: "1st" }];
const ROSTER = KIDS.map((k) => ({ id: k.id, name: k.id[0].toUpperCase() + k.id.slice(1), color: "#1e3a5f", badge: "#eee", schoolAge: true, grade: k.grade }))
  .concat([{ id: "zed", name: "Zed", color: "#475569", badge: "#eee", schoolAge: true }, { id: "pip", name: "Pip", color: "#5b3a8c", badge: "#eee", schoolAge: true, grade: "K" }])
  .concat(BUILT.map((id, i) => ({ id, name: id[0].toUpperCase() + id.slice(1), color: "#2d5a3d", badge: "#eee", schoolAge: true, grade: String(i + 1) })));
const FAMILY = Object.assign({}, FX.family, { roster: ROSTER });
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "startertidy-"));
fs.writeFileSync(path.join(dir, "index.html"), BASE_IX);
function boot(indexPath, nbSrc) {
  const clock = S.makeClock(Date.parse("2026-12-04T19:00:00-05:00")); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), db = S.makeDb({}, clock, sched);
  const dev = S.bootDevice({ name: "A", dev: "devA", clock, sched, db, indexPath, family: FAMILY });
  vm.runInContext(nbSrc, dev.ctx);
  return { dev, db, sched, run: (e) => vm.runInContext(e, dev.ctx) };
}
const NOW = boot(path.join(__dirname, "index.html"), SRC), BEF = boot(path.join(dir, "index.html"), BASE_NB), WORLDS = [NOW, BEF];
const setWeek = (W) => W.run('nbWeekOverride={wk:"week15",dates:' + J(DATES) + ',tasks:[]};');
(async function main() {
  const PK = Object.keys(NB.themes || {})[0];
  for (const W of WORLDS) {
    W.dev.momOn();
    W.dev.ctx.__lad = { reading: READ, number: NUM };
    W.run('nbLadderLoad("reading",u=>Promise.resolve({ok:true,json:()=>Promise.resolve(__lad.reading)})).catch(()=>{}); nbLadderLoad("number",u=>Promise.resolve({ok:true,json:()=>Promise.resolve(__lad.number)})).catch(()=>{});');
    await W.sched.drain();
    W.run('notebookSettings.pip={notebookTheme:' + J(PK) + '};');
    setWeek(W);
  }
  ok("both worlds boot: the made-up kids + the built-in ids on the roster, the ladder files loaded, week 15", WORLDS.every((W) => W.run('ROSTER.length') === ROSTER.length && !!W.run('nbLadderData("reading")') && W.run("nbTargetWkNum()") === 15));
  ok("who's on the starter (the app's own nbLadStarter): Sam, Ava, Ben, Max, Zed — not Pip (Pre-K look), not the built-in kids",
    KIDS.concat([{ id: "zed" }]).every((k) => NOW.run("nbLadStarter(" + J(k.id) + ")") === true) && NOW.run('nbLadStarter("pip")') === false && BUILT.every((k) => NOW.run("nbLadStarter(" + J(k) + ")") === false));
  // NBMOMHOME (2026-12-25): the tab by itself no longer shows Mom's cards; this test reads them, so it opens the tab where they live now — inside Mom's Day (mdFrameTab).
  const tabOf = (W, kid) => { W.run('tab="notebook"; mdFrameTab="notebook"; nbSelectedKid=' + J(kid) + ';'); const el = { innerHTML: "" }; W.run("renderNotebook")(el); setWeek(W); return el.innerHTML; };
  const txt = (h) => h.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
  const chipsOf = (h) => (h.match(/onclick="nbSelectKid\('[^']+'\)"[^>]*>[^<]*</g) || []).map((s) => s.replace(/^.*>/, "").replace(/<$/, ""));
  // the tip as a fresh Mom sees it, and after "Got it" (the ⓘ link)
  for (const seen of [false, true]) {
    for (const W of WORLDS) W.run(seen ? 'firstTipGotIt("notebook")' : 'firstTipShow("notebook")');
    const label = seen ? " (tip already seen)" : "";
    // built-in kids and the Pre-K-look kid: the whole tab byte for byte — except the chip row also holds the starter kids' chips
    const chipBack = (h) => { KIDS.forEach((x) => { h = h.split("(" + x.w + " · starter notebook)").join("(starter notebook)"); }); return h; };
    // NBWORDING2 (2026-12-07): the Pre-K-look kid's drills line reads “their drills” too (was “his drills”) — put back, and it must have changed
    const pkBack = (k, h) => k !== "pip" ? h : h.split("Pip’s pages come straight from their drills").join("Pip’s pages come straight from his drills");
    const diff = BUILT.concat(["pip"]).filter((k) => { const n = tabOf(NOW, k), b = tabOf(BEF, k); return chipBack(pkBack(k, n)) !== b || (k === "pip" && pkBack(k, n) === n); });
    ok("the built-in kids (" + BUILT.length + ") and the Pre-K-look kid: the whole Notebook tab byte for byte, but for the starter kids' chips in the chip row" + label, !diff.length, diff);
    // the starter kids: before with only the three new words put back
    const tipS = (k) => NOW.run("notebookTipHtml(" + J(k) + ")"), tipH = NOW.run("notebookTipHtml()");
    ok("the tip with no kid / a built-in kid = before" + label, tipH === BEF.run("notebookTipHtml()") && BUILT.every((k) => NOW.run("notebookTipHtml(" + J(k) + ")") === tipH));
    for (const k of KIDS.concat([{ id: "zed", w: null }])) {
      const now = tabOf(NOW, k.id), was = tabOf(BEF, k.id), N = k.id[0].toUpperCase() + k.id.slice(1);
      let back = now.split(tipS(k.id)).join(tipH).split("’s pages come straight from their drills").join("’s pages come straight from his drills");
      KIDS.forEach((x) => { back = back.split("(" + x.w + " · starter notebook)").join("(starter notebook)"); });
      ok(N + (k.w ? " (" + k.w + ")" : " (no grade)") + label + ": the tab = before with only the chip's grade, “their” and the tip changed", back === was && now !== was);
    }
  }
  for (const W of WORLDS) W.run('firstTipShow("notebook")');
  // fault 2: the chip and the card's name line
  {
    const h = tabOf(NOW, "sam"), hb = tabOf(BEF, "sam"), chips = chipsOf(h), chipsB = chipsOf(hb);
    const want = KIDS.map((k) => k.id[0].toUpperCase() + k.id.slice(1) + " (" + k.w + " · starter notebook)");
    ok("the chips: " + want.join(" | ") + " (were “… (starter notebook)” with no grade)", want.every((w) => chips.indexOf(w) >= 0) && KIDS.every((k) => chipsB.indexOf(k.id[0].toUpperCase() + k.id.slice(1) + " (starter notebook)") >= 0), [chips, chipsB]);
    // NBWORDING (2026-12-07): Pip (a Pre-K look, family grade K) prints the Pre-K notebook, so its chip says so the way a Pre-K notebook kid's does — was "Pip (starter notebook)"
    const pkEm = NB.notebookOptions("x", { notebookTheme: PK }).looks.find((l) => l.key === PK).label.split(" ")[0];
    ok("Zed (no grade set) keeps “Zed (starter notebook)”; Pip (Pre-K look) reads “Pip (K " + pkEm + ")”", chips.indexOf("Zed (starter notebook)") >= 0 && chips.indexOf("Pip (K " + pkEm + ")") >= 0, chips);
    ok("the built-in kids' chips = before", BUILT.every((k) => chips.filter((c) => c.toLowerCase().indexOf(k) === 0).join() === chipsB.filter((c) => c.toLowerCase().indexOf(k) === 0).join()));
    for (const k of KIDS) {
      const t = tabOf(NOW, k.id), fam = (/follows the Family grade \(([^)]*)\)/.exec(t) || [])[1], card = (/<div style="font-size:15px;font-weight:800;color:#1f2937;margin-bottom:10px">([^<]*)</.exec(t) || [])[1];
      ok(k.id + ": the chip's grade word is the Customize card's own (“follows the Family grade (" + fam + ")”), and the card's name line says the same", fam === k.w && card === k.id[0].toUpperCase() + k.id.slice(1) + " (" + k.w + " · starter notebook)", [fam, card]);
    }
    for (const W of WORLDS) W.run('notebookSettings.sam=Object.assign(notebookSettings.sam||{},{gradeOverride:"5"});');
    ok("a grade picked on the Customize card wins, as for every kid: Sam → “Sam (5th · starter notebook)”", chipsOf(tabOf(NOW, "sam")).indexOf("Sam (5th · starter notebook)") >= 0);
    for (const W of WORLDS) W.run('delete notebookSettings.sam.gradeOverride;');
  }
  // fault 3: the drills line
  {
    const lineOf = (h) => (/[A-Z][a-z]+’s pages come straight from [a-z]+ drills — no personal info needed\./.exec(txt(h)) || [""])[0];
    ok("starter kids: “Sam’s pages come straight from their drills — no personal info needed.” (was “his drills”)", KIDS.concat([{ id: "zed" }]).every((k) => lineOf(tabOf(NOW, k.id)) === k.id[0].toUpperCase() + k.id.slice(1) + "’s pages come straight from their drills — no personal info needed." && /from his drills/.test(lineOf(tabOf(BEF, k.id)))));
  }
  // fault 4: the tip
  {
    const t = txt(tabOf(NOW, "ava")), tb = txt(tabOf(BEF, "ava"));
    ok("the starter kid's tip names what prints: unit pages, Spelling, the two ladder pages when on — and says the nothing-on page",
      /Ava’s starter notebook prints only the pages that are turned on: a unit’s pages, the 📝 Spelling page, and the 📖 Read and answer and 🔢 Number thinking pages when those ladders are switched on \(the 📚 Ladders card\)\. With nothing on, it prints one page that says so\./.test(t), t.slice(0, 900));
    ok("…and no longer says “one page a day”, “a cover”, “this week’s targets” or “The pages follow the drills” (before: all four)",
      !/one page a day|a cover|this week’s targets|The pages follow the drills/.test(t) && /one page a day/.test(tb) && /a cover/.test(tb) && /this week’s targets/.test(tb) && /The pages follow the drills/.test(tb));
    ok("…keeps the print, PDF / Files and Look first lines word for word", /Tap 🖨 Print notebook \. It makes a PDF; on an iPad it lands in Files — open it, tap Share → Print \./.test(t) && /👁 Look first is just a quick peek on screen \(printing from it only works in Chrome\)\./.test(t));
    ok("…the parent-guide line is true: a page naming the week's pages + the ladder answers when they print", /🖨 Print parent guide is for you: a page naming this week’s pages, plus the answers to the ladder pages when they print\./.test(t));
  }
  // the pages in the app: the built-in kids byte for byte; the starter kids say Week 15
  {
    const setLad = (W, kid, on) => W.run('notebookSettings[' + J(kid) + ']=Object.assign(notebookSettings[' + J(kid) + ']||{},{ladders:' + (on ? '{reading:{on:true},number:{on:true}}' : '{}') + '});');
    const build = (W, kid, extra) => { setWeek(W); const c = W.run("haNbContext(" + J(kid) + ")"); Object.assign(c, clone(extra || {})); return W.run("HoweNotebooks").generate(kid, c); };
    const diff = [];
    for (const k of BUILT.concat(["pip"])) for (const on of [false, true]) { for (const W of WORLDS) setLad(W, k, on); if (both(build(NOW, k, { units: [UNIT], spelling: SPELL })) !== both(build(BEF, k, { units: [UNIT], spelling: SPELL }))) diff.push(k + (on ? "+ladders" : "")); }
    ok("in the app: every built-in kid's and the Pre-K-look kid's notebook + guide byte for byte (unit + Spelling, ladders off and on)", !diff.length, diff);
    const bad = [];
    for (const k of KIDS) for (const on of [false, true]) { setLad(NOW, k.id, on); const o = build(NOW, k.id, { units: [UNIT], spelling: SPELL }); if (/[Ww]eek week/.test(o.student + o.parent) || !/Spelling — Week 15</.test(o.student) || !/Parent guide — Week 15</.test(o.parent)) bad.push(k.id + (on ? "+ladders" : "")); }
    ok("in the app: the 7th, 4th, 2nd and 1st grader's starter (ladders off and on) — no “Week week”, Spelling and the guide say “Week 15”", !bad.length, bad);

    // ════════════════════════════════════ (d) page fit ════════════════════════════════════
    console.log("(d) page fit (8.5×11in, overflow hidden) — Google Chrome headless");
    const CHROME = process.env.CHROME_BIN || process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
    if (!fs.existsSync(CHROME)) { console.log("  page measurement — SKIPPED (no Google Chrome at " + CHROME + "; set CHROME_BIN)"); return done(); }
    const MEASURE = function () {
      return [].map.call(document.querySelectorAll(".page"), function (pg) {
        var over = pg.scrollHeight - pg.clientHeight, wide = pg.scrollWidth - pg.clientWidth, pr = pg.getBoundingClientRect();
        [].forEach.call(pg.querySelectorAll("*"), function (e) { var cs = getComputedStyle(e);
          if (cs.overflow === "hidden" || cs.overflowY === "hidden" || cs.overflow === "clip") { var d = e.scrollHeight - e.clientHeight; if (d > over) over = d; }
          var r = e.getBoundingClientRect(); if (r.height && r.bottom - pr.bottom > over) over = Math.round(r.bottom - pr.bottom); });
        return { lab: (pg.previousElementSibling && pg.previousElementSibling.className === "page-label") ? pg.previousElementSibling.textContent : "", h: Math.round(pr.height), over: over, wide: wide };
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
    console.log("  web fonts NOT loaded (as in the other notebook fit tests: the fallback fonts are used)");
    const good = (p) => p.h === 1056 && p.over <= 0 && p.wide <= 0;
    for (const k of KIDS) for (const on of [false, true]) {
      setLad(NOW, k.id, on);
      const o = build(NOW, k.id, on ? { units: [UNIT], spelling: SPELL } : {});
      for (const part of ["student", "parent"]) {
        const r = run(o[part], k.id + "_" + (on ? "on" : "off") + "_" + part);
        if (!r) { console.log("  page measurement — SKIPPED (Google Chrome would not run headless here)"); return done(); }
        ok(k.id + " (" + k.w + "), " + (on ? "unit + Spelling + both ladders" : "nothing on") + ", " + part + ": " + r.length + " page" + (r.length > 1 ? "s" : "") + " (" + r.map((p) => p.lab).join(" / ") + "), every one 11in, 0 px over",
          r.length && r.every(good), r.filter((p) => !good(p)));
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
