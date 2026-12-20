/*
 * TURNGU — 👪 Mom and Dad can be in a chore's turn. Andrew's words 2026-12-16: "“Takes turns” on regular chores only works for kids.
 * add mom and dad". The Household card and the plan engine run in the vm (test_fixtures/house_vm.js) on a made-up family
 * (Ada, Ben, Cal; Mom, Dad), and this proves:
 *   A  a chore with two or more kids ticked: Takes turns ON starts with the kids only, exactly as before (a grown-up ticked to
 *      cover is not pulled in); the card then offers ＋ Mom and ＋ Dad; each tap is ONE write for tomorrow;
 *   B  the day's plan follows the wheel with grown-ups in it: 28 days, each person in order, one person a day, a parent's day on
 *      the parent's list; moving a grown-up earlier / taking them out works as for a kid;
 *   C  one kid and a parent, or Mom and Dad alone: Takes turns ON now starts with everyone ticked; one person ticked: still no;
 *   D  a grown-up not ticked on the chore is not offered; Up for Grabs is never in a turn; not Mom → nothing; ?dryrun=1 writes
 *      nothing; a wheel of kids only reads and plans as before; index.html is not changed by this (the engine's own line is as it was).
 *   run: node test_house_turns_grown.js
 */
"use strict";
const fs = require("fs"), path = require("path"), V = require(path.join(__dirname, "test_fixtures", "house_vm.js")), K = V.K, handlers = V.handlers;
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 700) + ")" : "")); } };
const J = o => JSON.stringify(o), HOUSE = fs.readFileSync(path.join(__dirname, "house.js"), "utf8"), SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const table = () => ({
  w_sink: K({ label: "Wipe the sink", emoji: "🚰", who: "ada", slot: "chores", cad: "daily", area: "cleaning", room: "kitchen", can: ["ada", "ben", "mom", "dad"], order: 1, minutes: 5, pts: 5 }),
  w_tub: K({ label: "Scrub the tub", emoji: "🛁", who: "ben", slot: "chores", cad: "daily", area: "cleaning", can: ["ben", "ada", "cal"], order: 1, minutes: 5, pts: 5 }),
  w_dog: K({ label: "Walk the dog", emoji: "🐕", who: "cal", slot: "chores", cad: "daily", area: "cleaning", can: ["cal", "dad"], order: 2, minutes: 5, pts: 5 }),
  w_bills: K({ label: "Sort the mail", emoji: "📬", who: "mom", slot: "", cad: "daily", area: "cleaning", room: "kitchen", can: ["mom", "dad"], src: { kind: "momChore", id: "bills" }, order: 0, minutes: 5 }),
  w_solo: K({ label: "Water the fern", emoji: "🪴", who: "ada", slot: "chores", cad: "daily", area: "cleaning", order: 3, minutes: 5, pts: 5 }) });
const mk = o => { const c = V.mk(Object.assign({ jobs: table() }, o || {})); c.writes.length = 0; return c; };
const TMR = V.isoOf(V.T + 1), last = (c, key) => c.htLast(key).V;
const who = (c, id, i) => { const d = c.get("HouseEng").day({ jobs: c.hhJobs() }, V.isoOf(V.T + i), c.hpPeople(), c.hpOv()); return d.plan[id] ? d.plan[id].who : "-"; };
const seq = (c, id, n) => { const o = []; for (let i = 1; i <= n; i++) o.push(who(c, id, i)); return o; };

