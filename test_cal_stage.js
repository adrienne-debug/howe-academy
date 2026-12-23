// 📅 NB_CALSTAGE — the This Month pages and the daily day / month / season strip follow the child's Calendar Path stage, and a
// Pre-K / K look child at the months stage gets a Months of the Year page. Andrew 2026-12-18 ("Everything that he's learning in
// his notebook should be tied to a unit, and the unit should be on … everything should be intertwined"; "With those fixes, could
// you get all of them started and fixed, please?"). Made-up kids only. Run: node test_cal_stage.js
//   1. the blocks: notebooks.js NB_CALSTAGE and index.html NB_CALSTAGE_WIRE, once each, dated, nothing written
//   2. the wire: on the path → {stage,label}; not joined / no path → null
//   3. This Month: two questions from the stage about this month, never an answer; take the box out = the page as before
//   4. the daily strip: asks what the path has reached, shows the rest
//   5. the Months of the Year page for a Pre-K / K look at stage 3 and up
//   6. a kid not on the path: no trace anywhere
//   7. the fixture takes the wire out of index.html
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
// 🌱 LIBUNITRULE (2026-12-23, test_lib_unit_rule.js): the 1st–2nd pages that wait for a unit are taken out of notebooks.js first
const NBSRC = require("./test_fixtures/lib_unit_rule_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const once = (s, a) => s.split(a).length === 2;
const sliceIn = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b) + b.length);
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

console.log("\n1. The blocks");
const NBB = sliceIn(NBSRC, "  // NB_CALSTAGE_START", "  // NB_CALSTAGE_END"), WIRE = sliceIn(HTML, "// NB_CALSTAGE_WIRE_START", "// NB_CALSTAGE_WIRE_END");
ok(once(NBSRC, "// NB_CALSTAGE_START") && once(NBSRC, "// NB_CALSTAGE_END") && NBSRC.indexOf("// NB_CALPATH_END\n  // NB_CALSTAGE_START") > 0 && /2026-12-18/.test(NBB), "notebooks.js: one NB_CALSTAGE block, right after NB_CALPATH, dated");
ok(once(HTML, "// NB_CALSTAGE_WIRE_START") && once(HTML, "// NB_CALSTAGE_WIRE_END") && /2026-12-18/.test(WIRE) && /NOTES_notebook_hub_blocks\.md § NB_CALSTAGE/.test(WIRE), "index.html: one NB_CALSTAGE_WIRE block, dated, with the notes pointer");
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
ok(!FB.test(WIRE) && !FB.test(NBB) && HTML.indexOf("\u{1F500}") < 0, "neither block writes anything; no 🔀");
ok(once(HTML, 'calendarPath:((typeof nbCalStageCtx==="function")?nbCalStageCtx(kid):null)'), "the notebook context carries calendarPath, once");

console.log("\n2. The wire");
{ const mk = (us) => new Function("unitStudies", WIRE + "\nreturn nbCalStageCtx;")(us);
  const stages = [1, 2, 3, 4, 5, 6, 7].map(n => ({ n, label: "L" + n }));
  const us = { u1: { id: "frogs", enrolled: { kida: true }, kidStage: { kida: { stage: 4 } } }, u2: { id: "calendar_path", starter: "calendar_path", stages, enrolled: { kida: true, kidb: true }, kidStage: { kida: { stage: 3 }, kidc: { stage: 5 } } } };
  const f = mk(us);
  ok(JSON.stringify(f("kida")) === '{"stage":3,"label":"L3"}', "joined at stage 3 → {stage:3,label}", f("kida"));
  ok(JSON.stringify(f("kidb")) === '{"stage":1,"label":"L1"}', "joined with no stage saved → stage 1");
  ok(f("kidc") === null && f("kidz") === null && mk({})("kida") === null && mk(null)("kida") === null, "not joined (even with a stage left behind), no path, no units → null");
}

console.log("\n3. This Month");
const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
const NB = load(NBSRC);
const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const ctx = (kid, stage, extra) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: [], extraPages: {} },
  stage ? { calendarPath: { stage, label: "" } } : {}, extra || {});
