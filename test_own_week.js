/*
 * 🗓 WVLIFE — each child's week (Adrienne 2026-12-27, part 3 of "Build in that order").
 *   1. a family with one plain week answers nothing more, and nothing more is written
 *   2. what she taps opens its own line or page, and only those   3. a child's own days and hours
 *   4. busy every week: Mom's job, a break, someone else to teach, speech   5. what stops Next, in plain words
 *   6. every answer lands where the planner reads it, one leaf at a time   7. does it fit?   8. notebooks as the main school
 *   run: node test_own_week.js      (pretend children only)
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


E(String.raw`fromMin=m=>{ const h=Math.floor(m/60), r=m%60; return ((h%12)||12)+':'+String(r).padStart(2,'0')+(h>=12?' PM':' AM'); }; toMin=s=>{ const m=/(\d+):(\d+)\s*([AP]M)/.exec(s); return m?(+m[1]%12+(m[3]==='PM'?12:0))*60+ +m[2]:NaN; }; to12h=s=>{ if(/M$/.test(s)) return s; const m=/^(\d+):(\d+)$/.exec(s||''); return m?fromMin(+m[1]*60+ +m[2]):''; }; mlOrder=()=>['rosie','theo']; momLoop={}; helpersData={}; PAGES={helpers:false}; pageOn=k=>PAGES[k]!==false; wvHas=()=>false; rulesData={};`);
E("fresh=()=>{ writes.length=0; rulesData={}; currData={subjects:{rosie:{},theo:{}}}; momLoop={}; helpersData={}; PAGES={helpers:false}; _wv=null; _wv=wvNew(); _wv.kid='rosie'; _wv.days=['Mon','Tue','Wed','Thu','Fri']; _wv.s='9:00 AM'; _wv.e='2:00 PM'; };");
E("row=(k,n,min,mom,days)=>{ const r={i:_wv.n++,s:'math',name:n,tot:'',at:'',days:days||null,min:min,mom:mom,kind:'',time:''}; _wv.kids[k].rows.push(r); return r; }; W=()=>writes.map(x=>[x[0],x[1]]); wk=()=>wvWk(); body=v=>(WV_VIEW[v]||WV_LIFE_VIEW[v])().body;");
const at = p => { const w = J("W()").filter(x => x[0] === p); return w.length ? w[w.length - 1][1] : undefined; };

console.log("1. one plain week");
E("fresh()"); ok("only the week page, and its button saves", J("wvLifePages()").join() === "week" && /Save and start/.test(E("wvLifeFoot('week').go")));
E("writes.length=0; wvSaveTimes()"); ok("only the hours, and Friday's leftover moving to next week, are written: lunch and the rest are the app's own already", JSON.stringify(J("W()")) === JSON.stringify([["config/rules/schoolDay", { defaultStart: "9:00 AM", defaultEnd: "2:00 PM" }], ["config/rules/saturdayOverflow", false]]), J("W()"));
E("body('week'); writes.length=0; rulesData={saturdayOverflow:false,schoolDay:{defaultStart:'9:00 AM',defaultEnd:'2:00 PM'}}; wvSaveTimes()"); ok("looking at the page adds nothing", J("W()").length === 0, J("W()"));

console.log("2. what she taps");
E("fresh(); wvWkOn('kid')"); ok("a child's week adds one page", J("wvLifePages()").join() === "week,each"); E("wvWkOn('mom'); wvWkOn('act')"); ok("Mom busy and sports share one", J("wvLifePages()").join() === "week,each,busy" && J("wk().busy.length") === 2);
E("wvWkOn('mom')"); ok("tapped again: her row goes, the sports row stays", J("wk().busy.map(b=>b.act)").join() === "true"); E("wvWkOn('act')"); ok("nothing left: no page", J("wvLifePages()").join() === "week,each");
E("svyKids=()=>['rosie']; fresh(); wvWkOn('kid')"); ok("one child is never asked who is different or who goes first", J("wvLifePages()").join() === "week" && !/different week|goes with me first/.test(E("body('week')"))); E("svyKids=()=>['rosie','theo']");

console.log("3. a child's own week");
E("fresh(); wvWkOn('kid'); wvKwDay(1,3); wvKwDay(1,4); wvKwSet(1,'s','09:30'); wvKwSet(1,'e','12:00'); wvKwSet(1,'cap',120); a=row('theo','Letters',20,'required'); b=row('rosie','Math 3',30,'maybe'); c2=row('theo','Songs',10,'none',['Mon','Thu']);");
ok("in words", /Mon to Wed . 9:30 AM to 12:00 PM . up to 2 hr a day/.test(E("wvKwWords('theo')")), E("wvKwWords('theo')")); ok("the child's classes follow the days they are home", J("wvRowDays(a)").join() === "Mon,Tue,Wed" && J("wvRowDays(c2)").join() === "Mon" && J("wvRowDays(b)").length === 5);
E("wvSaveTimes()"); let aw = Object.values(E("rulesData").schoolDay.away || {});
ok("saved as that child's own times: off days, a later start, an early end", aw.length === 3 && aw.every(r => r.who.join() === "theo") && aw[0].days.join() === "thursday,friday" && aw[1].start === "9:00 AM" && aw[1].end === "9:30 AM" && aw[2].start === "12:00 PM" && aw[2].end === "2:00 PM", aw);
ok("the longest day", at("curriculum/dayCap/theo") === 120 && at("curriculum/dayCap/rosie") === undefined);
E("wvWkOn('kid'); writes.length=0; rulesData={}; wvSaveTimes()"); ok("untapped: none of it is saved", !E("rulesData").schoolDay.away && J("wvRowDays(a)").length === 5);

console.log("4. busy every week");
E("fresh(); wvWkOn('mom'); w1=wk().busy[0].i; wvBzDay(w1,0); wvBzDay(w1,2); wvBzSet(w1,'s','10:00'); wvBzSet(w1,'e','13:00');"); ok("Mom at work: only her", /^You . Mon and Wed, 10:00 AM to 1:00 PM$/.test(E("wvBzWords(wvBzOf(w1))")) && J("wvLifeAway()[0].who").join() === "mom", E("wvBzWords(wvBzOf(w1))"));
E("wvBzSet(w1,'brk',true); wvBzKid(w1,1)"); ok("a little one takes a break then", J("wvLifeAway()[0].who").join() === "mom,theo"); E("wvBzSet(w1,'brk',false)"); ok("…and back", J("wvLifeAway()[0].who").join() === "mom");
E("wvBzSet(w1,'can',true); wvBzSet(w1,'teach','Grandma'); currData.subjects={rosie:{math:{mom:'required'},art:{mom:'none'}},theo:{letters:{mom:'required'}}}; writes.length=0; said=wvSaveTeach()"); const H = Object.values(E("helpersData"))[0];
ok("someone else teaches: only the classes that need Mom, only those hours, only while she is out", H && H.name === "Grandma" && H.cover === true && JSON.stringify(H.help) === JSON.stringify({ rosie: { math: true }, theo: { letters: true } }) && H.days.monday.start === "10:00 AM" && !H.days.tuesday, H); ok("their page is turned on, and she is told", at("settings/pages/helpers") === true && E("said") === "Grandma teaches while you\u2019re out");
E("wvWkOn('act'); w2=wk().busy[1].i; wvBzSet(w2,'label','Speech'); wvBzKid(w2,0); wvBzDay(w2,1); wvBzSet(w2,'s','10:00'); wvBzSet(w2,'e','11:00')"); ok("speech: that child", J("wvLifeAway()[1]").who.join() === "rosie" && J("wvLifeAway()[1]").label === "Speech"); E("wvBzSet(w2,'mom',true)"); ok("…and Mom, when she takes them", J("wvLifeAway()[1]").who.join() === "mom,rosie");
E("wvBzSet(w2,'s','15:30'); wvBzSet(w2,'e','16:30'); _wv.open='b'+w2"); ok("after school: she is told the lessons stay, and asked nothing more", /outside school hours/.test(E("body('busy')")) && !/Are you with them/.test(E("body('busy')")));

console.log("5. what stops Next");
E("fresh(); wvWkOn('mom'); _wv.scr='week'; wvLifeNext('busy')"); ok("the week page lets her on, and the unfinished one is open", E("_wv.scr") === "busy" && E("_wv.open") === "b" + E("wk().busy[0].i") && E("_wv.msg") === ""); E("wvLifeNext('')"); ok("which days?", E("_wv.scr") === "busy" && E("_wv.msg") === "Which days?" && J("W()").length === 0);
E("i=wk().busy[0].i; wvBzDay(i,0); wvBzSet(i,'e','10:00')"); ok("an end before the start", /end needs to be after/.test(E("wvBzBad(wvBzOf(i))"))); E("fresh(); wvWkOn('kid'); wvKwSet(0,'e','08:00')"); ok("a child's day that ends too soon", /Rosie.s day needs to end/.test(E("wvLifeBad().msg")));
E("fresh(); _wv.e='8:00 AM'"); ok("a school day that ends too soon", E("wvWk()&&wvLifeBad().scr") === "week");

console.log("6. where it lands");
E("fresh(); wvWkSet('ls','11:30'); wvWkSet('lm',45); wvWkOn('one'); wvOne('end','12:00'); wvWkSet('left','next'); wvWkOn('go'); wvFirst(1); wvWkSet('mode','first'); wvWkOn('chk'); wvChk(0); r=row('rosie','Math 3',30,'maybe'); writes.length=0; wvSaveTimes()");
const sd = E("rulesData").schoolDay; ok("lunch, and the short Friday", sd.lunchStart === "11:30 AM" && sd.lunchEnd === "12:15 PM" && sd.overrides.friday.end === "12:00 PM" && sd.overrides.friday.start === "9:00 AM", sd);
ok("left over goes to next week", at("config/rules/saturdayOverflow") === false); ok("who goes first", at("config/momLoop/order").join() === "theo,rosie" && at("config/momLoop/startMode") === "first"); ok("she checks Rosie's work: the child and each class", at("curriculum/momVerifyKid/rosie") === true && at("curriculum/momVerifyKid/theo") === undefined && E("wvExtra(r).momVerify") === true);
ok("nothing is written at the top of a store", J("W()").every(w => !/^(config|config\/rules|curriculum|config\/momLoop|config\/helpers)$/.test(w[0])));

console.log("7. does it fit?");
E("fresh(); row('rosie','Math 3',60,'required'); row('theo','Letters',60,'required')"); ok("two hours with Mom in a four hour day: no warning", E("wvMomFit()") === "" && E("wvFree('Mon','mom')") === 240); E("wvWkOn('mom'); i=wk().busy[0].i; wvBzDay(i,0); wvBzSet(i,'s','09:00'); wvBzSet(i,'e','12:00')");
ok("at work till one on Monday: she is told, with the numbers", /On Monday, lessons that need you come to 2 hr and you have 1 hr free/.test(E("wvMomFit()")), [E("wvMomFit()"), E("wvFree('Mon','mom')")]); E("wvBzSet(i,'can',true); wvBzSet(i,'teach','Dad')"); ok("not when someone else teaches then", E("wvMomFit()") === "");

console.log("8. notebooks as the main school");
E("fresh(); svyUse=()=>''; wvUse('main')"); ok("her words, word for word", E("wvUseHtml()").includes("Our notebooks give your child steady daily practice. For a full school year, add a math program and good books to read together. We\u2019ll help you fit them in.")); E("wvUse('extra')"); ok("only for that answer", !/For a full school year/.test(E("wvUseHtml()")));
E("row('rosie','Math 3',30,'maybe')"); ok("a family with classes isn't asked", E("wvUseHtml()") === "");

// 9. the first week is never one with no school day in it (found walking a pretend family on Dec 28: her first week was all Christmas break)
{ const t0 = c._todayStr, m0 = c.pwMonday; c.pwMonday = s => { const d = new Date(s + "T12:00:00"), g = (d.getDay() + 6) % 7; d.setDate(d.getDate() - g); return d.toISOString().slice(0, 10); };
  const at = d => { c._todayStr = () => d; return E("fresh(); wvFirstMonday()"); };
  ok("on Dec 28, inside Christmas break, the first week is Jan 4", at("2026-12-28") === "2027-01-04", at("2026-12-28"));
  ok("on Dec 23 too: the week of Dec 28 is all break", at("2026-12-23") === "2027-01-04", at("2026-12-23"));
  ok("a week with some school days left is still a first week (Thanksgiving)", at("2026-11-23") === "2026-11-23", at("2026-11-23"));
  ok("an ordinary Monday, and an ordinary Wednesday", at("2027-02-01") === "2027-02-01" && at("2027-02-03") === "2027-02-08");
  c.smapIsOff = d => d >= "2027-02-01" && d <= "2027-02-05" ? "Our trip" : null; ok("a break already on her calendar counts the same", at("2027-02-01") === "2027-02-08", at("2027-02-01")); delete c.smapIsOff;
  c._todayStr = t0; c.pwMonday = m0; }
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
