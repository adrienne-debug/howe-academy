/*
 * 🎯 PLANGOAL (Andrew's ask 2026-12-17): one goal date for the whole plan on the Curriculum page, above the Grid — "a spot
 * where there is a goal date that could be sent to all the subjects" — the subjects that will run past it ("isn't going to hit
 * the goal"), and "for that subject, I don't mind doing it a week longer or 2 weeks longer".
 * Runs the real STAYONTRACK + PLANGOAL blocks; the Grid's column, the roster and the database are stubbed.
 *
 *   run:  node test_plan_goal.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b); if (i < 0 || j < 0) { console.error("markers not found: " + a); process.exit(1); } return src.slice(i, j); };
const stay = cut("// STAYONTRACK_START", "// STAYONTRACK_END"), pg = cut("// PLANGOAL_START", "// PLANGOAL_END");

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log("  ok  - " + name); }
  else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  (" + JSON.stringify(extra) + ")" : "")); }
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const col = dates => { const byDate = {}; dates.forEach(d => { byDate[d] = { text: "L" }; }); return { byDate }; };

function mkEnv(o) {
  o = o || {};
  const tpw = n => ({ mode: "timesPerWeek", tpw: n });
  const env = {
    currData: { lastEdit: "x", subjects: {
      lincoln: {
        phonics: { display: "Phonics", planId: "p", pacing: tpw(4) },                                              // ends Jun 2
        math:    { display: "Math", planId: "m", pacing: tpw(4) },                                                 // ends May 14
        latin:   { display: "Latin", planId: "l", pacing: { mode: "targetDate", targetDate: "2027-03-12" } },      // Finish by = its goal
        art:     { display: "Art", planId: "a", goalDate: "none", pacing: tpw(1) },                                // she said no goal
        read:    { display: "Reading", tracking: "daily" },                                                        // daily: no goal
        draw:    { display: "Drawing" },                                                                           // no lesson plan
      },
      ellis: { spell: { display: "Spelling", planId: "s", pacing: tpw(3) } },                                      // ends May 20
      lucy: {},
    } },
    ROSTER: ["lincoln", "ellis", "lucy"], KID_COLOR: {}, checked: {}, scheduleOverrides: {}, weekData: { tasks: [] },
    columns: Object.assign({
      "lincoln|phonics": col(["2027-05-10", "2027-05-17", "2027-05-24", "2027-06-02"]),
      "lincoln|math": col(["2027-05-10", "2027-05-14"]),
      "lincoln|latin": col(["2027-03-01", "2027-03-10"]),
      "lincoln|art": col(["2027-02-01"]),
      "ellis|spell": col(["2027-05-10", "2027-05-20"]),
    }, o.columns || {}),
    mom: o.mom !== false, dry: !!o.dry, writes: [], renders: 0,
    cbTodayISO: () => "2026-12-17",
    esc: s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;"),
    cap: s => String(s).charAt(0).toUpperCase() + String(s).slice(1),
    Date, Math, Object, JSON, String, Number, Array, parseInt, isNaN, console, RegExp, Set,
  };
  env.momHere = () => env.mom; env._dryRun = () => env.dry;
  env.planBacked = (k, sk) => !!((env.currData.subjects[k] || {})[sk] || {}).planId;
  env.gvDerivedColumn = (k, sk) => env.columns[k + "|" + sk] || null;
  env.cbFutureRows = () => []; env.cbDayCap = () => 0;
  env.db = { ref: p => ({ update: u => env.writes.push({ p, op: "update", u }), set: v => env.writes.push({ p, op: "set", v }), remove: () => env.writes.push({ p, op: "remove" }) }) };
  env.renderAll = () => { env.renders++; };
  env.window = env;
  vm.createContext(env);
  new vm.Script(stay + "\n" + pg).runInContext(env);
  env.get = name => vm.runInContext(name, env);
  env.run = code => vm.runInContext(code, env);
  return env;
}
const S = (e, k, sk) => e.currData.subjects[k][sk];

console.log("1. THE PURE PIECES");
{
  const e = mkEnv();
  ok("extra weeks: exactly 7 days = 1, 14 = 2, anything else = 0", e.pgWeeks("2027-05-21", "2027-05-14") === 1 && e.pgWeeks("2027-05-28", "2027-05-14") === 2 && e.pgWeeks("2027-05-14", "2027-05-14") === 0 && e.pgWeeks("2027-05-20", "2027-05-14") === 0 && e.pgWeeks("none", "2027-05-14") === 0 && e.pgWeeks("2027-05-21", "") === 0);
  ok("how long: days under a week, then weeks", e.pgHowLong(1) === "1 day" && e.pgHowLong(3) === "3 days" && e.pgHowLong(7) === "about 1 week" && e.pgHowLong(19) === "about 3 weeks");
  ok("a kid view covers that kid; the Family view every kid with subjects", eq(e.pgKids("lincoln"), ["lincoln"]) && eq(e.pgKids("__fam"), ["lincoln", "ellis"]) && eq(e.pgKids("nobody"), []));
  ok("a subject takes its own goal only with a lesson plan and not when daily", e.pgTakes("lincoln", "phonics") && !e.pgTakes("lincoln", "read") && !e.pgTakes("lincoln", "draw"));
}

console.log("2. SEND TO ONE KID'S SUBJECTS");
{
  const e = mkEnv();
  const p = e.pgSendPlan(["lincoln"], "2027-05-14");
  ok("the plan: Phonics and Math get the date; Finish by, 'No goal', daily and plan-less are left alone", eq(p.set.map(x => x.sk + "=" + x.val), ["phonics=2027-05-14", "math=2027-05-14"]) && p.finishBy === 1 && p.noGoal === 1 && !p.kept.length, p);
  ok("no date → nothing to send", e.pgSendPlan(["lincoln"], "").set.length === 0);
  e.pgType("lincoln", "2027-05-14");
  ok("typing the date writes nothing", e.writes.length === 0 && e.get("pgDraft").lincoln === "2027-05-14");
  e.pgAskSend("lincoln", "lincoln");
  ok("the Send tap only asks", e.writes.length === 0 && e.get("pgAsk").date === "2027-05-14");
  const ask = e.pgHTML("lincoln");
  ok("the question says what it will do", /Set the goal date to <b>May 14<\/b> on 2 subjects \(Lincoln\)\? Nothing on the calendar changes\./.test(ask) && /1 paced by Finish by keeps its own date\./.test(ask) && /1 marked \u201CNo goal\u201D is left alone\./.test(ask), ask);
  ok("her Yes sends it", e.pgSend() === true);
  ok("ONE targeted multi-path update under curriculum — never a whole node", e.writes.length === 1 && e.writes[0].p === "curriculum" && e.writes[0].op === "update");
  const u = e.writes[0].u;
  ok("exactly: the kid's plan date, the two goal leaves, lastEdit", eq(Object.keys(u).sort(), ["lastEdit", "planGoal/lincoln", "subjects/lincoln/math/goalDate", "subjects/lincoln/phonics/goalDate"]) && u["planGoal/lincoln"] === "2027-05-14" && u["subjects/lincoln/phonics/goalDate"] === "2027-05-14", u);
  ok("memory follows", e.pgPlan("lincoln") === "2027-05-14" && S(e, "lincoln", "phonics").goalDate === "2027-05-14" && S(e, "lincoln", "math").goalDate === "2027-05-14");
  ok("the others are untouched", S(e, "lincoln", "art").goalDate === "none" && S(e, "lincoln", "latin").goalDate === undefined && S(e, "lincoln", "latin").pacing.targetDate === "2027-03-12" && S(e, "ellis", "spell").goalDate === undefined && e.pgPlan("ellis") === "");
  ok("nothing in the schedule is written", !Object.keys(u).some(k => /pacing|scheduleOverrides|tasks|weekDays|lessons/.test(k)) && eq(e.scheduleOverrides, {}));
  const h = e.pgHTML("lincoln");
  ok("the strip says it and offers Undo", /\u2713 Goal May 14 sent to 2 subjects of Lincoln\u2019s\./.test(h) && /onclick="pgUndo\(\)"/.test(h), h);
  ok("Undo puts every leaf back (cleared leaves go to null)", e.pgUndo() === true && e.writes.length === 2 && e.writes[1].u["planGoal/lincoln"] === null && e.writes[1].u["subjects/lincoln/phonics/goalDate"] === null && S(e, "lincoln", "phonics").goalDate === undefined && e.pgPlan("lincoln") === "");
  ok("a second Undo does nothing", e.pgUndo() === false && e.writes.length === 2);
}

console.log("3. THE SUBJECTS THAT WILL RUN PAST IT, AND 'A WEEK LONGER IS FINE'");
{
  const e = mkEnv();
  e.pgType("lincoln", "2027-05-14"); e.pgAskSend("lincoln", "lincoln"); e.pgSend(); e.run("_pgSaid=null");
  const R = e.pgRows("lincoln");
  ok("Phonics will run past its goal; Math is on track; Latin (Finish by, on time) is on track", R.over.length === 1 && R.over[0].sk === "phonics" && R.over[0].end === "2027-06-02" && R.over[0].days === 19 && R.onTrack === 2 && R.noGoal === 0, R);
  const h = e.pgHTML("lincoln");
  ok("the row says where it ends, calmly", /<b>Phonics<\/b> <span[^>]*>now ends Jun 2, about 3 weeks after its goal \(May 14\)<\/span>/.test(h), h);
  ok("the word 'behind' is nowhere, and nothing is red", !/behind/i.test(h) && !/#b5394a|#ef4444|#dc2626|#c2410c/.test(h));
  ok("three buttons: a week, 2 weeks, until it ends", /pgLonger\('lincoln','phonics',1\)[^>]*>A week longer is fine</.test(h) && /pgLonger\('lincoln','phonics',2\)[^>]*>2 weeks longer is fine</.test(h) && /pgLonger\('lincoln','phonics','end'\)[^>]*>Until it ends \(Jun 2\)</.test(h));
  ok("the summary line points to the ways to catch up", /2 on track \u00b7 1 will run past its goal/.test(h) && /Mom\u2019s Day \u25B8 \u{1F3AF} Stay on track/u.test(h));
  const n = e.writes.length;
  ok("a week longer → that one subject's goal is the plan's date + 7 days", e.pgLonger("lincoln", "phonics", 1) === true && S(e, "lincoln", "phonics").goalDate === "2027-05-21" && e.writes.length === n + 1 && eq(Object.keys(e.writes[n].u).sort(), ["lastEdit", "subjects/lincoln/phonics/goalDate"]));
  ok("Math and the plan's date did not move", S(e, "lincoln", "math").goalDate === "2027-05-14" && e.pgPlan("lincoln") === "2027-05-14");
  const h1 = e.pgHTML("lincoln");
  ok("still past it: the week button is gone, 2 weeks and until-it-ends stay", !/pgLonger\('lincoln','phonics',1\)/.test(h1) && /pgLonger\('lincoln','phonics',2\)/.test(h1) && /after its goal \(May 21\)/.test(h1), h1);
  ok("2 weeks longer counts from the plan's date, not from the week already given", e.pgLonger("lincoln", "phonics", 2) === true && S(e, "lincoln", "phonics").goalDate === "2027-05-28");
  ok("Undo takes back the last tap only", e.pgUndo() === true && S(e, "lincoln", "phonics").goalDate === "2027-05-21");
  ok("until it ends → the goal is the day it ends now, and the row is gone", e.pgLonger("lincoln", "phonics", "end") === true && S(e, "lincoln", "phonics").goalDate === "2027-06-02" && e.pgRows("lincoln").over.length === 0);
  ok("a Finish-by subject is never moved from here", e.pgLonger("lincoln", "latin", 1) === false && S(e, "lincoln", "latin").pacing.targetDate === "2027-03-12");
}
{
  // a subject on a longer date that now makes it: a quiet line with the way back
  const e = mkEnv({ columns: { "lincoln|phonics": col(["2027-05-10", "2027-05-20"]) } });
  e.currData.planGoal = { lincoln: "2027-05-14" }; S(e, "lincoln", "phonics").goalDate = "2027-05-21"; S(e, "lincoln", "math").goalDate = "2027-05-14";
  const h = e.pgHTML("lincoln");
  ok("'has a week longer: goal May 21' with Back to May 14", /<b>Phonics<\/b> has a week longer: goal May 21/.test(h) && /pgLonger\('lincoln','phonics',0\)[^>]*>Back to May 14</.test(h), h);
  ok("sending a new plan date keeps that extra week", (() => { const p = e.pgSendPlan(["lincoln"], "2027-05-28"); return eq(p.set.map(x => x.sk + "=" + x.val), ["phonics=2027-06-04", "math=2027-05-28"]) && eq(p.kept, ["Phonics"]); })());
  ok("Back → the plan's date", e.pgLonger("lincoln", "phonics", 0) === true && S(e, "lincoln", "phonics").goalDate === "2027-05-14");
}
{
  // no plan date: the weeks count from the subject's own goal
  const e = mkEnv(); S(e, "lincoln", "phonics").goalDate = "2027-05-25";
  const h = e.pgHTML("lincoln");
  ok("8 days past its own goal: a week is not enough, so 2 weeks is offered; until-it-ends is not needed", /A week longer is fine/.test(h) && /2 weeks longer is fine/.test(h) && !/Until it ends/.test(h), h);
  ok("a week longer adds 7 days to its own goal", e.pgLonger("lincoln", "phonics", 1) && S(e, "lincoln", "phonics").goalDate === "2027-06-01");
  ok("a Finish-by subject past its date gets words, no buttons", (() => { const f = mkEnv({ columns: { "lincoln|latin": col(["2027-03-01", "2027-03-19"]) } }); const x = f.pgHTML("lincoln"); return /<b>Latin<\/b>/.test(x) && /Its Finish-by date is the goal\./.test(x) && !/pgLonger\('lincoln','latin'/.test(x); })());
}

console.log("3b. A SUBJECT WITH A DATE OF ITS OWN KEEPS IT");
{
  const e = mkEnv(); S(e, "lincoln", "phonics").goalDate = "2027-09-30";   // a book meant to run into next year
  const p = e.pgSendPlan(["lincoln"], "2027-05-14");
  ok("its own date is not sent over", eq(p.set.map(x => x.sk), ["math"]) && eq(p.own, ["Phonics"]), p);
  ok("with 'replace those too' it is", eq(e.pgSendPlan(["lincoln"], "2027-05-14", true).set.map(x => x.sk), ["phonics", "math"]));
  e.pgType("lincoln", "2027-05-14"); e.pgAskSend("lincoln", "lincoln");
  const h = e.pgHTML("lincoln");
  ok("the question names it and offers the choice", /on 1 subject \(Lincoln\)\?/.test(h) && /Phonics has a date of its own and keeps it\./.test(h) && /onclick="pgAskAll\(\);return false"[^>]*>Replace that one too</.test(h), h);
  e.pgAskAll();
  ok("tapped: the count and the words follow", /on 2 subjects \(Lincoln\)\?/.test(e.pgHTML("lincoln")) && /will get this one too\./.test(e.pgHTML("lincoln")) && />Leave it alone</.test(e.pgHTML("lincoln")));
  e.pgAskAll(); e.pgSend();
  ok("her Yes (left alone): Phonics keeps Sep 30, Math gets May 14", S(e, "lincoln", "phonics").goalDate === "2027-09-30" && S(e, "lincoln", "math").goalDate === "2027-05-14" && e.writes[0].u["subjects/lincoln/phonics/goalDate"] === undefined);
  ok("a later Send of a new date still leaves it alone", eq(e.pgSendPlan(["lincoln"], "2027-05-28").set.map(x => x.sk + "=" + x.val), ["math=2027-05-28"]));
  ok("a subject already on the date being sent is not called 'its own'", (() => { const f = mkEnv(); S(f, "lincoln", "phonics").goalDate = "2027-05-14"; const q = f.pgSendPlan(["lincoln"], "2027-05-14"); return q.own.length === 0 && q.set.length === 2; })());
}

console.log("4. EVERY KID, AND THE FAMILY VIEW");
{
  const e = mkEnv();
  const one = e.pgHTML("lincoln");
  ok("a kid's strip: the date box, Send to Lincoln's subjects, Send to every kid", /Goal date for Lincoln\u2019s plan/.test(one) && /Send to Lincoln\u2019s subjects/.test(one) && /Send to every kid/.test(one) && /type="date"/.test(one));
  ok("with no date the buttons are off", (one.match(/<button disabled/g) || []).length === 2);
  ok("it counts the subjects with no goal date yet", /2 with no goal date yet/.test(one), one);
  e.pgType("__fam", "2027-05-21"); e.pgAskSend("__fam", "__all");
  const fam = e.pgHTML("__fam");
  ok("the Family view has only 'Send to every kid', and asks for 2 kids", !/Send to Lincoln/.test(fam) && /on 3 subjects \(2 kids\)\?/.test(fam), fam);
  e.pgSend();
  const u = e.writes[0].u;
  ok("every kid: each kid's plan date and each subject's goal, in one update", e.writes.length === 1 && u["planGoal/lincoln"] === "2027-05-21" && u["planGoal/ellis"] === "2027-05-21" && u["subjects/ellis/spell/goalDate"] === "2027-05-21" && u["planGoal/lucy"] === undefined, u);
  ok("the Family view names the kid on each row and shows the shared date", /value="2027-05-21"/.test(e.pgHTML("__fam")) && />Lincoln<\/span> \u00b7 <b>Phonics<\/b>/.test(e.pgHTML("__fam")));
  ok("one kid alone in the family: no 'every kid' button", (() => { const f = mkEnv(); delete f.currData.subjects.ellis; return !/Send to every kid/.test(f.pgHTML("lincoln")); })());
}

console.log("4b. PLANSENT — a Send that would change nothing is a grey '✓ Sent'");
{
  const e = mkEnv();
  ok("before any Send the buttons are live", !e.pgSent("lincoln", "2027-05-14") && !/\u2713 Sent/.test(e.pgHTML("lincoln")));
  e.pgType("lincoln", "2027-05-14"); e.pgAskSend("lincoln", "__all"); e.pgSend(); e.run("_pgSaid=null");
  const h = e.pgHTML("lincoln");
  ok("after Send to every kid: both buttons are grey and say Sent", e.pgSent("__all", "2027-05-14") && e.pgSent("lincoln", "2027-05-14") && /<button disabled[^>]*>\u2713 Sent to Lincoln\u2019s subjects</.test(h) && /<button disabled[^>]*>\u2713 Sent to every kid</.test(h) && !/pgAskSend/.test(h), h);
  ok("a tap on a sent button asks nothing", (e.pgAskSend("lincoln", "__all"), e.get("pgAsk") === null));
  e.pgLonger("lincoln", "phonics", 1); e.run("_pgSaid=null");
  ok("a week longer on one subject afterwards: still Sent (a Send would keep it)", e.pgSent("__all", "2027-05-14") && S(e, "lincoln", "phonics").goalDate === "2027-05-21");
  e.pgLonger("lincoln", "phonics", "end"); e.run("_pgSaid=null");
  ok("'until it ends' afterwards: still Sent", e.pgSent("__all", "2027-05-14") && e.pgSent("lincoln", "2027-05-14"));
  S(e, "lincoln", "math").goalDate = "none";
  ok("'No goal' on one afterwards: still Sent", e.pgSent("lincoln", "2027-05-14"));
  e.pgType("lincoln", "2027-05-28");
  ok("a different date in the box: the buttons are live again", !e.pgSent("lincoln", "2027-05-28") && /pgAskSend\('lincoln','lincoln'\)/.test(e.pgHTML("lincoln")) && !/\u2713 Sent/.test(e.pgHTML("lincoln")));
  e.pgType("lincoln", "2027-05-14");
  e.currData.subjects.lincoln.hist = { display: "History", planId: "h", pacing: { mode: "timesPerWeek", tpw: 2 } };
  ok("a new subject with no goal yet: Send is live again for that kid and for every kid", !e.pgSent("lincoln", "2027-05-14") && !e.pgSent("__all", "2027-05-14"));
  const f = mkEnv(); f.pgType("lincoln", "2027-05-14"); f.pgAskSend("lincoln", "lincoln"); f.pgSend(); f.run("_pgSaid=null");
  const hf = f.pgHTML("lincoln");
  ok("sent to one kid only: that button is grey, 'Send to every kid' is still live", /\u2713 Sent to Lincoln\u2019s subjects/.test(hf) && />Send to every kid</.test(hf) && /pgAskSend\('lincoln','__all'\)/.test(hf));
  ok("no date → not sent", !f.pgSent("lincoln", "") && !f.pgSent("nobody", "2027-05-14"));
}

console.log("5. WHO, AND A DRY RUN");
{
  const e = mkEnv({ mom: false });
  e.currData.planGoal = { lincoln: "2027-05-14" };
  ok("not Mom: no strip, and no tap does anything", e.pgHTML("lincoln") === "" && e.pgLonger("lincoln", "phonics", 1) === false && e.pgSend() === false && e.pgUndo() === false && e.writes.length === 0 && S(e, "lincoln", "phonics").goalDate === undefined);
  const d = mkEnv({ dry: true });
  d.pgType("lincoln", "2027-05-14"); d.pgAskSend("lincoln", "lincoln"); d.pgSend();
  ok("?dryrun=1: the screen follows, the database gets nothing", d.writes.length === 0 && S(d, "lincoln", "phonics").goalDate === "2027-05-14");
  ok("a kid with no subjects → no strip", mkEnv().pgHTML("lucy") === "");
  ok("a subject name is escaped", (() => { const f = mkEnv(); S(f, "lincoln", "phonics").display = "<i>P"; S(f, "lincoln", "phonics").goalDate = "2027-05-14"; return f.pgHTML("lincoln").indexOf("<b>&lt;i&gt;P</b>") > 0; })());
}

console.log("6. THE CODE");
{
  const code = pg.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
  ok("the only write is a multi-path update under curriculum, behind db && !_dryRun()", (code.match(/db\.ref\(/g) || []).length === 1 && /db&&!\(typeof _dryRun==="function"&&_dryRun\(\)\)\) db\.ref\("curriculum"\)\.update\(u\)/.test(code) && !/\.set\(|\.remove\(/.test(code));
  ok("no pop-up asks: confirm / alert / prompt are not used", !/confirm\(|alert\(|prompt\(/.test(code));
  ok("the block does not touch the scheduler's doors", !/_rlwCurrDoor|relayWeek|setSchedOverride|rlSet|stWrite|nlhPlace/.test(code));
  ok("every tap that writes checks momHere()", ["_pgWrite", "pgAskSend", "pgSend", "pgLonger", "pgUndo"].every(f => new RegExp("function " + f + "\\([^)]*\\)\\{\\s*(if\\(!\\(typeof momHere===\"function\"&&momHere\\(\\)\\))").test(code)));
  ok("the Curriculum page draws the strip above the Grid", /pgHTML\(\(typeof gvKid!=="undefined"&&gvKid\)\|\|currViewKid\); \}catch\(e\)\{ console\.error\("\[HA\] plan goal",e\); \}[^\n]*\n(?:  try\{[^\n]*\n)?  renderCurrGrid\(el\);/.test(src));
  ok("an Excel re-upload carries the plan's date forward", /\n      if\(currData&&currData\.planGoal!==undefined&&curriculum\.planGoal===undefined\) curriculum\.planGoal=currData\.planGoal;/.test(src));
  ok("no 🔀 in index.html", src.indexOf("\u{1F500}") < 0);
  const CHAIN = require(path.join(__dirname, "test_fixtures", "control_chain.js"));
  ok("its fixture is in the control chain and takes the feature out whole", CHAIN.files().indexOf("plan_goal_out.js") >= 0 && !/PLANGOAL|pgHTML|planGoal/.test(require("./test_fixtures/plan_goal_out.js").out(src)));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
