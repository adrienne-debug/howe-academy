/*
 * 📏 WVBOOK — how long a book really takes, in set-up (Adrienne 2026-12-27: "take the picture of the book contents to calculate how many
 * lessons as well, and then like how many days do you work on a lesson").
 *   1. typed books: lessons, units, weeks, pages, her own word; tests where she says; from where the child is
 *   2. days for each lesson, days that need Mom, tests on their own day, with the lesson, or skipped
 *   3. the picture: numbers as printed, two pictures of one page counted once, a missing lesson and a hard line pointed out, more pages added
 *   4. what is saved: the finished list, the minutes, the Mom days, just to start; an older draft and a plain count still save as before
 *   5. nothing is written, and nothing is left behind, while she looks at finish dates
 *   run: node test_book_length.js      (pretend children and books only)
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
E("_wv=wvNew(); _wv.kid='rosie'; _wv.days=['Mon','Tue','Wed','Thu','Fri']; mk=(x)=>{ const r=Object.assign({i:_wv.n++,s:'science',name:'Science 3',tot:'',at:'',days:null,min:30,mom:'required',kind:'',time:''},x||{}); _wv.kids.rosie.rows=[r]; _wv.row=r.i; wvBk(r); r.bk.set=true; return r; }; bk=(x,y)=>{ const r=mk(y); Object.assign(r.bk,x); return r; };");
const seq = (x, y) => E("wvBkSeq(bk(" + JSON.stringify(x) + "," + JSON.stringify(y || {}) + ").bk)"), say = x => E("wvBkSay(bk(" + JSON.stringify(x) + ").bk)");

console.log("1. typed books");
ok("10 lessons with a test after every 5", seq({ n: "10", tst: "5" }).join() === "Lesson 1,Lesson 2,Lesson 3,Lesson 4,Lesson 5,Test 1,Lesson 6,Lesson 7,Lesson 8,Lesson 9,Lesson 10,Test 2");
ok("units with the same number of lessons, and a test after each", seq({ by: "units", units: "2", per: "2", tst: "unit" }).join() === "Unit 1 Lesson 1,Unit 1 Lesson 2,Unit 1 Test,Unit 2 Lesson 1,Unit 2 Lesson 2,Unit 2 Test");
ok("units that aren't the same size", seq({ by: "units", units: "3", per: "2, 1, 3" }).length === 6 && seq({ by: "units", units: "3", per: "2, 1, 3" })[2] === "Unit 2 Lesson 1");
ok("weeks", seq({ by: "weeks", n: "36" }).length === 36 && seq({ by: "weeks", n: "36" })[35] === "Week 36");
ok("pages, so many a day, with a short last day", seq({ by: "pages", n: "10", pg: "4" }).join() === "pp. 1\u20134,pp. 5\u20138,pp. 9\u201310");
ok("her own word", seq({ by: "own", word: "Chapter", n: "2" }).join() === "Chapter 1,Chapter 2" && say({ by: "own", word: "Chapter", n: "12" }) === "12 chapters");
ok("in plain words", say({ by: "units", units: "4", per: "7", tst: "unit" }) === "28 lessons and 4 tests", say({ by: "units", units: "4", per: "7", tst: "unit" }));
ok("a child who is on lesson 4 starts there", seq({ n: "6", at: 3 }).join() === "Lesson 4,Lesson 5,Lesson 6");
ok("a book of 500 lessons is the most", seq({ n: "9000" }).length === 500);
ok("Next with nothing typed asks, and doesn't move on", E("(function(){ bk({}); _wv.row=_wv.kids.rosie.rows[0].i; _wv.kids.rosie.rows[0].bk.set=false; _wv.scr='c2'; wvBkNext(); return _wv.scr==='c2'&&/How many lessons/.test(_wv.msg)&&!_wv.kids.rosie.rows[0].bk.set; })()"));

console.log("2. days, Mom, tests");
ok("3 days for each lesson, 1 for a test", seq({ by: "units", units: "4", per: "7", tst: "unit", d: 3 }).length === 88);
ok("the lines are the app's own day lines, so its × days button still works on them", JSON.stringify(E("lessonExpandDays(['Lesson 1','Lesson 2'],2)")) === JSON.stringify(seq({ n: "2", d: 2 })));
ok("one unit can take longer", seq({ by: "units", units: "2", per: "2", d: 1, du: { 1: 3 } }).length === 8);
ok("tests the same day as the lesson", seq({ n: "5", tst: "5", tm: "same" }).pop() === "Lesson 5 + Test 1" && seq({ n: "5", tst: "5", tm: "same" }).length === 5);
ok("tests skipped", seq({ n: "5", tst: "5", tm: "skip" }).length === 5);
const ex = (x, y) => JSON.parse(JSON.stringify(E("wvExtra(bk(" + JSON.stringify(x) + "," + JSON.stringify(y || {}) + "))")));
ok("day 1 with Mom: her minutes that day, the child's own the others", JSON.stringify(ex({ n: "5", d: 3, md: [1], mm: 30, om: 15 })) === '{"momDays":[1],"momDayMin":30}' && E("wvForm('rosie',_wv.kids.rosie.rows[0]).minutes") === 15);
ok("every day with Mom is a plain Mom class", JSON.stringify(ex({ n: "5", d: 2, md: [1, 2] })) === "{}" && E("wvForm('rosie',_wv.kids.rosie.rows[0]).minutes") === 30);
ok("a child on their own is never asked which days", JSON.stringify(ex({ n: "5", d: 3 }, { mom: "none" })) === "{}" && !/Which of those days/.test(E("WV_VIEW.c4().body")));
ok("just to start: ten minutes of Mom, first", JSON.stringify(ex({ n: "5" }, { ps: true })) === '{"momPartMins":10,"momPartStart":true}');
ok("a 10 minute class: five of Mom", ex({ n: "5" }, { ps: true, min: 10 }).momPartMins === 5);
ok("tests are only asked about when the book has them", !/\[Tests/.test(E("(function(){ bk({n:'5'}); return WV_VIEW.c4().body; })()")) && /\[Tests\]/.test(E("(function(){ bk({n:'5',tst:'5'}); return WV_VIEW.c4().body; })()")));

console.log("3. the picture");
const read = (t, b) => JSON.parse(JSON.stringify(E("wvBkRead(" + JSON.stringify(t) + "," + JSON.stringify(b || null) + ")")));
let g = read("skip||To the parent|1\nunit|1|Plants|\nlesson|1|Seeds|4\nlesson|2|Roots|8\ntest||Unit 1 Test|12\nunit|2|Weather|\nlesson|3|Wind|14\nlesson|5|Rain|20\nreview|2|Review 2|24");
ok("lessons, tests and reviews, in their units", g.list.map(e => e.x).join() === "Lesson 1,Lesson 2,Unit 1 Test,Lesson 3,Lesson 5,Review 2" && g.ut.join() === "Unit 1 \u00B7 Plants,Unit 2 \u00B7 Weather" && g.list[3].u === 1, g);
ok("the lesson that is missing is named", g.odd.join() === "4");
ok("the front of the book isn't a lesson", !g.list.some(e => /parent/i.test(e.x)));
let g2 = read("lesson|5|Rain|20\nlesson|6|Snow|26", g.raw); ok("a page added later joins on, and the same line twice counts once", g2.list.filter(e => e.x === "Lesson 5").length === 1 && g2.list.some(e => e.x === "Lesson 6"));
g = read("unit|1|A|\nlesson|1|x|\nunit|2|B|\nlesson|1|y|"); ok("numbers that start over get their unit's name", g.list.map(e => e.x).join() === "Unit 1 Lesson 1,Unit 2 Lesson 1");
g = read("lesson|?|?|"); ok("a line it couldn't read is pointed at, never guessed", g.list[0].q === 1 && /\?/.test(g.list[0].x));
g = read("chapter|1|Seeds|\nchapter|2|Roots|"); ok("a list of only chapters counts the chapters", g.list.map(e => e.x).join() === "Chapter 1,Chapter 2");
ok("nothing in the reader's words can become a tag", !/[<>]/.test(JSON.stringify(read("lesson|1|<img src=x>|").list)));
ok("no reader: the picture is not offered, typing is", !/Take a picture<input/.test(E("(function(){ const r=mk(); r.bk.set=false; return WV_VIEW.c2().body; })()")) && /Typing it works today/.test(E("WV_VIEW.c2().body")));
(async () => {
  E("kitCapKey=()=>'k'; _cbShrinkImage=async()=>'AA'; asks=0; kitCapAsk=async(m,t,o)=>{ asks++; lastOpt=o; return {text:asks===1?'lesson|1|a|\\nlesson|2|b|':'lesson|3|c|',stop:asks===2?'max_tokens':'end_turn'}; }; mk(); _wv.kids.rosie.rows[0].bk.set=false;");
  await E("wvBkPhotos({files:[1,2,3,4,5,6,7,8]})");
  ok("eight pictures go six at a time, and every one is read", E("asks") === 2 && E("_wv.kids.rosie.rows[0].bk.list.length") === 3 && E("_wv.scr") === "c3");
  ok("an answer that was cut short says so", /may be missing/.test(E("_wv.msg")));
  ok("a picture with no lessons keeps her where she was", await E("(async function(){ _wv.kids.rosie.rows[0].bk.list=null; _wv.scr='c2'; kitCapAsk=async()=>({text:'sorry',stop:'end_turn'}); const r=await wvBkPhotos({files:[1]}); return r===false&&_wv.scr==='c2'&&/any lessons/.test(_wv.msg)&&!_wv.reading; })()"));

  console.log("4. what is saved");
  E("kitCapKey=()=>''; saved=[]; ceAddSave=function(){ saved.push(JSON.parse(JSON.stringify(ceAddForm))); currData.subjects[ceAddKid]['k'+saved.length]={display:ceAddForm.name,allowedDays:['Mon'],lessonSeq:ceAddForm.tracking==='daily'?null:['x']}; }; wvAskWeek=()=>false; cbForms=[]; cbApply=function(){ cbForms.push([cbSubjKey,cbForm.mode,cbForm.targetDate]); }; wvFinish=S=>{ S0=S; }; wvSet=()=>{};");
  E("bk({by:'units',units:'4',per:'7',tst:'unit',d:3,goal:'2027-06-01'}); _wv.kids.rosie.rows.push({i:90,s:'math',name:'',tot:'40',at:'3',days:null,min:40,mom:'maybe',kind:'',time:''},{i:91,s:'pe',name:'',tot:'',at:'',days:['Mon'],min:30,mom:'none',kind:'',time:''}); wvSaveNow();");
  const S = E("saved"); ok("the whole list goes to the same door as the Curriculum page", S[0].lessonSource === "list" && S[0].manualLessons.split("\n").length === 88 && S[0].tracking === "sequenced" && S[0].startAt === 1);
  ok("her Mom days are saved on that class only", JSON.stringify(c.writes.map(x => x[0])) === '["curriculum/subjects/rosie/k1"]' && c.writes[0][1].momDayMin === 30, c.writes);
  ok("a finish date she picked is used", JSON.stringify(E("cbForms[0]")) === '["k1","targetDate","2027-06-01"]', E("cbForms"));
  ok("a plain count saves as it always did", S[1].lessonSource === "auto" && S[1].total === 40 && S[1].startAt === 3 && S[1].minutes === 40);
  ok("the same each time has no lessons", S[2].tracking === "daily" && S[2].days === "Mon");
  ok("nothing failed to save", E("S0.bad.length") === 0 && E("cbForms.length") === 2, E("S0.bad"));

  console.log("5. looking changes nothing");
  c.writes.length = 0; const before = JSON.stringify(c.currData); E("bk({n:'20',d:2}); WV_VIEW.c4(); WV_VIEW.cls();"); ok("no write, no class left behind", c.writes.length === 0 && JSON.stringify(c.currData) === before && c.cbSubjKey === null);
  E("_cbEngine=function(){ throw new Error('no'); }; _wv.ends={}; bk({n:'20'});"); ok("no date it can't work out", /20 school days/.test(E("WV_VIEW.c4().body")) && !/would finish/.test(E("WV_VIEW.c4().body")) && JSON.stringify(c.currData) === before);
  ok("a child with no classes yet is left with none", E("(function(){ delete currData.subjects.theo; _wv.ends={}; wvEnd('theo',_wv.kids.rosie.rows[0],['a'],''); return !('theo' in currData.subjects); })()"));
  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();
