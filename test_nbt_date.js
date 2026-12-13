// 📅 NBTDATE (Andrew's ask 2026-12-13): the notebook page opened from today's card shows TODAY's date — weekday, date, month,
// season, year, the traced date line, the lit day in the Sun–Sat strip, the month/day tile and the day's cheer badge — while the
// lessons stay the ones the child hasn't finished (NBTBOOK keeps the child on that notebook day). Screen only; nothing written.
//  (a) the block: once, after NBTFOCUS_END; writes nothing; no kid names; no 🔀
//  (b) the pure steps: the plan, every kind of dated piece, a lesson sentence untouched, year / month / season turns
//  (c) the wiring: only today's card asks for it; the Notebook tab opens the pages as built
//  (d) every real notebook (Pre-K, 1st, 4th, 6th, a library band) in headless Chrome: Thursday's pages opened on a Monday
//      a week later → the dated bits say Monday December 14, every lesson word and every other page is exactly as built
// Run: node test_nbt_date.js
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const src = rd("index.html");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const slice = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b); if (i < 0 || j < i) throw new Error("block " + a); return src.slice(i, j + b.length); };

// ════════════ (a) the block ════════════
console.log("(a) the block");
const BLK = slice("// NBTDATE_START", "// NBTDATE_END");
const code = BLK.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
ok("NBTDATE once, right after NBTFOCUS_END", src.split("// NBTDATE_START").length === 2 && src.indexOf("// NBTFOCUS_END\n\n// NBTDATE_START") > 0);
ok("cites her words and the date", /2026-12-13/.test(BLK) && /the content would be what\n\/\/ doesn't move/.test(BLK));
ok("writes nothing: no db, no storage, no set / update / transaction", !/db\b|\.set\(|\.update\(|transaction|HA_LS|localStorage/.test(code));
ok("no kid or family names", !/\b(lincoln|ellis|lucy|julian|caleb|howe|adrienne|andrew)\b/i.test(code));
ok("no 🔀 in index.html", src.indexOf("\u{1F500}") < 0);
try { new Function(BLK); ok("parses", true); } catch (e) { ok("parses", false, e.message); }

// ════════════ (b) the pure steps ════════════
console.log("(b) the pure steps");
const PRE = src.slice(src.indexOf("const NBT_DAYS=["), src.indexOf("\n", src.indexOf("const NBT_DAY3=")) + 1);
const S = new Function(PRE + "function nbtPages(doc){ return doc?Array.prototype.slice.call(doc.querySelectorAll('.page')):[]; }\n" + BLK +
  "\nreturn {nbtDnPlan,nbtDnText,nbtDnSame};")();
const MON14 = new Date(2026, 11, 14, 9, 30);   // Monday December 14, 2026
const P = S.nbtDnPlan("thursday", "December 10", MON14);
ok("plan: Thursday December 10 → Monday December 14 (4 days on, weekday step 4)", P && P.off === 4 && P.from.d === 10 && P.from.m === 11 && P.from.y === 2026 && P.to.d === 14 && P.to.dow === 0, P);
ok("plan: no date → none", S.nbtDnPlan("thursday", "", MON14) === null && S.nbtDnPlan("thursday", "Week 15", MON14) === null && S.nbtDnPlan("week", "December 10", MON14) === null);
ok("plan: today's own page is the same day (nothing to do)", S.nbtDnSame(S.nbtDnPlan("monday", "December 14", MON14)) && !S.nbtDnSame(P));
const T = (s) => S.nbtDnText(s, P);
const cases = [
  ["Thursday", "Monday"], ["THURSDAY", "MONDAY"], ["December 10", "December 14"], ["Thursday · December 10", "Monday · December 14"],
  ["Howe Academy · Daily Operations · Week 15 · Thursday", "Howe Academy · Daily Operations · Week 15 · Monday"],
  ["Thursday — Read and answer", "Monday — Read and answer"], ["Kid · Thursday", "Kid · Monday"],
  ["Wednesday", "Sunday"], ["Friday", "Tuesday"],   // Yesterday / Tomorrow move with today
  ["December · ❄️ Winter", "December · ❄️ Winter"], ["2026", "2026"],
  ["#D#e#c#e#m#b#e#r #1#0, #2#0#2#6", "#D#e#c#e#m#b#e#r #1#4, #2#0#2#6"],
  ["of December · Week ", "of December · Week "],
];
cases.forEach(([a, b]) => ok("“" + a + "” → “" + b + "”", T(a) === b, T(a)));
const kept = ["The blue egg does not hatch on Wednesday.", "Week 15", "Daily Page — Friday is fun", "✨ Almost Friday!", "Today is", "#J#U#L#I#A#N", "#B#B#B#B",
  "One thing to remember for tomorrow:", "3 things I'm grateful for today", "May need Mom", "10", "Dec"];
kept.forEach((s) => ok("a lesson word / non-date piece stays: “" + s + "”", T(s) === s, T(s)));
// a month / season / year turn: Friday November 27 → Tuesday January 5
const P2 = S.nbtDnPlan("friday", "November 27", new Date(2027, 0, 5, 8));
ok("plan across the new year: built 2026, today 2027", P2 && P2.from.y === 2026 && P2.to.y === 2027 && P2.off === 4, P2);
const T2 = (s) => S.nbtDnText(s, P2);
[["November 27", "January 5"], ["November", "January"], ["of November · Week ", "of January · Week "], ["🍂 Fall", "❄️ Winter"], ["2026", "2027"],
  ["November 27, 2026", "January 5, 2027"], ["#N#o#v#e#m#b#e#r #2#7, #2#0#2#6", "#J#a#n#u#a#r#y #5, #2#0#2#7"], ["Friday", "Tuesday"], ["Thursday", "Monday"]]
  .forEach(([a, b]) => ok("turn: “" + a + "” → “" + b + "”", T2(a) === b, T2(a)));
// Mom moved the bookmark ahead: a page for a later day opened earlier still shows today
const P3 = S.nbtDnPlan("friday", "December 18", MON14);
ok("a later day's page opened today shows today", P3 && S.nbtDnText("Friday · December 18", P3) === "Monday · December 14");

// ════════════ (c) the wiring ════════════
console.log("(c) the wiring");
ok("today's card opens with dateNow", /function nbtCardOpen\([\s\S]*?nbtOpen\(kid,w\.wk,\{day:w\.day,dateNow:true\}\);   \/\/ 📅 NBTDATE/.test(src));
ok("only one opener asks for it (the Notebook tab and the rest open the pages as built)", src.split("dateNow:true").length === 2);
ok("the viewer re-dates only when asked, after the page list is read and before the first page shows",
  /v\.meta=nbtTodayMeta\(fr\.contentDocument,v\.days\);[^\n]*\n    if\(opts\.dateNow&&typeof nbtDateNow==="function"\) nbtDateNow\(fr\.contentDocument,v\.meta,v\.day\);/.test(src));
ok("the answer key pane is not re-dated", src.split("nbtDateNow(").length === 3);

// ════════════ (d) every real notebook, in headless Chrome ════════════
console.log("(d) the real notebooks, Thursday's pages opened on Monday December 14 (headless Chrome)");
const CHROME = process.env.CHROME_BIN || process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
if (!fs.existsSync(CHROME)) console.log("  real notebooks — SKIPPED (no Google Chrome at " + CHROME + "; set CHROME_BIN)");
else {
  const w = {}; (new Function("window", "document", rd("notebooks.js")))(w, undefined); const NB = w.HoweNotebooks;
  const DATES = { monday: "December 7", tuesday: "December 8", wednesday: "December 9", thursday: "December 10", friday: "December 11" };
  const T5 = ["📖 Morning Notebook — Morning Notebook", "📄 Math Book — p. 12", "📖 Closing Notebook — Closing Notebook"];
  const build = (kid, extra) => NB.generate(kid, Object.assign({ weekNum: "week15", weekDates: "Dec 7–11, 2026", nbPageTags: true,
    weekData: { dates: DATES, tasks: Object.keys(DATES).flatMap((d) => T5.map((t) => ({ who: kid, day: d, title: t, time: "8:00 AM" }))) }, extraPages: {} }, extra || {})).student;
  const kids = Object.keys(NB.GENERATORS || {});
  const find = (fn) => kids.filter((k) => NB.GENERATORS[k].build === fn)[0];
  const I = NB._internal || {};
  const books = [["Pre-K", find(I.generateJulian) || "julian"], ["1st", find(I.generateLucy) || "lucy"], ["4th", find(I.generateEllis) || "ellis"], ["6th", find(I.generateLincoln) || "lincoln"]]
    .map(([n, k]) => [n, build(k)]).concat([["library 3rd–4th", build("kidl", { notebookType: "lib34" })], ["library 1st–2nd", build("kidm", { notebookType: "lib12" })]]);
  const RUN = function () {
    var pages = [].slice.call(document.querySelectorAll(".page"));
    var meta = pages.map(function (p) { return { days: (p.getAttribute("data-nb-day") || "week").split(/\s+/), name: p.getAttribute("data-nb-name") || "" }; });
    var before = pages.map(function (p) { return p.outerHTML; });
    var tx = function (p) { return nbtDnTexts(p).map(function (t) { return t.nodeValue; }); };
    var txB = pages.map(tx);
    var on = function (p) { return [].slice.call(p.querySelectorAll(".on")).map(function (c) { return c.textContent.trim(); }).filter(function (s) { return /^[A-Z][a-z]{2}$/.test(s); }); };
    var onB = pages.map(on);
    var badge = function (p) { return nbtDnBadges(p).map(function (b) { return b.textContent + (b.style.visibility === "hidden" ? "(hidden)" : ""); }); };
    var badgeB = pages.map(badge);
    var n = nbtDateNow(document, meta, "thursday", new Date(2026, 11, 14, 9, 30));
    return { n: n, pages: pages.map(function (p, i) {
      var a = tx(p), ch = [];
      a.forEach(function (s, k) { if (s !== txB[i][k]) ch.push([txB[i][k], s]); });
      return { day: meta[i].days.join(" "), name: meta[i].name, same: p.outerHTML === before[i], ch: ch, nodes: a.length === txB[i].length, onB: onB[i], on: on(p), badgeB: badgeB[i], badge: badge(p), text: p.textContent };
    }) };
  };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nbtdate-"));
  const run = (html, tag) => {
    const f = path.join(dir, tag + ".html");
    const js = PRE + "function nbtPages(doc){ return doc?Array.prototype.slice.call(doc.querySelectorAll('.page')):[]; }\n" + BLK;
    fs.writeFileSync(f, html.replace(/<link[^>]*fonts\.googleapis[^>]*>/g, "").replace("</body>", () => "<script>" + js + "\nwindow.addEventListener('load',function(){document.body.setAttribute('data-r',encodeURIComponent(JSON.stringify((" + RUN.toString() + ")())));});</script></body>"));   // a function: the code holds "$&", which a plain replace string would expand
    for (let tryN = 0; tryN < 3; tryN++) {
      const r = cp.spawnSync(CHROME, ["--headless=new", "--disable-gpu", "--no-sandbox", "--no-first-run", "--no-default-browser-check", "--user-data-dir=" + path.join(dir, "prof_" + tag + tryN), "--virtual-time-budget=3000", "--dump-dom", "file://" + f], { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 28, timeout: 120000 });
      const m = /data-r="([^"]*)"/.exec(String(r.stdout || ""));
      if (m) return JSON.parse(decodeURIComponent(m[1]));
    }
    return null;
  };
  const dateish = (s) => /^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|MONDAY|TUESDAY|WEDNESDAY|THURSDAY|FRIDAY|December \d+|December|of December|\d{4}|Dec|\d{1,2})$/.test(s.trim()) ||
    s.split(/\s[·—|]\s/).some((x) => /^(Monday|Thursday|THURSDAY|December \d+)$/.test(x.trim())) || /^#D#e#c/.test(s.trim());
  books.forEach(([name, html]) => {
    const R = run(html, name.replace(/\W+/g, "_"));
    if (!R) { ok(name + ": Chrome ran the page", false); return; }
    const thu = R.pages.filter((p) => p.day.split(" ").indexOf("thursday") >= 0 && !p.same);
    const daily = R.pages.filter((p) => p.day === "thursday" && p.name === "Daily page")[0];
    ok(name + ": Thursday's daily page was re-dated", !!daily && !daily.same && R.n >= 1, R.pages.map((p) => p.day + "|" + p.name + "|" + p.same));
    if (!daily) return;
    ok(name + ": no page of another day changed", R.pages.every((p) => p.day.split(" ").indexOf("thursday") >= 0 || p.same), R.pages.filter((p) => !p.same).map((p) => p.day + "|" + p.name));
    ok(name + ": only dated pages changed (a Thursday page with no date — brain break, puzzles — is as built)", thu.every((p) => /Daily page|Read and answer|Daily skills/.test(p.name)), thu.map((p) => p.name));
    ok(name + ": no text node added or lost", R.pages.every((p) => p.nodes));
    const allCh = [].concat.apply([], thu.map((p) => p.ch)), badges = [].concat.apply([], thu.map((p) => p.badgeB));
    ok(name + ": every changed piece was a date piece or the day's cheer badge (no lesson word changed)", allCh.length > 0 && allCh.every(([a]) => dateish(a) || badges.indexOf(a) >= 0), allCh.filter(([a]) => !dateish(a) && badges.indexOf(a) < 0));
    ok(name + ": it now says Monday and December 14, never Thursday or December 10", /Monday|MONDAY/.test(daily.text) && /December 14/.test(daily.text) && !/Thursday|THURSDAY|December 10/.test(daily.text), allCh);
    if (daily.onB.length) ok(name + ": the lit day in the Sun–Sat strip moved Thu → Mon", daily.onB.join() === "Thu" && daily.on.join() === "Mon", [daily.onB, daily.on]);
    if (/#D#e#c/.test(daily.text) || daily.ch && allCh.some(([a]) => /^\s*#D#e#c/.test(a))) ok(name + ": the traced date line now reads December 14, 2026", /#D#e#c#e#m#b#e#r #1#4, #2#0#2#6/.test(daily.text) && !/#D#e#c#e#m#b#e#r #1#0/.test(daily.text), allCh);
    if (/Pre-K/.test(name)) ok(name + ": Yesterday Sunday · Today Monday · Tomorrow Tuesday", /Yesterday\s*Sunday\s*· Today\s*Monday\s*· Tomorrow\s*Tuesday/.test(daily.text.replace(/\s+/g, " ")), daily.text.slice(0, 900));
    if (daily.badgeB.length) {
      const mon = R.pages.filter((p) => p.day === "monday" && p.name === "Daily page")[0];
      ok(name + ": the cheer badge is Monday's own (" + (mon && mon.badge.join()) + ")", mon && daily.badge.join() === mon.badge.join() && daily.badgeB.join() !== daily.badge.join(), [daily.badgeB, daily.badge]);
    }
  });
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
