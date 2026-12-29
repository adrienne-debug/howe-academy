/*
 * 📚 STUDY_NOWONE — one study row in 🔴 Now (her ask 2026-11-11: "Could we do something similar for study sessions and study
 * sittings today? Because it's very busy as well on that same area of my page."). Her picks: ONE combined row · Open › → Home Base
 * ▸ HQ · all three families · ⏱ Timed cards / 🩺 Check-ups unchanged · all clear → a quiet gray row, no red light.
 *   (1) the row: red light, "📚 Study needs you · N", each kid's items in one short line, Open › — gray "all looked at" when
 *       nothing waits, nothing when there is no flag and no sitting today
 *   (2) Mom's 🔴 Now: the same nowN as main's two study lines, the per-row lists gone; ⏱ / 🩺 rows still drawn
 *   (3) Open › → Home Base ▸ HQ (mpGoto("hq")); HQ shows the full 🕒 Study sittings today list under the 🚩 box
 *   (4) not changed: MSTALERT + SREVIEW (what's flagged / counted), hbAlertItems, the schedule blocks; nothing is written
 *                                                                                                run: node test_study_nowone.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm"), cp = require("child_process");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 700) + ")" : "")); } };
const cut = (a, b, s) => { s = s || src; const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error("missing " + a); return s.slice(i, j + b.length); };
function sliceFn(name, s) { s = s || src; const i = s.indexOf("function " + name + "("); if (i < 0) throw new Error("not found: " + name); let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (d === 0) return s.slice(i, k + 1); } } throw new Error("unbalanced: " + name); }

const CODE = cut("// MSTALERT_START", "// SREVIEW_END");
const ONE = cut("// STUDY_NOWONE_START", "// STUDY_NOWONE_END");
const TODAY = "2026-11-04", KEY = "20261104";
const SESS = { mix: { name: "Mix", emoji: "🧠", kind: "mix", who: "solo" }, words: { name: "Words", emoji: "📚", kind: "deck" } };

function world(md) {
  const writes = [], gone = [];
  const ref = p => ({ set: () => writes.push(["set", p]), update: () => writes.push(["update", p]), remove: () => writes.push(["remove", p]) });
  const ctx = { console, JSON, Object, Array, Math, Set, String, Date, isFinite, parseFloat,
    masteryData: md, ROSTER: ["kida", "kidb"], DAYS: ["monday", "tuesday", "wednesday", "thursday", "friday"],
    _todayStr: () => TODAY, mstTodayKey: () => KEY, mdTodayName: () => "wednesday",
    gwParseDate: s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); },
    gwRules: () => ({ schoolEnd: 16 * 60 + 15 }), scheduleBreakToday: () => null, getActiveTasks: () => [], gwGetSubjects: () => ({}),
    mastIsParked: () => false, esc: s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"), cap: s => s[0].toUpperCase() + s.slice(1),
    mstSessions: kid => Object.entries(md[kid + "_sessions"] || {}).map(([sid, r]) => Object.assign({ sid, kind: "deck", who: "solo" }, r)),
    db: { ref }, _dryRun: () => false, momHere: () => true, HA_LS: { setItem: () => {} }, renderAll: () => {}, _kioskD: () => false,
    mpGoto: v => gone.push(v), _writes: writes, _gone: gone };
  vm.createContext(ctx); vm.runInContext(CODE + "\n" + ONE, ctx);
  return ctx;
}
// kida: Mix 60 cards in 97 s (⚡ too fast) + a 214 s redo sitting + Words; kidb: Words 8 cards in 200 s.
const busy = () => ({ kida_sessions: SESS, kidb_sessions: { words: SESS.words }, kida: [], kidb: [],
  studyLog: { kida: { mix: { [KEY]: { total: 120, secs: 311, sits: [{ secs: 97, total: 60 }, { secs: 214, total: 60 }] } },
                      words: { [KEY]: { total: 10, secs: 60, sits: [{ secs: 60, total: 10 }] } } },
              kidb: { words: { [KEY]: { total: 8, secs: 200, sits: [{ secs: 200, total: 8 }] } } } } });
const judgedAll = () => { const m = busy(); const J = { by: "mom", at: 1, verdict: "ok" };
  [m.studyLog.kida.mix[KEY], m.studyLog.kida.words[KEY], m.studyLog.kidb.words[KEY]].forEach(e => e.sits.forEach(s => s.judged = J));
  m.studyLog.kida.mix[KEY].sits[0].secs = 300;   // no ⚡ flag either
  return m; };

console.log("── (1) the one row ──");
{ const c = world(busy()); const al = c.mstAlertsAll(), rows = c.srRows(); const H = c.studyNowOneHTML(al, rows);
  const want = al.filter(a => a.kind !== "redone").length + rows.filter(r => !r.back && !r.judged).length;
  ok("fixture: a ⚡ flag and four sittings to judge", al.some(a => a.kind === "fast") && rows.length === 4, [al.map(a => a.kind), rows.length]);
  ok("ONE row: 📚 Study needs you · N (flags + sittings to judge)", (H.match(/class="study-nowone"/g) || []).length === 1 && H.includes("📚 Study needs you · " + want + "<"), H);
  ok("…a red light", /class="study-light"/.test(H) && /background:#dc2626/.test(H));
  ok("…each kid's items in one short line", H.includes("Kida ⚡ Mix, 🕒 3 to judge · Kidb 🕒 1 to judge"), H);
  ok("…no per-row buttons (those live on HQ)", !/srOk\(|srBack\(|mstSendBack\(|mstAlertOpen\(/.test(H), H);
  ok("…Open › and the whole row run studyNowOpen()", /class="study-nowone" onclick="studyNowOpen\(\)"/.test(H) && /event\.stopPropagation\(\);studyNowOpen\(\)"[^>]*>Open ›</.test(H), H);
  const G = world(judgedAll()); const GH = G.studyNowOneHTML(G.mstAlertsAll(), G.srRows());
  ok("all judged → quiet gray '📚 Study today · all looked at', no red light", /📚 Study today · all looked at/.test(GH) && !/study-light|#dc2626|needs you/.test(GH) && /studyNowOpen\(\)/.test(GH), GH);
  const E = world({}); ok("no flag and no sitting → nothing", E.studyNowOneHTML(E.mstAlertsAll(), E.srRows()) === "" && E.studyNowOneHTML([], []) === "");
  ok("a ✅ redone flag alone reads as all looked at", /all looked at/.test(c.studyNowOneHTML([{ kid: "kida", kind: "redone", text: "🧠 Mix: redone" }], [])));
  ok("names are escaped", c.studyNowOneHTML([{ kid: "kida", kind: "fast", text: "🧠 X<i>: 60 cards" }], []).includes("⚡ X&lt;i>"));
}

console.log("── (2) Mom's 🔴 Now: same nowN as main ──");
let base = ""; try { base = cp.execSync("git show origin/main:index.html", { cwd: __dirname, encoding: "utf8", maxBuffer: 1 << 28 }); } catch (e) {}
// (2)'s before/after needs the main this row REPLACED. Once PR #346 merged (2026-11-11, ed161d5b "📚 One study row in 🔴 Now
// (red light), Open › → Home Base ▸ HQ … The 🚩 Study sessions rows and the 🕒 Study sittings today rows in Mom's 🔴 Now become
// ONE row"), origin/main already draws the one row, so "main drew the two lists" could never hold again. The "before" is pinned
// to e642febf, the main that commit was built on. (4)'s byte-for-byte checks still compare to today's origin/main.
let pre = ""; try { pre = cp.execSync("git show e642febf:index.html", { cwd: __dirname, encoding: "utf8", maxBuffer: 1 << 28 }); } catch (e) {}
const nowLines = s => { const md = sliceFn("renderMomsDay", s), i = md.indexOf("try{ const _ap=_momApprovalsHTML();"), j = md.indexOf("try{ const _mm=mmAlertsNowHTML();"); return md.slice(md.indexOf("\n", i) + 1, j); };
const runNow = (lines, md) => { const c = world(md); c.mmAlertsNowHTML = () => ({ n: 2, html: "<MM/>" }); return vm.runInContext("(function(){ let nowN=0, h=''; " + lines + " try{ const _mm=mmAlertsNowHTML(); nowN+=_mm.n; h+=_mm.html; }catch(e){} return {nowN:nowN,h:h}; })()", c); };
{ const L = nowLines(src);
  ok("🔴 Now's study lines draw studyNowOneHTML", /studyNowOneHTML\(_stA\|\|\[\],_stR\|\|\[\]\)/.test(L) && /nowN\+=_sa\.n/.test(L) && /nowN\+=_sr\.n/.test(L), L);
  if (pre) { const LM = nowLines(pre);
    [["busy", busy], ["all judged", judgedAll], ["no study data", () => ({})]].forEach(([nm, f]) => {
      const a = runNow(L, f()), b = runNow(LM, f());
      ok(nm + ": nowN is main's (" + b.nowN + ")", a.nowN === b.nowN, [a.nowN, b.nowN]);
    });
    const a = runNow(L, busy()), b = runNow(LM, busy());
    ok("busy: main drew the two lists, this draws one row instead", /Study sittings today/.test(b.h) && !/Study sittings today|Study sessions — needs a look/.test(a.h) && (a.h.match(/class="study-nowone"/g) || []).length === 1, a.h.slice(0, 300));
    ok("⏱ Timed cards / 🩺 Check-ups still drawn as before", a.h.endsWith("<MM/>") && b.h.endsWith("<MM/>"));
    ok("no study data: nothing drawn, as on main", runNow(L, {}).h === "<MM/>" && runNow(LM, {}).h === "<MM/>");
  } else console.log("  (skip — no e642febf (the pre-#346 main) to compare)");
}

console.log("── (3) Open › → Home Base ▸ HQ, the full list there ──");
{ const c = world(busy()); c.studyNowOpen(); ok("Open › → mpGoto('hq')", JSON.stringify(c._gone) === '["hq"]', c._gone);
  const S = c.studySitsHQHTML(), R = c.srNowHTML();
  ok("HQ box holds srNowHTML's full list, unchanged", S.includes(R.html) && /class="study-sits-hq"/.test(S) && (S.match(/srOk\(/g) || []).length === 4);
  ok("no sittings today → no HQ box", world({}).studySitsHQHTML() === "");
  const hq = sliceFn("renderMomHQ");
  ok("Mom HQ: 🕒 list right under the 🚩 Study sessions box", /try\{ h\+=mstAlertsHQHTML\(\); \}catch\(e\)\{\}[^\n]*\n  try\{ if\(typeof studySitsHQHTML==="function"\) h\+=studySitsHQHTML\(\); \}catch\(e\)\{\}/.test(hq));
  ok("…for every family (no family gate on it)", !/familyId|famId|FAMILY_ID/.test(ONE));
}

console.log("── (4) not changed; nothing written ──");
{ const c = world(busy()); c.studyNowOneHTML(c.mstAlertsAll(), c.srRows()); c.studySitsHQHTML(); c.studyNowOpen();
  ok("no Firebase write from any of it", c._writes.length === 0, c._writes);
  ok("no db / storage in the block", !/db\.ref|HA_LS|\.set\(|\.update\(/.test(ONE));
  if (base) {
    ok("MSTALERT + SREVIEW (what's flagged, what's counted, the HQ 🚩 box) are byte-for-byte main's", cut("// MSTALERT_START", "// SREVIEW_END", base).replace(/[^\n]*MIXMISSING: cards waiting[^\n]*\n/g, "").replace(/,mixmissing:"⚠️"\};   \/\/ ⚠️ MIXMISSING/, "};") === CODE.replace(/[^\n]*MIXMISSING: cards waiting[^\n]*\n/g, "").replace(/,mixmissing:"⚠️"\};   \/\/ ⚠️ MIXMISSING/, "};"));   // ⚠️ MIXMISSING (2026-11-21) adds a ⚠️ row kind on purpose
    const unMR = x => String(x).replace(/\n[^\n]*\/\/ (?:💊 MEDREMIND|👕 SNGEAR)[^\n]*/g, "").replace(/\n[^\n]*\/\/ 🌅 EARNCHECK[^\n]*/g, "").replace(/\n[^\n]*\/\/ 🎄 HOLIDAYSAVE[^\n]*/g, "").replace(/\n[^\n]*\/\/ DADOFF[^\n]*/g, "")/* DADOFF (2026-12-28): two tagged lines (Dad says someone else has to do a job); test_dad_not_today.js covers them *//* 🌅 EARNCHECK (2026-12-26): tagged lines, the same way; test_earned_checks.js covers them */;   // 💊 MEDREMIND (2026-12-07): one tagged line in hbAlertItems and one in 🔴 Now (a dose due), normalized away on both sides; test_med_remind.js covers it · 👕 SNGEAR (2026-12-26): one more, test_season_gear.js covers it
    ok("the Home Base badge list (hbAlertItems) is byte-for-byte main's", unMR(sliceFn("hbAlertItems", base)) === unMR(sliceFn("hbAlertItems")));
    ok("⏱ MINMINUTES Now rows (mmAlertsNowHTML) are main's", sliceFn("mmAlertsNowHTML", base) === sliceFn("mmAlertsNowHTML"));
    const brk = x => String(x).replace(/\n[^\n]*\/\/ 🏖 BRKTODAY[^\n]*/g, "").replace(/\n[^\n]*\/\/ 📅 BWNOWEEK[^\n]*/g, "");   // 📅 BWNOWEEK (2026-11-24): the sweep's and the day start's one tagged line each — normalized away the same way (test_break_week_1.js covers them)   // 🏖 BRKTODAY (2026-11-24): mlRemaining's one tagged break-day line — normalized away on both sides (test_break_today.js covers it)
    // 🙋 HLPBUSY (2026-12-02): a kid with a helper is out of Mom's lineup — MOMLOOP's tagged lines and its two lay blocks put back to
    // the code before, on both sides (a no-op on a MOMLOOP without them); test_helper_kid_busy.js covers the change itself.
    const unbusy = x => String(x)
      .replace(/\n    \/\/ 🙋 HLPBUSY \(her words 2026-12-02\)[\s\S]*?_fr\.concat\(_bz\)[^\n]*/g, "")
      .replace(/\n    \/\/ 🙋 HLPBUSY: the later of `until`[\s\S]*?return Math\.max\(w\.until,p\);\n    \};/g, "")
      .split("&&!_kwh(hd.kid)){   // 🙋 HLPBUSY: a started session waits while he is with her (read-time; nothing written)").join("){")
      .split("(_hw&&_hw.kid===cursorKid)?(\"borrowed — \"+cap(cursorKid)+\" is \"+kidWithHelperLbl(_hw.w)):").join("")
      .split("const o={kid:k,").join("return {kid:k,")
      .split("(w?\"helper\" : (mlOff(k)?\"off\" : (!mlReady(k)?\"routine\" : (mlPaused(k)?\"paused\" : ((now&&now.kid===k)?\"withMom\":\"waiting\")))))").join("(mlOff(k)?\"off\" : (!mlReady(k)?\"routine\" : (mlPaused(k)?\"paused\" : ((now&&now.kid===k)?\"withMom\":\"waiting\"))))")
      .replace(/\n    if\(w\) o\.helper=[^\n]*\n    return o;/g, "")
      .split(",helper:[\"#fef3c7\",\"#92400e\",\"with a helper\"]};   // 🙋 HLPBUSY").join("};")
      .split("(x.helper?esc(x.helper):c[2])").join("c[2]")
      .split("&&!(typeof kidWithHelper===\"function\"&&kidWithHelper(kid)); }catch(e){ return false; }   // 🙋 HLPBUSY").join("; }catch(e){ return false; }")
      .replace(/\n[^\n]*\/\/ 🙋 HLPBUSY[^\n]*/g, "");
    // 2026-12-28: a mom who works, an afternoon sitter, an afternoon co-op, stars or check marks change the schedule blocks on purpose; their own fixtures take
    // them back out, newest first, on both sides (a tree without one is returned as it is).
    const peel = s => ["star_use", "coop_home", "coop_more", "coop_late", "sitter_late", "mom_away"].reduce((x, n) => { let m = null; try { m = require("./test_fixtures/" + n + "_out.js"); } catch (e) {} return m ? m.out(x) : x; }, s), _B = peel(base), _C = peel(src);
    ["REPROJ", "MOMLOOP", "DAYSTART", "SCHOOLEND"].forEach(k => ok("schedule block " + k + " is byte-for-byte main's", unbusy(brk(cut("// " + k + "_START", "// " + k + "_END", _B))) === unbusy(brk(cut("// " + k + "_START", "// " + k + "_END", _C)))));
    const nfmorn = x => String(x).replace(/!\(\(typeof nlMorn==="function"\)\?nlMorn:morningComplete\)\(k,today\);( \}catch\(e\)\{ return false; \} \}\):\[\];)   \/\/ NFMORN:[^\n]*/g, "!morningComplete(k,today);$1");   // 🌅 NFMORN (2026-11-30, new-family slice 6a): 🔴 Now's morning line asks nlMorn — put back to the old call; test_newfam_morning_alarm.js covers it
    const unact = x => unMR(x).replace(/\n[^\n]*\/\/ 📖 LESSONS[^\n]*/g, "")/* 📖 LESSONS (2026-12-28): one tagged line, the same way; test_lessons.js covers it */.replace(/\n[^\n]*\/\/ 🪜 READSTEP[^\n]*/g, "")/* 🪜 READSTEP (2026-12-27): one tagged line, the same way; test_read_steps.js covers it */.replace(/\n[^\n]*\/\/ 🍽 KITNOPE: [^\n]*/g, "")/* 🍽 KITNOPE (2026-12-28): one tagged line, the same way; test_kitnope.js covers it */.replace(/\n[^\n]*\/\/ 💬 QUICKFB[^\n]*/g, "")/* 💬 QUICKFB (2026-12-28): one tagged line, the same way; test_quick_feedback.js covers it */.replace(/\n[^\n]*\/\/ 🤝 FAMUSE[^\n]*/g, "")/* 🤝 FAMUSE (2026-12-28): one 🔴 Now line, tagged, the same way; test_family_limit_alert.js covers it */.replace(/\n[^\n]*\/\/ 🥧 PARTYDISH[^\n]*/g, "")/* 🥧 PARTYDISH (2026-12-26): tagged lines, the same way; test_party_dish.js covers them */.replace(/\n[^\n]*\/\/ 🌱 FRESHSTART: [^\n]*/g, "")/* 🌱 FRESHSTART (2026-12-26): one tagged line, the same way; test_fresh_start.js covers it */.replace(/\n[^\n]*\/\/ ACTTIME: [^\n]*/g, "").replace(/\n[^\n]*\/\/ 🎄 HOLTODAY: [^\n]*/g, "").replace(/\n[^\n]*\/\/ 🎯 STAYONTRACK[^\n]*/g, "").replace(/\n[^\n]*\/\/ 🗓 TIMEOFFCOST[^\n]*/g, "").replace(/\n[^\n]*\/\/ 🚪 EVGO[^\n]*/g, "").replace(/\n[^\n]*\/\/ 🧮 PACKAUTO[^\n]*/g, "");   // 🧮 PACKAUTO (2026-12-18): one 📅 Heads-up line, tagged, the same way; test_pack_auto.js covers it   // 🗓 TIMEOFFCOST (2026-12-15): one 📅 Heads-up line, tagged, the same way; test_time_off_cost.js covers it   // 🎯 STAYONTRACK (2026-12-15): one 📅 Heads-up line, tagged, normalized away on both sides; test_stay_on_track.js covers it   // 🎄 HOLTODAY (2026-12-04): Mom's Day's 🎄 No school today row — one tagged line, normalized away on both sides; test_holiday_today.js covers it
    // 🎯 ACTTIME (2026-12-04): Mom's Day's 🙋 I need 20 minutes — one tagged line, normalized away on both sides; test_activity_time.js covers it
    const mdB = unact(nfmorn(sliceFn("renderMomsDay", require("./test_fixtures/cookbook_out.js").out(base)))), mdN = unact(nfmorn(sliceFn("renderMomsDay", require("./test_fixtures/cookbook_out.js").out(src))));   // COOKBOOK: Use soon is drawn in the kitchen's look
    const unhhw = x => String(x).replace(/if\(\(typeof areaOn!=="function"\)\|\|areaOn\("chores"\)\) /g, "").replace(/   \/\/ 🏡 HHWORDS[^\n]*/g, "").replace(/(LEVELREADY: a person's meter says move up) · 🏡 HHWORDS[^\n]*/, "$1");   // 🏡 HHWORDS (2026-11-30, row 2): two 🔴 Now lines follow the Chores & Stars switch — gate + tag normalized away on both sides
    ok("renderMomsDay changed only in the study lines", unhhw(mdN.replace(nowLines(src), "")) === unhhw(mdB.replace(nowLines(base), "")));
  } else console.log("  (skip — no origin/main to compare)");
}

console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
