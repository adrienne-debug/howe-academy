/*
 * test_dad_done_today.js — DADDONE: Dad gets Mom's "✓ Done today" on chores, on his own link and only after his code. Her answer
 * 2026-11-30 to "Give Dad the ✓ Done today button on chores too, behind his code?": "Yes, with his code". index.html ktDoneOk() is the
 * one gate the tap checks (Mom, or _kioskD()&&dadAwardOk() — ckOk's gate); ktDoneToday writes Mom's own targeted update
 * household/jobs/<id> {lastDone, lastBy}, with lastBy "dad" for Dad. Mom's button lives on Household ▸ 🍳 Kitchen, a page his link cannot
 * open; her pick 2026-11-30 ("A, on his Day"): his is drawn by ktDadCardHTML in his Day's 🍳 This week section — "🧊 Every few weeks —
 * kitchen", the ktAskRows rows, ✓ Done today on each with his code, look-only + one grey line without it, on his link only.
 * The WHOLE app runs per device (test_fixtures/house_world.js) on a made-up family (kid_a … kid_d), plan ON, the clock moved from
 * Mon 12/07 to Mon 12/14:  kid_a 🪣 Mop the kitchen floor (every 7 days, due Mon 12/07, not done: it waits) · kid_a 🧽 Sweep under the
 * table (Tuesdays: a done Monday covers it) · kid_b 🧊 Wipe out the fridge (every 28 days, too long for her: fits nobody).
 *   A  Mom = the app before: her Kitchen tab, Household page and writes byte for byte; her toast
 *   B  Dad's link + his code: the gate opens; the tap writes household/jobs/<id> {lastDone: today, lastBy: "dad"} and nothing else
 *   C  Dad's link, locked: the gate is shut; the tap writes nothing; his Day (locked and unlocked) = the app before's, byte for byte
 *   D  the Dad code on a device not on his link · a kid's device · a plain viewer: the tap writes nothing
 *   E  ?dryrun=1, Dad with his code: nothing reaches the database
 *   H  the card: with his code (a button per row, the right rows in the right order), locked (look-only + the line), absent for Mom's
 *      view of Dad's Day / Mom mode on his device / a kid / a plain viewer / the code without the link / no rows; the drawn button is
 *      the gated tap; after a tap the card redraws (the row → "done today", after the due ones); every other page byte for byte
 *   F  the same taps by Dad and by Mom: the whole database afterwards is the same but for lastBy — stars, bank, Click-off Log, the
 *      plan's turns / waits / drop notes (hdCarryM · HDDONEEND), COVERED, the 📒 Ledger, the kid's own row and its pay; the card's
 *      History line says "by Dad" in place of "by Mom"
 * "The app before" = DDT_BEFORE_SRC (default: the tree under test) with DADDONE taken out. DDT_INDEX = another copy to test (a planted
 * fault); point DDT_BEFORE_SRC at the clean index.html then, so a fault fails a check here and never the harness.
 *   run: node test_dad_done_today.js
 */
"use strict";
require("./test_fixtures/dad_five_out.js").first();   // the five things on Dad's page (2026-12-28: "Dad's controls", Paid, medicine, food) are taken out first: this file compares with an older app; test_dad_five.js checks them
require("./test_fixtures/chore_remove_out.js").first();   // CHOREREMOVE (✕ Remove on each chore, 2026-12-27) is taken out first: this file compares with an older app; test_chore_remove.js checks the button
const fs = require("fs"), path = require("path"), os = require("os");
const W = require(path.join(__dirname, "test_fixtures", "house_world.js"));
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 900) + ")" : "")); } };
const J = x => JSON.stringify(x), clone = x => x == null ? x : JSON.parse(J(x));
// DONEON (✓ Done…, 2026-12-04) replaces the two ✓ Done today buttons this file checks, on the same gate: it is taken out of the tree
// first (its own test, test_done_on_a_date.js, checks it), so this file keeps checking DADDONE as it was built.
const DOA = require(path.join(__dirname, "test_fixtures", "done_on_a_date_out.js")), doaOut = s => /^\/\/ DONEON_START/m.test(s) ? DOA.outIndex(s) : s;
const IDX = (() => { const f = path.join(os.tmpdir(), "ddt_doa_" + process.pid + ".html"); fs.writeFileSync(f, doaOut(fs.readFileSync(process.env.DDT_INDEX || path.join(__dirname, "index.html"), "utf8")));
  process.on("exit", () => { try { fs.unlinkSync(f); } catch (e) {} }); return f; })();
const HJS = (s => /^\/\/ DONEON_UI_START/m.test(s) ? DOA.outHouse(s) : s)(fs.readFileSync(path.join(__dirname, "house.js"), "utf8"));

