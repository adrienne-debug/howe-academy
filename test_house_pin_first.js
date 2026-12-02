/*
 * test_house_pin_first.js — 📌 HIGH PRIORITY in the Household plan (PINFIRST). Her ask 2026-12-01: "can we chage to th eformula on the
 * old families to but also with a stipulation to follow ones that are pinned to high priority those are laid on their days first".
 * Her answers 2026-12-01/02: "One mark" (📌 = first on its days, kept until done) · "No, stay inside" (never over anyone's minutes) · a
 * missed 📌 daily does not carry · a warning on the card when someone's 📌 minutes are more than their limit, no cap · "Mom for now" ·
 * "Yes, ask me" (a pin set during the day asks Re-lay today too / Keep today, start tomorrow). Design: priority-pin-design.md.
 *
 *   A · NO 📌 anywhere: every lay byte-identical to the app before — the engine on four made-up families (incl. the new-family
 *       walkthrough's, booted), 28 days across 7 Dec, everyone-does-everything and one-day-in-three skipped, old order and score;
 *       📌 before 7 Dec and 📌 under the old order are inert; the whole app with the plan ON (houseDay, every write, hdSig).
 *   B · WITH 📌, the engine: first on its days, among themselves by the score · inside the limit · who-can and overflow as any chore ·
 *       a 📌 daily never carries · a 📌 set-day / every-N turn never drops and is first each waiting day · covered still covered ·
 *       a 📌 chore in a rotation travels with the chore · the Cleaning level still gates · the grown-up turn · health / animals untouched.
 *   C · the whole app: a pin set on the card asks Mom once (hdSig), tomorrow's stored plan has it first.
 *   D · the card: 📌 on a daily, the words, the warning (exactly when 📌 minutes > the limit, school day and weekend apart, names the
 *       person and the numbers), never on health / animals, Mom only, dry run inert.
 *
 * "The app before" is this tree with PINFIRST carved out (below), or clean files: PIN_BEFORE_SRC=<index.html> PIN_BEFORE_HOUSE=<house.js>.
 * The app under test: PIN_INDEX / PIN_HOUSE (a planted-fault run).   node test_house_pin_first.js [-v]
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const W = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const VERBOSE = process.argv.includes("-v");
const IDX = process.env.PIN_INDEX || path.join(__dirname, "index.html"), HOUSE = process.env.PIN_HOUSE || path.join(__dirname, "house.js");
const SRC = fs.readFileSync(IDX, "utf8"), HSRC = fs.readFileSync(HOUSE, "utf8");
const J = JSON.stringify, clone = x => JSON.parse(J(x));
let pass = 0, fail = 0;
const ok = (m, c, extra) => { if (c) { pass++; if (VERBOSE) console.log("  ok  - " + m); } else { fail++; console.log("  FAIL- " + m + (extra !== undefined ? "  " + String(typeof extra === "string" ? extra : J(extra)).slice(0, 700) : "")); } };

// ── the app before: PINFIRST carved out of this tree (or clean files through the env switch) ─────────────────────────────────
const SORT0 = "      cands.sort(function(a,b){ return (b.ds*a.g-a.ds*b.g)||((a.by?1:0)-(b.by?1:0))||(a.left-b.left)||(ord(a.id)-ord(b.id))||(a.id<b.id?-1:1); }); }\n";
function cutMarked(s, tag, put) { const a = s.indexOf("// " + tag + "_START"), b = s.indexOf("// " + tag + "_END", a); if (a < 0 || b < 0) throw new Error("the app before cannot be built: " + tag + " block not found");
  const a0 = s.lastIndexOf("\n", a) + 1; return s.slice(0, a0) + (put || "") + s.slice(s.indexOf("\n", b) + 1); }
function lineSwap(s, re, to, what) { const m = s.match(re); if (!m) throw new Error("the app before cannot be built: " + what + " not found"); return s.replace(re, to); }
function beforeIndex(s) {
  const h = s.indexOf("// HOUSEENG_START"), e = s.indexOf("// HOUSEENG_END"); if (h < 0 || e < 0) throw new Error("the app before cannot be built: HOUSEENG");
  s = s.slice(0, h) + cutMarked(s.slice(h, e), "PINFIRST", SORT0) + s.slice(e);
  s = lineSwap(s, / (?:if\([^)]*\) )?o\[id\]\.push\([^;]*\); \}\);[^\n]*/, " });", "hdSig's 📌 push");
  return s; }
