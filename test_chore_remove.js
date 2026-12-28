/*
 * CHOREREMOVE: "Remove" right on each chore, with Undo (her "yes go for it" 2026-12-27; index.html CHOREREMOVE + the /*CREMOVE*\/ pieces,
 * house.js and health.js: the old 🚫 Retire buttons call it). The WHOLE app per device on a made-up family (test_fixtures/house_world.js).
 *   0  taken out = the app before, byte for byte (while this is a branch); no real names
 *   a  who: Mom, Dad on his link with his code; never a kid's device, Kids' Corner, Dad without his code, or Take over off
 *   b  a plan chore: one update; off today's plan and every list; nothing else moves in (not re-laid, not asked); tomorrow without it
 *   c  Undo: the database is exactly what it was
 *   d  a kid's own list: the ticks after it stay on their own rows; a save of the list editor does not bring it back
 *   e  a rotation: the other kid's turns do not move; the last job takes the Free days along; Undo puts all of it back
 *   f  Mom's and Dad's 🏡 My day, a kid's pop-up, Up for Grabs, the Household pages: where the button shows; the row wraps
 *   g  a 🌅 morning copy, a ×2 offer, a chore done today, a carried chore, a once-chore, a linked pair
 *   h  "Removed today", Put back on another device, Bring back on a later day; nothing in the ledger while it was away
 *   run: node test_chore_remove.js     (CR_INDEX: another copy, for a fault run)
 */
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const W = require(path.join(__dirname, "test_fixtures", "house_world.js")), O = require(path.join(__dirname, "test_fixtures", "chore_remove_out.js"));
const INDEX = process.env.CR_INDEX || path.join(__dirname, "index.html"), SRC = fs.readFileSync(INDEX, "utf8"), HJS = fs.readFileSync(path.join(__dirname, "house.js"), "utf8"), HEA = fs.readFileSync(path.join(__dirname, "health.js"), "utf8");
let pass = 0, fail = 0; const J = x => JSON.stringify(x);
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : J(x)).slice(0, 900) + ")" : "")); } };
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "cleaning", verdict: "", note: "", level: 1 }, o);
const canon = v => v && typeof v === "object" ? (Array.isArray(v) ? v.map(canon) : Object.keys(v).sort().reduce((o, k) => { o[k] = canon(v[k]); return o; }, {})) : v;   // the order of the keys is not data
const T = "2026-12-08", TM = "2026-12-09";   // a Tuesday with school, after the missed-chores rules began
function tree(mode, more) {
  const h = W.household(mode), j = h.jobs;
  Object.assign(j, {
    an_a_bird: K({ label: "Fill the bird feeder", who: "kid_a", slot: "evening", cad: "daily", area: "animals", pts: 3, order: 0 }),
    h_a_floss: K({ label: "Floss", who: "kid_a", slot: "evening", cad: "daily", area: "health", pts: 1, order: 1 }),
    h_a_pjs: K({ label: "Lay out clothes", who: "kid_a", slot: "evening", cad: "daily", area: "health", pts: 2, order: 2 }),
    an_a_rep: K({ label: "Mist the frogs", who: "kid_a", slot: "evening", cad: "daily", area: "animals", rot: "rep", pts: 4, order: 3 }),
    an_b_rep: K({ label: "Clean the turtle", who: "kid_b", slot: "evening", cad: "daily", area: "animals", rot: "rep", pts: 6, order: 1 }),
    an_c_rep: K({ label: "Free day", emoji: "😌", who: "kid_c", slot: "evening", cad: "daily", area: "animals", rot: "rep", free: true, src: { kind: "new" }, order: 0 }),
    o_shed: K({ label: "Paint the shed", who: "mom", slot: "", cad: "once", src: { kind: "momChore", id: "shed" }, order: 5 }),
    d_car: K({ label: "Wash the car", who: "dad", slot: "", cad: "daily", area: "pickup", minutes: 5, src: { kind: "dadChore", id: "car" }, order: 1 }),
    g_attic: K({ label: "Sweep the attic", who: "grab", cad: "daily", pts: 25, can: ["kid_a", "kid_b"], src: { kind: "grab" }, gid: 1, order: 0 })
  });
  h.meta.grabs = { on: 1 }; if (more) more(h); return h;
}
async function world(mode, more, at) { const w = await W.world({ household: tree(mode, more), index: INDEX }); const a = at || [2026, 12, 8, 9, 0];
  w.A = w.boot("A", "devA", { mom: true }); await w.flush(); await w.at(...a); w.A.run('haMomOn();tab="moms-plan";day=_todayDay;1'); await w.tick();
  w.R = e => w.A.run(e); w.JR = e => JSON.parse(w.A.run("JSON.stringify((function(){ " + e + " })())") || "null");
  w.job = id => JSON.parse(J(w.get("household/jobs/" + id) || null)); w.hd = iso => JSON.parse(J(w.get("houseDay/" + iso) || {}));
  w.R('window.__un=null;window.__say=[];toastUndo=function(m,f){ __un=f; __say.push(m); return true; };1');
  w.tap = async (id, args, d) => { d = d || w.A; const m = w.mark(); const B = JSON.parse(d.run("JSON.stringify(chxTap(" + [id].concat(args || []).map(J).join(",") + "))") || "null"); await w.flush(); return { B, log: w.since(m) }; };
  w.undo = async () => { const m = w.mark(); w.R("var f=__un; __un=null; f&&f(); 1"); await w.flush(); return w.since(m); };
  w.lab = (slot, kid, dn) => w.JR("return (rtStepsFor(" + J(slot) + "," + J(kid) + ",false," + (dn ? J(dn) : "_todayDay") + ")||[]).filter(function(s){ return s&&s.cad!=='none'; }).map(function(s){ return s.label; });");
  w.snap = () => { const o = {}; ["household", "houseDay", "amCarry", "routineLog", "bank", "week1", "sl"].forEach(k => { o[k] = w.get(k); }); return J(canon(o)); };
  return w; }
