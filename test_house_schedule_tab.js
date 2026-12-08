/*
 * 📅 HSCHED: one 📅 Schedule chip on the Household page in place of 📅 Today and 📆 Week, with a Day · Week toggle at the top
 * (her words 2026-12-05: "I also feel like week should after be after today in the lineup. That would make more sense on the tabs."
 * then "actually make that a schedule tab and then have week and day view."; her "Yes, build both").
 * index.html HSCHED block (inside HOUSEHOLD, just above renderHousehold) + marked /*HSCHED*\/ pieces in renderHousehold's chip helper,
 * its chip row, the page area, and mpGoto. house.js is not touched.
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/demo_week_sandbox.js via test_fixtures/house_world.js) on a made-up family
 * (kid_a … kid_d, Mom, Dad; Take over on, the plan ON), and on a made-up kid-free Household edition. "The app before" = this tree with
 * HSCHED taken out (test_fixtures/house_schedule_out.js); before the merge that is origin/main byte for byte.
 *   0. the marks: one block, inside HOUSEHOLD; every piece marked; taken out = the merge base; no storage, no db, no name clash.
 *   1. the chip row: the app before's chips with 📆 Week gone and 📅 Today → 📅 Schedule in the same place (last); every other chip
 *      draws the same bytes.
 *   2. Day = the app before's 📅 Today page, Week = its 📆 Week page, byte for byte, apart from the chip row and the toggle.
 *   3. the toggle: Day first, then Week; the lit one is the page shown; the chip is lit on both.
 *   4. every way in: hhGo('today'), hhGo('week'), hhView set by other code, the chip's own tap, the toggle's taps.
 *   5. memory: this page load only. Week → another chip → 📅 Schedule = Week again; a new open of Household (mpGoto from another
 *      page) starts on Day; mpGoto('house') while on Household keeps the pick.
 *   6. nothing written: no database write, no browser storage, on any open, toggle or chip tap.
 *   7. every tap on Day and Week writes exactly what the app before writes, and lands on the same page.
 *   8. every other tab, every person's 👤 By person page and every person's lists: byte for byte the app before.
 *   9. the kid-free Household edition: the same chip rule; every tab byte for byte.
 * No real family's names or dates.   run: node test_house_schedule_tab.js      (HSCHED_INDEX: another copy, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm"), cp = require("child_process");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const HS = require(path.join(__dirname, "test_fixtures", "house_schedule_out.js"));
const INDEX = process.env.HSCHED_INDEX || path.join(__dirname, "index.html"), SRC = fs.readFileSync(INDEX, "utf8");
const HJS = fs.readFileSync(path.join(__dirname, "house.js"), "utf8");
const B_SRC = HS.out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // the app before: always built from the real tree
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1;
const BASE_PATH = path.join(os.tmpdir(), "house_schedule_base_" + process.pid + ".html");
fs.writeFileSync(BASE_PATH, B_SRC);
process.on("exit", () => { try { fs.unlinkSync(BASE_PATH); } catch (e) { } });

// ── 0. the marks ──
console.log("0. the marks");
const blk = SRC.slice(SRC.indexOf("// HSCHED_START"), SRC.indexOf("// HSCHED_END"));
const hh = SRC.slice(SRC.indexOf("// HOUSEHOLD_START"), SRC.indexOf("// HOUSEHOLD_END"));
ok("one HSCHED block, inside HOUSEHOLD, right after HCGO_END and right before renderHousehold (HHTABS's block sits between since 2026-12-08)", count(SRC, "// HSCHED_START") === 1 && count(SRC, "// HSCHED_END") === 1 && SRC.indexOf("// HCGO_END\n// HSCHED_START") >= 0 && (SRC.indexOf("// HSCHED_END\nfunction renderHousehold(el){") >= 0 || (SRC.indexOf("// HSCHED_END\n// HHTABS_START") >= 0 && SRC.indexOf("// HHTABS_END\nfunction renderHousehold(el){") >= 0)) && hh.indexOf("// HSCHED_START") >= 0);
ok("her words and the date are in the block", /HSCHED_START[^\n]*/.test(blk) && blk.indexOf("2026-12-05") >= 0 && blk.indexOf("actually make that a schedule tab and then have week and day view.") >= 0 && blk.replace(/\n\/\/ /g, " ").indexOf("I also feel like week should after be after today in the lineup. That would make more sense on the tabs.") >= 0);
{ const opens = count(SRC, "/*HSCHED*/"), closes = count(SRC, "/*HSCHED_*/"), swaps = (SRC.match(/\/\*HSCHED\|/g) || []).length;
  ok("the marked pieces: 8 opened; 4 insertions closed by /*HSCHED_*/, 4 swaps closed by /*HSCHED|old*/ (the chip row's swap and removal went with HHTABS, 2026-12-08)", opens === 8 && closes === 4 && swaps === 4, [opens, closes, swaps]);
  const outside = SRC.split("\n").filter(l => blk.indexOf(l) < 0 && /HSCHED/.test(l) && l !== "// HSCHED_END");
  ok("the marked pieces sit in renderHousehold (chip helper, page area) and mpGoto only (the row is HHTABS's hhtRowHTML now)", outside.length === 3 && outside.every(l => /const chip=function|h\+='<div style="padding:10px 12px 24px">'|function mpGoto\(v\)/.test(l)), outside.map(l => l.trim().slice(0, 80))); }
ok("taken out, nothing of it is left (but HHTABS's hhtSched, whose chip the app before here does not draw)", !/HSCHED|hsch[A-Z]/.test(B_SRC.replace(/\/\/ HHTABS_START[\s\S]*?\/\/ HHTABS_END/, "")));
{ let G = null; try { const mb = cp.execSync("git merge-base HEAD origin/main", { cwd: __dirname, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    G = { idx: cp.execSync("git show " + mb + ":index.html", { cwd: __dirname, maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] }).toString(), hjs: cp.execSync("git show " + mb + ":house.js", { cwd: __dirname, maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }).toString(), mb }; } catch (e) { G = null; }
  // only meaningful BEFORE the merge: once HSCHED is on main, the baseline is this tree minus HSCHED (as test_chore_pause does)
  if (G && /HSCHED_START/.test(G.idx)) console.log("  (HSCHED is already on main: the before-the-merge byte check is skipped; the baseline is this tree minus HSCHED)");
  else if (G && !process.env.HSCHED_INDEX) { ok("index.html taken out = the merge base (" + G.mb.slice(0, 8) + ") byte for byte", B_SRC === G.idx); ok("house.js = the merge base's byte for byte (not touched)", HJS === G.hjs); }
  else console.log("  (no git here, or a copy under test: the byte-for-byte check against the merge base is skipped)"); }
{ const code = s => s.replace(/\/\/[^\n]*/g, "");
  const pieces = (SRC.match(/\/\*HSCHED\*\/(?:(?!\/\*HSCHED)[\s\S])*?\/\*HSCHED[_|]/g) || []).join("\n");
  ok("nothing here writes or stores: no db, no set/update/remove, no storage, no timers", !/\bdb\b|\.set\(|\.update\(|\.remove\(|HA_LS|localStorage|sessionStorage|setTimeout|setInterval|transaction/.test(code(blk) + pieces));
  const mine = (blk.match(/function (\w+)/g) || []).map(s => s.slice(9)).concat((blk.match(/^let (\w+)/gm) || []).map(s => s.slice(4)));
  const clash = mine.filter(n => new RegExp("\\b(function|let|const|var) " + n + "\\b").test(HJS) || new RegExp("\\bfunction " + n + "\\b").test(SRC.replace(blk, "")));
  ok("its names (" + mine.join(", ") + ") are defined nowhere else, in index.html or house.js", mine.length === 6 && clash.length === 0, clash);
  ok("house.js never names them (an older index.html with this house.js is the app before)", !/hsch[A-Z]/.test(HJS));
  const words = code(blk + "\n" + pieces).match(/"[^"\n]*"|'[^'\n]*'/g).join(" ");
  ok("no 🔀 anywhere in index.html; no em dash in the new code's words", SRC.indexOf("\u{1F500}") < 0 && !/—/.test(words)); }

// ── the worlds ──
const SETV = 'tab="moms-plan"; momDayIn=true; momSchedView=false; schedShowAdmin=false; mpSubView="house"; hhRmEditing=false; hhRmSel=""; hcId=""; hwKey=""; hwWk=0; hwDay="";';
async function dev(w, name, index) {
  const d = S.bootDevice({ name, dev: "dev_" + name, db: w.db, clock: w.clock, sched: w.sched, family: HW.FX.family, indexPath: index, globals: { Math: (() => { let x = 4242; const M = Object.create(Math); M.random = () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; return M; })() } });
  d.momOn(); await w.flush(5000); vm.runInContext(HJS, d.ctx, { filename: "house.js" }); try { d.run("rlHistReady()"); } catch (e) { } await w.flush(5000);
  d.run("mwToast=function(){}; var event={stopPropagation:function(){},preventDefault:function(){},target:{value:'',checked:false}};");
  return d;
}
const content = d => d.ctx.document.getElementById("content");
const page = d => String(content(d).innerHTML);
// draw a tab fresh (as test_house_refresh_note does): an empty page, then Household with that view
const draw = (d, v, pre) => { const c = content(d); try { c.innerHTML = ""; d.run(SETV + (pre || "") + ' hhView="' + v + '";'); d.run('renderMomsPlan(document.getElementById("content"))'); return page(d); } catch (e) { return "ERROR " + String(e && e.message || e).slice(0, 200); } };
const ROW0 = '<div style="display:flex;gap:6px;flex-wrap:wrap;padding:10px 12px 0">';
const rowOf = h => { const a = h.indexOf(ROW0); if (a < 0) return ""; return h.slice(a, h.indexOf("</div>", a) + 6); };
const chipsOf = h => (rowOf(h).match(/<button[^>]*>[^<]*<\/button>/g) || []).map(b => ({ label: b.replace(/^<button[^>]*>|<\/button>$/g, ""), tap: (b.match(/onclick="([^"]*)"/) || [])[1], lit: /border:1.5px solid #2B7A78/.test(b) }));
const TG = /<div style="margin-bottom:10px"><div style="display:inline-flex;gap:2px;background:#e2e8f0;border-radius:18px;padding:3px">(?:<button[^>]*>[^<]*<\/button>)*<\/div><\/div>/g;
const toggleOf = h => { const m = h.match(TG); return m ? m : []; };
const togBtns = h => ((toggleOf(h)[0] || "").match(/<button[^>]*>[^<]*<\/button>/g) || []).map(b => ({ label: b.replace(/^<button[^>]*>|<\/button>$/g, ""), tap: (b.match(/onclick="([^"]*)"/) || [])[1], lit: /background:#fff;color:#2B7A78/.test(b) }));
const bare = h => { const r = rowOf(h); return (r ? h.replace(r, "«ROW»") : h).replace(TG, ""); };   // the page without its chip row and toggle
const unq = s => String(s || "").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const tap = (d, js) => { d.run(unq(js)); return page(d); };   // a tap: its onclick, with whatever is on screen left there
const view = d => d.run("hhView");
const schTap = h => (chipsOf(h).find(c => c.label === "📅 Schedule") || {}).tap;   // the 📅 Schedule chip's tap (HHTABS: second on the row)

(async function () {
  const T0 = Date.now();
  const w = await HW.world({ mode: "on" });
  await w.at(2026, 11, 18, 9, 0);   // a Wednesday
  const A = await dev(w, "now", INDEX), B = await dev(w, "before", BASE_PATH);
  const TABS = JSON.parse(B.run("JSON.stringify((function(){ return ['rooms','person','review','habits','week','area','room','levels','rot','laundry','kitchen','once','proj','today']; })())"));

  // ── 1. the chip row ──
  console.log("1. the chip row");
  { const a = chipsOf(draw(A, "review")), b = chipsOf(draw(B, "review"));
    const want = b.filter(c => c.label !== "📆 Week").map(c => c.label === "📅 Today" ? "📅 Schedule" : c.label);
    const ti = b.findIndex(c => c.label === "📅 Today");
    ok("the app before's chips, 📆 Week gone, 📅 Today → 📅 Schedule in its place (" + a.map(c => c.label).join(" · ") + ")", J(a.map(c => c.label)) === J(want) && ti >= 0 && b[ti + 1] && b[ti + 1].label === "📆 Week", [a.map(c => c.label), want]);
    ok("📅 Schedule is second, after 🗺 Rooms (HHTABS's row, where 📅 Today was); no 📆 Week, no 📅 Today", a[1].label === "📅 Schedule" && a[0].label === "🗺 Rooms" && !a.some(c => c.label === "📆 Week" || c.label === "📅 Today"));
    // HHTABS (2026-12-08): the row's taps are hhtRowHTML's; the app before here (no HSCHED, so no chip helper tap of its own) draws hhGo
    ok("its tap is hhtSched() (HHTABS: shuts ⋯ More, then hschChip()); every other chip keeps HHTABS's own tap", a[1].tap === "hhtSched()" && J(a.filter((c, i) => i !== 1).map(c => c.tap)) === J(["hhtGo('rooms')", "hhtGo('person')", "hhtGo('laundry')", "hhtMoreTap()"]));
    const rb = rowOf(draw(B, "rooms")), ra = rowOf(draw(A, "rooms"));   // HHTABS: on 📋 All chores ⋯ More is lit here and not in the app before
    const btn = (r, lbl) => ((r.match(new RegExp("<button[^>]*>" + lbl + "<\\/button>")) || [""])[0]).replace(/onclick="[^"]*"/, 'onclick=""');   // the tap aside (HHTABS's, above)
    ok("every other chip draws the same bytes as before (unlit, and lit on its own tab)", b.filter(c => c.label !== "📆 Week" && c.label !== "📅 Today").every(c => btn(ra, c.label) === btn(rb, c.label)) && TABS.filter(v => v !== "today" && v !== "week" && ["review", "levels", "rot", "proj"].indexOf(v) < 0).every(v => { const x = chipsOf(draw(A, v)).filter(c => c.lit), y = chipsOf(draw(B, v)).filter(c => c.lit); return J(x.map(c => c.label)) === J(y.map(c => c.label)) && x.length === 1; }));   // the ⋯ More pages light ⋯ More: HHTABS's own test (test_house_tabs_more.js)
    ok("📅 Schedule draws like the app before's 📅 Today chip but for its label and tap (unlit)", btn(ra, "📅 Schedule").replace("hhtSched()", "hhGo('today')").replace("📅 Schedule", "📅 Today") === btn(rb, "📅 Today"));
    ok("lit on Day and on Week, like 📅 Today on its page", J(chipsOf(draw(A, "today")).filter(c => c.lit).map(c => c.label)) === J(["📅 Schedule"]) && J(chipsOf(draw(A, "week")).filter(c => c.lit).map(c => c.label)) === J(["📅 Schedule"]) && btn(rowOf(draw(A, "today")), "📅 Schedule").replace("hhtSched()", "hhGo('today')").replace("📅 Schedule", "📅 Today") === btn(rowOf(draw(B, "today")), "📅 Today")); }

  // ── 2. Day and Week are the app before's pages ──
  console.log("2. Day = 📅 Today, Week = 📆 Week, byte for byte");
  { const aD = draw(A, "today"), bD = draw(B, "today"), aW = draw(A, "week"), bW = draw(B, "week");
    ok("Day = the app before's 📅 Today page (chip row and toggle aside)", bare(aD) === bare(bD) && bD.length > 3000 && /Nothing due today\.|☐|✅/.test(bD), [bare(aD).length, bare(bD).length]);
    ok("Week = the app before's 📆 Week page (chip row and toggle aside)", bare(aW) === bare(bW) && bW.indexOf("This week. Each cell") >= 0, [bare(aW).length, bare(bW).length]);
    ok("one toggle on each, at the top of the page area (first thing under the page's own buttons)", toggleOf(aD).length === 1 && toggleOf(aW).length === 1 && aD.indexOf('<div style="padding:10px 12px 24px">' + toggleOf(aD)[0]) >= 0 && aW.indexOf('<div style="padding:10px 12px 24px">' + toggleOf(aW)[0]) >= 0);
    ok("no toggle on any other tab", TABS.filter(v => v !== "today" && v !== "week").every(v => toggleOf(draw(A, v)).length === 0)); }

  // ── 3. the toggle ──
  console.log("3. the toggle: Day · Week");
  { const d = togBtns(draw(A, "today")), k = togBtns(draw(A, "week"));
    ok("two buttons, Day first then Week (words exactly: Day, Week)", J(d.map(x => x.label)) === J(["Day", "Week"]) && J(k.map(x => x.label)) === J(["Day", "Week"]));
    ok("on Day, Day is lit; on Week, Week is lit", J(d.map(x => x.lit)) === J([true, false]) && J(k.map(x => x.lit)) === J([false, true]));
    ok("their taps: hschSet('today') and hschSet('week')", J(d.map(x => x.tap)) === J(["hschSet('today')", "hschSet('week')"])); }

  // ── 4. every way in ──
  console.log("4. every way in lands on 📅 Schedule with the right view");
  { const lands = (h, lbl) => J(chipsOf(h).filter(c => c.lit).map(c => c.label)) === J(["📅 Schedule"]) && J(togBtns(h).filter(x => x.lit).map(x => x.label)) === J([lbl]);
    draw(A, "review"); let h = tap(A, "hhGo('today')"); ok("hhGo('today') → Schedule ▸ Day, the 📅 Today page", lands(h, "Day") && bare(h) === bare(draw(B, "today")));
    draw(A, "review"); h = tap(A, "hhGo('week')"); ok("hhGo('week') → Schedule ▸ Week, the 📆 Week page", lands(h, "Week") && bare(h) === bare(draw(B, "week")));
    h = draw(A, "week"); ok("hhView set to \"week\" by other code, then a draw → Schedule ▸ Week", lands(h, "Week"));
    h = draw(A, "today"); ok("hhView set to \"today\" by other code → Schedule ▸ Day", lands(h, "Day"));
    draw(A, "review"); A.run("hschPick='today';"); h = tap(A, schTap(page(A))); ok("the 📅 Schedule chip, first time → Day", lands(h, "Day") && view(A) === "today");
    h = tap(A, togBtns(h)[1].tap); ok("toggle ▸ Week → the Week page", lands(h, "Week") && view(A) === "week" && bare(h) === bare(draw(B, "week")));
    draw(A, "week"); h = tap(A, togBtns(page(A))[0].tap); ok("toggle ▸ Day → the Day page", lands(h, "Day") && view(A) === "today" && bare(h) === bare(draw(B, "today")));
    draw(A, "today"); h = tap(A, togBtns(page(A))[0].tap); ok("toggle ▸ Day while on Day: stays on Day", lands(h, "Day"));
    ok("hschSet with anything else does nothing", (() => { draw(A, "week"); A.run("hschSet('rooms')"); return view(A) === "week"; })());
    const before = draw(B, "today"); ok("the app before's own hhGo('today') / hhGo('week') still exist there (a link written for it works here)", /hhGo\('today'\)/.test(before) && /hhGo\('week'\)/.test(draw(B, "review"))); }

  // ── 5. memory ──
  console.log("5. the pick: this page load only; a new open of Household starts on Day");
  { draw(A, "today"); tap(A, "hschSet('week')"); tap(A, "hhGo('rooms')");
    let h = tap(A, schTap(page(A))); ok("Week → 🗺 Rooms → 📅 Schedule = Week again", view(A) === "week" && togBtns(h)[1].lit);
    tap(A, "hschSet('today')"); tap(A, "hhGo('levels')"); h = tap(A, schTap(page(A))); ok("Day → 🪜 Levels → 📅 Schedule = Day", view(A) === "today" && togBtns(h)[0].lit);
    tap(A, "hhGo('week')"); tap(A, "hhGo('review')"); h = tap(A, schTap(page(A))); ok("a way in that names Week (hhGo) is remembered too", view(A) === "week");
    // a new open: from another Mom's Day page by mpGoto (the 🧹 Household button)
    tap(A, "hschSet('week')"); A.run('mpGoto("plan")'); ok("(left for 🏡 Home Base)", A.run("mpSubView") === "plan");
    A.run('mpGoto("house")'); ok("back by 🧹 Household → 🗺 Rooms (HHTABS, her \"Always Rooms\" 2026-12-08)…", view(A) === "rooms");
    h = tap(A, schTap(page(A))); ok("…and 📅 Schedule then starts on Day (a new open)", view(A) === "today" && togBtns(h)[0].lit && bare(h) === bare(draw(B, "today")));
    tap(A, "hschSet('week')"); tap(A, "hhGo('rooms')"); A.run('mpGoto("plan")'); A.run('mpGoto("house")');
    ok("left on 🗺 Rooms with Week picked: opens on 🗺 Rooms (as before)…", view(A) === "rooms");
    h = tap(A, schTap(page(A))); ok("…and 📅 Schedule then starts on Day", view(A) === "today" && togBtns(h)[0].lit);
    tap(A, "hschSet('week')"); A.run('mpGoto("house")'); ok("🧹 Household tapped while already on Household: the pick stays (Week)", view(A) === "week" && togBtns(page(A))[1].lit);
    ok("the app before (HHTABS there too): a new open lands on 🗺 Rooms", (() => { draw(B, "week"); B.run('mpGoto("plan")'); B.run('mpGoto("house")'); return view(B) === "rooms"; })());
    ok("Household's first view on a new page load is 🗺 Rooms (HHTABS), and the pick starts on Day", (() => { const w0 = JSON.parse(A.run("JSON.stringify([typeof hschPick, hschPick])")); const fresh = SRC.match(/let hhView="([a-z]+)"/); return fresh && fresh[1] === "rooms" && /let hschPick="today";/.test(SRC) && w0[0] === "string"; })()); }

  // ── 6. nothing written ──
  console.log("6. nothing written on an open, a toggle or a chip tap");
  { const ls = []; for (const d of [A]) { const spy = o => { if (!o || !o.setItem) return; const s0 = o.setItem.bind(o), r0 = o.removeItem.bind(o); o.setItem = (k, v) => { ls.push(["set", String(k)]); return s0(k, v); }; o.removeItem = k => { ls.push(["rm", String(k)]); return r0(k); }; };
      spy(d.ctx.localStorage); spy(d.ctx.sessionStorage); try { const H = d.run("typeof HA_LS!=='undefined'?HA_LS:null"); if (H && H !== d.ctx.localStorage) spy(H); } catch (e) { } }
    draw(A, "review"); await w.flush(2000); const m = w.mark(); ls.length = 0;
    tap(A, schTap(page(A))); tap(A, "hschSet('week')"); tap(A, "hschSet('today')"); tap(A, "hhGo('rooms')"); tap(A, schTap(page(A)));
    A.run('mpGoto("plan")'); A.run('mpGoto("house")'); tap(A, "hhGo('week')"); draw(A, "week"); draw(A, "today");
    await w.flush(5000);
    ok("no database write", w.since(m).length === 0, w.since(m).slice(0, 5));
    const mine = ls.filter(x => !/^ha_(scroll|last|ui)/.test(x[1]));
    // the app before writes what it writes on a Household draw; HSCHED adds nothing: compare with the same steps on the app before
    const lb = []; { const spy = o => { if (!o || !o.setItem) return; const s0 = o.setItem.bind(o), r0 = o.removeItem.bind(o); o.setItem = (k, v) => { lb.push(["set", String(k)]); return s0(k, v); }; o.removeItem = k => { lb.push(["rm", String(k)]); return r0(k); }; }; spy(B.ctx.localStorage); spy(B.ctx.sessionStorage); try { const H = B.run("typeof HA_LS!=='undefined'?HA_LS:null"); if (H && H !== B.ctx.localStorage) spy(H); } catch (e) { } }
    draw(B, "review"); lb.length = 0; tap(B, "hhGo('today')"); tap(B, "hhGo('week')"); tap(B, "hhGo('today')"); tap(B, "hhGo('rooms')"); tap(B, "hhGo('today')"); B.run('mpGoto("plan")'); B.run('mpGoto("house")'); tap(B, "hhGo('week')"); draw(B, "week"); draw(B, "today");
    ok("no browser storage beyond what the app before stores for the same steps", J(mine.map(x => x[1]).filter((k, i, a) => a.indexOf(k) === i).sort()) === J(lb.filter(x => !/^ha_(scroll|last|ui)/.test(x[1])).map(x => x[1]).filter((k, i, a) => a.indexOf(k) === i).sort()) && !mine.some(x => /hsch|sched|hhView/i.test(x[1])), [mine, lb]); }

  // ── 7. every tap on Day and Week: the same writes, the same page ──
  console.log("7. every tap on Day and Week writes what the app before writes");
  { const wA = await HW.world({ mode: "on" }), wB = await HW.world({ mode: "on" }); await wA.at(2026, 11, 18, 9, 0); await wB.at(2026, 11, 18, 9, 0);
    const a = await dev(wA, "tap", INDEX), b = await dev(wB, "tap", BASE_PATH);   // the same device id in both worlds (writes carry it)
    let n = 0, wrote = 0, diffs = [];
    for (const v of ["today", "week"]) {
      const taps = (bare(draw(b, v)).match(/onclick="[^"]*"/g) || []).map(s => s.slice(9, -1)).filter((x, i, q) => q.indexOf(x) === i).slice(0, 40);
      // one tap, then (depth 2) each new tap that tap opens (a Week cell opens its sheet; the moves are in the sheet)
      const step = async (seq) => {
        draw(a, v); draw(b, v); await wA.flush(1000); await wB.flush(1000);
        let ea = "", eb = "", ma = 0, mb = 0;
        for (let i = 0; i < seq.length; i++) { if (i === seq.length - 1) { ma = wA.mark(); mb = wB.mark(); }
          try { a.run(unq(seq[i])); } catch (e) { ea = String(e && e.message || e); } try { b.run(unq(seq[i])); } catch (e) { eb = String(e && e.message || e); }
          await wA.flush(3000); await wB.flush(3000); }
        n++; const la = J(wA.since(ma)), lb = J(wB.since(mb)), pa = bare(page(a)), pb = bare(page(b));
        if (la !== "[]") wrote++;
        if (la !== lb || ea !== eb || pa !== pb) diffs.push([v, seq.map(x => x.slice(0, 60)), la === lb, ea, eb, pa === pb]);
        return pb; };
      for (const t of taps) {
        const after = await step([t]);
        const more = (after.match(/onclick="[^"]*"/g) || []).map(x => x.slice(9, -1)).filter((x, i, q) => q.indexOf(x) === i && taps.indexOf(x) < 0).slice(0, 8);
        for (const t2 of more) await step([t, t2]);
      }
    }
    ok("each of the " + n + " taps on Day and Week (" + wrote + " of them write): the same database writes, the same error (if any), the same page after", n >= 4 && wrote >= 1 && diffs.length === 0, diffs.slice(0, 4));
    ok("the two worlds end with the same database", J(wA.get("")) === J(wB.get(""))); }

  // ── 8. every other tab, every person ──
  console.log("8. every other tab, every person's page and lists: as before");
  { const diff = [];
    TABS.filter(v => v !== "today" && v !== "week").forEach(v => { const a = draw(A, v), b = draw(B, v); if (a.replace(rowOf(a), "") !== b.replace(rowOf(b), "") || a.indexOf("ERROR") === 0) diff.push(v); });
    ok("every other tab (" + (TABS.length - 2) + "): the same page, chip row aside", diff.length === 0, diff);
    const who = JSON.parse(A.run("JSON.stringify(HH_WHO.filter(function(w){ return w!=='grab'; }))"));
    const pd = who.filter(p => { const a = draw(A, "person", 'hpSel="' + p + '";'), b = draw(B, "person", 'hpSel="' + p + '";'); return a.replace(rowOf(a), "") !== b.replace(rowOf(b), ""); });
    ok("👤 By person, every person (" + who.join(", ") + "): the same page", who.length >= 6 && pd.length === 0, pd);
    const LA = HW.lists(A), LB = HW.lists(B); ok("every person's lists (four kid lists raw + each day, Mom's, Dad's): the same", J(LA) === J(LB) && Object.keys(LA).length > 10);
    ok("the Kids' Corner and Home Base draw the same", (() => { const t = (d, js) => { const c = content(d); c.innerHTML = ""; d.run(js); return page(d); }; return t(A, 'tab="moms-plan"; mpSubView="plan"; renderMomsPlan(document.getElementById("content"))') === t(B, 'tab="moms-plan"; mpSubView="plan"; renderMomsPlan(document.getElementById("content"))'); })()); }

  // ── 9. the kid-free Household edition ──
  console.log("9. the kid-free Household edition");
  { const FB = { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" };
    const FAM = { familyId: "fernhollow", familyName: "Fernhollow Home", kind: "household", roster: [], adults: { mom: "Marigold" }, firebase: FB };
    const DEC = new Date(2026, 11, 2, 9, 0, 0).getTime();
    const rooms = { kitchen: { name: "Kitchen", emoji: "🍳", floor: "main", order: 0, kind: "kitchen" }, bath: { name: "Bathroom", emoji: "🚽", floor: "main", order: 1, kind: "bathroom" } };
    const job = (label, cad, id) => ({ label, who: "mom", room: "kitchen", cad, slot: "", pts: 0, area: "cleaning", src: { kind: "momChore", id }, status: "active", verdict: "", note: "", level: 1 });
    const tree = { household: { rooms, floors: { main: { name: "Main floor", order: 0 } }, meta: { setup: { v: 1, step: "done", startedAt: DEC, doneAt: DEC, passed: { kitchen: true, bath: true } }, takeover: DEC }, jobs: { f1: job("Wipe the counters", "daily", "f1"), f2: job("Mop the floor", "wk:3", "f2") } } };
    const clock = S.makeClock(new Date(2026, 11, 8, 10, 0, 0).getTime()); clock.boot = clock.now; const sched = S.makeScheduler(clock);
    const db = S.makeDb(JSON.parse(J(tree)), clock, sched);
    const mk = async (ix, nm) => { const d = S.bootDevice({ name: nm, dev: "dev_" + nm, db, clock, sched, family: FAM, indexPath: ix }); await sched.run(clock.now + 3000); d.momOn(); await sched.run(clock.now + 3000); vm.runInContext(HJS, d.ctx, { filename: "house.js" }); try { d.run("rlHistReady()"); } catch (e) { } await sched.run(clock.now + 3000); d.run("mwToast=function(){};"); return d; };
    const a = await mk(INDEX, "hfA"), b = await mk(BASE_PATH, "hfB");
    const ca = chipsOf(draw(a, "review")), cb = chipsOf(draw(b, "review"));
    ok("the same chip rule (" + ca.map(c => c.label).join(" · ") + ")", J(ca.map(c => c.label)) === J(cb.filter(c => c.label !== "📆 Week").map(c => c.label === "📅 Today" ? "📅 Schedule" : c.label)) && ca[1].label === "📅 Schedule");
    const diff = TABS.filter(v => { const x = draw(a, v), y = draw(b, v); return (v === "today" || v === "week") ? bare(x) !== bare(y) || toggleOf(x).length !== 1 : x.replace(rowOf(x), "") !== y.replace(rowOf(y), ""); });
    ok("every tab byte for byte (Day and Week toggle aside)", diff.length === 0, diff); }

  console.log("\n" + (fail ? "FAIL" : "PASS") + " — test_house_schedule_tab: " + pass + " passed, " + fail + " failed (" + ((Date.now() - T0) / 1000).toFixed(1) + " s)");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("FAIL — threw: " + (e && e.stack || e)); process.exit(1); });
