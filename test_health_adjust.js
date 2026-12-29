/*
 * ❤️ HEALTHADJ — Adjust on Health: the health card per item and ＋ Add health item (slice 2 of PLAN_health_category_2026-11-17.md; her
 * "start those other 9" 2026-12-05). Her ask 2026-11-17: "so that the health things can be adjusted individually as well"; her answer:
 * "I think they can stay stored where they are currently". health.js HEALTHADJ (the card, lazy) + index.html HADJDOOR (Mom's and Dad's
 * start / end dates on their lists) + marked /*HADJ*\/ insertions.
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/house_world.js) on a made-up family (kid_a … kid_d, Mom, Dad), Take over on,
 * the plan on. Mon 11/16 … Fri 11/20 health items are ticked, by the kids on their own lists and by Mom and Dad on theirs.
 * "The app before" = this tree with HADJ taken out of index.html and health.js (test_fixtures/health_adjust_out.js).
 *   0. the marks: one door block, every insertion marked and typeof-guarded; taken out = the tree it grew from, byte for byte.
 *   1. the app before and this one, same world: every kid's four lists, Mom's, Dad's, every check mark identical.
 *   2. the card: a tap on a health item opens it over the Health page with plan §2's fields; opening it writes nothing.
 *   3. the same fields to the same place: an edit on the Health card writes exactly what the chore card writes (a twin world).
 *   4. ⏸ Pause (the chore card's own) from the Health card: a kid's row keeps its place, Mom's item leaves her list; ▶ Resume.
 *   5. ⏸ Pause until a date: one write (the start date); off the list in its place until that day, back on it; ▶ Back today.
 *   6. Mom's and Dad's start and end dates act on their lists, and across a night (the day roll).
 *   7. ＋ Add health item and Copy to: one new row each, the person filled in; nobody else's list moves.
 *   8. who: Mom only, Take over on.
 * No real family's names.   run: node test_health_adjust.js     (HADJ_INDEX / HADJ_HEALTH: another copy, for a fault run)
 */
"use strict";
require("./test_fixtures/chore_remove_out.js").first();   // CHOREREMOVE (✕ Remove on each chore, 2026-12-27) is taken out first: this file compares with an older app; test_chore_remove.js checks the button
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm"), cp = require("child_process");
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const HAO = require(path.join(__dirname, "test_fixtures", "health_adjust_out.js"));
const INDEX = process.env.HADJ_INDEX || path.join(__dirname, "index.html"), SRC = fs.readFileSync(INDEX, "utf8");
const HJS = fs.readFileSync(process.env.HADJ_HEALTH || path.join(__dirname, "health.js"), "utf8");
const HOUSE = fs.readFileSync(path.join(__dirname, "house.js"), "utf8");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1, code = s => s.replace(/\/\/[^\n]*/g, "");
const BASE = path.join(os.tmpdir(), "health_adjust_base_" + process.pid + ".html"); fs.writeFileSync(BASE, HAO.out(SRC));
process.on("exit", () => { try { fs.unlinkSync(BASE); } catch (e) { } });

