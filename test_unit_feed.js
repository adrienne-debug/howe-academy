// 📆 UNITFEED — one new unit a week, started by itself (Andrew 2026-12-23: "any way we could set it up to feed it one a each week
// and i dont have to turn them on?"). Made-up children only. Run: node test_unit_feed.js
//   1. index.html: one UNITFEED block, right after GRADEUNITS; dated; no dialog; no 🔀; every write is one field; the fixture takes it out
//   2. the line-up: who it is for, the order, no reading units, what is left alone
//   3. the switch: off until Mom turns it on; turning it on starts the week
//   4. by itself after a drill: not before 7 days; the claim; the unit is added and started; the week restarts
//   5. it waits: many cards still being learned; a reading unit started today; not loaded; dry run; a lost claim
//   6. Mom's say: skip, put back, move up, start today
//   7. the card and the Mom's Day line; the hooks chain
"use strict";
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/grade_starts_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // 🌱 GRADESTARTS (2026-12-24, test_grade_starts.js) sits right after UNITFEED and adds 3rd–4th grade and Art to the button and the feed from its own block: taken out first
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const once = (s, a) => s.split(a).length === 2;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const cut = (A, B) => HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const GRU = cut("// GRADEUNITS_START", "// GRADEUNITS_END\n"), BLK = cut("// UNITFEED_START", "// UNITFEED_END\n");
const tick = () => new Promise((r) => setTimeout(r, 0));
const DAY = 86400000;

