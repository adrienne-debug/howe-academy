// 🌱 PKSTART — a new Pre-K / Kindergarten child gets real daily pages, built from the units that are on (Andrew 2026-12-18:
// "could you get all of them started and fixed, please?"; the new-kid walk: "K/Pre-K new kid on Starter gets only Number
// thinking"; his rule: everything in the notebook comes from a unit that is on for the child). Run: node test_pk_start.js
//  (a) the marks: one PKSTART block in notebooks.js (+ its three call lines and its export), one PKSTART_WIRE block in index.html
//      (nothing outside it); neither writes anything; no 🔀; the control chain takes it out of index.html
//  (b) everyone else untouched: with the block taken out, every other child's notebook is byte for byte the same
//  (c) the new child: who gets it, the look, the levels, and one box per unit that is on (page, to-do, recap, cover, guide, places)
//  (d) the Customize card's note, in a sandbox
//  (e) page fit: no card runs off the sheet for any mix of units (Playwright's Chromium when it can, else skipped)
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = rd("notebooks.js"), IX = require("./test_fixtures/pk_units_out.js").out(require("./test_fixtures/place_check_out.js").out(rd("index.html")));   // PLACECHECK (2026-12-25, test_place_check.js) is newer still and wraps the Pre-K / K button: taken out first
      // PKUNITS (2026-12-20, test_pk_units.js) is newer and wraps the note: taken out first
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };
const count = (s, x) => s.split(x).length - 1;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const noStyle = (h) => String(h).replace(/<style[\s\S]*?<\/style>/g, "");
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;

