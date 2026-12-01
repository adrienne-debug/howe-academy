/*
 * ⚙ BOOKSET step 4 — "Find them for me" (PLAN_linked_book_builder_2026-11-30.md; her yes 2026-12-01: "Yes, start step 4").
 * All page words below are MADE UP (no real book text, no family or kid names).
 *   · Mom picks the book's PDF on her device; nothing is uploaded or stored — the words live in memory and go with the sheet.
 *     A PDF whose page count is not the record's is refused; a PDF of pictures (most pages without words) is refused
 *   · lesson starts: a section heading wblSecKey reads in a page's first 250 characters, first hit per key; front matter (before
 *     printed page 1) and list pages (3+ sections named) are skipped; a lesson that already starts elsewhere is a change, UNTICKED
 *   · chips: "page(s) N" + the nearest word from a loaded book's name → that book's file page (N + its offset). A second sign —
 *     the item number in front (5.1, C.2) is on that page of the other book's PDF, when Mom picked it too — makes it sure
 *     (ticked); one sign → "not sure", UNTICKED. Chips already on a page are skipped; 4 a page holds ("did not fit")
 *   · nothing written before Save; Save = ONE multi-path update on workbooks/<id> with only toc/sec/<key> and links/<page>,
 *     every chip already on a page kept byte for byte; Undo (this visit only) = ONE update back to the exact before-values
 *   · dry run, no database and a kid's device write and draw nothing
 *   run:  node test_bookset_find.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 700) + ")" : "")); } };
const DIR = __dirname;
const raw = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const bsSrc = fs.existsSync(path.join(DIR, "bookset.js")) ? fs.readFileSync(path.join(DIR, "bookset.js"), "utf8") : "";
const fnSrc = (src, n) => { const i = src.indexOf("\nfunction " + n + "("); return i < 0 ? "" : src.slice(i + 1, src.indexOf("\n}\n", i) + 3); };
const line = (src, n) => { const i = src.indexOf("\nfunction " + n + "("); return i < 0 ? "" : src.slice(i + 1, src.indexOf("\n", i + 1)) + "\n"; };
const block = (src, n) => { const a = src.indexOf("// " + n + "_START"), b = src.indexOf("// " + n + "_END"); return a >= 0 && b > a ? src.slice(a, b) : ""; };
const text = h => String(h || "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ");
const J = x => JSON.stringify(x);
const flush = async () => { for (let i = 0; i < 30; i++) await new Promise(r => setTimeout(r, 0)); };

// ── made-up books ──
const BOOKS = () => ({
  tm: { id: "tm", name: "Sample Teacher Guide", pages: 12, read: true, imgs: {}, added: 1, toc: { offset: 2, sec: { lesson_2: 3 } },
    links: { 7: [{ b: "wbk", p: 9, t: "kept as it was", z: [1, { y: 2 }] }],
             9: { 0: { b: "wbk", p: 9, t: "3.3 old", q: "x" }, 1: { b: "rdr", p: 2, t: "r" }, 2: { b: "gone", p: 1, t: "g" } } } },
  wbk: { id: "wbk", name: "Sample Practice Workbook", pages: 10, imgs: {}, added: 2, toc: { offset: 1 } },
  rdr: { id: "rdr", name: "Sample Story Readers", pages: 6, read: true, imgs: {}, added: 3 } });
// a made-up Curriculum card linked to the guide (the starts' second sign); Review A is not on it
const SUBJ = () => ({ k1: { ph: { workbook: "tm", display: "Phonics", lessonSeq: ["Lesson 1 · sounds", "Lesson 2 · listening", "Lesson 3 · words", "Lesson 4 · far"] } } });
// page words, one string per page (made up)
const TM = [
  "Sample Teacher Guide\nContents\nLesson 1 ..... 1\nLesson 2 ..... 4\nLesson 3 ..... 7",
  "Introduction\nHow this guide works, in a few plain words for the grown-up.",
  "Lesson 1\nWarm up with sounds\n1.1 Sound Hunt – page 1\nOpen your workbook to page 1 and find the pictures.",
  "Lesson 1 goes on with letters today\n1.2 Letter Trace – page 2\nStudent Workbook practice, then tidy up.",
  "Talk time for everyone here\nRead together from the reader on page 3, then turn back to the guide page 4.",
  "Lesson 2\nListening game\n2.1 Read Aloud – page 3\nGive lots of praise for good tries.",
  "Lesson 2 keeps going with more games\n2.2 Match Up – page 5\nThe workbook has the matching cards.",
  "Lesson 3\nNew words\n3.1 Big Words – page 6 in the workbook\n3.2 Small Words – page 7 in the workbook",
  "Lesson 3 more practice for the week\n3.3 Again – page 8 workbook\n3.4 Once More – page 9 workbook\n3.5 Last One – page 2 workbook",
  "x".repeat(300) + " Lesson 4 is mentioned too late on this page to count as its start.",
  "Lesson 4\nFar away\n4.1 Too Far – page 40 workbook",
  "Review A\nThe end of the unit with a happy song." ];
const WBK = ["Cover words for the workbook here", "1.1 Sound Hunt pictures to circle", "1.2 Letter Trace lines to follow", "2.1 Listen and colour",
  "Some practice words for later", "2.2 Match Up cards to cut", "3.1 Big Words to read", "3.2 Small Words to read", "3.3 Again with feeling", "3.4 Once More please"];

// ── a fake pdf.js: a "file" names which page list it holds; getTextContent gives items like pdf.js (str + hasEOL) ──
const PDFS = {};
const file = (key, pages) => { PDFS[key] = pages; return { name: key + ".pdf", arrayBuffer: () => Promise.resolve({ key }) }; };
const fakeLib = { getDocument: ({ data }) => { const pg = PDFS[data.key];
  return { promise: Promise.resolve({ numPages: pg.length, destroy() {},
    getPage: n => Promise.resolve({ cleanup() {}, getTextContent: () => Promise.resolve({ items: pg[n - 1].split("\n").flatMap(l => l.split(" ").map((w, i, a) => ({ str: w, hasEOL: i === a.length - 1 }))) }) }) }) }; } };

(async () => {
  console.log("\n── bookset.js: Find them for me ──");
  const bb = block(bsSrc, "BOOKSET"), code = bb.replace(/^\s*\/\/.*$/gm, "");
  ok("inside the BOOKSET block, citing her yes for step 4", /Yes, start step 4/.test(bb) && /function bksFindRun\(/.test(bb) && /function bksFindSave\(/.test(bb));
  ok("the only multi-path write: ONE db.ref(\"workbooks/\"+id).update(map), keys checked to toc/sec/<key> and links/<page>", (code.match(/\.update\(/g) || []).length === 1 && /db\.ref\("workbooks\/"\+s\.id\)\.update\(map\)/.test(code) && /toc\\\/sec\\\/\[a-z0-9_\]\{1,40\}\|links\\\/\[1-9\]\\d\{0,4\}/.test(code));
  ok("pdf.js only through nbLoadPdfJs, typeof-guarded; nothing uploaded or stored (no Storage, no localStorage, no setupUndo leaf)", /typeof nbLoadPdfJs==="function"/.test(code) && !/storage\(\)|\.put\(|localStorage|HA_LS|setupUndo/i.test(code));
  ok("no check or export (step 5), no viewer, no workbookWork write", !/download|Blob\(|createObjectURL/.test(code) && !/\b(wbView|wbOpen|wbSave|wblPlace)\b/.test(code));
  ok("no 🔀, no family, kid or publisher name", bsSrc.indexOf("🔀") < 0 && !/\b(Howe|Lincoln|Ellis|Lucy|Julian|Melanie|Zuri|Sara|Burris|DeWalt|Logic of English|LOE)\b/.test(bb));
  ok("index.html is not changed for this step", !/bksFind/.test(raw));
  if (!/function bksFindRun\(/.test(bsSrc)) { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(1); }

  function makeDoc() {
    const top = {}, sub = {};
    const mk = id => ({ id, style: {}, innerHTML: "", value: undefined, textContent: "", remove() { delete top[this.id]; } });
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
    const ref = p => ({ set(v) { log.push({ op: "set", p, v: JSON.parse(J(v)) }); return Promise.resolve(); }, remove() { log.push({ op: "remove", p }); return Promise.resolve(); },
      update(v) { log.push({ op: "update", p, v: JSON.parse(J(v)) }); return Promise.resolve(); }, limitToFirst() { return this; },
      once() { log.push({ op: "read", p }); return Promise.resolve({ exists: () => false, val: () => null }); } });
    return { log, ref, writes: () => log.filter(x => x.op !== "read") };
  }
  function world(o) {
    o = o || {};
    const doc = makeDoc(), dbs = o.noDb ? null : makeDb();
    const ctx = { console, Promise, setTimeout, JSON, Object, Array, String, Math, Number, Date, RegExp, parseInt, window: {}, document: doc, db: dbs ? { ref: dbs.ref } : null,
      wbBooks: BOOKS(), currData: { subjects: o.subjects || SUBJ() }, ROSTER: ["k1"], SL_KLBL: { k1: "Kid One" }, alert: () => {}, _mom: o.mom !== false, _dry: !!o.dry,
      nbLoadPdfJs: () => Promise.resolve(fakeLib) };
    vm.createContext(ctx);
    vm.runInContext(fnSrc(raw, "esc") + fnSrc(raw, "taskLessonRef") + line(raw, "wblSecKey") + "\nfunction momHere(){ return _mom; }\nfunction _dryRun(){ return _dry; }\n", ctx);
    vm.runInContext(bsSrc, ctx);
    return { ctx, doc, dbs, inner: () => (doc.getElementById("bks-in") || {}).innerHTML || "", S: () => vm.runInContext("_bksS", ctx) };
  }
  const rows = w => w.S().find.rows;
  const find = (w, pred) => rows(w).filter(pred);
  const apply = (books, upd) => Object.keys(upd).forEach(k => { const p = ("tm/" + k).split("/"); let o = books; for (let i = 0; i < p.length - 1; i++) o = (o[p[i]] = o[p[i]] || {}); if (upd[k] === null) delete o[p[p.length - 1]]; else o[p[p.length - 1]] = JSON.parse(J(upd[k])); });

  // ── the door and the refusals ──
  {
    const w = world(); w.ctx.bksOpen("tm");
    ok("the sheet has a 'Find them for me' button", /onclick="bksFindOpen\(\)"/.test(w.inner()) && /Find them for me/.test(text(w.inner())));
    w.ctx.bksFindOpen();
    ok("…it asks for this book's PDF from the device, saying nothing is uploaded or kept", /type="file"/.test(w.inner()) && /Nothing is uploaded/.test(text(w.inner())) && /12 pages/.test(text(w.inner())));
    w.ctx.bksFindFile(file("short", TM.slice(0, 11))); await flush();
    ok("a PDF with another page count is refused in plain words, nothing kept", /This PDF has 11 pages, but Sample Teacher Guide has 12/.test(text(w.inner())) && !w.S().find.texts.tm, text(w.inner()));
    w.ctx.bksFindFile(file("pics", TM.map((t, i) => i < 3 ? t : ""))); await flush();
    ok("a PDF that is mostly pictures: 'This PDF is pictures, not words', and it stops", /This PDF is pictures, not words/.test(text(w.inner())) && !w.S().find.texts.tm && !w.S().find.rows.length);
    ok("nothing written so far", w.dbs.log.length === 0);
  }
  ok("page words are joined as read: no space before punctuation (pdf.js gives 'F' and '.1' as two pieces), a line end kept",
    world().ctx.bksFindText([{ str: "F" }, { str: ".1" }, { str: "Big" }, { str: "Words", hasEOL: true }, { str: "next" }, { str: "," }, { str: "line" }]) === "F.1 Big Words\nnext, line");
  // ── finding, this book's PDF only ──
  const w = world(); w.ctx.bksOpen("tm"); w.ctx.bksFindOpen(); w.ctx.bksFindFile(file("tm", TM)); await flush();
  {
    const st = find(w, r => r.k === "sec");
    ok("lesson starts found: Lesson 1 (file 3 → printed 1), Lesson 3 (8 → 6), Lesson 4 (11 → 9) ticked — the card lists them; Review A (12 → 10) not sure, unticked — no card lists it",
      J(st.filter(r => !r.was).map(r => [r.key, r.fp, r.pr, r.tick, r.sure])) === J([["lesson_1", 3, 1, true, true], ["lesson_3", 8, 6, true, true], ["lesson_4", 11, 9, true, true], ["review_a", 12, 10, false, false]]) &&
      /no Curriculum card for this book lists it/.test(st.find(r => r.key === "review_a").why), st);
    ok("…the contents page and front matter are not starts; a heading past 250 characters does not count", !st.some(r => r.fp === 1 || r.fp === 10));
    ok("Lesson 2 already starts on printed 3: found on printed 4 → a change, before → after, UNTICKED", J(st.filter(r => r.was).map(r => [r.key, r.was, r.pr, r.tick])) === J([["lesson_2", 3, 4, false]]));
    const ch = find(w, r => r.k === "chip");
    ok("with only this PDF, every chip is 'not sure' (one sign: the book's name) and UNTICKED", ch.length > 0 && ch.every(r => !r.sure && !r.tick));
    ok("chip: '1.1 Sound Hunt – page 1' near 'workbook' → Sample Practice Workbook file 2 (1 + offset 1), named from the line", ch.some(r => r.src === 3 && r.b === "wbk" && r.p === 2 && r.t === "1.1 Sound Hunt"));
    ok("…two mentions of the same page on one page are one chip", ch.filter(r => r.src === 3).length === 1);
    ok("'the reader on page 3' → Sample Story Readers file 3; 'the guide page 4' is this book, not a chip", ch.some(r => r.src === 5 && r.b === "rdr" && r.p === 3) && !ch.some(r => r.src === 5 && r.b !== "rdr"));
    ok("a page mention with no book named, and no other PDF to check: not a chip", !ch.some(r => r.src === 6));
    ok("a page past the target's end is not a chip", !ch.some(r => r.src === 11));
    ok("a chip already on the page (same book, same page) is not suggested again", !ch.some(r => r.src === 9 && r.p === 9));
    const p9 = ch.filter(r => r.src === 9);
    ok("4 a page: page 9 has 3 entries (a flagged one counted), so 1 more fits; the rest 'did not fit', with no tick", p9.filter(r => r.fit).length === 1 && p9.filter(r => !r.fit).every(r => !r.tick) && p9.some(r => !r.fit), p9);
    const t = text(w.inner());
    ok("the result list: counts at the top, groups, look buttons, tick boxes", /Found 4 lesson starts \(3 sure\), 1 change, 0 sure chips, \d+ not sure/.test(t) && /onclick="bksFindLook\(\d+\)"/.test(w.inner()) && /type="checkbox"/.test(w.inner()), t.slice(0, 400));
    ok("…'did not fit' is listed, with no tick box", /did not fit/.test(t));
    ok("nothing written before Save", w.dbs.log.length === 0);
  }
  // ── a second PDF: the other book's words confirm chips ──
  w.ctx.bksFindFile(file("wbk", WBK), "wbk"); await flush();
  {
    const ch = find(w, r => r.k === "chip");
    const sure = ch.filter(r => r.sure).map(r => [r.src, r.b, r.p]).sort((a, b) => a[0] - b[0] || a[2] - b[2]);
    ok("with the workbook's PDF too: chips whose item number is on that workbook page are sure and ticked",
      J(sure) === J([[3, "wbk", 2], [4, "wbk", 3], [6, "wbk", 4], [7, "wbk", 6], [8, "wbk", 7], [8, "wbk", 8], [9, "wbk", 10]]) && ch.filter(r => r.sure).every(r => r.tick && r.fit), sure);
    ok("…two-sided: '2.1 Read Aloud – page 3' names no book, but 2.1 is on exactly workbook page 3 (file 4) → sure", ch.some(r => r.src === 6 && r.b === "wbk" && r.p === 4 && r.sure && r.tick));
    ok("the book's name alone stays 'not sure', unticked (the reader, no label, no PDF)", ch.some(r => r.src === 5 && r.b === "rdr" && !r.sure && !r.tick && /only the book’s name/.test(r.why)));
    ok("'3.5 – page 2' on page 9: its number is not on workbook file 3 → not sure, and it did not fit", ch.some(r => r.src === 9 && r.p === 3 && !r.sure && !r.fit));
    ok("still nothing written", w.dbs.log.length === 0);
  }
  // ── the second signs, rule by rule (bksFindRun on made-up books) ──
  {
    const u = world({ subjects: { k1: { x: { workbook: "md", display: "Phonics", lessonSeq: [1, 2, 3, 4, 5, 6, 7, 8].map(n => "Lesson " + n + " · words") } } } });
    u.ctx.wbBooks.md = { id: "md", name: "Made Up Guide", pages: 8, added: 9, toc: { offset: 0 } };
    const R = u.ctx.bksFindRun(u.ctx.wbBooks.md, { md: ["Lesson 1\nwords to read", "Read this after Lesson 2 is done\nmore", "Lesson 2\nthe real start", "We sing after Lesson 3 today",
      "Lesson 5\nLesson 6 comes next", "Lesson 8\nwords", "Lesson 7\nwords", "Lesson 9\nwords"] }).filter(r => r.k === "sec");
    const g = k => R.find(r => r.key === k) || {};
    ok("a heading at the start of its line wins over the same key inside a sentence earlier: Lesson 2 → page 3, sure", g("lesson_2").fp === 3 && g("lesson_2").sure && g("lesson_2").tick);
    ok("a heading only ever found inside a sentence ('…after Lesson 3…'): listed, never ticked, even though the card lists it", g("lesson_3").fp === 4 && !g("lesson_3").tick && /inside a sentence/.test(g("lesson_3").why));
    ok("two lessons found on one page: both unticked, saying so", !g("lesson_5").tick && !g("lesson_6").tick && /on the same page/.test(g("lesson_5").why));
    ok("out of the card's order (Lesson 8 on an earlier page than Lesson 7): both unticked, saying so", !g("lesson_7").tick && !g("lesson_8").tick && /out of order with Lesson 8/.test(g("lesson_7").why));
    ok("a lesson no card lists: unticked; only Lessons 1 and 2 are ticked", !g("lesson_9").tick && J(R.filter(r => r.tick).map(r => r.key)) === J(["lesson_1", "lesson_2"]));
    const c = world({ subjects: {} }); const B = c.ctx.wbBooks;
    B.s1 = { id: "s1", name: "Made Up Guide", pages: 2, added: 9, toc: { offset: 0 } };
    B.w1 = { id: "w1", name: "Made Up Activity Pad", pages: 5, added: 10, toc: { offset: 0 } };
    B.r1 = { id: "r1", name: "Made Up Picture Tales", pages: 3, added: 11, toc: { offset: 0 } };
    const T = { s1: ["Unit 1\n7 Colours – page 2 in the activity pad\n4.4 Shapes – page 3\n5.5 Lines – page 1 in the activity pad\n6.6 Dots – page 4", "words words words words"],
      w1: ["5.5 Lines here 6.6", "6.6 Dots", "4.4 Shapes 6.6", "6.6 again", "6.6 more"], r1: ["5.5 is here too", "nothing", "nothing"] };
    const C = c.ctx.bksFindRun(B.s1, T).filter(r => r.k === "chip"), h = p => C.find(r => r.p === p && r.b !== "r1") || C.find(r => r.p === p) || {};
    ok("two-sided and distinctive: '4.4 Shapes – page 3' with 4.4 on exactly that page of one picked book → sure", h(3).b === "w1" && h(3).sure && h(3).tick);
    ok("a bare number ('7 Colours – page 2') is not a label: the book's name alone → not sure", C.some(r => r.p === 2 && r.t === "7 Colours" && !r.sure && !r.tick));
    ok("a label on that page of two books (5.5 on page 1 of both) → not sure", C.some(r => r.code === "5.5" && r.b === "w1" && !r.sure && !r.tick && /two books/.test(r.why)), C);
    ok("a label on more than 3 pages of the book (6.6 on 5) is not distinctive → not sure", C.some(r => r.code === "6.6" && !r.sure && !r.tick && /many pages/.test(r.why)));
    B.w1.toc.offset = 1;   // the same words, the workbook's page numbers off by one: nothing may come out sure
    const sh = c.ctx.bksFindRun(B.s1, T).filter(r => r.k === "chip");
    ok("control: with the other book's offset shifted, no chip is sure", sh.length > 0 && sh.filter(r => r.sure).length === 0, sh.map(r => [r.p, r.b, r.code, r.sure, r.why]));
  }
  // ── tick all / untick all ──
  {
    const t = world(); t.ctx.bksOpen("tm"); t.ctx.bksFindOpen(); t.ctx.bksFindFile(file("tm", TM)); await flush();
    const before = J(rows(t).map(r => [r.k, r.key || r.src, r.p, r.sure, r.fit]));
    ok("each group has Tick all and Untick all ('did not fit' has none)", /bksFindTickAll\('cn',true\)/.test(t.inner()) && /bksFindTickAll\('ss',false\)/.test(t.inner()) && !/bksFindTickAll\('nf'/.test(t.inner()));
    t.ctx.bksFindTickAll("cn", true);
    ok("Tick all ticks every row in that group, and only that group", rows(t).filter(r => t.ctx.bksFindGrp(r) === "cn").every(r => r.tick) && rows(t).filter(r => t.ctx.bksFindGrp(r) === "sn").every(r => !r.tick));
    t.ctx.bksFindTickAll("ss", false); t.ctx.bksFindTickAll("nf", true);
    ok("Untick all unticks that group; a row that did not fit can't be ticked", rows(t).filter(r => t.ctx.bksFindGrp(r) === "ss").every(r => !r.tick) && rows(t).filter(r => !r.fit).every(r => !r.tick));
    ok("…ticks are all that changed: the same rows, nothing written", J(rows(t).map(r => [r.k, r.key || r.src, r.p, r.sure, r.fit])) === before && t.dbs.log.length === 0);
  }
  // ── Save ──
  let saved;
  {
    const i5 = rows(w).findIndex(r => r.k === "chip" && r.src === 5); w.ctx.bksFindTick(i5, true);   // a not-sure one ticked by hand
    const i3 = rows(w).findIndex(r => r.k === "sec" && r.key === "lesson_3"); w.ctx.bksFindTick(i3, false);
    w.ctx.bksFindSave(); await flush();
    const ws = w.dbs.writes();
    ok("Save → ONE update on workbooks/tm (all or nothing)", ws.length === 1 && ws[0].op === "update" && ws[0].p === "workbooks/tm", ws.map(x => [x.op, x.p]));
    saved = ws[0] && ws[0].v;
    const B = BOOKS().tm.links;
    const want = {
      "toc/sec/lesson_1": 1, "toc/sec/lesson_4": 9,
      "links/5": [{ b: "rdr", p: 3, t: "Sample Story Readers p. 3" }],
      "links/3": [{ b: "wbk", p: 2, t: "1.1 Sound Hunt" }],
      "links/4": [{ b: "wbk", p: 3, t: "1.2 Letter Trace" }],
      "links/6": [{ b: "wbk", p: 4, t: "2.1 Read Aloud" }],
      "links/7": [B[7][0], { b: "wbk", p: 6, t: "2.2 Match Up" }],
      "links/8": [{ b: "wbk", p: 7, t: "3.1 Big Words" }, { b: "wbk", p: 8, t: "3.2 Small Words" }],
      "links/9": [B[9][0], B[9][1], B[9][2], { b: "wbk", p: 10, t: "3.4 Once More" }] };
    const sortK = o => JSON.stringify(Object.keys(o || {}).sort().map(k => [k, o[k]]));
    ok("…exactly the ticked rows: 2 starts (Lesson 3 unticked by hand; the Lesson 2 change and Review A unticked), the sure chips + the one ticked by hand", sortK(saved) === sortK(want), saved);
    ok("…chips already on a page come first, byte for byte, same order, same fields (array- and object-stored)", saved && J(saved["links/7"][0]) === J(B[7][0]) && J(saved["links/9"].slice(0, 3)) === J([B[9][0], B[9][1], B[9][2]]));
    ok("…no page passes 4", saved && Object.keys(saved).filter(k => /^links/.test(k)).every(k => saved[k].length <= 4));
    ok("…said plainly, with Undo for this visit only", /✓ Saved 2 lesson starts and 8 chips/.test(text(w.inner())) && /onclick="bksFindUndo\(\)"/.test(w.inner()) && /Undo is gone once you close this/.test(text(w.inner())), text(w.inner()).slice(-500));
  }
  // ── Undo: the exact before-values ──
  {
    apply(w.ctx.wbBooks, saved);   // what the workbooks listener does with the save
    w.ctx.bksFindUndo(); await flush();
    const u = w.dbs.writes()[1];
    ok("Undo → ONE update on workbooks/tm with the exact before-values (null where nothing was)", u && u.op === "update" && u.p === "workbooks/tm" &&
      J(Object.keys(u.v).sort()) === J(Object.keys(saved).sort()) && u.v["toc/sec/lesson_1"] === null && u.v["links/3"] === null && J(u.v["links/7"]) === J(BOOKS().tm.links[7]) && J(u.v["links/9"]) === J(BOOKS().tm.links[9]), u);
    const back = BOOKS(); apply(back, saved); apply(back, u.v);
    ok("…applied, the book is exactly as it was (the object-stored page back as an object)", J(back.tm) === J(BOOKS().tm));
    ok("…and Undo is gone after use", !/bksFindUndo\(\)/.test(w.inner()));
  }
  {
    const v = world(); v.ctx.bksOpen("tm"); v.ctx.bksFindOpen(); v.ctx.bksFindFile(file("tm", TM)); await flush(); v.ctx.bksFindSave(); await flush();
    const s1 = v.dbs.writes()[0].v; apply(v.ctx.wbBooks, s1); v.ctx.wbBooks.tm.toc.sec.lesson_1 = 2;   // moved on another device
    v.ctx.bksFindUndo(); await flush();
    ok("Undo after the book changed elsewhere writes nothing and says so", v.dbs.writes().length === 1 && /changed since/.test(text(v.inner())));
    const x = world(); x.ctx.bksOpen("tm"); x.ctx.bksFindOpen(); x.ctx.bksFindFile(file("tm", TM)); await flush();
    x.ctx.bksClose(); x.ctx.bksOpen("tm");
    ok("closing the sheet drops the words, the results and any Undo", !x.S().find);
  }
  // ── dry run, no database, a kid's device ──
  {
    const d = world({ dry: true }); d.ctx.bksOpen("tm"); d.ctx.bksFindOpen(); d.ctx.bksFindFile(file("tm", TM)); await flush(); d.ctx.bksFindSave(); await flush();
    ok("dry run: Save writes nothing, says so, and offers no Undo", d.dbs.log.length === 0 && /Dry run — nothing was saved/.test(text(d.inner())) && !/bksFindUndo\(\)/.test(d.inner()));
    const n = world({ noDb: true }); n.ctx.bksOpen("tm"); n.ctx.bksFindOpen(); n.ctx.bksFindFile(file("tm", TM)); await flush(); n.ctx.bksFindSave(); await flush();
    ok("no database: nothing written, said plainly", /Not connected to the database — nothing was saved/.test(text(n.inner())));
    const k = world({ mom: false });
    k.ctx.bksOpen("tm"); k.ctx.bksFindOpen(); k.ctx.bksFindFile(file("tm", TM)); await flush(); k.ctx.bksFindSave(); k.ctx.bksFindUndo(); await flush();
    ok("a kid's device: nothing drawn, nothing read, nothing written", Object.keys(k.doc.top).length === 0 && k.dbs.log.length === 0 && k.S() === null);
    const m = world(); m.ctx.bksOpen("tm"); m.ctx.bksFindOpen(); m.ctx.bksFindFile(file("tm", TM)); await flush(); m.ctx._mom = false; m.ctx.bksFindSave(); await flush();
    ok("Mom mode gone before Save: nothing written", m.dbs.writes().length === 0);
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
