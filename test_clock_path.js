// 🕐 CLOCKPATH — the Clock Path: telling time as a unit with a drill, and the notebooks' Telling time page printing that drill's
// clocks. Andrew 2026-12-18, on a clock for the notebooks ("with the clock, yes, I think all of those are a great idea") and his
// rule the same day ("Everything that he's learning in his notebook should be tied to a unit, and the unit should be on …
// everything should be intertwined"). Made-up cards only. Run: node test_clock_path.js
//   1. index.html: one CLOCKPATH block, dated; 7 stages; one Clock flip deck; every back checked against the time on its card
//   2. the front of a card never shows its answer: the clock face and "What time is it?" only
//   3. a new kid joins at stage 1 (parts of the clock) and at stage 2 (o'clock); targeted writes only
//   4. the drill card: three lines (the picture, the name line, the answer-card line)
//   5. the notebooks: Pre-K / K, Lucy's and the library's Telling time page — clocks to read and blank clocks to draw hands on,
//      only from the child's own Clock cards, never a time on both; a kid with no Clock time cards prints exactly as before
//   6. the fixture: test_fixtures/clock_path_out.js takes CLOCKPATH out of index.html (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/addsub_path_out.js").out(require("./test_fixtures/measure_path_out.js").out(require("./test_fixtures/la_first_out.js").out(require("./test_fixtures/story_words_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")))));   // ➕ ADDSUBPATH (a later path: it added to the answer-card line and sits right under this block) comes out first · 📝 LAFIRST (later still: it added Sentences and Words to the answer-card line) comes out first of all · 📖 STORYWORDS (later still, the same line) before it
const NBSRC = require("./test_fixtures/measure_up_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));   // 📐 NB_MEASUREUP (2026-12-24, the new kinds of box; it uses this page's helpers and the clock face) comes out first
const OLDHTML = require("./test_fixtures/clock_path_out.js").out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const TIME = /^(\d{1,2}):(\d\d)$/;
function boot(src) {
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const G = { writes: [], masteryData: {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" } };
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
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, unitStageFormOpen, unitStageFormSet, unitStageEnroll,
      clk: (typeof clkVis==="function") ? { clkVis, clkAsk, clkTime, clkSay, clkFaceSvg } : null };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// CLOCKPATH_START", B = "// CLOCKPATH_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END"), "one CLOCKPATH block, inside STARTER_UNITS");
ok(/2026-12-18/.test(blk) && /NOTES_app_blocks\.md § CLOCKPATH/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/§ CLOCKPATH|## CLOCKPATH/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
const w = boot(HTML), u = w.STARTER_UNITS.clock_path && w.STARTER_UNITS.clock_path(), K = w.clk;
ok(u && u.id === "clock_path" && u.starter === "clock_path" && u.starterVer === 1 && u.nbInsert === false && u.title === "Clock Path", "a new starter path: clock_path, starterVer 1");
ok(J(u.stages.map(s => s.label)) === J(["Parts of the clock", "O'clock", "Half past", "Quarter hours", "Five minutes", "To the minute", "An hour earlier & later"]) && J(u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7]), "7 stages, easiest first", u.stages.map(s => s.label));
const deck = u.decks[0], cards = deck.cards, back = {}; cards.forEach(c => back[c.name] = c.def);
const st = n => cards.filter(c => c.stage === n), tm = s => { const m = TIME.exec(s); return m ? { h: +m[1], m: +m[2] } : null; };
ok(u.decks.length === 1 && deck.key === "Clock" && deck.mode === "flip" && deck.introCap === 2 && deck.groupBy === "family", "one deck: Clock (flip), two new cards at a time");
ok(cards.every(c => c.name && c.def && c.family && c.stage >= 1 && c.stage <= 7) && cards.every((c, i) => c.order === i + 1 && (!i || c.stage >= cards[i - 1].stage)), "every card has a name, a back, a family and a stage; in stage order");
ok(new Set(cards.map(c => c.name)).size === cards.length && cards.every(c => !/[.$#\[\]\/]/.test(c.name)), "names unique, legal keys", cards.length);
ok(J([1, 2, 3, 4, 5, 6, 7].map(n => st(n).length)) === J([10, 12, 12, 12, 16, 16, 12]), "cards per stage: 10, 12, 12, 12, 16, 16, 12 (90)", [1, 2, 3, 4, 5, 6, 7].map(n => st(n).length));
ok(st(1).every(c => !tm(c.name) && /\?$/.test(c.name)) && st(7).every(c => !tm(c.name) && /\?$/.test(c.name)) && [2, 3, 4, 5, 6].every(n => st(n).every(c => { const t = tm(c.name); return t && t.h >= 1 && t.h <= 12 && t.m <= 59; })), "stages 2–6 are time cards (named by their time); stages 1 and 7 are questions");
// the backs, worked out here from the time on the card
ok(J(st(2).map(c => c.name)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(h => h + ":00")) && st(2).every(c => c.def === tm(c.name).h + " o'clock"), "o'clock: 1:00 to 12:00, each says “N o'clock”");
ok(J(st(3).map(c => c.name)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(h => h + ":30")) && st(3).every(c => c.def === "half past " + tm(c.name).h), "half past: 1:30 to 12:30, each says “half past N”");
ok(st(4).every(c => { const t = tm(c.name); return t.m === 15 ? c.def === "quarter past " + t.h : (t.m === 45 && c.def === "quarter to " + (t.h % 12 + 1)); }) && st(4).filter(c => tm(c.name).m === 15).length === 6 && back["11:45"] === "quarter to 12" && back["12:15"] === "quarter past 12", "quarter hours: six quarter past, six quarter to (11:45 is quarter to 12)");
ok(st(5).every(c => { const t = tm(c.name); return t.m % 5 === 0 && [0, 15, 30, 45].indexOf(t.m) < 0 && c.def === (t.m < 30 ? t.m + " minutes past " + t.h : (60 - t.m) + " minutes to " + (t.h % 12 + 1)); }) && back["12:35"] === "25 minutes to 1" && J([...new Set(st(5).map(c => tm(c.name).m))].sort((a, b) => a - b)) === J([5, 10, 20, 25, 35, 40, 50, 55]), "five minutes: every five-minute mark that is not a quarter; past the hour before the half, to the next hour after (12:35 is 25 minutes to 1)");
ok(st(6).every(c => { const t = tm(c.name); return t.m % 5 !== 0 && c.def === t.m + " minutes past " + t.h; }) && st(6).filter(c => tm(c.name).m < 30).length === 8, "to the minute: no five-minute marks, eight in each half of the hour, each says “M minutes past N”");
ok(st(7).every(c => { const m = /^What time is one hour (later|earlier) than (\d{1,2}):(\d\d)\?$/.exec(c.name); if (!m) return false; const h = +m[2], want = m[1] === "later" ? (h % 12) + 1 : (h === 1 ? 12 : h - 1); return c.def === want + ":" + m[3]; }) && back["What time is one hour later than 12:00?"] === "1:00" && back["What time is one hour earlier than 1:00?"] === "12:00" && st(7).filter(c => /later/.test(c.name)).length === 6, "an hour earlier & later: six of each, right around the 12 (12:00 → 1:00, 1:00 → 12:00)");
ok(back["Which hand is the hour hand?"] === "The short hand" && back["Which hand is the minute hand?"] === "The long hand" && back["How many minutes are in one hour?"] === "60" && back["How many hours are in one day?"] === "24" && back["How many numbers are on a clock face?"] === "12", "parts of the clock: the hands and the counts");
ok(cards.every(c => tm(c.name) || c.name.toLowerCase().indexOf(String(c.def).toLowerCase()) < 0), "no question holds its own answer");
ok(cards.every(c => String(c.def).length < 24), "every back is short (under the 24 letters where a Pre-K fact strip would read it out)", cards.filter(c => String(c.def).length >= 24).map(c => c.def));
const all = [].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== "clock_path").map(k => { try { const x = w.STARTER_UNITS[k](); return ((x && x.decks) || []).map(d => d.key); } catch (e) { return []; } }));
ok(all.indexOf("Clock") < 0 && !/\n  Clock:\[/.test(HTML), "no other starter unit (and no built-in list) has a Clock deck");
const H = w.STARTER_HOWTO["Clock"];
ok(H && H.main.length <= 240 && H.kid.length <= 240 && !/\d/.test(H.kid), "the How-to fits the box and says no time to the kid", H && H.main.length);
ok(!w.UA_ATTACH.clock_path && !w.uaLocked(u, "julian") && !w.uaLocked(u, "lucy"), "no hook-up row: nobody has clock cards yet, so every kid joins the plain way (Mom picks the stage)");
const old = boot(OLDHTML);
ok(!old.STARTER_UNITS.clock_path && !old.clk && !old.STARTER_HOWTO.Clock && J(Object.keys(w.STARTER_UNITS).filter(k => k !== "clock_path")) === J(Object.keys(old.STARTER_UNITS)), "every other starter unit is the same list as before");
ok(Object.keys(old.STARTER_UNITS).every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(old.UA_ATTACH) === J(w.UA_ATTACH) && Object.keys(old.STARTER_HOWTO).every(k => J(old.STARTER_HOWTO[k]) === J(w.STARTER_HOWTO[k])), "…each one's record is unchanged, and so are the hook-up rows and the other How-tos");
{ const ks = Object.keys(w.STARTER_UNITS); ok(ks.indexOf("clock_path") === ks.indexOf("blends_path") + 1 && ks.indexOf("clock_path") < ks.indexOf("all_about_spelling"), "on the Add card it sits with the other paths"); }

console.log("\n2. The front never shows the answer");
// where a hand points, read back out of the picture: the angle of the line from the middle (0 = straight up, clockwise)
const hands = svg => { const ls = [...svg.matchAll(/<line x1="100" y1="100" x2="([\d.]+)" y2="([\d.]+)"/g)].map(m => { const dx = +m[1] - 100, dy = +m[2] - 100; return { len: Math.hypot(dx, dy), deg: (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360 }; }); return ls.sort((a, b) => a.len - b.len); };
const near = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d) < 0.6; };
ok(K && [2, 3, 4, 5, 6].every(n => st(n).every(c => { const t = tm(c.name), hs = hands(K.clkVis(c.name)); return hs.length === 2 && near(hs[1].deg, t.m * 6) && near(hs[0].deg, (t.h % 12) * 30 + t.m / 2) && hs[0].len < hs[1].len - 10; })), "every time card's clock shows its own time: the long hand on the minute, the short hand on the hour and moving on with the minutes");
ok([2, 3, 4, 5, 6].every(n => st(n).every(c => { const f = K.clkVis(c.name) + K.clkAsk(c.name), txt = f.replace(/<[^>]+>/g, " "); return K.clkAsk(c.name) === "What time is it?" && f.indexOf(c.name) < 0 && f.indexOf(c.def) < 0 && !/\d:\d\d|o'clock|half|quarter|past|minutes/.test(txt); })), "a time card's front is the clock face and “What time is it?” — never its time or how it is said");
ok(st(2).concat(st(6)).every(c => { const txt = K.clkVis(c.name).replace(/<[^>]+>/g, " ").trim().split(/\s+/); return J(txt) === J(["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"]); }) && (K.clkVis("3:07").match(/<line /g) || []).length === 62, "the face has the numbers 1 to 12 and all 60 minute marks, and nothing else written on it");
ok(st(7).every(c => { const m = /(\d{1,2}):(\d\d)/.exec(c.name), hs = hands(K.clkVis(c.name)); return K.clkAsk(c.name) === "" && near(hs[1].deg, +m[2] * 6) && near(hs[0].deg, (+m[1] % 12) * 30 + +m[2] / 2) && K.clkVis(c.name).indexOf(c.def) < 0; }), "an hour earlier / later card shows the time it starts from (the question is printed; the answer is not)");
ok(st(1).every(c => K.clkAsk(c.name) === "" && near(hands(K.clkVis(c.name))[1].deg, 0) && near(hands(K.clkVis(c.name))[0].deg, 90)), "a clock-parts card shows a clock at 3 o'clock to point at");
ok(K.clkTime("3:30").h === 3 && K.clkTime("12:05").m === 5 && [null, "", "13:00", "0:30", "3:60", "330", "at 3:30", "Which hand?"].every(x => K.clkTime(x) === null) && K.clkAsk("Red") === "" && K.clkAsk(null) === "", "clkTime reads only a real clock time; any other name is printed as it is");

console.log("\n3. A new kid joins");
const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/clock_path\/(kidStage|enrolled)\/kid[ab])$/;
{ w.G.unitStudies.clock_path = u; const md = w.G.masteryData;
  w.unitStageFormOpen("clock_path", "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
  const it = (md.kida || []).filter(i => i.subject === "Clock");
  ok(J(it.map(i => i.prompt)) === J(["How many numbers are on a clock face?", "Which number is at the top of a clock?"]) && it.every(i => i.status === "introduction"), "stage 1: the first two clock-parts cards start learning", (md.kida || []).map(i => i.subject + ":" + i.prompt));
  const defs = (md.kida_settings || {}).definitions || {};
  ok((md.kida_settings.cat_modes || {}).Clock === "flip" && defs["Which hand is the hour hand?"] === "The short hand" && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "a flip deck with its backs saved; targeted writes only", w.G.writes.map(x => x[1]));
  ok(J(((md.kida_settings || {}).cat_instructions || {}).Clock) === J(H.main), "the How-to rides along to the drill");
  w.G.writes.length = 0;
  w.unitStageFormOpen("clock_path", "kidb"); w.unitStageFormSet("stage", "2"); w.unitStageEnroll();
  const mx = (md.kidb || []).filter(i => i.subject === "Clock");
  ok(J(mx.map(i => i.prompt)) === J(["1:00", "2:00"]) && mx.every(i => i.status === "introduction") && ((md.kidb_settings || {}).definitions || {})["1:00"] === "1 o'clock" && w.G.writes.every(x => WR.test(x[1])), "stage 2 (a kid who knows the clock's parts): 1:00 and 2:00 start learning; targeted writes only", [(md.kidb || []).map(i => i.subject + ":" + i.prompt), w.G.writes.map(x => x[1])]);
}

console.log("\n4. The drill card");
ok(once(HTML, `if(!bigVis&&cat==="Clock"&&typeof clkVis==="function") bigVis=clkVis(it.prompt)||"";`) && OLDHTML.indexOf("clkVis") < 0, "the picture: a Clock card's big picture is its clock face");
ok(once(HTML, `if(cat==="Clock"&&typeof clkAsk==="function"&&clkAsk(it.prompt)) c+='<div class="mast-slide-name">'+clkAsk(it.prompt)+'</div>'; else   //`) && /clkAsk\(it\.prompt\)\+'<\/div>'; else   \/\/[^\n]*\n        if\(_ruleQ\) c\+=[^\n]*\n        else if\(!_ruleStyle&&!_faceName\) c\+='<div class="mast-slide-name">'\+it\.prompt\+'<\/div>';/.test(HTML) && OLDHTML.indexOf("clkAsk") < 0, "the name line: one new line ahead of it — a Clock time card prints “What time is it?” where its name (the answer) would go; the name line itself is untouched");
ok(once(HTML, '||((cat==="Calendar"||cat==="Money"||cat==="Clock")&&_catMode==="flip"&&!!_vocabDef);') && once(OLDHTML, '||((cat==="Calendar"||cat==="Money")&&_catMode==="flip"&&!!_vocabDef);'), "the answer-card line: a Clock flip card with a back counts as an answer card, as a Calendar or Money card does");
ok(/\(\(_learnFlip\|\|cat==="Number Sense"[^)]*\)\?'the answer':'definition'\)/.test(HTML) && /\(_ruleStyle\|\|_learnFlip\|\|cat==="Number Sense"[^)]*\)\?_backText:/.test(HTML), "…so its hint says “tap to see the answer” and its back shows plain (those lines untouched)");

console.log("\n5. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_CLOCKPATH_START"), e = NBSRC.indexOf("  // NB_CLOCKPATH_END\n");
  ok(a > 0 && e > a && once(NBSRC, "// NB_CLOCKPATH_START") && /2026-12-18/.test(NBSRC.slice(a, e)), "notebooks.js: one NB_CLOCKPATH block, dated");
  const NB = load(NBSRC);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const C = (p, s) => ({ subject: "Clock", prompt: p, status: s || "introduction" });
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, extra || {});
  const page = (h) => { const i = h.indexOf('<div class="page-label">Telling Time'); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Calendar", prompt: "What day comes after Sunday?", status: "introduction" }];
  // read the page back: the clocks with hands (their times, from the hands), and the blank clocks (the time printed under each)
  const cells = (pg) => pg.split('<div class="clk-cell"').slice(1).map(c => { const hs = hands(c), t = /class="clk-time"[^>]*>([^<]+)</.exec(c); return { hands: hs.length, hs, printed: t ? t[1] : "" }; });
  const readOf = (pg) => cells(pg).filter(c => c.hands === 2).map(c => { const m = Math.round(c.hs[1].deg / 6) % 60, h = Math.round((c.hs[0].deg - m / 2) / 30) % 12 || 12; return h + ":" + (m < 10 ? "0" : "") + m; });
  const drawOf = (pg) => cells(pg).filter(c => c.hands === 0).map(c => c.printed);
  const known = ["1:00", "2:00", "3:00", "4:00", "5:00", "6:00", "7:00", "8:00", "9:00", "10:00", "11:00", "12:00", "1:30", "2:30"].map(t => C(t, "active"));
  const mine = known.concat([C("3:30"), C("4:30"), C("Which hand is the hour hand?", "active")]), have = mine.map(c => c.prompt);

  const KIDS = [["Pre-K / K", "julian", {}], ["Lucy's", "lucy", {}], ["the library's (2nd grade)", "zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["the library's (7th grade)", "zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  KIDS.forEach(([label, kid, ex]) => {
    const g1 = NB.generate(kid, ctx(kid, other.concat(mine), ex)), g0 = NB.generate(kid, ctx(kid, other, ex));
    const pg = page(g1.student), rd = readOf(pg), dr = drawOf(pg);
    ok(pg && g1.student.split('<div class="page-label">Telling Time').length === 2 && g0.student.indexOf("Telling Time") < 0 && g0.student.indexOf("clk-") < 0, label + ": one Telling time page for a kid with Clock time cards, none without");
    ok(rd.length === 6 && dr.length === 6 && rd.concat(dr).every(t => have.indexOf(t) >= 0) && new Set(rd.concat(dr)).size === 12, label + ": six clocks to read and six blank clocks to draw on, every one a card the child has, none twice", [rd, dr]);
    ok(rd.indexOf("3:30") >= 0 && rd.indexOf("4:30") >= 0 && dr.indexOf("3:30") < 0 && dr.indexOf("4:30") < 0, label + ": the two cards being learned are clocks to read");
    const readPart = pg.slice(0, pg.indexOf("Draw the hands")).replace(/<[^>]+>/g, " ");
    ok(!/\d{1,2}:\d\d/.test(readPart) && !/o'clock|half past/.test(pg), label + ": no time is printed by a clock to read — the answer is the child's to write");
    const rest = g1.student.replace(pg, "");
    ok(kid === "zed" ? g1.student.length > g0.student.length : (rest.replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n") && g1.parent === g0.parent), label + (kid === "zed" ? ": the page is added" : ": that page is the only difference (the grown-up's pages are the same)"));
  });
  { const ex = KIDS[2][2], g1 = NB.generate("zed", ctx("zed", mine, ex)), g0 = NB.generate("zed", ctx("zed", [], ex)), pg = page(g1.student);
    ok(g1.student.replace(pg + '<div class="page-label">', '<div class="page-label">') === g0.student || g1.student.split(pg).join("").replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n"), "the library notebook: the Telling time page (before End of week) is the only difference in the child's book");
    ok(g1.student.indexOf("Telling Time — Week") < g1.student.lastIndexOf('<div class="page-label">End of'), "…and End of week stays the last page", g1.student.match(/<div class="page-label">[^<]*/g).slice(-3));
    const line = (/Telling time — clocks from the Clock drill[^<]*/.exec(g1.parent) || [""])[0];
    ok(readOf(pg).every(t => line.indexOf(t) > 0) && line.indexOf("To read, left to right: " + readOf(pg).join(", ")) > 0 && g0.parent.indexOf("Telling time") < 0, "the parent guide lists the times to read, in order", line); }
  // who gets what
  const pk = (items, wk) => page(NB.generate("julian", ctx("julian", items, {}, wk)).student);
  ok(pk([C("Which hand is the hour hand?"), C("How many minutes are in one hour?", "active")]) === "", "a kid still on the clock's parts (no time cards yet): no page");
  ok(pk([{ subject: "Calendar", prompt: "3:00", status: "active" }, { subject: "Math Facts", prompt: "4:30", status: "active" }]) === "", "a time-looking card in another deck is not a Clock card: no page");
  { const p = pk([C("1:00"), C("2:00")]); ok(J(readOf(p)) === J(["1:00"]) && J(drawOf(p)) === J(["2:00"]), "just joined (two cards): one to read, one to draw", [readOf(p), drawOf(p)]); }
  { const p = pk([C("1:00")]); ok(J(readOf(p)) === J(["1:00"]) && drawOf(p).length === 0 && p.indexOf("Draw the hands") < 0, "one card: one clock to read, no empty Draw box"); }
  { const p = pk([C("5:00", "active"), C("5:00", "active"), C("6:00", "active")]); ok(readOf(p).concat(drawOf(p)).sort().join() === "5:00,6:00", "the same card twice is printed once"); }
  { const a16 = pk(known, "week16"), a17 = pk(known, "week17");
    ok(J([readOf(a16), drawOf(a16)]) !== J([readOf(a17), drawOf(a17)]) && J([readOf(a16), drawOf(a16)]) === J([readOf(pk(known, "week16")), drawOf(pk(known, "week16"))]), "the learned cards take turns: next week's clocks are different, the same week always prints the same"); }
  { const x = NB.generate("julian", ctx("julian", [C('<b>9:00</b>'), C("1:00")])).student; ok(x.indexOf("<b>9:00</b>") < 0 && J(readOf(page(x))) === J(["1:00"]), "only a real time is ever printed (a card's words never reach the page)"); }
  // every notebook with no Clock cards is the same as with the block and its three calls taken out
  const calls = NBSRC.split("\n").filter(l => /clkWeek\(ctx, /.test(l) && /NB_CLOCKPATH/.test(l));
  const OLDNB = calls.reduce((s, l) => s.replace(l + "\n", ""), NBSRC.slice(0, a) + NBSRC.slice(e + "  // NB_CLOCKPATH_END\n".length + 1));
  let OLD = null; try { OLD = load(OLDNB); } catch (err) { OLD = null; }
  ok(calls.length === 3 && OLD && !/clk[A-Z]\w*\(|CLK_BODY/.test(OLDNB), "notebooks.js with the block and its three calls taken out still loads", calls.length);
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  ok(OLD && kids.every(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, other, ex)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, other, ex)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); }), "with no Clock cards every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2 and 7–8) builds exactly as before");
  ok(["ellis", "lincoln"].every(k => { let p, q; try { p = NB.generate(k, ctx(k, mine)); q = NB.generate(k, ctx(k, [])); } catch (err) { return false; } return J(p) === J(q); }), "Ellis's and Lincoln's own notebooks have no Telling time page (not built for them yet)");
}

console.log("\n6. The fixture");
ok(!/CLOCKPATH|CLKP_STAGES|_clkpDecks|clock_path|clkVis|clkAsk|cat==="Clock"/.test(OLDHTML) && OLDHTML.length < HTML.length, "test_fixtures/clock_path_out.js takes every CLOCKPATH change out");
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("clock_path_out.js") >= 0, "test_drill_pause.js takes it out (through test_fixtures/control_chain.js)");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
