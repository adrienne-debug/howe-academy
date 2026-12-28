/*
 * 📚 WVSHARE — the shared book list, the app's side (Adrienne 2026-12-28: "the app needs to learn them and it be a database from all the
 * people who are using the app").
 *   1. off unless the family file and a sign-in say so; then nothing is asked and nothing shows
 *   2. a book → facts → the same book again: units, numbers that carry on, start over or read 3.4, a 12a, tests and reviews
 *   3. what leaves home: no family name, no lesson title, nothing before a yes, nothing after a no, one say for two children
 *   4. use it, one question, a change that is the book's and a change that is only hers
 *   5. a class already on the days: only her tap changes it, never a lesson already done, and "leave ours" is remembered
 *   run: node test_shared_books.js      (pretend children, families and books only)
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = f => fs.readFileSync(path.join(__dirname, f), "utf8"), SET = rd("setup.js"), SRC = rd("index.html");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const fnIn = (s, name) => { const i = s.indexOf("function " + name + "("); let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (!d) return s.slice(i, k + 1); } } };
const c = { console, Date, JSON, Math, Object, Array, String, Number, RegExp, isFinite, isNaN, parseInt, parseFloat, Promise, Error, setTimeout: f => { c.late = f; return 1; }, clearTimeout: () => { c.late = null; }, window: { HA_FAMILY: { familyName: "Marsh Family" } }, cap: k => k.charAt(0).toUpperCase() + k.slice(1), esc: s => String(s),
  momHere: () => true, _dryRun: () => false, svyFam: {}, currData: { subjects: { rosie: { old: { display: "Old" } } } }, svyKids: () => ["rosie", "theo"], svyOnNow: () => [], svbFind: () => [], svbLive: () => false, svyKidSaved: () => ({}),
  nbLevelGrade: () => ({ key: "3", from: "family" }), nbLvShort: g => g, NB_LEVEL_CHOICES: ["3"], nbLvLabel: g => g, _todayStr: () => "2027-01-10", pwShow: () => true, pwDate: s => new Date(s + "T12:00:00"), pwMonday: s => s, pwAddDays: (s, n) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); },
  _lidAlign: (a, b, L) => ({ ids: L.map((x, i) => "L" + i), nextLid: L.length + 1 }), planIdFor: (k, s) => k + s, cbDefaultForm: () => ({ mode: "timesPerWeek" }), cbKid: null, cbSubjKey: "keep", cbForm: null, cbPreviewRes: null, ceAddKid: null, ceAddForm: {}, afStep: 0, afSaved: () => false, renderAll: () => {}, dbg: () => {}, mlOrder: () => ["rosie", "theo"], _cbEngine: () => null, lidDoneIdx: () => ({ size: c.doneN || 0 }),
  svyH: (a, b) => a + "|" + (b || ""), svyLabel: t => "[" + t + "]", svyRow3: a => a.join(""), svyChoice: (on, k, l) => "<" + (on ? "*" : "") + l + ">", svyPill: (on, k, l) => "<" + l + ">", ampmTo24: s => s, writes: [], out: [], on: false,
  svyApplyLocal: p => { if ("settings/setup/share" in p) c.svyFam.share = p["settings/setup/share"]; }, haSvcUrl: () => "https://x.example.dev", haSvcUser: () => (c.on ? { getIdToken: async () => "t" } : null) };
c.fetch = async (u, o) => { c.out.push([u.split("/").pop(), JSON.parse(o.body)]); const r = c.reply(u.split("/").pop(), JSON.parse(o.body)); return { ok: !!r, json: async () => r }; }; c.reply = () => ({ matches: [], book: 1, version: 7, lines: [] });
c.db = { ref: p => ({ set: v => c.writes.push([p, v]), update: v => c.writes.push([p, v]) }) }; c.HA_LS = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
vm.createContext(c); vm.runInContext(fnIn(SRC, "lessonExpandDays") + "\n" + fnIn(SRC, "toMin") + "\nconst LESSON_DAY_RE=/\\s*\u00B7\\s*day \\d+ of \\d+\\s*$/i;\n" + SET, c);
const E = s => vm.runInContext(s, c), J = s => JSON.parse(JSON.stringify(E(s))), eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), sorted = o => Object.fromEntries(Object.entries(o).sort());
E("_wv=wvNew(); _wv.kid='rosie'; _wv.days=['Mon','Tue','Wed','Thu','Fri']; mk=(x)=>{ const r=Object.assign({i:_wv.n++,s:'math',name:'Pinewood Math 3',tot:'',at:'',days:null,min:30,mom:'required',kind:'',time:''},x||{}); _wv.kids.rosie.rows=[r]; _wv.row=r.i; return r; }; bk=(x)=>{ const r=mk(); wvBk(r); Object.assign(r.bk,{set:true},x); return r; };");
(async () => {
  console.log("1. off unless switched on");
  c.on = true; ok("no family file says so: off", E("wvShOn()") === false); E("wvType(mk().i,'name','Pinewood Math 3')"); ok("typing a name asks nobody", !c.late && c.out.length === 0);
  c.window.HA_FAMILY.sharedBooks = true; c.on = false; ok("not signed in: off", E("wvShOn()") === false && E("wvShFoot()") === ""); c.on = true; ok("on", E("wvShOn()") === true);

  console.log("2. a book, its facts, and the book again");
  const facts = t => J("wvShFacts((function(){ const g=wvBkRead(" + JSON.stringify(t) + "); return {list:g.list,ut:g.ut}; })())"), list = f => J("wvShList(" + JSON.stringify(f) + ").map(e=>e.x)");
  const typed = x => J("wvShFacts(bk(" + JSON.stringify(x) + ").bk)");
  ok("40 lessons, a test after every 10", eq(sorted(typed({ n: "40", tst: "10" })), sorted({ by: "lessons", units: 0, "u.1": 40, "t.1.10": 1, "t.1.20": 1, "t.1.30": 1, "t.1.end": 1 })), typed({ n: "40", tst: "10" }));
  let f = facts("unit|1|Plants|\nlesson|1|Seeds|4\nlesson|2|Roots|8\ntest||Unit 1 Test|12\nunit|2|Weather|\nlesson|3|Wind|14\nreview|1|Look back|15\nlesson|4|Rain|20");
  ok("units, numbers that carry on, tests and reviews; not one title", eq(sorted(f), sorted({ by: "lessons", units: 2, run: "on", "u.1": 2, "u.2": 2, "t.1.end": 1, "r.2.1": 1 })) && !/Seeds|Plants|Rain|Look/.test(JSON.stringify(f)), f);
  ok("and back again", list(f).join() === "Lesson 1,Lesson 2,Unit 1 Test,Lesson 3,Review 1,Lesson 4", list(f));
  f = facts("unit|1|A|\nlesson|1|x|\nlesson|2|x|\nunit|2|B|\nlesson|1|y|\nlesson|2|y|"); ok("numbers that start over", f.run === "over" && list(f).join() === "Unit 1 Lesson 1,Unit 1 Lesson 2,Unit 2 Lesson 1,Unit 2 Lesson 2", f);
  f = facts("unit|1|A|\nlesson|1.1|x|\nlesson|1.2|x|\nunit|2|B|\nlesson|2.1|y|"); ok("numbers like 3.4", f.run === "dot" && list(f).join() === "Lesson 1.1,Lesson 1.2,Lesson 2.1", f);
  f = facts("lesson|11|x|\nlesson|12|x|\nlesson|12a|x|\nlesson|13|x|"); ok("a 12a, and a book that starts at 11", f.from === 11 && f["l.1.3"] === "12a" && list(f).join() === "Lesson 11,Lesson 12,Lesson 12a,Lesson 13", f);
  f = facts("chapter|1|Seeds|\nchapter|2|Roots|"); ok("chapters", f.by === "parts" && f.word === "Chapter" && list(f).join() === "Chapter 1,Chapter 2", f);
  ok("weeks and pages", eq(typed({ by: "weeks", n: "36" }), { by: "weeks", units: 0, "u.1": 36 }) && eq(typed({ by: "pages", n: "180", pg: "4" }), { by: "pages", units: 0, "u.1": 180 }));
  ok("her own word goes only when it's on the list", typed({ by: "own", word: "modules", n: "9" }).word === "Module" && typed({ by: "own", word: "Rosie bit", n: "9" }).word === "Part");
  for (const x of [{ n: "40", tst: "10" }, { by: "units", units: "3", per: "7, 6, 8", tst: "unit" }]) { const a = typed(x), b = J("wvShFacts(wvShBk({by:'lessons'}," + JSON.stringify(a) + "))"); ok("there and back is the same book", eq(sorted(a).by, b.by) && E("wvShDiff(" + JSON.stringify(a) + "," + JSON.stringify(b) + ").length") <= 1, [a, b]); }

  console.log("3. what leaves home");
  ok("nobody's name goes with the book", E("wvShName(\"Rosie's Pinewood Math 3\")") === "Pinewood Math 3" && E("wvShName('Pinewood Math 3 (Theo and Rosie) Marsh')").indexOf("Theo") < 0 && !/Marsh/.test(E("wvShName('Marsh Pinewood 3')")), E("wvShName('Pinewood Math 3 (Theo and Rosie) Marsh')"));
  ok("a name inside a word stays", E("wvShName('Theology 1')") === "Theology 1");
  c.out.length = 0; E("S={sh:[wvShItem('rosie','k1',bk({n:'40'})),wvShItem('theo','k1',bk({n:'40'}))]}; currData.subjects.rosie.k1={}; currData.subjects.theo={k1:{}}; _wv.saved=S; wvShAfter(S)"); ok("not a word before she answers", c.out.length === 0 && /Save the next mom/.test(E("wvShBox(S)")));
  E("wvShSet('no')"); await 0; ok("no: nothing goes, and she isn't asked again", c.out.length === 0 && E("wvShBox(S)") === "" && E("wvShYes()") === "no");
  E("svyFam.share=''; wvShSet('yes')"); for (let i = 0; i < 40; i++) await 0; ok("yes: two children in one book are one family's say", c.out.map(x => x[1].kind).join() === "add,pace", c.out);
  ok("only these fields, ever", c.out.every(x => Object.keys(x[1]).every(k => ["kind", "title", "subject", "facts", "src", "as", "book", "version", "same", "d", "w", "m"].includes(k))) && !/rosie|theo|marsh/i.test(JSON.stringify(c.out)), c.out);
  ok("both classes remember which book it is", c.writes.filter(x => /shared$/.test(x[0])).length === 2, c.writes.map(x => x[0]));
  c.reply = () => null; E("_wv.saved=null"); ok("the list can't be reached: nothing breaks", (await E("wvShSend([wvShItem('rosie','k1',bk({n:'40'}))])")) === 0);
  ok("a book with no name, or a class that isn't a book, isn't offered", E("wvShItem('rosie','k',mk({name:'',tot:'40'}))") === null && E("wvShItem('rosie','k',mk({k:'same'}))") === null);

  console.log("4. using it");
  const V = { id: 7, facts: { by: "lessons", units: 0, "u.1": 40, "t.1.10": 1, "t.1.end": 1 }, families: 3, looked: 2, ask: [{ key: "t.1.20", now: 0, maybe: 1, families: 1 }], pace: { families: 3, d: 2, w: 4, m: 30, days: { 2: 3 } } };
  c.reply = () => ({ matches: [{ book: 1, title: "Pinewood Math 3", sure: true, versions: [V] }] });
  E("R=mk(); wvType(R.i,'name','Pinewood Math 3')"); await c.late(); for (let i = 0; i < 20; i++) await 0; ok("one line offers it", /3 families have this book.*40 lessons and 2 tests/.test(E("wvShRow(R)").replace(/<[^>]+>/g, "")), E("wvShRow(R)"));
  E("wvShOpen(R.i)"); ok("where it ends is on the page, to hold against her book", /last one is <b>Lesson 40/.test(E("WV_VIEW.sh().body"))); E("wvShTake(0)"); ok("the line somebody corrected is asked", E("_wv.scr") === "shq" && /A test after Lesson 20/.test(E("WV_VIEW.shq().body")));
  E("wvShAns(1)"); ok("her answer is on her list, and kept to send", E("_wv.scr") === "c4" && E("wvBkSay(R.bk)") === "40 lessons and 3 tests" && E("R.bk.sh.fix['t.1.20']") === 1);
  ok("what families do is shown, not picked", /What families usually do/.test(E("WV_VIEW.c4().body")) && E("R.bk.d") === 1); E("wvShSame()"); ok("one tap takes it", E("R.bk.d") === 2 && E("wvRowDays(R).length") === 4);
  E("R=mk({sh:{n:'x',m:[{book:1,title:'P',sure:true,versions:[V0]}]}})".replace("V0", JSON.stringify(V))); E("_wv.row=R.i; wvShTake(0,true); wvShCut(0)"); ok("a lesson taken off: the numbers close up and the tests move along", E("wvBkSay(R.bk)") === "39 lessons and 2 tests" && E("wvShFacts(R.bk)['t.1.9']") === 1 && E("wvShFacts(R.bk)['t.1.end']") === 1, J("wvShFacts(R.bk)"));
  E("wvShDone()"); ok("she's asked whether the book is like that", E("_wv.scr") === "shf" && /39 lessons/.test(E("WV_VIEW.shf().body"))); E("wvShWhy(false)"); ok("just us: her list keeps it, nothing goes out about it", E("wvBkSay(R.bk)") === "39 lessons and 2 tests" && E("R.bk.sh.fix") === null && E("wvShItem('rosie','k',R).sh.own") === true);

  console.log("5. a class already on the days");
  const F = { by: "lessons", units: 0, "u.1": 4, "t.1.2": 1 }, plan = (seq, l, done, f) => { c.doneN = done || 0; E("currData.subjects.rosie.m={lessonSeq:" + JSON.stringify(seq) + "}"); return J("wvShPlan('rosie','m'," + JSON.stringify(f || F) + "," + JSON.stringify(l) + ")"); };
  const Q = ["Lesson 1", "Lesson 2", "Test 1", "Lesson 3", "Lesson 4"];
  ok("a test put in after Lesson 3", eq(plan(Q, { key: "t.1.3", mine: 0, book: 1 }), ["Lesson 1", "Lesson 2", "Test 1", "Lesson 3", "Test 2", "Lesson 4"]), plan(Q, { key: "t.1.3", mine: 0, book: 1 }));
  ok("a child already past it isn't sent back", plan(Q, { key: "t.1.3", mine: 0, book: 1 }, 5) === null);
  ok("two more lessons, two days each like the rest", eq(plan(["Lesson 4 \u00B7 day 1 of 2", "Lesson 4 \u00B7 day 2 of 2"], { key: "u.1", mine: 4, book: 5 }), ["Lesson 4 \u00B7 day 1 of 2", "Lesson 4 \u00B7 day 2 of 2", "Lesson 5 \u00B7 day 1 of 2", "Lesson 5 \u00B7 day 2 of 2"]));
  ok("a lesson that isn't in the book comes off only if it isn't done", eq(plan(Q, { key: "u.1", mine: 4, book: 3 }), Q.slice(0, 4)) && plan(Q, { key: "u.1", mine: 4, book: 3 }, 5) === null);
  ok("a list she renamed herself is left alone", plan(["Fractions", "Shapes"], { key: "t.1.3", mine: 0, book: 1 }) === null);
  c.doneN = 0; c.writes.length = 0; E("currData.subjects.rosie.m={display:'Pinewood',lessonSeq:" + JSON.stringify(Q) + ",shared:{v:7,f:JSON.stringify(" + JSON.stringify(F) + ")}}; _wv=wvNew(); _wv.kid='rosie'; _wv.news={rosie:{m:[{key:'t.1.3',mine:0,book:1,families:2}]}}");
  ok("the note says what it is, and what she has", /2 families say their book has.*a test after Lesson 3.*Your list has no test after Lesson 3/.test(E("wvShNews('rosie')").replace(/<[^>]+>/g, "")), E("wvShNews('rosie')")); E("wvShFix('m',0,false)");
  ok("leave ours: the lessons don't move, and it's remembered", eq(J("currData.subjects.rosie.m.lessonSeq"), Q) && eq(J("wvShOf('rosie','m').no"), ["t.1.3"]) && c.writes.length === 1 && c.writes[0][0] === "curriculum/subjects/rosie/m/shared", c.writes);
  c.reply = () => ({ lines: [{ key: "t.1.3", mine: 0, book: 1, families: 4 }] }); E("_wv=wvNew(); _wv.kid='rosie'; wvShNewsGo('rosie')"); for (let i = 0; i < 20; i++) await 0; ok("and not asked again", E("wvShNews('rosie')") === "");
  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();
