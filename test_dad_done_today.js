/*
 * test_dad_done_today.js — DADDONE: Dad gets Mom's "✓ Done today" on chores, on his own link and only after his code. Her answer
 * 2026-11-30 to "Give Dad the ✓ Done today button on chores too, behind his code?": "Yes, with his code". index.html ktDoneOk() is the
 * one gate the tap checks (Mom, or _kioskD()&&dadAwardOk() — ckOk's gate); ktDoneToday writes Mom's own targeted update
 * household/jobs/<id> {lastDone, lastBy}, with lastBy "dad" for Dad. Where Dad's button is DRAWN waits on her pick (the button lives on
 * Household ▸ 🍳 Kitchen, a page his link cannot open), so nothing new is drawn anywhere yet — checked below, byte for byte.
 * The WHOLE app runs per device (test_fixtures/house_world.js) on a made-up family (kid_a … kid_d), plan ON, the clock moved from
 * Mon 12/07 to Mon 12/14:  kid_a 🪣 Mop the kitchen floor (every 7 days, due Mon 12/07, not done: it waits) · kid_a 🧽 Sweep under the
 * table (Tuesdays: a done Monday covers it) · kid_b 🧊 Wipe out the fridge (every 28 days, too long for her: fits nobody).
 *   A  Mom = the app before: her Kitchen tab, Household page and writes byte for byte; her toast
 *   B  Dad's link + his code: the gate opens; the tap writes household/jobs/<id> {lastDone: today, lastBy: "dad"} and nothing else
 *   C  Dad's link, locked: the gate is shut; the tap writes nothing; his Day (locked and unlocked) = the app before's, byte for byte
 *   D  the Dad code on a device not on his link · a kid's device · a plain viewer: the tap writes nothing
 *   E  ?dryrun=1, Dad with his code: nothing reaches the database
 *   F  the same taps by Dad and by Mom: the whole database afterwards is the same but for lastBy — stars, bank, Click-off Log, the
 *      plan's turns / waits / drop notes (hdCarryM · HDDONEEND), COVERED, the 📒 Ledger, the kid's own row and its pay; the card's
 *      History line says "by Dad" in place of "by Mom"
 * "The app before" = DDT_BEFORE_SRC (default: the tree under test) with DADDONE taken out. DDT_INDEX = another copy to test (a planted
 * fault); point DDT_BEFORE_SRC at the clean index.html then, so a fault fails a check here and never the harness.
 *   run: node test_dad_done_today.js
 */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os");
const W = require(path.join(__dirname, "test_fixtures", "house_world.js"));
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 900) + ")" : "")); } };
const J = x => JSON.stringify(x), clone = x => x == null ? x : JSON.parse(J(x));
const IDX = process.env.DDT_INDEX || path.join(__dirname, "index.html"), HJS = fs.readFileSync(path.join(__dirname, "house.js"), "utf8");

// ── the app before: DADDONE taken out (each piece exactly once) ──
const R = (s, a, b, l) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("test_dad_done_today: the app before cannot be built — " + l + " found " + n + "×"); return s.replace(a, () => b); };
const BASE_IDX = (() => { let s = fs.readFileSync(process.env.DDT_BEFORE_SRC || IDX, "utf8");
  const re = /^\/\/ DADDONE_START[^\n]*\n[\s\S]*?^\/\/ DADDONE_END\n/m;
  if ((s.match(new RegExp(re.source, "gm")) || []).length !== 1) throw new Error("test_dad_done_today: the app before cannot be built — the DADDONE block");
  s = s.replace(re, "");
  s = R(s, 'function ktDoneToday(id){ if(!ktDoneOk()) return; const j=hhJobs()[id]; if(!j) return; const t=_hhIsoLocal(Date.now()), by=ktDoneBy();   // DADDONE\n  j.lastDone=t; j.lastBy=by; householdOnValue(householdData); if(_hhWrite()) db.ref("household/jobs/"+id).update({lastDone:t,lastBy:by});',
    'function ktDoneToday(id){ if(typeof momHere==="function"&&!momHere()) return; const j=hhJobs()[id]; if(!j) return; const t=_hhIsoLocal(Date.now());\n  j.lastDone=t; j.lastBy="mom"; householdOnValue(householdData); if(_hhWrite()) db.ref("household/jobs/"+id).update({lastDone:t,lastBy:"mom"});', "ktDoneToday");
  if (/DADDONE|ktDoneOk|ktDoneBy/.test(s)) throw new Error("test_dad_done_today: the app before still has DADDONE");
  const t = path.join(os.tmpdir(), "dad_done_today_before_" + process.pid + ".html"); fs.writeFileSync(t, s); return t; })();
