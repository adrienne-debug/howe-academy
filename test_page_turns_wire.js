/*
 * 📄 PAGETURNS_WIRE (her words 2026-12-24: "love perfect!", "this applies to all ages", and her tap on "Build it now") — the
 * app's side of pages a day: the saved setting notebookSettings/<kid>/pageTurns = { on, perDay }, the grade's usual number,
 * the hand-over to the notebook builder (ctx.pageTurns), and the row on the 🎛 Customize card that shows only inside Mom's Day.
 *   run:  node test_page_turns_wire.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = require("./test_fixtures/setup_survey_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // 🧭 SETUPSURVEY (2026-12-25, test_setup_survey.js) is newer and calls these doors from its own block: taken out first
const nbSrc = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log("  ok  - " + name); } else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  (" + JSON.stringify(extra) + ")" : "")); } }

// (a) the marks
const a = src.indexOf("// PAGETURNS_WIRE_START"), b = src.indexOf("// PAGETURNS_WIRE_END");
ok("one PAGETURNS_WIRE block", a > 0 && b > a && src.indexOf("// PAGETURNS_WIRE_START", a + 1) < 0);
const blk = src.slice(a, b);
ok("nothing of it outside the block", !/ptw[A-Z]|PTW_/.test(src.slice(0, a) + src.slice(b)));
ok("it comes after every other block that wraps the set-up row", src.lastIndexOf("nbSetupRowHtml=function") > a && src.lastIndexOf("nbSetupRowHtml=function") < b);
ok("the only write is one field at one path, behind db and dry run", (blk.match(/db\.ref\(/g) || []).length === 1 &&
  /if\(typeof db!=="undefined"&&db&&!_dryRun\(\)\) db\.ref\("notebookSettings\/"\+kid\+"\/pageTurns\/"\+field\)\.set\(val\)/.test(blk) && !/\.update\(|\.remove\(|\.transaction\(/.test(blk));
ok("the write is Mom only", /function ptwSet\(kid,field,val\)\{ if\(!momHere\(\)\) return;/.test(blk));
ok("nothing runs on load: no listener, no timer, no redraw of the whole app", !/addEventListener|\.on\(|renderAll|setTimeout|setInterval/.test(blk));
ok("it starts on for every child (her pick 2026-12-24)", /const PTW_START_ON=true/.test(blk) && /On for every child/.test(blk));
ok("the fixture takes it out whole and is in the control chain", (() => { const F = require("./test_fixtures/page_turns_wire_out.js"), C = require("./test_fixtures/control_chain.js");
  return F.out(src) === src.slice(0, a) + src.slice(b + "// PAGETURNS_WIRE_END\n".length) && C.files().indexOf("page_turns_wire_out.js") >= 0; })());
ok("the builder reads the same shape the block hands over", /ctx\.pageTurns/.test(nbSrc) && /P\.on === true/.test(nbSrc) && /c\.pageTurns=\{on:P\.on===true,perDay:P\.perDay\}/.test(blk));

// (b) a small world
function world() {
  const W = { mom: true, dry: false, framed: true, tab: "notebook", grade: {}, writes: [], ls: [], draws: 0, gen: null, genCalls: 0, settings: {} };
  const ctx = { console, String, parseInt, Object, Array, JSON,
    esc: s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"),
    cap: s => s[0].toUpperCase() + s.slice(1),
    momHere: () => W.mom, _dryRun: () => W.dry, mdFrameOn: t => W.framed && t === "notebook",
    nbLevelGrade: k => (W.grade[k] ? { key: W.grade[k] } : null),
    HA_LS: { setItem: (k, v) => W.ls.push([k, v]) },
    db: { ref: p => ({ set: v => W.writes.push([p, v]) }) },
    document: { getElementById: () => ({}) }, renderNotebook: () => { W.draws++; },
    window: { HoweNotebooks: { generate: (k, c) => { W.genCalls++; return W.gen ? W.gen(k, c) : {}; } } } };
  vm.createContext(ctx);
  vm.runInContext("var notebookSettings={}, tab='notebook';\nvar haNbContext=function(kid){ return {kid:kid, weekPageDays:{}}; };\nvar nbSetupRowHtml=function(kid){ return '<base '+kid+'>'; };\n" + blk +
    "\nthis.ptwOf=ptwOf; this.ptwSet=ptwSet; this.ptwRowHtml=ptwRowHtml; this.ptwGradeNum=ptwGradeNum; this.S=function(){ return notebookSettings; }; this.setS=function(v){ notebookSettings=v; }; this.setTab=function(v){ tab=v; };", ctx);
  return { W, ctx };
}

// (c) the usual number by grade, and what is saved wins
let { W, ctx } = world();
W.grade = { jo: "PreK", kit: "K", ann: "1", bea: "2", cy: "3", dee: "4", eli: "5", fay: "8" };
ok("Pre-K and K start at 3 pages a day", ctx.ptwGradeNum("jo") === 3 && ctx.ptwGradeNum("kit") === 3);
ok("1st to 4th start at 4", ["ann", "bea", "cy", "dee"].every(k => ctx.ptwGradeNum(k) === 4));
ok("5th up starts at 5", ctx.ptwGradeNum("eli") === 5 && ctx.ptwGradeNum("fay") === 5);
ok("a child with no grade gets 4", ctx.ptwGradeNum("zed") === 4);
ok("nothing saved: on, the grade's number, marked as the grade's", JSON.stringify(ctx.ptwOf("jo")) === JSON.stringify({ on: true, perDay: 3, from: "grade" }));
ctx.setS({ ann: { pageTurns: { on: true, perDay: 6 } }, bea: { pageTurns: { on: true } }, cy: { pageTurns: { perDay: 99 } }, dee: { pageTurns: { on: "yes", perDay: "5" } }, jo: { pageTurns: { on: false } } });
ok("saved on + number: both read", JSON.stringify(ctx.ptwOf("ann")) === JSON.stringify({ on: true, perDay: 6, from: "saved" }));
ok("saved on, no number: the grade's number", JSON.stringify(ctx.ptwOf("bea")) === JSON.stringify({ on: true, perDay: 4, from: "grade" }));
ok("a number out of range is not used", ctx.ptwOf("cy").perDay === 4 && ctx.ptwOf("cy").from === "grade");
ok("only a real true/false is the switch; a number saved as text still reads", ctx.ptwOf("dee").on === true && ctx.ptwOf("dee").perDay === 5 && ctx.ptwOf("jo").on === false);

// (d) the hand-over to the builder
ok("the notebook's context carries the setting", JSON.stringify(ctx.haNbContext("ann").pageTurns) === JSON.stringify({ on: true, perDay: 6 }));
ok("…and everything it carried before", ctx.haNbContext("ann").kid === "ann" && typeof ctx.haNbContext("ann").weekPageDays === "object");
ok("turned off: on is false, so the builder does nothing (its own test: off is byte for byte)", ctx.haNbContext("jo").pageTurns.on === false);
ok("a child with nothing saved is handed on with the grade's number", JSON.stringify(ctx.haNbContext("kit").pageTurns) === JSON.stringify({ on: true, perDay: 3 }));

// (e) the row: only inside Mom's Day
ctx.setS({ ann: { pageTurns: { on: false } } });
W.framed = false;
ok("on the plain Notebook tab the row is not shown", ctx.nbSetupRowHtml("ann") === "<base ann>");
W.framed = true;
let h = ctx.nbSetupRowHtml("ann");
ok("inside Mom's Day the row comes after the rows already there", h.indexOf("<base ann>") === 0 && h.indexOf('id="ptw-row"') > 0);
ok("off: it says every unit page prints every week, shows the grade's 4, and builds nothing", /Off: every unit page prints every week/.test(h) && /id="ptw-n"[^>]*>4</.test(h) && /the usual for Ann’s grade/.test(h) && W.genCalls === 0 && !/id="ptw-wait"/.test(h));
ok("the switch turns it on", /onclick="ptwSet\('ann','on',true\)"/.test(h));
ok("minus and plus go one step", /onclick="ptwSet\('ann','perDay',3\)"/.test(h) && /onclick="ptwSet\('ann','perDay',5\)"/.test(h));
ok("it says My week and the quick sheets do not count", /My week and the quick daily sheets do not count/.test(h));
ok("never he/she/his/her", !/\b(he|she|his|her)\b/i.test(h.replace(/<[^>]+>/g, "")));

// (f) taps
ctx.ptwSet("ann", "on", true);
ok("turning on writes one field", JSON.stringify(W.writes) === JSON.stringify([["notebookSettings/ann/pageTurns/on", true]]));
ok("…keeps it on this device and redraws the Notebook tab once", W.ls.length === 1 && W.ls[0][0] === "ha_nb_settings" && W.draws === 1 && ctx.S().ann.pageTurns.on === true);
W.gen = (k, c) => ({ pageTurns: c.pageTurns.on ? { perDay: c.pageTurns.perDay, days: {}, waiting: ["Telling time", "Coins <b>"] } : null });
h = ctx.ptwRowHtml("ann");
ok("on: the row lists the pages that wait, safely", /Waiting for a turn this week: <b[^>]*>Telling time, Coins &lt;b&gt;<\/b>/.test(h) && /onclick="ptwSet\('ann','on',false\)"/.test(h));
ok("…and says how many pages a day", /Ann gets up to 4 pages to work on each school day/.test(h));
W.gen = () => ({ pageTurns: { perDay: 4, days: {}, waiting: [] } });
ok("on with room for all: nothing waits", /Every page has a place this week\. Nothing waits\./.test(ctx.ptwRowHtml("ann")));
W.gen = () => { throw new Error("boom"); };
ok("a build that fails still shows the row", /id="ptw-row"/.test(ctx.ptwRowHtml("ann")));
W.writes = [];
ctx.ptwSet("ann", "perDay", 5);
ok("plus writes the number alone", JSON.stringify(W.writes) === JSON.stringify([["notebookSettings/ann/pageTurns/perDay", 5]]) && ctx.ptwOf("ann").perDay === 5 && ctx.ptwOf("ann").from === "saved" && ctx.ptwOf("ann").on === true);
W.writes = [];
ctx.ptwSet("ann", "perDay", 1); ctx.ptwSet("ann", "perDay", 9); ctx.ptwSet("ann", "perDay", "x"); ctx.ptwSet("ann", "other", 3);
ok("a number out of 2 to 8, or another field, writes nothing", W.writes.length === 0 && ctx.ptwOf("ann").perDay === 5);
ctx.ptwSet("ann", "perDay", 2); h = ctx.ptwRowHtml("ann");
ok("turning on wrote on:true over the saved off", ctx.S().ann.pageTurns.on === true);
ok("at the lowest number minus is off", /<button disabled title="One page fewer a day"/.test(h) && /ptwSet\('ann','perDay',3\)/.test(h));
ctx.ptwSet("ann", "perDay", 8); h = ctx.ptwRowHtml("ann");
ok("at the highest number plus is off", /<button disabled title="One page more a day"/.test(h) && /ptwSet\('ann','perDay',7\)/.test(h));

// (g) who may write
W.writes = []; W.mom = false; const before = JSON.stringify(ctx.S());
ctx.ptwSet("ann", "on", false);
ok("not Mom: nothing changes and nothing is written", W.writes.length === 0 && JSON.stringify(ctx.S()) === before);
W.mom = true; W.dry = true;
ctx.ptwSet("ann", "on", false);
ok("?dryrun=1: nothing reaches the database", W.writes.length === 0);
W.dry = false; const d0 = W.draws; ctx.setTab("mastery");
ctx.ptwSet("ann", "on", true);
ok("from another page (the Pace page later): it saves and does not redraw the Notebook tab", W.writes.length === 1 && W.draws === d0);
ctx.setTab("notebook");

// (h) a name with a quote cannot break the buttons
h = ctx.ptwRowHtml("o'k");
ok("a quote in a name is escaped in every button", /ptwSet\('o\\'k','on',false\)/.test(h) && !/ptwSet\('o'k'/.test(h));

// (i) the real builder takes the hand-over: on makes pages wait, off leaves the notebook as it was
(() => {
  const win = { haNbTypeOf: () => "lib12" }; new Function("window", "document", nbSrc)(win, undefined);
  const N = win.HoweNotebooks;
  const D = { monday: "January 11, 2027", tuesday: "January 12, 2027", wednesday: "January 13, 2027", thursday: "January 14, 2027", friday: "January 15, 2027" };
  const base = { nbKidName: "zed", kidName: "Sam", grade: "1", nbGrade: "1", weekNum: "week18", weekDates: "Jan 11–15, 2027", extraPages: {},
    weekData: { dates: D, tasks: [].concat.apply([], Object.keys(D).map(d => ["📓 Morning Notebook", "📓 Closing Notebook"].map((t, i) => ({ who: "zed", day: d, title: t, time: (8 + i) + ":00 AM" })))) },
    masteryItems: [["Clock", "1:00"], ["Coins", "Penny"], ["Add and Subtract", "20 + 10"]].map(x => ({ subject: x[0], prompt: x[1], status: "introduction" })) };
  let off, on;
  try { off = N.generate("zed", Object.assign({}, base, { pageTurns: { on: false, perDay: 2 } })); on = N.generate("zed", Object.assign({}, base, { pageTurns: { on: true, perDay: 2 } })); } catch (e) { ok("the real builder runs with the hand-over", false, String(e)); return; }
  const plain = N.generate("zed", base);
  ok("real builder, off: the same notebook as with no setting at all", off.student === plain.student && !off.pageTurns);
  ok("real builder, on: it reports its plan in the shape the row reads", !!on.pageTurns && on.pageTurns.perDay === 2 && Array.isArray(on.pageTurns.waiting));
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
