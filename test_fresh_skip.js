/*
 * test_fresh_skip.js — 🌱 FRESHSKIP: the Skipped list on the fresh start line (her "Build the Skipped list", 2026-12-26; in index.html,
 * inside the FRESHSTART block). The whole app per device on a MADE-UP family (test_fixtures/house_world.js), no network, no real data;
 * each case with the chore plan OFF (the lists straight from the table) and ON (houseDay).
 *   A  what is on the list: every chore the tap cleared, whose, and the day it comes back — and it does come back then
 *   B  Put back: on the child's list today on every device, full stars, off the list once done; not done: still there tomorrow; Take off
 *   C  a chore missed during the 7 days joins the list by itself, nothing stored for it
 *   D  a 4-week chore: the quiet line after the 7 days, Put back from it, Hide
 *   E  a fresh start made before this list existed still names what was waiting
 *   F  what is written, Undo, a kid's device, ?dryrun=1
 *   G  Mom's and Dad's own late chores (plan ON): named too, with their day, Put back, and in a record made before they were named
 *   run: node test_fresh_skip.js        FK_ONLY=A..G (one part), FK_ON=0|1 (plan off | on)
 */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), W = require(path.join(__dirname, "test_fixtures", "house_world.js"));
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } };
const J = x => JSON.stringify(x), clone = x => x == null ? x : JSON.parse(J(x)), INDEX = path.join(__dirname, "index.html"), SRC = fs.readFileSync(INDEX, "utf8"), HJS = fs.readFileSync(path.join(__dirname, "house.js"), "utf8");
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

const J4 = () => Object.assign(JOBS(), { four: K({ label: "Wash the curtains", who: "kid_b", cad: "wk:1", cycW: 2, cycN: 4, cycStart: isoN(0), minutes: 5, order: 9 }) });   // its own day: Tue 12/15, then Tue 01/12
const list = d => JSON.parse(d.run("JSON.stringify(fsSkipped().map(function(e){ return {key:e.key,kid:e.kid,due:e.due,next:e.next,on:e.on}; }))"));
const card = d => text(d.run("fsCardHTML()")), stars = w => Object.values(w.get("bank") || {}).reduce((a, b) => a + Object.values((b || {}).adjustments || {}).reduce((x, y) => x + (y && y.amount || 0), 0), 0);
const start = async (on, back) => { const w = await W.world({ household: Object.assign(HOUSE(on), { jobs: J4() }), longPlan: true, index: INDEX }), A = w.boot("A", "devA", { mom: true }), B = w.boot("B", "devB"); [A, B].forEach(d => { d.run(QUIET); d.run(HJS); }); A.run("tab='moms-plan';1"); B.run("tab='kids';1"); await w.flush();
  for (let n = 0; n <= back; n++) { await go(w, n); if (n < 2) { A.run(TICK); await w.flush(); } B.run(DRAW); await w.flush(); } return { w, A, B }; };
const only = process.env.FK_ONLY || "", part = k => !only || only.indexOf(k) >= 0, ONS = process.env.FK_ON ? [process.env.FK_ON === "1"] : [false, true];
const has = (d, id) => rows(d).some(x => x.id === id);

