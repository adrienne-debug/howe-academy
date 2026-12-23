// 📖 🧩 NBLIB_READ — letter teams, word families, blends and syllables reach paper in the 📚 1st–2nd grade notebook (Andrew
// 2026-12-22, "go on all" to the 12/21 readiness list, item 3). Made-up kids only.
// Run: node test_nblib_read.js   (CHROME_BIN=<chrome> to also measure that the pages fit; else Playwright's Chromium or Google
// Chrome on a Mac when there is one, else that part is skipped)
//   1. the block: one, right after NB_ANIMALSTUDY_END, dated, no Firebase / DOM / names; three marked lines in generateLibrary
//   2. byte for byte (this tree vs the tree with the block and its lines taken out): a 1st–2nd kid with none of the four decks,
//      every other library band and every built-in notebook WITH the cards
//   3. a 1st–2nd kid with all four decks: two pages before End of week, the parts in order, the picks follow the drill (learning
//      first, else the newest known), no sight word part, the page never prints a word the child must make, the guide line
//   4. three parts → two pages, one part → one page; a mixed page is named for both; the tablet's tags; reprint identical
//   5. pages fit (headless Chrome, when there is one)
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"), HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|sara|sarah|taylor|kenzie|makenzie|dewalt|burris|howe|melanie|david|zuri)\b/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("\n1. The block");
const A = "  // NBLIB_READ_START", B = "  // NBLIB_READ_END\n", PREV = "  // NB_ANIMALSTUDY_END\n";
const a0 = SRC.indexOf(A), b0 = SRC.indexOf(B);
ok(a0 > 0 && a0 === SRC.indexOf(PREV) + PREV.length && b0 > a0 && SRC.indexOf(A, a0 + 5) < 0, "one NBLIB_READ block, right after NB_ANIMALSTUDY_END");
const BLK = SRC.slice(a0, b0 + B.length);
ok(/2026-12-22/.test(BLK) && /NOTES_notebook_hub_blocks\.md § NBLIB_READ/.test(BLK) && /test_nblib_read\.js/.test(BLK), "its header: the dated ask, the test, the notes pointer");
ok(!/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|localStorage|HA_LS|document\.|window\.|\beval\s*\(/i.test(code(BLK)), "no Firebase, storage, DOM or eval in the block");
ok(!NAMES.test(code(BLK)), "no kid or family name in the block's code", (code(BLK).match(NAMES) || [])[0]);
ok(!/\u{1F500}/u.test(BLK), "no shuffle emoji");
const gl0 = SRC.indexOf("  function generateLibrary("), gl1 = SRC.indexOf("\n  }\n", gl0);
const hooks = SRC.slice(gl0, gl1).split("\n").filter((l) => /NBLIB_READ/.test(l));
ok(hooks.length === 3 && /typeof lbReadWeek === "function"/.test(hooks[0]) && hooks.slice(1).every((l) => /^\s*if \(lbrd\) /.test(l)), "three marked lines in generateLibrary: one guarded (typeof), two reading its answer", hooks.length);
ok(SRC.replace(BLK, "").split("\n").filter((l) => /NBLIB_READ|lbRead|lbrd/.test(l)).length === 3, "named nowhere else in notebooks.js");
ok(fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8").indexOf("\n## NBLIB_READ\n") > 0, "its section in NOTES_notebook_hub_blocks.md");

// ── loading: the app's own lists, this tree and the tree without the block ──
const OLDSRC = hooks.reduce((s, l) => s.replace(l + "\n", ""), SRC.replace(BLK, ""));
const sl = (a, b) => { const i = HTML.indexOf(a), j = HTML.indexOf(b, i); if (i < 0 || j < 0) throw new Error("not found: " + a); return HTML.slice(i, j); };
const LISTS = sl("const LT_STAGES=[", "function _ltCards(){") + sl("const WF_STAGES=[", "function wfWords(") + sl("const BL_STAGES=[", "function blCardName(") +
  sl("const SY_STAGES=[", "function _syDecks(") + sl("const SW_STAGES=[", "function _swDecks(");
const TYPES = { b12: "lib12", b34: "lib34", b56: "lib56", b78: "lib78" };
function load(src, lists) { const c = { window: { haNbTypeOf: (k) => TYPES[k] || "" }, console }; vm.createContext(c); if (lists) vm.runInContext(lists, c); vm.runInContext(src, c); return { NB: c.window.HoweNotebooks, c }; }
const NEWL = load(SRC, LISTS), NEW = NEWL.NB, OLD = load(OLDSRC, LISTS).NB, BARE = load(SRC, "").NB;
const L = vm.runInContext("({ lt: LT_STAGES, wf: WF_STAGES, bl: BL_STAGES, sy: SY_STAGES })", NEWL.c);
const DATES = { monday: "Dec 14", tuesday: "Dec 15", wednesday: "Dec 16", thursday: "Dec 17", friday: "Dec 18" };
const card = (subject, prompt, status) => ({ id: subject.slice(0, 3) + "_" + prompt, subject, prompt, status: status || "active", tier: status === "introduction" ? "daily" : "weekly", drop_count: 0 });
const ctxOf = (kid, items, extra) => Object.assign({ nbKid: kid, kidName: "Sam", weekNum: "week15", weekDates: "Dec 14–18, 2026", weekData: { dates: DATES, tasks: [] }, masteryItems: items, letterSounds: {}, extraPages: {} }, extra || {});
const gen = (NB, kid, items, extra) => NB.generate(kid, JSON.parse(J(ctxOf(kid, items, extra))));
const labels = (h) => (h.match(/class="page-label">[^<]*/g) || []).map((s) => s.slice(19));
const TEAMS = [card("Letter Teams", "th sound"), card("Letter Teams", "ck sound"), card("Letter Teams", "sh sound", "introduction"), card("Letter Teams", "igh sound", "introduction"), card("Letter Teams", "ch sound", "introduction")];
const FAMS = [card("Word Families", "at family", "introduction"), card("Word Families", "ap family", "introduction")];
const BLENDS = [card("Blends", "st blend", "introduction"), card("Blends", "-nd ending", "introduction")];
const SYL = [card("Syllables", "nap·kin", "introduction"), card("Syllables", "Closed syllable", "introduction")];
const SIGHT = [card("Sight Words", "the", "introduction"), card("Sight Words", "said", "introduction")];
const PLAIN = [card("Letters", "A"), card("Numbers", "7"), card("Clock", "3:00", "introduction")];
const ALL = [].concat(PLAIN, TEAMS, FAMS, BLENDS, SYL, SIGHT);

console.log("\n2. Byte for byte where nothing should change");
let same = 0; const diff = [];
const cmp = (kid, items, extra, tag) => { if (J(gen(NEW, kid, items, extra)) === J(gen(OLD, kid, items, extra))) same++; else diff.push(tag); };
["week15", "week16"].forEach((wk) => [{}, { nbPageTags: true }].forEach((m) => {
  const e = Object.assign({ weekNum: wk }, m);
  cmp("b12", PLAIN, e, "lib12 plain " + wk); cmp("b12", PLAIN.concat(SIGHT), e, "lib12 sight only " + wk); cmp("b12", [], e, "lib12 no cards " + wk);
  ["b34", "b56", "b78"].forEach((k) => cmp(k, ALL, e, k + " " + wk));
  Object.keys(NEW.GENERATORS).forEach((k) => cmp(k, ALL, e, k + " " + wk));
}));
ok(!diff.length && same >= 20, "a 1st–2nd kid without the four decks, the older bands and every built-in notebook with them: identical (" + same + " builds)", diff);
ok(J(gen(BARE, "b12", ALL)) === J(gen(load(OLDSRC, "").NB, "b12", ALL)), "no app lists (a print file) → nothing new");

console.log("\n3. A 1st–2nd kid with all four decks");
const out = gen(NEW, "b12", ALL), st = out.student, lab = labels(st), base = labels(gen(OLD, "b12", ALL).student);
const iR = lab.indexOf("Reading Play — Week 15"), iW = lab.indexOf("Word Work — Week 15");
ok(lab.length === base.length + 2 && iR > 0 && iW === iR + 1 && lab[iW + 1] === "End of week — Week 15", "two new pages, Reading Play then Word Work, right before End of week", lab.slice(-4));
ok(J(lab.filter((x, i) => i !== iR && i !== iW)) === J(base), "every other page is where it was");
const pages = st.split('<div class="page-label">').slice(1), pR = pages[iR], pW = pages[iW];
const heads = (p) => (p.match(/<div class="rp-h">[^<]*/g) || []).map((s) => s.slice(18));
ok(heads(pR).length === 3 && /Letter teams/.test(heads(pR)[0]) && /Word family houses/.test(heads(pR)[1]) && /Pick a word from this page/.test(heads(pR)[2]), "Reading Play: letter teams, word family houses, then the sentence box", heads(pR));
ok(heads(pW).length === 3 && /Blends/.test(heads(pW)[0]) && /Syllables/.test(heads(pW)[1]) && /Pick a word from this page/.test(heads(pW)[2]), "Word Work: blends, syllables, then the sentence box", heads(pW));
const big = (p) => (p.match(/class="rp-big[^"]*">[^<]*/g) || []).map((s) => s.replace(/^.*>/, ""));
ok(J(big(pR)) === J(["sh", "igh"]), "the two teams being learned in the drill come first (sh, igh), not the known ones", big(pR));
ok(/Say these too:/.test(pR) && />th<\/span>/.test(pR) && />ck<\/span>/.test(pR), "the known teams are the review chips");
ok(/rp-rime nt-disp">-at</.test(pR) && /rp-rime nt-disp">-ap</.test(pR), "the two families being learned are the houses");
const famWords = []; L.wf.forEach((s) => s.fams.forEach((f) => f[1].forEach((r) => { if (r[0] === "at" || r[0] === "ap") String(r[1]).split(" ").forEach((o) => famWords.push(o + r[0])); })));
const text = (p) => p.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, " ").replace(/#/g, "");
ok(famWords.length >= 8 && famWords.every((w) => !new RegExp("\\b" + w + "\\b").test(text(pR))), "no family word is printed on the child's page (the child makes it)", famWords.filter((w) => new RegExp("\\b" + w + "\\b").test(text(pR))));
const blWords = []; L.bl.forEach((s) => s.fams.forEach((f) => f[1].forEach((r) => { if ((!s.end && r[0] === "st") || (s.end && r[0] === "nd")) String(r[1]).split(" ").slice(0, 3).forEach((w) => blWords.push(w)); })));
ok(blWords.length === 6 && blWords.every((w) => !new RegExp("\\b" + w + "\\b").test(text(pW))), "no blend word is printed whole", blWords.filter((w) => new RegExp("\\b" + w + "\\b").test(text(pW))));
ok(/ww-sword nt-disp">napkin</.test(pW) && !/nap·kin|nap \/ kin/.test(pW), "a syllable word is whole, never split for the child");
ok(!/Sight words —/.test(pR + pW) && !/ww-sight"/.test(pR + pW), "no sight word part here (this notebook prints them already)");
ok(/@font-face\{font-family:'NoTears'/.test(st) && /\.lbr-body \.nt-trace/.test(st) && /\.rp-sec \{/.test(st) && /\.ww-card,/.test(st), "the tracing font and the parts' styles come along");
const gline = (out.parent.match(/Reading and word work — [^<]*/) || [""])[0];
ok(/letter teams sh, igh/.test(gline) && /-at \(/.test(gline) && /blends st \(/.test(gline) && /syllable words napkin|syllable words nap/.test(gline) && /drill cards/.test(gline), "the parent guide names what is on the pages and where it comes from", gline);
ok(!/Reading and word work/.test(gen(OLD, "b12", ALL).parent), "(the old tree has no such line)");
const later = ALL.map((c) => (c.subject === "Letter Teams" || c.subject === "Word Families") ? Object.assign({}, c, { status: "active" }) : c);
const pL = gen(NEW, "b12", later).student.split('<div class="page-label">').slice(1)[iR];
ok(J(big(pL)) === J(["igh", "ch"]) && !/New team/.test(pL), "nothing being learned → the newest known teams, not called new", big(pL));

console.log("\n4. Fewer parts, tags, reprint");
const three = labels(gen(NEW, "b12", [].concat(TEAMS, FAMS, BLENDS)).student), one = gen(NEW, "b12", SYL).student, mixed = gen(NEW, "b12", [].concat(FAMS, BLENDS)).student;
ok(three.filter((x) => /^(Reading Play|Word Work) — /.test(x)).length === 2, "three parts → two pages");
ok(labels(one).filter((x) => /^Word Work — /.test(x)).length === 1 && /lbr-use lbr-solo/.test(one) && /Pick two words from this page/.test(one), "one part → one page, its sentence box asks for two");
ok(labels(mixed).indexOf("Reading and Word Work — Week 15") > 0 && !/Reading Play — Week|Word Work — Week 15/.test(labels(mixed).filter((x) => x !== "Reading and Word Work — Week 15").join("|")), "word families + blends share one page named for both");
const tagged = gen(NEW, "b12", ALL, { nbPageTags: true }).student;
ok(/data-nb-day="week" data-nb-name="Reading play"/.test(tagged) && /data-nb-day="week" data-nb-name="Word work"/.test(tagged), "the tablet's tags: weekly pages named Reading play and Word work");
ok(J(gen(NEW, "b12", ALL)) === J(out), "a reprint is identical");
ok(J(Object.keys(out).sort()) === J(Object.keys(gen(OLD, "b12", ALL)).sort()), "nothing new is handed back to save");

console.log("\n5. The pages fit");
(async function () {
  let chromium = null, exe = process.env.CHROME_BIN || "";
  try { chromium = require("playwright").chromium; } catch (e) { try { chromium = require("playwright-core").chromium; } catch (e2) { chromium = null; } }
  if (!exe && fs.existsSync("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")) exe = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (!chromium) { console.log("  (skipped: no Playwright here)"); return done(); }
  let br = null;
  try { br = await chromium.launch(exe ? { executablePath: exe } : {}); } catch (e) { console.log("  (skipped: no Chrome here)"); return done(); }
  // every team, family, blend and syllable card of the app's own lists, two at a time, alone, and one of each
  const flat = (S, f) => { const o = []; S.forEach((s) => s.fams.forEach((fm) => fm[1].forEach((x) => o.push(f(x, s))))); return o; };
  const teams = flat(L.lt, (x) => x[0] + " sound"), fams = flat(L.wf, (x) => x[0] + " family"), bl = flat(L.bl, (x, s) => s.end ? "-" + x[0] + " ending" : x[0] + " blend"), sy = flat(L.sy, (x) => x[0]);
  const n = Math.max(teams.length, fams.length, bl.length, sy.length); let head = "", pp = [];
  const mk = (items, name) => { const h = gen(NEW, "b12", items, { kidName: name || "Sam" }).student; if (!head) head = h.slice(0, h.indexOf("<body>") + 6);
    h.split('<div class="page-label">').slice(1).filter((p) => /lbr-body/.test(p)).forEach((p) => pp.push('<div class="page-label">' + p.replace(/<\/body>[\s\S]*$/, ""))); };
  const two = (Arr, S, j) => [card(S, Arr[j % Arr.length], "introduction"), card(S, Arr[(j + 1) % Arr.length], "introduction")];
  for (let i = 0; i < n; i++) {
    mk([].concat(teams.slice(0, 8).map((t) => card("Letter Teams", t)), two(teams, "Letter Teams", i), two(fams, "Word Families", i), two(bl, "Blends", i), [0, 1, 2].map((k) => card("Syllables", sy[(i + k) % sy.length], "introduction"))), i % 2 ? "Bartholomew-Alexander" : "Sam");
    mk([card("Letter Teams", teams[i % teams.length], "introduction"), card("Blends", bl[i % bl.length], "introduction")]);
    mk([card("Word Families", fams[i % fams.length], "introduction"), card("Syllables", sy[i % sy.length], "introduction")]);
    mk([card("Letter Teams", teams[i % teams.length], "introduction")]); mk([card("Blends", bl[i % bl.length])]);
  }
  const file = path.join(os.tmpdir(), "nblib_read_fit_" + process.pid + ".html"); fs.writeFileSync(file, head + pp.join("\n") + "</body></html>");
  try {
    const pg = await br.newPage({ viewport: { width: 1000, height: 1200 } });
    await pg.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort());
    await pg.goto("file://" + file); await pg.waitForTimeout(600);
    const r = await pg.evaluate(() => {
      const bad = [], uses = [];
      document.querySelectorAll(".lbr-body").forEach((body, pi) => {
        const page = body.closest(".page"), u = body.querySelector(".lbr-lines"); uses.push(u ? u.getBoundingClientRect().height : 0);
        body.querySelectorAll("*").forEach((el) => {
          const q = el.getBoundingClientRect(); if (!q.width || !q.height) return;
          const hid = getComputedStyle(el).overflow !== "visible";
          if (hid && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) bad.push(pi + " inside " + el.className);
          for (let a = el.parentElement; a && a !== page.parentElement; a = a.parentElement) {
            if (a !== body && a !== page && getComputedStyle(a).overflow === "visible") continue;
            const ar = a.getBoundingClientRect(); if (q.right > ar.right + 1 || q.bottom > ar.bottom + 1 || q.left < ar.left - 1) { bad.push(pi + " " + el.className + " past " + a.className); break; }
          }
        });
      });
      return { bad: bad, pages: uses.length, minLines: Math.min.apply(null, uses), font: document.fonts.check("40px NoTears") };
    });
    ok(r.pages === pp.length && r.pages > 300, "measured " + r.pages + " pages (every team, family, blend and syllable card)");
    ok(r.font, "the tracing font loaded");
    ok(!r.bad.length, "nothing runs past its box or the page", r.bad.slice(0, 8));
    ok(r.minLines >= 100, "the sentence box always keeps room for 3 lines or more", r.minLines);
  } finally { await br.close(); try { fs.unlinkSync(file); } catch (e) {} }
  done();
})();
function done() { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); }
