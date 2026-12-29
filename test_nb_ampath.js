// 🙋 NBAMPATH — the About Me path, the first notebook-only pathway (phase 5 of the notebook master plan, 2026-12-11; Andrew's
// "go with all of it" 2026-12-15). Run: node test_nb_ampath.js   (page fit: uses Playwright's Chromium when it can, else skips)
//  (a) the marks: one NBAMPATH block in notebooks.js, after generate() (+ its call in generate and its export line) and one in index.html (+ the
//      Level line and the personal-info line); no kid / family name; writes only one field of notebookSettings/<kid>/aboutMePath,
//      Mom only, through db && !_dryRun(); no 🔀
//  (b) off, nothing saved, or no app hook → every notebook byte for byte as before (paper and tablet)
//  (c) the steps and the answers read from the personal info (lines, one line with commas, a list, nothing)
//  (d) the page for each step: the step shown big (none on the last step), traced only for the young, a box a school day,
//      earlier steps from memory, the answers only in the parent guide on the last step, the tablet tag, the app hook
//  (e) the Notebook tab card's code in a sandbox: Mom-only, one field per write, step bounds, ➡ Next step, dry run, the hook
//  (f) the control chain takes it out of index.html (test_fixtures/nb_ampath_out.js)
//  (g) page fit: no About Me page overflows its sheet
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
// 🌱 LIBUNITRULE (2026-12-23, test_lib_unit_rule.js): the 1st–2nd pages that wait for a unit are taken out of notebooks.js first
// ✏️ WRITEPATH (2026-12-24, test_writing_path.js): the Writing path card hangs itself under this card from its own block — taken out of index.html first
// 🎤 MEMPATH (2026-12-24, test_mem_path.js): the Memory Path wraps amAppend and the card, so it is taken out of both files first
const MEMFX = require("./test_fixtures/mem_path_out.js");
const SRC = require("./test_fixtures/lib_unit_rule_out.js").nb(MEMFX.nb(rd("notebooks.js"))), IX = require("./test_fixtures/plan_path_out.js").out(require("./test_fixtures/writing_path_out.js").out(MEMFX.out(rd("index.html"))));   // 🗓️ PLANPATH (2026-12-28) hangs its card under this one too: taken out first
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };
const J = (x) => JSON.stringify(x);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const count = (s, x) => s.split(x).length - 1;

// ── (a) the marks ──────────────────────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const nS = "  // NBAMPATH_START", nE = "  // NBAMPATH_END\n", nA = SRC.indexOf(nS), nB = SRC.indexOf(nE);
ok("notebooks.js: one NBAMPATH block, right after generate()", nA > 0 && nB > nA && count(SRC, "NBAMPATH_START") === 1 && SRC.lastIndexOf("  function generate(kid, ctx) {", nA) > 0 && SRC.indexOf("  // ── PDF export", nB) === nB + nE.length);
const NBLK = SRC.slice(nA, nB + nE.length);
const nbMarked = (SRC.slice(0, nA) + SRC.slice(nB + nE.length)).split("\n").filter((l) => /NBAMPATH/.test(l));
ok("two marked lines outside it: the call in generate (after the Thinking puzzles) and the export", nbMarked.length === 2 && /out = rsAppend\(ctx, out\);[^\n]*\n    out = amAppend\(kid, ctx, out\);/.test(SRC) && /aboutMePath: AM_PATH,/.test(nbMarked.join("\n")), nbMarked);
const BASE = (SRC.slice(0, nA) + SRC.slice(nB + nE.length)).split("\n").filter((l) => !/NBAMPATH/.test(l)).join("\n");
ok("cut out, notebooks.js has no trace of it", !/amAppend|AM_PATH|AM_STEPS|haAmPathOf/.test(BASE));
ok("the block dates the plan and Andrew's word", /2026-12-11/.test(NBLK) && /phase 5/.test(NBLK) && /2026-12-15/.test(NBLK));
ok("no kid or family name in either block's code", !NAMES.test(code(NBLK)));
ok("notebooks.js block: no DOM, no Firebase, reads the app only through window.haAmPathOf", !/db\.ref|firebase|document\.|getElementById/i.test(code(NBLK)) && (code(NBLK).match(/window\.[A-Za-z]+/g) || []).every((w) => w === "window.haAmPathOf"));
const iS = "// NBAMPATH_START", iE = "// NBAMPATH_END\n", iA = IX.indexOf(iS), iB = IX.indexOf(iE);
ok("index.html: one NBAMPATH block", iA > 0 && iB > iA && count(IX, "NBAMPATH_START") === 1);
const IBLK = IX.slice(iA, iB + iE.length);
ok("index.html block: no kid or family name", !NAMES.test(code(IBLK)));
const refs = IBLK.match(/db\.ref\([^)]*\)/g) || [];
ok("index.html block: one Firebase path, a single field of notebookSettings/<kid>/aboutMePath", J(refs) === J(['db.ref("notebookSettings/"+kid+"/aboutMePath/"+field)']) && /if\(typeof db!=="undefined"&&db&&!_dryRun\(\)\)\{ const r=db\.ref/.test(IBLK) && /if\(!momHere\(\)\|\|!kid\|\|\["on","step"\]\.indexOf\(field\)<0\) return false;/.test(IBLK));
const ixMarked = (IX.slice(0, iA) + IX.slice(iB + iE.length)).split("\n").filter((l) => /NBAMPATH/.test(l));
ok("two marked lines outside it: the Customize card's Level and the personal-info form", ixMarked.length === 2 && /level:\(L\?L\.levels:""\)[^\n]*nbAmPathCardHtml\(kid\)/.test(ixMarked.join("\n")) && /const nbAamOn=[^\n]*nbAmPathOn\(sel\)/.test(ixMarked.join("\n")), ixMarked.length);
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);

