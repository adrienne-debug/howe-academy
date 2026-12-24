// 📝 SPELLIT — a weekly "Spell it" page in the 📚 1st–2nd grade notebook, from the Spelling drill cards (the Word Families Path's
// spell-it side, index.html WFSPELL; Andrew's go 2026-12-23, "go on all"). Made-up kids only.
// Run: node test_spell_it.js   (CHROME_BIN=<chrome> to also measure that the page fits; else Playwright's Chromium when there
// is one, else that part is skipped)
//   1. the block: one, right after LIBREAD_END, dated, no Firebase / DOM / names; two marked lines in generateLibrary
//   2. byte for byte (this tree vs the tree with the block and its lines taken out): no Spelling cards, nothing being learned,
//      My Words already printing them, every other band and every built-in notebook
//   3. a 1st–2nd kid learning Spelling words with no My Words page: one page before End of week, numbered blank lines, never the
//      words; the words are on the parent guide; six at most; the tablet's tag; a reprint is identical
//   4. the page fits (headless Chrome, when there is one)
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const SRC = require("./test_fixtures/spell_path_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));   // 🐝 NB_SPELL34 (2026-12-24, test_spell_path.js) uses this page in the 3rd–4th notebook — taken out first, so this test reads the 1st–2nd page alone
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|sara|sarah|taylor|kenzie|makenzie|dewalt|burris|howe|melanie|david|zuri)\b/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("\n1. The block");
const A = "  // SPELLIT_START", B = "  // SPELLIT_END\n", PREV = "  // LIBREAD_END\n";
const a0 = SRC.indexOf(A), b0 = SRC.indexOf(B);
ok(a0 > 0 && a0 === SRC.indexOf(PREV) + PREV.length && b0 > a0 && SRC.indexOf(A, a0 + 5) < 0, "one SPELLIT block, right after LIBREAD_END");
const BLK = SRC.slice(a0, b0 + B.length);
ok(/2026-12-23/.test(BLK) && /NOTES_notebook_hub_blocks\.md § SPELLIT/.test(BLK) && /test_spell_it\.js/.test(BLK) && /never the words/.test(BLK), "its header: the dated go, the test, the notes pointer, the never-the-words rule");
ok(!/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|localStorage|HA_LS|document\.|window\.|\beval\s*\(/i.test(code(BLK)) && !NAMES.test(code(BLK)) && !/\u{1F500}/u.test(BLK), "no Firebase, storage, DOM or eval; no kid or family name; no shuffle emoji");
const gl0 = SRC.indexOf("  function generateLibrary("), gl1 = SRC.indexOf("\n  }\n", gl0);
const hooks = SRC.slice(gl0, gl1).split("\n").filter((l) => /SPELLIT/.test(l));
ok(hooks.length === 2 && /typeof spItWeek === "function"/.test(hooks[0]) && /^\s*if \(spit\) /.test(hooks[1]), "two marked lines in generateLibrary: one guarded (typeof), one reading its answer", hooks.length);
ok(SRC.replace(BLK, "").split("\n").filter((l) => /SPELLIT|spIt|\bspit\b/.test(l)).length === 2, "named nowhere else in notebooks.js");
ok(fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8").indexOf("\n## SPELLIT\n") > 0, "its section in NOTES_notebook_hub_blocks.md");

const OLDSRC = hooks.reduce((s, l) => s.replace(l + "\n", ""), SRC.replace(BLK, ""));
const TYPES = { b12: "lib12", b34: "lib34", b56: "lib56", b78: "lib78" };
function load(src) { const c = { window: { haNbTypeOf: (k) => TYPES[k] || "" }, console }; vm.createContext(c); vm.runInContext(src, c); return c.window.HoweNotebooks; }
const NEW = load(SRC), OLD = load(OLDSRC);
const DATES = { monday: "Dec 14", tuesday: "Dec 15", wednesday: "Dec 16", thursday: "Dec 17", friday: "Dec 18" };
const card = (subject, prompt, status) => ({ id: subject.slice(0, 3) + "_" + prompt, subject, prompt, status: status || "active", tier: status === "introduction" ? "daily" : "weekly", drop_count: 0 });
const ctxOf = (kid, items, extra) => Object.assign({ nbKid: kid, kidName: "Sam", weekNum: "week15", weekDates: "Dec 14–18, 2026", weekData: { dates: DATES, tasks: [] }, masteryItems: items, letterSounds: {}, extraPages: {} }, extra || {});
const gen = (NB, kid, items, extra) => NB.generate(kid, JSON.parse(J(ctxOf(kid, items, extra))));
const labels = (h) => (h.match(/class="page-label">[^<]*/g) || []).map((s) => s.slice(19));
const PLAIN = [card("Letters", "A"), card("Numbers", "7"), card("Word Families", "at family", "introduction")];
const LEARN = ["cat", "hat", "bat"].map((w) => card("Spelling", w, "introduction")), KNOWN = ["sat", "mat"].map((w) => card("Spelling", w));
const SIGHT = ["the", "of", "to", "in", "is"].map((w) => card("Sight Words", w));

console.log("\n2. Byte for byte where nothing should change");
let same = 0; const diff = [];
const cmp = (kid, items, extra, what) => { if (J(gen(NEW, kid, items, extra)) === J(gen(OLD, kid, items, extra))) same++; else diff.push(what); };
cmp("b12", PLAIN, {}, "1st–2nd, no Spelling cards");
cmp("b12", PLAIN.concat(KNOWN), {}, "1st–2nd, Spelling cards all known, none missed");
cmp("b12", PLAIN.concat(LEARN, SIGHT), {}, "1st–2nd, My Words already prints the Spelling words");
["b34", "b56", "b78"].forEach((k) => cmp(k, PLAIN.concat(LEARN), {}, k));
Object.keys(NEW.GENERATORS).forEach((k) => cmp(k, PLAIN.concat(LEARN), {}, k));
ok(!diff.length, "no Spelling cards, nothing being learned, My Words printing them, the older bands, every built-in notebook: identical (" + same + ")", diff);
const mwOn = gen(NEW, "b12", PLAIN.concat(LEARN, SIGHT)).student;
ok(labels(mwOn).some((x) => /^My Words — /.test(x)) && !labels(mwOn).some((x) => /^Spell It/.test(x)), "with a My Words page the words stay there: no second page");

console.log("\n3. A 1st–2nd kid learning Spelling words");
const out = gen(NEW, "b12", PLAIN.concat(LEARN, KNOWN)), lab = labels(out.student);
const iS = lab.indexOf("Spell It — Week 15");
ok(iS > 0 && lab.filter((x) => /^Spell It/.test(x)).length === 1 && /^End of [Ww]eek/.test(lab[lab.length - 1]) && iS < lab.length - 1, "one Spell It page, before End of week", lab);
const pg = out.student.split('<div class="page-label">').slice(1)[iS].replace(/<\/body>[\s\S]*$/, "");
const text = pg.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");
ok((pg.match(/border-radius:50%/g) || []).length === 3 && />1<\/span>/.test(pg) && />3<\/span>/.test(pg) && !/>4<\/span>/.test(pg), "three numbered rows, one per word being learned");
ok(!/\b(cat|hat|bat|sat|mat)\b/i.test(text), "the child's page never prints a word they must spell", (text.match(/\b(cat|hat|bat|sat|mat)\b/i) || [])[0]);
ok(/A grown-up says each word/.test(text) && /cover it, then again/.test(text) && /Write a sentence with it, then draw it/.test(text), "it says how: listen, write, cover and write again, then a sentence and a drawing");
const gtext = out.parent.replace(/<[^>]+>/g, " ");
ok(/Spell it — say these words one at a time[^.]*: cat, hat, bat\./.test(gtext) && !/sat|mat/.test((gtext.match(/Spell it —[^.]*\./) || [""])[0]), "the parent guide lists the words to say: cat, hat, bat (the known ones are left out)");
const many = ["cat", "hat", "bat", "sat", "mat", "rat", "cap", "map"].map((w) => card("Spelling", w, "introduction"));
const pm = gen(NEW, "b12", PLAIN.concat(many)).student.split('<div class="page-label">').slice(1).find((p) => /^Spell It/.test(p));
ok((pm.match(/border-radius:50%/g) || []).length === 6, "eight being learned → six on the page, in the deck's order");
ok(/data-nb-day="week" data-nb-name="Spell it"/.test(gen(NEW, "b12", PLAIN.concat(LEARN), { nbPageTags: true }).student), "the tablet's tag: a weekly page named Spell it");
ok(J(gen(NEW, "b12", PLAIN.concat(LEARN, KNOWN))) === J(out) && J(Object.keys(out).sort()) === J(Object.keys(gen(OLD, "b12", PLAIN.concat(LEARN, KNOWN))).sort()), "a reprint is identical; nothing new is handed back to save");

console.log("\n4. The page fits");
(async function () {
  const done = () => { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); };
  let chromium = null; const exe = process.env.CHROME_BIN || "";
  try { chromium = require("playwright").chromium; } catch (e) { try { chromium = require("playwright-core").chromium; } catch (e2) { chromium = null; } }
  if (!chromium) { console.log("  (skipped: no Playwright here)"); return done(); }
  let br = null;
  try { br = await chromium.launch(exe ? { executablePath: exe } : {}); } catch (e) { console.log("  (skipped: no Chrome here)"); return done(); }
  try {
    const bad = [];
    for (const [n, name] of [[1, "Sam"], [3, "Sam"], [6, "Bartholomew-Alexander"]]) {
      const h = gen(NEW, "b12", PLAIN.concat(many.slice(0, n)), { kidName: name }).student, head = h.slice(0, h.indexOf("<body>") + 6);
      const p = h.split('<div class="page-label">').slice(1).find((x) => /^Spell It/.test(x)).replace(/<\/body>[\s\S]*$/, "");
      const f = path.join(os.tmpdir(), "spell_it_" + n + ".html"); fs.writeFileSync(f, head + '<div class="page-label">' + p + "</body></html>");
      const page = await br.newPage({ viewport: { width: 900, height: 1200 } }); await page.goto("file://" + f); await page.waitForTimeout(150);
      const r = await page.evaluate(() => { const pg = document.querySelector(".page"), b = pg.querySelector(".body"), pr = pg.getBoundingClientRect(); let over = 0;
        b.querySelectorAll("*").forEach((el) => { const q = el.getBoundingClientRect(); if (q.bottom > pr.bottom + 0.5 || q.right > pr.right + 0.5) over++; });
        return { over, clip: b.scrollHeight - b.clientHeight }; });
      if (r.over || r.clip > 1) bad.push([n, r]);
      if (process.env.SPELL_IT_SHOT && n === 3) await page.locator(".page").screenshot({ path: process.env.SPELL_IT_SHOT });
      await page.close(); fs.unlinkSync(f);
    }
    ok(!bad.length, "1, 3 and 6 words, short and long name: nothing runs past the page", bad);
  } catch (e) { ok(false, "the fit check ran", String(e && e.message)); }
  await br.close(); done();
})();
