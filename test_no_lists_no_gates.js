/*
 * NOLISTS — a kid with no Morning list has no check-off gates (her decision 2026-11-29: "if there's no morning chores,
 * then there's really none of the rules are activated for all of these assignments and checkoffs. But then the rules
 * need to stay in place for when the checklists are added").
 *
 * Runs the real gate code out of index.html (the Morning lock, the start bell, the check-off hold, the head of tapTask,
 * the whole MINMINUTES block, the Kids' Corner school page) twice: once from this tree and once from "this tree minus
 * the feature" (the NOLISTS block removed and its call sites put back), and checks
 *   · the helper: no steps / steps none due today / steps due / routine data not loaded yet / a kid whose only Morning row
 *     that day comes from the house plan or from the laundry line (the real hdRtSteps / _llRtStepsRaw)
 *   · each of the three rules for a kid with no list, in the kid's own filter, "all" and "mom", and a mixed family
 *   · a kid WITH a list gets results identical to the baseline (return values, toasts, rendered lock / look-ahead bytes)
 *   · explicit minMin keeps its timer; amBlocks still holds the gate; the order guard is untouched
 *   · ticking the empty Morning box writes exactly what the baseline writes
 *   · the live add-first-step / remove-last-step transition through the real config/routines listener, no reload
 *   · the built-in default family: every built-in kid has a list, so every rule is on
 *
 *   run: node test_no_lists_no_gates.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 400) + ")" : "")); } };

// ── this tree minus the feature ──
function once(s, a, b) { const n = s.split(a).length - 1; if (n !== 1) throw new Error("baseline: expected one match (" + n + "): " + a.slice(0, 80)); return s.replace(a, () => b); }
function toBase(s) {
  const i = s.indexOf("// NOLISTS_START"), j = s.indexOf("// NOLISTS_END\n");
  if (i < 0 || j < 0) throw new Error("NOLISTS markers not found");
  s = s.slice(0, i) + s.slice(j + "// NOLISTS_END\n".length);
  const MC = '  const _mc=(typeof nlMorn==="function")?nlMorn:morningComplete;   // NOLISTS\n';
  s = once(s, "function gateClockHeld(viewDay,kf){\n", "function gateClockHeld(viewDay){\n");
  s = once(s, '  if(kf!==undefined&&typeof nlBell==="function"&&!nlBell(kf,viewDay)) return false;   // NOLISTS: no Morning list, no bell\n', "");
  s = once(s, "  if(gateClockHeld(viewDay,kidFilter)) return false;\n" + MC, "  if(gateClockHeld(viewDay)) return false;\n");
  s = once(s, "SL_KIDS.every(k => _mc(k, viewDay))", "SL_KIDS.every(k => morningComplete(k, viewDay))");
  s = once(s, "  return _mc(kidFilter, viewDay);", "  return morningComplete(kidFilter, viewDay);");
  s = once(s, "  if(!gateClockHeld(viewDay,kidFilter)) return false;\n" + MC, "  if(!gateClockHeld(viewDay)) return false;\n");
  s = once(s, "SL_KIDS.every(k=>_mc(k,viewDay)) : _mc(kidFilter,viewDay)", "SL_KIDS.every(k=>morningComplete(k,viewDay)) : morningComplete(kidFilter,viewDay)");
  s = once(s, "function checkoffHeld(kid){ return !momHere() && gateClockHeld(_todayDay,kid); }   // NOLISTS: kid = the card's (absent = as before)", "function checkoffHeld(){ return !momHere() && gateClockHeld(_todayDay); }");
  s = once(s, "  if(checkoffHeld(t.who)){ _checkoffHeldToast(); return; }", "  if(checkoffHeld()){ _checkoffHeldToast(); return; }");
  s = once(s, "  if(checkoffHeld((weekData.tasks.find(x=>x.id===pendingId)||{}).who)){ closeDlg();", "  if(checkoffHeld()){ closeDlg();");
  s = once(s, "function mmTargetOf(s,key,kid){", "function mmTargetOf(s,key){");
  s = once(s, '  if(!mmIsPractice(s,key)||(kid&&typeof nlHas==="function"&&!nlHas(kid))) return 0;   // NOLISTS: no derived minimum without a Morning list', "  if(!mmIsPractice(s,key)) return 0;");
  s = once(s, "mmTargetOf(mmSubjOf(t),t.subjectKey,t.who); }", "mmTargetOf(mmSubjOf(t),t.subjectKey); }");
  // 🌅 NFMORN (2026-11-30, new-family slice 6a) builds on NOLISTS: its two alarm lines ask nlMorn — put back to the old call here
  s = s.replace(/!\(\(typeof nlMorn==="function"\)\?nlMorn:morningComplete\)\(k,today\);( \}catch\(e\)\{ return false; \} \}\):\[\];)   \/\/ NFMORN:[^\n]*/, "!morningComplete(k,today);$1");
  s = s.replace(/SL_KIDS\.some\(k2=>!\(\(typeof nlMorn==="function"\)\?nlMorn:morningComplete\)\(k2,day\)\);   \/\/ NFMORN:[^\n]*/, "SL_KIDS.some(k2=>!morningComplete(k2,day));");
  if (/nlHas|nlBell|nlMorn|NOLISTS/.test(s)) throw new Error("baseline still mentions NOLISTS");
  return s;
}
const BASE = toBase(SRC);

// ── slicing ──
function fnIn(s, name) { const i = s.indexOf("function " + name + "("); if (i < 0) throw new Error("missing " + name); let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}" && --d === 0) return s.slice(i, k + 1); } }
function constIn(s, name) { const i = s.indexOf("const " + name + " "); if (i < 0) throw new Error("missing " + name); let d = 0; for (let k = s.indexOf("=", i) + 1; k < s.length; k++) { const c = s[k]; if (c === "{" || c === "[") d++; else if (c === "}" || c === "]") d--; else if (c === ";" && d === 0) return s.slice(i, k + 1); } }
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error("missing " + a); return s.slice(i, j); };
function tapHead(s) {   // tapTask up to the first gate past the time gates: the real check-off hold + test card + timed card
  const f = fnIn(s, "tapTask"), e = f.indexOf("  // \u{1F468}‍\u{1F469}‍\u{1F467} Family time");
  if (e < 0) throw new Error("tapTask head marker missing");
  return f.slice(0, e) + '  return "passed";\n}';
}
function dlgHead(s) {   // the dialog's ✓ — its check-off hold line
  const i = s.indexOf('document.getElementById("dlg-ok").onclick=()=>{'), j = s.indexOf("\n  const id=pendingId;", i);
  return "function dlgOk(){" + s.slice(s.indexOf("\n", i), j) + '\n  return "passed";\n}';
}
const LISTENER = s => { const i = s.indexOf('    db.ref("config/routines").on("value"'); return s.slice(i, s.indexOf("\n", i)); };
const FNS = ["_mrLegacySteps", "morningStepsFor", "rtStepsFor", "morningDueIdx", "mStepDoneOn", "morningComplete", "isPreK", "getTodayDayName",
  "gateStartMin", "gateClockHeld", "llRtSteps", "_llRtStepsRaw", "hdRtSteps", "hdSbHid", "hdSbSig", "hdSlotOf", "isScheduleUnlocked", "gateLookAhead", "checkoffHeld", "_checkoffHeldToast", "toMin", "fromMin", "toggleSlot", "kcSchoolHTML", "kcLockHTML"];   // KCMIRROR (2026-12-01): Kids' Corner's lock card is its own function now