console.log("\n── A · two kids ticked: starts as before, then ＋ Mom / ＋ Dad ──");
{ const c = mk(); c.htOn("w_sink");
  ok("Takes turns ON: the wheel is the two kids only (Mom and Dad, ticked to cover, are not pulled in)", J(last(c, "t_w_sink").people) === J(["ada", "ben"]) && c.writes.length === 1 && c.writes[0][1] === "household/rotations/t_w_sink/v/" + TMR, c.writes);
  c.hcOpen("w_sink"); const taps = handlers(c.hcCardHTML());
  ok("the card offers ＋ Mom and ＋ Dad", taps.includes("htIn('t_w_sink','mom')") && taps.includes("htIn('t_w_sink','dad')"), taps.filter(t => /htIn/.test(t)));
  c.writes.length = 0; c.htIn("t_w_sink", "mom");
  ok("＋ Mom: ONE write for tomorrow, Mom last in the order", c.writes.length === 1 && c.writes[0][0] === "set" && c.writes[0][1] === "household/rotations/t_w_sink/v/" + TMR && J(last(c, "t_w_sink").people) === J(["ada", "ben", "mom"]), c.writes);
  c.htIn("t_w_sink", "dad"); const h = c.hcCardHTML();
  ok("the card shows all four in order, and nobody is left to add", /1\. Ada/.test(h) && /2\. Ben/.test(h) && /3\. Mom/.test(h) && /4\. Dad/.test(h) && !handlers(h).some(t => /^htIn\(/.test(t)));
  ok("◀ ▶ ✕ are on the grown-ups too", handlers(h).includes("htMove('t_w_sink',2,-1)") && handlers(h).includes("htOut('t_w_sink','mom')") && handlers(h).includes("htOut('t_w_sink','dad')")); }

console.log("\n── B · the day's plan follows it ──");
{ const c = mk(); c.htOn("w_sink"); c.htIn("t_w_sink", "mom"); c.htIn("t_w_sink", "dad");
  const s = seq(c, "w_sink", 28), P = ["ada", "ben", "mom", "dad"], i0 = P.indexOf(s[0]);
  ok("28 days: one person a day, in the wheel's order, round and round", i0 >= 0 && s.every((w, i) => w === P[(i0 + i) % 4]), s);
  ok("each of the four has it 7 times in 28 days", P.every(p => s.filter(w => w === p).length === 7));
  const im = s.indexOf("mom") + 1, d = c.get("HouseEng").day({ jobs: c.hhJobs() }, V.isoOf(V.T + im), c.hpPeople(), c.hpOv());
  ok("on Mom's day the chore is on Mom's list for the day, as a turn, and on no kid's", (d.list.mom || []).includes("w_sink") && !(d.list.ada || []).includes("w_sink") && !(d.list.ben || []).includes("w_sink") && d.plan.w_sink.why === "turn", d.list);
  ok("another chore's plan is not disturbed", seq(c, "w_tub", 14).every(w => w === "ben"));
  c.htMove("t_w_sink", 2, -1); ok("◀ on Mom: she is second from tomorrow", J(last(c, "t_w_sink").people) === J(["ada", "mom", "ben", "dad"]));
  c.htOut("t_w_sink", "dad"); const s2 = seq(c, "w_sink", 9);
  ok("✕ on Dad: out of the turn, the other three go round", J(last(c, "t_w_sink").people) === J(["ada", "mom", "ben"]) && !s2.includes("dad") && ["ada", "mom", "ben"].every(p => s2.filter(w => w === p).length === 3), s2); }

console.log("\n── C · fewer than two kids ──");
{ const c = mk(); c.htOn("w_dog");
  ok("one kid and Dad ticked: Takes turns ON starts with both", J(last(c, "t_w_dog").people) === J(["cal", "dad"]) && c.writes.length === 1, c.writes);
  const s = seq(c, "w_dog", 6); ok("…and they alternate by the day", s.every((w, i) => w === (i % 2 === (s[0] === "cal" ? 0 : 1) ? "cal" : "dad")) && s.includes("cal") && s.includes("dad"), s);
  const m = mk(); m.htOn("w_bills");
  ok("Mom's own chore with Dad ticked: Mom and Dad take turns", J(last(m, "t_w_bills").people) === J(["mom", "dad"]) && new Set(seq(m, "w_bills", 4)).size === 2, seq(m, "w_bills", 4));
  const o = mk(); const r = o.htOn("w_solo"); o.hcOpen("w_solo");
  ok("only one person ticked: no turn, nothing written, and the card says who to tick", r === null && o.writes.length === 0 && /Tick who takes turns/.test(o.hcCardHTML())); }

console.log("\n── D · limits, and what stays as it was ──");
{ const c = mk(); c.htOn("w_tub"); c.hcOpen("w_tub"); const taps = handlers(c.hcCardHTML());
  ok("a chore with no grown-up ticked: kids only, as before (no ＋ Mom / ＋ Dad offered)", J(last(c, "t_w_tub").people) === J(["ben", "ada", "cal"]) && !taps.some(t => /htIn\('t_w_tub','(mom|dad)'\)/.test(t)), [last(c, "t_w_tub").people, taps.filter(t => /htIn/.test(t))]);
  ok("a grown-up who is not ticked cannot be put in", c.htIn("t_w_tub", "mom") === null && J(last(c, "t_w_tub").people) === J(["ben", "ada", "cal"]));
  ok("Up for Grabs is never a turn", c.htIn("t_w_tub", "grab") === null && c.get("htAnyone({who:'ada',can:['ada','grab','mom']})").indexOf("grab") < 0);
  const k = mk({ noMom: true }); ok("not Mom: nothing", k.htOn("w_dog") === null && k.writes.length === 0);
  const d = mk({ dry: true }); d.htOn("w_dog"); d.htIn("t_w_dog", "dad");
  ok("?dryrun=1: nothing written", d.writes.length === 0);
  const blk = HOUSE.slice(HOUSE.indexOf("// TURNGU_START"), HOUSE.indexOf("// TURNGU_END"));
  ok("the block is marked with his words and the date; it writes nothing itself", /2026-12-16/.test(blk) && /add mom and dad/.test(blk) && !/db\.ref\(/.test(blk));
  ok("the plan engine's own line is as it was (index.html is not part of this change)", SRC.indexOf('out.push({id:id,turn:people[who]?who:j.who,cad:j.cad}); }); });') > 0 && SRC.indexOf("TURNGU") < 0);
  ok("no shuffle emoji", HOUSE.indexOf("\u{1F500}") < 0); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