// ── loading ────────────────────────────────────────────────────────────────────────────────────────────────
const TYPES = { ben: "lib12", sam: "lib78", zara: "g4" };
const load = (s, hook) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; if (hook) w.haAmPathOf = hook; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), OLD = load(BASE);
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const PI = { name: "Ari Bell Example", address: "12 Oak Lane\nSpringfield, IL 62701", mom_phone: "555-201-0100", dad_phone: "555-201-0199" };
const ctxFor = (kid, extra) => Object.assign({ nbKidName: kid, kidName: kid.charAt(0).toUpperCase() + kid.slice(1), grade: "", weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: [] }, extraPages: {}, personal: kid === "lucy" ? Object.assign({}, PI, { address: PI.address.split("\n") }) : PI }, extra || {});   // the app hands the 1st-grade notebook its address as a list
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") + "\n<<C>>" + J([o.readingCursor, o.numberLadderCursor, o.reasoningLadderCursor, o.warnings]) : "null");
const gen = (N, kid, extra) => { try { return both(N.generate(kid, ctxFor(kid, extra))); } catch (e) { return "THROW " + e.message; } };

// ── (b) off = before ──────────────────────────────────────────────────────────────────────────────────────
console.log("(b) off, nothing saved, or no hook → byte for byte");
const KIDS = Object.keys(NB.GENERATORS).concat(["zed", "ben", "sam", "zara"]);
for (const kid of KIDS) for (const extra of [{}, { aboutMePath: { on: false, step: 3 } }, { aboutMePath: null }, { nbPageTags: true }]) {
  const a = gen(NB, kid, extra), b = gen(OLD, kid, extra);
  ok(kid + " " + J(extra) + ": as before", a === b && !/^THROW/.test(a), [a.length, b.length]);
}
const OFFHOOK = load(SRC, () => null);
ok("a hook that says off → as before", ["ben", "lucy", "zed"].every((k) => gen(OFFHOOK, k, {}) === gen(OLD, k, {})));

// ── (c) steps and answers ─────────────────────────────────────────────────────────────────────────────────
console.log("(c) the steps and the answers");
const P = NB.aboutMePath;
ok("six steps: first name, whole name, phone, street, town, all from memory", J(P.steps.map((s) => s.key)) === J(["first", "full", "phone", "street", "town", "all"]) && P.steps.every((s, i) => s.n === i + 1 && s.emoji && s.label));
ok("address on two lines", J(P.answers(PI)) === J({ first: "Ari", full: "Ari Bell Example", phone: "555-201-0100", street: "12 Oak Lane", town: "Springfield, IL 62701" }));
ok("address on one line with commas → street, then the rest", J(P.answers({ name: "Ari", address: "12 Oak Lane, Springfield, IL 62701" })) === J({ first: "Ari", full: "Ari", phone: "", street: "12 Oak Lane", town: "Springfield, IL 62701" }));
ok("address as a list (the 1st-grade notebook's shape); only a second phone → that one", J(P.answers({ name: " Ari ", address: ["12 Oak Lane", "Springfield"], dad_phone: "555" })) === J({ first: "Ari", full: "Ari", phone: "555", street: "12 Oak Lane", town: "Springfield" }));
ok("nothing saved → every answer empty", J(P.answers(null)) === J({ first: "", full: "", phone: "", street: "", town: "" }));

// ── (d) the pages ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(d) the page for each step");
const amOf = (h) => { const i = h.lastIndexOf('<div class="page"', h.indexOf('data-am="1"')); if (h.indexOf('data-am="1"') < 0) return ""; return i < 0 ? "" : h.slice(i, h.indexOf("</body>", i) < 0 ? undefined : h.indexOf("</body>", i)); };
for (let n = 1; n <= 6; n++) {
  const o = NB.generate("ben", ctxFor("ben", { grade: "2nd Grade", aboutMePath: { on: true, step: n } })), pg = amOf(o.student), key = amOf(o.parent), st = P.steps[n - 1];
  const plain = NB.generate("ben", ctxFor("ben", { grade: "2nd Grade" }));
  ok("step " + n + ": one page at the end of the student notebook, one in the parent guide", count(o.student, 'data-am="1"') === 1 && count(o.parent, 'data-am="1"') === 1 && o.student.lastIndexOf('<div class="page"') === o.student.indexOf('<div class="page" data-am="1"'));
  ok("step " + n + ": everything before it is the notebook as built", o.student.indexOf(plain.student.slice(plain.student.indexOf("<body"), plain.student.lastIndexOf("</body>")).trim().slice(0, 4000)) >= 0);
  ok("step " + n + ": its title and 'Step " + n + " of 6'", pg.indexOf(st.label.replace(/’/g, "’")) >= 0 && pg.indexOf("Step " + n + " of 6") >= 0);
  ok("step " + n + ": a tick box for each of the 5 school days", (pg.match(/width:22px;height:22px;margin:4px auto 0;/g) || []).length === 5);
  if (n < 6) {
    const want = P.answers(PI)[st.key];
    ok("step " + n + ": the answer shown big, traced (2nd grade)", pg.indexOf('<div class="am-model">' + want + "</div>") >= 0 && /class="am-trace"/.test(pg));
    ok("step " + n + ": earlier steps written from memory, no answers shown for them", (pg.match(/🔁 Keep it fresh/g) || []).length === (n > 1 ? 1 : 0) && P.steps.slice(0, n - 1).every((s) => pg.indexOf(s.label) >= 0) && P.steps.slice(0, n - 1).every((s) => s.key === st.key || pg.indexOf(P.answers(PI)[s.key]) < 0 || P.answers(PI)[st.key].indexOf(P.answers(PI)[s.key]) >= 0));
  } else {
    const A = P.answers(PI);
    ok("step 6: no answer anywhere on the student page; four lines to fill from memory", [A.full, A.phone, A.street, A.town].every((v) => pg.indexOf(v) < 0) && /No peeking/.test(pg) && !/am-model|am-trace/.test(pg));
  }
  ok("step " + n + ": the parent page has every answer to check against, and how to move on", ["Ari Bell Example", "555-201-0100", "12 Oak Lane", "Springfield, IL 62701"].every((v) => key.indexOf(v) >= 0) && /Next step/.test(key) && /Not for the child/.test(key));
}
const old7 = amOf(NB.generate("sam", ctxFor("sam", { grade: "7th Grade", aboutMePath: { on: true, step: 4 } })).student);
ok("7th grade: shown and written, not traced, no drawing box", /am-model/.test(old7) && !/am-trace/.test(old7) && !/🎨 Draw/.test(old7));
const young = amOf(NB.generate("zed", ctxFor("zed", { aboutMePath: { on: true, step: 4 } })).student);
ok("no grade (a starter child): traced, with a drawing box", /am-trace/.test(young) && /🎨 Draw your home/.test(young));
const none = amOf(NB.generate("zed", ctxFor("zed", { personal: null, aboutMePath: { on: true, step: 3 } })).student);
ok("nothing saved: a line to fill in with a grown-up, no model, nothing traced", /Ask a grown-up for a grown-up’s phone number/.test(none) && !/am-model|am-trace/.test(none));
const short = amOf(NB.generate("ben", ctxFor("ben", { weekData: { dates: { monday: DATES.monday, wednesday: DATES.wednesday }, tasks: [] }, aboutMePath: { on: true, step: 1 } })).student);
ok("a two-day week: two tick boxes", (short.match(/width:22px;height:22px;margin:4px auto 0;/g) || []).length === 2 && /Mon/.test(short) && /Wed/.test(short) && !/>Tue</.test(short));
ok("a step out of range → step 1", amOf(NB.generate("ben", ctxFor("ben", { aboutMePath: { on: true, step: 99 } })).student).indexOf("Step 1 of 6") >= 0);
const tab = NB.generate("lucy", ctxFor("lucy", { nbPageTags: true, personal: Object.assign({}, PI, { address: ["12 Oak Lane", "Springfield"] }), aboutMePath: { on: true, step: 2 } })).student;
ok("in every notebook (the 1st-grade one here), tagged for the tablet as a week page", /data-am="1"/.test(tab) && /🙋 About Me path/.test(tab) && /Ari Bell Example/.test(amOf(tab)));
ok("every notebook kind prints it: built-in, starter, Pre-K look, library, 4th grade", KIDS.concat([]).every((k) => count(NB.generate(k, ctxFor(k, { aboutMePath: { on: true, step: 2 } })).student, 'data-am="1"') === 1) && count(NB.generate("zed", ctxFor("zed", { notebookTheme: "shark", aboutMePath: { on: true, step: 2 } })).student, 'data-am="1"') === 1);
const HOOK = load(SRC, (k) => (k === "ben" ? { on: true, step: 5 } : null));
ok("the app's hook (window.haAmPathOf) is read when the context has none", /Step 5 of 6/.test(amOf(HOOK.generate("ben", ctxFor("ben")).student)) && HOOK.generate("sam", ctxFor("sam")).student.indexOf('data-am="1"') < 0);
ok("no unescaped info: a name with < > & prints escaped", amOf(NB.generate("ben", ctxFor("ben", { personal: { name: "<b>Al & Co</b>" }, aboutMePath: { on: true, step: 2 } })).student).indexOf("&lt;b&gt;Al &amp; Co&lt;/b&gt;") >= 0);