console.log("(the app before: " + (process.env.DDT_BEFORE_SRC ? "DDT_BEFORE_SRC" : "the tree under test") + " with DADDONE taken out" + (process.env.DDT_INDEX ? "; under test: DDT_INDEX" : "") + ")");

const dOf = n => new Date(2026, 11, 7 + n), isoN = n => { const d = dOf(n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const go = (w, n, h) => { const d = dOf(n); return w.at(d.getFullYear(), d.getMonth() + 1, d.getDate(), h == null ? 7 : h, 0); };
const KJ = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "cleaning", room: "kitchen", verdict: "", note: "", level: 1, minutes: 10, slot: "chores" }, o);
const FAM = () => ({
  k_mop: KJ({ label: "Mop the kitchen floor", emoji: "🪣", who: "kid_a", cad: "7d", pts: 10, order: 1, lastDone: "2026-11-30" }),
  k_swp: KJ({ label: "Sweep under the table", emoji: "🧽", who: "kid_a", cad: "wk:1", pts: 10, order: 2, lastDone: "2026-12-01" }),
  k_frg: KJ({ label: "Wipe out the fridge", emoji: "🧊", who: "kid_b", cad: "28d", pts: 10, order: 1, minutes: 30, lastDone: "2026-11-09" }),
  k_dsh: KJ({ label: "Dishes", emoji: "🍽", who: "kid_a", cad: "daily", pts: 5, order: 0, minutes: 5 })
});
const PE = () => ({ kid_a: { school: 60, weekend: 60 }, kid_b: { school: 20, weekend: 20 }, kid_c: { school: 30, weekend: 30 }, kid_d: { school: 0, weekend: 0 }, mom: { school: 0, weekend: 0 }, dad: { school: 0, weekend: 0 } });
const CAP = "globalThis.__pop='';document.body.insertAdjacentHTML=function(p,h){ globalThis.__pop=h; };globalThis.__toast=[];gwShowToast=function(m){ __toast.push(m); };mwToast=function(m){ __toast.push(m); };tab='moms-plan';confirm=function(){ return true; };HA_LS.setItem('ha_ledger_hello','1');1";
async function mkW(index) {
  const w = await W.world({ index, household: { jobs: FAM(), people: PE(), meta: { takeover: 1, engine: { mode: "on", on: "2026-11-23" } } }, tree: { config: clone(W.FX.db.config) } });
  const A = w.boot("A", "devA", { mom: true }), B = w.boot("B", "devB"), Dd = w.boot("D", "devD");
  Dd.run("HA_LS.setItem('ha_kiosk','dad');1");
  for (const d of [A, B, Dd]) { d.run(CAP); d.run(HJS); }
  await w.flush(); return { w, A, B, Dd };
}
// every write since a mark, as "op path keys" (reads and listeners left out)
const writes = (w, m) => w.since(m).filter(e => !/^(get|once|on|off|read)/.test(String(e.op || ""))).map(e => e.op + " " + e.path + " " + J(e.keys || ""));
const page = (d, f) => { d.run("globalThis.__el={innerHTML:'',style:{},appendChild(){},querySelector(){ return null; },querySelectorAll(){ return []; }};1"); try { d.run(f + "(__el);1"); } catch (e) { return "threw " + e.message; } return d.run("__el.innerHTML"); };
const kitchen = d => d.run("(function(){ try{ return hhKitchenHTML(); }catch(e){ return 'threw '+e.message; } })()");
const housePg = d => { d.run("hhView='kitchen';1"); return page(d, "renderHousehold"); };
const job = (w, id) => clone(w.get("household/jobs/" + id));
const onList = (d, kid, id) => d.run("(function(){ const d0=day; day=_todayDay; try{ return (rtStepsFor('chores'," + J(kid) + ",false,day)||[]).some(function(x){ return x&&x.house===" + J(id) + "&&x.cad!=='none'; }); } finally{ day=d0; } })()");
const tick = (d, kid, id) => d.run("(function(){ day=_todayDay; const i=(rtStepsFor('chores'," + J(kid) + ",false,day)||[]).findIndex(function(x){ return x&&x.house===" + J(id) + "&&x.cad!=='none'; }); if(i<0) return -1; toggleRtStep('chores'," + J(kid) + ",i); return i; })()");
const ledger = (d, kid) => { const o = []; for (let k = -1; k <= 0; k++) { try { o.push(JSON.parse(d.run("JSON.stringify(lgDayData(" + J(kid) + "," + k + "))"))); } catch (e) { o.push("threw " + e.message); } } return o; };
const hist = (d, id) => d.run("(function(){ try{ return hoHistHTML(" + J(id) + "); }catch(e){ return 'threw '+e.message; } })()");
const tapAs = (d, ids) => d.run("__toast=[];" + ids.map(id => "ktDoneToday(" + J(id) + ");").join("") + "1");
// the whole database, lastBy put to one name (the only field Dad's tap is meant to change)
// (also a kid tick's undo record, houseDay/<iso>/done/<id>/prev.lastBy: an un-tick puts the grown-up's name back)
const lbNorm = o => { if (o && typeof o === "object") Object.keys(o).forEach(k => { if (k === "lastBy" && o[k] === "dad") o[k] = "mom"; else lbNorm(o[k]); }); return o; };
const dbNorm = w => lbNorm(clone(w.db.tree.root) || {});
const firstDiff = (a, b, p) => { p = p || ""; if (J(a) === J(b)) return null; if (!a || !b || typeof a !== "object" || typeof b !== "object") return [p, a, b]; for (const k of new Set(Object.keys(a).concat(Object.keys(b)))) { const d = firstDiff(a[k], b[k], p + "/" + k); if (d) return d; } return [p, "?", "?"]; };

