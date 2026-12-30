// 📅 CALENDARPATH — the Calendar Path: days, months, seasons and date skills as a unit with a drill, and the notebooks' calendar
// pages printing that drill's questions. Andrew's rule 2026-12-18 ("Everything that he's learning in his notebook should be tied
// to a unit, and the unit should be on … everything should be intertwined"; "calendar path … the difference between Lucy's and
// Julian's, and then those should be linked up as well to Lucy's notebook"). Made-up cards only. Run: node test_calendar_path.js
//   1. index.html: one CALENDARPATH block, dated; 7 stages; one Calendar flip deck; every answer checked against the real calendar
//   2. a new kid joins at stage 1 (little ones) and at stage 3 (months); targeted writes only
//   3. the drill card: a Calendar back is shown plain with "tap to see the answer" (one changed line)
//   4. the notebooks: Pre-K Days & Seasons, Lucy's Months of the Year and the library's Months of the Year print the questions
//      being learned — never an answer; a kid with no Calendar cards prints exactly as before
//   5. the fixture: test_fixtures/calendar_path_out.js takes CALENDARPATH out of index.html (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/money_path_out.js").out(require("./test_fixtures/clock_path_out.js").out(require("./test_fixtures/addsub_path_out.js").out(require("./test_fixtures/measure_path_out.js").out(require("./test_fixtures/la_first_out.js").out(require("./test_fixtures/unit_look_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")))))));   // 🪙 MONEYPATH (a later path: it sits right under these blocks and added to the drill lines) comes out first · 🕐 CLOCKPATH (later still: it added Clock to the answer-card line) before it · ➕ ADDSUBPATH (later still: it added to the same answer-card line) comes out before the Clock Path · 📝 LAFIRST (later still: it added Sentences and Words to the answer-card line) comes out first of all   // UNITLOOK (2026-12-29) redraws the Units pages one child at a time: taken out first, so this checks the older page it falls back to; test_unit_look.js checks the new one
// 🌱 LIBUNITRULE (2026-12-23, test_lib_unit_rule.js): the 1st–2nd pages that wait for a unit are taken out of notebooks.js first
// 🧒 YOUNGPAGE (2026-12-24, test_young_page.js): the 1st–2nd library pages sized for a 6 to 7 year old (bigger type, short directions, double lines) are taken out of notebooks.js first
const NBSRC = require("./test_fixtures/lib_unit_rule_out.js").nb(require("./test_fixtures/young_page_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8")));
const OLDHTML = require("./test_fixtures/calendar_path_out.js").out(require("./test_fixtures/singalong_out.js").out(require("./test_fixtures/nb_calstage_out.js").out(HTML)));   // 🎵 SINGALONG and 📅 NB_CALSTAGE_WIRE (later features that name calendar_path) come out first
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function boot(src, o) {
  o = o || {};
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const G = { writes: [], masteryData: o.mastery || {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    let masteryKid="kida"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    ${CMAP}
    ${GATE}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, unitStageFormOpen, unitStageFormSet, unitStageEnroll };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// CALENDARPATH_START", B = "// CALENDARPATH_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END"), "one CALENDARPATH block, inside STARTER_UNITS");
ok(/2026-12-18/.test(blk) && /NOTES_app_blocks\.md § CALENDARPATH/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
const w = boot(HTML), u = w.STARTER_UNITS.calendar_path && w.STARTER_UNITS.calendar_path();
ok(u && u.id === "calendar_path" && u.starter === "calendar_path" && u.starterVer === 1 && u.nbInsert === false && u.title === "Calendar Path", "a new starter path: calendar_path, starterVer 1");
ok(J(u.stages.map(s => s.label)) === J(["Days of the week", "The four seasons", "Months of the year", "What comes before", "Months & seasons", "Days in a month & month numbers", "Short names"]) && J(u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7]), "7 stages, youngest first", u.stages.map(s => s.label));
const deck = u.decks[0], cards = deck.cards, back = {}; cards.forEach(c => back[c.name] = c.def);
ok(u.decks.length === 1 && deck.key === "Calendar" && deck.mode === "flip" && deck.introCap === 2 && deck.groupBy === "family", "one deck: Calendar (flip), two new cards at a time");
ok(cards.every(c => c.name && c.def && c.family && c.stage >= 1 && c.stage <= 7) && cards.every((c, i) => c.order === i + 1 && (!i || c.stage >= cards[i - 1].stage)), "every card has a question, an answer, a family and a stage; in stage order");
ok(new Set(cards.map(c => c.name)).size === cards.length && cards.every(c => !/[.$#\[\]\/]/.test(c.name)), "questions unique, legal keys");
ok(u.stages.every(s => cards.some(c => c.stage === s.n)), "every stage has cards", u.stages.map(s => cards.filter(c => c.stage === s.n).length));
// the answers, against the real calendar
ok(DAYS.every((d, i) => back["What day comes after " + d + "?"] === DAYS[(i + 1) % 7] && back["What day comes before " + d + "?"] === DAYS[(i + 6) % 7]), "days: after and before, all seven (Saturday → Sunday)");
ok(MONTHS.every((m, i) => back["What month comes after " + m + "?"] === MONTHS[(i + 1) % 12] && back["What month comes before " + m + "?"] === MONTHS[(i + 11) % 12]), "months: after and before, all twelve (December → January)");
ok(back["Say the days of the week"] === DAYS.join(", ") && back["Say the months of the year"] === MONTHS.join(", ") && back["How many days are in a week?"] === "7" && back["How many months are in a year?"] === "12" && back["How many seasons are in a year?"] === "4", "the say-them-all cards and the counts");
ok(MONTHS.every((m, i) => { const real = new Date(2026, i + 1, 0).getDate(); return String(back["How many days are in " + m + "?"]).indexOf(String(real)) === 0; }) && back["How many days are in February?"] === "28 (29 in a leap year)", "days in each month match the real calendar; February says the leap year");
ok(MONTHS.every((m, i) => back["Which month is month number " + (i + 1) + "?"] === m), "month numbers 1–12");
{ const NB = {}; new Function("window", NBSRC)(NB);
  const sm = /var SEASONS = (\[[\s\S]*?\n  \]);/.exec(NBSRC), SEAS = sm && new Function("return " + sm[1])();
  ok(SEAS && SEAS.every(s => s[2].every(m => back["Which season is " + m + " in?"] === s[0]) && back["Name the three " + s[0].toLowerCase() + " months"] === s[2].join(", ")), "the seasons are the notebooks' own (December–February = Winter)"); }
ok(DAYS.every(d => back["Which day is " + d.slice(0, 3) + " short for?"] === d) && MONTHS.every(m => m === "May" ? !("Which month is May short for?" in back) : back["Which month is " + m.slice(0, 3) + " short for?"] === m), "short names: seven days, eleven months (May has none)");
ok(cards.every(c => c.name.toLowerCase().indexOf(String(c.def).toLowerCase()) < 0), "no question holds its own answer");
const s1 = cards.filter(c => c.stage === 1).map(c => c.name);
ok(s1[0] === "Say the days of the week" && s1.length === 9, "stage 1 opens with saying the days together", s1);
const all = [].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== "calendar_path").map(k => { try { const x = w.STARTER_UNITS[k](); return ((x && x.decks) || []).map(d => d.key); } catch (e) { return []; } }));
ok(all.indexOf("Calendar") < 0 && !/\n  Calendar:\[/.test(HTML), "no other starter unit (and no built-in list) has a Calendar deck");
const H = w.STARTER_HOWTO["Calendar"];
ok(H && H.main.length <= 240 && H.kid.length <= 240 && !DAYS.concat(MONTHS).some(x => H.kid.indexOf(x) >= 0), "the How-to fits the box and says no answer to the kid", H && H.main.length);
ok(!w.UA_ATTACH.calendar_path && !w.uaLocked(u, "julian") && !w.uaLocked(u, "lucy"), "no hook-up row: nobody has calendar cards yet, so Julian and Lucy join like any kid (Mom picks the stage)");
const old = boot(OLDHTML);
ok(!old.STARTER_UNITS.calendar_path && J(Object.keys(w.STARTER_UNITS).filter(k => k !== "calendar_path")) === J(Object.keys(old.STARTER_UNITS)), "every other starter unit is the same list as before");
ok(Object.keys(old.STARTER_UNITS).every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(old.UA_ATTACH) === J(w.UA_ATTACH), "…each one's record is unchanged, and so are the hook-up rows");

console.log("\n2. A new kid joins");
const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/calendar_path\/(kidStage|enrolled)\/kid[ab])$/;
{ w.G.unitStudies.calendar_path = u; const md = w.G.masteryData;
  w.unitStageFormOpen("calendar_path", "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
  const it = (md.kida || []).filter(i => i.subject === "Calendar");
  ok(J(it.map(i => i.prompt)) === J(["Say the days of the week", "How many days are in a week?"]) && it.every(i => i.status === "introduction"), "stage 1 (a little one): the first two day cards start learning", (md.kida || []).map(i => i.subject + ":" + i.prompt));
  const defs = (md.kida_settings || {}).definitions || {};
  ok((md.kida_settings.cat_modes || {}).Calendar === "flip" && Object.keys(defs).some(k => defs[k] === DAYS.join(", ")) && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "a flip deck with its backs saved; targeted writes only", w.G.writes.map(x => x[1]));
  w.G.writes.length = 0;
  w.unitStageFormOpen("calendar_path", "kidb"); w.unitStageFormSet("stage", "3"); w.unitStageEnroll();
  const mx = (md.kidb || []).filter(i => i.subject === "Calendar");
  ok(J(mx.map(i => i.prompt)) === J(["Say the months of the year", "How many months are in a year?"]) && mx.every(i => i.status === "introduction") && w.G.writes.every(x => WR.test(x[1])), "stage 3 (an older kid joins at the months): the first two month cards start learning; targeted writes only", [(md.kidb || []).map(i => i.subject + ":" + i.prompt), w.G.writes.map(x => x[1])]);
}

console.log("\n3. The drill card");
ok(once(HTML, 'const _learnFlip=(isIntro&&_catMode==="quiz"&&!!_vocabDef)||(cat==="Calendar"&&_catMode==="flip"&&!!_vocabDef);') && once(OLDHTML, 'const _learnFlip=isIntro&&_catMode==="quiz"&&!!_vocabDef;'), "one changed line: a Calendar flip card with a back counts as an answer card");
ok(/\(\(_learnFlip\|\|cat==="Number Sense"[^)]*\)\?'the answer':'definition'\)/.test(HTML) && /\(_ruleStyle\|\|_learnFlip\|\|cat==="Number Sense"[^)]*\)\?_backText:/.test(HTML), "…so its hint says “tap to see the answer” and its back shows plain (the lines Number Sense uses, untouched)");

console.log("\n4. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_CALPATH_START"), e = NBSRC.indexOf("  // NB_CALPATH_END\n");
  ok(a > 0 && e > a && once(NBSRC, "// NB_CALPATH_START") && /2026-12-18/.test(NBSRC.slice(a, e)), "notebooks.js: one NB_CALPATH block, dated");
  const NB = load(NBSRC);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const C = (p, s) => ({ subject: "Calendar", prompt: p, status: s || "introduction" });
  const ctx = (kid, items, extra) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, extra || {});
  const page = (h, label) => { const i = h.indexOf('<div class="page-label">' + label); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10); return h.slice(i, j < 0 ? h.length : j); };
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Shapes", prompt: "Circle", status: "introduction" }];
  // every answer the path has — none may be printed in a drill box
  const box = (pg) => { const i = pg.indexOf("From my Calendar drill"); return i < 0 ? "" : pg.slice(i, pg.indexOf("</div>\n  </div>", i) < 0 ? i + 1200 : pg.indexOf("</div>\n  </div>", i)); };

  // Pre-K (Julian): Days & Seasons
  const juCards = [C("Say the days of the week", "active"), C("How many days are in a week?", "active"), C("What day comes after Sunday?"), C("What day comes after Monday?"), C("What day comes after Tuesday?")];
  const j1 = NB.generate("julian", ctx("julian", other.concat(juCards))), j0 = NB.generate("julian", ctx("julian", other));
  const jp = page(j1.student, "Calendar — Week"), jb = box(jp);
  ok(jb && /ask me, I say the answer/.test(jb) && jb.indexOf("What day comes after Sunday?") > 0 && jb.indexOf("What day comes after Monday?") > 0 && jb.indexOf("after Tuesday") < 0 && jb.indexOf("Say the days") < 0, "Pre-K Days & Seasons: the two questions he is learning now (asked out loud), not the ones he has passed", jb);
  ok(j1.student.split("From my Calendar drill").length === 2, "…on that page only (the daily pages and This Month are as they were)");
  ok(j0.student.indexOf("Calendar drill") < 0 && j1.student.replace(/  <div style="flex-shrink:0;border:2px dashed var\(--ju-light\)[\s\S]*?\n  <\/div>\n/, "") === j0.student && j1.parent === j0.parent, "a kid with no Calendar cards: no box — and that box is the only difference");
  const jr = box(page(NB.generate("julian", ctx("julian", [C("What day comes after Sunday?", "active"), C("What day comes after Monday?", "active"), C("What day comes after Tuesday?", "active")])).student, "Calendar — Week"));
  ok(jr.indexOf("after Monday?") > 0 && jr.indexOf("after Tuesday?") > 0 && jr.indexOf("after Sunday?") < 0, "nothing learning right now: his two newest cards, as review");

  // Lucy: Months of the Year
  const luCards = [C("What month comes after January?", "active"), C("Name the three winter months"), C("Which season is March in?"), C("Which season is April in?"), C("How many days are in a year?"), C("How many weeks are in a year?")];
  const l1 = NB.generate("lucy", ctx("lucy", luCards)), l0 = NB.generate("lucy", ctx("lucy", []));
  const lp = page(l1.student, "Months of the Year — Week"), lb = lp.slice(lp.indexOf("From my Calendar drill"));
  ok(/write the answer/.test(lb) && ["Which season is March in?", "Which season is April in?", "How many days are in a year?"].every(q => lb.indexOf(q) > 0) && lb.indexOf("weeks are in a year") < 0 && (lb.match(/class="blank"/g) || []).length === 3, "Lucy's Months of the Year: three questions she is learning, each with a line to write on", lb.slice(0, 500));
  ok(lb.indexOf("Name the three") < 0 && lb.indexOf("Say the") < 0, "…a say-them-all card is left off the writing lines");
  ok(l1.student.split("From my Calendar drill").length === 2 && l0.student.indexOf("Calendar drill") < 0 && l1.student.replace(/\n  <div class="card card-purple" style="flex-shrink:0;">\n    <div class="slabel">📅 From my Calendar drill[\s\S]*?\n  <\/div>/, "") === l0.student && l1.parent === l0.parent, "one box, on that page only; with no Calendar cards her notebook prints exactly as before");

  // the library notebook (any family's 1st–2nd grader)
  const lib = (items) => NB.generate("zed", ctx("zed", items, { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }));
  const b1 = lib(luCards), b0 = lib([]);
  const bp = page(b1.student, "Months of the Year — Week"), bb = bp.slice(bp.indexOf("From my Calendar drill"));
  ok(bp && /write the answer/.test(bb) && ["Which season is March in?", "Which season is April in?", "How many days are in a year?"].every(q => bb.indexOf(q) > 0) && b1.student.split("From my Calendar drill").length === 2, "the library's Months of the Year: the same three questions");
  ok(b0.student.indexOf("Calendar drill") < 0 && b1.parent === b0.parent, "…and none for a kid with no Calendar cards");

  // never an answer; never markup from a card
  const bare = (h, asked) => asked.reduce((t, q) => t.split(q).join(""), h.replace(/<[^>]+>/g, " "));
  ok(!DAYS.some(d => bare(jb, ["What day comes after Sunday?", "What day comes after Monday?"]).indexOf(d) >= 0) && !/Winter|Spring|Summer|Fall|365/.test(bare(lb, [])) && !/Winter|Spring|Summer|Fall|365/.test(bare(bb, [])), "the boxes print the question only — the answer is the child's to give");
  const x = NB.generate("julian", ctx("julian", [C('<b>What</b> & "why"?')])).student;
  ok(x.indexOf("&lt;b&gt;What&lt;/b&gt; &amp; &quot;why&quot;?") > 0 && x.indexOf("<b>What</b>") < 0, "a card's words are printed as text (escaped)");
  // every notebook with no Calendar cards is the same as with the block's hooks taken out
  const OLDNB = NBSRC.slice(0, a) + NBSRC.slice(e + "  // NB_CALPATH_END\n".length + 1)
    .replace("function juPageDaysSeasons(weekNum, weekDates, cur, P, calAsks) {", "function juPageDaysSeasons(weekNum, weekDates, cur, P) {")
    .replace(" + juCalAskHtml(calAsks) + '</div>\\n' +", " + '</div>\\n' +").replace("cur, P, calAsk(ctx, 2)), \"daysSeasons\"", "cur, P), \"daysSeasons\"")
    .replace("${rows}${luCalAskHtml(calAsks)}", "${rows}").replace("curMonth, calAsk(ctx, 3, true)), \"months\"", "curMonth), \"months\"").replace(", calAsks: calAsk(ctx, 3, true) }), \"months\"", " }), \"months\"");
  let OLD = null; try { OLD = load(OLDNB); } catch (err) { OLD = null; }
  ok(OLD && !/calAsk\(|juCalAskHtml|luCalAskHtml/.test(OLDNB), "notebooks.js with the calendar hooks taken out still loads");
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  ok(OLD && kids.every(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, other, ex)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, other, ex)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); }), "with no Calendar cards every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2 and 7–8) builds exactly as before");
}

console.log("\n5. The fixture");
ok(!/CALENDARPATH|CALP_STAGES|CALP_DAYS|_calpDecks|calendar_path|cat==="Calendar"/.test(OLDHTML) && OLDHTML.length < HTML.length, "test_fixtures/calendar_path_out.js takes every CALENDARPATH change out");
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("calendar_path_out.js") >= 0, "test_drill_pause.js takes it out (through test_fixtures/control_chain.js)");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