// ── (e) the card's code in a sandbox ──────────────────────────────────────────────────────────────────────
console.log("(e) the Notebook tab card");
const mk = (mom, dry) => {
  const writes = [], ctx = { notebookSettings: { ben: {} }, momHere: () => mom, _dryRun: () => dry, renderAll: () => { ctx.renders++; }, renders: 0, esc: (s) => String(s), cap: (s) => s.charAt(0).toUpperCase() + s.slice(1),
    HA_LS: { setItem: () => {} }, db: { ref: (p) => ({ set: (v) => writes.push(["set", p, v]), remove: () => writes.push(["remove", p]) }) }, window: { HoweNotebooks: { aboutMePath: P } } };
  vm.createContext(ctx); vm.runInContext(IBLK, ctx); ctx.writes = writes; return ctx;
};
let C = mk(true, false);
C.nbAmPathSetOn("ben", true);
ok("on: one field written, Mom here", J(C.writes) === J([["set", "notebookSettings/ben/aboutMePath/on", true]]) && C.notebookSettings.ben.aboutMePath.on === true && C.renders === 1);
ok("the hook says on, step 1", J(C.window.haAmPathOf("ben")) === J({ on: true, step: 1 }) && C.window.haAmPathOf("sam") === null);
C.nbAmPathNext("ben"); C.nbAmPathNext("ben");
ok("➡ Next step twice → step 3, one field each", J(C.writes.slice(1)) === J([["set", "notebookSettings/ben/aboutMePath/step", 2], ["set", "notebookSettings/ben/aboutMePath/step", 3]]) && C.window.haAmPathOf("ben").step === 3);
C.nbAmPathSetStep("ben", 6); C.nbAmPathNext("ben"); C.nbAmPathSetStep("ben", 7); C.nbAmPathSetStep("ben", 0); C.nbAmPathSetStep("ben", "x");
ok("step 6 is the last: Next does nothing past it, a step out of range is never written", C.writes.length === 4 && C.writes[3][2] === 6);
const card = C.nbAmPathCardHtml("ben");
ok("the card: on, the six steps, this week marked, no Next on the last step", /About Me path/.test(card) && /on — step 6 of 6/.test(card) && (card.match(/nbAmPathSetStep\('ben',\d\)/g) || []).length === 6 && !/nbAmPathNext/.test(card) && /this week/.test(card));
C.nbAmPathSetOn("ben", false);
ok("off: the on field removed, the step kept; the hook says off", J(C.writes[4]) === J(["remove", "notebookSettings/ben/aboutMePath/on"]) && C.notebookSettings.ben.aboutMePath.step === 6 && C.window.haAmPathOf("ben") === null);
ok("off: the card shows only the switch and what it is", !/nbAmPathSetStep/.test(C.nbAmPathCardHtml("ben")) && /off/.test(C.nbAmPathCardHtml("ben")));
const K = mk(false, false); K.nbAmPathSetOn("ben", true); K.nbAmPathNext("ben");
ok("Mom not here: nothing written, no card", K.writes.length === 0 && K.nbAmPathCardHtml("ben") === "" && !K.notebookSettings.ben.aboutMePath);
const D = mk(true, true); D.nbAmPathSetOn("ben", true);
ok("dry run: saved on this device only, nothing to Firebase", D.writes.length === 0 && D.notebookSettings.ben.aboutMePath.on === true);
const W = mk(true, false); W.nbAmPathWrite("ben", "steps", 2); W.nbAmPathWrite("ben", "on", "yes");
ok("only the two fields; anything but true turns it off", J(W.writes) === J([["remove", "notebookSettings/ben/aboutMePath/on"]]));