// ── 0. the marks ──
console.log("0. the marks");
const DOOR = SRC.slice(SRC.indexOf("// HADJDOOR_START"), SRC.indexOf("// HADJDOOR_END"));
const ADJ = HJS.slice(HJS.indexOf("// HEALTHADJ_START"), HJS.indexOf("// HEALTHADJ_END"));
ok("index.html: one HADJDOOR block, right after HEALTHDOOR_END, holding health.js's HEALTHADJ marker", count(SRC, "// HADJDOOR_START") === 1 && count(SRC, "// HADJDOOR_END") === 1 && SRC.indexOf("// HEALTHDOOR_END\n// HADJDOOR_START") > 0 && DOOR.indexOf("\n// ⇢ health.js: HEALTHADJ\n") > 0);
ok("health.js: one HEALTHADJ block, right after another slice's block end (HEALTHPAGE, or a later slice merged before it); the file still ends with its ready flag", count(HJS, "// HEALTHADJ_START") === 1 && /\n\/\/ HEALTH[A-Z]+_END\n\/\/ HEALTHADJ_START/.test(HJS) && HJS.endsWith('if(typeof window!=="undefined") window._haLazy_health=true;\n'));
ok("index.html: 2 /*HADJ*/ insertions (the Mom / Dad list builder, the day roll); health.js: 6 (the card, its scroll, the tap, ＋ Add (two), the ⏸ tag); each closed", count(SRC, "/*HADJ*/") === 2 && count(SRC, "/*HADJ_*/") === 2 && count(HJS, "/*HADJ*/") === 6 && count(HJS, "/*HADJ_*/") === 6, [count(SRC, "/*HADJ*/"), count(HJS, "/*HADJ*/")]);
ok("every insertion that calls new code asks typeof first, on its line", SRC.concat("\n", HJS).split("\n").filter(l => l.indexOf("/*HADJ*/") >= 0).every(l => ["hadjOff", "hadjRoll", "hadjCardHTML", "hadjKeep", "hadjOpen", "hadjAddBtn", "hadjTag"].every(n => l.indexOf(n + "(") < 0 || l.indexOf('typeof ' + n + '==="function"') >= 0)));
ok("her words and the dates are in both blocks", [DOOR, ADJ].every(s => /2026-12-05/.test(s) && /2026-11-17/.test(s) && /adjusted individually as well/.test(s.replace(/\n\/\/ /g, " "))));
{ let G = null; try { const mb = cp.execSync("git merge-base HEAD origin/main", { cwd: __dirname, stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); const show = f => cp.execSync("git show " + mb + ":" + f, { cwd: __dirname, maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] }).toString(); G = { idx: show("index.html"), hjs: show("health.js"), mb }; } catch (e) { G = null; }
  if (G && /HADJDOOR_START/.test(G.idx)) console.log("  (HADJDOOR is already on main: the byte check is skipped; the baseline is this tree minus HADJ)");
  else if (G && !process.env.HADJ_INDEX && !process.env.HADJ_HEALTH) ok("taken out, index.html and health.js = the tree they grew from (" + G.mb.slice(0, 8) + ") byte for byte", require(path.join(__dirname, "test_fixtures", "health_wave_out.js")).out(SRC) === G.idx && require(path.join(__dirname, "test_fixtures", "health_wave_out.js")).outHealth(HJS) === G.hjs   /* the Health wave bundle (2026-12-08): every wave slice taken out */);
  else console.log("  (no git here, or a copy under test: the byte-for-byte check is skipped)"); }
