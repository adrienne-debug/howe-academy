/*
 * 🧹 NEWFAMLEFT — small leftovers from the walks as a brand-new 1st–2nd and 3rd–4th grade family (Adrienne 2026-12-26: "and lets
 * get new families higher").
 *
 *   A. the block, its marks, the four lines that ask it, nothing written
 *   B. nflNoWeek: only while the plan has answered, holds no week, and no week is built on this device
 *   C. the 🗓 Start our school weeks card drops "First put one daily thing" once a daily thing is on a week
 *   D. the 🌱 start button's long list folds; the 📆 weekly card says which of the two to use
 *   E. the week door, a REPLAY in the demo-week sandbox (the whole app, a pretend database in memory): a family with subjects
 *      and no week adds a subject. Before: "Another device is updating the schedule" ten seconds later. Now: nothing. A family
 *      that is going: the door is the old one.
 *   F. the fixture
 *
 *   run: node test_new_fam_left.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const INDEX = path.join(__dirname, "index.html");
const SRC = fs.readFileSync(INDEX, "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const a = SRC.indexOf("// NEWFAMLEFT_START"), b = SRC.indexOf("// NEWFAMLEFT_END");
const BLK = SRC.slice(a, b), CODE = BLK.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n"), REST = SRC.slice(0, a) + SRC.slice(b);

// ── A ──
ok("A: the block is marked once, right after NBONWEEK_END", a > 0 && b > a && SRC.split("// NEWFAMLEFT_START").length === 2 && SRC.indexOf("// NBONWEEK_END\n// NEWFAMLEFT_START") > 0);
ok("A: it cites her words and the date", /2026-12-26/.test(BLK) && /lets get new\s*(\/\/ )?families higher/.test(BLK.replace(/\n/g, " ")));
ok("A: nothing is written: no db, no storage, no set/update/remove in its code", !/\bdb\b|HA_LS|localStorage|\.set\(|\.update\(|\.remove\(|\.transaction\(/.test(CODE));
ok("A: no child or family name in the block", !/lincoln|ellis|lucy|julian|howe|dewalt|burris/i.test(BLK));
ok("A: Mom's Day is changed from the block, after it is drawn; renderMomsDay's own line is as it was", /if\(typeof renderMomsDay==="function"\)\{ const nflMd0=renderMomsDay;\n  renderMomsDay=function\(el\)/.test(CODE) && REST.indexOf("?' — school is on the schedule below.':'.')+' 🎉</div>';") > 0 && /const NFL_SCHED_WORD="Nothing waiting on you right now — school is on the schedule below\.";/.test(CODE) && REST.indexOf("Nothing waiting on you right now'+") > 0);
ok("A: the Notebooks header asks it before the week label", REST.indexOf("((typeof nflNoWeek===\"function\"&&nflNoWeek())?'':'<div style=\"font-size:13px;font-weight:700;color:#9a3412\">— '+wkLabel+'</div>')") > 0);
ok("A: the Scores page no longer shows a builder's file name", !/PLAN_scores_page[^\n]*<\/div>'/.test(REST) && REST.indexOf("get their own sections next.</div>'") > 0);
ok("A: the 🧩 list asks it for a unit with its block off", REST.indexOf("((typeof nflOwnPages===\"function\"&&nflOwnPages(u))?'its own pages print':'no pages in the notebook')") > 0);
ok("A: the 🌱 row hands its words to nflShortSay", REST.indexOf("((typeof nflShortSay===\"function\")?nflShortSay(say,list,plan.length):say)") > 0);
ok("A: the other three wraps are made inside the block, by name, each waiting on what it wraps", /if\(typeof pwMomDayHtml==="function"\)\{ const nflPw0=pwMomDayHtml;\n  pwMomDayHtml=function\(\)/.test(CODE) && /if\(typeof ufRowHtml==="function"\)\{ const nflUf0=ufRowHtml;\n  ufRowHtml=function\(kid\)/.test(CODE) && /if\(typeof _rlwCurrDoor==="function"\)\{ const nflDoor0=_rlwCurrDoor;\n  _rlwCurrDoor=function\(label,pairs,undo,o\)\{ if\(nflNoWeek\(\)\) return \[\]; return nflDoor0\(label,pairs,undo,o\); \};\n\}/.test(CODE));
ok("A: with the blocks it wraps taken out, the block still loads and its own helpers answer", (() => { try { const r = (new Function(BLK + "\nreturn [nflNoWeek(), nflOwnPages({}), nflShortSay('a', 'b', 9)];"))(); return r[0] === false && r[1] === false && r[2] === "a"; } catch (e) { return false; } })());
ok("A: the door itself (RELAY) is not edited: its first line is as it was", SRC.indexOf("function _rlwCurrDoor(label,pairs,undo,o){\n  o=o||{}; const lays=[]; const saved=[];") > 0);

// the block on stubs
function mk(o) {
  o = o || {};
  const calls = { door: 0, pw: 0 };
  const env = {
    fbCurrLoaded: o.curr !== false, _maxPlanWeek: () => (o.plan === undefined ? 0 : o.plan), _activeWeekEmpty: () => o.built !== true,
    unblOwn: u => !!(u && u.own), pwMsg: o.msg || "", pwHasDaily: () => !!o.daily,
    pwMomDayHtml: function () { calls.pw++; return "CARD"; },
    ufRowHtml: kid => (o.feed === undefined ? '<div id="unitfeed-row">Turn this on and a new unit starts for Maya by itself each week.</div>' : o.feed),
    gruPlan: kid => (o.gplan === undefined ? [{ id: "x" }] : o.gplan),
    _rlwCurrDoor: function (l, p) { calls.door++; return (p || []).slice(); },
    renderMomsDay: function (el) { calls.md = (calls.md || 0) + 1; return "R"; }, document: { getElementById: () => o.content || null }
  };
  if (o.noFns) { delete env._maxPlanWeek; delete env._activeWeekEmpty; }
  const keys = Object.keys(env);
  const api = (new Function(...keys, BLK + "\nreturn { nflNoWeek, nflOwnPages, nflShortSay, card: () => pwMomDayHtml(), msg: () => pwMsg, feed: k => ufRowHtml(k), door: (l, p, u, x) => _rlwCurrDoor(l, p, u, x), md: el => renderMomsDay(el), MAX: NFL_LIST_MAX };"))(...keys.map(k => env[k]));
  api.calls = calls; return api;
}

// ── B ──
ok("B: plan answered, no plan week, nothing built → no week yet", mk().nflNoWeek() === true);
ok("B: the plan has not answered yet → false (an opening app is never read as a new family)", mk({ curr: false }).nflNoWeek() === false);
ok("B: one plan week → false", mk({ plan: 1 }).nflNoWeek() === false);
ok("B: a week built on this device → false", mk({ built: true }).nflNoWeek() === false);
ok("B: a family that is going (30 plan weeks, a week built) → false", mk({ plan: 30, built: true }).nflNoWeek() === false);
ok("B: the plan helpers missing → false", mk({ noFns: true }).nflNoWeek() === false);
ok("B: own pages follows the Units tab's rule and nothing else", mk().nflOwnPages({ own: true }) === true && mk().nflOwnPages({}) === false && mk().nflOwnPages(null) === false);

{ const W = "Nothing waiting on you right now — school is on the schedule below. 🎉";
  const page = () => { const ds = [{ childElementCount: 2, textContent: "x " + W }, { childElementCount: 0, textContent: "Other" }, { childElementCount: 0, textContent: W }]; return { ds, querySelectorAll: s => (s === "div" ? ds : []) }; };
  let p = page(), m = mk(); ok("B: Mom's Day, no week yet → that one line stops at 'right now.', nothing else is touched", m.md(p) === "R" && m.calls.md === 1 && p.ds[2].textContent === "Nothing waiting on you right now. 🎉" && p.ds[0].textContent === "x " + W && p.ds[1].textContent === "Other");
  p = page(); mk({ plan: 3, built: true }).md(p); ok("B: a family that is going → the line is as it was", p.ds[2].textContent === W);
  p = page(); m = mk({ content: p }); ok("B: called with no element → the page's own box is used", m.md() === "R" && p.ds[2].textContent === "Nothing waiting on you right now. 🎉");
  ok("B: a page with no such line, or no page → nothing happens", mk().md({ querySelectorAll: () => [] }) === "R" && mk().md() === "R");
}
// ── C ──
const DAILY = "First put one daily thing on a child’s week, like the notebook. Then come back here.";
ok("C: the word the card sets is the one the block looks for", SRC.indexOf('return say("' + DAILY + '")') > 0);
{ const m = mk({ msg: DAILY, daily: false }); ok("C: still no daily thing → the word stays", m.card() === "CARD" && m.msg() === DAILY); }
{ const m = mk({ msg: DAILY, daily: true }); ok("C: a daily thing is on a week → the word is gone, the card is drawn by the old function", m.card() === "CARD" && m.msg() === "" && m.calls.pw === 1); }
{ const m = mk({ msg: "Pick at least one day.", daily: true }); ok("C: any other word stays", m.card() === "CARD" && m.msg() === "Pick at least one day."); }

// ── D ──
{ const m = mk(), list = "A (Stage 1), B (Stage 2), C (x), D (x), E (x), F (x), G (x)", say = "One tap starts " + list + " for Maya, a few new cards at a time.";
  const s = m.nflShortSay(say, list, 7);
  ok("D: seven units → the sentence says 7 units and the names fold under See the 7 units", s.indexOf("One tap starts 7 units for Maya, a few new cards at a time.") === 0 && /<details class="nfl-units"[^>]*><summary[^>]*>See the 7 units<\/summary><div[^>]*>A \(Stage 1\), B \(Stage 2\), C \(x\), D \(x\), E \(x\), F \(x\), G \(x\)<\/div><\/details>$/.test(s), s);
  ok("D: every unit name is still on the card", list.split(", ").every(x => s.indexOf(x) > 0));
  ok("D: six or fewer → as before", m.MAX === 6 && m.nflShortSay(say, list, 6) === say);
  ok("D: words that do not hold the list → as before", m.nflShortSay("Something else.", list, 9) === "Something else.");
  ok("D: a name with $ signs is not read as a pattern", m.nflShortSay("x " + list + " y", list, 9).indexOf("x 9 units y") === 0 && m.nflShortSay("One $& two", "$&", 9).indexOf("One 9 units two") === 0);
}
{ const m = mk(), h = m.feed("maya");
  ok("D: weekly card off + the green button still has units → one line says which to use", /<div id="nfl-feed-tip"[^>]*>This is the slower way to do the green button’s job\. Tap the green button to start them all now, or turn this on to start one a week instead\.<\/div><\/div>$/.test(h) && h.indexOf('<div id="unitfeed-row">Turn this on') === 0, h);
  ok("D: the green button has nothing left → as before", mk({ gplan: [] }).feed("maya") === '<div id="unitfeed-row">Turn this on and a new unit starts for Maya by itself each week.</div>');
  ok("D: only the second tap is left → as before", mk({ gplan: [{ id: "x", later: true }] }).feed("maya").indexOf("nfl-feed-tip") < 0);
  ok("D: the weekly card is on (other words) → as before", mk({ feed: '<div id="unitfeed-row">Clock starts in 3 days.</div>' }).feed("maya") === '<div id="unitfeed-row">Clock starts in 3 days.</div>');
  ok("D: no card → no card", mk({ feed: "" }).feed("maya") === "");
}
// the door on stubs
{ const m = mk(), r = m.door("x", [{ kid: "a", sk: "b" }], [], {}); ok("E0: no week yet → the door is not asked and answers no pairs", Array.isArray(r) && r.length === 0 && m.calls.door === 0); }
{ const m = mk({ plan: 3, built: true }), r = m.door("x", [{ kid: "a", sk: "b" }], [], {}); ok("E0: a family that is going → the old door, same answer", r.length === 1 && m.calls.door === 1); }

// ── E. the replay ──
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const FX = JSON.parse(fs.readFileSync(path.join(__dirname, "test_fixtures", "living_demo_family.json"), "utf8"));
const ms = (y, m, d, h, mi) => new Date(y, m - 1, d, h || 0, mi || 0, 30).getTime();
function world(newFam) {
  const clock = S.makeClock(ms(2026, 11, 9, 9, 5)); clock.boot = clock.now;
  const sched = S.makeScheduler(clock);
  const tree = JSON.parse(JSON.stringify(FX.db));
  if (newFam) tree.curriculum = { subjects: tree.curriculum.subjects };   // subjects on the list, no plan week, no dated lesson
  const db = S.makeDb(tree, clock, sched);
  const A = S.bootDevice({ name: "mom", dev: "devA", db, clock, sched, family: FX.family, indexPath: INDEX }); A.momOn();
  const flush = async (msAhead) => { await sched.run(clock.now + (msAhead == null ? 30000 : msAhead)); };
  return { clock, sched, db, A, flush };
}
const spy = A => A.run("var __toasts=[]; (function(){ var g=gwShowToast; gwShowToast=function(m){ __toasts.push(String(m)); return g.apply(this,arguments); }; })(); 0");
const kid = Object.keys(FX.db.curriculum.subjects)[0], sk = Object.keys(FX.db.curriculum.subjects[kid]).filter(k => !/_nb$/.test(k))[0];
const DOOR = 'JSON.stringify(_rlwCurrDoor("📚 test added",[{kid:"' + kid + '",sk:"' + sk + '"}],[],{toast:false,sweep:true}))';
(async () => {
  {   // before: the block's rule switched off
    const W = world(true); await W.flush(60000); spy(W.A);
    ok("E premise: subjects on the list, no plan week, no week built", W.A.fn("_maxPlanWeek")() === 0 && W.A.fn("_activeWeekEmpty")() === true && W.A.fn("nflNoWeek")() === true && !Object.keys(W.db.get("week1/tasks") || {}).length);
    W.A.run("nflNoWeek=function(){ return false; }");
    W.A.run(DOOR); await W.flush(20000);
    ok("E: even then, no other device is blamed when no other device is there (the one set-up's own rule, 2026-12-28)", !(W.A.get("__toasts") || []).some(t => /^Another device/.test(t)), W.A.get("__toasts"));
    W.A.run("_rlwFire=wvFire0; 0");
    W.A.run(DOOR); await W.flush(20000);
    ok("E before: the door waits for a week that is not there and then blames another device", (W.A.get("__toasts") || []).some(t => /^Another device is updating the schedule/.test(t)), W.A.get("__toasts"));
  }
  {   // now
    const W = world(true); await W.flush(60000); spy(W.A);
    const mark = W.db.log.length;
    const r = W.A.run(DOOR); await W.flush(20000);
    ok("E now: the door answers no pairs, says nothing, and nothing is written", r === "[]" && !(W.A.get("__toasts") || []).length && !W.db.writesSince(mark).length, [r, W.A.get("__toasts"), W.db.writesSince(mark).map(w => w.op + " " + w.path).slice(0, 5)]);
    // the plan arrives (the first lesson subject / Start our school weeks): the first week builds itself with every subject
    W.db.api("devX").ref("curriculum").set(FX.db.curriculum); await W.flush(120000);
    ok("E now: when the plan gets its weeks, the first week builds itself and the rule steps aside", Object.keys(W.db.get("week1/tasks") || {}).length > 20 && W.A.fn("nflNoWeek")() === false, Object.keys(W.db.get("week1/tasks") || {}).length);
    ok("E now: the subject that was added before the week is on it", W.A.tasks().some(t => t && (t.subject === sk || t.sk === sk || t.subjKey === sk || JSON.stringify(t).indexOf('"' + sk + '"') >= 0)));
  }
  {   // a family that is going
    const W = world(false); await W.flush(120000); spy(W.A);
    ok("E going premise: the family's week is built", Object.keys(W.db.get("week1/tasks") || {}).length > 20 && W.A.fn("nflNoWeek")() === false);
    const got = W.A.run('(function(){ var pairs=[{kid:"' + kid + '",sk:"' + sk + '"}]; var r0=JSON.stringify(_rlwLays("' + kid + '","' + sk + '")?pairs:[]); var r=JSON.stringify(_rlwCurrDoor("📚 test",pairs,[],{toast:false})); return r===r0; })()');
    await W.flush(30000);
    ok("E going: the door answers what the old door answers, and no 'another device' word", got === true && !(W.A.get("__toasts") || []).some(t => /Another device/.test(t)), [got, W.A.get("__toasts")]);
  }
  // ── F ──
  const FXO = require("./test_fixtures/new_fam_left_out.js"), OUT = FXO.out(require("./test_fixtures/home_first_out.js").out(SRC));   // a later block asks one of these too
  ok("F: the fixture takes the block and its four lines out, is steady, and is in the control chain", !/NEWFAMLEFT|nfl[A-Z]|NFL_/.test(OUT) && FXO.out(OUT) === OUT && OUT.indexOf("(PLAN_scores_page_2026-11-03.md).</div>'") > 0 && require("./test_fixtures/control_chain.js").files().indexOf("new_fam_left_out.js") >= 0);
  ok("F: no 🔀 in index.html", SRC.indexOf("\u{1F500}") < 0);
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });
