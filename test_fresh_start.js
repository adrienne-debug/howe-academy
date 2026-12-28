/*
 * test_fresh_start.js — 🌱 FRESHSTART: one tap back on track when missed chores have piled up (her words 2026-12-26, in index.html).
 * The whole app per device (test_fixtures/house_world.js) on a MADE-UP family of four, no network, no real family's data. They tick
 * everything for two days (Mon 12/07, Tue 12/08), then nothing for 1, 3 or 6 weeks, with the chore plan OFF (the lists straight from
 * the table) and ON (houseDay), with a tablet left on all that time and with every device shut.
 *   A  the source: one block, one line on Home Base; taken out, nothing of it is left
 *   B  no tap: ten played days are the app before, byte for byte (the database and every list)
 *   C  away 1 / 3 / 6 weeks: the card, the tap, the lists after it, the first week back, and the days after that week
 *   D  what is never touched: the table, the check-offs, stars; what stays: pets, medicine, trash, 📌
 *   E  ↩ Undo · Not now · a kid's device and Dad's link · ?dryrun=1 · a 🌅 leftover no longer holds the morning
 *   run: node test_fresh_start.js        FS_ONLY=C1 (one case of C), FS_ONLY=AB, FS_ONLY=E
 */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), W = require(path.join(__dirname, "test_fixtures", "house_world.js"));
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } };
const J = x => JSON.stringify(x), clone = x => x == null ? x : JSON.parse(J(x)), INDEX = path.join(__dirname, "index.html"), SRC = fs.readFileSync(INDEX, "utf8"), HJS = fs.readFileSync(path.join(__dirname, "house.js"), "utf8");
const out = require(path.join(__dirname, "test_fixtures", "fresh_start_out.js")).out;
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "cleaning", room: "kitchen", verdict: "", note: "", level: 1, minutes: 10, slot: "chores", cad: "daily", pts: 5 }, o);
const isoN = n => { const d = new Date(2026, 11, 7 + n, 12); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };   // n = 0: Mon 12/07
// The made-up house: for each of three kids two dailies, a pickup, chores on 1, 2 and 3 days a week and every few days; plus the ones that must never vanish.
const JOBS = () => { const o = {}; ["kid_a", "kid_b", "kid_c"].forEach((w, i) => { const p = "k" + "abc"[i] + "_";
  o[p + "bed"] = K({ label: "Make your bed", who: w, slot: "morning", minutes: 3, order: 0, pts: 2 });
  o[p + "dish"] = K({ label: ["Unload the dishwasher", "Wipe the table", "Sweep the kitchen"][i], who: w, order: 0 });
  o[p + "pick"] = K({ label: "Pickup " + ["the den", "the hall", "the porch"][i], who: w, slot: "afternoon", area: "pickup", minutes: 5, order: 0 });
  o[p + "mwf"] = K({ label: ["Vacuum the den", "Mop the entry", "Dust the shelves"][i], who: w, cad: "wk:0,2,4", minutes: 15, order: 1 });
  o[p + "tt"] = K({ label: ["Clean the sink", "Wipe the mirrors", "Shake the rugs"][i], who: w, cad: "wk:1,3", order: 2 });
  o[p + "sat"] = K({ label: ["Scrub the tub", "Clean the oven", "Wash the windows"][i], who: w, cad: "wk:" + (5 - i % 2), minutes: 20, order: 3 });
  o[p + "ev3"] = K({ label: ["Dust the fans", "Wipe the doors", "Sweep the steps"][i], who: w, cad: "3d", order: 4, lastDone: isoN(-1) }); });
  o.an_cage = K({ label: "Clean the hamster cage", who: "kid_a", cad: "wk:0,2,4", area: "animals", order: 6 });
  o.an_fish = K({ label: "Feed the fish", who: "kid_b", area: "animals", minutes: 2, order: 5 });
  o.h_med = K({ label: "Take your medicine", who: "kid_b", cad: "wk:0,2,4", area: "health", slot: "evening", minutes: 2, pts: 0, order: 0 });
  o.tr_curb = K({ label: "Trash to the curb", who: "kid_c", cad: "wk:0,2,4", area: "pickup", minutes: 5, order: 5 });
  o.pin_it = K({ label: "Clean the stove", who: "kid_c", cad: "wk:0,2,4", keep: true, order: 6 });
  return o; };
