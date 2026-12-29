// 🌱 The Notebook tab says which pages are waiting for a unit (NBWAITNOTE; Andrew 2026-12-23, asked "Want a short note on the
// Notebook tab when a page is waiting for its unit? Only the parent guide says so now": "yes sounds great").
// Run: node test_nb_wait_note.js
// What this checks:
//   (a) the marks: notebooks.js NBWAITNOTE right under READWAIT + its export line + one word on LIBUNITRULE's plan line;
//       index.html NBWAITNOTE_WIRE after GRADEUNITS; the fixture takes exactly those out and is on the control chain;
//       nothing written, no DOM, no name
//   (b) the list (notebooks.js waitingPages): the same words the printed parent guide uses, for the notebook as it would be
//       built now; [] for every notebook where nothing waits; it builds nothing and never throws
//   (c) the note (index.html): drawn under the set-up rows only when something waits, each line escaped, a button to the Units
//       tab; the earlier rows are kept as they were; a broken or missing builder draws nothing
// Names, words and cards in here are made up.
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const src = require("./test_fixtures/lib34_rule_out.js").nb(require("./test_fixtures/hs_notebook_out.js").nb(rd("notebooks.js")) /* 🎓 NB_HIGHSCHOOL (2026-12-29, test_nb_highschool.js): taken out first */), IX = rd("index.html"), FX = require("./test_fixtures/nb_wait_note_out.js");   // 🌱 LIB34RULE (2026-12-24, test_lib34_rule.js) adds the 3rd–4th notebook's waiting pages to the list from its own block: taken out first
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const once = (s, x) => { const a = s.indexOf(x); return a >= 0 && s.indexOf(x, a + 1) < 0; };
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const nS = "  // NBWAITNOTE_START", nE = "  // NBWAITNOTE_END\n", nA = src.indexOf(nS), nB = src.indexOf(nE);
ok(nA > 0 && nB > nA && once(src, "// NBWAITNOTE_START") && nA === src.indexOf("  // READWAIT_END\n") + "  // READWAIT_END\n".length, "notebooks.js: one NBWAITNOTE block, right under READWAIT");
const NBLK = src.slice(nA, nB + nE.length), oldSrc = FX.nb(src);
ok(once(src, "    waitingPages: nbWaiting,") && !/nbWaiting|NBWAITNOTE|waitingPages|wait: wait/.test(oldSrc) && FX.nb(oldSrc) === oldSrc && oldSrc.length < src.length, "the fixture takes the block, the export line and the plan line's one word out of notebooks.js; a tree without them is returned as it is");
ok(!/db\.ref|firebase|localStorage|document\.|getElementById|window\./i.test(code(NBLK)) && !/\b(adrienne|andrew|julian|lincoln|ellis|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code(NBLK)), "notebooks.js block: no DOM, no Firebase, no window, no family name");
ok(/2026-12-23/.test(NBLK) && /yes sounds great/.test(NBLK), "it cites the ask and its date");
const iS = "// NBWAITNOTE_WIRE_START", iE = "// NBWAITNOTE_WIRE_END\n", iA = IX.indexOf(iS), iB = IX.indexOf(iE);
ok(iA > 0 && iB > iA && once(IX, iS) && iA > IX.indexOf("// GRADEUNITS_END\n") && IX.indexOf("// GRADEUNITS_END\n") > 0 && once(IX, "nbSetupRowHtml=function(kid){ return nbWaitSetupRow0(kid)+nbWaitNoteHtml(kid); };"), "index.html: one NBWAITNOTE_WIRE block, after GRADEUNITS, adding its note to the end of the set-up row");
const WIRE = IX.slice(iA, iB + iE.length), WC = code(WIRE), oldIX = FX.out(IX);
ok(oldIX === IX.slice(0, iA) + IX.slice(iB + iE.length) && FX.out(oldIX) === oldIX && !/NBWAITNOTE|nbWaitNoteHtml|nbwait-note/.test(oldIX), "the fixture cuts exactly the wire block out of index.html");
ok(require("./test_fixtures/control_chain.js").files().indexOf("nb_wait_note_out.js") >= 0, "the control chain takes it out (test_drill_pause.js)");
ok(!/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|HA_LS|localStorage/.test(WC) && !/🔀/.test(WIRE) && !/https?:\/\//.test(WIRE), "the wire writes nothing: no Firebase, no storage; no 🔀, no outside address");
ok(/2026-12-23/.test(WIRE) && /yes sounds great/.test(WIRE) && !/\b(adrienne|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|dewalt|burris|howe)\b/i.test(WC), "it cites the ask and its date; no child's or family's name in its code");
ok(!/innerHTML|overflow/.test(WC), "it redraws nothing by itself and adds no scrolling box (the card's own redraw keeps its place)");

console.log("(b) the list");
const load = (c, types) => { const w = { haNbTypeOf: (k) => (types || {})[k] || "" }; new Function("window", "document", c)(w, undefined); return w.HoweNotebooks; };
const NB = load(src, { ben: "lib12", cy: "lib34", sam: "lib78", zara: "g4" });
const T = { reading: JSON.parse(rd("ladders/read_and_answer.json")), number: JSON.parse(rd("ladders/number_thinking.json")), reasoning: JSON.parse(rd("ladders/reasoning.json")) };
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const ladFor = (lv, numFrom, off) => { const L = NB.ladders, o = {};
  Object.keys(T).forEach((k) => { const st = { on: !(off && off[k]), lv: lv, lvFrom: k === "number" ? numFrom : "grade", opt: false, cur: null, days: null, wf: null }; o[k] = Object.assign({}, st, { ready: true, next: L.next(L.track(k, T[k]), st, 16, L.perWeek[k]) }); });
  return o; };
const SW = [{ id: "sw1", subject: "Story Words", prompt: "What do we call who a story is about? (character)", status: "introduction" }];
const ctxFor = (kid, grade, lv, numFrom, extra, off) => Object.assign({ nbKidName: kid, kidName: kid[0].toUpperCase() + kid.slice(1), grade: grade, weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: [] }, extraPages: {}, masteryItems: [], units: [], ladders: lv ? ladFor(lv, numFrom, off) : null }, extra || {});
const W = (kid, grade, lv, numFrom, extra, off) => NB.waitingPages(kid, ctxFor(kid, grade, lv, numFrom, extra, off));
{
  const all = W("ben", "1st Grade", "g1", "grade");
  ok(typeof NB.waitingPages === "function" && all.length === 5 && /^🗒️ This Month \(starts with the 📅 Calendar Path\)$/.test(all[0]) && /^📅 Months of the Year \(starts at stage 3/.test(all[1]) && /^🙋 All About Me /.test(all[2]) && /^🔢 the daily Number thinking question /.test(all[3]) && all[4] === "📖 Read and answer (starts with the 📖 Story Words Path)", "📚 1st–2nd, nothing on: the two calendar pages, All About Me, the number question and Read and answer", all);
  const guide = NB.generate("ben", ctxFor("ben", "1st Grade", "g1", "grade")).parent;
  ok(all.every((w) => guide.indexOf(w.replace(/&/g, "&amp;")) >= 0), "each line is word for word what the printed parent guide says");
  const on = W("ben", "1st Grade", "g1", "stage", { calendarPath: { stage: 3 }, aboutMePath: { on: true, step: 2 }, masteryItems: SW });
  ok(Array.isArray(on) && on.length === 0, "the same child with the units on: nothing waits", on);
  const some = W("ben", "1st Grade", "g1", "stage", { calendarPath: { stage: 1 }, masteryItems: SW, extraPages: { allAboutMe: { on: true, days: {} } } });
  ok(some.length === 1 && /Months of the Year/.test(some[0]), "only what still waits is listed (a page Mom set herself is not)", some);
  ok(JSON.stringify(W("lucy", "1st Grade", "g1", "saved")) === JSON.stringify(["📖 Read and answer (starts with the 📖 Story Words Path)"]) && W("lucy", "1st Grade", "g1", "saved", { masteryItems: SW }).length === 0 && W("lucy", "1st Grade", "g1", "saved", {}, { reading: true }).length === 0, "the 1st-grade notebook: Read and answer only, and only while its ladder is on and Story Words is not");
  const none = [["cy", "3rd Grade", "g3"], ["sam", "7th Grade", "g78"], ["zara", "4th Grade", "g4"], ["zed", "1st Grade", "g1"], ["zed", "1st Grade", null], ["lincoln", "", "g5"], ["ellis", "", "g4"], ["julian", "Pre-K", null]].filter(([k, g, lv]) => W(k, g, lv, "grade").length);
  ok(!none.length, "nothing waits in any other notebook (📚 older bands, 🤖 4th grade, the starter, the other children's own, a Pre-K notebook)", none);
  ok(W("ben", "1st Grade", "g1", "grade", { nbShort: true }).length === 0, "nothing is listed for a ⏱ Short practice notebook");
  ok(Array.isArray(NB.waitingPages("ben", null)) && Array.isArray(NB.waitingPages(null, { ladders: 5, extraPages: "x" })) && NB.waitingPages("ben", { masteryItems: "no" }).length >= 0, "odd input gives a list, never a throw");
  const c = ctxFor("ben", "1st Grade", "g1", "grade"), before = JSON.stringify(c); NB.waitingPages("ben", c);
  ok(JSON.stringify(c) === before, "it leaves the context it was given untouched");
}

console.log("(c) the note");
{
  const mk = (list, opt) => { opt = opt || {};
    const box = { window: { HoweNotebooks: opt.noLib ? null : { waitingPages: opt.throws ? () => { throw new Error("x"); } : () => list } }, calls: [],
      esc: (s) => String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), cap: (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1),
      haNbContext: (k) => { box.calls.push(k); return { kid: k }; }, nbSetupRowHtml: (k) => "<div id=\"rows\">ROWS " + k + "</div>" };
    vm.createContext(box); vm.runInContext("var nbSetupRowHtml=this.nbSetupRowHtml;\n" + WIRE + "\nthis.row=nbSetupRowHtml; this.note=nbWaitNoteHtml;", box); return box; };
  const b = mk(["🗒️ This Month (starts with the 📅 Calendar Path)", "📖 Read & answer <b>x</b>"]), h = b.row("ben");
  ok(h.indexOf('<div id="rows">ROWS ben</div>') === 0 && /id="nbwait-note"/.test(h) && b.calls.join() === "ben", "the note comes after the set-up rows, which are kept as they were; the context is read once, for that child");
  ok((h.match(/<li>/g) || []).length === 2 && /<li>🗒️ This Month \(starts with the 📅 Calendar Path\)<\/li>/.test(h) && /<li>📖 Read &amp; answer &lt;b&gt;x&lt;\/b&gt;<\/li>/.test(h), "one line for each waiting page, escaped");
  ok(/Waiting for a unit — not in Ben’s notebook yet/.test(h) && /Each one prints by itself once its unit is started\./.test(h) && /onclick="showTab\('units'\)"[^>]*>Open the Units tab<\/button>/.test(h), "it says whose notebook, that the page prints by itself, and has a button to the Units tab");
  ok(mk([]).row("ben") === '<div id="rows">ROWS ben</div>' && mk(null).row("ben") === '<div id="rows">ROWS ben</div>', "nothing waiting: no note, the rows alone");
  ok(mk(["x"], { noLib: true }).note("ben") === "" && mk(["x"], { throws: true }).note("ben") === "", "a missing or failing builder draws nothing");
  ok((WC.match(/<button/g) || []).length === 1 && /showTab\(\\'units\\'\)/.test(WC) && !/momHere|_dryRun/.test(WC), "its one button only opens a tab (no Mom-only action, nothing to keep inert under ?dryrun=1)");
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