// the story, run per world: Mon 12/07 10:00 who taps ✓ on the Sweep; Tue 12/08 10:00 ✓ on the Mop and the Fridge; Kid A ticks her Mop
// row at 16:00 Tuesday anyway; the builds run to Mon 12/14 (the ledger read Wednesday 9:00).
async function story(index, who) { const S = await mkW(index), { w, A, B, Dd } = S, r = { S };
  const tapper = who === "dad" ? Dd : A; if (who === "dad") Dd.run("dadUnlocked=true;1");
  await go(w, 0, 7); await w.flush(); await go(w, 0, 10); let m = w.mark(); tapAs(tapper, ["k_swp"]); await w.flush(); r.monW = writes(w, m);
  await go(w, 1, 7); await w.flush(); r.tue = clone(w.get("houseDay/" + isoN(1))) || {};
  await go(w, 1, 10); m = w.mark(); tapAs(tapper, ["k_mop", "k_frg"]); await w.flush(); r.tueW = writes(w, m); r.toast = tapper.run("JSON.stringify(__toast)");
  r.rowAfter = onList(B, "kid_a", "k_mop"); r.kitA = kitchen(A); r.pageA = housePg(A); r.histA = [hist(A, "k_mop"), hist(A, "k_frg")];
  await go(w, 1, 16); r.t = tick(B, "kid_a", "k_mop"); await w.flush(); r.paid = (((w.get("houseDay/" + isoN(1)) || {}).done || {}).k_mop || {}).pts;
  for (let n = 2; n <= 7; n++) { await go(w, n, 7); await w.flush(); if (n === 2) { await go(w, 2, 9); r.led = [ledger(A, "kid_a"), ledger(A, "kid_b")]; } }
  r.db = dbNorm(w); r.bank = clone(w.get("bank")); return r; }