const KEPT = ["an_cage", "h_med", "tr_curb", "pin_it"];
const PEOPLE = { kid_a: { school: 45, weekend: 60 }, kid_b: { school: 45, weekend: 60 }, kid_c: { school: 45, weekend: 60 }, kid_d: { school: 0, weekend: 0 }, mom: { school: 20, weekend: 20 }, dad: { school: 20, weekend: 20 } };
const HOUSE = on => ({ jobs: JOBS(), people: clone(PEOPLE), meta: { takeover: 1, engine: { mode: on ? "on" : "off", on: isoN(-7) } } });
const QUIET = "gwShowToast=function(){};mwToast=function(){};confirm=function(){ return true; };haLazyLoad=(function(o){ return function(k){ return k==='house'?Promise.resolve():o.apply(this,arguments); }; })(haLazyLoad);1";
const DRAW = "(function(){ ROSTER.forEach(function(k){ ['afternoon','chores','evening'].forEach(function(s){ try{ rtSlotHTML(k,s); }catch(e){} }); }); return 1; })()";
// every open row of today: {id, kid, late, mins}
const ROWS = "(function(){ const o=[], dn=_todayDay; ROSTER.forEach(function(k){ SL_SLOTS.forEach(function(s){ (rtStepsFor(s,k,false,dn)||[]).forEach(function(st,i){ if(!st||st.cad==='none'||st.cad==='asneeded'||rtWaved(s,k,dn,i)) return; const late=st.house?(+st.hdLate||0):(cadDueOn(st.cad||'daily',dn)?0:mdLateDays(s,k,dn,i,st)); if(!(stepWindowOk(st,dn)&&cadDueOn(st.cad||'daily',dn))&&!(late>0)) return; if(s==='morning'?mStepDoneOn(k,dn,i):rtDoneOn(s,k,dn,i)) return; const id=st.house||st._hh; o.push({id:id,kid:k,late:late,mins:hhMinutesOf(hhJobs()[id])}); }); }); }); return JSON.stringify(o); })()";
const TICK = "(function(){ const dn=_todayDay; ROSTER.forEach(function(k){ SL_SLOTS.forEach(function(s){ (rtStepsFor(s,k,false,dn)||[]).forEach(function(st,i){ if(!st||st.cad==='none'||st.cad==='asneeded') return; if(!rtDueOrLate(s,k,dn,i,st)) return; if(s==='morning'?mStepDoneOn(k,dn,i):rtDoneOn(s,k,dn,i)) return; mdKidTick(s,k,dn,i); }); }); }); return 1; })()";
const rows = d => JSON.parse(d.run(ROWS)), text = h => String(h).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const go = async (w, n, h) => { const d = new Date(2026, 11, 7 + n); await w.at(d.getFullYear(), d.getMonth() + 1, d.getDate(), h == null ? 7 : h, 0); };
const world = async (on, index) => { const w = await W.world({ household: HOUSE(on), longPlan: true, index: index || INDEX }), A = w.boot("A", "devA", { mom: true }), B = w.boot("B", "devB"); [A, B].forEach(d => d.run(QUIET)); A.run("tab='moms-plan';1"); B.run("tab='kids';1"); A.run(HJS); B.run(HJS); await w.flush(); return { w, A, B }; };
const missLines = l => { const o = []; Object.keys(l || {}).forEach(k => Object.keys(l[k] || {}).forEach(wk => Object.keys(l[k][wk] || {}).forEach(d => Object.keys(l[k][wk][d] || {}).forEach(id => { const e = l[k][wk][d][id]; if (e && (e.act === "miss" || e.act === "zero")) o.push(k + "/" + wk + "/" + d + "/" + id); })))); return o; };
const taken = b => { let n = 0; Object.keys(b || {}).forEach(k => Object.values((b[k] || {}).adjustments || {}).forEach(a => { if (a && a.amount < 0) n -= a.amount; })); return n; };
const byKid = r => ["kid_a", "kid_b", "kid_c"].map(k => r.filter(x => x.kid === k).length).join(" · ");
const mins = r => ["kid_a", "kid_b", "kid_c"].map(k => r.filter(x => x.kid === k).reduce((a, x) => a + x.mins, 0)).join(" · ");