// ── the app before: DADDONE taken out (each piece exactly once) ──
const R = (s, a, b, l) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error("test_dad_done_today: the app before cannot be built — " + l + " found " + n + "×"); return s.replace(a, () => b); };
const CPX = require(path.join(__dirname, "test_fixtures", "chore_pause_out.js"));   // CHOREPAUSE (2026-12-04) uses DADDONE's gate (ktDoneOk / ktDoneBy): taken out first (its own test checks it)
const BASE_IDX = (() => { let s = CPX.out(doaOut(fs.readFileSync(process.env.DDT_BEFORE_SRC || IDX, "utf8")));
  const re = /^\/\/ DADDONE_START[^\n]*\n[\s\S]*?^\/\/ DADDONE_END\n/m;
  if ((s.match(new RegExp(re.source, "gm")) || []).length !== 1) throw new Error("test_dad_done_today: the app before cannot be built — the DADDONE block");
  s = s.replace(re, "");
  const re2 = /^\/\/ DADDONE_CARD_START[^\n]*\n[\s\S]*?^\/\/ DADDONE_CARD_END\n/m;   // the card, its own block after KITCHEN_ASK_END
  if ((s.match(new RegExp(re2.source, "gm")) || []).length !== 1) throw new Error("test_dad_done_today: the app before cannot be built — the DADDONE_CARD block");
  s = s.replace(re2, "");
  s = R(s, 'function ktDoneToday(id){ if(!ktDoneOk()) return; const j=hhJobs()[id]; if(!j) return; const t=_hhIsoLocal(Date.now()), by=ktDoneBy();   // DADDONE\n  j.lastDone=t; j.lastBy=by; householdOnValue(householdData); if(_hhWrite()) db.ref("household/jobs/"+id).update({lastDone:t,lastBy:by});',
    'function ktDoneToday(id){ if(typeof momHere==="function"&&!momHere()) return; const j=hhJobs()[id]; if(!j) return; const t=_hhIsoLocal(Date.now());\n  j.lastDone=t; j.lastBy="mom"; householdOnValue(householdData); if(_hhWrite()) db.ref("household/jobs/"+id).update({lastDone:t,lastBy:"mom"});', "ktDoneToday");
  s = R(s, '  try{ if(typeof ktDadCardHTML==="function"){ const _kd=ktDadCardHTML(); if(_kd) h+=\'<div style="margin:10px 12px 0">\'+_kd+\'</div>\'; } }catch(e){}   // DADDONE: his ✓ Done today card (his link only)\n', "", "the card's hook");
  if (/DADDONE|ktDoneOk|ktDoneBy|ktDadCardHTML/.test(s)) throw new Error("test_dad_done_today: the app before still has DADDONE");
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
const kitchen = d => d.run("(function(){ try{ return typeof hhKitchenHTML==='function'?hhKitchenHTML():(krOpen={today:true,kinds:true},krRoomHTML('kitchen')); }catch(e){ return 'threw '+e.message; } })()");   // KITCHENROOM (2026-12-05): the chip's rows now sit on 🗺 Rooms ▸ Kitchen
const housePg = d => { d.run("hhView='kitchen';1"); return page(d, "renderHousehold"); };
const job = (w, id) => clone(w.get("household/jobs/" + id));
const onList = (d, kid, id) => d.run("(function(){ const d0=day; day=_todayDay; try{ return (rtStepsFor('chores'," + J(kid) + ",false,day)||[]).some(function(x){ return x&&x.house===" + J(id) + "&&x.cad!=='none'; }); } finally{ day=d0; } })()");
const tick = (d, kid, id) => d.run("(function(){ day=_todayDay; const i=(rtStepsFor('chores'," + J(kid) + ",false,day)||[]).findIndex(function(x){ return x&&x.house===" + J(id) + "&&x.cad!=='none'; }); if(i<0) return -1; toggleRtStep('chores'," + J(kid) + ",i); return i; })()");
const ledger = (d, kid) => { const o = []; for (let k = -1; k <= 0; k++) { try { o.push(JSON.parse(d.run("JSON.stringify(lgDayData(" + J(kid) + "," + k + "))"))); } catch (e) { o.push("threw " + e.message); } } return o; };
const hist = (d, id) => d.run("(function(){ try{ return hoHistHTML(" + J(id) + "); }catch(e){ return 'threw '+e.message; } })()");
const CARD = d => d.run("(function(){ try{ return ktDadCardHTML(); }catch(e){ return 'threw '+e.message; } })()");
const LOCKLINE = /🔒 Put your code in under Star controls to mark one done today\./;
// the page minus his card — and minus the jump row's "🍳 This week" button, which STICKYSTACK adds because the section now has something
const JUMP = '<button class="ss-jb" onclick="ssJumpTo(\'ask\')">🍳 This week</button>';
// and minus the section's own frame (its ⋮⋮ grip), which STICKYSTACK draws only around a section with something in it
const FRAME = /<div class="ss-sec" data-ss="ask" id="ss-ask"><span class="ss-grip" onpointerdown="ssDown\(event,'ask','dad'\)" title="Hold and drag to move this section">⋮⋮<\/span><\/div>/;
const noCard = (d, h) => { const c = CARD(d); return c ? h.split('<div style="margin:10px 12px 0">' + c + '</div>').join("").split(JUMP).join("").replace(FRAME, "") : h; };
const cardRows = c => String(c).split('<div style="display:flex;align-items:center;gap:7px;padding:5px 0;border-top:1px solid #eef2f0;font-size:12.5px">').slice(1).map(r => { r = r.split("</div>")[0];
  const lab = (/<span style="flex:1;font-weight:700">([^<]*)<\/span>/.exec(r) || [])[1] || "", note = ((/<span style="font-size:10.5px;color:#6b6560">(.*?)<\/span>(?=<button|$)/.exec(r) || [])[1] || "").replace(/<[^>]+>/g, ""), b = (/onclick="(ktDoneToday\('[^']*'\))"/.exec(r) || [])[1] || ""; return [lab, note, b]; });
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
ok("her kitchen rows (🗺 Rooms ▸ Kitchen's folds, once the 🍳 Kitchen chip) with the ✓ Done today buttons: byte for byte the app before's", N.kitA === O.kitA && /ktDoneToday\('k_frg'\)/.test(N.kitA) && !/^threw/.test(N.kitA), [N.kitA.length, O.kitA.length]);
ok("her Household page from the old 🍳 Kitchen way in (renderHousehold): byte for byte the app before's", N.pageA === O.pageA && N.pageA.length > 1000, [N.pageA.length, O.pageA.length]);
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
  ok("his Day, locked: the app before's plus the card (look-only, the line), nothing else", noCard(Dd, page(Dd, "renderDadsDay")) === page(Oo.Dd, "renderDadsDay") && page(Dd, "renderDadsDay").length > 1000 && LOCKLINE.test(page(Dd, "renderDadsDay")) && !/ktDoneToday/.test(page(Dd, "renderDadsDay")));
  for (const d of [Dd, Oo.Dd]) d.run("dadUnlocked=true;1");
  ok("his Day, his code in: the app before's plus the card (its buttons), nothing else", noCard(Dd, page(Dd, "renderDadsDay")) === page(Oo.Dd, "renderDadsDay") && /ktDoneToday\('k_/.test(page(Dd, "renderDadsDay")));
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

console.log("\n── H · his card in 🍳 This week ──");
{ const H = await mkW(IDX), HB = await mkW(BASE_IDX); for (const S of [H, HB]) { await go(S.w, 0, 10); await S.w.flush(); }
  const { w, A, B, Dd } = H, P = w.boot("P", "devP"); await w.flush(); P.run(CAP); P.run(HJS);
  const P0 = HB.w.boot("P", "devP"); await HB.w.flush(); P0.run(CAP); P0.run(HJS);
  const want = JSON.parse(Dd.run("JSON.stringify(ktAskRows().map(function(r){ return [r.id,r.kind]; }))"));
  ok("(setup) Mon 12/07: the kitchen's every-few-weeks rows are the Mop (7 days) and the Fridge (28 days), both due; not the Sweep (Tuesdays) or Dishes (daily)", J(want.map(x => x[0]).sort()) === J(["k_frg", "k_mop"]) && want.every(x => x[1] === "due"), want);
  // locked
  Dd.run("dadUnlocked=false;1"); HB.Dd.run("dadUnlocked=false;1"); let c = CARD(Dd), rows = cardRows(c);
  ok("his link, code not in: the card \"🧊 Every few weeks — kitchen\", the rows look-only (no button), and the one grey line", /🧊 Every few weeks — kitchen/.test(c) && rows.length === 2 && rows.every(r => r[2] === "" && r[1] === "due now") && !/ktDoneToday|<button/.test(c) && LOCKLINE.test(c), rows);
  ok("…his Day = the app before's plus the card (in 🍳 This week) its section frame and the jump row's 🍳 This week button, nothing else", noCard(Dd, page(Dd, "renderDadsDay")) === page(HB.Dd, "renderDadsDay") && page(Dd, "renderDadsDay").indexOf(JUMP) > 0 && page(HB.Dd, "renderDadsDay").indexOf(JUMP) < 0 && page(Dd, "renderDadsDay").indexOf(c) > page(Dd, "renderDadsDay").indexOf("🍳 This week") && page(Dd, "renderDadsDay").indexOf("🍳 This week") > 0);
  // his code in
  Dd.run("dadUnlocked=true;1"); HB.Dd.run("dadUnlocked=true;1"); c = CARD(Dd); rows = cardRows(c);
  ok("his code in: one blue ✓ Done today per row, each calling ktDoneToday('<that row>'), no grey line", rows.length === 2 && rows.every((r, i) => r[2] === "ktDoneToday('" + want[i][0] + "')") && (c.match(/✓ Done today/g) || []).length === 2 && /#2563eb/.test(c) && !LOCKLINE.test(c), rows);
  ok("…the right rows in ktAskRows' order (due first), with their names and \"due now\"", J(rows.map(r => r[0])) === J(want.map(x => Dd.run("(function(){ const j=hhJobs()[" + J(x[0]) + "]; return (j.emoji?j.emoji+' ':'')+j.label; })()"))) && rows.every(r => r[1] === "due now"), rows);
  ok("…his Day = the app before's plus the card, nothing else", noCard(Dd, page(Dd, "renderDadsDay")) === page(HB.Dd, "renderDadsDay"));
  ok("Mom's own 🍳 Kitchen tab and Household page: byte for byte the app before's", kitchen(A) === kitchen(HB.A) && housePg(A) === housePg(HB.A));
  // the drawn button is the gated tap
  const on = rows[1][2], m = w.mark(); Dd.run(on + ";1"); await w.flush();
  ok("the drawn button (" + on.replace(/'.*'/, "'…'") + "): his ✓, one targeted write {lastDone, lastBy:\"dad\"}", J(writes(w, m)) === J(["update household/jobs/" + want[1][0] + " [\"lastDone\",\"lastBy\"]"]) && job(w, want[1][0]).lastBy === "dad", writes(w, m));
  const c2 = CARD(Dd), rows2 = cardRows(c2);
  ok("…the card redraws from the data: that row now \"done today\", after the one still due", rows2.length === 2 && rows2[0][1] === "due now" && rows2[1][1] === "done today" && rows2[1][2] === on && rows2[0][2] === rows[0][2], rows2);
  Dd.run("dadUnlocked=false;1"); const m2 = w.mark(), j0 = J(job(w, want[0][0])); Dd.run(rows[0][2] + ";1"); await w.flush();
  ok("…the same button run on his link once locked (a stale drawing): refused, zero writes", writes(w, m2).length === 0 && J(job(w, want[0][0])) === j0);
  // nobody else gets it
  A.run("mpSubView='dad';1"); HB.A.run("mpSubView='dad';1");
  ok("Mom's view of Dad's Day (her device): no card, byte for byte the app before's", CARD(A) === "" && page(A, "renderMomsPlan") === page(HB.A, "renderMomsPlan"));
  A.run("mpSubView=null;1"); HB.A.run("mpSubView=null;1");
  Dd.run("haMomOn();1"); HB.Dd.run("haMomOn();1");
  ok("Mom mode on on his device: no card, his Day as the app before's (Mom's view)", CARD(Dd) === "" && page(Dd, "renderDadsDay") === page(HB.Dd, "renderDadsDay"));
  Dd.run("haMomOff();1"); HB.Dd.run("haMomOff();1");
  B.run("kcKid='kid_a';1"); HB.B.run("kcKid='kid_a';1");
  ok("a kid's device: no card; Dad's Day and the Corner as the app before's", CARD(B) === "" && page(B, "renderDadsDay") === page(HB.B, "renderDadsDay") && (B.run("tab='kids';1"), HB.B.run("tab='kids';1"), page(B, "renderKidsCorner") === page(HB.B, "renderKidsCorner")));
  for (const [nm, js] of [["a plain viewer", "dadUnlocked=false;"], ["the Dad code on a device not on his link", "dadUnlocked=true;"]]) { P.run(js + "1"); P0.run(js + "1");
    ok(nm + ": no card, Dad's Day as the app before's", CARD(P) === "" && page(P, "renderDadsDay") === page(P0, "renderDadsDay")); }
  // no rows → no card
  Dd.run("dadUnlocked=true;globalThis.__keep=JSON.stringify(householdData.jobs);Object.keys(hhJobs()).forEach(function(id){ if(/^k_(mop|frg)$/.test(id)) hhJobs()[id].status='retired'; });1");
  HB.Dd.run("dadUnlocked=true;Object.keys(hhJobs()).forEach(function(id){ if(/^k_(mop|frg)$/.test(id)) hhJobs()[id].status='retired'; });1");
  ok("no every-few-weeks kitchen rows: no card, his Day = the app before's", CARD(Dd) === "" && page(Dd, "renderDadsDay") === page(HB.Dd, "renderDadsDay"));
}

try { fs.unlinkSync(BASE_IDX); } catch (e) {}
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); try { fs.unlinkSync(BASE_IDX); } catch (x) {} process.exit(1); });
