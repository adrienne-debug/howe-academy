/*
 * 📚 WVPROG — one program for lots of subjects, set up once (Adrienne 2026-12-27, part 2 of "Build in that order").
 *   1. asked first, once, and only of a family with nothing in yet
 *   2. all together · together, then their own pages · each on their own: the right rows and family classes, and none twice
 *   3. a change of mind: subjects, children and the way they do it, with what she changed on a class kept
 *   4. a week's work fills the days it has; the lesson comes before the pages
 *   5. what stops Next, in plain words
 *   run: node test_set_program.js      (pretend children and programs only)
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = f => fs.readFileSync(path.join(__dirname, f), "utf8"), SET = rd("setup.js"), SRC = rd("index.html");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const fnIn = (s, name) => { const i = s.indexOf("function " + name + "("); let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (!d) return s.slice(i, k + 1); } } };
const c = { console, Date, JSON, Math, Object, Array, String, Number, isFinite, isNaN, parseInt, parseFloat, Promise, Error, setTimeout: () => 0, window: {}, cap: k => k.charAt(0).toUpperCase() + k.slice(1), esc: s => String(s),
  momHere: () => true, _dryRun: () => false, svyFam: {}, currData: { subjects: { rosie: { old: { display: "Old" } } } }, svyKids: () => ["rosie", "theo"], svyOnNow: () => [], svbFind: () => [], svbLive: () => false, svyKidSaved: () => ({}),
  nbLevelGrade: () => ({ key: "3", from: "family" }), nbLvShort: g => g, NB_LEVEL_CHOICES: ["3"], nbLvLabel: g => g, _todayStr: () => "2027-01-10", pwShow: () => true, pwDate: s => new Date(s + "T12:00:00"), pwMonday: s => s, pwAddDays: (s, n) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); },
  _lidAlign: (a, b, L) => ({ ids: L.map((x, i) => "L" + i), nextLid: L.length + 1 }), planIdFor: (k, s) => k + s, cbDefaultForm: () => ({ mode: "timesPerWeek" }), cbKid: null, cbSubjKey: "keep", cbForm: null, cbPreviewRes: null, ceAddKid: null, ceAddForm: {}, afStep: 0, afSaved: () => false, renderAll: () => {}, dbg: () => {},
  svyH: (a, b) => a + "|" + (b || ""), svyLabel: t => "[" + t + "]", svyRow3: a => a.join(""), svyChoice: (on, k, l) => "<" + (on ? "*" : "") + l + ">", svyPill: (on, k, l) => "<" + (on ? "*" : "") + l + ">", ampmTo24: s => s, writes: [] };
c.db = { ref: p => ({ set: v => c.writes.push([p, v]), update: v => c.writes.push([p, v]) }) };
c._cbEngine = () => { const s = c.currData.subjects[c.cbKid][c.cbSubjKey], d = new Date("2027-01-11T12:00:00"); let n = s.lessonSeq.length; const per = s.allowedDays.length; while (--n > 0) { do d.setDate(d.getDate() + 1); while (s.allowedDays.indexOf(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()]) < 0); } return { stats: { placed: s.lessonSeq.length, lastDate: d.toISOString().slice(0, 10), tpwUsed: per } }; };
c.HA_LS = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
vm.createContext(c); vm.runInContext(fnIn(SRC, "lessonExpandDays") + "\nconst LESSON_DAY_RE=/\\s*\u00B7\\s*day \\d+ of \\d+\\s*$/i;\n" + SET, c);
const E = s => vm.runInContext(s, c);

E("fresh=(pre)=>{ _wv=null; _wv=wvNew(); _wv.kid='rosie'; _wv.days=['Mon','Tue','Wed','Thu','Fri']; }; go=(o)=>{ fresh(); wvPgYes(true); Object.assign(wvPg(),{name:'Sunrise',subs:['bible','science','readaloud']},o||{}); wvPgNext(); };");
const J = s => JSON.parse(JSON.stringify(E(s)));
const rows = k => J("_wv.kids." + k + ".rows.map(r=>r.name)").join(), fam = () => J("_wv.fam.map(f=>f.name)").join();

console.log("1. asked first, once");
E("fresh(); wvHas=()=>false"); ok("a family with nothing in yet is asked", E("wvPgAsk()") === true);
ok("nothing is picked for her, and there is no Next until she answers", E("(function(){ const v=WV_VIEW.prog(); return v.go===''&&!/Which one/.test(v.body); })()"));
E("wvPgYes(false)"); ok("No: not asked again, and Next goes to the classes", E("wvPgAsk()") === false && (E("wvPgNext()"), E("_wv.scr") === "cls"));
E("fresh(); wvHas=()=>true"); ok("a family who already has classes isn't asked", E("wvPgAsk()") === false); E("wvHas=()=>false");
E("fresh(); _wv.kids.rosie.rows.push({i:1,s:'math'})"); ok("nor one who has started typing", E("wvPgAsk()") === false);

console.log("2. three ways to do it");
E("go({how:'all'})"); ok("all together: one family class each, nothing on a child's list", fam() === "Sunrise Bible,Sunrise Science,Sunrise read-aloud" && rows("rosie") === "" && rows("theo") === "", [fam(), rows("rosie")]);
ok("36 weeks of 5 days is 180 lessons", E("wvBkSeq(_wv.fam[0].bk).length") === 180 && E("wvBkSeq(_wv.fam[0].bk)[5]") === "Week 2 \u00B7 day 1 of 5");
E("go({how:'pages'})"); ok("then their own pages: a read-aloud has none", fam().split(",").length === 3 && rows("rosie") === "Sunrise Bible pages,Sunrise Science pages" && rows("theo") === rows("rosie"), rows("rosie"));
ok("the pages carry no lesson number, so they can't drift from the lesson", E("_wv.kids.rosie.rows.every(r=>wvKind(r)==='same'&&!r.bk&&wvForm('rosie',r).tracking==='daily')"));
E("go({how:'each'})"); ok("each on their own: every child has every subject, no family class", fam() === "" && rows("theo").split(",").length === 3 && E("_wv.kids.theo.rows.every(r=>wvBkOn(r)&&wvForm('theo',r).tracking==='sequenced')"));
ok("and they aren't asked about doing it together", E("wvSame().length") === 0);
E("go({how:'pages',kids:['rosie']})"); ok("one child is always on their own", fam() === "" && rows("rosie").split(",").length === 3 && rows("theo") === "");
E("go({how:'each',by:'lessons',n:'120',at:'20'})"); ok("lessons, from where they are", E("wvBkSeq(_wv.kids.rosie.rows[0].bk)[0]") === "Lesson 20" && E("wvBkSeq(_wv.kids.rosie.rows[0].bk).length") === 101);
E("go({how:'each',by:'none'})"); ok("no count: just the days", E("_wv.kids.rosie.rows.every(r=>!r.bk&&wvForm('rosie',r).tracking==='daily')"), J("_wv.kids.rosie.rows.map(r=>wvForm('rosie',r).tracking)"));

console.log("3. a change of mind");
E("go({how:'each'}); _wv.kids.rosie.rows[1].min=55; _wv.kids.rosie.rows[1].days=['Mon','Wed']; const p=wvPg(); wvPgOpen(p.id); p.subs=['science','history']; wvPgNext();");
ok("a subject taken off goes, a new one comes, and what she changed stays", rows("rosie") === "Sunrise Science,Sunrise History" && E("_wv.kids.rosie.rows[0].min") === 55 && E("_wv.kids.rosie.rows[0].days.length") === 2, rows("rosie"));
E("wvPg().name='Sunrise 2'; wvPgNext()"); ok("Next twice adds nothing twice, and a new name reaches every class", rows("rosie") === "Sunrise 2 Science,Sunrise 2 History");
E("wvPgSet('how','all'); wvPgNext()"); ok("each becomes together: no leftovers on the lists", rows("rosie") + rows("theo") === "" && fam().split(",").length === 2);
E("_wv.kids.rosie.rows.push({i:77,s:'math',name:'Math 3',tot:'',at:'',days:null,min:30,mom:'maybe',kind:'',time:''}); wvPgOff()"); ok("the program taken off leaves her own classes", rows("rosie") === "Math 3" && fam() === "" && E("_wv.progs.length") === 0);
E("go({how:'each',subs:['math']}); _wv.kid='rosie'; wvTap('math')"); ok("a second math beside the program's is her own row, and never takes the program's off", E("_wv.kids.rosie.rows.length") === 2);

console.log("4. days, and the lesson first");
E("go({how:'each',subs:['science']}); _wv.kid='rosie'; r=_wv.kids.rosie.rows[0]; wvRowDay(r.i,1); wvRowDay(r.i,3);"); ok("three days a week: 36 weeks is 108 days", E("wvBkSeq(r.bk).length") === 108 && E("wvExtra(r).momDays") === undefined, E("wvBkSeq(r.bk).length"));
E("go({how:'all'}); wvSchoolDay('Fri')"); ok("a four day school week reaches the program", E("wvBkSeq(_wv.fam[0].bk).length") === 144);
E("go({how:'pages'})"); ok("the family lesson goes first thing, before the pages", E("_wv.famAt") === "first");
E("go(); _wv.famAt='lunch'; _wv.famSet=true; wvPgNext()"); ok("unless she picked a time", E("_wv.famAt") === "lunch");

console.log("5. what stops Next");
const stop = o => { E("fresh(); wvPgYes(true); Object.assign(wvPg(),{name:'Sunrise',subs:['bible']}," + JSON.stringify(o) + "); wvPgNext()"); return E("_wv.scr") === "prog" ? E("_wv.msg") : ""; };
ok("no name", /called/.test(stop({ name: " " }))); ok("nothing covered", /covers/.test(stop({ subs: [] }))); ok("no count", /How many weeks/.test(stop({ n: "" }))); ok("past the end", /can.t be on 40/.test(stop({ at: "40" })));
ok("nothing was written", c.writes.length === 0);
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
