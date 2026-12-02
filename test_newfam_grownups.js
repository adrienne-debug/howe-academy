/*
 * test_newfam_grownups.js — the walkthrough's Mom and Dad step (screen 10, NFGROWN in house.js) — DESIGN_new_family_walkthrough_
 * 2026-11-24, Part 3.1 screen 10; her pick 2026-12-01 "A, add your own": a screen that suggests nothing — what the rooms and pets already
 * gave each grown-up, then "＋ add your own" for each. Her standing rule: nothing of her own Mom list is ever suggested ("Remove them
 * completely").
 *
 * Boots the WHOLE app in the repo's sandbox (test_fixtures/demo_week_sandbox.js: fake page, in-memory pretend database, no network)
 * as made-up families and compares with "the app before" (this slice taken out of today's house.js by stripHouse below — or, from a
 * clean source, NFGROWN_BEFORE_SRC=<an index.html> and NFGROWN_BEFORE_HOUSE=<a house.js>). Those must be a state WITH the self-care
 * step (NFCARE) and WITHOUT this one (NFGROWN): the branch this stands on (`git show claude/newfam-walk-stars:house.js`), or main once
 * that is merged and until this one is. A state that already has NFGROWN fails the first check by design.
 *
 *   MAPLE  — three kids: Wren 7th grade, Oli 2nd, Pip Pre-K; a dog; the family file names no grown-ups (the app's Mom and Dad)
 *   ROWAN  — a household with no kids whose family file names one grown-up (adults: {mom: "Robin"}) — no Dad
 *   HOWE   — Howe (no family file);  OLD — a family already set up on the built-in rooms
 *   node test_newfam_grownups.js [-v]       (NFGROWN_INDEX / NFGROWN_HOUSE: another index.html / house.js, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const INDEX = process.env.NFGROWN_INDEX || path.join(__dirname, "index.html");
const HOUSE = process.env.NFGROWN_HOUSE || path.join(__dirname, "house.js");
const VERBOSE = process.argv.includes("-v");
let pass = 0, fail = 0;
const ok = (c, m, extra) => { if (c) { pass++; if (VERBOSE) console.log("  ✓ " + m); } else { fail++; console.log("  ✗ " + m + (extra !== undefined ? "  " + String(typeof extra === "string" ? extra : JSON.stringify(extra)).slice(0, 500) : "")); } };

// ── "the app before": this slice taken out of today's house.js (index.html carries only its test_src marker) ─────────────
function cutBlock(s, a, z) { const i = s.indexOf(a), j = s.indexOf(z); if (i < 0 || j < 0) throw new Error("block not found: " + a); const e = s.indexOf("\n", j); return s.slice(0, i) + s.slice(e + 1); }
function stripHouse(s) { if (s.indexOf("// NFDONE_START") >= 0) s = cutBlock(s, "// NFDONE_START", "// NFDONE_END").split("\n").filter(l => l.indexOf("// NFDONE") < 0).join("\n");   // the last step stands on this one
  s = cutBlock(s, "// NFGROWN_START", "// NFGROWN_END"); return s.split("\n").filter(l => l.indexOf("// NFGROWN") < 0).join("\n"); }
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "nfgrown-"));
const SRC = fs.readFileSync(INDEX, "utf8"), HSRC = fs.readFileSync(HOUSE, "utf8");
let BI = SRC, BH = "";
try { BI = process.env.NFGROWN_BEFORE_SRC ? fs.readFileSync(process.env.NFGROWN_BEFORE_SRC, "utf8") : SRC.split("\n").filter(l => l !== "// ⇢ house.js: NFGROWN").join("\n"); } catch (e) { ok(false, "the app before: index.html read", String(e)); }
try { BH = process.env.NFGROWN_BEFORE_HOUSE ? fs.readFileSync(process.env.NFGROWN_BEFORE_HOUSE, "utf8") : stripHouse(HSRC); } catch (e) { ok(false, "stripHouse runs", String(e)); }
ok(!!BH && !/NFGROWN|wgDoorHTML|wgGo|wgSave/.test(BH) && !/NFGROWN/.test(BI) && /NFCARE_START/.test(BH), "the app before: the self-care step there, no trace of this one left");
const INDEX_BEFORE = path.join(TMP, "index.html"), HOUSE_BEFORE = path.join(TMP, "house.js");
fs.writeFileSync(INDEX_BEFORE, BI); fs.writeFileSync(HOUSE_BEFORE, BH || HSRC);

// ── boot ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
const FB = { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" };
const kid = (id, name, grade, color) => Object.assign({ id, name, color, badge: "#eeeeee", schoolAge: grade !== "PreK" }, grade ? { grade } : {});
const MAPLE = { familyId: "maple", familyName: "Maple Family", windowText: "School day", firebase: FB,
  roster: [kid("wren", "Wren", "7", "#1e3a5f"), kid("oli", "Oli", "2", "#c45e1a"), kid("pip", "Pip", "PreK", "#15803d")] };
const ROWAN = { familyId: "rowan", familyName: "Rowan Home", kind: "household", roster: [], adults: { mom: "Robin" }, firebase: FB };
const START = new Date(2026, 11, 8, 10, 0, 0).getTime();   // Tuesday 8 Dec 2026, 10:00
const NOV = new Date(2026, 10, 10, 9, 0, 0).getTime();
function seededMath() { let x = 12345; const M = Object.create(Math); M.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; return M; }
async function boot(family, o) {
  o = o || {};
  const clock = S.makeClock(START); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = S.makeDb(o.tree || {}, clock, sched);
  const A = S.bootDevice({ name: "nf", dev: o.dev || "dev_a", db, clock, sched, family, indexPath: o.before ? INDEX_BEFORE : INDEX, globals: { Math: seededMath() } });
  await sched.run(clock.now + 3000);
  A.momOn(); if (o.dry) A.run("_dryRun=function(){ return true; }");
  await sched.run(clock.now + 3000);
  vm.runInContext(fs.readFileSync(o.before ? HOUSE_BEFORE : HOUSE, "utf8"), A.ctx, { filename: "house.js" });
  try { A.run("rlHistReady()"); } catch (e) {}
  await sched.run(clock.now + 3000);
  const B = { A, db, clock, sched, flush: ms => sched.run(clock.now + (ms || 1500)), j: e => JSON.parse(A.run("JSON.stringify(" + e + ")")) };
  B.mark = () => db.log.length; B.since = m => db.log.slice(m);
  return B;
}
const textOf = h => String(h || "").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]*\splaceholder="([^"]*)"[^>]*>/g, " $1 ").replace(/<[^>]+>/g, " ")
  .replace(/&amp;/g, "&").replace(/&#39;|&rsquo;|’/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
const MOM = v => 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; mpSubView="' + v + '";';
const HH = v => MOM("house") + ' hhView="' + v + '"; hcId="";';
const RENDER = 'renderMomsPlan(document.getElementById("content"))';
function draw(B, setup, expr) {
  const c = B.A.ctx.document.getElementById("content");
  try { c.innerHTML = ""; if (setup) B.A.run(setup); const r = B.A.run(expr || RENDER); return (typeof r === "string" && r.length > String(c.innerHTML).length) ? r : String(c.innerHTML); }
  catch (e) { return "ERROR " + String(e && e.message || e).slice(0, 200); }
}
const page = B => textOf(draw(B, HH("review")));
const one = (B, m) => { const w = B.since(m); return w.length === 1 && w[0].op === "update" && w[0].path === "" ? w[0] : null; };
const keysOf = w => w ? w.keys.slice().sort() : [];
const hhW = ws => ws.filter(w => /^household/.test(w.path) || (w.op === "update" && w.path === "") || (w.keys || []).some(k => /^household/.test(k)));
async function walkHome(B, floors, rooms, beds) {
  B.A.run("hsStart()"); floors.forEach(f => B.A.run('hsFloorTick("' + f + '")')); B.A.run("hsSave()"); B.A.run("hsSave()");
  rooms.forEach(list => { list.forEach(k => B.A.run('hsOptTap("' + k + '",1)')); B.A.run("hsSave()"); });
  if (beds) { Object.keys(beds).forEach(r => beds[r].forEach(w => B.A.run('hsBedTap("' + r + '","' + w + '")'))); B.A.run("hsSave()"); }
  B.A.run("hsClose()"); await B.flush();
}
async function walkChores(B, momTicks) { B.A.run("wcStart()"); for (let i = 0; i < 40 && B.A.run("wcScr") !== "end"; i++) { if (momTicks && /^room:/.test(B.A.run("wcScr"))) momTicks(B); B.A.run("wcSave()"); } B.A.run("wcClose()"); await B.flush(); }
async function walkCare(B, pets) { B.A.run("wcpStart()"); for (let i = 0; i < 10 && B.A.run("wcpScr") !== "pets"; i++) B.A.run("wcpSave()"); (pets || []).forEach(k => B.A.run("wcpPetKind('" + k + "')")); B.A.run("wcpSave()"); B.A.run("wcpClose()"); await B.flush(); }
const jobs = B => B.db.get("household/jobs") || {};

(async () => {
  console.log("test_newfam_grownups.js — the walkthrough's Mom and Dad step (screen 10)");
  const H = await boot(undefined), M = await boot(MAPLE);
  const MC = H.j("Object.keys(MC_DEFAULT).map(function(k){ return MC_DEFAULT[k].label; })");

  // ── 1. MAPLE: kids, a dog, the app's Mom and Dad ──────────────────────────────────────────────────────────────────────
  console.log("1. MAPLE: the door, the screen, ＋ add your own, Next");
  await walkHome(M, ["main"], [["kitchen", "bath"]]); await walkChores(M); await walkCare(M, ["dog"]);
  ok(M.db.get("household/meta/setup/step") === "grownups", "after pets: step = grownups");
  const door = page(M);
  ok(/✅ Self-care and pets are set up: \d+ self-care steps, 6 pet chores\. Next: any jobs of your own, Mom and Dad\. Add your own jobs ✎ Go through self-care and pets again/.test(door), "the door: \"Next: any jobs of your own, Mom and Dad\" [Add your own jobs]", door.slice(0, 300));
  const F = {}; Object.keys(jobs(M)).forEach(id => { const j = jobs(M)[id]; if (/^wt_/.test(id) && !/^wt_care_/.test(id) && j.status !== "retired" && (j.who === "mom" || j.who === "dad")) F[j.who] = (F[j.who] || 0) + 1; });
  let m = M.mark(); M.A.run("wgGo()"); const s1h = draw(M, HH("review")), s1 = textOf(s1h);
  ok(M.A.run("wgOpen") === true && M.since(m).length === 0, "Add your own jobs opens the screen; nothing written by opening it");
  ok(/👪 Mom and Dad Mom and Dad Nothing is suggested here\. Add any jobs of your own, or tap Next\./.test(s1) && new RegExp("From the rooms and pets: Mom " + (F.mom ? F.mom + " chores?" : "none yet") + " · Dad " + (F.dad ? F.dad + " chores?" : "none yet")).test(s1), "the top: \"Nothing is suggested here\" and what the rooms and pets already gave each grown-up", s1.slice(s1.indexOf("👪 Mom"), s1.indexOf("👪 Mom") + 260));
  ok((s1.match(/Type a job ＋ Add your own/g) || []).length === 2 && !/☑|☐/.test(s1.slice(s1.indexOf("👪 Mom"))) && M.j("wgDraft").length === 0, "one \"＋ add your own\" box for Mom and one for Dad (hint \"Type a job\"); no line suggested");
  const scr = s1.slice(s1.indexOf("👪 Mom"));
  ok(MC.length === 8 && MC.every(l => scr.toLowerCase().indexOf(String(l).toLowerCase().replace(/^[^a-z]+/, "").slice(0, 12)) < 0), "nothing of Howe's Mom list on the screen, not even as a hint");
  ok(!/⭐|STARS/.test(scr), "no stars anywhere on it");
  const mAdd = M.mark(); const a1 = M.A.run('wgAdd("mom","Pay the bills")'), a2 = M.A.run('wgAdd("dad","Change the furnace filter")'), a0 = M.A.run('wgAdd("mom","   ")'), a3 = M.A.run('wgAdd("mom","Pay the bills")'), ax = M.A.run('wgAdd("wren","Feed the fish")');
  ok(a1 === "wt_gu_mom_pay_the_bills" && a2 === "wt_gu_dad_change_the_furnace_filter" && a0 === null && a3 === "wt_gu_mom_pay_the_bills_2" && ax === null && M.j("wgDraft").length === 3, "＋ add your own: fixed ids (wt_gu_<who>_<job>; the same name twice → _2); an empty name, or a kid, adds nothing", [a1, a2, a0, a3, ax]);
  const e0 = M.A.run('wgAdd("mom","")'), e1 = M.A.run('wgAdd("dad","  \t ")'); await M.flush();
  ok(e0 === null && e1 === null && M.j("wgDraft").length === 3 && hhW(M.since(mAdd)).length === 0, "an empty or spaces-only name adds no line; no tap writes anything (only Next does)", [e0, e1, M.j("wgDraft").length]);
  M.A.run("wgTick(2)"); M.A.run("wgOpenLine(0)"); const ed = textOf(draw(M, HH("review")));
  ok(/Pay the bills (Mon|Tue|Wed|Thu|Fri|Sat) · 15 min ▾ HOW OFTEN Every day Mon Tue Wed Thu Fri Sat Sun Every 2 weeks Every 4 weeks As needed MINUTES − 15 \+/.test(ed) && !/WHO|STARS/.test(ed), "tap a line: how often · minutes (no who, no stars)", ed.slice(ed.indexOf("Pay the bills"), ed.indexOf("Pay the bills") + 200));
  M.A.run("wgSetCad(0,'wk:2')"); M.A.run("wgMin(0,5)");
  const dmin = () => M.j("wgDraft")[1].minutes; for (let q = 0; q < 10; q++) M.A.run("wgMin(1,-5)"); const dlo = dmin(); for (let q = 0; q < 60; q++) M.A.run("wgMin(1,5)"); const dhi = dmin(); M.A.run("wgMin(1,-200)");
  const dline = textOf(draw(M, HH("review")));
  ok(dlo === 1 && dhi === 240 && dmin() === 40 && /Change the furnace filter (Mon|Tue|Wed|Thu|Fri|Sat) · 40 min/.test(dline), "minutes: never below 1, never above 240; the line shows what will be saved (40)", [dlo, dhi, dmin()]);
  m = M.mark(); M.A.run("wgSave()"); await M.flush(); const u1 = one(M, m);
  ok(!!u1 && JSON.stringify(keysOf(u1)) === '["household/jobs/wt_gu_dad_change_the_furnace_filter","household/jobs/wt_gu_mom_pay_the_bills","household/meta/setup/step"]' && M.db.get("household/meta/setup/step") === "limits",
    "Next: ONE multi-path update — her two ticked jobs + the step (→ limits, where slice 10 picks up); the unticked one not written", keysOf(u1));
  const pj = jobs(M).wt_gu_mom_pay_the_bills || {}, dj = jobs(M).wt_gu_dad_change_the_furnace_filter || {};
  ok(pj.who === "mom" && pj.src && pj.src.kind === "momChore" && pj.src.id === "wt_gu_mom_pay_the_bills" && pj.slot === "" && pj.pts === 0 && pj.room === "any" && pj.level === 1 && pj.status === "active" && pj.cad === "wk:2" && pj.minutes === 20 && pj.source === "walkthrough 2026-12-08" && pj.from === "2026-12-08" && !pj.doneAt,
    "a job of hers is shaped as ＋ Add a chore makes a Mom row: who mom, src momChore, no slot, 0 ⭐, no room, level 1, how often + minutes as she set them", pj);
  ok(dj.who === "dad" && dj.src.kind === "dadChore" && dj.pts === 0 && /^wk:[0-5]$/.test(dj.cad) && dj.minutes === 40, "…and Dad's: who dad, src dadChore, the 40 minutes the line showed", dj);
  ok(!M.db.get("household/meta/setup/doneAt") && !M.db.get("household/meta/takeover"), "doneAt not written; Take over not turned on");
  ok(M.j("Object.values(mcAll()).map(function(c){ return c.label; })").indexOf("Pay the bills") < 0, "Take over off (a kid family): her job is in the Household table, not on Mom's list yet (mcAll) — as every walkthrough row");
  const et = textOf(draw(M, HH("review")));
  ok(/✅ Mom and Dad are set up Mom: 1 job of your own Dad: 1 job of your own\. More comes next\./.test(et) && /← Back Done/.test(et), "the end: what each has of their own; More comes next", et.slice(et.indexOf("✅ Mom"), et.indexOf("✅ Mom") + 160));
  M.A.run("wgClose()"); ok((/✅ Mom and Dad: 2 jobs of your own\. More comes next\./.test(page(M)) && /Go through your own jobs again/.test(page(M))) || (/✅ Your own jobs are in\. Next: how many minutes each person can do/.test(page(M)) && /✎ Your own jobs again/.test(page(M))), "closed: the door says so (with the last step built: what comes next)");

  // ── 2. a second run, untick, Back, Do this later, another device, dry-run, the step never back ─────────────────────────
  console.log("2. A second run · untick · Back · resume · dry-run");
  const before = JSON.stringify(jobs(M)); M.A.run("wgGo()"); const again = M.j("wgDraft"); const top2 = textOf(draw(M, HH("review")));
  ok(new RegExp("From the rooms and pets: Mom " + (F.mom ? F.mom + " chores?" : "none yet") + " · Dad " + (F.dad ? F.dad + " chores?" : "none yet")).test(top2), "with her two jobs saved, the top still counts the rooms and pets only (not the jobs typed here)", top2.slice(top2.indexOf("From the rooms"), top2.indexOf("From the rooms") + 80));
  ok(again.length === 2 && again.every(r => r.saved && r.on), "a second run: her two jobs, as saved (the one she unticked is gone — it was never saved)");
  m = M.mark(); M.A.run("wgSave()"); await M.flush();
  ok(hhW(M.since(m)).length === 0 && JSON.stringify(jobs(M)) === before && M.db.get("household/meta/setup/step") === "limits", "…Next writes nothing; nothing doubled; the step stays", hhW(M.since(m)).map(w => w.keys));
  M.A.run("wgGo()"); M.A.run("wgTick(1)"); m = M.mark(); M.A.run("wgSave()"); await M.flush();
  ok(JSON.stringify(keysOf(one(M, m))) === '["household/jobs/wt_gu_mom_pay_the_bills/status","household/jobs/wt_gu_mom_pay_the_bills/verdict"]' && Object.prototype.hasOwnProperty.call(jobs(M), "wt_gu_mom_pay_the_bills") && (jobs(M).wt_gu_mom_pay_the_bills || {}).status === "retired" && (jobs(M).wt_gu_mom_pay_the_bills || {}).verdict === "retire" && (jobs(M).wt_gu_mom_pay_the_bills || {}).label === "Pay the bills", "untick a saved job: retired (status / verdict), never deleted", keysOf(one(M, m)));
  M.A.run("wgGo()"); const back1 = M.j("wgDraft")[1] || {}; M.A.run("wgTick(1)"); M.A.run("wgSave()"); await M.flush();
  ok(back1.id === "wt_gu_mom_pay_the_bills" && back1.on === false && (jobs(M).wt_gu_mom_pay_the_bills || {}).status === "active" && (jobs(M).wt_gu_mom_pay_the_bills || {}).verdict === "", "…it comes back unticked, the same id; ticked again: back to active", back1);
  M.A.run("wgGo()"); const s1a = M.A.run('wgAdd("dad","Sweep the garage")'), s1b = M.A.run('wgAdd("dad","Sweep the garage")'); m = M.mark(); M.A.run("wgSave()"); await M.flush();
  ok(s1a === "wt_gu_dad_sweep_the_garage" && s1b === "wt_gu_dad_sweep_the_garage_2" && keysOf(one(M, m)).filter(k => /sweep_the_garage/.test(k)).length === 2 && !!jobs(M).wt_gu_dad_sweep_the_garage && !!jobs(M).wt_gu_dad_sweep_the_garage_2, "the same name twice for one grown-up: two rows, two ids, and Next writes both", [s1a, s1b, keysOf(one(M, m))]);
  M.A.run("wgGo()"); M.A.run("wgBack()"); ok(M.A.run("wgOpen") === false && M.A.run("wcpOpen") === true && M.A.run("wcpScr") === "pets", "← Back: the pets screen"); M.A.run("wcpClose()");
  M.A.run("wgGo()"); M.A.run('wgAdd("dad","Mow the lawn")'); m = M.mark(); M.A.run("wgClose()"); ok(M.since(m).length === 0 && M.A.run("wgOpen") === false, "Do this later: closes, writes nothing");
  const T = JSON.parse(JSON.stringify(M.db.get(""))); T.household.meta.setup.step = "done";
  const L = await boot(MAPLE, { tree: T }); L.A.run("wgGo()"); L.A.run('wgAdd("mom","Water the garden")'); m = L.mark(); L.A.run("wgSave()"); await L.flush();
  ok(keysOf(one(L, m)).join() === "household/jobs/wt_gu_mom_water_the_garden" && L.db.get("household/meta/setup/step") === "done", "her place already past this step (a later one): Next writes her job only — the step never moves back", keysOf(one(L, m)));
  const R1 = await boot(MAPLE); await walkHome(R1, ["main"], [["kitchen"]]); await walkChores(R1); await walkCare(R1, []);
  R1.A.run("wgGo()"); R1.A.run('wgAdd("mom","Plan the meals")'); R1.A.run("wgClose()"); await R1.flush();
  const R2 = await boot(MAPLE, { dev: "dev_b", tree: JSON.parse(JSON.stringify(R1.db.get(""))) });
  ok(/Next: any jobs of your own, Mom and Dad\. Add your own jobs/.test(page(R2)), "another device, mid-way: the door still offers it");
  R2.A.run("wgGo()"); R2.A.run('wgAdd("mom","Plan the meals")'); R2.A.run("wgSave()"); await R2.flush(); R2.A.run("wgGo()");
  ok(R2.j("wgDraft").length === 1 && R2.j("wgDraft")[0].id === "wt_gu_mom_plan_the_meals", "…and comes back as saved there");
  const D = await boot(MAPLE, { dry: true }); await walkHome(D, ["main"], [["kitchen"]]); await walkChores(D); await walkCare(D, []);
  m = D.mark(); D.A.run("wgGo()"); D.A.run('wgAdd("mom","Pay the bills")'); D.A.run("wgSave()"); await D.flush();
  ok(D.since(m).length === 0 && !D.db.get("household") && D.A.run("wgScr") === "end", "?dryrun=1: the Mom and Dad step runs on screen and writes nothing");

  // ── 3. a home with no kids, one grown-up named; no Dad invented ────────────────────────────────────────────────────────
  console.log("3. No kids, one grown-up (no Dad)");
  const K = await boot(ROWAN);
  ok(K.j("wgAdults()").join() === "mom", "the family file names one grown-up (Robin): only her");
  await walkHome(K, ["main"], [["kitchen"]]); await walkChores(K, B => { B.A.run("wcTick(0)"); B.A.run("wcTick(1)"); }); await walkCare(K, []);
  const kd = page(K);
  ok(/Next: any jobs of your own, Robin\. Add your own jobs/.test(kd), "the door names only her", kd.slice(0, 260));
  K.A.run("wgGo()"); const kt = textOf(draw(K, HH("review"))), kscr = kt.slice(kt.indexOf("👪"));
  ok(/👪 Your own jobs Robin Nothing is suggested here\. Add any jobs of your own, or tap Next\. From the rooms and pets: Robin 2 chores Robin/.test(kscr) && !/Dad|Grown-up 2/.test(kscr) && (kscr.match(/Type a job/g) || []).length === 1 && K.j("wgDraft").length === 0, "the same screen with only Robin — no Dad, one box; the room jobs she ticked are counted, not offered again", kscr.slice(0, 260));
  ok(K.A.run('wgAdd("dad","Clean the gutters")') === null, "…a Dad job cannot be added (no Dad is invented)");
  K.A.run('wgAdd("mom","Call the plumber")'); K.A.run("wgSave()"); await K.flush();
  ok((jobs(K).wt_gu_mom_call_the_plumber || {}).who === "mom" && Object.keys(jobs(K)).filter(id => /^wt_gu_/.test(id)).length === 1, "her one job saved; nothing doubled with the room jobs");
  ok(K.j("Object.values(mcAll()).map(function(c){ return c.label; })").indexOf("Call the plumber") >= 0, "a household (Take over on): her job is on her own list at once (mcAll / My day)");
  ok(textOf(draw(K, HH("review"))).indexOf("Robin is set up") >= 0 || /✅ Robin is set up/.test(textOf(draw(K, HH("review")))), "the end says \"Robin is set up\"");

  // ── 4. who never meets it; Howe and a family on the built-in rooms see exactly what they saw before ────────────────────
  console.log("4. Howe · a family on the built-in rooms · not Mom");
  const HB = await boot(undefined, { before: true }), HN = H;
  const views = ["review", "rooms", "room", "person", "week", "area", "today"];
  const same = (a, b) => views.filter(v => draw(a, HH(v)) !== draw(b, HH(v)));
  ok(same(HN, HB).length === 0, "Howe: every Household page byte-identical before and after", same(HN, HB));
  const oldTree = { household: { jobs: { j_counter: { label: "Wipe the kitchen counters", who: "nora", slot: "chores", cad: "daily", area: "cleaning", floor: "down", status: "active", verdict: "", note: "", src: { kind: "new" }, source: "Household tab", order: 0, ts: NOV } } } };
  const OLD = { familyId: "ridge", familyName: "Ridge Family", windowText: "School day", firebase: FB, roster: [kid("nora", "Nora", "3", "#1e3a5f")] };
  const OB = await boot(OLD, { before: true, tree: JSON.parse(JSON.stringify(oldTree)) }), ON = await boot(OLD, { tree: JSON.parse(JSON.stringify(oldTree)) });
  ok(same(ON, OB).length === 0, "a family on the built-in rooms: every Household page byte-identical before and after", same(ON, OB));
  const NM = await boot(MAPLE); await walkHome(NM, ["main"], [["kitchen"]]); await walkChores(NM); await walkCare(NM, []); NM.A.run("momModeActive=false; adminPinUnlocked=false;");
  for (const [nm, B] of [["Howe", HN], ["a home on the built-in rooms", ON], ["not in Mom mode", NM]]) {
    const hd = JSON.stringify(B.j("householdData")); m = B.mark(); B.A.run("wgGo()"); const opened = B.A.run("wgOpen");
    B.A.run("wgOpen=true; wgScr='grownups'; wgEdit=-1; wgDraft=[{id:'wt_gu_mom_gate_probe',emoji:'🧹',label:'Gate probe',who:'mom',cad:'daily',minutes:5,on:true,saved:false}];");
    const r = B.A.run("wgSave()"); B.A.run('wgAdd("mom","Gate probe two")'); B.A.run("wgTick(0)"); B.A.run("wgSetCad(0,'wk:2')"); B.A.run("wgMin(0,5)"); await B.flush();
    ok(opened === false && r === null && B.since(m).length === 0 && JSON.stringify(B.j("householdData")) === hd, nm + ": never opens; forced open, Next and every tap write nothing and change nothing saved", B.since(m).map(w => w.op + " " + w.path + " " + (w.keys || []).slice(0, 3).join()));
    B.A.run("wgOpen=false; wgDraft=null; wgScr='';");
  }
  ok(NM.A.run("hsDoorHTML().html") === "", "not in Mom mode: no door");
  const NB = await boot(MAPLE, { before: true }), NN = await boot(MAPLE);
  for (const B of [NB, NN]) { await walkHome(B, ["main"], [["kitchen"]]); await walkChores(B); B.A.run("wcpStart()"); }
  ok(textOf(draw(NN, HH("review"))) === textOf(draw(NB, HH("review"))), "mid-way through the self-care step, the screen is the same before and after (this step shows nothing until pets are done)");

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
  console.log((fail ? "FAIL" : "PASS") + " — " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("✗ crashed: " + (e && e.stack || e)); process.exit(1); });