// ── a fake family on Monday Nov 30 2026 ──
const AT = (h, m) => new Date(2026, 10, 30, h, m || 0, 0).getTime();
function world(s, o) {
  o = o || {};
  const roster = o.roster || ["kida", "kidb"];
  const ISO = { monday: "2026-11-30", tuesday: "2026-12-01" };
  const JOBS = { J1: { slot: (o.plan && o.plan.slot) || "morning", label: "Plan job" } }, PLANREC = { plan: { J1: { who: o.plan && o.plan.kid, order: 0 } } };
  const ctx = { console, Math, JSON, Object, Array, String, Number, parseInt, isNaN, RegExp, Promise };
  let NOW = o.now || AT(9, 0);
  class FDate extends Date { constructor(...x) { if (!x.length) super(NOW); else super(...x); } static now() { return NOW; } }
  ctx.Date = FDate; ctx.__setNow = v => { NOW = v; };
  const toasts = [], writes = [], listeners = {};
  Object.assign(ctx, {
    toasts, writes,
    ROSTER: roster, SL_KIDS: roster.slice(), SCHOOL_KIDS: o.school || roster.slice(), HA_IS_HOWE: !!o.howe,
    hhLive: o.loaded === false ? { routines: null, morningRoutine: null, momChores: null, dadChores: null } : { routines: o.routines || {}, morningRoutine: {}, momChores: {}, dadChores: {} },
    routineCfg2: o.routines || {}, morningRoutineCfg: {}, RT_DEFAULT: {}, rtApplyRot: (slot, kid, steps) => steps,
    slState: o.slState || {}, activeWk: () => "wk1", day: "monday", _todayDay: "monday", tab: "kids",
    stepWindowOk: () => true, cadDueOn: c => c !== "none" && c !== "asneeded", rtWaved: () => false,
    amBlocks: (k) => !!(o.am && o.am[k]),
    rulesData: { schoolDay: { defaultStart: "10:00 AM" }, minMinutes: o.mmRules || {} },
    momModeActive: false, momPinUnlocked: false, momHere: () => !!o.mom, momHereCards: () => !!o.mom, dadTapCtx: null,
    weekData: { tasks: o.tasks || [] }, gwShowToast: m => toasts.push(m), pendingId: null, closeDlg: () => {},
    gwGetSubjects: kid => (o.subjects || {})[kid] || {}, checked: {}, claimed: {}, dayStarts: {}, effectiveDay: () => "monday",
    esc: x => String(x == null ? "" : x), cap: x => String(x).toUpperCase(), KID_NAME: {}, cw: x => x, HA_LS: { getItem: () => null, setItem: () => {} },
    routineEditable: () => true, _rtBlockedToast: () => toasts.push("[blocked]"), slKey: (w, sl) => "wk1_monday_" + w + "_" + sl,
    getSlot: (w, sl) => ctx.slState["wk1_monday_" + w + "_" + sl] || { done: false, ts: "" }, nowTs: () => "9:05 AM",
    slBefore: () => JSON.stringify(ctx.slState), slSaveChanged: (wk, b) => writes.push({ wk, before: b, after: JSON.stringify(ctx.slState) }),
    renderSkylight: () => {}, renderSchedule: () => {}, document: { getElementById: () => null },
    _kcTodayCards: k => (o.tasks || []).filter(t => t.who === k), mlBannerHTML: () => "", hrKidButtonHTML: () => "", bbBlock: () => "", bbActive: () => null, bbMomDraft: null,
    _haLunchMin: () => 780, lunchBlock: () => "", taskCard: t => "[card " + t.id + "]",
    hhTakeoverOn: () => !!o.plan, hhEngineMode: () => o.plan ? "on" : "off", _hdHeard: o.hdHeard !== false, SL_SLOTS: ["morning", "afternoon", "chores", "evening"],
    // 🧺 the laundry line's stubs under the real _llRtStepsRaw: o.laundry = {kid, iso, when}
    llDrivesKid: k => !!(o.laundry && o.laundry.kid === k), llOldLaundryRow: () => false, calDateForWeekDay: dn => ISO[dn] || null, llKidIso: dn => ISO[dn] || null, llAll: () => ({ L1: { emoji: "\u{1F9FA}" } }),
    llKidDayLoads: (k, iso) => (o.laundry && o.laundry.kid === k && o.laundry.iso === iso) ? ["L1"] : [], llWhen: () => (o.laundry && o.laundry.when) || "morning",
    llLabelFull: () => "Load", llKidPts: () => 0, llKidFoldLoads: () => [], llFoldRow: () => null,
    // 🚪 the house plan's stubs under the real hdRtSteps: o.plan = {kid, iso, slot}
    hdOn: () => !!o.plan, hdIsoOf: dn => ISO[dn] || null, _hdM: {}, _hdIdx: {}, hdManaged: () => false, hhJobs: () => JOBS,
    hdLive: iso => (o.plan && o.plan.iso === iso) ? PLANREC : null, hdStep: (id, p, iso) => ({ label: "Plan job", cad: "daily", house: id, hdIso: iso }),
    db: { ref: p => ({ on: (ev, cb) => { listeners[p] = cb; }, set: v => writes.push({ set: p, v }), remove: () => writes.push({ remove: p }) }) },
    __listeners: listeners,
  });
  vm.createContext(ctx);
  let code = "";
  if (s.indexOf("// NOLISTS_START") >= 0) code += cut(s, "// NOLISTS_START", "// NOLISTS_END") + "\n";
  code += constIn(s, "MORNING_STEPS_DEFAULT") + "\n";
  FNS.forEach(n => { code += fnIn(s, n) + "\n"; });
  code += cut(s, "// MINMINUTES_START", "// MINMINUTES_END") + "\n";
  code += tapHead(s) + "\n" + dlgHead(s) + "\n";
  code += "function __attach(){\n" + LISTENER(s) + "\n}\n";
  vm.runInContext(code, ctx);
  ctx.mmAlertSend = (kind, t, text) => { ctx.writes.push({ alert: kind, id: t.id, text }); };
  return ctx;
}
const STEP = { label: "Step one", emoji: "☀️", pts: 0, cad: "daily" };
const tasks = [
  { id: "a1", who: "kida", day: "monday", time: "10:00 AM", subjectKey: "read", title: "Reading" },
  { id: "a2", who: "kida", day: "monday", time: "10:30 AM", subjectKey: "mathx", title: "Math" },
  { id: "b1", who: "kidb", day: "monday", time: "10:00 AM", subjectKey: "read", title: "Reading" },
];
const subj = { read: { display: "Reading · Level 1", minutes: 30 }, mathx: { display: "Math", minutes: 30 }, readSet: { display: "Reading · Level 1", minutes: 30, minMin: 20 } };
const subjects = { kida: subj, kidb: subj };
const both = (o, f) => [f(world(SRC, o)), f(world(BASE, o))];