const CARD0 = `function cdrCardHTML(id){ const I=cdrInfo(hhJobs()[id]); if(!I) return "";
  const row=function(l,f){ const x=hcCtl(id,f), n=cdrNote(id,f); return x?'<div class="ce-sheet-lbl" style="margin:10px 0 4px">'+l+'</div><div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center">'+x+'</div>'+(n?'<div style="font-size:11px;color:var(--muted);margin-top:4px">'+n+'</div>':''):''; };
  return '<div style="margin-top:14px;font-size:12px;font-weight:800;color:#475569">If it is missed</div>'+row('Clock','clock')+row('Waits','wait')+row('Skip the next one if done within … days before its day','cover')+row('Keep until done','keep'); }
`;
function beforeHouse(s) {
  s = cutMarked(s, "PINFIRST", "");
  const a = s.indexOf("function cdrCardHTML(id){"), b = s.indexOf("\n// ", a); if (a < 0 || b < 0) throw new Error("the app before cannot be built: cdrCardHTML"); s = s.slice(0, a) + CARD0 + s.slice(b + 1);
  s = lineSwap(s, /if\(f==="keep"\) return cdrPinCtl\(id,t\);[^\n]*\n  /, "", "cdrCtl's 📌 branch");
  s = lineSwap(s, /(\n  return ""; \}\n\/\/ The card's notes)/, `\n  if(f==="keep") return C(!!j.keep,t?'📌':'📌 Keep until done',j.keep?"false":"true").replace('<button','<button title="Keep until done"');$1`, "cdrCtl's end");
  s = lineSwap(s, /(  if\(f==="cover"\) return \(I\.fixed&&!I\.roll\)\?[^\n]*\n)/, `$1  if(f==="keep") return 'Never dropped: it stays on the list every day until it is done. '+CDR_PLAN;\n`, "cdrNote's cover line");
  s = lineSwap(s, /!\(f==="keep"\?cdrPinOk\(j\):cdrOk\(cdrInfo\(j\),f\)\)([^\n]*?return v;)[^\n]*/, "!cdrOk(cdrInfo(j),f)$1", "cdrSet's 📌 test");
  s = lineSwap(s, / 📌 = high priority: first on its days, inside the minutes limit, and kept until done\./, "", "the Rules footnote");
  return s; }
let BSRC, BHSRC;
try { BSRC = process.env.PIN_BEFORE_SRC ? fs.readFileSync(process.env.PIN_BEFORE_SRC, "utf8") : beforeIndex(SRC); BHSRC = process.env.PIN_BEFORE_HOUSE ? fs.readFileSync(process.env.PIN_BEFORE_HOUSE, "utf8") : beforeHouse(HSRC); }
catch (e) { console.error(String(e && e.message || e)); process.exit(2); }
if (/cdrPin|Pf\(|push\("keep"\)|'📌 High priority'/.test(BSRC + BHSRC)) { console.error("the app before still has PINFIRST code"); process.exit(2); }
try { new vm.Script(BHSRC); } catch (e) { console.error("the app before's house.js does not parse: " + e.message); process.exit(2); }
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "pinfirst-")), BIDX = path.join(TMP, "index.html");
fs.writeFileSync(BIDX, BSRC); process.on("exit", () => { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {} });
console.log("(the app before: " + (process.env.PIN_BEFORE_SRC ? process.env.PIN_BEFORE_SRC : "this tree with PINFIRST carved out") + ")");

// ── the engine, alone in a bare vm ─────────────────────────────────────────────────────────────────────────────────────────
const engOf = src => { const a = src.indexOf("// HOUSEENG_START"), b = src.indexOf("// HOUSEENG_END"); const c = {}; vm.createContext(c); vm.runInContext(src.slice(a, src.indexOf("\n", b)) + "\nthis.E=HouseEng;", c); return c.E; };
const E = engOf(SRC), E0 = engOf(BSRC), dn = E.dnum, iso = E.isoOf, add = (s, k) => iso(dn(s) + k);
const FROM = "2026-12-07";
// rtWaitDays' Auto, for the engine's input (the same on both sides): a third of the gap, at most 7; daily 0; 3+ a week until its next day
function autoWait(j) { const cad = j.cad || "daily"; if (cad === "daily") return 0; let gap = 1;
  if (/^wk:/.test(cad)) { const n = cad.slice(3).split(",").filter(x => x !== "").length; if (n >= 3) return 6; gap = 7 / Math.max(1, n); } else if (cad === "sat" || cad === "sun") gap = 7; else if (cad === "2w") gap = 14; else if (/^\d+d$/.test(cad)) gap = parseInt(cad, 10);
  if (j.cycW) gap *= Math.max(1, parseInt(j.cycN, 10) || 4); return Math.min(7, Math.floor(gap / 3)); }
const isHouse = j => j && (j.area === "pickup" || j.area === "cleaning");
const managed = j => isHouse(j) && j.status !== "retired" && !j.hold && j.who !== "grab" && j.layer !== "project" && !j.meal && !j.laundry && (j.rot || (!j.free && !/^(once|asneeded|none)$/.test(j.cad || "daily")));
function missedOf(jobs, keep) { const o = { from: FROM, wait: {}, keep: {}, roll: {} }; Object.keys(jobs).forEach(id => { if (isHouse(jobs[id])) o.wait[id] = autoWait(jobs[id]); }); (keep || []).forEach(id => { o.keep[id] = 1; }); return o; }
function skipOf(jobs) { const o = {}; Object.keys(jobs).forEach(id => { if (isHouse(jobs[id]) && !managed(jobs[id])) o[id] = 1; }); return o; }
// A replay: each day's plan, the next day's carry made the way hdCarryM makes it from the stored day. skipper(who, i) = that person
// does nothing on day i; everyone else does everything handed to them.
function replay(eng, fam, o) { o = o || {}; const jobs = fam.jobs, last = {}, out = []; let carry = [];
  const missed = o.old ? undefined : Object.assign(missedOf(jobs, o.keep), o.missed || {});
  for (let i = 0; i < (o.days || 28); i++) { const s = add(o.start || "2026-11-23", i);
    const ov = Object.assign({ rotations: fam.rotations || {}, kids: fam.kids, slots: ["morning", "afternoon", "chores", "evening"], rotPeriod: fam.rotPeriod || {}, on: o.on || "2026-11-16", minDefault: { pickup: 5, cleaning: 10 }, lastDone: Object.assign({}, last), carry, skip: skipOf(jobs), off: {} }, missed ? { missed } : {}, fam.count ? { count: fam.count } : {});
    const p = eng.day({ jobs }, s, fam.people, ov), done = {};
    Object.keys(p.plan).forEach(id => { const x = p.plan[id]; if (!x.house || (o.skipper && o.skipper(x.who, i))) return; done[id] = 1; last[id] = s; });
    const nc = [];
    if (missed && s >= FROM) {
      Object.keys(p.plan).forEach(id => { const x = p.plan[id]; if (!x.house || done[id] || x.k === "daily") return; nc.push({ id, turn: x.from || x.who, k: x.k, since: add(s, -(x.late || 0)), listed: 1, by: x.who, sk: (+x.sk || 0) + 1 }); });
      p.over.forEach(v => nc.push({ id: v.id, turn: v.turn, k: v.k, since: add(s, -(v.late || 0)) }));
      (p.wait || []).forEach(v => nc.push({ id: v.id, turn: v.turn || v.who, k: v.k, since: add(s, -(v.late || 0)), by: v.who, sk: +v.sk || 0 }));
    } else {   // hdCarryFrom, the old order: unfinished set-day turns and the overflow (never a daily or an every-N)
      Object.keys(p.plan).forEach(id => { const x = p.plan[id]; if (!x.house || done[id] || x.k === "daily" || x.k === "every") return; nc.push({ id, turn: x.who, k: x.k, since: add(s, -(x.late || 0)), listed: 1 }); });
      p.over.forEach(v => { if (v.k !== "every") nc.push({ id: v.id, turn: v.turn, k: v.k, since: add(s, -(v.late || 0)) }); }); }
    carry = nc; out.push({ s, p, done }); }
  return out; }