ok("taken out, nothing of it is left", !/HADJ|hadj[A-Z]/.test(HAO.out(SRC) + HAO.outHealth(HJS)));
ok("the door writes nothing; the card writes only through _hhWrite() + one db.ref().update of household/jobs/<id>/to, or the chore card's own setters", !/\bdb\b|\.set\(|\.update\(|\.remove\(|HA_LS|setTimeout|setInterval/.test(code(DOOR))
  && count(code(ADJ), "db.") === 1 && /if\(_hhWrite\(\)\) db\.ref\(\)\.update\(upd\)/.test(ADJ) && !/\.set\(|\.remove\(|\.push\(|HA_LS|localStorage|setTimeout|setInterval/.test(code(ADJ)));
{ const words = code(DOOR + "\n" + ADJ).match(/'[^'\n]*'|"[^"\n]*"/g).join(" ");
  ok("no em dash in the new on-screen words; no 🔀", !/—/.test(words) && (SRC + HJS).indexOf("\u{1F500}") < 0); }

// ── the world ──
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "health", verdict: "", note: "", level: 1 }, o);
function household() {
  const h = HW.household("on"), jb = h.jobs;
  jb.h_a_floss = K({ label: "Floss", emoji: "🧵", who: "kid_a", slot: "evening", cad: "wk:0,2,4", order: 1 });
  jb.h_a_drops = K({ label: "Eye drops", emoji: "💧", who: "kid_a", slot: "morning", cad: "3d", order: 7 });
  jb.h_c_water = K({ label: "Drink a water", emoji: "🥤", who: "kid_c", slot: "afternoon", cad: "daily", order: 3 });
  jb.d_stretch = K({ label: "Stretch", who: "dad", slot: "morning", cad: "daily", src: { kind: "dadChore", id: "stretch" }, order: 2 });
  jb.m_walk = K({ label: "Walk", who: "mom", slot: "afternoon", cad: "daily", src: { kind: "momChore", id: "walk" }, order: 4 });
  return h;
}
const TICKS = [["2026-11-16", "kid_a", "h_a_teeth"], ["2026-11-17", "kid_a", "h_a_teeth"], ["2026-11-16", "kid_a", "c_a_morn"], ["2026-11-18", "kid_b", "h_b_vit"],
  ["2026-11-19", "kid_b", "h_b_vit"], ["2026-11-18", "kid_c", "h_c_water"], ["2026-11-16", "mom", "m_tea"], ["2026-11-19", "mom", "m_walk"], ["2026-11-19", "dad", "d_stretch"],
  ["2026-11-20", "kid_a", "h_a_teeth"], ["2026-11-20", "kid_a", "c_a_morn"], ["2026-11-20", "kid_a", "an_a_fish"], ["2026-11-20", "kid_b", "h_b_vit"], ["2026-11-20", "mom", "m_tea"], ["2026-11-20", "dad", "d_stretch"]];
async function tick(w, A, who, id) {
  const r = A.run.bind(A);
  if (who === "mom" || who === "dad") { r("haMomOn()"); const key = r('(function(){ var j=hhJobs()["' + id + '"]; return (j.src&&j.src.id)||"' + id + '"; })()'); r((who === "mom" ? "mcToggle(" : "dcToggle(") + J(key) + ")"); await w.flush(1000); return; }
  r('haMomOff(); tab="kids"; day=_todayDay;');
  const pos = JSON.parse(r('JSON.stringify((function(){ var out=null; ["morning","afternoon","chores","evening"].forEach(function(s){ (rtStepsFor(s,"' + who + '",true)||[]).forEach(function(st,i){ if(st&&st._hh==="' + id + '") out=[s,i]; }); }); return out; })())'));
  if (!pos) throw new Error("not on a list: " + id);
  r(pos[0] === "morning" ? 'toggleMorningStep("' + who + '",' + pos[1] + ')' : 'toggleRtStep("' + pos[0] + '","' + who + '",' + pos[1] + ')'); await w.flush(1000); r("haMomOn()");
}
async function build(index, hjs) {
  const w = await HW.world({ household: household(), index });
  const A = w.boot("A", "devA", { mom: true });
  await w.flush(60000);
  for (const d of ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20"]) { const p = d.split("-").map(Number); await w.at(p[0], p[1], p[2], 8, 0); for (const t of TICKS.filter(t => t[0] === d)) await tick(w, A, t[1], t[2]); }
  await w.at(2026, 11, 20, 18, 0);
  vm.runInContext(hjs, A.ctx, { filename: "health.js" }); vm.runInContext(HOUSE, A.ctx, { filename: "house.js" });
  return { w, A, R: e => A.run(e) };
}
const DAYS = ["friday", "thursday", "monday"];
const lists = (W, days) => HW.lists(W.A, { days: days || DAYS });
const SETV = 'haMomOn(); tab="moms-plan"; momDayIn=true; schedShowAdmin=false; momSchedView=false; ';
function draw(W, who) { const c = W.A.ctx.document.getElementById("content"); c.innerHTML = ""; W.R(SETV + 'mpSubView="health"; ' + (who ? 'hpgWho="' + who + '";' : "") + ' renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); }
const html = W => String(W.A.ctx.document.getElementById("content").innerHTML);
const cardOf = h => { const i = h.indexOf('<div class="ce-sheet open" onclick="if(event.target===this)hadjClose()"'); return i < 0 ? "" : h.slice(i); };
const strip = h => h.replace(/<[^>]*>/g, "|").replace(/\|+/g, "|");
const writes = (W, m) => W.w.since(m).filter(x => x.op !== "get" && x.op !== "once" && x.op !== "on");
const wsig = L => L.map(x => x.op + " " + x.path + (x.keys ? " [" + x.keys.slice().sort().join(",") + "]" : ""));
// run a control the way her tap would: the onclick / onchange text from the drawn card, `this` = the field
function tap(W, h, needle, value) { const i = h.indexOf(needle); if (i < 0) throw new Error("not on the card: " + needle); const s = h.lastIndexOf("<", i), e = h.indexOf(">", i); const tag = h.slice(s, e);
  const m = tag.match(/on(?:click|change)="([^"]*)"/); if (!m) throw new Error("no handler: " + tag); W.A.ctx.__el = { value: value }; W.R("(function(){ " + m[1].replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&") + " }).call(__el)"); }
const job = (W, id) => JSON.parse(W.R('JSON.stringify(hhJobs()["' + id + '"]||null)'));
const kidRow = (L, slot, kid, dn, id) => (L[slot + "/" + kid + "/" + dn] || []).findIndex((x, i) => (L[slot + "/" + kid + "/raw"][i] || {}).label === id);
const dueNow = (W, kid, id) => W.R('(function(){ var due=false; ["morning","afternoon","chores","evening"].forEach(function(s){ var raw=rtStepsFor(s,"' + kid + '",true)||[]; raw.forEach(function(rw,i){ if(rw&&rw._hh==="' + id + '"){ var st=rtStepsFor(s,"' + kid + '",false,_todayDay)[i]; due=s==="morning"?morningDueIdx("' + kid + '",_todayDay).indexOf(i)>=0:rtDueOrLate(s,"' + kid + '",_todayDay,i,st); } }); }); return due; })()');
const posOf = (W, kid, id) => W.R('(function(){ var o=""; ["morning","afternoon","chores","evening"].forEach(function(s){ (rtStepsFor(s,"' + kid + '",true)||[]).forEach(function(rw,i){ if(rw&&rw._hh==="' + id + '") o=s+":"+i; }); }); return o; })()');
const onMom = (W, key) => W.R('Object.prototype.hasOwnProperty.call(mcAll(),"' + key + '")'), onDad = (W, key) => W.R('Object.prototype.hasOwnProperty.call(dcAll(),"' + key + '")');
// a kid's lists with one row's own fields left out: every OTHER row, its place and its check mark
const others = (L, id) => J(Object.keys(L).sort().map(k => [k, !Array.isArray(L[k]) ? L[k] : L[k].map((x, i) => { const raw = (L[k.replace(/\/[a-z]+$/, "/raw")] || [])[i] || {}; return raw.label === id ? "(that row)" : x; })]));

(async function () {
  const T0 = Date.now();
  const W = await build(INDEX, HJS), W0 = await build(BASE, HAO.outHealth(HJS)), W2 = await build(INDEX, HJS);

  // ── 1. the app before vs this one ──
  console.log("1. the same world, the app before and this one");
  const L1 = lists(W), L0 = lists(W0);
  ok("every kid's four lists (raw, Mon / Thu / Fri) with every check mark, Mom's and Dad's lists: identical to the app before", J(L1) === J(L0));
  ok("…the stored marks, the Click-off Log, Mom's and Dad's days, household/jobs: identical", ["routineLog", "momday", "dadday", "household/jobs"].every(p => J(W.w.get(p)) === J(W0.w.get(p))) && J(W.w.get("household/jobs")) === J(household().jobs));
  ok("…and the twin world (for section 3) is the same world", J(lists(W2)) === J(L1) && J(W2.w.get("")) === J(W.w.get("")));
  ok("Mom's and Dad's items with no dates are on their lists as before (hadjOff reads only a Mom or Dad health item with a date)", onMom(W, "tea") && onMom(W, "walk") && onDad(W, "stretch") && W.R('hadjOff(hhJobs().c_a_dishes)') === false && W.R('hadjOff(Object.assign({},hhJobs().m_fridge,{from:"2099-01-01"}))') === false && W.R('hadjOff(Object.assign({},hhJobs().h_b_vit,{from:"2099-01-01"}))') === false);

  // ── 2. the card ──
  console.log("2. the card");
  let h = draw(W, "kid_a");
  ok("each health row taps to the Health card (hpgTap); ＋ Add health item on the person's page", /onclick="hpgTap\('h_a_teeth'\)"/.test(h) && /onclick="hadjAdd\('kid_a'\)"[^>]*>＋ Add health item/.test(h));
  const m0 = W.w.mark(), before = J(lists(W)), tree0 = J(W.w.get(""));
  W.R("hpgTap('h_a_teeth')"); await W.w.flush(0); h = html(W); let c = cardOf(h);
  ok("the tap opens the card over the Health page (it stays on Health; house.js's controls in place)", W.R("hadjId") === "h_a_teeth" && W.R("mpSubView") === "health" && /✅ Daily health/.test(h) && /🪥 Brush teeth/.test(c) && /hadj-box/.test(c));
  const kidCtl = f => W.R('hcCtl("h_a_teeth","' + f + '")');
  ok("plan §2 for a kid: name, emoji, stars, time of day, how often, days, starts, ends, who + Give to…, Copy to, ⏸ Pause, until a date, Retire", ["emoji", "label", "pts", "emojis", "slot", "when", "from", "to", "who"].every(f => kidCtl(f) && c.indexOf(kidCtl(f)) >= 0)
    && /hhGiveToggle\('h_a_teeth'\)/.test(c) && ["kid_b", "kid_c", "kid_d", "mom", "dad"].every(w => c.indexOf("hadjCopyTo('h_a_teeth','" + w + "')") > 0) && c.indexOf("hadjCopyTo('h_a_teeth','kid_a')") < 0
    && /chpTap\('h_a_teeth',1\)[^>]*>⏸ Pause/.test(c) && /onchange="hadjPauseTil\('h_a_teeth',this\.value\)"/.test(c) && /hhSet\('h_a_teeth','verdict','retire'\)/.test(c), strip(c).slice(0, 600));
  ok("…it says a new name or time of day starts the 28 dots over", /A new name or time of day starts them over\./.test(c));
  W.R("hadjClose()"); W.R("hpgTap('m_tea')"); await W.w.flush(0); c = cardOf(html(W));
  ok("Mom's item: no stars, her own time of day (Any time · Morning · Afternoon · Night), Starts, and a new Ends (hadjTo)", W.R('hcCtl("m_tea","pts")') === "" && c.indexOf(W.R('hcCtl("m_tea","slot")')) >= 0 && /Night/.test(W.R('hcCtl("m_tea","slot")')) && c.indexOf(W.R('hcCtl("m_tea","from")')) >= 0 && /onchange="hadjTo\('m_tea',this\.value\)"/.test(c) && !/A new name or time of day/.test(c));
  W.R("hadjClose()");
  ok("✕ closes it; opening and closing cards wrote nothing; every list and mark identical, the database byte for byte", !cardOf(draw(W, "kid_a")) && writes(W, m0).length === 0 && J(lists(W)) === before && J(W.w.get("")) === tree0, wsig(writes(W, m0)));
  ok("a house or animal chore, a made-up id: no card", (W.R("hadjOpen('c_a_dishes')"), W.R("hadjOpen('an_a_fish')"), W.R("hadjOpen('nope')"), W.R("hadjId")) === "");
  { const t0 = W.R("typeof hcCtl"); const W3 = { A: W.A, R: W.R }; ok("before house.js is here the card says it is loading (and asks for house.js)", t0 === "function" && (function () { W.R("var __hc=hcCtl; hcCtl=undefined; var __lz=[]; var __hl=haLazyLoad; haLazyLoad=function(n){ __lz.push(n); return new Promise(function(){}); };"); const r = (W.R("hadjOpen('h_b_vit')"), cardOf(draw(W3, "kid_b"))); W.R("hcCtl=__hc; haLazyLoad=__hl; hadjClose();"); return /⏳ Loading the card…/.test(r) && W.R("__lz.indexOf('house')>=0"); })()); }

  // ── 3. the same fields, to the same place ──
  console.log("3. the same fields, to the same place, as the chore card");
  const edits = [["h_b_vit", 'onchange="hhEditField(\'h_b_vit\',\'label\',this)"', "Take a vitamin"], ["h_b_vit", "hhEditSet('h_b_vit','slot','morning')"], ["h_b_vit", "hhEditCadMode_set('h_b_vit','wk')"],
    ["h_b_vit", "hhEditDay('h_b_vit',3)"], ["h_b_vit", "hhEditField('h_b_vit','pts',this)", "4"], ["m_walk", "hhEditField('m_walk','emoji',this)", "🚶"], ["m_walk", "hhEditSet('m_walk','slot','night')"], ["d_stretch", "hhEditCadMode_set('d_stretch','nd')"]];
  let same = true; const why = [];
  for (const e of edits) {
    W.R("hadjOpen('" + e[0] + "')"); draw(W, "today"); const mH = W.w.mark(); tap(W, cardOf(html(W)), e[1], e[2]); await W.w.flush(0); const a = wsig(writes(W, mH));
    W2.R(SETV + 'mpSubView="house"; hhView="rooms"; hcOpen("' + e[0] + '");'); const hc = W2.R("hcCardHTML()"); const mC = W2.w.mark(); tap(W2, hc, e[1], e[2]); await W2.w.flush(0); const b = wsig(writes(W2, mC));
    if (J(a) !== J(b) || !a.length) { same = false; why.push([e[1], a, b]); }
  }
  W.R("hadjClose()");
  ok("8 edits (name, time of day, days, stars, emoji; a kid's, Mom's, Dad's) from the Health card: the chore card's writes, path for path", same, why);
  ok("…and afterwards household/jobs and every list (with the check marks) equal the chore card's world", J(W.w.get("household/jobs")) === J(W2.w.get("household/jobs")) && J(lists(W)) === J(lists(W2)));
  ok("…stored where they were: the same rows in household/jobs, nothing anywhere else", J(Object.keys(W.w.get("household/jobs")).sort()) === J(Object.keys(household().jobs).sort()) && job(W, "h_b_vit").label === "Take a vitamin" && job(W, "h_b_vit").cad === "wk:3,4" && job(W, "m_walk").slot === "night" && job(W, "d_stretch").cad === "3d", [Object.keys(W.w.get("household/jobs")).length, job(W, "h_b_vit"), job(W, "m_walk").slot, job(W, "d_stretch").cad]);

  // ── 4. ⏸ Pause, the chore card's own ──
  console.log("4. ⏸ Pause (the chore card's) from the Health card");
  let L = lists(W, ["friday"]), p0 = posOf(W, "kid_a", "h_a_teeth"), m4 = W.w.mark();
  W.R("hadjOpen('h_a_teeth')"); draw(W, "kid_a"); tap(W, cardOf(html(W)), "chpTap('h_a_teeth',1)"); await W.w.flush(0);
  ok("⏸ Pause: CHOREPAUSE's one update (hold, pausedAt, pausedBy…) on household/jobs/h_a_teeth", job(W, "h_a_teeth").hold === true && job(W, "h_a_teeth").pausedAt === "2026-11-20" && writes(W, m4).some(x => x.op === "update" && (x.keys || []).some(k => k === "household/jobs/h_a_teeth/hold")), wsig(writes(W, m4)));
  let L2 = lists(W, ["friday"]);
  ok("kid_a's Brush teeth keeps its place (hidden in place); every other row of every kid, and every check mark, is as it was", posOf(W, "kid_a", "h_a_teeth") === p0 && others(L2, "Brush teeth") === others(L, "Brush teeth") && J(L2.mom) === J(L.mom) && J(L2.dad) === J(L.dad), [p0, posOf(W, "kid_a", "h_a_teeth")]);
  ok("…the card says paused, with ▶ Resume; the person page tags it ⏸ Paused", /⏸ Paused since/.test(cardOf(draw(W, "kid_a"))) && /chpTap\('h_a_teeth',0\)/.test(cardOf(html(W))) && /⏸ Paused</.test(html(W)));
  tap(W, cardOf(html(W)), "chpTap('h_a_teeth',0)"); await W.w.flush(0);
  ok("▶ Resume: back, same place", !job(W, "h_a_teeth").hold && posOf(W, "kid_a", "h_a_teeth") === p0);
  W.R("hadjOpen('m_tea')"); draw(W, "mom"); L = lists(W, ["friday"]); tap(W, cardOf(html(W)), "chpTap('m_tea',1)"); await W.w.flush(0); L2 = lists(W, ["friday"]);
  ok("Mom's paused item leaves her list (her marks are kept by item); her other items and every kid's list as they were", !onMom(W, "tea") && onMom(W, "walk") && J(Object.assign({}, L2, { mom: 0 })) === J(Object.assign({}, L, { mom: 0 })) && J(W.w.get("momday/2026-11-20")) === J(W0.w.get("momday/2026-11-20")));
  tap(W, cardOf(draw(W, "mom")), "chpTap('m_tea',0)"); await W.w.flush(0); W.R("hadjClose()");
  ok("…▶ Resume puts it back", onMom(W, "tea"));

  // ── 5. ⏸ Pause until a date ──
  console.log("5. ⏸ Pause until a date");
  L = lists(W, ["friday", "thursday"]); p0 = posOf(W, "kid_c", "h_c_water"); const m5 = W.w.mark();
  W.R("hadjOpen('h_c_water')"); draw(W, "kid_c"); tap(W, cardOf(html(W)), "hadjPauseTil('h_c_water',this.value)", "2026-11-24"); await W.w.flush(0);
  ok("one write: household/jobs/h_c_water/from = Tue 11/24 (the start date the kids' lists obey)", J(wsig(writes(W, m5))) === J(["update  [household/jobs/h_c_water/from]"]) && job(W, "h_c_water").from === "2026-11-24", wsig(writes(W, m5)));
  L2 = lists(W, ["friday", "thursday"]);
  ok("kid_c's Drink a water keeps its place, not due today; every other row and every check mark of every kid, Mom's, Dad's as they were", posOf(W, "kid_c", "h_c_water") === p0 && dueNow(W, "kid_c", "h_c_water") === false && others(L2, "Drink a water") === others(L, "Drink a water") && J(L2.mom) === J(L.mom) && J(L2.dad) === J(L.dad));
  c = cardOf(draw(W, "kid_c"));
  ok("the card: \"⏸ Off the list until Tue 11/24.\" with ▶ Back today; the page tags it", /⏸ Off the list until Tue 11\/24\. Nothing counts as missed before then\./.test(strip(c)) && /hadjBack\('h_c_water'\)/.test(c) && /⏸ until Tue 11\/24/.test(html(W)));
  ok("a date that is today or past, or a paused or retired item: refused, nothing written", (function () { const m = W.w.mark(); const r = [W.R("hadjPauseTil('h_c_water','2026-11-20')"), W.R("hadjPauseTil('h_c_water','2026-11-19')"), W.R("hadjPauseTil('h_c_water','soon')")]; return r.every(x => x === null) && writes(W, m).length === 0; })());
  W.R("hadjClose()");
  await W.w.at(2026, 11, 23, 9, 0); W.R("haMomOn()");
  ok("Mon 11/23: still off (in its place)", posOf(W, "kid_c", "h_c_water") === p0 && dueNow(W, "kid_c", "h_c_water") === false);
  await W.w.at(2026, 11, 24, 9, 0); W.R("haMomOn()");
  ok("Tue 11/24: back on kid_c's list, due, in the same place, not late", posOf(W, "kid_c", "h_c_water") === p0 && dueNow(W, "kid_c", "h_c_water") === true && W.R('rtLateDays("afternoon","kid_c",' + p0.split(":")[1] + ')') === 0);
  W.R("hadjOpen('h_b_vit')"); draw(W, "kid_b"); tap(W, cardOf(html(W)), "hadjPauseTil('h_b_vit',this.value)", "2026-11-30"); await W.w.flush(0);
  const m5b = W.w.mark(); tap(W, cardOf(draw(W, "kid_b")), "hadjBack('h_b_vit')"); await W.w.flush(0); W.R("hadjClose()");
  ok("▶ Back today: one write, the start date = today; on today's list again", J(wsig(writes(W, m5b))) === J(["update  [household/jobs/h_b_vit/from]"]) && job(W, "h_b_vit").from === "2026-11-24");

  // ── 6. Mom's and Dad's start and end ──
  console.log("6. Mom's and Dad's start and end dates");
  L = lists(W, ["tuesday"]);
  W.R("hadjOpen('m_walk')"); draw(W, "mom"); tap(W, cardOf(html(W)), "hadjPauseTil('m_walk',this.value)", "2026-11-26"); await W.w.flush(0);
  W.R("hadjOpen('d_stretch')"); draw(W, "dad"); const m6 = W.w.mark(); tap(W, cardOf(html(W)), "hadjTo('d_stretch',this.value)", "2026-11-25"); await W.w.flush(0); W.R("hadjClose()");
  ok("Dad's Ends: one targeted write, household/jobs/d_stretch/to", J(wsig(writes(W, m6))) === J(["update  [household/jobs/d_stretch/to]"]) && job(W, "d_stretch").to === "2026-11-25");
  L2 = lists(W, ["tuesday"]);
  ok("Tue 11/24: Mom's Walk (until Thu) is off her list, Dad's Stretch (ends Wed) still on; every kid's list and mark as it was", !onMom(W, "walk") && onMom(W, "tea") && onDad(W, "stretch") && J(Object.assign({}, L2, { mom: 0, dad: 0 })) === J(Object.assign({}, L, { mom: 0, dad: 0 })));
  ok("…an end before the start, or a kid's item, is refused", W.R("hadjTo('m_walk','2026-11-25')") === null && W.R("hadjTo('h_b_vit','2026-12-01')") === null);
  ok("…Mom's ✓ on another item still works (by item, not by place)", (W.R('mcToggle("tea")'), W.R('mcDoneOn("2026-11-24","tea")')) === true);
  W.R("var __hdTick=hdTick; hdTick=function(){};");   // the plan's own minute tick also builds the lists again at a new day: off here, so the day roll alone (hadjRoll) is what is tested
  await W.w.at(2026, 11, 26, 7, 0); W.R("haMomOn()");
  ok("across the nights (no edit since, the day roll alone): Thu 11/26 Walk is back on Mom's list, Stretch is off Dad's (it ended Wed)", onMom(W, "walk") && !onDad(W, "stretch"));
  W.R("hdTick=__hdTick;");
  W.R("haMomOn()"); W.R("hadjOpen('d_stretch')"); draw(W, "dad"); tap(W, cardOf(html(W)), "hadjTo('d_stretch',this.value)", ""); await W.w.flush(0); W.R("hadjClose()");
  ok("…Ends cleared: back on Dad's list", onDad(W, "stretch") && job(W, "d_stretch").to === undefined);

  // ── 7. ＋ Add health item, Copy to ──
  console.log("7. ＋ Add health item and Copy to");
  L = lists(W, ["thursday"]); const k0 = Object.keys(W.w.get("household/jobs")); const m7 = W.w.mark();
  draw(W, "kid_d"); tap(W, html(W), "hadjAdd('kid_d')"); c = cardOf(html(W));
  ok("＋ Add health item: the card for that person (\"For Kid D\"), a daily morning item", W.R("hadjId") === "__add" && W.R("hhAdd.who") === "kid_d" && W.R("hhAdd.area") === "health" && /For \|[^|]+\|\. It goes on their list/.test(strip(c)) && /id="hh-add-label"/.test(c));
  tap(W, c, "hhAddField('label',this)", "Stretch your legs"); tap(W, c, "hhAddField('emoji',this)", "🦵"); tap(W, c, "hhAddField('pts',this)", "2");   // what she types (onchange)
  const typed = o => W.R(Object.keys(o).map(k => 'document.getElementById("hh-add-' + k + '").value=' + J(o[k]) + ';').join(""));   // …and what the boxes hold when she taps Save
  typed({ label: "Stretch your legs", emoji: "🦵", pts: "2" });
  tap(W, cardOf(html(W)), "hadjSave()"); await W.w.flush(0);
  const added = Object.keys(W.w.get("household/jobs")).filter(k => k0.indexOf(k) < 0); const nj = added.length === 1 ? job(W, added[0]) : {};
  ok("Save: ONE new row, one targeted set at household/jobs/<new id>: health, kid_d, morning, daily, 2 ⭐", added.length === 1 && J(wsig(writes(W, m7))) === J(["set household/jobs/" + added[0]]) && nj.area === "health" && nj.who === "kid_d" && nj.slot === "morning" && nj.cad === "daily" && nj.pts === 2 && nj.label === "Stretch your legs", [added, wsig(writes(W, m7))]);
  L2 = lists(W, ["thursday"]);
  ok("it is on kid_d's ☀️ Morning list, last; nobody else's list or mark moved", (L2["morning/kid_d/raw"] || []).slice(-1)[0].label === "Stretch your legs" && J(Object.assign({}, L2, { "morning/kid_d/raw": 0, "morning/kid_d/thursday": 0 })) === J(Object.assign({}, L, { "morning/kid_d/raw": 0, "morning/kid_d/thursday": 0 })) && /Stretch your legs/.test(draw(W, "kid_d")));
  L = lists(W, ["thursday"]); const k1 = Object.keys(W.w.get("household/jobs")), m7b = W.w.mark();
  W.R("hadjOpen('h_a_drops')"); draw(W, "kid_a"); tap(W, cardOf(html(W)), "hadjCopyTo('h_a_drops','dad')"); c = cardOf(html(W));
  ok("Copy to Dad: the Add card for Dad, filled in from Eye drops (name, emoji, Morning, every 3 days)", W.R("hhAdd.who") === "dad" && W.R("hhAdd.label") === "Eye drops" && W.R("hhAdd.slot") === "morning" && W.R("hadjCad") === "3d" && /Every 3 days/.test(c));
  typed({ label: "Eye drops", emoji: "💧", pts: "" }); tap(W, cardOf(html(W)), "hadjSave()"); await W.w.flush(0);
  const copied = Object.keys(W.w.get("household/jobs")).filter(k => k1.indexOf(k) < 0); const cj = copied.length === 1 ? job(W, copied[0]) : {};
  ok("Save: one new row for Dad (and its every-3-days, the chore card's own setter); kid_a's Eye drops untouched", copied.length === 1 && cj.who === "dad" && cj.cad === "3d" && cj.area === "health" && cj.slot === "morning" && cj.label === "Eye drops" && J(job(W, "h_a_drops")) === J(job(W0, "h_a_drops")) && wsig(writes(W, m7b)).every(s => s.indexOf("household/jobs/" + copied[0]) >= 0), wsig(writes(W, m7b)));
  L2 = lists(W, ["thursday"]);
  ok("…every kid's list and mark, and Mom's list, as they were", J(Object.assign({}, L2, { dad: 0 })) === J(Object.assign({}, L, { dad: 0 })));

  // ── 8. who ──
  console.log("8. who can use it");
  const m8 = W.w.mark();
  W.R("haMomOff()"); W.R("hadjOpen('h_a_teeth')"); W.R("hadjAdd('kid_a')");
  ok("not Mom: no card, no add, nothing saved", W.R("hadjId") === "" && W.R("hadjPauseTil('h_a_teeth','2026-12-30')") === null && W.R("hadjTo('m_tea','2026-12-30')") === null && W.R("hadjCardHTML()") === "" && W.R("hadjAddBtn('kid_a')") === "");
  W.R("haMomOn()"); W.R('householdData.meta.takeover=0;');
  ok("Take over off: no card, no ＋ Add", (W.R("hadjOpen('h_a_teeth')"), W.R("hadjId")) === "" && W.R("hadjAddBtn('kid_a')") === "");
  W.R('householdData.meta.takeover=1;');
  ok("…none of that wrote anything", writes(W, m8).length === 0);
  console.log("\n" + pass + " passed, " + fail + " failed  (" + Math.round((Date.now() - T0) / 1000) + " s)");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });
