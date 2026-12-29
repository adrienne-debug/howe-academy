/*
 * 🃏 CARDSONWEEK — card practice goes on a new child's week by itself when their units start (Adrienne 2026-12-27: "Yes, put
 * it on", and "it also looked for when the school day starts for that particular family").
 *
 * Replays in the demo-week sandbox (test_fixtures/demo_week_sandbox.js: the WHOLE app, a pretend database in memory, one
 * virtual clock; nothing leaves the computer). The family is the synthetic living_demo_family.json; one child is given two
 * made-up cards and no card practice.
 *
 *   A. the block, its marks, its one write
 *   B. who gets it and who is left alone (cowPlan)
 *   C. a family that is going, school starting 10:30 with a Wednesday of its own (9:30 to 2:00): one write, the same one the
 *      "Set it up" sheet saves, and every Daily Drill card lands inside that day's own school day, before the Closing Notebook
 *   D. a family with no week yet: saved, nothing said about another device, and the first week's own build lays the cards
 *   E. the start taps: a moment after the units start, once; a tap that started nothing adds nothing
 *   F. the fixture
 *
 *   run: node test_cards_on_week.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const FX = JSON.parse(fs.readFileSync(path.join(__dirname, "test_fixtures", "living_demo_family.json"), "utf8"));
const INDEX = path.join(__dirname, "index.html"), SRC = require("./test_fixtures/one_setup_out.js").out(fs.readFileSync(INDEX, "utf8"));   // the one set-up asks cowPlan to leave a "No drills" child alone (test_nb_alone.js)
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const ms = (y, m, d, h, mi) => new Date(y, m - 1, d, h || 0, mi || 0, 30).getTime();
const J = x => JSON.stringify(x);
const KID = "kid_b", CARDS = [{ id: "c1", deck: "Facts", name: "2+2", answer: "4", status: "active" }, { id: "c2", deck: "Facts", name: "3+3", answer: "6", status: "active" }];
const toMin = t => { const m = /^(\d+):(\d+) (AM|PM)$/.exec(String(t)); return m ? ((+m[1] % 12) + (m[3] === "PM" ? 12 : 0)) * 60 + +m[2] : NaN; };

// ── A ──
const a = SRC.indexOf("// CARDSONWEEK_START"), b = SRC.indexOf("// CARDSONWEEK_END");
const BLK = SRC.slice(a, b), CODE = BLK.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n"), REST = SRC.slice(0, a) + SRC.slice(b);
ok("A: the block is marked once, right after NEWFAMLEFT_END", a > 0 && b > a && SRC.split("// CARDSONWEEK_START").length === 2 && SRC.indexOf("// NEWFAMLEFT_END\n// CARDSONWEEK_START") > 0);
ok("A: it cites her words and the date", /2026-12-27/.test(BLK) && /"Yes, put it on"/.test(BLK) && /when the school day starts for that\s*(\/\/ )?particular family/.test(BLK.replace(/\n/g, " ")));
ok("A: its one write is drPlanWrite (a targeted update at mastery/retrievalPlan/<kid>); no db.ref, no set, no remove, no storage of its own", (CODE.match(/drPlanWrite\(/g) || []).length === 1 && !/db\.ref|\.set\(|\.update\(|\.remove\(|\.transaction\(|HA_LS|localStorage/.test(CODE));
ok("A: Mom only, a school family only, and only a child whose days were never saved", /if\(!kid\|\|typeof kid!=="string"\|\|!momHere\(\)\) return null;/.test(CODE) && /HA_HOUSEHOLD\) return null;/.test(CODE) && /if\(rp&&\(rp\.week\|\|rp\.week2\|\|rp\.week3\)\) return null;/.test(CODE));
ok("A: it sets no time of its own: nothing in its code names a clock time or the school day's start", !/schoolStart|defaultStart|\d:\d\d|toMin|fromMin|\.time\b/.test(CODE));
ok("A: no other line of the app names it; the start taps are wrapped from inside the block, each waiting on what it wraps", !/\bcow[A-Z]|COW_/.test(REST) && /if\(typeof gruGo==="function"\)\{ const cowGru0=gruGo; gruGo=function\(kid\)\{ const r=cowGru0\(kid\); if\(r\)\{ try\{ cowWatch\(kid,0\); \}catch\(e\)\{\} \} return r; \}; \}/.test(CODE) && /if\(typeof pkuGo==="function"\)\{ const cowPku0=pkuGo; pkuGo=function\(kid\)/.test(CODE));
ok("A: no child or family name in the block's code", !/lincoln|ellis|lucy|julian|howe|dewalt|burris/i.test(CODE));
ok("A: with the app around it taken away the block still loads", (() => { try { (new Function(BLK + "\nreturn cowPlan('x');"))(); return true; } catch (e) { return false; } })());

// ── the world ──
function world(o) {
  o = o || {};
  const clock = S.makeClock(ms(2026, 11, 9, 9, 5)); clock.boot = clock.now;   // Monday of the demo grid's week 1
  const sched = S.makeScheduler(clock), tree = JSON.parse(JSON.stringify(FX.db));
  if (o.late) { const sd = tree.config.rules.schoolDay; sd.defaultStart = "10:30 AM"; sd.defaultEnd = "4:30 PM"; sd.byDate = { "2026-11-11": { start: "9:30 AM", end: "2:00 PM" } }; }
  tree.mastery = {}; tree.mastery[KID] = JSON.parse(J(o.cards || CARDS)); if (o.plan) tree.mastery.retrievalPlan = JSON.parse(J(o.plan));
  let curr = null; if (o.newFam) { curr = tree.curriculum; tree.curriculum = { subjects: curr.subjects }; }
  if (o.tree) o.tree(tree);
  const db = S.makeDb(tree, clock, sched);
  const A = S.bootDevice({ name: "mom", dev: "devA", db, clock, sched, family: FX.family, indexPath: o.index || INDEX }); if (o.mom !== false) A.momOn();
  const flush = async (msAhead) => { await sched.run(clock.now + (msAhead == null ? 30000 : msAhead)); };
  return { clock, sched, db, A, flush, curr };
}
const spy = A => A.run("var __toasts=[]; (function(){ var g=gwShowToast; gwShowToast=function(m){ __toasts.push(String(m)); return g.apply(this,arguments); }; })(); 0");
const drills = A => A.tasks().filter(t => t && t.who === KID && t.retrieval === "drill");
const planOf = A => A.run("JSON.stringify(cowPlan('" + KID + "'))");

(async () => {
  // ── B ──
  {
    const W = world(); await W.flush(120000);
    const p = JSON.parse(planOf(W.A));
    ok("B: a child with cards and no card practice ever set → Daily Drill, Monday to Friday", p && J(p.on) === '["mon","tue","wed","thu","fri"]' && J(p.week) === '{"mon":"drill","tue":"drill","wed":"drill","thu":"drill","fri":"drill"}', p);
    ok("B: a child with no cards → left alone", W.A.run("cowPlan('kid_a')") === null);
    ok("B: nobody, or a name that is not text → nothing", W.A.run("cowPlan('')") === null && W.A.run("cowPlan(null)") === null && W.A.run("cowAdd('')") === false);
    W.A.fn("haMomOff")(); ok("B: Mom mode off → nothing, and nothing is written", planOf(W.A) === "null" && W.A.run("cowAdd('" + KID + "')") === false && !W.db.get("mastery/retrievalPlan")); W.A.momOn();
    ok("B: back as it was → offered again (the checks above changed nothing)", JSON.parse(planOf(W.A)).on.length === 5);
  }
  {
    const off = {}; off[KID] = { week: { mon: "off", tue: "off", wed: "off", thu: "off", fri: "off" } };
    const W = world({ plan: off }); await W.flush(120000);
    ok("B: Mom turned every day off once → her word stands, never put back", planOf(W.A) === "null" && W.A.run("cowAdd('" + KID + "')") === false);
  }
  {
    const on = {}; on[KID] = { week: { mon: "drill", wed: "drill" } };
    const W = world({ plan: on }); await W.flush(120000); const m0 = W.db.log.length;
    ok("B: a child who has card practice on two days → left exactly so", planOf(W.A) === "null" && W.A.run("cowAdd('" + KID + "')") === false && !W.db.writesSince(m0).length && J(W.db.get("mastery/retrievalPlan/" + KID + "/week")) === '{"mon":"drill","wed":"drill"}');
  }
  {
    const W = world({ tree: t => { t.curriculum.subjects[KID].drills = { display: "Drills", tracking: "daily", minutes: 10, days: "Mon Tue Wed Thu Fri" }; } }); await W.flush(120000);
    ok("B: a child with an old every-day drills subject → left alone (never two drills on a day)", W.A.fn("drHasOldDrills")(KID) === true && planOf(W.A) === "null");
  }
  {
    const W = world({ cards: [{ id: "c1", deck: "Facts", name: "2+2", answer: "4", status: "mastered" }] }); await W.flush(120000);
    ok("B: only cards the drill cannot show → left alone", W.A.fn("daCardCount")(KID) === 0 && planOf(W.A) === "null");
  }

  // ── C ──
  let sheetWrite = null, sheetDrills = null;
  {   // what Mom's own "Set it up" + Save gives, on the app without the block
    const tmp = path.join(require("os").tmpdir(), "cards_on_week_before_" + process.pid + ".html"); fs.writeFileSync(tmp, require("./test_fixtures/cards_on_week_out.js").out(SRC));
    try {
      const W = world({ late: true, index: tmp }); await W.flush(120000); const m0 = W.db.log.length;
      const saved = W.A.run("daOpen('" + KID + "') && daSave()"); await W.flush(60000);
      sheetWrite = W.db.writesSince(m0).filter(w => /^mastery\//.test(w.path)).map(w => [w.op, w.path, J(W.db.get(w.path))]);
      sheetDrills = drills(W.A).map(t => [t.day, t.time, t.dur, t.mom, t.id]);
      ok("C premise: the sheet, opened and saved unchanged, puts Daily Drill on the week", saved === true && sheetWrite.length === 1 && sheetDrills.length >= 3, [saved, sheetWrite, sheetDrills]);
    } finally { try { fs.unlinkSync(tmp); } catch (e) {} }
  }
  {
    const W = world({ late: true }); await W.flush(120000); spy(W.A);
    ok("C premise: the family's week is built, school starts 10:30 and Wednesday has its own times", W.A.tasks().length > 20 && W.A.fn("gwRules")().schoolStart === 630 && W.A.fn("dtS")("wednesday", null, "2026-11-11") === "9:30 AM" && !drills(W.A).length);
    const m0 = W.db.log.length, r = W.A.run("cowAdd('" + KID + "')"); await W.flush(60000);
    const ws = W.db.writesSince(m0), mine = ws.filter(w => /^mastery\//.test(w.path)).map(w => [w.op, w.path, J(W.db.get(w.path))]);
    ok("C: one write, an update at mastery/retrievalPlan/<kid>, and it is the sheet's own write", r === true && mine.length === 1 && mine[0][0] === "update" && mine[0][1] === "mastery/retrievalPlan/" + KID && J(mine) === J(sheetWrite), [mine, sheetWrite]);
    ok("C: no whole-node write anywhere: nothing set at mastery, at the plan, or at the week's tasks", !ws.some(w => w.op === "set" && /^(mastery|mastery\/retrievalPlan|week\d+|week\d+\/tasks)$/.test(w.path)), ws.filter(w => w.op === "set").map(w => w.path));
    const D = drills(W.A), mineTasks = W.A.tasks().filter(t => t && t.who === KID);
    ok("C: the week gets the same Daily Drill cards the sheet gives: same days, times, minutes, ids", J(D.map(t => [t.day, t.time, t.dur, t.mom, t.id])) === J(sheetDrills), [D.map(t => [t.day, t.time]), sheetDrills]);
    const win = d => ({ start: toMin(W.A.fn("dtS")(d.day, "10:30 AM", d.iso)), end: toMin(W.A.fn("dtE")(d.day, "4:30 PM", d.iso)) });
    const ISO = { monday: "2026-11-09", tuesday: "2026-11-10", wednesday: "2026-11-11", thursday: "2026-11-12", friday: "2026-11-13" };
    ok("C: every card starts at or after THAT day's school start and ends by that day's end (10:30 to 4:30; Wednesday 9:30 to 2:00)", D.length >= 3 && D.every(t => { const w = win({ day: t.day, iso: ISO[t.day] }); return toMin(t.time) >= w.start && toMin(t.time) + (t.dur || 0) <= w.end; }) && win({ day: "wednesday", iso: ISO.wednesday }).start === 570 && win({ day: "monday", iso: ISO.monday }).start === 630, D.map(t => [t.day, t.time]));
    const wed = D.find(t => t.day === "wednesday"), mon = D.find(t => t.day === "monday");
    ok("C: Wednesday's card is earlier than Monday's, because Wednesday starts earlier", wed && mon && toMin(wed.time) < toMin(mon.time) && toMin(wed.time) < 14 * 60, [wed && wed.time, mon && mon.time]);
    ok("C: on each of those days it comes after the child's other work and the Closing Notebook stays last", D.every(t => { const day = mineTasks.filter(x => x.day === t.day && x !== t), close = day.find(x => /Closing Notebook/.test(x.title || "")), other = day.filter(x => x !== close); return other.every(x => toMin(x.time) <= toMin(t.time)) && (!close || toMin(close.time) >= toMin(t.time) + (t.dur || 0)); }));
    ok("C: Mom is told once, in plain words", (W.A.get("__toasts") || []).filter(t => /Daily Drill is on .*’s week, Mon Tue Wed Thu Fri\. It comes after .* other work, inside your school day\. Change the days on Curriculum\./.test(t)).length === 1, W.A.get("__toasts"));
    const m1 = W.db.log.length; ok("C: asked again, nothing more is written (the days are saved now)", W.A.run("cowAdd('" + KID + "')") === false && !W.db.writesSince(m1).length);
  }

  // ── D ──
  {
    const W = world({ late: true, newFam: true }); await W.flush(60000); spy(W.A);
    ok("D premise: no plan week, nothing built", W.A.fn("_maxPlanWeek")() === 0 && W.A.fn("cowNoWeek")() === true && !W.A.tasks().length);
    const m0 = W.db.log.length, r = W.A.run("cowAdd('" + KID + "')"); await W.flush(30000);
    const ws = W.db.writesSince(m0);
    ok("D: saved with one write, and nothing else is touched or asked", r === true && ws.length === 1 && ws[0].path === "mastery/retrievalPlan/" + KID, ws.map(w => w.op + " " + w.path));
    ok("D: no word about another device, twenty and more seconds later", !(W.A.get("__toasts") || []).some(t => /Another device/.test(t)), W.A.get("__toasts"));
    W.db.api("devX").ref("curriculum").set(W.curr); await W.flush(180000);
    const D = drills(W.A);
    ok("D: when the family's weeks start, the first week's own build lays the Daily Drill, inside each day's own school day", W.A.tasks().length > 20 && D.length >= 3 && D.every(t => toMin(t.time) >= (t.day === "wednesday" ? 570 : 630)) && D.some(t => t.day === "wednesday" && toMin(t.time) < 14 * 60), D.map(t => [t.day, t.time]));
  }

  // ── E ──
  {
    const W = world(); await W.flush(120000);
    W.A.run("var __inner=0; (function(){ var g=cowAdd; cowAdd=function(k){ __inner++; return g(k); }; })(); 0");
    // the taps are wrapped; stand-ins for what they wrap are not reachable, so the watch itself is driven as the wrap drives it
    W.A.run("gruMsg['" + KID + "']='Starting…'; cowWatch('" + KID + "',0);"); await W.flush(4000);
    ok("E: while the units are still being started, nothing is added", W.A.get("__inner") === 0 && !W.db.get("mastery/retrievalPlan"));
    W.A.run("gruMsg['" + KID + "']='Started Clock. The first new cards are in the drills.';"); await W.flush(3000);
    ok("E: a moment after they have started, card practice is on, and the line under the button says so", J(W.db.get("mastery/retrievalPlan/" + KID + "/week")) === '{"mon":"drill","tue":"drill","wed":"drill","thu":"drill","fri":"drill"}' && /^Started Clock\. .* Daily Drill is on .*’s week, Mon Tue Wed Thu Fri\./.test(W.A.run("gruMsg['" + KID + "']")));
    const n = W.A.get("__inner"), m0 = W.db.log.length; await W.flush(60000);
    ok("E: once: no more tries after it worked, and no second write", W.A.get("__inner") === n && !W.db.writesSince(m0).some(w => /retrievalPlan/.test(w.path)));
    W.A.run("__inner=0; cowWatch('kid_a',0);"); await W.flush(120000);
    ok("E: a child it is not for is tried a few times (cards can land late) and then left: " + W.A.get("__inner") + " tries", W.A.get("__inner") === W.A.get("COW_TRIES") && W.A.run("Object.keys(cowTimers).length") === 0 && !W.db.get("mastery/retrievalPlan/kid_a"));
    // the real taps: a tap that starts nothing (Mom off → false) never starts the watch
    W.A.fn("haMomOff")(); const r1 = W.A.run("gruGo('kid_a')"), r2 = W.A.run("pkuGo('kid_a')");
    ok("E: a start tap that did nothing starts no watch", r1 === false && r2 === false && W.A.run("Object.keys(cowTimers).length") === 0);
  }

  // ── F ──
  const FXO = require("./test_fixtures/cards_on_week_out.js"), OUT = FXO.out(SRC);
  ok("F: the fixture takes the block out whole, is steady, and is in the control chain", !/CARDSONWEEK|\bcow[A-Z]|COW_/.test(OUT) && OUT.length === SRC.length - (BLK.length + "// CARDSONWEEK_END\n".length) && FXO.out(OUT) === OUT && require("./test_fixtures/control_chain.js").files().indexOf("cards_on_week_out.js") >= 0);
  ok("F: no 🔀 in index.html", SRC.indexOf("\u{1F500}") < 0);
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });
