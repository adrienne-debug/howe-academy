/*
 * test_newfam_done.js — the walkthrough's last step: how much each person can do (screen 11) and Done (screen 12) — NFDONE in house.js,
 * NFDONESET in index.html. Her answers 2026-12-01 to newfam-walk-done-design.md: Q1 "Yes, plan on too" (Turn it on = Take over AND the
 * plan), Q2 "By grade" (8/15 · 15/30 · 25/50 · 30/60), Q3 "Yes, 45 / 90" (Mom and Dad), Q4 "Yes, go on" (finish over the limit), the bar
 * "take out things that arent house chores", Q6 "Yes, in Settings" (✎ Go through set-up again), Q7 "Yes, a card" (after Look first),
 * Q8 "Yes, bring them in" (older lists first; never refuses), Q10 "Yes, say so" (the star rules line). Q5, Q9 and the score order:
 * no change (checked as they are).
 *
 * Boots the WHOLE app in the repo's sandbox (test_fixtures/demo_week_sandbox.js; the plan's houseDay key range read as house_world.js
 * reads it) as made-up families and compares with "the app before" (this step taken out of today's files by stripHouse / stripIndex
 * below — or, from a clean source, NFDONE_BEFORE_SRC=<an index.html> and NFDONE_BEFORE_HOUSE=<a house.js>: a state WITH screen 10
 * (NFGROWN) and WITHOUT this step (NFDONE) — `origin/main` until this is merged; after that, the first parent of its merge).
 *
 *   MAPLE  — Wren 7th grade, Oli 2nd, Pip Pre-K; two floors, six rooms, a dog, one job for Mom (the design check's family)
 *   ASPEN  — Juno 4th grade, Bo with no grade;   ROWAN — a household with no kids that names one grown-up (Robin)
 *   HOWE   — Howe;  OLD — a family on the built-in rooms
 *   node test_newfam_done.js [-v]       (NFDONE_INDEX / NFDONE_HOUSE: another index.html / house.js, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const { guarded } = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const INDEX = process.env.NFDONE_INDEX || path.join(__dirname, "index.html");
const HOUSE = process.env.NFDONE_HOUSE || path.join(__dirname, "house.js");
const VERBOSE = process.argv.includes("-v");
let pass = 0, fail = 0;
const ok = (c, m, extra) => { if (c) { pass++; if (VERBOSE) console.log("  ✓ " + m); } else { fail++; console.log("  ✗ " + m + (extra !== undefined ? "  " + String(typeof extra === "string" ? extra : JSON.stringify(extra)).slice(0, 500) : "")); } };

// ── "the app before": this step taken out (house.js: the block, its door hook and three marked edits; index.html: its marker and
//    the Settings line) ───────────────────────────────────────────────────────────────────────────────────────────────────────
function cutBlock(s, a, z) { const i = s.indexOf(a), j = s.indexOf(z); if (i < 0 || j < 0) throw new Error("block not found: " + a); const e = s.indexOf("\n", j); return s.slice(0, i) + s.slice(e + 1); }
function swap(s, a, b) { if (s.split(a).length !== 2) throw new Error("not found once: " + a.slice(0, 70)); return s.split(a).join(b); }
function stripHouse(s) {
  s = cutBlock(s, "// NFDONE_START", "// NFDONE_END"); s = s.split("\n").filter(l => l.indexOf("// NFDONE") < 0).join("\n");
  s = swap(s, 'return (typeof nfCardHTML==="function"&&nfCardHTML())||{html:""};   /* NFDONE: after Done, the Turn on card */', 'return {html:""};');
  s = swap(s, 'function wcpPassed(scr){ const S=hhSetupRec()||{}, st=S.step; return !!(S.passed||{})[scr]||_hsPast(wcpSeq(),st,scr,st==="grownups"||(typeof wgBeyond==="function"&&wgBeyond(st))); }   /* NFDONE: her record of the screens she has been through, and the steps after Mom and Dad (limits, done) are past it too */   // NFREMEMBER: the one rule both steps share',
    'function wcpPassed(scr){ const st=(hhSetupRec()||{}).step; return _hsPast(wcpSeq(),st,scr,st==="grownups"); }   // NFREMEMBER: the one rule both steps share');
  s = s.split("\n").filter(l => l.indexOf("/* NFDONE: she has been through this screen") < 0).join("\n");
  return s;
}
function stripIndex(s) { s = s.split("\n").filter(l => l !== "// ⇢ house.js: NFDONE" && l.indexOf("// 🏁 NFDONESET") < 0).join("\n"); return cutBlock(s, "// NFDONESET_START", "// NFDONESET_END"); }
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "nfdone-"));
const SRC = fs.readFileSync(INDEX, "utf8"), HSRC = fs.readFileSync(HOUSE, "utf8");
let BI = "", BH = "";
try { BI = process.env.NFDONE_BEFORE_SRC ? fs.readFileSync(process.env.NFDONE_BEFORE_SRC, "utf8") : stripIndex(SRC); } catch (e) { ok(false, "stripIndex runs", String(e)); }
try { BH = process.env.NFDONE_BEFORE_HOUSE ? fs.readFileSync(process.env.NFDONE_BEFORE_HOUSE, "utf8") : stripHouse(HSRC); } catch (e) { ok(false, "stripHouse runs", String(e)); }
ok(!!BH && !/NFDONE|nfCardHTML|nfTurnOn/.test(BH) && !/NFDONE|nfDoneSetHTML/.test(BI) && /NFGROWN_START/.test(BH), "the app before: screen 10 there, no trace of this step left");
const INDEX_BEFORE = path.join(TMP, "index.html"), HOUSE_BEFORE = path.join(TMP, "house.js");
fs.writeFileSync(INDEX_BEFORE, BI); fs.writeFileSync(HOUSE_BEFORE, BH || HSRC);

// ── boot ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
const FB = { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" };
const kid = (id, name, grade, color) => Object.assign({ id, name, color, badge: "#eeeeee", schoolAge: grade !== "PreK" }, grade ? { grade } : {});
const MAPLE = { familyId: "maple", familyName: "Maple Family", windowText: "School day", firebase: FB,
  roster: [kid("wren", "Wren", "7", "#1e3a5f"), kid("oli", "Oli", "2", "#c45e1a"), kid("pip", "Pip", "PreK", "#15803d")] };
const ASPEN = { familyId: "aspen", familyName: "Aspen Family", windowText: "School day", firebase: FB, roster: [kid("juno", "Juno", "4", "#7c3aed"), kid("bo", "Bo", "", "#0f766e")] };
const ROWAN = { familyId: "rowan", familyName: "Rowan Home", kind: "household", roster: [], adults: { mom: "Robin" }, firebase: FB };
const OLD = { familyId: "ridge", familyName: "Ridge Family", windowText: "School day", firebase: FB, roster: [kid("nora", "Nora", "3", "#1e3a5f")] };
const START = new Date(2026, 11, 8, 10, 0, 0).getTime();   // Tuesday 8 Dec 2026, 10:00
const NOV = new Date(2026, 10, 10, 9, 0, 0).getTime();
function seededMath() { let x = 12345; const M = Object.create(Math); M.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; return M; }
async function boot(family, o) {
  o = o || {};
  const clock = S.makeClock(START); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = guarded(S.makeDb(o.tree || {}, clock, sched), o.deny);
  const A = S.bootDevice({ name: "nf", dev: o.dev || "dev_a", db, clock, sched, family, indexPath: o.before ? INDEX_BEFORE : INDEX, globals: { Math: seededMath() } });
  await sched.run(clock.now + 3000);
  A.momOn(); if (o.dry) A.run("_dryRun=function(){ return true; }");
  await sched.run(clock.now + 3000);
  vm.runInContext(fs.readFileSync(o.before ? HOUSE_BEFORE : HOUSE, "utf8"), A.ctx, { filename: "house.js" });
  try { A.run("rlHistReady()"); } catch (e) {}
  A.run('if(typeof nfrOff!=="undefined") nfrOff=true;');   // 🌱 Start light (NFRAMP) off here: this test checks Done's own writes; test_newfam_ramp.js checks Start light on
  A.run("window.confirm=function(){ return !window.__no; }; window.__bk=[]; (function(){ var b=bankDirect; bankDirect=function(k,p,n,h){ window.__bk.push([k,p,n]); return b(k,p,n,h); }; })();");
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
const settings = B => draw(B, MOM("sset") + " rulesOpen.family=false;");
const one = (B, m) => { const w = B.since(m); return w.length === 1 && w[0].op === "update" && w[0].path === "" ? w[0] : null; };
const keysOf = w => w ? w.keys.slice().sort() : [];
const hhW = ws => ws.filter(w => /^(household|houseDay)/.test(w.path) || (w.op === "update" && w.path === "") || (w.keys || []).some(k => /^(household|houseDay)/.test(k)));
const isBuild = w => /^houseDay\/\d{4}-\d{2}-\d{2}\/(built|plan|over|miss|wait|keep|ok|sig|at|dev)/.test(w.path || "") || (w.keys || []).some(k => /^houseDay\/\d{4}-\d{2}-\d{2}\/(built|plan|over|miss|wait|keep|ok|sig|at|dev)/.test(k));   // the plan's own day builder, once the plan is on
const wlog = ws => hhW(ws).filter(w => !isBuild(w)).map(w => w.op + " " + (w.path || "") + (w.keys ? " " + w.keys.slice().sort().join(",") : ""));
async function walkAll(B, o) {
  o = o || {}; const A = B.A;
  A.run("hsStart()"); (o.floors || ["down", "up"]).forEach(f => A.run('hsFloorTick("' + f + '")')); A.run("hsSave()"); A.run("hsSave()");
  (o.rooms || [["kitchen", "living", "bath"], ["bed", "bed", "bath"]]).forEach(l => { l.forEach(k => A.run('hsOptTap("' + k + '",1)')); A.run("hsSave()"); });
  const beds = o.beds === undefined ? { bed: ["wren"], bed2: ["oli", "pip"] } : o.beds; if (beds) { Object.keys(beds).forEach(r => beds[r].forEach(w => A.run('hsBedTap("' + r + '","' + w + '")'))); A.run("hsSave()"); }
  A.run("hsClose()");
  A.run("wcStart()"); for (let i = 0; i < 40 && A.run("wcScr") !== "end"; i++) A.run("wcSave()"); A.run("wcClose()");
  A.run("wcpStart()"); for (let i = 0; i < 10 && A.run("wcpScr") !== "pets"; i++) A.run("wcpSave()"); (o.pets || ["dog"]).forEach(k => A.run("wcpPetKind('" + k + "')")); A.run("wcpSave()"); A.run("wcpClose()");
  A.run("wgGo()"); (o.own || [["mom", "Pay the bills"]]).forEach(x => A.run('wgAdd("' + x[0] + '","' + x[1] + '")')); A.run("wgSave()"); A.run("wgClose()");
  await B.flush();
}
const jobs = B => B.db.get("household/jobs") || {};
// how many rows of the table and of a grown-up's own list carry this job (never two: Bring in must not double a row already in the table)
const once = c => c[0] === 1 && c[1] <= 1;   // once in the table; on the list at most once (a house chore shows on its planned day)
const copies = (B, who, label) => [Object.values(jobs(B)).filter(j => j && j.who === who && j.label === label && j.status !== "retired").length, B.j("Object.values(" + (who === "dad" ? "dcAll" : "mcAll") + "()).filter(function(c){ return c.label===" + JSON.stringify(label) + "; }).length")];

(async () => {
  console.log("test_newfam_done.js — the walkthrough's minutes + Done step (screens 11–12)");

  // ── 1. screen 11: how much each person can do ────────────────────────────────────────────────────────────────────────
  console.log("1. Minutes: pre-filled, the bar (house chores only), Next");
  const M = await boot(MAPLE); await walkAll(M);
  ok(M.db.get("household/meta/setup/step") === "limits", "after Mom and Dad: step = limits");
  ok(/✅ Your own jobs are in\. Next: how many minutes each person can do, then you are done\. Set the minutes ✎ Your own jobs again/.test(page(M)), "the door: \"Next: how many minutes each person can do\" [Set the minutes]", page(M).slice(0, 220));
  let m = M.mark(); M.A.run("nfGo('limits')");
  ok(M.since(m).length === 0 && M.A.run("nfScr") === "limits", "Set the minutes opens screen 11; nothing written by opening it");
  const D0 = M.j("nfDraft");
  ok(JSON.stringify(D0) === JSON.stringify([{ who: "wren", school: 30, weekend: 60 }, { who: "oli", school: 15, weekend: 30 }, { who: "pip", school: 8, weekend: 15 }, { who: "mom", school: 45, weekend: 90 }, { who: "dad", school: 45, weekend: 90 }]),
    "pre-filled by grade (7th 30/60 · 2nd 15/30 · Pre-K 8/15) and Mom and Dad 45/90 (her Q2 \"By grade\", Q3 \"Yes, 45 / 90\")", D0);
  const asks = M.j("['wren','oli','pip','mom','dad'].map(function(w){ return nfAsks(w); })");
  ok(JSON.stringify(asks) === "[435,193,133,15,0]", "the bar's asks: Wren 435 · Oli 193 · Pip 133 · Mom 15 · Dad 0 min a week (the design check's §7 counted Oli's one as-needed chore: 195)", asks);
  const asksAll = M.j("(function(){ var J=hhJobs(),o={}; Object.keys(J).forEach(function(id){ var x=J[id]; if(!x||x.status==='retired') return; o[x.who]=(o[x.who]||0)+hhMinutesOf(x)*wcWeekly(x.cad); }); return Math.round(o.wren); })()");
  ok(asksAll > 800 && asks[0] === M.j("(function(){ var J=hhJobs(),m=0; Object.keys(J).forEach(function(id){ var x=J[id]; if(x&&x.who==='wren'&&hdManaged(x)) m+=hhMinutesOf(x)*wcWeekly(x.cad); }); return Math.round(m); })()") && !M.j("Object.keys(hhJobs()).filter(function(id){ return /^wt_(care|pets)_/.test(id)&&hdManaged(hhJobs()[id]); })").length,
    "house chores only (her rule): self-care and pet lines never count — Wren's everything is " + asksAll + ", her house chores 435 (exactly the rows the plan hands out)");
  const t11 = textOf(draw(M, HH("review")));
  ok(/🏁 Minutes How much can each person do\? Minutes of house chores a day\. Self-care and pets don't count against them\./.test(t11) && /Wren · 7th grade School day − 30 \+ Weekend − 60 \+ House chores ask 435 min a week · the limit allows 270 — over by 165\. The plan does what fits each day; the rest waits its turn\./.test(t11)
    && /Oli · 2nd grade School day − 15 \+ Weekend − 30 \+ House chores ask 193 min a week · the limit allows 135 — over by 58/.test(t11) && /Pip · Pre-K School day − 8 \+ Weekend − 15 \+ House chores ask 133 min a week · the limit allows 70 — over by 63/.test(t11)
    && /Mom School day − 45 \+ Weekend − 90 \+ House chores ask 15 min a week · the limit allows 405(?! — over)/.test(t11) && /Dad School day − 45 \+ Weekend − 90 \+ House chores ask 0 min a week · the limit allows 405/.test(t11),
    "each person: school day / weekend − / +, and the bar — asks vs allows (5 school days + 2 weekend days), \"over by\" when over", t11.slice(t11.indexOf("🏁 Minutes"), t11.indexOf("🏁 Minutes") + 700));
  M.A.run("nfMin(0,'school',5)"); for (let q = 0; q < 10; q++) M.A.run("nfMin(2,'school',-5)"); for (let q = 0; q < 130; q++) M.A.run("nfMin(3,'weekend',5)"); const D1 = M.j("nfDraft");
  ok(D1[0].school === 35 && D1[2].school === 0 && D1[3].weekend === 600, "− / + by 5, never below 0, never above 600 (the limit's own range)", D1);
  M.A.run("nfMin(2,'school',8)"); M.A.run("nfMin(3,'weekend',-510)");
  m = M.mark(); M.A.run("nfSave()"); await M.flush(); const u11 = one(M, m);
  ok(!!u11 && JSON.stringify(keysOf(u11)) === JSON.stringify(["wren", "oli", "pip", "mom", "dad"].map(w => ["household/people/" + w + "/school", "household/people/" + w + "/weekend"]).flat().concat(["household/meta/setup/step"]).sort()) && M.db.get("household/meta/setup/step") === "done",
    "Next: ONE update — each person's two limits (the paths ⚙ on 👤 By person writes) + the step (→ done)", keysOf(u11));
  ok(JSON.stringify(M.db.get("household/people")) === JSON.stringify({ wren: { school: 35, weekend: 60 }, oli: { school: 15, weekend: 30 }, pip: { school: 8, weekend: 15 }, mom: { school: 45, weekend: 90 }, dad: { school: 45, weekend: 90 } }) && M.j("hhBudget('wren','2026-12-08')") === 35 && M.j("hhBudget('pip','2026-12-12')") === 15,
    "saved as she left them, and the app reads them (hhBudget: Wren 35 on a school day, Pip 15 on a Saturday)", M.db.get("household/people"));
  m = M.mark(); M.A.run("nfGo('limits')"); const D2 = M.j("nfDraft"); M.A.run("nfSave()"); await M.flush();
  ok(D2[0].school === 35 && hhW(M.since(m)).length === 0 && M.db.get("household/meta/setup/step") === "done", "a re-run shows her numbers (35), and Next writes nothing; the step stays", wlog(M.since(m)));
  M.A.run("nfGo('limits')"); M.A.run("nfMin(1,'weekend',5)"); m = M.mark(); M.A.run("nfSave()"); await M.flush();
  ok(JSON.stringify(keysOf(one(M, m))) === '["household/people/oli/weekend"]', "change one: only that one path is written", keysOf(one(M, m)));
  const LT = JSON.parse(JSON.stringify(M.db.get(""))); LT.household.meta.setup.step = "later";
  const L2 = await boot(MAPLE, { tree: LT }); L2.A.run("nfGo('limits')"); L2.A.run("nfMin(0,'school',5)"); m = L2.mark(); L2.A.run("nfSave()"); await L2.flush();
  ok(JSON.stringify(keysOf(one(L2, m))) === '["household/people/wren/school"]' && L2.db.get("household/meta/setup/step") === "later", "her place already past this step (a later one): Next writes her minutes only — the step never moves back", keysOf(one(L2, m)));

  // ── 2. Done: the summary, the star rules line, Look first → the card → Turn it on from the card ───────────────────────────
  console.log("2. Done · Look first · the card · Turn it on");
  const td = textOf(draw(M, HH("review")));
  ok(/🏁 Done Your house is set up 48 chores in 6 rooms, 22 self-care steps, 6 pet chores, 1 job of your own\./.test(td) && /Turn it on : everyone's lists come from what you set up, and each day's plan keeps to their minutes\. You can turn it off any time\. Look first : nothing changes yet; a card on this page keeps the Turn on button\./.test(td) && /← Back Look first Turn it on/.test(td),
    "Done: what she set up, what Turn it on and Look first mean, the two buttons", td.slice(td.indexOf("🏁 Done"), td.indexOf("🏁 Done") + 420));
  ok(td.indexOf("⭐ Star rules are off: chores pay when they are ticked, and nothing is taken for a missed one. 📒 Ledger ⚙ turns them on.") >= 0 && M.j("starsOff()") === true, "one line on the star rules (her Q10 \"Yes, say so\"): off — chores pay when ticked, nothing is taken; 📒 Ledger ⚙ turns them on");
  const lists = B => B.j("(function(){ var o={}; ROSTER.forEach(function(k){ o[k]=SL_SLOTS.map(function(s){ return (rtStepsFor(s,k)||[]).length; }).join('/'); }); return o; })()");
  const lb = lists(M);
  m = M.mark(); M.A.run("nfLookFirst()"); await M.flush();
  ok(JSON.stringify(keysOf(one(M, m))) === '["household/meta/setup/doneAt"]' && !M.db.get("household/meta/takeover") && !M.db.get("household/meta/engine") && JSON.stringify(lists(M)) === JSON.stringify(lb) && lb.wren === "0/0/0/0",
    "Look first: ONE write, doneAt — Take over and the plan untouched; the kids' lists as they were (empty)", [keysOf(one(M, m)), lists(M)]);
  ok(/✅ Set up — not on yet Your lists still come from the old places\. When you're ready, tap Turn it on on the card at the top of this page\./.test(textOf(draw(M, HH("review")))), "…and says where the Turn on button is");
  M.A.run("nfClose()"); const card = page(M);
  ok(/🏁 Your set-up is done\. Your lists still come from the old places\. Turn it on when you are ready: everyone's lists come from what you set up, and each day's plan keeps to their minutes\. Turn it on/.test(card) && M.A.run("hsOn()") === false, "closed: the card on her Household page with the Turn on button (her Q7 \"Yes, a card\"); the walkthrough's door is gone", card.slice(0, 300));
  const bk0 = M.j("window.__bk.length");
  m = M.mark(); M.A.run("nfTurnOn()"); await M.flush(3000);
  const tw = wlog(M.since(m)), built = M.since(m).filter(isBuild);
  ok(built.length > 0 && M.since(m).indexOf(built[0]) > M.since(m).findIndex(w => (w.keys || []).indexOf("household/meta/engine") >= 0), "…then the plan's own builder makes today's plan (houseDay/2026-12-08), after the switch, as it does for any family that switches it on");
  ok(JSON.stringify(tw) === JSON.stringify(["update  household/jobs/wt_gu_mom_pay_the_bills/srcTs,household/meta/takeover,household/snapshot", "set houseDay/2026-12-08/hello", "update  household/meta/engine"]),
    "Turn it on from the card, in order: Take over (one update: snapshot + takeover), the plan's houseDay check, the plan on (household/meta/engine) — doneAt already there, not written again", tw);
  ok(M.j("nfAllOn()") && M.j("hpEngine()").mode === "on" && M.j("hpEngine()").on === "2026-12-08" && !/Your set-up is done/.test(page(M)), "…both on (engine on = today); the card is gone");
  // the played day after Turn it on
  await M.flush(3000); const la = lists(M);
  ok(la.wren !== "0/0/0/0" && la.pip !== "0/0/0/0", "the kids' lists now come from the table (morning / afternoon / chores / evening: Wren " + la.wren + ", Oli " + la.oli + ", Pip " + la.pip + ")", la);
  const wm = M.j("morningStepsFor('wren').map(function(s){ return s.label; })");
  ok(wm.indexOf("Brush your teeth") >= 0 && wm.indexOf("Get dressed") >= 0 && M.j("morningComplete('wren',day)") === false, "the morning gate (no change, Q9): Wren's morning list is her self-care and dog lines, not done yet", wm);
  const plan = M.j("(houseDayData['2026-12-08']||{}).plan||{}"), pw = Object.keys(plan).filter(id => plan[id].who === "wren");
  ok(pw.length > 0 && M.j("!!hdOv('2026-12-08').missed") === true, "today's plan is made (Wren " + pw.length + " house chores) and uses the score order (ov.missed is on by date — no change)", pw.length);
  const ch = M.j("(rtStepsFor('chores','wren')||[]).map(function(s,i){ return [i,s.house||'',s.label,s.pts]; })"), hrow = ch.find(r => r[1] && r[3] > 0);
  M.A.run("toggleRtStep('chores','wren'," + (hrow ? hrow[0] : 0) + ")"); await M.flush();
  const bk = M.j("window.__bk").slice(bk0);
  ok(!!hrow && bk.length === 1 && bk[0][0] === "wren" && bk[0][1] === hrow[3], "a tick on a plan row pays its stars at once (" + (hrow && hrow[3]) + " ⭐)", [hrow, bk]);
  const takes = M.j("window.__bk").filter(b => b[1] < 0);
  ok(takes.length === 0 && M.j("starFallFrom('wren')") === "~" && M.j("rtZeroFrom('wren')") === "~", "nothing taken with the star rules off (no fall, no 0 ⭐ take)");
  // Turn off with the app's own switches: the lists go back; banked stars stay
  M.A.run("hpSwitchOff()"); M.A.run("hhTakeover(false)"); await M.flush();
  const lo = lists(M), bkOff = M.j("window.__bk").slice(bk0);
  ok(JSON.stringify(lo) === JSON.stringify(lb) && bkOff.length === 1 && bkOff.every(b => b[1] > 0), "turned off (the plan's switch, then Take over): the lists are back as they were; the stars banked stay banked (nothing reversed)", [lo, bkOff]);
  ok(/🏁 Your set-up is done/.test(page(M)), "…and the card is back, with Turn it on");

  // ── 3. Turn it on straight from Done: older lists come in first; Cancel / a refused save leave nothing half on; dry run ─────────
  console.log("3. Turn it on from Done: older lists, Cancel, a refused save, dry run");
  const oldLists = { config: { routines: { chores: { wren: [{ label: "Feed the fish", emoji: "🐟", pts: 5 }] } } } };
  const T = await boot(MAPLE, { tree: JSON.parse(JSON.stringify(oldLists)) }); await walkAll(T); T.A.run("nfGo('limits')"); T.A.run("nfSave()"); await T.flush();
  ok(/The 1 chore already on your older lists come in first\./.test(textOf(draw(T, HH("review")))), "Done says what Turn it on brings in first (her Q8 \"Yes, bring them in\"): 1 chore from the older lists");
  m = T.mark(); T.A.run("nfTurnOn()"); await T.flush(3000); const tt = wlog(T.since(m));
  ok(tt.length === 5 && /^update  household\/jobs\/rt_chores_wren_feed_the_fish,household\/meta\/imported,household\/meta\/importedN$/.test(tt[0]) && /household\/meta\/takeover/.test(tt[1]) && /household\/snapshot/.test(tt[1]) && tt[2] === "set houseDay/2026-12-08/hello" && tt[3] === "update  household/meta/engine" && tt[4] === "update  household/meta/setup/doneAt",
    "one tap, five writes in order: Bring in (the older chore) → Take over (snapshot, the lists' order numbers, takeover) → the plan's check → the plan on → doneAt (then the plan's builder)", tt.map(x => x.slice(0, 120)));
  ok(/✅ It's on Everyone's lists now come from what you set up, and today's plan is being made\. 1 chore from your older lists came in\./.test(textOf(draw(T, HH("review")))) && T.j("nfAllOn()"), "…it says it's on and that 1 older chore came in");
  const C = await boot(MAPLE); await walkAll(C); C.A.run("nfGo('limits')"); C.A.run("nfSave()"); await C.flush(); C.A.run("window.__no=true");
  m = C.mark(); C.A.run("nfTurnOn()"); await C.flush(); const ct = wlog(C.since(m));
  ok(!C.db.get("household/meta/takeover") && !C.db.get("household/meta/engine") && !C.db.get("household/meta/setup/doneAt") && C.j("nfAllOn()") === false && C.A.run("nfScr") === "done" && ct.length === 2 && /takeover/.test(ct[0]) && ct[1] === "remove household/meta/takeover",
    "Cancel on the plan's own question: Take over is turned straight back off — nothing left half on, Done not written, still on the Done screen", ct);
  ok(/Nothing was turned on\. Your lists stay where they were\./.test(textOf(draw(C, HH("review")))), "…and it says so");
  const F = await boot(MAPLE, { deny: /^houseDay/ }); await walkAll(F); F.A.run("nfGo('limits')"); F.A.run("nfSave()"); await F.flush();
  m = F.mark(); F.A.run("nfTurnOn()"); await F.flush(3000);
  ok(!F.db.get("household/meta/takeover") && !F.db.get("household/meta/engine") && !F.db.get("household/meta/setup/doneAt") && F.j("nfAllOn()") === false && /Nothing was turned on: the plan could not be saved/.test(textOf(draw(F, HH("review")))),
    "the database refuses the plan's save: Take over goes back off, Done not written, and it says so", wlog(F.since(m)));
  // the lists were already on (a saved Take over — she turned it on herself, or is finishing again with the plan off): a failed Turn
  // it on changes nothing — no undo write, Take over still saved, the lists as they were
  for (const how of ["cancel", "refused"]) {
    const P = await boot(MAPLE, how === "refused" ? { deny: /^houseDay/ } : {}); await walkAll(P); P.A.run("nfGo('limits')"); P.A.run("nfSave()"); P.A.run("hhTakeover(true)"); await P.flush();
    const tk0 = P.db.get("household/meta/takeover"), l0 = lists(P); if (how === "cancel") P.A.run("window.__no=true");
    m = P.mark(); P.A.run("nfTurnOn()"); await P.flush(3000);
    ok(!!tk0 && hhW(P.since(m)).length === 0 && once(copies(P, "mom", "Pay the bills")) && P.db.get("household/meta/takeover") === tk0 && P.j("hhTakeoverOn()") === true && JSON.stringify(lists(P)) === JSON.stringify(l0) && l0.wren !== "0/0/0/0" && !P.db.get("household/meta/engine") && !P.db.get("household/meta/setup/doneAt")
      && /Nothing was turned on(\.|:)[^.]*\.? ?Your lists stay where they were\./.test(textOf(draw(P, HH("review")))),
      "Take over already saved, Turn it on " + (how === "cancel" ? "Cancelled at the plan's question" : "refused by the database") + ": no write at all, Take over still saved (same time), the lists as they were, no Done — and it says nothing changed", wlog(P.since(m)));
  }
  // a household (Take over on by itself, nothing saved): a failed Turn it on saves Take over for a moment and removes that save — it is
  // still on by itself, nothing of hers removed
  const HU = await boot(ROWAN); await walkAll(HU, { floors: ["main"], rooms: [["kitchen"]], beds: null, pets: [], own: [["mom", "Call the plumber"]] }); HU.A.run("nfGo('limits')"); HU.A.run("nfSave()"); await HU.flush();
  const hl0 = HU.j("Object.keys(mcAll()).length"); HU.A.run("window.__no=true"); m = HU.mark(); HU.A.run("nfTurnOn()"); await HU.flush(3000); const hw = wlog(HU.since(m));
  ok(HU.j("hhTakeoverOn()") === true && !HU.db.get("household/meta/takeover") && HU.j("Object.keys(mcAll()).length") === hl0 && !HU.db.get("household/meta/engine") && hw.length === 0 && JSON.stringify(copies(HU, "mom", "Call the plumber")) === "[1,1]" && /Nothing was turned on\. Your lists stay where they were\./.test(textOf(draw(HU, HH("review")))),
    "a household (Take over on by itself, nothing saved): a failed Turn it on writes nothing at all — still on by itself, her own job once in the table and once on her list, and it says nothing changed", [hw, copies(HU, "mom", "Call the plumber")]);
  const Y = await boot(MAPLE, { dry: true, tree: JSON.parse(JSON.stringify(oldLists)) }); await walkAll(Y); Y.A.run("nfGo('limits')"); Y.A.run("nfSave()");
  m = Y.mark(); Y.A.run("nfTurnOn()"); Y.A.run("nfLookFirst()"); await Y.flush(3000);
  ok(hhW(Y.since(m)).length === 0 && !Y.db.get("household") && !Y.db.get("houseDay"), "?dryrun=1: the whole step — minutes, Bring in, Take over, the plan, Look first — writes nothing");

  // ── 4. Settings ▸ ✎ Go through set-up again; a second pass with everything on ──────────────────────────────────────────────
  console.log("4. Settings · set-up again · a second pass");
  ok(/✎ Go through set-up again/.test(settings(T)) && !/Go through set-up again/.test(settings(C)), "Settings shows ✎ Go through set-up again once the set-up is done (and not before)");
  m = T.mark(); T.A.run("nfAgain()"); await T.flush();
  ok(JSON.stringify(keysOf(one(T, m))) === '["household/meta/setup/doneAt"]' && T.db.get("household/meta/setup/doneAt") == null && T.A.run("hsOn()") === true && /🏁 Almost done\. Finish, or go back to any part first\./.test(page(T)) && T.A.run("mpSubView") === "house",
    "set-up again: ONE targeted remove (doneAt) — her Household page shows the door again (finish, or ✎ any part)", keysOf(one(T, m)));
  ok(T.j("nfAllOn()"), "…the lists and the plan stay on");
  T.A.run("wcGo('room:kitchen')"); const own = T.A.run('wcOwnAdd("Wipe the high chair")'); T.A.run("wcSetWho(" + ((T.j("wcDraft") || []).length - 1) + ",'oli')"); T.A.run("wcSetCad(" + ((T.j("wcDraft") || []).length - 1) + ",'daily')");
  m = T.mark(); T.A.run("wcSave()"); await T.flush();
  ok(T.db.get("household/jobs/" + own + "/who") === "oli" && T.j("(rtStepsFor('chores','oli',true)||[]).some(function(s){ return s.label==='Wipe the high chair'; })"),
    "a chore added on a second pass, with everything on: saved, and on Oli's list the normal way (the table is the list)");
  const tomorrow = T.j("(function(){ var p=HouseEng.day({jobs:hhJobs()},'2026-12-09',hdPeople(),hdOv('2026-12-09')); return Object.keys(p.plan).concat((p.over||[]).map(function(x){ return x.id; })).indexOf('" + own + "')>=0; })()");
  ok(tomorrow, "…and in the plan from tomorrow (today's plan is already made; the plan's own re-lay handles today, as after any ✎ edit)");
  T.A.run("wcClose()"); T.A.run("wcpGo('care:oli')"); const hairT = ((T.j("wcpDraft") || []).find(r => r.label === "Brush your hair") || {});
  T.A.run("wcpTick(" + (T.j("wcpDraft") || []).findIndex(r => r.label === "Brush your hair") + ")"); T.A.run("wcpSave()"); await T.flush();
  T.A.run("hsGo('floors')"); for (let x = 0; x < 12 && T.A.run("hsOpen"); x++) { if (T.A.run("hsScr") === "home") { T.A.run("hsClose()"); break; } T.A.run("hsSave()"); } await T.flush();
  T.A.run("wcpGo('care:oli')"); const hair2 = (T.j("wcpDraft") || []).find(r => r.label === "Brush your hair") || {};
  ok(hairT.saved && hair2.on === false && T.db.get("household/meta/setup/passed/care:oli") === true, "✎ My rooms sets her place back to \"chores\" — Oli's self-care still remembers the step she unticked (each screen she has been through is recorded)", [T.db.get("household/meta/setup/step"), hair2]);
  T.A.run("wcpClose()"); T.A.run("nfGo('done')"); m = T.mark(); T.A.run("nfTurnOn()"); await T.flush(3000);
  ok(JSON.stringify(wlog(T.since(m))) === '["update  household/meta/setup/doneAt"]' && T.j("nfAllOn()") && once(copies(T, "mom", "Pay the bills")), "finishing again with everything already on: Turn it on writes doneAt only (nothing turned on twice, nothing brought in twice)", [wlog(T.since(m)), copies(T, "mom", "Pay the bills")]);
  // set-up again with Take over still on but the plan switched off: Turn it on turns the plan on only — no Bring in, nothing doubled
  T.A.run("hpSwitchOff()"); T.A.run("nfAgain()"); T.A.run("nfGo('done')"); m = T.mark(); T.A.run("nfTurnOn()"); await T.flush(3000); const tw2 = wlog(T.since(m));
  ok(JSON.stringify(tw2) === '["set houseDay/2026-12-08/hello","update  household/meta/engine","update  household/meta/setup/doneAt"]' && T.j("nfAllOn()") && once(copies(T, "mom", "Pay the bills")) && JSON.stringify(copies(T, "wren", "Feed the fish").slice(0, 1)) === "[1]",
    "set-up again with Take over on and the plan off: Turn it on = the plan's check, the plan on, Done — no Bring in, no row doubled (Mom's job, the chore brought in the first time)", tw2);

  // ── 5. another device; a kid with no grade; a home with no kids ───────────────────────────────────────────────────────
  console.log("5. Another device · a kid with no grade · no kids");
  const R1 = await boot(MAPLE); await walkAll(R1); R1.A.run("nfGo('limits')"); R1.A.run("nfMin(0,'school',5)"); R1.A.run("nfSave()"); R1.A.run("nfClose()"); await R1.flush();
  const R2 = await boot(MAPLE, { dev: "dev_b", tree: JSON.parse(JSON.stringify(R1.db.get(""))) });
  ok(/🏁 Almost done\./.test(page(R2)), "another device, mid-step: the door shows where she is (Almost done)");
  R2.A.run("nfGo('limits')"); ok(R2.j("nfDraft")[0].school === 35, "…and her minutes as she saved them");
  const AS = await boot(ASPEN); await walkAll(AS, { floors: ["main"], rooms: [["kitchen", "bath"]], beds: null, pets: [], own: [] }); AS.A.run("nfGo('limits')"); const ad = AS.j("nfDraft");
  ok(JSON.stringify(ad.slice(0, 2)) === JSON.stringify([{ who: "juno", school: 25, weekend: 50 }, { who: "bo", school: AS.j("hhBudget('bo','2026-11-16')"), weekend: AS.j("hhBudget('bo','2026-11-21')") }]) && ad[1].school === 20,
    "4th grade (Juno): 25/50; a kid with no grade (Bo): the app's own numbers (" + ad[1].school + "/" + ad[1].weekend + ")", ad);
  const K = await boot(ROWAN); await walkAll(K, { floors: ["main"], rooms: [["kitchen", "bath"]], beds: null, pets: [], own: [["mom", "Call the plumber"]] }); K.A.run("nfGo('limits')");
  const kt = textOf(draw(K, HH("review"))), ks = kt.slice(kt.indexOf("🏁 Minutes"));
  ok(JSON.stringify(K.j("nfDraft")) === '[{"who":"mom","school":45,"weekend":90}]' && /Robin Weekday − 45 \+ Weekend − 90 \+ House chores ask \d+ min a week · the limit allows 405/.test(ks) && !/School day|grade|Dad/.test(ks), "no kids: one row, Robin, weekday / weekend (no school or grade words), no Dad", ks.slice(0, 260));
  K.A.run("nfSave()"); K.A.run("nfLookFirst()"); await K.flush(); K.A.run("nfClose()");
  ok(/🏁 Your set-up is done\./.test(page(K)) && K.j("hhTakeoverOn()") === true && !K.j("nfAllOn()"), "a household (Take over already on by itself): Look first leaves the card until the plan is on too");
  m = K.mark(); K.A.run("nfTurnOn()"); await K.flush(3000);
  ok(K.j("nfAllOn()") && wlog(K.since(m)).some(w => /household\/meta\/engine/.test(w)) && !/Your set-up is done/.test(page(K)), "…Turn it on from the card: the plan on; the card gone", wlog(K.since(m)));
  ok(once(copies(K, "mom", "Call the plumber")) && !wlog(K.since(m)).some(w => /imported/.test(w)), "…her own job once in the table and once on her list — nothing brought in again (her lists already come from the table)", [copies(K, "mom", "Call the plumber"), wlog(K.since(m))]);

  // ── 6. who never meets it; Howe and a family on the built-in rooms see exactly what they saw before ────────────────────
  console.log("6. Howe · a family on the built-in rooms · not Mom");
  const H = await boot(undefined), HB = await boot(undefined, { before: true });
  const views = ["review", "rooms", "room", "person", "week", "area", "today"];
  const same = (a, b) => views.filter(v => draw(a, HH(v)) !== draw(b, HH(v))).concat(settings(a) === settings(b) ? [] : ["Settings"]);
  ok(same(H, HB).length === 0, "Howe: every Household page and Settings byte-identical before and after", same(H, HB));
  const oldTree = { household: { jobs: { j_counter: { label: "Wipe the kitchen counters", who: "nora", slot: "chores", cad: "daily", area: "cleaning", floor: "down", status: "active", verdict: "", note: "", src: { kind: "new" }, source: "Household tab", order: 0, ts: NOV } } } };
  const OB = await boot(OLD, { before: true, tree: JSON.parse(JSON.stringify(oldTree)) }), ON = await boot(OLD, { tree: JSON.parse(JSON.stringify(oldTree)) });
  ok(same(ON, OB).length === 0, "a family on the built-in rooms: every Household page and Settings byte-identical before and after", same(ON, OB));
  const NM = await boot(MAPLE); await walkAll(NM, { floors: ["main"], rooms: [["kitchen"]], beds: null, pets: [], own: [] }); NM.A.run("momModeActive=false; adminPinUnlocked=false;");
  for (const [nm, B] of [["Howe", H], ["a home on the built-in rooms", ON], ["not in Mom mode", NM]]) {
    const hd = JSON.stringify(B.j("householdData")); m = B.mark(); B.A.run("nfGo('limits')"); const opened = B.A.run("nfOpen");
    B.A.run("nfOpen=true; nfScr='limits'; nfDraft=[{who:'mom',school:5,weekend:5}];"); const r1 = B.A.run("nfSave()"); B.A.run("nfOpen=true; nfScr='done';"); const r2 = B.A.run("nfLookFirst()"), r3 = B.A.run("nfTurnOn()"), r4 = B.A.run("nfAgain()"); await B.flush();
    ok(opened === false && r1 === null && r2 === null && r3 === null && r4 === null && hhW(B.since(m)).length === 0 && JSON.stringify(B.j("householdData")) === hd, nm + ": never opens; forced open, Next, Look first, Turn it on and set-up again write nothing", wlog(B.since(m)));
    B.A.run("nfOpen=false; nfDraft=null; nfScr='';");
  }
  ok(NM.A.run("hsDoorHTML().html") === "" && !/Go through set-up again/.test(settings(NM)), "not in Mom mode: no door, no card, nothing in Settings");
  const DM = await boot(MAPLE, { tree: JSON.parse(JSON.stringify(M.db.get(""))) }); DM.A.run("momModeActive=false; adminPinUnlocked=false;"); m = DM.mark(); const ag = DM.A.run("nfAgain()"); await DM.flush();
  ok(ag === null && hhW(DM.since(m)).length === 0 && !!DM.db.get("household/meta/setup/doneAt") && !/Go through set-up again/.test(settings(DM)) && DM.A.run("hsDoorHTML().html") === "", "a family that is done, Mom mode off: no card, no Settings link, and set-up again does nothing");
  const NB = await boot(MAPLE, { before: true }), NN = await boot(MAPLE);
  for (const B of [NB, NN]) { await walkHome0(B); B.A.run("wgGo()"); }
  ok(textOf(draw(NN, HH("review"))) === textOf(draw(NB, HH("review"))), "mid-way through screen 10, the screen is the same before and after (this step shows nothing until Mom and Dad are done)");

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
  console.log((fail ? "FAIL" : "PASS") + " — " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("✗ crashed: " + (e && e.stack || e)); process.exit(1); });
async function walkHome0(B) { const A = B.A; A.run("hsStart()"); A.run('hsFloorTick("main")'); A.run("hsSave()"); A.run("hsSave()"); A.run('hsOptTap("kitchen",1)'); A.run("hsSave()"); A.run("hsClose()");
  A.run("wcStart()"); for (let i = 0; i < 10 && A.run("wcScr") !== "end"; i++) A.run("wcSave()"); A.run("wcClose()"); A.run("wcpStart()"); for (let i = 0; i < 10 && A.run("wcpScr") !== "end"; i++) A.run("wcpSave()"); A.run("wcpClose()"); await B.flush(); }
