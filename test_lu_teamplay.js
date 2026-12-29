// 🔤 Lucy's weekly "Letter Team Play" page (Andrew 2026-12-23): paper work that is not the drill, for the phonograms Logic of
// English Foundations B has taught her. notebooks.js LU_TEAMPLAY block + its three marked lines in generateLucy; it reads the
// same ctx.loe the phonogram of the day reads (index.html LOELINK), so no index.html change. Run: node test_lu_teamplay.js
// (CHROME_BIN=<chrome> to also measure that the pages fit; else Playwright's Chromium or Google Chrome; no Chrome = that part is skipped)
const fs = require("fs"), path = require("path");
global.window = {};
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
eval(NBSRC);
const NB = window.HoweNotebooks, I = NB._internal;
const idx = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d ? "  → " + d : "")); } }

// the ladder exactly as index.html carries it (LOELINK)
const SPRINT_LOE_B = new Function(idx.slice(idx.indexOf("const SPRINT_LOE_B="), idx.indexOf("// Foundations C (lessons 81+)")) + "; return SPRINT_LOE_B;")();
const lessonOf = {}; SPRINT_LOE_B.forEach(p => { lessonOf[p.pg] = p.lesson; });
const taughtTo = (lesson) => SPRINT_LOE_B.filter(p => p.lesson <= lesson);
// letter teams the book teaches AFTER Foundations B (C and on): none may sit in a sentence, a question or a clue word
const LATER = ["ir", "ur", "ear", "wor", "wr", "oo", "ow", "kn", "gn", "dge", "ph", "ei", "ey", "ew", "ui", "oe", "aw", "au", "ie"];
const clean = (text, pg) => I.ltpTeams(text).every(t => lessonOf[t.pg] <= lessonOf[pg]) && I.ltpTeams(text).some(t => t.pg === pg) && !LATER.some(l => text.toLowerCase().indexOf(l) >= 0);

const dates = { monday: "December 28", tuesday: "December 29", wednesday: "December 30", thursday: "December 31", friday: "January 1" };
const titles = ["Morning Notebook", "Dimensions Math 1A", "HWT", "Closing Notebook"];
const tasks = titles.flatMap(t => Object.keys(dates).map(d => ({ who: "lucy", day: d, title: t, time: "8:00 AM" })));
const base = (extra) => Object.assign({ weekNum: "week17", weekDates: "Dec 28 – Jan 1", weekData: { dates, tasks }, extraPages: {} }, extra || {});
const pageOf = (html, label) => { const i = html.indexOf('<div class="page-label">' + label); if (i < 0) return ""; const j = html.indexOf('<div class="page-label">', i + 10); return html.slice(i, j < 0 ? html.length : j); };

