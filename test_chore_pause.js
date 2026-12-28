/*
 * ⏸ CHOREPAUSE: ⏸ Pause / ▶ Resume on any ordinary chore (her words 2026-12-04: "Also, a pause button on chores. So things like Bokashi
 * tea, I could pause, and then something else in the calculation could pull up for that kid. Would be great. And then when it's turned back
 * on, it would pick up from when it started. It wouldn't calculate it as like super late or anything."; her "Yes, build it").
 * index.html CHOREPAUSE (+ marked /*CPAUSE*\/ pieces in HOUSEENG, hhKidJobIds, hhDeriveKids, hhSyncKids, hhNeed); house.js CHOREPAUSE_UI
 * (+ marked pieces in hhEditSet, _hfNeedOf, hcCardHTML, hpPersonHTML, the room grid, ⚙ Rules, 🏠 Whole house).
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/demo_week_sandbox.js) on a made-up family (kid_a … kid_d, Mom, Dad) with a household
 * table (Take over on, the plan ON) and the plan's weeks moved to January 2027, so the missed-chores rules are in force. Made-up chores
 * added: kid_b "Pour the compost tea" (Tue + Fri, 10 min) and "Wipe the windows" (every 3 days, 10 min), kid_b's limit 25 minutes, so on
 * a Tuesday the windows do not fit until the tea is paused.
 * "The app before" = this tree with CHOREPAUSE taken out (test_fixtures/chore_pause_out.js); before the merge that is origin/main byte for byte.
 *   0. the marks: one block per file, every piece marked or typeof-guarded; the engine pieces pure; taken out = the app before.
 *   a. the gate: Mom, or Dad on his own link with his code; kids, viewers and Dad without his code get nothing and write nothing.
 *   b. a mid-day pause of a set-day kid chore: one targeted update; off today's lists; the freed minutes go to the next chore in line;
 *      nothing missed; stars, streak and the ledger as in a world where it was never there.
 *   c. Resume days later: back on its next set day, late 0; nothing on its set day while paused.
 *   d. every-N: 3 days left when paused = due 3 days after Resume; overdue when paused = due the day after Resume, late 0.
 *   e. daily: Resume after today's plan is built = back tomorrow (a "Re-lay today" does not add it); before it is built = today.
 *   f. a turn carried or waiting when paused just ends: no miss, no drop, no zero-daily cost, nothing in the ledger.
 *   g. ☑️ Once: its hold is not a pause (no "Paused since", no By person entry, no ⏸ Pause button); the pile works as before.
 *   h. a cadence change while paused keeps it paused; a once-job's hold is still cleared by a cadence change.
 *   i. 👤 By person "⏸ Paused (n)" with ▶ Resume (gated); the room grid, ⚙ Rules and 🏠 Whole house grey it.
 *   j. the look-ahead (hpRun, 🔭) agrees with what gets built, while paused and after Resume.
 *   k. nothing paused: 60 stored days and every Household tab byte-identical to the app before.
 *   l. an older page: this house.js with the app before's index.html draws every tab (also with a chore paused elsewhere).
 * No real family's names or dates.   run: node test_chore_pause.js      (CP_INDEX / CP_HOUSE: another copy, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const CP = require(path.join(__dirname, "test_fixtures", "chore_pause_out.js"));
// CHORESTART (2026-12-28: a chore can wait for another job, on this pause; and what is built on it) is taken out of every copy here: test_chore_starts.js.
const NEWER = ["pet_last_done_out.js", "pet_care_out.js", "chore_starts_out.js"].map(f => path.join(__dirname, "test_fixtures", f)).filter(f => fs.existsSync(f)).map(f => require(f).out), older = s => NEWER.reduce((x, f) => f(x), s);
const SRC = older(fs.readFileSync(process.env.CP_INDEX || path.join(__dirname, "index.html"), "utf8")), INDEX = path.join(os.tmpdir(), "chore_pause_now_" + process.pid + ".html"); fs.writeFileSync(INDEX, SRC);
const HJS = older(fs.readFileSync(process.env.CP_HOUSE || path.join(__dirname, "house.js"), "utf8"));
const B_SRC = CP.out(older(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"))), B_HJS = CP.out(older(fs.readFileSync(path.join(__dirname, "house.js"), "utf8")));
const FX = HW.FX;
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1;
const add = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const days = (a, b) => { const o = []; for (let d = a; d <= b; d = add(d, 1)) o.push(d); return o; };
const KIDS = ["kid_a", "kid_b", "kid_c", "kid_d"], FROM = "2027-01-11";   // Mon 01-11; wk:1 = Tue, wk:4 = Fri
const BASE_PATH = path.join(os.tmpdir(), "chore_pause_base_" + process.pid + ".html");
fs.writeFileSync(BASE_PATH, B_SRC);
process.on("exit", () => { try { fs.unlinkSync(BASE_PATH); fs.unlinkSync(INDEX); } catch (e) { } });

// ── 0. the marks ──
console.log("0. the marks");
const nA = s => count(s, "/*CPAUSE*/"), nZ = s => count(s, "/*CPAUSE_*/");
ok("index.html: one CHOREPAUSE block, right after HOUSEDAY_END; every /*CPAUSE*/ closed (11: one in ✓ Done…'s next-step words)", count(SRC, "// CHOREPAUSE_START") === 1 && count(SRC, "// CHOREPAUSE_END") === 1 && SRC.indexOf("// HOUSEDAY_END\n// CHOREPAUSE_START") >= 0 && nA(SRC) === nZ(SRC) && nA(SRC) === 11, [nA(SRC), nZ(SRC)]);
ok("house.js: one CHOREPAUSE_UI block, after BREAKSTAND_UI_END; every /*CPAUSE*/ closed (8)", count(HJS, "// CHOREPAUSE_UI_START") === 1 && count(HJS, "// CHOREPAUSE_UI_END") === 1 && HJS.indexOf("// BREAKSTAND_UI_END\n// CHOREPAUSE_UI_START") >= 0 && nA(HJS) === nZ(HJS) && nA(HJS) === 8, [nA(HJS), nZ(HJS)]);
ok("her words and the date are in both blocks", [SRC, HJS].every(s => /CHOREPAUSE(_UI)?_START[^\n]*2026-12-04/.test(s)) && SRC.indexOf("So things like\n// Bokashi tea, I could pause") >= 0);
ok("taken out, nothing of it is left (index.html)", !/CPAUSE|CHOREPAUSE|chpWait|chpLast|chpIs\(|chpStep|chpNeedLast|chpPause|chpResume|resumeLast|pausedBy/.test(B_SRC));
ok("taken out, nothing of it is left (house.js)", !/CPAUSE|CHOREPAUSE|chpTag|chpRoomChip|chpTopHTML|chpBtnHTML|chpPersonHTML|chpTap|chpNeedLast|chpIs\(/.test(B_HJS));
{ let G = null; try { const cp = require("child_process"), mb = cp.execSync("git merge-base HEAD origin/main", { cwd: __dirname, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    G = { idx: cp.execSync("git show " + mb + ":index.html", { cwd: __dirname, maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] }).toString(), hjs: cp.execSync("git show " + mb + ":house.js", { cwd: __dirname, maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }).toString(), mb }; } catch (e) { G = null; }
  // This check only means something BEFORE the merge: once CHOREPAUSE is on main the merge base holds it, and the baseline is this
  // tree with CHOREPAUSE taken out (B_SRC / B_HJS), as test_plan_break_standdown does for BREAKSTAND.
  if (G && /CHOREPAUSE_START/.test(G.idx)) console.log("  (CHOREPAUSE is already on main: the before-the-merge byte check is skipped; the baseline is this tree minus CHOREPAUSE)");
  else if (G && !process.env.CP_INDEX && !process.env.CP_HOUSE) { ok("index.html taken out = origin/main (merge base " + G.mb.slice(0, 8) + ") byte for byte", B_SRC === G.idx); ok("house.js taken out = origin/main byte for byte", B_HJS === G.hjs); }
  else console.log("  (no git here, or a copy under test: the byte-for-byte check against origin/main is skipped)"); }
{ const blk = SRC.slice(SRC.indexOf("// CHOREPAUSE_START"), SRC.indexOf("// CHOREPAUSE_END")), ui = HJS.slice(HJS.indexOf("// CHOREPAUSE_UI_START"), HJS.indexOf("// CHOREPAUSE_UI_END"));
  const code = s => s.replace(/\/\/[^\n]*/g, "");
  ok("the block writes through db only behind _hhWrite(), with ref().update (targeted; no set, no whole node)", count(code(blk), "db.ref().update(upd)") === 2 && count(code(blk), "if(_hhWrite()) db.ref().update(upd)") === 2 && !/\.set\(|\.remove\(|HA_LS|localStorage|setTimeout|setInterval/.test(code(blk)) && !/\bdb\b/.test(code(ui)));
  const eng = SRC.slice(SRC.indexOf("// HOUSEENG_START"), SRC.indexOf("// HOUSEENG_END")), pieces = (eng.match(/\/\*CPAUSE\*\/(?:(?!\/\*CPAUSE)[\s\S])*?\/\*CPAUSE_\*\//g) || []).join("\n");
  ok("the engine's pieces are pure: they read only what is passed in (no householdData, no clock, no db)", /function chpWait\(j,s\)\{ return !!\(j&&isIso\(j\.resumeOn\)&&s<j\.resumeOn\); \}/.test(eng) && /function chpLast\(j,l\)\{/.test(eng) && !/householdData|_todayStr|Date|db\b|hhJobs/.test(code(pieces)));
  ok("the engine: 4 marked pieces (helpers, lastOf, consider)", (eng.match(/\/\*CPAUSE\*\//g) || []).length === 4);
  const outside = HJS.split("\n").filter(l => ui.indexOf(l) < 0 && /\bchp[A-Z]\w*\(/.test(l));
  ok("house.js: every call into CHOREPAUSE outside its block is typeof-guarded", outside.length === 8 && outside.every(l => (l.match(/\bchp[A-Z]\w*\(/g) || []).every(c => l.indexOf('typeof ' + c.slice(0, -1) + '==="function"') >= 0)), outside.map(l => l.trim().slice(0, 120)));
  const uiCalls = (code(ui).match(/\b(chpIs|chpOk|chpCan|chpDay|chpPause|chpResume)\(/g) || []);
  ok("house.js's block asks chpOn() / typeof before each index.html helper", /function chpOn\(\)\{ return typeof chpIs==="function"&&typeof chpOk==="function"; \}/.test(ui) && uiCalls.length > 5 && /typeof chpCan==="function"&&chpCan\(/.test(ui) && /typeof chpDay==="function"&&chpDay\(/.test(ui) && /typeof chpPause==="function"\?chpPause\(/.test(ui) && /typeof chpResume==="function"\?chpResume\(/.test(ui));
  const words = code(blk + "\n" + ui).match(/"[^"\n]*"|'[^'\n]*'/g).join(" ");
  ok("no 🔀 anywhere in index.html; no em dash in the new code's words", SRC.indexOf("\u{1F500}") < 0 && !/—/.test(words)); }

// ── the engine alone: now and before ──
const engOf = s => { const w = {}; vm.createContext(w); const a = s.indexOf("// HOUSEENG_START"), b = s.indexOf("// HOUSEENG_END"); vm.runInContext(s.slice(a, b) + "\nthis.HouseEng=HouseEng;", w); return w.HouseEng; };
const E = engOf(SRC), E0 = engOf(B_SRC);

// ── the world ──
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "cleaning", verdict: "", note: "", level: 1 }, o);
function tree(o) {
  o = o || {}; const fx = JSON.parse(J(FX.db));
  Object.values(fx.curriculum.lessons).forEach(L => Object.values(L).forEach(l => { if (l && l.date) l.date = add(l.date, 56); }));   // Wk 1 = Mon 2027-01-04
  fx.household = HW.household("on");
  const jb = fx.household.jobs;
  jb.c_b_tea = K({ label: "Pour the compost tea", emoji: "🫖", who: "kid_b", slot: "chores", cad: "wk:1,4", minutes: 10, pts: 10, lastDone: "2027-01-08", order: 3 });
  jb.c_b_win = K({ label: "Wipe the windows", emoji: "🪟", who: "kid_b", slot: "chores", cad: "3d", minutes: 10, pts: 10, lastDone: "2027-01-09", order: 4 });
  jb.c_c_dust = K({ label: "Dust the shelves", emoji: "🪶", who: "kid_c", slot: "chores", cad: "3d", minutes: 5, pts: 5, lastDone: "2027-01-11", order: 3 });
  jb.m_oven = K({ label: "Clean the oven", who: "mom", slot: "", cad: "14d", minutes: 15, lastDone: "2026-12-29", src: { kind: "momChore", id: "oven" }, order: 2 });
  jb.d_car = K({ label: "Wash the car", who: "dad", slot: "", cad: "wk:5", area: "pickup", minutes: 20, src: { kind: "dadChore", id: "car" }, order: 1 });
  jb.o_rake = K({ label: "Rake the side yard", who: "dad", slot: "", cad: "once", minutes: 20, src: { kind: "dadChore", id: "rake" }, order: 4 });
  jb.o_shed = K({ label: "Paint the shed door", who: "dad", slot: "", cad: "once", minutes: 30, hold: true, src: { kind: "dadChore", id: "shed" }, order: 3 });
  jb.c_b_mop.lastDone = "2027-01-11"; jb.c_b_mop.who = "kid_a";   // kid_b's 25 minutes: the sink, a pickup turn and one of the tea / the windows
  Object.keys(fx.household.people).forEach(w => { fx.household.people[w] = { school: w === "kid_d" ? 0 : 120, weekend: w === "kid_d" ? 0 : 120 }; });
  fx.household.people.kid_b = { school: 25, weekend: 25 };
  fx.calendar.coops = {}; fx.calendar.holidays = {}; fx.calendar.vacations = {};
  if (o.off) fx.household.meta.engine.mode = "off";
  if (o.jobs) Object.keys(o.jobs).forEach(id => { jb[id] = Object.assign({}, jb[id], o.jobs[id]); });
  return fx;
}
async function world(o) {
  o = o || {};
  const clock = S.makeClock(new Date(2027, 0, 3, 0, 0, 30).getTime()); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = HW.archBlind(HW.guarded(S.makeDb(tree(o), clock, sched)));
  let seed = 20270112; const M = Object.create(Math); M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const A = S.bootDevice({ name: o.name || "A", dev: "devA", db, clock, sched, family: FX.family, indexPath: o.base ? BASE_PATH : INDEX, globals: { Math: M } });
  A.momOn(); await sched.run(clock.now + 60000); A.fn("dayRollCheck")(); await sched.run(clock.now + 180000);
  vm.runInContext(o.base && !o.newHouse ? B_HJS : HJS, A.ctx, { filename: "house.js" });
  const W = { A, db, clock, sched, o, R: e => A.run(e) };
  W.set = (iso, h, m) => { const p = iso.split("-").map(Number); clock.now = new Date(p[0], p[1] - 1, p[2], h || 0, m || 0, 0).getTime(); };
  W.at = async (iso, h, m) => { await sched.run(clock.now); W.set(iso, h, m);
    A.run("haMomOn()"); try { A.fn("dayRollCheck")(); } catch (e) { } await sched.run(clock.now + 5000); try { A.run("typeof hdTick==='function'&&hdTick()"); } catch (e) { } await sched.run(clock.now + 5000); A.run('tab="kids"; day=_todayDay;'); };
  // every kid ticks every row due (or late) today on their own lists (but `skip`: [kid, label] pairs); Mom and Dad tick every row on theirs
  W.tickAll = async (skip) => { skip = skip || []; A.run('haMomOff(); tab="kids"; day=_todayDay;');
    for (const k of KIDS) {
      const morn = JSON.parse(A.run('JSON.stringify((function(){ return morningDueIdx("' + k + '",day).filter(function(i){ return !mStepDoneOn("' + k + '",day,i); }); })())'));
      for (const i of morn) { A.run('toggleMorningStep("' + k + '",' + i + ')'); await sched.run(clock.now + 300); }
      for (const sl of ["afternoon", "chores", "evening"]) {
        const due = JSON.parse(A.run('JSON.stringify((function(){ var s=rtStepsFor("' + sl + '","' + k + '")||[]; return s.map(function(st,i){ return i; }).filter(function(i){ return rtDueOrLate("' + sl + '","' + k + '",day,i,s[i])&&!rtDoneOn("' + sl + '","' + k + '",day,i)&&!' + J(skip) + '.some(function(x){ return x[0]==="' + k + '"&&x[1]===s[i].label; }); }); })())'));
        for (const i of due) { A.run('toggleRtStep("' + sl + '","' + k + '",' + i + ')'); await sched.run(clock.now + 300); }
      }
    }
    A.run("haMomOn()");
    for (const [w, all, done, tog] of [["mom", "mcAll", "mcDoneOn", "mcToggle"], ["dad", "dcAll", "dcDoneOn", "dcToggle"]]) {
      const ks = JSON.parse(A.run('JSON.stringify((function(){ var L=' + all + '(), t=_todayStr(); return Object.keys(L).filter(function(k){ return k.charAt(0)!=="_"&&L[k]&&cadDueOn(L[k].cad||"daily",_todayDay)&&!' + done + '(t,k); }); })())')).filter(k => !skip.some(x => x[0] === w && x[1] === k));
      for (const k of ks) { A.run(tog + '(' + J(k) + ')'); await sched.run(clock.now + 300); } }
    await sched.run(clock.now + 3000); };
  W.hd = iso => db.get("houseDay/" + iso) || null;
  W.plan = iso => { const r = W.hd(iso); const o = {}; Object.keys((r && r.plan) || {}).sort().forEach(id => { const x = r.plan[id]; o[id] = { who: x.who, k: x.k, late: x.late || 0, mins: x.mins, from: x.from || "", sk: x.sk || 0 }; }); return o; };
  W.stored = iso => { const r = JSON.parse(J(W.hd(iso))); if (!r) return null; const o = {}; ["plan", "over", "miss", "wait", "grabs", "skip", "done"].forEach(k => { if (r[k]) o[k] = r[k]; }); if (o.done) { o.done = JSON.parse(J(o.done)); Object.values(o.done).forEach(d => { delete d.at; delete d.ts; }); } return o; };
  W.has = (iso, id) => { const r = JSON.parse(J(W.hd(iso) || {})); return ["plan", "over", "wait", "miss", "skip"].filter(k => r[k] && r[k][id]); };
  W.bank = () => { const b = db.get("bank") || {}, o = []; Object.keys(b).forEach(k => Object.keys((b[k] || {}).adjustments || {}).forEach(id => o.push(Object.assign({ kid: k, id }, b[k].adjustments[id])))); return o; };
  W.rlog = acts => { const L = db.get("routineLog") || {}, o = []; Object.keys(L).forEach(k => Object.keys(L[k] || {}).forEach(w => Object.keys(L[k][w] || {}).forEach(d => Object.keys(L[k][w][d] || {}).forEach(key => { const r = L[k][w][d][key]; if (r && acts.indexOf(r.act) >= 0) o.push({ kid: k, wk: w, day: d, key, act: r.act, label: r.label }); })))); return o; };
  W.onLists = () => JSON.parse(A.run('JSON.stringify((function(){ var J=hhJobs(), out={kids:[],grown:[],keep:[]}; ROSTER.forEach(function(k){ ["morning","afternoon","chores","evening"].forEach(function(s){ var raw=rtStepsFor(s,k,true)||[], d=rtStepsFor(s,k,false,_todayDay)||[];'
    + ' d.forEach(function(st,i){ if(!st) return; var rw=raw[i], j=rw&&rw._hh&&J[rw._hh]; if(st.house) out.kids.push(k+" "+s+" plan "+st.label); else if(j&&hdManaged(j)&&st.cad!=="none") out.kids.push(k+" "+s+" row "+st.label); else if(st.cad!=="none") out.keep.push(k+" "+s+" "+st.label); }); }); });'
    + ' [["mom",mcAll()],["dad",dcAll()]].forEach(function(x){ Object.keys(x[1]).forEach(function(key){ var c=x[1][key]; if(key.charAt(0)==="_"||!c) return; var id=Object.keys(J).find(function(y){ return J[y].who===x[0]&&((J[y].src&&J[y].src.id)||y)===key; }); if(c.hd||(id&&hdManaged(J[id]))) out.grown.push(x[0]+" "+c.label); }); });'
    + ' return out; })())'));
  W.job = id => JSON.parse(J(db.get("household/jobs/" + id) || null));
  W.toast = () => W.R('(function(){ var e=document.getElementById("mwToast")||document.querySelector(".mw-toast"); return e?String(e.textContent||""):""; })()');
  W.tap = async (id, on) => { const m = db.log.length; let t = ""; const orig = W.R("typeof mwToast"); W.R('window.__cpT=[]; window.__mw0=window.__mw0||mwToast; mwToast=function(s){ window.__cpT.push(String(s)); };');
    const r = JSON.parse(W.R("JSON.stringify(chpTap(" + J(id) + "," + (on ? 1 : 0) + "))") || "null"); await sched.run(clock.now + 5000);
    t = JSON.parse(W.R("JSON.stringify(window.__cpT)")).join(" | "); W.R("mwToast=window.__mw0;"); void orig; return { r, log: db.log.slice(m), toast: t }; };
  return W;
}
// a replay: every day from FROM to `to`: built at 7:00, lists read at 8:00, `each` at 10:00, everything ticked at 20:30 (except `quiet` days)
async function replay(o, to, each) {
  const W = await world(o); W.lists = {};
  for (const d of days(FROM, to)) {
    if (o.early) await o.early(W, d);
    await W.at(d, 7, 0); W.lists[d] = W.onLists(); if (each) { await W.at(d, 10, 0); await each(W, d); }
    if (!(o.quiet && o.quiet(d))) { await W.at(d, 20, 30); await W.tickAll(o.skip && o.skip(d)); }
  }
  return W;
}
const PEN = /^(cdrop_|czero_|hdrop_|camz_)/;
const SETV = 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; mpSubView="house"; hhRmEditing=false; hhRmSel=""; hcId="";';
const draw = (W, v, pre) => { const c = W.A.ctx.document.getElementById("content"); c.innerHTML = ""; W.R(SETV + (pre || "") + ' hhView="' + v + '";'); W.R('renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); };
const TABS = ["rooms", "person", "review", "habits", "week", "area", "room", "levels", "rot", "laundry", "kitchen", "once", "proj", "today"];
const drawAll = (W) => TABS.concat(["person:mom", "person:kid_b", "person:kid_c"]).map(v => { const [t, p] = v.split(":"); const c = W.A.ctx.document.getElementById("content"); try { c.innerHTML = ""; W.R(SETV + (p ? 'hpSel="' + p + '";' : "") + ' hhView="' + t + '"; hwKey=""; hwWk=0; hwDay="";'); W.R('renderMomsPlan(document.getElementById("content"))'); return v + "\n" + String(c.innerHTML); } catch (e) { return v + " ERROR " + String(e && e.message || e).slice(0, 200); } });
const card = (W, id) => W.R('(function(){ hcId=' + J(id) + '; var h=hcCardHTML(); hcId=""; return h; })()');

(async function () {
  const T0 = Date.now();
  // ── the engine, alone ──
  console.log("engine: chpWait / chpLast");
  { const W0 = await world({ name: "eng" }); const T = W0.db.get("household/jobs"), P = JSON.parse(W0.R("JSON.stringify(hdPeople())")), ov0 = JSON.parse(W0.R("JSON.stringify(hdOv(_todayStr()))"));
    const ov = Object.assign({}, ov0, { carry: [], lastDone: {} }), ovm = Object.assign({}, ov); delete ovm.missed;
    ok("no resume fields: 60 days identical to the app before (missed-chores mode)", J(E.run({ jobs: T }, "2027-01-04", 60, P, ov)) === J(E0.run({ jobs: T }, "2027-01-04", 60, P, ov)));
    ok("no resume fields: 60 days identical to the app before (the old mode)", J(E.run({ jobs: T }, "2026-11-16", 60, P, ovm)) === J(E0.run({ jobs: T }, "2026-11-16", 60, P, ovm)));
    const Th = JSON.parse(J(T)); Th.c_b_tea.hold = true; Th.c_b_tea.pausedAt = "2027-01-12";
    ok("a paused chore (hold + pausedAt): 60 days identical to the app before's hold (never handed out)", J(E.run({ jobs: Th }, "2027-01-04", 60, P, ov)) === J(E0.run({ jobs: Th }, "2027-01-04", 60, P, ov)) && E.run({ jobs: Th }, "2027-01-04", 60, P, ov).every(p => !p.plan.c_b_tea && !p.over.some(x => x.id === "c_b_tea")));
    const Tr = JSON.parse(J(T)); Tr.c_b_tea.resumeOn = "2027-01-19";
    const rr = E.run({ jobs: Tr }, "2027-01-11", 20, P, ov), r0 = E0.run({ jobs: Tr }, "2027-01-11", 20, P, ov);
    ok("resumeOn: not handed out before it (Tue 01-12, Fri 01-15 empty of it), handed out on it (Tue 01-19)", !rr.some(p => p.iso < "2027-01-19" && (p.plan.c_b_tea || p.over.some(x => x.id === "c_b_tea"))) && !!rr.find(p => p.iso === "2027-01-19").plan.c_b_tea && !!r0.find(p => p.iso === "2027-01-12").plan.c_b_tea);
    const Tl = JSON.parse(J(T)); Tl.c_c_dust.resumeLast = "2027-01-20"; Tl.c_c_dust.lastDone = "2027-01-02";
    const rl = E.run({ jobs: Tl }, "2027-01-20", 6, P, ov);
    ok("resumeLast later than lastDone: the clock reads it (3d dust last 01-20 → due 01-23, late 0)", J(rl.filter(p => p.plan.c_c_dust).map(p => [p.iso, p.plan.c_c_dust.late])) === J([["2027-01-23", 0], ["2027-01-26", 0]].filter(x => x[0] <= "2027-01-25")), rl.filter(p => p.plan.c_c_dust).map(p => [p.iso, p.plan.c_c_dust.late]));
    ok("…a real done after resumeLast wins (lastDone 01-21 → due 01-24)", (function () { const t = JSON.parse(J(Tl)); t.c_c_dust.lastDone = "2027-01-21"; return J(E.run({ jobs: t }, "2027-01-20", 6, P, ov).filter(p => p.plan.c_c_dust).map(p => p.iso)) === J(["2027-01-24"]); })());
    ok("…and a held chore's resumeLast is not read (hold wins: never handed out)", E.run({ jobs: Object.assign({}, Tl, { c_c_dust: Object.assign({}, Tl.c_c_dust, { hold: true }) }) }, "2027-01-20", 6, P, ov).every(p => !p.plan.c_c_dust));
    ok("the engine is pure: the input is not changed", (function () { const t0 = J(Tl), o = J(ov); E.run({ jobs: Tl }, "2027-01-20", 6, P, ov); return J(Tl) === t0 && J(ov) === o; })()); }

  // ── a. the gate ──
  console.log("a. the gate: Mom, or Dad on his own link with his code");
  { const W = await world({ name: "gate" }); await W.at(FROM, 9, 0);
    ok("Mom: the card has \"⏸ Pause\"", card(W, "c_b_tea").indexOf("⏸ Pause</button>") >= 0, card(W, "c_b_tea").slice(-600));
    W.R("haMomOff()");
    const m0 = W.db.log.length;
    ok("a kid's device (Mom off): chpPause returns nothing, writes nothing, the job stays as it was", W.R("chpPause('c_b_tea')") === null && W.R("chpResume('c_b_tea')") === null && W.db.log.length === m0 && !W.job("c_b_tea").hold);
    ok("…the By person list and the buttons are empty (a viewer sees none)", W.R("chpBtnHTML('c_b_tea')") === "" && W.R("chpPersonHTML('kid_b')") === "");
    W.R('HA_LS.setItem("ha_kiosk","dad"); dadUnlocked=false;');
    ok("Dad's link without his code: nothing, nothing written", W.R("chpPause('c_b_tea')") === null && W.db.log.length === m0 && W.R("chpBtnHTML('c_b_tea')") === "");
    W.R("dadUnlocked=true;");
    ok("Dad's link with his code: the button is there", W.R("chpBtnHTML('c_b_tea')").indexOf("⏸ Pause") >= 0);
    const t = await W.tap("c_b_tea", 1), keys = t.log.map(e => e.keys || [e.path]);
    ok("Dad's tap: ONE targeted update (hold, pausedAt, pausedBy \"dad\", resumeOn / resumeLast cleared; today's plan row off)", t.log.length === 1 && t.log[0].op === "update" && !t.log[0].whole && J(keys[0].filter(k => k.indexOf("household/") === 0).sort()) === J(["household/jobs/c_b_tea/hold", "household/jobs/c_b_tea/pausedAt", "household/jobs/c_b_tea/pausedBy", "household/jobs/c_b_tea/resumeLast", "household/jobs/c_b_tea/resumeOn"]) && W.job("c_b_tea").pausedBy === "dad" && W.job("c_b_tea").hold === true && W.job("c_b_tea").pausedAt === FROM, t.log);
    ok("…Dad does not re-lay (Mom-only); Mom is asked \"Re-lay today too / Keep today\" when she is back", (W.R('HA_LS.removeItem("ha_kiosk"); haMomOn();'), W.R("hdAsking(_todayStr())") === true));
    ok("the toast: \"⏸ Pour the compost tea is paused. It is off every list until you resume it.\"", t.toast === "⏸ Pour the compost tea is paused. It is off every list until you resume it.", t.toast);
    W.R("haMomOff()"); const m1 = W.db.log.length;
    ok("a kid's device cannot resume it", W.R("chpResume('c_b_tea')") === null && W.db.log.length === m1 && W.job("c_b_tea").hold === true);
    ok("…and sees no ⏸ Paused list and no ▶ Resume (the card's banner shows the words only)", W.R("chpPersonHTML('kid_b')") === "" && W.R("chpTopHTML('c_b_tea')").indexOf("Paused since") >= 0 && W.R("chpTopHTML('c_b_tea')").indexOf("▶ Resume") < 0);
    ok("Mom sees the list and ▶ Resume", (W.R("haMomOn()"), W.R("chpPersonHTML('kid_b')").indexOf("⏸ Paused (1)") >= 0 && W.R("chpTopHTML('c_b_tea')").indexOf("▶ Resume") >= 0) && (W.R("haMomOff()"), true));
    W.R("haMomOn()");
    const t2 = await W.tap("c_b_tea", 0);
    ok("Mom's Resume: ONE update (hold, pausedAt, pausedBy removed; resumeOn, resumeLast, from)", t2.log.length === 1 && t2.log[0].op === "update" && J(t2.log[0].keys.slice().sort()) === J(["household/jobs/c_b_tea/from", "household/jobs/c_b_tea/hold", "household/jobs/c_b_tea/pausedAt", "household/jobs/c_b_tea/pausedBy", "household/jobs/c_b_tea/resumeLast", "household/jobs/c_b_tea/resumeOn"]) && !("hold" in W.job("c_b_tea")) && !("pausedAt" in W.job("c_b_tea")), t2.log);
    ok("not pausable: ☑️ once (held or not), as-needed, a rotation's row, a held chore, a retired one (no button, the tap does nothing)", ["o_shed", "o_rake", "c_b_lizard", "p_a_pick"].every(id => W.R("chpBtnHTML(" + J(id) + ")") === "" && W.R("chpPause(" + J(id) + ")") === null) && (W.R("hhJobs().c_a_vac.status='retired'"), W.R("chpPause('c_a_vac')") === null) && (W.R("hhJobs().c_a_vac.status='active'"), true));
    ok("pausing twice does nothing the second time", (await W.tap("c_c_beds", 1)).log.length >= 1 && (await W.tap("c_c_beds", 1)).log.length === 0); }

  // ── b–e: the main replay ──
  // 01-11 10:00 pause Dust (3d, done 01-11: 3 days left), the oven (14d, overdue), Straighten the beds and Toys in the bin (daily).
  // 01-12 10:00 kid_b has ticked the sink; pause the tea (Tue). 01-14 10:00 resume the beds (built: back 01-15). 01-16 05:00 (not built)
  // resume the toys (back today). 01-18 10:00 resume the tea (back Tue 01-19). 01-20 10:00 resume Dust and the oven.
  const EV = {}, CTL = await replay({ name: "control" }, "2027-01-24");
  const P = await replay({ name: "paused", skip: d => d === "2027-01-12" ? [["mom", "oven"]] : null,
    early: async (W, d) => { if (d === "2027-01-16") { await W.sched.run(W.clock.now); W.set(d, 5, 0); W.R("haMomOn()"); EV.toysBuilt = W.R("!!hdLive(_todayStr())"); EV.toys = await W.tap("c_c_toys", 0); EV.toysJob = W.job("c_c_toys"); } } },
    "2027-01-24", async (W, d) => {
      if (d === "2027-01-11") { EV.lists11 = W.onLists(); for (const id of ["c_c_dust", "c_c_beds", "c_c_toys"]) EV["p_" + id] = await W.tap(id, 1); EV.after11 = W.onLists(); draw(W, "person", 'hpSel="kid_c";'); await W.sched.run(W.clock.now + 3000); EV.person11 = draw(W, "person", 'hpSel="kid_c";'); }   // the first draw loads the chore history
      if (d === "2027-01-12") { await W.at(d, 16, 0);
        W.R('haMomOff(); tab="kids"; day=_todayDay;'); EV.sink = JSON.parse(W.R('JSON.stringify((function(){ var s=rtStepsFor("chores","kid_b")||[]; for(var i=0;i<s.length;i++) if(s[i]&&s[i].house&&s[i].label==="Wipe the bathroom sink"){ toggleRtStep("chores","kid_b",i); return i; } return -1; })())')); await W.sched.run(W.clock.now + 2000); W.R("haMomOn()");
        EV.bank12 = W.bank(); EV.before = W.stored(d); EV.lists12 = W.onLists(); EV.sinkDone = W.R('rtDoneOn("chores","kid_b",day,' + EV.sink + ')');
        EV.card12 = card(W, "c_b_tea"); EV.tea = await W.tap("c_b_tea", 1); EV.after = W.stored(d); EV.bank12b = W.bank(); EV.lists12b = W.onLists();
        W.R('tab="kids"; day=_todayDay;'); EV.sinkStill = JSON.parse(W.R('JSON.stringify((function(){ var s=rtStepsFor("chores","kid_b")||[], o=[]; s.forEach(function(st,i){ if(st&&st.house) o.push([st.label,rtDoneOn("chores","kid_b",day,i)]); }); return o; })())'));
        EV.pageCard = card(W, "c_b_tea"); EV.pagePerson = draw(W, "person", 'hpSel="kid_b";'); EV.pageGrid = JSON.parse(W.R('JSON.stringify(hhRoomList().map(function(x){ return x[0]; }).concat(["__none"]))')).map(r => draw(W, "rooms", 'hhRmSel="' + r + '"; HH_LANES.forEach(function(L){ hhRmLane["' + r + '|"+L[0]]=true; });')).join("\n"); EV.pageRules = W.R('hcRulesHTML("__none",Object.keys(hhJobs()).filter(function(id){ return !hhJobs()[id].room&&hhJobs()[id].status!=="retired"; }))'); EV.pageAll = drawAll(W).join("\n");
        EV.rooms = draw(W, "rooms"); EV.grid = JSON.parse(W.R('JSON.stringify((function(){ var R=Object.keys(hhJobs()).map(function(id){ return hhJobs()[id].room; }).filter(Boolean); return R; })())'));
        W.R('haMomOff()'); EV.personKid = draw(W, "person", 'hpSel="kid_b";'); W.R('haMomOn()');
        EV.hp12 = JSON.parse(W.R('JSON.stringify(hpRun().map(function(p){ var o={}, J=hhJobs(); Object.keys(p.plan).forEach(function(id){ if(p.plan[id].house&&hdManaged(J[id])) o[id]=p.plan[id].who; }); var q={}; Object.keys(o).sort().forEach(function(k){ q[k]=o[k]; }); return {iso:p.iso,plan:q}; }))')); }
      if (d === "2027-01-13") { EV.ovenBefore = W.has(d, "m_oven"); EV.ovenRow = JSON.parse(J(((W.hd(d) || {}).plan || {}).m_oven || ((W.hd(d) || {}).wait || {}).m_oven || null)); EV.ovenP = await W.tap("m_oven", 1); EV.ovenAfter = W.has(d, "m_oven"); EV.cad = JSON.parse(W.R("JSON.stringify(hhEditSet('c_b_tea','cad','wk:1,3'))")); await W.sched.run(W.clock.now + 2000); EV.cadJob = W.job("c_b_tea"); EV.cadBack = W.R("hhEditSet('c_b_tea','cad','wk:1,4')"); await W.sched.run(W.clock.now + 2000); EV.cadJob2 = W.job("c_b_tea"); }
      if (d === "2027-01-14") { EV.beds = await W.tap("c_c_beds", 0); EV.bedsJob = W.job("c_c_beds"); W.R("hdRelay(_todayStr())"); await W.sched.run(W.clock.now + 3000); EV.bedsRelay = W.has(d, "c_c_beds"); }
      if (d === "2027-01-15") EV.lists15 = W.onLists();
      if (d === "2027-01-18") { EV.teaR = await W.tap("c_b_tea", 0); EV.teaJob = W.job("c_b_tea"); EV.cardR = card(W, "c_b_tea");
        EV.hp18 = JSON.parse(W.R('JSON.stringify(hpRun().map(function(p){ var o={}, J=hhJobs(); Object.keys(p.plan).forEach(function(id){ if(p.plan[id].house&&hdManaged(J[id])) o[id]=p.plan[id].who; }); var q={}; Object.keys(o).sort().forEach(function(k){ q[k]=o[k]; }); return {iso:p.iso,plan:q}; }))'));
        EV.tom18 = W.R("hpTomorrowHTML()"); }
      if (d === "2027-01-20") { EV.dustR = await W.tap("c_c_dust", 0); EV.dustJob = W.job("c_c_dust"); EV.ovenR = await W.tap("m_oven", 0); EV.ovenJob = W.job("m_oven"); EV.need = [W.R('hhNeedPct(hhJobs().m_oven)'), W.R('(_hfNeedOf("m_oven",hhJobs().m_oven)||{}).pct'), W.R('hhNeedPct(Object.assign({},hhJobs().m_oven,{resumeLast:null}))')];
        EV.hp20 = JSON.parse(W.R('JSON.stringify(hpRun().map(function(p){ var o={}, J=hhJobs(); Object.keys(p.plan).forEach(function(id){ if(p.plan[id].house&&hdManaged(J[id])) o[id]=p.plan[id].who; }); var q={}; Object.keys(o).sort().forEach(function(k){ q[k]=o[k]; }); return {iso:p.iso,plan:q}; }))')); }
    });
  console.log("  (replays done in " + Math.round((Date.now() - T0) / 1000) + " s)");

  console.log("b. a mid-day pause of a set-day kid chore (Pour the compost tea, Tue 01-12 at 4 PM)");
  { const before = EV.before, after = EV.after, kidB = s => Object.keys(s.plan).filter(id => s.plan[id].who === "kid_b").sort();
    ok("before: the tea is on kid_b's plan today and Wipe the windows did not fit (over)", !!before.plan.c_b_tea && before.plan.c_b_tea.who === "kid_b" && !!(before.over || {}).c_b_win && !before.plan.c_b_win, [kidB(before), before.over]);
    ok("Mom's tap: the first update is the job's fields plus today's plan row (one targeted update)", EV.tea.log[0].op === "update" && J(EV.tea.log[0].keys.slice().sort()) === J(["houseDay/2027-01-12/plan/c_b_tea", "household/jobs/c_b_tea/hold", "household/jobs/c_b_tea/pausedAt", "household/jobs/c_b_tea/pausedBy", "household/jobs/c_b_tea/resumeLast", "household/jobs/c_b_tea/resumeOn"]), EV.tea.log[0]);
    ok("…then 🔁 Re-lay today (nothing else was waiting): only today's changed paths and built/sig", EV.tea.log.slice(1).every(e => (e.keys || [e.path]).every(k => k.indexOf("houseDay/2027-01-12/") === 0)) && EV.tea.log.some(e => (e.keys || []).indexOf("houseDay/2027-01-12/built/sig") >= 0), EV.tea.log.slice(1));
    ok("after: the tea is nowhere in today's stored plan (plan, over, wait, grabs)", !after.plan.c_b_tea && !(after.over || {}).c_b_tea && !(after.wait || {}).c_b_tea && !(after.grabs || {}).c_b_tea);
    ok("the freed 10 minutes went to the next chore in line: Wipe the windows is on kid_b's plan, nothing of kid_b's over", !!after.plan.c_b_win && after.plan.c_b_win.who === "kid_b" && after.plan.c_b_win.late === 0 && !Object.keys(after.over || {}).some(id => (after.over[id].turn || "") === "kid_b"), [kidB(after), after.over]);
    ok("kid_b's lists: the tea was there before, gone after; the windows now there", EV.lists12.kids.indexOf("kid_b chores plan Pour the compost tea") >= 0 && EV.lists12b.kids.indexOf("kid_b chores plan Pour the compost tea") < 0 && EV.lists12b.kids.indexOf("kid_b chores plan Wipe the windows") >= 0 && EV.lists12.kids.indexOf("kid_b chores plan Wipe the windows") < 0, [EV.lists12.kids.filter(x => /kid_b/.test(x)), EV.lists12b.kids.filter(x => /kid_b/.test(x))]);
    ok("the sink kid_b ticked before the pause is still ticked after (no tick moved, no tick lost)", EV.sinkDone === true && J(EV.sinkStill.find(x => x[0] === "Wipe the bathroom sink")) === J(["Wipe the bathroom sink", true]) && EV.sinkStill.filter(x => x[1]).length === 1, EV.sinkStill);
    ok("the pause paid or took nothing (the bank the same just before and just after)", J(EV.bank12) === J(EV.bank12b) && EV.bank12.length > 0);
    ok("the toast names it", EV.tea.toast === "⏸ Pour the compost tea is paused. It is off every list until you resume it.", EV.tea.toast);
    const miss = P.rlog(["miss", "zero", "amz"]).filter(x => /tea|compost/i.test(x.key + " " + (x.label || "")));
    ok("nothing missed for it, ever: no \"not done\" line, no zero-daily, no drop for the tea in the whole replay", miss.length === 0 && !P.bank().some(b => PEN.test(b.id) && /c_b_tea/.test(b.id)), miss);
    ok("Fri 01-15 (a set day while paused): not on any stored plan, not on any list", W_none(P, "c_b_tea", days("2027-01-13", "2027-01-18")) && EV.lists15.kids.join("|").indexOf("compost") < 0);
    const kb = P.bank().filter(b => b.kid === "kid_b" && PEN.test(b.id)).map(b => b.id), kc = CTL.bank().filter(b => b.kid === "kid_b" && PEN.test(b.id)).map(b => b.id);
    ok("kid_b's star costs (drops, zero-dailies) = the control world's (where the tea was never paused and always done)", J(kb) === J(kc), [kb, kc]);
    ok("no pay for the tea while it was paused (01-12 … 01-18), pay again once done after Resume", !P.bank().some(b => /compost tea/.test(b.note || "") && b.iso >= "2027-01-12" && b.iso < "2027-01-19T12") && P.bank().some(b => /compost tea/.test(b.note || "") && b.iso > "2027-01-19"), P.bank().filter(b => /compost tea/.test(b.note || "")).map(b => b.ts));
  }
  console.log("b2. the plan off: kid_b's own Chores list keeps its places (ticks are kept by place), and its 🔥 streak");
  { const steps = W => JSON.parse(W.R('JSON.stringify((rtStepsFor("chores","kid_b",false,_todayDay)||[]).map(function(s,i){ return s?[s.label,s.cad,rtDoneOn("chores","kid_b",day,i)]:null; }))'));
    const ticks = W => JSON.parse(W.R('JSON.stringify(Object.keys(slState).filter(function(k){ return k.indexOf(activeWk()+"_"+day+"_kid_b_")===0&&slState[k]&&slState[k].done; }).sort())'));
    const run = async (pause) => { const W = await world({ name: pause ? "off pause" : "off control", off: true }), st = {};
      for (const d of days(FROM, "2027-01-16")) { await W.at(d, 7, 0);
        if (d === "2027-01-12") { await W.at(d, 16, 0); W.R('haMomOff(); tab="kids"; day=_todayDay;');
          for (const lb of ["Wipe the bathroom sink", "Wipe the windows"]) { W.R('(function(){ var s=rtStepsFor("chores","kid_b")||[]; for(var i=0;i<s.length;i++) if(s[i]&&s[i].label===' + J(lb) + '){ toggleRtStep("chores","kid_b",i); return; } })()'); await W.sched.run(W.clock.now + 500); }
          W.R('haMomOn(); tab="kids"; day=_todayDay;'); W.s0 = steps(W); W.k0 = ticks(W);
          if (pause) W.tp = await W.tap("c_b_tea", 1); W.R('tab="kids"; day=_todayDay;'); W.s1 = steps(W); W.k1 = ticks(W); }
        if (d === "2027-01-15") { W.R('tab="kids"; day=_todayDay;'); W.fri = steps(W); }
        await W.at(d, 20, 30); await W.tickAll(); await W.sched.run(W.clock.now + 3000); W.R('tab="kids"; day=_todayDay;'); st[d] = W.R('lsStreak("chores","kid_b")'); }
      W.st = st; return W; };
    const Q = await run(true), Q0 = await run(false), at = (a, lb) => a.findIndex(x => x && x[0] === lb);
    ok("before the tap: the sink and the windows ticked, the tea a plain Tue + Fri row between them", Q.s0[at(Q.s0, "Wipe the bathroom sink")][2] === true && Q.s0[at(Q.s0, "Wipe the windows")][2] === true && at(Q.s0, "Pour the compost tea") >= 0 && at(Q.s0, "Pour the compost tea") < at(Q.s0, "Wipe the windows") && Q.s0[at(Q.s0, "Pour the compost tea")][1] === "wk:1,4", Q.s0);
    ok("after: the tea keeps its place, hidden (\"none\"); every other row keeps its place, and its tick", Q.s1.length === Q.s0.length && Q.s1.every((x, i) => x[0] === Q.s0[i][0] && (x[0] === "Pour the compost tea" ? x[1] === "none" && x[2] === false : x[1] === Q.s0[i][1] && x[2] === Q.s0[i][2])), [Q.s0, Q.s1]);
    ok("…the stored ticks are the same keys (nothing re-keyed, nothing paid twice)", J(Q.k0) === J(Q.k1) && Q.k0.length === 2, [Q.k0, Q.k1]);
    ok("with the plan off the tap writes only the job's fields (no houseDay)", Q.tp.log.length === 1 && Q.tp.log[0].keys.every(k => k.indexOf("household/jobs/c_b_tea/") === 0), Q.tp.log);
    ok("Fri 01-15: the tea is hidden on kid_b's list (a set day while paused)", (Q.fri[at(Q.fri, "Pour the compost tea")] || [])[1] === "none" && (Q0.fri[at(Q0.fri, "Pour the compost tea")] || [])[1] === "wk:1,4");
    ok("kid_b's 🔥 Chores streak each evening 01-11 … 01-16 = the world with no pause (the paused days break nothing): " + J(Object.values(Q.st)), J(Q.st) === J(Q0.st) && Q.st["2027-01-16"] >= 5, [Q.st, Q0.st]);
    ok("…and nothing in the ledger for the tea (no \"not done\" line, no zero-daily)", Q.rlog(["miss", "zero", "amz"]).filter(x => /tea|compost/i.test(x.key + " " + (x.label || ""))).length === 0 && !Q.bank().some(b => PEN.test(b.id) && /tea/.test(b.id + (b.note || "")))); }
  function W_none(W, id, ds) { return ds.every(d => W.has(d, id).length === 0); }

  console.log("c. Resume days later: back on its next set day, late 0");
  { ok("resumed Mon 01-18 at 10:00 (today built): resumeOn Tue 01-19, lastDone not written (still 01-08)", EV.teaJob.resumeOn === "2027-01-19" && EV.teaJob.lastDone === "2027-01-08" && !EV.teaJob.hold && !EV.teaJob.pausedAt, EV.teaJob);
    ok("the toast: \"▶ Pour the compost tea is back. Next turn Tue 1/19.\"", EV.teaR.toast === "▶ Pour the compost tea is back. Next turn Tue 1/19.", EV.teaR.toast);
    ok("not on 01-18 (the day of the Resume)", P.has("2027-01-18", "c_b_tea").length === 0);
    ok("Tue 01-19: on kid_b's plan, late 0, came due that day (since 01-19), not carried", !!P.plan("2027-01-19").c_b_tea && P.plan("2027-01-19").c_b_tea.late === 0 && P.hd("2027-01-19").plan.c_b_tea.since === "2027-01-19" && P.plan("2027-01-19").c_b_tea.who === "kid_b", P.hd("2027-01-19").plan.c_b_tea);
    ok("…and Fri 01-22 again, as before the pause (the control has it on the same days)", !!P.plan("2027-01-22").c_b_tea && !!CTL.plan("2027-01-22").c_b_tea && !!CTL.plan("2027-01-19").c_b_tea);
    ok("from Tue 01-19 on, the tea is on the same days as in the control world, late 0 each time", J(days("2027-01-19", "2027-01-24").filter(d => P.plan(d).c_b_tea && P.plan(d).c_b_tea.late === 0)) === J(days("2027-01-19", "2027-01-24").filter(d => CTL.plan(d).c_b_tea)) && J(days("2027-01-19", "2027-01-24").filter(d => P.plan(d).c_b_tea)) === J(["2027-01-19", "2027-01-22"]), days("2027-01-19", "2027-01-24").map(d => [d, P.plan(d).c_b_tea, CTL.plan(d).c_b_tea]));
    ok("the card on 01-18 after Resume: no \"Paused since\", the \"⏸ Pause\" button back", EV.cardR.indexOf("Paused since") < 0 && EV.cardR.indexOf("⏸ Pause</button>") >= 0); }

  console.log("d. every-N: the time it had left");
  { ok("Dust the shelves (every 3 days, done 01-11, paused 01-11 with 3 days left), resumed 01-20: due 01-23 (3 days after)", EV.dustJob.resumeOn === "2027-01-21" && EV.dustJob.lastDone === "2027-01-11" && EV.dustJob.resumeLast === "2027-01-20" && days("2027-01-12", "2027-01-22").every(d => !P.plan(d).c_c_dust) && !!P.plan("2027-01-23").c_c_dust && P.plan("2027-01-23").c_c_dust.late === 0, [EV.dustJob, days("2027-01-12", "2027-01-24").filter(d => P.plan(d).c_c_dust)]);
    ok("…the toast says \"Next turn Sat 1/23\"", /Next turn Sat 1\/23\.$/.test(EV.dustR.toast), EV.dustR.toast);
    ok("Clean the oven (every 14 days, overdue when paused 01-13), resumed 01-20: due 01-21, late 0 (not first by the score); lastDone kept", EV.ovenJob.resumeOn === "2027-01-21" && !!P.plan("2027-01-21").m_oven && P.plan("2027-01-21").m_oven.late === 0 && P.has("2027-01-20", "m_oven").length === 0 && EV.ovenJob.lastDone === "2026-12-29" && days("2027-01-14", "2027-01-20").every(d => P.has(d, "m_oven").length === 0), [EV.ovenJob, P.hd("2027-01-21") && P.hd("2027-01-21").plan.m_oven]);
    ok("…on 01-13 before the pause it was carried late or waiting (the check bites), and the tap took it off", EV.ovenBefore.length > 0 && (EV.ovenRow && (EV.ovenRow.late > 0 || EV.ovenBefore.indexOf("wait") >= 0)) && EV.ovenAfter.length === 0, [EV.ovenBefore, EV.ovenRow, EV.ovenAfter]);
    ok("…Mom's list: the oven was not done 01-12 and nothing about it went to the ledger (no \"not done\" line, no drop)", P.rlog(["miss", "zero", "amz"]).filter(x => /oven/i.test(x.key + " " + (x.label || ""))).length === 0 && days("2027-01-13", "2027-01-24").every(d => !((P.hd(d) || {}).miss || {}).m_oven));
    ok("…and the need meter reads the new clock right after Resume: under 100% (not late), the same in house.js's fast copy; " + J(EV.need), EV.need[0] < 100 && EV.need[1] === EV.need[0] && EV.need[2] > 100, EV.need); }

  console.log("e. daily: back tomorrow, or today if resumed before today's plan is built");
  { ok("Straighten the beds resumed 01-14 at 10:00 (built): resumeOn 01-15; from 01-15", EV.bedsJob.resumeOn === "2027-01-15" && EV.bedsJob.from === "2027-01-15", EV.bedsJob);
    ok("…\"Re-lay today\" on 01-14 after it does not put it on today (resumeOn holds)", EV.bedsRelay.length === 0, EV.bedsRelay);
    ok("…on 01-15's plan, late 0", !!P.plan("2027-01-15").c_c_beds && P.plan("2027-01-15").c_c_beds.late === 0);
    ok("…not on 01-12, 01-13, 01-14 (paused)", W_none(P, "c_c_beds", ["2027-01-12", "2027-01-13", "2027-01-14"]));
    ok("Toys in the bin resumed 01-16 at 5:00 (today not built yet): resumeOn 01-16, \"Next turn Sat 1/16\"", EV.toysBuilt === false && EV.toysJob.resumeOn === "2027-01-16" && /Next turn Sat 1\/16\.$/.test(EV.toys.toast), [EV.toysBuilt, EV.toysJob, EV.toys.toast]);
    ok("…on 01-16's plan, late 0", !!P.plan("2027-01-16").c_c_toys && P.plan("2027-01-16").c_c_toys.late === 0); }

  console.log("f. a turn carried or waiting when paused just ends");
  // kid_b leaves the tea AND the windows undone on Tue 01-12; on Wed 01-13 both are carried, and kid_b's 25 minutes hold only one of them
  // (kid_b's limit is 15 minutes that morning, so at least one waits, unseen). Mom pauses the waiting one first, then the other.
  { const SK = d => d === "2027-01-12" ? [["kid_b", "Pour the compost tea"], ["kid_b", "Wipe the windows"]] : null, TW = ["c_b_tea", "c_b_win"], X = {};
    const early = async (W, d) => { if (d === "2027-01-13") { await W.sched.run(W.clock.now); W.set(d, 5, 0); W.R('householdData.people=Object.assign({},householdData.people,{kid_b:{school:15,weekend:15}}); db.ref("household/people/kid_b").set({school:15,weekend:15});'); await W.sched.run(W.clock.now + 2000); } };
    const F = await replay({ name: "carried", skip: SK, early }, "2027-01-20", async (W, d) => {
      if (d !== "2027-01-13") return; X.before = {}; TW.forEach(id => { X.before[id] = W.has(d, id); });
      X.order = TW.slice().sort((a, b) => (X.before[b].indexOf("wait") >= 0) - (X.before[a].indexOf("wait") >= 0)); X.taps = [];
      for (const id of X.order) X.taps.push(await W.tap(id, 1));
      X.after = {}; TW.forEach(id => { X.after[id] = W.has(d, id); }); X.lists = W.onLists(); });
    const C2 = await replay({ name: "carried control", skip: SK, early }, "2027-01-20");
    const w = X.order[0], c = X.order[1], seen = (W, id) => W.rlog(["miss", "zero", "amz"]).filter(x => (id === "c_b_tea" ? /compost/i : /windows/i).test(x.key + " " + (x.label || ""))).length > 0 || W.bank().some(b => PEN.test(b.id) && b.id.indexOf(id) >= 0) || days("2027-01-13", "2027-01-20").some(d => ((W.hd(d) || {}).miss || {})[id]);
    ok("before the taps on 01-13: " + w + " waits, " + c + " is carried or waits too (the check bites)", X.before[w].indexOf("wait") >= 0 && (X.before[c].indexOf("plan") >= 0 || X.before[c].indexOf("wait") >= 0), X.before);
    ok("the tap on the waiting one: its wait row comes off in the same first update", X.taps[0].log[0].keys.indexOf("houseDay/2027-01-13/wait/" + w) >= 0, X.taps[0].log[0].keys);
    ok("the tap on the other: its plan or wait row comes off in the same first update", X.taps[1].log[0].keys.some(k => k === "houseDay/2027-01-13/plan/" + c || k === "houseDay/2027-01-13/wait/" + c), X.taps[1].log[0].keys);
    ok("after: neither is on today's plan, wait or over, nor on kid_b's lists", TW.every(id => X.after[id].length === 0) && !/compost|windows/i.test(X.lists.kids.join("|")), [X.after, X.lists.kids]);
    ok("nothing in the ledger for either on any day after (no \"not done\", no zero-daily, no drop, no miss row)", TW.every(id => !seen(F, id)), TW.map(id => F.bank().filter(b => b.id.indexOf(id) >= 0)));
    ok("…while the same world without the pause does count them (the check bites)", TW.some(id => seen(C2, id)) || days("2027-01-13", "2027-01-20").some(d => TW.some(id => ((C2.hd(d) || {}).plan || {})[id] && C2.hd(d).plan[id].late > 0)), "no sign in the control");
    const pen = W => W.bank().filter(b => b.kid === "kid_b" && PEN.test(b.id) && !TW.some(id => b.id.indexOf(id) >= 0)).map(b => b.id);
    ok("kid_b's other star costs are the control's", J(pen(F)) === J(pen(C2)), [pen(F), pen(C2)]); }

  console.log("g. ☑️ Once: a once-job's hold is not a pause");
  { const W = await world({ name: "once" }); await W.at(FROM, 9, 0);
    const c = card(W, "o_shed");
    ok("a held once-job: no \"Paused since\", no ▶ Resume, no ⏸ Pause on its card", c.length > 200 && c.indexOf("Paused since") < 0 && c.indexOf("▶ Resume") < 0 && c.indexOf("⏸ Pause") < 0);
    ok("…not in Dad's By person \"⏸ Paused\" list; not tagged on any page", W.R("chpPersonHTML('dad')") === "" && W.R("chpTag('o_shed')") === "" && W.R("chpIs(hhJobs().o_shed)") === false);
    ok("…chpPause / chpResume leave it alone", W.R("chpPause('o_shed')") === null && W.R("chpResume('o_shed')") === null && W.job("o_shed").hold === true && !("pausedAt" in W.job("o_shed")));
    const W0 = await world({ name: "once before", base: true }); await W0.at(FROM, 9, 0);
    ok("its card is byte-identical to the app before's", card(W0, "o_shed") === c);
    W.R("hhEditSet('o_shed','cad','3d')"); await W.sched.run(W.clock.now + 2000);
    ok("a cadence change from once still clears its hold (hhEditSet, as before)", !("hold" in W.job("o_shed")) && W.job("o_shed").cad === "3d", W.job("o_shed")); }

  console.log("h. a cadence change while paused keeps it paused");
  { ok("Tue+Fri → Tue+Thu on 01-13: the hold, pausedAt and pausedBy stay; chpIs still true", EV.cadJob.cad === "wk:1,3" && EV.cadJob.hold === true && EV.cadJob.pausedAt === "2027-01-12" && EV.cadJob.pausedBy === "mom", EV.cadJob);
    ok("…and back to Tue+Fri: still paused (nothing of it on 01-14 or 01-15)", EV.cadJob2.cad === "wk:1,4" && EV.cadJob2.hold === true && W_none(P, "c_b_tea", ["2027-01-14", "2027-01-15"]), EV.cadJob2); }

  console.log("i. 👤 By person and the room pages");
  { ok("the card while paused: \"⏸ Paused since Tue 1/12\" with \"▶ Resume\", no \"⏸ Pause\"", EV.pageCard.indexOf("⏸ Paused since Tue 1/12") >= 0 && EV.pageCard.indexOf("Off every list. Nothing counts as missed while it is paused.") >= 0 && EV.pageCard.indexOf("▶ Resume</button>") >= 0 && EV.pageCard.indexOf("⏸ Pause</button>") < 0, EV.pageCard.slice(0, 300));
    ok("before the pause the card had \"⏸ Pause\"", EV.card12.indexOf("⏸ Pause</button>") >= 0 && EV.card12.indexOf("Paused since") < 0);
    ok("👤 By person, kid_b (Mom): \"⏸ Paused (1)\", the tea, \"since Tue 1/12\", \"▶ Resume\"", EV.pagePerson.indexOf("⏸ Paused (1)") >= 0 && EV.pagePerson.indexOf("since Tue 1/12") >= 0 && EV.pagePerson.indexOf("chpTap('c_b_tea',0)") >= 0 && EV.pagePerson.indexOf("off every list until you resume it") >= 0, EV.pagePerson.slice(0, 200));
    ok("👤 By person with Mom off: no Paused list, no Resume", EV.personKid.indexOf("⏸ Paused (") < 0 && EV.personKid.indexOf("chpTap(") < 0);
    ok("the room pages' grids tag each of the 4 paused chores grey \"⏸ Paused\" once (column titles)", count(EV.pageGrid, "⏸ Paused</span></th>") === 4, count(EV.pageGrid, "⏸ Paused</span>"));
    ok("⚙ Rules tags it grey \"⏸ Paused\"", EV.pageRules.indexOf("⏸ Paused</span>") >= 0, EV.pageRules.length);
    ok("🏠 Whole house: \"⏸ n paused\" on the rooms' lines, 4 in all (the tea, Dust, the beds, the toys)", (EV.rooms.match(/⏸ \d+ paused/g) || []).reduce((a, x) => a + parseInt(x.slice(2), 10), 0) === 4, (EV.rooms.match(/⏸ \d+ paused/g) || []));
    ok("Mom's By person on 01-11 for kid_c: \"⏸ Paused (3)\" (Dust, the beds, the toys)", EV.person11.indexOf("⏸ Paused (3)") >= 0, EV.person11.slice(0, 300)); }

  console.log("j. the look-ahead agrees with what gets built");
  { const built = (W, d) => { const o = {}; Object.entries(W.plan(d)).forEach(([id, x]) => { o[id] = x.who; }); return o; };
    const cmp = (run, a, b) => days(a, b).filter(d => { const p = run.find(x => x.iso === d); return !p || J(built(P, d)) !== J(p.plan); });
    const s12 = cmp(EV.hp12, "2027-01-13", "2027-01-14"), s18 = cmp(EV.hp18, "2027-01-19", "2027-01-20"), s20 = cmp(EV.hp20, "2027-01-21", "2027-01-24");
    ok("hpRun made 01-12 after the pause: the tea is on none of its days before Resume", EV.hp12.every(p => !p.plan.c_b_tea));
    ok("hpRun made 01-12: 01-13 and 01-14 agree with what was built (who gets which chore)", s12.length === 0, s12.map(d => [d, built(P, d), (EV.hp12.find(x => x.iso === d) || {}).plan]).slice(0, 1));
    ok("hpRun made 01-18 after the Resume: the tea first on Tue 01-19, then Fri 01-22", J(EV.hp18.filter(p => p.plan.c_b_tea).map(p => p.iso).slice(0, 2)) === J(["2027-01-19", "2027-01-22"]), EV.hp18.filter(p => p.plan.c_b_tea).map(p => p.iso));
    ok("hpRun made 01-18: 01-19 and 01-20 (up to the next Resume) agree with what was built", s18.length === 0, s18.map(d => [d, built(P, d), (EV.hp18.find(x => x.iso === d) || {}).plan]).slice(0, 1));
    ok("hpRun made 01-20 after Dust and the oven are resumed: 01-21 … 01-24 agree with what was built (the oven first on 01-21, Dust first on 01-23)", s20.length === 0 && EV.hp20.filter(p => p.plan.m_oven)[0].iso === "2027-01-21" && EV.hp20.filter(p => p.plan.c_c_dust)[0].iso === "2027-01-23", s20.map(d => [d, built(P, d), (EV.hp20.find(x => x.iso === d) || {}).plan]).slice(0, 1));
    ok("🔭 Tomorrow on 01-18 lists the tea for kid_b", EV.tom18.indexOf("Pour the compost tea") >= 0, EV.tom18.slice(0, 400)); }

  // ── k. nothing paused: 60 days and every tab = the app before ──
  console.log("k. nothing paused: 60 stored days and every Household tab byte-identical to the app before");
  { const to = add(FROM, 59), pages = { now: {}, before: {} }, at = [FROM, add(FROM, 20), add(FROM, 45), to];
    const mk = async (base) => { const W = await world({ name: base ? "k before" : "k now", base }); const key = base ? "before" : "now";
      for (const d of days(FROM, to)) { await W.at(d, 7, 0); if (at.includes(d)) { pages[key][d] = drawAll(W); W.R('householdData.meta=Object.assign({},householdData.meta,{engine:{mode:"preview",on:"2026-11-09"}}); _hpMemo=null;'); pages[key][d] = pages[key][d].concat(drawAll(W)); W.R('householdData.meta=Object.assign({},householdData.meta,{engine:{mode:"on",on:"2026-11-09"}}); _hpMemo=null;'); }
        if (d.slice(8) % 3 && !(d >= "2027-02-15" && d <= "2027-02-19")) { await W.at(d, 20, 30); await W.tickAll(); } }
      return W; };
    const N = await mk(false), O = await mk(true), ds = days(FROM, to), diff = ds.filter(d => J(N.stored(d)) !== J(O.stored(d)));
    ok("60 stored days " + FROM + " … " + to + " identical (plan, over, miss, wait, grabs, done)", diff.length === 0 && ds.every(d => N.hd(d)), diff);
    ok("…and they carry and drop (the replay is not trivially clean)", ds.some(d => (N.stored(d) || {}).miss) && ds.some(d => Object.values((N.stored(d) || {}).plan || {}).some(x => x.late > 0)));
    ok("the click-off log's misses, the bank and the job table identical", J(N.rlog(["miss", "zero", "amz"])) === J(O.rlog(["miss", "zero", "amz"])) && J(N.bank().map(b => [b.kid, b.id, b.amount])) === J(O.bank().map(b => [b.kid, b.id, b.amount])) && J(N.db.get("household/jobs")) === J(O.db.get("household/jobs")));
    const pd = at.map(d => [d, pages.now[d].filter((h, i) => h !== pages.before[d][i]).map(h => h.split("\n")[0])]).filter(x => x[1].length);
    ok("every Household tab (" + (TABS.length + 3) + " views, plan on and preview) on 4 days byte-identical, Mom on (the ⏸ Pause button is on the card only)", pd.length === 0 && at.every(d => pages.now[d].length === 2 * (TABS.length + 3) && pages.now[d].every(h => h.indexOf(" ERROR ") < 0 && h.length > 100)), pd);
    ok("the chore card itself differs only by the ⏸ Pause button", (function () { const a = card(N, "c_b_tea"), b = card(O, "c_b_tea"), btn = N.R("chpBtnHTML('c_b_tea')"); return btn.indexOf("⏸ Pause") >= 0 && a !== b && a.replace(btn, "") === b; })()); }

  // ── l. an older page ──
  console.log("l. an older page (index.html without CHOREPAUSE) + this house.js: every Household tab draws, as the app before draws it");
  { const pj = { jobs: { c_b_tea: { hold: true, pausedAt: "2027-01-12", pausedBy: "mom" } } };
    const OLD = await world(Object.assign({ name: "old page", base: true, newHouse: true }, pj)), MAIN = await world(Object.assign({ name: "main", base: true }, pj));
    const p = { old: {}, main: {} };
    for (const d of [FROM, "2027-01-13"]) { for (const [k, W] of [["old", OLD], ["main", MAIN]]) { await W.at(d, 7, 0); p[k][d] = drawAll(W).concat([card(W, "c_b_tea"), card(W, "c_a_vac")]); W.R('householdData.meta=Object.assign({},householdData.meta,{engine:{mode:"preview",on:"2026-11-09"}}); _hpMemo=null;'); p[k][d] = p[k][d].concat(drawAll(W)); W.R('householdData.meta=Object.assign({},householdData.meta,{engine:{mode:"on",on:"2026-11-09"}}); _hpMemo=null;'); } }
    const all = Object.keys(p.old).reduce((a, d) => a.concat(p.old[d]), []);
    ok("no tab throws or shows the Refresh note (" + all.length + " draws on 2 days, plan on and preview, two cards)", all.every(h => h.indexOf(" ERROR ") < 0 && h.indexOf("This part of Household could not open.") < 0 && h.length > 100), all.filter(h => h.indexOf(" ERROR ") >= 0 || h.indexOf("This part of Household could not open.") >= 0).map(h => h.slice(0, 200)));
    ok("…byte-identical to the app before's own house.js on that page (a chore paused by a newer device included)", Object.keys(p.old).every(d => J(p.old[d]) === J(p.main[d])), Object.keys(p.old).map(d => p.old[d].filter((h, i) => h !== p.main[d][i]).map(h => h.split("\n")[0])));
    ok("…on that older page a paused chore reads as held (never handed out)", OLD.has(FROM, "c_b_tea").length === 0 && OLD.has("2027-01-12", "c_b_tea").length === 0); }

  // ── m. ✓ Done… (DONEON) meets ⏸ Pause ──
  console.log("m. ✓ Done… on a paused chore: it shows, the done is kept, the pause stays, ▶ Resume counts from it");
  { const paths = (W, m) => W.db.log.slice(m).reduce((a, e) => a.concat(e.op === "update" ? e.keys.map(k => (e.path ? e.path + "/" + k : k)) : [e.path]), []).filter(p => /^(household|houseDay|momday|dadday|routine|bank)|(^|\/)sl(\/|$)/.test(p)).sort();
    const done = async (W, id, iso) => { W.R('tab="moms-plan";'); const m = W.db.log.length; const r = JSON.parse(W.R("JSON.stringify(doneOnSave('job'," + J(id) + "," + J(iso) + "))") || "null"); await W.sched.run(W.clock.now + 3000); return { r, paths: paths(W, m) }; };
    const mRun = async (tea) => { const W = await world({ name: tea ? "m paused" : "m twin" }), EV = {};
      for (const d of days(FROM, "2027-01-26")) { await W.at(d, 7, 0);
        if (d === FROM) { await W.at(d, 9, 0); ["c_b_win", "c_c_dust", "m_oven"].concat(tea ? ["c_b_tea"] : []).forEach(id => W.R("chpPause(" + J(id) + ")")); await W.sched.run(W.clock.now + 3000); }
        if (d === "2027-01-12") { await W.at(d, 10, 0); W.R('tab="moms-plan";'); EV.card = card(W, "c_b_win"); EV.has = W.R("doneOnHas('job','c_b_win')"); EV.dust = await done(W, "c_c_dust", d); EV.dustJob = W.job("c_c_dust"); }
        if (d === "2027-01-13") { await W.at(d, 10, 0); EV.oven = await done(W, "m_oven", d); EV.ovenJob = W.job("m_oven"); }
        if (d === "2027-01-14") { await W.at(d, 10, 0); EV.win = await done(W, "c_b_win", d); EV.winJob = W.job("c_b_win"); EV.lists14 = W.onLists(); }
        if (d === "2027-01-15") { await W.at(d, 10, 0); EV.rWin = await W.tap("c_b_win", 0); }
        if (d === "2027-01-18") { await W.at(d, 10, 0); EV.tea = await done(W, "c_b_tea", d); if (tea) EV.rTea = await W.tap("c_b_tea", 0); }
        if (d === "2027-01-20") { await W.at(d, 10, 0); EV.rDust = await W.tap("c_c_dust", 0); EV.rOven = await W.tap("m_oven", 0); }
        await W.at(d, 20, 30); await W.tickAll(); }
      W.EV = EV; return W; };
    const M = await mRun(true), T = await mRun(false), EV = M.EV, row = (W, id, a, b) => days(a, b).filter(d => W.plan(d)[id]).map(d => [d, W.plan(d)[id].who, W.plan(d)[id].late]);
    ok("a paused chore's card (Mom) still has \"✓ Done…\", beside \"▶ Resume\"", EV.has === true && EV.card.indexOf("✓ Done…</button>") >= 0 && EV.card.indexOf("▶ Resume</button>") >= 0, EV.card.slice(0, 300));
    ok("✓ Done… on the paused windows (Thu 1/14): it writes lastDone and lastBy only, nothing on the day's plan or a list", J(EV.win.paths) === J(["household/jobs/c_b_win/lastBy", "household/jobs/c_b_win/lastDone"]), EV.win.paths);
    ok("…it says \"Marked done Thu 1/14. Still paused.\"", EV.win.r && EV.win.r.ok === true && EV.win.r.msg === "Marked done Thu 1/14. Still paused.", EV.win.r);
    ok("…the pause stays (hold, pausedAt, pausedBy), lastDone = 1/14", EV.winJob.hold === true && EV.winJob.pausedAt === "2027-01-11" && EV.winJob.pausedBy === "mom" && EV.winJob.lastDone === "2027-01-14" && EV.winJob.lastBy === "mom", EV.winJob);
    ok("…and it is still on no list that day", !EV.lists14.kids.concat(EV.lists14.grown, EV.lists14.keep).some(x => x.indexOf("Wipe the windows") >= 0), EV.lists14);
    ok("✓ Done… today on a paused kid chore (Dust, 1/12): its hidden row is not ticked (lastDone, lastBy only)", J(EV.dust.paths) === J(["household/jobs/c_c_dust/lastBy", "household/jobs/c_c_dust/lastDone"]) && EV.dustJob.hold === true, EV.dust.paths);
    ok("✓ Done… today on a paused Mom chore (the oven, 1/13): nothing on Mom's list, the pause stays", J(EV.oven.paths) === J(["household/jobs/m_oven/lastBy", "household/jobs/m_oven/lastDone"]) && EV.ovenJob.hold === true, EV.oven.paths);
    ok("▶ Resume of the windows on Fri 1/15 (3 days, done 1/14 while paused): \"Next turn Sun 1/17\", 3 days after that done", EV.rWin.toast.indexOf("Next turn Sun 1/17") >= 0, EV.rWin.toast);
    ok("…built: not on Sat 1/16; on Sun 1/17, 0 days late", M.has("2027-01-16", "c_b_win").length === 0 && M.plan("2027-01-17").c_b_win && M.plan("2027-01-17").c_b_win.late === 0, [M.has("2027-01-16", "c_b_win"), M.plan("2027-01-17").c_b_win]);
    ok("▶ Resume of Dust on Wed 1/20 (3 days, done 1/12 while paused, long past): next turn Thu 1/21, 0 days late, none on 1/20", EV.rDust.toast.indexOf("Next turn Thu 1/21") >= 0 && M.has("2027-01-20", "c_c_dust").length === 0 && M.plan("2027-01-21").c_c_dust && M.plan("2027-01-21").c_c_dust.late === 0, [EV.rDust.toast, M.plan("2027-01-21").c_c_dust]);
    ok("▶ Resume of the oven on Wed 1/20 (14 days, done 1/13 while paused): \"Next turn Wed 1/27\", 14 days after that done", EV.rOven.toast.indexOf("Next turn Wed 1/27") >= 0, EV.rOven.toast);
    const a = row(M, "c_b_tea", "2027-01-19", "2027-01-26"), b = row(T, "c_b_tea", "2027-01-19", "2027-01-26");
    ok("the tea (Tue + Fri), paused, marked done Mon 1/18, resumed: its turns from 1/19 are the turns of the same tea never paused and done 1/18", a.length >= 2 && J(a) === J(b), { paused: a, never: b });
    ok("…the resumed tea's turns are never late", a.every(x => x[2] === 0), a);
    const O = await world({ name: "m plan off", off: true }); await O.at("2027-01-13", 9, 0); O.R('tab="moms-plan";'); O.R("chpPause('m_oven')"); O.R("chpPause('c_b_win')"); await O.sched.run(O.clock.now + 3000);
    const oo = await done(O, "m_oven", "2027-01-13"), ow = await done(O, "c_b_win", "2027-01-13"), ol = O.onLists(), om = O.R("JSON.stringify(mcDoneOn(_todayStr(),'oven'))");
    const oc = JSON.parse(O.R("JSON.stringify((function(){ var c=mcAll().oven; return {has:!!c, hd:!!(c&&c.hd), due:mcDueToday(_todayDay).indexOf('oven')>=0, cad:c&&c.cad}; })())"));
    ok("plan off, both overdue on 1/13: ✓ Done… today on the paused oven and the paused windows writes lastDone and lastBy only (no list ticked, no pay)", J(oo.paths) === J(["household/jobs/m_oven/lastBy", "household/jobs/m_oven/lastDone"]) && J(ow.paths) === J(["household/jobs/c_b_win/lastBy", "household/jobs/c_b_win/lastDone"]) && om === "false", [oo.paths, ow.paths, om]);
    ok("…plan off, the paused oven is on none of Mom's own rows (nothing for ✓ Done… to tick there)", oc.has === false && oc.due === false, oc);
    ok("…both stay paused and off the lists", O.job("m_oven").hold === true && O.job("c_b_win").hold === true && !ol.kids.concat(ol.grown, ol.keep).some(x => /Wipe the windows|Clean the oven/.test(x)), ol);
    ok("…the tea's own done on 1/18 was kept through the Resume (lastDone 1/18 on the job, not rewritten)", (function () { const j = M.job("c_b_tea"); return j.lastDone >= "2027-01-18" && !j.hold; })(), M.job("c_b_tea"));

    // ── n. the 🧺 Laundry manager pop-up ──
    console.log("n. the 🧺 Laundry manager pop-up with a paused chore, and a chore card opened inside it");
    await M.at("2027-01-26", 10, 0); M.R('tab="moms-plan"; hcId="";'); M.R("chpPause('c_a_fold')"); await M.sched.run(M.clock.now + 3000);
    const pop = () => M.R('(function(){ var o=document.getElementById("lm-pop"); return o?String(o.innerHTML):""; })()');
    let err = ""; try { M.R("lmOpen()"); await M.sched.run(M.clock.now + 3000); M.R("lmPaint()"); } catch (e) { err = String(e && e.message || e); }
    const p0 = pop(); let direct = ""; try { direct = M.R("String((typeof hwLaundryCardHTML==='function'?hwLaundryCardHTML():llWeekCardHTML()).length>0&&llCardHTML(true).length>0)"); } catch (e) { direct = "THREW " + String(e && e.message || e); }
    ok("it opens and draws with a chore paused (no error, the laundry week and the line are there)", !err && M.R("lmIsOpen") === true && p0.indexOf("🧺 Laundry manager") >= 0 && p0.indexOf("could not load") < 0 && p0.length > 1500 && direct === "true", [err, direct, p0.length]);
    ok("…it offers no ⏸ Pause of its own", p0.indexOf("chpTap(") < 0 && p0.indexOf("⏸ Pause</button>") < 0);
    M.R('hcId="c_a_fold"; lmPaint();'); const p1 = pop();
    ok("a paused chore's card opened inside it shows the pause banner, \"▶ Resume\" and \"✓ Done…\"", p1.indexOf("⏸ Paused since Tue 1/26") >= 0 && p1.indexOf("▶ Resume</button>") >= 0 && p1.indexOf("✓ Done…</button>") >= 0, p1.length);
    const rf = await M.tap("c_a_fold", 0); M.R("lmPaint()"); const p2 = pop();
    ok("▶ Resume from there: the pop-up stays open and the card now has \"⏸ Pause\"", M.R("lmIsOpen") === true && !M.job("c_a_fold").hold && p2.indexOf("⏸ Pause</button>") >= 0 && p2.indexOf("🧺 Laundry manager") >= 0, [rf.toast, p2.length]);
    M.R('hcId=""; lmClose();'); ok("…and it closes", M.R("lmIsOpen") === false && pop() === ""); }

  console.log("\n" + pass + " passed, " + fail + " failed  (" + Math.round((Date.now() - T0) / 1000) + " s)");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
