/*
 * 📓 NBADD — ＋ Add subject ▸ Notebook (her pick 2026-11-29: a Notebook choice beside A subject · 🃏 Card practice that sets the
 * card up correctly, so nobody has to know the right name). Runs the REAL code on stubs: test_addflow.js's harness (CURRWORDS,
 * famWhoPicks, the Builder, ceOpenAdd / ceRenderAddSheet / ceAddSave, ADDFLOW) + the DRILLADD block + the NBADD block + NBTABLET's
 * nbtMode / nbtSetMode / nbtBuilt / nbtCardRows + gwTaskTitle. The baseline is THIS tree minus the feature (stripNbAdd), never a
 * pinned commit.
 *   0. the block and its two hooks; stripped = no trace; the block writes nothing itself
 *   1. the three chips draw and swap; nothing typed on the other forms is lost; a fresh ＋ Add subject opens on step 1
 *   2. days pre-filled: this kid's subjects → any kid's → Mon–Fri
 *   3. Save = exactly the write the normal daily save makes for that name + this sheet's fields; the week door, as any new daily
 *   4. the laid card: nbtCardRows (Open notebook / "isn't on the tablet yet" / nothing when Printed); every other recogniser
 *   5. one the kid already has can't be added again; both → Save off
 *   6. the Printed / On the tablet switch: written only when changed, only at Save, by nbtSetMode
 *   7. ?dryrun=1 inert; Mom only
 *   8. with 📓 never touched, Add subject (book, daily, class), Card practice and Show all options write byte-identically to the
 *      tree minus the feature
 *   run: node test_add_notebook.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const AF = require("./test_addflow.js");   // its world(): the Add sheet, ceAddSave and ADDFLOW from a given source
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const J = JSON.stringify, clone = x => JSON.parse(J(x));
const block = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error("no block " + a); return s.slice(i, j + b.length); };
const fnIn = (s, name) => {
  const sig = "function " + name + "("; const i = s.indexOf(sig); if (i < 0) throw new Error("no function " + name);
  let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (d === 0) return s.slice(i, k + 1); } }
  throw new Error("unbalanced " + name);
};

// ── the feature taken out: the block and the two hook tails on DRILLADD's afSheetHTML lines ─────────────────────────────
const HOOK1 = ' if(typeof nbaOn==="function"&&nbaOn()) return nbaSheetHTML(kid,col);', NOTE1 = " · NBADD: so does 📓 Notebook";
const HOOK2 = ' if(typeof nbaRow==="function") h=nbaRow(h,false);', NOTE2 = " · NBADD: · 📓 Notebook";
function stripNbAdd(s) {
  const a = s.indexOf("// NBADD_START"), b = s.indexOf("// NBADD_END");
  if (a >= 0 && b > a) s = s.slice(0, a) + s.slice(b + "// NBADD_END\n".length);
  return s.replace(HOOK1, "").replace(NOTE1, "").replace(HOOK2, "").replace(NOTE2, "");
}
module.exports = { stripNbAdd };
if (require.main !== module) return;
const BASE = stripNbAdd(SRC);

// ── the world ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const DAYS5 = { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri" };
function W(src, o) {
  o = o || {};
  const w = AF.world(src, { currData: clone(o.currData || { subjects: { kid_a: {} }, lessons: {}, weekDays: {}, skiplog: {}, rebaseline: {} }) });
  const c = w.ctx, ls = [];
  Object.assign(c, {
    momHere: () => o.mom !== false, momHereCards: () => o.mom !== false && !o.kidView, _dryRun: () => !!o.dry, tab: "curriculum", WK: "wk48",
    notebookSettings: clone(o.nb || {}), HA_LS: { setItem: (k, v) => ls.push([k, v]), getItem() { return null; } }, renderNotebook: () => {},
    GW_DEVICE_EMOJI: { paper: "📄", book: "📖" }, gwGetSubjects: k => (c.currData.subjects || {})[k] || {},
    // Card practice (DRILLADD) on stubs — the same stubs on both sides of every compare
    DR_KINDS: ["drill", "match"], DR_DAY_SHORT: DAYS5, DR_DAY_LONG: DAYS5, DR_KIND_ABOUT: {}, RETR_SLOT_TITLE: { drill: "Daily Drill", match: "Match & Play" },
    RETR_NOLADDER_KINDS: { drill: true, match: true }, retrHasLadder: () => false, drRows: () => [], retrWeek: () => ({}), retrWeek2: () => ({}), retrWeek3: () => ({}),
    masteryData: { kid_a: [{ id: "c1", status: "active" }] }, mastIsNeverDrill: () => false, drAnd: a => a.join(" and "), retrLivePending: () => false,
    drDaysMap: (a, b, d, kind, on, x) => d ? { ok: true, week: Object.assign({}, a, { [d]: kind }), week2: b || {}, week3: x || {}, changed: true } : { ok: true, week: Object.assign({ mon: "off", tue: "off", wed: "off", thu: "off", fri: "off" }, a), week2: b || {}, week3: x || {}, changed: false },
    drDaysWrite: (kid, a, b, x) => { c.db.ref("mastery/retrievalPlan/" + kid).update({ week: a, week2: b, week3: x }); return true; },
  });
  const nb = src.indexOf("// NBADD_START") >= 0;
  vm.runInContext([block(src, "// DRILLADD_START", "// DRILLADD_END"), nb ? block(src, "// NBADD_START", "// NBADD_END") : "",
    ...["_drMom", "nbtMode", "nbtSetMode", "nbtBuilt", "nbtCardRows", "gwTaskTitle"].map(n => fnIn(src, n))].join("\n"), c);
  if (o.dry) {   // the app's own ?dryrun=1 patch on db, sliced from the boot code
    const a = SRC.indexOf("const _origRef=db.ref.bind(db);"), e = "db.ref=(p)=>_patch(_origRef(p));", b = SRC.indexOf(e, a);
    vm.runInContext("(function(){" + SRC.slice(a, b + e.length) + "})()", c);
  }
  w.ls = ls; w.nb = nb;
  return w;
}
const subjW = w => w.writes.filter(x => /^curriculum\/subjects\//.test(x[1]));
const modeW = w => w.writes.filter(x => /^notebookSettings\//.test(x[1]));
const rowOf = h => { const i = h.indexOf('<div class="ce-chips da-choice"'); return i < 0 ? "" : h.slice(i, h.indexOf("</div></div>", i) + 12); };
const chipsIn = h => { const out = []; rowOf(h).replace(/<div class="ce-chip([^"]*)" onclick="([^"]*)">([^<]*)<\/div>/g, (m, cl, on, t) => out.push((/ sel/.test(cl) ? "*" : "") + t + "=" + on)); return out; };
const daysLit = h => { const out = []; h.replace(/class="ce-chip nba-day( sel)?" onclick="nbaSet\('day','(\w+)'\)"/g, (m, s, d) => { if (s) out.push(d); }); return out.join(" "); };
const NB_REAL = { allowedDays: ["Mon", "Tue", "Wed", "Thu", "Fri"], days: "Mon Tue Wed Thu Fri", device: "book", display: "Morning Notebook", minutes: 5, mom: "none", noCarry: true, priority: "normal", rules: "first", total: 0, tracking: "daily" };   // test_fixture_curriculum_2026-07-20.json's morning_nb
const CL_REAL = Object.assign({}, NB_REAL, { display: "Closing Notebook", rules: "last" });
const MATH = { display: "Math", tracking: "daily", days: "Mon Wed", allowedDays: [], rules: "" };

console.log("── 0. the block and its hooks ──");
const NBA = block(SRC, "// NBADD_START", "// NBADD_END");
{
  ok("NBADD_START / NBADD_END once each, right after ADDFLOW_END, before the upload code", SRC.split("// NBADD_START").length === 2 && SRC.split("// NBADD_END").length === 2
    && SRC.indexOf("// ADDFLOW_END\n// NBADD_START") > 0 && SRC.indexOf("// NBADD_END") < SRC.indexOf("// ── CURRICULUM UPLOAD"));
  ok("the block cites her pick, the date, her words and what was NOT chosen", /2026-11-29/.test(NBA) && /link up the notebook to the notebook/.test(NBA) && /NOT chosen/.test(NBA));
  const af = fnIn(SRC, "afSheetHTML");
  ok("hook 1 rides DRILLADD's hand-over line in afSheetHTML", af.indexOf('return daSheetHTML(kid,col);' + HOOK1 + "   // DRILLADD: 🃏 Card practice swaps the form" + NOTE1 + "\n") > 0);
  ok("hook 2 rides DRILLADD's step-1 choice row line", af.indexOf('h+=daChoiceHTML(kid,false);' + HOOK2 + "   // DRILLADD: A subject · 🃏 Card practice" + NOTE2 + "\n") > 0);
  ok("stripped: no trace of the feature", !/NBADD|nba[A-Z]|📓 Notebook</.test(BASE));
  ok("stripped: afSheetHTML is one line shorter of nothing — same line count as with the feature", fnIn(BASE, "afSheetHTML").split("\n").length === af.split("\n").length);
  const code = NBA.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
  ok("the block writes nothing itself (no db.ref / .set / .update / .remove)", !/db\.ref|\.set\(|\.update\(|\.remove\(/.test(code));
  ok("its one save is ceAddSave() and its one switch is nbtSetMode()", (code.match(/ceAddSave\(/g) || []).length === 1 && (code.match(/nbtSetMode\(/g) || []).length === 1 && /typeof nbtSetMode==="function"\) nbtSetMode\(kid,f\.mode\)/.test(code));
  ok("no family or kid names in the block or this test", !/lincoln|ellis|lucy|julian|kenzie|caleb|andrew|dewalt/i.test(NBA + fs.readFileSync(__filename, "utf8").replace(/no family or kid names[^\n]*/, "")));
  ok("no 🔀 in index.html", SRC.indexOf("\u{1F500}") < 0);
  ok("the choice row wraps on a phone (.ce-chips is flex-wrap:wrap; the chips set no width or nowrap)", /\.ce-chips\{display:flex;gap:6px;flex-wrap:wrap\}/.test(SRC) && !/nba-chip[^>]*style=/.test(NBA));
}

