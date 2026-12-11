// 🖨 NBPRINTDAYS (Andrew's ask 2026-12-11: "if people are printing it, that they could print the days and stuff that they want,
// and it will follow their school days that are in the calendar"): the Notebook tab's 🖨 Print days… lists the kid's school
// days from the calendar for the week on screen and prints only those days' pages (+ the whole-week pages when ticked).
// (1) the day list follows the calendar, (2) the page choice, (3) the pages are the builder's own — byte for byte what 🖨 Print
// makes but for the tablet's day attributes, (4) wiring: same build + cursors as Print, nothing else written, (5) in Chromium:
// real notebooks filtered by day (runs when Playwright is installed).
// Run: node test_nb_print_days.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const nbs = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, info) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (info !== undefined ? "  → " + JSON.stringify(info) : "")); } }
const slice = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b); if (i < 0 || j < i) throw new Error("block " + a); return src.slice(i, j); };
const TAB = slice("// NBTABLET_START", "// NBTABLET_END"), PD = slice("// NBPRINTDAYS_START", "// NBPRINTDAYS_END");

console.log("block");
ok(src.split("// NBPRINTDAYS_START").length === 2, "once");
try { new Function(PD); ok(true, "parses"); } catch (e) { ok(false, "parses: " + e.message); }
ok(!/\b(lincoln|ellis|lucy|julian|caleb)\b/i.test(PD) && PD.indexOf("\u{1F500}") < 0, "no kid names, no 🔀");
ok(!/\.set\(|\.update\(|\.transaction\(|ref\([^)]*\)\.remove\(/.test(PD) && PD.indexOf("db.ref") < 0, "the block writes nothing to the database itself");

// ── (1) school days from the calendar ──
console.log("the day list");
const sb = (o) => {
  const c = { console, Object, String, Array, JSON, parseInt, NBT_DAYS: null, nbWeekOverride: o.ov || null, weekData: { tasks: o.tasks || [] },
    DAY_DT: o.dates || { monday: "Dec 14", tuesday: "Dec 15", wednesday: "Dec 16", thursday: "Dec 17", friday: "Dec 18" },
    smapIsKidOff: (kid, iso) => (o.off || {})[kid + "|" + iso] || null };
  vm.createContext(c); vm.runInContext(TAB.slice(TAB.indexOf("const NBT_DAYS="), TAB.indexOf("const NBT_DAY3=")) + "\n" + PD, c); return c;
};
const NOW = new Date("2026-12-11T12:00:00");
{
  const all = sb({}).nbPdSchoolDays("kid_a", NOW).map(x => x.day).join(",");
  ok(all === "monday,tuesday,wednesday,thursday,friday", "a plain week → Monday to Friday", all);
  const c = sb({ off: { "kid_a|2026-12-16": "Field trip", "kid_b|2026-12-18": "Off" } });
  ok(c.nbPdSchoolDays("kid_a", NOW).map(x => x.day).join(",") === "monday,tuesday,thursday,friday", "the kid's day off on the calendar is left out");
  ok(c.nbPdSchoolDays("kid_b", NOW).map(x => x.day).join(",") === "monday,tuesday,wednesday,thursday", "…per kid");
  const hol = sb({ dates: { monday: "Dec 21", tuesday: "Dec 22" } });
  ok(hol.nbPdSchoolDays("kid_a", NOW).map(x => x.day).join(",") === "monday,tuesday", "a short week has only its dated days");
  const sat = sb({ dates: { friday: "Dec 18", saturday: "Dec 19", sunday: "Dec 20" }, tasks: [{ who: "kid_a", day: "saturday", title: "Math" }] });
  ok(sat.nbPdSchoolDays("kid_a", NOW).map(x => x.day).join(",") === "friday,saturday" && sat.nbPdSchoolDays("kid_b", NOW).map(x => x.day).join(",") === "friday", "Saturday only for a kid with cards that day; never Sunday");
  const nx = sb({ ov: { wk: "week21", dates: { monday: "Dec 21", tuesday: "Dec 22" }, tasks: [] } });
  ok(nx.nbPdSchoolDays("kid_a", NOW).map(x => x.day).join(",") === "monday,tuesday", "the parked next week (Notebook tab's week picker) reads its own dates");
  ok(sb({}).nbPdSchoolDays("kid_a", NOW)[0].label === "Dec 14", "each day carries its date for the sheet");
  const iso = sb({});
  ok(iso.nbPdIso("Dec 18", new Date("2026-12-10T12:00:00")) === "2026-12-18", "next week's dates, planned ahead, stay in this year (a vacation from Dec 18 is seen)");
  ok(iso.nbPdIso("Jan 1", new Date("2026-12-24T12:00:00")) === "2027-01-01" && iso.nbPdIso("Dec 31", new Date("2027-01-02T12:00:00")) === "2026-12-31", "a week over New Year: each date in its own year");
  ok(iso.nbPdIso("December 14", NOW) === "2026-12-14" && iso.nbPdIso("", NOW) === "" && iso.nbPdIso("soon", NOW) === "", "long month names too; no date → nothing");
  const ny = sb({ dates: { monday: "Dec 28", thursday: "Jan 1", friday: "Jan 2" }, off: { "kid_a|2027-01-01": "New Year's Day" } });
  ok(ny.nbPdSchoolDays("kid_a", new Date("2026-12-24T12:00:00")).map(x => x.day).join(",") === "monday,friday", "New Year's Day off on the calendar is left out of a week that runs over it");
  const sat2 = sb({ dates: { thursday: "Dec 17", friday: "Dec 18" }, tasks: [{ who: "kid_a", day: "saturday", title: "Math" }], off: { "kid_b|2026-12-19": "x" } });
  const s2 = sat2.nbPdSchoolDays("kid_a", NOW);
  ok(s2.map(x => x.day).join(",") === "thursday,friday,saturday" && s2[2].label === "Dec 19", "Saturday with cards but no date in the week → Friday + 1 (as the app does elsewhere)");
}

// ── (2) which pages ──
console.log("the page choice");
{
  const c = sb({});
  const meta = [["monday"], ["monday"], ["week"], ["week"], ["tuesday"], ["wednesday"], ["monday", "friday"], ["friday"]].map(d => ({ days: d }));
  const J = x => JSON.stringify(x);
  ok(J(c.nbPdKeep(meta, ["tuesday"], false)) === J([4]), "Tuesday only → Tuesday's page");
  ok(J(c.nbPdKeep(meta, ["monday"], true)) === J([0, 1, 2, 3, 6]), "Monday + whole-week pages → Monday's, the week's, and a page shared with Monday");
  ok(J(c.nbPdKeep(meta, ["friday"], false)) === J([6, 7]), "a page that belongs to two days prints with either");
  ok(J(c.nbPdKeep(meta, [], true)) === J([2, 3]), "only the whole-week pages");
  ok(c.nbPdKeep(meta, ["monday", "tuesday", "wednesday", "thursday", "friday"], true).length === meta.length, "every day + week pages = the whole notebook");
}

// ── (3) the pages are the builder's own ──
console.log("the pages are the builder's own");
const load = () => { const w = {}; (new Function("window", "document", nbs))(w, {}); return w.HoweNotebooks; };
const H = load();
const DATES = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const mk = (kid, x) => { const T = ["📖 Morning Notebook — Morning Notebook", "📄 Math — p. 12", "📖 Closing Notebook — Closing Notebook"]; return Object.assign({ weekData: { dates: DATES, tasks: Object.keys(DATES).flatMap(d => T.map(t => ({ who: kid, day: d, title: t, time: "8:00 AM" }))) }, weekNum: "week20", weekDates: "Dec 14–18, 2026", extraPages: {}, pace: [], units: [] }, x || {}); };
const KIDS = Object.keys(H.GENERATORS);
let same = 0;
for (const k of KIDS) for (const bm of [false, true]) {
  const a = H.generate(k, mk(k, { bindingMargin: bm })).student, b = H.generate(k, mk(k, { bindingMargin: bm, nbPageTags: true })).student;
  if (a.length > 1000 && a === b.replace(/ data-nb-(day|name|say)="[^"]*"/g, "")) same++;
}
ok(same === KIDS.length * 2, "every builder, margin on and off: the tagged build is 🖨 Print's document plus day attributes only (" + same + "/" + KIDS.length * 2 + ")");
ok(nbs.indexOf("NBPRINTDAYS") < 0, "notebooks.js is untouched by this change");

// ── (4) wiring ──
console.log("wiring");
const pr = PD.slice(PD.indexOf("async function nbPdPrint("));
ok(/const ctx=haNbContext\(kid\); ctx\.nbPageTags=true;/.test(pr) && pr.indexOf("bindingMargin") < 0, "builds with Print's own context (prong margin as set) + the page tags");
ok(/await nbLadReadReady\(kid\)[\s\S]*lib\.generate\(kid,ctx\)[\s\S]*nbLadReadNote\(out,lrMsg\)/.test(pr), "waits for the reading passages first, as every build");
ok(/if\(db&&!_dryRun\(\)\) nbtPersistCursors\(kid,out\);/.test(pr), "saves the same cursors a print saves, never under ?dryrun=1");
ok(/lib\.toPdf\(f\.html,fname/.test(pr), "the same letter-size PDF as 🖨 Print");
ok(/if\(S\.wk!==nbTargetWk\(\)\)/.test(pr), "the week on screen changed under the sheet → stops");
const rn = src.slice(src.indexOf("function renderNotebook("), src.indexOf("formHtml+", src.indexOf("function renderNotebook(")));
ok(/nbPdOpen\(\\''\+sel\+'\\'\)[^>]*>🖨 Print days…/.test(rn), "the Notebook tab has 🖨 Print days… for the kid on screen");
ok(rn.indexOf("haNbPdf(\\''+sel+'\\',\\'student\\')") > 0, "🖨 Print notebook is still there");

// ── (5) Chromium: real notebooks, filtered by day ──
(async () => {
  let pw = null;
  try { pw = require("playwright"); } catch (e) { try { pw = require(path.join(require("child_process").execSync("npm root -g", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(), "playwright")); } catch (e2) {} }
  if (!pw) console.log("Chromium filter — SKIPPED (Playwright not installed)");
  else {
    let browser; try { browser = await pw.chromium.launch(); } catch (e) { console.log("Chromium filter — SKIPPED: " + e.message.split("\n")[0]); }
    if (browser) {
      console.log("Chromium: real notebooks filtered by day");
      const page = await browser.newPage();
      const fns = TAB.slice(TAB.indexOf("const NBT_DAYS="), TAB.indexOf("let nbtView=")) + "\n" +
        TAB.slice(TAB.indexOf("function nbtPages(doc)"), TAB.indexOf("function nbtShowPage(")) + "\n" +
        src.slice(src.indexOf("function nbtTodayMeta(doc,days){"), src.indexOf("// the list for a day:", src.indexOf("function nbtTodayMeta(doc,days){"))) +
        "function nbtTodayLabelName(s){ return String(s||''); }\n" + PD.slice(PD.indexOf("function nbPdKeep("), PD.indexOf("function nbPdOpen("));
      await page.setContent("<html><body></body></html>");
      await page.addScriptTag({ content: fns });
      for (const k of ["lincoln", "lucy", "julian"]) for (const bm of [false, true]) {
        const html = H.generate(k, mk(k, { nbPageTags: true, bindingMargin: bm })).student;
        const r = await page.evaluate(([h]) => {
          const cnt = x => (x.match(/<div class="page[ "]/g) || []).length;
          const days = s => { const d = new DOMParser().parseFromString(s, "text/html"); return nbtPages(d).map(p => p.getAttribute("data-nb-day")); };
          const sides = s => { const d = new DOMParser().parseFromString(s, "text/html"); return nbtPages(d).map(p => p.classList.contains("pg-front") ? "F" : p.classList.contains("pg-back") ? "B" : "-").join(""); };
          const all = nbPdFilterHtml(h, ["monday", "tuesday", "wednesday", "thursday", "friday"], true), tue = nbPdFilterHtml(h, ["tuesday"], false), wk = nbPdFilterHtml(h, [], true), thfr = nbPdFilterHtml(h, ["thursday", "friday"], false);
          return { n: cnt(h), all: all.pages, allN: cnt(all.html), tueDays: days(tue.html), wkDays: days(wk.html), thfr: days(thfr.html), sidesT: sides(thfr.html), head: /<style/.test(tue.html) && /<\/html>/.test(tue.html) };
        }, [html]);
        const tag = k + (bm ? " (margin on)" : "");
        ok(r.all === r.n && r.allN === r.n, tag + ": every day + week pages → all " + r.n + " pages", r);
        ok(r.tueDays.length > 0 && r.tueDays.every(d => /tuesday/.test(d)), tag + ": Tuesday → only Tuesday's pages (" + r.tueDays.length + ")", r.tueDays);
        ok(r.wkDays.length > 0 && r.wkDays.every(d => d === "week"), tag + ": week pages only → the whole-week pages (" + r.wkDays.length + ")", r.wkDays);
        ok(r.thfr.length > 0 && r.thfr.every(d => /thursday|friday|last/.test(d)), tag + ": Thursday + Friday (end-of-week pages go with the last day)", r.thfr);
        ok(r.head, tag + ": the document keeps its styles");
        if (bm) ok(/^(FB)*F?$/.test(r.sidesT), tag + ": prong sides counted again from the first printed page (" + r.sidesT + ")");
      }
      await browser.close();
    }
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