// kids: sam = 2nd grade (Mom set), robin = 1st, own = 2nd with a notebook of their own, pat = 3rd, guess = a guessed 1st grade
function boot(o) {
  o = o || {};
  const src = HTML;
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = (n) => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys", "haUnitOut"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2), CADD = (/\nif\(typeof COLP_HEX!=="undefined"\) Object\.assign\(MAST_COLOR_MAP,COLP_HEX\);/.exec(src) || [""])[0];
  const G = { writes: [], tx: [], renders: 0, toasts: [], masteryData: o.mastery || {}, currData: { subjects: {}, done: {} }, unitStudies: o.units || {}, ns: o.ns || {},
    mom: o.mom !== false, dry: !!o.dry, ready: o.ready !== false, uready: o.uready !== false, taken: o.taken || [], lose: !!o.lose, sa: 0,
    grade: { robin: { key: "1", from: "family" }, sam: { key: "2", from: "override" }, pat: { key: "3", from: "family" }, own: { key: "2", from: "family" }, guess: { key: "1", from: "before" } } };
  const get = (p) => p.split("/").reduce((a, k) => (a && typeof a === "object") ? a[k] : undefined, { notebookSettings: G.ns });
  const db = o.noDb ? null : { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, remove() { G.writes.push(["remove", p]); return Promise.resolve(); },
    transaction(fn) {
      if (p.indexOf("notebookSettings/") === 0) { const v = fn(G.lose ? 12345 : get(p)); G.tx.push([p, v === undefined ? "left" : v]); return Promise.resolve({ committed: v !== undefined }); }
      const there = G.taken.some((id) => p === "unitStudies/" + id), v = fn(there ? { id: "theirs" } : null); G.tx.push([p, v === undefined ? "left" : "created"]); return Promise.resolve({ committed: v !== undefined }); } }; } };
  const window = { HoweNotebooks: { notebookTypes: (kid) => (kid === "own" ? [] : [{ key: "" }, { key: "lib12" }]) } };
  const w = new Function("G", "db", "window", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings=G.ns; let unitStudies=G.unitStudies; let tab="notebook"; var _haMastReady=G.ready, _haUnitsReady=G.uready;
    const ROSTER=["robin","sam","own","pat","guess"];
    function momHere(){ return G.mom; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function esc(v){ return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"); }
    function renderUnits(){} function renderNotebook(){} function renderAll(){ G.renders++; } function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>null };
    function gwShowToast(m){ G.toasts.push(m); }
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    function masteryFromApp(){ const out={}; Object.keys(masteryData).forEach(k=>{ if(Array.isArray(masteryData[k])) out[k]=masteryData[k]; }); return out; }
    function nbLevelGrade(kid){ return G.grade[kid]||null; }
    function nbSetupRowHtml(kid){ return '<div id="nbsetup-row">BASE</div>'; }
    let masteryKid="robin"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    ${CMAP}
    ${GATE}
    ${block}
    ${CADD}
    saAfterDrill=function(kid){ G.sa++; return 7; }; saMomDayHtml=function(){ return "SA"; };   // the stage step's own two (they live in the units code above): stand-ins, to see the chain
    ${GRU}
    ${BLK}
    return { STARTER_UNITS, gruRows, _ustCards, ufAll, ufPlan, ufLook, ufGrade, ufOn, ufSet, ufSkip, ufUp, ufNow, ufAfterDrill, ufRowHtml, ufMomDayHtml, ufLearning, UF_READ, UF_FIRST, UF_CAP, UF_DAYS,
      row:(k)=>nbSetupRowHtml(k), after:(k)=>saAfterDrill(k), momDay:()=>saMomDayHtml(), units:()=>unitStudies };`)(G, db, window);
  w.G = G; return w;
}
const names = (l) => l.map((p) => p.name);

(async () => {
  console.log("1. the block");
  ok(once(HTML, "// UNITFEED_START") && once(HTML, "// UNITFEED_END\n"), "one UNITFEED block");
  ok(HTML.indexOf("// GRADEUNITS_END\n") < HTML.indexOf("// UNITFEED_START") && HTML.indexOf("// UNITFEED_START") < HTML.indexOf("// NBAMPATH_START"), "after GRADEUNITS, before the About Me path");
  ok(/Andrew 2026-12-23/.test(BLK), "dated, in his words");
  const C = code(BLK);
  ok(!/\b(confirm|alert|prompt)\(/.test(C), "no dialog");
  ok(HTML.indexOf("\u{1F500}") < 0, "no 🔀");
  const refs = C.match(/db\.ref\([^)]*\)/g) || [];
  ok(refs.length === 3 && refs.every((r) => /unitFeed\/|unitStudies\/"\+p\.id/.test(r)), "writes: a field of this child's unitFeed, or the create-only add of a unit", refs);
  ok(/db&&!_dryRun\(\)/.test(C), "writes only with db && !_dryRun()");
  const fx = require("./test_fixtures/unit_feed_out.js");
  ok(fx.out(HTML).indexOf("UNITFEED") < 0 && fx.out(HTML).length === HTML.length - BLK.length && fx.out(fx.out(HTML)) === fx.out(HTML), "the fixture takes the block out");
  ["ufSet", "ufSkip", "ufUp", "ufNow", "ufRowHtml", "ufMomDayHtml"].forEach((f) => { const i = C.indexOf("function " + f + "("); ok(/momHere\(\)/.test(C.slice(i, i + 260)), f + " is Mom only"); });

  console.log("2. the line-up");
  let w = boot();
  const sam = w.ufPlan("sam").list;
  ok(sam.length >= 8, "a 2nd grader with nothing has a line-up", names(sam));
  const firstDecks = sam.slice(0, 6).map((p) => p.decks[0]);
  ok(JSON.stringify(firstDecks) === JSON.stringify(w.UF_FIRST), "bigger adding, first grammar, measuring, calendar, clock, money come first", firstDecks);
  ok(sam.every((p) => !p.decks.some((d) => w.UF_READ.indexOf(d) >= 0)), "no reading unit is on it");
  const readIds = w.gruRows().filter((r) => w._ustCards(r.u, 1).some((c) => w.UF_READ.indexOf(c._dk) >= 0)).map((r) => r.id);
  ok(readIds.length >= 4 && sam.every((p) => readIds.indexOf(p.id) < 0), "the reading units of the button are the ones left out", readIds);
  ok(sam.every((p) => p.stage >= 1 && p.what && p.add === true), "each has a stage and plain words");
  ok(w.ufPlan("own").list.length === sam.length, "a child with a notebook of their own gets it too");
  ok(w.ufPlan("pat").list.length === 0 && w.ufGrade("pat") === "", "not a 3rd grader");
  ok(w.ufPlan("guess").list.length === 0 && w.ufGrade("guess") === "?", "not on a guessed grade");
  const r1 = w.ufPlan("robin").list, m2 = sam.find((p) => p.decks[0] === "Measuring"), m1 = r1.find((p) => p.decks[0] === "Measuring");
  ok(m1.stage === 1 && m2.stage === 3, "the stage fits the grade (measuring: 1st at 1, 2nd at 3)");
  const cal = sam.find((p) => p.decks[0] === "Calendar");
  w = boot({ mastery: { sam: [{ id: "x", subject: "Calendar", prompt: "Monday", status: "introduction" }] } });
  ok(!w.ufPlan("sam").list.some((p) => p.id === cal.id), "a deck the child has a card in is left out");
  const U = {}; U[cal.id] = Object.assign(boot().STARTER_UNITS[cal.id](), { enrolled: { sam: true }, kidStage: { sam: { stage: 2 } } });
  w = boot({ units: U });
  ok(!w.ufPlan("sam").list.some((p) => p.id === cal.id) && w.ufPlan("robin").list.some((p) => p.id === cal.id && p.add === false), "a unit the child is in is left out; another child still has it");

  console.log("3. the switch");
  w = boot();
  ok(!w.ufOn("sam") && w.ufLook("sam", Date.now()) === null, "off until Mom turns it on");
  w.after("sam"); await tick();
  ok(w.G.writes.length === 0 && w.G.tx.length === 0 && w.G.sa === 1, "off: a drill starts nothing (the stage step still runs)");
  w.G.mom = false; w.ufSet("sam", true); ok(!w.ufOn("sam") && !w.G.writes.length, "not Mom: no switch");
  w.G.mom = true; const t0 = Date.now(); w.ufSet("sam", true);
  ok(w.ufOn("sam") && w.G.writes.length === 2 && w.G.writes[0][1] === "notebookSettings/sam/unitFeed/lastAt" && w.G.writes[1][1] === "notebookSettings/sam/unitFeed/on" && w.G.writes[1][2] === true, "on: two fields of this child's unitFeed", w.G.writes);
  const L0 = w.ufLook("sam", t0);
  ok(L0 && L0.kind === "wait" && L0.days === 7 && L0.next.id === sam[0].id, "the first unit is a week away");
  w.ufSet("sam", false);
  ok(!w.ufOn("sam") && w.G.writes[2][0] === "remove" && w.G.writes[2][1] === "notebookSettings/sam/unitFeed/on", "off: the one field is removed");

  console.log("4. by itself after a drill");
  const now = Date.now();
  w = boot({ ns: { sam: { unitFeed: { on: true, lastAt: now - 6 * DAY } } } });
  ok(w.after("sam") === 7, "the wrapped drill step still returns the stage step's answer"); await tick();
  ok(w.G.tx.length === 0 && w.G.writes.length === 0, "6 days: nothing yet");
  w = boot({ ns: { sam: { unitFeed: { on: true, lastAt: now - 7 * DAY } } } });
  ok(w.ufLook("sam", now).kind === "due", "7 days: due");
  w.after("sam"); await tick(); await tick(); await tick();
  ok(w.G.tx[0][0] === "notebookSettings/sam/unitFeed/lastAt" && w.G.tx[0][1] >= now, "the week is claimed first, by a transaction on lastAt", w.G.tx);
  ok(w.G.tx.length === 2 && w.G.tx[1][0] === "unitStudies/" + sam[0].id && w.G.tx[1][1] === "created", "the unit is added only when not there");
  const u0 = w.units()[sam[0].id];
  ok(u0 && u0.enrolled.sam === true && u0.kidStage.sam.stage === sam[0].stage, "the child is started at the grade's stage");
  const paths = w.G.writes.map((x) => x[1]);
  ok(paths.indexOf("unitStudies/" + sam[0].id + "/enrolled/sam") >= 0 && paths.indexOf("mastery/sam") >= 0, "the Units tab's own writes", paths);
  ok(paths.every((p) => /^(mastery\/sam(_|$)|unitStudies\/[^/]+\/(kidStage|enrolled)\/sam$|notebookSettings\/sam\/unitFeed\/lastId$)/.test(p)), "every write is this child's, one place at a time", paths);
  ok(w.G.ns.sam.unitFeed.lastId === sam[0].id && w.G.ns.sam.unitFeed.lastAt >= now, "the last start is remembered");
  ok(w.G.masteryData.sam.length > 0, "the first cards are in the child's drills");
  const L1 = w.ufLook("sam", Date.now());
  ok(L1.kind === "wait" && L1.days === 7 && L1.next.id === sam[1].id, "the next one is a week away", L1);
  const nW = w.G.writes.length; w.after("sam"); await tick();
  ok(w.G.writes.length === nW && w.G.tx.length === 2, "a second drill the same day starts nothing");
  ok(w.G.toasts.length === 1 && /Sam: /.test(w.G.toasts[0]), "Mom's device says so");

  console.log("5. it waits");
  const many = []; for (let i = 0; i < 8; i++) many.push({ id: "z" + i, subject: "Zed", prompt: "z" + i, status: "introduction" });
  w = boot({ ns: { sam: { unitFeed: { on: true, lastAt: now - 9 * DAY } } }, mastery: { sam: many } });
  ok(w.ufLearning("sam") === 8 && w.ufLook("sam", now).kind === "cards", "8 cards still being learned: it waits");
  w.after("sam"); await tick(); ok(!w.G.tx.length && !w.G.writes.length, "and nothing starts");
  ok(w.ufLook("sam", now).days === 5 && /or in 5 days at the latest/.test(w.row("sam")) && /8 cards still being learned/.test(w.row("sam")), "the card says why it waits, and for how long at the most");
  w.G.ns.sam.unitFeed.lastAt = now - 14 * DAY; ok(w.ufLook("sam", now).kind === "due", "one extra week at most: after 14 days it goes, cards or not");
  w.G.ns.sam.unitFeed.lastAt = now - 13 * DAY; ok(w.ufLook("sam", now).kind === "cards" && w.ufLook("sam", now).days === 1, "day 13: still waiting, 1 day left");
  w.G.ns.sam.unitFeed.lastAt = now - 9 * DAY;
  many.pop(); ok(w.ufLook("sam", now).kind === "due", "7: it goes");
  w = boot({ ns: { sam: { unitFeed: { on: true, lastAt: now - 9 * DAY }, readFlow: { lastAt: now } } } });
  ok(w.ufLook("sam", now).kind === "reading", "a reading unit started today: tomorrow"); w.after("sam"); await tick(); ok(!w.G.tx.length, "nothing starts");
  w.G.ns.sam.readFlow.lastAt = now - DAY; ok(w.ufLook("sam", now).kind === "due", "the reading unit was yesterday: it goes");
  for (const o of [{ ready: false }, { uready: false }, { dry: true }, { noDb: true }]) {
    w = boot(Object.assign({ ns: { sam: { unitFeed: { on: true, lastAt: now - 9 * DAY } } } }, o));
    ok(w.ufAfterDrill("sam") === false && !w.G.tx.length && !w.G.writes.length, "nothing by itself: " + JSON.stringify(o));
  }
  w = boot({ ns: { sam: { unitFeed: { on: true, lastAt: now - 9 * DAY } } }, lose: true });
  w.after("sam"); await tick(); await tick();
  ok(w.G.tx.length === 1 && w.G.tx[0][1] === "left" && !w.G.writes.length && !w.units()[sam[0].id], "another device claimed the week: nothing here");
  w = boot({ ns: { sam: { unitFeed: { on: true, lastAt: now - 9 * DAY } } }, taken: [sam[0].id] });
  w.after("sam"); await tick(); await tick(); await tick();
  ok(w.G.writes.length === 1 && w.G.writes[0][1] === "notebookSettings/sam/unitFeed/lastAt" && w.G.writes[0][2] === now - 9 * DAY, "the unit could not be added: the week is given back", w.G.writes);

  console.log("6. Mom's say");
  w = boot({ ns: { sam: { unitFeed: { on: true, lastAt: now } } } });
  w.ufSkip("sam", sam[0].id, true);
  let pl = w.ufPlan("sam");
  ok(pl.list[0].id === sam[1].id && pl.skipped.length === 1 && w.G.writes[0][1] === "notebookSettings/sam/unitFeed/skip/" + sam[0].id && w.G.writes[0][2] === true, "Skip: one field; the next unit is first");
  w.ufSkip("sam", sam[0].id, false); pl = w.ufPlan("sam");
  ok(pl.list[0].id === sam[0].id && !pl.skipped.length && w.G.writes[1][0] === "remove", "Put back");
  w.ufUp("sam", sam[2].id); pl = w.ufPlan("sam");
  ok(pl.list[1].id === sam[2].id && pl.list[2].id === sam[1].id && w.G.writes[2][1] === "notebookSettings/sam/unitFeed/order" && Array.isArray(w.G.writes[2][2]), "▲ moves a unit up one place");
  w.ufUp("sam", pl.list[0].id); ok(w.G.writes.length === 3, "the first one cannot go higher");
  const nR = w.G.renders; w.G.writes.length = 0;
  ok(w.ufNow("sam") === true, "Start today"); await tick(); await tick();
  ok(w.units()[sam[0].id] && w.units()[sam[0].id].enrolled.sam === true && w.G.ns.sam.unitFeed.lastId === sam[0].id && w.G.renders > nR, "starts the first unit in line and restarts the week");
  ok(w.ufLook("sam", Date.now()).days === 7, "the next one is a week from today");
  w = boot({ ns: { sam: { unitFeed: { on: true, lastAt: now } } }, mom: false });
  ok(w.ufNow("sam") === false && !w.G.writes.length && !w.G.tx.length, "not Mom: no start today");
  w = boot({ ns: { sam: { unitFeed: { on: true, lastAt: now } } }, dry: true });
  w.ufNow("sam"); w.ufSkip("sam", sam[3].id, true); await tick();
  ok(!w.G.writes.length && !w.G.tx.length, "dry run: nothing is written");

  console.log("7. the card and Mom's Day");
  w = boot();
  let h = w.row("sam");
  ok(h.indexOf("BASE") > 0 && h.indexOf("BASE") < h.indexOf('id="gradeunits-row"') && h.indexOf('id="gradeunits-row"') < h.indexOf('id="unitfeed-row"') && h.indexOf('id="unitfeed-row"') > 0, "the card sits under the 🌱 button");
  ok(/One new unit a week/.test(h) && /aria-pressed="false"/.test(h) && /You do not have to start them/.test(h) && h.indexOf(sam[0].name.replace(/&/g, "&amp;")) > 0, "off: says what it does and what is in line");
  ok(w.row("pat").indexOf("unitfeed-row") < 0, "nothing for a 3rd grader");
  ok(/Set Guess’s Grade above first/.test(w.row("guess")), "a guessed grade: set the grade first");
  w.G.mom = false; ok(w.ufRowHtml("sam") === "" && w.ufMomDayHtml() === "", "not Mom: no card, no line"); w.G.mom = true;
  w = boot({ ns: { sam: { unitFeed: { on: true, lastAt: now - 5 * DAY, skip: {} } } } });
  w.ufSkip("sam", sam[1].id, true); h = w.row("sam");
  ok(/aria-pressed="true"/.test(h) && /starts in 2 days/.test(h) && (h.match(/class="uf-item"/g) || []).length === sam.length - 1 && /Put back/.test(h) && />Start [^<]+ today</.test(h), "on: when the next one starts, the list, Skip, Put back, Start today");
  ok(!/overflow(-y)?:\s*(auto|scroll)/.test(BLK), "no scrolling box (the page keeps its place through renderAll)");
  let md = w.momDay();
  ok(md.indexOf("SA") === 0 && /id="uf-note"/.test(md) && /<b>Sam<\/b>/.test(md) && /starts in 2 days/.test(md), "Mom's Day: starts in 2 days", md);
  w.G.ns.sam.unitFeed.lastAt = now - 4 * DAY; ok(w.momDay() === "SA", "more than 2 days away: no line");
  w = boot({ ns: { sam: { unitFeed: { on: true, lastAt: now - 8 * DAY } } } });
  w.after("sam"); await tick(); await tick(); await tick(); md = w.momDay();
  ok(/started by itself\./.test(md) && md.indexOf(sam[0].name.replace(/&/g, "&amp;")) > 0, "Mom's Day: what just started", md);
  w = boot(); ok(w.momDay() === "SA", "switch off: no line");

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