// ── (a) the marks ──────────────────────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const nS = "  // PKSTART_START", nE = "  // PKSTART_END\n", nA = SRC.indexOf(nS), nB = SRC.indexOf(nE);
ok("notebooks.js: one PKSTART block, right after the PREKLEVEL block", nA > 0 && nB > nA && count(SRC, "PKSTART_START") === 1 && SRC.indexOf("  // PREKLEVEL_END\n" + nS) > 0);
const NBLK = SRC.slice(nA, nB + nE.length);
const nbLines = (SRC.slice(0, nA) + SRC.slice(nB + nE.length)).split("\n").filter((l) => /PKSTART/.test(l));
ok("outside the block: the pkSpec line, two lines in generate(), the export", nbLines.length === 4, nbLines.map((l) => l.trim().slice(0, 60)));
ok("the block cites his words and the date, names no child or family in its code, has no 🔀", /2026-12-18/.test(NBLK) && /get all of them started and fixed/.test(NBLK) && !NAMES.test(code(NBLK)) && NBLK.indexOf("\u{1F500}") < 0);
ok("the block writes nothing", !/db\.ref|\.set\(|\.update\(|localStorage|HA_LS/.test(code(NBLK)));
const wS = "// PKSTART_WIRE_START", wE = "// PKSTART_WIRE_END\n", wA = IX.indexOf(wS), wB = IX.indexOf(wE);
ok("index.html: one PKSTART_WIRE block, after NBSETUP (it wraps that row)", wA > 0 && wB > wA && count(IX, "PKSTART_WIRE_START") === 1 && wA > IX.indexOf("// NBSETUP_END\n") && IX.indexOf("// NBSETUP_END\n") > 0 && IX.charAt(wA - 1) === "\n");
const WBLK = IX.slice(wA, wB + wE.length);
ok("the wire block writes nothing and shows no dialog", !/db\.ref|\.set\(|\.update\(|setItem|alert\(|confirm\(|prompt\(/.test(code(WBLK)));
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);
const ixLines = (IX.slice(0, wA) + IX.slice(wB + wE.length)).split("\n").filter((l) => /PKSTART|nbPkStart|haNbStartOf/.test(l));
ok("index.html: nothing outside the block names it (the Customize row is wrapped, not edited)", ixLines.length === 0, ixLines.map((l) => l.trim().slice(0, 60)));
{
  const FX = require("./test_fixtures/pk_start_out.js"), CH = require("./test_fixtures/control_chain.js");
  const OUT = FX.out(IX);
  ok("the fixture takes it out of index.html: no trace, and a tree without it comes back as it is", !/PKSTART|nbPkStart|haNbStartOf/.test(OUT) && FX.out(OUT) === OUT && OUT.length < IX.length);
  ok("it is in the control chain (opted in by its own file)", typeof FX.controlChain === "string" && (typeof CH.files !== "function" || CH.files().indexOf("pk_start_out.js") >= 0));
}

// ── the two builders: this tree, and this tree with PKSTART taken out ──────────────────────────────────────
function load(src, hook) {
  const win = {}; if (hook) win.haNbStartOf = hook;
  const sb = { window: win, console, setTimeout, clearTimeout }; sb.globalThis = sb;
  vm.runInNewContext(src, sb);
  return sb.window.HoweNotebooks;
}
const SRC0 = (SRC.slice(0, nA) + SRC.slice(nB + nE.length)).split("\n").filter((l) => !/PKSTART/.test(l)).join("\n");
const NB = load(SRC), NB0 = load(SRC0);
const dates = { monday: "November 9, 2026", tuesday: "November 10, 2026", wednesday: "November 11, 2026", thursday: "November 12, 2026", friday: "November 13, 2026" };
const mi = (s, ps, x) => ps.map((p) => Object.assign({ subject: s, prompt: String(p), tier: "daily" }, x || {}));
const D = { letters: mi("Letters", ["A", "B", "C", "D", "E", "F"]), lower: mi("Lowercase", ["c", "o", "s", "v"]), numbers: mi("Numbers", [1, 2, 3, 4, 5]), shapes: mi("Shapes", ["Circle", "Square", "Triangle"]),
  colors: mi("Colors", ["Red", "Blue", "Yellow"]), animals: mi("Animals", ["Lion", "Dog", "Cat"]) };
const ALL = ["letters", "numbers", "shapes", "colors", "animals"];
const mk = (keys, extra) => Object.assign({ nbKidName: "Robin", kidName: "Robin", notebookTheme: null, grade: "Pre-K", weekNum: "week30", weekDates: "Nov 9–13, 2026", weekData: { dates, tasks: [] },
  masteryItems: [].concat(...keys.map((k) => D[k])), extraPages: {} }, extra || {});
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const KID = "newkid";

// ── (b) everyone else untouched ────────────────────────────────────────────────────────────────────────────
console.log("(b) everyone else untouched");
{
  const own = Object.keys(NB.GENERATORS);
  ok("there are children with a notebook of their own to check", own.length >= 4, own);
  let diff = [];
  own.forEach((k) => ["Pre-K", "Kindergarten", undefined].forEach((g) => { const c = mk(ALL.slice(0, 2), { grade: g, nbGrade: g });
    let a, b; try { a = NB.generate(k, c); } catch (e) { a = "E:" + e.message; } try { b = NB0.generate(k, mk(ALL.slice(0, 2), { grade: g, nbGrade: g })); } catch (e) { b = "E:" + e.message; }
    if (!same(a, b)) diff.push(k + "/" + g); }));
  ok("a child with a notebook of their own: byte for byte, whatever the grade says", diff.length === 0, diff);
  diff = [];
  const others = { "no grade": mk(ALL, { grade: undefined }), "1st grade": mk(ALL, { grade: "1st Grade" }), "4th": mk(ALL, { grade: "4th Grade" }), "a picked look": mk(["letters"], { notebookTheme: "shark" }),
    "the dinosaur look picked": mk(["letters"], { notebookTheme: "dino" }), "Starter picked on purpose": mk(ALL, { notebookTheme: "" }), "Starter on purpose (theme)": mk(ALL, { theme: "" }),
    "a picked notebook": mk(ALL, { notebookType: "g4" }), "Pre-K, a look, Kindergarten": mk(ALL, { notebookTheme: "construction", grade: "Kindergarten" }) };
  Object.keys(others).forEach((n) => { if (!same(NB.generate(KID, others[n]), NB0.generate(KID, JSON.parse(JSON.stringify(others[n]))))) diff.push(n); });
  ok("no grade, an older grade, a picked look, a picked notebook, 📓 Starter picked on purpose: byte for byte", diff.length === 0, diff);
  ok("Starter picked on purpose stays the Starter (no Pre-K pages)", !NB.generate(KID, mk(ALL, { notebookTheme: "" })).prekTheme && !/Daily Page — /.test(NB.generate(KID, mk(ALL, { notebookTheme: "" })).student));
  ok("an older child never gets it", !NB.generate(KID, mk(ALL, { grade: "2nd Grade" })).prekTheme && NB.startUnits(KID, mk(ALL, { grade: "2nd Grade" })) === null);
}

// ── (c) the new child ──────────────────────────────────────────────────────────────────────────────────────
console.log("(c) the new Pre-K / K child");
const gen = (keys, extra) => NB.generate(KID, mk(keys, extra));
{
  const full = gen(ALL), dino = gen(ALL, { notebookTheme: "dino" });
  ok("all five units on = the picked dinosaur notebook, byte for byte", same(full, dino) && full.prekTheme === "dino" && count(full.student, "Daily Page — ") === 5);
  ok("before: the same child printed the Starter", !NB0.generate(KID, mk(ALL)).prekTheme && !/Daily Page — /.test(NB0.generate(KID, mk(ALL)).student));
  ok("grade words: Pre-K, PreK, Kindergarten, K, and the older grade field (nbGrade)", ["Pre-K", "PreK", "pre k", "Kindergarten", "K"].every((g) => gen(["letters"], { grade: g }).prekTheme === "dino") && gen(["letters"], { grade: undefined, nbGrade: "Pre-K" }).prekTheme === "dino");
  const none = gen([]), ani = gen(["animals"]), parked = gen([], { masteryItems: mi("Letters", ["A"], { status: "parked" }) });
  ok("no unit on (or only Animals, or only parked cards): still the Starter, and the page says how daily pages start", [none, ani, parked].every((o) => !o.prekTheme && /Daily pages start by themselves/.test(o.student) && /Units tab/.test(o.student)));
  ok("before: that line was not there, and nothing else on the Starter page changed", (() => { const b = NB0.generate(KID, mk([])).student; return !/Daily pages start/.test(b) && none.student.replace(/<b>🌱[\s\S]*?<br><br>/, "").length === b.length; })());

  const has = (o) => { const s = noStyle(o.student); return { letter: /Letter of the Day|Trace<br>letter|recap-chip">🔤/.test(s), number: /Number of the Day|Count<br>number|recap-chip">🔢/.test(s),
    shape: /shape-cap">Trace<|Trace<br>shape|recap-chip">⭐/.test(s), color: /color it <span|recap-chip">🎨|class="swatch"/.test(s), abc: /ABC Sing-Along/.test(s),
    cover: ["Letters", "Numbers", "Shapes", "Colors", "My Animal Friends"].filter((l) => s.indexOf('<div class="learn-lab">' + l + "</div>") >= 0) }; };
  const one = { letters: has(gen(["letters"])), numbers: has(gen(["numbers"])), shapes: has(gen(["shapes"])), colors: has(gen(["colors"])) };
  ok("Letters only: the Letter box, its to-do picture, its chip, the ABC page, and nothing else", one.letters.letter && !one.letters.number && !one.letters.shape && !one.letters.color && one.letters.abc && same(one.letters.cover, ["Letters"]), one.letters);
  ok("Numbers only: the Number box and nothing else (no ABC page)", one.numbers.number && !one.numbers.letter && !one.numbers.shape && !one.numbers.color && !one.numbers.abc && same(one.numbers.cover, ["Numbers"]), one.numbers);
  ok("Shapes only: the shape to trace and color in, no color named", one.shapes.shape && !one.shapes.color && !one.shapes.letter && !one.shapes.number && same(one.shapes.cover, ["Shapes"]) && /Shape of the Day/.test(gen(["shapes"]).student) && /Color it in</.test(gen(["shapes"]).student), one.shapes);
  ok("Colors only: the color to name and a box to color, no shape", one.colors.color && !one.colors.shape && !one.colors.letter && !one.colors.number && same(one.colors.cover, ["Colors"]) && /Color of the Day/.test(gen(["colors"]).student) && !/<div class="shape-cell"><svg /.test(gen(["colors"]).student), one.colors);
  const four = has(gen(["letters", "numbers", "shapes", "colors"]));
  ok("everything but Animals: every box, and no My Animal Friends card on the cover", four.letter && four.number && four.shape && four.color && same(four.cover, ["Letters", "Numbers", "Shapes", "Colors"]) && has(gen(ALL)).cover.length === 5, four);
  ok("every page still has the frame: the calendar strip, the name to trace, the closing cards", ALL.slice(0, 4).every((k) => { const s = gen([k]).student; return count(s, "Trace My Name") === 5 && count(s, "Closing Notebook") === 5 && count(s, 'class="dow-strip"') === 5 && count(s, "Daily Page — ") === 5; }));
  ok("the divs still balance on every trimmed notebook", [["letters"], ["numbers"], ["shapes"], ["colors"], ["letters", "colors"], ["numbers", "shapes"], ["lower", "numbers"]].every((ks) => { const s = noStyle(gen(ks).student); return count(s, "<div") === count(s, "</div>"); }));

  const lo = gen(["letters"]), nu = gen(["numbers"]), sh = gen(["shapes"]);
  ok("a place is reported only for a unit that is on (so nothing is saved for the others)", !!lo.letterCursor && !lo.numberCursor && !!nu.numberCursor && !nu.letterCursor && !sh.letterCursor && !sh.numberCursor);
  const g = noStyle(gen(["letters", "colors"]).parent);
  ok("the guide: a plain line with what is on and what is waiting", /These pages come from Robin’s units/.test(g) && /On now: Letters, Colors\./.test(g) && /Waiting: Numbers \(Number of the Day\), Shapes \(Shape of the Day\), Animals \(My Animal Friends\)/.test(g));
  ok("the guide: targets and how-to rows only for what is on", /p-tlab">🔤 /.test(g) && /p-tlab">🎨 /.test(g) && !/p-tlab">🔢 /.test(g) && !/p-tlab">⭐ /.test(g) && !/Animals<\/div>/.test(g) && /p-name">Letter of the Day/.test(g) && !/p-name">Number of the Day/.test(g) && /p-name">Shape &amp; Color/.test(g));
  ok("the guide with every unit on has no such line (it is the picked look's guide)", !/pks-note/.test(gen(ALL).parent));
  ok("the answer is never supplied: the color box names the color to use, as the picked look does, and nothing new", !/answer/i.test(NBLK.replace(/^\s*\/\/.*$/gm, "")));

  const k = gen(["lower", "numbers"], { grade: "Kindergarten" }), ks = noStyle(k.student);
  ok("Kindergarten with Lowercase cards: little letters, find it, teen wording; Kindergarten on the page", k.prekTheme === "dino" && /Circle every c|Circle every o|Circle every s|Circle every v/.test(ks) && /Find<br>it/.test(ks) && /Kindergarten/.test(ks));
  ok("Mom's own level switch still wins", !/Find<br>it/.test(noStyle(gen(["lower"], { grade: "Kindergarten", nbLevel: { nbFindIt: false } }).student)));

  const o = NB.notebookOptions(KID, mk(["letters"])), o0 = NB.notebookOptions(KID, mk([]));
  ok("the Notebook tab: the look row shows the dinosaur look on, every look and 📓 Starter offered, the level switches", o.current === "dino" && o.prek === true && o.looks[0].key === "" && o.looks.some((l) => l.key === "shark") && Array.isArray(o.levels) && o.levels.length === NB.prekLevels.length);
  ok("nothing on: the Notebook tab still shows the Starter", o0.current === "" && o0.prek === false);
  const info = NB.startUnits(KID, mk(["letters", "shapes"]));
  ok("startUnits: on, the look, the grade, each unit with its box", info && info.on === true && info.look === "dino" && info.grade === "Pre-K" && same(info.units.map((u) => u.key + ":" + u.on), ["letters:true", "numbers:false", "shapes:true", "colors:false", "animals:false"]));
  ok("startUnits: nothing on → on:false; not this block's child → null", NB.startUnits(KID, mk([])).on === false && NB.startUnits(KID, mk(ALL, { notebookTheme: "shark" })) === null && NB.startUnits(KID, mk(ALL, { notebookTheme: "" })) === null && NB.startUnits(Object.keys(NB.GENERATORS)[0], mk(ALL)) === null);

  // the app's hook: a caller that hands over only the look and the levels still gets the same answer
  const NBH = load(SRC, (kid) => (kid === KID ? { grade: "Kindergarten", items: D.numbers.concat(D.colors) } : null));
  const viaHook = NBH.notebookOptions(KID, { notebookTheme: null, nbLevel: {} }), noHook = NB.notebookOptions(KID, { notebookTheme: null, nbLevel: {} });
  ok("window.haNbStartOf gives the grade and the cards when the caller has none", viaHook.current === "dino" && viaHook.prek === true && noHook.current === "" && NBH.startUnits(KID, { notebookTheme: null }).grade === "Kindergarten" && NBH.startUnits("other", { notebookTheme: null }) === null);
  ok("with the hook, a saved 📓 Starter pick still stands", NBH.notebookOptions(KID, { notebookTheme: "", nbLevel: {} }).current === "" && NBH.startUnits(KID, { notebookTheme: "" }) === null);
  ok("the plan-only build (the planner) is left alone", (() => { try { const p = NB.generate(KID, mk(["letters"], { planOnly: true })); return !!(p && p.plan) && !p.student; } catch (e) { return false; } })());
}

// ── (d) the Customize card's note ──────────────────────────────────────────────────────────────────────────
console.log("(d) the Customize card's note");
{
  const sb = { window: {}, console, mom: true };
  sb.esc = (v) => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  sb.cap = (k) => k.charAt(0).toUpperCase() + k.slice(1);
  sb.masteryFromApp = () => ({ robin: D.letters.concat(D.colors), sam: [] });
  sb.nbLevelGrade = (k) => (k === "robin" ? { label: "Pre-K", from: "before" } : k === "sam" ? { label: "Kindergarten", from: "family" } : k === "pat" ? { label: "3rd Grade", from: "family" } : null);
  sb.nbGradeOf = () => null; sb.nbThemeOf = () => null; sb.nbLevelOf = () => ({});
  sb.momHere = () => sb.mom;
  const STUCK = '<div id="nbsetup-stuck">a ladder has no level</div>';
  sb.nbSetupRowHtml = (k) => (!sb.mom ? "" : '<div id="nbsetup-row"><div>OLD NOTE</div></div>' + (k === "sam" ? STUCK : ""));
  vm.createContext(sb);
  vm.runInContext(WBLK + "\nthis.nbPkStartNote=nbPkStartNote; this.nbPkStartInfo=nbPkStartInfo; this.row=function(k){ return nbSetupRowHtml(k); };", sb);
  const hook = sb.window.haNbStartOf;
  ok("haNbStartOf reads the grade and the child's cards", hook("robin").grade === "Pre-K" && hook("robin").items.length === D.letters.length + D.colors.length && same(hook("nobody").items, []) && hook("nobody").grade === "");
  sb.window.HoweNotebooks = load(SRC, hook);
  const on = sb.nbPkStartNote("robin"), off = sb.nbPkStartNote("sam");
  ok("a unit on: the note says it is on, what feeds it, what is waiting and how to go back", /Pre-K daily notebook is on/.test(on) && /Letters, Colors\./.test(on) && /Waiting: Numbers, Shapes, Animals\./.test(on) && /📓 Starter/.test(on) && /Look row/.test(on));
  ok("nothing on: the note says what to start", /Kindergarten:/.test(off) && /starts by itself/.test(off) && /Start Letters, Numbers, Shapes or Colors for Sam on the Units tab/.test(off));
  ok("an older child: no note, and the Customize row is the one it was", sb.nbPkStartNote("pat") === "" && sb.row("pat") === '<div id="nbsetup-row"><div>OLD NOTE</div></div>');
  ok("plain words: no code names on screen", !/PKSTART|notebookTheme|masteryItems|undefined|null/.test(on + off));
  ok("the Customize row: the note takes the place of the setup note, and a 'no level yet' warning is kept", sb.row("robin").indexOf(on) > 0 && !/OLD NOTE/.test(sb.row("robin")) && sb.row("sam").indexOf(off) > 0 && sb.row("sam").slice(-STUCK.length) === STUCK);
  sb.mom = false;
  ok("Mom only: nothing for anyone else", sb.row("robin") === "" && sb.row("sam") === "");
}

// ── (e) page fit ───────────────────────────────────────────────────────────────────────────────────────────
(async () => {
  console.log("(e) page fit");
  let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { chromium = null; }
  let browser = null;
  if (chromium) { try { browser = await chromium.launch(); } catch (e) { try { browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || "/opt/pw-browsers/chromium" }); } catch (e2) { browser = null; } } }
  if (!browser) console.log("  SKIPPED - no Chromium here (run on a machine with Playwright to measure)");
  else {
    try {
      const page = await browser.newPage({ viewport: { width: 900, height: 1200 } });
      const combos = [];
      for (let m = 1; m < 16; m++) combos.push(["letters", "numbers", "shapes", "colors"].filter((_, i) => m & (1 << i)));
      combos.push(["lower", "numbers", "colors"], ["lower"]);
      const bad = [];
      for (const ks of combos) {
        const o = NB.generate(KID, mk(ks, { kidName: ks.length % 2 ? "Robin" : "Maximilian", grade: ks.indexOf("lower") >= 0 ? "Kindergarten" : "Pre-K" }));
        await page.setContent(o.student, { waitUntil: "load" });
        const b = await page.evaluate(() => { const out = []; document.querySelectorAll(".page").forEach((p, pi) => { const pr = p.getBoundingClientRect();
          p.querySelectorAll(".card,.bookend,.path-wrap,.todo,.cal-card,.wf-row,.footer,.learn-card").forEach((c) => { const r = c.getBoundingClientRect(); if (r.bottom > pr.bottom + 1 || r.right > pr.right + 1) out.push(pi + ":" + c.className); });
          p.querySelectorAll(".card").forEach((c) => { if (c.scrollHeight > c.clientHeight + 2) out.push(pi + ":inside " + c.className); }); }); return out; });
        if (b.length) bad.push(ks.join("+") + " → " + b.slice(0, 3).join(", "));
      }
      ok("no card runs off its sheet or spills out of itself, for every mix of units (" + combos.length + " notebooks)", bad.length === 0, bad.slice(0, 6));
    } catch (e) { ok("page fit ran", false, String(e && e.message)); }
    await browser.close();
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