// ── (f) the control chain ─────────────────────────────────────────────────────────────────────────────────
console.log("(f) the control chain");
const FX = require("./test_fixtures/nb_ampath_out.js"), CH = require("./test_fixtures/control_chain.js");
const outIx = FX.out(IX);
ok("the fixture takes the block and both lines out of index.html", !/NBAMPATH|nbAmPath|haAmPathOf/.test(outIx) && outIx.length < IX.length - IBLK.length + 10);
ok("…and leaves a tree without it alone", FX.out(outIx) === outIx);
ok("it is in the control chain (opted in by its own file)", CH.files().indexOf("nb_ampath_out.js") >= 0 && typeof FX.controlChain === "string");

// ── (g) page fit ──────────────────────────────────────────────────────────────────────────────────────────
console.log("(g) page fit");
let pw = null; try { pw = require("playwright"); } catch (e) { pw = null; }
if (!pw) { console.log("  skip — Playwright not available"); finish(); }
else (async () => {
  let b; try { b = await pw.chromium.launch(); } catch (e) { console.log("  skip — no Chromium: " + e.message.split("\n")[0]); return finish(); }
  const pg = await b.newPage({ viewport: { width: 900, height: 1100 } });
  const worst = [];
  for (const [kid, grade] of [["ben", "2nd Grade"], ["sam", "7th Grade"], ["zed", ""], ["lucy", ""]]) for (let n = 1; n <= 6; n++) {
    const o = NB.generate(kid, ctxFor(kid, { grade, aboutMePath: { on: true, step: n }, personal: Object.assign({}, PI, kid === "lucy" ? { address: ["12345 Very Long Street Name Boulevard Apt 4B", "Springfield, IL 62701"] } : {}) }));
    for (const h of [o.student, o.parent]) {
      await pg.setContent(h, { waitUntil: "load" });
      const ov = await pg.evaluate(() => { const p = document.querySelector('.page[data-am="1"]'); if (!p) return -1; const r = p.getBoundingClientRect(); let m = p.scrollHeight - p.clientHeight; p.querySelectorAll("*").forEach((e) => { const q = e.getBoundingClientRect(); if (q.bottom - r.bottom > m) m = q.bottom - r.bottom; if (q.right - r.right > m) m = q.right - r.right; }); return Math.round(m); });
      worst.push([kid + " " + n, ov]);
    }
  }
  await b.close();
  ok("no About Me page (student or parent, 4 notebooks × 6 steps) overflows its 8.5×11in sheet", worst.every((x) => x[1] >= 0 && x[1] <= 1), worst.filter((x) => x[1] < 0 || x[1] > 1));
  finish();
})();
function finish() { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); }