const firstDiff = (a, b) => { for (let i = 0; i < a.length; i++) if (J(a[i].p) !== J(b[i].p)) return a[i].s; return null; };

// ── the made-up families ─────────────────────────────────────────────────────────────────────────────────────────────────
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "cleaning", verdict: "", note: "", level: 1 }, o);
const LV = { kid_a: 2, kid_b: 1, kid_c: 1, kid_d: 1, mom: 3, dad: 3 };
const pplOf = P => { const o = clone(P); Object.keys(o).forEach(w => { o[w].level = LV[w] || 1; }); return o; };
// 1 · house_world's family: who-can lists, an old rotation (rot "pick"), health, animals, laundry, as needed, Mom and Dad
const WORLD = () => ({ name: "house_world", jobs: W.jobs(), people: pplOf(W.PEOPLE), kids: ["kid_a", "kid_b", "kid_c", "kid_d"], rotPeriod: { pick: "weekly" } });
// 2 · the missed-chores design's family of 12 (test_house_plan_missed.js FAM12), Ada 30 · Ben 30 · Cal 10
const FAM12 = () => ({ name: "FAM12", kids: ["kid_a", "kid_b", "kid_c", "kid_d"], people: pplOf({ kid_a: { school: 30, weekend: 30 }, kid_b: { school: 30, weekend: 30 }, kid_c: { school: 10, weekend: 10 }, kid_d: { school: 0, weekend: 0 }, mom: { school: 0, weekend: 0 }, dad: { school: 0, weekend: 0 } }), jobs: {
  h_a_teeth: K({ label: "Brush teeth", who: "kid_a", slot: "morning", cad: "daily", area: "health", order: 0 }),
  a_dish: K({ label: "Dishes", who: "kid_a", slot: "chores", cad: "daily", minutes: 10, order: 1 }), a_vac: K({ label: "Vacuum", who: "kid_a", slot: "chores", cad: "wk:1", minutes: 15, order: 2 }),
  a_dust: K({ label: "Dust", who: "kid_a", slot: "chores", cad: "wk:2", minutes: 10, order: 3 }), a_win: K({ label: "Windows", who: "kid_a", slot: "chores", cad: "wk:4", minutes: 10, order: 4 }),
  b_sink: K({ label: "Sink", who: "kid_b", slot: "chores", cad: "daily", minutes: 10, order: 0 }), b_mop: K({ label: "Mop", who: "kid_b", slot: "chores", cad: "7d", minutes: 15, lastDone: "2026-11-30", order: 1 }),
  b_tub: K({ label: "Tub", who: "kid_b", slot: "chores", cad: "wk:1", minutes: 5, order: 2 }), b_trash: K({ label: "Trash", who: "kid_b", slot: "chores", cad: "wk:2", minutes: 5, order: 3 }),
  b_mirror: K({ label: "Mirror", who: "kid_b", slot: "chores", cad: "wk:3", minutes: 5, order: 4 }), c_toys: K({ label: "Toys", who: "kid_c", slot: "chores", cad: "daily", minutes: 5, order: 0 }),
  c_shoes: K({ label: "Shoes", who: "kid_c", slot: "chores", cad: "wk:0", minutes: 10, order: 1 }) } });
// 3 · house_world's family + a 🔁 wheel made on the card (three kids take turns at two chores) + a grown-up turn (deepEvery 3)
const WHEEL = () => { const f = WORLD(); f.name = "house_world + wheel + grown-up turn";
  Object.assign(f.jobs, { t_trash: K({ label: "Kitchen trash out", who: "kid_a", slot: "chores", cad: "daily", minutes: 5, order: 9 }), t_sweep: K({ label: "Sweep the porch", who: "kid_b", slot: "chores", cad: "wk:1,4", minutes: 10, order: 9 }),
    g_stove: K({ label: "Wipe the stove", who: "kid_a", slot: "chores", cad: "daily", minutes: 5, deepEvery: 3, can: ["kid_a", "mom"], order: 10 }) });
  f.rotations = { w1: { v: { "2026-11-01": { people: ["kid_a", "kid_b", "kid_c"], period: "daily", chores: { t_trash: 0, t_sweep: 1 } } } } };
  f.count = { g_stove: { doneN: 2, kidRun: 2, deepBy: "" } }; return f; };
