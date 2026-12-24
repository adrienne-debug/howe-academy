/*
 * 🧭 NBFIRSTWEEK (Andrew 2026-12-24, the brand-new 1st–2nd grade family walk) — the Notebook tab's 🎛 Customize card says what
 * is still missing before a child's first week: no school week at all (→ Open Curriculum) and cards with no card practice on
 * the week (→ Set it up). Nothing missing = no note. Read only.
 *   run:  node test_nb_first_week.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log("  ok  - " + name); } else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  (" + JSON.stringify(extra) + ")" : "")); } }
const a = src.indexOf("// NBFIRSTWEEK_START"), b = src.indexOf("// NBFIRSTWEEK_END");
ok("one NBFIRSTWEEK block", a > 0 && b > a && src.indexOf("// NBFIRSTWEEK_START", a + 1) < 0);
const blk = src.slice(a, b);
ok("it sits right after the waiting note, so it wraps the set-up row last", src.slice(0, a).endsWith("// NBWAITNOTE_WIRE_END\n"));
ok("read only: no database call, no saved setting, no build", !/db\.ref|\.set\(|\.update\(|\.remove\(|\.transaction\(|HA_LS|localStorage|\.generate\(/.test(blk));
ok("no listener added and no redraw asked from the block", !/addEventListener|\.on\(|renderAll|setTimeout|setInterval/.test(blk));

// a small world: the plan, the board's dates, the cards, the card practice rows
const W = { plan: 0, dates: {}, ov: null, cards: {}, rows: {}, old: {} };
const ctx = { console, String, parseInt, Object, Array,
  esc: s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"),
  cap: s => s[0].toUpperCase() + s.slice(1),
  _maxPlanWeek: () => W.plan, get DAY_DT() { return W.dates; }, get nbWeekOverride() { return W.ov; },
  masteryFromApp: () => W.cards, drRows: k => W.rows[k] || [], drHasOldDrills: k => !!W.old[k] };
vm.createContext(ctx);
vm.runInContext("var nbSetupRowHtml=function(kid){ return '<base '+kid+'>'; };\n" + blk, ctx);
const H = k => ctx.nbSetupRowHtml(k);

// 1. a brand-new family: no plan, no dates, no cards
let h = H("nora");
ok("new family: the note comes after the rows already there", h.indexOf("<base nora>") === 0 && h.indexOf('id="nbfirst-note"') > 0);
ok("…headed with the child's name", /Before Nora’s first week/.test(h));
ok("…says there is no school week and what to add", /There is no school week yet/.test(h) && /Add a subject with lessons/.test(h));
ok("…with a button to Curriculum", /onclick="mpSchoolOpen\('curriculum'\)"[^>]*>Open Curriculum</.test(h));
ok("…and no card line while the child has no cards", !/card practice/.test(h));
ok("…never he/she/his/her", !/\b(he|she|his|her)\b/i.test(h.replace(/<[^>]+>/g, "")));

// 2. the unit tap gave the child cards, no card practice yet
W.cards = { nora: [{ prompt: "after" }, null, { prompt: "an" }, { prompt: "again" }] };
h = H("nora");
ok("cards and no practice: the card line counts the cards", /Nora has 3 cards to learn, but card practice is not on Nora’s week yet/.test(h));
ok("…with the same sheet the Curriculum chip opens", /onclick="daOpen\('nora'\)"[^>]*>Set it up</.test(h));
ok("…both lines, week first", h.indexOf("no school week") > 0 && h.indexOf("no school week") < h.indexOf("card practice"));
W.cards = { nora: [{ prompt: "after" }] };
ok("one card reads '1 card'", /Nora has 1 card to learn/.test(H("nora")));
ok("another child with no cards gets only the week line", !/card practice/.test(H("ben")) && /no school week/.test(H("ben")));

// 3. card practice is on the week (a new row, or an old every-day Drills subject)
W.rows = { nora: [{ kind: "drill", ok: true }] };
ok("practice on the week: the card line is gone", !/card practice/.test(H("nora")) && /no school week/.test(H("nora")));
W.rows = { nora: [{ kind: "match", ok: false }] };
ok("a kind that cannot run does not count as practice", /card practice is not on/.test(H("nora")));
W.rows = {}; W.old = { nora: true };
ok("an old-style Drills subject counts as practice", !/card practice/.test(H("nora")));

// 4. the school year exists
W.plan = 11;
ok("a plan with weeks: no week line (old Drills, so nothing at all)", H("nora") === "<base nora>");
W.plan = 0; W.dates = { monday: "January 4" };
ok("dates on the board: no week line", H("nora") === "<base nora>");
W.dates = {}; W.ov = { wk: "week5", dates: {}, tasks: [] };
ok("a week picked ahead on the Notebook tab: no week line", H("nora") === "<base nora>");

// 5. a family already going sees the card exactly as before
W.plan = 30; W.ov = null; W.dates = { monday: "January 4" }; W.old = {}; W.rows = { lucy: [{ kind: "drill", ok: true }] }; W.cards = { lucy: [{}, {}, {}] };
ok("plan + cards + practice: byte for byte the rows before", H("lucy") === "<base lucy>");

// 6. a name with a quote cannot break the buttons, and a fault shows nothing
W.plan = 0; W.dates = {}; W.rows = {}; W.cards = { "o'k": [{}] };
h = H("o'k");
ok("a quote in an id is escaped in the tap", /daOpen\('o\\'k'\)/.test(h));
ctx.masteryFromApp = () => { throw new Error("x"); };
ok("a fault reading the cards leaves the week line and no card line", /no school week/.test(H("nora")) && !/card practice/.test(H("nora")));
ctx.esc = () => { throw new Error("x"); };
ok("a fault drawing the note leaves the rows as they were", H("nora") === "<base nora>");

// 7. the fixture takes exactly this block out
const fx = require("./test_fixtures/nb_first_week_out.js");
const outSrc = fx.out(src);
ok("fixture: the tree without the block is the tree around it", outSrc === src.slice(0, a) + src.slice(b + "// NBFIRSTWEEK_END\n".length) && outSrc.indexOf("nbFirstWeek") < 0);
ok("fixture: a tree without it comes back as it is, and it is in the control chain", fx.out(outSrc) === outSrc && typeof fx.controlChain === "string" && fx.controlChain > "2026-12-24n");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
