/*
 * DUTYOWN — 🔁 rotating duties a grown-up makes on a screen. Andrew's words 2026-12-16, about the trash rotation: "So what if I wanted
 * to add something else that did this? Is there a setting to do that?" · "yes i have none in mind but want to be able to build and
 * customize as needed".
 * duty.js runs in a bare vm with a recording database, and this proves:
 *   A  the turns come from the date: the order she set (a person may be in it twice; Mom and Dad may be in it), every day / every
 *      2 days / every week; ticked or missed, each day's person is the same; nothing before its first day or once it is stopped;
 *   B  it shows where the trash shows: the kid's 🧹 Ongoing list with its stars, the buddy's row, a parent's turn (no stars),
 *      Kids today; a tick is the trash's own write (duty/<iso>/<id>/<who>) and banks the stars;
 *   C  a missed turn: on Mom's red card and the kid's Kids today line the next day when "Tell Mom" is on, silent when it is off;
 *      the trash-only card reads as before;
 *   D  the screen: Mom only; a new duty is ONE set of household/duties/<id>; a name and two turns are required; a change of name or
 *      stars is ONE update with no new order; a change of order starts TOMORROW (today's person keeps today) — but a duty made
 *      today and not yet ticked is corrected today; ⏹ Stop asks first, then writes one field; ↩ Start again; nothing in ?dryrun=1;
 *   E  the trash and the table are untouched by any of it; another family gets nothing; house.js has the one marked chip; plain
 *      text, no shuffle emoji.
 *   run: node test_duty_own.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 700) + ")" : "")); } };
const DJS = fs.readFileSync(path.join(__dirname, "duty.js"), "utf8"), HJS = fs.readFileSync(path.join(__dirname, "house.js"), "utf8");
const isoOf = n => new Date(n * 864e5).toISOString().slice(0, 10), num = s => Math.round(Date.parse(s + "T00:00:00Z") / 864e5);
const add = (s, n) => isoOf(num(s) + n), J = JSON.stringify;

function mk(o) { o = o || {};
  const w = { writes: [], today: o.today || "2026-12-17", ls: {}, draws: 0, toasts: [], bank: [], mom: o.mom === undefined ? true : o.mom, dry: !!o.dry };
  const ctx = { console, Date, Math, JSON, Object, String, Number, Array,
    ROSTER: o.roster || ["lincoln", "ellis", "lucy", "julian"], HA_IS_HOWE: o.howe === undefined ? true : o.howe,
    householdData: { duties: JSON.parse(J(o.duties || {})) }, householdOnValue: v => { w.heardHH = (w.heardHH || 0) + 1; },
    momHere: () => w.mom, mwToast: m => { w.toasts.push(m); },
    _todayStr: () => w.today, nowTs: () => "3:05 PM", _dryRun: () => w.dry, esc: s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"),
    renderAllSoon: () => {}, renderAll: () => { w.draws++; }, bankDirect: (k, p, n) => { w.bank.push([k, p, n]); return "bd" + w.bank.length; }, bankDirectRemove: () => {},
    HA_LS: { getItem: k => (k in w.ls ? w.ls[k] : null), setItem: (k, v) => { w.ls[k] = String(v); } },
    db: { ref: p => ({ set: v => { w.writes.push(["set", p, JSON.parse(J(v))]); }, remove: () => { w.writes.push(["remove", p]); }, update: v => { w.writes.push(["update", p, JSON.parse(J(v))]); },
      orderByKey: () => ({ startAt: cut => ({ on: (ev, cb) => { w.listen = { path: p, cut, cb }; } }) }) }) } };
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(DJS + "\nthis.get=function(e){ return eval(e); };", ctx);
  w.c = ctx; w.run = e => ctx.get(e);
  w.hear = data => { w.run("dutyAttach()"); w.listen.cb({ val: () => data }); };
  w.own = iso => w.run("dutyDay('" + iso + "')").filter(d => d.own);
  return w; }
const DOG = { label: "Feed the dog", emoji: "🐶", pts: 12, sub: "Morning and night", buddy: "julian", bpts: 4, alert: true, from: "2026-12-14",
  v: { "2026-12-14": { people: ["lincoln", "ellis", "lincoln", "mom"], step: 1 } } };

console.log("\n── A · the turns come from the date ──");
{ const w = mk({ duties: { own_dog: DOG } });
  const seq = (ww, n, from) => { const o = []; for (let i = 0; i < n; i++) o.push((ww.own(add(from || "2026-12-14", i))[0] || {}).who || "-"); return o; };
  ok("the order she set, round and round (a person twice, Mom in it)", J(seq(w, 9)) === J(["lincoln", "ellis", "lincoln", "mom", "lincoln", "ellis", "lincoln", "mom", "lincoln"]), seq(w, 9));
  ok("nothing before its first day", w.own("2026-12-13").length === 0);
  const a = mk({ duties: { own_dog: DOG } }), b = mk({ duties: { own_dog: DOG } }), all = {};
  for (let i = 0; i < 40; i++) { const d = add("2026-12-14", i); all[d] = { own_dog: { [a.own(d)[0].who]: { ts: "x", pts: 12 } } }; }
  a.hear(all); b.hear({});
  ok("40 days all ticked and 40 days all missed: the same person each day (a tick never moves a turn)", J(seq(a, 40)) === J(seq(b, 40)));
  const wk = mk({ duties: { d: Object.assign({}, DOG, { v: { "2026-12-14": { people: ["lucy", "ellis"], step: 7 } } }) } });
  ok("every week: seven days each", J(seq(wk, 15)) === J(Array(7).fill("lucy").concat(Array(7).fill("ellis"), ["lucy"])), seq(wk, 15));
  const two = mk({ duties: { d: Object.assign({}, DOG, { v: { "2026-12-14": { people: ["lucy", "ellis"], step: 2 } } }) } });
  ok("every 2 days", J(seq(two, 6)) === J(["lucy", "lucy", "ellis", "ellis", "lucy", "lucy"]));
  const ch = mk({ duties: { d: Object.assign({}, DOG, { v: { "2026-12-14": { people: ["lucy", "ellis"], step: 1 }, "2026-12-18": { people: ["dad", "julian", "lucy"], step: 1 } } }) } });
  ok("a new order takes over on its own date, starting with its first person; the days before keep the old order", J(seq(ch, 7)) === J(["lucy", "ellis", "lucy", "ellis", "dad", "julian", "lucy"]), seq(ch, 7));
  const off = mk({ duties: { d: Object.assign({}, DOG, { off: "2026-12-16" }) } });
  ok("stopped: nothing from the stop day on, the days before still read", J(seq(off, 4)) === J(["lincoln", "ellis", "-", "-"]));
  const gone = mk({ duties: { d: Object.assign({}, DOG, { v: { "2026-12-14": { people: ["lincoln", "nobody", "ellis"], step: 1 } } }) } });
  ok("a name that is not in the family is passed over", J(seq(gone, 3)) === J(["lincoln", "ellis", "lincoln"])); }

console.log("\n── B · it shows where the trash shows, and ticks as the trash ticks ──");
{ const w = mk({ today: "2026-12-15", duties: { own_dog: DOG } }); w.hear({});   // 12-15 = Ellis
  const kid = w.run("dutyKidHTML('ellis')"), bud = w.run("dutyKidHTML('julian')"), other = w.run("dutyKidHTML('lucy')");
  ok("Ellis's 🧹 Ongoing list: the duty, its stars, its line, the buddy", /🐶 Feed the dog/.test(kid) && /\+12 ⭐/.test(kid) && /Morning and night/.test(kid) && /🤝 with Julian/.test(kid), kid.slice(0, 400));
  ok("Julian's list: he helps Ellis, with the buddy stars", /Help Ellis: Feed the dog/.test(bud) && /\+4 ⭐/.test(bud));
  ok("Lucy, not in the order, has no row of it", !/Feed the dog/.test(other));
  ok("Kids today: the duty on Ellis's line, the buddy on Julian's, none on Lucy's", /🐶 <b>Feed the dog<\/b>/.test(w.run("dutyKtHTML('ellis','2026-12-15')")) && /<b>Feed the dog<\/b> 🤝 helps Ellis/.test(w.run("dutyKtHTML('julian','2026-12-15')")) && !/Feed the dog/.test(w.run("dutyKtHTML('lucy','2026-12-15')")));
  ok("Mom's turn (12-17) on her 🏡 My day ▸ Ongoing, with no stars on the row", /🐶 Feed the dog/.test(w.run("dutyParentHTML('mom','2026-12-17')")) && !/⭐/.test(w.run("dutyParentHTML('mom','2026-12-17')")) && !/Feed the dog/.test(w.run("dutyParentHTML('dad','2026-12-17')")));
  w.writes.length = 0; const t = w.run("dutyToggle('ellis','2026-12-15','own_dog')");
  ok("✓ = one set at duty/<iso>/<id>/<who>, and the stars banked", t === true && w.writes.length === 1 && w.writes[0][0] === "set" && w.writes[0][1] === "duty/2026-12-15/own_dog/ellis" && w.writes[0][2].pts === 12 && J(w.bank) === J([["ellis", 12, "🐶 Feed the dog"]]), [w.writes, w.bank]);
  ok("Kids today now shows the ✓", /Feed the dog<\/b> \+ Julian <span[^>]*>✓/.test(w.run("dutyKtHTML('ellis','2026-12-15')")));
  ok("only the day's own person can tick it, and only today", w.run("dutyToggle('lincoln','2026-12-15','own_dog')") === false && w.run("dutyToggle('lincoln','2026-12-16','own_dog')") === false);
  w.writes.length = 0; w.run("dutyToggle('ellis','2026-12-15','own_dog')");
  ok("un-✓ removes that one record", J(w.writes) === J([["remove", "duty/2026-12-15/own_dog/ellis"]]));
  const dry = mk({ today: "2026-12-15", dry: true, duties: { own_dog: DOG } }); dry.run("dutyToggle('ellis','2026-12-15','own_dog')");
  ok("?dryrun=1: a tick writes nothing and banks nothing", dry.writes.length === 0 && dry.bank.length === 0); }

console.log("\n── C · a missed turn ──");
{ const day = { trash_down: { ellis: { ts: "x" } }, trash_up: { lincoln: { ts: "x" } } };   // 12-16: both trash turns ticked, the dog (Lincoln) not
  const w = mk({ today: "2026-12-17", duties: { own_dog: DOG } }); w.hear({ "2026-12-16": day });
  const h = w.run("dutyParentHTML('mom','2026-12-17')");
  ok("Mom's red card names the duty and the person; the ticked trash is not on it", /duty-miss/.test(h) && /Not checked off yesterday \(Wednesday\)/.test(h) && /🐶 Feed the dog: <b>Lincoln<\/b>/.test(h) && !/Downstairs/.test(h), h.slice(0, 600));
  ok("Kids today: Lincoln's line says so, Ellis's does not", /🐶 Feed the dog missed yesterday/.test(w.run("dutyKtHTML('lincoln','2026-12-17')")) && !/missed yesterday/.test(w.run("dutyKtHTML('ellis','2026-12-17')")));
  const both = mk({ today: "2026-12-17", duties: { own_dog: DOG } }); both.hear({});
  const hb = both.run("dutyParentHTML('mom','2026-12-17')");
  ok("trash and a duty both missed: one card, each by its full name", /🗑️ Downstairs trash: <b>Ellis<\/b>/.test(hb) && /🗑️ Upstairs trash: <b>Lincoln<\/b>/.test(hb) && /🐶 Feed the dog: <b>Lincoln<\/b>/.test(hb), hb.slice(0, 700));
  const q = mk({ today: "2026-12-17", duties: { own_dog: Object.assign({}, DOG, { alert: false }) } }); q.hear({ "2026-12-16": day });
  ok("“Say nothing”: no card, no Kids today note", !/duty-miss/.test(q.run("dutyParentHTML('mom','2026-12-17')")) && !/missed yesterday/.test(q.run("dutyKtHTML('lincoln','2026-12-17')")));
  const tr = mk({ today: "2026-12-17", duties: { own_dog: DOG } }); tr.hear({ "2026-12-16": { own_dog: { lincoln: { ts: "x" } } } });
  const ht = tr.run("dutyParentHTML('mom','2026-12-17')");
  ok("only the trash missed: the card reads as it did (🗑️ Trash not checked off yesterday · Downstairs: Ellis)", /🗑️ Trash not checked off yesterday \(Wednesday\)/.test(ht) && /Downstairs: <b>Ellis<\/b>/.test(ht) && !/Feed the dog:/.test(ht));
  const first = mk({ today: "2026-12-14", duties: { own_dog: DOG } }); first.hear({ "2026-12-13": day });
  ok("the day before a duty began is not a missed turn", !/Feed the dog/.test(first.run("dutyMissHTML('mom','2026-12-14')"))); }

console.log("\n── D · the screen ──");
{ const kid = mk({ mom: false }); 
  ok("not Mom: the screen does not open, there is no door, a save does nothing", kid.run("dutyEdOpen('__new')") === false && kid.run("dutyEdHTML()") === "" && !/Rotating duties/.test(kid.run("dutyParentHTML('mom','2026-12-17')")) && kid.run("dutyEdSave()") === null && kid.writes.length === 0);
  const w = mk({ today: "2026-12-17" }); w.hear({});
  ok("Mom's 🏡 My day ▸ Ongoing has the door; Dad's page does not", /onclick="dutyEdOpen\(\)"[^>]*>🔁 Rotating duties/.test(w.run("dutyParentHTML('mom','2026-12-17')")) && !/Rotating duties/.test(w.run("dutyParentHTML('dad','2026-12-17')")));
  w.run("dutyEdOpen()"); const list = w.run("dutyEdHTML()");
  ok("the list: none yet, ＋ New rotating duty, and the built-in ones named", /None of your own yet/.test(list) && /dutyEdOpen\('__new'\)/.test(list) && /Downstairs trash/.test(list) && /Kitchen table/.test(list));
  w.run("dutyEdOpen('__new')"); const form = w.run("dutyEdHTML()");
  ok("the form: name, stars, every kid and Mom and Dad to add, the pace, a buddy, the missed-turn choice", ["duty-ed-label", "＋ Lincoln", "＋ Ellis", "＋ Lucy", "＋ Julian", "＋ Mom", "＋ Dad", "Every day", "Every 2 days", "Every week", "No buddy", "Tell Mom the next day", "Say nothing", "💾 Add it"].every(s => form.indexOf(s) >= 0));
  ok("no name: not saved, she is told", w.run("dutyEdSave()") === null && w.writes.length === 0 && /name/.test(w.toasts.join("|")));
  w.run("dutyEdField('label',{value:'  Feed   the dog '})"); w.run("dutyEdAddP('lincoln')");
  ok("one turn only: not saved", w.run("dutyEdSave()") === null && w.writes.length === 0 && /two turns/.test(w.toasts.join("|")));
  w.run("dutyEdAddP('mom')"); w.run("dutyEdAddP('ellis')"); w.run("dutyEdAddP('lincoln')"); w.run("dutyEdMoveP(1,1)"); w.run("dutyEdAddP('stranger')");
  w.run("dutyEdField('pts',{value:'15'})"); w.run("dutyEdSet('emoji','🐶')"); w.run("dutyEdSet('buddy','julian')");
  ok("the preview: today starts with the first person", /Today Lincoln/.test(w.run("dutyEdHTML()")) && /Fri Ellis/.test(w.run("dutyEdHTML()")), w.run("J=JSON.stringify(dutyEdNext())"));
  const id = w.run("dutyEdSave()"), W = w.writes;
  ok("💾 Add it = ONE set of household/duties/<its own id>", /^own_[a-z0-9]+$/.test(id) && W.length === 1 && W[0][0] === "set" && W[0][1] === "household/duties/" + id, W);
  ok("the record: name tidied, stars, buddy, tell-Mom on, from today, the order under today's date", W[0][2].label === "Feed the dog" && W[0][2].pts === 15 && W[0][2].emoji === "🐶" && W[0][2].buddy === "julian" && W[0][2].alert === true && W[0][2].from === "2026-12-17" && J(W[0][2].v) === J({ "2026-12-17": { people: ["lincoln", "ellis", "mom", "lincoln"], step: 1 } }), W[0][2]);
  ok("it is on today's list at once, and the page was redrawn", w.own("2026-12-17")[0].who === "lincoln" && w.draws > 0 && w.heardHH > 0);
  // made today, not ticked: the order can still be corrected today
  W.length = 0; w.run("dutyEdOpen('" + id + "')"); w.run("dutyEdOutP(3)"); w.run("dutyEdMoveP(0,1)"); w.run("dutyEdSave()");
  ok("made today and not ticked yet: a new order is corrected today (one update, v/<today>)", W.length === 1 && W[0][0] === "update" && W[0][1] === "household/duties/" + id && J(W[0][2]["v/2026-12-17"]) === J({ people: ["ellis", "lincoln", "mom"], step: 1 }) && w.own("2026-12-17")[0].who === "ellis", W);
  // the next day: a name change only, then an order change
  w.today = "2026-12-18"; W.length = 0; w.run("dutyEdOpen('" + id + "')"); w.run("dutyEdField('label',{value:'Feed Biscuit'})"); w.run("dutyEdField('pts',{value:'20'})"); w.run("dutyEdSave()");
  ok("a new name and stars: ONE update, no order in it", W.length === 1 && W[0][0] === "update" && W[0][2].label === "Feed Biscuit" && W[0][2].pts === 20 && !Object.keys(W[0][2]).some(k => /^v/.test(k)), W);
  W.length = 0; w.run("dutyEdOpen('" + id + "')"); w.run("dutyEdAddP('lucy')"); w.run("dutyEdMoveP(3,-1)"); w.run("dutyEdMoveP(2,-1)"); w.run("dutyEdMoveP(1,-1)"); w.run("dutyEdSet('step',7)");
  ok("the form says the new order starts tomorrow", /new order starts tomorrow/.test(w.run("dutyEdHTML()")));
  w.run("dutyEdSave()");
  ok("a new order on a later day is written for TOMORROW", W.length === 1 && J(W[0][2]["v/2026-12-19"]) === J({ people: ["lucy", "ellis", "lincoln", "mom"], step: 7 }) && !W[0][2]["v/2026-12-18"], W);
  ok("today's person keeps today; tomorrow the new order starts with its first person", w.own("2026-12-18")[0].who === "lincoln" && w.own("2026-12-19")[0].who === "lucy" && w.own("2026-12-25")[0].who === "lucy" && w.own("2026-12-26")[0].who === "ellis", [w.own("2026-12-18"), w.own("2026-12-19")]);
  // stop and start again
  W.length = 0; w.run("dutyEdOpen('" + id + "')");
  ok("⏹ Stop asks first: the first tap writes nothing", w.run("dutyEdStop('" + id + "')") === false && W.length === 0 && /Yes, stop it/.test(w.run("dutyEdHTML()")));
  ok("the second tap writes one field (off = today), and the duty leaves today's lists", w.run("dutyEdStop('" + id + "')") === true && J(W) === J([["set", "household/duties/" + id + "/off", "2026-12-18"]]) && w.own("2026-12-18").length === 0, W);
  const stopped = w.run("dutyEdHTML()");
  ok("the list keeps it under Stopped with ↩ Start again", /Stopped/.test(stopped) && new RegExp("dutyEdStart\\('" + id + "'\\)").test(stopped));
  w.today = "2026-12-21"; W.length = 0; w.hear({});
  ok("↩ Start again: one update (off cleared, from = today); on today's list; the days it was off are not missed turns", w.run("dutyEdStart('" + id + "')") === true && J(W) === J([["update", "household/duties/" + id, { off: null, from: "2026-12-21" }]]) && w.own("2026-12-21").length === 1 && !/Feed Biscuit/.test(w.run("dutyMissHTML('mom','2026-12-21')")), W);
  // a ticked day pins today
  const p = mk({ today: "2026-12-17", duties: { own_x: Object.assign({}, DOG, { from: "2026-12-17", v: { "2026-12-17": { people: ["lincoln", "ellis"], step: 1 } } }) } });
  p.hear({ "2026-12-17": { own_x: { lincoln: { ts: "x", pts: 12 } } } }); p.run("dutyEdOpen('own_x')"); p.run("dutyEdMoveP(0,1)"); p.run("dutyEdSave()");
  ok("made today but already ticked: the new order waits for tomorrow, the tick keeps its person", !!p.writes[0][2]["v/2026-12-18"] && p.own("2026-12-17")[0].who === "lincoln", p.writes);
  const dry = mk({ dry: true }); dry.run("dutyEdOpen('__new')"); dry.run("dutyEdField('label',{value:'Mail'})"); dry.run("dutyEdAddP('lucy')"); dry.run("dutyEdAddP('ellis')"); const did = dry.run("dutyEdSave()");
  ok("?dryrun=1: the screen works on the device and writes nothing", !!did && dry.writes.length === 0 && dry.own("2026-12-17").length === 1);
  dry.run("dutyEdOpen('" + did + "')"); dry.run("dutyEdStop('" + did + "')"); dry.run("dutyEdStop('" + did + "')");
  ok("?dryrun=1: ⏹ Stop writes nothing either", dry.writes.length === 0); }

console.log("\n── E · nothing else moved ──");
{ const a = mk({ duties: { own_dog: DOG } }), b = mk();
  const T = w => { const o = []; for (let i = 0; i < 30; i++) o.push(w.run("dutyDay('" + add("2026-12-10", i) + "')").filter(d => !d.own).map(d => d.id + ":" + d.who + ":" + d.pts + ":" + d.buddy)); return J(o); };
  ok("30 days of trash turns are the same with and without a duty of her own", T(a) === T(b));
  ok("with none of her own, a kid's list and Kids today read exactly as before", !/own_/.test(b.run("dutyKidHTML('lincoln')")) && b.run("dutyKtHTML('lincoln','2026-12-17')").indexOf("<span>🗑️ ") === 0);
  const o = mk({ howe: false, duties: { own_dog: DOG } });
  ok("another family: no rows, no screen, no door, no write", o.run("dutyKidHTML('lincoln')") === "" && o.run("dutyEdOpen('__new')") === false && o.run("dutyEdHTML()") === "" && o.run("dutyParentHTML('mom','2026-12-17')") === "" && o.writes.length === 0);
  ok("house.js: one marked chip on ＋ Add a chore ▸ How often, behind typeof", (HJS.match(/\/\*DUTYOWN\*\//g) || []).length === 1 && /typeof dutyEdOpen==="function"&&typeof dutyOn==="function"&&dutyOn\(\)\)\?_hcChip\(false,"🔁 Rotating duty","hcClose\(\);dutyEdOpen\('__new'\)"\)/.test(HJS));
  const blk = DJS.slice(DJS.indexOf("// DUTYOWN_START"), DJS.indexOf("// DUTYOWN_END"));
  ok("the block is marked, and every database write in it is one duty's own path", blk.length > 1000 && (blk.match(/db\.ref\(/g) || []).length >= 4 && (blk.match(/db\.ref\("household\/duties\/"\+id/g) || []).length === (blk.match(/db\.ref\(/g) || []).length);   // DUTYBASE (2026-12-16) added its own, to the same kind of path
  ok("every write waits for a real database and no dry run", (blk.match(/if\(dutyEdLive\(\)\) db\.ref\(/g) || []).length === (blk.match(/db\.ref\(/g) || []).length && /function dutyEdLive\(\)\{ return typeof db!=="undefined"&&db&&!\(typeof _dryRun==="function"&&_dryRun\(\)\); \}/.test(blk));
  ok("the box keeps its scroll place across a tap", /top=b\?\(b\.scrollTop\|\|0\):0; host\.innerHTML=dutyEdHTML\(\);[^\n]*n\.scrollTop=top/.test(blk));
  ok("no shuffle emoji; no confirm/alert pop-ups", DJS.indexOf("\u{1F500}") < 0 && !/\b(confirm|alert|prompt)\(/.test(blk)); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
