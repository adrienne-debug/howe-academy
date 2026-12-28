/*
 * LASTDONE: a pet job says when it was last done and by whom, a tap opens its history, and a job done but not ticked is put right in a few
 * taps (Adrienne 2026-12-28: "I wanted to check and see when the last feed the tadpoles was … it'd be really good if I could see a history as
 * well of when it was checked off last. Like [one of the kids] told me she did it yesterday, but it's on the schedule for today, and I wanted to confirm
 * that"). index.html LASTDONE + its lines in DONEON and _mcRow, house.js the pet pages.
 *
 * The WHOLE app runs in the vm sandbox on a made-up family with pets, its weeks moved to January 2027. Added: "Feed the frog", Mon Wed Fri,
 * the children's turns (kid_a, kid_b, kid_c); "Rinse the tank", Tuesdays, kid_b's own.
 *   0. taken out = the tree before, byte for byte; writes only through DONEON's one update.
 *   a. a check-off shows its day, time and child on the pet's page, on 🐾 Animals, on Mom's and Dad's lists and on Dad's Day.
 *   b. the history: newest first, with a missed day; the tap never ticks the row.
 *   c. done on Sunday, not ticked, on Monday's list: "It was done, but not ticked" → who, today's turn off, the next turn is the next child's; nobody feeds it twice. Undo puts it all back.
 *   d. "Still do it today" keeps today's turn. A day before the last check-off only goes in the history.
 *   e. any other chore's ✓ Done… is as it was. A kid's device and ?dryrun=1 write nothing.
 *   f. a family with no pets: stored days, lists and pages the same as before.
 * No real family's or pet's names.   run: node test_pet_last_done.js      (LD_INDEX / LD_HOUSE: another copy, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const PCO = require(path.join(__dirname, "test_fixtures", "pet_last_done_out.js"));
const INDEX = process.env.LD_INDEX || path.join(__dirname, "index.html"), SRC = fs.readFileSync(INDEX, "utf8");
const HJS = fs.readFileSync(process.env.LD_HOUSE || path.join(__dirname, "house.js"), "utf8");
const rd = f => fs.readFileSync(path.join(__dirname, f), "utf8");
const B_SRC = PCO.out(rd("index.html")), B_HJS = PCO.out(rd("house.js"));
const BASE_PATH = path.join(os.tmpdir(), "pet_last_done_base_" + process.pid + ".html"); fs.writeFileSync(BASE_PATH, B_SRC);
process.on("exit", () => { try { fs.unlinkSync(BASE_PATH); } catch (e) { } });
const FX = HW.FX, J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1;
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : J(x)).slice(0, 700) + ")" : "")); } }
const add = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const days = (a, b) => { const o = []; for (let d = a; d <= b; d = add(d, 1)) o.push(d); return o; };
const KIDS = ["kid_a", "kid_b", "kid_c", "kid_d"], FROM = "2027-01-11";   // a Monday

console.log("0. the marks");
{ const code = s => s.replace(/\/\/[^\n]*/g, ""), blk = SRC.slice(SRC.indexOf("// LASTDONE_START"), SRC.indexOf("// LASTDONE_END"));
  ok("one block, her words and the date in it", count(SRC, "// LASTDONE_START") === 1 && /2026-12-28/.test(blk) && /when the last feed the tadpoles was/.test(blk));
  ok("it writes nothing itself: only DONEON's update", !/db\.|\.set\(|\.update\(|setItem|setInterval/.test(code(blk)));
  ok("no em dash and no 🔀 in the new words", !/—/.test((code(blk).match(/"[^"\n]*"|'[^'\n]*'/g) || []).join(" ")) && SRC.indexOf("\u{1F500}") < 0);
  let G = null; try { const cp = require("child_process"), o = { cwd: __dirname, maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] }, mb = cp.execSync("git merge-base HEAD origin/main", o).toString().trim(); const g = f => cp.execSync("git show " + mb + ":" + f, o).toString(); if (!/LASTDONE_START/.test(g("index.html"))) G = g; } catch (e) { G = null; }
  if (G && !process.env.LD_INDEX && !process.env.LD_HOUSE) { const un = (s, f) => ["pet_care_out.js", "chore_starts_out.js"].reduce((x, n) => { const m = n === "pet_care_out.js" ? "PETCARE" : "CHORESTART"; return new RegExp(m).test(G("index.html")) ? x : require(path.join(__dirname, "test_fixtures", n)).out(x); }, s); ok("taken out (with what it stands on) = the merge base, byte for byte", un(B_SRC) === G("index.html") && un(B_HJS) === G("house.js")); }
  else console.log("  (already on main, no git, or a copy under test: the byte check is skipped)"); }

const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "cleaning", verdict: "", note: "", level: 1 }, o);
function tree(o) {
  const fx = JSON.parse(J(FX.db)); Object.values(fx.curriculum.lessons).forEach(L => Object.values(L).forEach(l => { if (l && l.date) l.date = add(l.date, 56); }));
  fx.household = HW.household("on"); const jb = fx.household.jobs;
  fx.household.animals = { pup: { name: "Biscuit", emoji: "🐕", order: 1, ts: 1 }, kit: { name: "Pepper", emoji: "🐈", order: 2, ts: 2 }, fin: { name: "Finley", emoji: "🐟", order: 3, ts: 3 } };
  jb.an_c_dog.animal = "pup"; jb.an_c_dog.minutes = 5; jb.an_a_cat.animal = "kit"; jb.an_a_cat.minutes = 5;
  if (o.jobs) Object.keys(o.jobs).forEach(id => { jb[id] = Object.assign({}, jb[id], o.jobs[id]); });
  Object.keys(fx.household.people).forEach(w => { fx.household.people[w] = { school: w === "kid_d" ? 0 : 60, weekend: w === "kid_d" ? 0 : 60 }; });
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

const tick = async (W, w, label) => { if (KIDS.indexOf(w) >= 0) return W.tick(w, label); const k = W.JR('(function(){ var L=' + (w === "mom" ? "mcAll()" : "dcAll()") + '; return Object.keys(L).find(function(k){ return L[k]&&L[k].label===' + J(label) + '; })||null; })()'); if (k) await W.tapG(w, k); return !!k; };
const page = (W, aid) => W.R('(function(){ var c=document.getElementById("content"); anWho=' + J(aid) + '; tab="moms-plan"; momDayIn=true; mpSubView="animals"; anRender(c,""); return String(c.innerHTML); })()');
// minutes the plan gave each person (a room pickup uses none: PICKFREE)
const used = (W, iso) => { const P = W.plan(iso), u = {}; Object.keys(P).forEach(id => { const p = P[id]; if (!p.own && !p.link && !/^p_/.test(id)) u[p.who] = (u[p.who] || 0) + (p.mins || 0); }); return u; };

const FROG = { frog: K({ label: "Feed the frog", emoji: "🐸", who: "kid_a", slot: "chores", cad: "wk:0,2,4", from: "2027-01-04", minutes: 5, pts: 5, animal: "frg", can: ["kid_a", "kid_b", "kid_c"], order: 9 }), tank: K({ label: "Rinse the tank", emoji: "🫧", who: "kid_b", slot: "chores", cad: "wk:1", from: "2027-01-04", minutes: 5, animal: "frg", area: "animals", order: 9 }),
  m_vet: K({ label: "Frog's drops", emoji: "💧", who: "mom", slot: "", cad: "daily", area: "animals", animal: "frg", src: { kind: "momChore", id: "drops" }, order: 9 }), d_lamp: K({ label: "Check the frog's lamp", emoji: "💡", who: "dad", slot: "", cad: "daily", area: "animals", animal: "frg", src: { kind: "dadChore", id: "lamp" }, order: 9 }) };
async function frogWorld(o) { const W = await world(Object.assign({ jobs: FROG }, o)); W.db.api("x").ref("household/animals/frg").set({ name: "Hopper", emoji: "🐸", order: 4, ts: 4 }); W.db.api("x").ref("household/rotations/t_frog/v/2027-01-04").set({ people: ["kid_a", "kid_b", "kid_c"], period: "done", chores: { frog: 0 } }); await W.sched.run(W.clock.now + 4000); return W; }
const NM = W => W.JR('{a:hhWhoName("kid_a"),b:hhWhoName("kid_b"),c:hhWhoName("kid_c")}');

(async function () {
  const W = await frogWorld(), N = NM(W); await W.at(FROM, 8, 0);
  console.log("a. last done, everywhere a pet job shows");
  { ok("before any check-off it says so", W.R('ldTxt("frog")') === "Not checked off yet"); await W.at(FROM, 17, 10); await W.tick("kid_a", "Feed the frog"); await W.tapG("mom", "drops"); await W.tapG("dad", "lamp");
    ok("just ticked: today, the time, the child", W.R('ldTxt("frog")') === "Last done: today 5:10 PM, " + N.a, W.R('ldTxt("frog")'));
    await W.at("2027-01-12", 8, 0); ok("the next day: yesterday", W.R('ldTxt("frog")') === "Last done: yesterday 5:10 PM, " + N.a, W.R('ldTxt("frog")'));
    const p = page(W, "frg"), all = page(W, ""); ok("the pet's page: today's job and the ones not due today", count(p, "Last done: yesterday 5:10 PM, " + N.a) === 1 && /Not today/.test(p) && /Rinse the tank/.test(p)); ok("🐾 Animals ▸ every pet job", all.indexOf("Last done: yesterday 5:10 PM, " + N.a) >= 0);
    const m = W.R('(function(){ var L=mcAll(); return _mcRow("drops",L.drops,_todayStr()); })()'), d = W.R('(function(){ var L=dcAll(); return _mcRow("lamp",L.lamp,_todayStr(),mdMine("dad")); })()'), dd = W.R("ldDadCardHTML()");
    ok("Mom's list and Dad's list", /Last done: yesterday 5:10 PM, Mom/.test(m) && /Last done: yesterday 5:10 PM, Dad/.test(d), [m.slice(-400), d.slice(-400)]); ok("Dad's Day has the 🐾 card, every pet job on it", /Pets: when each job was last done/.test(dd) && ["Feed the frog", "Rinse the tank", "Frog's drops", "Check the frog's lamp"].every(x => dd.indexOf(x) >= 0 || dd.indexOf(x.replace("'", "&#39;")) >= 0) && /ldDadCardHTML/.test(SRC.slice(SRC.indexOf("function renderDadsDay"), SRC.indexOf("function renderDadsDay") + 40000)), dd.slice(0, 300));
    ok("another chore has no such line", W.R('ldLineHTML("c_b_mop")') === "" && !/Last done/.test(W.R('(function(){ var L=mcAll(),k=Object.keys(L).find(function(x){ return L[x].label==="Morning tea"; }); return _mcRow(k,L[k],_todayStr()); })()'))); }

  console.log("b. the history");
  { await W.at("2027-01-13", 17, 20); await W.tick("kid_b", "Feed the frog"); await W.at("2027-01-14", 8, 0); await W.at("2027-01-15", 17, 30); await W.tick("kid_c", "Feed the frog"); for (const d of days("2027-01-16", "2027-01-20")) await W.at(d, 8, 0);
    const H = W.JR('ldHist("frog")').map(x => [x.iso, x.who, x.miss ? 1 : 0]); ok("newest first, each day with its child", J(H.filter(x => !x[2])) === J([["2027-01-15", "kid_c", 0], ["2027-01-13", "kid_b", 0], ["2027-01-11", "kid_a", 0]]), H);
    ok("Monday nobody fed it: missed", H.some(x => x[0] === "2027-01-18" && x[2] === 1), H);
    W.R('ldOpen("frog")'); const h = W.R("ldHTML()"); ok("the pop-up: the day, the time, who, and the missed day", /Fri, Jan 15/.test(h) && /5:30 PM/.test(h) && h.indexOf(N.c) >= 0 && /missed/.test(h) && /It was done, but not ticked/.test(h), h.slice(0, 900)); W.R("ldClose()");
    ok("a tap on the line never ticks the row", /event\.stopPropagation\(\);ldOpen/.test(W.R('ldLineHTML("frog")')));
    const T = W.JR('ldHist("tank")'); ok("a job on one child's own list has its missed days too", T.some(x => x.miss && x.iso === "2027-01-12" && x.who === "kid_b"), T); }

  console.log("c. done, but not ticked");
  { const X = await frogWorld(); for (const [d, k] of [["2027-01-11", "kid_a"], ["2027-01-13", "kid_b"], ["2027-01-15", "kid_c"]]) { await X.at(d, 17, 0); await X.tick(k, "Feed the frog"); } await X.at("2027-01-18", 8, 0);
    ok("Monday: it is on kid_a's list", X.kid("kid_a").indexOf("Feed the frog") >= 0); X.R('ldOpen("frog"); ldLate("frog")'); const h = X.R("doneOnHTML()");
    ok("one tap from the history: yesterday is picked, the child whose turn it is too", X.R("doQ.pick") === "2027-01-17" && X.R("ldWho(doQ)") === "kid_a" && /Who did it\?/.test(h) && /list today too/.test(h) && /Take today’s off/.test(h), h.slice(-900));
    const was = J([X.job("frog"), X.db.get("houseDay/2027-01-18/done") || null]), n = X.db.log.length; X.R("doneOnGo()"); await X.sched.run(X.clock.now + 4000); const w = X.db.log.slice(n).filter(e => /household|houseDay/.test(J(e)));
    ok("off today's list, in one update", w.length === 1 && X.R('hdDone("2027-01-18","frog")') === true, w); ok("last done: yesterday, that child, and no made-up time", X.R('ldTxt("frog")') === "Last done: yesterday, " + N.a, X.R('ldTxt("frog")'));
    ok("the history has Sunday, not Monday", X.JR('ldHist("frog")')[0].iso === "2027-01-17" && !X.JR('ldHist("frog")').some(x => x.iso === "2027-01-18")); ok("what is kept: one short line", J(X.job("frog").told) === J({ "2027-01-17": "kid_a" }), X.job("frog").told);
    X.R("doneOnUndo()"); await X.sched.run(X.clock.now + 4000); ok("↩ Undo: exactly as it was", J([X.job("frog"), X.db.get("houseDay/2027-01-18/done") || null]) === was, [X.job("frog")]);
    X.R('ldLate("frog"); doneOnGo(); doneOnClose()'); await X.sched.run(X.clock.now + 4000); await X.at("2027-01-19", 8, 0); await X.at("2027-01-20", 8, 0); ok("Wednesday is the next child's turn, nobody fed it twice", (X.plan("2027-01-20").frog || {}).who === "kid_b" && !X.plan("2027-01-19").frog, X.plan("2027-01-20").frog); }

  console.log("d. her other answers");
  { const Y = await frogWorld(); await Y.at("2027-01-18", 8, 0); Y.R('ldLate("frog"); ldSet("who","kid_c"); ldSet("keep",1); doneOnGo()'); await Y.sched.run(Y.clock.now + 4000);
    ok("Still do it today: it stays on the list; the history says who did it yesterday", Y.R('hdDone("2027-01-18","frog")') === false && Y.JR('ldLast("frog")').who === "kid_c" && Y.job("frog").lastDone === "2027-01-17", Y.job("frog")); Y.R("doneOnClose()");
    await Y.at("2027-01-18", 17, 0); await Y.tick(Y.plan("2027-01-18").frog.who, "Feed the frog"); const b = Y.job("frog"); Y.R('doneOnOpen("job","frog"); doneOnPick("2027-01-16"); ldSet("who","mom"); doneOnGo()'); await Y.sched.run(Y.clock.now + 4000); const a = Y.job("frog");
    ok("a day before the last check-off: only the history changes", a.told["2027-01-16"] === "mom" && a.lastDone === b.lastDone && a.doneN === b.doneN && Y.JR('ldHist("frog")').some(x => x.iso === "2027-01-16" && x.who === "mom"), [a, Y.R("doQ&&doQ.res&&doQ.res.msg")]); Y.R("doneOnClose()"); }

  console.log("e. nothing else");
  { const Z = await frogWorld(); await Z.at("2027-01-18", 8, 0); Z.R('doneOnOpen("job","c_b_mop")'); ok("another chore's ✓ Done… asks only when", !/Who did it/.test(Z.R("doneOnHTML()"))); Z.R("doneOnClose()");
    const n = Z.db.log.length; Z.R("haMomOff()"); Z.R('ldLate("frog")'); ok("a kid's device: no way in, nothing written", !Z.R("doQ") && Z.R('doneOnSave("job","frog","2027-01-17",{who:"kid_a",off:true})') === null && Z.db.log.length === n); Z.R("ldOpen('frog')"); ok("…and no button to mark it", !/not ticked/.test(Z.R("ldHTML()"))); Z.R("ldClose(); haMomOn()"); }

  console.log("f. a family with no pets");
  { const bare = async base => { const w = await world({ base }); w.db.api("x").ref("household/animals").remove(); ["an_a_fish", "an_a_cat", "an_c_dog"].forEach(k => w.db.api("x").ref("household/jobs/" + k).remove()); await w.sched.run(w.clock.now + 4000); const o = [];
      for (const d of days(FROM, add(FROM, 13))) { await w.at(d, 8, 0); const r = JSON.parse(J(w.db.get("houseDay/" + d) || {})); o.push(J([r.plan, r.over, r.miss, KIDS.map(w.kid), w.grown("mom"), w.grown("dad")])); }
      const T = {}; ["rooms", "person", "week", "today"].forEach(v => { T[v] = draw(w, v); }); T.dad = base ? "" : w.R("ldDadCardHTML()"); return { o, T }; };
    const a = await bare(0), b = await bare(1); ok("14 stored days, everyone's lists and the Household pages the same", J(a.o) === J(b.o) && ["rooms", "person", "week", "today"].every(v => a.T[v] === b.T[v]) && a.T.dad === ""); }

  console.log("g. jobs with the same name (let the pup out: afternoon and evening; one each for two children)");
  { const O = (who, slot, order) => K({ label: "Let the pup out", emoji: "🐕", who, slot, cad: "daily", from: "2027-01-04", pts: 2, area: "animals", animal: "frg", order }), P = (who, order) => K({ label: "Lamp off", emoji: "💡", who, slot: "evening", cad: "daily", from: "2027-01-04", pts: 2, area: "animals", animal: "frg", order });
    const V = await frogWorld({ jobs: Object.assign({}, FROG, { out_pm: O("kid_a", "afternoon", 20), out_eve: O("kid_a", "evening", 21), lamp_a: P("kid_a", 22), lamp_b: P("kid_b", 23) }) }), txt = id => V.R('ldTxt("' + id + '")'), line = id => V.R('ldLineHTML("' + id + '")').replace(/<[^>]+>/g, "");
    await V.at("2027-01-18", 13, 5); const t1 = await V.tick("kid_a", "Let the pup out"); await V.at("2027-01-18", 19, 0); await V.tick("kid_b", "Lamp off");
    ok("the afternoon one was ticked: only that one says so", t1 && /^Last done: today 1:05 PM, /.test(txt("out_pm")) && txt("out_eve") === "Not checked off yet", [txt("out_pm"), txt("out_eve")]);
    ok("one each for two children: only the child who ticked it", /^Last done: today 7:00 PM, /.test(txt("lamp_b")) && txt("lamp_a") === "Not checked off yet", [txt("lamp_a"), txt("lamp_b")]);
    ok("each line says which one it is; a job with a name of its own does not", /Afternoon, last done: today/.test(line("out_pm")) && /Evening, not checked off yet/.test(line("out_eve")) && line("lamp_a").indexOf(NM(V).a + "’s, not checked") >= 0 && /🕘 (Last done|Not checked)/.test(line("frog")), ["out_pm", "out_eve", "lamp_a", "frog"].map(line)); }

  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