console.log("the banks follow the book");
ok(SPRINT_LOE_B.length === 20 && SPRINT_LOE_B.every(p => I.LTP_SENT[p.pg] && I.LTP_CLUE[p.pg] && I.LTP_YN[p.pg]) && Object.keys(I.LTP_SENT).length === 20, "every Foundations B phonogram has a sentence, two clue words and a question; nothing else does");
let bad = SPRINT_LOE_B.filter(p => !clean(I.LTP_SENT[p.pg], p.pg)).map(p => p.pg);
ok(!bad.length, "a team's hunt sentence uses that team, and only teams the book has taught by then", bad.join(","));
bad = SPRINT_LOE_B.filter(p => !clean(I.LTP_YN[p.pg][0], p.pg) || !/^(yes|no)$/.test(I.LTP_YN[p.pg][1]) || !/\?$/.test(I.LTP_YN[p.pg][0])).map(p => p.pg);
ok(!bad.length, "the same for its yes-or-no question, which ends in ? and has a yes / no answer", bad.join(","));
bad = SPRINT_LOE_B.filter(p => I.LTP_CLUE[p.pg].length !== 2 || !I.LTP_CLUE[p.pg].every(c => clean(c[0], p.pg) && c[0].split(p.pg).length === 2 && c[1].length > 5 && c[1].toLowerCase().indexOf(c[0]) < 0)).map(p => p.pg);
ok(!bad.length, "each clue word holds its team once, no later team, and the clue never says the word", bad.join(","));
const allText = SPRINT_LOE_B.map(p => I.LTP_SENT[p.pg] + " " + I.LTP_YN[p.pg][0]).join(" ").toLowerCase().split(/[^a-z]+/);
bad = SPRINT_LOE_B.flatMap(p => I.LTP_CLUE[p.pg].map(c => c[0])).filter(x => allText.indexOf(x) >= 0);
ok(!bad.length, "a clue word is in no sentence or question, so the page never shows the word she must finish", bad.join(","));
ok(SPRINT_LOE_B.every(p => /^[A-Z][A-Za-z ,]+[.?]$/.test(I.LTP_SENT[p.pg]) && I.LTP_SENT[p.pg].split(" ").length <= 10), "sentences are short (ten words or fewer), plain letters, a capital and an end mark");
ok(I.ltpTeams("Fetch the dough").map(t => t.pg).join(" ") === "tch th ough", "team finder: the longest team wins (tch not ch, ough not ou)");
ok(I.ltpMarked("At night the ship") === "At n[igh]t [th]e [sh]ip", "the grown-up's copy brackets each team");
const COUNTS = { sh: 3, th: 4, ck: 7, igh: 6, ch: 4, ee: 7, er: 5, wh: 8, oi: 6, oy: 6, ai: 5, ay: 4, ng: 7, ar: 5, or: 6, tch: 6, ou: 8, ough: 5, ea: 6, oa: 5 };
ok(SPRINT_LOE_B.every(p => I.ltpTeams(I.LTP_SENT[p.pg]).length === COUNTS[p.pg]), "the count of teams in each sentence (counted by hand)", SPRINT_LOE_B.filter(p => I.ltpTeams(I.LTP_SENT[p.pg]).length !== COUNTS[p.pg]).map(p => p.pg).join(","));

console.log("planner — never ahead of the book");
ok(I.ltpWeek(null, 3) === null && I.ltpWeek([], 3) === null && I.ltpWeek([{ pg: "ir", lesson: 81 }], 3) === null, "no link, nothing taught, or only a team off the B ladder → null");
let all = true, why = "";
[41, 42, 46, 48, 49, 50, 51, 52, 53, 54, 60, 64, 65, 71, 73, 74, 79, 80].forEach(L => { for (let wn = 1; wn <= 40; wn++) {
  const t = taughtTo(L).map(p => p.pg), w = I.ltpWeek(taughtTo(L).slice().reverse(), "week" + wn);
  const used = w.hunt.map(h => h.pg).concat(w.fill.map(f => f.pg), w.yn.map(q => q.pg), w.sort ? w.sort.cols.map(c => c.pg) : []);
  const texts = w.hunt.map(h => h.text).concat(w.yn.map(q => q.q), w.fill.map(f => f.word), w.sort ? w.sort.bank : []);
  if (w.newest !== t[t.length - 1] || w.taught.join() !== t.join()) { all = false; why = "newest/taught " + L; }
  if (!used.every(pg => t.indexOf(pg) >= 0)) { all = false; why = "team not taught " + L + "/" + wn; }
  if (!texts.every(x => I.ltpTeams(x).every(m => t.indexOf(m.pg) >= 0))) { all = false; why = "text with an untaught team " + L + "/" + wn; }
  if (w.hunt[0].pg !== w.newest || w.yn[0].pg !== w.newest || w.fill.filter(f => f.pg === w.newest).length !== 2) { all = false; why = "newest not leading " + L + "/" + wn; }
  if (new Set(w.hunt.map(h => h.pg)).size !== w.hunt.length || new Set(w.yn.map(q => q.pg)).size !== w.yn.length || new Set(w.fill.map(f => f.word)).size !== w.fill.length) { all = false; why = "repeat " + L + "/" + wn; }
  if (w.hunt.length > 3 || w.yn.length > 3 || w.fill.length > 4 || (w.sort && (w.sort.cols.length > 3 || w.sort.bank.length > 9))) { all = false; why = "too much " + L + "/" + wn; }
  if (w.sort) {
    const sT = w.sort.cols.map(c => c.pg);
    if (sT[0] !== w.newest || w.sort.bank.slice().sort().join() !== w.sort.cols.flatMap(c => c.words).sort().join()) { all = false; why = "sort bank " + L + "/" + wn; }
    if (!w.sort.cols.every(c => c.words.length >= 2 && c.words.every(x => I.ltpTeams(x).filter(m => sT.indexOf(m.pg) >= 0).map(m => m.pg).join() === c.pg))) { all = false; why = "sort word fits two columns " + L + "/" + wn; }
  } else if (t.length > 1) { all = false; why = "no sort " + L + "/" + wn; }
  if (!w.fill.every(f => f.pre + f.pg + f.post === f.word && f.clue)) { all = false; why = "fill parts " + L; }
} });
ok(all, "every book lesson × 40 weeks: only taught teams and taught-team words, newest leads, no repeats, the sort is clean", why);
let w = I.ltpWeek(taughtTo(41), 5);
ok(w.hunt.length === 1 && w.sort === null && w.fill.length === 2 && w.yn.length === 1, "one team taught: one sentence, both its words, its question, no sort");
w = I.ltpWeek(taughtTo(53), 9);
ok(w.newest === "oy" && w.sort.cols[1].pg === "oi", "the newest sorts against its twin when the book has taught it (oy · oi)");
w = I.ltpWeek(taughtTo(71), 9);
ok(w.newest === "tch" && w.sort.cols[1].pg === "ch", "tch sorts against ch");
const seen = new Set(); for (let wn = 1; wn <= 12; wn++) { const x = I.ltpWeek(taughtTo(80), wn); x.hunt.concat(x.yn).forEach(h => seen.add(h.pg)); }
ok(seen.size === 20, "review teams take turns: twelve weeks reach every taught team", seen.size + "");
ok(JSON.stringify(I.ltpWeek(taughtTo(60), 7)) === JSON.stringify(I.ltpWeek(taughtTo(60), "week7")) && JSON.stringify(I.ltpWeek(taughtTo(60), 7)) !== JSON.stringify(I.ltpWeek(taughtTo(60), 8)), "the same week prints the same page; the next week a different one");

