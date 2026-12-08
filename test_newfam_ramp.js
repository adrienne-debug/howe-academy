/*
 * test_newfam_ramp.js — 🌱 Start light (R1, on the walkthrough's Done screen) and 🌱 Getting started (R2, a card on 🗺 Rooms) — NFRAMP in
 * house.js. PLAN_household_tabs_2026-12-05 §3b and §6 rows R1/R2; her answer 2026-12-08 to Q2: "Retire, add Start light".
 *
 * A new family's starter chores start in three steps by their own Starts date (`from`): every-day chores, self-care and pets now; weekly
 * and set-day chores on the first Monday at least two weeks out; every 2 weeks or longer two weeks after that. It writes only `from`.
 *
 * Boots the WHOLE app in the repo's sandbox (test_fixtures/demo_week_sandbox.js) as made-up families, walks the real walkthrough, and reads
 * every write from the pretend database's log. "The app before" for the families that must see nothing = today's house.js with the
 * NFRAMP block and its one Rooms line taken out (stripHouse below).
 *
 *   LARCH — Ivy 7th grade, Tam 2nd, Bea Pre-K; two floors, six rooms, a dog, a weekly job for Mom and one for Dad
 *   FINCH — a household with no kids (its lists come from the table by themselves)
 *   HOWE  — Howe;  OLD — a family on the built-in rooms
 *   node test_newfam_ramp.js [-v]        (RAMP_HOUSE=<a house.js>: run against another copy, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const { guarded } = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const INDEX = path.join(__dirname, "index.html");
const HOUSE = process.env.RAMP_HOUSE || path.join(__dirname, "house.js");
const VERBOSE = process.argv.includes("-v");
let pass = 0, fail = 0;
const ok = (c, m, extra) => { if (c) { pass++; if (VERBOSE) console.log("  ✓ " + m); } else { fail++; console.log("  ✗ " + m + (extra !== undefined ? "  " + String(typeof extra === "string" ? extra : JSON.stringify(extra)).slice(0, 600) : "")); } };

// ── "the app before": the NFRAMP block and its Rooms line taken out (the Done screen's three hooks are typeof-guarded) ─────────────
function stripHouse(s) { const i = s.indexOf("// NFRAMP_START"), j = s.indexOf("// NFRAMP_END"); if (i < 0 || j < 0) throw new Error("NFRAMP block not found");
  s = s.slice(0, i) + s.slice(s.indexOf("\n", j) + 1); return s.split("\n").filter(l => l.indexOf("// NFRAMP") < 0).join("\n"); }
const HSRC = fs.readFileSync(HOUSE, "utf8"), TMP = fs.mkdtempSync(path.join(os.tmpdir(), "nframp-")), HOUSE_BEFORE = path.join(TMP, "house.js");
let BH = ""; try { BH = stripHouse(HSRC); } catch (e) { ok(false, "stripHouse runs", String(e)); }
ok(!!BH && !/function nfr|nfrCardHTML\(\)\+h/.test(BH) && /NFDONE_START/.test(BH), "the app before: the Done step there, no Start light left");
fs.writeFileSync(HOUSE_BEFORE, BH || HSRC);

// ── boot ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
const FB = { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" };
const kid = (id, name, grade, color) => Object.assign({ id, name, color, badge: "#eeeeee", schoolAge: grade !== "PreK" }, grade ? { grade } : {});
const LARCH = { familyId: "larch", familyName: "Larch Family", windowText: "School day", firebase: FB,
  roster: [kid("ivy", "Ivy", "7", "#1e3a5f"), kid("tam", "Tam", "2", "#c45e1a"), kid("bea", "Bea", "PreK", "#15803d")] };
const FINCH = { familyId: "finch", familyName: "Finch Home", kind: "household", roster: [], adults: { mom: "Sky" }, firebase: FB };
const OLD = { familyId: "ridge", familyName: "Ridge Family", windowText: "School day", firebase: FB, roster: [kid("nora", "Nora", "3", "#1e3a5f")] };
const at = (y, mo, d) => new Date(y, mo - 1, d, 10, 0, 0).getTime();
const START = at(2026, 12, 8);   // Tuesday 8 Dec 2026, 10:00
const D2 = "2026-12-28", D3 = "2027-01-11";   // the first Monday ≥ two weeks out; two weeks on
function seededMath() { let x = 12345; const M = Object.create(Math); M.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; return M; }
async function boot(family, o) {
  o = o || {};
  const clock = S.makeClock(o.start || START); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = guarded(S.makeDb(o.tree || {}, clock, sched), o.deny);
  const A = S.bootDevice({ name: "nr", dev: o.dev || "dev_a", db, clock, sched, family, indexPath: INDEX, globals: { Math: seededMath() } });
  await sched.run(clock.now + 3000);
  A.momOn(); if (o.dry) A.run("_dryRun=function(){ return true; }");
  await sched.run(clock.now + 3000);
  vm.runInContext(fs.readFileSync(o.before ? HOUSE_BEFORE : HOUSE, "utf8"), A.ctx, { filename: "house.js" });
  try { A.run("rlHistReady()"); } catch (e) {}
  A.run("window.confirm=function(){ return !window.__no; };");
  await sched.run(clock.now + 3000);
  const B = { A, db, clock, sched, flush: ms => sched.run(clock.now + (ms || 1500)), j: e => JSON.parse(A.run("JSON.stringify(" + e + ")")) };
  B.mark = () => db.log.length; B.since = m => db.log.slice(m);
  return B;
}
const later = async (B, start, o) => boot(o && o.family || LARCH, Object.assign({ start, tree: JSON.parse(JSON.stringify(B.db.get(""))) }, o || {}));
const textOf = h => String(h || "").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ")
  .replace(/&amp;/g, "&").replace(/&#39;|&rsquo;|’/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
const MOM = v => 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; mpSubView="' + v + '";';
const HH = v => MOM("house") + ' hhView="' + v + '"; hcId=""; hhRmSel=""; hhRmEditing=false;';
function draw(B, setup) { const c = B.A.ctx.document.getElementById("content");
  try { c.innerHTML = ""; if (setup) B.A.run(setup); const r = B.A.run('renderMomsPlan(document.getElementById("content"))'); return (typeof r === "string" && r.length > String(c.innerHTML).length) ? r : String(c.innerHTML); }
  catch (e) { return "ERROR " + String(e && e.message || e).slice(0, 200); } }
const page = (B, v) => textOf(draw(B, HH(v || "review")));
const rooms = B => page(B, "rooms");
const hhW = ws => ws.filter(w => /^(household|houseDay)/.test(w.path) || (w.op === "update" && w.path === "") || (w.keys || []).some(k => /^(household|houseDay)/.test(k)));
const isBuild = w => /^houseDay\//.test(w.path || "") && w.op !== "set" || (w.keys || []).some(k => /^houseDay\/\d{4}-\d{2}-\d{2}\/(built|plan|over|miss|wait|keep|ok|sig|at|dev)/.test(k)) || /^houseDay\/\d{4}-\d{2}-\d{2}\/(built|plan|over|miss|wait|keep|ok|sig|at|dev)/.test(w.path || "");
const keysOf = w => w && w.keys ? w.keys.slice().sort() : [];
const jobs = B => B.db.get("household/jobs") || {};
// every value in the tree, as path → value (to prove nothing but `from` changed)
function flat(o, p, out) { out = out || {}; if (o && typeof o === "object") Object.keys(o).forEach(k => flat(o[k], p ? p + "/" + k : k, out)); else out[p] = o; return out; }
function changed(a, b) { const A = flat(a, ""), Bf = flat(b, ""), ks = new Set(Object.keys(A).concat(Object.keys(Bf))); return [...ks].filter(k => A[k] !== Bf[k]).sort(); }
const OWN = [["mom", "Pay the bills"], ["dad", "Mow the lawn"]];
async function walkAll(B, o) {
  o = o || {}; const A = B.A;
  A.run("hsStart()"); (o.floors || ["down", "up"]).forEach(f => A.run('hsFloorTick("' + f + '")')); A.run("hsSave()"); A.run("hsSave()");
  (o.rooms || [["kitchen", "living", "bath"], ["bed", "bed", "bath"]]).forEach(l => { l.forEach(k => A.run('hsOptTap("' + k + '",1)')); A.run("hsSave()"); });
  const beds = o.beds === undefined ? { bed: ["ivy"], bed2: ["tam", "bea"] } : o.beds; if (beds) { Object.keys(beds).forEach(r => beds[r].forEach(w => A.run('hsBedTap("' + r + '","' + w + '")'))); A.run("hsSave()"); }
  A.run("hsClose()");
  A.run("wcStart()"); for (let i = 0; i < 40 && A.run("wcScr") !== "end"; i++) A.run("wcSave()"); A.run("wcClose()");
  A.run("wcpStart()"); for (let i = 0; i < 10 && A.run("wcpScr") !== "pets"; i++) A.run("wcpSave()"); (o.pets || ["dog"]).forEach(k => A.run("wcpPetKind('" + k + "')")); A.run("wcpSave()"); A.run("wcpClose()");
  A.run("wgGo()"); (o.own || OWN).forEach(x => A.run('wgAdd("' + x[0] + '","' + x[1] + '")')); A.run("wgSave()"); A.run("wgClose()");
  A.run("nfGo('limits')"); A.run("nfSave()");   // → the Done screen
  await B.flush();
}
// the step each starter should land in, worked out here from what the chore says (not by the app's own nfrStep)
const expStep = (id, j) => { if (!/^wt_/.test(id) || !j || j.status === "retired") return 0; const c = j.cad || "daily";
  if (c === "asneeded" || c === "none" || c === "once") return 0; if (/^wt_(care|pets)_/.test(id) || c === "daily") return 1; if (/^wk:/.test(c)) return 2; if (c === "2w" || c === "28d") return 3; return -1; };
const byStep = J => { const o = { 0: [], 1: [], 2: [], 3: [], "-1": [] }; Object.keys(J).forEach(id => o[expStep(id, J[id])].push(id)); return o; };
// what the plan says is due on a day (handed out or waiting: plan ∪ over), by the plan's own engine
const planDue = (B, iso) => B.j("(function(){ var p=HouseEng.day({jobs:hhJobs()},'" + iso + "',hdPeople(),hdOv('" + iso + "')); return Object.keys(p.plan).concat((p.over||[]).map(function(x){ return x.id; })).sort(); })()");
// what each kid sees today (every row on their lists that is due today, the plan's rows included), and Mom's and Dad's lists today
const kidsToday = B => B.j("(function(){ var o={}; ROSTER.forEach(function(k){ var a=[]; SL_SLOTS.forEach(function(s){ (rtStepsFor(s,k)||[]).forEach(function(st,i){ if(!st||st.hdHidden||st.llHidden) return; if(rtDueOrLate(s,k,_todayDay,i,st)) a.push(st.label); }); }); o[k]=a.sort(); }); return o; })()");
const momToday = B => B.j("mcDueToday(mdTodayName()).map(function(id){ return mcAll()[id].label; }).sort()");
const dadToday = B => B.j("ddDueToday(mdTodayName()).map(function(id){ return dcAll()[id].label; }).sort()");
const labelsOf = (B, ids) => ids.map(id => jobs(B)[id].label);

(async () => {
  console.log("test_newfam_ramp.js — 🌱 Start light (R1) and 🌱 Getting started (R2)");

  // ── 1. which step each starter lands in; the Done screen ─────────────────────────────────────────────────────────────
  console.log("1. The steps and the Done screen");
  const L = await boot(LARCH); await walkAll(L);
  ok(L.A.run("nfScr") === "done" && L.A.run("nfOpen") === true, "the walkthrough is on its Done screen");
  const J0 = jobs(L), E = byStep(J0);
  const got = L.j("(function(){ var J=hhJobs(),o={}; Object.keys(J).forEach(function(id){ o[id]=nfrStep(id,J[id]); }); return o; })()");
  const wrong = Object.keys(J0).filter(id => got[id] !== expStep(id, J0[id]));
  ok(E["-1"].length === 0 && wrong.length === 0, "every starter lands in the step its own cadence says (" + Object.keys(J0).length + " chores checked)", wrong.map(id => id + ":" + J0[id].cad + "→" + got[id]));
  ok(E[1].some(id => /^wt_care_/.test(id)) && E[1].some(id => /^wt_pets_/.test(id) && /^wk:/.test(J0[id].cad)) && E[1].some(id => /^wt_care_/.test(id) && /^wk:/.test(J0[id].cad)),
    "self-care and pets start now, even the set-day ones (a dog brushed on Wednesdays, a bath three nights a week)");
  ok(E[2].indexOf("wt_gu_mom_pay_the_bills") >= 0 && E[2].indexOf("wt_gu_dad_mow_the_lawn") >= 0 && E[2].length > 10, "weekly room chores and Mom's and Dad's weekly jobs are step 2 (" + E[2].length + ")");
  ok(E[3].length >= 3 && E[3].every(id => /^(2w|28d)$/.test(J0[id].cad)), "every 2 weeks or every 4 weeks are step 3 (" + E[3].length + ")");
  ok(E[0].length >= 1 && E[0].every(id => J0[id].cad === "asneeded"), "as-needed jobs are not touched (" + E[0].map(id => J0[id].label).join(", ") + ")");
  const unit = L.j("[nfrStep('wt_x',{cad:'sat'}),nfrStep('wt_x',{cad:'3d'}),nfrStep('wt_x',{cad:'21d'}),nfrStep('wt_x',{cad:'once'}),nfrStep('wt_x',{cad:'wk:1',status:'retired'}),nfrStep('wt_x',{cad:'wk:1',laundry:true}),nfrStep('wt_x',{cad:'wk:1',who:'grab'}),nfrStep('rt_chores_x',{cad:'wk:1'}),nfrStep('wt_x',{cad:'none'}),nfrStep('wt_x',{cad:'wk:1',hold:true})]");
  ok(JSON.stringify(unit) === "[2,2,3,0,0,0,0,0,0,0]", "the rest of the rule: Sat-only weekly → 2, every 3 days → 2, every 21 days → 3; one-time, retired, laundry, Up for Grabs, held, not scheduled and chores not from the walkthrough → untouched", unit);
  const dates = L.j("[nfrDates('2026-12-08'),nfrDates('2026-12-05'),nfrDates('2026-12-13'),nfrDates('2026-12-14')]");
  ok(JSON.stringify(dates) === JSON.stringify([["2026-12-08", D2, D3], ["2026-12-05", "2026-12-21", "2027-01-04"], ["2026-12-13", D2, D3], ["2026-12-14", D2, D3]]),
    "the dates: the first Monday at least two weeks out, then two weeks on (Tue Dec 8 → Mon Dec 28 · Mon Jan 11; the plan's Sat Dec 5 → Dec 21 · Jan 4; a Monday counts itself)", dates);
  const n1 = E[1].length, n2 = E[2].length, n3 = E[3].length;
  const td = page(L);
  ok(new RegExp("🌱 Start light On ✓ Now " + n1 + " chores · every day, self-care, pets Mon Dec 28 " + n2 + " chores · weekly chores Mon Jan 11 " + n3 + " chores · every few weeks The rest start on their dates by themselves\\. A card on 🗺 Rooms lets you start them sooner or a week later\\.").test(td)
    && td.indexOf("🌱 Start light") < td.indexOf("⭐ Star rules are off") && /← Back Look first Turn it on/.test(td),
    "Done: 🌱 Start light, on by default, with the three counts and their dates, above the star rules line and the two buttons", td.slice(td.indexOf("🌱"), td.indexOf("🌱") + 330));
  L.A.run("nfrToggle()"); const tdOff = page(L);
  ok(/🌱 Start light Off Off: every chore starts now\./.test(tdOff) && !/Mon Dec 28/.test(tdOff), "tapped off: \"Off: every chore starts now.\"");
  L.A.run("nfrToggle()");

  // ── 2. it writes only `from`, with targeted paths ─────────────────────────────────────────────────────────────────────
  console.log("2. Only `from` is written");
  const tree0 = JSON.parse(JSON.stringify(L.db.get("")));
  let m = L.mark(); L.A.run("nfLookFirst()"); await L.flush(); const w = hhW(L.since(m));
  const wantKeys = E[2].concat(E[3]).map(id => "household/jobs/" + id + "/from").concat(["household/meta/setup/doneAt"]).sort();
  ok(w.length === 1 && w[0].op === "update" && w[0].path === "" && JSON.stringify(keysOf(w[0])) === JSON.stringify(wantKeys), "Look first: ONE multi-path update — each step-2 and step-3 starter's /from, and doneAt; nothing else", keysOf(w[0]).filter(k => wantKeys.indexOf(k) < 0));
  const ch = changed(tree0, L.db.get(""));
  ok(ch.every(k => /^household\/jobs\/wt_[^/]+\/from$/.test(k) || k === "household/meta/setup/doneAt") && E[1].every(id => L.db.get("household/jobs/" + id + "/from") === tree0.household.jobs[id].from)
    && E[0].every(id => L.db.get("household/jobs/" + id + "/from") == null),
    "the whole database after: only those `from` fields and doneAt changed; the step-1 and as-needed starters exactly as they were", ch.filter(k => !/\/from$/.test(k)));
  ok(E[2].every(id => L.db.get("household/jobs/" + id + "/from") === D2) && E[3].every(id => L.db.get("household/jobs/" + id + "/from") === D3), "step 2 starts Mon Dec 28, step 3 Mon Jan 11");
  ok(!L.db.get("household/meta/takeover") && !L.db.get("household/meta/engine"), "Look first still turns nothing on");

  // Turn it on straight from Done: the dates go first, in their own update; then Take over, the plan and Done
  const T = await boot(LARCH); await walkAll(T);
  m = T.mark(); T.A.run("nfTurnOn()"); await T.flush(3000); const tw = hhW(T.since(m)).filter(x => !isBuild(x));
  ok(tw.length >= 4 && JSON.stringify(keysOf(tw[0])) === JSON.stringify(E[2].concat(E[3]).map(id => "household/jobs/" + id + "/from").sort()) && /household\/meta\/takeover/.test(keysOf(tw[1]).join()) && T.j("nfAllOn()"),
    "Turn it on from Done: first ONE update of only the `from` paths (so today's plan is made with them), then Take over, the plan, Done", tw.map(x => x.op + " " + (x.path || "") + " " + keysOf(x).length));
  // she says Cancel at the plan's question: the dates are put back exactly as they were
  const C = await boot(LARCH); await walkAll(C); const cj0 = JSON.parse(JSON.stringify(jobs(C))); C.A.run("window.__no=true");
  m = C.mark(); C.A.run("nfTurnOn()"); await C.flush(); const cw = hhW(C.since(m));
  const back = cw.find(x => x.op === "update" && keysOf(x).length && keysOf(x).every(k => /\/from$/.test(k)) && x !== cw[0]);
  const fromsOf = J => Object.keys(J).sort().map(id => id + "=" + (J[id].from || ""));
  ok(JSON.stringify(fromsOf(jobs(C))) === JSON.stringify(fromsOf(cj0)) && !C.db.get("household/meta/takeover") && !C.db.get("household/meta/setup/doneAt") && !!back && JSON.stringify(keysOf(back)) === JSON.stringify(keysOf(cw[0])) && E[3].every(id => C.db.get("household/jobs/" + id + "/from") == null),
    "Cancel at the plan's question: each `from` put back as it was (the every-few-weeks ones had none: removed again), nothing on, Done not written", cw.map(x => x.op + " " + keysOf(x).length));
  // Start light off: Look first writes doneAt only
  const O = await boot(LARCH); await walkAll(O); O.A.run("nfrToggle()"); m = O.mark(); O.A.run("nfLookFirst()"); await O.flush();
  ok(JSON.stringify(hhW(O.since(m)).map(keysOf)) === '[["household/meta/setup/doneAt"]]', "Start light off: Look first writes doneAt only — every chore starts now, as before");
  // a second pass (Look first earlier, nothing on yet), now off: the dates left ahead go back to today, only `from`
  m = L.mark(); L.A.run("nfAgain()"); L.A.run("nfGo('done')"); const again = /🌱 Start light On ✓/.test(page(L)); L.A.run("nfrToggle()"); L.A.run("nfLookFirst()"); await L.flush(); const lw = hhW(L.since(m));
  ok(again && lw.length === 2 && JSON.stringify(keysOf(lw[1])) === JSON.stringify(wantKeys) && E[2].concat(E[3]).every(id => L.db.get("household/jobs/" + id + "/from") === "2026-12-08"),
    "set-up again before anything was on: offered again; turned off, Look first puts each date left ahead back to today (only `from` + doneAt)", lw.map(keysOf).map(k => k.length));

  // ── 3. nothing is offered once any chore has been on a list ──────────────────────────────────────────────────────────
  console.log("3. Not offered once a chore has been on a list");
  const noOffer = async (B, nm) => { B.A.run("nfGo('done')"); const t = page(B), m0 = B.mark(); const u = B.j("nfrUpd()"); B.A.run("nfLookFirst()"); await B.flush(); B.A.run("nfClose()");
    ok(!/🌱 Start light/.test(t) && !Object.keys(u).length && hhW(B.since(m0)).every(x => keysOf(x).every(k => !/\/from$/.test(k))), nm + ": no 🌱 Start light on Done, and Look first writes no `from`", hhW(B.since(m0)).map(keysOf)); };
  T.A.run("nfAgain()"); await noOffer(T, "everything on (Take over + the plan), set-up again");
  const Toff = await later(T, START); Toff.A.run("hpSwitchOff()"); Toff.A.run("hhTakeover(false)"); await Toff.flush(); Toff.A.run("nfAgain()");
  await noOffer(Toff, "turned on, then both turned off again (the plan was on once)");
  const OLDL = await boot(LARCH, { tree: { config: { routines: { chores: { ivy: [{ label: "Feed the fish", emoji: "🐟", pts: 5 }] } } } } }); await walkAll(OLDL);
  ok(!/🌱 Start light/.test(page(OLDL)) && /already on your older lists/.test(page(OLDL)), "a family with chores already on its older lists: no 🌱 Start light on Done");
  const TK = await boot(LARCH); await walkAll(TK); TK.A.run("hhTakeover(true)"); await TK.flush(); const row = TK.j("(rtStepsFor('morning','ivy')||[]).findIndex(function(s){ return s.label==='Get dressed'; })");
  TK.A.run("_rtMomTick=true; toggleRtStep('morning','ivy'," + row + "); _rtMomTick=false;"); TK.A.run("hhTakeover(false)"); await TK.flush();
  ok(row >= 0 && TK.j("hhLogState().n") > 0 && !TK.db.get("household/meta/takeover") && !TK.db.get("household/meta/engine"), "(set-up: Take over on for a moment, Ivy ticks Get dressed, Take over off)");
  await noOffer(TK, "a chore was ticked on a kid's list (Take over now off, the plan never on)");
  const TS = await boot(LARCH); await walkAll(TS); TS.A.run("hhTakeover(true)"); await TS.flush();
  ok(!!TS.db.get("household/meta/takeover") && !TS.db.get("household/meta/engine") && TS.j("hhLogState().n") === 0, "(set-up: Take over saved by her own switch, the plan never on, nothing ticked)");
  await noOffer(TS, "Take over on (the kids' lists come from the table), nothing ticked yet");
  const FI = await boot(FINCH); await walkAll(FI, { floors: ["main"], rooms: [["kitchen", "bath"]], beds: null, pets: [], own: [["mom", "Pay the bills"]] });
  ok(FI.j("hhTakeoverOn()") === true && FI.A.run("nfScr") === "done" && !/🌱 Start light/.test(page(FI)), "a household whose lists come from the table by themselves (Take over on from the start): not offered");

  // ── 4. the lists: unchanged until each date, then they pick the chores up ─────────────────────────────────────────────
  console.log("4. Kids', Mom's and Dad's lists by date");
  const R = T;   // Start light, turned on from Done on Tue Dec 8
  const Z = await boot(LARCH); await walkAll(Z); Z.A.run("nfrToggle()"); Z.A.run("nfTurnOn()"); await Z.flush(3000);   // the same family, Start light off
  ok(R.j("nfAllOn()") && Z.j("nfAllOn()") && E[2].every(id => R.db.get("household/jobs/" + id + "/from") === D2) && E[2].every(id => (Z.db.get("household/jobs/" + id + "/from") || "") <= "2026-12-08"), "two copies of the family, both on: one with Start light, one without");
  const later23 = new Set(E[2].concat(E[3])), s2 = new Set(E[2]), s3 = new Set(E[3]);
  const days = []; for (let n = 0; n < 63; n++) days.push(new Date(Date.UTC(2026, 11, 8 + n)).toISOString().slice(0, 10));
  let bad = [], seen2 = new Set(), seen3 = new Set();
  for (const iso of days) {
    const r = planDue(R, iso), z = planDue(Z, iso);
    const want = z.filter(id => !(s2.has(id) && iso < D2) && !(s3.has(id) && iso < D3));
    if (JSON.stringify(r) !== JSON.stringify(want)) bad.push(iso + ": " + JSON.stringify(r.filter(x => want.indexOf(x) < 0)) + " / missing " + JSON.stringify(want.filter(x => r.indexOf(x) < 0)));
    r.forEach(id => { if (s2.has(id)) seen2.add(id); if (s3.has(id)) seen3.add(id); });
  }
  ok(bad.length === 0, "the plan, day by day for 9 weeks: exactly what the family without Start light would get, minus the step-2 chores before Mon Dec 28 and the step-3 chores before Mon Jan 11", bad.slice(0, 3));
  const managed2 = E[2].filter(id => R.j("hdManaged(hhJobs()['" + id + "'])")), managed3 = E[3].filter(id => R.j("hdManaged(hhJobs()['" + id + "'])"));
  ok(managed2.every(id => seen2.has(id)) && managed3.every(id => seen3.has(id)), "…and from their dates the plan picks every one of them up (" + seen2.size + " weekly, " + seen3.size + " every-few-weeks)", [managed2.filter(id => !seen2.has(id)), managed3.filter(id => !seen3.has(id))]);
  const snap = async (B, ms) => { const X = await later(B, ms); await X.flush(3000); return { kids: kidsToday(X), mom: momToday(X), dad: dadToday(X), X }; };
  const r14 = await snap(R, at(2026, 12, 14)), z14 = await snap(Z, at(2026, 12, 14)), r28 = await snap(R, at(2026, 12, 28)), z28 = await snap(Z, at(2026, 12, 28));
  const no23 = k => k.filter(l => labelsOf(R, [...later23]).indexOf(l) < 0);
  ok(["ivy", "tam", "bea"].every(k => JSON.stringify(r14.kids[k]) === JSON.stringify(no23(z14.kids[k]))) && ["ivy", "tam", "bea"].every(k => r14.kids[k].every(l => labelsOf(R, [...later23]).indexOf(l) < 0)),
    "Mon Dec 14, the kids' lists: none of the chores that start later, and otherwise what they'd have without Start light (the plan hands out what fits their minutes)", [r14.kids.ivy, z14.kids.ivy]);
  ok(JSON.stringify(r14.mom) === "[]" && JSON.stringify(r14.dad) === "[]" && JSON.stringify(z14.mom) === '["Pay the bills"]' && JSON.stringify(z14.dad) === '["Mow the lawn"]',
    "Mon Dec 14, Mom's and Dad's lists: not yet (their weekly jobs start Dec 28); without Start light both are there", [r14.mom, r14.dad, z14.mom, z14.dad]);
  ok(JSON.stringify(r28.mom) === '["Pay the bills"]' && JSON.stringify(r28.dad) === '["Mow the lawn"]' && JSON.stringify(r28.kids) === JSON.stringify(z28.kids.ivy ? Object.fromEntries(Object.entries(z28.kids).map(([k, v]) => [k, v.filter(l => labelsOf(R, E[3]).indexOf(l) < 0)])) : z28.kids),
    "Mon Dec 28: Mom's and Dad's weekly jobs are on their lists; the kids' lists match the family without Start light (but for the every-few-weeks chores)", [r28.mom, r28.dad]);
  // with the plan off (Take over only), the kids' own lists read `from` too
  const P = await later(R, at(2026, 12, 14)); P.A.run("hpSwitchOff()"); await P.flush(3000); const pk = kidsToday(P);
  const Pz = await later(Z, at(2026, 12, 14)); Pz.A.run("hpSwitchOff()"); await Pz.flush(3000); const pzk = kidsToday(Pz);
  ok(["ivy", "tam", "bea"].every(k => JSON.stringify(pk[k]) === JSON.stringify(no23(pzk[k]))) && pzk.ivy.length > pk.ivy.length, "the plan switched off (lists straight from the table): the kids' lists still leave out what starts later", [pk.ivy.length, pzk.ivy.length]);
  const pm = momToday(P);
  console.log("  NOTE (not asserted): with the plan switched off, Mom's list on Dec 14 is " + JSON.stringify(pm) + " and Dad's " + JSON.stringify(dadToday(P)) + " — their own lists don't read `from` without the plan (reported as a question).");

  // ── 5. the 🌱 Getting started card on 🗺 Rooms ────────────────────────────────────────────────────────────────────────
  console.log("5. 🌱 Getting started on 🗺 Rooms");
  const cardRe = (what, d, then, last) => new RegExp("^[^]*?🌱 Getting started · next: " + what + " start " + d + (then ? " Then " + then + "\\." : "") + " Last week: " + last + " Start them now A week later");
  const rt = rooms(R);
  ok(cardRe(n2 + " weekly chores", "Mon Dec 28", n3 + " every-few-weeks chores on Mon Jan 11", "nothing was due yet").test(rt) && rt.indexOf("🌱 Getting started") < rt.indexOf("🏠 Whole house"),
    "Tue Dec 8: at the top of 🗺 Rooms — the next step and its date, the one after it, last week (nothing was due yet), the two buttons", rt.slice(0, 260));
  // last week's %: Mon Dec 14 Ivy ticks every row on her lists; on Tue Dec 15 the card shows the week's on-time %
  const K = await later(R, at(2026, 12, 14)); await K.flush(3000);
  for (const s of ["morning", "afternoon", "chores", "evening"]) { const n = K.j("(rtStepsFor('" + s + "','ivy')||[]).length"); for (let i = 0; i < n; i++) { if (K.j("(function(){ var st=rtStepsFor('" + s + "','ivy')[" + i + "]; return !!st&&!st.hdHidden&&!st.llHidden&&rtDueOrLate('" + s + "','ivy',_todayDay," + i + ",st); })()")) K.A.run("_rtMomTick=true; toggleRtStep('" + s + "','ivy'," + i + "); _rtMomTick=false;"); } }
  await K.flush(); const K2 = await later(K, at(2026, 12, 15)); await K2.flush(3000);
  const wk = K2.j("(function(){ var S=hhLogState(), J=hhJobs(), e=_hhDayNum('2026-12-14'), due=0, ok=0; Object.keys(J).forEach(function(id){ var j=J[id]; if(j.status==='retired'||j.hold||j.free||hhLaneOf(j)==='once') return; for(var n=e-6;n<=e;n++){ var c=_hhDayCheck(j,n,S); if(c){ due++; if(c.done&&!c.late) ok++; } } }); return [ok,due]; })()");
  const pct = Math.round(100 * wk[0] / wk[1]), kt = rooms(K2);
  ok(wk[0] > 0 && wk[1] > wk[0] && K2.j("nfrLastWeek()") === pct && cardRe(n2 + " weekly chores", "Mon Dec 28", null, pct + "% done on time").test(kt.replace(/ Then [^.]*\./, "")),
    "Tue Dec 15: last week = done on time ÷ due, the 7 days before today, by the room pages' own record (" + wk[0] + "/" + wk[1] + " = " + pct + "%)", kt.slice(0, 240));
  // A week later → only the next step's rows, only `from`
  const before5 = JSON.parse(JSON.stringify(K2.db.get("")));
  m = K2.mark(); K2.A.run("nfrLater()"); await K2.flush(); const lw5 = hhW(K2.since(m));
  ok(lw5.length === 1 && JSON.stringify(keysOf(lw5[0])) === JSON.stringify(E[2].map(id => "household/jobs/" + id + "/from").sort()) && E[2].every(id => K2.db.get("household/jobs/" + id + "/from") === "2027-01-04")
    && changed(before5, K2.db.get("")).every(k => /^household\/jobs\/wt_[^/]+\/from$/.test(k)) && E[3].every(id => K2.db.get("household/jobs/" + id + "/from") === D3),
    "⏭ A week later: ONE update — the weekly step's `from` paths only, Dec 28 → Mon Jan 4; the every-few-weeks step stays on Jan 11", lw5.map(keysOf).map(k => k.length));
  ok(/🌱 Getting started · next: \d+ weekly chores start Mon Jan 4 Then \d+ every-few-weeks chores on Mon Jan 11\./.test(rooms(K2)), "…the card says Mon Jan 4");
  const before6 = JSON.parse(JSON.stringify(K2.db.get("")));
  m = K2.mark(); K2.A.run("nfrNow()"); await K2.flush(); const nw = hhW(K2.since(m)).filter(x => !isBuild(x));
  ok(nw.length === 1 && JSON.stringify(keysOf(nw[0])) === JSON.stringify(E[2].map(id => "household/jobs/" + id + "/from").sort()) && E[2].every(id => K2.db.get("household/jobs/" + id + "/from") === "2026-12-15")
    && changed(before6, K2.db.get("")).filter(k => !/^houseDay\//.test(k)).every(k => /^household\/jobs\/wt_[^/]+\/from$/.test(k)),
    "⏩ Start them now: ONE update — those rows' `from` = today (Tue Dec 15), nothing else", nw.map(keysOf).map(k => k.length));
  ok(cardRe(n3 + " every-few-weeks chores", "Mon Jan 11", null, "\\d+% done on time").test(rooms(K2)) && K2.j("HouseEng.day({jobs:hhJobs()},'2026-12-16',hdPeople(),hdOv('2026-12-16'))").plan !== undefined && planDue(K2, "2026-12-16").some(id => s2.has(id)),
    "…the card moves on to the last step (Jan 11), and the weekly chores are in the plan from tomorrow", rooms(K2).slice(0, 200));
  // gone after the last date
  const G1 = await later(R, at(2027, 1, 10)), G2 = await later(R, at(2027, 1, 11)), G3 = await later(R, at(2027, 2, 1));
  ok(/🌱 Getting started · next: \d+ every-few-weeks chores start Mon Jan 11/.test(rooms(G1)) && !/Getting started/.test(rooms(G2)) && !/Getting started/.test(rooms(G3)),
    "Sun Jan 10: the card shows the last step; Mon Jan 11 (its date) and after: the card is gone");
  m = G2.mark(); const g2 = [G2.A.run("nfrNow()"), G2.A.run("nfrLater()")]; await G2.flush();
  ok(g2.every(x => x === null) && hhW(G2.since(m)).filter(x => !isBuild(x)).length === 0, "…and its buttons do nothing then");
  // not Mom
  const NMc = await later(R, at(2026, 12, 9)); NMc.A.run("momModeActive=false; adminPinUnlocked=false;"); m = NMc.mark(); const nmr = [NMc.A.run("nfrNow()"), NMc.A.run("nfrLater()")]; await NMc.flush();
  ok(NMc.j("nfrCardHTML()") === "" && nmr.every(x => x === null) && hhW(NMc.since(m)).filter(x => !isBuild(x)).length === 0, "not in Mom mode: no card, and the buttons write nothing");

  // ── 6. a family that never used Start light sees nothing ────────────────────────────────────────────────────────────
  console.log("6. Families without Start light");
  ok(!/Getting started/.test(rooms(Z)) && Z.j("nfrCardHTML()") === "" && !/Getting started/.test(rooms(O)), "the walkthrough with Start light off (turned on, or Look first): no card on 🗺 Rooms");
  const H = await boot(undefined), HB = await boot(undefined, { before: true });
  const views = ["rooms", "review", "person", "today"];
  const same = (a, b) => views.filter(v => draw(a, HH(v)) !== draw(b, HH(v)));
  ok(same(H, HB).length === 0 && H.j("nfrCardHTML()") === "", "Howe: 🗺 Rooms and the other Household pages byte-identical before and after; no card", same(H, HB));
  const oldTree = { household: { jobs: { j_counter: { label: "Wipe the kitchen counters", who: "nora", slot: "chores", cad: "wk:1", from: "2027-03-01", area: "cleaning", floor: "down", status: "active", verdict: "", note: "", src: { kind: "new" }, source: "Household tab", order: 0, ts: START } } } };
  const ON = await boot(OLD, { tree: JSON.parse(JSON.stringify(oldTree)) }), OB = await boot(OLD, { before: true, tree: JSON.parse(JSON.stringify(oldTree)) });
  ok(same(ON, OB).length === 0 && ON.j("nfrCardHTML()") === "", "a family on the built-in rooms (one chore with a Starts date ahead): every page byte-identical, no card", same(ON, OB));
  for (const [nm, B] of [["Howe", H], ["a family on the built-in rooms", ON]]) { m = B.mark(); const r = [B.A.run("nfrNow()"), B.A.run("nfrLater()")]; B.A.run("nfOpen=true; nfScr='done';"); const u = B.j("nfrUpd()"); B.A.run("nfOpen=false; nfScr='';"); await B.flush();
    ok(r.every(x => x === null) && !Object.keys(u).length && hhW(B.since(m)).length === 0, nm + ": forced, the buttons and Start light write nothing"); }

  // mid-walkthrough: her own rooms, starters with a date ahead, but Done not reached (no doneAt) — no card, the buttons write nothing
  const MWt = JSON.parse(JSON.stringify(tree0)); E[2].forEach(id => { MWt.household.jobs[id].from = D2; }); delete (MWt.household.meta.setup || {}).doneAt;
  const MW = await boot(LARCH, { tree: MWt }); m = MW.mark(); const mwr = [MW.A.run("nfrNow()"), MW.A.run("nfrLater()")]; await MW.flush();
  ok(MW.j("hhRoomsOwn()") === true && !MW.db.get("household/meta/setup/doneAt") && MW.j("nfrAhead().length") === 1 && MW.j("nfrCardHTML()") === "" && !/Getting started/.test(rooms(MW))
    && mwr.every(x => x === null) && hhW(MW.since(m)).length === 0 && E[2].every(id => MW.db.get("household/jobs/" + id + "/from") === D2),
    "mid-walkthrough (her own rooms, " + E[2].length + " starters dated Dec 28, no doneAt): no card on 🗺 Rooms, and Start them now / A week later write nothing", [MW.j("nfrCardHTML()").slice(0, 80), hhW(MW.since(m)).map(keysOf)]);
  // the built-in rooms (Howe) with walkthrough rows dated ahead AND doneAt: no card, no Done line, nothing written
  const BIt = { household: { jobs: {}, meta: { setup: { v: 1, step: "done", doneAt: START - 864e5 } } } };
  E[2].slice(0, 3).concat(E[3].slice(0, 1)).forEach(id => { BIt.household.jobs[id] = Object.assign({}, J0[id], { from: E[3].indexOf(id) >= 0 ? D3 : D2 }); });
  const BIR = await boot(undefined, { tree: JSON.parse(JSON.stringify(BIt)) }); m = BIR.mark();
  BIR.A.run("nfOpen=true; nfScr='done';"); const bDone = BIR.A.run("nfrDoneHTML()"), bUpd = BIR.j("nfrUpd()"); BIR.A.run("nfOpen=false; nfScr='';");
  const bMv = [BIR.A.run("nfrNow()"), BIR.A.run("nfrLater()"), BIR.A.run("nfrMove(7)")]; await BIR.flush();
  ok(BIR.j("hhRoomsOwn()") === false && !!BIR.db.get("household/meta/setup/doneAt") && BIR.j("nfrAhead().length") === 2 && BIR.j("nfrCardHTML()") === "" && !/Getting started/.test(rooms(BIR))
    && bDone === "" && !Object.keys(bUpd).length && bMv.every(x => x === null) && hhW(BIR.since(m)).length === 0,
    "the built-in rooms (Howe) with walkthrough rows dated ahead and doneAt set: no card, no 🌱 line on Done, nfrUpd and nfrMove write nothing", [BIR.j("nfrCardHTML()").slice(0, 80), bDone.slice(0, 60), bUpd, hhW(BIR.since(m)).map(keysOf)]);

  // ── 7. ?dryrun=1 writes nothing ─────────────────────────────────────────────────────────────────────────────────────
  console.log("7. Dry run");
  const Y = await boot(LARCH, { dry: true }); await walkAll(Y); m = Y.mark(); Y.A.run("nfLookFirst()"); await Y.flush();
  const yd = Y.j("hhJobs()['" + E[2][0] + "'].from"); Y.A.run("nfrLater()"); Y.A.run("nfrNow()"); await Y.flush();
  ok(hhW(Y.since(m)).length === 0 && !Y.db.get("household") && yd === D2, "?dryrun=1: Start light on Look first and both card buttons write nothing to the database (the page follows in memory only)", hhW(Y.since(m)).map(keysOf));
  const Y2 = await boot(LARCH, { dry: true }); await walkAll(Y2); m = Y2.mark(); Y2.A.run("nfTurnOn()"); await Y2.flush(3000);
  ok(hhW(Y2.since(m)).length === 0, "?dryrun=1: Turn it on with Start light writes nothing");

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
  console.log((fail ? "FAIL" : "PASS") + " — " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("✗ crashed: " + (e && e.stack || e)); process.exit(1); });
