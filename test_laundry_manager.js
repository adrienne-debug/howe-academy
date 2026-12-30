/*
 * LAUNDRYMGR: 🧺 Laundry manager, a pop-up beside 🤒 Mom's sick today (her words 2026-12-04: "I'm also catching myself going to the
 * household laundry page and needing the laundry schedule to see and the laundry line area to adjust things. Could we do a pop-up that
 * mirrors those two on mom and dad, and it's called like laundry manager?" and "I think that button could be beside Mom's sick today.
 * And then in that spot on Dad's."; her "Yes, build both" the same day).
 *
 * Boots the WHOLE app in the repo's sandbox (test_fixtures/demo_week_sandbox.js; house_world.js's guarded db) on a made-up family
 * (the Birch family: two kids, Mom, Dad) whose laundry line has loads, caps, an every-few-weeks item and a one-time load. Proves:
 *   a. the button sits right after 🤒 on Mom's 🏡 My day, Dad's Day (in the app and on his own link) and llStripHTML; nowhere the
 *      sick button is not (no line set up, the Mom lock, a kid's card, Household ▸ Laundry, the line card's own header);
 *   b. the pop-up's two cards are byte for byte the two cards Household ▸ Laundry draws at the same moment (Mom, Dad's link);
 *   c. every kind of control inside writes exactly what the same tap writes on Household ▸ Laundry (db log + the stored line),
 *      and after it the pop-up is still open, redrawn to the new state, with My day still behind it;
 *   d. house.js not loaded: "Loading…" at once, then the cards; a load that fails: the line card and one plain line;
 *   e. Dad's gates: what Dad cannot use on Household he cannot use in the pop-up (same cards, same refusals, same writes);
 *   f. opening and closing (✕, a tap outside) write nothing; closed, nothing is left on screen;
 *   g. never opened: Mom's 🏡 My day, Dad's Day and Household ▸ Laundry are byte for byte the app without this piece, apart from the
 *      button (with LM_BEFORE_SRC / LM_BEFORE_HJS = origin/main's files, "without this piece" is checked equal to them too).
 *   node test_laundry_manager.js [-v]     (LM_INDEX / LM_HOUSE: another index.html / house.js, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const { guarded } = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const INDEX = process.env.LM_INDEX || path.join(__dirname, "index.html");
const HOUSE = process.env.LM_HOUSE || path.join(__dirname, "house.js");
const VERBOSE = process.argv.includes("-v");
let pass = 0, fail = 0;
const ok = (c, m, extra) => { if (c) { pass++; if (VERBOSE) console.log("  ✓ " + m); } else { fail++; console.log("  ✗ " + m + (extra !== undefined ? "  " + String(typeof extra === "string" ? extra : JSON.stringify(extra)).slice(0, 700) : "")); } };

// ── the app without this piece: the LAUNDRYMGR block and every /*LMGR*/…/*LMGR_*/ insertion taken out ─────────────────────────
function stripLM(s, blockToo) {
  let out = s.replace(/\/\*LMGR\*\/[\s\S]*?\/\*LMGR_\*\//g, "");
  if (blockToo) { const i = out.indexOf("// LAUNDRYMGR_START"), j = out.indexOf("// LAUNDRYMGR_END"); if (i < 0 || j < i) throw new Error("no LAUNDRYMGR block"); out = out.slice(0, i) + out.slice(out.indexOf("\n", j) + 1); }
  return out;
}
const SRC = fs.readFileSync(INDEX, "utf8"), HSRC = fs.readFileSync(HOUSE, "utf8");
ok(SRC.split("// LAUNDRYMGR_START").length === 2 && SRC.split("// LAUNDRYMGR_END").length === 2, "one LAUNDRYMGR block in index.html");
ok(!/LAUNDRYMGR_START/.test(HSRC), "house.js has no block of its own (one marked insertion only)");
let BEFORE = "", HBEFORE = "";
try { BEFORE = stripLM(SRC, true); HBEFORE = stripLM(HSRC, false); } catch (e) { ok(false, "stripLM runs", String(e)); }
ok(!!BEFORE && !/LMGR|lmOpen|lmPaint|lmBtnHTML|lmOn\(|Laundry manager/.test(BEFORE) && !/LMGR|lmOn/.test(HBEFORE), "taken out, nothing of it is left");
ok((SRC.match(/\/\*LMGR\*\//g) || []).length === 5 && (HSRC.match(/\/\*LMGR\*\//g) || []).length === 1, "five marked insertions in index.html, one in house.js",
  [(SRC.match(/\/\*LMGR\*\//g) || []).length, (HSRC.match(/\/\*LMGR\*\//g) || []).length]);
if (process.env.LM_BEFORE_SRC) ok(BEFORE === fs.readFileSync(process.env.LM_BEFORE_SRC, "utf8"), "index.html taken out = LM_BEFORE_SRC, byte for byte");
if (process.env.LM_BEFORE_HJS) ok(HBEFORE === fs.readFileSync(process.env.LM_BEFORE_HJS, "utf8"), "house.js taken out = LM_BEFORE_HJS, byte for byte");
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "lmgr-"));
const P = { now: INDEX, before: path.join(TMP, "before.html") };
fs.writeFileSync(P.before, BEFORE || SRC);

// ── the block itself ───────────────────────────────────────────────────────────────────────────────────────────────────────
const BLK = SRC.slice(SRC.indexOf("// LAUNDRYMGR_START"), SRC.indexOf("// LAUNDRYMGR_END"));
const code = BLK.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
ok(!/db\.ref|\.set\(|\.update\(|\.push\(|\.transaction\(|llWrite|_hhWrite|codeVersion|haCv|HA_LS\.setItem|localStorage/.test(code), "the block's own code writes nothing (no database, no storage)");
ok(/hwLaundryCardHTML\(\)/.test(code) && /llWeekCardHTML\(\)/.test(code) && /llCardHTML\(true\)/.test(code) && !/function (hwLaundryCardHTML|llWeekCardHTML|llCardHTML)\(/.test(code), "the pop-up calls the very card functions Household ▸ Laundry calls (no copies)");
const onScreen = (code.match(/'[^']*'/g) || []).join(" ");
ok(onScreen.indexOf("—") < 0 && onScreen.indexOf("–") < 0, "no em or en dash in the pop-up's words");
ok(/🧺 Laundry manager/.test(onScreen) && /Loading…/.test(onScreen) && /The laundry schedule could not load\. Close this and try again\./.test(onScreen), "its words: 🧺 Laundry manager · Loading… · The laundry schedule could not load. Close this and try again.");
// the insertions are where she asked: beside 🤒 in llDadCardHTML's header and llStripHTML's row, nowhere else on a page
const fnSrc = name => { const i = SRC.indexOf("function " + name + "("); let d = 0; for (let k = SRC.indexOf("{", i); k < SRC.length; k++) { if (SRC[k] === "{") d++; else if (SRC[k] === "}" && --d === 0) return SRC.slice(i, k + 1); } return ""; };
ok(/llMomSickBtn\(\)\/\*LMGR\*\/\+\(\(typeof lmBtnHTML==="function"\)\?lmBtnHTML\(\):''\)\/\*LMGR_\*\/\+'<\/div>'/.test(fnSrc("llDadCardHTML")), "llDadCardHTML: the button right after 🤒");
ok(/llMomSickBtn\(\)\/\*LMGR\*\/\+\(\(typeof lmBtnHTML==="function"\)\?lmBtnHTML\(true\):''\)\/\*LMGR_\*\/\+'<\/div>'/.test(fnSrc("llStripHTML")), "llStripHTML: the button right after 🤒");
ok(SRC.split("lmBtnHTML(").length - 1 === 3 && fnSrc("llCardHTML").indexOf("lmBtn") < 0 && fnSrc("hhLaundryHTML").indexOf("lmBtn") < 0, "no button inside the line card itself or on Household ▸ Laundry");
ok(/if\(typeof lmOn==="function"&&lmOn\(\)\) return \{key:"lm",f:\{k:"laundry"\}\};/.test(HSRC), "house.js hwHome: while open, the schedule's own home is 🧺 Laundry (behind typeof)");

// ── the made-up family ─────────────────────────────────────────────────────────────────────────────────────────────────────
const FB = { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" };
const kid = (id, name, grade, color) => ({ id, name, color, badge: "#eeeeee", schoolAge: true, grade });
const BIRCH = { familyId: "birch", familyName: "Birch Family", windowText: "School day", firebase: FB, roster: [kid("wren", "Wrenna", "6", "#1e3a5f"), kid("ash", "Ashby", "3", "#c45e1a")] };
const START = new Date(2026, 11, 8, 10, 0, 0).getTime();   // Tuesday 8 Dec 2026, 10:00
const DEC = new Date(2026, 11, 2, 9, 0, 0).getTime();
const job = (label, who, room, cad, o) => Object.assign({ label, who, room, cad: cad || "daily", slot: (who === "mom" || who === "dad") ? "" : "chores", pts: (who === "mom" || who === "dad") ? 0 : 5, area: "cleaning", src: (who === "mom" || who === "dad") ? { kind: who === "dad" ? "dadChore" : "momChore" } : { kind: "new" }, source: "Household tab", status: "active", verdict: "", note: "", order: 0, ts: DEC }, o || {});
const rooms = { kitchen: { name: "Kitchen", emoji: "🍳", floor: "main", order: 0, kind: "kitchen" }, bath: { name: "Bathroom", emoji: "🚽", floor: "main", order: 1, kind: "bathroom" } };
const SETUP = { v: 1, step: "done", startedAt: DEC, doneAt: DEC, passed: { kitchen: true, bath: true } };
const LINE = () => ({ caps: { "0": 2, "1": 2, "2": 2, "3": 2, "4": 1, "5": 1, "6": 0 }, asOf: "2026-12-06", homeFrom: "2026-11-02",
  items: { wren: { label: "Wrenna's clothes", emoji: "👕", order: 0, home: 1 }, ash: { label: "Ashby's clothes", emoji: "👖", order: 1, home: 3 },
    towels: { label: "Towels", emoji: "🧻", order: 2, home: 1, doer: "mom" }, sheets: { label: "Big bed sheets", emoji: "🛏", order: 3, home: 4 } },
  extras: { x_mats: { label: "Shower mats", emoji: "🛁", every: 4, unit: "w", last: "2026-11-20", order: 0 } },
  once: { o_bump: { label: "Crib bumper", emoji: "🧸", from: "2026-12-07", order: 0 } } });
const TREE = (line) => ({ laundryLine: line === undefined ? LINE() : line, household: { rooms, floors: { main: { name: "Main floor", order: 0 } }, meta: { setup: SETUP, takeover: DEC }, jobs: {
  b1: job("Unload dishwasher", "wren", "kitchen"), b2: job("Wipe counters", "ash", "kitchen"), b3: job("Clean the toilet", "wren", "bath", "wk:2"),
  b4: job("Clean out the fridge", "mom", "kitchen", "wk:1", { src: { kind: "momChore", id: "b4" } }) } } });

function seededMath() { let x = 12345; const M = Object.create(Math); M.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; return M; }
// o.house false = house.js not loaded yet · o.dadLink = Dad's own link (?kiosk=dad, Mom mode off) · o.momOff = Mom mode off, no link
async function boot(o) {
  o = o || {};
  const clock = S.makeClock(START); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = guarded(S.makeDb(TREE(o.line), clock, sched));
  const A = S.bootDevice({ name: "lm", dev: "dev_a", db, clock, sched, family: BIRCH, indexPath: o.index || P.now, globals: { Math: seededMath() } });
  await sched.run(clock.now + 3000); A.momOn();
  await sched.run(clock.now + 3000);
  if (o.house !== false) vm.runInContext(o.hjs || HSRC, A.ctx, { filename: "house.js" });
  try { A.run("rlHistReady()"); } catch (e) {}
  await sched.run(clock.now + 3000);
  // renderAll in the app = renderMomsPlan(#content) while tab is "moms-plan" (_renderAllInner); the harness's own renderAll paints nothing,
  // so it is routed the same way here. A PIN ask is recorded (and goes nowhere: nobody types a code).
  A.run('mwToast=function(){}; __pins=[]; kitPinGate=function(go,why){ __pins.push(String(why||"")); }; renderAll=function(){ if(tab==="moms-plan") renderMomsPlan(document.getElementById("content")); }; renderAllSoon=function(){ renderAll(); };');
  if (o.dadLink) { A.run("haMomOff()"); A.ctx.location.search = "?kiosk=dad"; }
  if (o.momOff) A.run("haMomOff()");
  return { A, db, clock, sched, mark: () => db.log.length, since: m => db.log.slice(m) };
}
const content = B => B.A.ctx.document.getElementById("content");
const pop = B => String(B.A.ctx.document.getElementById("lm-pop").innerHTML || "");
function page(B, sub, hv) { const c = content(B); c.innerHTML = ""; B.A.run('tab="moms-plan"; momDayIn=true; schedShowAdmin=false; mpSubView=' + JSON.stringify(sub) + ';' + (hv ? ' hhView=' + JSON.stringify(hv) + '; hhRmEditing=false; hhRmSel=""; hcId="";' : '')); B.A.run('renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); }
const myDay = B => page(B, "plan"), dadDay = B => page(B, "dad"), hhLaundry = B => page(B, "house", "laundry");
const run = (B, e) => B.A.run(e);
const SICK = B => run(B, "llMomSickBtn()"), BTN = B => run(B, "lmBtnHTML()"), BTNS = B => run(B, "lmBtnHTML(true)");
const count = (h, s) => h.split(s).length - 1;
const ids = h => (h.match(/\sid="([^"]+)"/g) || []).map(x => x.slice(5, -1));
// the two cards, as Household ▸ Laundry draws them (the very lines of hhLaundryHTML)
const CARDS = 'var __c=""; try{ if(typeof llWeekCardHTML==="function"&&typeof laundryLine!=="undefined"){ if(typeof hwLaundryCardHTML==="function") __c+=hwLaundryCardHTML(); else __c+=llWeekCardHTML(); } }catch(e){} try{ __c+=llCardHTML(true); }catch(e){} __c';
const MYDAY_MARK = "data-mdw=\"laundry\"";   // My day's Laundry widget (Mom's Day / Dad's Day)
const HH_MARK = "hhtGo('laundry')";            // Household's own sub-nav (HHTABS 2026-12-08: the row taps through hhtGo)

(async () => {
  // ═══ a. where the button shows, and where it does not ═════════════════════════════════════════════════════════════════
  {
    const B = await boot();
    const m = myDay(B), sick = SICK(B), btn = BTN(B);
    ok(btn === '<button onclick="lmOpen()" style="padding:4px 9px;border-radius:8px;border:1.5px solid #cbd5e1;background:#fff;color:#475569;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;margin-left:auto" class="lm-btn">🧺 Laundry manager</button>', "the button: 🧺 Laundry manager, the sick button's own look", btn);
    ok(sick.indexOf("padding:4px 9px;border-radius:8px;border:1.5px solid #cbd5e1;background:#fff;color:#475569;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap") >= 0, "(same padding, border, colours, size and weight as 🤒 when Mom is not out)");
    ok(count(m, sick + btn) === 1 && count(m, "lmOpen()") === 1, "Mom's 🏡 My day: the button right after 🤒 Mom's sick today, once", [count(m, sick), count(m, "lmOpen()")]);
    ok(m.indexOf(MYDAY_MARK) >= 0 && m.indexOf(sick + btn) > m.indexOf(MYDAY_MARK), "(inside My day's 🧺 Laundry, the line's header)");
    ok(/\n\/\*LMGR\*\/div:has\(>\.lm-btn\)\{flex-wrap:wrap\}/.test(SRC) && /margin-bottom:4px"><span style="font-size:13px;font-weight:800;flex:1">🧺 The laundry line<\/span>/.test(m), "its row may wrap (one CSS rule), so on a narrow column the button goes under 🤒 instead of off the edge");
    const d = dadDay(B);
    ok(count(d, sick + btn) === 1, "Dad's Day (in the app): the button right after 🤒, once");
    const st = run(B, "llStripHTML('mom')");
    ok(count(st, sick + BTNS(B)) === 1 && /justify-content:flex-end;margin-top:6px">/.test(st), "llStripHTML: the button right after 🤒 in its right-aligned row (6px apart)");
    const DL = await boot({ dadLink: true }); const dl = dadDay(DL);
    ok(count(dl, SICK(DL) + BTN(DL)) === 1, "Dad's own link: the button right after 🤒, once");
    const DO = await boot({ momOff: true }); const doff = dadDay(DO);
    ok(count(doff, SICK(DO) + BTN(DO)) === 1, "Dad's Day with Mom mode off (no link): beside 🤒 too, as 🤒 is shown there");
    // nowhere 🤒 is not
    const hh = hhLaundry(B);
    ok(hh.indexOf(HH_MARK) >= 0 && hh.indexOf(sick) >= 0 && hh.indexOf("lmOpen()") < 0, "Household ▸ Laundry: 🤒 in the line card, no Laundry manager button (it already shows both)");
    ok(run(B, "llCardHTML(true)").indexOf("lmOpen") < 0, "the line card's own header has no button (the pop-up shows that card)");
    const ML = await boot({ momOff: true }); const lock = myDay(ML);
    ok(lock.indexOf("mg-pin") >= 0 && lock.indexOf("lmOpen()") < 0 && lock.indexOf("sick today") < 0, "Mom's Day locked (Mom mode off): no 🤒, no button");
    const kc = run(B, "(function(){ var f=calDateForWeekDay; calDateForWeekDay=function(d){ return d==='tuesday'?llToday():null; }; try{ return llKidCardHTML('wren','tuesday'); } finally{ calDateForWeekDay=f; } })()");   // this week's Tuesday = today
    ok(kc.indexOf("Your laundry") >= 0 && kc.indexOf("lmOpen") < 0 && kc.indexOf("sick today") < 0, "a kid's 🧺 Your laundry card: no 🤒, no button", kc.slice(0, 120));
    const N = await boot({ line: null }); const n1 = myDay(N), n2 = dadDay(N);
    ok(n1.indexOf(MYDAY_MARK) >= 0 && n1.indexOf("sick today") < 0 && n1.indexOf("lmOpen()") < 0 && n2.indexOf("lmOpen()") < 0, "no laundry line set up: no 🤒 and no button on Mom's or Dad's Day");
    // the button's only routes onto a page: llDadCardHTML ← llMyDayLaundryHTML ← momDayStripHTML ← Mom's Day / Dad's Day
    const callers = name => { const re = new RegExp("[^a-zA-Z_.]" + name + "\\(", "g"), out = []; let mm; while ((mm = re.exec(SRC))) { const at = SRC.lastIndexOf("\nfunction ", mm.index); const nm = SRC.slice(at + 10, SRC.indexOf("(", at + 10)); if (nm !== name) out.push(nm); } return [...new Set(out)].sort(); };
    ok(JSON.stringify(callers("llDadCardHTML")) === '["llMyDayLaundryHTML"]' && JSON.stringify(callers("llMyDayLaundryHTML")) === '["momDayStripHTML"]' && JSON.stringify(callers("momDayStripHTML")) === '["renderDadsDay","renderMomsDay"]',
      "the button reaches only Mom's Day and Dad's Day (no kid page draws llDadCardHTML)", [callers("llDadCardHTML"), callers("llMyDayLaundryHTML"), callers("momDayStripHTML")]);
  }

  // ═══ b. the pop-up's two cards = Household ▸ Laundry's, byte for byte ════════════════════════════════════════════════════
  for (const who of ["mom", "dadLink"]) {
    const W = who === "mom" ? "Mom" : "Dad's link";
    const B = await boot(who === "dadLink" ? { dadLink: true } : {});
    const hh = hhLaundry(B), ref = run(B, CARDS);
    ok(ref.length > 1000 && hh.indexOf(ref) >= 0, W + ": Household ▸ Laundry draws 📅 the schedule then 🧺 the line card, exactly these");
    const m0 = who === "mom" ? myDay(B) : dadDay(B), mk = B.mark();
    run(B, "lmOpen()"); const p = pop(B);
    ok(run(B, "lmIsOpen") === true && p.indexOf("🧺 Laundry manager</div>") >= 0, W + ": tap → the pop-up, titled 🧺 Laundry manager");
    ok(p.indexOf(ref) >= 0, W + ": its cards are Household ▸ Laundry's two cards, byte for byte", [p.length, ref.length]);
    const iS = p.indexOf("📅 The laundry schedule"), iL = p.indexOf("🧺 The laundry line");
    ok(iS > 0 && iL > iS, W + ": 📅 the laundry schedule first, then 🧺 the laundry line");
    ok(p.indexOf("hwPick('laundry')") > 0 && p.indexOf("hwPick('all')") > 0 && p.indexOf("🧺 Laundry</button>") > 0, W + ": with the schedule's own chips (Everything · 🧺 Laundry · Room · Person), on 🧺 Laundry");
    ok(/^<div class="ce-sheet open" onclick="if\(event\.target===this\)lmClose\(\)"><div class="ce-sheet-box lm-box"/.test(p) && p.indexOf('<button onclick="lmClose()"') > 0 && p.indexOf("✕</button>") > 0,
      W + ": the app's bottom sheet (ce-sheet, as a chore's card on Household): ✕ and a tap outside close it");
    ok(p.indexOf("max-width:640px") > 0, W + ": a little wider than a chore card, for a tablet; a phone gets the full width");
    ok(B.since(mk).length === 0, W + ": opening writes nothing", B.since(mk));
    const behind = String(content(B).innerHTML);
    ok(behind === m0, W + ": the page behind is untouched by opening");
    const both = ids(behind).filter(x => ids(p).indexOf(x) >= 0);
    ok(both.length === 0, W + ": no element id is both in the pop-up and on the page behind", both);
    // the same, after the line changed on another device (the line's own listener)
    const mk2 = B.mark(); B.db.api("dev_b").ref("laundryLine").update({ "caps/4": 2 }); await B.sched.run(B.clock.now + 500);
    ok(pop(B).indexOf(run(B, CARDS)) >= 0 && pop(B) !== p, W + ": a change from another device redraws the open pop-up (as it redraws Household ▸ Laundry)");
    ok(B.since(mk2).length === 1, W + ": (that was the other device's one write)");
    run(B, "lmClose()");
  }

  // ═══ c. every kind of control: the same writes as on Household ▸ Laundry; the pop-up stays open, redrawn ══════════════════
  {
    const TAPS = [
      ["filter chip: Everything", "hwPick('all')", p => p.indexOf("📅 Schedule") >= 0],
      ["filter chip: 🚪 Room", "hwPick('room','kitchen')", p => p.indexOf("📅 Schedule") >= 0 && /<option value="kitchen" selected>/.test(p)],
      ["filter chip: back to 🧺 Laundry", "hwPick('all'); hwPick('laundry')", p => p.indexOf("📅 The laundry schedule") >= 0, "same"],
      ["schedule ‹ › week", "llWeekNav(1)", p => p.indexOf("Next week") >= 0],
      ["📅 Home days / 🔁 Plain rotation", "llModeSet('rotate')", p => p.indexOf("The loads keep their order and go round again.") >= 0],
      ["↓ order", "llMove('wren',1)", (p, B) => run(B, "llOrder()").join() === "ash,wren,towels,sheets"],
      ["cap +", "llCapStep(5,1)", (p, B) => run(B, "llCap(5)") === 2],
      ["cap −", "llCapStep(2,-1)", (p, B) => run(B, "llCap(2)") === 1],
      ["👤 who does it", "llDoerNext('ash')", (p, B) => run(B, "llDoer('ash')") !== "ash" && p.indexOf("👤 " + run(B, "llName(llDoer('ash'))")) >= 0],
      ["✎ edit a load (opens)", "llEdToggle('sheets')", (p, B) => run(B, "llEdId") === "sheets"],
      ["＋ Add a load (opens)", "llAddToggle('load')", (p, B) => run(B, "llAddOpen") === "load" && p.indexOf("Cancel") >= 0],
      ["every few weeks +", "llXEvery('x_mats',1)", (p, B) => run(B, "laundryLine.extras.x_mats.every") === 5],
      ["every few weeks → mos", "llXUnit('x_mats')", (p, B) => run(B, "laundryLine.extras.x_mats.unit") === "m"],
      ["every few weeks ＋ Add (opens)", "llXToggle()", (p, B) => run(B, "llXOpen") === true && p.indexOf('id="llx-label"') >= 0],
      ["every few weeks ✕", "llXDel('x_mats')", (p, B) => !run(B, "laundryLine.extras&&laundryLine.extras.x_mats")],
      ["one-time ＋ Add", "llOnceAdd('Rug','🧶')", (p, B) => p.indexOf("Rug") >= 0],
      ["one-time ✕", "llOnceDel('o_bump')", (p, B) => p.indexOf("Crib bumper") < 0],
      ["🤒 Mom's sick today (inside the line card)", "llMomSick()", (p, B) => p.indexOf("sick today ✓") >= 0],
      ["🫧 Start on today's load (the schedule)", "llStart('wren')", (p, B) => run(B, "llLog(llToday())").indexOf("wren") >= 0],
      ["✓ Done on today's load (the schedule)", "llMarkDone('towels')", (p, B) => run(B, "llLog(llToday())").indexOf("towels") >= 0],
      ["⏫ Today (asks Instead / Extra)", "llBumpAskOpen('sheets')", (p, B) => run(B, "typeof llBumpAskHTML==='function'?llBumpAskHTML('sheets'):''").length > 0 && p.indexOf(run(B, "llBumpAskHTML('sheets')")) >= 0],
    ];
    const norm = L => L.map(w => ({ op: w.op, path: w.path, keys: (w.keys || []).slice().sort(), n: w.n, whole: w.whole }));
    const state = B => JSON.stringify({ line: B.db.get("laundryLine"), laundry: B.db.get("laundry") });
    for (const [what, tap, check, same] of TAPS) {
      const H = await boot(), Q = await boot();
      hhLaundry(H); myDay(Q); run(Q, "lmOpen()");
      const mh = H.mark(), mq = Q.mark(), p0 = pop(Q);
      let eh = null, eq = null;
      try { run(H, tap); } catch (e) { eh = String(e && e.message || e); }
      try { run(Q, tap); } catch (e) { eq = String(e && e.message || e); }
      await H.sched.run(H.clock.now + 1000); await Q.sched.run(Q.clock.now + 1000);
      const wh = norm(H.since(mh)), wq = norm(Q.since(mq));
      ok(eh === eq && JSON.stringify(wh) === JSON.stringify(wq) && state(H) === state(Q), what + ": writes in the pop-up = writes on Household ▸ Laundry", { eh, eq, hh: wh, pop: wq });
      const writer = /^ll(ModeSet|Move|CapStep|DoerNext|XEvery|XUnit|XDel|OnceAdd|OnceDel|MomSick|Start|MarkDone)\(/.test(tap);
      ok(writer ? wq.length > 0 : wq.length === 0, what + ": " + (writer ? "it really writes (" + wq.map(w => w.op + " " + w.path).join(" / ") + ")" : "a view tap: nothing written"), wq);
      const p = pop(Q);
      ok(run(Q, "lmIsOpen") === true && p === run(Q, "lmHTML()") && (same ? p === p0 : p !== p0), what + ": the pop-up is still open, redrawn to the new state", [run(Q, "lmIsOpen"), p === run(Q, "lmHTML()"), p !== p0]);
      ok(check(p, Q), what + ": that change shows in the pop-up");
      ok(String(content(Q).innerHTML).indexOf(MYDAY_MARK) >= 0 && String(content(Q).innerHTML).indexOf(HH_MARK) < 0, what + ": My day is still the page behind (no jump to Household)");
      // what Household ▸ Laundry shows after the same tap, the pop-up shows, byte for byte
      const hh = hhLaundry(H), ref = run(H, CARDS);
      ok(hh.indexOf(ref) >= 0 && p.indexOf(ref) >= 0, what + ": after it, the pop-up holds what Household ▸ Laundry then holds, byte for byte");
    }
    // a ↩︎ re-lay question (a change moved today's loads) is answered in the pop-up too
    {
      const H = await boot(), Q = await boot(); hhLaundry(H); myDay(Q); run(Q, "lmOpen()");
      run(H, "llCapStep(1,-1)"); run(Q, "llCapStep(1,-1)");
      ok(run(Q, "!!llAsk") === run(H, "!!llAsk") && (run(Q, "!!llAsk") ? pop(Q).indexOf("That changes today") >= 0 : true), "a change that moves today's loads: the same re-lay question, in the pop-up");
      if (run(Q, "!!llAsk")) { const mh = H.mark(), mq = Q.mark(); run(H, "llAskPick(true)"); run(Q, "llAskPick(true)"); await H.sched.run(H.clock.now + 500); await Q.sched.run(Q.clock.now + 500);
        ok(JSON.stringify(norm(H.since(mh))) === JSON.stringify(norm(Q.since(mq))) && state(H) === state(Q) && pop(Q).indexOf("That changes today") < 0 && run(Q, "lmIsOpen"), "Keep today, start tomorrow: the same write, the question goes, still open"); }
    }
    // a chore tapped on Everything: its card opens over the pop-up, ✕ shuts it, the pop-up stays
    {
      const Q = await boot(); myDay(Q); run(Q, "lmOpen()"); run(Q, "hwPick('all')");
      const p1 = pop(Q); ok(p1.indexOf("hcOpen('b1')") >= 0 || p1.indexOf("hcOpen('b4')") >= 0, "Everything: the week's chores are there to tap (Mom)");
      const mq = Q.mark(); run(Q, "hcOpen('b4')"); const p2 = pop(Q);
      ok(p2.indexOf("hc-box") > 0 && p2.indexOf("Clean out the fridge") > 0 && run(Q, "lmIsOpen"), "a chore tapped: its card opens over the pop-up, as on Household");
      run(Q, "hcClose()"); const p3 = pop(Q);
      ok(p3.indexOf("hc-box") < 0 && run(Q, "lmIsOpen") && Q.since(mq).length === 0, "✕ on that card: back to the pop-up, nothing written");
      // a chore card left open on Household does not pop up over the manager
      const R = await boot(); page(R, "house", "rooms"); run(R, "hcOpen('b4')"); myDay(R); run(R, "lmOpen()");
      ok(pop(R).indexOf("hc-box") < 0, "a chore card left open on Household does not show over the pop-up");
    }
    // a load tapped on Everything puts the schedule back on 🧺 Laundry (hwToLaundry), the pop-up stays
    {
      const Q = await boot(); myDay(Q); run(Q, "lmOpen()"); run(Q, "hwPick('all')");
      const mq = Q.mark(); run(Q, "hwToLaundry()");
      ok(run(Q, "lmIsOpen") && pop(Q).indexOf("📅 The laundry schedule") >= 0 && String(content(Q).innerHTML).indexOf(MYDAY_MARK) >= 0 && Q.since(mq).length === 0, "a load tapped on Everything: back to 🧺 Laundry in the pop-up, My day behind, nothing written");
    }
    // each open starts fresh on 🧺 Laundry, this week
    {
      const Q = await boot(); myDay(Q); run(Q, "lmOpen()"); run(Q, "hwPick('all')"); run(Q, "lmClose()"); run(Q, "lmOpen()");
      ok(pop(Q).indexOf("📅 The laundry schedule") >= 0 && pop(Q).indexOf("📅 Schedule</span>") < 0, "closed on Everything, opened again: 🧺 Laundry");
      run(Q, "lmClose()"); hhLaundry(Q); run(Q, "hwPick('all')"); hhLaundry(Q); myDay(Q); run(Q, "lmOpen()");
      ok(pop(Q).indexOf("📅 The laundry schedule") >= 0, "a chip picked on Household does not carry into the pop-up");
      run(Q, "lmClose()"); const hh = hhLaundry(Q); ok(hh.indexOf("📅 The laundry schedule") >= 0, "and Household ▸ Laundry, opened again, is on its own 🧺 Laundry");
    }
  }

  // ═══ d. house.js not loaded yet ══════════════════════════════════════════════════════════════════════════════════════════
  for (const outcome of ["loads", "fails"]) {
    const B = await boot({ house: false });
    ok(run(B, 'haLazyReady("house")') === false && run(B, 'typeof hwLaundryCardHTML') === "undefined", outcome + ": house.js is not in the page yet");
    run(B, '__lmLoad=null; __lmAsked=[]; haLazyLoad=function(n){ __lmAsked.push(n); return new Promise(function(res,rej){ __lmLoad={res:res,rej:rej}; }); };');
    myDay(B); const mk = B.mark(); run(B, "lmOpen()");
    const p0 = pop(B);
    ok(run(B, "lmIsOpen") && p0.indexOf("🧺 Laundry manager</div>") >= 0 && p0.indexOf("Loading…") >= 0 && p0.indexOf("🧺 The laundry line") < 0 && p0.indexOf("📅") < 0, outcome + ": the pop-up opens at once with Loading…");
    ok(JSON.stringify(run(B, '__lmAsked.filter(function(n){ return n!=="meds"&&n!=="lessons"; })')) === '["house"]', outcome + ": and asks for house.js (haLazyLoad(\"house\"))");   // 📖 LESSONS (2026-12-28): and for lessons.js · 💊 MEDREMIND (2026-12-07): a Mom device's first paint also asks for meds.js (the reminders); set aside here
    if (outcome === "loads") {
      vm.runInContext(HSRC, B.A.ctx, { filename: "house.js" }); run(B, "__lmLoad.res(true)"); await B.sched.run(B.clock.now + 200);
      const p = pop(B), H = await boot(); hhLaundry(H); const ref = run(H, CARDS);
      ok(p.indexOf("Loading…") < 0 && p.indexOf(ref) >= 0 && p.indexOf("hwPick('laundry')") > 0, "loads: then the two cards, Household's own, chips and all");
    } else {
      run(B, '__lmLoad.rej(new Error("could not load house.js"))'); await B.sched.run(B.clock.now + 200);
      const p = pop(B);
      ok(p.indexOf("Loading…") < 0 && p.indexOf("The laundry schedule could not load. Close this and try again.") > 0 && p.indexOf(run(B, "llCardHTML(true)")) > 0 && p.indexOf("📅 The laundry schedule") < 0,
        "fails: the line card and one plain line saying the schedule could not load", p.slice(0, 900));
      run(B, "llCapStep(5,1)"); ok(pop(B).indexOf("could not load") > 0 && run(B, "llCap(5)") === 2 && run(B, "lmIsOpen"), "fails: the line card still works, and still says so");
    }
    ok(B.since(mk).filter(w => !/^laundryLine/.test(w.path)).length === 0, outcome + ": loading writes nothing");
    // a load that answers after the pop-up was shut draws nothing
    const C = await boot({ house: false }); run(C, '__lmLoad=null; haLazyLoad=function(n){ return new Promise(function(res,rej){ __lmLoad={res:res,rej:rej}; }); };');
    myDay(C); run(C, "lmOpen()"); run(C, "lmClose()"); run(C, outcome === "loads" ? "__lmLoad.res(true)" : '__lmLoad.rej(new Error("x"))'); await C.sched.run(C.clock.now + 200);
    ok(!run(C, "lmIsOpen") && pop(C) === "", outcome + ": shut before it answered: nothing pops back up");
  }

  // ═══ e. Dad's gates are the same in the pop-up ═══════════════════════════════════════════════════════════════════════════
  for (const who of ["dadLink", "momOff"]) {
    const W = who === "dadLink" ? "Dad's link" : "Dad's Day, Mom mode off";
    const H = await boot({ [who]: true }), Q = await boot({ [who]: true });
    const hh = hhLaundry(H), ref = run(H, CARDS); dadDay(Q); run(Q, "lmOpen()"); const p = pop(Q);
    ok(p.indexOf(ref) >= 0 && (who === "momOff" ? hh.indexOf("mg-pin") >= 0 : hh.indexOf(ref) >= 0), W + ": the same two cards as Household ▸ Laundry " + (who === "momOff" ? "would draw (Household itself is behind Mom's code there)" : "shows him"));
    ok(p.indexOf("llCapStep(") < 0 && p.indexOf("llMove(") < 0 && p.indexOf("llModeSet(") < 0 && p.indexOf("llXEvery(") < 0 && p.indexOf("llAddToggle(") < 0, W + ": no order, cap, mode or every-few-weeks buttons (Mom's), as on Household");
    ok((p.indexOf("llMomSick()") >= 0) === (who === "dadLink"), W + ": 🤒 inside the line card " + (who === "dadLink" ? "is there (his link)" : "is not (not his link)"));
    for (const tap of ["llCapStep(5,1)", "llMove('wren',1)", "llModeSet('rotate')", "llXEvery('x_mats',1)", "llAddToggle('load')", "llMomSick()"]) {
      const mh = H.mark(), mq = Q.mark(), ph = run(H, "__pins.length"), pq = run(Q, "__pins.length");
      run(H, tap); run(Q, tap); await H.sched.run(H.clock.now + 500); await Q.sched.run(Q.clock.now + 500);
      const wh = H.since(mh).map(w => w.op + " " + w.path + " " + (w.keys || []).join(",")), wq = Q.since(mq).map(w => w.op + " " + w.path + " " + (w.keys || []).join(","));
      const askH = run(H, "__pins.length") - ph, askQ = run(Q, "__pins.length") - pq;
      ok(JSON.stringify(wh) === JSON.stringify(wq) && askH === askQ && run(Q, "lmIsOpen"), W + ": " + tap + " does in the pop-up what it does on Household (" + (askQ ? "asks for the code, writes nothing" : wq.length ? "writes " + wq.join(" / ") : "nothing") + ")", { wh, wq, askH, askQ });
      if (tap !== "llMomSick()") ok(wq.length === 0 && askQ === 1, W + ": " + tap + " is refused (Mom's code asked, nothing written)");
    }
  }

  // ═══ f. opening and closing write nothing ════════════════════════════════════════════════════════════════════════════════
  {
    const B = await boot(); const m0 = myDay(B), mk = B.mark(), dg = B.db.debug.length;
    run(B, "lmOpen()"); await B.sched.run(B.clock.now + 500); run(B, "lmClose()"); await B.sched.run(B.clock.now + 500);
    ok(B.since(mk).length === 0 && B.db.debug.length === dg, "✕: nothing written (no database, no _debug)");
    ok(!run(B, "lmIsOpen") && pop(B) === "", "✕: the pop-up is gone");
    run(B, "lmOpen()"); const p = pop(B); const outside = p.slice(p.indexOf('onclick="') + 9, p.indexOf('"', p.indexOf('onclick="') + 9));
    ok(outside === "if(event.target===this)lmClose()", "a tap outside the sheet (on the dim) closes it; a tap inside does not");
    run(B, "(function(){ var me={}; (function(event){ " + outside.replace(/this/g, "me") + " }).call(me,{target:me}); })()");
    ok(!run(B, "lmIsOpen") && pop(B) === "" && B.since(mk).length === 0, "tapped outside: closed, nothing written");
    run(B, "lmOpen()"); run(B, "(function(){ var me={}; (function(event){ " + outside.replace(/this/g, "me") + " }).call(me,{target:{}}); })()");
    ok(run(B, "lmIsOpen") === true, "a tap on the sheet itself leaves it open"); run(B, "lmClose()");
    ok(myDay(B) === m0, "My day after a close = My day before it opened");
    const ls0 = JSON.stringify(B.A.ctx.localStorage.getItem("ha_laundry_line")); run(B, "lmOpen(); lmClose()");
    ok(JSON.stringify(B.A.ctx.localStorage.getItem("ha_laundry_line")) === ls0, "nothing stored on the device either");
    // closed: a redraw of the page does not touch the pop-up's spot
    const el = B.A.ctx.document.getElementById("lm-pop"); el.innerHTML = "SENTINEL"; myDay(B); hhLaundry(B);
    ok(el.innerHTML === "SENTINEL", "never opened since: page redraws leave the pop-up's spot alone");
  }

  // ═══ g. never opened: the pages are the app without this piece, apart from the button ═══════════════════════════════════
  {
    const pages = [["Mom's 🏡 My day", {}, myDay], ["Dad's Day", {}, dadDay], ["Dad's own link", { dadLink: true }, dadDay], ["Dad's Day, Mom mode off", { momOff: true }, dadDay], ["Household ▸ Laundry", {}, hhLaundry], ["Household ▸ Laundry (Dad's link)", { dadLink: true }, hhLaundry], ["no line: Mom's My day", { line: null }, myDay]];
    for (const [what, o, fn] of pages) {
      const N = await boot(o), O = await boot(Object.assign({ index: P.before, hjs: HBEFORE || HSRC }, o));
      const a = fn(N), b = fn(O), btn = BTN(N);
      const minus = a.split(btn).join("");
      ok(b.length > 500 && minus === b, what + ": byte for byte the app without this piece, apart from the button" + (count(a, btn) ? "" : " (none here)"), [a.length, b.length, count(a, btn)]);
      ok(count(a, btn) === (/Household|no line/.test(what) ? 0 : 1), what + ": " + (/Household|no line/.test(what) ? "no button" : "one button"));
    }
    const N = await boot(), O = await boot({ index: P.before, hjs: HBEFORE || HSRC });
    ok(run(N, "llStripHTML('mom')").split(BTNS(N)).join("") === run(O, "llStripHTML('mom')"), "llStripHTML: the app without this piece, apart from the button");
    ok(run(N, "llCardHTML(true)") === run(O, "llCardHTML(true)") && run(N, "hwLaundryCardHTML()") === run(O, "hwLaundryCardHTML()"), "the two cards themselves: unchanged");
  }

  console.log("test_laundry_manager: " + pass + " passed, " + fail + " failed");
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });
