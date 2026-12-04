/*
 * 🎄 HOLTODAY — "🎄 No school today", one tap each morning (another family's mom 2026-12-03, a week full of guests: "Let me decide each
 * morning with one tap"; Adrienne's "do all 5" 2026-12-04). Mom taps it on a school day (the Schedule's day banner, Mom's Day ▸ 🧽
 * Cleaning), picks a name · Lists · Stars in a small sheet, and "Start the day off" saves ONE holiday record for today exactly as the
 * break form's calSave would (plus the marker holToday:true); ↩ Back to school today removes only such a record of today.
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/demo_week_sandbox.js) on the made-up family of test_holiday_home.js (kid_a …
 * kid_d; the plan's weeks moved to January 2027, Wk 1 = Mon 2027-01-04). THE CONTROL is THIS tree with the feature taken out (the
 * marked block removed, the four tagged lines undone from the literal before / after pairs below, each found exactly once); it is
 * asserted to lack the feature. No origin/main is read.
 *   A. the source and the control.
 *   B. no tap: the button (Mom, today, a school day), and every screen otherwise byte-identical to the control; Mom only.
 *   C. the sheet: the break form's own picks and words; defaults.
 *   D. "Start the day off" at 10:30 on Tue 2027-01-05 = the break form's calSave("holiday") for the same picks, in a twin world:
 *      the record, the writes, the whole database, every screen — then the 8 PM sweep lands the same; every Lists × Stars pick.
 *   E. remembered choices (one family leaf).   F. ↩ Back to school today: only its own record; = the calendar's own Remove.
 *   G. never on a break, cleaning, co-op or no-week day, or a weekend with no school cards.   H. ?dryrun=1 writes nothing.
 * No kid or family names.   run: node test_holiday_today.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const INDEX = path.join(__dirname, "index.html"), SRC = fs.readFileSync(INDEX, "utf8");
const FX = HW.FX;
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1;
const add = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const KIDS = ["kid_a", "kid_b", "kid_c", "kid_d"], TUE = "2027-01-05";
const firstDiff = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return "at " + i + ": …" + a.slice(Math.max(0, i - 120), i + 160) + "  ≠  …" + b.slice(Math.max(0, i - 120), i + 160); };

// ── A. the source and the control ──
console.log("A. the change in the source; the control is this tree with it taken out");
const B0 = SRC.indexOf("// 🎄 HOLTODAY_START"), B1 = SRC.indexOf("// HOLTODAY_END\n");
const BLOCK = (B0 >= 0 && B1 > B0) ? SRC.slice(B0, B1 + "// HOLTODAY_END\n".length) : "";
const CHANGES = [
  ["block", "// CLEANINGDAY_END\n// OPENPM_START", "// CLEANINGDAY_END\n" + BLOCK + "// OPENPM_START"],
  ["banner", "    (typeof hhCleanDayBtnHTML===\"function\"?hhCleanDayBtnHTML(day):'')+   // 🧽 CLEANINGDAY\n", "    (typeof hhCleanDayBtnHTML===\"function\"?hhCleanDayBtnHTML(day):'')+   // 🧽 CLEANINGDAY\n    (typeof nstBtnHTML===\"function\"?nstBtnHTML(day):'')+   // 🎄 HOLTODAY: No school today (Mom, today, a school day)\n"],
  ["sheet", "  if(momHere()&&schedDayOffOpen) h+=schedRenderDayOffPicker(day);\n", "  if(momHere()&&schedDayOffOpen) h+=schedRenderDayOffPicker(day);\n  if(day===_todayDay&&typeof nstSheetHTML===\"function\") h+=nstSheetHTML();   // 🎄 HOLTODAY: its sheet, where Kid Off's picker opens\n"],
  ["break card", "    ((typeof actHTML===\"function\")?actHTML(\"sched\",kid):\"\")+   // ACTTIME: 🎯 Activity time + Mom's 🙋 I need 20 minutes, on a break day at home\n", "    ((typeof actHTML===\"function\")?actHTML(\"sched\",kid):\"\")+   // ACTTIME: 🎯 Activity time + Mom's 🙋 I need 20 minutes, on a break day at home\n    ((typeof nstBackHTML===\"function\")?nstBackHTML():\"\")+   // 🎄 HOLTODAY: ↩ Back to school today (Mom; only a day this tap made)\n"],
  ["mom's day", "  try{ h+=hhCleanHomeHTML(iso,today); }catch(e){}   // 🧽 CLEANINGDAY: Go clean / Cleaning day switches, Mom's own panel\n", "  try{ h+=hhCleanHomeHTML(iso,today); }catch(e){}   // 🧽 CLEANINGDAY: Go clean / Cleaning day switches, Mom's own panel\n  try{ if(typeof nstHomeHTML===\"function\") h+=nstHomeHTML(); }catch(e){}   // 🎄 HOLTODAY: No school today · Back to school today\n"]
];
function strip(src) { for (let i = CHANGES.length - 1; i >= 0; i--) { const [w, before, now] = CHANGES[i]; if (count(src, now) !== 1) throw new Error("change " + w + " not found once"); src = src.split(now).join(before); } return src; }
ok("one HOLTODAY block (between CLEANINGDAY and OPENPM), four tagged lines, each change in index.html exactly once", BLOCK.length > 0 && count(SRC, "// 🎄 HOLTODAY_START") === 1 && count(SRC, "// HOLTODAY_END\n") === 1 && count(SRC, "// 🎄 HOLTODAY:") === 4 && CHANGES.every(c => count(SRC, c[2]) === 1), CHANGES.filter(c => count(SRC, c[2]) !== 1).map(c => c[0]));
const CONTROL = strip(SRC);
const HAS = /HOLTODAY|holToday|\bht(?:Open|Can|Start|Back|BackGo|BackHTML|BtnHTML|SheetHTML|HomeHTML|Pick|Entry|Mine|Toggle|Iso|W|Has)\b|"nst-|NST_[LSB]\b/;
ok("the control lacks the feature (no HOLTODAY mark, no nst… name, no holToday field) — and this tree has it", !HAS.test(CONTROL) && HAS.test(SRC) && CONTROL.length < SRC.length, (HAS.exec(CONTROL) || [])[0]);
ok("the control differs from this tree by those five pieces only (put back, it is this tree again)", CHANGES.reduce((s, c) => { if (count(s, c[1]) !== 1) throw new Error("before of " + c[0] + " not once"); return s.split(c[1]).join(c[2]); }, CONTROL) === SRC);
{ const code = BLOCK.replace(/\/\/[^\n]*/g, ""), tagged = CHANGES.slice(1).map(c => c[2].replace(c[1], "")).join("");
  ok("every hook outside the block is typeof-guarded (a copy without the block runs as before)", ["nstBtnHTML", "nstSheetHTML", "nstBackHTML", "nstHomeHTML"].every(f => count(tagged, "typeof " + f + "===\"function\"") === 1));
  ok("the block's only database calls: the record's set, the one family leaf's set, the record's remove — each inside a function that asks nstW() (db && !_dryRun()) first", count(code, "db.ref(") === 3 && code.indexOf('db.ref(P).set(e); db.ref("household/meta/holToday").set(k);') > 0 && code.indexOf('db.ref("calendar/holidays/"+id).remove();') > 0
    && /function nstW\(\)\{ return typeof db!=="undefined"&&!!db&&!_dryRun\(\); \}/.test(code) && /function nstStart\(\)\{[^]*?!nstW\(\)\)\{ renderAll\(\); return null; \}[^]*?db\.ref\(P\)/.test(code) && /function nstBackGo\(\)\{ if\(!momHere\(\)\|\|!nstW\(\)\) return null;/.test(code)
    && !/\.update\(|\.transaction\(|HA_LS|localStorage|setTimeout|setInterval/.test(code));
  ok("no regex lookbehind, no optional chaining / ??, no 🔀; no kid or family name in the change", !/\(\?<[=!]|\?\.[a-zA-Z_(\[]|\?\?/.test(code + tagged) && SRC.indexOf("\u{1F500}") < 0 && !/lincoln|ellis|lucy|julian|adrienne|howe/i.test(BLOCK.replace(/Adrienne's "do all 5"/, "") + tagged)); }
const CONTROL_PATH = path.join(os.tmpdir(), "holiday_today_control_" + process.pid + ".html");
fs.writeFileSync(CONTROL_PATH, CONTROL);
{ const code0 = BLOCK.replace(/\/\/[^\n]*/g, ""), names = [], re = /(?:^|\n)(?:function|let|const) ([A-Za-z_$][\w$]*)|\b(NST_[A-Z])=/g; let mm; while ((mm = re.exec(code0))) if (names.indexOf(mm[1] || mm[2]) < 0) names.push(mm[1] || mm[2]);
  // the app's own files only: the lazy .js files index.html names (never a test or a scratch copy of one lying beside it)
  const others = fs.readdirSync(__dirname).filter(f => /\.js$/.test(f) && !/test/i.test(f) && SRC.indexOf(f) >= 0).map(f => [f, fs.readFileSync(path.join(__dirname, f), "utf8")]);
  const clash = names.filter(n => { const re = new RegExp("\\b" + n + "\\b"); return re.test(CONTROL) || others.some(o => re.test(o[1])); });
  ok("the block's " + names.length + " top-level names (" + names.join(", ") + ") are named nowhere else — not in the control (this tree without the feature), not in any lazy file index.html loads (house.js … share the page's global scope): " + others.length + " files", others.length >= 5 && others.some(o => o[0] === "house.js") && names.length >= 15 && names.indexOf("nstOpen") >= 0 && names.indexOf("NST_L") >= 0 && !clash.length, clash); }

// ── the world (test_holiday_home.js's family, no break of its own) ──
function tree(o) {
  const fx = JSON.parse(J(FX.db));
  Object.values(fx.curriculum.lessons).forEach(L => Object.values(L).forEach(l => { if (l && l.date) l.date = add(l.date, 56); }));   // Wk 1 = Mon 2027-01-04
  fx.household = HW.household("on"); fx.calendar.coops = {};
  if (o.cal) Object.assign(fx.calendar, JSON.parse(J(o.cal)));
  return fx;
}
async function world(o) {
  o = o || {};
  const clock = S.makeClock(new Date(2027, 0, 3, 0, 0, 30).getTime()); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = HW.archBlind(HW.guarded(S.makeDb(tree(o), clock, sched)));
  let seed = 20270116; const M = Object.create(Math); M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const A = S.bootDevice({ name: o.name || "A", dev: "devA", db, clock, sched, family: FX.family, indexPath: o.base ? CONTROL_PATH : INDEX, globals: Object.assign({ Math: M }, o.globals || {}) });
  A.momOn(); await sched.run(clock.now + 60000); A.fn("dayRollCheck")(); await sched.run(clock.now + 180000);
  const W = { A, db, clock, sched, R: e => A.run(e) };
  W.at = async (iso, h, m) => { await sched.run(clock.now); const p = iso.split("-").map(Number); clock.now = new Date(p[0], p[1] - 1, p[2], h || 0, m || 0, 0).getTime();
    A.run("haMomOn()"); try { A.fn("dayRollCheck")(); } catch (e) { } await sched.run(clock.now + 5000); };
  W.settle = async () => { await sched.run(clock.now + 8000); };
  W.mom = on => A.run(on ? "haMomOn()" : "haMomOff()");
  W.sched = k => A.run('(function(){ var el=document.getElementById("t_sched"); el.innerHTML=""; kid=' + J(k) + '; day=_todayDay; renderSchedule(el); return el.innerHTML; })()');
  W.momsDay = () => A.run('(function(){ var el=document.getElementById("t_md"); el.innerHTML=""; renderMomsDay(el); return el.innerHTML; })()');
  W.kc = k => A.run('(function(){ kcKid=' + J(k) + '; return kcTodayHTML(' + J(k) + '); })()');
  W.screens = () => { const o = { md: W.momsDay(), strip: A.run("mlStripHTML()") }; ["all", "mom"].concat(KIDS).forEach(k => { o["s_" + k] = W.sched(k); }); KIDS.forEach(k => { o["kc_" + k] = W.kc(k); }); return o; };
  W.tasks = () => A.run("JSON.stringify(weekData.tasks.map(function(t){ return [t.id,t.day,t.time,t.who]; }))");
  W.dump = () => db.get("");
  W.fill = o => A.run('(function(o){ for(var k in o){ document.getElementById(k).value=o[k]; } })(' + J(o) + ');');
  return W;
}
const FORM = (W, name, iso, lists, stars) => { W.fill({ "cal-add-name": name, "cal-add-start": iso, "cal-add-end": iso, "cal-add-where": "home", "cal-add-lists": lists, "cal-add-stars": stars, "cal-add-laundry": "" });
  W.R('document.getElementById("cal-add-laundry").dataset.touched=""; holFormSync(); calEditId=null; calSave("holiday");'); };
// the form's save, then the same family leaf the tap writes — so both worlds hold the same data (a write under household/ redraws
// Mom's own chores at once; with the calendar alone they catch up at the next household change — seen here, not changed)
const FORMLEAF = (W, name, iso, lists, stars) => { FORM(W, name, iso, lists, stars); W.R('db.ref("household/meta/holToday").set(' + J({ name: name, lists: lists, stars: stars }) + ')'); };
const TAP = (W, name, lists, stars) => { W.R("nstOpen=true;"); W.fill({ "nst-name": name, "nst-lists": lists, "nst-stars": stars }); return W.R("nstStart()"); };
const ops = (W, m) => W.db.log.slice(m).map(l => l.op + " " + l.path);
const noMark = d => { d = JSON.parse(J(d)); Object.values((d.calendar || {}).holidays || {}).forEach(v => { if (v && v.name !== "Day off old") delete v.holToday; }); return d; };
const T0 = Date.now(), secs = () => Math.round((Date.now() - T0) / 1000) + " s";

(async function () {
  // ── B. no tap ──
  console.log("B. no tap: the button, and every other byte the control's  (" + secs() + ")");
  const T = await world({ name: "tap" }), C = await world({ name: "control", base: true });
  await T.at(TUE, 10, 30); await C.at(TUE, 10, 30);
  ok("Tue 10:30, a school day with cards laid on the board (" + T.R('getActiveTasks().filter(function(t){ return t.day===_todayDay; }).length') + "), Mom here: the button may show", T.R("nstCan()") === true && T.R("schoolOffToday()") === false && T.R('getActiveTasks().filter(function(t){ return t.day===_todayDay; }).length') > 0);
  const BTN = T.R("nstBtnHTML(_todayDay)"), ROW = T.R("nstHomeHTML()");
  ok("the Schedule's day banner: 🎄 No school today, right after 🧽 Cleaning day — on every view (All, Mom's, each kid's)", BTN === '<button class="bo-btn" onclick="nstToggle()">🎄 No school today</button>' && ["all", "mom"].concat(KIDS).every(k => { const h = T.sched(k); return count(h, BTN) === 1 && h.indexOf("🧽 Cleaning day</button>" + BTN) > 0; }));
  ok("Mom's Day ▸ 🧽 Cleaning: one row \"🎄 School today?\" with 🎄 No school today, right under the cleaning row", /🎄 School today\?<\/span><button onclick="nstToggle\(\)"[^>]*>🎄 No school today<\/button><\/div>$/.test(ROW) && count(T.momsDay(), ROW) === 1 && T.momsDay().indexOf("Cleaning day (pause school)</button></div>" + ROW) > 0, ROW);
  ok("another day's banner (Wednesday, viewed today) has no button", T.R('nstBtnHTML("wednesday")') === "" && T.R('nstBtnHTML("monday")') === "");
  const sT = T.screens(), sC = C.screens(), unBtn = h => h.split(BTN).join("").split(ROW).join("");
  ok("without a tap every screen is the control's byte for byte, once the button / the row is taken out (Schedule: All, Mom, each kid; Mom's Day; the Mom loop strip; Kids' Corner)", Object.keys(sC).every(k => unBtn(sT[k]) === sC[k]) && Object.keys(sT).length === Object.keys(sC).length, Object.keys(sC).filter(k => unBtn(sT[k]) !== sC[k]).map(k => k + " " + firstDiff(unBtn(sT[k]), sC[k])));
  ok("…and the database too (nothing written by the button's being there)", J(T.dump()) === J(C.dump()));
  T.mom(false); C.mom(false);
  const kT = T.screens(), kC = C.screens();
  ok("Mom only: on a device without Mom mode no screen has the button or the row — every screen the control's, byte for byte", Object.keys(kC).every(k => kT[k] === kC[k]) && T.R("nstCan()") === false && T.R("nstBtnHTML(_todayDay)") === "" && T.R("nstHomeHTML()") === "", Object.keys(kC).filter(k => kT[k] !== kC[k]));
  T.R("nstOpen=true;"); let m = T.db.log.length;
  ok("…the sheet does not draw, nstToggle does nothing, and \"Start the day off\" / ↩ Back write nothing", T.R("nstSheetHTML()") === "" && (T.R("nstToggle()"), T.R("nstOpen")) === true && T.R("nstStart()") === null && T.R("nstBackGo()") === null && T.db.log.length === m);
  T.R("nstOpen=false;"); T.mom(true); C.mom(true);

  // ── C. the sheet ──
  console.log("C. the sheet  (" + secs() + ")");
  T.R("nstToggle()"); const sheet = T.R("nstSheetHTML()"), schedOpen = T.sched("all");
  const formOpts = id => { const m = new RegExp('<select id="' + id + '"[^>]*>(.*?)</select>').exec(T.R("holFormHTML(null)")); return m ? m[1].replace(/ selected/g, "") : "?"; }, myOpts = id => { const m = new RegExp('<select id="' + id + '">(.*?)</select>').exec(sheet); return m ? m[1].replace(/ selected/g, "") : "!"; };
  ok("a tap opens the sheet under the banner (where 😷 Kid Off's picker opens): Name · Lists · Stars · Start the day off · Cancel", T.R("nstOpen") === true && count(schedOpen, sheet) === 1 && /<label>Name<\/label><input type="text" id="nst-name" maxlength="60" value="Day off">/.test(sheet) && /onclick="nstStart\(\)">Start the day off<\/button><button class="gcal-cancel" onclick="nstToggle\(\)">Cancel<\/button>/.test(sheet));
  ok("Lists and Stars are the break form's own choices, in its words and order", myOpts("nst-lists") === formOpts("cal-add-lists") && myOpts("nst-stars") === formOpts("cal-add-stars") && /Everything.*A short holiday list.*Morning and bedtime only.*Nothing/.test(myOpts("nst-lists")), [myOpts("nst-lists"), formOpts("cal-add-lists")]);
  ok("with nothing remembered the picks are the break form's for a new break: \"Day off\", Everything, Kids can earn — nothing is taken away", sheet.indexOf('<option value="all" selected>Everything</option>') > 0 && sheet.indexOf('<option value="earn" selected>Kids can earn, nothing is taken away</option>') > 0 && count(sheet, " selected") === 2);
  ok("Mom's Day draws the same sheet under its row while it is open; Cancel closes it", count(T.momsDay(), sheet) === 1 && (T.R("nstToggle()"), T.R("nstSheetHTML()")) === "" && T.R("nstOpen") === false);

  // ── D. Start the day off = the break form's save ──
  console.log("D. \"Start the day off\" = the break form's save for today, in a twin world  (" + secs() + ")");
  const F = await world({ name: "form" }); await F.at(TUE, 10, 30);
  ok("the twin worlds start equal", J(T.dump()) === J(F.dump()) && T.tasks() === F.tasks());
  const tasks0 = T.tasks(), mT = T.db.log.length, mF = F.db.log.length;
  const id = TAP(T, "Day off", "all", "earn"); FORMLEAF(F, "Day off", TUE, "all", "earn"); await T.settle(); await F.settle();
  const hT = T.db.get("calendar/holidays") || {}, hF = F.db.get("calendar/holidays") || {}, rec = hT[id];
  ok("ONE record for today, calendar/holidays/<id>, the same id the form gives: " + J(rec), id && Object.keys(hT).length === 1 && Object.keys(hF).length === 1 && Object.keys(hF)[0] === id && rec.start === TUE && rec.end === TUE);
  ok("…it is the break form's record field for field and in the same order, plus only holToday:true", (() => { const r = Object.assign({}, rec); delete r.holToday; return J(r) === J(hF[id]) && rec.holToday === true && Object.keys(rec).pop() === "holToday"; })(), [rec, hF[id]]);
  ok("the writes: the record's set and the one family leaf, then exactly the re-lay the form's save sets off (nothing else)", J(ops(T, mT)) === J(ops(F, mF)) && J(ops(T, mT).slice(0, 2)) === J(["set calendar/holidays/" + id, "set household/meta/holToday"]) && ops(T, mT).length > 2, [ops(T, mT), ops(F, mF)]);
  ok("…the whole database is the form's but for the marker (the cards the re-lay moved: the same moves)", J(noMark(T.dump())) === J(F.dump()) && T.tasks() === F.tasks() && T.tasks() !== tasks0, firstDiff(J(noMark(T.dump())), J(F.dump())));
  ok("the remembered leaf: " + J(T.db.get("household/meta/holToday")), J(T.db.get("household/meta/holToday")) === J({ name: "Day off", lists: "all", stars: "earn" }));
  ok("today is a break day now, the sheet is shut, the No school button is gone", T.R("schoolOffToday()") === true && T.R("nstOpen") === false && T.R("nstCan()") === false && T.R("nstBtnHTML(_todayDay)") === "");
  const BACK = T.R("nstBackHTML()"), ROWB = T.R("nstHomeHTML()"), s2T = T.screens(), s2F = F.screens(), unBack = h => h.split(BACK).join("").split(ROWB).join("");
  ok("every screen after it is the form's day off: Schedule (the break card), Mom's Day, the Mom loop strip, Kids' Corner — but for ↩ Back to school today (Mom)", Object.keys(s2F).every(k => unBack(s2T[k]) === s2F[k]), Object.keys(s2F).filter(k => unBack(s2T[k]) !== s2F[k]).map(k => k + " " + firstDiff(unBack(s2T[k]), s2F[k])));
  ok("↩ Back to school today sits on the break card (each Schedule view) and Mom's Day says \"🎄 No school today — Day off\" with it", /^<button onclick="nstBackGo\(\)"[^>]*>↩ Back to school today<\/button>$/.test(BACK) && ["all", "mom", "kid_a"].every(k => count(s2T["s_" + k], BACK) === 1 && s2T["s_" + k].indexOf("No school today.") > 0) && ROWB.indexOf("🎄 No school today — Day off</span>") > 0 && ROWB.indexOf("nstBackGo()") > 0 && count(s2T.md, ROWB) === 1);
  ok("no school cards today anywhere: the Mom loop has no one's card left (mlRemaining), Kids' Corner says \"No school today — Day off 🎉\"", T.R("ROSTER.every(function(k){ return mlRemaining(k).length===0; })") === true && KIDS.every(k => s2T["kc_" + k].indexOf("No school today — Day off") >= 0 || s2T["kc_" + k].indexOf("No school today — Day off") >= 0), T.R("JSON.stringify(ROSTER.map(function(k){ return mlRemaining(k).length; }))"));
  T.mom(false); F.mom(false);
  ok("a kid's device: every screen the form's day off byte for byte (no Back button)", (() => { const a = T.screens(), b = F.screens(); return Object.keys(b).every(k => a[k] === b[k]); })() && T.R("nstBackHTML()") === "" && T.R("nstHomeHTML()") === "");
  T.mom(true); F.mom(true);
  await T.at(TUE, 20, 5); await F.at(TUE, 20, 5); T.R("mlEveningSweep()"); F.R("mlEveningSweep()"); await T.settle(); await F.settle();
  ok("the 8 PM sweep: the same cards move the same way in both (today's unfinished lessons into the rest of the week); the database is still the form's but for the marker", T.tasks() === F.tasks() && J(noMark(T.dump())) === J(F.dump()) && !!T.db.get("week1/eveningSweep/tuesday"), firstDiff(J(noMark(T.dump())), J(F.dump())));
  { const leftT = JSON.parse(T.tasks()).filter(x => x[1] === "tuesday").length, leftF = JSON.parse(F.tasks()).filter(x => x[1] === "tuesday").length;
    ok("…(" + leftT + " cards still on Tuesday in both: what the sweep leaves on a day — done, day-bound, claimed)", leftT === leftF); }
  // every Lists × Stars pick: nstEntry is calSave's record (the date and the clock the same)
  { let all = true, bad = [];
    for (const [l, pause] of [["all", "school"], ["short", "school"], ["ampm", "chores"], ["none", "all"]]) for (const s of ["earn", "normal"]) {
      const iso = "2027-02-1" + ["all", "short", "ampm", "none"].indexOf(l), nm = "Pick " + l + " " + s; FORM(F, nm, iso, l, s);
      const f = Object.values(F.R("calendarData.holidays") || {}).find(v => v.name === nm), e = JSON.parse(F.R("JSON.stringify(nstEntry(" + J(nm) + "," + J(l) + "," + J(s) + "," + J(iso) + "))"));
      delete e.holToday; if (!f || J(e) !== J(f) || f.pause !== pause) { all = false; bad.push([l, s, e, f]); } }
    ok("every Lists × Stars pick (8): the tap's record is the break form's (pause school / chores / all, 🧺 on / off, lists short only with school, stars earn)", all, bad); }

  // ── E. remembered choices ──
  console.log("E. the family's last choices  (" + secs() + ")");
  const E = await world({ name: "remember" }); await E.at(TUE, 9, 0);
  const idE = TAP(E, "  Guests are here  ", "short", "normal"); await E.settle();
  ok("the name is trimmed; the leaf holds the three picks; the record is the form's for them (lists short, no stars leaf)", E.db.get("calendar/holidays/" + idE).name === "Guests are here" && J(E.db.get("household/meta/holToday")) === J({ name: "Guests are here", lists: "short", stars: "normal" }) && E.db.get("calendar/holidays/" + idE).lists === "short" && !("stars" in E.db.get("calendar/holidays/" + idE)));
  await E.at("2027-01-06", 9, 0); E.R("nstToggle()"); const sh2 = E.R("nstSheetHTML()");
  ok("the next school day the sheet opens on them: \"Guests are here\", A short holiday list, Same as a normal day", E.R("nstCan()") === true && sh2.indexOf('value="Guests are here"') > 0 && sh2.indexOf('<option value="short" selected>A short holiday list</option>') > 0 && sh2.indexOf('<option value="normal" selected>Same as a normal day</option>') > 0);
  E.R("nstToggle()"); m = E.db.log.length; const idE2 = E.R("nstStart()"); await E.settle();
  ok("Start the day off with the sheet's fields not on screen uses the remembered picks", E.db.get("calendar/holidays/" + idE2).lists === "short" && E.db.get("calendar/holidays/" + idE2).name === "Guests are here" && ops(E, m).slice(0, 2).join(",") === "set calendar/holidays/" + idE2 + ",set household/meta/holToday");
  E.R('householdData.meta=Object.assign({},householdData.meta,{holToday:{name:"",lists:"bogus",stars:7}});');
  ok("a leaf that makes no sense falls back to the defaults", J(JSON.parse(E.R("JSON.stringify(nstPick())"))) === J({ name: "Day off", lists: "all", stars: "earn" }));

  // ── F. ↩ Back to school today ──
  console.log("F. ↩ Back to school today  (" + secs() + ")");
  const B = await world({ name: "back", cal: { holidays: { plain_later: { name: "A later holiday", start: "2027-01-20", end: "2027-01-20", pause: "school" }, marked_old: { name: "Day off old", start: "2027-01-04", end: "2027-01-04", pause: "school", holToday: true } } } }), BF = await world({ name: "back form", cal: { holidays: { plain_later: { name: "A later holiday", start: "2027-01-20", end: "2027-01-20", pause: "school" }, marked_old: { name: "Day off old", start: "2027-01-04", end: "2027-01-04", pause: "school", holToday: true } } } });
  await B.at(TUE, 10, 30); await BF.at(TUE, 10, 30);
  const idB = TAP(B, "Day off", "all", "earn"); FORMLEAF(BF, "Day off", TUE, "all", "earn"); await B.settle(); await BF.settle();
  await B.at(TUE, 11, 0); await BF.at(TUE, 11, 0);
  m = B.db.log.length; const mBF = BF.db.log.length; const gone = JSON.parse(B.R("JSON.stringify(nstBackGo())")); BF.R("calDeleteHoliday(" + J(idB) + ")"); await B.settle(); await BF.settle();
  ok("one tap removes only today's marked record: not a marked record of another day, not a plain holiday", J(gone) === J([idB]) && !B.db.get("calendar/holidays/" + idB) && !!B.db.get("calendar/holidays/marked_old") && !!B.db.get("calendar/holidays/plain_later"));
  ok("…exactly as the calendar's own Remove: the same writes (the record's remove, then the same re-lay) and the same database after", J(ops(B, m)) === J(ops(BF, mBF)) && ops(B, m)[0] === "remove calendar/holidays/" + idB && J(B.dump()) === J(BF.dump()), [ops(B, m), ops(BF, mBF)]);
  ok("school is back today: no break, the No school button is back, no Back button; every screen byte for byte the twin's after the calendar's Remove", B.R("schoolOffToday()") === false && B.R("nstCan()") === true && B.R("nstBackHTML()") === "" && B.R("nstBtnHTML(_todayDay)") !== "" && (() => { const a = B.screens(), b = BF.screens(); return Object.keys(b).every(k => a[k] === b[k]) && a.s_all.indexOf("nstToggle()") > 0; })());
  B.R('calendarData.holidays.plain_today={name:"Plain",start:' + J(TUE) + ',end:' + J(TUE) + ',pause:"school"};'); m = B.db.log.length;
  ok("a holiday for today made in the calendar (no marker): no Back button, no No school button, and ↩ does nothing", B.R("nstBackHTML()") === "" && B.R("nstHomeHTML()") === "" && B.R("nstBtnHTML(_todayDay)") === "" && J(JSON.parse(B.R("JSON.stringify(nstBackGo())"))) === "[]" && B.db.log.length === m);

  // ── G. never on these days ──
  console.log("G. never on a break, cleaning, co-op or no-week day, or an empty weekend  (" + secs() + ")");
  const G = await world({ name: "days" }); await G.at(TUE, 9, 0);
  const can = () => G.R("nstCan()") && G.R("nstBtnHTML(_todayDay)") !== "" && G.R("nstHomeHTML()") !== "";
  ok("the plain day: yes", can() === true);
  G.R('calendarData.vacations.v1={name:"Winter Break",start:"2027-01-04",end:"2027-01-08",pause:"school"};'); ok("a vacation over today: no", G.R("nstCan()") === false && G.R("nstBtnHTML(_todayDay)") === "" && G.R("nstHomeHTML()") === ""); G.R("delete calendarData.vacations.v1;");
  G.R('calendarData.vacations.v2={name:"Trip",start:"2027-01-05",end:"2027-01-06",pause:"trip",home:"2027-01-06",easy:1};'); ok("a trip day: no", G.R("nstCan()") === false); G.R("delete calendarData.vacations.v2;");
  G.R('calendarData.holidays.h1={name:"Feast",date:' + J(TUE) + '};'); ok("a calendar holiday today (date-only): no", G.R("nstCan()") === false); G.R("delete calendarData.holidays.h1;");
  G.R('calendarData.cleaningDays={}; calendarData.cleaningDays[' + J(TUE) + ']={at:1,by:"mom"};'); ok("a 🧽 cleaning day: no", G.R("nstCan()") === false); G.R("calendarData.cleaningDays={};");
  G.R('calendarData.coops={c1:{name:"Co-op",mode:"timed",kids:["kid_a"],start:"9:00 AM",end:"12:00 PM",dates:[' + J(TUE) + ']}};'); ok("a co-op day: no", G.R("nstCan()") === false); G.R("calendarData.coops={};");
  ok("…and back to the plain day: yes again (nothing stuck)", can() === true);
  for (const [iso, dn] of [["2027-01-09", "Saturday"], ["2027-01-10", "Sunday"]]) { await G.at(iso, 9, 0); const n = +G.R('getActiveTasks().filter(function(t){ return !String(t.id).endsWith("_c")&&effectiveDay(t)===_todayDay; }).length'), off = G.R("schoolOffToday()");
    ok(dn + ": only when the family has school cards on the board that day (" + n + " here" + (off ? ", the board holds no week" : "") + ")", G.R("nstCan()") === (n > 0 && !off) && (G.R("nstBtnHTML(_todayDay)") !== "") === (n > 0 && !off)); }
  { const n = +G.R('getActiveTasks().filter(function(t){ return !String(t.id).endsWith("_c")&&effectiveDay(t)===_todayDay; }).length'); G.R("var __ga=getActiveTasks; getActiveTasks=function(){ return __ga().filter(function(t){ return effectiveDay(t)!==_todayDay; }); };");
    ok("…a Sunday with no school cards (the same board, today's cards taken out): no", n === 0 || (G.R("nstCan()") === false && G.R("nstBtnHTML(_todayDay)") === "")); G.R("getActiveTasks=__ga;"); }

  // ── H. ?dryrun=1 ──
  console.log("H. ?dryrun=1  (" + secs() + ")");
  const D = await world({ name: "dryrun", globals: { location: { search: "?dryrun=1", hostname: "demo.local", pathname: "/demo/", protocol: "https:", href: "https://demo.local/demo/?dryrun=1", origin: "https://demo.local", hash: "", reload() { }, assign() { }, replace() { } } } });
  await D.at(TUE, 10, 30); m = D.db.log.length;
  ok("the button shows (the screens are the same), but Start the day off writes nothing and changes nothing on this device", D.R("_dryRun()") === true && D.R("nstCan()") === true && TAP(D, "Day off", "all", "earn") === null && (await D.settle(), D.db.log.length === m) && !Object.keys(D.R("calendarData.holidays") || {}).length && D.R("schoolOffToday()") === false);
  D.R('calendarData.holidays.mk={name:"Day off",start:' + J(TUE) + ',end:' + J(TUE) + ',pause:"school",holToday:true};'); m = D.db.log.length;
  ok("…and ↩ Back to school today writes nothing either", D.R("nstBackGo()") === null && D.db.log.length === m && !!D.R("calendarData.holidays.mk"));

  try { fs.unlinkSync(CONTROL_PATH); } catch (e) { }
  console.log("\n" + pass + " passed, " + fail + " failed  (" + secs() + ")");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); try { fs.unlinkSync(CONTROL_PATH); } catch (x) { } process.exit(1); });
