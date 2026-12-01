/*
 * ⚙ BOOKSET step 2 — "Where each lesson starts", by hand (PLAN_linked_book_builder_2026-11-30.md; Adrienne's yes 2026-11-30:
 * "Yes, start step 2").
 *   · the rule: wblSecKey (index.html) also reads Chapter / Unit / Day / Week / Part / Section / Story / Reader N, and Review + one
 *     letter or a number. Every label that opens a page today opens the SAME page after (old rule vs new, over every label shape
 *     in this repo's code and tests plus made-up ones for each new word, on books with and without saved starts); a newly read
 *     label with no saved start still gives NO link; wbPageFor still reads Ex., pg, Pretest / Posttest, then the section
 *   · the list in ⚙ Set up: lessons of every subject whose workbook is this book, read through taskLessonRef (as the card chip
 *     reads them), one row per section key in list order, then any saved start no subject lists; printed page, a go-there button
 *     and a plain "no start yet"; a typed name only when the rule reads it (else said plainly, nothing saved)
 *   · marking: the step 1 pick-a-page view, "📍 A lesson starts here", then the lesson → ONE set of workbooks/<id>/toc/sec/<key>
 *     = file page − toc.offset. Same value = no write; a change shows before and after and waits for the yes; ✕ removes one key
 *     after a yes; a page before printed page 1 is refused; dry run, no database and a kid's device write nothing
 *   · end to end: the card chip "Lesson 5 · …" opens the page just set; once removed there is no chip, not a wrong one
 *   run:  node test_bookset_starts.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 500) + ")" : "")); } };
const DIR = __dirname;
const raw = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const bsSrc = fs.existsSync(path.join(DIR, "bookset.js")) ? fs.readFileSync(path.join(DIR, "bookset.js"), "utf8") : "";
const fnSrc = (src, n) => { const i = src.indexOf("\nfunction " + n + "("); return i < 0 ? "" : src.slice(i, src.indexOf("\n}\n", i) + 3); };
const line = (src, n) => { const i = src.indexOf("\nfunction " + n + "("); return i < 0 ? "" : src.slice(i + 1, src.indexOf("\n", i + 1)) + "\n"; };
const block = (src, n) => { const a = src.indexOf("// " + n + "_START"), b = src.indexOf("// " + n + "_END"); return a >= 0 && b > a ? src.slice(a, b) : ""; };
const text = h => String(h || "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ");
const tick = () => new Promise(r => setTimeout(r, 0));

// The rule on main before this step (index.html at 82ce0eae), kept here word for word so old and new can be run side by side.
const OLD_KEY = 'function wblSecKey(s){ const m=String(s||"").trim().match(/^(lesson\\s*\\d+|review\\s*[a-z])\\b/i); return m?m[1].toLowerCase().replace(/[^a-z0-9]+/g,"_"):null; }\n';
const NEW_KEY = line(raw, "wblSecKey");
const PAGE_FNS = fnSrc(raw, "wbPageFor") + line(raw, "wblSecPage") + fnSrc(raw, "wbBook") + fnSrc(raw, "wbTaskLink") + fnSrc(raw, "taskLessonRef");
function pageWorld(keySrc, books, subjects) {
  const c = { console, JSON, Object, Array, String, parseInt, wbBooks: books, currData: { subjects: subjects || {} }, wbMomEyes: () => false };
  vm.createContext(c); vm.runInContext(keySrc + PAGE_FNS, c); return c;
}

// ── label shapes: every one this repo's code and tests use for lessons, plus made-up ones for each new word ──
const REPO_LABELS = ["Lesson 21 · workbook p. 67–69", "Review D · workbook p. 64–66", "LESSON 21", "review d", "Lessons 21–22", "Review Day", "Lesson 21a",
  "Read aloud", "Lesson 1", "Lesson 2", "Lesson 12", "Lesson 7", "Lesson 13", "Lesson 3", "Lesson 9", "Lesson 40", "Lesson 68", "Lesson 44",
  "Lesson 19 · day 1 of 5", "Lesson 6 · day 2 of 5", "Lesson 3 · day 4 of 5", "Day 1", "Day 2", "Day 3", "Day 1 — Who were the Wampanoag?",
  "Day 2 — The Mayflower", "Day 3 — Plymouth", "Day off", "Days of the week", "Week 1", "Week 17", "Week 17, Day 3", "Week 23", "Week 24",
  "Week overview", "Weekly · Mon", "Parts of a Fish", "Story of the World 2", "Unit Study — Rock Hunt (1/1)", "United States Path — Stage 4",
  "Ex. 39–40", "Ex 1", "Exercise 2", "Ex. 45–46", "pg14-17", "Pg 25", "Pg 43–45", "p. 20", "pp 30–31", "pages 40", "Pretest", "Post-test",
  "Read chapter 3", "Pg 999", "Lesson 99", "Lesson 23", "Review", "Lesson", "Chapter", "Unit", "Part", ""];
const NEW_LABELS = ["Chapter 3", "Chapter 3: The Beginning", "chapter 12", "Unit 2", "Unit 2 · Lesson 4", "Day 14", "Week 3 Day 2", "Part 1",
  "Part 2 — Vowels", "Section 4", "Section 4.1", "Story 7", "Story 7 · read aloud", "Reader 3", "Reader 12 · Team Readers", "Review 12",
  "Review 3 · lessons 9–12", "Review D2", "Review the vowels", "Review of lesson 3", "Chapters 3–4", "Units", "Partial 3", "Storybook 2", "Readers 1–3"];
const ALL = REPO_LABELS.concat(NEW_LABELS);
const PB = () => ({
  man: { id: "man", pages: 245, toc: { offset: 5, sec: { lesson_20: 60, lesson_21: 64, review_d: 70, lesson_22: 74, lesson_99: 400, lesson_1: 1, lesson_12: 20 } } },
  ex: { id: "ex", pages: 193, toc: { offset: 11, ex: { 1: 14, 2: 16, 39: 90, 45: 100 }, pre: 2, post: 140 } },
  none: { id: "none", pages: 40, toc: { offset: 0 } },
  // a book saved with starts under the new words too (what step 2 can now write)
  new: { id: "new", pages: 300, toc: { offset: 3, sec: { chapter_3: 30, unit_2: 40, day_14: 50, week_3: 60, part_1: 70, section_4: 80, story_7: 90, reader_3: 100, review_12: 110, lesson_4: 120 } } } });

(async () => {
  console.log("\n── the rule (wblSecKey in index.html) ──");
  ok("wblSecKey is still one line inside WBLINK, beside wblSecPage", !!NEW_KEY && block(raw, "WBLINK").indexOf(NEW_KEY.trim()) >= 0 && /\nfunction wblSecPage\(book,s,clamp\)\{ const k=wblSecKey\(s\), sec=book\.toc\.sec; return \(k&&sec&&sec\[k\]!=null\)\?clamp\(sec\[k\]\):null; \}\n/.test(raw));
  ok("the rule changed (this tree is not main's)", NEW_KEY !== OLD_KEY);
  const oldW = pageWorld(OLD_KEY, PB()), newW = pageWorld(NEW_KEY, PB());
  const kk = (w, l) => w.wblSecKey(l);
  ok("the new words: Chapter 3, Unit 2, Day 14, Week 3, Part 1, Section 4, Story 7, Reader 3, Review 12 → their keys",
    ["Chapter 3", "Unit 2 · Lesson 4", "Day 14", "Week 3 Day 2", "Part 1", "Section 4.1", "Story 7 · read aloud", "Reader 3", "Review 12"].map(l => kk(newW, l)).join() ===
    "chapter_3,unit_2,day_14,week_3,part_1,section_4,story_7,reader_3,review_12", ["Chapter 3", "Unit 2 · Lesson 4", "Day 14", "Week 3 Day 2", "Part 1", "Section 4.1", "Story 7 · read aloud", "Reader 3", "Review 12"].map(l => kk(newW, l)));
  ok("still not section labels: plurals, words that only start like one, Review + a word, a letter run on to a number",
    ["Lessons 21–22", "Chapters 3–4", "Units", "Readers 1–3", "Partial 3", "Storybook 2", "Story of the World 2", "Parts of a Fish", "Days of the week", "Day off",
      "Unit Study — Rock Hunt (1/1)", "United States Path — Stage 4", "Week overview", "Review Day", "Review the vowels", "Review of lesson 3", "Review D2", "Lesson 21a", "Read aloud", "Read chapter 3"]
      .every(l => kk(newW, l) === null));
  const keyDiff = ALL.filter(l => kk(oldW, l) !== null && kk(newW, l) !== kk(oldW, l));
  ok("every label the old rule read gets the SAME key from the new one (" + ALL.filter(l => kk(oldW, l) !== null).length + " labels)", keyDiff.length === 0, keyDiff);
  const pageDiff = [], newNoLink = [], newLinked = [];
  Object.keys(PB()).forEach(b => ALL.forEach(l => {
    const a = oldW.wbPageFor(oldW.wbBooks[b], l), z = newW.wbPageFor(newW.wbBooks[b], l);
    if (a !== null && z !== a) pageDiff.push([b, l, a, z]);
    if (a === null && kk(oldW, l) === null && kk(newW, l) !== null) { const sec = (newW.wbBooks[b].toc || {}).sec || {}; if (!(kk(newW, l) in sec)) newNoLink.push([b, l, z]); else newLinked.push([b, l, z]); }
  }));
  ok("every label that opens a page today opens the SAME page after, on all 4 books (" + ALL.length + " labels)", pageDiff.length === 0, pageDiff);
  ok("a newly read label with no saved start gives NO link, never a wrong page (" + newNoLink.length + " cases)", newNoLink.length > 20 && newNoLink.every(x => x[2] === null), newNoLink.filter(x => x[2] !== null));
  ok("a newly read label WITH a saved start opens it: Chapter 3 → printed 30 + 3 = file 33; Reader 3 → 103; Review 12 → 113",
    newW.wbPageFor(newW.wbBooks.new, "Chapter 3: The Beginning") === 33 && newW.wbPageFor(newW.wbBooks.new, "Reader 3") === 103 && newW.wbPageFor(newW.wbBooks.new, "Review 3 · lessons 9–12") === null && newW.wbPageFor(newW.wbBooks.new, "Review 12") === 113, newLinked);
  const pf = fnSrc(raw, "wbPageFor"), at = r => pf.search(r);
  ok("wbPageFor reads in the same order: Ex., pg, Pretest, Posttest, then the section", at(/\^ex\(\?:ercise\)/) > 0 && at(/\^ex\(\?:ercise\)/) < at(/\^\(\?:pgs\?/) && at(/\^\(\?:pgs\?/) < at(/\^pre-\?test/) && at(/\^pre-\?test/) < at(/\^post-\?test/) && at(/\^post-\?test/) < pf.indexOf("wblSecPage(book,s,clamp)"));
  ok("…so a label that starts with an exercise or a page still goes there first", newW.wbPageFor(newW.wbBooks.ex, "Ex. 45–46") === 111 && newW.wbPageFor(newW.wbBooks.new, "pg 10 · Chapter 3") === 13);

  console.log("\n── bookset.js: the lesson-starts part ──");
  const bb = block(bsSrc, "BOOKSET"), code = bb.replace(/^\s*\/\/.*$/gm, "");
  ok("inside the BOOKSET block, citing her yes for step 2", /Yes, start step 2/.test(bb) && /function bksSecPick\(/.test(bb) && /function bksLessons\(/.test(bb));
  ok("every write still goes through bksWrite (one .set( in the file), the sec path built only from a checked key", (code.match(/\.set\(/g) || []).length === 1 && (code.match(/\.update\(/g) || []).length === 1 && !/\.transaction\(|db\.ref\([^)]*\)\.push\(/.test(code) && /bksWrite\("toc\/sec\/"\+k,/.test(code));
  ok("never the viewer (wbView, wbOpen, wbSave, wblPlace) or workbookPlace; never writes workbookWork", !/\b(wbView|wbSave|wbAutoSaveSoon|wblPlace|wbOpen|workbookPlace)\b/.test(code) && !/workbookWork\/[^"]*"\)\.(set|remove)/.test(code));
  ok("no 🔀, no family or kid name", bsSrc.indexOf("🔀") < 0 && !/\b(Howe|Lincoln|Ellis|Lucy|Julian|Melanie|Zuri|Sara|Burris|DeWalt)\b/.test(bb));
  ok("no check, no export (step 5; side chips and PDF reading are steps 3 and 4, their own tests)", !/download|Blob\(|createObjectURL/i.test(code));
  if (!/function bksSecPick\(/.test(bsSrc)) { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(1); }

  // ── a world: the real bookset.js, the real taskLessonRef and wblSecKey, a spy database, a tiny DOM ──
  function makeDoc() {
    const top = {}, sub = {};
    const mk = id => ({ id, style: {}, innerHTML: "", value: undefined, remove() { delete top[this.id]; } });
    function find(id) {
      if (top[id]) return top[id];
      const seen = new Set(), q = Object.values(top);
      while (q.length) { const e = q.shift(); if (seen.has(e.id)) continue; seen.add(e.id);
        for (const m of String(e.innerHTML).matchAll(/\sid="([^"]+)"/g)) { const k = m[1]; if (!sub[k]) sub[k] = mk(k); if (k === id) return sub[k]; q.push(sub[k]); } }
      return null;
    }
    return { top, sub, getElementById: find, createElement: () => mk(""), body: { appendChild(e) { top[e.id] = e; } } };
  }
  function makeDb() {
    const log = [];
    const ref = p => ({ set(v) { log.push({ op: "set", p, v }); return Promise.resolve(); }, remove() { log.push({ op: "remove", p }); return Promise.resolve(); },
      update(v) { log.push({ op: "update", p, v }); return Promise.resolve(); }, limitToFirst() { return this; },
      once() { log.push({ op: "read", p }); return Promise.resolve({ exists: () => false, val: () => null }); } });
    return { log, ref, writes: () => log.filter(x => x.op !== "read") };
  }
  const BOOKS = () => ({
    man: { id: "man", name: "Phonics Teacher Manual", pages: 120, read: true, imgs: { 1: "u1", 11: "u11", 30: "u30" }, added: 1, toc: { offset: 4, sec: { lesson_1: 1, lesson_2: 7, review_a: 15, lesson_9: 60 } } },
    plain: { id: "plain", name: "Plain Book", pages: 40, imgs: {}, added: 2 },
    other: { id: "other", name: "Other Book", pages: 10, imgs: {}, added: 3 } });
  const SUBJ = () => ({
    k1: { ph: { workbook: "man", display: "Phonics", lessonSeq: ["Lesson 1 · intro", "Lesson 2", "Lesson 2 · part two", "Review A", "Read aloud", "Chapter 3", "Lesson 5 · blends", 'Lesson 7 <img src=x onerror="alert(1)">'] },
      ma: { workbook: "other", display: "Math", lessonSeq: ["Lesson 1", "Lesson 30"] } },
    k2: { ph2: { workbook: "man", display: "Phonics", lessonSeq: ["Lesson 1", "Lesson 4"] }, nb: { display: "No Book", lessonSeq: ["Lesson 8"] } } });
  function world(o) {
    o = o || {};
    const doc = makeDoc(), dbs = o.noDb ? null : makeDb(), alerts = [];
    const ctx = { console, Promise, setTimeout, JSON, Object, Array, String, Math, parseInt, window: {}, document: doc, db: dbs ? { ref: dbs.ref } : null,
      wbBooks: BOOKS(), currData: { subjects: SUBJ() }, ROSTER: ["k1", "k2"], SL_KLBL: { k1: "Kid One", k2: "Kid Two" }, alert: m => alerts.push(m), _mom: o.mom !== false, _dry: !!o.dry };
    vm.createContext(ctx);
    vm.runInContext(fnSrc(raw, "esc") + fnSrc(raw, "taskLessonRef") + NEW_KEY + "\nfunction momHere(){ return _mom; }\nfunction _dryRun(){ return _dry; }\n", ctx);
    vm.runInContext(bsSrc, ctx);
    const inner = () => (doc.getElementById("bks-in") || {}).innerHTML || "", pick = () => (doc.getElementById("bks-pick-ch") || {}).innerHTML || "";
    const bar = () => (doc.getElementById("bks-pick-bar") || {}).innerHTML || "";
    return { ctx, doc, dbs, alerts, inner, pick, bar, c: s => vm.runInContext(s, ctx) };
  }
  const W = () => world();

  // ── the list ──
  {
    const w = W(); w.ctx.bksOpen("man");
    const rows = w.ctx.bksLessons(w.ctx.wbBooks.man);
    ok("the list: this book's subjects only, read through taskLessonRef, one row per key, in list order, then saved starts no subject lists",
      rows.map(r => r.k).join() === "lesson_1,lesson_2,review_a,chapter_3,lesson_5,lesson_7,lesson_4,lesson_9", rows.map(r => r.k));
    ok("…a row keeps the first label of its key; a line with no section (Read aloud) is not a row", rows[0].label === "Lesson 1 · intro" && rows[1].label === "Lesson 2" && !rows.some(r => /Read aloud/.test(r.label)));
    ok("…a saved start no subject lists shows by its key's words (lesson_9 → Lesson 9)", rows[7].label === "Lesson 9");
    const h = w.inner(), t = text(h);
    ok("the sheet shows the part 'Where each lesson starts'", /Where each lesson starts/.test(t));
    ok("each row: the lesson, its printed page, and a go-there button", /Lesson 1 · intro\s*p\. 1\b/.test(t) && /Review A\s*p\. 15\b/.test(t) && /onclick="bksSecOpen\('lesson_2'\)"/.test(h), t);
    ok("a lesson with no start says so plainly and has no go-there or ✕", /Chapter 3\s*no start yet/.test(t) && !/bksSecOpen\('chapter_3'\)/.test(h) && !/bksSecDel\('chapter_3'\)/.test(h));
    ok("a set start has a ✕", /onclick="bksSecDel\('lesson_1'\)"/.test(h));
    ok("a label with markup is escaped, never markup", h.indexOf("<img") < 0 && /&lt;img src=x onerror=&quot;alert\(1\)&quot;&gt;/.test(h));
    ok("opening the list writes nothing", w.dbs.writes().length === 0);
  }
  // ── marking a start ──
  {
    const w = W(); w.ctx.bksOpen("man"); w.ctx.bksSecOpen();
    ok("📍 opens the step 1 page view (#bks-pick) in lesson mode, at file page 1 + offset", !!w.doc.getElementById("bks-pick") && /file page 5 \/ 120/.test(w.bar()) && /A lesson starts here/.test(w.bar()), text(w.bar()));
    ok("…it shows the printed page too", /printed page 1\b/.test(text(w.bar())));
    for (let i = 0; i < 25; i++) w.ctx.bksPickGo(1);
    ok("turning pages writes nothing", w.dbs.writes().length === 0 && /file page 30 \/ 120/.test(w.bar()));
    w.ctx.bksSecHere();
    ok("'📍 A lesson starts here' asks which lesson, listing them, writing nothing", /Which lesson starts on printed page 26\?/.test(text(w.pick())) && /bksSecPick\('lesson_5'\)/.test(w.pick()) && w.dbs.writes().length === 0, text(w.pick()));
    w.ctx.bksSecPick("lesson_5"); await tick();
    ok("picking Lesson 5 → ONE set of workbooks/man/toc/sec/lesson_5 = 26 (file 30 − offset 4)", JSON.stringify(w.dbs.writes()) === JSON.stringify([{ op: "set", p: "workbooks/man/toc/sec/lesson_5", v: 26 }]), w.dbs.writes());
    ok("…says so, and stays on the page view for the next one", /✓ Lesson 5 · blends starts on printed page 26/.test(text(w.pick())) && !!w.doc.getElementById("bks-pick"), text(w.pick()));
    // the same value
    w.ctx.wbBooks.man.toc.sec.lesson_5 = 26; w.ctx.bksSecHere(); w.ctx.bksSecPick("lesson_5"); await tick();
    ok("the same page again writes nothing", w.dbs.writes().length === 1 && /already starts there/.test(text(w.pick())));
    // a change
    w.ctx.bksPickTo(13); w.ctx.bksSecHere(); w.ctx.bksSecPick("lesson_2"); await tick();
    const a = text(w.pick());
    ok("changing a start: before and after, and nothing written yet", /Lesson 2 starts on printed page 7 now/.test(a) && /Now: printed page 7 \(file page 11\)/.test(a) && /After: printed page 9 \(file page 13\)/.test(a) && w.dbs.writes().length === 1, a);
    w.ctx.bksAskNo(); await tick();
    ok("…'Keep it' writes nothing", w.dbs.writes().length === 1 && /Nothing changed/.test(text(w.pick())));
    w.ctx.bksSecHere(); w.ctx.bksSecPick("lesson_2"); w.ctx.bksSecYes(); await tick();
    ok("…the yes → ONE set of toc/sec/lesson_2 = 9", JSON.stringify(w.dbs.writes()[1]) === JSON.stringify({ op: "set", p: "workbooks/man/toc/sec/lesson_2", v: 9 }) && w.dbs.writes().length === 2, w.dbs.writes());
    // before printed page 1
    w.ctx.bksPickTo(3); w.ctx.bksSecHere();
    ok("a page before printed page 1 can't be a lesson start: said plainly, nothing to pick, nothing written", /before printed page 1/.test(text(w.pick())) && !/bksSecPick\(/.test(w.pick()) && w.dbs.writes().length === 2, text(w.pick()));
    // a made-up key can never be written
    w.ctx.bksPickTo(30); w.ctx.bksSecHere(); w.ctx.bksSecPick("../../settings"); w.ctx.bksSecPick("lesson_5/x"); w.ctx.bksSecPick("not_in_list"); await tick();
    ok("a key that is not one of this book's rows writes nothing", w.dbs.writes().length === 2);
    w.ctx.bksPickClose();
    ok("✕ on the page view returns to the sheet", !w.doc.getElementById("bks-pick") && /Where each lesson starts/.test(text(w.inner())));
    ok("…and the paths written were only toc/sec keys of this book", w.dbs.writes().every(x => /^workbooks\/man\/toc\/sec\/[a-z0-9_]+$/.test(x.p)));
  }
  // ── go there ──
  {
    const w = W(); w.ctx.bksOpen("man"); w.ctx.bksSecOpen("review_a");
    ok("go there opens the page view at that start (printed 15 + 4 = file 19), saying which lesson starts there", /file page 19 \/ 120/.test(w.bar()) && /Review A starts here/.test(text(w.pick())) && w.dbs.writes().length === 0, text(w.pick()));
  }
  // ── ✕ removes one start ──
  {
    const w = W(); w.ctx.bksOpen("man"); w.ctx.bksSecDel("lesson_1");
    const t = text(w.inner());
    ok("✕ asks first, saying the card will stop opening at a page; nothing written", /Remove where Lesson 1 · intro starts\?/.test(t) && /card will stop opening at a page/.test(t) && w.dbs.writes().length === 0, t);
    w.ctx.bksSecYes(); await tick();
    ok("…the yes → ONE remove of workbooks/man/toc/sec/lesson_1", JSON.stringify(w.dbs.writes()) === JSON.stringify([{ op: "remove", p: "workbooks/man/toc/sec/lesson_1" }]), w.dbs.writes());
    w.ctx.bksSecDel("chapter_3"); await tick();
    ok("✕ on a lesson with no start does nothing", w.dbs.writes().length === 1);
  }
  // ── a typed name ──
  {
    const w = world(); w.ctx.wbBooks.plain.toc = undefined; w.ctx.bksOpen("plain");
    ok("a book no subject uses: the list says so and offers a typed name", /No subject uses this book yet/.test(text(w.inner())) && /id="bks-sec-name"/.test(w.inner()));
    w.doc.getElementById("bks-sec-name").value = "Read chapter 3"; w.ctx.bksSecAdd();
    ok("a name the app can't read is refused plainly, nothing added or saved", /can’t read “Read chapter 3”/.test(text(w.inner())) && w.ctx.bksLessons(w.ctx.wbBooks.plain).length === 0 && w.dbs.writes().length === 0, text(w.inner()));
    w.doc.getElementById("bks-sec-name").value = "<b>Unit 2</b>"; w.ctx.bksSecAdd();
    ok("…markup is refused too, and shown escaped", w.inner().indexOf("<b>Unit") < 0 && w.ctx.bksLessons(w.ctx.wbBooks.plain).length === 0);
    w.doc.getElementById("bks-sec-name").value = "Unit 2 · Rocks"; w.ctx.bksSecAdd();
    ok("a readable name becomes a row with no start yet, nothing saved", /Unit 2 · Rocks\s*no start yet/.test(text(w.inner())) && w.dbs.writes().length === 0, text(w.inner()));
    w.doc.getElementById("bks-sec-name").value = "unit 2"; w.ctx.bksSecAdd();
    ok("…the same section typed again is not a second row", w.ctx.bksLessons(w.ctx.wbBooks.plain).length === 1);
    w.ctx.bksSecOpen(); w.ctx.bksPickTo(12); w.ctx.bksSecHere(); w.ctx.bksSecPick("unit_2"); await tick();
    ok("a book with no offset: printed page = file page → ONE set of toc/sec/unit_2 = 12", JSON.stringify(w.dbs.writes()) === JSON.stringify([{ op: "set", p: "workbooks/plain/toc/sec/unit_2", v: 12 }]), w.dbs.writes());
  }
  // ── dry run, no database, a kid's device ──
  {
    const w = world({ dry: true }); w.ctx.bksOpen("man"); w.ctx.bksSecOpen(); w.ctx.bksPickTo(30); w.ctx.bksSecHere(); w.ctx.bksSecPick("lesson_5"); await tick();
    w.ctx.bksPickClose(); w.ctx.bksSecDel("lesson_1"); w.ctx.bksSecYes(); await tick();
    ok("dry run: marking and ✕ write nothing, and say so", w.dbs.log.length === 0 && /Dry run — nothing was saved/.test(text(w.inner())));
    const n = world({ noDb: true }); n.ctx.bksOpen("man"); n.ctx.bksSecOpen(); n.ctx.bksPickTo(30); n.ctx.bksSecHere(); n.ctx.bksSecPick("lesson_5"); await tick();
    ok("no database: nothing written, said plainly", /Not connected to the database — nothing was saved/.test(text(n.pick())));
    const k = world({ mom: false });
    ok("a kid's device: the sheet never opens", k.ctx.bksOpen("man") === false && !k.doc.getElementById("bks-sheet"));
    k.ctx.bksSecOpen(); k.ctx.bksSecHere(); k.ctx.bksSecPick("lesson_5"); k.ctx.bksSecDel("lesson_1"); k.ctx.bksSecYes(); k.ctx.bksSecAdd(); await tick();
    ok("…and no lesson-start call draws or writes anything there", Object.keys(k.doc.top).length === 0 && k.dbs.log.length === 0);
    const m = W(); m.ctx.bksOpen("man"); m.ctx.bksSecOpen(); m.ctx.bksPickTo(30); m.ctx.bksSecHere(); m.ctx._mom = false; m.ctx.bksSecPick("lesson_5"); await tick();
    ok("Mom mode gone between the page and the pick: nothing written", m.dbs.writes().length === 0);
  }
  // ── end to end: the card chip ──
  {
    const apply = (books, ws) => ws.forEach(x => { const p = x.p.split("/").slice(1); let o = books; for (let i = 0; i < p.length - 1; i++) o = (o[p[i]] = o[p[i]] || {}); if (x.op === "remove") delete o[p[p.length - 1]]; else o[p[p.length - 1]] = x.v; });
    const w = W(); w.ctx.bksOpen("man"); w.ctx.bksSecOpen(); w.ctx.bksPickTo(30); w.ctx.bksSecHere(); w.ctx.bksSecPick("lesson_5"); await tick();
    const books = BOOKS(); apply(books, w.dbs.writes());
    const card = { who: "k1", subjectKey: "ph", title: "📖 Phonics — Lesson 5 · blends" };
    const before = pageWorld(NEW_KEY, BOOKS(), SUBJ()).wbTaskLink(card), after = pageWorld(NEW_KEY, books, SUBJ()).wbTaskLink(card);
    ok("before: the card 'Lesson 5 · blends' has no chip", before === null);
    ok("after the tap: its chip opens the page just set (file 30)", after && after.bookId === "man" && after.page === 30, after);
    apply(w.ctx.wbBooks, w.dbs.writes());   // what the workbooks listener does with the write
    w.ctx.bksSecDel("lesson_5"); w.ctx.bksSecYes(); await tick();
    const gone = BOOKS(); apply(gone, w.dbs.writes());
    ok("after ✕: no chip at all, not a wrong page", pageWorld(NEW_KEY, gone, SUBJ()).wbTaskLink(card) === null && !("lesson_5" in gone.man.toc.sec));
    ok("…and every other start is untouched", JSON.stringify(gone.man.toc.sec) === JSON.stringify(BOOKS().man.toc.sec));
    const c3 = { who: "k1", subjectKey: "ph", title: "📖 Phonics — Chapter 3" };
    ok("a Chapter card with no saved start: no chip on main's rule or the new one", pageWorld(OLD_KEY, BOOKS(), SUBJ()).wbTaskLink(c3) === null && pageWorld(NEW_KEY, BOOKS(), SUBJ()).wbTaskLink(c3) === null);
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