console.log("\n1. the helper");
{
  let w = world(SRC, { routines: {} });
  ok("no steps configured anywhere → no list", w.nlHas("kida") === false);
  w = world(SRC, { routines: { morning: { kida: [Object.assign({}, STEP, { cad: "none" })] } } });
  ok("steps configured but none due today → still HAS a list", w.nlHas("kida") === true && w.morningDueIdx("kida", "monday").length === 0);
  w = world(SRC, { routines: { morning: { kida: [STEP] } } });
  ok("a step due today → has a list", w.nlHas("kida") === true);
  ok("…and only for that kid (the sibling has none)", w.nlHas("kidb") === false);
  w = world(SRC, { routines: {}, loaded: false });
  ok("routine listeners not answered yet (hhLive null) → treated as HAVING a list", w.nlHas("kida") === true && w.nlHas("kidb") === true);
  w.hhLive.routines = {};
  ok("one listener in, the other still out → still HAS a list", w.nlHas("kida") === true);
  w.hhLive.morningRoutine = {};
  ok("both listeners in, nothing configured → no list", w.nlHas("kida") === false);
  ok("an id that is not a roster kid falls back to 'any roster kid has a list' for the bell", w.nlBell("family") === false && world(SRC, { routines: { morning: { kida: [STEP] } } }).nlBell("family") === true);
}

console.log("\n1b. a Morning row that comes only from the house plan or the laundry line counts as a list on its day");
{
  const plan = { routines: {}, tasks, subjects, plan: { kid: "kida", iso: "2026-11-30" } };
  const lau = { routines: {}, tasks, subjects, laundry: { kid: "kida", iso: "2026-11-30" } };
  [["house plan", plan], ["laundry line", lau]].forEach(([nm, o0]) => {
    const w = world(SRC, Object.assign({ now: AT(11) }, o0));
    ok(nm + ": the row is really on Monday's Morning list (real " + (nm === "house plan" ? "hdRtSteps" : "_llRtStepsRaw") + ")", w.rtStepsFor("morning", "kida", false, "monday").length === 1 && w.rtStepsFor("morning", "kida", true).length === 0);
    ok(nm + ": has a list on Monday, not on Tuesday; the sibling has none", w.nlHas("kida", "monday") === true && w.nlHas("kida", "tuesday") === false && w.nlHas("kidb", "monday") === false);
    const run = x => JSON.stringify(["kida", "kidb", "all", "mom"].map(k => [x.isScheduleUnlocked(k, "monday"), x.gateLookAhead(k, "monday")]));
    ok(nm + ": row not done → that kid and all / mom locked exactly as before; the sibling open", run(w) === "[[false,false],[true,false],[false,false],[false,false]]", run(w));
    const bw = world(BASE, Object.assign({ now: AT(11) }, o0));
    ok(nm + ": …the kid's own lock matches the baseline", w.isScheduleUnlocked("kida", "monday") === bw.isScheduleUnlocked("kida", "monday"));
    ok(nm + ": the Reading card keeps its derived timer today (Monday)", w.mmTarget(tasks[0]) === 30 && w.tapTask("a1") === undefined && /Not yet/.test(w.toasts.pop() || ""));
    const e = world(SRC, Object.assign({ now: AT(9), slState: { wk1_monday_kida_mstep0: { done: true } } }, o0)), be = world(BASE, Object.assign({ now: AT(9), slState: { wk1_monday_kida_mstep0: { done: true } } }, o0));
    ok(nm + ": row done before the bell → look ahead, tap held — same as the baseline", e.gateLookAhead("kida", "monday") === true && e.tapTask("a2") === undefined && be.gateLookAhead("kida", "monday") === true && e.toasts[0] === (be.tapTask("a2"), be.toasts[0]));
    const tu = world(SRC, Object.assign({ now: AT(9) }, o0)); vm.runInContext('_todayDay="tuesday"', tu);
    ok(nm + ": on a day with no row the gates are off for that kid (Tuesday's Reading card untimed)", tu.mmTarget(tasks[0]) === 0);
  });
  ok("house plan on but houseDay not heard yet → treated as HAVING a list", world(SRC, Object.assign({ hdHeard: false }, plan)).nlHas("kida", "tuesday") === true);
  ok("an Afternoon laundry load adds no Morning row → no list", world(SRC, { routines: {}, laundry: { kid: "kida", iso: "2026-11-30", when: "afternoon" } }).nlHas("kida", "monday") === false);
  ok("a plan job in Chores adds no Morning row → no list", world(SRC, { routines: {}, plan: { kid: "kida", iso: "2026-11-30", slot: "chores" } }).nlHas("kida", "monday") === false);
}

