/*
 * 🔗 HLWAIT: linked chores, step 3 of 3 — an "After" chore waits for its lead (her words 2026-12-08: "it would be an action that had to be
 * done after someone else done their action"; "fridge clean out, Lincoln hauls"; her "yes" 2026-12-09 to "the second chore shows 'waits for
 * Mom' until the first one is ticked, then opens up"). index.html: the HLWAIT block (hlWaitOn, hlWaitWho, hlWaitTag, hlWaitToast, hlNudge)
 * and marked /*HLWAIT*\/ pieces in rtStepAvail, toggleRtStep, the list row, hdToggle and the houseDay listener; house.js: marked pieces on
 * 👤 By person and 🔗 Linked.
 *
 * 0. the marks: one block, the pieces, taken out = origin/main byte for byte (test_fixtures/links_wait_out.js), reads only.
 * w. a replay: the WHOLE app in the vm sandbox on test_house_links_grid.js's made-up family: Mom's "Clean out the fridge" (Saturdays) leads
 *    kid_a's "Haul the fridge things" (After) and Mom's "Spot clean the couch" leads kid_b's "Swap the seat covers" (Same day). On the
 *    Saturday: the haul is greyed with "🔗 after Mom: …", the kid's tap writes nothing and says who it waits for; Mom ticks the fridge: it
 *    opens, the note shows once, the kid's tick pays. The next Saturday Mom's own tap passes the wait. "Same day" never waits.
 * c. a Saturday the kid does not haul: the next day the haul is carried with no fridge beside it, and does not wait.
 * n. no "After" link stored (both "Same day"): two weeks = the app before's (this tree with HLWAIT taken out).
 * No real family's names.   run: node test_house_links_wait.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const HWT = require(path.join(__dirname, "test_fixtures", "links_wait_out.js"));
const INDEX = path.join(__dirname, "index.html"), SRC = fs.readFileSync(INDEX, "utf8"), HJS = fs.readFileSync(path.join(__dirname, "house.js"), "utf8");
const B_SRC = HWT.out(SRC), B_HJS = HWT.outHouse(HJS);
const FX = HW.FX;
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1;
const add = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const days = (a, b) => { const o = []; for (let d = a; d <= b; d = add(d, 1)) o.push(d); return o; };
const KIDS = ["kid_a", "kid_b", "kid_c", "kid_d"], FROM = "2026-12-07";   // Mon 12-07; wk:5 = Sat 12-12, 12-19
const BASE_PATH = path.join(os.tmpdir(), "links_wait_base_" + process.pid + ".html");
fs.writeFileSync(BASE_PATH, B_SRC);
process.on("exit", () => { try { fs.unlinkSync(BASE_PATH); } catch (e) { } });

// ── 0. the marks ──
console.log("0. the marks");
const nA = s => count(s, "/*HLWAIT*/"), nZ = s => count(s, "/*HLWAIT_*/");
ok("index.html: one HLWAIT block, right after HLGRID_END; 5 marked pieces, each closed", count(SRC, "// HLWAIT_START") === 1 && count(SRC, "// HLWAIT_END") === 1 && SRC.indexOf("// HLGRID_END\n// HLWAIT_START") >= 0 && nA(SRC) === nZ(SRC) && nA(SRC) === 5, [nA(SRC), nZ(SRC)]);
ok("house.js: 4 marked pieces, each closed", nA(HJS) === nZ(HJS) && nA(HJS) === 4, [nA(HJS), nZ(HJS)]);
ok("her words and the date", /HLWAIT_START[^\n]*2026-12-08/.test(SRC) && /HLWAIT_START[\s\S]{0,400}2026-12-09/.test(SRC));
ok("taken out, nothing of it is left", !/HLWAIT|hlWaitOn|hlWaitWho|hlWaitTag|hlWaitToast|hlNudge|_hlRdy|hlTodayChip/.test(B_SRC + B_HJS));
{ let G = null; try { const cp = require("child_process"), mb = cp.execSync("git merge-base HEAD origin/main", { cwd: __dirname, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    G = { idx: cp.execSync("git show " + mb + ":index.html", { cwd: __dirname, maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] }).toString(), hjs: cp.execSync("git show " + mb + ":house.js", { cwd: __dirname, maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }).toString(), mb }; } catch (e) { G = null; }
  if (G && /HLWAIT_START/.test(G.idx)) console.log("  (HLWAIT is already on main: the before-the-merge byte check is skipped)");
  else if (G) { ok("index.html taken out = origin/main (merge base " + G.mb.slice(0, 8) + ") byte for byte", B_SRC === G.idx); ok("house.js taken out = origin/main byte for byte", B_HJS === G.hjs); }
  else console.log("  (no git here: the byte-for-byte check against origin/main is skipped)"); }
{ const code = s => s.replace(/\/\/[^\n]*/g, ""), blk = code(SRC.slice(SRC.indexOf("// HLWAIT_START"), SRC.indexOf("// HLWAIT_END")));
  const pcs = ((SRC + HJS).match(/\/\*HLWAIT\*\/(?:(?!\/\*HLWAIT)[\s\S])*?\/\*HLWAIT_\*\//g) || []).join("\n");
  ok("the block and every piece write nothing (no db, no storage, no timers, no bank)", !/\bdb\b|HA_LS|localStorage|setTimeout|setInterval|bankDirect|\.set\(|\.update\(|\.remove\(/.test(blk + pcs));
  ok("each piece outside the block is behind typeof (index.html) so a tree without the block still runs", (SRC.match(/\/\*HLWAIT\*\/(?:(?!\/\*HLWAIT)[\s\S])*?\/\*HLWAIT_\*\//g) || []).every(p => /typeof hl(WaitOn|WaitToast|WaitTag|Nudge)===?"function"/.test(p)));
  ok("Mom's own tap passes the wait (hdToggle's piece checks _rtMomTick; toggleRtStep's sits inside the kid-only lock)", /\/\*HLWAIT\*\/if\(!\(typeof _rtMomTick!=="undefined"&&_rtMomTick\)&&typeof hlWaitToast/.test(SRC));
  ok("no 🔀 in index.html", SRC.indexOf("\u{1F500}") < 0); }

// ── the world ──
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "cleaning", verdict: "", note: "", level: 1 }, o);
const LINKS = { lk_m_fridgeout: { lead: "m_fridgeout", f: { c_a_haul: "after" }, made: "2026-12-01" }, lk_m_couch: { lead: "m_couch", f: { c_b_covers: "same" }, made: "2026-12-01" } };
function tree(o) {
  o = o || {}; const fx = JSON.parse(J(FX.db));
  fx.household = HW.household("on"); const jb = fx.household.jobs;
  jb.m_fridgeout = K({ label: "Clean out the fridge", emoji: "🥬", who: "mom", slot: "", cad: "wk:5", minutes: 20, src: { kind: "momChore", id: "fridgeout" }, order: 5 });
  jb.c_a_haul = K({ label: "Haul the fridge things", emoji: "🚚", who: "kid_a", slot: "chores", cad: "7d", minutes: 10, pts: 10, lastDone: "2026-12-02", order: 9 });
  jb.m_couch = K({ label: "Spot clean the couch", emoji: "🛋", who: "mom", slot: "", cad: "14d", minutes: 15, lastDone: "2026-11-26", src: { kind: "momChore", id: "couch" }, order: 6 });
  jb.c_b_covers = K({ label: "Swap the seat covers", emoji: "🧺", who: "kid_b", slot: "chores", cad: "14d", minutes: 10, pts: 10, lastDone: "2026-12-01", order: 9 });
  Object.keys(fx.household.people).forEach(w => { fx.household.people[w] = { school: w === "kid_d" ? 0 : 120, weekend: w === "kid_d" ? 0 : 120 }; });
  fx.calendar.coops = {}; fx.calendar.holidays = {}; fx.calendar.vacations = {};
  if (o.links) fx.household.links = JSON.parse(J(o.links));
  return fx;
}
async function world(o) {
  o = o || {};
  const clock = S.makeClock(new Date(2026, 11, 6, 0, 0, 30).getTime()); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = HW.archBlind(HW.guarded(S.makeDb(tree(o), clock, sched)));
  let seed = 20261209; const M = Object.create(Math); M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const A = S.bootDevice({ name: "A", dev: "devA", db, clock, sched, family: FX.family, indexPath: o.base ? BASE_PATH : INDEX, globals: { Math: M } });
  A.momOn(); await sched.run(clock.now + 60000); A.fn("dayRollCheck")(); await sched.run(clock.now + 180000);
  vm.runInContext(o.base ? B_HJS : HJS, A.ctx, { filename: "house.js" });
  const W = { A, db, clock, sched, o, R: e => A.run(e) };
  W.set = (iso, h, m) => { const p = iso.split("-").map(Number); clock.now = new Date(p[0], p[1] - 1, p[2], h || 0, m || 0, 0).getTime(); };
  W.at = async (iso, h, m) => { await sched.run(clock.now); W.set(iso, h, m);
    A.run("haMomOn()"); try { A.fn("dayRollCheck")(); } catch (e) { } await sched.run(clock.now + 5000); try { A.run("typeof hdTick==='function'&&hdTick()"); } catch (e) { } await sched.run(clock.now + 5000); A.run('tab="kids"; day=_todayDay;'); };
  // every kid ticks every row due (or late) today on their own lists (but `skip`: [who, label] pairs); Mom and Dad tick every row on theirs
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
      const ks = JSON.parse(A.run('JSON.stringify((function(){ var L=' + all + '(), t=_todayStr(); return Object.keys(L).filter(function(k){ return k.charAt(0)!=="_"&&L[k]&&cadDueOn(L[k].cad||"daily",_todayDay)&&!' + done + '(t,k); }).map(function(k){ return [k,L[k].label]; }); })())')).filter(k => !skip.some(x => x[0] === w && x[1] === k[1]));
      for (const k of ks) { A.run(tog + '(' + J(k[0]) + ')'); await sched.run(clock.now + 300); } }
    await sched.run(clock.now + 3000); };
  W.hd = iso => db.get("houseDay/" + iso) || null;
  W.plan = iso => { const r = W.hd(iso); const o = {}; Object.keys((r && r.plan) || {}).sort().forEach(id => { const x = r.plan[id]; o[id] = { who: x.who, k: x.k, late: x.late || 0, why: x.why, link: x.link || "" }; }); return o; };
  W.stored = iso => { const r = JSON.parse(J(W.hd(iso))); if (!r) return null; const o = {}; ["plan", "over", "miss", "wait", "grabs", "skip", "done"].forEach(k => { if (r[k]) o[k] = r[k]; }); if (o.done) Object.values(o.done).forEach(d => { delete d.at; delete d.ts; }); return o; };
  W.kidList = (k) => JSON.parse(A.run('JSON.stringify((rtStepsFor("chores","' + k + '",false,_todayDay)||[]).filter(function(st){ return st&&st.house; }).map(function(st){ return st.label; }))'));
  W.job = id => JSON.parse(J(db.get("household/jobs/" + id) || null));
  return W;
}
async function replay(o, to, each) {
  const W = await world(o); W.lists = {};
  for (const d of days(FROM, to)) {
    await W.at(d, 7, 0); W.lists[d] = { kid_a: W.kidList("kid_a"), kid_b: W.kidList("kid_b") }; if (each) { await W.at(d, 10, 0); await each(W, d); }
    await W.at(d, 20, 30); await W.tickAll(o.skip && o.skip(d));
  }
  return W;
}
const TO = "2026-12-20", ALL = days(FROM, TO), HAUL = "Haul the fridge things", FRIDGE = "Clean out the fridge";
const SAME = { lk_m_fridgeout: { lead: "m_fridgeout", f: { c_a_haul: "same" }, made: "2026-12-01" }, lk_m_couch: { lead: "m_couch", f: { c_b_covers: "same" }, made: "2026-12-01" } };
// what one row looks like right now on a kid's Chores list
const rowOf = (w, kid, label) => JSON.parse(w.R('JSON.stringify((function(){ var s=rtStepsFor("chores","' + kid + '")||[], i=-1; s.forEach(function(st,k){ if(st&&st.house&&st.label===' + J(label) + ') i=k; }); if(i<0) return null; var st=s[i]; return {i:i,id:st.house,avail:!!rtStepAvail("chores","' + kid + '",day,st),on:hlWaitOn(st.house,st.hdIso),who:hlWaitWho(st.house,st.hdIso),tag:hlWaitTag(st,false),html:rtSlotHTML("chores","' + kid + '")}; })())'));
const toasts = w => JSON.parse(w.R("JSON.stringify(_tst)"));
const hear = (w, kid) => w.R('var _tst=[]; gwShowToast=function(m){ _tst.push(String(m)); }; kcKid=' + J(kid) + ';');
const kidTap = async (w, kid, i) => { w.R('haMomOff(); tab="kids"; day=_todayDay;'); w.R('toggleRtStep("chores","' + kid + '",' + i + ')'); await w.sched.run(w.clock.now + 300); };
const momFridge = async (w) => { w.R("haMomOn()"); const k = w.R('(function(){ var L=mcAll(); return Object.keys(L).filter(function(k){ return L[k]&&L[k].label===' + J(FRIDGE) + '; })[0]||""; })()'); w.R("mcToggle(" + J(k) + ")"); await w.sched.run(w.clock.now + 1500); return k; };
const done = (w, d, id) => ((w.hd(d) || {}).done || {})[id] || null;
const bank = (w, kid) => J(w.db.get("bank/" + kid) || null);

(async function () {
  // ── w. the wait ──
  console.log("w. the Saturday: the haul waits for Mom's fridge");
  const got = {};
  const W = await replay({ links: LINKS }, TO, async (w, d) => {
    const cov = w.plan(d).c_b_covers ? (w.R('haMomOff(); tab="kids"; day=_todayDay;'), rowOf(w, "kid_b", "Swap the seat covers")) : null; if (cov) got.cov = { d, cov, lead: !!done(w, d, "m_couch"), open: !w.R('hdLocked("chores","kid_b",day)') };
    if (d === "2026-12-12") { const g = got.sat = {}; hear(w, "kid_a"); w.R('haMomOff(); tab="kids"; day=_todayDay;');
      g.mom = w.R('hhWhoName("mom")'); g.kid = w.R('hhWhoName("kid_a")');
      g.r0 = rowOf(w, "kid_a", HAUL); g.by0 = String(w.R('hpOnHTML("kid_a")')); g.chip0 = String(w.R('hlTodayChip("c_a_haul")'));
      const n0 = w.db.log.length, b0 = bank(w, "kid_a"); await kidTap(w, "kid_a", g.r0.i); g.tapWrites = w.db.log.length - n0; g.tapBank = bank(w, "kid_a") === b0; g.tapDone = done(w, d, "c_a_haul"); g.t1 = toasts(w);
      g.key = await momFridge(w); g.lead = done(w, d, "m_fridgeout"); g.t2 = toasts(w).slice(g.t1.length);
      w.R("hlNudge(); hlNudge();"); g.t3 = toasts(w).slice(g.t1.length + g.t2.length);
      w.R('haMomOff(); tab="kids"; day=_todayDay;'); g.r1 = rowOf(w, "kid_a", HAUL); g.by1 = String(w.R('hpOnHTML("kid_a")'));
      const b1 = bank(w, "kid_a"); await kidTap(w, "kid_a", g.r1.i); g.done = done(w, d, "c_a_haul"); g.paid = bank(w, "kid_a") !== b1; g.chip2 = String(w.R('hlTodayChip("c_a_haul")')); g.t4 = toasts(w).slice(g.t1.length + g.t2.length + g.t3.length); }
    if (d === "2026-12-19") { const g = got.sat2 = {}; hear(w, ""); w.R('haMomOff(); tab="kids"; day=_todayDay;'); g.r0 = rowOf(w, "kid_a", HAUL);
      w.R("haMomOn()"); g.ret = w.R('mdKidTick("chores","kid_a",_todayDay,' + g.r0.i + ')'); await w.sched.run(w.clock.now + 300); g.done = done(w, d, "c_a_haul"); g.lead = done(w, d, "m_fridgeout"); g.t1 = toasts(w);
      await momFridge(w); g.t2 = toasts(w).slice(g.t1.length); }
  });
  const g = got.sat, WHO = g.mom + ": " + FRIDGE;
  ok("the stored row is the linked one (kid_a, link = m_fridgeout), and Mom's fridge is on the same day's plan", W.plan("2026-12-12").c_a_haul.link === "m_fridgeout" && !!W.plan("2026-12-12").m_fridgeout);
  ok("before Mom's tick: the haul waits (hlWaitOn = the lead, \"" + WHO + "\")", g.r0 && g.r0.on === "m_fridgeout" && g.r0.who === WHO, g.r0 && [g.r0.on, g.r0.who]);
  ok("…the row is not open for the kid (rtStepAvail false), and the list shows \"🔗 after " + WHO + "\"", g.r0.avail === false && g.r0.tag.indexOf("🔗 after " + WHO) >= 0 && g.r0.html.indexOf("🔗 after " + WHO) >= 0, [g.r0.avail, g.r0.tag]);
  ok("…👤 By person: \"🔗 waits for " + WHO + "\"; 🔗 Linked: \"waiting today\"", g.by0.indexOf("🔗 waits for " + WHO) >= 0 && g.chip0.indexOf("waiting today") >= 0, g.chip0);
  ok("the kid's tap: nothing written, no stars, not done; it says \"This one waits for " + WHO + " 🔗\"", g.tapWrites === 0 && g.tapBank && !g.tapDone && g.t1.length === 1 && g.t1[0] === "This one waits for " + WHO + " 🔗", [g.tapWrites, g.t1]);
  ok("Mom ticks the fridge on her own list: done on the stored day", !!g.lead && !!g.key, g.lead);
  ok("…on the kid's own page one note: \"" + g.mom + " finished " + FRIDGE + ". Your turn: " + HAUL + " 🔗\"", g.t2.filter(t => /Your turn/.test(t)).length === 1 && g.t2.indexOf(g.mom + " finished " + FRIDGE + ". Your turn: " + HAUL + " 🔗") >= 0, g.t2);
  ok("…and not again on later looks", g.t3.length === 0, g.t3);
  ok("the haul opened: no wait, open for the kid, no \"after\" tag on the list, no \"waits for\" on By person", g.r1.on === "" && g.r1.avail === true && g.r1.tag === "" && g.r1.html.indexOf("🔗 after") < 0 && g.by1.indexOf("🔗 waits for") < 0, [g.r1.on, g.r1.avail]);
  ok("the kid's tick now counts: done by kid_a, stars paid, 🔗 Linked says \"✓ done today\", no wait note", !!g.done && g.done.who === "kid_a" && g.paid && g.chip2.indexOf("✓ done today") >= 0 && !g.t4.some(t => /waits for/.test(t)), [g.done, g.t4]);
  const s2 = got.sat2;
  ok("the next Saturday it waits again; Mom's own tap on the kid's row passes the wait (done, fridge still not)", s2.r0.on === "m_fridgeout" && s2.r0.avail === false && !!s2.done && !s2.lead && !s2.t1.some(t => /waits for/.test(t)), [s2.r0.on, s2.done, s2.t1]);
  ok("…and Mom's fridge tick after that says no \"turn\" (the haul is already done)", !s2.t2.some(t => /turn/.test(t)), s2.t2);
  ok("\"Same day\" never waits: with the couch not done the seat covers have no wait and no tag, open as any house chore is at that hour (" + (got.cov && got.cov.d) + ")", !!got.cov && !got.cov.lead && got.cov.cov && got.cov.cov.on === "" && got.cov.cov.avail === got.cov.open && got.cov.cov.html.indexOf("🔗 after") < 0, got.cov && [got.cov.lead, got.cov.cov && got.cov.cov.on, got.cov.cov && got.cov.cov.avail]);
  ok("two weeks: every haul and every fridge done on its Saturday, nothing missed or left waiting", ["2026-12-12", "2026-12-19"].every(d => done(W, d, "c_a_haul") && done(W, d, "m_fridgeout")) && ALL.every(d => { const r = W.hd(d) || {}; return ["miss", "wait", "over", "grabs"].every(k => !(r[k] || {}).c_a_haul); }));

  // ── c. the carried haul ──
  console.log("c. Mom's device, and a Saturday the kid does not haul");
  const c = {};
  const W2 = await replay({ links: LINKS, skip: d => d === "2026-12-12" ? [["kid_a", HAUL]] : [] }, "2026-12-14", async (w, d) => {
    if (d === "2026-12-12") { hear(w, ""); await momFridge(w); c.t = toasts(w); c.kid = w.R('hhWhoName("kid_a")'); }
    if (d === "2026-12-13") { w.R('haMomOff(); tab="kids"; day=_todayDay;'); c.plan = w.plan(d); c.r = rowOf(w, "kid_a", HAUL); } });
  ok("on Mom's device her fridge tick says \"🔗 " + c.kid + "’s turn: " + HAUL + "\", once", c.t.filter(t => /turn/.test(t)).length === 1 && c.t.indexOf("🔗 " + c.kid + "’s turn: " + HAUL) >= 0, c.t);
  ok("Saturday: the fridge was done, the haul was not", !!done(W2, "2026-12-12", "m_fridgeout") && !done(W2, "2026-12-12", "c_a_haul"));
  if (c.plan.c_a_haul) ok("Sunday: the haul is carried with no fridge on the plan, and does not wait (open, no tag)", !c.plan.m_fridgeout && c.r && c.r.on === "" && c.r.avail === true && c.r.tag === "", c.r && [c.r.on, c.r.avail]);
  else ok("Sunday: the haul's own wait is 0 days, so it is off the list (nothing to wait)", !c.r, c.r);

  // ── n. no "After" link ──
  console.log("n. no \"After\" link stored");
  const Wn = await replay({ links: SAME }, TO), Wb = await replay({ links: SAME, base: true }, TO);
  const diff = ALL.filter(d => J(Wn.stored(d)) !== J(Wb.stored(d)));
  ok("two weeks of stored days (plan, over, miss, wait, grabs, skip, done) = the app before's", diff.length === 0 && ALL.every(d => Wn.stored(d)), diff);
  ok("the kids' lists each day, the bank and the chore table = the app before's", J(Wn.lists) === J(Wb.lists) && J(Wn.db.get("bank")) === J(Wb.db.get("bank")) && J(Wn.db.get("household/jobs")) === J(Wb.db.get("household/jobs")));
  ok("the same number of writes", Wn.db.log.length === Wb.db.log.length, [Wn.db.log.length, Wb.db.log.length]);

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