console.log("notebook");
let o = NB.generate("lucy", base({ loe: taughtTo(60) }));
let pg = pageOf(o.student, "Letter Team Play — Week 17"), key = pageOf(o.parent, "Teaching Companion — Letter Team Play");
w = I.ltpWeek(taughtTo(60), 17);
ok(pg && (o.student.match(/page-label">Letter Team Play/g) || []).length === 1, "one Letter Team Play page in her notebook");
ok(o.student.indexOf("Letter Team Play — Week") > o.student.indexOf("End of Week") && (!/Paper doll/.test(o.student) || o.student.indexOf("Letter Team Play — Week") < o.student.indexOf("Paper doll")), "after the End of Week page, so no day page moves");
ok(w.taught.every(t => pg.indexOf('">' + t + "</span>") >= 0) && /ltp-chip new">ng</.test(pg) && (pg.match(/class="ltp-chip/g) || []).length === 13, "her letter teams at the top: all thirteen taught by Lesson 60, the newest marked");
ok(w.hunt.every(h => pg.indexOf(h.text) >= 0) && (pg.match(/I found <span class="ltp-blank">/g) || []).length === 3, "team hunt: three sentences, each with a place for her count");
ok(w.sort.bank.every(x => pg.indexOf('<span class="ltp-bw">' + x + "</span>") >= 0) && (pg.match(/class="ltp-line"/g) || []).length === w.sort.bank.length && (pg.match(/class="ltp-colh"/g) || []).length === 3, "sort: the word bank, three team columns, one line for each word");
ok(w.fill.every(f => pg.indexOf(f.clue) >= 0 && pg.indexOf(">" + f.word + "<") < 0 && pg.indexOf(f.pre + '<span class="ltp-gap"') >= 0) && (pg.match(/class="ltp-gap"/g) || []).length === 4, "finish the word: the clue and the word with a gap; the whole word is never printed");
ok(w.yn.every(q => pg.indexOf(q.q) >= 0) && (pg.match(/class="ltp-pick">yes</g) || []).length === 3 && (pg.match(/class="ltp-pick">no</g) || []).length === 3, "yes or no: three questions, yes and no to circle");
ok(/Think of a word with <strong>ng<\/strong>/.test(pg) && /class="ltp-draw"/.test(pg) && (pg.match(/<div><\/div>/g) || []).length === 3, "my own sentence: the newest team, three lines, a draw box");
ok(!/\[|teams<\/span>|ltp-ans/.test(pg) && w.hunt.every(h => pg.indexOf(String(h.count) + " teams") < 0), "no answer on the child's page (no brackets, no counts)");
ok(key && w.hunt.every(h => key.indexOf(I.ltpMarked(h.text)) >= 0 && key.indexOf(h.count + " teams") >= 0) && w.fill.every(f => key.indexOf(f.word + " (" + f.pg + ")") >= 0) && w.yn.every(q => key.indexOf(q.q + " " + q.ans) >= 0) && w.sort.cols.every(c => key.indexOf(c.words.join(" · ")) >= 0), "the grown-up's page carries every answer: bracketed sentences with counts, the sort, the words, yes / no");
ok(/not for the child/.test(key) && /say the team’s sound together and let your child find it again/.test(key), "and says how to use the page (never giving the answer)");
ok(/\.ltp-box \{/.test(o.student) && /\.ltp-box \{/.test(o.parent), "the page's styles ride along");
ok(!/\{\{lu:/.test(o.student) && !/\{\{lu:/.test(o.parent), "every colour name is painted (no {{lu:…}} left)");
ok(!/\u{1F500}/u.test(pg + key), "no 🔀");
const tab = NB.generate("lucy", base({ loe: taughtTo(60), nbTablet: true }));
ok(tab && typeof tab.student === "string", "builds for the tablet copy too");

console.log("no LOE link = the notebook as it was");
const cut = NBSRC.slice(0, NBSRC.indexOf("  // LU_TEAMPLAY_START")) + NBSRC.slice(NBSRC.indexOf("  // LU_TEAMPLAY_END") + "  // LU_TEAMPLAY_END\n".length);
const OLD = cut.split("\n").filter(l => l.indexOf("LU_TEAMPLAY") < 0).join("\n").replace(/ ltpWeek: ltpWeek, ltpTeams: ltpTeams, ltpMarked: ltpMarked, LTP_SENT: LTP_SENT, LTP_CLUE: LTP_CLUE, LTP_YN: LTP_YN,/, "");
ok(!/ltp|LTP_/.test(OLD.replace(/  \/\/ NBOWNREADY_START[\s\S]*?\/\/ NBOWNREADY_END\n/, "")) && OLD.length < NBSRC.length && NBSRC.split("\n").filter(l => l.indexOf("LU_TEAMPLAY") >= 0).length === 6, "the change is the marked block + three marked lines (and the test hook)");
const oldNB = (() => { const g = { window: {} }; new Function("window", OLD)(g.window); return g.window.HoweNotebooks; })();
[base(), base({ loe: [] }), base({ loe: null })].forEach((c, i) => { const a = NB.generate("lucy", c), b = oldNB.generate("lucy", c); ok(a.student === b.student && a.parent === b.parent, "no link (" + ["missing", "empty", "null"][i] + "): student and parent byte for byte as before"); });
const a2 = NB.generate("lucy", base({ loe: taughtTo(60) })), b2 = oldNB.generate("lucy", base({ loe: taughtTo(60) }));
const strip = (h) => h.replace(/<div class="page-label">Letter Team Play[\s\S]*?(?=<div class="page-label">|\n<\/body>)/, "").replace(/\n<div class="page-label">Teaching Companion — Letter Team Play[\s\S]*?(?=\n<div class="page-label">|\n<\/body>)/, "").replace(/\n  \/\* LU_TEAMPLAY — Letter Team Play \*\/\n(  \.ltp-[^\n]*\n)+/, "");
ok(strip(a2.student).replace(/\s+/g, " ") === b2.student.replace(/\s+/g, " "), "with the link: take the new page (and its styles) out and every other student page is unchanged");
["lincoln", "ellis", "julian"].forEach(k => { let same = false; try { const x = NB.generate(k, base({ loe: taughtTo(60) })), y = oldNB.generate(k, base({ loe: taughtTo(60) })); same = x.student === y.student && x.parent === y.parent; } catch (e) { same = "threw " + e.message; } ok(same === true, k + "'s notebook is untouched", String(same)); });
ok(/let loe=null; try\{ if\(typeof loeTaught==="function"\) loe=loeTaught\(kid\)\|\|null; \}catch\(e\)\{\}/.test(idx) && /loe:loe,/.test(idx), "index.html still passes loe = loeTaught(kid) (read-only; LOELINK) — nothing new is read or written");

console.log("the page fits (Chrome)");
const done = () => { console.log(pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); };
(async function () {
  let chromium = null, exe = process.env.CHROME_BIN || "";
  try { chromium = require("playwright").chromium; } catch (e) { try { chromium = require("playwright-core").chromium; } catch (e2) { chromium = null; } }
  if (!exe && fs.existsSync("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")) exe = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (!chromium) { console.log("  (skipped: no Playwright here)"); return done(); }
  let br = null;
  try { br = await chromium.launch(exe ? { executablePath: exe } : {}); } catch (e) { console.log("  (skipped: no Chrome here)"); return done(); }
  // every book lesson that adds a team × six weeks: the child's page and the grown-up's
  let head = "", pp = [];
  [41, 42, 46, 48, 49, 50, 51, 52, 53, 54, 60, 64, 65, 71, 73, 74, 79, 80].forEach(L => { for (let wn = 1; wn <= 6; wn++) {
    const g = NB.generate("lucy", base({ weekNum: "week" + wn, loe: taughtTo(L) }));
    if (!head) head = g.student.slice(0, g.student.indexOf("<body>") + 6);
    pp.push(pageOf(g.student, "Letter Team Play — Week").replace(/<\/body>[\s\S]*$/, ""), pageOf(g.parent, "Teaching Companion — Letter Team Play").replace(/<\/body>[\s\S]*$/, ""));
  } });
  const file = path.join(require("os").tmpdir(), "lu_teamplay_fit_" + process.pid + ".html"); fs.writeFileSync(file, head + pp.join("\n") + "</body></html>");
  try {
    const pg2 = await br.newPage({ viewport: { width: 1000, height: 1200 } });
    await pg2.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort());
    await pg2.goto("file://" + file); await pg2.waitForTimeout(600);
    const r = await pg2.evaluate(() => {
      const bad = []; let pages = 0, minOwn = 1e9;
      document.querySelectorAll(".page").forEach((page, pi) => {
        const body = page.querySelector(".body"); pages++;
        if (body.scrollHeight > body.clientHeight + 1) bad.push(pi + " body runs over by " + (body.scrollHeight - body.clientHeight));
        const br2 = body.getBoundingClientRect();
        body.querySelectorAll("*").forEach((el) => {
          const q = el.getBoundingClientRect(); if (!q.width || !q.height) return;
          if (q.right > br2.right - 39 || q.bottom > br2.bottom + 1 || q.left < br2.left + 39) bad.push(pi + " " + el.className + " past the page");
          const par = el.parentElement.getBoundingClientRect(); if (q.right > par.right + 1 && getComputedStyle(el).display !== "inline") bad.push(pi + " " + el.className + " wider than its box");
        });
        const own = body.querySelector(".ltp-lines div"); if (own) { const d = body.querySelector(".ltp-draw").getBoundingClientRect(); minOwn = Math.min(minOwn, d.height); }
      });
      return { bad: bad, pages: pages, minOwn: minOwn };
    });
    ok(r.pages === 216 && !r.bad.length, "216 pages (18 lessons × 6 weeks, child + grown-up): nothing runs past its box or the page", r.pages + " pages; " + r.bad.slice(0, 6).join(" | "));
    ok(r.minOwn >= 80, "the draw box keeps room on the fullest page (" + Math.round(r.minOwn) + "px tall at least)");
  } catch (e) { ok(false, "Chrome sweep ran", e.message); }
  try { fs.unlinkSync(file); } catch (e) {}
  await br.close(); done();
})();
