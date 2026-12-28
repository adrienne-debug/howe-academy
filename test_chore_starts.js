/*
 * CHORESTART: any chore can start on a day you pick, or the day after another job is done (Adrienne 2026-12-28: "is it a way to have an
 * initial start for routines and chores and all that, so that way you can have the initial start delay? Or is that something that we need
 * to add into the app?", after "I wouldn't start the brushing until after the haircut though"). index.html CHORESTART, house.js CHORESTART_UI.
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/demo_week_sandbox.js) on a made-up family (kid_a … kid_d, Mom, Dad) with the
 * household table of test_fixtures/house_world.js and its weeks moved to January 2027.
 *   0. taken out (test_fixtures/chore_starts_out.js) = the app before, byte for byte (before the merge), and the block writes only behind _hhWrite().
 *   a. ＋ Add ▸ Starts: the three choices, what they say, nothing saved without a day / a job.
 *   b. plan ON: a daily, a weekday and an every-6-weeks chore begin on the picked day and not before; the 6-week one is next due 6 weeks after it was done.
 *   c. after another job: off every list while it waits; the job slips, it waits; the job is ticked (kid's list, Mom's list, a one-time job), it starts the next day; an un-tick the same day takes that back.
 *   d. Mom's and Dad's rows keep their own first day, last day and one week in 6 (Mom's list, Mom's Day, Dad's page, house.js 🔴 Now).
 *   e. plan OFF (the lists only): every 6 weeks from a picked day is that weekday, one week in 6.
 *   f. the chore card: a start date or "or after another job"; Start it now; a removed job is said; ?dryrun=1 and a kid's device write nothing.
 *   g. a family with none of this: 28 stored days and the Household tabs the same as the app before.
 * No real family's names or dates.   run: node test_chore_starts.js      (CS_INDEX / CS_HOUSE: another copy, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const CS = require(path.join(__dirname, "test_fixtures", "chore_starts_out.js"));
// LASTDONE and PETCARE (the same day, built on this) are taken out of every copy here; test_pet_last_done.js and test_pet_care.js check them.
const NEWER = ["pet_last_done_out.js", "pet_care_out.js"].map(f => path.join(__dirname, "test_fixtures", f)).filter(f => fs.existsSync(f)).map(f => require(f).out), noPet = s => NEWER.reduce((x, f) => f(x), s);
const SRC = noPet(fs.readFileSync(process.env.CS_INDEX || path.join(__dirname, "index.html"), "utf8")), HJS = noPet(fs.readFileSync(process.env.CS_HOUSE || path.join(__dirname, "house.js"), "utf8"));
const INDEX = path.join(os.tmpdir(), "chore_starts_now_" + process.pid + ".html"); fs.writeFileSync(INDEX, SRC);
const rd = f => fs.readFileSync(path.join(__dirname, f), "utf8");
const B_SRC = CS.out(noPet(rd("index.html"))), B_HJS = CS.out(noPet(rd("house.js")));
const BASE_PATH = path.join(os.tmpdir(), "chore_starts_base_" + process.pid + ".html"); fs.writeFileSync(BASE_PATH, B_SRC);
process.on("exit", () => { try { fs.unlinkSync(BASE_PATH); fs.unlinkSync(INDEX); } catch (e) { } });
const FX = HW.FX, J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1;
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : J(x)).slice(0, 700) + ")" : "")); } }
const add = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const days = (a, b) => { const o = []; for (let d = a; d <= b; d = add(d, 1)) o.push(d); return o; };
const KIDS = ["kid_a", "kid_b", "kid_c", "kid_d"], FROM = "2027-01-11";   // a Monday

console.log("0. the marks");
{ const code = s => s.replace(/\/\/[^\n]*/g, "");
  const blk = SRC.slice(SRC.indexOf("// CHORESTART_START"), SRC.indexOf("// CHORESTART_END")), ui = HJS.slice(HJS.indexOf("// CHORESTART_UI_START"), HJS.indexOf("// CHORESTART_UI_END"));
  ok("one block in each file, after CAREGRID / CHOREPAUSE_UI", count(SRC, "// CHORESTART_START") === 1 && count(HJS, "// CHORESTART_UI_START") === 1 && SRC.indexOf("// CAREGRID_END\n// CHORESTART_START") >= 0 && HJS.indexOf("// CHOREPAUSE_UI_END\n// CHORESTART_UI_START") >= 0);
  ok("her words and the date are in both blocks", [blk, ui].every(s => /2026-12-28/.test(s) && /initial/.test(s)));
  ok("writes only targeted updates, only behind _hhWrite()", !/\.set\(|\.remove\(|HA_LS|setTimeout|setInterval/.test(code(blk) + code(ui)) && (code(blk + ui).match(/db\.ref\(\)/g) || []).length === 4 && /if\(!_hhWrite\(\)\) return 0;/.test(blk));
  const words = (code(blk + "\n" + ui).match(/"[^"\n]*"|'[^'\n]*'/g) || []).join(" ");
  ok("no em dash and no 🔀 in the new words", !/—/.test(words) && SRC.indexOf("\u{1F500}") < 0);
  let G = null; try { const cp = require("child_process"), o = { cwd: __dirname, maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] }, mb = cp.execSync("git merge-base HEAD origin/main", o).toString().trim(); G = f => cp.execSync("git show " + mb + ":" + f, o).toString(); if (/CHORESTART_START/.test(G("index.html"))) G = null; } catch (e) { G = null; }
  if (G && !process.env.CS_INDEX && !process.env.CS_HOUSE) ok("taken out = the merge base, byte for byte (index, house, health)", B_SRC === G("index.html") && B_HJS === G("house.js") && CS.out(rd("health.js")) === G("health.js"));
  else console.log("  (already on main, no git, or a copy under test: the byte check is skipped)"); }

const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "cleaning", verdict: "", note: "", level: 1 }, o);
function tree(o) {
  const fx = JSON.parse(J(FX.db)); Object.values(fx.curriculum.lessons).forEach(L => Object.values(L).forEach(l => { if (l && l.date) l.date = add(l.date, 56); }));
  fx.household = HW.household("on"); const jb = fx.household.jobs;
  jb.pet_cut = K({ label: "Trim the pup", emoji: "✂️", who: "mom", slot: "", cad: "once", minutes: 30, area: "animals", animal: "pup", src: { kind: "momChore", id: "cut" }, order: 9 });
  jb.m_cut6 = K({ label: "Cut the pup's hair", emoji: "✂️", who: "mom", slot: "", cad: "wk:6", cycW: 1, cycN: 6, cycStart: "2027-01-18", from: "2027-01-20", minutes: 30, src: { kind: "momChore", id: "cut6" }, order: 8 });
  jb.pet_wash = K({ label: "Wash the pup", emoji: "🛁", who: "dad", slot: "", cad: "once", hold: true, minutes: 20, area: "animals", animal: "pup", src: { kind: "dadChore", id: "wash" }, order: 9 });
  jb.m_flea = K({ label: "Pup's flea drops", emoji: "💧", who: "mom", slot: "", cad: "daily", from: "2027-01-14", to: "2027-01-16", area: "animals", src: { kind: "momChore", id: "flea" }, order: 9 });
  jb.d_gut = K({ label: "Look at the gutters", emoji: "🏠", who: "dad", slot: "", cad: "daily", to: "2027-01-13", minutes: 5, area: "pickup", src: { kind: "dadChore", id: "gut" }, order: 8 });
  Object.keys(fx.household.people).forEach(w => { fx.household.people[w] = { school: w === "kid_d" ? 0 : 240, weekend: w === "kid_d" ? 0 : 240 }; });
  fx.calendar.coops = {}; fx.calendar.holidays = {}; fx.calendar.vacations = {}; if (o.off) fx.household.meta.engine.mode = "off";
  return fx;
}
async function world(o) {
  o = o || {}; const clock = S.makeClock(new Date(2027, 0, 10, 0, 0, 30).getTime()); clock.boot = clock.now; const sched = S.makeScheduler(clock), db = HW.archBlind(HW.guarded(S.makeDb(tree(o), clock, sched)));
  let seed = 20270112; const M = Object.create(Math); M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const A = S.bootDevice({ name: "A", dev: "devA", db, clock, sched, family: FX.family, indexPath: o.base ? BASE_PATH : INDEX, globals: { Math: M } });
  A.momOn(); await sched.run(clock.now + 60000); A.fn("dayRollCheck")(); await sched.run(clock.now + 180000);
  vm.runInContext(o.base ? B_HJS : HJS, A.ctx, { filename: "house.js" });
  const W = { A, db, clock, sched, R: e => A.run(e), JR: e => JSON.parse(A.run("JSON.stringify(" + e + ")") || "null") };
  W.at = async (iso, h, m) => { await sched.run(clock.now); const p = iso.split("-").map(Number); clock.now = new Date(p[0], p[1] - 1, p[2], h || 0, m || 0, 0).getTime();
    A.run("haMomOn()"); try { A.fn("dayRollCheck")(); } catch (e) { } await sched.run(clock.now + 5000); A.run("typeof hdTick==='function'&&hdTick()"); await sched.run(clock.now + 5000); A.run('tab="kids"; day=_todayDay;'); };
  W.job = id => JSON.parse(J(db.get("household/jobs/" + id) || null));
  W.plan = iso => (db.get("houseDay/" + iso) || {}).plan || {};
  // on a kid's lists today (the names the child reads)
  W.kid = k => W.JR('(function(){ var o=[]; ["morning","afternoon","chores","evening"].forEach(function(s){ (rtStepsFor(s,"' + k + '",false,_todayDay)||[]).forEach(function(st,i){ if(st&&st.label&&(s==="morning"?morningDueIdx("' + k + '",_todayDay).indexOf(i)>=0:rtDueOrLate(s,"' + k + '",_todayDay,i,st))) o.push(st.label); }); }); return o; })()');
  W.tick = async (k, label) => { A.run('haMomOff(); tab="kids"; day=_todayDay;'); const at = W.JR('(function(){ var r=null; ["afternoon","chores","evening"].forEach(function(s){ (rtStepsFor(s,"' + k + '")||[]).forEach(function(st,i){ if(st&&st.label===' + J(label) + '&&(!r||(st.house&&!r[2]))) r=[s,i,st.house||""]; }); }); return r; })()');
    if (at) A.run('_rtMomTick=true; toggleRtStep("' + at[0] + '","' + k + '",' + at[1] + '); _rtMomTick=false;'); await sched.run(clock.now + 3000); A.run("haMomOn()"); return !!at; };
  W.grown = w => W.JR('(function(){ var L=' + (w === "mom" ? "mcAll()" : "dcAll()") + '; return ' + (w === "mom" ? "mcDueToday(_todayDay)" : "ddDueToday(_todayDay)") + '.map(function(k){ k=typeof k==="string"?k:(k&&k.id); return L[k]?L[k].label:String(k); }); })()');
  W.tapG = async (w, key) => { A.run("haMomOn()"); A.run((w === "mom" ? "mcToggle(" : "dcToggle(") + J(key) + ")"); await sched.run(clock.now + 3000); };
  // Mom adds a chore on the card: {label, who, cad, n, start, day, after, animal}
  W.add = async a => { A.run('tab="moms-plan"; momDayIn=true; mpSubView="house"; hhView="rooms";'); A.run("hcAdd('chore')");
    A.ctx.document.getElementById("hh-add-label").value = a.label; A.ctx.document.getElementById("hh-add-emoji").value = "🐕"; A.ctx.document.getElementById("hh-add-pts").value = "2";
    A.run("hhAdd.label=" + J(a.label) + "; hhAdd.emoji='🐕'; hhAdd.who=" + J(a.who) + "; hhAdd.minutes=5; hhAdd.pts=2; hhAdd.cad=" + J(a.cad) + ";" + (a.n ? "hcAddN=" + a.n + ";" : ""));
    if (a.start) A.run("csStartSet(" + J(a.start) + ")"); if (a.day) A.run("csStartField('startDay'," + J(a.day) + ")"); if (a.after) A.run("csStartField('startAfter'," + J(a.after) + ")");
    const html = A.run("hcCardHTML()"), before = Object.keys(db.get("household/jobs")); A.run("window.__t=[]; window.__mw=window.__mw||mwToast; mwToast=function(s){ __t.push(String(s)); };");
    A.run("hcAddSave()"); await sched.run(clock.now + 3000); const toast = W.JR("__t").join(" | "); A.run("mwToast=window.__mw;");
    const id = Object.keys(db.get("household/jobs")).find(x => before.indexOf(x) < 0) || null; A.run("hcId='';"); return { id, html, toast }; };
  return W;
}
const SETV = 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; mpSubView="house"; hhRmEditing=false; hhRmSel=""; hcId="";';
const draw = (W, v) => { const c = W.A.ctx.document.getElementById("content"); c.innerHTML = ""; W.R(SETV + ' hhView="' + v + '";'); W.R('renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); };
const card = (W, id) => W.R('(function(){ hcId=' + J(id) + '; var h=hcCardHTML(); hcId=""; return h; })()');

(async function () {
  console.log("a. ＋ Add ▸ Starts");
  const W = await world(); await W.at(FROM, 9, 0);
  { const a = await W.add({ label: "Nothing picked", who: "kid_b", cad: "daily", start: "day" });
    ok("the add card has Starts: Today, Pick a day, After another job", /Starts<\/div>/.test(a.html) && ["Today", "Pick a day", "After another job"].every(x => a.html.indexOf(x) >= 0));
    ok("Pick a day opens on tomorrow and says it stays off the list until then", a.html.indexOf('value="2027-01-12"') >= 0 && /It stays off the list until Tue/.test(a.html), a.html.match(/stays off[^<]*/));
    const b = await W.add({ label: "No job picked", who: "kid_b", cad: "daily", start: "after" });
    ok("After another job with no job picked: nothing saved, and it says what is missing", !b.id && /Pick the job it waits for/.test(b.toast), b.toast);
    const c = await W.add({ label: "Every six", who: "kid_b", cad: "42d", start: "day", day: "2027-01-21" });
    ok("every 6 weeks says the first time and the gap", /First time Thu[^,]*, then every 6 weeks after it was last done/.test(c.html), c.html.match(/First time[^<]*/)); W.six = c.id;
    ok("…saved: from and the engine's clock (first turn Thu Jan 21)", J([W.job(c.id).from, W.job(c.id).resumeOn, W.job(c.id).resumeLast]) === J(["2027-01-21", "2027-01-21", "2026-12-10"]), W.job(c.id));
    const d = await W.add({ label: "Plain daily", who: "kid_c", cad: "daily" }); ok("nothing touched = Today, saved as before (no waiting, no clock)", d.id && !W.job(d.id).hold && !W.job(d.id).resumeOn && !W.job(d.id).startAfter, W.job(d.id)); }

  console.log("b. plan ON: a picked first day");
  { const day = await W.add({ label: "Brush the pup", who: "kid_a", cad: "daily", start: "day", day: "2027-01-14" }), wk = await W.add({ label: "Wipe the bowl", who: "kid_c", cad: "wk:0,2,4", start: "day", day: "2027-01-15" }), seen = {};
    for (const d of days("2027-01-12", "2027-01-23")) { await W.at(d, 8, 0); seen[d] = { a: W.kid("kid_a"), b: W.kid("kid_b"), c: W.kid("kid_c") }; if (d === "2027-01-21") ok("the 6-week chore is on the child's list on its first day", W.kid("kid_b").indexOf("Every six") >= 0, W.kid("kid_b")); if (d === "2027-01-21") await W.tick("kid_b", "Every six"); }
    const on = (k, l) => Object.keys(seen).filter(d => seen[d][k].indexOf(l) >= 0);
    ok("daily from Thu Jan 14: not before, every day after", on("a", "Brush the pup")[0] === "2027-01-14" && on("a", "Brush the pup").length === 10, on("a", "Brush the pup"));
    ok("Mon Wed Fri from Fri Jan 15: first on Fri", on("c", "Wipe the bowl")[0] === "2027-01-15", on("c", "Wipe the bowl"));
    ok("every 6 weeks: only on Jan 21 in these two weeks", J(on("b", "Every six")) === J(["2027-01-21"]), on("b", "Every six"));
    const E = W.JR('HouseEng.run({jobs:JSON.parse(JSON.stringify(hhJobs()))},"2027-01-24",60,hdPeople(),Object.assign(hdOv(_todayStr()),{carry:[]})).filter(function(p){ return p.plan["' + W.six + '"]; }).map(function(p){ return p.iso; })');
    ok("…and next due 6 weeks after it was done (Mar 4)", E[0] === "2027-03-04", E); }

  console.log("c. after another job");
  { const X = await world(); await X.at(FROM, 9, 0);
    const br = await X.add({ label: "Brush after", who: "kid_a", cad: "daily", start: "after", after: "pet_cut" });
    ok("the card says so before saving", br.html.indexOf("the day after “Trim the pup” is done. If that slips, this waits with it.") >= 0);
    ok("saved waiting", X.job(br.id).hold === true && X.job(br.id).startAfter === "pet_cut" && X.job(br.id).pausedAt === FROM, X.job(br.id));
    for (const d of ["2027-01-12", "2027-01-13", "2027-01-14"]) { await X.at(d, 8, 0); ok("the haircut slips (" + d + "): not on the list, not late", X.kid("kid_a").indexOf("Brush after") < 0 && !X.plan(d)[br.id]); }
    ok("Household and the card say what it waits for", /Not started yet/.test(card(X, br.id)) && card(X, br.id).indexOf("“Trim the pup” (Mom) is done") >= 0 && draw(X, "person").length > 100);
    await X.at("2027-01-14", 10, 0); await X.tapG("mom", "cut");
    ok("the one-time haircut is ticked on Mom's list: tomorrow is set at once", X.job(br.id).startOn === "2027-01-15", X.job("pet_cut"));
    await X.sched.run(X.clock.now + 130000); X.R("hdTick()"); await X.sched.run(X.clock.now + 5000);
    ok("the same day: not on the list yet, set for tomorrow", X.kid("kid_a").indexOf("Brush after") < 0 && X.job(br.id).startOn === "2027-01-15", X.job(br.id));
    await X.tapG("mom", "cut"); X.R("hdTick()"); await X.sched.run(X.clock.now + 5000); ok("un-ticked: it waits again", !X.job(br.id).startOn, X.job(br.id));
    await X.tapG("mom", "cut"); X.R("hdTick()"); await X.sched.run(X.clock.now + 5000);
    await X.at("2027-01-15", 7, 0); const j = X.job(br.id);
    ok("the next day it is on the child's list, a plain daily chore from now on", X.kid("kid_a").indexOf("Brush after") >= 0 && !j.hold && !j.startAfter && !j.startOn && !j.pausedAt && j.from === "2027-01-15", [X.kid("kid_a"), j]);

    // a kid's job, then an un-tick
    const v = await X.add({ label: "Shake the rug", who: "kid_c", cad: "daily", start: "after", after: "c_a_vac" });
    await X.at("2027-01-18", 9, 0); ok("Mon: the vacuuming is on kid_a's list", X.kid("kid_a").indexOf("Vacuum the den") >= 0);
    await X.tick("kid_a", "Vacuum the den"); ok("ticked: starts tomorrow", X.job(v.id).startOn === "2027-01-19", X.job(v.id));
    await X.tick("kid_a", "Vacuum the den"); ok("un-ticked the same day: it waits again", !X.job(v.id).startOn && X.job(v.id).hold === true, X.job(v.id));
    await X.at("2027-01-19", 8, 0); ok("…and is not on the list the next day", X.kid("kid_c").indexOf("Shake the rug") < 0 && X.job(v.id).hold === true, X.job(v.id));
    // Mom's list, an every-N chore waiting
    const m = await X.add({ label: "Six after tea", who: "kid_b", cad: "42d", start: "after", after: "m_tea" });
    await X.tapG("mom", "tea"); ok("Mom's tick starts it tomorrow too", X.job(m.id).startOn === "2027-01-20", X.job(m.id));
    await X.at("2027-01-20", 8, 0); ok("an every-6-weeks chore has its first turn that day", X.kid("kid_b").indexOf("Six after tea") >= 0 && X.job(m.id).resumeOn === "2027-01-20", [X.kid("kid_b"), X.job(m.id)]); }

  console.log("d. Mom's and Dad's rows keep their own dates");
  { const Y = await world({ off: 1 }), B = await world({ base: 1, off: 1 }), got = {}, was = {};
    for (const d of days("2027-01-11", "2027-03-08")) { for (const [w, o] of [[Y, got], [B, was]]) { await w.at(d, 8, 0); o[d] = [w.grown("mom").indexOf("Cut the pup's hair") >= 0, w.grown("dad").indexOf("Look at the gutters") >= 0, w.grown("mom").indexOf("Pup's flea drops") >= 0]; } }
    const f = (o, i) => Object.keys(o).filter(d => o[d][i]);
    ok("one week in 6: Mom's list has it Sun Jan 24 and Sun Mar 7 only", J(f(got, 0)) === J(["2027-01-24", "2027-03-07"]), f(got, 0));
    ok("the app before: every Sunday (the fault)", f(was, 0).length === 8, f(was, 0));
    ok("a last day on Dad's row holds: gone after Jan 13", J(f(got, 1)) === J(["2027-01-11", "2027-01-12", "2027-01-13"]) && f(was, 1).length > 50, f(got, 1));
    ok("a first and a last day on a daily pet job of Mom's hold", J(f(got, 2)) === J(["2027-01-14", "2027-01-15", "2027-01-16"]) && f(was, 2).length > 50, f(got, 2));
    const P = await world(), on = []; for (const d of days("2027-01-11", "2027-01-20")) { await P.at(d, 8, 0); if (P.grown("mom").indexOf("Pup's flea drops") >= 0) on.push(d); }
    ok("…and with the plan on (a daily pet job is not a plan row)", J(on) === J(["2027-01-14", "2027-01-15", "2027-01-16"]), on);
    const src = Y.R("String(ddDueToday)+String(mcDueToday)"); ok("both lists ask the same question", (src.match(/csDue\(/g) || []).length === 2); }

  console.log("e. plan OFF");
  { const Z = await world({ off: 1 }); await Z.at(FROM, 9, 0);
    const z = await Z.add({ label: "Six weeks off", who: "kid_b", cad: "42d", start: "day", day: "2027-01-21" }), j = Z.job(z.id);
    ok("saved as Thursdays, one week in 6 from that week", j.cad === "wk:3" && j.cycW === 1 && j.cycN === 6 && j.cycStart === "2027-01-18" && j.from === "2027-01-21", j);
    const seen = []; for (const d of days("2027-01-12", "2027-03-12")) { await Z.at(d, 8, 0); if (Z.kid("kid_b").indexOf("Six weeks off") >= 0) seen.push(d); }
    ok("comes up Jan 21 and Mar 4 (and stays a little, as any missed chore does)", J(seen.filter(d => seen.indexOf(add(d, -1)) < 0)) === J(["2027-01-21", "2027-03-04"]), seen);
    ok("the card says Every 6 weeks, not a week of 4", card(Z, z.id).indexOf("Every 6 weeks") >= 0 && card(Z, z.id).indexOf("Week of 4") < 0);
    const br = await Z.add({ label: "Waits off", who: "kid_a", cad: "daily", start: "after", after: "pet_wash" });
    await Z.at("2027-03-13", 9, 0); Z.R("rtdTick('pet_wash')"); Z.R("hdTick()"); await Z.sched.run(Z.clock.now + 5000); await Z.at("2027-03-14", 8, 0); ok("waiting for another job works with the plan off (✓ in 📝 To do)", Z.kid("kid_a").indexOf("Waits off") >= 0 && !Z.job(br.id).hold, Z.job(br.id)); }

  { const Z = await world({ off: 1 }); await Z.at("2027-01-18", 9, 0); const v = await Z.add({ label: "Shake the rug", who: "kid_c", cad: "daily", start: "after", after: "c_a_vac" });
    await Z.tick("kid_a", "Vacuum the den"); ok("plan off: a tick on a child's own list starts it tomorrow", Z.job(v.id).startOn === "2027-01-19", Z.job(v.id));
    const mv = await Z.add({ label: "Fluff the pillow", who: "kid_c", cad: "daily", start: "after", after: "c_a_morn" }); Z.R('tab="kids"; day=_todayDay; _rtMomTick=true; toggleMorningStep("kid_a",(rtStepsFor("morning","kid_a")||[]).findIndex(function(s){ return s&&s.label==="Make your bed"; })); _rtMomTick=false;'); await Z.sched.run(Z.clock.now + 3000);
    ok("…and a morning one too", Z.job(mv.id).startOn === "2027-01-19", Z.job(mv.id)); }

  console.log("f. the chore card");
  { const V = await world(); await V.at(FROM, 9, 0);
    ok("Starts: a date, or after another job", /or after another job…/.test(card(V, "c_b_mop")) && /type="date"/.test(card(V, "c_b_mop")));
    V.R('hhEditField("c_a_dishes","from",{value:"2027-01-20"})'); await V.sched.run(V.clock.now + 3000); ok("a date on a daily chore: from only", V.job("c_a_dishes").from === "2027-01-20" && !V.job("c_a_dishes").resumeOn);
    V.R('csWait("c_c_toys","pet_cut")'); await V.sched.run(V.clock.now + 3000); ok("an existing chore can wait for another job", V.job("c_c_toys").hold === true && V.job("c_c_toys").startAfter === "pet_cut", V.job("c_c_toys"));
    ok("a job cannot wait for itself, or for one that waits for it", V.R('csWait("c_c_toys","c_c_toys")') === null && V.R('csPick("pet_cut","","x")').indexOf('value="c_c_toys"') < 0);
    ok("By person lists it with its reason and Start now", V.R('chpPersonHTML("kid_c")').indexOf("after ✂️ Trim the pup") >= 0 && V.R('chpPersonHTML("kid_c")').indexOf("Start now") >= 0, V.R('chpPersonHTML("kid_c")'));
    V.R('hhJobs().pet_cut.status="retired"'); ok("its job was removed: the card says so", /was removed, so start it yourself/.test(card(V, "c_c_toys"))); V.R('hhJobs().pet_cut.status="active"');
    V.R('csNow("c_c_toys")'); await V.sched.run(V.clock.now + 3000); ok("Start it now: back, nothing left of the wait", !V.job("c_c_toys").hold && !V.job("c_c_toys").startAfter && !V.job("c_c_toys").pausedAt, V.job("c_c_toys"));
    V.R('csWait("c_c_toys","pet_cut")'); await V.sched.run(V.clock.now + 3000); const n = V.db.log.length;
    V.R("haMomOff()"); ok("a kid's device: no choice, nothing written", V.R('csWait("c_c_beds","pet_cut")') === null && V.R('csNow("c_c_toys")') === null && V.db.log.length === n); V.R("haMomOn()"); }

  console.log("g. a family with none of this");
  { const bare = async base => { const w = await world({ base }); w.R('["m_cut6","d_gut","m_flea"].forEach(function(k){ delete householdData.jobs[k]; })'); w.db.api("x").ref("household/jobs/m_cut6").remove(); w.db.api("x").ref("household/jobs/d_gut").remove(); w.db.api("x").ref("household/jobs/m_flea").remove(); await w.sched.run(w.clock.now + 3000);
      const o = []; for (const d of days(FROM, add(FROM, 27))) { await w.at(d, 8, 0); const r = JSON.parse(J(w.db.get("houseDay/" + d) || {})); o.push(J([r.plan, r.over, r.miss, r.wait, KIDS.map(w.kid), w.grown("mom"), w.grown("dad")])); }
      const T = {}; ["rooms", "person", "review", "week", "area", "once", "today"].forEach(v => { T[v] = draw(w, v); }); return { o, T }; };
    const a = await bare(0), b = await bare(1);
    ok("28 stored days and everyone's lists the same as the app before", J(a.o) === J(b.o), a.o.findIndex((x, i) => x !== b.o[i]));
    Object.keys(a.T).forEach(v => ok("Household ▸ " + v + " draws the same", a.T[v] === b.T[v], (function () { let i = 0; while (a.T[v][i] === b.T[v][i] && i < a.T[v].length) i++; return a.T[v].slice(i - 60, i + 160); })())); }

  // 2026-12-28, after test_render_soon.js named csRun / pcRun: they redraw through renderAllSoon (80 ms), so a tap must not wait for that redraw.
  // (_renderAllInner is what renderAll draws; Mom's and Dad's ticks redraw their page themselves.) The clock stands still from the tap to the look; a chore whose day has come is waiting at that very moment (the hardest case).
  console.log("\na tap shows at once, also while a chore is starting");
  { const Z = await world(); await Z.at("2027-01-20", 18, 30); const H = () => Z.R('String(document.getElementById("content").innerHTML)');
    const tapAt = async (name, page, tap, seen) => { Z.R(page); await Z.sched.run(Z.clock.now + 3000); Z.R(page);
      Z.db.api("x").ref("household/jobs/wait_" + name).set(K({ label: "Waits " + name, emoji: "🧹", who: "mom", slot: "", cad: "daily", hold: true, pausedAt: "2027-01-19", pausedBy: "mom", startAfter: "d_gut", startOn: "2027-01-20", src: { kind: "momChore", id: "w" + name }, order: 30 })); await Z.sched.run(Z.clock.now + 400);
      const held = Z.JR('!!(hhJobs()["wait_' + name + '"]||{}).hold'), h0 = H(), on0 = Z.R(seen), t0 = Z.clock.now; Z.R(tap); const h1 = H(), still = Z.clock.now === t0, on1 = Z.R(seen); await Z.sched.run(Z.clock.now + 65000); Z.R("hdTick()"); await Z.sched.run(Z.clock.now + 3000);
      ok(name + ": the page has changed before the clock moves, and the waiting chore starts too", held && still && h0 !== h1 && on0 !== on1 && !(Z.job("wait_" + name) || {}).hold, [held, still, h0 !== h1, on0, on1, (Z.job("wait_" + name) || {}).hold]); };
    const due = f => Z.JR("Object.keys(" + (f === "mom" ? "mcAll()" : "dcAll()") + ").filter(function(k){ return " + (f === "mom" ? "mcDueToday" : "ddDueToday") + '(_todayDay).map(function(x){ return typeof x==="string"?x:x.id; }).indexOf(k)>=0; })');
    const on = async (page, ks) => { Z.R(page); await Z.sched.run(Z.clock.now + 3000); Z.R(page); return ks.find(k => H().indexOf("Toggle('" + k + "')") >= 0); }, MP = 'haMomOn(); tab="moms-plan"; momDayIn=true; mpSubView="plan"; _renderAllInner();', DP = 'haMomOn(); tab="moms-plan"; momDayIn=true; mpSubView="dad"; _renderAllInner();', mk = await on(MP, due("mom")), dk = await on(DP, due("dad")), row = k => '(String(document.getElementById("content").innerHTML).split("Toggle(\'' + k + '\')")[1]||"").slice(0,200)';
    await tapAt("mom", MP, "mcToggle(" + J(mk) + ")", row(mk));
    await tapAt("dad", DP, "dcToggle(" + J(dk) + ")", row(dk));
    // a kid's page: the row's tap is toggleRtStep, and the page redraws itself with a plain renderAll 30 ms later (it did before this change too)
    const st = Z.JR('(function(){ var r=null; (rtStepsFor("chores","kid_a")||[]).forEach(function(s,i){ if(s&&s.house&&!r) r=[i,s.label]; }); return r; })()');
    await tapAt("kid", 'haMomOff(); tab="kids"; day=_todayDay; kcKid="kid_a"; kcView="chores"; _renderAllInner();', '_rtMomTick=true; toggleRtStep("chores","kid_a",' + st[0] + '); _rtMomTick=false; _renderAllInner()', 'String(rtDoneOn("chores","kid_a",_todayDay,' + st[0] + "))");
    ok("…that redraw is still the page's own, never the waiting one", /setTimeout\(renderAll,30\)/.test(SRC) && !/setTimeout\(renderAllSoon/.test(SRC)); }

  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