console.log("\n2. Morning lock off for a kid with no list (after the bell, 11:00)");
{
  const o = { routines: {}, tasks, now: AT(11) };
  const [f, b] = both(o, w => ["kida", "kidb", "all", "mom"].map(k => w.isScheduleUnlocked(k, "monday")));
  ok("feature: own filter, all, mom all open", f.every(x => x === true), f);
  ok("baseline: all locked on the empty Morning box", b.every(x => x === false), b);
  const am = world(SRC, Object.assign({}, o, { am: { kida: true } }));
  ok("a lesson Mom sent to the morning (amBlocks) still holds that kid's gate", am.isScheduleUnlocked("kida", "monday") === false && am.isScheduleUnlocked("kidb", "monday") === true);
  ok("…and the all / mom filters with it", am.isScheduleUnlocked("all", "monday") === false && am.isScheduleUnlocked("mom", "monday") === false);
  ok("morningComplete itself is unchanged (the box still reads not done)", world(SRC, o).morningComplete("kida", "monday") === false);
  const mixed = { routines: { morning: { kida: [STEP] } }, tasks, now: AT(11) };
  const [mf, mb] = both(mixed, w => ["kida", "kidb", "all", "mom"].map(k => w.isScheduleUnlocked(k, "monday")));
  ok("mixed family, list kid not done: that kid locked, no-list kid open, all/mom locked by the list kid only", JSON.stringify(mf) === "[false,true,false,false]", mf);
  ok("…baseline locks everyone", JSON.stringify(mb) === "[false,false,false,false]", mb);
  const done = { routines: { morning: { kida: [STEP] } }, tasks, now: AT(11), slState: { wk1_monday_kida_mstep0: { done: true } } };
  ok("mixed family, list kid done: everything open (the no-list kid no longer holds all/mom)", ["kida", "kidb", "all", "mom"].every(k => world(SRC, done).isScheduleUnlocked(k, "monday")));
}