(async () => { for (const on of ONS) { const P = "plan " + (on ? "ON" : "OFF") + ": "; console.log("\nThe chore plan " + (on ? "ON" : "OFF"));
  if (part("A")) { const { w, A, B } = await start(on, 10), late = rows(A).filter(x => x.late > 0 && KEPT.indexOf(x.id) < 0).map(x => x.id).sort(); A.run("fsGo();1"); await w.flush(); const L = list(A), rec = w.get("household/meta/freshStart");
    ok(P + "A. every chore the tap cleared is named (" + late.length + ")", late.length > 1 && late.every(id => L.some(e => e.key === id)), [late, L]);
    ok("…nothing on the list is on a child's list today, and none of pets, medicine, trash or 📌", L.every(e => !has(A, e.key) && KEPT.indexOf(e.key) < 0), L.filter(e => has(A, e.key)));
    ok("…each with whose it is and a day it comes back, after today", L.every(e => JOBS()[e.key] ? e.kid === JOBS()[e.key].who && e.next > isoN(10) : e.key === "four" && e.kid === "kid_b"), L); ok("…the 4-week chore comes back on its own day, 4 weeks on", (L.find(e => e.key === "four") || {}).next === "2027-01-12", L.find(e => e.key === "four"));
    ok("the line has one button, Skipped (" + L.length + "), closed", new RegExp("Skipped \\(" + L.length + "\\)").test(card(A)) && !/Put back/.test(card(A)), card(A)); A.run("fsToggle();1"); ok("…one tap opens it: a Put back beside each", (A.run("fsCardHTML()").match(/>Put back</g) || []).length === L.length && /Comes back (tomorrow|\w+day|Jan 12)/.test(card(A)), card(A));
    console.log("     " + card(A).slice(0, 420)); console.log("     stored: " + J(rec.rows).length + " characters for " + Object.keys(rec.rows || {}).length + " chores");
    const bad = [], want = L.filter(e => e.key !== "four"); for (let n = 11; n <= 17; n++) { await go(w, n); const now = list(A), t = isoN(n); want.forEach(e => { if (e.next === t && now.some(x => x.key === e.key && x.due < t)) bad.push([t, e.key, "still listed as skipped"]); if (e.next > t && !now.some(x => x.key === e.key)) bad.push([t, e.key, "gone before its day"]); if (e.next === t && !has(A, e.key) && !now.some(x => x.key === e.key && x.due === t) && !on) bad.push([t, e.key, "did not come back"]); }); }
    ok("day by day, nobody ticking: each stays on the list until its day, and that day it is back", !bad.length, bad); }

  if (part("B")) { const { w, A, B } = await start(on, 10); A.run("fsGo();1"); await w.flush(); const L = list(A), a = L.find(e => e.kid === "kid_a").key, b = L.find(e => e.kid === "kid_b" && e.key !== "four").key, jobs = J(w.get("household/jobs"));
    const m = w.mark(); A.run("fsPut('" + a + "',true);1"); await w.flush(); const wr = w.since(m).filter(e => /set|update|remove/.test(e.op)).reduce((x, e) => x.concat(e.op === "update" && e.keys ? e.keys.map(k => (e.path ? e.path + "/" : "") + k) : [e.path]), []).filter(p => !/^(connDiary|_debug)/.test(p));
    ok(P + "B. Put back writes back/<chore>" + (on ? " and its row in today's plan" : "") + ", nothing else", wr.indexOf("household/meta/freshStart/back/" + a) >= 0 && wr.every(p => p === "household/meta/freshStart/back/" + a || (on && new RegExp("^houseDay/" + isoN(10) + "/(plan|over|wait)/" + a + "$").test(p))), wr);
    ok("…it is on the child's list on Mom's device and the tablet, on time", [A, B].every(d => rows(d).some(x => x.id === a && x.late === 0)), rows(B)); ok("…the list says so, with Take off", (list(A).find(e => e.key === a) || {}).on === true && /On the list now/.test((A.run("_fsOpen=true;1"), card(A))) && /Take off/.test(card(A)));
    ok("…no other chore left a list for it", rows(A).length === new Set(rows(A).map(x => x.id)).size && L.every(e => e.key === a || !has(A, e.key)));
    A.run("fsPut('" + a + "',false);1"); await w.flush(); ok("Take off: skipped again, on both devices", !has(A, a) && !has(B, a) && (list(A).find(e => e.key === a) || {}).on === false); A.run("fsPut('" + a + "',true);fsPut('" + b + "',true);1"); await w.flush();
    const s0 = stars(w); A.run("(function(){ const dn=_todayDay; SL_SLOTS.forEach(function(s){ (rtStepsFor(s,'kid_a',false,dn)||[]).forEach(function(st,i){ if((st.house||st._hh)==='" + a + "'&&rtDueOrLate(s,'kid_a',dn,i,st)) mdKidTick(s,'kid_a',dn,i); }); }); return 1; })()"); await w.flush();
    ok("ticked: done, and off the Skipped list", !has(A, a) && !list(A).some(e => e.key === a), list(A).find(e => e.key === a));
    const got = JSON.parse(A.run("JSON.stringify([slState,(houseDayData[_todayStr()]||{}).done||null])")), ps = JSON.stringify(got).match(/"pts":(\d+)/g) || []; ok("…for its full stars", ps.some(x => +x.slice(6) === JOBS()[a].pts), ps);
    await go(w, 11); B.run(DRAW); await w.flush(); ok("the next day (their own day): both are on again as always, and off the Skipped list", has(A, a) && has(A, b) && has(B, b) && !list(A).some(e => (e.key === a || e.key === b) && e.due < isoN(10)), rows(A).map(x => x.id)); ok("the table of chores is untouched but the done one's own last-done", J(Object.keys(w.get("household/jobs"))) === J(Object.keys(JSON.parse(jobs)))); }

  if (part("C")) { const { w, A, B } = await start(on, 10); A.run("fsGo();1"); await w.flush(); const rec = J(w.get("household/meta/freshStart")), was = rows(A).filter(x => /^k.*_(mwf|tt|sat)$/.test(x.id)).map(x => x.id); await go(w, 11); B.run(DRAW); await w.flush(); const L = list(A), n11 = was.filter(id => !has(A, id));
    ok(P + "C. a chore missed yesterday is on the Skipped list today (" + n11.length + ")", n11.length > 0 && n11.every(id => L.some(e => e.key === id && e.due === isoN(10))), [n11, L]); ok("…and nothing was stored for it", J(w.get("household/meta/freshStart")) === rec); A.run("fsPut('" + n11[0] + "',true);1"); await w.flush(); ok("…Put back works for it too", has(A, n11[0]) && has(B, n11[0])); }

  if (part("D")) { const { w, A, B } = await start(on, 10); A.run("fsGo();1"); await w.flush(); for (let n = 11; n <= 19; n++) { await go(w, n); A.run(TICK); await w.flush(); } A.run("_fsOpen=false;1"); let L = list(A);
    ok(P + "D. after the 7 days the 4-week chore is still named", L.some(e => e.key === "four" && e.next === "2027-01-12"), L); ok("…one quiet line, no Undo", /^🌱 1 skipped chore hasn’t come back yet\. ▸ Skipped \(1\) Hide$/.test(card(A)), card(A));
    A.run("fsPut('four',true);1"); await w.flush(); ok("…Put back: on the child's list now, the line is gone", has(A, "four") && has(B, "four") && card(A) === "", [has(A, "four"), card(A)]); await go(w, 20); B.run(DRAW); await w.flush(); ok("…not done: still there the next day, a new week too", has(A, "four") && has(B, "four")); A.run(TICK); await w.flush(); await go(w, 21); ok("…done: not on tomorrow's list, and off the Skipped list", !has(A, "four") && !list(A).some(e => e.key === "four")); const back = []; for (let n = 22; n <= 35; n++) { await go(w, n); if (has(A, "four") || list(A).some(e => e.key === "four")) back.push([isoN(n), has(A, "four"), list(A)]); } ok("…nor in the two weeks after", !back.length, back);
    const z = await start(on, 10); z.A.run("fsGo();1"); await z.w.flush(); for (let n = 11; n <= 18; n++) { await go(z.w, n); z.A.run(TICK); await z.w.flush(); } z.A.run("fsHide();1"); await z.w.flush(); ok("Hide: the line is put away, the record kept", card(z.A) === "" && list(z.A).some(e => e.key === "four")); }

  if (part("E")) { const { w, A } = await start(on, 10), late = rows(A).filter(x => x.late > 0 && KEPT.indexOf(x.id) < 0).map(x => x.id).sort(); A.run("fsGo();1"); await w.flush(); w.db.tree.root.household.meta.freshStart = { from: isoN(10), until: isoN(16), at: 1, by: "mom", n: 7 }; A.run("householdData.meta.freshStart=" + J({ from: isoN(10), until: isoN(16), at: 1, by: "mom", n: 7 }) + ";_fsM={};1"); const L = list(A);
    ok(P + "E. a fresh start from before this list: what was waiting is named the same day", late.every(id => L.some(e => e.key === id)), [late, L.map(e => e.key)]); await go(w, 12); const L2 = list(A); ok("…and two days later, except what has come round again", late.every(id => L2.some(e => e.key === id) || (L.find(e => e.key === id) || {}).next <= isoN(12)), [late, L2]); }

  if (part("F")) { const { w, A, B } = await start(on, 10), h0 = J(w.get("household")), r0 = J(rows(A).sort((a, b) => a.id < b.id ? -1 : 1)); A.run("fsGo();1"); await w.flush(); const h1 = J(w.get("household")), key = list(A)[0].key;
    ok(P + "F. looking and opening the list write nothing", (A.run("fsToggle();fsCardHTML();fsSkipped();fsToggle();1"), J(w.get("household")) === h1)); ok("a kid's device: no list, Put back refuses", B.run("fsCardHTML()") === "" && B.run("fsPut('" + key + "',true)") === null && J(w.get("household")) === h1);
    A.run("fsPut('" + key + "',true);1"); await w.flush(); A.run("fsUndo();1"); await w.flush(); ok("↩ Undo after a Put back: the lists and the household data as before the tap", J(w.get("household")) === h0 && J(rows(A).sort((a, b) => a.id < b.id ? -1 : 1)) === r0, [rows(A).length, JSON.parse(r0).length]);
    A.run("fsGo();1"); await w.flush(); A.run("_dryRun=function(){ return true; };1"); const h2 = J(w.get("household")), d2 = J(w.get("houseDay")); A.run("fsPut('" + key + "',true);fsHide();1"); await w.flush(); ok("?dryrun=1 writes nothing", J(w.get("household")) === h2 && J(w.get("houseDay")) === d2); }

  if (on && part("G")) { const G = { g_four: K({ label: "Change the filter", who: "dad", cad: "wk:1", cycW: 2, cycN: 4, cycStart: isoN(0), minutes: 5, order: 1 }), g_wk: K({ label: "Walk the back room", who: "mom", cad: "wk:1", minutes: 5, order: 1 }), g_bin: K({ label: "Trash bins to the curb", who: "dad", cad: "wk:1", area: "pickup", minutes: 5, order: 2 }) };
    const w = await W.world({ household: Object.assign(HOUSE(on), { jobs: Object.assign(J4(), G) }), longPlan: true, index: INDEX }), A = w.boot("A", "devA", { mom: true }), B = w.boot("B", "devB"); [A, B].forEach(d => { d.run(QUIET); d.run(HJS); }); A.run("tab='moms-plan';1"); B.run("tab='kids';1"); await w.flush();
    for (let n = 0; n <= 10; n++) { await go(w, n); if (n < 2) { A.run(TICK); await w.flush(); } B.run(DRAW); await w.flush(); }
    const plan = () => clone(w.get("houseDay/" + isoN(10) + "/plan")) || {}, L0 = plan(); ok(P + "G. before: both grown-ups have a late chore on today's plan, and the bins", ["g_four", "g_wk", "g_bin"].every(id => L0[id] && L0[id].late > 0), L0);
    A.run("fsGo();1"); await w.flush(); const p1 = plan(), rec = clone(w.get("household/meta/freshStart")), L = list(A), at = (l, id) => l.find(e => e.key === id) || {};
    ok("the tap lets both go, the bins stay", !p1.g_four && !p1.g_wk && !!p1.g_bin, Object.keys(p1)); ok("both are on the Skipped list, with whose they are, and the bins are not", at(L, "g_four").kid === "dad" && at(L, "g_wk").kid === "mom" && !at(L, "g_bin").key, L);
    ok("…with the day each comes back: next week, and 4 weeks on", at(L, "g_wk").next === isoN(15) && at(L, "g_four").next === "2027-01-12", L);
    const gone = Object.keys(L0).filter(id => !p1[id] && L0[id].late > 0); ok("every late chore that left anyone's plan is named (" + gone.length + ")", gone.length > 1 && gone.every(id => at(L, id).key), gone.filter(id => !at(L, id).key));
    A.run("fsPut('g_four',true);1"); await w.flush(); ok("Put back: on Dad's plan today", (plan().g_four || {}).who === "dad" && at(list(A), "g_four").on === true, plan().g_four); A.run("fsPut('g_four',false);1"); await w.flush();
    const old = clone(rec); delete old.rows.g_four; delete old.rows.g_wk; w.db.tree.root.household.meta.freshStart = old; A.run("householdData.meta=Object.assign({},householdData.meta,{freshStart:" + J(old) + "});_hdM={};_fsM={};1"); const L2 = list(A);
    ok("a record made before this names them too, once each, and never the bins", ["g_four", "g_wk"].every(id => L2.filter(e => e.key === id).length === 1) && !at(L2, "g_bin").key && L2.length === L.length, L2);
    ok("…Put back works from it", (A.run("fsPut('g_wk',true);1"), await w.flush(), (plan().g_wk || {}).who === "mom")); await go(w, 15); B.run(DRAW); await w.flush(); ok("the weekly one's own day: on Mom's plan again, off the Skipped list", !!(w.get("houseDay/" + isoN(15) + "/plan") || {}).g_wk && !list(A).some(e => e.key === "g_wk"), list(A)); }
  }
  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
