/*
 * 🏕 WVCOOP — days off and co-ops in the set-up (Adrienne 2026-12-27, part 4 of "Build in that order").
 *   1. days off: the big ones on, the rest one tap away   2. the dates fill themselves in, days off left out
 *   3. one date moves, or every date after it   4. not meeting, other hours, a make-up day   5. what each child still does, work sent home
 *   6. where she is, what to pack, what to pay   7. what stops Next   8. what is written, and nothing more
 *   run: node test_coop_setup.js      (pretend children only)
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

const tr = s => J(s);
c.calGenId = n => n.toLowerCase().replace(/[^a-z0-9]+/g, "_") + "_1"; c.COOP_COLORS = ["#7c3aed", "#0ea5e9"]; c.calendarData = {}; c.billsData = {};
E("cf=fresh; fresh=()=>{ cf(); calendarData={holidays:{},coops:{}}; billsData={}; _wv.start='2027-01-11'; _wv.s='9:00 AM'; _wv.e='2:30 PM'; }; co=()=>{ fresh(); wvWkOn('co'); if(!wvCos().length) wvCoNew(); _wv.co=0; const c=wvCo(); c.name='Thursday co-op'; wvCoSet('day','Thu'); return c; }; dl=()=>wvCoList(wvCo()).map(y=>y.d); mvd=(d,to,rest)=>{ wvCoPick(d); wvCoWhat('what','move'); wvCoWhat('to',to); wvCoWhat('rest',!!rest); wvCoDo(); };");

console.log("1. days off");
E("fresh()"); const H = tr("wvHols()"), hd = k => (H.find(h => h.k === k) || {});
ok("the next one of each, soonest first", H.map(h => h.s).join() === H.map(h => h.s).sort().join() && H.every(h => h.e >= "2027-01-11"), H);
ok("on the right days", hd("mlk").s === "2027-01-18" && hd("pres").s === "2027-02-15" && hd("friday").s === "2027-03-26" && hd("emonday").s === "2027-03-29" && hd("memorial").s === "2027-05-31" && hd("labor").s === "2027-09-06" && hd("thanks").s === "2027-11-25" && hd("thanks").e === "2027-11-26" && hd("xmas").s === "2027-12-24", H);
ok("one that falls on a weekend is not offered (July 4, 2027 is a Sunday)", !hd("july4").k);
ok("the big ones are on, the rest are off", tr("wvOffs().map(h=>h.k)").join() === "memorial,labor,thanks,xmas", tr("wvOffs().map(h=>h.k)"));
E("wvOffTap('friday'); wvOffTap('labor')"); ok("one tap turns one on, or off", tr("wvOffs().map(h=>h.k)").join() === "friday,memorial,thanks,xmas");
E("wvOffAdd(); wvOffOwn(0,'n','Spring break'); wvOffOwn(0,'s','2027-04-05'); wvOffOwn(0,'e','2027-04-09')"); ok("her own days off join them", tr("wvOffs().map(h=>h.n)").indexOf("Spring break") >= 0);
E("fresh(); calendarData.holidays={a:{name:'Memorial',start:'2027-05-31',end:'2027-05-31'}}"); ok("a day already on her calendar is not asked about again", !tr("wvHols()").some(h => h.k === "memorial"));

console.log("2. the dates");
E("co()"); ok("every week, on the day she picked, from the first to the last", tr("dl()").slice(0, 3).join() === "2027-01-14,2027-01-21,2027-01-28" && tr("dl()").slice(-1)[0] <= "2027-05-15");
E("wvCoSet('ev',2)"); ok("every other week", tr("dl()").slice(0, 3).join() === "2027-01-14,2027-01-28,2027-02-11", tr("dl()"));
E("wvOffAdd(); wvOffOwn(0,'n','Spring break'); wvOffOwn(0,'s','2027-04-05'); wvOffOwn(0,'e','2027-04-09')"); ok("a day off is left out, and the page says which", tr("dl()").indexOf("2027-04-08") < 0 && tr("wvCo().auto")["2027-04-08"] === "Spring break" && /Spring break/.test(E("body('co2')")));
E("wvCoSet('ev',0)"); ok("certain dates starts empty, and asks for one", tr("dl()").length === 0 && E("wvCoBad(wvCo()).m") === "Add at least one date."); E("wvCoDate('2027-02-02'); wvCoDate('2027-01-20'); wvCoDate('nonsense')"); ok("added in order", tr("dl()").join() === "2027-01-20,2027-02-02");

console.log("3. moving");
E("co(); wvCoSet('ev',2); n0=dl().length; mvd('2027-04-08','2027-04-15',false)"); ok("only that date moves", E("dl().length===n0") && tr("dl()").indexOf("2027-04-15") >= 0 && tr("dl()").indexOf("2027-04-22") >= 0 && tr("dl()").indexOf("2027-04-08") < 0, tr("dl()"));
E("co(); wvCoSet('ev',2); mvd('2027-04-08','2027-04-15',true)"); ok("every date after it too: the every other week keeps its rhythm", tr("dl()").filter(d => d > "2027-04").join() === "2027-04-15,2027-04-29,2027-05-13", tr("dl()"));
E("co(); wvOffAdd(); wvOffOwn(0,'n','Spring break'); wvOffOwn(0,'s','2027-04-05'); wvOffOwn(0,'e','2027-04-09'); wvCoSet('ev',2); mvd('2027-03-25','2027-04-01',true)");
ok("a date a day off had taken comes back once it moves clear of it", tr("dl()").filter(d => d > "2027-03-20").join() === "2027-04-01,2027-04-15,2027-04-29,2027-05-13", tr("dl()"));
E("co(); wvOffAdd(); wvOffOwn(0,'n','Spring break'); wvOffOwn(0,'s','2027-04-12'); wvOffOwn(0,'e','2027-04-16'); wvCoSet('ev',2); mvd('2027-03-25','2027-04-01',true)");
ok("and one that lands on a day off is left out, and said so", tr("dl()").indexOf("2027-04-15") < 0 && tr("wvCo().skip")["2027-04-15"] === "Spring break" && tr("dl()").indexOf("2027-04-29") >= 0, tr("dl()"));
E("co(); mvd('2027-01-21','2027-01-28',false)"); ok("onto a day it already meets: stopped, in plain words", E("_wv.msg") === "Co-op already meets that day." && tr("dl()").indexOf("2027-01-21") >= 0);

console.log("4. not meeting, other hours, make-up");
E("co(); wvCoPick('2027-01-21'); wvCoWhat('what','off'); wvCoDo()"); ok("not meeting", tr("dl()").indexOf("2027-01-21") < 0 && /Not meeting/.test(E("body('co2')"))); E("wvCoBack('2027-01-21')"); ok("put back, in its place", tr("dl()")[1] === "2027-01-21");
E("wvCoPick('2027-01-28'); wvCoWhat('what','hours'); wvCoWhat('s','10:00'); wvCoWhat('e','09:00'); wvCoDo()"); ok("an end before the start is stopped", E("_wv.msg") === "The end needs to be after the start."); E("wvCoWhat('e','11:30'); wvCoDo(); wvCoDate('2027-02-02')");
let r = tr("wvCoRec(wvCo(),0)"); ok("other hours for that day only; a make-up day joins the dates", JSON.stringify(r.at) === JSON.stringify({ "2027-01-28": { start: "10:00 AM", end: "11:30 AM" } }) && r.dates.indexOf("2027-02-02") >= 0 && r.start === "9:00 AM", r);

console.log("5. school at home that day");
E("co(); m1=row('rosie','Math 3',30,'required'); p1=row('rosie','Piano',15,'none'); q1=row('theo','Letters',15,'required')"); ok("a morning co-op starts at what they can do alone", E("wvCoHome(wvCo())") === "alone" && tr("wvCoRec(wvCo(),0)").noMomBase === true && tr("wvCoRec(wvCo(),0)").mode === "timed");
E("wvCoSet('home','none')"); ok("none is a whole day out", tr("wvCoRec(wvCo(),0)").mode === "fullDay"); E("wvCoSet('home','full')"); ok("a full day", tr("wvCoRec(wvCo(),0)").noMomBase === false && tr("wvCoRec(wvCo(),0)").mode === "timed");
E("wvCoSet('home','light'); wvCoKeep('rosie',p1.i)"); ok("only a few: what she kept stays, the rest skip that day", !E("wvCoSkips(p1)") && E("wvCoSkips(m1)") && E("wvCoSkips(q1)") && tr("wvExtra(m1)").coopDay === "skip" && !tr("wvExtra(p1)").coopDay);
E("wvCoKid(1)"); ok("a child who doesn't go is never skipped", !E("wvCoSkips(q1)"));
E("co(); wvCoWork(0); wvCoType('cls','Biology','rosie'); wvCoRows(); wvCoRows()"); const wr = tr("_wv.kids.rosie.rows"); ok("work sent home: her own class, once, on the other days", wr.length === 1 && wr[0].name === "Biology work" && wr[0].days.join() === "Mon,Tue,Wed,Fri", wr);

console.log("6. where she is, what to pack, what to pay");
E("co(); wvCoSet('role','teach'); wvCoType('prep','Get art ready'); wvCoType('cls','Biology','rosie'); wvCoType('cls','Art, Nature study','theo'); wvCoPack('Lunch'); wvCoPack('Their own snack'); wvCoSet('diff',1); wvCoType('ownp','Calculator','rosie')"); r = tr("wvCoRec(wvCo(),0)");
ok("teaching, classes, and one child's extra", r.role === "teach" && r.classes.theo === "Art, Nature study" && r.bring.all === "Lunch\nTheir own snack" && r.bring.extra.rosie === "Calculator" && r.bring.extra.mom === "Get art ready", r);
ok("the classes are the choices for a class's dues", tr("wvCoCls(wvCo()).map(x=>x.n)").join() === "Biology,Art,Nature study");
E("wvCoPay('yes'); b1=wvCo().bills[0]; wvBlSet(b1.i,'amt','$85.00'); wvBlSet(b1.i,'ev','twice'); wvBlSet(b1.i,'paid',true); wvBlAdd(); b2=wvCo().bills[1]; wvBlSet(b2.i,'c','0'); wvBlSet(b2.i,'amt','20'); wvBlSet(b2.i,'due','2027-01-31'); wvBlSet(b2.i,'ev','month'); wvBlAdd(); b3=wvCo().bills[2]; wvBlSet(b3.i,'w','fee'); wvBlSet(b3.i,'n','Building fee'); wvBlSet(b3.i,'amt','10')");
ok("co-op dues, a class and a fee each have their own line", E("wvBlName(wvCo(),b1)") === "Co-op dues" && E("wvBlName(wvCo(),b2)").indexOf("Biology class") === 0 && E("wvBlName(wvCo(),b3)") === "Building fee");
ok("every month from the 31st stays inside each month, and ends with the co-op", tr("wvBlDates(wvCo(),b2)").join() === "2027-01-31,2027-02-28,2027-03-31,2027-04-30", tr("wvBlDates(wvCo(),b2)"));

console.log("7. what stops Next");
E("co(); wvCo().name=''"); ok("a name", E("wvCoBad(wvCo()).m") === "What is it called?"); E("co(); wvCoSet('day','')"); ok("a day", E("wvCoBad(wvCo()).m") === "Which day is it?"); E("co(); wvCoSet('e','08:00')"); ok("home before leaving", E("wvCoBad(wvCo()).m") === "You need to be home after you leave.");
E("co(); wvCoPay('yes')"); ok("an amount", E("wvCoBad(wvCo()).m") === "How much is it?"); E("wvCoPay('')"); ok("nothing to pay: nothing asked", E("wvCoBad(wvCo())") === null);

console.log("8. what is written");
E("fresh(); wvSaveCal()"); ok("no co-op: only her days off, as school days off", J("W()").length === 4 && J("W()").every(x => /^calendar\/holidays\//.test(x[0]) && x[1].pause === "school"), J("W()"));
E("fresh(); wvHols().forEach(h=>{ if(wvOffOn(h.k)) wvOffTap(h.k); }); writes.length=0; wvSaveCal()"); ok("none picked: nothing at all", J("W()").length === 0);
E("co(); wvCoPay('yes'); b1=wvCo().bills[0]; wvBlSet(b1.i,'amt','85'); wvBlSet(b1.i,'ev','twice'); wvBlSet(b1.i,'paid',true); writes.length=0; wvSaveCal()"); const ws = J("W()"), cw = ws.filter(x => /^calendar\/coops\/[^/]+$/.test(x[0])), bw = ws.filter(x => /^bills\/[^/]+$/.test(x[0]));
ok("one co-op, one bill with its dates, the first one paid", cw.length === 1 && bw.length === 1 && bw[0][1].amt === "$85" && bw[0][1].dates.length === 2 && bw[0][1].paid[bw[0][1].dates[0]] === true && bw[0][1].coop === cw[0][0].split("/")[2], bw);
ok("one leaf at a time, nowhere else", ws.length === 6 && ws.every(x => /^(calendar\/(holidays|coops)|bills)\/[^/]+$/.test(x[0])), ws.map(x => x[0]));
ok("a co-op she only named keeps to what she answered", !cw[0][1].role && !cw[0][1].bring && !cw[0][1].classes && !cw[0][1].at && !cw[0][1].moved, cw[0][1]);

console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