console.log("\n3. start bell off for a kid with no list (9:00, before the 10:00 bell)");
{
  const o = { routines: {}, tasks, now: AT(9), subjects };
  const w = world(SRC, o);
  ok("own view not locked", w.isScheduleUnlocked("kida", "monday") === true);
  ok("own view not look-ahead", w.gateLookAhead("kida", "monday") === false);
  ok("all / mom: no kid has a list → no bell", w.isScheduleUnlocked("all", "monday") && w.isScheduleUnlocked("mom", "monday") && !w.gateLookAhead("all", "monday"));
  ok("tap on that kid's lesson card is not refused (math card, no timer)", w.tapTask("a2") === "passed" && w.toasts.length === 0, w.toasts);
  w.pendingId = "a2";
  ok("the dialog's ✓ is not refused either", w.dlgOk() === "passed");
  ok("checkoffHeld() with no kid answers exactly as before (held before the bell)", w.checkoffHeld() === true && world(BASE, o).checkoffHeld() === true);
  const bw = world(BASE, o);
  ok("baseline refuses the same tap with the look-ahead toast", bw.tapTask("a2") === undefined && /check-offs open at 10:00 AM/.test(bw.toasts[0] || ""), bw.toasts);
  const mixed = world(SRC, { routines: { morning: { kida: [STEP] } }, tasks, now: AT(9), subjects, slState: { wk1_monday_kida_mstep0: { done: true } } });
  ok("mixed: list kid done before the bell → look ahead (bell rings for them)", mixed.isScheduleUnlocked("kida", "monday") === false && mixed.gateLookAhead("kida", "monday") === true);
  ok("mixed: no-list kid open before the bell", mixed.isScheduleUnlocked("kidb", "monday") === true && mixed.gateLookAhead("kidb", "monday") === false);
  ok("mixed: all / mom keep the bell (a roster kid has a list) → look ahead", !mixed.isScheduleUnlocked("all", "monday") && mixed.gateLookAhead("all", "monday") && mixed.gateLookAhead("mom", "monday"));
  ok("mixed: list kid's tap held, no-list kid's tap passes (subject timer aside)", mixed.tapTask("a2") === undefined && mixed.toasts.length === 1 && mixed.tapTask("b1") === "passed", mixed.toasts);
  ok("another day (not today) is never bell-held, same as before", world(SRC, o).gateClockHeld("tuesday", "kida") === false);
}

console.log("\n4. timed card off for a kid with no list — the DERIVED minimum only");
{
  const o = { routines: {}, tasks, now: AT(11), subjects };
  const w = world(SRC, o), bw = world(BASE, o), t = w.weekData.tasks[0];
  ok("a 'Reading' subject has no minimum", w.mmTarget(t) === 0 && bw.mmTarget(t) === 30, [w.mmTarget(t), bw.mmTarget(t)]);
  ok("no 'Not yet' wait", w.tapTask("a1") === "passed" && w.toasts.length === 0, w.toasts);
  ok("baseline: '⏱ Not yet — 28 min to go'", bw.tapTask("a1") === undefined && /Not yet/.test(bw.toasts[0] || ""), bw.toasts);
  ok("no ▶ Start / countdown row on the card", w.mmCardRow(t, false, false, false) === "" && bw.mmCardRow(t, false, false, false) !== "");
  ok("no countdown text", w.mmCountdownText(t) === "");
  w.checked.a1 = "11:00 AM"; w.mmOnDone("a1", "11:00 AM");
  bw.checked.a1 = "11:00 AM"; bw.mmOnDone("a1", "11:00 AM");
  ok("no 'didn't start the timer' / early line to Mom", !w.writes.some(x => x.alert) && bw.writes.some(x => x.alert === "nostart"), bw.writes);
  w.started = { a1: AT(9) }; bw.started = { a1: AT(9) }; w.checked = {}; bw.checked = {};
  vm.runInContext("started={a1:" + AT(9) + "}; checked={};", w); vm.runInContext("started={a1:" + AT(9) + "}; checked={};", bw);
  w.writes.length = 0; bw.writes.length = 0; w.mmTick(AT(11)); bw.mmTick(AT(11));
  ok("no overrun line to Mom", !w.writes.some(x => x.alert === "over") && bw.writes.some(x => x.alert === "over"), [w.writes, bw.writes]);
  const set = Object.assign({}, t, { id: "a3", subjectKey: "readSet" });
  ok("Mom's explicit minMin keeps its timer for that kid", w.mmTarget(set) === 20);
  ok("a _c twin and a Family Time card: unchanged (0 / own rule)", w.mmTarget(Object.assign({}, t, { id: "a1_c" })) === 0 && w.mmTarget({ id: "f1", famBlock: true }) === bw.mmTarget({ id: "f1", famBlock: true }));
  const listed = world(SRC, { routines: { morning: { kida: [STEP] } }, tasks, now: AT(11), subjects });
  ok("a kid WITH a list keeps the derived 30-minute Reading timer", listed.mmTarget(t) === 30);
  ok("the Edit Subject sheet's mmTargetOf(s,key) call (no kid) answers as before", w.mmTargetOf(subj.read, "read") === 30);
}

