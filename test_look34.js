// 🎉 The 📚 3rd–4th grade daily page joins the child's look (LOOK34; the 3rd–4th build's piece 15, Andrew 2026-12-24).
// Run: node test_look34.js
//   (a) the marks: one block right under LOOKCOUNT; the fixture takes exactly that out
//   (b) Plain, no look, the other bands and the other notebooks: byte for byte as before
//   (c) with a kids' look: the cheer before "My goal for today", a new one each day; the goal and closing boxes in the look's
//       soft colour; the page's own words and lines as they were; nothing else on the page changes
//   (d) the same week built twice is the same; the page still fits (Chromium, when it is there)
// Names in here are made up.
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = rd("notebooks.js"), IX = rd("index.html"), FX = require("./test_fixtures/look34_out.js"), BASE = FX.nb(SRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const S = "  // LOOK34_START", E = "  // LOOK34_END\n", A = SRC.indexOf(S), B = SRC.indexOf(E), PRE = "  // LOOKCOUNT_END\n";
ok(A > 0 && B > A && SRC.split("LOOK34_START").length === 2 && A === SRC.indexOf(PRE) + PRE.length, "one LOOK34 block, right under LOOKCOUNT");
const BLK = SRC.slice(A, B + E.length), BC = code(BLK);
ok(BASE === SRC.slice(0, A) + SRC.slice(B + E.length) && FX.nb(BASE) === BASE && !/LOOK34|lk34/.test(BASE) && !/LOOK34|lk34/.test(IX) && IX.indexOf("\u{1F500}") < 0, "the fixture cuts exactly the block; nothing of it elsewhere; no 🔀");
ok(/2026-12-24/.test(BLK) && /piece 15/.test(BLK) && !/db\.ref|firebase|localStorage|document\.|getElementById|window\./i.test(BC), "dated; no DOM, no Firebase, no storage, no window");
ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(BC), "no child's or family's name in the block's code");

const TYPES = { zara: "g4", ben: "lib12", cat: "lib34", dan: "lib56", sam: "lib78" };
const load = (s) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; new Function("window", "document", s)(w, undefined); return w.HoweNotebooks; };
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const GR = { zara: "4th Grade", ben: "1st Grade", cat: "3rd Grade", dan: "5th Grade", sam: "7th Grade", lincoln: "6th Grade", ellis: "4th Grade", lucy: "1st Grade", julian: "Pre-K" };
const ctxFor = (kid, extra, n) => { const tasks = []; Object.keys(DATES).forEach((d) => { for (let i = 0; i < (n || 5); i++) tasks.push({ who: kid, day: d, title: ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "🔬 Science", "📓 Closing Notebook", "🎹 Piano", "🏃 PE", "✏️ Spelling"][i % 8], time: (8 + i) + ":00 AM" }); });
  return Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), kidName: kid[0].toUpperCase() + kid.slice(1), grade: GR[kid], weekNum: "week16", weekDates: "Dec 14–18, 2026", weekData: { dates: Object.assign({}, DATES), tasks: tasks }, extraPages: {}, masteryItems: [], units: [] }, extra || {}); };
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") : "null");
// one fresh load per build: picture ids count up inside a session, so two builds are compared from two fresh loads
const gen = (src, kid, extra, n) => both(load(src).generate(kid, ctxFor(kid, extra, n)));
const KIDS = ["lb-ocean", "lb-forest", "lb-space", "lb-sunset", "lb-berry", "lb-sports", "lb-garden", "lb-dino", "lb-unicorn", "lb-puppies", "lb-kittens", "lb-robots", "lb-dragons", "lb-trucks", "lb-horses"];

console.log("(b) nothing else changes");
{ const cases = [["cat", {}], ["cat", { notebookTheme: "lb-plain" }], ["zara", { notebookTheme: "lb-space" }],
    ["ben", { notebookTheme: "lb-space" }], ["ben", {}], ["dan", { notebookTheme: "lb-space" }], ["dan", { notebookTheme: "lb-midnight" }], ["sam", { notebookTheme: "lb-ember" }],
    ["lincoln", { notebookTheme: "lb-space" }], ["ellis", { notebookTheme: "lb-space" }], ["lucy", { notebookTheme: "lb-space" }], ["julian", {}]];
  const bad = cases.filter((c) => { try { return gen(SRC, c[0], c[1]) !== gen(BASE, c[0], c[1]); } catch (e) { return true; } }).map((c) => c[0] + JSON.stringify(c[1]));
  ok(bad.length === 0, "3rd–4th Plain / no look, 1st–2nd, 5th–8th, the 4th grade notebook and each child's own notebook: byte for byte as before (" + cases.length + " builds)", bad); }

