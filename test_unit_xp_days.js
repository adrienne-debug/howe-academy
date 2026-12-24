// 🧩 UNITXPDAYS — the days for unit pages sit in the 📄 Extra pages menu (his ask 2026-12-23: "the unit pages if i could
// assign a day like the extra pages and it all in that same menu"). Run: node test_unit_xp_days.js
//   • one row for each unit that prints pages for THIS child, five day chips each, in the Extra pages card
//   • a tap makes the one write the unit card's chips always made (notebookSettings/<kid>/unitDays/<unit>) and nothing else
//   • Mom only; a child with units but no extra pages still gets the menu
//   • the weekly pages that come from a path (Telling time, Measure and graphs …; notebooks.js WEEKPAGEDAYS) get a row too:
//     a tap writes notebookSettings/<kid>/weekPageDays/<page> only; the notebook lists a ticked page on that day's 📌 strip and
//     tags it with that day on the tablet; nothing ticked = every notebook byte for byte what it was
const fs = require("fs"), path = require("path"), vm = require("vm");
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + String(d).slice(0, 300) : "")); } }
const count = (s, sub) => s.split(sub).length - 1;
const block = (n) => { const a = html.indexOf("// " + n + "_START"), b = html.indexOf("// " + n + "_END"); if (a < 0 || b < a) throw new Error("no block " + n); return html.slice(a, b); };
function fnSrc(name) {
  const a = html.indexOf("\nfunction " + name + "("); if (a < 0) throw new Error("no function " + name);
  const lines = html.slice(a + 1).split("\n"), out = [lines[0]];
  if (!/\{\s*$/.test(lines[0]) && /\}\s*(\/\/.*)?$/.test(lines[0])) return out[0];
  for (let i = 1; i < lines.length; i++) { const l = lines[i]; if (/^[^\s}]/.test(l)) break; out.push(l); if (/^\}/.test(l)) break; }
  return out.join("\n");
}

console.log("the block");
const B = block("UNITXPDAYS");
ok(count(html, "// UNITXPDAYS_START") === 1 && count(html, "// UNITXPDAYS_END") === 1, "index.html: one UNITXPDAYS block");
const code = B.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
ok((code.match(/db\.ref\(/g) || []).length === 1 && /db&&!_dryRun\(\)\) db\.ref\("notebookSettings\/"\+kid\+"\/weekPageDays\/"\+key\)\.set\(all\[key\]\|\|null\)/.test(code) && !/\.update\(|\.remove\(/.test(code), "one write in the block: a targeted set of one weekly page's days, never in a dry run");
ok(!/\b(julian|lincoln|ellis|lucy|caleb|howe|dewalt|burris)\b/i.test(code), "no child's or family's name in the block");
ok(html.indexOf("\u{1F500}") < 0, "no 🔀 in index.html");
const RN = fnSrc("renderNotebook");
ok(count(RN, "nbUxpRowsHtml(sel)") === 1 && /xpRows\+\(\(typeof nbUxpRowsHtml==="function"\)\?nbUxpRowsHtml\(sel\):""\)\+'<\/div>';/.test(RN), "the unit rows are drawn inside the Extra pages card, after the extra pages");
ok(count(RN, "nbUxpCardHtml(sel)") === 1 && /if\(!xpHtml && typeof nbUxpCardHtml==="function"\) xpHtml=nbUxpCardHtml\(sel\);/.test(RN), "a child with no extra pages still gets the card");
ok(count(html, "nbUxpRowsHtml(") === 3 && count(html, "nbUxpCardHtml(") === 2, "drawn from the Notebook tab only");
ok(count(html, "weekPageDays:((((notebookSettings||{})[kid])||{}).weekPageDays)||{}") === 1 && fnSrc("haNbContext").indexOf("weekPageDays:") > 0, "the notebook is handed the child's weekly page days (ctx.weekPageDays)");

function sandbox(o) {
  o = o || {};
  const writes = [], draws = [], builds = [];
  const ctx = {
    console, JSON, Object, String, Array, Date,
    window: { HoweNotebooks: { weekPages: (kid) => { builds.push(kid); return (o.pages || {})[kid] || []; } } }, WK: "week16", nbWeekOverride: null,
    haNbContext: (kid) => ({ kid }), _dryRun: () => !!o.dry, nbCustomOpen: () => o.open !== false,
    notebookSettings: o.settings || {},
    unitStudies: {
      frogs: { id: "frogs", title: "Frogs & Toads", emoji: "🐸", enrolled: { kida: true, kidb: true } },
      kings: { id: "kings", title: "Kings <b>& \"Queens\"", enrolled: { kida: true } },
      facts: { id: "facts", title: "Math Fluency Path", emoji: "🧮", nbInsert: false, enrolled: { kida: true } },
      space: { id: "space", title: "Space", emoji: "🚀", enrolled: { kidb: true } },
      "o'dd": { id: "o'dd", title: "Odd id", enrolled: { kidc: true } }
    },
    _mom: o.mom !== false, tab: "notebook",
    HA_LS: { setItem: (k, v) => writes.push(["ls", k]) },
    db: { ref: (p) => ({ set: (v) => writes.push(["set", p, v]) }) },
    document: { getElementById: () => ({}) }
  };
  ctx.momHere = () => ctx._mom;
  ctx.renderNotebook = () => draws.push(1);
  vm.createContext(ctx);
  vm.runInContext(["esc", "utsJ", "cap", "haKidUnits", "nbUnitDays", "nbUnitDayToggle"].map(fnSrc).join("\n") + "\n" + B, ctx);
  ctx.writes = writes; ctx.draws = draws; ctx.builds = builds;
  return ctx;
}
const rowsOf = (h) => h.split('class="nbuxp-row"').slice(1);
const calls = (h) => (h.match(/onclick="nbUnitDayToggle\([^"]*\)"/g) || []);

console.log("the rows");
let S = sandbox({ settings: { kida: { unitDays: { frogs: { tuesday: true, thursday: true } } } } });
let h = S.nbUxpRowsHtml("kida");
ok(rowsOf(h).length === 2, "one row for each unit that prints pages for this child (2 of the 3 the child is in)", rowsOf(h).length);
ok(h.indexOf("Frogs &amp; Toads") > 0 && h.indexOf("Math Fluency Path") < 0 && h.indexOf("Space") < 0, "a unit with its pages off, and another child's unit, get no row");
ok(h.indexOf("🧩 Unit pages") > 0 && count(h, 'id="nbuxp-rows"') === 1, "under a “Unit pages” heading, once");
ok(calls(h).length === 10 && rowsOf(h).every((r) => calls(r).length === 5), "five day chips a row");
ok(["monday", "tuesday", "wednesday", "thursday", "friday"].every((d) => h.indexOf("nbUnitDayToggle('kida','frogs','" + d + "')") > 0), "each chip names the child, the unit and its day");
const frog = rowsOf(h)[0], onN = count(frog, "Assigned — tap to clear");
ok(onN === 2 && count(rowsOf(h)[1], "Assigned — tap to clear") === 0, "the days already set show as ticked (Tue + Thu for one unit, none for the other)", onN);
ok(h.indexOf("<b>&") < 0 && h.indexOf("Kings &lt;b&gt;&amp; &quot;Queens&quot;") > 0, "a unit's name is shown as plain text");
ok(h.indexOf("\u{1F4D8} Kings") > 0, "a unit with no picture of its own gets the book");
const odd = sandbox().nbUxpRowsHtml("kidc");
ok(odd.indexOf("nbUnitDayToggle('kidc','o\\'dd','monday')") > 0, "an odd unit id can't break the button");

console.log("a tap");
S.nbUnitDayToggle("kida", "kings", "wednesday");
const sets = S.writes.filter((w) => w[0] === "set");
ok(sets.length === 1 && sets[0][1] === "notebookSettings/kida/unitDays/kings" && JSON.stringify(sets[0][2]) === '{"wednesday":true}', "one targeted write: notebookSettings/<kid>/unitDays/<unit>", JSON.stringify(sets));
ok(S.draws.length === 1, "the tab redraws once");
h = S.nbUxpRowsHtml("kida");
ok(count(rowsOf(h)[1], "Assigned — tap to clear") === 1 && JSON.stringify(S.nbUnitDays("kida", "kings")) === '{"wednesday":true}', "the row shows the new day, read from the same place the unit card's chips read");
S.nbUnitDayToggle("kida", "kings", "wednesday");
const last = S.writes.filter((w) => w[0] === "set").pop();
ok(last[1] === "notebookSettings/kida/unitDays/kings" && last[2] === null, "clearing the last day removes just that unit's days");
ok(JSON.stringify(S.notebookSettings.kida.unitDays.frogs) === '{"tuesday":true,"thursday":true}', "the other unit's days are untouched");

console.log("who sees it");
ok(sandbox({ mom: false }).nbUxpRowsHtml("kida") === "" && sandbox({ mom: false }).nbUxpCardHtml("kida") === "", "not Mom: no rows, no card");
const kid = sandbox({ mom: false }); kid.nbUnitDayToggle("kida", "frogs", "monday");
ok(kid.writes.length === 0, "…and a tap from a kid's device writes nothing");
ok(sandbox().nbUxpRowsHtml("kidz") === "" && sandbox().nbUxpCardHtml("kidz") === "", "a child in no unit: nothing added");
const card = sandbox().nbUxpCardHtml("kidb");
ok(count(card, 'id="nbxp-card"') === 1 && card.indexOf("📄 Extra pages") > 0 && rowsOf(card).length === 2, "a child with units but no extra pages gets the Extra pages card with the unit rows");


console.log("the weekly pages that come from a path");
const PG = { kida: [{ key: "telling_time", label: "Telling time", emoji: "🕐" }, { key: "measure_and_graphs", label: "Measure and graphs", emoji: "📏" }], kidz: [{ key: "story_words", label: "Story words", emoji: "📖" }] };
S = sandbox({ pages: PG, settings: { kida: { weekPageDays: { telling_time: { monday: true }, old_page: { friday: true }, "bad key": { monday: true } } } } });
h = S.nbUxpRowsHtml("kida");
ok(rowsOf(h).length === 5 && count(h, 'id="nbuxp-rows"') === 1, "one list: the 2 units, the 2 weekly pages this notebook prints, and a page with a saved day that isn't in this week's notebook", rowsOf(h).length);
ok(h.indexOf("🕐 Telling time") > h.indexOf("Kings") && h.indexOf("📏 Measure and graphs") > 0, "the weekly pages come after the units, by their own names");
ok(["monday", "tuesday", "wednesday", "thursday", "friday"].every((d) => h.indexOf("nbWpdToggle('kida','telling_time','" + d + "')") > 0) && count(rowsOf(h)[2], "Assigned — tap to clear") === 1, "five chips a page, the saved day ticked");
ok(rowsOf(h)[4].indexOf("Old page") > 0 && rowsOf(h)[4].indexOf("not in this week’s notebook") > 0 && h.indexOf("bad key") < 0 && h.indexOf("Bad key") < 0, "a page with a day that doesn't print this week stays listed (so the day can be cleared); an odd saved key is never drawn");
S.nbUxpRowsHtml("kida"); S.nbUxpRowsHtml("kida");
ok(S.builds.length === 1, "the notebook is asked once, not on every redraw", S.builds.length);
S.nbWpdToggle("kida", "measure_and_graphs", "thursday");
let ws = S.writes.filter((w) => w[0] === "set");
ok(ws.length === 1 && ws[0][1] === "notebookSettings/kida/weekPageDays/measure_and_graphs" && JSON.stringify(ws[0][2]) === '{"thursday":true}' && S.draws.length === 1, "a tap: one targeted write, notebookSettings/<kid>/weekPageDays/<page>, and one redraw", JSON.stringify(ws));
S.nbWpdToggle("kida", "measure_and_graphs", "thursday");
ws = S.writes.filter((w) => w[0] === "set");
ok(ws[1][2] === null && !("measure_and_graphs" in S.notebookSettings.kida.weekPageDays) && JSON.stringify(S.notebookSettings.kida.weekPageDays.telling_time) === '{"monday":true}', "clearing the last day removes just that page's days");
S.nbWpdToggle("kida", "a/b", "monday"); S.nbWpdToggle("kida", "", "monday");
ok(S.writes.filter((w) => w[0] === "set").length === 2, "a key that isn't a plain page key is never written");
{ const k = sandbox({ pages: PG, mom: false }); k.nbWpdToggle("kida", "telling_time", "monday"); ok(k.writes.length === 0 && k.nbUxpRowsHtml("kida") === "", "not Mom: no rows, and a tap writes nothing"); }
{ const d = sandbox({ pages: PG, dry: true }); d.nbWpdToggle("kida", "telling_time", "monday"); ok(d.writes.filter((w) => w[0] === "set").length === 0, "a dry run writes nothing to the database"); }
{ const f = sandbox({ pages: PG, open: false }); f.nbUxpRowsHtml("kida"); ok(f.builds.length === 0, "with Customize folded away the notebook isn't asked at all"); }
{ const z = sandbox({ pages: PG }); const c = z.nbUxpCardHtml("kidz"); ok(rowsOf(c).length === 1 && c.indexOf("📖 Story words") > 0 && count(c, 'id="nbxp-card"') === 1, "a child with no unit pages and no extra pages still gets the menu for a weekly page"); }

console.log("the notebook (notebooks.js WEEKPAGEDAYS)");
// 🔁 PAGETURNS (2026-12-24, test_page_turns.js): the pages-a-day block reads the weekly pages' names, so it is taken out of notebooks.js first
const nbSrc = require("./test_fixtures/page_turns_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8")), FX = require("./test_fixtures/unit_xp_days_out.js");
const load = (src) => { const w = {}; new Function("window", src)(w); return w.HoweNotebooks; };
const NB = load(nbSrc), NB0 = load(FX.nb(nbSrc));
ok(count(nbSrc, "// WEEKPAGEDAYS_START") === 1 && count(nbSrc, "// WEEKPAGEDAYS_END") === 1 && /2026-12-23/.test(nbSrc.slice(nbSrc.indexOf("// WEEKPAGEDAYS_START"), nbSrc.indexOf("// WEEKPAGEDAYS_END"))), "notebooks.js: one WEEKPAGEDAYS block, dated");
ok(FX.nb(nbSrc).indexOf("wpd") < 0 && FX.nb(nbSrc).indexOf("weekPage") < 0 && FX.out(html).indexOf("nbUxp") < 0 && FX.out(html).indexOf("nbWpd") < 0 && FX.out(html).indexOf("weekPageDays") < 0, "the fixture takes the whole feature out of both files");
ok(require("./test_fixtures/control_chain.js").files().indexOf("unit_xp_days_out.js") >= 0, "…and control_chain.js finds it");
const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const C = (p, s) => ({ subject: "Clock", prompt: p, status: s || "introduction" });
const clock = ["1:00", "2:00", "3:00", "4:00", "5:00", "6:00"].map((x) => C(x, "active")).concat([C("1:30")]);
const mk = (kid, items, ex) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, ex || {});
const KIDS = [["Lucy's", "lucy", {}], ["Pre-K / K", "julian", {}], ["the library's 2nd grade", "zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["the library's 7th grade", "zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
const J = (x) => JSON.stringify(x);
const stripOf = (h) => (h.match(/<b>(Pages to do today|Extra pages today):<\/b>[^—]*/g) || []).map((x) => x.replace(/<[^>]+>/g, "").trim());
const tagOf = (h, name) => (h.match(new RegExp('data-nb-day="([^"]*)" data-nb-name="' + name + '"', "g")) || []).map((x) => /data-nb-day="([^"]*)"/.exec(x)[1]);
const dayOf = (h, day) => { const i = h.indexOf('data-nb-day="' + day + '" data-nb-name="Daily page"'); return i < 0 ? "" : h.slice(i, h.indexOf('<div class="page"', i + 20)); };
KIDS.forEach(([label, kid, ex]) => {
  const plain = mk(kid, clock, ex);
  ok(J(NB.generate(kid, plain)) === J(NB0.generate(kid, plain)) && J(NB.generate(kid, Object.assign({ nbPageTags: true }, plain))) === J(NB0.generate(kid, Object.assign({ nbPageTags: true }, plain)))
    && J(NB.generate(kid, Object.assign({ weekPageDays: { telling_time: {} } }, plain))) === J(NB0.generate(kid, plain)), label + ": nothing ticked → the notebook and its tablet copy are byte for byte what they were");
  ok(J(NB.weekPages(kid, plain)) === J([{ key: "telling_time", label: "Telling time", emoji: "🕐" }]) && NB.weekPages(kid, mk(kid, [], ex)).length === 0, label + ": the builder names its weekly pages (Telling time with Clock cards, none without)", J(NB.weekPages(kid, plain)));
  const tick = { weekPageDays: { telling_time: { tuesday: true, thursday: true }, measure_and_graphs: { tuesday: true } } };
  const on = NB.generate(kid, Object.assign({ nbPageTags: true }, tick, plain)), off = NB.generate(kid, Object.assign({ nbPageTags: true }, plain));
  ok(J(tagOf(on.student, "Telling time")) === J(["tuesday thursday"]) && J(tagOf(off.student, "Telling time")) === J(["week"]), label + ": on the tablet the page is tagged with its days (it was “any time this week”)", J(tagOf(on.student, "Telling time")));
  const tu = stripOf(dayOf(on.student, "tuesday")), mo = stripOf(dayOf(on.student, "monday")), th = stripOf(dayOf(on.student, "thursday"));
  ok(tu.length === 1 && /^Pages to do today: \S+ Telling time$/.test(tu[0]) && th.length === 1 && mo.length === 0, label + ": Tuesday's and Thursday's pages get the 📌 strip naming it; Monday's doesn't; a ticked page that doesn't print (Measure and graphs) is never named", J([mo, tu, th]));
  const strip = (h) => h.replace(/ data-nb-day="[^"]*" data-nb-name="[^"]*"/g, "");
  const paper = NB.generate(kid, Object.assign({}, tick, plain));
  ok(strip(on.student) === paper.student && J(on.parent) === J(paper.parent), label + ": paper gets the same strip, and only the tags differ on the tablet");
  const cut = (h) => h.replace(/<div style="display:flex;align-items:center;gap:7px;border:1\.5px dashed[^\n]*?do them!<\/span><\/div>/g, "");
  ok(cut(paper.student).length < paper.student.length && paper.student.split('class="page"').length === NB0.generate(kid, plain).student.split('class="page"').length, label + ": no page is added, removed or moved (same page count; the strip is the only thing new)");
});
{ const ex = { extraPages: { thisMonth: { on: true, days: { tuesday: true } } }, units: [{ unitId: "u1", title: "Frogs", emoji: "🐸", days: {}, learning: [{ name: "Tree frog", group: "", sub: "", bio: "It climbs." }], learned: [], next: [], extras: [], extrasTitle: "", activity: null, activities: [] }] };
  const ctx = Object.assign({ nbPageTags: true, weekPageDays: { telling_time: { friday: true }, this_month: { monday: true }, frogs: { monday: true } } }, mk("lucy", clock, ex));
  const on = NB.generate("lucy", ctx).student, wp = NB.weekPages("lucy", ctx).map((p) => p.label);
  ok(J(tagOf(on, "This Month")) === J(["tuesday"]) && tagOf(on, "🐸 Frogs").every((d) => d === "week") && tagOf(on, "🐸 Frogs").length > 0, "an extra page and a unit's pages keep their own days (a weekly-page day can't reach them)", J([tagOf(on, "This Month"), tagOf(on, "🐸 Frogs")]));
  ok(wp.indexOf("This Month") < 0 && wp.every((n) => /^[A-Za-z]/.test(n)) && ["Cover", "Blank page", "Page", "Paper doll", "Paper doll outfit"].every((n) => wp.indexOf(n) < 0) && wp.indexOf("Telling time") >= 0, "the weekly page list leaves out extra pages, units, covers, blank pages and paper dolls", J(wp)); }
ok(["lincoln", "ellis"].every((k) => J(NB.generate(k, mk(k, clock, { weekPageDays: { telling_time: { monday: true } } }))) === J(NB0.generate(k, mk(k, clock)))), "a notebook with no weekly page of that name is unchanged by a tick");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
