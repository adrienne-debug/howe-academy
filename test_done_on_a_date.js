/*
 * test_done_on_a_date.js — DONEON: "✓ Done…" on every chore and every laundry line item, for Mom and for Dad on his link with his code.
 * Her words 2026-12-04: "for some of the chores, they're needed before it's done. And for some of the laundry, it's needed before it's
 * done. Could we add a check button to all of the chores wherever they are? And if it's clicked, it can say, when was it done? And then
 * when that is clicked, it will recalculate when it's due again according to how often it should be done." ("Yes, build both").
 * index.html DONEON (the gate, the pop-up, the writes, Undo) · house.js DONEON_UI (the button on the Household rows and the chore card).
 *
 * The whole app per device (test_fixtures/house_world.js), a made-up family (kid_a…kid_d, Mom, Dad), the plan ON, a fake clock:
 *   0   the marks; DONEON taken out (test_fixtures/done_on_a_date_out.js) = "the app before" (DOA_BEFORE_SRC / DOA_BEFORE_HJS, if given)
 *   A   the gate: Mom yes; Dad with his code yes (lastBy "dad"); Dad locked, a kid, a plain viewer: no button, the functions refuse
 *   B   every N: done 3 days ago → next due = that + N in hpRun, 📅 Schedule and the stored plans of the next days; off the kid's list
 *   C   a set day done 1 and 3 days before its day: covered / not (cover window 2), from 12/07 on; before 12/07 never covered
 *   D   a daily done today on a kid's list (a plan row, and an animals row off the plan): done for them, 0 ⭐, no miss
 *   E   waiting turns (a kid's carried row, one that fit nobody) done since they came due: they end, nothing missed, nothing taken
 *   F   a day before its lastDone: nothing written; a future day, 61 days back, a past day for a line load: refused
 *   G   Undo puts the database back byte for byte (a kid's plan row, Mom's own row, an every-few-weeks laundry item, Dad's tap)
 *   H   laundry: an extra's next due moves (weeks and months); a line item today → the line moves on; machines, jump, bump untouched
 *   I   the old Kitchen / Dad's-card "✓ Done today" buttons are gone; the new tap writes the same fields with the same update
 *   J   every place draws it for Mom (Dad's for Dad), none for a kid
 *   K   no tap: 60 days of stored plans, the database and every page = the app before (the button aside)
 *   L   an older index.html (no DONEON) with this house.js: every page as before, nothing thrown
 * DOA_INDEX / DOA_HOUSE = another copy to test (a planted fault); point DOA_BEFORE_SRC / DOA_BEFORE_HJS at clean files then.
 *   run: node test_done_on_a_date.js
 */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os");
const W = require(path.join(__dirname, "test_fixtures", "house_world.js")), OUT = require(path.join(__dirname, "test_fixtures", "done_on_a_date_out.js"));
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 900) + ")" : "")); } };
const J = x => JSON.stringify(x), clone = x => x == null ? x : JSON.parse(J(x));
const AO = require(path.join(__dirname, "test_fixtures", "animals_out.js"));   // 🐾 Animals (ANIMALS, 2026-12-07) moves the animal rows off the Household pages; taken out here, as test_health_animals.js checks it
const SRC = AO.out(fs.readFileSync(process.env.DOA_INDEX || path.join(__dirname, "index.html"), "utf8"));
const IDX = (() => { const t = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "doa-")), "index.html"); fs.writeFileSync(t, SRC); return t; })();
const HJS = AO.outHouse(fs.readFileSync(process.env.DOA_HOUSE || path.join(__dirname, "house.js"), "utf8"));
const B_SRC = process.env.DOA_BEFORE_SRC ? OUT.outIndex(fs.readFileSync(process.env.DOA_BEFORE_SRC, "utf8")) : OUT.outIndex(SRC);
const B_HJS = process.env.DOA_BEFORE_HJS ? OUT.outHouse(fs.readFileSync(process.env.DOA_BEFORE_HJS, "utf8")) : OUT.outHouse(HJS);
const B_IDX = (() => { const t = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "doa-")), "index.html"); fs.writeFileSync(t, B_SRC); return t; })();

