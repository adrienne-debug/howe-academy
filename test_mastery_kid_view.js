/* test_mastery_kid_view.js — slice 1 of PLAN_mastery_per_kid_2026-12-15.md (her "do step 1" 2026-12-15: Mastery per kid)
 *
 * The question this answers, before any app code changes: if a device held ONLY one kid's Mastery records, would every
 * answer about that kid be the same as today, when it holds everyone's?
 *
 * "One kid's records" (kidView, below — the definition a per-kid load must match) is:
 *     mastery/<kid>  and every  mastery/<kid>_<kind>                       the kid's own cards, bank, settings, sessions …
 *     mastery/<log>/<kid>   for history, studyLog, gameLog, matchLog, sprintLog, studyBack, retrievalPlan
 *     mastery/printLog, studyReview, _genCache                              family-wide, small
 * and nothing else (no other kid, no _backup_*).
 *
 * The whole app runs in the sandbox (test_fixtures/demo_week_sandbox.js), started twice per kid on the SAME made-up
 * family: once with everyone's Mastery (today) and once with only that kid's view. Then:
 *   1. the view is what it says: nothing of another kid's, and the kid's own records are untouched
 *   2. THE SWEEP — every pinned one-kid function in index.html that takes the kid first (test_fixtures/mastery_readers.json)
 *      is called for that kid in both worlds; the answer, the Mastery writes, the kid's records in memory and the kid's
 *      records in the database afterwards must be byte-for-byte the same. The few that are NOT the same are the functions
 *      that look at a brother or sister — they are pinned by name (NEEDS_OTHERS), so a new one cannot appear unseen.
 *   3. no function called for one kid writes to another kid's records
 *   4. the screens a kid uses (Kids' Corner in each mode, the Mastery page) draw byte-for-byte the same
 *   5. which kids' records each screen really reads (a recorder on the data) — the facts behind the plan's device rules
 *   6. the week build is the one thing that must never run on a part-load: it lays every kid's drill cards from their records
 *   7. optional, read-only, local file: MASTERY_SNAPSHOT=<a saved copy of the mastery node as JSON> — sizes per kid, and
 *      the same sweep on the real shapes (the real kids are renamed onto the made-up family; nothing is fetched or written)
 *
 * No app code is changed or loaded differently by this test. Not covered: functions in the lazy files (classes.js, env.js,
 * games.js, eic.js, guest.js — the sandbox runs index.html only) and functions that take no kid or need more than the
 * sweep can guess; step 2 prints the counts.
 *
 *   run: node test_mastery_kid_view.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const SB = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const FX = JSON.parse(fs.readFileSync(path.join(__dirname, "test_fixtures", "living_demo_family.json"), "utf8"));
const PIN = JSON.parse(fs.readFileSync(path.join(__dirname, "test_fixtures", "mastery_readers.json"), "utf8"));
const INDEX = path.join(__dirname, "index.html");
const SRC = fs.readFileSync(INDEX, "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 1800) + ")" : "")); } };
const clone = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));
const J = v => JSON.stringify(v === undefined ? null : v);

const ROSTER = FX.family.roster.map(r => r.id);
const KID_LOGS = ["gameLog", "history", "matchLog", "retrievalPlan", "sprintLog", "studyBack", "studyLog"];   // = test_mastery_readers_pin.js
const SHARED = ["_genCache", "printLog", "studyReview"];

// ── the definition: one kid's view of the mastery node ──────────────────────────────────────────────────────────
// A top-level key belongs to the roster kid with the LONGEST id it starts with ("ann" and "ann_b" never share records).
function ownerOf(key, roster) {
  let best = null;
  roster.forEach(k => { if ((key === k || key.indexOf(k + "_") === 0) && (!best || k.length > best.length)) best = k; });
  return best;
}
function kidView(full, kid, roster) {
  const out = {};
  Object.keys(full || {}).forEach(key => {
    if (ownerOf(key, roster) === kid) { out[key] = full[key]; return; }
    if (KID_LOGS.indexOf(key) >= 0) { if (full[key] && full[key][kid] !== undefined && full[key][kid] !== null) out[key] = { [kid]: full[key][kid] }; return; }
    if (SHARED.indexOf(key) >= 0) out[key] = full[key];
  });
  return clone(out);
}
const bytes = v => Buffer.byteLength(JSON.stringify(v === undefined ? null : v));

// ── a made-up family's Mastery, in the shapes the real node has (2026-12-15) ────────────────────────────────────
const AT = new Date(2026, 10, 11, 10, 30, 0).getTime();   // Wednesday 11/11 10:30 — inside the demo family's week 1 (Nov 9–15)
function makeMastery() {
  const M = {}; const DECKS = ["Math Facts", "Sight Words", "Capitals", "Roots"]; const day = n => { const d = new Date(AT - n * 86400000); return d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0"); };
  const iso = k => k.slice(0, 4) + "-" + k.slice(4, 6) + "-" + k.slice(6, 8);
  M.history = {}; M.studyLog = {}; M.gameLog = {}; M.matchLog = {}; M.sprintLog = {}; M.studyBack = {}; M.retrievalPlan = {};
  ROSTER.forEach((kid, ki) => {
    const tag = "k" + ki, items = [], bank = [], defs = {};
    const decks = DECKS.slice(0, 2 + (ki % 3)).concat(ki % 2 ? ["Shared Deck"] : []);   // decks differ by kid; one deck name is shared by two kids
    decks.forEach((deck, di) => {
      for (let i = 0; i < 9; i++) {
        const tier = ["daily", "daily", "weekly", "monthly", "mastered"][(i + ki + di) % 5];
        items.push({ id: tag + "_" + di + "_" + i, subject: deck, type: deck.toLowerCase(), prompt: deck + " q" + i + " " + tag, answer: "a" + i + tag, tier, status: i % 7 === 6 ? "pulled" : "active",
          consecutive_correct: (i + ki) % 4, drop_count: i % 3 === 0 ? 1 : 0, tally_dots: (i * 2 + ki) % 6, cycle: 1 + (i % 12), next_due: 230 + ((i + di) % 9), review_mode: i % 2 ? "flash" : "type" });
        defs[deck + " q" + i + " " + tag] = "definition " + i + " for " + tag;
      }
      for (let i = 9; i < 16; i++) bank.push({ cat: deck, name: deck + " q" + i + " " + tag, def: "bank def " + i + " " + tag, order: i, ch: 1 + (i % 3) });
    });
    M[kid] = items; M[kid + "_custom_items"] = bank;
    M[kid + "_settings"] = { definitions: defs, cat_modes: { [decks[0]]: "flash", [decks[1]]: "type" }, cat_intro_max: { [decks[0]]: 3 }, cat_gate: {}, match_best: { [decks[0] + "|two"]: 40 + ki }, ladder: [1, 2, 4], drop_threshold: 2,
      load: { cap: 20 + ki }, gameLikes: { memory: { up: 1 } }, gameRules: { memory: { then: "say" } }, new_budget: 3 + ki, show_me: ki % 2 === 0, leveled_on: iso(day(1)), evened_at: AT - 86400000, cat_hold: {}, eic: false };
    M[kid + "_bank_order"] = { [decks[0]]: bank.filter(b => b.cat === decks[0]).map(b => b.name) };
    M[kid + "_sessions"] = { dailystudy: { name: "Daily study", emoji: "📚", kind: "mix", who: kid, decks: decks.slice(0, 2), newPerDay: 3, maxCards: 15, passes: 1, order: "due" } };
    M[kid + "_visuals"] = { [decks[0] + "_" + decks[0] + " q1 " + tag]: { emoji: "⭐" } };
    M[kid + "_paperDrills"] = { p1: { deck: decks[0], date: iso(day(2)), n: 10 } };
    M[kid + "_spelltests"] = { t1: { date: iso(day(3)), words: ["one", "two"], right: 1 } };
    M[kid + "_checkup"] = {}; M[kid + "_tests"] = {};
    const H = {}, SL = { dailystudy: {} }, GL = {};
    for (let n = 1; n <= 12; n++) {
      if ((n + ki) % 4 === 0) continue;
      const dk = day(n), its = items.slice(n % 5, n % 5 + 6).map((it, j) => ({ id: it.id, prompt: it.prompt, ok: (j + n) % 3 !== 0, tier: it.tier }));
      H[dk] = { date: iso(dk), items: its, correct: its.filter(x => x.ok).length, miss: its.filter(x => !x.ok).length, total: its.length, shown: its.length, scored: its.length, pct: Math.round(100 * its.filter(x => x.ok).length / its.length), printNum: n, close: AT - n * 86400000 };
      if (n % 2) SL.dailystudy[dk] = { date: dk, items: its, correct: H[dk].correct, miss: H[dk].miss, total: its.length, shown: its.length, secs: 200 + n, printNum: n };
      if (n % 3 === 0) GL[dk] = { ["-G" + tag + n]: { at: AT - n * 86400000, deck: decks[0], game: "memory", secs: 60 + n, items: its.slice(0, 3).map(x => ({ id: x.id, ok: x.ok, n: 1 })) } };
    }
    M.history[kid] = H; M.studyLog[kid] = SL; M.gameLog[kid] = GL;
    M.matchLog[kid] = { ["-M" + tag + "1"]: { date: iso(day(2)), deck: decks[0], pair: "two", style: "memory", sec: 44 + ki, isPB: true, ts: AT - 2 * 86400000 } };
    M.sprintLog[kid] = { ["-S" + tag + "1"]: { date: iso(day(3)), deck: decks[0], a: 10, b: 14, best: 14, gain: 4, gainPct: 40, pctA: 50, pctB: 70, snum: 1, src: "drill", total: 20, ts: AT - 3 * 86400000 } };
    if (ki < 2) M.studyBack[kid] = { dailystudy: { date: day(1), correct: 4, miss: 2, total: 6, secs: 120, ts: AT - 86400000 } };
    M.retrievalPlan[kid] = { week: { mon: "drill", tue: "sprint", wed: "match", thu: "sprint", fri: "recheck" } };
  });
  M.printLog = [{ date: "2026-11-09", num: 1 }, { date: "2026-11-10", num: 2 }];
  M.studyReview = { floor: 70 };
  M._backup_old_20260701 = { note: "a left-over backup nothing reads", items: new Array(20).fill("x") };
  return M;
}

// ── a device ────────────────────────────────────────────────────────────────────────────────────────────────────
async function world(tree, name) {
  const clock = SB.makeClock(AT); clock.boot = clock.now; const sched = SB.makeScheduler(clock);
  const db = SB.makeDb(tree, clock, sched);
  let seed = 7; const M = Object.create(Math); M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const d = SB.bootDevice({ name, dev: "dev_" + name, db, clock, sched, family: FX.family, indexPath: INDEX, globals: { Math: M } });
  d.run("try{ if(typeof haMomOff==='function') haMomOff(); }catch(e){}");                     // a kid's device: Mom mode off
  await sched.run(clock.now + 30000);
  const W = { d, db, clock, sched, reseed: n => { seed = n || 7; }, base: clone(db.tree.root.mastery || {}) };
  W.reset = () => {   // the Mastery records back to the start, in the database and in memory; nothing queued
    db.tree.root.mastery = clone(W.base); sched.timers.clear();
    d.ctx.__mj = JSON.stringify(W.base); d.run("masteryData=(typeof haDecodeMastery==='function'?haDecodeMastery(JSON.parse(__mj)):JSON.parse(__mj)); _haMastReady=true;");
  };
  return W;
}
// one call, measured
function callIn(W, kid, expr) {
  W.reset(); W.reseed(11); const n0 = W.db.log.length;
  const t0 = Date.now(); let r; try { r = vm.runInContext("(function(){ let o; try{ o={v:(" + expr + ")}; }catch(e){ o={err:String(e&&e.message||e)}; } try{ const s=JSON.stringify(o,function(k,v){ return (typeof v==='function')?'[fn]':(v&&v.nodeType)?'[el]':v; }); return s===undefined?'{}':s; }catch(e){ return JSON.stringify({unserialisable:String(e&&e.message||e)}); } })()", W.d.ctx, { timeout: 4000 }); } catch (e) { r = JSON.stringify({ stopped: String(e && e.code || e && e.message || e).slice(0, 60) }); }
  if (process.env.MKV_TRACE && Date.now() - t0 > 300) console.log("      slow " + (Date.now() - t0) + " ms  " + expr.slice(0, 60));
  const writes = W.db.log.slice(n0).filter(l => /^mastery(\/|$)/.test(l.path)).map(l => l.op + " " + l.path + (l.keys ? " {" + l.keys.join(",") + "}" : ""));
  const mem = JSON.parse(W.d.run("JSON.stringify(masteryData)"));
  const treeM = W.db.tree.root.mastery || {};
  // a write that lands on another kid's records
  const foreign = [];
  W.db.log.slice(n0).forEach(l => {
    if (!/^mastery(\/|$)/.test(l.path)) return;
    const paths = l.keys && l.path === "mastery" ? l.keys.map(k => "mastery/" + k) : [l.path];
    paths.forEach(p => { const s = p.split("/"); const o = ownerOf(s[1] || "", ROSTER); if (o && o !== kid) foreign.push(l.op + " " + p); if (KID_LOGS.indexOf(s[1]) >= 0 && s[2] && ROSTER.indexOf(s[2]) >= 0 && s[2] !== kid) foreign.push(l.op + " " + p); });
  });
  return { r, writes, mem: J(kidView(mem, kid, ROSTER)), tree: J(kidView(treeM, kid, ROSTER)), foreign, othersTouched: J(otherKids(treeM, kid)) !== J(otherKids(W.base, kid)) };
}
function otherKids(M, kid) { const o = {}; Object.keys(M || {}).forEach(k => { const w = ownerOf(k, ROSTER); if (w && w !== kid) o[k] = M[k]; else if (KID_LOGS.indexOf(k) >= 0) { o[k] = {}; Object.keys(M[k] || {}).forEach(x => { if (x !== kid) o[k][x] = M[k][x]; }); } }); return o; }

// ── the sweep's list: pinned one-kid functions in index.html whose first parameter is the kid ───────────────────
const PARAMS = {};
SRC.split("\n").forEach(ln => { const m = /^(?:async\s+)?function\s+([A-Za-z0-9_$]+)\s*\(([^)]*)\)/.exec(ln); if (m && PIN[m[1]] && !PARAMS[m[1]]) PARAMS[m[1]] = m[2].split(",").map(s => s.trim().replace(/=.*$/, "")).filter(Boolean); });
const SECOND = { cat: "deck", deck: "deck", subject: "deck", subj: "deck", d: "deck", c: "deck", category: "deck", sid: "sid", sess: "sid", today: "iso", date: "iso", ds: "iso", dateStr: "iso", iso: "iso", now: "now", ts: "now", dk: "dk", dateKey: "dk", key: "dk" };
// not swept: with only the kid given these never return (they need their other arguments) — the morning leveling and its catch-up.
// They read and write mastery/<kid> and <kid>_settings only (pinned in mastery_readers.json); the plan covers them by the write gate.
const SKIP = ["reApply", "reCatchUp"];
function sweepList() {
  const list = [];
  Object.keys(PIN).sort().forEach(name => {
    const e = PIN[name], p = PARAMS[name];
    if (e.file !== "index.html" || e.need !== "one" || !p || SKIP.indexOf(name) >= 0) return;
    if (p.length && /^(kid|k|who|kidKey)$/.test(p[0])) {
      list.push({ name, args: "K", how: "(kid)" });
      if (p[1] && SECOND[p[1]]) list.push({ name, args: "K," + SECOND[p[1]], how: "(kid," + p[1] + ")" });
    } else if (!p.length && e.reach.some(t => /masteryKid/.test(t))) list.push({ name, args: "", how: "() with the kid on screen" });
  });
  return list;
}
function exprFor(it, kid, M) {
  const deck = ((M[kid] || [])[0] || {}).subject || "Math Facts", vals = { K: J(kid), deck: J(deck), sid: J("dailystudy"), iso: J("2026-11-11"), now: String(AT), dk: J(Object.keys((M.history || {})[kid] || { "20261110": 1 })[0]) };
  return it.name + "(" + it.args.split(",").filter(Boolean).map(a => vals[a]).join(",") + ")";
}

// the functions that give a DIFFERENT answer when only the kid's own records are held — each one looks at another kid.
// Pinned by name: a per-kid load must send these to "load everyone first" (the plan, §5). Empty = no such function found.
const NEEDS_OTHERS = [];
// these hand the per-kid logs on WHOLE (history, studyLog …) for their caller to pick the kid from — so their answer carries the
// other kids along. They are compared on the kid's own part of each log. (mlsData → mlWindow(kid, …) reads only [kid].)
const HANDS_LOGS_ON = ["mlsData"];

function firstDiff(p) { let i = 0; while (i < p[0].length && p[0][i] === p[1][i]) i++; return { full: p[0].slice(Math.max(0, i - 70), i + 110), view: p[1].slice(Math.max(0, i - 70), i + 110) }; }
async function sweep(full, label, list) {
  const res = { same: 0, diff: [], foreign: [], real: 0, wrote: 0, threwBoth: 0 };
  // the family's week is built ONCE, by a device that holds everyone's records (as today); both worlds then start on that same week.
  // (A device holding one kid's records must not build the week at all — step 6 shows why.)
  const W0 = await world({ ...clone(FX.db), mastery: clone(full) }, "builder");
  const BASE = clone(W0.db.tree.root); res.base = BASE;
  for (const kid of ROSTER) {
    const WF = await world({ ...clone(BASE), mastery: clone(full) }, "full_" + kid);
    const WV = await world({ ...clone(BASE), mastery: kidView(full, kid, ROSTER) }, "view_" + kid);
    [WF, WV].forEach(W => W.d.run("masteryKid=" + J(kid) + "; try{ kcKid=" + J(kid) + "; }catch(e){}"));
    for (const it of list) {
      const expr = exprFor(it, kid, full);
      [WF, WV].forEach(W => W.d.run("masteryKid=" + J(kid) + ";"));
      const a = callIn(WF, kid, expr), b = callIn(WV, kid, expr);
      if (HANDS_LOGS_ON.indexOf(it.name) >= 0) [a, b].forEach(x => { try { const o = JSON.parse(x.r); KID_LOGS.forEach(l => { if (o.v && o.v[l]) { if (o.v[l][kid] === undefined) delete o.v[l]; else o.v[l] = { [kid]: o.v[l][kid] }; } }); x.r = JSON.stringify(o); } catch (e) {} });
      const same = a.r === b.r && J(a.writes) === J(b.writes) && a.mem === b.mem && a.tree === b.tree;
      if (same) res.same++; else res.diff.push({ fn: it.name, how: it.how, kid, what: a.r !== b.r ? "answer" : J(a.writes) !== J(b.writes) ? "writes" : a.mem !== b.mem ? "memory" : "database", ...firstDiff(a.r !== b.r ? [a.r, b.r] : J(a.writes) !== J(b.writes) ? [J(a.writes), J(b.writes)] : a.mem !== b.mem ? [a.mem, b.mem] : [a.tree, b.tree]) });
      if (a.foreign.length || b.foreign.length || a.othersTouched) res.foreign.push({ fn: it.name, kid, w: a.foreign.concat(b.foreign).slice(0, 3) });
      if (/"err"/.test(a.r.slice(0, 8))) res.threwBoth++; else if (a.r !== "{}" && a.r !== '{"v":null}' && a.r !== '{"v":false}' && a.r !== '{"v":""}' && a.r !== '{"v":[]}' && a.r !== '{"v":{}}' && a.r !== '{"v":0}') res.real++;
      if (a.writes.length) res.wrote++;
    }
    res["W_" + kid] = { WF, WV };
  }
  return res;
}

async function page(W, pre, fn) { W.reset(); W.reseed(5); if (pre) W.d.run(pre); return W.d.run("(function(){ const el=document.createElement('div'); try{ " + fn + "(el); }catch(e){ return 'ERR '+(e&&e.message); } return el.innerHTML; })()"); }

(async () => {
  const FULL = makeMastery();
  const list = sweepList();

  console.log("── 1. the view is what it says ──");
  {
    const v = kidView(FULL, ROSTER[0], ROSTER), keys = Object.keys(v);
    ok("a kid's view holds the kid's own records, the kid's logs and the family-wide ones — nothing else", keys.every(k => ownerOf(k, ROSTER) === ROSTER[0] || KID_LOGS.indexOf(k) >= 0 || SHARED.indexOf(k) >= 0) && !keys.some(k => /^_backup_/.test(k)), keys);
    ok("…no other kid appears anywhere in it", !ROSTER.slice(1).some(o => J(v).indexOf("\"" + o + "\"") >= 0 || keys.some(k => k.indexOf(o) === 0)));
    ok("…and the kid's own records are byte-for-byte the full node's", Object.keys(FULL).filter(k => ownerOf(k, ROSTER) === ROSTER[0]).every(k => J(v[k]) === J(FULL[k])) && KID_LOGS.every(l => J((v[l] || {})[ROSTER[0]]) === J((FULL[l] || {})[ROSTER[0]])));
    ok("the longest roster id owns a key (\"ann_b_settings\" is ann_b's, never ann's)", ownerOf("ann_b_settings", ["ann", "ann_b"]) === "ann_b" && ownerOf("ann_settings", ["ann", "ann_b"]) === "ann" && ownerOf("annie", ["ann"]) === null && ownerOf("history", ["ann"]) === null);
    const sizes = ROSTER.map(k => bytes(kidView(FULL, k, ROSTER)));
    ok("(made-up family) the whole node is " + bytes(FULL) + " bytes; one kid's view is " + sizes.join(" / "), sizes.every(s => s < bytes(FULL) * 0.6));
    const all = {}; ROSTER.forEach(k => { const w = kidView(FULL, k, ROSTER); Object.keys(w).forEach(key => { if (KID_LOGS.indexOf(key) >= 0) all[key] = Object.assign(all[key] || {}, w[key]); else all[key] = w[key]; }); });
    const dropped = Object.keys(FULL).filter(k => !(k in all));
    ok("every kid's view put together = the full node minus what nothing reads (" + dropped.join(", ") + ")", dropped.every(k => /^_backup_/.test(k)) && Object.keys(all).every(k => J(all[k]) === J(FULL[k])), dropped);
  }

  console.log("\n── 2. the sweep: every one-kid function, the kid's own view vs everyone's ──");
  const R = await sweep(FULL, "made-up", list);
  {
    const fns = new Set(list.map(l => l.name)).size, onePinned = Object.keys(PIN).filter(n => PIN[n].need === "one").length, inIndex = Object.keys(PIN).filter(n => PIN[n].need === "one" && PIN[n].file === "index.html").length;
    ok("(count) " + fns + " of the " + onePinned + " pinned one-kid functions are swept (" + inIndex + " are in index.html; the rest take no kid first or live in the lazy files), " + list.length + " calls × " + ROSTER.length + " kids", fns > 150, fns);
    ok("(count) " + R.real + " calls gave a real answer, " + R.wrote + " wrote to Mastery, " + R.threwBoth + " stopped the same way in both worlds for want of their other arguments", R.real > 200 && R.wrote > 5, R);
    const diffFns = [...new Set(R.diff.map(d => d.fn))].sort();
    ok("every swept function gives the SAME answer, writes, memory and database on the kid's own view" + (NEEDS_OTHERS.length ? " — except the pinned " + NEEDS_OTHERS.length + " that look at another kid" : ""), J(diffFns) === J(NEEDS_OTHERS.slice().sort()), R.diff.slice(0, 6));
  }

  console.log("\n── 3. a call for one kid never writes another kid's records ──");
  ok("no swept call wrote to, or changed, a brother's or sister's Mastery records", !R.foreign.length, R.foreign.slice(0, 6));

  console.log("\n── 4. the screens a kid uses draw the same ──");
  const PAGES = [];
  ["today", "drills", "games", "lists", "month"].forEach(m => PAGES.push({ n: "Kids' Corner ▸ " + m, pre: k => "kcKid=" + J(k) + "; try{ kcCalSet(" + J(m) + "," + J(k) + "); }catch(e){} kcKid=" + J(k) + ";", fn: "renderKidsCorner" }));
  PAGES.push({ n: "Kids' Corner ▸ trophy shelf", pre: k => "kcKid=" + J(k) + "; try{ tsOpenKid=" + J(k) + "; }catch(e){}", fn: "renderKidsCorner", post: "try{ tsOpenKid=null; }catch(e){}" });
  ["drill", "scores", "sprint", "match"].forEach(v => PAGES.push({ n: "Mastery page ▸ " + v, pre: k => "masteryKid=" + J(k) + "; mastView=" + J(v) + ";", fn: "_renderMasteryInner" }));
  {
    let drawn = 0, big = 0; const bad = [];
    for (const kid of ROSTER) {
      const { WF, WV } = R["W_" + kid];
      for (const P of PAGES) {
        const a = await page(WF, P.pre(kid), P.fn), b = await page(WV, P.pre(kid), P.fn);
        if (P.post) { WF.d.run(P.post); WV.d.run(P.post); }
        drawn++; if (a.length > 400 && !/^ERR/.test(a)) big++;
        if (a !== b) { let i = 0; while (i < a.length && a[i] === b[i]) i++; bad.push({ page: P.n, kid, full: a.slice(Math.max(0, i - 60), i + 120), view: b.slice(Math.max(0, i - 60), i + 120) }); }
      }
    }
    const badPages = [...new Set(bad.map(b => b.page))];
    ok("(count) " + drawn + " page draws, " + big + " of them a real page (over 400 characters, no error)", big >= drawn * 0.7, { drawn, big });
    // the Mastery page draws a tab for EVERY kid with that kid's due count (_renderMasteryInner walks the roster) — it needs everyone
    const NEEDS_ALL_PAGES = PAGES.filter(p => /^Mastery page/.test(p.n)).map(p => p.n);
    ok("Kids' Corner draws byte-for-byte the same on the kid's own view, in every mode", !badPages.some(p => /^Kids' Corner/.test(p)), bad.filter(b => /^Kids' Corner/.test(b.page)).slice(0, 2));
    ok("(fact, pinned) the Mastery page is the screen that differs — it shows every kid's tab, so it needs everyone's records: " + (badPages.filter(p => /^Mastery/.test(p)).join(", ") || "none differ"), badPages.filter(p => /^Mastery/.test(p)).every(p => NEEDS_ALL_PAGES.indexOf(p) >= 0), badPages);
    R.badPages = badPages;
  }

  console.log("\n── 5. which kids' records each screen reads (a recorder on the data) ──");
  {
    const kid = ROSTER[0], { WF } = R["W_" + kid]; const seen = {};
    const REC = "(function(){ const logs=" + J(KID_LOGS) + "; __rec={}; const inner=(name,o)=>new Proxy(o,{get(t,p){ if(typeof p==='string') __rec[name+'/'+p]=1; return t[p]; }, ownKeys(t){ __rec[name+'/*']=1; return Reflect.ownKeys(t); }});" +
      " const base=masteryData; logs.forEach(l=>{ if(base[l]&&typeof base[l]==='object') base[l]=inner(l,base[l]); });" +
      " masteryData=new Proxy(base,{get(t,p){ if(typeof p==='string') __rec[p]=1; return t[p]; }, ownKeys(t){ __rec['*']=1; return Reflect.ownKeys(t); }}); })()";
    const others = rec => Object.keys(rec).filter(k => { if (k === "*" || /\/\*$/.test(k)) return true; const s = k.split("/"); if (s.length === 2) return ROSTER.indexOf(s[1]) >= 0 && s[1] !== kid; const o = ownerOf(k, ROSTER); return o && o !== kid; }).sort();
    for (const P of PAGES.concat([{ n: "Schedule", pre: () => "", fn: "renderSchedule" }])) {
      WF.reset(); WF.d.run(P.pre(kid)); WF.d.run(REC);
      WF.d.run("(function(){ const el=document.createElement('div'); try{ " + P.fn + "(el); }catch(e){} })()");
      if (P.post) WF.d.run(P.post);
      seen[P.n] = others(WF.d.get("__rec"));
    }
    WF.reset();
    const kc = Object.keys(seen).filter(n => /^Kids' Corner/.test(n));
    console.log("      reads of ANOTHER kid's records while " + kid + " is on screen:");
    Object.keys(seen).forEach(n => console.log("        " + n + ": " + (seen[n].length ? seen[n].slice(0, 8).join(", ") + (seen[n].length > 8 ? " … (" + seen[n].length + ")" : "") : "none")));
    ok("Kids' Corner reads NO other kid's Mastery records, in any mode", kc.every(n => !seen[n].length), kc.filter(n => seen[n].length).map(n => n + ": " + seen[n].slice(0, 5)));
    ok("(fact, pinned) the Mastery page reads the other kids' records (their tabs)", ["drill"].every(v => seen["Mastery page ▸ " + v].length > 0), seen["Mastery page ▸ drill"]);
    R.seen = seen;
  }

  console.log("\n── 6. the week build needs EVERY kid's records ──");
  {
    const drills = W => (W.d.tasks() || []).filter(t => t && /_retr_|drill/i.test(String(t.id))).map(t => t.who);
    const per = list => ROSTER.map(k => list.filter(w => w === k).length);
    const WA = await world({ ...clone(FX.db), mastery: clone(FULL) }, "build_all");
    const WK = await world({ ...clone(FX.db), mastery: kidView(FULL, ROSTER[0], ROSTER) }, "build_one");
    const a = per(drills(WA)), b = per(drills(WK));
    console.log("      drill cards laid per kid — built with everyone's records: " + a.join(" / ") + " · built holding only " + ROSTER[0] + "'s: " + b.join(" / "));
    ok("(fact, pinned) a week built by a device that holds ONE kid's records leaves the other kids' drill cards out — the build must wait for everyone's", a.slice(1).some(n => n > 0) && b.slice(1).every(n => n === 0) && b[0] === a[0], { all: a, one: b });
    ok("…and the kid whose records were there gets the same cards either way", J((WA.d.tasks() || []).filter(t => t && t.who === ROSTER[0]).map(t => [t.id, t.day, t.time, t.title])) === J((WK.d.tasks() || []).filter(t => t && t.who === ROSTER[0]).map(t => [t.id, t.day, t.time, t.title])));
  }

  // ── 7. optional: the same on a saved copy of a real mastery node (read-only, a local file) ──
  const SNAP = process.env.MASTERY_SNAPSHOT;
  if (SNAP) {
    console.log("\n── 7. MASTERY_SNAPSHOT (read-only local file) ──");
    const real = JSON.parse(fs.readFileSync(SNAP, "utf8"));
    const logKids = new Set(); KID_LOGS.forEach(l => Object.keys(real[l] || {}).forEach(k => logKids.add(k)));
    const realKids = [...logKids].filter(k => real[k]).sort((a, b) => bytes(real[b]) - bytes(real[a])).slice(0, ROSTER.length);
    const total = bytes(real);
    console.log("      whole node: " + total + " bytes");
    realKids.forEach(k => { const v = bytes(kidView(real, k, realKids)); console.log("      " + k + "'s view: " + v + " bytes (" + Math.round(100 * v / total) + "% of the node; " + Math.round(100 - 100 * v / total) + "% less)"); });
    const all = realKids.reduce((s, k) => s + bytes(kidView(real, k, realKids)), 0) - (realKids.length - 1) * bytes(kidView(real, "(nobody)", realKids));
    console.log("      every kid's view together: " + all + " bytes (" + (total - all) + " bytes are read by nothing: " + Object.keys(real).filter(k => !ownerOf(k, realKids) && KID_LOGS.indexOf(k) < 0 && SHARED.indexOf(k) < 0).join(", ") + ")");
    // the real kids renamed onto the made-up family, so the demo family's app can read them
    const ren = {}; realKids.forEach((k, i) => { ren[k] = ROSTER[i]; });
    const mapped = {};
    Object.keys(real).forEach(key => { const o = ownerOf(key, realKids); if (o) mapped[ren[o] + key.slice(o.length)] = real[key]; else if (KID_LOGS.indexOf(key) >= 0) { mapped[key] = {}; Object.keys(real[key] || {}).forEach(k => { if (ren[k]) mapped[key][ren[k]] = real[key][k]; }); } else mapped[key] = real[key]; });
    const R2 = await sweep(mapped, "snapshot", list);
    const diffFns = [...new Set(R2.diff.map(d => d.fn))].sort();
    ok("(snapshot) " + list.length * ROSTER.length + " calls: " + R2.real + " real answers, " + R2.wrote + " wrote; all the same on the kid's own view" + (NEEDS_OTHERS.length ? " except the pinned ones" : ""), J(diffFns) === J(NEEDS_OTHERS.slice().sort()), R2.diff.slice(0, 6).map(d => ({ fn: d.fn, how: d.how, what: d.what })));
    ok("(snapshot) no call for one kid wrote another kid's records", !R2.foreign.length, R2.foreign.slice(0, 6).map(f => f.fn));
  }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
