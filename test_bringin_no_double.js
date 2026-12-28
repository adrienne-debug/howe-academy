/*
 * test_bringin_no_double.js — 📥 "Bring in the N new" never doubles Mom's or Dad's chores once Take over is on (HHNODOUBLE in
 * index.html; her "Yes, fix it" 2026-12-02 to bringin-double-note.md). Under Take over her list and Dad's are built from the table
 * (hhDerivePerson, keyed by the row's src.id) but hhLiveRows named each "mc_"/"dc_" + that key, so every Mom/Dad row made IN the
 * table (＋ Add a chore, the walkthrough's wt_gu_ rows, Give to) was "new" on 📋 Review and a tap wrote a second copy. Now each record
 * built from the table carries its row id as a hidden _hh (hhNdTag: not enumerable — no save, copy or JSON carries it), and
 * hhLiveRows reads it.
 *
 * Boots the WHOLE app in the repo's sandbox (test_fixtures/demo_week_sandbox.js; house_world.js's guarded db for the plan's houseDay
 * reads) as made-up families and compares with "the app before" — this fix taken out of today's index.html by stripIndex below, or,
 * from a clean source, BND_BEFORE_SRC=<an index.html> (origin/main until this is merged; after that, the first parent of its merge).
 *
 *   LINDEN — Ada 6th grade, Ben 3rd: old lists (momChores / dadChores / config/routines), then Take over (a long-running kid family)
 *   ROWAN  — a household with no kids (Take over on by itself);   ELM — a kid family whose table holds 60 Mom/Dad rows of its own
 *   node test_bringin_no_double.js [-v]      (BND_INDEX / BND_HOUSE: another index.html / house.js, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const { guarded } = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const INDEX = process.env.BND_INDEX || path.join(__dirname, "index.html");
const HOUSE = process.env.BND_HOUSE || path.join(__dirname, "house.js");
const VERBOSE = process.argv.includes("-v");
let pass = 0, fail = 0;
const ok = (c, m, extra) => { if (c) { pass++; if (VERBOSE) console.log("  ✓ " + m); } else { fail++; console.log("  ✗ " + m + (extra !== undefined ? "  " + String(typeof extra === "string" ? extra : JSON.stringify(extra)).slice(0, 600) : "")); } };

// ── "the app before": the block and its three marked edits taken out ────────────────────────────────────────────────────────
function cutBlock(s, a, z) { const i = s.indexOf(a), j = s.indexOf(z); if (i < 0 || j < 0) throw new Error("block not found: " + a); const e = s.indexOf("\n", j); return s.slice(0, i) + s.slice(e + 1); }
function swap(s, a, b) { if (s.split(a).length !== 2) throw new Error("not found once: " + a.slice(0, 70)); return s.split(a).join(b); }
function stripIndex(s) {
  s = cutBlock(s, "// HHNODOUBLE_START", "// HHNODOUBLE_END");
  s = swap(s, 'rows.push({id:c._hh||("mc_"+hhSlug(id)),who:"mom",', 'rows.push({id:"mc_"+hhSlug(id),who:"mom",');
  s = swap(s, 'rows.push({id:c._hh||("dc_"+hhSlug(id)),who:"dad",', 'rows.push({id:"dc_"+hhSlug(id),who:"dad",');
  s = swap(s, 'source:"momChores"}); });   /* HHNODOUBLE */\n', 'source:"momChores"}); });\n');
  s = swap(s, 'source:"dadChores"}); });   /* HHNODOUBLE */\n', 'source:"dadChores"}); });\n');
  s = swap(s, 'out[key]=c; if(typeof hhNdTag==="function") hhNdTag(c,id); /* HHNODOUBLE */ });', 'out[key]=c; });');
  s = swap(s, 'o[key]=c; if(typeof hhNdTag==="function") hhNdTag(c,id); /* HHNODOUBLE */ });', 'o[key]=c; });');
  return s;
}
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "bnd-"));
const SRC = fs.readFileSync(INDEX, "utf8");
let BI = "";
try { BI = process.env.BND_BEFORE_SRC ? fs.readFileSync(process.env.BND_BEFORE_SRC, "utf8") : stripIndex(require(path.join(__dirname, "test_fixtures", "care_grid_out.js")).out(require(path.join(__dirname, "test_fixtures", "grown_skip_out.js")).out(SRC))); } catch (e) { ok(false, "stripIndex runs", String(e)); }   // CAREGRID (2026-12-05) copies the HHNODOUBLE tag into its own row, and GROWNSKIP reads it: both taken out first
ok(!!BI && !/HHNODOUBLE|hhNdTag|c\._hh\|\|\("[md]c_"/.test(BI), "the app before: no trace of this fix left");
const INDEX_BEFORE = path.join(TMP, "index.html"); fs.writeFileSync(INDEX_BEFORE, BI || SRC);

// ── boot ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const FB = { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" };
const kid = (id, name, grade, color) => Object.assign({ id, name, color, badge: "#eeeeee", schoolAge: true }, grade ? { grade } : {});
const LINDEN = { familyId: "linden", familyName: "Linden Family", windowText: "School day", firebase: FB, roster: [kid("ada", "Ada", "6", "#1e3a5f"), kid("ben", "Ben", "3", "#c45e1a")] };
const ELM = { familyId: "elm", familyName: "Elm Family", windowText: "School day", firebase: FB, roster: [kid("ivy", "Ivy", "5", "#7c3aed"), kid("rex", "Rex", "2", "#0f766e")] };
const ROWAN = { familyId: "rowan", familyName: "Rowan Home", kind: "household", roster: [], adults: { mom: "Robin" }, firebase: FB };
const START = new Date(2026, 11, 8, 10, 0, 0).getTime();   // Tuesday 8 Dec 2026, 10:00
const NOV = new Date(2026, 10, 10, 9, 0, 0).getTime();
const TODAY = "2026-12-08";
function seededMath() { let x = 12345; const M = Object.create(Math); M.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; return M; }
async function boot(family, o) {
  o = o || {};
  const clock = S.makeClock(START); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = guarded(S.makeDb(JSON.parse(JSON.stringify(o.tree || {})), clock, sched));
  const A = S.bootDevice({ name: "bnd", dev: "dev_a", db, clock, sched, family, indexPath: o.before ? INDEX_BEFORE : INDEX, globals: { Math: seededMath() } });
  await sched.run(clock.now + 3000); A.momOn(); await sched.run(clock.now + 3000);
  vm.runInContext(fs.readFileSync(HOUSE, "utf8"), A.ctx, { filename: "house.js" });
  try { A.run("rlHistReady()"); } catch (e) {}
  A.run("window.confirm=function(){ return true; }; var _gid=document.getElementById.bind(document); document.getElementById=function(x){ return /^hh-add-/.test(x)?null:_gid(x); };");
  await sched.run(clock.now + 3000);
  const B = { A, db, clock, sched, flush: ms => sched.run(clock.now + (ms || 1500)), j: e => JSON.parse(A.run("JSON.stringify(" + e + ")")) };
  B.mark = () => db.log.length; B.since = m => db.log.slice(m);
  return B;
}
const textOf = h => String(h || "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const MOM = v => 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; mpSubView="' + v + '"; hhView="review"; hcId="";';
function draw(B, setup, expr) {
  const c = B.A.ctx.document.getElementById("content");
  try { c.innerHTML = ""; B.A.run(setup); B.A.run(expr || 'renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); }
  catch (e) { return "ERROR " + String(e && e.message || e).slice(0, 200); }
}
const review = B => draw(B, MOM("house"));
const myDay = B => draw(B, MOM("plan"));
const dadDay = B => draw(B, MOM("plan"), 'renderDadsDay(document.getElementById("content"))');
const newN = h => { const m = /(\d+) new on the lists/.exec(textOf(h)); return m ? +m[1] : 0; };
const wl = ws => ws.map(w => w.op + " " + (w.path || "") + (w.keys ? " " + w.keys.slice().sort().join(",") : ""));
const lists = B => B.j("[mcAll(),dcAll()]");
const lsAll = B => { const st = B.A.ctx.localStorage, out = []; try { for (let i = 0; i < st.length; i++) { const k = st.key(i); out.push(k + "=" + st.getItem(k)); } } catch (e) {} return out.join("\n"); };
const tableIds = B => Object.keys(B.db.get("household/jobs") || {}).sort();

// the made-up family's old lists (a family running the app before the Household table existed)
const LTREE = { config: { routines: { morning: { ada: [{ label: "Brush teeth", emoji: "🦷", pts: 0 }] }, chores: { ada: [{ label: "Unload the dishwasher", emoji: "🍽", pts: 10 }], ben: [{ label: "Feed the cat", emoji: "🐈", pts: 5 }] } } },
  momChores: { mc_a: { label: "Plan the meals", cad: "daily", slot: "", ts: NOV }, mc_b: { label: "Pay the bills", cad: "wk:4", slot: "", ts: NOV } },
  dadChores: { dc_a: { label: "Take out the recycling", cad: "wk:0", slot: "", ts: NOV } } };
// a walkthrough grown-up row, shaped as NFGROWN saves it (house.js): src.id = its own table id
const wtRow = (who, id, label, order) => ({ label, cad: "wk:2", slot: "", pts: 0, who, src: { kind: who === "dad" ? "dadChore" : "momChore", id }, source: "walkthrough 2026-12-01", area: "cleaning", floor: "", room: "any", level: 1, status: "active", verdict: "", note: "", order, ts: NOV });
// Bring in (old way) → Take over → ＋ Add a chore for Mom and for Dad → two walkthrough rows. Returns the table-made ids.
async function longRunning(B) {
  B.A.run("hhImport()"); await B.flush(); B.A.run("hhTakeover(true)"); await B.flush();
  B.A.run('hhAdd.who="mom"; hhAdd.label="Water the plants"; hhAdd.cad="daily"; hhAdd.kind="chore"; hhAdd.slot=""; hhAdd.area="";'); const m1 = B.j("hhAddSave()"); await B.flush();
  B.A.run('hhAdd.who="dad"; hhAdd.label="Change the furnace filter"; hhAdd.cad="28d"; hhAdd.kind="chore"; hhAdd.slot=""; hhAdd.area="";'); const d1 = B.j("hhAddSave()"); await B.flush();
  const upd = { "household/jobs/wt_gu_mom_sweep_the_porch": wtRow("mom", "wt_gu_mom_sweep_the_porch", "Sweep the porch", 40), "household/jobs/wt_gu_dad_mow_the_lawn": wtRow("dad", "wt_gu_dad_mow_the_lawn", "Mow the lawn", 41) };
  B.db.api("seed").ref("").update(upd); await B.flush(3000);
  return [m1, d1, "wt_gu_mom_sweep_the_porch", "wt_gu_dad_mow_the_lawn"];
}

(async () => {
  // ═══ 1. Take over OFF: everything exactly as today ═══════════════════════════════════════════════════════════════════
  {
    const Bf = await boot(LINDEN, { tree: LTREE, before: true }), Af = await boot(LINDEN, { tree: LTREE });
    ok(review(Bf) === review(Af) && /Bring in every chore/.test(review(Af)), "Take over off, empty table: the Review page is byte-identical (📥 Bring in every chore)");
    ok(JSON.stringify(Bf.j("hhLiveRows()")) === JSON.stringify(Af.j("hhLiveRows()")), "Take over off: the live rows (ids, fields, sources) are identical");
    ok(myDay(Bf) === myDay(Af) && dadDay(Bf) === dadDay(Af) && JSON.stringify(lists(Bf)) === JSON.stringify(lists(Af)), "Take over off: My day, Dad's Day and mcAll/dcAll byte-identical");
    let mb = Bf.mark(), ma = Af.mark(); const nb = Bf.j("hhImport()"), na = Af.j("hhImport()"); await Bf.flush(); await Af.flush();
    ok(nb === 6 && na === 6 && JSON.stringify(wl(Bf.since(mb))) === JSON.stringify(wl(Af.since(ma))) && JSON.stringify(Bf.db.get("household/jobs")) === JSON.stringify(Af.db.get("household/jobs")),
      "Take over off: 📥 Bring in every chore writes the same 6 rows in the same one update", [nb, na, wl(Af.since(ma))]);
    ok(review(Bf) === review(Af) && /6 chores in the table/.test(textOf(review(Af))), "Take over off, after Bring in: the Review page is byte-identical");
    // a new Mom chore on her old list (Take over still off) is still offered and brought in, as today
    for (const B of [Bf, Af]) { B.db.api("seed").ref("momChores/mc_c").set({ label: "Call the dentist", cad: "once", slot: "", ts: NOV }); await B.flush(); }
    ok(newN(review(Bf)) === 1 && newN(review(Af)) === 1 && review(Bf) === review(Af), "Take over off: a new chore on her old list is still \"1 new on the lists\"");
    mb = Bf.mark(); ma = Af.mark(); Bf.A.run("hhImport()"); Af.A.run("hhImport()"); await Bf.flush(); await Af.flush();
    ok(JSON.stringify(wl(Af.since(ma))) === JSON.stringify(wl(Bf.since(mb))) && (Af.since(ma)[0] || {}).keys.indexOf("household/jobs/mc_mc_c") >= 0, "Take over off: Bring in still brings it in (household/jobs/mc_mc_c), the same write as before");
  }

  // ═══ 2. A long-running kid family with Take over on: nothing of Mom's or Dad's is "new" ═══════════════════════════════════
  let A2, B2, ids2;
  {
    B2 = await boot(LINDEN, { tree: LTREE, before: true }); A2 = await boot(LINDEN, { tree: LTREE });
    const ib = await longRunning(B2); ids2 = await longRunning(A2);
    ok(JSON.stringify(ib) === JSON.stringify(ids2) && JSON.stringify(B2.db.get("household")) === JSON.stringify(A2.db.get("household")), "the same steps make the same table before and after (old-way rows, two ＋ Add a chore rows, two walkthrough rows)", ids2);
    ok(newN(review(B2)) === 4, "BEFORE the fix: the Review page offered \"4 new on the lists\" (the bug, pinned)", textOf(review(B2)).slice(0, 200));
    const rv = review(A2);
    ok(newN(rv) === 0 && !/Bring in the/.test(rv) && /10 chores in the table/.test(textOf(rv)), "after: the Review page shows no new count and no 📥 Bring in button", textOf(rv).slice(0, 200));
    ok(A2.j("hhLiveRows().filter(function(r){ return !hhJobs()[r.id]; }).length") === 0, "after: every live row (kids', old-way Mom/Dad, ＋ Add, walkthrough) is already in the table");
    const mom = A2.j("hhLiveRows().filter(function(r){ return r.who==='mom'||r.who==='dad'; }).map(function(r){ return r.id; }).sort()");
    ok(JSON.stringify(mom) === JSON.stringify(["dc_dc_a", "mc_mc_a", "mc_mc_b"].concat(ids2).sort()), "after: Mom's and Dad's rows are named by their own table ids (old-way mc_mc_a stays mc_mc_a)", mom);
    const m = A2.mark(), n = A2.j("hhImport()"); await A2.flush();
    ok(n === 0 && A2.since(m).length === 0, "after: hhImport() returns 0 and writes nothing", [n, wl(A2.since(m))]);
    ok(myDay(B2) === myDay(A2), "Mom's My day is byte-identical before and after the fix");
    ok(dadDay(B2) === dadDay(A2), "Dad's Day is byte-identical before and after the fix");
    ok(JSON.stringify(lists(B2)) === JSON.stringify(lists(A2)), "mcAll() / dcAll() are identical before and after (the hidden _hh is not in them)");
    ok(A2.j("Object.keys(mcAll()).every(function(k){ return Object.keys(mcAll()[k]).indexOf('_hh')<0; })") && A2.A.run("mcAll()['" + ids2[0] + "']._hh") === ids2[0] && A2.A.run("mcAll()['mc_a']._hh") === "mc_mc_a" && A2.A.run("dcAll()['dc_a']._hh") === "dc_dc_a",
      "the hidden _hh is each record's table id (＋ Add row → itself, mc_a → mc_mc_a, dc_a → dc_dc_a) and not an enumerable key");
    // BEFORE: the tap doubled — pinned so the doubling the fix removes is the one measured
    const mb = B2.mark(), nb = B2.j("hhImport()"); await B2.flush();
    ok(nb === 4 && (B2.since(mb)[0] || { keys: [] }).keys.filter(k => /^household\/jobs\/(mc|dc)_/.test(k)).length === 4, "BEFORE the fix: a tap wrote 4 second copies (mc_/dc_ of each)", wl(B2.since(mb)));
  }

  // ═══ 3. _hh never reaches the database or the device's storage: a tick, an edit, a day pick, a slot, a remove, an add ═══
  {
    const B = await boot(LINDEN, { tree: LTREE, before: true }), A = await boot(LINDEN, { tree: LTREE }); await longRunning(B); const ids = await longRunning(A);
    const acts = ['mcToggle("' + ids[0] + '")', 'mcToggle("mc_a")', 'mcSetCad("' + ids[0] + '","wk:1,3")', 'mcSetSlot("mc_b","evening")', 'mcCadToggleDay("mc_a",2)', 'dcToggle("' + ids[1] + '")', 'dcSetCad("dc_a","wk:5")', 'dcSetSlot("' + ids[1] + '","morning")', 'mcDel("' + ids[2] + '")', 'dcDel("' + ids[3] + '")', 'mcSeedSlot("morning")'];
    const W = { b: [], a: [] };
    for (const x of acts) { for (const [B_, k] of [[B, "b"], [A, "a"]]) { const m = B_.mark(); try { B_.A.run(x); } catch (e) { W[k].push("ERR " + x); } await B_.flush(); W[k].push(x + " → " + wl(B_.since(m)).join(" | ")); } }
    ok(JSON.stringify(W.a) === JSON.stringify(W.b), "each tick / edit / remove / add writes exactly what it wrote before the fix", W.a.filter((w, i) => w !== W.b[i]));
    ok(W.a.some(w => /mcToggle\("hh.*momday\/2026-12-08\/chores\/hh/.test(w)) && W.a.some(w => /mcSetCad.*household\/jobs\/hh/.test(w)), "(the actions did write: a tick to momday/<today>/chores/<key>, an edit to household/jobs/<row>)", W.a.slice(0, 3));
    ok(JSON.stringify(A.db.get("")) === JSON.stringify(B.db.get("")), "the whole database is identical before and after the fix, after all of them");
    ok(JSON.stringify(A.db.get("")).indexOf('"_hh"') < 0, "no _hh anywhere in the database");
    ok(lsAll(A).indexOf('"_hh"') < 0 && /ha_momchores|momday_data/.test(lsAll(A)), "no _hh in the device's own storage (ha_momchores, momday_data …)");
    ok(lsAll(A) === lsAll(B), "the device's storage is identical before and after the fix");
  }

  // ═══ 4. Up for Grabs rows made while Take over is on are still offered as new ════════════════════════════════════════
  {
    const A = await boot(LINDEN, { tree: LTREE }); await longRunning(A);
    A.A.run("gbAdd()"); await A.flush();
    const rv = review(A);
    ok(newN(rv) === 1 && /Bring in the 1 new/.test(textOf(rv)), "a grab chore made in the Star Store under Take over is still \"1 new on the lists\"", textOf(rv).slice(0, 160));
    const m = A.mark(), n = A.j("hhImport()"); await A.flush(); const w = A.since(m);
    ok(n === 1 && w.length === 1 && JSON.stringify(w[0].keys.filter(k => /jobs/.test(k))) === '["household/jobs/gb_new_grab_chore"]', "📥 Bring in the 1 new brings in exactly that grab row", wl(w));
  }

  // ═══ 5. A household (no kids): unchanged ════════════════════════════════════════════════════════════════════════════
  {
    const tree = { household: { jobs: { hhr1: Object.assign(wtRow("mom", "hhr1", "Water the ferns", 0), { source: "Household tab" }), wt_gu_mom_pay_rent: wtRow("mom", "wt_gu_mom_pay_rent", "Pay the rent", 1) } } };
    const B = await boot(ROWAN, { tree, before: true }), A = await boot(ROWAN, { tree });
    ok(A.A.run("hhTakeoverOn()") === true && review(B) === review(A) && newN(review(A)) === 0, "a household: the Review page is byte-identical (no new count, as before)");
    ok(myDay(B) === myDay(A) && JSON.stringify(lists(B)) === JSON.stringify(lists(A)), "a household: My day and Robin's list are byte-identical");
    const m = A.mark(), n = A.j("hhImport()"); await A.flush();
    ok(n === 0 && A.since(m).length === 0, "a household: hhImport() writes nothing (no button calls it there; before, a direct call would have copied both rows)", [n, wl(A.since(m))]);
  }

  // ═══ 6. The plan on: today's planned Mom/Dad rows (hdDerivePerson) carry _hh too ════════════════════════════════════
  {
    const plan = async before => {
      const B = await boot(LINDEN, { tree: LTREE, before }); const ids = await longRunning(B);
      const r = B.A.run("hpSwitchOn()"); if (r && typeof r.then === "function") await r.catch(() => {}); await B.flush(5000);
      return { B, ids };
    };
    const P0 = await plan(true), P1 = await plan(false);
    const planned = P1.B.j("Object.keys(mcAll()).filter(function(k){ return mcAll()[k].hd; }).map(function(k){ return mcAll()[k].hd; })");
    ok(P1.B.A.run("hdOn()") === true && planned.indexOf(P1.ids[0]) >= 0, "the plan is on and Mom's ＋ Add row is on today's plan for her (a plan row on her list)", planned);
    ok(P1.B.A.run("mcAll()['" + P1.ids[0] + "']._hh") === P1.ids[0], "a plan row on her list carries its table id as _hh");
    ok(newN(review(P0.B)) > 0, "BEFORE the fix, with the plan on: her planned row was offered as new", textOf(review(P0.B)).slice(0, 160));
    ok(newN(review(P1.B)) === 0 && P1.B.j("hhLiveRows().filter(function(r){ return !hhJobs()[r.id]; }).length") === 0, "after, with the plan on: nothing new");
    ok(myDay(P0.B) === myDay(P1.B) && JSON.stringify(lists(P0.B)) === JSON.stringify(lists(P1.B)), "with the plan on: My day and the lists are byte-identical before and after");
    const m = P1.B.mark(); P1.B.A.run('mcToggle("' + P1.ids[0] + '")'); await P1.B.flush(); const m0 = P0.B.mark(); P0.B.A.run('mcToggle("' + P1.ids[0] + '")'); await P0.B.flush();
    ok(JSON.stringify(wl(P1.B.since(m))) === JSON.stringify(wl(P0.B.since(m0))) && wl(P1.B.since(m)).some(w => /houseDay\/2026-12-08\/done/.test(w)), "with the plan on: her tick on a plan row writes the same records as before (momday + houseDay done)", wl(P1.B.since(m)));
    ok(JSON.stringify(P1.B.db.get("")).indexOf('"_hh"') < 0, "with the plan on: no _hh in the database");
  }

  // ═══ 7. A table that ALREADY holds doubled rows (her case) ═════════════════════════════════════════════════════════
  {
    const pair = (who, id, label, cad, ord) => { const p = who === "dad" ? "dc_" : "mc_"; const a = Object.assign(wtRow(who, id, label, ord), { cad, source: "Household tab", area: "cleaning" }); const b = Object.assign({}, a, { source: who === "dad" ? "dadChores" : "momChores", order: 0, ts: NOV + 1000, floor: "down" }); return [[id, a], [p + id, b]]; };
    const jobs = {}; [pair("mom", "hhm1", "Water the plants", "daily", 30), pair("mom", "hhm2", "Wipe the counters", "daily", 31), pair("dad", "hhd1", "Change the furnace filter", "28d", 32)].forEach(p => p.forEach(([k, v]) => { jobs[k] = v; }));
    const tree = Object.assign(JSON.parse(JSON.stringify(LTREE)), { household: { jobs, meta: { takeover: NOV } } });
    const B = await boot(LINDEN, { tree, before: true }), A = await boot(LINDEN, { tree });
    ok(A.A.run("hhTakeoverOn()") && review(B) === review(A) && newN(review(A)) === 0 && /6 chores in the table/.test(textOf(review(A))), "already doubled: the Review page is byte-identical — 6 chores in the table, nothing new (both before and after)", textOf(review(A)).slice(0, 120));
    ok(tableIds(A).length === 6 && JSON.stringify(A.db.get("household/jobs")) === JSON.stringify(B.db.get("household/jobs")), "already doubled: both copies stay in the table, untouched");
    ok(myDay(B) === myDay(A) && dadDay(B) === dadDay(A) && JSON.stringify(lists(A)) === JSON.stringify(lists(B)) && A.j("Object.keys(mcAll()).length") === 2, "already doubled: My day and Dad's Day are byte-identical — each chore once (keyed by its src.id)");
    ok(A.A.run("mcAll().hhm1._hh") === "hhm1" && A.A.run("dcAll().hhd1._hh") === "hhd1", "already doubled: the record on her list is tagged with the ＋ Add row (hhm1), the copy mc_hhm1 sorts first by order and is passed over, as it was before");
    const sim = X => X.j("(function(){ var p=HouseEng.day({jobs:hhJobs()},'2026-12-09',hdPeople(),hdOv('2026-12-09')); return Object.keys(p.plan).sort().map(function(id){ return id+'→'+p.plan[id].who; }).concat((p.over||[]).map(function(x){ return x.id+'→over'; }).sort()); })()");
    const sim0b = sim(B), sim0a = sim(A);
    ok(JSON.stringify(sim0a) === JSON.stringify(sim0b), "already doubled, before any tap: the plan hands out exactly what it did before the fix", sim0a);
    if (VERBOSE) console.log("    · plan 9 Dec before any tap: " + JSON.stringify(sim0a) + " · Mom's house minutes a week: " + A.j("(function(){ var m=0; Object.values(hhJobs()).forEach(function(x){ if(x.who==='mom'&&x.status!=='retired'&&hdManaged(x)) m+=hhMinutesOf(x)*wcWeekly(x.cad); }); return Math.round(m); })()") + " · Mom's limit: " + JSON.stringify(A.j("hdPeople().mom")));
    const acts = ['mcToggle("hhm1")', 'mcSetCad("hhm1","wk:1")', 'dcToggle("hhd1")', 'dcSetCad("hhd1","wk:6")', 'mcDel("hhm2")'], W = { b: [], a: [] };
    for (const x of acts) { for (const [B_, k] of [[B, "b"], [A, "a"]]) { const m = B_.mark(); B_.A.run(x); await B_.flush(); W[k].push(x + " → " + wl(B_.since(m)).join(" | ")); } }
    ok(JSON.stringify(W.a) === JSON.stringify(W.b), "already doubled: a tick, an edit and a remove write to the same row as before the fix", W.a);
    ok(JSON.stringify(sim(A)) === JSON.stringify(sim(B)), "already doubled: the plan for tomorrow hands out exactly what it did before the fix", sim(A));
    if (VERBOSE) { console.log("    · review: " + textOf(review(A)).slice(0, 90)); console.log("    · My day records: " + JSON.stringify(A.j("Object.keys(mcAll()).map(function(k){ return k+'='+mcAll()[k]._hh+' '+mcAll()[k].cad; })")));
      W.a.forEach(w => console.log("    · " + w)); console.log("    · plan 9 Dec: " + JSON.stringify(sim(A)));
      console.log("    · copies after the edits: " + JSON.stringify(Object.entries(A.db.get("household/jobs")).filter(([k]) => /hh[md]/.test(k)).map(([k, v]) => k + ":" + v.cad + ":" + v.status))); }
    ok(JSON.stringify(A.db.get("")) === JSON.stringify(B.db.get("")), "already doubled: nothing rewritten, merged or retired by the fix (whole database identical after the same taps)");
  }

  // ═══ 8. Howe-shaped: a kid family with 60 Mom/Dad rows made in the table ══════════════════════════════════════════════
  {
    const jobs = {}; for (let i = 0; i < 60; i++) { const who = i < 40 ? "mom" : "dad", id = "hh" + (100000 + i).toString(36); jobs[id] = Object.assign(wtRow(who, id, (who === "mom" ? "Mom chore " : "Dad chore ") + (i + 1), i), { cad: i % 3 ? "daily" : "wk:" + (i % 7), source: "Household tab" }); }
    const tree = { household: { jobs, meta: { takeover: NOV } } };
    const B = await boot(ELM, { tree, before: true }), A = await boot(ELM, { tree });
    const hb = review(B), ha = review(A);
    ok(newN(hb) === 60 && /Bring in the 60 new/.test(textOf(hb)), "60 table-made rows: BEFORE the fix the Review page said \"60 new on the lists · 📥 Bring in the 60 new\"", newN(hb));
    ok(newN(ha) === 0 && !/Bring in the/.test(ha) && /60 chores in the table/.test(textOf(ha)), "after: \"60 chores in the table\", no new count, no button", textOf(ha).slice(0, 120));
    const cut = hb.replace(/ · <b style="color:#b45309">60 new on the lists<\/b> /, "").replace(/<div style="margin-top:6px"><button[^>]*>📥 Bring in the 60 new<\/button><\/div>/, "");
    ok(cut === ha, "after: nothing else on the Review page moves (it differs only by the count and its button)");
    ok(myDay(B) === myDay(A) && dadDay(B) === dadDay(A), "60 rows: My day and Dad's Day are byte-identical");
  }

  // ═══ 9. Only the marked lines changed ════════════════════════════════════════════════════════════════════════════
  ok(SRC.split("// HHNODOUBLE_START").length === 2 && (SRC.match(/\/\* HHNODOUBLE \*\//g) || []).length === 4 && require(path.join(__dirname, "test_fixtures", "care_grid_out.js")).out(require(path.join(__dirname, "test_fixtures", "grown_skip_out.js")).out(SRC)).length - BI.length < 1200, "the fix is one marked block and four marked lines", SRC.length - BI.length);   // CAREGRID (2026-12-05) taken out of the size too
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
  console.log((fail ? "FAIL" : "PASS") + " test_bringin_no_double: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH", e && e.stack || e); process.exit(1); });
