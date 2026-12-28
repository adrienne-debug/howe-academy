/*
 * DUTY — 🧹 ongoing duties for the kids: 🗑️ trash, upstairs and downstairs (Andrew's ask 2026-12-09: "who has trash duty that day …
 * an upstairs and a downstairs … downstairs or upstairs or none … Lucy will not need to take out trash downstairs. That rotation would
 * just be Lincoln and [Ellis] … they need to have a new ongoing list … Lucy, Lincoln, and Ellis can all do the upstairs trash … Julian
 * … a buddy for upstairs trash only"; "mom and dad can be on the rotation every 5th day but alternate which"; "parents can do one floor").
 * duty.js runs in a bare vm with a recording database and bank, and this proves:
 *   A  the turns, 60 days: Lucy never downstairs; the downstairs kids are Lincoln and Ellis only; nobody has both floors; every 5th day
 *      a parent has downstairs, Mom and Dad taking turns; each big kid has trash 3 days in every 5; Julian is the upstairs buddy daily;
 *      the same date always gives the same answer (no database, no clock);
 *   B  the tick: ONE targeted write duty/<iso>/<id>/<who>, the stars through bankDirect (down 20, up 15, buddy 5, a parent 0), un-tick
 *      removes that record and takes back exactly that bank entry; only today; only the person's own duty; nothing under ?dryrun=1;
 *   C  what shows: the kid's 🧹 Ongoing list (lead, buddy, "No all-day job today."), the Kids today line ("down" / "up" / "none", ✓),
 *      Mom's / Dad's turn; plain text, no 🔀;
 *   D  another family (not Howe, or a roster without the four kids) gets nothing and writes nothing;
 *   E  index.html's door: the DUTY block, three marked lines each behind typeof, sw.js keeps duty.js offline; duty_out.js gives back
 *      the parent commit's index.html and sw.js byte for byte.
 *   run: node test_duty.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), cp = require("child_process");
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 600) + ")" : "")); } };
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), SW = fs.readFileSync(path.join(__dirname, "sw.js"), "utf8"), DJS = fs.readFileSync(path.join(__dirname, "duty.js"), "utf8");
const DO = require(path.join(__dirname, "test_fixtures", "duty_out.js"));
const isoOf = n => new Date(n * 864e5).toISOString().slice(0, 10), num = s => Math.round(Date.parse(s + "T00:00:00Z") / 864e5);
const START = "2026-12-10";

// a bare world: the few page globals duty.js leans on, a recording database and bank
function mk(o) { o = o || {};
  const w = { writes: [], bank: [], taken: [], draws: 0, today: o.today || START, dry: !!o.dry };
  const ctx = { console, Date, Math, JSON, Object, String, Number, Array,
    ROSTER: o.roster || ["lincoln", "ellis", "lucy", "julian"], HA_IS_HOWE: o.howe === undefined ? true : o.howe,
    _todayStr: () => w.today, nowTs: () => "3:05 PM", _dryRun: () => w.dry, esc: s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"),
    renderAllSoon: () => { w.soon = (w.soon || 0) + 1; }, renderAll: () => { w.draws++; },
    bankDirect: (kid, pts, note) => { const id = "bd" + (w.bank.length + 1); w.bank.push({ id, kid, pts, note }); return id; },
    bankDirectRemove: (kid, id) => { w.taken.push({ kid, id }); },
    db: o.noDb ? null : { ref: p => ({ set: v => { w.writes.push(["set", p, JSON.parse(JSON.stringify(v))]); }, remove: () => { w.writes.push(["remove", p]); }, update: v => { w.writes.push(["update", p, v]); },
      orderByKey: () => ({ startAt: cut => ({ on: (ev, cb) => { w.listen = { path: p, cut, cb }; } }) }) }) } };
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(DJS + "\nthis.get=function(e){ return eval(e); };", ctx);
  w.c = ctx; w.run = e => ctx.get(e); return w; }

console.log("\n── A · the turns, 60 days ──");
{ const w = mk(), days = []; for (let i = 0; i < 60; i++) { const iso = isoOf(num(START) + i), d = w.run("dutyDay('" + iso + "')"); days.push({ iso, down: d.find(x => x.id === "trash_down"), up: d.find(x => x.id === "trash_up") }); }
  ok("two duties a day: downstairs and upstairs trash", days.every(d => d.down && d.up));
  ok("Lucy never has the downstairs trash; the downstairs kids are Lincoln and Ellis only", days.every(d => ["lincoln", "ellis", "mom", "dad"].includes(d.down.who)));
  ok("upstairs is Lucy, Lincoln or Ellis (never a parent, never Julian)", days.every(d => ["lucy", "lincoln", "ellis"].includes(d.up.who)));
  ok("nobody has both floors on one day", days.every(d => d.down.who !== d.up.who));
  const par = days.map((d, i) => [i, d.down.who]).filter(x => x[1] === "mom" || x[1] === "dad");
  ok("every 5th day a parent has downstairs (one floor), and only then", par.length === 12 && par.every((x, k) => x[0] === 4 + 5 * k), par.slice(0, 4));
  ok("Mom and Dad take turns, cycle by cycle (Mom first)", par.every((x, k) => x[1] === (k % 2 ? "dad" : "mom")), par.map(x => x[1]));
  const per = k => { const out = []; for (let c = 0; c < 12; c++) out.push(days.slice(c * 5, c * 5 + 5).filter(d => d.down.who === k || d.up.who === k).length); return out; };
  ok("each big kid has trash 3 days in every 5", ["lincoln", "ellis", "lucy"].every(k => per(k).every(n => n === 3)), [per("lincoln"), per("ellis"), per("lucy")]);
  ok("the first cycle is the one he approved (Lincoln↓ Lucy↑ · Ellis↓ Lincoln↑ · Lincoln↓ Ellis↑ · Ellis↓ Lucy↑ · Mom↓ Lucy↑)", days.slice(0, 5).map(d => d.down.who + "/" + d.up.who).join(" ") === "lincoln/lucy ellis/lincoln lincoln/ellis ellis/lucy mom/lucy");
  ok("Julian is the upstairs buddy every day, never the downstairs one; his buddy stars are 5", days.every(d => d.up.buddy === "julian" && d.up.bpts === 5 && !d.down.buddy));
  ok("stars: downstairs 20, upstairs 15", days.every(d => d.down.pts === 20 && d.up.pts === 15));
  ok("a date before the first cycle still has turns (the cycle runs both ways)", (() => { const d = w.run("dutyDay('2026-12-09')"); return d[0].who === "dad" && d[1].who === "lucy"; })(), w.run("dutyDay('2026-12-09')"));
  const w2 = mk({ today: "2027-03-01" }); ok("the same date gives the same turns on any device, any day (no database, no clock)", JSON.stringify(w2.run("dutyDay('2026-12-25')")) === JSON.stringify(w.run("dutyDay('2026-12-25')")) && w.writes.length === 0);
  ok("a person's rows: Lincoln leads downstairs on day 1; Julian is Lucy's buddy; Ellis has none", (() => { const a = w.run("dutyRows('lincoln','" + START + "')"), j = w.run("dutyRows('julian','" + START + "')"), e = w.run("dutyRows('ellis','" + START + "')");
    return a.length === 1 && a[0].id === "trash_down" && a[0].role === "lead" && a[0].pts === 20 && j.length === 1 && j[0].role === "buddy" && j[0].mate === "lucy" && j[0].pts === 5 && e.length === 0; })()); }

console.log("\n── B · the tick ──");
{ const w = mk();
  ok("Lincoln ticks today's downstairs trash: true", w.run("dutyToggle('lincoln','" + START + "','trash_down')") === true);
  ok("ONE targeted write: set duty/<iso>/trash_down/lincoln = {ts, pts 20, bid}", w.writes.length === 1 && w.writes[0][0] === "set" && w.writes[0][1] === "duty/" + START + "/trash_down/lincoln" && w.writes[0][2].pts === 20 && w.writes[0][2].bid === "bd1" && w.writes[0][2].ts === "3:05 PM", w.writes);
  ok("20 ⭐ banked at once through bankDirect, with a plain note", w.bank.length === 1 && w.bank[0].kid === "lincoln" && w.bank[0].pts === 20 && /Downstairs trash/.test(w.bank[0].note), w.bank);
  ok("it reads as done on this device straight away, and the page is asked to draw", !!w.run("dutyRec('" + START + "','trash_down','lincoln')") && w.draws >= 1);
  w.run("dutyToggle('lucy','" + START + "','trash_up')"); w.run("dutyToggle('julian','" + START + "','trash_up')");
  ok("Lucy 15 ⭐ and her buddy Julian 5 ⭐: each their own record on the same duty", w.bank[1].kid === "lucy" && w.bank[1].pts === 15 && w.bank[2].kid === "julian" && w.bank[2].pts === 5 && w.writes[1][1] === "duty/" + START + "/trash_up/lucy" && w.writes[2][1] === "duty/" + START + "/trash_up/julian");
  const n = w.writes.length; w.run("dutyToggle('lincoln','" + START + "','trash_down')");
  ok("un-tick: that one record removed, exactly that bank entry taken back, nothing else", w.writes.length === n + 1 && w.writes[n][0] === "remove" && w.writes[n][1] === "duty/" + START + "/trash_down/lincoln" && w.taken.length === 1 && w.taken[0].kid === "lincoln" && w.taken[0].id === "bd1" && !w.run("dutyRec('" + START + "','trash_down','lincoln')") && !!w.run("dutyRec('" + START + "','trash_up','lucy')"));
  const m = w.writes.length, b = w.bank.length;
  ok("not their duty today (Ellis; Lucy on downstairs): nothing", w.run("dutyToggle('ellis','" + START + "','trash_down')") === false && w.run("dutyToggle('lucy','" + START + "','trash_down')") === false && w.writes.length === m && w.bank.length === b);
  ok("another day (yesterday, tomorrow): nothing", w.run("dutyToggle('ellis','2026-12-11','trash_down')") === false && w.run("dutyToggle('dad','2026-12-09','trash_down')") === false && w.writes.length === m && w.bank.length === b);
  ok("never a whole-node write: every path is duty/<iso>/<id>/<who>", w.writes.every(x => /^duty\/\d{4}-\d\d-\d\d\/trash_(down|up)\/[a-z]+$/.test(x[1]) && x[0] !== "update"));
  const p = mk({ today: "2026-12-14" }); p.run("dutyToggle('mom','2026-12-14','trash_down')");
  ok("Mom's day-5 turn: a record, no stars", p.writes.length === 1 && p.writes[0][1] === "duty/2026-12-14/trash_down/mom" && p.writes[0][2].pts === 0 && !p.writes[0][2].bid && p.bank.length === 0, p.writes);
  const d = mk({ dry: true }); d.run("dutyToggle('lincoln','" + START + "','trash_down')"); d.run("dutyToggle('lincoln','" + START + "','trash_down')");
  ok("?dryrun=1: tick and un-tick write nothing and bank nothing", d.writes.length === 0 && d.bank.length === 0 && d.taken.length === 0);
  const l = mk(); l.run("dutyAttach()"); l.run("dutyAttach()");
  ok("one listener, on duty/ from 14 days back; what it hears is what shows", l.listen && l.listen.path === "duty" && l.listen.cut === "2026-11-26" && (l.listen.cb({ val: () => ({ [START]: { trash_up: { lucy: { ts: "9:00 AM", pts: 15 } } } }) }), !!l.run("dutyRec('" + START + "','trash_up','lucy')")), l.listen && l.listen.cut); }

console.log("\n── C · what shows ──");
{ const w = mk(), T = START;
  const lin = w.run("dutyKidHTML('lincoln')"), jul = w.run("dutyKidHTML('julian')"), ell = w.run("dutyKidHTML('ellis')"), luc = w.run("dutyKidHTML('lucy')");
  ok("Lincoln's 🧹 Ongoing list: Downstairs trash +20 ⭐, 0/1, a row to tap", /🧹 Ongoing/.test(lin) && /all day/.test(lin) && /🗑️ Downstairs trash <span[^>]*>\+20 ⭐/.test(lin) && />0\/1</.test(lin) && lin.indexOf("dutyToggle('lincoln','" + T + "','trash_down')") > 0, lin.slice(0, 500));
  ok("Lucy's row says her buddy: \"🤝 with Julian\"", /🗑️ Upstairs trash <span[^>]*>\+15 ⭐<\/span>.*🤝 with Julian/.test(luc), luc.slice(0, 600));
  ok("Julian's list: \"🤝 Help Lucy with the upstairs trash +5 ⭐\" · \"you are Lucy’s buddy\"", /🤝 Help Lucy with the upstairs trash <span[^>]*>\+5 ⭐/.test(jul) && /you are Lucy’s buddy/.test(jul), jul.slice(0, 600));
  ok("Ellis has none today: \"No all-day job today.\" and no row", /No all-day job today\./.test(ell) && ell.indexOf("dutyToggle") < 0);
  ok("Kids today line: Lincoln \"down\", Lucy \"up\", Ellis \"none\", Lucy and Julian each name the other", w.run("dutyKtHTML('lincoln','" + T + "')") === "<span>🗑️ <b>down</b></span>" && w.run("dutyKtHTML('lucy','" + T + "')") === "<span>🗑️ <b>up</b> + Julian</span>" && w.run("dutyKtHTML('ellis','" + T + "')") === "<span>🗑️ <b>none</b></span>" && w.run("dutyKtHTML('julian','" + T + "')") === "<span>🗑️ <b>up</b> 🤝 helps Lucy</span>", w.run("dutyKtHTML('julian','" + T + "')"));
  w.run("dutyToggle('lincoln','" + T + "','trash_down')");
  ok("once ticked: the list row is done with its time, 1/1; the Kids today line has a ✓", /sl-check-row done/.test(w.run("dutyKidHTML('lincoln')")) && /Checked 3:05 PM/.test(w.run("dutyKidHTML('lincoln')")) && />1\/1</.test(w.run("dutyKidHTML('lincoln')")) && /<b>down<\/b> <span[^>]*>✓/.test(w.run("dutyKtHTML('lincoln','" + T + "')")));
  ok("Kids today on another day shows that day's turn (Fri 12/11: Ellis down, Lincoln up)", /<b>down<\/b>/.test(w.run("dutyKtHTML('ellis','2026-12-11')")) && /<b>up<\/b>/.test(w.run("dutyKtHTML('lincoln','2026-12-11')")));
  ok("a list drawn for another day cannot be tapped", w.run("dutyKidHTML('ellis','2026-12-11')").indexOf("onclick") < 0 && /Downstairs trash/.test(w.run("dutyKidHTML('ellis','2026-12-11')")));
  const p = mk({ today: "2026-12-14" });
  ok("Mom's 🏡 My day ▸ Ongoing on her day: Downstairs trash, no stars; Dad has none that day, his is five days on", /Downstairs trash/.test(p.run("dutyParentHTML('mom','2026-12-14')")) && !/⭐/.test(p.run("dutyParentHTML('mom','2026-12-14')")) && p.run("dutyParentHTML('dad','2026-12-14')") === "" && /Downstairs trash/.test(p.run("dutyParentHTML('dad','2026-12-19')")) && p.run("dutyParentHTML('mom','2026-12-10')") === "");
  ok("no 🔀 anywhere; the app supplies no answer a child must produce (labels only)", DJS.indexOf("\u{1F500}") < 0); }

console.log("\n── D · another family ──");
{ const a = mk({ howe: false }), b = mk({ roster: ["kid_a", "kid_b", "kid_c"] });
  for (const w of [a, b]) { w.run("dutyToggle('lincoln','" + START + "','trash_down')"); w.run("dutyAttach()"); }
  ok("not Howe: no list, no Kids today line, no parent row, no listener, no write", [a, b].every(w => w.run("dutyKidHTML('lincoln')") === "" && w.run("dutyKtHTML('lincoln','" + START + "')") === "" && w.run("dutyParentHTML('mom','2026-12-14')") === "" && !w.listen && w.writes.length === 0 && w.bank.length === 0));
  const n = mk({ noDb: true }); ok("no database yet: the list still draws; a tick shows here and writes nothing", /Downstairs trash/.test(n.run("dutyKidHTML('lincoln')")) && n.run("dutyToggle('lincoln','" + START + "','trash_down')") === true && n.bank.length === 0); }

console.log("\n── E · the door in index.html ──");
{ const cnt = (s, x) => s.split(x).length - 1;
  ok("one DUTY block: names duty.js, fetches it after start, Howe only", cnt(SRC, "// DUTY_START") === 1 && cnt(SRC, "// DUTY_END") === 1 && /HA_LAZY_FILES\.duty="duty\.js";/.test(SRC) && /HA_IS_HOWE\)\) setTimeout\(function\(\)\{ try\{ haLazyLoad\("duty"\)/.test(SRC));
  ok("his words and the date", /DUTY_START[^\n]*2026-12-09/.test(SRC) && /DUTY_START[^\n]*2026-12-09/.test(DJS));
  ok("three marked lines, each behind typeof: the kids' lists, Kids today, My day ▸ Ongoing", cnt(SRC, "/*DUTY*/") === 3 && cnt(SRC, "/*DUTY_*/") === 3 && /typeof dutyKidHTML==="function"\)\{ try\{ h\+=dutyKidHTML\(k\)/.test(SRC) && /typeof dutyKtHTML==="function"&&typeof amIso==="function"\)\?dutyKtHTML\(kid,amIso\(_kd\)\):''/.test(SRC) && /typeof dutyParentHTML==="function"\)\{ try\{ h\+=dutyParentHTML\(P\.dad\?"dad":"mom",iso\)/.test(SRC));
  const kc = SRC.slice(SRC.indexOf("function kcChoresHTML("), SRC.indexOf("function _kcLoadKid(")), kt = SRC.slice(SRC.indexOf("function mdCardKidsToday("), SRC.indexOf("function mdCardWin("));
  ok("the Ongoing list is under the kid's other lists; the trash line is right after 🧺 eve", kc.indexOf("dutyKidHTML") > kc.indexOf("rtSlotHTML(slot,k)") && kt.indexOf("dutyKtHTML") > kt.indexOf("🧺 eve") && kt.indexOf("dutyKtHTML") < kt.indexOf("if(chores.length)"));
  ok("duty.js ends with its ready flag (haLazyReady reads it)", DJS.endsWith('if(typeof window!=="undefined") window._haLazy_duty=true;\n'));
  ok("sw.js keeps duty.js for offline, like the other lazy files", /\/\\\/\(duty\|classes\|/.test(SW));
  try { new vm.Script(DJS); ok("duty.js parses", true); } catch (e) { ok("duty.js parses", false, e.message); }
  ok("every database write in duty.js is behind db && !_dryRun()", cnt(DJS, "db.ref(path)") === 2 && /const live=\(typeof db!=="undefined"&&db&&!\(typeof _dryRun==="function"&&_dryRun\(\)\)\)/.test(DJS) && /if\(live\)\{ if\(was\.bid/.test(DJS) && /if\(live\) db\.ref\(path\)\.set\(rec\)/.test(DJS));
  let par = null, parSw = null; try { const g = f => cp.execSync("git show HEAD:" + f, { cwd: __dirname, maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] }).toString(); par = g("index.html"); parSw = g("sw.js"); } catch (e) { }
  if (par && par.indexOf("// DUTY_START") < 0) ok("duty_out.js gives back the parent commit's index.html and sw.js byte for byte", DO.out(SRC) === par && DO.outSw(SW) === parSw);
  else ok("duty_out.js takes every DUTY piece out", !/DUTY|duty/.test(DO.out(SRC).replace(/Duty|duty-free/g, "")) || !/dutyKidHTML|dutyKtHTML|dutyParentHTML|HA_LAZY_FILES\.duty/.test(DO.out(SRC)));
  ok("…and is a no-op on a copy without it", DO.out(DO.out(SRC)) === DO.out(SRC) && DO.outSw(DO.outSw(SW)) === DO.outSw(SW)); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