const page = (h, label) => { const i = h.indexOf('<div class="page-label">' + label); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10); return h.slice(i, j < 0 ? h.length : j); };
const LIB = { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" };
const gen = (kid, stage) => NB.generate(kid === "zed" ? "zed" : kid, ctx(kid, stage, kid === "zed" ? LIB : null));
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&");
const LABELS = ["Days of the week", "The four seasons", "Months of the year", "What comes before", "Months & seasons", "Days in a month & month numbers", "Short names"];
const base = { julian: gen("julian", 0), lucy: gen("lucy", 0), zed: gen("zed", 0) };
// the answers each stage's two December questions have — none may be printed in the box
const ANS = { 1: ["Thursday", "Friday"], 2: ["Winter", "Spring"], 3: ["January", "12"], 4: ["November", "Monday"], 5: ["Winter", "January", "February"], 6: ["12", "31"], 7: ["Dec", "Thursday"] };
for (const kid of ["julian", "lucy", "zed"]) {
  let good = true, why = "";
  for (let st = 1; st <= 7; st++) {
    const g = gen(kid, st), tm = page(g.student, "This Month — Week"), i = tm.indexOf("My Calendar Path — stage " + st);
    const box = i < 0 ? "" : text(tm.slice(i, tm.indexOf(kid === "julian" ? "\n  </div>\n" : "</div>\n", i + (kid === "lucy" ? 200 : 0)) < 0 ? i + 900 : i + 700)).split("Howe Academy")[0].split("Andrew · This Month")[0];
    const qs = (box.match(/[A-Z][^?.❓]*[?.](?: \(January is 1\))?/g) || []);
    if (i < 0 || box.indexOf(LABELS[st - 1]) < 0) { good = false; why = "no box at stage " + st; break; }
    if (g.student.split("My Calendar Path — stage").length !== (kid === "julian" && st >= 3 ? 3 : 2)) { good = false; why = "box count at stage " + st; break; }
    const body = box.slice(box.indexOf(kid === "julian" ? "ask me, I say the answer" : "write the answer"));
    if (!/ask me, I say the answer|write the answer/.test(box) || (body.match(/\?|season\./g) || []).length < 2) { good = false; why = "two questions at stage " + st + ": " + box; break; }
    const stripped = body.replace(/Which month number is December\? \(January is 1\)/, "").replace(/December/g, "").replace(/Which day is \w+ short for/, "");
    if (ANS[st].some(a => new RegExp("\\b" + a + "\\b").test(stripped))) { good = false; why = "an answer printed at stage " + st + ": " + body; break; }
  }
  ok(good, (kid === "zed" ? "the library's" : kid === "julian" ? "the Pre-K look's" : "Lucy's") + " This Month: stages 1–7 each print their own two questions, the question only", why);
}
{ const j = gen("julian", 1), l = gen("lucy", 3), z = gen("zed", 6);
  ok(page(j.student, "This Month — Week").replace(/  <div style="flex-shrink:0;border:2px dashed var\(--ju-light\)[\s\S]*?\n  <\/div>\n/, "") === page(base.julian.student, "This Month — Week"), "Pre-K look: take the box out and the page is the page as before");
  ok(page(l.student, "This Month — Week").replace(/\n  <div class="card card-purple" style="flex-shrink:0;">\n    <div class="slabel">📅 My Calendar Path[\s\S]*?\n  <\/div>/, "") === page(base.lucy.student, "This Month — Week"), "Lucy's: take the box out and the page is the page as before");
  const zp = page(z.student, "This Month — Week"), zb = page(base.zed.student, "This Month — Week");
  ok(zp.length > zb.length && zp.indexOf("Which month number is December? (January is 1)") > 0 && zp.indexOf("How many days are in the month after December?") > 0 && zb.indexOf("Calendar Path") < 0, "the library's: stage 6 asks the month number and the next month's days");
  const s2 = page(gen("lucy", 2).student, "This Month — Week"), s5 = page(gen("lucy", 5).student, "This Month — Week"), s3 = page(l.student, "This Month — Week");
  ok(s2.indexOf("Winter · this week") < 0 && s5.indexOf("Winter · this week") < 0 && s3.indexOf("Winter · this week") > 0 && page(base.lucy.student, "This Month — Week").indexOf("Winter · this week") > 0, "Lucy's page stops naming the season at the two stages that ask for it (2 and 5), and only then");
  ok(page(gen("julian", 7).student, "This Month — Week").indexOf("Which day is Thu short for?") > 0 && page(NB.generate("julian", Object.assign(ctx("julian", 7), { weekDates: "May 10–14, 2027", weekData: { dates: { monday: "May 10", tuesday: "May 11" }, tasks: [] } })).student, "This Month — Week").indexOf("What is the short name for June?") > 0, "short names: May (already short) asks about June instead");
  ok(page(NB.generate("julian", Object.assign(ctx("julian", 3), { calendarPath: { stage: 3, label: "<b>Months</b>" } })).student, "This Month — Week").indexOf("<b>Months</b>") < 0, "a stage label never prints as markup");
}

console.log("\n4. The daily strip");
{ const dj = (st) => page(gen("julian", st).student, "Daily Page — Tuesday"), dl = (st) => page(gen("lucy", st).student, "Daily Page — Tuesday");
  const OLDJ = "Yesterday <b>Monday</b> · Today <b>Tuesday</b> · Tomorrow <b>Wednesday</b></div>";
  ok(dj(0).indexOf(OLDJ) > 0 && dj(0).indexOf("❄️ Winter") > 0, "Pre-K look, not on the path: yesterday, today, tomorrow and the season printed, as before");
  ok(dj(1).indexOf("Yesterday <b>Monday</b> · Today <b>Tuesday</b> · Tomorrow <b>❓</b>") > 0 && dj(1).indexOf("(say it)") > 0 && dj(1).indexOf("❄️ Winter") > 0, "stage 1 (days): tomorrow is his to say; yesterday and the season still shown");
  ok(dj(2).indexOf("❄️ which season?") > 0 && dj(2).indexOf("❄️ Winter") < 0 && dj(3).indexOf("Yesterday <b>Monday</b>") > 0, "stage 2 (seasons) on: the season is asked, not named");
  ok(dj(4).indexOf("Yesterday <b>❓</b> · Today <b>Tuesday</b> · Tomorrow <b>❓</b>") > 0 && dj(7).indexOf("Yesterday <b>❓</b>") > 0, "stage 4 (what comes before) on: yesterday is asked too");
  const OLDL = 'Week <span class="bl"></span> of the month · Tomorrow is';
  ok(dl(0).indexOf(OLDL) > 0 && dl(0).indexOf("❄️ Winter") > 0 && dl(1).indexOf(OLDL) > 0 && dl(1).indexOf("❄️ Winter") > 0, "Lucy's, not on the path or at stage 1: as before (tomorrow was already hers to write)");
  ok(dl(2).indexOf("❄️ Winter") < 0 && /❄️ <span style="display:inline-block;width:64px;border-bottom/.test(dl(2)) && dl(3).indexOf(OLDL) > 0, "stage 2 on: she writes the season on a line");
  ok(dl(4).indexOf('Yesterday was <span class="bl" style="width:80px;"></span> · Tomorrow is') > 0 && dl(4).indexOf(OLDL) < 0, "stage 4 on: she writes yesterday's day");
}

console.log("\n5. Months of the Year for a Pre-K / K look");
{ const m = (kid, st, extra) => page(NB.generate(kid, ctx(kid, st, extra)).student, "Months of the Year — Week");
  ok(!m("julian", 0) && !m("julian", 1) && !m("julian", 2) && !m("caleb", 0) && !m("caleb", 2), "not on the path, or before the months stage: no months page (as before)");
  const p = m("caleb", 3), q = m("julian", 5);
  ok(p && q && MONTHS.every(x => p.indexOf(">" + x + "<") > 0) && ["Winter", "Spring", "Summer", "Fall"].every(x => p.indexOf(x) > 0) && (p.match(/⭐<\/span>/g) || []).length === 1 && /⭐<\/span><div[^>]*>December</.test(p), "stage 3 and up: all twelve months by season, this month starred");
  ok(p.indexOf("My Calendar Path — stage 3 · Months of the year") > 0 && !/class="blank"|write/i.test(p), "it names the stage; nothing to write (sung and said)");
  ok(!m("julian", 5, { extraPages: { daysSeasons: { on: false } } }) && !page(NB.generate("julian", ctx("julian", 5, { extraPages: { daysSeasons: { on: false } } })).student, "Calendar — Week"), "it rides the 🍂 Days & Seasons switch: off = neither page");
  const g = NB.generate("julian", ctx("julian", 5)).student;
  ok(g.indexOf("Calendar — Week") < g.indexOf("Months of the Year — Week") && g.indexOf("Months of the Year — Week") < g.indexOf("This Month — Week"), "it sits between Days & Seasons and This Month");
}

console.log("\n6. Not on the path");
{ const none = ["julian", "caleb", "lucy", "lincoln", "ellis"].map(k => NB.generate(k, ctx(k, 0))).concat([gen("zed", 0), NB.generate("zed", ctx("zed", 0, { kidName: "T", grade: "7th grade", notebookType: "lib78" }))]);
  ok(none.every(g => (g.student + g.parent).indexOf("Calendar Path") < 0 && (g.student + g.parent).indexOf("❓</b>") < 0 && g.student.indexOf("which season?") < 0), "no kid off the path gets a box, an asked strip or a months page");
  const bad = [null, {}, { stage: 0 }, { stage: "x" }, "3", { stage: -2 }];
  ok(bad.every(v => { const g = NB.generate("lucy", Object.assign(ctx("lucy", 0), { calendarPath: v })); return g.student === base.lucy.student && g.parent === base.lucy.parent; }), "a missing or broken calendarPath = not on the path, byte for byte");
  ok(["lincoln", "ellis"].every(k => { const a = NB.generate(k, ctx(k, 5)), b = NB.generate(k, ctx(k, 0)); return a.student === b.student && a.parent === b.parent; }) && gen("julian", 5).parent === base.julian.parent, "the older kids' notebooks have no calendar pages and do not change; the parent copy is untouched");
  const st9 = page(NB.generate("lucy", Object.assign(ctx("lucy", 0), { calendarPath: { stage: 9 } })).student, "This Month — Week");
  ok(st9.indexOf("stage 7 · Short names") > 0, "a stage past the last one prints as the last one");
}

console.log("\n7. The fixture");
{ const F = require("./test_fixtures/nb_calstage_out.js"), o = F.out(HTML);
  ok(typeof F.controlChain === "string" && o.indexOf("NB_CALSTAGE") < 0 && o.indexOf("nbCalStageCtx") < 0 && o.indexOf("calendarPath:") < 0 && F.out(o) === o, "nb_calstage_out.js takes every trace out of index.html; a tree without it is returned as it is");
  ok(o.length === HTML.length - WIRE.length - 1 - ' calendarPath:((typeof nbCalStageCtx==="function")?nbCalStageCtx(kid):null),'.length, "…and nothing else");
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
