// 🔎 READCHECK — the reading check: finds the level a child reads at, not the grade, and a child sees only a level name (Adrienne 2026-12-28:
// "finding out where a kid's level is … so that way it's not limited to just a grade … go a little higher, go a little lower"; "Just the level
// name"). Run: node test_reading_check.js      (needs test_fixtures/reading_check_out.js)
//  (a) the marks  (b) its own 28 pages  (c) the rules, and 30,000 pretend children  (d) the whole check on the screen  (e) paper
//  (f) what it saves, who may, stopping and going on, a retake  (g) no grade anywhere a child looks  (h) the notebook's own pages
// Every child here is made up.
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const J = JSON.stringify, SRC = rd("notebooks.js"), IX = rd("index.html"), CHK = JSON.parse(rd("ladders/reading_check.json")), READ = JSON.parse(rd("ladders/read_and_answer.json"));
const FX = require("./test_fixtures/reading_check_out.js");
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah?|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const cut = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const plain = (h) => String(h).replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]*>/g, " ").replace(/&[a-z]+;|&#\d+;/g, " ").replace(/\s+/g, " ");
const GRADEY = /\bgrade|\bstep\b|\b[1-8](st|nd|rd|th)\b|kindergarten|\blower\b|\bhigher\b|\bbehind\b/i;
const TYPES = { mia: "lib12", max: "lib34", ava: "lib56", tess: "lib56", ben: "lib34", kit: "" }, GRADE = { mia: ["1st Grade", "1"], max: ["4th Grade", "4"], ava: ["6th Grade", "6"], tess: ["5th Grade", "5"], ben: ["4th Grade", "4"], kit: ["Kindergarten", "k"] };
const load = (src) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; new Function("window", "document", src)(w, undefined); return w; };
const WIN = load(SRC), NB = WIN.HoweNotebooks, L = NB.ladders, WAS = load(FX.nb(SRC)).HoweNotebooks, T = L.track("reading", READ), LV = ["g1", "g2", "g3", "g4", "g5", "g6", "g78"];

