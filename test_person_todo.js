/*
 * test_person_todo.js — 📝 To do on 👤 By person lists the person's to-dos from the other plans (PERSONTODO in house.js; her report
 * 2026-12-08 "the to-do list in like the holidays as well doesn't show up in the to-dos with the people, even though it does list the
 * person", her pick "Yes, show them on By person"). Made-up family (Ada, Ben, Cal, Mom, Dad).
 *   · 🎉 season to-dos (on an idea and for the whole season), 🧳 trip jobs, 🌱 garden jobs, 🧺 laundry to-dos show under the person
 *     they name — with their day (its own, N days before the idea's first calendar day, the trip's rule), late first, no day last;
 *   · left out: someone else's, "family", ticked here, ticked on a copy (Mom's / Dad's list, a kid's season or garden job), a closed
 *     season or trip, a 🌙 parked or ✓ done idea, a settled garden job; a surprise is never read (seasonSecret/ is not in the reads);
 *   · the trip day rule agrees with tripjobs.js tripJobDue;
 *   · only Mom; the reads are .once on the plans' own nodes; drawing writes nothing; before the reads land the card is as before;
 *     more than 6 fold to 6 with "+N more".
 *   run: node test_person_todo.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), V = require(path.join(__dirname, "test_fixtures", "house_vm.js"));
const { K, TODAY, ago, isoOf, T, mk } = V;
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 600) + ")" : "")); } };
const J = x => JSON.stringify(x), strip = s => s.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const ahead = n => isoOf(T + n);
const HJS = fs.readFileSync(path.join(__dirname, "house.js"), "utf8");

console.log("\n── 0 · the block is there, marked, and reads only (no write, no listener) ──");
const B = HJS.slice(HJS.indexOf("// PERSONTODO_START"), HJS.indexOf("// PERSONTODO_END"));
ok("PERSONTODO_START … END in house.js", B.length > 500);
ok("no write in the block (db.ref(…).set / update / remove / push / transaction)", !/db\.ref\([^)]*\)\.(set|update|remove|push|transaction)\(/.test(B), B.match(/db\.ref\([^)]*\)\.\w+\(/g));
ok("no listener: reads are .once", !/\.on\(/.test(B) && /\.once\("value"\)/.test(B));
ok("never reads seasonSecret/ or tripSecret/", !/seasonSecret|tripSecret/.test(B.split("\n").filter(l => !/^\/\//.test(l.trim())).join("\n")));
{ const cp = require("child_process"); let mb = ""; try { mb = cp.execSync("git merge-base HEAD origin/main", { cwd: __dirname, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch (e) {}
  let BH = null; try { BH = mb ? cp.execSync("git show " + mb + ":house.js", { cwd: __dirname, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }) : null; } catch (e) {}
  if (BH && !/PERSONTODO_START/.test(BH)) ok("taken out (test_fixtures/person_todo_out.js), house.js is the tree it grew from, byte for byte", require(path.join(__dirname, "test_fixtures", "person_todo_out.js")).out(HJS) === BH);
  else console.log("  (merge base not readable here or already has it, compare skipped)"); }
ok("By person's To do draws it (htdPersonHTML calls ptdHTML)", /ptdHTML\(who\)/.test(HJS.slice(HJS.indexOf("function htdPersonHTML("), HJS.indexOf("// HOUSETODO_END"))));

// The world: a calendar with an event for the idea and a break for the trip.
const EVENTS = { ev1: { date: ahead(10), title: "Tree night" }, ev2: { date: ahead(20), title: "Tree night again" } };
const VAC = { v1: { start: ahead(5), end: ahead(8), home: ahead(9) } };
const DATA = () => ({
  sList: { s1: { name: "Christmas", emoji: "🎄" }, s2: { name: "Old season", emoji: "🍂", closed: true } },
  sJobs: { ada: { td_kdone: { done: ago(1) } } },
  ideas: {
    s1: {
      i1: { t: "Decorate the tree", emoji: "🌲", ev: { ev2: true, ev1: true }, todo: {
        td_before: { t: "Bring the boxes down", who: "ben", before: 3 },
        td_due: { t: "Buy lights", who: "ben", due: ago(2) },
        td_mom: { t: "Call Grandma", who: "mom", due: TODAY },
        td_fam: { t: "Everyone tidies", who: "family", due: TODAY },
        td_done: { t: "Already did", who: "ben", due: TODAY, done: TODAY },
        td_kdone: { t: "Kid ticked it", who: "ada", due: TODAY, jobFor: "ada" },
        td_dadcopy: { t: "Dad ticked his copy", who: "dad", due: ago(1), dadOn: ago(1) },
        td_momcopy: { t: "Mom ticked her copy", who: "mom", due: ago(1), list: ago(1) }
      } },
      i2: { t: "Parked idea", skip: true, todo: { td_p: { t: "Parked line", who: "ben", due: TODAY } } },
      i3: { t: "Done idea", did: true, todo: { td_d: { t: "Done idea line", who: "ben", due: TODAY } } }
    }
  },
  extra: { s1: { ex1: { t: "Plan the season", who: "ben" }, ex2: { t: "Cal's season job", who: "cal", due: ahead(3) } } },
  tList: { t1: { name: "Beach", emoji: "🏖", vac: "v1" }, t2: { name: "Old trip", closed: true, vac: "v1" } },
  tJobs: { t1: {
    tj1: { t: "Pack the cooler", who: "ben", kind: "before", days: 2 },
    tj2: { t: "Unpack", who: "ben", kind: "home", days: 1 },
    tj3: { t: "Done trip job", who: "ben", kind: "door", done: TODAY },
    tj4: { t: "Dad's copy ticked", who: "dad", kind: "door", dadOn: ahead(5) }
  } },
  gJobs: { g1: { t: "Water the seedlings", to: "ben", day: ahead(1) }, g2: { t: "Settled", to: "ben", day: ago(3), mk: ago(1) }, g3: { t: "Kid ticked garden", to: "cal", day: TODAY } },
  gKid: { cal: { g3: { done: TODAY } } }
});
const mkP = o => { o = o || {};
  const c = mk({ jobs: o.jobs || {}, momday: { [ago(1)]: { todos: { sntd_momcopy: { text: "x", done: true } } } }, dadday: { [ago(1)]: { todos: { sntd_dadcopy: { text: "x", done: true } } }, [ahead(5)]: { todos: { tptj4: { done: true } } } }, noMom: o.noMom, dry: o.dry });
  c.get("calendarData.events=" + J(EVENTS) + "; calendarData.vacations=" + J(VAC));
  return c; };
const loaded = c => { c.get("ptdData=" + J(DATA()) + "; ptdAt=Date.now();"); return c; };
const rows = (c, who) => JSON.parse(J(c.ptdRows(who)));
const person = (c, who) => { c.get('hhView="person"; hpSel=' + J(who)); return c.hpPersonHTML(); };

console.log("\n── A · each person's to-dos from the other plans ──");
{
  const c = loaded(mkP()), R = rows(c, "ben"), t = R.map(r => r.t);
  ok("Ben: late first, then by day, no day last", J(t) === J(["Buy lights", "Water the seedlings", "Pack the cooler", "Bring the boxes down", "Unpack", "Plan the season"]), t);
  const by = Object.fromEntries(R.map(r => [r.t, r]));
  ok("own date kept", by["Buy lights"].due === ago(2));
  ok("N days before counts back from the idea's FIRST calendar day", by["Bring the boxes down"].due === ahead(7), by["Bring the boxes down"]);
  ok("a whole-season to-do with no day: listed, no day", by["Plan the season"].due === "" && by["Plan the season"].from === "🎄 Christmas");
  ok("an idea's to-do says its idea and season", by["Buy lights"].from === "🌲 Decorate the tree · 🎄 Christmas", by["Buy lights"].from);
  ok("trip: before = start − days, home = home day + days", by["Pack the cooler"].due === ahead(3) && by["Unpack"].due === ahead(10), [by["Pack the cooler"], by["Unpack"]]);
  ok("garden job to Ben on its day", by["Water the seedlings"].due === ahead(1) && by["Water the seedlings"].src === "garden");
  ok("left out for Ben: done here, parked idea, done idea, closed season/trip, settled garden", !t.some(x => /Already did|Parked line|Done idea line|Done trip job|Settled/.test(x)), t);
  ok("Mom: hers only (not family, not one ticked on her own list)", J(rows(c, "mom").map(r => r.t)) === J(["Call Grandma"]), rows(c, "mom"));
  ok("Dad: one he ticked on his list is left out (season and trip)", rows(c, "dad").length === 0, rows(c, "dad"));
  ok("Ada: one she ticked in her jobs is left out", rows(c, "ada").length === 0, rows(c, "ada"));
  ok("Cal: whole-season job yes; garden job he ticked no", J(rows(c, "cal").map(r => r.t)) === J(["Cal's season job"]), rows(c, "cal"));
}

console.log("\n── B · 🧺 laundry to-dos ──");
{
  const c = loaded(mkP());
  c.get("globalThis.llTodos=function(){ return " + J({ l1: { text: "Put the pillows up", emoji: "🛏", who: "ben", day: ago(1) }, l2: { text: "Fold socks", who: "both", day: TODAY }, l3: { text: "Ticked", who: "ben", day: TODAY, done: TODAY } }) + "; }");
  ok("Ben gets his (carried, with its day); not the ticked one", J(rows(c, "ben").filter(r => r.src === "laundry").map(r => [r.t, r.due])) === J([["Put the pillows up", ago(1)]]));
  ok("\"both\" = Mom and Dad", rows(c, "mom").some(r => r.t === "Fold socks") && rows(c, "dad").some(r => r.t === "Fold socks") && !rows(c, "cal").some(r => r.t === "Fold socks"));
}

console.log("\n── C · drawn on 👤 By person ▸ 📝 To do ──");
{
  const c0 = mkP(), before = person(c0, "ben");
  ok("before the reads land: the page is exactly as without the block", !/From other plans/.test(before));
  const c = loaded(mkP()), h = person(c, "ben"), s = strip(h);
  ok("\"From other plans (6)\" under the To do card", /From other plans \(6\)/.test(s), s.slice(s.indexOf("To do"), s.indexOf("To do") + 400));
  ok("a late one says when it was due", /Buy lights · 🌲 Decorate the tree · 🎄 Christmas · was due/.test(s));
  ok("no day says so", /Plan the season · 🎄 Christmas · no day yet/.test(s));
  ok("the rows have no buttons", !/ptd[A-Za-z]*\(/.test((h.match(/From other plans[\s\S]*$/) || [""])[0].replace(/htdFold\('o\|ben'\)/, "")));
  ok("drawing writes nothing", c.writes.length === 0, c.writes);
  const nm = loaded(mkP({ noMom: true }));
  ok("not Mom: no rows", nm.ptdHTML("ben") === "");
  const many = loaded(mkP()); many.get("ptdData.extra.s1=Object.assign(ptdData.extra.s1," + J(Object.fromEntries([1, 2, 3, 4].map(i => ["m" + i, { t: "More " + i, who: "ben" }]))) + ")");
  const hm = strip(many.ptdHTML("ben"));
  ok("more than 6 fold to 6 with +N more", /\+4 more/.test(hm) && (hm.match(/· no day yet/g) || []).length <= 6, hm);
}

console.log("\n── D · the reads: Mom only, the plans' own nodes, once each ──");
{
  const reads = [];
  const c = mkP(); c.get("db={ ref:function(p){ return { once:function(){ " +
    "globalThis.__r=(globalThis.__r||[]).concat([p]); var v=null; if(p==='seasons/list') v=" + J(DATA().sList) + "; else if(p==='trips/list') v=" + J(DATA().tList) + "; return Promise.resolve({ val:function(){ return v; } }); }, " +
    "set:function(){ throw new Error('write'); }, update:function(){ throw new Error('write'); }, on:function(){ throw new Error('listener'); } }; } };");
  c.get("hhView='person'; ptdAt=0;"); let drew = 0; c.renderAll = () => { drew++; };
  c.ptdHTML("ben");
  setTimeout(() => {
    const R = c.get("globalThis.__r||[]");
    ok("first read set: the five top nodes", J(R.slice(0, 5)) === J(["seasons/list", "seasonJobs", "trips/list", "garden/jobs", "gardenJobs"]), R);
    ok("then only the open season's ideas + extra to-dos and the open trip's jobs", J(R.slice(5).sort()) === J(["seasons/extra/s1/todo", "seasons/ideas/s1", "trips/jobs/t1"]), R);
    ok("one redraw when they land", drew === 1, drew);
    ok("no read again within 2 minutes", (c.ptdHTML("ben"), c.get("(globalThis.__r||[]).length")) === R.length);
    const k = mkP({ noMom: true }); let kr = 0; k.get("db={ ref:function(){ return { once:function(){ globalThis.__k=1; return Promise.resolve({val:function(){return null;}}); } }; } }"); k.ptdHTML("ben");
    ok("not Mom: nothing read", !k.get("globalThis.__k"));

    console.log("\n── E · the trip rule = tripjobs.js tripJobDue ──");
    const TJ = fs.readFileSync(path.join(__dirname, "tripjobs.js"), "utf8"), fn = n => { const i = TJ.indexOf("function " + n + "("); return TJ.slice(i, TJ.indexOf("\n", i)); };
    const t = vm.createContext({}); vm.runInContext("const TPJ_DAYS_MAX=90;" + ["isIso", "dOf", "addDays", "nDays"].map(fn).join("\n") + "\n" + TJ.slice(TJ.indexOf("function tripJobDue("), TJ.indexOf("function due(r)")), t);
    const c2 = mkP(); let same = true, n = 0; const bad = [];
    const DS = [{ start: "2026-12-20", end: "2026-12-24", home: "2026-12-25" }, { start: "2026-12-20", end: "2026-12-22", home: null }, { start: "2026-12-20", end: null, home: null }, {}];
    DS.forEach(d => ["before", "door", "trip", "home", "odd"].forEach(kind => [0, 1, 3, 9, 200, -2, "x"].forEach(days => {
      const r = { kind, days }, a = t.tripJobDue(r, d), b = c2.ptdTripDue(r, d); n++; if (a !== b) { same = false; bad.push([d, r, a, b]); } })));
    ok("the same day for " + n + " cases", same, bad.slice(0, 3));

    console.log("\n" + pass + " passed, " + fail + " failed");
    process.exit(fail ? 1 : 0);
  }, 30);
}