console.log("\n5. a kid WITH a list behaves exactly like the baseline");
{
  const kids = ["kida", "kidb", "all", "mom"];
  const routines = { morning: { kida: [STEP, Object.assign({}, STEP, { label: "Step two" })], kidb: [STEP] } };
  const states = [{}, { wk1_monday_kida_mstep0: { done: true } }, { wk1_monday_kida_mstep0: { done: true }, wk1_monday_kida_mstep1: { done: true }, wk1_monday_kidb_mstep0: { done: true } }];
  const times = [AT(9), AT(11)];
  let same = true, diff = null, n = 0;
  states.forEach(st => times.forEach(now => [false, true].forEach(am => [false, true].forEach(mom => {
    const o = { routines, tasks, now, subjects, slState: JSON.parse(JSON.stringify(st)), am: am ? { kidb: true } : null, mom };
    const run = w => {
      const r = {};
      kids.forEach(k => { r["u" + k] = w.isScheduleUnlocked(k, "monday"); r["l" + k] = w.gateLookAhead(k, "monday"); r["mc" + k] = k.length === 4 ? w.morningComplete(k, "monday") : null; });
      r.held = w.checkoffHeld(); r.heldA = w.checkoffHeld("kida");
      r.taps = tasks.map(t => w.tapTask(t.id)); w.pendingId = "a2"; r.dlg = w.dlgOk();
      r.targets = tasks.map(t => w.mmTarget(t)); r.rows = tasks.map(t => w.mmCardRow(t, false, false, false));
      r.kc = ["kida", "kidb"].map(k => w.kcSchoolHTML(k));
      r.toasts = w.toasts.slice();
      return JSON.stringify(r);
    };
    const [f, b] = both(o, run); n++;
    if (f !== b) { same = false; diff = diff || { o: { st, now, am, mom }, f: f.slice(0, 300), b: b.slice(0, 300) }; }
  }))));
  ok("lock, look-ahead, check-off hold, taps, toasts, timers, card rows and the Kids' Corner lock / look-ahead HTML identical (" + n + " scenarios)", same, diff);
  const w = world(SRC, { routines, tasks, now: AT(9), slState: states[1] });
  const h = w.kcSchoolHTML("kida");
  ok("…and the comparison really covers a drawn lock block", /Finish your Morning list/.test(h));
  const w2 = world(SRC, { routines, tasks, now: AT(9), slState: states[2] });
  ok("…and a drawn look-ahead block", /Look ahead/.test(w2.kcSchoolHTML("kida")));
}

console.log("\n6. the empty Morning box: ticking it writes exactly what it wrote before");
{
  const o = { routines: {}, tasks, now: AT(9) };
  const [f, b] = both(o, w => { w.toggleSlot("kida", "morning"); w.toggleSlot("kida", "morning"); w.toggleSlot("kidb", "morning"); return JSON.stringify({ s: w.slState, writes: w.writes, toasts: w.toasts }); });
  ok("same slot record, same targeted save, no points, no toast", f === b, [f, b]);
  const w = world(SRC, o); w.toggleSlot("kida", "morning");
  ok("…and ticking it neither opens nor closes anything (already open, still open)", w.isScheduleUnlocked("kida", "monday") === true);
  w.toggleSlot("kida", "morning");
  ok("…un-ticking it does not lock it either", w.isScheduleUnlocked("kida", "monday") === true);
}

console.log("\n7. the order guard (Lessons check off in order) is untouched");
{
  ["finalizeDone", "lidOrderBlock"].forEach(n => {
    let f = null, b = null; try { f = fnIn(SRC, n); b = fnIn(BASE, n); } catch (e) {}
    ok(n + " is byte-identical to the baseline", f !== null && f === b);
  });
  const w = world(SRC, { routines: {}, tasks, now: AT(11) });
  Object.assign(w, { currData: { subjects: { kida: { mathx: { lessonSeq: ["Lesson 1", "Lesson 2"] } } } }, lidStamped: () => true, lidForTask: () => "L2", lidsFor: () => ["L1", "L2"], lidDoneSet: () => new Set() });
  vm.runInContext(fnIn(SRC, "lidOrderBlock"), w);
  ok("a no-list kid's out-of-order check is still refused (Lesson 2 before Lesson 1)", w.nlHas("kida") === false && w.lidOrderBlock(tasks[1]) === "Lesson 1");
  ok("tapTask beyond the time gates is byte-identical (the order guard and everything after)", fnIn(SRC, "tapTask").split("checkoffHeld(t.who)").join("checkoffHeld()") === fnIn(BASE, "tapTask"));
}