console.log("(a) the marks");
const NBLK = cut(SRC, "  // READCHECK_START", "  // READCHECK_END"), IBLK = cut(IX, "// READCHECK_START", "// READCHECK_END");
ok("one READCHECK block in each file, her words and the date in both", SRC.split("// READCHECK_START").length === 2 && IX.split("// READCHECK_START").length === 2 && [NBLK, IBLK].every((b) => /2026-12-28/.test(b) && /Just the level\s*(\/\/ )?name/.test(b)));
ok("no family's name in either block's code; no 🔀; no dash as punctuation in the words on the screen", !NAMES.test(code(NBLK)) && !NAMES.test(code(IBLK)) && IBLK.indexOf("\u{1F500}") < 0 && !/[—–]/.test(code(IBLK)));
ok("the block never goes to the database itself: every save is rsWrite's, which has the dry-run guard", !/\bdb\b/.test(code(IBLK)) && /rsWrite\(/.test(IBLK));
ok("the fixture takes every trace out, leaves a tree without it alone, and is in the control chain", !/READCHECK/.test(FX.nb(SRC) + FX.out(IX)) && FX.nb(FX.nb(SRC)) === FX.nb(SRC) && FX.out(FX.out(IX)) === FX.out(IX) && /^\d{4}-\d\d-\d\d/.test(FX.controlChain));

console.log("(b) its own pages");
const ids = Object.keys(CHK.passages), PS = ids.map((k) => CHK.passages[k]), wc = (t) => t.split(/\s+/).length;
ok("28 pages: seven levels, two forms, a story and a facts page in each", ids.length === 28 && LV.every((lv) => ["A", "B"].every((f) => ["story", "facts"].every((k, i) => { const p = CHK.passages["c-" + lv + f + (i + 1)]; return p && p.lv === lv && p.form === f && p.kind === k; }))));
ok("none of them is a notebook passage (title or first line)", (() => { const N = Object.values(READ.passages), t = new Set(N.map((p) => p.title.toLowerCase())), s = new Set(N.map((p) => p.text.slice(0, 50))); return PS.every((p) => !t.has(p.title.toLowerCase()) && !s.has(p.text.slice(0, 50))); })());
ok("every question has its choices, one right letter and a reason; no two choices the same", PS.every((p) => p.q.length === (p.lv === "g1" || p.lv === "g2" ? 3 : 4) && p.q.every((q) => q.c.length >= 3 && q.c.length <= 5 && "ABCDE".indexOf(q.ans) >= 0 && "ABCDE".indexOf(q.ans) < q.c.length && q.why && new Set(q.c).size === q.c.length)));
ok("the pages get longer level by level; ten first words in each form, none in both", LV.every((lv, i) => !i || PS.filter((p) => p.lv === lv).reduce((a, p) => a + wc(p.text), 0) > PS.filter((p) => p.lv === LV[i - 1]).reduce((a, p) => a + wc(p.text), 0)) && ["A", "B"].every((f) => CHK.words[f].length === 10) && CHK.words.A.every((w) => CHK.words.B.indexOf(w) < 0));
ok("the letter on a printed page: none twice in a form, and never in the order of the levels", ["A", "B"].every((f) => { const m = LV.map((lv) => CHK.passages["c-" + lv + f + "1"].mark); return new Set(PS.filter((p) => p.form === f).map((p) => p.mark)).size === 14 && J(m) !== J(m.slice().sort()) && J(m) !== J(m.slice().sort().reverse()); }));
ok("no family's name in the pages", !NAMES.test(J(CHK.passages)));

// ── the app's side, run for real, on a small stand-in for the screen ──
const fnOf = (n) => { let a = IX.indexOf("\nfunction " + n + "("); if (a < 0) throw new Error("no function " + n); a++; let i = IX.indexOf("{", a), d = 0; for (; i < IX.length; i++) { if (IX[i] === "{") d++; else if (IX[i] === "}") { d--; if (!d) break; } } return IX.slice(a, i + 1); };
const APP = [cut(IX, "// NBLADDER_START", "// NBLADDER_END"), cut(IX, "// NBLADREAD_START", "// NBLADREAD_END"), cut(IX, "// READSTEP_START", "// READSTEP_END"), IBLK, "this.rkSee=()=>rkV;"].join("\n");
let CLOCK = Date.parse("2027-01-04T10:00:00");
const DATES = { monday: "January 4, 2027", tuesday: "January 5, 2027", wednesday: "January 6, 2027", thursday: "January 7, 2027", friday: "January 8, 2027" };
const ctxOf = (kid, wk, lad, x) => Object.assign({ nbKidName: cap(kid), kidName: cap(kid), grade: GRADE[kid][0], weekNum: "week" + wk, weekDates: "Jan 4–8, 2027", weekData: { dates: Object.assign({}, DATES), tasks: [] }, extraPages: {}, masteryItems: [{ subject: "Story Words", prompt: "gleam", status: "active" }], units: [], personal: { name: cap(kid) }, ladders: lad }, x || {});
function family(kids, set, o) {
  const F = { mom: true, writes: [], toasts: [], win: [], week: 5, set: set || {}, dry: false, el: {} };
  class D extends Date { constructor(...a) { if (a.length) super(...a); else super(CLOCK); } static now() { return CLOCK; } }
  const mk = () => ({ style: {}, set innerHTML(h) { this._h = h; F.seen.push(h); }, get innerHTML() { return this._h || ""; }, remove() { delete F.el[this.id]; } }); F.seen = [];
  const box = Object.assign({ window: Object.assign({ open: () => { const w = { document: { open() {}, close() {}, write: (h) => F.win.push(h) } }; return w; } }, WIN), document: { getElementById: (i) => F.el[i] || null, createElement: mk, body: { appendChild: (e) => { F.el[e.id] = e; } } },
    console, Math, JSON, Object, Array, String, Number, parseInt, parseFloat, isNaN, Promise, RegExp, Set, setTimeout, Date: D, ROSTER: kids, notebookSettings: F.set, tab: "today", momHere: () => F.mom, _dryRun: () => F.dry, HA_LS: { setItem() {} }, _todayStr: () => new Date(CLOCK).toISOString().slice(0, 10),
    cap: cap, esc: (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"), gwShowToast: (m) => F.toasts.push(m), alert: (m) => F.toasts.push("ALERT " + m), renderAll() {}, nbTargetWkNum: () => F.week, nbTargetWk: () => "week" + F.week, nbLevelGrade: (k) => ({ key: GRADE[k][1], from: "grade" }), haLoadNotebooksLib: async () => NB,
    fetch: async (u) => ({ ok: true, json: async () => JSON.parse(rd(String(u).split("?")[0])) }), db: { ref: (p) => ({ update: (v) => F.writes.push([p, "update", JSON.parse(J(v))]), set: (v) => F.writes.push([p, "set", v]), remove: () => F.writes.push([p, "remove"]) }) } }, o || {});
  vm.createContext(box); vm.runInContext(APP, box); F.a = box; box.nbLadderRepaint = () => {}; box.haNbContext = (k) => ctxOf(k, F.week, box.nbLadderCtx(k));
  F.build = async (k, x) => { await box.nbLadderLoad("reading"); const out = NB.generate(k, Object.assign(box.haNbContext(k), x || {})); box.nbLadReadPersist(k, out); return out; };
  F.row = (k) => (((F.set[k] || {}).ladders) || {}).reading || {}; F.html = () => (F.el["rk-ov"] || {}).innerHTML || ""; return F;
}
const tick = () => new Promise((r) => setTimeout(r, 0));
// read = what the child does with one page: {r, ok} from the page's level
async function run(F, kid, read, o) {
  o = o || {}; const a = F.a; await a.nbLadderLoad("reading"); if (!o.go) { a.rkOpen(kid); await tick(); await tick(); if (o.st) a.rkSetStart(o.st); if (o.paper) a.rkPaper(); else a.rkGo("tab"); }
  for (let i = 0; i < 60; i++) { const v = a.rkSee(); if (!v) return; if (v.scr === "words") { a.rkWords(o.w == null ? 10 : o.w); continue; } if (v.scr === "thanks") return; const P = CHK.passages[v.id], n = v.s.length; if (o.max != null && n >= o.max) return;
    const d = read(P.lv, n, P);
    if (v.scr === "paper") { if (/isn’t in your stack/.test(F.html())) { a.rkTo("hand"); continue; } a.rkRight(d.ok); a.rkRate(d.r); continue; }
    if (v.scr === "hand") a.rkTo("read"); if (a.rkSee().scr === "read") a.rkTo("ask"); P.q.forEach((q, j) => a.rkTap(j, j < d.ok ? q.ans : q.ans === "A" ? "B" : "A")); a.rkAsked(); a.rkRate(d.r); CLOCK += 3e5; }
}
const reads = (lvl, half) => (lv, n, P) => { const d = lvl - LV.indexOf(lv), of = P.q.length; return d > 0 ? { r: "e", ok: of } : d === 0 ? { r: half && n % 2 ? "e" : "j", ok: of - 1 } : { r: "h", ok: 1 }; };

(async () => {
console.log("(c) the rules");
{ const F = family(["max"], {}), a = F.a, fit = a.rkFit, pl = (s, st) => a.rkPlan(s.split(" ").filter(Boolean).map((t) => { const m = /^(\d+)([ejh])$/.exec(t); return { lv: "g" + m[1], r: m[2], ok: 3, of: 3 }; }), st || "g3"), S = (x) => x.lv || "=" + x.at;
  ok("the questions count: half or fewer right makes a page one word harder; the words read out loud never make it easier", J([["e", 3, 3], ["e", 2, 3], ["e", 1, 3], ["e", 2, 4], ["j", 2, 4], ["j", 3, 4], ["h", 4, 4]].map((x) => fit({ r: x[0], ok: x[1], of: x[2] })).join("")) === '"eejjhjh"');
  const W = [["", "g3"], ["3e", "g4"], ["3j", "g3"], ["3h", "g2"], ["3j 3j", "=g3"], ["3j 3e", "g4"], ["3j 3h", "g2"], ["3e 4h", "g3"], ["3e 4h 3e", "=g3"], ["3e 4e 5j 5j", "=g5"], ["3e 4j 4j", "=g4-1"], ["3e 4e 5h", "g4"], ["3e 4e 5h 4e", "=g4-3"], ["3e 4e 5h 4j", "=g4-2"], ["3h 2h 1h", "=g1-1"], ["3h 2j", "g2"], ["3h 2j 2j", "=g2"], ["6e 78e 78e", "=g78"], ["6e 78h 6j", "=g6-2"], ["3e 4e 5e 6e 78j 78j", "=g78"]];
  ok("a little higher, a little lower, and two pages before a level is believed (" + W.length + " runs)", W.every((w) => S(pl(w[0], "g3")) === w[1]), W.filter((w) => S(pl(w[0], "g3")) !== w[1]).map((w) => [w, S(pl(w[0], "g3"))]));
  ok("how many words are Easy and Just right comes from the page's own length: 5 and 10 in 100", ids.every((k) => { const c = a.rkCuts(CHK.passages[k]), n = wc(CHK.passages[k].text); return c[0] < c[1] && Math.abs(c[0] - n * 0.05) <= 0.51 && Math.abs(c[1] - n * 0.1) <= 0.51; }));
  // pretend children: a place on the scale, and a day that wobbles (the same child does better on one page than another)
  let seed = 7; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }, gs = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  [[0.5, "steady"], [0.8, "wobbly"]].forEach(([sd, nm]) => { let n = 0, same = 0, near = 0, len = 0, most = 0, hard = 0;
    for (let i = 0; i < 15000; i++) { const t = Math.floor(rnd() * 7), at = t + rnd() - 0.5, st = LV[Math.max(0, Math.min(6, t - 1 + [-1, 0, 0, 1, 1][Math.floor(rnd() * 5)]))], s = []; let p;
      while ((p = a.rkPlan(s, st)).lv) { const x = at - LV.indexOf(p.lv) + gs() * sd; s.push({ lv: p.lv, r: x > 0.75 ? "e" : x > -0.6 ? "j" : "h", ok: 3, of: 3 }); if (s.length > 9) break; }
      const e = Math.abs(LV.indexOf(String(p.at).split("-")[0]) - t); n++; if (!e) same++; if (e <= 1) near++; len += s.length; most = Math.max(most, s.length); hard += s.filter((x) => x.r === "h").length; }
    console.log("        " + nm + ": the same level " + Math.round(same / n * 100) + "%, within one " + (near / n * 100).toFixed(1) + "%, " + (len / n).toFixed(1) + " pages on average, " + most + " at most, " + (hard / n).toFixed(1) + " hard pages a child");
    ok(nm + " children: within one level at least 95 times in 100, never more than 6 pages", near / n > 0.95 && most <= 6 && same / n > 0.5, [same / n, near / n, most]); });
}

console.log("(d) the whole check on the screen");
for (const [kid, lvl, half, want, pages] of [["max", 3, false, "g4-1", 3], ["max", 1, false, "g2", 0], ["max", 5, true, "g6-3", 6], ["ava", 6, false, "g78", 0], ["mia", 0, false, "g1-1", 2], ["mia", 2, false, "g3", 0], ["tess", 0, false, "g1-1", 0]]) {
  const F = family([kid], {}), a = F.a; await run(F, kid, reads(lvl, half)); const v = a.rkSee(); a.rkShow(); const r = F.row(kid), h = plain(F.html());
  ok(cap(kid) + " (" + GRADE[kid][0] + ") reading at " + LV[lvl] + ": the check says " + want + " in " + v.s.length + " pages, and it is set by itself", v.at === want && r.lv === want.split("-")[0] && (r.at || "") === (/-/.test(want) ? want : "") && r.chk.at === want && !r.chkNow && !r.cur && v.s.length <= 6 && (!pages || v.s.length === pages) && new Set(v.s.map((x) => x.id)).size === v.s.length && h.indexOf(a.rkName(want)) >= 0 && h.indexOf(a.rsSay(want)) >= 0, [v.at, r, v.s.map((x) => x.id)]);
}
{ const F = family(["mia"], {}), a = F.a; await run(F, "mia", reads(0), { w: 4 }); ok("a child who reads 4 of the 10 words: no page is asked, the child is thanked", a.rkSee().scr === "thanks" && !a.rkSee().s.length); a.rkShow(); const r = F.row("mia");
  ok("…nothing in the notebook changes, and Mom is told what to do", !r.lv && !r.at && r.chk.at === "" && r.chk.w === 4 && /isn’t ready for reading pages yet/.test(F.html()) && /8 weeks/.test(F.html()) && /not ready for reading pages yet/.test(a.rkCardHTML("mia"))); }
{ const F = family(["kit"], {}), a = F.a; await run(F, "kit", reads(0)); a.rkShow(); ok("a Kindergarten child can take it; a notebook with no reading pages says so", F.row("kit").lv === "g1" && /has no reading pages/.test(F.html())); }
{ const F = family(["max"], { max: { ladders: { reading: { lv: "g4" } } } }), a = F.a; a.nbLadReadPrints = () => true; await run(F, "max", reads(1)); a.rkShow();
  ok("reading pages off: the last screen offers to turn them on, one tap", /reading pages are off/.test(F.html()) && !F.row("max").on && (a.rkTurnOn(), F.row("max").on === true) && /next notebook starts at this level/.test(F.html()));
  ok("a level two below the notebook: it says to check again another day", /do it again another day/.test(plain(F.html())));
  a.rkPick("g4-2"); ok("Mom changes it on the same screen: the level, the step and the check's own line", F.row("max").lv === "g4" && F.row("max").at === "g4-2" && F.row("max").chk.at === "g4-2" && F.html().indexOf(a.rkName("g4-2")) >= 0); }

console.log("(d2) the short way in");
{ const F = family(["max", "mia", "kit"], { max: { ladders: { reading: { on: true, lv: "g4", at: "g4-2" } } } }), a = F.a; await a.nbLadderLoad("reading"); const h = a.rkPageHTML("max"), m = a.rkPageHTML("mia"), n = F.writes.length;
  ok("on the child's notebook page, one line: the level now with its grade, and one button", plain(h).indexOf(L.levelName("g4", 2) + " (4th grade, step 2 of 3 )".replace(" )", ")")) > 0 && (h.match(/<button/g) || []).length === 1 && /rkOpen\('max'\)/.test(h) && /Find Max’s reading level/.test(h) && /not checked yet/.test(m), plain(h));
  ok("it sits right under Grade on the Customize card, before the fold", (() => { const c = fnOf("nbCustomCardHtml"), g = c.indexOf("nbLevelCardHtml(kid)+"), r = c.indexOf("nbSetupRowHtml(kid)"), z = c.indexOf("nbCustomToggle("); return g > 0 && r > g && z > r && /nbSetupRowHtml=function\(kid\)\{ return rkPageHTML\(kid\)\+_rkRow0\(kid\); \}/.test(IBLK); })());
  a.rkOpen("max"); await tick(); await tick(); ok("the button opens the check; drawing the line writes nothing", a.rkSee().scr === "start" && F.writes.length === n); a.rkClose(); F.mom = false; ok("with Mom mode off there is no line", a.rkPageHTML("max") === ""); F.mom = true;
  a.nbLevelGrade = () => ({ key: "PreK", from: "before" }); ok("a Pre-K child has no line", a.rkPageHTML("kit") === ""); ok("the old place is still there", /Find the reading level/.test(a.rkCardHTML("max"))); }
{ let drew = 0; const F = family(["mia"], {}, { svyDraw: () => { drew++; }, _svy: { kids: { mia: { grade: "4", level: { reading: "" } } } }, nbLevelGrade: () => null }), a = F.a; await a.nbLadderLoad("reading"); const h = a.rkSvyHTML("mia"), dd = a._svy.kids.mia;
  ok("in Set up school: under the grade of a 1st to 8th grader, and it says it can be skipped; not where the family has its own reading", /rkOpen\('mia',1\)/.test(h) && /Optional/.test(h) && /Skip it/.test(h) && (dd.grade = "K", a.rkSvyHTML("mia") === "") && (dd.grade = "4", dd.subj = { reading: "own" }, a.rkSvyHTML("mia") === "") && (dd.subj = { reading: "ours" }, a.rkSvyHTML("mia") !== "") && /svyPlcRowHtml=function\(kid\)\{ return _rkSvy0\(kid\)\+rkSvyHTML\(kid\); \}/.test(IBLK)); a._svy.kids.mia.grade = "4";
  a.rkOpen("mia", 1); await tick(); await tick(); ok("the grade just picked there sets the start, before anything is saved: 4th grade starts at 3rd", a.rkSee().st === "g3"); a.rkSetStart("g3"); a.rkGo("tab"); await run(F, "mia", reads(3), { go: true }); a.rkShow();
  ok("the end says the reading pages will start there; the level is saved for the notebook to use", /reading pages will start at this level/.test(F.html()) && F.row("mia").lv === "g4"); a.rkClose(); ok("closing goes back to the set-up screen", drew === 1);
  a._svy.kids.mia.level.reading = "2"; const G = family(["mia"], {}, { _svy: a._svy, nbLevelGrade: () => null }); await G.a.nbLadderLoad("reading"); ok("\"Work planned for\" another grade in reading: that one counts", G.a.rkStart("mia", G.a.rkSvyGrade("mia")) === "g1"); }

console.log("(e) paper");
{ const F = family(["max"], {}), a = F.a; await run(F, "max", reads(3), { paper: true }); const doc = F.win[0], pg = doc.split('<div class="pg">').slice(1); a.rkShow();
  ok("the stack: one page for the grown-up, then eight pages by letter, a story and a facts page for four levels", pg.length === 9 && pg.slice(1).map((p) => /class="mk">(\w)</.exec(p)[1]).join("") === pg.slice(1).map((p) => /class="mk">(\w)</.exec(p)[1]).sort().join("") && /Keep this page/.test(pg[0]) && /4th grade/.test(pg[0]));
  ok("a child's printed page has no grade, no step and no level on it, and neither has the window's title", pg.slice(1).every((p) => !GRADEY.test(plain(p).replace(/[^]*Date _+/, "")) || CHKTEXT(p)) && /<title>Reading pages<\/title>/.test(doc));
  function CHKTEXT(p) { let t = plain(p); PS.forEach((x) => { [x.title, x.text].concat(...x.q.map((q) => [q.text].concat(q.c))).forEach((s) => { t = t.split(plain(s.replace(/&/g, "&amp;"))).join(" "); }); }); return !GRADEY.test(t); }
  ok("on paper the app names the page, shows the answers to the grown-up, and finds the same level", F.row("max").chk.at === "g4-1" && F.seen.some((h) => /Give Max page [A-Z]/.test(h) && /The answers: 1 [A-E]/.test(plain(h)))); }
{ const F = family(["max"], {}), a = F.a; await run(F, "max", reads(6), { paper: true, st: "g2" }); ok("a child who climbs past the stack reads the next one on the screen", F.seen.some((h) => /isn’t in your stack/.test(h)) && a.rkSee().at === "g78", a.rkSee().at); }
{ const F = family(["mia"], {}), a = F.a; await run(F, "mia", reads(0), { paper: true }); ok("from 1st grade the stack has the ten words too", /class="w"/.test(F.win[0]) && F.win[0].split('<div class="pg">').length === 11 - (0), F.win[0].split('<div class="pg">').length); }

console.log("(f) saving, who may, stopping, and again later");
{ const F = family(["max"], {}), a = F.a; await run(F, "max", reads(3), { max: 1 }); const now = JSON.parse(J(F.row("max").chkNow));
  ok("each page is saved as it is done: only the child's own reading row, one update", now.s.length === 1 && F.writes.length === 1 && F.writes.every((w) => w[0] === "notebookSettings/max/ladders/reading" && w[1] === "update" && J(Object.keys(w[2])) === '["chkNow"]') && !F.row("max").lv);
  a.rkClose(); CLOCK += 864e5; ok("stopped: the card says Finish the reading check", !F.el["rk-ov"] && /Finish the reading check/.test(a.rkCardHTML("max")));
  a.rkOpen("max"); await tick(); await tick(); ok("the next day it offers to go on", /Max started this on Jan 4 and read 1 page/.test(plain(F.html())), plain(F.html()));
  a.rkResume(); await run(F, "max", reads(3), { go: true }); a.rkShow(); ok("…and it ends where it would have", F.row("max").chk.at === "g4-1" && !F.row("max").chkNow && F.row("max").chk.f === "A");
  const first = F.row("max").chk.s.map((x) => x.id); CLOCK += 90 * 864e5; a.rkClose(); await run(F, "max", reads(4)); a.rkShow(); const c = F.row("max");
  ok("again three months later: other pages, starting one below where Max is now; the last one is remembered", c.chk.f === "B" && c.chk.at === "g5" && c.chk.s.every((x) => first.indexOf(x.id) < 0) && c.chk.s[0].lv === "g3" && c.was.at === "g4-1" && /Before that/.test(a.rkCardHTML("max")), c); }
{ const F = family(["max"], { max: { ladders: { reading: { on: true, lv: "g4", cur: { week: 5, lv: "g4", st: 1, from: 8, adv: 2, opt: false } } } } }), a = F.a; await a.nbLadderLoad("reading"); a.rkSetLevel("max", "g4-3");
  ok("the same grade, another step: this week's printed pages stay, and the place in the old step is kept", F.row("max").at === "g4-3" && F.row("max").cur.week === 5 && F.row("max").pos["g4-1"] === 10);
  const before = J(F.row("max").cur); a.rkSetLevel("max", "g4-3"); ok("the same step found: the place stays", J(F.row("max").cur) === before && F.row("max").at === "g4-3"); a.rkSetLevel("max", "g2"); ok("another grade starts at its first passage", F.row("max").lv === "g2" && !F.row("max").cur && !F.row("max").at); }
{ const F = family(["max"], { max: { ladders: { reading: { on: true, cur: { week: 5, lv: "g5", from: 4, adv: 2 } } } } }), a = F.a; a.nbLevelGrade = () => ({ key: "5", from: "grade" }); await a.nbLadderLoad("reading"); a.rkSetLevel("max", "g5"); ok("a grade with no steps, found again: the place is not lost", F.row("max").cur && F.row("max").cur.from === 4); }
{ const F = family(["max"], {}), a = F.a; F.mom = false; a.rkOpen("max"); await tick(); await tick(); ok("a child's tap opens nothing", !a.rkSee() && !F.html()); F.mom = true; await run(F, "max", reads(3)); F.mom = false; const n = F.writes.length; a.rkShow(); a.rkPick("g6-3"); a.rkSetLevel("max", "g6-3");
  ok("with Mom mode off the level neither shows nor saves; it asks for Mom mode", F.writes.length === n && !F.row("max").lv && a.rkSee().scr === "thanks" && /Mom mode/.test(F.toasts.join())); F.mom = true; a.rkShow(); ok("…and with it back on, nothing was lost", F.row("max").lv === "g4"); }
{ const F = family(["max"], {}), a = F.a; F.dry = true; await run(F, "max", reads(3)); a.rkShow(); ok("dry run: nothing goes to the database", !F.writes.length && F.row("max").lv === "g4"); }

console.log("(g) no grade anywhere a child looks");
{ const F = family(["max"], {}), a = F.a, seen = []; let kidN = 0; for (const f of ["g1", "g2", "g3", "g4", "g5", "g6", "g78"]) { const G = family(["max"], {}); await run(G, "max", reads(LV.indexOf(f)), { st: f }); G.seen.filter((h) => /background:#fffdf7/.test(h) || !/aria-label="Close"/.test(h)).forEach((h) => { kidN++; let t = plain(h); PS.forEach((x) => [x.title, x.text].concat(...x.q.map((q) => [q.text].concat(q.c))).forEach((s) => { t = t.split(plain(s.replace(/&/g, "&amp;").replace(/"/g, "&quot;"))).join(" "); })); if (GRADEY.test(t)) seen.push(t); }); }
  ok("the page, the questions and the thank-you, at every level (" + kidN + " screens): no grade, no step, no lower or higher", kidN > 40 && !seen.length, seen.slice(0, 2));
  ok("a child is never told right or wrong", F.seen.concat().every((h) => !/✗|Not that one/.test(h)));
  const nm = LV.reduce((o, l) => o.concat(T.levels[l].items.some((x) => x.st) ? [1, 2, 3].map((s) => L.levelName(l, s)) : [L.levelName(l)]), []); ok("each level has its own name, and no name says its place", new Set(nm).size === nm.length && nm.length === 13 && nm.every((n) => /^[A-Z][a-z]+ level$/.test(n))); }

console.log("(h) the notebook's own pages");
const rsPages = new Function(fnOf("rsPages") + "\nreturn rsPages;")(), isRead = (p) => /class="lr-|class="[^"]*\blr-/.test(p), readPages = (h) => rsPages(h, isRead);
const own = (p) => { let t = plain(p); Object.values(READ.passages).forEach((x) => { if (t.indexOf(plain(x.title)) >= 0) [x.text].concat(x.stretch || [], ...x.q.map((q) => [q.text].concat(q.c))).forEach((s) => { t = t.split(plain(s)).join(" "); }); }); return t; };   // the page without its passage
const lad = (st, wk) => ({ reading: Object.assign({ on: true, lvFrom: "saved", opt: false, cur: null, days: null, wf: null }, st, { ready: true, next: L.next(T, st, wk, 2) }) });
for (const [kid, lv] of [["mia", "g1"], ["max", "g4"], ["ava", "g6"], ["tess", "g5"], ["ben", "g2"], ["lucy", "g1"], ["ellis", "g4"], ["lincoln", "g6"]]) {
  GRADE[kid] = GRADE[kid] || [{ lucy: "1st Grade", ellis: "4th Grade", lincoln: "6th Grade" }[kid], ""]; const st = { lv: lv }; if (/g[146]$/.test(lv)) st.at = lv + "-2";
  for (const x of [{}, { nbPageTags: true }]) { const now = NB.generate(kid, ctxOf(kid, 5, lad(st, 5), x)), was = WAS.generate(kid, ctxOf(kid, 5, lad(st, 5), x)), P = readPages(now.student), Q = readPages(was.student), nm = L.levelName(lv, st.at ? 2 : 0);
    const norm = (h) => h.split(nm).join("@").replace(/(1st|2nd|3rd|4th|5th|6th|7th–8th) grade( reading)?( · step \d of \d)?/g, "@"), P0 = P.reduce((h, p) => h.replace(p, ""), now.student), Q0 = Q.reduce((h, p) => h.replace(p, ""), was.student);
    ok(cap(kid.slice(0, 3)) + "… at " + lv + (x.nbPageTags ? ", tablet" : ", paper") + ": the reading pages say " + nm + " and no grade; only those words changed; every other page is byte for byte the same", P.length >= 2 && P.every((p) => p.indexOf(nm) >= 0 && !/grade|step \d/i.test(own(p))) && P.map(norm).join() === Q.map(norm).join() && P0 === Q0, [P.length, P.map((p) => (plain(p).match(/.{30}(grade|step \d).{20}/i) || [])[0])]);
    ok("  the grown-up's answer page has both the grade and the name", now.parent.indexOf("the page says " + nm) >= 0 && /(st|nd|th) grade/.test(now.parent)); }
}
{ const st = { lv: "g1", at: "g1-1" }, big = NB.generate("max", ctxOf("max", 5, lad(st, 5))).student, sm = NB.generate("max", ctxOf("max", 5, lad(Object.assign({ gl: "g4" }, st), 5))).student, tier = (h) => /lr-t(\d)">/.exec(readPages(h)[0])[1];
  ok("a 4th grader on 1st-grade passages gets a 4th grader's print, not the big first-grade print", tier(big) === "1" && tier(sm) === "3", [tier(big), tier(sm)]);
  const F = family(["max", "mia"], { max: { ladders: { reading: { on: true, lv: "g1" } } }, mia: { ladders: { reading: { on: true, lv: "g1" } } } }); await F.a.nbLadderLoad("reading"); ok("…the app passes the notebook's grade only for a child reading below it", F.a.nbLadderCtx("max").reading.gl === "g4" && F.a.nbLadderCtx("mia").reading.gl === undefined); }
{ const F = family(["max"], {}), a = F.a; await a.nbLadderLoad("reading"); const h = a.nbLadderRowHtml("max", "reading"), n = a.nbLadderRowHtml("max", "reasoning"); ok("the Ladders card: Find the reading level, in the place of the old printed placement; the others as they were", /Find the reading level/.test(h) && !/Print placement/.test(h) && !/Find the reading level/.test(n) && /never a grade/.test(h)); }
{ const F = family(["max"], {}), a = F.a; a.nbLadReadPrints = () => true; await run(F, "max", reads(3)); a.rkShow(); a.rkTurnOn(); a.rkClose(); const o = await F.build("max"); ok("the check, then the notebook: its two reading pages are the level's own", readPages(o.student).length === 2 && readPages(o.student).every((p) => p.indexOf(L.levelName("g4", 1)) >= 0) && F.row("max").cur.st === 1); }
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch((e) => { console.log("  FAIL- threw " + (e && e.stack || e)); process.exit(1); });