console.log("0. the marks");
ok("one DONEON block in index.html, one DONEON_UI block in house.js", SRC.split("// DONEON_START").length === 2 && SRC.split("// DONEON_END").length === 2 && HJS.split("// DONEON_UI_START").length === 2 && HJS.split("// DONEON_UI_END").length === 2);
ok("every marked insertion is closed (index.html 5, house.js 2 + the 🔴 Today row's 1, moved there by KITCHENROOM 2026-12-05)", (SRC.match(/\/\*DONEON\*\//g) || []).length === 5 && (SRC.match(/\/\*DONEON_\*\//g) || []).length === 5 && (HJS.match(/\/\*DONEON_UI\*\//g) || []).length === 2 && (HJS.match(/\/\*DONEON_UI_\*\//g) || []).length === 2 && (HJS.match(/\/\*DONEON\*\//g) || []).length === 1 && (HJS.match(/\/\*DONEON_\*\//g) || []).length === 1);
ok("the block cites her words and the date", /DONEON_START[^\n]*2026-12-04/.test(SRC) && /when was it done\?/.test(SRC.slice(SRC.indexOf("// DONEON_START"), SRC.indexOf("// DONEON_END"))));
ok("house.js calls index.html only behind a typeof guard", /\(typeof doneOnBtn==="function"\)\?doneOnBtn\("job",id\)/.test(HJS) && !/[^"]doneOn[A-Z]\w*\(/.test(HJS.replace(/\(typeof doneOnBtn==="function"\)\?doneOnBtn\("job",id\)/g, "").replace(/\(!r\.done&&typeof doneOnBtn==="function"\?doneOnBtn\("job",r\.id\)/g, "").replace(/\/\/[^\n]*/g, "")));
ok("taken out, nothing of it is left; the old ✓ Done today buttons are back", !/DONEON|doneOn[A-Z]|hdoBtn/.test(B_SRC + B_HJS) && /_hhBtn\("ktDoneToday\('"\+id\+"'\)",'✓ Done today'/.test(B_SRC) && /_hhBtn\("ktDoneToday\('"\+r\.id\+"'\)",'✓ Done today'/.test(B_SRC));
if (process.env.DOA_BEFORE_SRC) ok("index.html taken out = DOA_BEFORE_SRC taken out, byte for byte", OUT.outIndex(SRC) === B_SRC);
if (process.env.DOA_BEFORE_HJS) ok("house.js taken out = DOA_BEFORE_HJS taken out, byte for byte", OUT.outHouse(HJS) === B_HJS);

// ── the made-up family ──
const dOf = n => new Date(2026, 11, 7 + n), isoN = n => { const d = dOf(n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };   // n = 0: a Monday, the first day the missed-chores rules count
const go = (w, n, h) => { const d = dOf(n); return w.at(d.getFullYear(), d.getMonth() + 1, d.getDate(), h == null ? 7 : h, 0); };
const KJ = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "cleaning", room: "kitchen", verdict: "", note: "", level: 1, minutes: 10, slot: "chores" }, o);
const FAM = () => ({
  k_mop: KJ({ label: "Mop the kitchen floor", emoji: "🪣", who: "kid_a", cad: "7d", pts: 10, order: 1, lastDone: isoN(-7) }),
  k_rug: KJ({ label: "Shake the rugs", emoji: "🧶", who: "kid_a", cad: "wk:0", pts: 8, order: 3, room: "living", lastDone: isoN(-7) }),
  k_dsh: KJ({ label: "Dishes", emoji: "🍽", who: "kid_a", cad: "daily", pts: 5, order: 0, minutes: 5 }),
  k_swp: KJ({ label: "Sweep under the table", emoji: "🧽", who: "kid_a", cad: "wk:3", pts: 10, order: 2, lastDone: isoN(-11) }),
  k_tub: KJ({ label: "Scrub the tub", emoji: "🛁", who: "kid_c", cad: "wk:3", pts: 10, order: 1, room: "bath", lastDone: isoN(-11) }),
  k_frg: KJ({ label: "Wipe out the fridge", emoji: "🧊", who: "kid_b", cad: "28d", pts: 10, order: 1, minutes: 30, lastDone: isoN(-28) }),
  k_oven: KJ({ label: "Clean the oven", emoji: "🔥", who: "kid_b", cad: "42d", pts: 10, order: 2, minutes: 15, lastDone: isoN(-7) }),
  a_fish: KJ({ label: "Feed the fish", emoji: "🐟", who: "kid_c", cad: "daily", pts: 2, order: 0, minutes: 2, area: "animals", room: "living" }),
  m_wipe: KJ({ label: "Wipe the counters", emoji: "🧼", who: "mom", cad: "daily", pts: 0, order: 0, minutes: 5 }),
  d_bins: KJ({ label: "Take out the bins", emoji: "🗑", who: "dad", cad: "wk:0", pts: 0, order: 0, minutes: 10, room: "garage" })
});
const PE = () => ({ kid_a: { school: 60, weekend: 60 }, kid_b: { school: 20, weekend: 20 }, kid_c: { school: 30, weekend: 30 }, kid_d: { school: 0, weekend: 0 }, mom: { school: 30, weekend: 30 }, dad: { school: 30, weekend: 30 } });
const LL = () => ({ items: { la: { label: "Kid A's clothes", emoji: "👕", order: 0, home: 0 }, tw: { label: "Towels", emoji: "🧺", order: 1, home: 4 } },
  extras: { x_mat: { label: "Shower mats", emoji: "🧺", every: 4, unit: "w", last: "2026-11-20", order: 0 }, x_cur: { label: "Kitchen curtains", emoji: "🪟", every: 6, unit: "m", last: "2026-07-01", order: 1 } },
  homeFrom: "2026-11-02", asOf: "2026-11-15" });
const CAP = "globalThis.__pop='';document.body.insertAdjacentHTML=function(p,h){ globalThis.__pop=h; };globalThis.__toast=[];gwShowToast=function(m){ __toast.push(m); };mwToast=function(m){ __toast.push(m); };tab='moms-plan';confirm=function(){ return true; };HA_LS.setItem('ha_ledger_hello','1');1";
async function mkW(index, hjs) {
  const w = await W.world({ index, household: { jobs: FAM(), people: PE(), meta: { takeover: 1, engine: { mode: "on", on: "2026-11-23" } } }, tree: { config: clone(W.FX.db.config), laundryLine: LL() } });
  const A = w.boot("A", "devA", { mom: true }), B = w.boot("B", "devB"), Dd = w.boot("D", "devD");
  Dd.run("HA_LS.setItem('ha_kiosk','dad');1");
  for (const d of [A, B, Dd]) { d.run(CAP); d.run(hjs); }
  await w.flush(); return { w, A, B, Dd };
}
const writes = (w, m) => w.since(m).filter(e => !/^(get|once|on|off|read)/.test(String(e.op || ""))).map(e => e.op + " " + e.path + " " + J(e.keys || ""));
const page = (d, f) => { d.run("globalThis.__el={innerHTML:'',style:{},appendChild(){},querySelector(){ return null; },querySelectorAll(){ return []; }};1"); try { d.run(f + "(__el);1"); } catch (e) { return "threw " + e.message; } return d.run("__el.innerHTML"); };
const html = (d, js) => d.run("(function(){ try{ return String(" + js + "); }catch(e){ return 'threw '+e.message; } })()");
const job = (w, id) => clone(w.get("household/jobs/" + id));
const root = w => J(w.db.tree.root);
const save = (d, k, id, iso) => JSON.parse(d.run("JSON.stringify(doneOnSave(" + J(k) + "," + J(id) + "," + J(iso) + "))"));
// the row of a chore on a kid's list today: {i, done} (done = what the list itself reads), or null
const row = (d, kid, id, slot) => JSON.parse(d.run("(function(){ const s=" + J(slot || "chores") + ", L=rtStepsFor(s," + J(kid) + ",false,_todayDay)||[]; const i=L.findIndex(function(x){ return x&&(x.house===" + J(id) + "||x._hh===" + J(id) + ")&&x.cad!=='none'; }); return JSON.stringify(i<0?null:{i:i,done:!!rtDoneOn(s," + J(kid) + ",_todayDay,i)}); })()"));
const BTN = /<button data-doneon="1" onclick="event\.stopPropagation\(\);doneOnOpen\('(job|llx|lli)','[^']*'\)" title="When was it done\?"[^>]*>✓ Done…<\/button>/g;
const OLD = /<button onclick="ktDoneToday\('[^']*'\)"[^>]*>✓ Done today<\/button>/g;
const noBtn = s => String(s).replace(BTN, "").replace(OLD, "");
const has = (s, k, id) => String(s).indexOf("doneOnOpen('" + k + "','" + id + "')") >= 0;
const runDay = (d) => d.run("(function(){ try{ const R=hpRun(); return JSON.stringify(R.map(function(p){ return [p.iso,Object.keys(p.plan||{}).sort()]; })); }catch(e){ return JSON.stringify('threw '+e.message); } })()");

(async () => {
// ═══ the main week: Mon 12/07 → Fri 12/11 ═══
const N = await mkW(IDX, HJS), { w, A, B, Dd } = N, P = w.boot("P", "devP"); await w.flush(); P.run(CAP); P.run(HJS);
await go(w, 0, 7); await w.flush(); await go(w, 0, 10); A.run("llRoll();1"); await w.flush();   // the line's own morning roll (asOf), as the first page of the day does
const t0 = isoN(0), day0 = clone(w.get("houseDay/" + t0)) || {};
ok("(setup) Mon: the Mop, the Rugs and the Dishes are on Kid A's plan, the Fridge fit nobody, Mom has the counters, Dad the bins", ["k_mop", "k_rug", "k_dsh"].every(id => (day0.plan || {})[id] && day0.plan[id].who === "kid_a") && !!(day0.over || {}).k_frg && ((day0.plan || {}).m_wipe || {}).who === "mom" && ((day0.plan || {}).d_bins || {}).who === "dad", { plan: day0.plan, over: Object.keys(day0.over || {}) });
ok("(setup) the Fish is on Kid C's own list (animals: not the plan's), not done", (row(B, "kid_c", "a_fish") || {}).done === false);

console.log("\nJ. every place draws it for Mom, Dad's for Dad, none for a kid");
{ const M = {
    "🔴 Now (a room)": ["rnNowHTML('kitchen')", "job", "k_mop"],
    "🏠 Whole house · Didn't fit": ["htNowHTML()", "job", "k_frg"],
    "👤 By person · Today (the plan)": ["(hpSel='kid_a',hpPersonHTML())", "job", "k_rug"],
    "👤 By person · Today (health and animals)": ["(hpSel='kid_c',hpPersonHTML())", "job", "a_fish"],
    "📅 Schedule · the opened day": ["(hhView='rooms',hhRmSel='',hwFilter(),hwPick('all'),hwDay=" + J(t0) + ",hwCardHTML())", "job", "k_dsh"],
    "the chore card": ["(hcId='k_mop',hcCardHTML())", "job", "k_mop"],
    "🗺 Rooms ▸ Kitchen · 🍳 By kind (the old 🍳 Kitchen chip's sections, KITCHENROOM)": ["(krOpen={today:true,kinds:true},krRoomHTML('kitchen'))", "job", "k_oven"],
    "🗺 Rooms ▸ Kitchen · ☑️ Tick off today (the old chip's 🔴 Today)": ["(krOpen={today:true,kinds:true},krRoomHTML('kitchen'))", "job", "k_dsh"],
    "🧺 laundry card · every few weeks": ["llCardHTML(true)", "llx", "x_mat"],
    "🧺 laundry card · a line item": ["llCardHTML(true)", "lli", "tw"]
  };
  for (const k of Object.keys(M)) { const [js, kk, id] = M[k]; const a = html(A, js); ok("Mom · " + k + ": ✓ Done… on " + id, has(a, kk, id) && !/^threw/.test(a), a.slice(0, 200)); }
  const momDay = page(A, "renderMomsPlan"); ok("Mom · her 🏡 My day (her own plan row): ✓ Done… on the counters", has(momDay, "job", "m_wipe"), momDay.length);
  Dd.run("dadUnlocked=true;1"); const dad = page(Dd, "renderDadsDay");
  ok("Dad, his code in · his 🏡 My day: ✓ Done… on the bins; his 🧊 kitchen card: on the Oven and the Fridge, no ✓ Done today", has(dad, "job", "d_bins") && has(html(Dd, "ktDadCardHTML()"), "job", "k_oven") && has(html(Dd, "ktDadCardHTML()"), "job", "k_frg") && !/ktDoneToday/.test(dad), dad.length);
  Dd.run("dadUnlocked=false;1"); const dadL = page(Dd, "renderDadsDay");
  ok("Dad, locked: not one ✓ Done… on his Day (the kitchen card look-only)", !/data-doneon/.test(dadL) && dadL.length > 1000 && /🔒 Put your code in/.test(dadL));
  B.run("kcKid='kid_a';1"); let kidAny = false; for (const k of Object.keys(M)) if (/data-doneon/.test(html(B, M[k][0]))) kidAny = k;
  ok("a kid's device (Kids' Corner on Kid A): none of those places draws it", kidAny === false, kidAny);
  ok("…nor the Day pages a kid's device can draw", !/data-doneon/.test(page(B, "renderMomsPlan")) && !/data-doneon/.test(page(B, "renderDadsDay")));
  B.run("kcKid=null;1"); let pv = false; for (const k of Object.keys(M)) if (/data-doneon/.test(html(P, M[k][0]))) pv = k;
  ok("a plain viewer: none either", pv === false, pv);
  { const t0k = A.run("tab"); A.run("tab='kids';1"); let kcAny = false; for (const k of Object.keys(M)) if (/data-doneon/.test(html(A, M[k][0]))) kcAny = k;
    const md = page(A, "renderMomsPlan"); A.run("tab=" + J(t0k) + ";1");
    ok("Mom mode on the Kids' Corner tab: none (Mom's cards never show there, momHereCards' rule)", kcAny === false && !/data-doneon/.test(md), kcAny);
    ok("…and back on her own page they are there again", has(html(A, M["the chore card"][0]), "job", "k_mop")); }
  ok("a done row has none: the 👤 row helper with done=true draws no button", A.run("hpRow('k_mop','🪣','Mop','',true)").indexOf("data-doneon") < 0 && A.run("hpRow('k_mop','🪣','Mop','',false)").indexOf("data-doneon") > 0);
  ok("a one-time job and a retired one: no button (one-time jobs keep their own ✓)", A.run("(hhJobs().k_once={label:'x',who:'kid_a',cad:'once',status:'active'},doneOnBtn('job','k_once'))") === "" && A.run("(delete hhJobs().k_once,doneOnBtn('job','nope'))") === "");
}

console.log("\nA. the gate");
{ ok("Mom: ktDoneOk(), and the pop-up opens with her chore's name and \"When was it done?\"", A.run("ktDoneOk()") === true && A.run("doneOnOpen('job','k_mop');!!doQ") === true && /Mop the kitchen floor/.test(A.run("__pop")) && /When was it done\?/.test(A.run("__pop")) && /doneOnPick\('2026-12-06'\)/.test(A.run("__pop")) && /type="date"[^>]*min="2026-10-08" max="2026-12-07"/.test(A.run("__pop")));
  A.run("doneOnClose();1");
  for (const [nm, d, js] of [["Dad's link, his code not in", Dd, "dadUnlocked=false;"], ["a kid's device", B, "kcKid='kid_a';dadUnlocked=false;"], ["a kid's device with the Dad code typed", B, "kcKid='kid_a';dadUnlocked=true;"], ["a plain viewer", P, "dadUnlocked=false;"], ["the Dad code on a device not on his link", P, "dadUnlocked=true;"]]) {
    d.run(js + "1"); const j0 = J(job(w, "k_oven")), m = w.mark();
    const r = d.run("JSON.stringify([doneOnBtn('job','k_oven'),doneOnSave('job','k_oven'," + J(t0) + "),(doneOnOpen('job','k_oven'),doQ),doneOnSave('llx','x_mat'," + J(t0) + "),doneOnSave('lli','tw'," + J(t0) + ")])"); await w.flush();
    ok(nm + ": no button, the save and the pop-up refuse, nothing written", r === J(["", null, null, null, null]) && writes(w, m).length === 0 && J(job(w, "k_oven")) === j0, [r, writes(w, m)]);
  }
  B.run("kcKid=null;dadUnlocked=false;1"); P.run("dadUnlocked=false;1");
  Dd.run("dadUnlocked=true;1"); const r0 = root(w), m = w.mark();
  Dd.run("doneOnOpen('job','k_oven');doneOnPick(" + J(isoN(-1)) + ");doneOnGo();1"); await w.flush(); const wr = writes(w, m), jo = job(w, "k_oven"), pop = Dd.run("__pop");
  ok("Dad with his code: his tap writes household/jobs/k_oven {lastDone, lastBy} — lastBy \"dad\", lastDone the day he picked", J(wr) === J(['update household/jobs/k_oven ["lastDone","lastBy"]']) && jo.lastBy === "dad" && jo.lastDone === isoN(-1), [wr, jo]);
  ok("…the pop-up says what changed in one line, with ↩ Undo: \"Next: Sun 1/17\"", /Next: Sun 1\/17/.test(pop) && /doneOnUndo\(\)/.test(pop), pop.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "));
  Dd.run("doneOnUndo();1"); await w.flush();
  ok("G · Dad's ↩ Undo: the database byte for byte as before his tap", root(w) === r0);
  Dd.run("dadUnlocked=false;1");
}

console.log("\nG. Undo, byte for byte");
{ let r0 = root(w); const L0 = J(clone(w.get("routineLog"))), Bk0 = J(clone(w.get("bank")));
  A.run("doneOnOpen('job','k_mop');doneOnPick(" + J(isoN(-3)) + ");doneOnGo();1"); await w.flush();
  ok("(setup) the Mop's save wrote its done record and the counters", !!w.get("houseDay/" + t0 + "/done/k_mop") && job(w, "k_mop").lastDone === isoN(-3));
  A.run("doneOnUndo();1"); await w.flush();
  ok("a kid's plan row (done record, counters, the kid's hidden old row): ↩ Undo → the database byte for byte", root(w) === r0, root(w).length - r0.length);
  ok("…and the kid's row is open again", (row(B, "kid_a", "k_mop") || {}).done === false);
  r0 = root(w); A.run("doneOnOpen('job','m_wipe');doneOnGo();1"); await w.flush();
  ok("(setup) Mom's own row: her day stamp and the plan's record", !!w.get("momday/" + t0 + "/chores/m_wipe") && !!w.get("houseDay/" + t0 + "/done/m_wipe"));
  A.run("doneOnUndo();1"); await w.flush(); ok("Mom's own plan row: ↩ Undo → byte for byte", root(w) === r0);
  r0 = root(w); A.run("doneOnOpen('llx','x_cur');doneOnPick(" + J(isoN(-2)) + ");doneOnGo();doneOnUndo();1"); await w.flush();
  ok("an every-few-weeks laundry item: ↩ Undo → byte for byte", root(w) === r0);
  ok("no Click-off Log line and no bank line from any of it", J(clone(w.get("routineLog"))) === L0 && J(clone(w.get("bank"))) === Bk0);
}

console.log("\nB. every N: the Mop (every 7 days) done 3 days ago");
const bank0 = J(clone(w.get("bank"))), log0 = J(clone(w.get("routineLog")));
{ const m = w.mark(); A.run("doneOnOpen('job','k_mop');doneOnPick(" + J(isoN(-3)) + ");doneOnGo();1"); await w.flush();
  const wr = writes(w, m), d = clone(w.get("houseDay/" + t0 + "/done/k_mop")), jo = job(w, "k_mop"), pop = A.run("__pop").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  ok("the pop-up: \"Off Kid A’s list today. Next: Fri 12/11\"", /Off Kid A’s list today\. Next: Fri 12\/11/.test(pop), pop);
  ok("lastDone = Fri 12/04 (the day picked), lastBy mom; the turn's counters as a check-off makes them", jo.lastDone === isoN(-3) && jo.lastBy === "mom" && jo.doneN === 1 && jo.kidRun === 0, jo);
  ok("today's turn is done for Kid A: houseDay/<today>/done {who kid_a, by mom, pts 0}", !!d && d.who === "kid_a" && d.by === "mom" && d.pts === 0 && !d.bid, d);
  ok("the writes: the chore's fields and the day's done record in one update, the kid's hidden old row (the list's own write)", wr.length === 2 && wr.some(x => /^update  \[.*"household\/jobs\/k_mop\/lastDone".*"houseDay\/2026-12-07\/done\/k_mop"/.test(x)) && wr.some(x => /^update week\d+\/sl \[/.test(x)), wr);
  ok("Kid A's list: the Mop row reads done", (row(B, "kid_a", "k_mop") || {}).done === true, row(B, "kid_a", "k_mop"));
  ok("no stars paid, no Click-off Log line", J(clone(w.get("bank"))) === bank0 && J(clone(w.get("routineLog"))) === log0);
  const R = JSON.parse(runDay(A)), first = (R.find(x => x[0] > t0 && x[1].indexOf("k_mop") >= 0) || [])[0];
  ok("🔭 the look-ahead (hpRun): the Mop next on Fri 12/11, then every 7 days", first === isoN(4) && !!R.find(x => x[0] === isoN(11) && x[1].indexOf("k_mop") >= 0), R.slice(0, 6));
  const wk = JSON.parse(A.run("(hhView='rooms',hwFilter(),hwPick('all'),JSON.stringify(hwWeekData({k:'all'},0).map(function(d){ return [d.iso,!!(d.cells&&d.cells.k_mop)]; })))"));
  ok("📅 Schedule this week: the Mop today (done) and Friday, nowhere between", J(wk.filter(x => x[1]).map(x => x[0])) === J([isoN(0), isoN(4)]), wk);
  const ho = html(A, "(hhView='rooms',hhRmSel='',renderHousehold(__el={innerHTML:'',style:{},appendChild(){},querySelector(){ return null; },querySelectorAll(){ return []; }}),__el.innerHTML)");
  ok("(the Household page draws after the save)", !/^threw/.test(ho) && ho.length > 1000);
}

console.log("\nD. a daily done today on a kid's list");
{ const b = J(clone(w.get("bank"))), m = w.mark(); const r = save(A, "job", "k_dsh", t0); await w.flush();
  ok("the Dishes (Kid A's daily, on the plan): \"Done for today\"", r.ok && r.msg === "Done for today" && r.off === "kid_a", r);
  ok("…done on Kid A's list, 0 ⭐, no bank line", (row(B, "kid_a", "k_dsh") || {}).done === true && J(clone(w.get("bank"))) === b && (w.get("houseDay/" + t0 + "/done/k_dsh") || {}).pts === 0);
  const r2 = save(A, "job", "a_fish", t0); await w.flush();
  ok("the Fish (Kid C's animals row, off the plan): \"Done for today\"; its row on Kid C's list reads done, 0 ⭐", r2.ok && r2.msg === "Done for today" && (row(B, "kid_c", "a_fish") || {}).done === true && J(clone(w.get("bank"))) === b, [r2, row(B, "kid_c", "a_fish")]);
  const sl = JSON.parse(B.run("(function(){ const L=rtStepsFor('chores','kid_c',false,_todayDay)||[], i=L.findIndex(function(x){ return x&&x._hh==='a_fish'; }); return JSON.stringify(slState[activeWk()+'_'+_todayDay+'_kid_c_cstep'+i]||null); })()"));
  ok("…the row's record is the list's own shape: done, 0 ⭐, by mom", !!sl && sl.done === true && sl.pts === 0 && sl.by === "mom", sl);
  ok("the Click-off Log: nothing added", J(clone(w.get("routineLog"))) === log0);
}

console.log("\nF. refused, or nothing to do");
{ const m = w.mark();
  const a = save(A, "job", "k_tub", isoN(-12)), b = save(A, "job", "k_oven", isoN(1)), c = save(A, "job", "k_oven", isoN(-61)), d = save(A, "lli", "la", isoN(-1)), e = save(A, "job", "k_mop", isoN(-3)), f = save(A, "job", "k_oven", "12/06/2026");
  await w.flush();
  ok("a day before its last done (Tub done Thu 11/26, picked Wed 11/25): \"Already done on Thu 11/26\", nothing written", a.ok && a.none && a.msg === "Already done on Thu 11/26" && !a.undo, a);
  ok("the same day as its last done: \"Already done on …\"", e.none === true && e.msg === "Already done on Fri 12/4", e);
  ok("a future day: \"That day has not come yet.\"", b.ok === false && b.msg === "That day has not come yet.", b);
  ok("61 days back: refused (the box goes back 60)", c.ok === false && /last 60 days/.test(c.msg), c);
  ok("a line load on an earlier day: \"A load on the line can be marked for today only.\"", d.ok === false && d.msg === "A load on the line can be marked for today only.", d);
  ok("not a date: refused", f.ok === false, f);
  ok("…none of them wrote anything", writes(w, m).length === 0, writes(w, m));
  ok("the line item's pop-up offers Today only, and says why", A.run("doneOnOpen('lli','la');__pop").indexOf("Yesterday") < 0 && /today only/.test(A.run("__pop")) && A.run("doneOnClose();1") === 1);
}

console.log("\nI. the Kitchen's and Dad's card's old \"✓ Done today\"");
{ const k = html(A, "(krOpen={today:true,kinds:true},krRoomHTML('kitchen'))");   // KITCHENROOM (2026-12-05): the chip's rows now sit on 🗺 Rooms ▸ Kitchen
  Dd.run("dadUnlocked=true;1"); const c = html(Dd, "ktDadCardHTML()"); Dd.run("dadUnlocked=false;1");
  ok("not on the Kitchen tab, not on Dad's card: ✓ Done… in their place", !/ktDoneToday|✓ Done today/.test(k + c) && has(k, "job", "k_oven") && has(c, "job", "k_oven"));
  const m = w.mark(); const r = save(A, "job", "k_oven", t0); await w.flush(); const wr = writes(w, m), jo = job(w, "k_oven");
  ok("Mom's ✓ Done… today on the Oven: ktDoneToday's write — update household/jobs/k_oven {lastDone today, lastBy mom}", J(wr) === J(['update household/jobs/k_oven ["lastDone","lastBy"]']) && jo.lastDone === t0 && jo.lastBy === "mom" && r.msg === "Next: Mon 1/18", [wr, jo, r]);
}

console.log("\nH. laundry");
{ const L0 = clone(w.get("laundry")), ln0 = clone(w.get("laundryLine")), m = w.mark();
  const a = save(A, "llx", "x_mat", isoN(-2)); await w.flush(); const wa = writes(w, m);
  ok("Shower mats (every 4 weeks, last 11/20) done Sat 12/05: last = 12/05, \"Next: Sat 1/2\"", a.ok && a.msg === "Next: Sat 1/2" && w.get("laundryLine/extras/x_mat/last") === isoN(-2) && A.run("llDue(llExtras().x_mat)") === "2027-01-02", [a, w.get("laundryLine/extras/x_mat")]);
  ok("…the write: laundryLine extras/x_mat/last only", J(wa) === J(['update laundryLine ["extras/x_mat/last"]']), wa);
  const b = save(A, "llx", "x_cur", isoN(-1)); await w.flush();
  ok("Kitchen curtains (every 6 months) done Sun 12/06: \"Next: June 2027\"", b.ok && b.msg === "Next: June 2027" && A.run("llDue(llExtras().x_cur)") === "2027-06-06", b);
  const PJ = "JSON.stringify(llProject(" + J(t0) + ",14,false).map(function(r){ return [r.iso,r.loads,r.started]; }))";
  const p0 = JSON.parse(A.run(PJ));
  ok("(setup) the Towels are not started today; their home day, Friday 12/11, has them", (p0[0][2] || []).indexOf("tw") < 0 && (p0.find(x => x[0] === isoN(4)) || [0, []])[1].indexOf("tw") >= 0, p0);
  // what the line would lay had the Towels gone into the washer today (a 🫧 Start's log entry), worked out on a copy and put back
  const asRun = JSON.parse(A.run("(function(){ const keep=JSON.stringify(laundryLine); laundryLine.log=laundryLine.log||{}; laundryLine.log[" + J(t0) + "]=Object.assign({},laundryLine.log[" + J(t0) + "],{tw:{at:Date.now(),load:'lx',by:'mom'}}); llStore(); const r=" + PJ + "; laundryLine=JSON.parse(keep); llStore(); return r; })()"));
  const m2 = w.mark(); const c = save(A, "lli", "tw", t0); await w.flush(); const wc = writes(w, m2);
  const p1 = JSON.parse(A.run(PJ));
  ok("the Towels (a line item) done today: logged as the line's own ✓ Done ({at, by, done:true}, no load)", J(Object.keys(w.get("laundryLine/log/" + t0 + "/tw") || {}).sort()) === J(["at", "by", "done"]) && w.get("laundryLine/log/" + t0 + "/tw/done") === true, w.get("laundryLine/log/" + t0));
  ok("…the line moves on exactly as if the load had run today: the next 14 days laid as after a 🫧 Start", J(p1) === J(asRun) && (p1[0][2] || []).indexOf("tw") >= 0 && J(p1) !== J(p0), [p1, asRun]);
  const nx = (p1.find(x => x[0] > t0 && x[1].indexOf("tw") >= 0) || [""])[0];
  ok("…the pop-up names the line's own next turn for it (here its home day, Fri 12/11: today's wash paid off the turn it was still waiting for): \"Done for today. Next: Fri 12/11\"", nx === isoN(4) && c.ok && c.msg === "Done for today. Next: Fri 12/11", [c, nx, p1]);
  ok("…nothing in the machines (laundry/), no jump, no bump, no caps touched", J(clone(w.get("laundry"))) === J(L0) && !wc.some(x => /laundry\/|jump|bump|caps/.test(x.replace(/laundryLine/g, ""))) && J((clone(w.get("laundryLine")) || {}).jump) === J(ln0.jump) && J((clone(w.get("laundryLine")) || {}).bump) === J(ln0.bump) && J((clone(w.get("laundryLine")) || {}).caps) === J(ln0.caps), wc);
  const again = save(A, "lli", "tw", t0); ok("the same line item again today: \"Already done today\"", again.none === true && again.msg === "Already done today", again);
}

// ── Tuesday ──
await go(w, 1, 7); await w.flush(); const t1 = isoN(1), day1 = clone(w.get("houseDay/" + t1)) || {};
ok("B · Tue: the Mop is not handed out (next Fri), the Dishes are (daily)", !(day1.plan || {}).k_mop && !!(day1.plan || {}).k_dsh, Object.keys(day1.plan || {}));
ok("D · nothing missed for Monday: no drop note, no \"— not done\" line, no −20% for the Mop, the Dishes or the Fish", !(day1.miss || {}).k_mop && !(day1.miss || {}).k_dsh && !/miss_h_(k_mop|k_dsh)|hdrop_[^"]*(k_mop|k_dsh)/.test(J(clone(w.get("routineLog"))) + J(clone(w.get("bank")))), day1.miss);
ok("E · (setup) Tue: the Rugs (Monday's, not done) still wait on Kid A's list from Monday; the Fridge still fits nobody", ((day1.plan || {}).k_rug || {}).since === t0 && !!(day1.over || day1.wait || {}).k_frg || (!!(day1.wait || {}).k_frg), { plan: day1.plan && day1.plan.k_rug, over: day1.over, wait: day1.wait });
await go(w, 1, 10);
{ const b = J(clone(w.get("bank"))); const r = save(A, "job", "k_rug", t0), f = save(A, "job", "k_frg", t0); await w.flush();
  ok("E · the Rugs marked done on Monday (the day that turn came due): off Kid A's list as done today, 0 ⭐", r.ok && r.off === "kid_a" && (row(B, "kid_a", "k_rug") || {}).done === true && (w.get("houseDay/" + t1 + "/done/k_rug") || {}).pts === 0 && J(clone(w.get("bank"))) === b, [r, row(B, "kid_a", "k_rug")]);
  ok("E · the Fridge (fit nobody since Monday) marked done Monday: \"Next: Mon 1/4\"", f.ok && f.msg === "Next: Mon 1/4" && job(w, "k_frg").lastDone === t0, f);
}
await go(w, 2, 7); await w.flush(); const t2 = isoN(2), day2 = clone(w.get("houseDay/" + t2)) || {};
ok("E · Wed: the Rugs and the Fridge end: not carried, not waiting, no drop note", !(day2.plan || {}).k_rug && !(day2.over || {}).k_frg && !(day2.wait || {}).k_frg && !(day2.wait || {}).k_rug && !(day2.miss || {}).k_rug && !(day2.miss || {}).k_frg, { plan: Object.keys(day2.plan || {}), over: day2.over, wait: day2.wait, miss: day2.miss });
ok("E · nothing taken and no \"— not done\" line for them, ever", !/miss_h_(k_rug|k_frg)|hdrop_[^"]*(k_rug|k_frg)/.test(J(clone(w.get("routineLog"))) + J(clone(w.get("bank")))));

console.log("\nC. a set day: the Sweep and the Tub (Thursdays, cover window 2 days)");
await go(w, 2, 10);
{ ok("(setup) the cover window for a once-a-week chore is 2 days", A.run("hdCoverN(hhJobs().k_swp)") === 2 && A.run("hdCoverN(hhJobs().k_tub)") === 2);
  const s = save(A, "job", "k_swp", t2), t = save(A, "job", "k_tub", t0); await w.flush();
  ok("the Sweep done Wed (1 day before Thursday): \"Its Thursday turn is covered\"", s.ok && s.msg === "Its Thursday turn is covered", s);
  ok("the Tub done Mon (3 days before): \"Still on Thursday\"", t.ok && t.msg === "Still on Thursday", t);
  const R = JSON.parse(runDay(A)), th = (R.find(x => x[0] === isoN(3)) || [0, []])[1];
  ok("🔭 Thursday in the look-ahead: the Tub, not the Sweep", th.indexOf("k_tub") >= 0 && th.indexOf("k_swp") < 0, th);
}
await go(w, 3, 7); await w.flush(); const day3 = clone(w.get("houseDay/" + isoN(3))) || {};
ok("Thu's stored plan: the Tub on Kid C's list, the Sweep not (covered, \"done Wed\"), no note for it", !!(day3.plan || {}).k_tub && !(day3.plan || {}).k_swp && !(day3.miss || {}).k_swp && A.run("JSON.stringify(hdCovered(" + J(isoN(3)) + ").map(function(c){ return c.id; }))").indexOf("k_swp") >= 0, Object.keys(day3.plan || {}));
{ // E · a weekly turn that has waited longer than its cover window (Monday's, still waiting Thursday): done on the day it came due → it ends
  const off = (iso, t) => A.run("(function(){ var h=hdLive; hdLive=function(d){ return d===" + J(t) + "?{plan:{k_rug:{who:'kid_a',since:" + J(t0) + "}}}:h(d); }; try{ var x=doneOnOff('k_rug',hhJobs().k_rug," + J(iso) + "," + J(t) + "); return x?x.where+':'+x.who:''; } finally{ hdLive=h; } })()");
  ok("E · Monday's Rugs still waiting on Thursday, marked done Monday (3 days back, past the 2-day cover): it ends, off Kid A's list", off(t0, isoN(3)) === "plan:kid_a", off(t0, isoN(3)));
  ok("E · …marked done the Sunday before that turn came due: it stays", off(isoN(-1), isoN(3)) === "", off(isoN(-1), isoN(3))); }
await go(w, 4, 7); await w.flush(); const day4 = clone(w.get("houseDay/" + isoN(4))) || {};
ok("B · Fri 12/11's stored plan: the Mop is back on Kid A's list (12/04 + 7)", ((day4.plan || {}).k_mop || {}).who === "kid_a", Object.keys(day4.plan || {}));
ok("B · …and on none of Tue, Wed, Thu", [1, 2, 3].every(n => !(((w.get("houseDay/" + isoN(n)) || {}).plan || {}).k_mop)));

console.log("\nC. before 12/07 (the missed-chores rules start): never covered");
{ const E = await mkW(IDX, HJS); await go(E.w, -5, 7); await E.w.flush(); await go(E.w, -5, 10);
  const s = save(E.A, "job", "k_swp", isoN(-5)); await E.w.flush();
  ok("Wed 12/02: the Sweep done that day (1 day before Thursday): \"Still on Thursday\"", s.ok && s.msg === "Still on Thursday", s);
  await go(E.w, -4, 7); await E.w.flush();
  ok("Thu 12/03's stored plan: the Sweep is on Kid A's list (no cover before 12/07)", !!(((E.w.get("houseDay/" + isoN(-4)) || {}).plan || {}).k_swp));
  // I · the old tap, for the same chore on the same kind of day: the same write
  await go(E.w, -4, 10); const m = E.w.mark(); E.A.run("ktDoneToday('k_oven');1"); await E.w.flush();
  ok("I · ktDoneToday (still there, nothing draws it) writes what ✓ Done… writes for today", J(writes(E.w, m)) === J(['update household/jobs/k_oven ["lastDone","lastBy"]']) && job(E.w, "k_oven").lastBy === "mom", writes(E.w, m));
}

console.log("\nK. no tap: the app before, byte for byte (the button aside)");
const Nn = await mkW(IDX, HJS), O = await mkW(B_IDX, B_HJS);
const VIEWS = [["rooms", ""], ["rooms", "kitchen"], ["rooms", "bath"], ["person", "kid_a"], ["person", "mom"], ["person", "dad"], ["kitchen", ""], ["laundry", ""], ["once", ""], ["review", ""], ["rot", ""]];
const pages = (S, dad) => { const o = {}; for (const [v, x] of VIEWS) { S.A.run("if(typeof krOpen!=='undefined') krOpen=" + (v === "kitchen" ? "{today:true,kinds:true}" : "{}") + ";hhView=" + J(v) + ";" + (v === "rooms" ? "hhRmSel=" + J(x) + ";" : v === "person" ? "hpSel=" + J(x) + ";" : "") + "hwDay='';1"); o[v + "|" + x] = page(S.A, "renderHousehold"); }
  o.momsDay = page(S.A, "renderMomsPlan"); o.llCard = html(S.A, "llCardHTML(true)"); S.Dd.run("dadUnlocked=" + (dad ? "true" : "false") + ";1"); o.dadsDay = page(S.Dd, "renderDadsDay"); o.kid = page(S.B, "renderMomsPlan"); return o; };
let pagesSame = true, pagesMsg = "", kidSame = true, threw = "";
for (let n = 0; n < 60; n++) {
  await go(Nn.w, n, 7); await go(O.w, n, 7);
  if (n === 0 || n === 4 || n === 31) { await go(Nn.w, n, 11); await go(O.w, n, 11);
    for (const dad of [false, true]) { const a = pages(Nn, dad), b = pages(O, dad); for (const k of Object.keys(a)) { if (/^threw/.test(a[k]) || /^threw/.test(b[k])) threw = threw || k + ": " + a[k].slice(0, 80) + " / " + b[k].slice(0, 80);
      if (noBtn(a[k]) !== noBtn(b[k])) { pagesSame = false; pagesMsg = pagesMsg || (k + " on day " + n); } } if (a.kid !== b.kid) kidSame = false; } }
}
ok("every Household page (every room, Whole house, By person, Kitchen, Laundry, Once, Review, Turns), Mom's Day, Dad's Day (locked and with his code), the laundry card — days 0, 4, 31: the app before's, the button aside", pagesSame && !threw, pagesMsg || threw);
ok("…a kid's device: the same, byte for byte", kidSame);
ok("…and the buttons were there on Mom's (and missing on the app before's)", has(pages(Nn, true)["kitchen|"], "job", "k_oven") && /ktDoneToday/.test(pages(O, true)["kitchen|"]));
const hdA = clone(Nn.w.get("houseDay")) || {}, hdB = clone(O.w.get("houseDay")) || {};
ok("60 days of stored plans (houseDay): byte for byte", J(hdA) === J(hdB) && Object.keys(hdA).length >= 55, [Object.keys(hdA).length, Object.keys(hdB).length]);
ok("…and the whole database after 60 days", root(Nn.w) === root(O.w));

console.log("\nL. an older index.html (no DONEON) with this house.js");
{ const Q = O.w.boot("Q", "devQ", { mom: true }), Q0 = O.w.boot("Q0", "devQ0", { mom: true }); await O.w.flush(); for (const q of [Q, Q0]) q.run(CAP + ";rlHistReady=function(){ return true; };1"); Q.run(HJS); Q0.run(B_HJS); await O.w.flush(60000);   // two new Mom devices on the old index.html: this house.js and the old one
  let same = true, msg = "", thr = "";
  const a = pages({ A: Q, B: O.B, Dd: O.Dd }, false), b = pages({ A: Q0, B: O.B, Dd: O.Dd }, false); for (const k of Object.keys(a)) { if (/^threw/.test(a[k])) thr = thr || k; if (a[k] !== b[k]) { same = false; msg = msg || k; } }
  ok("every page draws, nothing thrown, byte for byte the old house.js's", same && !thr && a["rooms|"].length > 1000, msg || thr);
  ok("…no button anywhere (index.html has no DONEON)", !Object.keys(a).some(k => /data-doneon/.test(a[k])) && Q.run("typeof doneOnBtn") === "undefined");
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