console.log("\n8. live transition through the real config/routines listener — no reload");
{
  const w = world(SRC, { routines: {}, tasks, now: AT(9), subjects });
  w.__attach(); const on = w.__listeners["config/routines"];
  ok("listener attached", typeof on === "function");
  ok("start: no list → open before the bell, no timer", w.isScheduleUnlocked("kida", "monday") && w.mmTarget(w.weekData.tasks[0]) === 0);
  on({ val: () => ({ morning: { kida: [STEP] } }) });
  ok("first Morning step arrives → kid locked again", w.isScheduleUnlocked("kida", "monday") === false);
  vm.runInContext("slState.wk1_monday_kida_mstep0={done:true}", w);
  ok("…step done before the bell → look ahead, tap held with the toast, Reading timer back", w.gateLookAhead("kida", "monday") === true && w.tapTask("a2") === undefined && /check-offs open/.test(w.toasts.pop() || "") && w.mmTarget(w.weekData.tasks[0]) === 30);
  ok("…the sibling with no list is still open", w.isScheduleUnlocked("kidb", "monday") === true);
  on({ val: () => ({ morning: { kida: [] } }) });
  ok("last Morning step removed → open again, no timer", w.isScheduleUnlocked("kida", "monday") === true && w.gateLookAhead("kida", "monday") === false && w.mmTarget(w.weekData.tasks[0]) === 0);
  on({ val: () => null });
  ok("config/routines emptied entirely → still open", w.isScheduleUnlocked("kida", "monday") === true);
}

console.log("\n9. the built-in default family: every built-in kid has a list, every rule on");
{
  const m = /const MORNING_STEPS_DEFAULT = [^\n]*\{\n([\s\S]*?)\n\};/.exec(SRC);
  const ids = m ? m[1].split("\n").map(l => (/^\s*([a-z]+):\[/.exec(l) || [])[1]).filter(Boolean) : [];
  ok("found the built-in kids' default Morning steps", ids.length === 4, ids);
  const o = { roster: ids, school: ids.slice(0, 3), howe: true, routines: {}, tasks: ids.map((k, i) => ({ id: "t" + i, who: k, day: "monday", time: "10:00 AM", subjectKey: "read", title: "Reading" })), now: AT(9), subjects: Object.fromEntries(ids.map(k => [k, subj])) };
  const w = world(SRC, o), bw = world(BASE, o);
  ok("each built-in kid has a list", ids.every(k => w.nlHas(k)));
  ok("the bell rings for each one and for all / mom", ids.concat(["all", "mom"]).every(k => w.nlBell(k)));
  ok("the Morning lock holds each school-age kid and all / mom before their steps are ticked", ids.slice(0, 3).concat(["all", "mom"]).every(k => w.isScheduleUnlocked(k, "monday") === false));
  ok("a Reading subject keeps its derived timer for each", w.weekData.tasks.every(t => w.mmTarget(t) === 30));
  const run = x => JSON.stringify([ids.concat(["all", "mom"]).map(k => [x.isScheduleUnlocked(k, "monday"), x.gateLookAhead(k, "monday")]), x.weekData.tasks.map(t => [x.tapTask(t.id), x.mmTarget(t)]), x.toasts]);
  ok("identical to the baseline", run(w) === run(bw));
  const w2 = world(SRC, Object.assign({}, o, { loaded: false })), bw2 = world(BASE, Object.assign({}, o, { loaded: false }));
  ok("…also before the routine data has loaded", run(w2) === run(bw2));
}

console.log("\n10. guards in the source");
{
  const blk = cut(SRC, "// NOLISTS_START", "// NOLISTS_END");
  ok("one marked block; no Firebase write, no new path, no new setting inside it", !/\.ref\(|\.set\(|\.update\(|\.remove\(|config\//.test(blk.replace(/^\/\/.*$/gm, "")));
  ok("the gates only reach the decision through the block's helpers", (SRC.match(/rtStepsFor\("morning",kid,true\)/g) || []).length === 1);
  ok("no new user-visible message (no new toast text)", (SRC.match(/gwShowToast\(/g) || []).length === (BASE.match(/gwShowToast\(/g) || []).length);
  ok("morningComplete is byte-identical to the baseline", fnIn(SRC, "morningComplete") === fnIn(BASE, "morningComplete"));
  ok("isPreK kids still never locked (first line unchanged)", /if\(isPreK\(kidFilter\)\) return true;/.test(fnIn(SRC, "isScheduleUnlocked")));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