// 4 · the new-family walkthrough's family, everything ticked (booted below): Wren 7th · Juno 4th · Oli 2nd · Pip Pre-K, by-grade limits
async function larch() {
  const FB = { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" }, kid = (id, name, grade, color) => Object.assign({ id, name, color, badge: "#eeeeee", schoolAge: grade !== "PreK" }, { grade });
  const fam = { familyId: "larch", familyName: "Larch Family", windowText: "School day", firebase: FB, roster: [kid("wren", "Wren", "7", "#1e3a5f"), kid("juno", "Juno", "4", "#7c3aed"), kid("oli", "Oli", "2", "#c45e1a"), kid("pip", "Pip", "PreK", "#15803d")] };
  const clock = S.makeClock(new Date(2026, 11, 8, 10, 0, 0).getTime()); clock.boot = clock.now; const sched = S.makeScheduler(clock), db = S.makeDb({}, clock, sched);
  let x = 12345; const M = Object.create(Math); M.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
  const A = S.bootDevice({ name: "nf", dev: "dev_a", db, clock, sched, family: fam, indexPath: IDX, globals: { Math: M } });
  await sched.run(clock.now + 3000); A.momOn(); await sched.run(clock.now + 3000); vm.runInContext(HSRC, A.ctx, { filename: "house.js" }); await sched.run(clock.now + 3000);
  A.run("hsStart()"); ["down", "up"].forEach(f => A.run('hsFloorTick("' + f + '")')); A.run("hsSave()"); A.run("hsSave()");
  [["kitchen", "living", "bath"], ["bed", "bed", "bed", "bath"]].forEach(list => { list.forEach(k => A.run('hsOptTap("' + k + '",1)')); A.run("hsSave()"); });
  const beds = { bed: ["wren"], bed2: ["oli", "pip"], bed3: ["juno"] }; Object.keys(beds).forEach(r => beds[r].forEach(w => A.run('hsBedTap("' + r + '","' + w + '")'))); A.run("hsSave()"); A.run("hsClose()"); await sched.run(clock.now + 1500);
  A.run("wcStart()"); for (let i = 0; i < 40 && A.run("wcScr") !== "end"; i++) A.run("wcSave()"); A.run("wcClose()"); await sched.run(clock.now + 1500);
  const jobs = db.get("household/jobs") || {}, BAND = { wren: [30, 60], juno: [25, 50], oli: [15, 30], pip: [8, 15] }, people = JSON.parse(A.run("JSON.stringify(hdPeople())"));
  Object.keys(BAND).forEach(k => { people[k].school = BAND[k][0]; people[k].weekend = BAND[k][1]; });
  return { name: "the walkthrough's family (Larch)", jobs, people, kids: ["wren", "juno", "oli", "pip"] }; }

(async () => {
// ════════════════════════ A · no 📌 anywhere: byte-identical to the app before ════════════════════════
console.log("\n── A · no 📌: every lay byte-identical to the app before ──");
const LARCH = await larch();
ok("(sanity) the walkthrough family booted: 55 house chores, four kids", Object.keys(LARCH.jobs).length === 55 && LARCH.kids.every(k => LARCH.people[k]), Object.keys(LARCH.jobs).length);
const skip3 = kids => (w, i) => kids.indexOf(w) >= 0 && (i + kids.indexOf(w)) % 3 === 2;
const FAMS = [WORLD(), FAM12(), WHEEL(), LARCH];
for (const f of FAMS) {
  for (const [sc, o] of [["everyone does everything", {}], ["one day in three skipped", { skipper: skip3(f.kids) }]]) {
    for (const [ord, oo] of [["score from 7 Dec", {}], ["old order (no missed)", { old: true }]]) {
      const a = replay(E0, f, Object.assign({}, o, oo)), b = replay(E, f, Object.assign({}, o, oo));
      ok(f.name + " · " + sc + " · " + ord + ": 28 days (23 Nov – 20 Dec) byte-identical", J(a.map(x => x.p)) === J(b.map(x => x.p)), firstDiff(a, b)); } } }
{ const f = FAM12(), all = Object.keys(f.jobs).filter((id, i) => i % 2 === 1);   // every other chore 📌 (all of them would change no order)
  const a = replay(E0, f, { days: 14, start: "2026-11-23", keep: all }), b = replay(E, f, { days: 14, start: "2026-11-23", keep: all });
  ok("📌 on every other chore before 7 Dec (23 Nov – 6 Dec): the app before, byte for byte (the pin acts only with the score)", J(a.map(x => x.p)) === J(b.map(x => x.p)), firstDiff(a, b));
  const n0 = replay(E, f, { days: 14, start: "2026-11-23" });
  ok("…and the same as no 📌 at all, on this tree's own engine (not leaning on the app before)", J(b.map(x => x.p)) === J(n0.map(x => x.p)), firstDiff(b, n0));
  const c = replay(E0, f, { old: true, keep: all, start: "2026-12-07" }), d = replay(E, f, { old: true, keep: all, start: "2026-12-07" });
  ok("…and under the old order (no ov.missed) after 7 Dec: byte for byte", J(c.map(x => x.p)) === J(d.map(x => x.p)), firstDiff(c, d)); }
{ const a = replay(E0, LARCH, { start: "2026-12-08", days: 14 }), b = replay(E, LARCH, { start: "2026-12-08", days: 14 });
  ok("(sanity) the replays hand out work and leave some for later: " + a.reduce((n, x) => n + Object.keys(x.done).length, 0) + " turns done, " + a.reduce((n, x) => n + x.p.over.length, 0) + " that fit nobody", a.reduce((n, x) => n + x.p.over.length, 0) > 20 && J(a.map(x => x.p)) === J(b.map(x => x.p))); }

// ════════════════════════ B · with 📌: the engine's rules ════════════════════════
console.log("\n── B · with 📌: the engine ──");
const one = (eng, jobs, people, s, o) => { o = Object.assign({}, o || {}); const keep = o.keep || [], mo = o.missed || {}; delete o.keep; delete o.missed;
  return eng.day({ jobs }, s, people, Object.assign({ kids: ["kid_a", "kid_b", "kid_c"], slots: ["chores"], on: "2026-11-30", lastDone: {}, carry: [], skip: {}, off: {}, missed: Object.assign(missedOf(jobs, keep), mo) }, o)); };
const P1 = (a, b, c) => ({ kid_a: { school: a, weekend: a, level: 1 }, kid_b: { school: b || 0, weekend: b || 0, level: 1 }, kid_c: { school: c || 0, weekend: c || 0, level: 1 }, mom: { school: 0, weekend: 0, level: 3 } });
const listOf = (p, w) => (p.list[w] || []).slice();
{ // B1 first, and among the pinned by the score
  const jobs = { a1: K({ who: "kid_a", cad: "daily", minutes: 5, order: 1, slot: "chores" }), a2: K({ who: "kid_a", cad: "daily", minutes: 5, order: 2, slot: "chores" }), a3: K({ who: "kid_a", cad: "daily", minutes: 5, order: 3, slot: "chores" }),
    w1: K({ who: "kid_a", cad: "3d", minutes: 5, order: 4, slot: "chores" }) };
  const s = "2026-12-09", last = { a1: "2026-12-07", a2: "2026-12-07", a3: "2026-12-08", w1: "2026-12-06" };
  const p0 = one(E, jobs, P1(10), s, { lastDone: last }), p1 = one(E, jobs, P1(10), s, { lastDone: last, keep: ["a3"] }), p2 = one(E, jobs, P1(10), s, { lastDone: last, keep: ["a3", "w1"] });
  ok("no 📌: the score picks (a1, a2 two days undone beat a3 done yesterday)", J(Object.keys(p0.plan).sort()) === J(["a1", "a2"]), Object.keys(p0.plan));
  ok("📌 a3 (done yesterday, lowest score): it is handed out first; one of the others waits", !!p1.plan.a3 && Object.keys(p1.plan).length === 2 && p1.over.length === 2, [Object.keys(p1.plan), p1.over.map(o => o.id)]);
  ok("📌 a3 and 📌 w1 (every 3 days, 3 days undone: score 1, as a3's): both handed out (10 of 10 minutes), the two unpinned wait", !!p2.plan.a3 && !!p2.plan.w1 && Object.keys(p2.plan).length === 2, Object.keys(p2.plan));
  const p3 = one(E, jobs, P1(5), s, { lastDone: Object.assign({}, last, { w1: "2026-12-03" }), keep: ["a3", "w1"] });
  ok("two 📌, room for one: the 📌 with the higher score goes (w1, 6 days ÷ 3 = 2 > a3's 1)", J(Object.keys(p3.plan)) === J(["w1"]), Object.keys(p3.plan));
  ok("…and on the kid's list a 📌 row sits in its normal place (daily before every-N, then the page's order), not on top", J(listOf(p2, "kid_a")) === J(["a3", "w1"]) && J(listOf(one(E, jobs, P1(15), s, { lastDone: last, keep: ["w1"] }), "kid_a")[2]) === J("w1"), listOf(p2, "kid_a")); }
{ // B2 inside the limit; who-can and overflow as any chore; a moved 📌 takes the sibling's minutes first
  const jobs = { big: K({ who: "kid_a", cad: "daily", minutes: 10, order: 1, slot: "chores", can: ["kid_a", "kid_b"] }), a_s: K({ who: "kid_a", cad: "daily", minutes: 5, order: 2, slot: "chores" }),
    b_own: K({ who: "kid_b", cad: "daily", minutes: 5, order: 1, slot: "chores" }), lone: K({ who: "kid_a", cad: "daily", minutes: 10, order: 3, slot: "chores" }) };
  const s = "2026-12-09", last = { big: "2026-12-08", a_s: "2026-12-07", b_own: "2026-12-07", lone: "2026-12-07" };
  const p = one(E, jobs, P1(5, 10), s, { lastDone: last, keep: ["big", "lone"] });
  ok("📌 10 min on a kid with 5: never handed to them (inside the limit) — moved to who-can (Kid B), 'moved'", p.plan.big && p.plan.big.who === "kid_b" && p.plan.big.why === "moved" && p.plan.big.from === "kid_a" && p.used.kid_a <= 5 && p.used.kid_b <= 10, p.plan.big);
  ok("…the moved 📌 took Kid B's minutes before Kid B's own chore: that 5-min daily fit nobody today (it did with no pins)", p.over.some(o => o.id === "b_own") && !!one(E, jobs, P1(5, 10), s, { lastDone: last }).plan.b_own, p.over.map(o => o.id));
  ok("📌 with no who-can and no room: it fits nobody (over), like any chore — nobody goes over", p.over.some(o => o.id === "lone") && Object.keys(p.used).every(w => p.used[w] <= p.limit[w]), [p.over, p.used, p.limit]);
  const q0 = one(E, jobs, P1(5, 10), s, { lastDone: Object.assign({}, last, { big: "2026-12-01" }) }), q1 = one(E, jobs, P1(5, 10), s, { lastDone: Object.assign({}, last, { big: "2026-12-01" }), keep: ["big"] });
  ok("a 📌 that would rank first anyway: the very same plan as without the 📌", J(q0.plan) === J(q1.plan) && J(q0.over) === J(q1.over), [q0.plan, q1.plan]); }
{ // B3 a 📌 daily never carries
  const jobs = { d: K({ who: "kid_a", cad: "daily", minutes: 5, order: 1, slot: "chores" }) }, s = "2026-12-10";
  const p = one(E, jobs, P1(10), s, { keep: ["d"], carry: [{ id: "d", turn: "kid_a", k: "daily", since: "2026-12-09" }] });
  ok("a 📌 daily that fit nobody yesterday: today's turn is today's (since today, not late), yesterday's is dropped \"its next day came\"", p.plan.d && p.plan.d.late === 0 && p.missed.some(m => m.id === "d" && m.why === "its next day came" && m.since === "2026-12-09"), [p.plan.d, p.missed]); }
{ // B4 a 📌 set-day / every-N turn never drops and is first on each waiting day
  const jobs = { wk: K({ who: "kid_a", cad: "wk:1", minutes: 10, order: 5, slot: "chores" }), a1: K({ who: "kid_a", cad: "daily", minutes: 5, order: 1, slot: "chores" }), a2: K({ who: "kid_a", cad: "daily", minutes: 5, order: 2, slot: "chores" }) };
  const fam = { name: "wk", jobs, people: P1(10), kids: ["kid_a"] };
  const r = replay(E, fam, { start: "2026-12-08", days: 7, keep: ["wk"], skipper: (w, i) => i <= 3 }), r0 = replay(E, fam, { start: "2026-12-08", days: 7, skipper: (w, i) => i <= 3 });
  const onDays = r.map(x => x.p.plan.wk ? x.s : null).filter(Boolean), dropped0 = r0.some(x => x.p.missed.some(m => m.id === "wk"));
  ok("📌 weekly (Tue), skipped four days running, wait 2: handed out every day from Tue through Sat (first: 10 of 10 minutes), never dropped", J(onDays) === J(["2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12"]) && !r.some(x => x.p.missed.some(m => m.id === "wk")) && r.slice(1, 4).every(x => x.p.plan.wk && x.p.plan.wk.who === "kid_a" && Object.keys(x.p.plan).length === 1), onDays);
  ok("…without the 📌 the same turn drops after its wait", dropped0);
  const ev = { m: K({ who: "kid_a", cad: "7d", minutes: 10, order: 9, slot: "chores", lastDone: "2026-11-20" }), a1: jobs.a1, a2: jobs.a2 };
  const e1 = replay(E, { jobs: ev, people: P1(10), kids: ["kid_a"] }, { start: "2026-12-08", days: 3, keep: ["m"], skipper: () => true });
  ok("📌 every 7 days, 11+ days overdue, not done: on the list and first every day (the dailies wait), never dropped", e1.every(x => x.p.plan.m && Object.keys(x.p.plan).length === 1) && !e1.some(x => x.p.missed.some(z => z.id === "m")), e1.map(x => Object.keys(x.p.plan))); }
{ // B5 covered still covered
  const jobs = { c: K({ who: "kid_a", cad: "wk:2", minutes: 5, order: 1, slot: "chores" }) }, s = "2026-12-09";   // Wed
  const p = one(E, jobs, P1(10), s, { keep: ["c"], missed: { cover: { c: 2 }, done: { c: "2026-12-08" } } });
  ok("📌 Wednesday chore done Tuesday, Skip-if-done-within 2: still covered (not handed out)", !p.plan.c && p.covered.some(x => x.id === "c"), [p.plan, p.covered]); }
{ // B6 rotations: the 📌 travels with the chore
  const f = WHEEL(), s = "2026-12-09";
  const ovOf = keep => ({ rotations: f.rotations, kids: f.kids, slots: ["morning", "afternoon", "chores", "evening"], rotPeriod: f.rotPeriod, on: "2026-11-16", lastDone: {}, carry: [], skip: skipOf(f.jobs), off: {}, missed: missedOf(f.jobs, keep), count: f.count });
  const p0 = E.day({ jobs: f.jobs }, s, f.people, ovOf([])), p1 = E.day({ jobs: f.jobs }, s, f.people, ovOf(["t_trash"]));
  const turn = E.cardTurn(E.verOf(f.rotations.w1, s), "t_trash", E.hop("daily", dn(s)));
  ok("🔁 a wheel made on the card: 📌 \"Kitchen trash out\" goes to whoever's turn it is today (" + turn + "), as without the pin", p1.plan.t_trash && p1.plan.t_trash.who === turn && p0.plan.t_trash && p0.plan.t_trash.who === turn, [p0.plan.t_trash, p1.plan.t_trash]);
  const p2 = E.day({ jobs: f.jobs }, add(s, 1), f.people, ovOf(["t_trash"])), turn2 = E.cardTurn(E.verOf(f.rotations.w1, add(s, 1)), "t_trash", E.hop("daily", dn(add(s, 1))));
  ok("…the next day it travels to the next person (" + turn2 + "), still 📌", turn2 !== turn && p2.plan.t_trash && p2.plan.t_trash.who === turn2, p2.plan.t_trash);
  const holders = E.rotHolders({ jobs: f.jobs }, s, f.people, ovOf([])), pk = Object.keys(holders).find(id => /^p_/.test(id) && holders[id] !== f.jobs[id].who);
  const p3 = E.day({ jobs: f.jobs }, s, f.people, ovOf([pk]));
  ok("🔁 the old rotation (rot \"pick\"): 📌 on " + pk + " — today " + holders[pk] + " has it, and gets it", !!pk && p3.plan[pk] && p3.plan[pk].who === holders[pk], [pk, holders, p3.plan[pk]]); }
{ // B7 Cleaning level still gates
  const jobs = { hi: K({ who: "kid_a", cad: "daily", minutes: 5, level: 3, order: 1, slot: "chores" }) };
  ok("📌 Level 3 chore, owner at Level 1: not handed out, as without the pin", !one(E, jobs, P1(30), "2026-12-09", { keep: ["hi"] }).plan.hi && !one(E, jobs, P1(30), "2026-12-09", { keep: ["hi"] }).over.length); }
{ // B8 health and animals
  const jobs = { h: K({ who: "kid_a", cad: "daily", area: "health", order: 1, slot: "morning" }), an: K({ who: "kid_a", cad: "daily", area: "animals", order: 2, slot: "morning" }), c: K({ who: "kid_a", cad: "daily", minutes: 5, order: 3, slot: "chores" }) };
  const a = one(E, jobs, P1(5), "2026-12-09", {}), b = one(E, jobs, P1(5), "2026-12-09", { missed: { keep: { h: 1, an: 1 } } });
  ok("a keep mark on a health / animal row changes nothing (outside the limit, always handed out)", J(a) === J(b) && a.plan.h.why === "routine" && a.plan.an.why === "routine"); }
{ // B9 the grown-up turn
  const f = WHEEL(), s = "2026-12-09", ov = keep => ({ rotations: f.rotations, kids: f.kids, slots: ["morning", "afternoon", "chores", "evening"], rotPeriod: f.rotPeriod, on: "2026-11-16", lastDone: {}, carry: [], skip: skipOf(f.jobs), off: {}, missed: missedOf(f.jobs, keep), count: { g_stove: { doneN: 9, kidRun: 3, deepBy: "" } } });
  const ppl = clone(f.people); ppl.mom.school = 5; ppl.mom.weekend = 5;   // Mom: room for the stove OR her fridge (10) — not both
  const p0 = E.day({ jobs: f.jobs }, s, ppl, ov([])), p1 = E.day({ jobs: f.jobs }, s, ppl, ov(["g_stove"]));
  ok("🧑 the grown-up turn (deepEvery 3, kids' run 3): 📌 \"Wipe the stove\" still goes to Mom (why deep)", p1.plan.g_stove && p1.plan.g_stove.who === "mom" && p1.plan.g_stove.why === "deep", [p0.plan.g_stove, p1.plan.g_stove]); }
{ // B10 inside the limit, everywhere, over the 28-day replays with many pins
  let worst = 0; for (const f of FAMS) { const all = Object.keys(f.jobs).filter(id => isHouse(f.jobs[id]));
    replay(E, f, { keep: all.filter((id, i) => i % 2 === 0), skipper: skip3(f.kids) }).forEach(x => Object.keys(x.p.used).forEach(w => { worst = Math.max(worst, x.p.used[w] - x.p.limit[w]); })); }
  ok("half of every family's chores 📌, 28 days, skips: nobody is ever handed more minutes than their limit", worst <= 0, worst); }
{ // B11 the pinned are first on their days — Larch, the handful of pins: each pinned daily done 14/14
  const PICK = /clear_the_table_after_dinner|pick_up_your_room_(wren|juno|oli)|unload_the_dishwasher|take_the_kitchen_trash_out/;
  const keep = Object.keys(LARCH.jobs).filter(id => PICK.test(id)), r = replay(E, LARCH, { start: "2026-12-08", days: 14, keep });
  const n = id => r.filter(x => x.done[id]).length;
  ok("the walkthrough family, " + keep.length + " pins (each fits its kid's limit): every pinned daily done every day, 14 of 14", keep.every(id => n(id) === 14), keep.map(id => id + " " + n(id))); }

// ════════════════════════ C · the whole app: plan ON, no pin = the app before; a pin asks once ════════════════════════
console.log("\n── C · the whole app, plan ON ──");
const HW = () => ({ jobs: W.jobs(), people: clone(W.PEOPLE), meta: { takeover: 1, engine: { mode: "on", on: "2026-11-30" } } });
async function mkW(index, hjs, household) { const w = await W.world({ index, household: household || HW(), tree: { config: clone(W.FX.db.config) } }); const A = w.boot("A", "devA", { mom: true }), B = w.boot("B", "devB"); A.run(hjs); B.run(hjs); await w.flush(); return { w, A, B }; }
const days14 = Array.from({ length: 14 }, (_, i) => add("2026-11-30", i));   // Mon 30 Nov – Sun 13 Dec, across 7 Dec
const writesOf = (w, m) => w.since(m).filter(e => !/^(get|once|on|read)/.test(String(e.op || ""))).map(e => [e.op, e.path, e.keys || null, e.op === "tx" ? !!e.committed : null]);
async function run14(index, hjs) { const X = await mkW(index, hjs), m = X.w.mark(), sigs = [];
  for (const d of days14) { const p = d.split("-").map(Number); await X.w.at(p[0], p[1], p[2], 7, 0); sigs.push(X.A.run("hdSig()")); }
  return { X, hd: clone(X.w.get("houseDay") || {}), writes: writesOf(X.w, m), sigs }; }
const NOW = await run14(IDX, HSRC), OLD = await run14(BIDX, BHSRC);
ok("(sanity) 14 stored days built, across 7 Dec", days14.every(d => NOW.hd[d] && NOW.hd[d].built && NOW.hd[d].built.ok) && Object.keys(NOW.hd[days14[13]].plan || {}).length > 3, Object.keys(NOW.hd));
ok("no 📌: houseDay for all 14 days = the app before, byte for byte", J(NOW.hd) === J(OLD.hd), days14.find(d => J(NOW.hd[d]) !== J(OLD.hd[d])));
ok("…every write, in order (" + NOW.writes.length + ") = the app before", J(NOW.writes) === J(OLD.writes), NOW.writes.find((x, i) => J(x) !== J(OLD.writes[i])));
ok("…hdSig every day = the app before (no 📌 → no question for Mom)", J(NOW.sigs) === J(OLD.sigs));
{ const { X } = NOW, A = X.A, t = days14[13];
  ok("(sanity) today's plan is laid and Mom is not being asked anything", A.run("hdAsking(" + J(t) + ")") === false);
  A.run("cdrSet('c_c_beds','keep',true)"); await X.w.flush();
  ok("Mom pins a daily during the day: one write, household/jobs/c_c_beds/keep = true, and today's plan is NOT changed under the kids", X.w.get("household/jobs/c_c_beds/keep") === true && J(X.w.get("houseDay/" + t)) === J(NOW.hd[t]));
  ok("…she is asked once: \"Re-lay today too / Keep today, start tomorrow\" (hdAsking)", A.run("hdAsking(" + J(t) + ")") === true);
  A.run("hdKeep(" + J(t) + ")"); await X.w.flush(); ok("…Keep today: not asked again", A.run("hdAsking(" + J(t) + ")") === false);
  const p = t.split("-").map(Number); await X.w.at(p[0], p[1], p[2] + 1, 7, 0); const tm = add(t, 1), r = X.w.get("houseDay/" + tm) || {};
  ok("tomorrow's stored plan: Kid C's 📌 \"Straighten the beds\" (10 of Kid C's 10 minutes) is handed out first; \"Toys in the bin\" waits or moves", r.plan && r.plan.c_c_beds && r.plan.c_c_beds.who === "kid_c" && !(r.plan.c_c_toys && r.plan.c_c_toys.who === "kid_c"), r.plan);
  const B = X.B; B.run("cdrSet('c_c_toys','keep',true)"); await X.w.flush();
  ok("a kid's device (not Mom): the pin is refused, nothing written", X.w.get("household/jobs/c_c_toys/keep") == null); }

// ════════════════════════ D · the card ════════════════════════
console.log("\n── D · the card: 📌 on a daily, the words, the warning ──");
{ const hh = HW(); hh.people.kid_c = { school: 10, weekend: 20 };
  hh.jobs.c_a_win = K({ label: "Wipe the windows", emoji: "🪟", who: "kid_a", slot: "chores", cad: "wk:2", minutes: 15, pts: 10, order: 7 });   // Ada: Wed
  const { w, A, B } = await mkW(IDX, HSRC, hh), txt = h => String(h || "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "’").replace(/\s+/g, " ").trim();
  const card = id => A.run("hcOpen('" + id + "'); hcCardHTML()"), warns = id => (card(id).match(/📌 Pinned chores take [^<]*/g) || []);
  const c1 = txt(card("c_c_toys"));
  ok("a daily's card: the 📌 line — \"High priority · 📌 High priority · First every day: … A missed day does not carry over — tomorrow it is first again.\" — and no \"If it is missed\"", c1.indexOf("High priority 📌 High priority First every day: the plan hands it out before the other chores, inside the minutes limit. A missed day does not carry over — tomorrow it is first again. Starts working when the plan is switched on.") >= 0 && c1.indexOf("If it is missed") < 0, c1.slice(0, 400));
  ok("a weekly's card: \"If it is missed\" then the 📌 line — \"First on its days: … and keeps it until it is done.\"", txt(card("c_a_vac")).indexOf("High priority 📌 High priority First on its days: the plan hands it out before the other chores, inside the minutes limit, and keeps it until it is done.") > txt(card("c_a_vac")).indexOf("If it is missed"));
  ok("no 📌 line on a health, an animal, a laundry or an as-needed chore; their setter refuses", ["h_a_teeth", "an_a_fish", "c_a_fold", "c_b_lizard"].every(id => card(id).indexOf("High priority") < 0) && ["h_a_teeth", "an_a_fish", "c_a_fold", "c_b_lizard"].every(id => A.run("cdrSet('" + id + "','keep',true)") === false));
  const m0 = w.mark(); const r1 = A.run("cdrSet('c_c_toys','keep',true)"); await w.flush();
  ok("tapping 📌 on the daily: ONE write, household/jobs/c_c_toys/keep = true; the chip is lit", r1 === true && J(writesOf(w, m0).map(x => [x[0], x[1]])) === J([["set", "household/jobs/c_c_toys/keep"]]) && /title="High priority: first on its days, kept until done" class="ce-chip sel"/.test(card("c_c_toys")));
  ok("Kid C 📌 5 min (limit 10 / 20): no warning", warns("c_c_toys").length === 0);
  A.run("cdrSet('c_c_beds','keep',true)"); await w.flush();
  ok("Kid C 📌 5 + 10 = 15 min: \"📌 Pinned chores take 15 of Kid C’s 10 minutes on a school day — some of them will wait.\" — school day only (weekend limit 20)", J(warns("c_c_toys")) === J(["📌 Pinned chores take 15 of " + A.run("hhWhoName('kid_c')") + "’s 10 minutes on a school day — some of them will wait."]), warns("c_c_toys"));
  ok("…the same warning on each of Kid C's 📌 chores, none on another kid's chore", J(warns("c_c_beds")) === J(warns("c_c_toys")) && warns("c_a_dishes").length === 0 && warns("c_b_bath").length === 0);
  A.run("householdData.people=householdData.people||{}; householdData.people.kid_c={school:15,weekend:20}");
  ok("limit exactly 15: no warning (only MORE than the limit)", warns("c_c_toys").length === 0, warns("c_c_toys"));
  A.run("householdData.people.kid_c={school:15,weekend:12}");
  ok("weekend limit 12: the weekend warning alone — \"… 15 of Kid C’s 12 minutes on a weekend day …\"", J(warns("c_c_toys")) === J(["📌 Pinned chores take 15 of " + A.run("hhWhoName('kid_c')") + "’s 12 minutes on a weekend day — some of them will wait."]), warns("c_c_toys"));
  A.run("householdData.people.kid_c={school:10,weekend:10}");
  ok("both too small: two lines, school day then weekend", warns("c_c_toys").length === 2 && /school day/.test(warns("c_c_toys")[0]) && /weekend day/.test(warns("c_c_toys")[1]), warns("c_c_toys"));
  A.run("cdrSet('c_a_vac','keep',true); cdrSet('c_a_win','keep',true); cdrSet('c_a_dishes','keep',true)"); await w.flush();
  ok("a set-day 📌 counts only on its days — Kid A (limit 30): Dishes 10 daily + Vacuum 15 Mon/Thu + Windows 15 Wed = 25 on the fullest day: no warning (40 if every 📌 counted every day)", warns("c_a_vac").length === 0 && warns("c_a_win").length === 0, warns("c_a_vac"));
  A.run("cdrSet('c_a_morn','keep',true)"); await w.flush();
  ok("…+ Make your bed 3 daily = 28: still none; + the porch pickup 5 daily (a 🔁 row) = 33 on Mon/Wed/Thu: the school-day warning, 33 of 30", warns("c_a_vac").length === 0 && (A.run("cdrSet('p_a_pick','keep',true)"), true) && J(warns("c_a_vac")) === J(["📌 Pinned chores take 33 of " + A.run("hhWhoName('kid_a')") + "’s 30 minutes on a school day — some of them will wait."]), warns("c_a_vac"));
  A.run("cdrSet('c_a_vac','keep',false); cdrSet('c_a_win','keep',false); cdrSet('c_a_dishes','keep',false); cdrSet('c_a_morn','keep',false); cdrSet('p_a_pick','keep',false)"); await w.flush();
  A.run("cdrSet('c_c_beds','keep',false)"); await w.flush();
  ok("unpinned again: the field is gone and the warning with it", w.get("household/jobs/c_c_beds/keep") == null && warns("c_c_toys").length === 0);
  const R = A.run("hcRulesHTML('kitchen',['c_c_toys','c_a_vac','h_a_teeth'])");
  ok("⚙ Rules: the daily's 📌 pill (lit) and its tap is the card's tap; the footnote says what 📌 means", /title="High priority: first on its days, kept until done" class="ce-chip sel"[^>]*onclick="cdrSet\('c_c_toys','keep',false\)"|onclick="cdrSet\('c_c_toys','keep',false\)"[^>]*>📌/.test(R.replace(/title="([^"]*)" class="ce-chip sel" onclick/g, 'title="$1" class="ce-chip sel" onclick')) && txt(R).indexOf("📌 = high priority: first on its days, inside the minutes limit, and kept until done.") > 0 && R.indexOf("cdrSet('h_a_teeth','keep'") < 0, R.match(/<button[^>]*c_c_toys','keep'[^>]*>[^<]*/));
  const k = B.run("cdrSet('c_a_dishes','keep',true)"); await w.flush();   // (Mom cleared it above)
  ok("not Mom (a kid's device): refused, nothing written", k === false && w.get("household/jobs/c_a_dishes/keep") == null);
  A.run("_dryRun=function(){ return true; }"); const m1 = w.mark(); A.run("cdrSet('c_a_dishes','keep',true)"); await w.flush();
  ok("dry run: the card changes on screen, the database gets nothing", A.run("hhJobs().c_a_dishes.keep") === true && writesOf(w, m1).filter(x => /household/.test(x[1])).length === 0); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
