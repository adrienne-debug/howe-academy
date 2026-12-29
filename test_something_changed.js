/*
 * 🔁 WVCHG — "Something changed?" in the set-up (Adrienne 2026-12-27, part 6 of "Build in that order").
 * Boots the WHOLE app in the repo's sandbox (fake page, in-memory pretend database, no network) as a made-up family with a week of school
 * and chores already going, and checks what each answer writes and what it leaves alone.
 *   1. someone's sick   2. Mom, or everyone   3. a break   4. back, gently   5. a new book   6. set aside, bring back
 *   7. joined or left   8. hours   9. new year and summer   10. nothing until the last tap, and parts switched off
 *   run: node test_something_changed.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const rd = f => fs.readFileSync(path.join(__dirname, f), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const kid = (id, name, grade, color) => ({ id, name, color, badge: "#eeeeee", schoolAge: grade !== "PreK", grade });
const FAM = { familyId: "maple", familyName: "Maple Family", windowText: "School day", firebase: { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" }, roster: [kid("wren", "Wren", "5", "#1e3a5f"), kid("oli", "Oli", "3", "#c45e1a"), kid("pip", "Pip", "K", "#15803d")] };
const SUN = new Date(2027, 0, 10, 10, 0, 0).getTime(), TUE = new Date(2027, 0, 12, 8, 30, 0).getTime();
async function boot(tree, at) {
  const clock = S.makeClock(at); clock.boot = clock.now; const sched = S.makeScheduler(clock), db = S.makeDb(tree || {}, clock, sched);
  const A = S.bootDevice({ name: "home", dev: "dev_a", db, clock, sched, family: FAM, indexPath: path.join(__dirname, "index.html") });
  await sched.run(clock.now + 3000); A.momOn();
  ["house.js", "setup.js"].forEach(f => vm.runInContext(rd(f), A.ctx, { filename: f })); try { A.run("rlHistReady()"); } catch (e) {} await sched.run(clock.now + 3000);
  const E = s => A.run(s), J = s => JSON.parse(E("JSON.stringify((" + s + ")===undefined?null:(" + s + "))"));
  E("_wv=wvNew(); wvDraw=function(){}; const _gid=document.getElementById; document.getElementById=function(i){ return /^ce-add-/.test(i)?null:_gid.call(document,i); };");   // the sandbox makes any element it is asked for; the Add form isn't open here
  const flush = async ms => sched.run(clock.now + (ms || 9000));
  return { ctx: A.ctx, E, J, db, flush, get: p => db.get(p), body: v => E("WV_VIEW." + v + "().body"), all: () => JSON.parse(JSON.stringify(db.get("") || {})),
    open: s => E("wvcOpen('" + s + "')"), go: async f => { const r = E(f); await flush(12000); return { r, d: J("(_wv.ch&&_wv.ch.done)||null"), msg: J("_wv.msg||''"), scr: E("_wv.scr") }; } };
}
// Monday's set-up, kept as the starting point for every case
async function ready() {
  const B = await boot({}, SUN);
  B.E(`(function(){ const mk=(s,name,tot,min,mom)=>({i:_wv.n++,s:s,name:name,tot:tot?String(tot):"",at:"",days:null,min:min,mom:mom,kind:"",time:""});
   _wv.part="curriculum"; _wv.kids.wren.rows=[mk("math","Math 5",20,40,"maybe"),mk("reading","Reading",0,30,"none"),mk("science","Science",30,30,"none")];
   _wv.kids.oli.rows=[mk("math","Math 3",60,40,"required"),mk("spelling","Spelling",40,20,"required")]; _wv.kids.pip.rows=[mk("reading","Learn to read",80,20,"required")]; _wv.start="2027-01-11"; _wv.s="9:00 AM"; _wv.e="2:30 PM"; wvSaveNow(); })()`);
  await B.flush(9000); B.E("_wv=wvNew(); wvDraw=function(){}; _wv.part='chores'; wvCh().pets={dog:1}; _wv.chRows=null; WV_SAVERS.chores(__s={lines:[],bad:[]})"); await B.flush(20000);
  return B.all();
}
const day = (B, k) => B.J("(weekData.tasks||[]).filter(t=>t.who==='" + k + "'&&t.subjectKey).map(t=>t.day.slice(0,3)+' '+t.subjectKey+' '+(String(t.title).split('— ')[1]||''))");
const vac = B => Object.values(B.get("calendar/vacations") || {});

(async () => {
  const T0 = await ready(), start = async at => { const B = await boot(JSON.parse(JSON.stringify(T0)), at || TUE); await B.flush(20000); return B; };
  let B = await start(), r, D;
  ok("the pretend family has a week of school and chores", day(B, "oli").some(x => /^tue math_3 Lesson 1/.test(x)) && Object.keys(B.get("household/jobs") || {}).length > 10, day(B, "oli"));

  console.log("1. someone's sick");
  B.open("sick"); ok("one question until she taps a name", /Who is it/.test(B.body("sick")) && !/How long/.test(B.body("sick")));
  r = await B.go("wvcSickSave()"); ok("nobody tapped: nothing written, and it says so", r.r === false && /Tap who/.test(r.msg) && !B.get("calendar/kidOverrides"));
  B.E("wvcSickTap('oli'); wvcSet('long','day'); wvcSet('to','2027-01-13')"); r = await B.go("wvcSickSave()");
  ok("Tuesday and Wednesday off for that child only", JSON.stringify(Object.keys(B.get("calendar/kidOverrides/oli"))) === '["2027-01-12","2027-01-13"]' && !B.get("calendar/kidOverrides/wren") && !B.get("calendar/vacations"), B.get("calendar"));
  ok("their first lesson moves to Thursday; a sister's stays on Tuesday", day(B, "oli").some(x => /^thu math_3 Lesson 1/.test(x)) && day(B, "wren").some(x => /^tue math_5 Lesson 1/.test(x)), day(B, "oli"));
  B.open(""); ok("the list says who is home sick, with Feeling better", /Oli is home sick/.test(B.body("chg")) && /Feeling better/.test(B.body("chg"))); r = await B.go("wvcBetter(1)"); ok("feeling better: back today, and the days ahead are school again", !B.get("calendar/kidOverrides/oli") && /Oli is back/.test(r.d.t));
  B = await start(new Date(2027, 0, 14, 8, 30).getTime()); B.open("sick"); B.E("wvcSickTap('oli'); wvcSet('from','2027-01-12'); wvcSet('long','say')"); r = await B.go("wvcSickSave()"); D = Object.keys(B.get("calendar/kidOverrides/oli"));
  ok("since Tuesday, until she says: the days gone by are marked too, no Sundays, two weeks at most", D[0] === "2027-01-12" && D[D.length - 1] === "2027-01-28" && D.indexOf("2027-01-17") < 0, D); B.open(""); await B.go("wvcBetter(1)"); ok("…better: the days gone by stay excused", JSON.stringify(Object.keys(B.get("calendar/kidOverrides/oli"))) === '["2027-01-12","2027-01-13"]', B.get("calendar/kidOverrides/oli"));

  console.log("2. Mom, or everyone");
  B = await start(); B.open("sick"); B.E("wvcSickTap('mom')"); ok("asked what school should look like", /They do what they can without me/.test(B.body("sick"))); B.E("wvcSet('mom','go')"); r = await B.go("wvcSickSave()"); D = Object.values(B.get("calendar/events") || {});
  ok("they go on: her day is held, the children keep working, nothing is off", D.length === 1 && D[0].who === "mom" && D[0].kids === "go" && D[0].hold === true && !B.get("calendar/vacations") && B.J("momAwayWins('2027-01-12')").length === 1 && B.J("evHoldFor('wren','2027-01-12')").length === 0, D);
  ok("a lesson that needs her is not dealt inside her sick day", !B.J("(weekData.tasks||[]).filter(t=>t.day==='tuesday'&&t.mom==='required'&&!t.momPartDone).length") || B.J("momAwayNow()") !== null);
  B = await start(); B.open("sick"); B.E("wvcSickTap('mom')"); r = await B.go("wvcSickSave()"); D = vac(B)[0]; ok("no school: one day off for everyone, only getting ready and pets on the lists", D && D.start === "2027-01-12" && D.end === "2027-01-12" && D.pause === "school" && D.lists === "short" && !D.open, D);
  const J = B.get("household/jobs"), hol = Object.keys(J).filter(k => J[k].hol === true); ok("…the pets' and getting ready rows are the ones that stay", hol.length > 0 && hol.every(k => /^wt_care_/.test(k) || J[k].area === "animals" || J[k].animal || /feed|brush/i.test(J[k].label)) && hol.some(k => J[k].area === "animals" || J[k].animal), hol.map(k => J[k].label));
  B = await start(); B.open("sick"); B.E("wvKids().forEach(wvcSickTap)"); B.E("wvcSet('stop','all')"); await B.go("wvcSickSave()"); ok("every child sick: one break, not three marks", vac(B).length === 1 && vac(B)[0].pause === "all" && !B.get("calendar/kidOverrides"));

  console.log("3. we need a break");
  B = await start(); B.open("brk"); ok("she isn't asked for an end", /I don\u2019t know yet/.test(B.body("brk")) && !/type="date"/.test(B.body("brk"))); r = await B.go("wvcBrkSave()"); D = vac(B)[0];
  ok("an open break from today, four weeks held", D.start === "2027-01-12" && D.end === "2027-02-08" && D.open === true && D.stars === "earn", D);
  ok("Mom's Day says so, with We're back and no other question yet", /We\u2019re back/.test(B.E("wvChgHtml()")) && !/Not yet/.test(B.E("wvChgHtml()"))); ok("no school card is asked for today", B.J("schoolOffToday()") === true);
  B = await boot(JSON.parse(JSON.stringify(B.all())), new Date(2027, 1, 3, 8, 30).getTime()); ok("in its last week it asks; Not yet gives three more", /Not yet/.test(B.E("wvChgHtml()"))); B.E("wvcStay()"); await B.flush(); ok("…held through February 24", vac(B)[0].end === "2027-02-24" && vac(B)[0].open === true);
  B = await start(); B.open("brk"); B.E("wvcSet('at','2027-01-18'); wvcSet('long','day'); wvcSet('to','2027-01-22'); wvcSet('stop','school')"); await B.go("wvcBrkSave()"); D = vac(B)[0]; ok("a week off with an end date: chores go on", D.start === "2027-01-18" && D.end === "2027-01-22" && !D.open && !D.lists && D.pause === "school"); ok("…and no We're back card before it starts", B.E("wvChgHtml()") === "" && /Something changed\?/.test(B.E("wvTopHtml()")));
  console.log("3a. the button at the top of Home Base (CHGTOP)");
  { const T = "mwBanner('Today at a glance')", n = h => (h.match(/id="wv-top"/g) || []).length; B = await start();
    ok("in the banner, once, and it opens the questions", n(B.E(T)) === 1 && /wvOpen\('change'\)/.test(B.E(T)) && B.E("wvChgHtml()") === "");
    ok("take it out and the banner is as it was, so nothing below moves", B.E(T).replace(B.E("wvTopHtml()"), "") === B.E("wvBan0('Today at a glance')"));
    ok("no other Mom's Day page has it", n(B.E("mwBanner('This week')")) === 0 && n(B.E("mwBanner()")) === 0);
    B.E("wvBreakOn=(f=>()=>({name:'A break',open:true}))()"); ok("while a break is on it says We're back, and the card below stays", /wvOpen\('back'\)/.test(B.E(T)) && /We\u2019re back/.test(B.E(T)) && /id="wv-chg"/.test(B.E("(function(){ wvBreakOn=function(){ return {name:'A break',open:true,start:_todayStr(),end:_todayStr()}; }; return wvChgHtml(); })()")));
    B.E("wvBreakOn=function(){ return {name:'Sick days',open:true,start:_todayStr(),end:_todayStr()}; }"); ok("after a sick day it says Feeling better, the same words as the card", /Feeling better/.test(B.E(T)) && /Feeling better/.test(B.E("wvChgHtml()")));
    B.E("wvBreakOn=function(){ return null; }; wvAnyOn=function(){ return false; }"); ok("a family with nothing going yet sees Set up there", />Set up</.test(B.E(T)) && /onclick="wvOpen\(\)"/.test(B.E(T)));
    B.E("momHere=function(){ return false; }"); ok("only for Mom", n(B.E(T)) === 0); }

  console.log("3b. everything stops, medicine stays (ONLYMED)");
  const rows=(B,k,iso)=>B.J("(function(){ const dn=DAYS_ALL[(new Date('"+iso+"T12:00:00').getDay()+6)%7], o=[]; SL_SLOTS.forEach(function(s){ (rtStepsFor(s,'"+k+"',false,dn)||[]).forEach(function(st){ if(st&&st.label&&!st.hdHidden&&stepWindowOk(st,dn)&&cadDueOn(st.cad||'daily',dn)) o.push(st.label); }); }); return o; })()");
  ok("the choice says so", /Everything/.test(B.body("brk")) && /Medicine reminders stay on\./.test(B.body("brk")));
  B = await start(); B.open("brk"); B.E("wvcSet('stop','all')"); r = await B.go("wvcBrkSave()"); D = vac(B)[0]; ok("no medicine on anyone's list: the app's own day off, as before", D.pause === "all" && !D.lists && !D.only && r.d.lines.some(x => /Nothing is on anyone\u2019s list\. Medicine reminders stay on\./.test(x)), [D, r.d]);
  const J1 = JSON.parse(JSON.stringify(T0)), id1 = Object.keys(J1.household.jobs).filter(k => J1.household.jobs[k].who === "oli" && J1.household.jobs[k].status !== "retired")[0]; J1.household.jobs.x_med = Object.assign({}, J1.household.jobs[id1], { label: "Take your vitamin", cad: "daily", who: "oli", slot: "morning" }); delete J1.household.jobs.x_med.area; delete J1.household.jobs.x_med.animal;
  const med = async () => { const B = await boot(JSON.parse(JSON.stringify(J1)), TUE); await B.flush(20000); return B; };
  B = await med(); const before = rows(B, "oli", "2027-01-12"); B.open("brk"); B.E("wvcSet('stop','all')"); r = await B.go("wvcBrkSave()"); D = vac(B)[0]; const after = rows(B, "oli", "2027-01-12");
  ok("a medicine on Oli's list: everything stops but that row", D.only === "med" && D.lists === "short" && D.laundry === "off" && before.length > 1 && JSON.stringify(after) === '["Take your vitamin"]' && rows(B, "wren", "2027-01-12").length === 0, [D, before, after]);
  ok("…and the last page says it", r.d.lines.some(x => /Only medicine is on anyone\u2019s list\. Medicine reminders stay on\./.test(x)), r.d); ok("…no row was put on her holiday list for it, and she is not asked to pick one", !Object.values(B.get("household/jobs")).some(j => j.hol === true) && B.E("holCardHTML()") === "");
  ok("…the day after the break is an ordinary day", B.J("omOn('2027-02-09')") === false && B.J("holRowOff({label:'Dishes'},'2027-02-09')") === false);
  B.E("calendarData.holidays={h:{name:'H',start:'2027-01-12',pause:'school',lists:'short'}}"); ok("another break with a longer short list that day: the longer list wins", B.J("omOn('2027-01-12')") === false);
  B = await med(); B.open("sick"); B.E("wvKids().forEach(wvcSickTap); wvcSet('stop','all')"); r = await B.go("wvcSickSave()"); ok("every child sick, everything stops: the medicine row stays", vac(B)[0].only === "med" && rows(B, "oli", "2027-01-12").join() === "Take your vitamin" && r.d.lines.some(x => /Medicine reminders stay on/.test(x)), [vac(B)[0], r.d]);
  B = await med(); B.open("sick"); B.E("wvcSickTap('oli')"); await B.go("wvcSickSave()"); ok("one child sick: the medicine row stays on that child's list, with the rest", rows(B, "oli", "2027-01-12").indexOf("Take your vitamin") >= 0, rows(B, "oli", "2027-01-12"));
  B = await med(); B.open("sick"); B.E("wvcSickTap('mom')"); await B.go("wvcSickSave()"); ok("Mom sick, most chores stop: the medicine row stays", rows(B, "oli", "2027-01-12").indexOf("Take your vitamin") >= 0, rows(B, "oli", "2027-01-12"));
  ok("what counts as medicine is the row's own words", B.J("['Take your medicine','Vitamins','Inhaler after breakfast','Meds'].every(l=>omRow({label:l}))&&!['Feed the dog','Medical forms','Dishes','Pillows on the beds'].some(l=>omRow({label:l}))"));
  // the 💊 Medicines page's own reminders: the same with and without a day off, everywhere they show
  const REM = `(function(){ medOn=true; medData.meds={m1:{who:"oli",what:"Placeholder A",how:"times",times:["08:00"],long:"keep"}}; medData.log={}; return [medDueList().length,mrNowHTML().n,medLineHTML("oli").length>0,mrCornerHTML("oli").length>0]; })()`;
  const remind = async save => { const B = await med(); vm.runInContext(rd("meds.js"), B.ctx, { filename: "meds.js" }); if (save) await save(B); return JSON.stringify(B.J(REM)); };
  const r0 = await remind(null); ok("a dose due shows on Home Base, the child's page and Kids' Corner", r0 === "[1,1,true,true]", r0);
  ok("the same when everything stops", await remind(async B => { B.open("brk"); B.E("wvcSet('stop','all')"); await B.go("wvcBrkSave()"); }) === r0); ok("the same on that child's sick day", await remind(async B => { B.open("sick"); B.E("wvcSickTap('oli')"); await B.go("wvcSickSave()"); }) === r0);

  console.log("4. we're back");
  B = await start(); B.open("brk"); await B.go("wvcBrkSave()"); B = await boot(B.all(), new Date(2027, 0, 25, 8, 30).getTime()); B.open("back"); r = await B.go("wvcBackSave()"); D = vac(B)[0]; ok("the break ends the day before", D.end === "2027-01-24" && !D.open && D.start === "2027-01-12", D);
  D = B.get("config/rules/schoolDay/byDate"); ok("a gentle start: five half days, five longer ones, then her own hours", Object.keys(D).length === 10 && D["2027-01-25"].end === "11:45 AM" && D["2027-01-29"].end === "11:45 AM" && D["2027-02-01"].end === "1:15 PM" && D["2027-02-05"].end === "1:15 PM" && !D["2027-02-08"] && B.get("config/rules/schoolDay/defaultEnd") === "2:30 PM", D);
  ok("the planner reads it", B.E("dtE('monday','2:30 PM','2027-01-25')") === "11:45 AM" && B.E("dtE('monday','2:30 PM','2027-02-08')") === "2:30 PM");
  B = await start(); B.open("brk"); await B.go("wvcBrkSave()"); B.open("back"); B.E("wvcSet('ease',false)"); await B.go("wvcBackSave()"); ok("a break she takes back the same day leaves nothing behind", !B.get("calendar/vacations") && !B.get("config/rules/schoolDay/byDate"));
  B = await boot(T0, new Date(2027, 0, 25, 8, 30).getTime()); B.open("back"); ok("they stopped and never marked it: she's asked when", /When did you stop/.test(B.body("back"))); B.E("wvcSet('st','2027-01-13')"); await B.go("wvcBackSave()"); D = vac(B)[0]; ok("…those days are marked off", D.start === "2027-01-13" && D.end === "2027-01-24" && D.pause === "all", D);

  console.log("5. a new book");
  const T5 = JSON.parse(JSON.stringify(T0)); Object.assign(T5.curriculum.subjects.oli.math_3, { momVerify: true, coopDay: "skip", priority: "high", momPartMins: 10, momPartStart: true }); T5.curriculum.subjects.oli.spelling.stickyWith = "math_3"; T5.curriculum.done = Object.assign({}, T5.curriculum.done, { oli: { math_3: { "Lesson 1": "2027-01-11", "Lesson 2": "2027-01-12" } } });
  T5.config.helpers = { h1: { name: "Helper", help: { oli: { math_3: true } } } }; T5.config.rules.workflow = { oli: { normal: [{ name: "First", subjects: ["math_3", "spelling"] }] } };
  B = await boot(T5, TUE); B.open("nb"); B.E("wvcKid(1)"); ok("each class with where it is", /Math 3/.test(B.body("nb")) && /left, now on Lesson/.test(B.body("nb")), B.body("nb").replace(/<[^>]+>/g, " ")); B.E("wvcNew(wvcBooks('oli').findIndex(b=>b.sk==='math_3'))"); r = await B.go("wvcNbNext()"); ok("it needs a name", /name first/.test(r.msg));
  B.E("_wv.nb.name='Math 4'; wvcNbNext(); wvBkType('n','90')"); ok("part 1's own page, with nothing that belongs to set-up", B.E("_wv.scr") === "c2" && !/Just put it on the days/.test(B.body("c2"))); B.E("wvBkNext()"); ok("…the same for how long it takes", B.E("_wv.scr") === "c4" && !/uses this book too/.test(B.body("c4"))); B.E("wvClsDone()"); ok("she sees both books before it switches", B.E("_wv.scr") === "nb3" && /Math 4/.test(B.body("nb3")) && /Its check marks stay with it/.test(B.body("nb3")));
  ok("nothing is saved yet", !B.get("curriculum/subjects/oli/math_4") && !B.get("curriculum/subjects/oli/math_3/paused")); r = await B.go("wvcNbSave()"); const O = B.get("curriculum/subjects/oli/math_3"), N = B.get("curriculum/subjects/oli/math_4");
  ok("the new book: 90 lessons from the start, on the schedule", N && N.lessonSeq.length === 90 && !!N.pacing && !N.paused && day(B, "oli").some(x => /math_4 Lesson 1$/.test(x)) && !day(B, "oli").some(x => /(wed|thu|fri|sat) math_3/.test(x)), [N && N.pacing, day(B, "oli")]);
  ok("everything about the class carries over", N.minutes === 40 && N.mom === "required" && N.priority === "high" && N.momVerify === true && N.coopDay === "skip" && N.momPartStart === true && JSON.stringify(N.allowedDays) === JSON.stringify(O.allowedDays), N && Object.assign({}, N, { lessonSeq: 0, lessonIds: 0 }));
  ok("its place in the day, who helps, and the class that goes with it follow", JSON.stringify(B.get("config/rules/workflow/oli/normal/0/subjects")) === '["math_4","spelling"]' && B.get("config/helpers/h1/help/oli/math_4") === true && B.get("curriculum/subjects/oli/spelling/stickyWith") === "math_4", [B.get("config/rules/workflow"), B.get("config/helpers")]);
  ok("the old book is set aside, not deleted, with its check marks", O.paused === true && O.lessonSeq.length === 60 && JSON.stringify(B.get("curriculum/done/oli/math_3")) === '{"Lesson 1":"2027-01-11","Lesson 2":"2027-01-12"}' && !B.get("curriculum/done/oli/math_4"));
  B.open("nb"); B.E("wvcKid(1); wvcNew(wvcBooks('oli').findIndex(b=>b.sk==='spelling')); _wv.nb.name='Spelling'; wvcNbNext(); wvBkType('n','30'); wvBkNext(); wvClsDone()"); r = await B.go("wvcNbSave()"); D = B.get("curriculum/subjects/oli/spelling_2"); ok("the same name twice: the new one is Spelling 2", D && D.display === "Spelling 2" && D.lessonSeq.length === 30 && B.get("curriculum/subjects/oli/spelling/paused") === true);

  console.log("6. set aside, bring back");
  B = await start(); B.open("nb"); B.E("wvcKid(0)"); await B.go("wvcStop(wvcBooks('wren').findIndex(b=>b.sk==='science'))"); ok("off the schedule, still there", B.get("curriculum/subjects/wren/science/paused") === true && !day(B, "wren").some(x => /science/.test(x)), day(B, "wren")); B.open("nb"); ok("it waits under Set aside", /Set aside/.test(B.body("nb")) && /Bring back/.test(B.body("nb"))); await B.go("wvcBring(wvcBooks('wren').findIndex(b=>b.sk==='science'))"); ok("back where they stopped", B.get("curriculum/subjects/wren/science/paused") === false && day(B, "wren").some(x => /science Lesson 1/.test(x)), day(B, "wren"));

  console.log("7. joined or left");
  B = await start(); B.open("who"); B.E("wvcSet('j','kid'); wvC().name='Finn'"); await B.go("wvcWhoSave()"); D = B.get("settings/family"); ok("a baby: on the list, not in school, a color of their own", D.length === 4 && D[3].name === "Finn" && D[3].schoolAge === false && D.map(k => k.color).filter((c, i, L) => L.indexOf(c) === i).length === 4, D);
  B = await start(); B.open("who"); B.E("wvcSet('j','kid'); wvC().name='oli'"); r = await B.go("wvcWhoSave()"); ok("a name that is here already is not added twice", /already/.test(r.msg) && !B.get("settings/family")); B.E("wvcSet('j','gone'); wvcSet('gone',1)"); await B.go("wvcWhoSave()"); ok("a child who won't be here: hidden, their work kept", B.get("settings/family").map(k => k.id).join() === "wren,pip" && !!B.get("curriculum/subjects/oli/math_3"));

  console.log("8. our hours changed");
  B = await start(); B.open("hrs"); r = await B.go("wvcHrsSave()"); ok("nothing different: nothing written", /Nothing is different/.test(r.msg)); B.E("wvcSet('e','1:30 PM'); wvcSet('add',{label:'Work',who:['mom'],days:[],start:'9:00 AM',end:'11:00 AM'})"); r = await B.go("wvcHrsSave()"); ok("a time with no days is asked about, and nothing is half saved", /Tap the days/.test(r.msg) && B.get("config/rules/schoolDay/defaultEnd") === "2:30 PM");
  B.E("wvcHr('days','wednesday'); wvcSet('dad','eve')"); r = await B.go("wvcHrsSave()"); D = B.get("config/rules/schoolDay"); ok("the school day, her work, and Dad's days", D.defaultEnd === "1:30 PM" && D.away.a1.label === "Work" && D.away.a1.days.join() === "wednesday" && B.get("household/people/dad/school") === 20, D); B.open("hrs"); B.E("wvcHrOff('a1')"); await B.go("wvcHrsSave()"); ok("it stopped: open again", !B.get("config/rules/schoolDay/away"));

  console.log("9. new year and summer");
  B = await start(); B.open("yr"); B.E("wvcKind('year')"); ok("everyone up a grade, in words", /5th Grade to 6th/.test(B.body("yr")) && /Kindergarten to 1st/.test(B.body("yr"))); B.E("wvcStayG('oli'); wvcSet('at','2027-01-18')"); const y2 = B.body("yr2"); ok("one line for each class, all closed", (y2.match(/>Change</g) || []).length === 6 && !/New book/.test(y2), y2.replace(/<[^>]+>/g, " ").slice(0, 400));
  B.E("wvcYr(0,wvcBooks('wren').findIndex(b=>b.sk==='math_5'),'d','new')"); r = await B.go("wvcYrSave()"); ok("a new book needs a name and a number; nobody's grade moved yet", /Type a name/.test(r.msg) && !B.get("notebookSettings/wren/gradeOverride"), r); B.E("(function(){ const i=wvcBooks('wren').findIndex(b=>b.sk==='math_5'); wvcYr(0,i,'name','Math 6'); wvcYr(0,i,'tot','100'); wvcYr(0,wvcBooks('wren').findIndex(b=>b.sk==='science'),'d','done'); })()"); r = await B.go("wvcYrSave()"); D = B.get("curriculum/subjects/wren");
  ok("grades: up, and one kept", B.get("notebookSettings/wren/gradeOverride") === "6" && B.get("notebookSettings/pip/gradeOverride") === "1" && !B.get("notebookSettings/oli/gradeOverride"), B.get("notebookSettings"));
  ok("Math 6 starts on the first day, Math 5 and Science are done, Reading goes on", D.math_6 && D.math_6.lessonSeq.length === 100 && D.math_6.pacing.startDate === "2027-01-18" && D.math_5.paused === true && D.science.paused === true && !D.reading.paused, D.math_6 && D.math_6.pacing);
  B = await start(); B.open("yr"); B.E("wvcKind('summer'); wvcSet('a','2027-06-01'); wvcSet('z','2027-08-20'); wvcSet('stop','school')"); r = await B.go("wvcSumSave()"); ok("no school all summer, with an end", vac(B)[0].name === "Summer" && vac(B)[0].start === "2027-06-01" && vac(B)[0].end === "2027-08-20", vac(B)); B = await boot(B.all(), new Date(2027, 7, 9, 9).getTime()); B.open("yr"); B.E("wvcKind('year'); wvcSet('at','2027-08-16')"); await B.go("wvcYrSave()"); ok("a new year that starts before summer ends brings the end in", vac(B)[0].end === "2027-08-15", vac(B));
  B = await start(); B.open("yr"); B.E("wvcKind('summer'); wvcSet('sum','light'); wvcYr(0,wvcBooks('wren').findIndex(b=>b.sk==='reading'),'d','keep')"); await B.go("wvcYrSave()"); D = B.get("curriculum/subjects"); ok("a lighter summer: only what she kept goes on, no grade moves", !D.wren.reading.paused && D.wren.math_5.paused === true && D.oli.math_3.paused === true && D.pip.learn_to_read.paused === true && !((B.get("notebookSettings/wren") || {}).gradeOverride), Object.keys(D.pip));

  console.log("10. nothing until the last tap, and parts switched off");
  B = await start(); const a0 = JSON.stringify([B.get("calendar"), B.get("curriculum/subjects"), B.get("config/rules"), B.get("household/jobs"), B.get("settings/family")]);
  ["chg", "sick", "brk", "back", "nb", "who", "hrs", "yr"].forEach(v => { B.open(v); B.body(v); }); B.E("wvcSet('kind','year'); WV_VIEW.yr2(); wvC().who={oli:1}; WV_VIEW.sick()"); await B.flush(15000); ok("looking at every page writes nothing", JSON.stringify([B.get("calendar"), B.get("curriculum/subjects"), B.get("config/rules"), B.get("household/jobs"), B.get("settings/family")]) === a0);
  B.E("momHere=function(){ return false; }"); B.E("wvC().who={oli:1}; wvcSickSave(); wvcBrkSave(); wvcWhoSave()"); await B.flush(); ok("nobody but Mom can", JSON.stringify([B.get("calendar"), B.get("settings/family")]) === JSON.stringify([JSON.parse(a0)[0], JSON.parse(a0)[4]]));
  B = await start(); B.E("partOn=function(p){ return p==='chores'; }"); D = B.body("chg"); ok("a family with chores only: no school questions", /joined or left/.test(D) && /hours changed/.test(D) && !/sick/.test(D) && !/new book/.test(D) && !/New year/.test(D)); B.E("partOn=function(p){ return p!=='chores'; }"); B.open("brk"); ok("a family without chores: how much stops is never asked", !/How much stops/.test(B.body("brk")) && !/A pet came/.test(B.body("who")));

  console.log(pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.log("  FAIL- threw " + (e.stack || e)); process.exit(1); });