console.log("\n── 1. the three chips draw and swap ──");
{
  const w = W(SRC);
  w.run("ceOpenAdd('kid_a')");
  ok("step 1's row: A subject (lit) · 🃏 Card practice · 📓 Notebook", J(chipsIn(w.html())) === J(["*A subject=daChoose(false)", "🃏 Card practice=daChoose(true)", "📓 Notebook=nbaChoose()"]), chipsIn(w.html()));
  w.type("ce-add-name", "Piano"); w.ctx.ceAddForm.name = "Piano";
  w.run("nbaChoose()");
  let h = w.html();
  ok("📓 swaps the form for the notebook sheet", /ce-sheet-title">Notebook</.test(h) && !/id="ce-add-name"/.test(h) && w.run("nbaOn()"));
  ok("…its row: 📓 lit, the other two lead back", J(chipsIn(h)) === J(["A subject=nbaLeave(false)", "🃏 Card practice=nbaLeave(true)", "*📓 Notebook=nbaChoose()"]), chipsIn(h));
  ok("…one screen: which one · who (the kid, no picker) · days · how long · needs you · how they'll do it · put it on the schedule",
    /Which one\?/.test(h) && /Who<\/div><b>Kid_a<\/b>/.test(h) && !/Who does this/.test(h) && /Days of the week/.test(h) && /How long \(minutes\)/.test(h) && /Needs you\?/.test(h) && /How they’ll do it/.test(h) && />Put it on the schedule</.test(h));
  ok("…pre-filled so Save works at once: Morning Notebook, 15 min, No, Printed", /nba-which sel" onclick="nbaSet\('which','morning'\)">🌅 Morning Notebook/.test(h) && /<span>15<\/span>/.test(h)
    && /nba-mom sel" onclick="nbaSet\('mom','none'\)"/.test(h) && /nba-mode sel" onclick="nbaSet\('mode','print'\)">🖨 Printed/.test(h) && !/disabled/.test(h));
  w.run("nbaSet('which','closing');nbaSet('min',5);nbaSet('mom','maybe');nbaSet('day','Fri')");
  w.run("nbaLeave(false)");
  ok("A subject swaps back to step 1 with the name she typed", w.run("afStep") === 1 && !w.run("nbaOn()") && /id="ce-add-name" value="Piano"/.test(w.html()));
  w.run("nbaChoose()");
  h = w.html();
  ok("…and 📓 again keeps the notebook answers (Closing, 20 min, Sometimes, Fri off)", /nba-which sel" onclick="nbaSet\('which','closing'\)"/.test(h) && /<span>20<\/span>/.test(h) && /nba-mom sel" onclick="nbaSet\('mom','maybe'\)"/.test(h) && daysLit(h) === "Mon Tue Wed Thu", daysLit(h));
  w.run("nbaLeave(true)");
  ok("🃏 Card practice swaps to its own form", w.run("daOn") === true && /ce-sheet-title">Card practice</.test(w.html()) && !w.run("nbaOn()"));
  w.run("daChoose(false)");
  ok("…and A subject from there is step 1 again, name kept, nothing written", w.run("afStep") === 1 && /value="Piano"/.test(w.html()) && w.writes.length === 0);
  w.run("nbaChoose();nbaClose()");
  ok("Cancel closes the sheet, nothing written", w.log.closed === 1 && w.writes.length === 0 && w.run("afStep") === 0);
  w.run("ceOpenAdd('kid_a')");
  ok("a fresh ＋ Add subject opens on step 1, not the notebook", w.run("afStep") === 1 && !w.run("nbaOn()") && /id="ce-add-name" value=""/.test(w.html()));
  const g = W(SRC); g.run("ceOpenAdd('kid_a');nbaChoose()"); g.run("ceOpenAdd('kid_a')");
  ok("…even when the last one was left open on 📓 (the form belongs to the sheet it was made on)", !g.run("nbaOn()") && /What is it\?/.test(g.html()));
}

console.log("\n── 2. days pre-filled ──");
{
  const D = (cd, kid) => { const w = W(SRC, { currData: cd }); w.run("ceOpenAdd('" + (kid || "kid_a") + "');nbaChoose()"); return daysLit(w.html()); };
  ok("this kid's subjects' days (string days and allowedDays; a paused one doesn't count)", D({ subjects: { kid_a: { math: MATH, art: { display: "Art", days: "", allowedDays: ["Tue"] }, old: { display: "Old", days: "Sat", paused: true } }, kid_b: { x: { days: "Fri Sat" } } } }) === "Mon Tue Wed");
  ok("the kid has none → the days any kid's subjects use", D({ subjects: { kid_a: {}, kid_b: { x: { days: "Mon Tue Wed Thu" } }, kid_c: { y: { allowedDays: ["Thu", "Sat"] } } } }) === "Mon Tue Wed Thu Sat");
  ok("the family has none → Mon–Fri", D({ subjects: { kid_a: {} } }) === "Mon Tue Wed Thu Fri" && D({ subjects: {} }) === "Mon Tue Wed Thu Fri");
  const w = W(SRC); w.run("ceOpenAdd('kid_a');nbaChoose();nbaSet('day','Mon');nbaSet('day','Tue');nbaSet('day','Wed');nbaSet('day','Thu');nbaSet('day','Fri')");
  ok("no day lit → Save off, and nbaSave writes nothing", /class="ce-btn-save" onclick="nbaSave\(\)" disabled/.test(w.html()) && w.run("nbaSave()") === false && w.writes.length === 0);
}

console.log("\n── 3. Save = the normal daily save for that name + this sheet's fields ──");
const normal = (name, form, o) => {   // the tree minus the feature: Step 1 name → 🔁 daily → step 3 → Put it on the schedule, with the same answers
  const w = W(BASE, o);
  w.run("ceOpenAdd('kid_a')"); w.type("ce-add-name", name); w.ctx.ceAddForm.name = name; w.run("afSetKind('daily')"); w.run("afGo(2)");
  Object.assign(w.ctx.ceAddForm, form); w.run("afSave()");
  return w;
};
let saved = null;
{
  const cd = { subjects: { kid_a: { math: MATH } } };
  const w = W(SRC, { currData: cd });
  w.run("ceOpenAdd('kid_a');nbaChoose();nbaSet('day','Fri');nbaSet('min',-5);nbaSet('mom','required')");
  ok("nothing is written before Save", w.writes.length === 0);
  ok("Save → true", w.run("nbaSave()") === true);
  const t = normal("Morning Notebook", { days: "Mon Wed Fri", minutes: 10, mom: "required", rules: "first", device: "book", timesPerWeek: 3 }, { currData: cd });
  ok("every write, in order, is byte-identical to the normal daily save with rules first + device book (one subject set + lastEdit)", J(w.writes) === J(t.writes) && subjW(w).length === 1 && w.writes.length === 2, { nb: w.writes, normal: t.writes });
  ok("…the week door is called as for any new daily (one call, same label, same pair)", J(w.log.doors) === J(t.log.doors) && w.log.doors.length === 1 && J(w.log.doors[0][1]) === J([{ kid: "kid_a", sk: "morning_notebook" }]));
  ok("…the usual confirmation, the sheet closed, the grid repainted", J(w.log.toasts) === J(t.log.toasts) && /✓ Morning Notebook is on the schedule/.test(w.log.toasts[0]) && w.log.closed === 1 && w.run("afStep") === 0);
  saved = subjW(w)[0];
  ok("the record: Morning Notebook, daily, first, the sheet's days / minutes / Mom, at ceAddSave's own key", saved[1] === "curriculum/subjects/kid_a/morning_notebook"
    && J(saved[2]) === J({ display: "Morning Notebook", device: "book", mom: "required", minutes: 10, days: "Mon Wed Fri", allowedDays: ["Mon", "Wed", "Fri"], rules: "first", tracking: "daily", priority: "normal", timesPerWeek: 3 }), saved);
  ok("…the fields a real one has match (display, device, rules, tracking, priority); minutes / days / Mom are the sheet's",
    ["display", "device", "rules", "tracking", "priority"].every(k => J(saved[2][k]) === J(NB_REAL[k])));
  ok("the Add form she had is put back (an unsaved subject-side form is not replaced)", w.ctx.ceAddForm.name === "" && w.ctx.ceAddForm.tracking === "sequenced");
  const c = W(SRC); c.run("ceOpenAdd('kid_a');nbaChoose();nbaSet('which','closing')"); c.run("nbaSave()");
  const ct = normal("Closing Notebook", { days: "Mon Tue Wed Thu Fri", minutes: 15, mom: "none", rules: "last", device: "book", timesPerWeek: 5 });
  ok("Closing Notebook: rules last, otherwise the same normal daily save, byte for byte", J(c.writes) === J(ct.writes) && subjW(c)[0][1] === "curriculum/subjects/kid_a/closing_notebook" && subjW(c)[0][2].rules === "last" && J(c.log.doors) === J(ct.log.doors));
}

console.log("\n── 4. the laid card is the notebook card ──");
const cardFor = (w, kid, sk) => ({ id: "x_" + sk, who: kid, day: "Mon", subjectKey: sk, mom: "none", title: w.run("gwTaskTitle('" + kid + "','" + sk + "','" + w.ctx.currData.subjects[kid][sk].display + "','Mon',false,false)") });
{
  const run = (o, sk) => { const w = W(SRC, o); w.run("ceOpenAdd('kid_a');nbaChoose()" + (sk === "closing_notebook" ? ";nbaSet('which','closing')" : "") + ";nbaSave()"); const t = cardFor(w, "kid_a", sk); return { w, t, rows: w.run("nbtCardRows(" + J(t) + ")") }; };
  const tab = { kid_a: { nbMode: "tablet", tablet: { wk48: { ts: 1, pages: 4 } } } };
  let r = run({ nb: tab }, "morning_notebook");
  ok("the card's title carries the name (" + r.t.title + ")", /Morning Notebook/.test(r.t.title));
  ok("On the tablet + this week sent → 📓 Open notebook →", /📓 Open notebook →/.test(r.rows) && /nbtOpen\('kid_a',WK,\{day:'mon'\}\)/.test(r.rows), r.rows);
  r = run({ nb: { kid_a: { nbMode: "tablet" } } }, "morning_notebook");
  ok("On the tablet, not sent → Mom's view says: This week’s notebook isn’t on the tablet yet — Notebook tab → Send to tablet", /This week’s notebook isn’t on the tablet yet — Notebook tab → Send to tablet/.test(r.rows), r.rows);
  r = run({ nb: { kid_a: { nbMode: "tablet" } }, kidView: true }, "morning_notebook");
  ok("…a kid's view shows nothing", r.rows === "");
  r = run({}, "morning_notebook");
  ok("Printed → nothing", r.rows === "");
  r = run({ nb: tab }, "closing_notebook");
  ok("a Closing Notebook opens the notebook too", /Open notebook/.test(r.rows));

  // every other recogniser
  const m = run({}, "morning_notebook"), c = run({}, "closing_notebook"), M = m.t, C = c.t;
  const ctx = vm.createContext({ currData: { subjects: { kid_a: Object.assign({}, m.w.ctx.currData.subjects.kid_a, c.w.ctx.currData.subjects.kid_a) } }, RegExp, String });
  vm.runInContext(["subjNoCarry", "_efIsClose", "fdtIsNb", "_isMorningNb", "_isClosingNb", "cascadeWeight", "gwWorkflowRank"].map(n => fnIn(SRC, n)).join("\n"), ctx);
  const F = (e, t) => vm.runInContext("(" + e + ")(" + J(t) + ")", ctx);
  ok("subjNoCarry: day-bound (the notebook line itself, not just 'daily')", F("subjNoCarry", M) && F("subjNoCarry", C) && vm.runInContext("(function(){ const cd=currData; currData={subjects:{}}; const r=subjNoCarry(" + J(M) + ")&&subjNoCarry(" + J(C) + "); currData=cd; return r; })()", ctx));
  ok("_efIsClose: the Closing card is, the Morning card isn't", F("_efIsClose", C) && !F("_efIsClose", M));
  ok("fdtIsNb: both", F("fdtIsNb", M) && F("fdtIsNb", C));
  ok("_isMorningNb / _isClosingNb (the bump passes)", F("_isMorningNb", M) && F("_isClosingNb", C) && !F("_isMorningNb", C));
  ok("cascadeWeight: Morning −1 (first), Closing 1000 (last)", F("function(t){ return cascadeWeight(t,'mon'); }", M) === -1 && F("function(t){ return cascadeWeight(t,'mon'); }", C) === 1000);
  const S = ctx.currData.subjects.kid_a;
  ok("gwWorkflowRank (the generator's day order): −1 / 1000", vm.runInContext("gwWorkflowRank('kid_a','morning_notebook'," + J(S.morning_notebook) + ",'mon',false)", ctx) === -1 && vm.runInContext("gwWorkflowRank('kid_a','closing_notebook'," + J(S.closing_notebook) + ",'mon',false)", ctx) === 1000);
  ok("the generator's bookend injection takes rules first / last", /if\(!r\.includes\("first"\)&&!r\.includes\("last"\)\) continue;/.test(SRC) && S.morning_notebook.rules.includes("first") && S.closing_notebook.rules.includes("last"));
  ok("the daily re-lay's closing check (rulesLast) is true for the Closing record", /const rulesLast=\/\\blast\(Own\)\?\\b\/\.test\(String\(o\.rules\|\|""\)\)\|\|sk==="closing_nb";/.test(SRC) && /\blast(Own)?\b/.test(S.closing_notebook.rules));
  const sn = String(M.title).replace(/^[^A-Za-z0-9]+/, "").split(" — ")[0].trim();
  ok("the weekly record's not-a-subject list (META) catches it", /const META=\{"Morning Notebook":1,"Closing Notebook":1,/.test(SRC) && sn === "Morning Notebook");
  ok("NBANS / NBREDO (Mom's card buttons) match the title", /NB_WB_KIDS\[t\.who\]&&\/Morning Notebook\/\.test\(t\.title\|\|""\)/.test(SRC) && /t\.mom!=="required"&&\/Morning Notebook\/i\.test\(t\.title\|\|""\)/.test(SRC) && /Morning Notebook/.test(M.title));
  // every code line that knows a notebook by its key also tests the title (or, once, the rule) — run each title test on the new cards
  const lines = SRC.split("\n").map((l, i) => [i + 1, l]).filter(([, l]) => /"(morning|closing)_nb"/.test(l) && !/^\s*\/\//.test(l));
  const bad = [];
  lines.forEach(([n, l]) => ["morning", "closing"].forEach(w => {
    if (l.indexOf('"' + w + '_nb"') < 0) return;
    const t = (w === "morning" ? M : C).title, tests = [];
    l.replace(/\/([^\/\n]*notebook[^\/\n]*)\/(i?)\.test\(/gi, (x, re, f) => tests.push(new RegExp(re, f).test(t)));
    l.replace(/(?:toLowerCase\(\)\.includes|indexOf)\("([a-z ]*notebook)"\)/gi, (x, s) => tests.push(t.toLowerCase().indexOf(s.toLowerCase()) >= 0));
    l.replace(/\.indexOf\("((?:Morning|Closing) Notebook)"\)/g, (x, s) => tests.push(t.indexOf(s) >= 0));
    const viaRule = /rulesLast=/.test(l) && w === "closing";
    if (!viaRule && !tests.some(Boolean)) bad.push(n + ": " + l.trim().slice(0, 120));
  }));
  ok("all " + lines.length + " code lines that key on morning_nb / closing_nb also match the new card by title (or rule)", lines.length >= 25 && bad.length === 0, bad);
}

console.log("\n── 5. one the kid already has ──");
{
  const w = W(SRC, { currData: { subjects: { kid_a: { morning_nb: NB_REAL, math: MATH } } } });
  w.run("ceOpenAdd('kid_a');nbaChoose()");
  let h = w.html();
  ok("a real Morning Notebook (key morning_nb) → shown as already there, not pickable; Closing is picked", /nba-has"[^>]*>Morning Notebook — already there</.test(h) && !/nbaSet\('which','morning'\)/.test(h) && /nba-which sel" onclick="nbaSet\('which','closing'\)"/.test(h));
  w.run("nbaSet('which','morning')");
  ok("…nbaSet can't pick it either", /nba-which sel" onclick="nbaSet\('which','closing'\)"/.test(w.html()));
  w.run("nbaSave()");
  ok("…Save adds the Closing Notebook only", subjW(w).length === 1 && subjW(w)[0][1] === "curriculum/subjects/kid_a/closing_notebook");
  w.run("ceOpenAdd('kid_a');nbaChoose()"); h = w.html();
  ok("then both → the sheet says so and Save is off; nbaSave writes nothing", /Kid_a already has both notebooks\./.test(h) && /onclick="nbaSave\(\)" disabled/.test(h) && !/Who<\/div>/.test(h) && w.run("nbaSave()") === false && subjW(w).length === 1);
  const n = W(SRC, { currData: { subjects: { kid_a: { nb: { display: "morning notebook", tracking: "daily" } } } } });
  n.run("ceOpenAdd('kid_a');nbaChoose()");
  ok("a subject already called that (any key, any case) counts too", /Morning Notebook — already there/.test(n.html()));
  const q = W(SRC, { currData: { subjects: { kid_a: { morning_nb: Object.assign({}, NB_REAL, { display: "Start here" }) } } } });
  q.run("ceOpenAdd('kid_a');nbaChoose()");
  ok("…and the real key under another display name (morning_nb) counts too", /Morning Notebook — already there/.test(q.html()));
  const p = W(SRC, { currData: { subjects: { kid_a: { closing_nb: Object.assign({ paused: true }, CL_REAL) } } } });
  p.run("ceOpenAdd('kid_a');nbaChoose()");
  ok("…and a paused one (adding a second would not bring it back)", /Closing Notebook — already there/.test(p.html()));
  const o = W(SRC, { currData: { subjects: { kid_a: { morning_nb: NB_REAL }, kid_b: {} } } });
  o.run("ceOpenAdd('kid_b');nbaChoose()");
  ok("another kid's notebook doesn't count (a notebook is each kid's own)", /nba-which sel" onclick="nbaSet\('which','morning'\)"/.test(o.html()) && !/already there/.test(o.html()));
}

console.log("\n── 6. Printed / On the tablet ──");
{
  const w = W(SRC);
  w.run("ceOpenAdd('kid_a');nbaChoose()");
  w.run("nbaSet('mode','tablet')");
  ok("shows the kid's current setting; changing it writes nothing before Save", /nba-mode sel" onclick="nbaSet\('mode','tablet'\)">📱 On the tablet/.test(w.html()) && w.writes.length === 0 && w.ls.length === 0 && w.ctx.notebookSettings.kid_a === undefined);
  w.run("nbaSave()");
  ok("changed → one write at Save, by nbtSetMode (notebookSettings/kid_a/nbMode = tablet), after the subject", J(modeW(w)) === J([["set", "notebookSettings/kid_a/nbMode", "tablet"]]) && w.writes.findIndex(x => /^notebookSettings/.test(x[1])) > w.writes.findIndex(x => /^curriculum\/subjects/.test(x[1])) && w.run("nbtMode('kid_a')") === "tablet");
  const u = W(SRC, { nb: { kid_a: { nbMode: "tablet" } } });
  u.run("ceOpenAdd('kid_a');nbaChoose()");
  ok("a kid already On the tablet → the sheet shows On the tablet", /nba-mode sel" onclick="nbaSet\('mode','tablet'\)"/.test(u.html()));
  u.run("nbaSet('mode','print');nbaSet('mode','tablet');nbaSave()");
  ok("not changed (or changed and back) → no switch write", modeW(u).length === 0 && subjW(u).length === 1);
  const x = W(SRC); x.run("ceOpenAdd('kid_a');nbaChoose();nbaSet('mode','tablet');nbaClose()");
  ok("changed then Cancel → nothing written", x.writes.length === 0 && x.ls.length === 0);
  const y = W(SRC, { currData: { subjects: { kid_a: { morning_notebook: { display: "x" } } } } });   // ceAddSave refuses (key taken) — never the switch
  y.ctx.nbaHas = () => false; y.run("ceOpenAdd('kid_a');nbaChoose();nbaSet('mode','tablet')"); y.run("nbaSave()");
  ok("Save that doesn't land (ceAddSave says no) → no switch write, the sheet stays open and says so", y.writes.length === 0 && /Not saved — try again\./.test(y.html()) && y.run("nbaOn()"));
}

console.log("\n── 7. ?dryrun=1 inert; Mom only ──");
{
  const d = W(SRC, { dry: true });
  d.run("ceOpenAdd('kid_a');nbaChoose();nbaSet('mode','tablet')"); d.run("nbaSave()");
  ok("dry run: the whole Save (subject, lastEdit, the switch) sends nothing to the database", d.writes.length === 0 && d.log.doors.length === 1);
  const k = W(SRC, { mom: false });
  k.run("ceOpenAdd('kid_a')");
  ok("not Mom: no choice row, no 📓; nbaChoose does nothing", rowOf(k.html()) === "" && k.run("nbaChoose()") === false && !k.run("nbaOn()"));
}

console.log("\n── 8. with 📓 never touched: byte-identical to the tree minus the feature ──");
{
  const pair = (fn, o) => { const a = W(SRC, o), b = W(BASE, o); fn(a); fn(b); return [a, b]; };
  const same = (n, [a, b]) => ok(n, J(a.writes) === J(b.writes) && J(a.log) === J(b.log) && a.writes.length > 0, { with: a.writes, without: b.writes });
  const named = (w, name) => { w.run("ceOpenAdd('kid_a')"); w.type("ce-add-name", name); w.ctx.ceAddForm.name = name; };
  same("a book: step 1 → 4 → Put it on the schedule", pair(w => { named(w, "Saxon Math"); w.run("afGo(2)"); w.run("afGo(3)"); w.run("afSave()"); w.run("afPut()"); }));
  same("a daily", pair(w => { named(w, "Piano"); w.run("afSetKind('daily')"); w.run("afGo(2)"); w.run("afSave()"); }));
  same("a class", pair(w => { named(w, "German"); w.run("afSetKind('class')"); w.run("afGo(2)"); w.run("afGo(3)"); w.run("afSave()"); w.run("afPut()"); }));
  same("🃏 Card practice", pair(w => { w.run("ceOpenAdd('kid_a');daChoose(true)"); w.run("daSave()"); }));
  same("Show all options at once → Add Subject", pair(w => { named(w, "Typing"); w.run("afAll()"); w.run("ceAddSave()"); }));
  const [a, b] = pair(w => { w.run("ceOpenAdd('kid_a')"); w.ctx.s1 = w.html(); w.run("afAll()"); w.ctx.all = w.html(); });
  ok("step 1 = the tree minus the feature + the one 📓 chip at the end of the choice row", a.ctx.s1 === b.ctx.s1.replace('Card practice</div></div>', 'Card practice</div><div class="ce-chip nba-chip" onclick="nbaChoose()">📓 Notebook</div></div>') && a.ctx.s1 !== b.ctx.s1);
  ok("Show all options at once draws the same one-page sheet", a.ctx.all === b.ctx.all && /Add Subject for/.test(a.ctx.all));
  const [c, e] = pair(w => { w.run("ceOpenAdd('kid_a');daChoose(true)"); w.ctx.cp = w.html(); });
  ok("the Card practice sheet is unchanged", c.ctx.cp === e.ctx.cp);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