(async () => {
console.log("\n── A · Mom: the app before's, byte for byte ──");
const N = await story(IDX, "mom"), O = await story(BASE_IDX, "mom");
ok("(setup) Tue 12/08 7:00: the Mop waits on Kid A's list, the Fridge fit nobody, the Sweep is not handed out (covered by Monday's ✓)", !!(N.tue.plan || {}).k_mop && !!(N.tue.over || {}).k_frg && !(N.tue.plan || {}).k_swp, { plan: Object.keys(N.tue.plan || {}), over: Object.keys(N.tue.over || {}) });
ok("Mom's ✓ Done today writes household/jobs/<id> {lastDone, lastBy} only — Monday once, Tuesday twice — as the app before", J(N.monW) === J(O.monW) && J(N.tueW) === J(O.tueW) && J(N.tueW) === J(["update household/jobs/k_mop [\"lastDone\",\"lastBy\"]", "update household/jobs/k_frg [\"lastDone\",\"lastBy\"]"]), [N.monW, N.tueW, O.tueW]);
ok("…with the values the app before wrote: lastDone 2026-12-08, lastBy \"mom\"", J(job(N.S.w, "k_frg")) === J(job(O.S.w, "k_frg")) && job(N.S.w, "k_frg").lastBy === "mom" && job(N.S.w, "k_frg").lastDone === "2026-12-08", [job(N.S.w, "k_frg"), job(O.S.w, "k_frg")]);
ok("her toasts: the app before's (\"✓ … — done today\")", N.toast === O.toast && /✓ Mop the kitchen floor — done today/.test(N.toast), [N.toast, O.toast]);
ok("her 🍳 Kitchen tab (hhKitchenHTML) with the ✓ Done today buttons: byte for byte the app before's", N.kitA === O.kitA && /ktDoneToday\('k_frg'\)/.test(N.kitA) && !/^threw/.test(N.kitA), [N.kitA.length, O.kitA.length]);
ok("her Household page on 🍳 Kitchen (renderHousehold): byte for byte the app before's", N.pageA === O.pageA && N.pageA.length > 1000, [N.pageA.length, O.pageA.length]);
ok("everything afterwards (the database to Mon 12/14, the 📒 Ledger, the kid's row and pay): the app before's", J(N.db) === J(O.db) && J(N.led) === J(O.led) && N.rowAfter === O.rowAfter && N.paid === O.paid, firstDiff(N.db, O.db));

console.log("\n── B · Dad's link with his code: the gate opens, the tap writes his ✓ ──");
const D = await story(IDX, "dad");
ok("Dad's device: his link, not Mom, his code in → ktDoneOk() true, ktDoneBy() \"dad\"", D.S.Dd.run("_kioskD()") === true && D.S.Dd.run("momHere()") === false && D.S.Dd.run("typeof ktDoneOk==='function'&&ktDoneOk()") === true && D.S.Dd.run("typeof ktDoneBy==='function'&&ktDoneBy()") === "dad");
ok("his tap writes household/jobs/<id> {lastDone, lastBy} only — the same paths and keys as Mom's", J(D.monW) === J(N.monW) && J(D.tueW) === J(N.tueW), [D.monW, D.tueW]);
ok("…lastDone = the tap's day, lastBy = \"dad\" (the Fridge 12/08, the Sweep 12/07; the Mop's is Kid A's own tick since, and its undo record keeps \"dad\")", job(D.S.w, "k_frg").lastBy === "dad" && job(D.S.w, "k_frg").lastDone === "2026-12-08" && job(D.S.w, "k_swp").lastBy === "dad" && job(D.S.w, "k_swp").lastDone === "2026-12-07" && ((((D.S.w.get("houseDay/2026-12-08") || {}).done || {}).k_mop || {}).prev || {}).lastBy === "dad", [job(D.S.w, "k_frg"), job(D.S.w, "k_swp")]);
ok("his toast is Mom's words", D.toast === N.toast, [D.toast, N.toast]);
ok("the app before: the same tap from Dad's link with his code wrote nothing (the gap this fills)", await (async () => { const S = await mkW(BASE_IDX); S.Dd.run("dadUnlocked=true;1"); await go(S.w, 1, 10); await S.w.flush(); const m = S.w.mark(); tapAs(S.Dd, ["k_frg"]); await S.w.flush(); return writes(S.w, m).length === 0; })());

console.log("\n── C · Dad's link without his code: refused; his Day unchanged ──");
{ const { w, A, Dd } = N.S, Oo = O.S;
  for (const d of [Dd, Oo.Dd]) d.run("dadUnlocked=false;1");
  ok("ktDoneOk() false on his link with the code not in", Dd.run("ktDoneOk()") === false);
  const j0 = J(job(w, "k_frg")), m = w.mark(); tapAs(Dd, ["k_frg", "k_mop"]); await w.flush();
  ok("…the tap: zero writes, the row as it was, no toast", writes(w, m).length === 0 && J(job(w, "k_frg")) === j0 && Dd.run("__toast.length") === 0, writes(w, m));
  ok("…his local copy is untouched too (no lastBy \"dad\" drawn anywhere on his device)", Dd.run("JSON.stringify(hhJobs().k_frg.lastBy||null)") !== '"dad"');
  ok("his Day, locked: byte for byte the app before's (nothing new is drawn while the door waits on her pick)", page(Dd, "renderDadsDay") === page(Oo.Dd, "renderDadsDay") && page(Dd, "renderDadsDay").length > 1000);
  for (const d of [Dd, Oo.Dd]) d.run("dadUnlocked=true;1");
  ok("his Day, his code in: byte for byte the app before's", page(Dd, "renderDadsDay") === page(Oo.Dd, "renderDadsDay"));
  Dd.run("dadLock();1"); const m2 = w.mark(); tapAs(Dd, ["k_frg"]); await w.flush();
  ok("after 🔒 Lock (dadLock): refused again, zero writes", Dd.run("ktDoneOk()") === false && writes(w, m2).length === 0);
  ok("Mom's device: ktDoneOk() true, ktDoneBy() \"mom\"", A.run("ktDoneOk()") === true && A.run("ktDoneBy()") === "mom");
}

console.log("\n── D · the code without the link, a kid, a plain viewer: nothing ──");
{ const { w, B } = N.S; const P = w.boot("P", "devP"); await w.flush(); P.run(CAP); P.run(HJS); await w.flush();
  ok("the plain device: not Mom, not Dad's link", P.run("momHere()") === false && P.run("_kioskD()") === false);
  for (const [nm, d, js] of [["the Dad code typed on a device not on his link", P, "dadUnlocked=true;"], ["a plain viewer", P, "dadUnlocked=false;"], ["a kid's device (Kids' Corner on Kid A)", B, "kcKid='kid_a';dadUnlocked=false;"], ["a kid's device with the Dad code typed", B, "kcKid='kid_a';dadUnlocked=true;"]]) {
    d.run(js + "1"); const j0 = J(job(w, "k_frg")), m = w.mark(); tapAs(d, ["k_frg", "k_mop", "k_swp"]); await w.flush();
    ok(nm + ": ktDoneOk() false; the tap writes nothing, the row as it was", d.run("ktDoneOk()") === false && writes(w, m).length === 0 && J(job(w, "k_frg")) === j0 && d.run("__toast.length") === 0, writes(w, m));
  }
  B.run("kcKid=null;dadUnlocked=false;1");
}

console.log("\n── E · dryrun: nothing reaches the database ──");
{ const { w } = N.S; const Dr = w.boot("Dr", "devDr"); await w.flush(); Dr.run(CAP); Dr.run("HA_LS.setItem('ha_kiosk','dad');HA_LS.setItem('ha_dryrun','1');dadUnlocked=true;1"); await w.flush();
  const j0 = J(job(w, "k_frg")), m = w.mark(); tapAs(Dr, ["k_frg"]); await w.flush();
  ok("?dryrun=1, Dad with his code: the tap runs on that screen (its toast), zero writes, the database row unchanged", Dr.run("_dryRun()") === true && Dr.run("ktDoneOk()") === true && Dr.run("__toast.length") === 1 && writes(w, m).length === 0 && J(job(w, "k_frg")) === j0, writes(w, m));
}

console.log("\n── F · Dad's ✓ has exactly Mom's effect ──");
ok("the whole database to Mon 12/14 (stars, bank, Click-off Log, houseDay turns / waits / drop notes / covered): Dad's = Mom's, lastBy aside", J(D.db) === J(N.db), firstDiff(D.db, N.db));
ok("the Star Bank, every line: the same", J(D.bank) === J(N.bank));
ok("(setup) no drop note, \"— not done\" or −% for the Mop or the Fridge after the ✓ (HDDONEEND), in both", ["k_mop", "k_frg"].every(id => { for (let n = 0; n <= 7; n++) { const day = ((D.db.houseDay || {})[isoN(n)] || {}); if ((day.miss || {})[id]) return false; } return true; }) && !J(D.bank || {}).match(/hdrop_[^"]*_(k_mop|k_frg)"/), Object.keys(((D.db.houseDay || {})[isoN(2)] || {}).miss || {}));
ok("(setup) the Sweep was not handed out Tuesday (COVERED by the Monday ✓), in both", !((((D.db.houseDay || {})[isoN(1)] || {}).plan || {}).k_swp) && !((((N.db.houseDay || {})[isoN(1)] || {}).plan || {}).k_swp));
ok("the 📒 Ledger (Kid A, Kid B; Wednesday and the day before): the same", J(D.led) === J(N.led) && !/threw/.test(J(D.led)), firstDiff(D.led, N.led));
ok("the kid's own row after the grown-up's ✓ (left as it is): still on Kid A's list and tickable, pays " + N.paid + " — the same", D.rowAfter === N.rowAfter && D.t >= 0 && N.t >= 0 && D.paid === N.paid, [D.rowAfter, N.rowAfter, D.paid, N.paid]);
ok("Mom's Kitchen tab after Dad's ✓: the same as after her own (the need meters reset alike)", D.kitA === N.kitA);
ok("the one difference: the chore card's History line says \"by Dad\" where Mom's says \"by Mom\"", /Last checked off 12\/8 by Dad/.test(D.histA[1]) && /Last checked off 12\/8 by Mom/.test(N.histA[1]) && D.histA[1].replace("by Dad", "by Mom") === N.histA[1], [D.histA[1], N.histA[1]]);

try { fs.unlinkSync(BASE_IDX); } catch (e) {}
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); try { fs.unlinkSync(BASE_IDX); } catch (x) {} process.exit(1); });