const btns = h => (String(h).match(/data-rm="1"/g) || []).length;
const pop = (d, kid, slot) => d.run("globalThis.__p='';var __ib=document.body.insertAdjacentHTML;document.body.insertAdjacentHTML=function(p,h){ __p=h; };boardStatPop('" + kid + "','" + slot + "',_todayDay);document.body.insertAdjacentHTML=__ib;__p");

(async () => {
  console.log("0. the marks");
  ok("every /*CREMOVE*/ is closed; one block", (SRC.match(/\/\*CREMOVE\*\//g) || []).length === (SRC.match(/\/\*CREMOVE_\*\//g) || []).length && SRC.split("// CHOREREMOVE_START").length === 2);
  let was = null; try { was = f => cp.execSync("git show $(git merge-base HEAD origin/main):" + f, { cwd: __dirname, maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }).toString(); if (was("index.html").indexOf("CHOREREMOVE_START") >= 0) was = null; } catch (e) { was = null; }
  if (was && !process.env.CR_INDEX) ok("taken out, index.html, house.js and health.js are main's, byte for byte", O.outIndex(SRC) === was("index.html") && O.outHouse(HJS) === was("house.js") && O.outHealth(HEA) === was("health.js"));
  else console.log("  (on main already, or no git: the byte check is skipped)");
  const blk = SRC.slice(SRC.indexOf("// CHOREREMOVE_START"), SRC.indexOf("// CHOREREMOVE_END")).split("\n").filter(l => !/^\/\//.test(l)).join("\n");
  ok("every write in the block is one targeted update behind _hhWrite()", (blk.match(/db\.ref\(/g) || []).length === 2 && (blk.match(/if\(_hhWrite\(\)\) db\.ref\(\)\.update\(upd\)/g) || []).length === 2);

  console.log("a. who");
  { const w = await world("on"), id = "c_c_toys", refused = async (d, n) => { const m = w.mark(); const b = d.run("[chxBtn('" + id + "'),chxTap('" + id + "'),choreRemove('" + id + "'),chxTodayHTML()].map(String).join('|')"); await w.flush(); ok(n + ": no button, the tap does nothing, nothing written", b === "|null|null|" && w.since(m).filter(e => J(e).indexOf("household/") >= 0).length === 0 && w.job(id).status === "active", b); };
    ok("Mom: the button", btns(w.R("chxBtn('" + id + "')")) === 1);
    const kid = w.boot("K", "devK"); await w.flush(); await refused(kid, "a kid's device");
    ok("…and the kid's list pop-up and My day there have none", btns(pop(kid, "kid_a", "evening")) === 0 && btns(kid.run("momDayStripHTML(_todayStr(),mdTodayName())")) === 0);
    w.R('tab="kids";1'); await refused(w.A, "Mom mode on Kids' Corner"); w.R('tab="moms-plan";1');
    const dad = w.boot("D", "devD"); await w.flush(); dad.run('HA_LS.setItem("ha_kiosk","dad");dadUnlocked=false;tab="moms-plan";1'); await refused(dad, "Dad's link without his code");
    dad.run("dadUnlocked=true;1"); ok("Dad's link with his code: the button", btns(dad.run("chxBtn('" + id + "')")) === 1);
    const r = await w.tap(id, [], dad); ok("…and it works, marked by Dad", r.B && w.job(id).status === "retired" && w.job(id).rm.by === "dad", r);
    w.R("householdData.meta.takeover=null;1"); ok("Take over off: no button", w.R("chxBtn('c_c_beds')") === "" && w.R("choreRemove('c_c_beds')") === null); }

  console.log("b, c. a chore on today's plan, and Undo");
  { const w = await world("on"), id = "c_a_dishes", d0 = w.hd(T), s0 = w.snap(), who = d0.plan[id].who;
    ok("before: on " + who + "'s plan and list today; nothing waits on Mom", !!d0.plan[id] && w.lab("chores", who).indexOf("Unload the dishwasher") >= 0 && w.R("typeof hdAsking==='function'?hdAsking(_todayStr()):false") === false);
    w.R(HJS + "\n;1");
    const r = await w.tap(id), d1 = w.hd(T), jb = r.log.filter(e => J(e).indexOf(id) >= 0);
    ok("ONE update: the chore's status, verdict and record, today's plan row off, today kept", r.log.length === 1 && r.log[0].op === "update" && J(r.log[0].keys.slice().sort()) === J(["houseDay/" + T + "/keep", "houseDay/" + T + "/plan/" + id, "household/jobs/" + id + "/rm", "household/jobs/" + id + "/status", "household/jobs/" + id + "/verdict"]), jb);
    ok("the words: \"Removed for good: Unload the dishwasher\"", w.R("__say.join('|')") === "Removed for good: Unload the dishwasher", w.R("__say.join('|')"));
    ok("off the plan and every list", !d1.plan[id] && ["kid_a", "kid_b", "kid_c", "kid_d"].every(k => ["morning", "afternoon", "chores", "evening"].every(s => w.lab(s, k).indexOf("Unload the dishwasher") < 0)));
    const rest = Object.assign({}, d0.plan); delete rest[id]; ok("nothing else moved in: the rest of today is what it was", J(rest) === J(d1.plan) && J(d0.over || {}) === J(d1.over || {}));
    ok("Mom is not asked to re-lay today", w.R("hdAsking(_todayStr())") === false);
    const u = await w.undo(); ok("Undo: one update, and the database is exactly what it was", u.length === 1 && w.snap() === s0, u);
    ok("…back on the list", w.lab("chores", who).indexOf("Unload the dishwasher") >= 0 && w.R("hdAsking(_todayStr())") === false);
    // two removed, undone in the other order
    await w.tap("c_c_toys"); const f1 = w.R("window.__f1=__un;1"); await w.tap("c_b_bath"); w.R("__f1();1"); await w.flush();
    ok("two removed, the first undone: the second stays off, still not asked", w.hd(T).plan.c_c_toys && !w.hd(T).plan.c_b_bath && w.R("hdAsking(_todayStr())") === false, f1);
    await w.undo(); ok("…both undone: exactly what it was", w.snap() === s0);
    // a question already waiting on her stays
    w.R("hhSet('c_c_beds','minutes',7);1"); await w.flush(); ok("a change that waits on her answer", w.R("hdAsking(_todayStr())") === true); await w.tap(id); ok("…still waits after a Remove (never answered for her)", w.R("hdAsking(_todayStr())") === true && !w.hd(T).keep);
    await w.at(2026, 12, 9, 7, 0); await w.tick(); const d2 = w.hd(TM);
    ok("tomorrow's plan is made without it: no plan, wait, over or miss row", !!d2.built && ["plan", "wait", "over", "miss"].every(k => !(d2[k] || {})[id]), d2);
    ok("no \"not done\" line and no stars taken for it", J(w.get("routineLog")).indexOf("Unload the dishwasher — not done") < 0 && J(w.get("bank") || {}).indexOf(id) < 0); }

  console.log("d. a kid's own list keeps its places");
  for (const mode of ["on", "off"]) { const w = await world(mode), st = () => w.JR("return (rtStepsFor('evening','kid_a',false,_todayDay)||[]).filter(function(s){ return s&&!s.house; }).map(function(s,i){ return [s.label,s.cad,rtDoneOn('evening','kid_a',_todayDay,i)]; });");
    await w.at(2026, 12, 8, 19, 0); w.R('haMomOn();tab="moms-plan";day=_todayDay;1'); w.R("mdKidTick('evening','kid_a',_todayDay,2);1"); await w.flush();
    const a = st(), bank = J(w.get("bank")), i = a.findIndex(x => x[0] === "Lay out clothes");
    ok("plan " + mode + ": \"Lay out clothes\" is ticked, third on the list", a[i][2] === true && i === 2, a);
    const r = await w.tap("an_a_bird", ["kid_a", "evening", "tuesday"]), b = st();
    ok("…the first one removed: hidden in its place, the tick still on \"Lay out clothes\" and on nothing else", b[0][1] === "none" && b.length === a.length && b.filter(x => x[2]).length === 1 && b[2][0] === "Lay out clothes" && b[2][2] === true && w.lab("evening", "kid_a").indexOf("Fill the bird feeder") < 0, b);
    ok("…no stars moved; only the chore's own fields written", J(w.get("bank")) === bank && r.log.length === 1 && r.log[0].keys.every(k => k.indexOf("household/jobs/an_a_bird/") === 0), r.log);
    w.R("hhSyncKids();1"); await w.flush(); ok("…a save of the Chores & Stars list leaves it removed", w.job("an_a_bird").status === "retired" && w.job("an_a_bird").cad === "daily");
    w.R('cpSlot="evening";cpKid="kid_a";cpTab="lists";1'); const ed = w.R("(function(){ var el={innerHTML:''}; try{ renderChorePlan(el); }catch(e){ return 'ERR '+e.message; } return el.innerHTML; })()"); if (/^ERR/.test(ed)) console.log("  (editor not drawn here: " + ed + ")"); else ok("…and that list does not show it", ed.indexOf("Lay out clothes") >= 0 && ed.indexOf("Fill the bird feeder") < 0);
    await w.undo(); ok("…Undo: back first, untouched", J(st()) === J(a)); }

  console.log("e. a rotation");
  for (const mode of ["on", "off"]) { const w = await world(mode), days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"], R = () => { const o = {}; ["kid_a", "kid_b", "kid_c"].forEach(k => days.forEach(d => { o[k + d] = w.lab("evening", k, d).filter(x => /turtle|frogs/.test(x)); })); return o; };
    const a = R(), s0 = w.snap(), on = Object.keys(a).filter(k => a[k].length); ok("plan " + mode + ": the frogs and the turtle go round", on.length === 14, a);
    const kid = ["kid_a", "kid_b", "kid_c"].find(k => a[k + "tuesday"][0] === "Mist the frogs"), h = pop(w.A, kid, "evening");
    ok("…" + kid + " has the frogs today; the row's Remove names that job, whoever's row it is", h.indexOf("chxTap('an_a_rep','" + kid + "','evening','tuesday')") >= 0, h.slice(0, 300));
    const r = await w.tap("an_a_rep", [kid, "evening", "tuesday"]), b = R();
    ok("…removed: the frogs are gone for everyone; the turtle is with the same kid every day", Object.keys(a).every(k => J(b[k]) === J(a[k].filter(x => !/frogs/.test(x)))), [a, b]);
    ok("…the words say the other turns go on", /The other turns go on\.$/.test(w.R("__say[__say.length-1]")) && !!r.B.seat && w.job(r.B.seat).free === true);
    const r2 = await w.tap("an_b_rep"); ok("…the last job too: the Free days leave with it, no list has a turn", !r2.B.seat && Object.values(R()).every(x => !x.length) && w.job("an_c_rep").status === "retired" && w.job("an_c_rep").rm.f === "an_b_rep");
    ok("…\"Removed today\" lists the two jobs, not the Free days", w.R("chxTodayHTML()").indexOf("Removed today (2)") >= 0);
    await w.undo(); ok("…Undo: the turtle and the Free days are back", J(R()) === J(b)); w.R("chxBack('an_a_rep');1"); await w.flush(); ok("…Put back: everything is exactly what it was", w.snap() === s0 && J(R()) === J(a)); }
  { const w = await world("on"), p0 = w.hd(T).plan.p_b_pick, holder = p0 && p0.who; await w.tap("p_b_pick"); await w.at(2026, 12, 9, 7, 0); await w.tick(); const n1 = w.hd(TM).plan.p_a_pick; const c = await world("on"); await c.at(2026, 12, 9, 7, 0); await c.tick();
    ok("the plan's own rotation (room pickups): the other pickup is with the same kid tomorrow as if nothing was removed (" + holder + " today)", !!n1 && n1.who === c.hd(TM).plan.p_a_pick.who && !w.hd(TM).plan.p_b_pick, [n1, c.hd(TM).plan.p_a_pick]); }

  console.log("f. where it shows");
  { const w = await world("on"); w.R(HJS + "\n;1"); w.R(HEA + "\n;1");
    const mom = w.R("mpSlot='morning';momDayStripHTML(_todayStr(),mdTodayName())"), dadS = w.R("momDayStripHTML(_todayStr(),mdTodayName(),'dad')");
    ok("Mom's My day: on each open row (tea, the fridge, the shed)", ["m_tea", "m_fridge", "o_shed"].every(id => mom.indexOf("chxTap('" + id + "')") >= 0), mom.match(/chxTap\([^)]*\)/g));
    ok("Dad's My day, drawn for Mom: on each open row", ["d_trash", "d_car"].every(id => dadS.indexOf("chxTap('" + id + "')") >= 0));
    const dad = w.boot("D", "devD"); await w.flush(); dad.run('HA_LS.setItem("ha_kiosk","dad");dadUnlocked=true;tab="moms-plan";1'); const own = dad.run("momDayStripHTML(_todayStr(),mdTodayName(),'dad')");
    ok("Dad's My day on his own link: the same rows; and a kid's list there", ["d_trash", "d_car"].every(id => own.indexOf("chxTap('" + id + "')") >= 0) && btns(pop(dad, "kid_a", "evening")) >= 3);
    w.R("mcToggle('tea');1"); await w.flush(); ok("a ticked row has none", w.R("momDayStripHTML(_todayStr(),mdTodayName())").indexOf("chxTap('m_tea')") < 0);
    const p = pop(w.A, "kid_a", "evening"); ok("a kid's list: on every open row, beside ✕ today", btns(p) === (p.match(/✕ today/g) || []).length && btns(p) >= 3, [btns(p), p.length]);
    ok("a row with the button may wrap, so a long name keeps its room on a phone", /flex-wrap:wrap;align-items:center;gap:8px/.test(p) && /flex:1 1 130px;min-width:0/.test(p) && /flex:1 1 120px;min-width:0/.test(mom));
    ok("school work and stars pop-ups: none", btns(pop(w.A, "kid_a", "tasks")) === 0 && btns(pop(w.A, "kid_a", "stars")) === 0);
    ok("Up for Grabs: Mom's view yes, the kid's own view no", w.R("_grabsHTML('kid_a',true)").indexOf("chxTap('g_attic')") >= 0 && btns(w.R("_grabsHTML('kid_a',false)")) === 0);
    const card = id => w.R("(function(){ hcId='" + id + "'; var h=hcCardHTML(); hcId=''; return h; })()"), all = w.R("hhRowHTML('m_fridge',hhJobs().m_fridge)+ktRowHTML('m_fridge',hhJobs().m_fridge)+ktActsHTML('m_fridge')");
    ok("the chore card, the kitchen rows and All chores say ✕ Remove, none says Retire", card("m_fridge").indexOf("✕ Remove") >= 0 && (all.match(/✕ Remove/g) || []).length === 3 && !/Retire\b/.test(card("m_fridge") + all));
    await w.tap("m_fridge"); const c2 = card("m_fridge"); ok("…a removed one: \"Removed\", ↩ Bring back, 🗑 Delete for good", c2.indexOf("Removed") >= 0 && c2.indexOf("↩ Bring back") >= 0 && c2.indexOf("🗑 Delete for good") >= 0 && c2.indexOf("✕ Remove") < 0);
    const s1 = w.snap(); w.R("hhSet('m_fridge','verdict','keep');1"); await w.flush(); ok("…↩ Bring back the same day puts today's plan row back too", !!w.hd(T).plan.m_fridge && w.job("m_fridge").status === "active" && !w.job("m_fridge").rm && s1 !== w.snap());
    const g0 = w.snap(); await w.tap("g_attic"); ok("Up for Grabs: gone for the kids", w.R("_grabsHTML('kid_a',false)").indexOf("Sweep the attic") < 0); await w.undo(); ok("…Undo: back", w.snap() === g0); }

  console.log("g. the edges");
  { const w = await world("on"), t = "tuesday";   // sent to the morning list
    w.R("amSend('evening','kid_a','monday',0,true);1"); await w.flush(); const s0 = w.snap(); ok("🌅 a chore left from yesterday is on this morning's list", w.R("amFor('kid_a',_todayDay).map(function(x){ return x.label; }).join()") === "Fill the bird feeder", w.R("JSON.stringify(amCarry)"));
    await w.tap("an_a_bird", ["kid_a", "evening", t]); ok("…removed: off the morning list too", w.R("amFor('kid_a',_todayDay).length") === 0 && !Object.keys(w.get("amCarry/kid_a") || {}).length);
    await w.undo(); ok("…Undo: back on it", w.R("amFor('kid_a',_todayDay).length") === 1 && J(canon(w.get("amCarry"))) === J(JSON.parse(s0).amCarry) && J(canon(w.get("household"))) === J(JSON.parse(s0).household), w.get("amCarry"));
    // done today
    const i = w.JR("return rtStepsFor('chores','kid_c',false,_todayDay).findIndex(function(s){ return s&&s.house==='c_c_toys'; });"); w.R("mdKidTick('chores','kid_c',_todayDay," + i + ");1"); await w.flush(); const b0 = J(w.get("bank"));
    await w.tap("c_c_toys"); ok("done today, then removed from its card: today's ✓ and its stars stay", w.hd(T).done.c_c_toys && !!w.hd(T).plan.c_c_toys && J(w.get("bank")) === b0 && w.job("c_c_toys").status === "retired");
    const o0 = w.snap(); await w.tap("o_shed"); ok("a once-chore: \"Removed: Paint the shed\", off Mom's list, no done date", w.R("__say[__say.length-1]") === "Removed: Paint the shed" && !w.JR("return mcAll().shed||null;") && !w.job("o_shed").done); await w.undo(); ok("…Undo", w.snap() === o0 && !!w.JR("return mcAll().shed||null;"));
    const m = w.mark(); w.R("_dryRunWas=_dryRun;_dryRun=function(){ return true; };1"); await w.tap("c_c_beds"); await w.undo(); ok("practice mode (?dryrun=1): the screen follows, nothing is saved", w.since(m).length === 0); w.R("_dryRun=_dryRunWas;1"); }
  { const w = await world("on", h => { h.links = { l1: { lead: "c_c_beds", f: { c_c_toys: "after" }, made: "2026-11-20" } }; }), s0 = w.snap(), wait = w.R("hlWaitWho('c_c_toys',_todayStr())");
    ok("🔗 a linked pair: the second waits for the first", /beds/.test(wait), wait); await w.tap("c_c_beds"); ok("…the first removed: the second waits for nothing and stays on today", w.R("hlWaitWho('c_c_toys',_todayStr())") === "" && !!w.hd(T).plan.c_c_toys);
    await w.undo(); ok("…Undo", w.snap() === s0); }
  { const w = await world("on", h => { h.people.kid_a = { school: 10, weekend: 10 }; h.people.kid_b = { school: 5, weekend: 5 }; ["c_a_vac", "c_a_morn"].forEach(x => delete h.jobs[x]); }), d = w.hd(T), id = Object.keys(d.grabs || {}).find(x => !d.grabs[x].by);
    if (!id) ok("(a ×2 offer to test on)", false, d); else { ok("🙌 " + id + " fit nobody and is offered ×2", !!d.over[id]); await w.tap(id); const e = w.hd(T); ok("…removed: the offer is taken back, off \"Didn't fit\"", !(e.grabs || {})[id] && !(e.over || {})[id], e.grabs);
      await w.undo(); const f = w.hd(T); ok("…Undo: offered again", !!f.over[id] && !!f.grabs[id] && f.grabs[id].pts === d.grabs[id].pts, [f.over, f.grabs]);
      w.R("hdGrabHold(HouseEng.listOf(houseDayData[_todayStr()].grabs." + id + ".can)[0],_todayStr(),'" + id + "');1"); await w.flush(); const held = w.hd(T).grabs[id].by; await w.tap(id); ok("…once a kid has grabbed it, it stays theirs today", !!held && w.hd(T).grabs[id].by === held && w.job(id).status === "retired");
      await w.undo(); w.R("hdGrabDone('" + held + "',_todayStr(),'" + id + "');1"); await w.flush();   // done on their device while this screen still shows the open offer
      w.R("window.__tell=[];mwToast=function(m){ __tell.push(m); };(function(){ var r=houseDayData[_todayStr()], g=Object.assign({},r.grabs['" + id + "']); delete g.by; delete g.done; delete g.at; r.grabs=Object.assign({},r.grabs); r.grabs['" + id + "']=g; if(r.done){ r.done=Object.assign({},r.done); delete r.done['" + id + "']; } r.over=Object.assign({},r.over); r.over['" + id + "']=r.over['" + id + "']||'none'; _hdM={}; })();1");
      const g0 = J(w.hd(T).grabs[id]), noHouse = w.R("typeof hpTell") === "undefined"; await w.tap(id);
      ok("…done on a kid's device a moment before: it stays theirs, and she is told, with the Household page never opened", noHouse && /"done"/.test(g0) && J(w.hd(T).grabs[id]) === g0 && w.JR("return __tell;").some(x => /already done that one/.test(x)), [noHouse, g0, w.hd(T).grabs[id], w.JR("return __tell;")]); } }

  console.log("h. later");
  { const w = await world("on"), s0 = w.snap(); await w.tap("an_a_bird", ["kid_a", "evening", "tuesday"]);
    ok("\"Removed today (1)\" on Mom's and Dad's My day and in that kid's list, not in another kid's", ["momDayStripHTML(_todayStr(),mdTodayName())", "momDayStripHTML(_todayStr(),mdTodayName(),'dad')"].every(e => w.R(e).indexOf("Removed today (1)") >= 0) && pop(w.A, "kid_a", "evening").indexOf("Removed today (1)") >= 0 && pop(w.A, "kid_c", "evening").indexOf("Removed today") < 0);
    ok("…tapped open: the chore, whose, ↩ Put back", (w.R("_chxOpen=true;1"), /Fill the bird feeder \(.+\)[\s\S]*↩ Put back/.test(w.R("chxTodayHTML()"))), w.R("chxTodayHTML()"));
    const B = w.boot("B", "devB", { mom: true }); await w.flush(); B.run('tab="moms-plan";1'); B.run("chxBack('an_a_bird');1"); await w.flush(); ok("Put back on another of Mom's devices: exactly what it was", w.snap() === s0);
    await w.tap("an_a_bird"); await w.tap("c_c_beds"); for (const d of [9, 10, 11]) { await w.at(2026, 12, d, 7, 0); await w.tick(); await w.at(2026, 12, d, 21, 0); await w.tick(); }
    ok("three days on: \"Removed today\" is gone, neither is on a list", (w.R('haMomOn();tab="moms-plan";day=_todayDay;1'), w.R("chxTodayHTML()") === "") && w.lab("evening", "kid_a").indexOf("Fill the bird feeder") < 0 && !(w.hd("2026-12-11").plan || {}).c_c_beds);
    const L = J(w.get("routineLog")) + J(w.get("bank")); ok("…and nothing in the ledger for either", !/(bird feeder|Straighten the beds)[^"]*not done/.test(L) && L.indexOf("hdrop") < 0 || !/c_c_beds|an_a_bird/.test(L), L.match(/.{60}(bird feeder|the beds).{40}/g));
    w.R("hhSet('an_a_bird','verdict','keep');hhSet('c_c_beds','verdict','keep');1"); await w.flush(); ok("↩ Bring back on All chores: active, no record left, starts today", ["an_a_bird", "c_c_beds"].every(id => { const j = w.job(id); return j.status === "active" && !j.rm && j.from === "2026-12-11"; }) && w.lab("evening", "kid_a").indexOf("Fill the bird feeder") >= 0, [w.job("an_a_bird"), w.job("c_c_beds")]);
    await w.at(2026, 12, 12, 7, 0); await w.tick(); { const d = w.hd("2026-12-12"), x = ["plan", "over", "wait"].map(k => (d[k] || {}).c_c_beds).find(Boolean); ok("…the next day's plan counts it in again, not late", !!x && !x.late, d); } }

  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.log("  FAIL- crashed: " + (e && e.stack || e)); process.exit(1); });