(async () => {
  const only = process.env.FS_ONLY || "";
  if (!only || only === "AB") {
    console.log("A. the source");
    const o = out(require("./test_fixtures/one_setup_out.js").out(SRC));
    ok("one FRESHSTART block and one line on Home Base", SRC.split("// 🌱 FRESHSTART_START").length === 2 && SRC.split("// 🌱 FRESHSTART_END").length === 2 && SRC.split("h+=fsCardHTML()").length === 2);
    ok("taken out, nothing of it is left", !/FRESHSTART|\bfs(Rec|Keep|LetGo|HdOv|Count|Go|Undo|NotNow|CardHTML)\b|freshStart/.test(o) && o.length < SRC.length);
    ok("it writes its one record only: household/meta/freshStart (and its hide)", (SRC.slice(SRC.indexOf("// 🌱 FRESHSTART_START"), SRC.indexOf("// 🌱 FRESHSTART_END")).match(/db\.ref\("[^"]*"\)/g) || []).every(x => x === 'db.ref("household/meta/freshStart")' || x === 'db.ref("household/meta/freshStart/hide")'));

    console.log("\nB. no tap: the app before, byte for byte");
    const before = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "fs-")), "index.html"); fs.writeFileSync(before, o);
    for (const on of [false, true]) { const R = [];
      for (const ix of [before, INDEX]) { const { w, A, B } = await world(on, ix), L = []; for (let n = 0; n < 10; n++) { await go(w, n); if (n < 2) { A.run(TICK); await w.flush(); } B.run(DRAW); await w.flush(); L.push(J(W.lists(A)), J(W.lists(B))); } const T = clone(w.get("")); delete T.connDiary; R.push([L.join("\n"), J(T)]); }
      ok("plan " + (on ? "ON" : "OFF") + ": ten days, two ticked and eight not: every list the same", R[0][0] === R[1][0]); ok("…and the database the same", R[0][1] === R[1][1]); }
  }

  console.log("\nC, D. away, then the tap");
  const CASES = []; [1, 3, 6].forEach(wk => [false, true].forEach(on => ["a tablet left on", "every device shut"].forEach(how => CASES.push({ wk, on, how }))));
  for (const [ci, C] of CASES.entries()) { if (only && only !== "C" + (ci + 1)) continue;
    const nm = C.wk + " week" + (C.wk > 1 ? "s" : "") + ", plan " + (C.on ? "ON" : "OFF") + ", " + C.how; console.log(" " + (ci + 1) + ". " + nm);
    let { w, A, B } = await world(C.on); for (const n of [0, 1]) { await go(w, n); A.run(TICK); await w.flush(); }
    const back = 2 + C.wk * 7 + 1;   // a Thursday
    if (C.how === "a tablet left on") for (let n = 2; n < back; n++) { await go(w, n); B.run(DRAW); await w.flush(); }
    else { w.devs.splice(0); await go(w, back, 6); A = w.boot("A2", "devA", { mom: true }); B = w.boot("B2", "devB"); [A, B].forEach(d => { d.run(QUIET); d.run(HJS); }); A.run("tab='moms-plan';1"); B.run("tab='kids';1"); await w.flush(60000); }
    await go(w, back); const r0 = rows(A), late0 = r0.filter(x => x.late > 0), jobs0 = J(w.get("household/jobs")), log0 = clone(w.get("routineLog")), bank0 = taken(w.get("bank")), sl0 = J(Object.keys(w.get("") || {}).filter(k => /^(week|gap)/.test(k)).map(k => [k, (w.get(k) || {}).sl || null]));
    const c0 = JSON.parse(A.run("JSON.stringify(fsCount())")), card = text(A.run("fsCardHTML()")), rec0 = J(w.get("household/meta"));
    console.log("     open jobs " + byKid(r0) + "  (" + late0.length + " missed, minutes " + mins(r0) + ")   card: " + (card ? "yes" : "no"));
    const LIM = k => (PEOPLE[k] || {}).school || 0, house = r => { const u = {}; r.forEach(x => { if (/pickup|cleaning/.test(JOBS()[x.id].area)) u[x.kid] = (u[x.kid] || 0) + x.mins; }); return u; }, fits = r => { const u = house(r); return Object.keys(u).every(k => u[k] <= LIM(k)); };
    const lateGo = late0.filter(x => KEPT.indexOf(x.id) < 0), h0 = house(r0), some = Object.keys(h0).some(k => h0[k] > LIM(k));
    ok("the count is the lists' own: " + r0.length + " open, " + c0.late + " missed to let go", c0.kids.reduce((a, k) => a + k.now, 0) === r0.length && c0.late === lateGo.length, [c0, r0]);
    ok("the card shows when 5 in all, 3 for one child, or 3 with a child past their minutes: " + (card ? "shown" : "not shown"), !!card === (lateGo.length >= 5 || ["kid_a", "kid_b", "kid_c"].some(k => lateGo.filter(x => x.kid === k).length >= 3) || (lateGo.length >= 3 && some)), [c0, card, h0]);
    ok("looking wrote nothing of it", J(w.get("household/meta")) === rec0);
    const m = w.mark(); A.run("fsGo();1"); await w.flush(); const wr = w.since(m).filter(e => /set|update|remove|transaction/.test(e.op)), t = isoN(back);
    const paths = wr.reduce((a, e) => a.concat(e.op === "update" && e.keys ? e.keys.map(k => (e.path ? e.path + "/" : "") + k) : [e.path]), []).filter(p => !/^(connDiary|_debug)/.test(p));
    ok("the tap writes household/meta/freshStart" + (C.on ? " and today's plan" : "") + ", nothing else", paths.indexOf("household/meta/freshStart") >= 0 && paths.every(p => p === "household/meta/freshStart" || (C.on && p.indexOf("houseDay/" + t + "/") === 0)), paths);
    const r1 = rows(A), rB = rows(B); console.log("     after: " + byKid(r1) + "  (minutes " + mins(r1) + ")");
    ok("no missed chore is left but pets, medicine, trash and 📌", r1.filter(x => x.late > 0).every(x => KEPT.indexOf(x.id) >= 0), r1.filter(x => x.late > 0));
    const keptBefore = late0.filter(x => KEPT.indexOf(x.id) >= 0).map(x => x.id).sort();
    ok("…and every one of those that was waiting still is" + (keptBefore.length ? " (" + keptBefore.length + ")" : ""), keptBefore.every(id => r1.some(y => y.id === id && y.late > 0)), [keptBefore, r1.filter(x => x.late > 0)]);
    const gone = r0.filter(x => !(x.late > 0) && !r1.some(y => y.id === x.id));
    if (!C.on) ok("the card's numbers are what she gets", c0.kids.every(k => r1.filter(x => x.kid === k.kid).length === k.after), [c0, byKid(r1)]);
    if (C.on) { ok("today's own chores all stay on", !gone.length, gone); const more = r1.filter(x => !r0.some(y => y.id === x.id)); ok("the freed minutes stay free: nothing new comes onto a list but a kept one that was waiting", more.every(x => KEPT.indexOf(x.id) >= 0), more); }
    else { ok("each child's cleaning and pickups fit their minutes", fits(r1), house(r1)); ok("…only as many of today's as that takes (" + gone.length + "), never a daily one or a kept one", gone.every(x => KEPT.indexOf(x.id) < 0 && JOBS()[x.id].cad !== "daily" && (house(r1)[x.kid] || 0) + x.mins > LIM(x.kid)), gone); }
    ok("the child's tablet shows the same list", J(rB) === J(r1), [rB, r1]);
    if (C.on) { const P = (w.get("houseDay/" + t) || {}).plan || {}, use = {}; Object.keys(P).forEach(id => { if (!P[id].own && !/^Pickup/.test(JOBS()[id].label)) use[P[id].who] = (use[P[id].who] || 0) + P[id].mins; }); ok("each child's house chores fit their minutes", Object.keys(use).every(k => use[k] <= PEOPLE[k].school), use); }
    ok("D. the table of chores is untouched", J(w.get("household/jobs")) === jobs0);
    ok("D. no check-off changed, no stars taken, no \"— not done\" line added", J(Object.keys(w.get("") || {}).filter(k => /^(week|gap)/.test(k)).map(k => [k, (w.get(k) || {}).sl || null])) === sl0 && taken(w.get("bank")) === bank0 && missLines(w.get("routineLog")).length === missLines(log0).length);
    let bad = [], full = 0, big = []; const bankIds = () => { const o = {}; Object.values(w.get("bank") || {}).forEach(b => Object.keys(b.adjustments || {}).forEach(id => { o[id] = 1; })); return o; }, had = bankIds(); for (let n = back + 1; n <= back + 6; n++) { await go(w, n); B.run(DRAW); await w.flush(); const r = rows(A); full = Math.max(full, r.length); if (!C.on) { const lim = /-(12|13|19|20|26|27)$/.test(isoN(n)) || [5, 6].indexOf(((n % 7) + 7) % 7) >= 0 ? "weekend" : "school", u = house(r); Object.keys(u).forEach(k => { if (u[k] > PEOPLE[k][lim]) big.push([isoN(n), k, u[k]]); }); } r.filter(x => x.late > 0 && KEPT.indexOf(x.id) < 0).forEach(x => bad.push([isoN(n), x.id, x.late])); }
    ok("the first week back, nobody ticking: nothing comes back the next day but the kept ones", !bad.length, bad);
    if (!C.on) ok("…every day of it each child stays inside their minutes", !big.length, big);
    const took = []; Object.values(w.get("bank") || {}).forEach(b => Object.entries(b.adjustments || {}).forEach(([id, a]) => { if (a && a.amount < 0 && !had[id] && !/cage|curb|stove|zero/i.test(id + a.note)) took.push([id, a.note, a.amount, a.iso]); }));
    ok("…and no star was taken for a chore let go or left off", !took.length, took);
    let again = 0; for (let n = back + 7; n <= back + 12; n++) { await go(w, n); B.run(DRAW); await w.flush(); again += rows(A).filter(x => x.late > 0 && KEPT.indexOf(x.id) < 0).length; }
    ok("after that week a missed chore carries over as it always did", again > 0, again);
    ok("every chore is still in the table, on its days", J(Object.keys(w.get("household/jobs")).sort()) === J(Object.keys(JOBS()).sort()));
  }

  if (!only || only === "E") {
    console.log("\nE. Undo, Not now, who may tap");
    for (const on of [false, true]) { const { w, A, B } = await world(on); for (let n = 0; n < 9; n++) { await go(w, n); if (n < 2) { A.run(TICK); await w.flush(); } B.run(DRAW); await w.flush(); }
      const r0 = J(rows(A)), h0 = J(w.get("household")); A.run("fsGo();1"); await w.flush(); const r1 = J(rows(A));
      ok("plan " + (on ? "ON" : "OFF") + ": the card turns into one line with ↩ Undo", /Fresh start\. Through \w+day, missed chores don’t come back/.test(text(A.run("fsCardHTML()"))) && /fsUndo\(\)/.test(A.run("fsCardHTML()")), text(A.run("fsCardHTML()")));
      A.run("fsUndo();1"); await w.flush(); ok("…↩ Undo: the lists and the household data as before", r1 !== r0 && J(rows(A).sort((a, b) => a.id < b.id ? -1 : 1)) === J(JSON.parse(r0).sort((a, b) => a.id < b.id ? -1 : 1)) && J(w.get("household")) === h0, [JSON.parse(r0).length, rows(A).length]);
      ok("a kid's device: no card, the taps refuse", B.run("fsCardHTML()") === "" && B.run("fsGo()") === null && B.run("fsUndo()") === null && J(w.get("household")) === h0);
      A.run("fsGo();1"); await w.flush(); A.run("fsGo();1"); await w.flush(); A.run("fsUndo();1"); await w.flush(); ok("two taps, one Undo: nothing left behind", J(w.get("household")) === h0, w.get("household/meta")); }
    const { w, A, B } = await world(false); for (let n = 0; n < 4; n++) { await go(w, n); if (n < 1) { A.run(TICK); await w.flush(); } B.run(DRAW); await w.flush(); }
    A.run("(function(){ const st=rtStepsFor('chores','kid_a',false,_todayDay); amSend('chores','kid_a',_todayDay,st.findIndex(function(x){ return x._hh==='ka_tt'; })); amSend('chores','kid_a',_todayDay,st.findIndex(function(x){ return x._hh==='ka_dish'; })); })();1"); await w.flush();
    for (let n = 4; n < 8; n++) { await go(w, n); B.run(DRAW); await w.flush(); }
    const L = () => JSON.parse(A.run("JSON.stringify([amFor('kid_a',_todayDay).length,amBlocks('kid_a',_todayDay)])"));
    ok("(setup) two 🌅 leftovers hold Kid A's morning, days later", J(L()) === J([2, true]), L());
    await go(w, 8); { const box = A.run("(function(){ const el={innerHTML:'',style:{},classList:{add:function(){},remove:function(){}},querySelector:function(){return null;},querySelectorAll:function(){return [];},appendChild:function(){},setAttribute:function(){},addEventListener:function(){}}; day=_todayDay; renderMomsDay(el); return el.innerHTML; })()"); ok("Mom's Day draws the card once, above her first section", box.split('id="fs-card"').length === 2, [box.split('id="fs-card"').length - 1, A.run("JSON.stringify(fsCount())"), A.run("fsCardHTML()").length]); }
    ok("Not now: the card is gone on this device today, nothing written", (() => { const m = J(w.get("household")); A.run("fsNotNow();1"); return A.run("fsCardHTML()") === "" && J(w.get("household")) === m; })());
    await go(w, 10); ok("…nor two days later", A.run("fsCardHTML()") === ""); await go(w, 11); ok("…and offered again on the third day", /fsGo\(\)/.test(A.run("fsCardHTML()")), text(A.run("fsCardHTML()")));
    A.run("fsGo();1"); await w.flush(); ok("a fresh start lets the 🌅 leftovers go: the morning is no longer held", J(L()) === J([0, false]), L()); ok("…their record is kept", Object.keys((w.get("amCarry") || {}).kid_a || {}).length === 2);
    A.run("amSend('chores','kid_a',_todayDay,rtStepsFor('chores','kid_a',false,_todayDay).findIndex(function(x){ return x._hh==='ka_dish'; }));1"); await w.flush(); await go(w, 12); ok("…one she sends AFTER the fresh start holds the morning as always", J(L()) === J([1, true]), L());
    A.run("_dryRun=function(){ return true; };1"); const h = J(w.get("household")); A.run("fsUndo();1"); await w.flush(); ok("?dryrun=1 writes nothing", J(w.get("household")) === h);
    ok("which words are never let go", J(JSON.parse(A.run("JSON.stringify(['Take out the trash','Recycling bins','Give the dog her pill','Scoop the litter','Take medicine','Brush teeth','Sweep the stairs','Fold your clothes','Toys in the bin','Wipe the table'].map(function(l){ return fsKeep({label:l}); }))"))) === J([true, true, true, true, true, true, false, false, false, false]), A.run("JSON.stringify(['Take out the trash','Recycling bins','Give the dog her pill','Scoop the litter','Take medicine','Brush teeth','Sweep the stairs','Fold your clothes','Toys in the bin','Wipe the table'].map(function(l){ return fsKeep({label:l}); }))"));
  }
  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