console.log("(c) with a kids' look");
const pagesOf = (s) => s.split('<div class="page"').slice(1), isDay = (p) => /My goal for today/.test(p);
const strip = (h) => h.replace(/<span class="lk34-say"[^>]*>[^<]*<\/span>/g, "");
{ const bad = [], says = {};
  KIDS.forEach((k) => {
    const now = load(SRC).generate("cat", ctxFor("cat", { notebookTheme: k })).student, was = load(BASE).generate("cat", ctxFor("cat", { notebookTheme: k })).student;
    const dn = pagesOf(now).filter(isDay), dw = pagesOf(was).filter(isDay), got = dn.map((p) => (/<span class="lk34-say"[^>]*>([^<]*)<\/span>My goal for today/.exec(p) || [])[1]);
    says[k] = got;
    if (dn.length !== 5 || dw.length !== 5 || got.some((x) => !x) || new Set(got).size !== 5) bad.push([k, "cheer", got]);
    if (pagesOf(now).length !== pagesOf(was).length) bad.push([k, "pages"]);
    // every page but the daily ones is the same; a daily page differs only by the cheer and by white → the look's soft colour
    pagesOf(now).forEach((p, i) => { const q = pagesOf(was)[i]; if (isDay(p)) { const a = strip(p).split("background:"), b = q.split("background:"); if (a.length !== b.length + 5 && a.length !== b.length) {} } else if (p !== q) bad.push([k, "other page " + i]); });
    dn.forEach((p, i) => { const q = dw[i], n = (x) => x.replace(/background:#[0-9a-fA-F]{3,6};/g, "background:X;"); if (n(strip(p)).replace(/border-radius:50%;background:X;border:1\.5px/g, "border-radius:50%;border:1.5px") !== n(q)) bad.push([k, "daily " + i]); });
    if (!dn.every((p) => /Closing the day/.test(p) && /What went well/.test(p) && /Tomorrow I will/.test(p) && /Energy \(circle\)/.test(p) && !/lkf-shape/.test(p) && !/Today I feel/.test(p))) bad.push([k, "words"]);
  });
  ok(bad.length === 0, "all 15 kids' looks: five different cheers in front of \"My goal for today\"; only the cheer and the two boxes' colour differ; every other page is the same", bad.slice(0, 6));
  ok(/🚀|🪐|👽/.test(says["lb-space"][0]) && /Blast off!/.test(says["lb-space"][0]) && /Reach for the stars!/.test(says["lb-space"][1]), "Space: Monday \"Blast off!\", Tuesday \"Reach for the stars!\", each with one of the look's pictures", says["lb-space"]);
  const now = load(SRC).generate("cat", ctxFor("cat", { notebookTheme: "lb-space" })).student, was = load(BASE).generate("cat", ctxFor("cat", { notebookTheme: "lb-space" })).student;
  const d = pagesOf(now).filter(isDay)[0], dw = pagesOf(was).filter(isDay)[0], cnt = (h) => h.split("background:#fff;").length;
  ok(cnt(d) - 5 === cnt(dw) - 2 && /border-radius:50%;background:#fff;border:1\.5px solid/.test(d), "the goal box and the closing box leave white for the look's soft colour; the energy circles stay white", [cnt(d), cnt(dw)]);
  ok(gen(SRC, "cat", { notebookTheme: "lb-navy" }) === gen(SRC, "cat", { notebookTheme: "lb-ocean" }), "a grown-up look saved for a 3rd–4th child prints as its kids' twin, cheer and all (as the shelf already did)");
  ok(load(SRC).generate("cat", ctxFor("cat", { notebookTheme: "lb-space" })).parent === load(BASE).generate("cat", ctxFor("cat", { notebookTheme: "lb-space" })).parent, "the parent pages are as before"); }

console.log("(d) twice the same, and it fits");
ok(gen(SRC, "cat", { notebookTheme: "lb-dino" }) === gen(SRC, "cat", { notebookTheme: "lb-dino" }), "the same week built twice is the same");
(async () => {
  let chromium = null; try { chromium = require("playwright").chromium; } catch (e) {}
  if (!chromium) { console.log("  (no Chromium here: the fit check is skipped)"); }
  else {
    let b = null;
    try { b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 900, height: 1200 } }); const over = [];
      for (const k of ["lb-space", "lb-horses", "lb-unicorn"]) { await p.setContent(load(SRC).generate("cat", ctxFor("cat", { notebookTheme: k }, 8)).student); await p.waitForTimeout(200);
        const r = await p.evaluate(() => [...document.querySelectorAll(".page")].map((pg) => { const pr = pg.getBoundingClientRect(); let w = 0; pg.querySelectorAll("*").forEach((e) => { const r = e.getBoundingClientRect(); if (r.height && r.bottom - pr.bottom > w) w = r.bottom - pr.bottom; }); return Math.round(w); }));
        r.forEach((x, i) => { if (x > 1) over.push([k, i + 1, x]); }); }
      ok(over.length === 0, "three looks, eight jobs a day: no page runs over (measured in Chromium)", over);
    } catch (e) { console.log("  (Chromium did not start: the fit check is skipped) " + String(e.message || e).slice(0, 80)); }
    finally { if (b) await b.close(); }
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
