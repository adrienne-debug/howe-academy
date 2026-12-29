/*
 * test_dad_change.js — CHGDAD: "Something changed?" on Dad's page (her "Yes, Dad's page too", 2026-12-28).
 * The WHOLE app on two pretend devices with one pretend database: Mom's, and Dad's own link. Made-up family, no network.
 *   1. the button and its lock   2. what stays Mom's   3. a sick day he marks shows on hers   4. a break, and back   5. hours   6. the doors
 *   run: node test_dad_change.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const S = require("./test_fixtures/demo_week_sandbox.js"), F = require("./test_fixtures/dad_change_out.js");
const rd = f => fs.readFileSync(path.join(__dirname, f), "utf8"), J = JSON.stringify, copy = x => JSON.parse(J(x));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + J(x).slice(0, 700) : "")); } };
const text = h => String(h).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const kid = (id, name, grade, color) => ({ id, name, color, badge: "#eeeeee", schoolAge: true, grade });
const FAM = { familyId: "maple", familyName: "Maple Family", windowText: "School day", firebase: { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" }, roster: [kid("wren", "Wren", "5", "#1e3a5f"), kid("oli", "Oli", "3", "#c45e1a")] };
const SUN = new Date(2027, 0, 10, 10, 0).getTime(), TUE = new Date(2027, 0, 12, 8, 30).getTime();
function world(tree, at) { const clock = S.makeClock(at); clock.boot = clock.now; const sched = S.makeScheduler(clock), db = S.makeDb(tree || {}, clock, sched); return { clock, sched, db, flush: ms => sched.run(clock.now + (ms || 15000)) }; }
async function device(W, name, dad) {
  const A = S.bootDevice({ name, dev: "dev_" + name, db: W.db, clock: W.clock, sched: W.sched, family: FAM, indexPath: path.join(__dirname, "index.html") });
  if (dad) A.run('HA_LS.setItem("ha_kiosk","dad"); tab="moms-plan"; mpSubView="dad"; if(momHere()) haMomOff();'); else A.momOn();
  await W.flush(3000); ["house.js", "setup.js"].forEach(f => vm.runInContext(rd(f), A.ctx, { filename: f })); try { A.run("rlHistReady()"); } catch (e) {} await W.flush(3000);
  A.run("_wv=wvNew(); wvDraw=function(){}; var __toast=[]; gwShowToast=function(t){ __toast.push(t); }; const _gid=document.getElementById; document.getElementById=function(i){ return /^ce-add-/.test(i)?null:_gid.call(document,i); };");   // the sandbox makes any element it is asked for; the Add form isn't open here
  const E = s => A.run(s), Q = s => JSON.parse(E("JSON.stringify((" + s + ")===undefined?null:(" + s + "))"));
  return { E, Q, body: v => E("WV_VIEW." + v + "().body"), open: s => E("wvcOpen('" + s + "')"), go: async f => { const r = E(f); await W.flush(); return { r, d: Q("(_wv.ch&&_wv.ch.done)||null"), msg: Q("_wv.msg||''") }; },
    day: k => Q("(weekData.tasks||[]).filter(t=>t.who==='" + k + "'&&t.subjectKey).map(t=>t.day.slice(0,3)+' '+t.subjectKey+' '+(String(t.title).split('— ')[1]||''))") };
}
async function ready() {
  const W = world({}, SUN), M = await device(W, "mom");
  M.E(`(function(){ const mk=(s,name,tot,min,mom)=>({i:_wv.n++,s:s,name:name,tot:tot?String(tot):"",at:"",days:null,min:min,mom:mom,kind:"",time:""});
   _wv.part="curriculum"; _wv.kids.wren.rows=[mk("math","Math 5",20,40,"maybe")]; _wv.kids.oli.rows=[mk("math","Math 3",60,40,"required")]; _wv.start="2027-01-11"; _wv.s="9:00 AM"; _wv.e="2:30 PM"; wvSaveNow(); })()`);
  await W.flush(9000); M.E("_wv=wvNew(); wvDraw=function(){}; _wv.part='chores'; wvCh().pets={dog:1}; _wv.chRows=null; WV_SAVERS.chores({lines:[],bad:[]})"); await W.flush(20000);
  const T = copy(W.db.get("")); T.config.rules.schoolDay.away = { a1: { who: ["mom"], days: ["friday"], start: "9:00 AM", end: "10:00 AM", label: "Private thing" }, a2: { who: ["oli"], days: ["thursday"], start: "1:00 PM", end: "2:00 PM", label: "Speech" } };
  return T;
}
const vac = W => Object.values(W.db.get("calendar/vacations") || {}), GL = "dadGlanceHTML('2027-01-12','tuesday')";

(async () => {
  const T0 = await ready(), start = async (on, at) => { const W = world(copy(T0), at || TUE), M = await device(W, "mom"), D = await device(W, "dad", true); if (on !== false) D.E("dadUnlocked=true"); await W.flush(20000); return { W, M, D }; };
  let { W, M, D } = await start(false), r, h;

  console.log("1. the button and its lock");
  ok("his link is not in Mom mode", D.E("momHere()") === false && D.E("_kioskD()") === true);
  h = D.E(GL); ok("controls off: the button is there with a lock, and a tap goes to where his code goes", /\u{1F512} Something changed\?/u.test(text(h)) && /onclick="wvDadCode\(\)"/.test(h) && !/wvOpen/.test(h), text(h).slice(0, 200));
  const w0 = W.db.log.length; D.E("wvDadCode()"); ok("…it says what to do", /code/.test(D.Q("__toast").join()));
  ok("…and nothing opens or saves", D.E("wvOpen('change')") === false && D.open("sick") === false && (D.E("_wv.scr='sick'; wvC().who={oli:1}; _wv.part='change'"), D.E("wvcSickSave()")) === false); await W.flush(); ok("…nothing was written", !W.db.get("calendar/kidOverrides") && !W.db.log.slice(w0).some(l => /^calendar|^config/.test(l.path)));
  D.E("dadUnlocked=true"); h = D.E(GL); ok("controls on: one button, beside Today at a glance, that opens the questions", (h.match(/id="wv-dad"/g) || []).length === 1 && /wvOpen\('change'\)/.test(h) && /^Today at a glance Something changed\?/.test(text(h)), text(h).slice(0, 120));
  ok("take it out and the card is as it was", (() => { const a = D.E("wvGl0('2027-01-12','tuesday')"); return text(h).replace("Something changed? ", "") === text(a); })());
  ok("Mom's own button is not on his page, and hers is as before", D.E("wvTopHtml()") === "" && /wvOpen\('change'\)/.test(M.E("wvTopHtml()")));
  const K = await device(W, "kid", true); K.E("HA_LS.removeItem('ha_kiosk'); kcKid='oli'; dadUnlocked=true"); ok("another device has no button, even with the Dad code in", K.E("wvDadTopHtml()") === "" && K.E("wvOpen('change')") === false);

  console.log("2. what stays Mom's");
  D.open(""); h = text(D.body("chg")); ok("he gets sick, a break, back and hours", /sick/.test(h) && /need a break/.test(h) && /We\u2019re back/.test(h) && /hours changed/.test(h), h);
  ok("not a new book, the family or a new year; one line says where they are", !/book is done/.test(h) && !/joined or left/.test(h) && !/New year or summer/.test(h) && /is on Mom\u2019s page/.test(h), h);
  ok("those can't be opened or saved from his link, and nor can set-up", ["nb", "who", "yr"].every(s => D.open(s) === false) && D.E("wvOpen()") === false && D.E("wvOpen('chores')") === false && ["wvcStop(0)", "wvcYrSave()", "wvcWhoSave()", "wvcNbSave()"].every(f => { D.E("_wv.scr='yr'; wvC().j='gone'; wvC().gone=0"); return D.E(f) === false; }));
  M.open(""); h = text(M.body("chg")); ok("Mom's list is all seven, in her words", /book is done/.test(h) && /joined or left/.test(h) && /New year or summer/.test(h) && /Yours, Dad\u2019s or a child\u2019s/.test(h) && !/Mom\u2019s page/.test(h));

  console.log("3. a sick day he marks shows on hers");
  D.open("sick"); ok("he picks Mom, not Me", />Mom</.test(D.body("sick")) && !/>Me</.test(D.body("sick"))); ok("she still picks Me", (M.open("sick"), />Me</.test(M.body("sick"))));
  D.E("wvcSickTap('oli'); wvcSet('long','day'); wvcSet('to','2027-01-13')"); r = await D.go("wvcSickSave()");
  ok("saved the way hers is", J(W.db.get("calendar/kidOverrides")) === J({ oli: { "2027-01-12": { note: "Sick", school: false }, "2027-01-13": { note: "Sick", school: false } } }) || (W.db.get("calendar/kidOverrides/oli/2027-01-12/note") === "Sick" && Object.keys(W.db.get("calendar/kidOverrides/oli")).length === 2), W.db.get("calendar/kidOverrides"));
  M.open(""); ok("her page says who is home sick, with Feeling better", /Oli is home sick/.test(M.body("chg")) && /Feeling better/.test(M.body("chg")));
  ok("the plan is fixed on both: Oli's first lesson is Thursday, Wren's stays today", [M, D].every(X => X.day("oli").some(x => /^thu math_3 Lesson 1/.test(x)) && X.day("wren").some(x => /^tue math_5 Lesson 1/.test(x))), [M.day("oli"), D.day("oli")]);
  await M.go("wvcBetter(1)"); D.open(""); ok("she says better: gone from his page too", !/home sick/.test(D.body("chg")) && !W.db.get("calendar/kidOverrides/oli"));
  // the same answer from each of them, from the same start, writes the same thing
  const same = []; for (const who of ["M", "D"]) { const X = await start(), me = X[who]; me.open("sick"); me.E("wvcSickTap('mom')"); r = await me.go("wvcSickSave()"); const v = vac(X.W)[0]; same.push(J([v.name, v.start, v.end, v.pause, v.lists, Object.keys(X.W.db.get("household/jobs")).filter(i => X.W.db.get("household/jobs/" + i + "/hol")).sort()])); }
  ok("Mom is sick: the same record from his page as from hers", same[0] === same[1], same);
  ({ W, M, D } = await start()); D.open("sick"); D.E("wvcSickTap('mom')"); h = text(D.body("sick")); ok("his words: without Mom", /without Mom/.test(h) && /needs Mom waits/.test(h) && !/without me/.test(h)); D.E("wvcSet('mom','go')"); r = await D.go("wvcSickSave()"); ok("they go on without her: her day is held on her device too", /Mom can rest/.test(r.d.t) && M.Q("momAwayWins('2027-01-12')").length === 1, r.d);

  console.log("4. a break, and back");
  ({ W, M, D } = await start()); D.open("brk"); ok("both pages will say We're back", /Your page and Mom\u2019s will have/.test(text(D.body("brk")))); await D.go("wvcBrkSave()");
  ok("an open break", vac(W).length === 1 && vac(W)[0].open === true); h = D.E(GL); ok("his page: We're back on the button and the card under the date", /wvOpen\('back'\)/.test(h) && /We\u2019re back/.test(text(h)) && (h.match(/id="wv-chg"/g) || []).length === 1, text(h).slice(0, 200));
  ok("her page has the same card", /id="wv-chg"/.test(M.E("wvChgHtml()")) && /wvOpen\('back'\)/.test(M.E("wvTopHtml()"))); D.E("dadUnlocked=false"); h = D.E(GL); ok("controls off: the lock, and no card to tap", /\u{1F512} We\u2019re back/u.test(text(h)) && !/wv-chg/.test(h)); D.E("dadUnlocked=true");
  D.open("back"); r = await D.go("wvcBackSave()"); ok("back from his page: the break is gone and the gentle start is saved", !vac(W).length && Object.keys(W.db.get("config/rules/schoolDay/byDate") || {}).length === 10 && M.Q("Object.keys(rulesData.schoolDay.byDate).length") === 10, [vac(W), r]);
  ok("the fresh start for chores is not offered to him", !/fresh start/.test(J(r.d)));

  console.log("5. hours");
  ({ W, M, D } = await start()); D.open("hrs"); h = text(D.body("hrs")); ok("a child's times, never Mom's own", /Speech/.test(h) && !/Private thing/.test(h) && /Mom\u2019s own times are on her page/.test(h), h); M.open("hrs"); ok("she sees both", /Private thing/.test(M.body("hrs")) && /Speech/.test(M.body("hrs")));
  D.E("wvcHrOff('a1')"); r = await D.go("wvcHrsSave()"); ok("hers can't be stopped from his page", !!W.db.get("config/rules/schoolDay/away/a1") && /Nothing is different/.test(r.msg));
  D.open("hrs"); D.E("wvcHrOff('a2'); wvcSet('e','1:30 PM'); wvcSet('add',{label:'Soccer',who:['wren'],days:['wednesday'],start:'1:00 PM',end:'2:00 PM'})"); r = await D.go("wvcHrsSave()"); const sd = W.db.get("config/rules/schoolDay");
  ok("the school day, one stopped, one added; hers untouched", sd.defaultEnd === "1:30 PM" && !Object.values(sd.away).some(a => a.label === "Speech") && Object.values(sd.away).some(a => a.label === "Soccer") && sd.away.a1.label === "Private thing" && M.Q("rulesData.schoolDay.defaultEnd") === "1:30 PM", [sd, r]);

  console.log("6. the doors");
  const n = W.db.log.length; ok("outside one of his answers the two doors stay shut to him", D.E("stWrite({'config/rules/schoolDay/byDate/2027-01-20':{end:'1:00 PM'}})") === false && D.E("momAwaySet('a9',{who:['oli'],days:['monday'],start:'9:00 AM',end:'10:00 AM'})") === false && W.db.log.length === n);
  ok("an answer that throws shuts them again", (() => { try { D.E("wvDadSave(function(){ throw new Error('x'); })"); } catch (e) {} return D.E("wvDadIn()") === false; })());
  const src = rd("index.html"), was = F.out(src); ok("the fixture takes the two doors out, once", was !== src && !/CHGDAD/.test(require("./test_fixtures/one_setup_out.js").out(was)) && F.out(was) === was);

  console.log(pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.log("  FAIL- threw " + (e.stack || e)); process.exit(1); });
