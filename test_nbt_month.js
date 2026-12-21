// 🗒️ NBTCAL (Andrew's "yes" 2026-12-20): for a child who is behind, the This Month page opened from today's card shows the
// month and the week it really is — the marked row, "Week N · this week", and across a month turn the whole grid, the month's
// name, season, year, "has N days", "N days in …", "N weeks on the calendar". Screen only; nothing written.
//  (a) the block: once, after SINGALONG_END; writes nothing; no kid names; no 🔀; parses; the fixture takes it out
//  (b) the pure steps: month facts, today's week, the built year, every kind of text piece
//  (c) the wiring: only today's card asks for it, on the line after NBTDATE's
//  (d) the three real This Month pages (Pre-K look, 1st grade, 📚 library 1st–2nd) in headless Chrome:
//      same month another week · December → January · today's own week left exactly as built · every other page untouched
// Run: node test_nbt_month.js
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const src = rd("index.html");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const slice = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b); if (i < 0 || j < i) throw new Error("block " + a); return src.slice(i, j + b.length); };

// ════════════ (a) the block ════════════
console.log("(a) the block");
const BLK = slice("// NBTCAL_START", "// NBTCAL_END");
const code = BLK.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
ok("NBTCAL once, right after SINGALONG_END", src.split("// NBTCAL_START").length === 2 && src.indexOf("// SINGALONG_END\n\n// NBTCAL_START") > 0);
ok("cites his words and the date", /2026-12-20/.test(BLK) && /the\n\/\/ current date, the current calendar, the current schedule shows up/.test(BLK));
ok("writes nothing: no db, no storage, no set / update / transaction", !/\bdb\b|\.set\(|\.update\(|transaction|HA_LS|localStorage/.test(code));
ok("no kid or family names", !/\b(lincoln|ellis|lucy|julian|caleb|howe|adrienne|andrew)\b/i.test(code));
ok("no 🔀 in index.html", src.indexOf("\u{1F500}") < 0);
try { new Function(BLK); ok("parses", true); } catch (e) { ok("parses", false, e.message); }
{ const FX = require("./test_fixtures/nbt_month_out.js"), CH = require("./test_fixtures/control_chain.js");
  const o = FX.out(src);
  ok("the fixture takes the block and its hook line out, and is in the control chain", o.indexOf("NBTCAL") < 0 && o.indexOf("nbtMonthNow") < 0 && FX.out(o) === o && CH.files().indexOf("nbt_month_out.js") >= 0); }

// ════════════ (b) the pure steps ════════════
console.log("(b) the pure steps");
const DATEBLK = slice("// NBTDATE_START", "// NBTDATE_END");
const PRE = src.slice(src.indexOf("const NBT_DAYS=["), src.indexOf("\n", src.indexOf("const NBT_DAY3=")) + 1);
const LIB = PRE + "function nbtPages(doc){ return doc?Array.prototype.slice.call(doc.querySelectorAll('.page')):[]; }\n" + DATEBLK + "\n" + BLK;
const S = new Function(LIB + "\nreturn {nbtMnInfo,nbtMnRow,nbtMnWeek,nbtMnYear,nbtMnText};")();
const DEC = S.nbtMnInfo(2026, 11), JAN = S.nbtMnInfo(2027, 0), FEB = S.nbtMnInfo(2027, 1), MAR = S.nbtMnInfo(2027, 2);
ok("December 2026: 31 days, the 1st is a Tuesday, 5 rows", DEC.daysIn === 31 && DEC.firstDow === 2 && DEC.rows === 5, DEC);
ok("January 2027: 31 days, the 1st is a Friday, 6 rows", JAN.daysIn === 31 && JAN.firstDow === 5 && JAN.rows === 6, JAN);
ok("February 2027: 28 days, the 1st is a Monday, 5 rows", FEB.daysIn === 28 && FEB.firstDow === 1 && FEB.rows === 5, FEB);
ok("today's week: Monday Dec 21 → 21–25", S.nbtMnWeek(DEC, 21).join() === "21,22,23,24,25");
ok("today's week: Wednesday Dec 30 → 28–31 (Friday is January's)", S.nbtMnWeek(DEC, 30).join() === "28,29,30,31");
ok("today's week: Monday Jan 4 → 4–8; Friday Jan 1 → only the 1st", S.nbtMnWeek(JAN, 4).join() === "4,5,6,7,8" && S.nbtMnWeek(JAN, 1).join() === "1");
ok("a Sunday looks ahead to the week that starts tomorrow (Dec 20 → 21–25)", S.nbtMnWeek(DEC, 20).join() === "21,22,23,24,25");
ok("the row of a date: Dec 17 is row 2, Jan 4 is row 1", S.nbtMnRow(DEC, 17) === 2 && S.nbtMnRow(JAN, 4) === 1);
ok("the built year is the one nearest today (December read in January = last year)", S.nbtMnYear(11, new Date(2027, 0, 4)) === 2026 && S.nbtMnYear(0, new Date(2026, 11, 28)) === 2027 && S.nbtMnYear(11, new Date(2026, 11, 22)) === 2026);
const T = (s) => S.nbtMnText(s, DEC, JAN);
[["❄️ December", "❄️ January"], ["❄️ December 2026", "❄️ January 2027"], ["December has 31 days · this week is the green row", "January has 31 days · this week is the green row"],
  ["days in December", "days in January"], ["The 1st of December is a", "The 1st of January is a"], ["of December ", "of January "],
  ["How many Saturdays are in December?", "How many Saturdays are in January?"], ["What month comes after December?", "What month comes after January?"]]
  .forEach(([a, b]) => ok("“" + a + "” → “" + b + "”", T(a) === b, T(a)));
["Week 16", "Dec 14–18, 2026", "Point to today's number", "Every morning:", "31", "this week", "X off each day as it comes", "2026"].forEach((s) => ok("stays: “" + s + "”", T(s) === s, T(s)));
const T2 = (s) => S.nbtMnText(s, FEB, MAR);
[["❄️ February", "🌸 March"], ["February has 28 days · this week is the green row", "March has 31 days · this week is the green row"],
  ["Winter · this week is the blue row · X off each day as it comes", "Spring · this week is the blue row · X off each day as it comes"]]
  .forEach(([a, b]) => ok("season / days turn: “" + a + "” → “" + b + "”", T2(a) === b, T2(a)));

// ════════════ (c) the wiring ════════════
console.log("(c) the wiring");
ok("the viewer asks for it only when today's card opened the notebook, on the line after NBTDATE's",
  /nbtDateNow\(fr\.contentDocument,v\.meta,v\.day\);[^\n]*\n    if\(opts\.dateNow&&typeof nbtMonthNow==="function"\) nbtMonthNow\(fr\.contentDocument,v\.meta\);/.test(src));
ok("one caller only (the answer key pane and the Notebook tab show the page as built)", src.split("nbtMonthNow(").length === 3 && src.split("dateNow:true").length === 2);

// ════════════ (d) the real pages, in headless Chrome ════════════
console.log("(d) the real This Month pages (headless Chrome)");
let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { chromium = null; }
const EXE = [process.env.CHROME_BIN, process.env.CHROME, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].filter((p) => p && fs.existsSync(p))[0];
(async () => {
  if (!chromium) console.log("  real pages — SKIPPED (no playwright here)");
  else {
    const w = {}; (new Function("window", "document", rd("notebooks.js")))(w, undefined); const NB = w.HoweNotebooks;
    const DATES = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
    const T5 = ["📖 Morning Notebook — Morning Notebook", "📄 Math Book — p. 12", "📖 Closing Notebook — Closing Notebook"];
    const all = { on: true, days: { monday: true, tuesday: true, wednesday: true, thursday: true, friday: true } };
    const build = (kid, extra) => NB.generate(kid, Object.assign({ weekNum: "week16", weekDates: "Dec 14–18, 2026", nbPageTags: true,
      weekData: { dates: DATES, tasks: Object.keys(DATES).flatMap((d) => T5.map((t) => ({ who: kid, day: d, title: t, time: "8:00 AM" }))) }, extraPages: { thisMonth: all } }, extra || {})).student;
    const kids = Object.keys(NB.GENERATORS || {}), I = NB._internal || {};
    const find = (fn) => kids.filter((k) => NB.GENERATORS[k].build === fn)[0];
    const books = [["Pre-K look", build(find(I.generateJulian) || "julian")], ["1st grade", build(find(I.generateLucy) || "lucy")], ["library 1st–2nd", build("kidm", { notebookType: "lib12" })]];
    const RUN = function (na) {
      var pages = [].slice.call(document.querySelectorAll(".page"));
      var meta = pages.map(function (p) { return { days: (p.getAttribute("data-nb-day") || "week").split(/\s+/), name: p.getAttribute("data-nb-name") || "" }; });
      var before = pages.map(function (p) { return p.outerHTML; });
      var n = nbtMonthNow(document, meta, new Date(na[0], na[1], na[2], 9, 30));
      var i = meta.map(function (m) { return m.name; }).indexOf("This Month"), p = pages[i], g = p && nbtMnGrid(p);
      var cells = g ? [].slice.call(g.querySelectorAll('[class*="-cell"]')) : [];
      return { n: n, has: i >= 0, others: pages.every(function (q, k) { return k === i || q.outerHTML === before[k]; }), same: p ? p.outerHTML === before[i] : null,
        text: p ? p.textContent.replace(/\s+/g, " ") : "", nums: cells.filter(function (c) { return !/\bblank\b/.test(c.className); }).map(function (c) { return c.textContent; }),
        lead: cells.findIndex(function (c) { return !/\bblank\b/.test(c.className); }), total: cells.length,
        lit: cells.filter(function (c) { return /\bthisweek\b/.test(c.className); }).map(function (c) { return c.textContent; }),
        now: g ? [].slice.call(g.querySelectorAll('[class*="-rowlab"].now')).map(function (c) { return c.textContent.trim(); }) : [],
        labs: g ? [].slice.call(g.querySelectorAll('[class*="-rowlab"]')).map(function (c) { return c.textContent.trim(); }).filter(Boolean) : [],
        heads: g ? [].slice.call(g.querySelectorAll('[class*="-hd"]')).map(function (c) { return c.textContent.trim(); }) : [],
        fits: g ? g.scrollHeight <= g.clientHeight + 2 && p.scrollHeight <= p.clientHeight + 2 : null };
    };
    const b = await chromium.launch(EXE ? { executablePath: EXE } : {});
    const run = async (html, now) => {
      const pg = await b.newPage({ viewport: { width: 900, height: 1200 } });
      await pg.route(/^https?:/, (r) => r.abort());
      await pg.setContent(html, { waitUntil: "domcontentloaded" });
      await pg.addScriptTag({ content: LIB + "\nwindow.nbtMonthNow=nbtMonthNow;window.nbtMnGrid=nbtMnGrid;" });
      const R = await pg.evaluate(RUN, now); await pg.close(); return R;
    };
    for (const [name, html] of books) {
      const own = await run(html, [2026, 11, 16]);   // Wednesday of the built week
      ok(name + ": has a This Month page", own.has);
      ok(name + ": opened in its own week → nothing changes at all", own.n === 0 && own.same === true && own.others);
      const wk = await run(html, [2026, 11, 22]);   // the next Tuesday, same month
      ok(name + ": a week later the marked row is today's week (21–25), December stays", wk.n === 1 && wk.lit.join() === "21,22,23,24,25" && /December/.test(wk.text) && !/January/.test(wk.text) && wk.nums.length === 31, [wk.lit, wk.n]);
      ok(name + ": no other page changed", wk.others);
      if (wk.labs.length) ok(name + ": the row label and the fact say Week 4", wk.now.join() === "Week 4" && /Week 4 ?this week/i.test(wk.text) && !/Week 3 ?this week/i.test(wk.text), [wk.now, wk.text.slice(0, 400)]);
      const jan = await run(html, [2027, 0, 4]);   // Monday January 4, after the break
      ok(name + ": on January 4 the grid is January 2027 (1 on a Friday, 31 days, 6 rows of 7)", jan.n === 1 && jan.nums.join() === Array.from({ length: 31 }, (_, k) => k + 1).join() && jan.lead === 5 && jan.total === 42, [jan.lead, jan.total, jan.nums.length]);
      ok(name + ": the marked row is January 4–8", jan.lit.join() === "4,5,6,7,8", jan.lit);
      ok(name + ": it names January, never December", /January/.test(jan.text) && !/December/.test(jan.text), jan.text.slice(0, 500));
      ok(name + ": the Sun–Sat heads are kept", jan.heads.join() === "Sun,Mon,Tue,Wed,Thu,Fri,Sat", jan.heads);
      ok(name + ": the six-row month still fits its page", jan.fits === true);
      ok(name + ": no other page changed (January)", jan.others);
      if (jan.labs.length) ok(name + ": six row labels, Week 2 is now, the facts say 6 weeks and Week 2", jan.labs.join() === "Week 1,Week 2,Week 3,Week 4,Week 5,Week 6" && jan.now.join() === "Week 2" && /6 ?weeks on the calendar/i.test(jan.text) && /Week 2 ?this week/i.test(jan.text) && /January 2027/.test(jan.text), [jan.labs, jan.now]);
      const feb = await run(html, [2027, 1, 10]);
      ok(name + ": February: 28 numbers, 1 on a Monday, says 28 days", feb.nums.length === 28 && feb.lead === 1 && /(has 28 days|28 ?days in February)/i.test(feb.text) && !/31 ?days in/i.test(feb.text), feb.text.slice(0, 300));
    }
    await b.close();
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
