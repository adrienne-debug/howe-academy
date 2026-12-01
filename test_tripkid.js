/*
 * Node tests for the Trip planner, slice 5 — Kids' Corner ▸ 🧳 Our trip (tripkid.js + the TRIPKID block in index.html).
 * Her ask 2026-11-30 ("its own checklist for the kids"); DESIGN_trip_planner_2026-11-30.md §3.1, §3.4, §3.5, §3.14, §4.
 *   · the kid's page reads trips/list ONCE, then only trips/pack/<tid>/<me> and trips/jobs/<tid> — never the Family list, another
 *     person's list, trips/money, trips/spend, trips/card or tripSecret
 *   · a kid writes only their own rows' st / back, a row of their own (middle/upper), and done on THEIR jobs — never "ok"
 *   · the ladder: have|buy → bed ("It's on my bed") → [grown-up: ok] → in ("It's in my bag"), and undo
 *   · little band: big rows, the Next card, 🔊 only when mastSpeak exists · ⏰ The morning we leave · 🏠 Pack to go home
 *   · ⭐ TRIPSTARS: a kid's tick pays through tripjobs.js's one rule (tripJobPay / tripJobBank) — bid only with its own done
 *   · ?dryrun=1 writes nothing and pays nothing
 *   · slots (slice 10): money → tripmoney.js, road → tripdrive.js, book → tripbook.js — each asked for once, handed the kid's
 *     ctx into its own spot; a missing file or an empty part leaves no trace; each slot's stop is called when the page stops
 *   · index.html: the tile only near a break, its countdown (across a year end), the loader, no start-up listener
 *   Made-up roster only (Ava / Ben / Cora).
 *
 *   run:  node test_tripkid.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
const SRC = fs.readFileSync(path.join(__dirname, "tripkid.js"), "utf8");
const JOBSRC = fs.readFileSync(path.join(__dirname, "tripjobs.js"), "utf8");   // the one pay rule lives there
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const tick = () => new Promise(r => setImmediate(r));

const VACS = () => ({ v1: { name: "Winter trip", start: "2027-01-16", end: "2027-01-25" }, v0: { name: "Fall break", start: "2026-10-01", end: "2026-10-05" } });
const LIST = () => ({
  t1: { name: "Theme park", emoji: "🎢", vac: "v1", kids: true, who: { ava: true, ben: true, cora: true, mom: true, dad: true } },
  t0: { name: "HIDDENTRIP", vac: "v1", who: { ava: true } },                    // not opened to the kids
  t9: { name: "OVERTRIP", vac: "v1", kids: true, closed: true, who: { ava: true } } });
const PACK = () => ({
  p01: { t: "Shirts", emoji: "👕", n: 6, bag: "case", st: "have" },
  p02: { t: "Swimsuit", emoji: "🩱", n: 1, bag: "case", st: "buy" },
  p03: { t: "Pajamas", emoji: "🛌", n: 2, bag: "case", st: "ok", note: "one more pair of socks" },
  p04: { t: "Toothbrush", emoji: "🪥", n: 1, bag: "night", st: "have", last: true },
  p05: { t: "Lovey", emoji: "🧸", n: 1, bag: "car", st: "in" } });
const JOBS = () => ({
  j1: { t: "Strip my bed", who: "ava", kind: "before", days: 2, stars: 2 },
  j2: { t: "Pick my books", who: "ava", kind: "before", days: 30 },
  j3: { t: "BENJOB", who: "ben", kind: "before", days: 2 },
  j4: { t: "MOMJOB", who: "mom", kind: "door", days: 0 },
  j5: { t: "Unpack my bag", who: "ava", kind: "home", days: 0 } });

function world(opt) {
  opt = opt || {};
  const o = { writes: [], on: [], off: [], once: [], fire: {}, data: opt.data || {}, toasts: [], dry: false, today: opt.today || "2027-01-04",
    timers: [], scripts: [], spoke: [], banked: 0, nodes: {}, calls: [], removed: [], unpaid: [], verify: {}, bank: {} };
  const node = id => (o.nodes[id] = o.nodes[id] || { id, innerHTML: "", className: "", style: {}, value: "", isConnected: true, focus() {}, setSelectionRange() {} });
  ["tpc-main", "tpc-root", "tpc-money", "tpc-road", "tpc-book"].forEach(node);
  const document = { getElementById: id => o.nodes[id] || null, createElement: t => ({ tag: t, style: {} }),
    head: { appendChild(e) { if (e.id) o.nodes[e.id] = e; if (e.tag === "script") o.scripts.push(e); } }, activeElement: null };
  const db = { ref(p) { const P = p === undefined ? "" : p; return {
    set(v) { o.writes.push({ op: "set", path: P, val: v }); }, remove() { o.writes.push({ op: "remove", path: P }); },
    update(v) { o.writes.push({ op: "update", path: P, val: JSON.parse(JSON.stringify(v)) }); },
    on(ev, fn) { o.on.push(P); o.fire[P] = v => fn({ val: () => v }); }, off() { o.off.push(P); delete o.fire[P]; },
    once() { o.once.push(P); return Promise.resolve({ val: () => (o.data[P] === undefined ? null : JSON.parse(JSON.stringify(o.data[P]))) }); } }; } };
  const ctx = { console: { log: console.log, warn() {} }, Date, Math, JSON, Promise, document, location: { hostname: "x.github.io" },
    setTimeout: f => { o.timers.push(f); return 0; }, _todayStr: () => o.today, _dryRun: () => o.dry, gwShowToast: m => o.toasts.push(m),
    tab: "kids" };
  // the app's bank, faked as index.html behaves on a KID's device (cuUnpay: no grown-up here → false, so bankDirectRemove takes it back)
  ctx.bank = o.bank;
  ctx.bankDirect = (k, p, n, h) => { o.banked++; const id = "bd" + o.banked; o.calls.push({ k, p, n, h: !!h });
    (o.bank[k] = o.bank[k] || { adjustments: {} }).adjustments[id] = Object.assign({ amount: p }, h && p > 0 ? { held: true } : {}); return id; };
  ctx.bankDirectRemove = (k, id) => { o.removed.push(k + ":" + id); if (o.bank[k]) delete o.bank[k].adjustments[id]; };
  ctx.cuUnpay = (k, bid) => { o.unpaid.push(k + ":" + bid); return false; };
  ctx.choreVerifyOn = k => !!o.verify[k];
  if (opt.speak !== false) ctx.mastSpeak = t => o.spoke.push(t);
  if (opt.noDb !== true) ctx.db = db;
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',grade:'4'},{id:'ben',name:'Ben',grade:'1'},{id:'cora',name:'Cora',grade:'K'}]; var calendarData={vacations:" + JSON.stringify(opt.vacs || VACS()) + "};", ctx);
  vm.runInContext(SRC, ctx);
  o.loadRule = () => vm.runInContext(JOBSRC, ctx);
  if (opt.rule !== false) o.loadRule();   // tripjobs.js already here (it is fetched the first time a kid's jobs show)
  o.W = ctx; o.T = ctx._tpcTest;
  o.html = () => o.nodes["tpc-main"].innerHTML;
  o.flush = () => { const f = o.timers.splice(0); f.forEach(fn => { try { fn(); } catch (e) {} }); };
  o.open = async (k, vac) => { const h = ctx.tripKidPageHTML(k, vac === undefined ? { id: "v1" } : vac); await tick(); await tick(); o.page = h; return h; };
  o.load = (pack, jobs) => { const s = o.T.state(); o.fire["trips/pack/t1/" + s.ctx.me](pack === undefined ? PACK() : pack); o.fire["trips/jobs/t1"](jobs === undefined ? JOBS() : jobs); };
  o.last = () => o.writes[o.writes.length - 1];
  return o;
}
const W1 = () => ({ "trips/list": LIST() });

(async function main() {

console.log("\n# tripkid.js itself: what it can never reach");
{
  const code = SRC.replace(/^\s*\/\/.*$/gm, "").replace(/\s\/\/ .*$/gm, "");
  ok("no family names, no 🔀, no confirm()/alert()", !/lincoln|ellis|\blucy\b|julian|howe|dewalt|disney/i.test(SRC) && SRC.indexOf("\u{1F500}") < 0 && !/\b(confirm|alert|prompt)\(/.test(code));
  ok("never names the Family list, money, spending, the trip card or the secret node in code", !/["'`\/]family["'`\/]/.test(code) && !/trips\/(money|spend|card|env|wants|car|drive|here|dates|book|wrap)/.test(code) && !/tripSecret/.test(code));
  const refs = code.match(/db\.ref\([^)]*\)/g) || [];
  ok("its database calls: trips/list, this kid's own pack, the trip's jobs (open + tile count), and ONE update door",
    refs.length === 7 && refs.every(r => /^db\.ref\(\)$|^db\.ref\("trips\/list"\)$|^db\.ref\("trips\/pack\/"\+(c\.tid|tid)\+"\/"\+(c\.me|k)\)$|^db\.ref\("trips\/jobs\/"\+(c\.tid|tid)\)$/.test(r)), refs);
  ok("the update door is guarded: if(live())db.ref().update(up) — never set/remove", /if\(live\(\)\)db\.ref\(\)\.update\(up\)/.test(code) && !/\.set\(|\.remove\(/.test(code));
  ok("it never reaches the bank itself: no bankDirect / cuUnpay / bankDirectRemove — only tripjobs.js's tripJobBank", !/bankDirect|cuUnpay/.test(code) && /window\.tripJobBank\(d\)/.test(code));
  ok("nothing runs at load: loading the file opens no listener and reads nothing", (() => { const o = world(); return o.on.length === 0 && o.once.length === 0 && o.writes.length === 0; })());
}

console.log("\n# opening from Kids' Corner: one read of the trip list, then this kid's own two nodes");
{
  const o = world({ data: W1() });
  const h = await o.open("ava");
  ok("it read trips/list once and nothing else once", o.once.join() === "trips/list", o.once);
  ok("then listens to trips/pack/t1/ava and trips/jobs/t1 — nothing else", o.on.join() === "trips/pack/t1/ava,trips/jobs/t1", o.on);
  ok("the trip it found is the one opened to the kids (not hidden, not over)", o.T.state().ctx.tid === "t1" && o.T.state().ctx.role === "kid" && o.T.state().ctx.me === "ava");
  ok("ctx is the §4 shape: days from the break, people from who, the kid's band", JSON.stringify(o.T.state().ctx.days) === JSON.stringify({ start: "2027-01-16", end: "2027-01-25", home: "2027-01-25", n: 10 }) &&
    o.T.state().ctx.people.map(p => p.id + ":" + (p.band || p.kind)).join() === "ava:middle,ben:early,cora:little,mom:mom,dad:dad");
  ok("the page holds the ← Back and one spot per slot: money, road, book", /tpcBack\(\)/.test(h) && /id="tpc-money"/.test(h) && /id="tpc-road"/.test(h) && /id="tpc-book"/.test(h));
  ok("before the list arrives it says Opening…", /Opening…/.test(o.html()));
  o.load();
  ok("header: the trip's name and the sleeps (Jan 4 → Jan 16 = 12 sleeps)", /Theme park/.test(o.html()) && />12 sleeps</.test(o.html()));
  ok("never another trip's name", !/HIDDENTRIP|OVERTRIP/.test(o.html()));
  o.W.tripKidPageHTML("ava", { id: "v1" });
  ok("drawing again (a Corner redraw) reads nothing more and adds no listener", o.once.length === 1 && o.on.length === 2);
  o.W.tpcBack();
  ok("← Back stops both listeners", o.off.slice().sort().join() === "trips/jobs/t1,trips/pack/t1/ava" && o.T.state().ctx === null);
  ok("nothing was written by looking", o.writes.length === 0);
}
{
  const o = world({ data: { "trips/list": { t0: LIST().t0, t9: LIST().t9, t2: { name: "Other", vac: "v1", kids: true, who: { ben: true } } } } });
  await o.open("ava");
  ok("no trip for this kid → a kind message, and no listener at all", /No trip for you to see yet/.test(o.html()) && o.on.length === 0);
  ok("pickTrip: same break + kids:true + this kid + not over", o.T.pickTrip(LIST(), "v1", "ava") === "t1" && o.T.pickTrip(LIST(), "v0", "ava") === null && o.T.pickTrip(LIST(), "v1", "zed") === null);
}
{
  const o = world({ data: W1() });
  await o.open("ava"); o.load();
  o.W.tab = "today"; o.fire["trips/pack/t1/ava"](PACK());
  ok("the kid left Kids' Corner → the next event stops the listeners", o.off.length === 2 && o.T.state().ctx === null);
}

console.log("\n# 🎒 My packing: the ladder");
{
  const o = world({ data: W1() });
  await o.open("ava"); o.load();
  const H = o.html();
  ok("rows show picture, the count big, and the words: '6 shirts'", /👕/.test(H) && /<span class="tpc-n">6<\/span> shirts/.test(H));
  ok("a one-off row shows just its words", />Swimsuit</.test(H) || /Swimsuit<small>/.test(H));
  ok("progress: 1 of 5 in my bag", /1 of 5 in my bag/.test(H));
  ok("have/buy rows: \"It's on my bed\"; a buy row says it isn't bought yet", (H.match(/It’s on my bed/g) || []).length === 3 && /🛒 Not bought yet/.test(H));
  ok("an ok row (Mom checked): \"It's in my bag\", with Mom's note", /Checked! It’s in my bag/.test(H) && /one more pair of socks/.test(H));
  ok("⏰ rows sit in their own group: The morning we leave", /⏰ The morning we leave/.test(H) && H.indexOf("⏰ The morning we leave") < H.indexOf("Toothbrush"));
  o.W.tpcTap("p01");
  ok("tap a have row → ONE update: st = bed, at the kid's own row", o.writes.length === 1 && JSON.stringify(o.last().val) === '{"trips/pack/t1/ava/p01/st":"bed"}' && o.last().path === "");
  ok("it now says Waiting for a grown-up to check, with ↩ Undo", /Waiting for a grown-up to check/.test(o.html()) && /tpcUndo\('p01'\)/.test(o.html()));
  o.W.tpcTap("p01");
  ok("tapping a bed row does nothing (only a grown-up checks it)", o.writes.length === 1);
  o.W.tpcUndo("p01");
  ok("↩ Undo on the bed → back to have", JSON.stringify(o.last().val) === '{"trips/pack/t1/ava/p01/st":"have"}');
  o.W.tpcTap("p02"); o.W.tpcUndo("p02");
  ok("a buy row put on the bed by mistake → Undo puts it back to buy (not lost from the shopping list)", JSON.stringify(o.writes[o.writes.length - 2].val) === '{"trips/pack/t1/ava/p02/st":"bed"}' && JSON.stringify(o.last().val) === '{"trips/pack/t1/ava/p02/st":"buy"}');
  o.W.tpcTap("p03");
  ok("tap an ok row → st = in", JSON.stringify(o.last().val) === '{"trips/pack/t1/ava/p03/st":"in"}' && /2 of 5 in my bag/.test(o.html()));
  o.W.tpcUndo("p03");
  ok("↩ Undo on in → back to the bed (a kid never sets Checked; a grown-up checks it again)", JSON.stringify(o.last().val) === '{"trips/pack/t1/ava/p03/st":"bed"}');
  ok("no write anywhere ever said ok", o.writes.every(w => Object.values(w.val).indexOf("ok") < 0));
  // Mom checks on her own device → the listener brings it
  const p = PACK(); p.p01.st = "ok"; o.fire["trips/pack/t1/ava"](p);
  ok("Mom's Checked arrives live → the row asks for the bag", /tpcTap\('p01'\)">👍 Checked! It’s in my bag/.test(o.html()));
}

console.log("\n# the write door: only this kid's own things");
{
  const o = world({ data: W1() });
  await o.open("ava"); o.load();
  const T = o.T, up = (p, v) => { const u = {}; u[p] = v; return u; };
  ok("st:ok is refused from every step", ["p01", "p02", "p03", "p04", "p05"].every(id => !T.okUp(up("trips/pack/t1/ava/" + id + "/st", "ok"))));
  ok("in only from ok; bed only from have/buy/in", !T.okUp(up("trips/pack/t1/ava/p01/st", "in")) && T.okUp(up("trips/pack/t1/ava/p03/st", "in")) && T.okUp(up("trips/pack/t1/ava/p05/st", "bed")) && !T.okUp(up("trips/pack/t1/ava/p03/st", "bed")));
  ok("another kid's list, the Family list, Mom's list: refused", !T.okUp(up("trips/pack/t1/ben/p01/st", "bed")) && !T.okUp(up("trips/pack/t1/family/p01/st", "bed")) && !T.okUp(up("trips/pack/t1/mom/p01/st", "bed")));
  ok("another trip, money, spending, the card, the secret bags, the list: refused", ["trips/pack/t2/ava/p01/st", "trips/money/t1/cats/x", "trips/spend/t1/x", "trips/card/t1", "tripSecret/t1/bags/x", "trips/list/t1/name", "trips/jobs/t1/j1/stars", "trips/jobs/t1/j1/who"].every(p => !T.okUp(up(p, "bed"))));
  ok("other fields on a row: refused (t, n, emoji, note, own)", ["t", "n", "emoji", "note", "own", "gr"].every(f => !T.okUp(up("trips/pack/t1/ava/p01/" + f, "x"))));
  ok("a whole list or a row that isn't theirs to remove: refused", !T.okUp(up("trips/pack/t1/ava", null)) && !T.okUp(up("trips/pack/t1/ava/p01", null)));
  ok("a job's done: only this kid's job, only today or null", T.okUp(up("trips/jobs/t1/j1/done", "2027-01-04")) && T.okUp(up("trips/jobs/t1/j1/done", null)) && !T.okUp(up("trips/jobs/t1/j3/done", "2027-01-04")) && !T.okUp(up("trips/jobs/t1/j4/done", "2027-01-04")) && !T.okUp(up("trips/jobs/t1/j1/done", "2027-01-01")));
  ok("one bad path sinks the whole update", !T.okUp({ "trips/pack/t1/ava/p01/st": "bed", "trips/pack/t1/ben/p01/st": "bed" }));
  const n = o.writes.length; ok("put() refuses and writes nothing", T.put({ "trips/pack/t1/ben/p01/st": "bed" }) === false && o.writes.length === n);
}

console.log("\n# a row of my own (middle / upper only)");
{
  const o = world({ data: W1() });
  await o.open("ava"); o.load();
  ok("Ava (3rd–5th) sees ＋ Add my own thing", /tpcAddOpen\(\)/.test(o.html()));
  o.W.tpcAddOpen(); o.W.tpcAddSet("  My   book "); o.W.tpcAddSave();
  const w = o.last(), k = Object.keys(w.val)[0], v = w.val[k];
  ok("Add → ONE row under their own list: {t, emoji, n:1, bag, st:have, own:true}", o.writes.length === 1 && /^trips\/pack\/t1\/ava\/p[a-z0-9]+$/.test(k) && v.t === "My book" && v.st === "have" && v.own === true && v.n === 1 && v.bag === "case");
  ok("it shows as theirs, with a ✕", /✋ I added this/.test(o.html()) && /tpcDel\('/.test(o.html()));
  const id = k.split("/").pop();
  o.W.tpcDel(id); ok("✕ asks first (no confirm())", o.writes.length === 1 && /Yes, take it off/.test(o.html()));
  o.W.tpcDel(id); ok("second tap takes off their own row", JSON.stringify(o.last().val) === JSON.stringify({ [k]: null }));
  o.W.tpcAddOpen(); o.W.tpcAddSet("shirts"); o.W.tpcAddSave();
  ok("a row already on the list is not added twice", o.writes.length === 2 && o.toasts.some(t => /already/.test(t)));
  ok("they can't take off a row a grown-up made", !o.T.okUp({ "trips/pack/t1/ava/p01": null }));
}
{
  const o = world({ data: W1() });
  await o.open("ben"); o.load();
  ok("Ben (1st–2nd): no add button, and an own row is refused", !/tpcAddOpen/.test(o.html()) && !o.T.okUp({ "trips/pack/t1/ben/pzz": { t: "x", emoji: "✋", n: 1, bag: "case", st: "have", own: true } }));
}

console.log("\n# the little one: picture rows, one at a time, 🔊");
{
  const o = world({ data: W1() });
  await o.open("cora"); o.load();
  const H = o.html();
  ok("Kindergarten → the little page (bigger rows) with a Next card", /tpc-little/.test(o.T.wrap()) && /tpc-next/.test(H));
  ok("Next is the first thing to find (6 shirts), not a ⏰ row", /tpc-next[\s\S]*?6 shirts/.test(H) && !/tpc-next[^]*?Toothbrush[^]*?tpc-row/.test(H.slice(0, H.indexOf("tpc-row"))));
  ok("🔊 on each row (mastSpeak is here)", (H.match(/tpcSay\('/g) || []).length >= 5);
  o.W.tpcSay("p01");
  ok("🔊 reads the row aloud with the app's own voice", o.spoke.length === 1 && /^6 shirts\. Put it on your bed\.$/.test(o.spoke[0]), o.spoke);
  ok("no add button for the little one", !/tpcAddOpen/.test(H));
}
{
  const o = world({ data: W1(), speak: false });
  await o.open("cora"); o.load();
  ok("no mastSpeak on this device → no 🔊 button", !/tpcSay/.test(o.html()) && /tpc-next/.test(o.html()));
}
{
  const o = world({ data: W1() });
  await o.open("ava"); o.load();
  ok("an older kid gets no 🔊 and no Next card", !/tpcSay/.test(o.html()) && !/tpc-next/.test(o.html()));
}

console.log("\n# 🏠 Pack to go home (from the trip's last two days, as trippack.js)");
{
  const o = world({ data: W1(), today: "2027-01-23" });
  await o.open("ava"); o.load();
  ok("two days before the end: no going-home pass yet; during the trip the header says Day 8 of 10", !/Pack to go home/.test(o.html()) && />Day 8 of 10</.test(o.html()));
}
{
  const o = world({ data: W1(), today: "2027-01-24" });
  await o.open("ava"); o.load();
  ok("the last two days: Pack to go home shows first, buy rows left out, comfort things on top", /🏠 Pack to go home/.test(o.html()) && /0 of 4 back in my bag/.test(o.html()) && o.html().indexOf("Lovey") < o.html().indexOf("Shirts".toLowerCase()) && !/Swimsuit/.test(o.html()));
  o.W.tpcTap("p01");
  ok("tap → back:true on their own row", JSON.stringify(o.last().val) === '{"trips/pack/t1/ava/p01/back":true}' && /1 of 4 back in my bag/.test(o.html()));
  o.W.tpcTap("p01");
  ok("tap again → back:null", JSON.stringify(o.last().val) === '{"trips/pack/t1/ava/p01/back":null}');
  o.W.tpcView("go");
  ok("🎒 Packing switches back to the going list", /in my bag</.test(o.html()) && /It’s on my bed/.test(o.html()));
}

console.log("\n# 🧹 My jobs");
{
  const o = world({ data: W1(), today: "2027-01-14" });
  await o.open("ava"); o.load();
  const H = o.html();
  ok("only this kid's jobs (never Ben's or Mom's)", /Strip my bed/.test(H) && /Pick my books/.test(H) && !/BENJOB|MOMJOB/.test(H));
  ok("today's first, a missed one with its day, then coming up with its day in words", /Strip my bed[\s\S]*?Today/.test(H) && /Pick my books[\s\S]*?From Thu Dec 17/.test(H) && /Coming up[\s\S]*?Unpack my bag[\s\S]*?Mon Jan 25/.test(H) && H.indexOf("Pick my books") < H.indexOf("Coming up"));
  ok("⭐ shows when the job has one", /⭐ 2/.test(H));
  o.W.tpcJob("j2");
  ok("tap a job with no ⭐ → ONE update of that job's done = today, nothing paid", JSON.stringify(o.last().val) === '{"trips/jobs/t1/j2/done":"2027-01-14"}' && o.banked === 0);
  o.W.tpcJob("j2");
  ok("second tap un-ticks it", JSON.stringify(o.last().val) === '{"trips/jobs/t1/j2/done":null}' && o.banked === 0);
  const n = o.writes.length; o.W.tpcJob("j3");
  ok("Ben's job can't be ticked from Ava's page", o.writes.length === n);
  ok("the tile count: jobs due today or missed + rows waiting for the kid", o.T.countOf(PACK(), JOBS(), "ava", o.T.state().ctx.days) === 2 + 4, o.T.countOf(PACK(), JOBS(), "ava", o.T.state().ctx.days));
}

console.log("\n# ⭐ TRIPSTARS: the kid's tick pays its stars (tripjobs.js's one rule)");
{
  const o = world({ data: W1(), today: "2027-01-14" });
  await o.open("ava"); o.load();
  ok("before: the job row shows ⭐ 2", /⭐ 2</.test(o.html()) && !/⭐ 2 paid/.test(o.html()));
  o.W.tpcJob("j1");
  ok("tick → bankDirect(ava, 2, '🧳 Strip my bed', choreVerifyOn) once", o.calls.length === 1 && JSON.stringify(o.calls[0]) === JSON.stringify({ k: "ava", p: 2, n: "🧳 Strip my bed", h: false }));
  ok("…and ONE update holding done AND bid", JSON.stringify(o.last().val) === '{"trips/jobs/t1/j1/done":"2027-01-14","trips/jobs/t1/j1/bid":"bd1"}' && o.writes.length === 1);
  ok("the row says ⭐ 2 paid, the toast says so", /⭐ 2 paid/.test(o.html()) && o.toasts[o.toasts.length - 1] === "⭐ +2 — nice work!");
  o.W.tpcJob("j1");
  ok("a second (double) tap un-ticks: takes back exactly bd1 (cuUnpay says no on a kid's device → bankDirectRemove), bid = null with done = null",
    o.unpaid.join() === "ava:bd1" && o.removed.join() === "ava:bd1" && JSON.stringify(o.last().val) === '{"trips/jobs/t1/j1/done":null,"trips/jobs/t1/j1/bid":null}' && o.calls.length === 1);
  o.W.tpcJob("j1");
  ok("re-tick pays once more (the first was taken back): the kid holds 2, never 4", o.calls.length === 2 && Object.keys(o.bank.ava.adjustments).length === 1 && o.last().val["trips/jobs/t1/j1/bid"] === "bd2");
}
{
  // Mom ticked it in Before we go (paid there): the record comes back with done + bid
  const o = world({ data: W1(), today: "2027-01-14" });
  await o.open("ava"); const J = JOBS(); J.j1.done = "2027-01-14"; J.j1.bid = "bdMom"; o.load(undefined, J);
  ok("a job Mom ticked and paid shows ✓ Done and ⭐ 2 paid", /⭐ 2 paid/.test(o.html()) && /✓ Done/.test(o.html()));
  o.W.tpcJob("j1");
  ok("the kid's tap on it is an un-tick: Mom's entry taken back, never a new pay", o.calls.length === 0 && o.removed.join() === "ava:bdMom" && o.last().val["trips/jobs/t1/j1/bid"] === null);
  const J2 = JOBS(); J2.j1.bid = "bdOld"; o.fire["trips/jobs/t1"](J2);
  o.W.tpcJob("j1");
  ok("a job that already holds a bid is never paid again: done only", o.calls.length === 0 && JSON.stringify(o.last().val) === '{"trips/jobs/t1/j1/done":"2027-01-14"}');
}
{
  const o = world({ data: W1(), today: "2027-01-14" });
  await o.open("ava"); const J = JOBS(); J.j2.stars = 0; J.j5.stars = 1.5; J.j5.kind = "before"; J.j5.days = 1; o.load(undefined, J);
  o.W.tpcJob("j2"); o.W.tpcJob("j5");
  ok("0 or 1.5 stars → bankDirect never called, no bid written", o.banked === 0 && o.writes.every(w => Object.keys(w.val).every(p => !/bid/.test(p))));
}
{
  const o = world({ data: W1(), today: "2027-01-14" });
  o.verify.ava = true;
  await o.open("ava"); o.load();
  o.W.tpcJob("j1");
  ok("chore check on for this kid → paid as held (hold = true), the row says it waits for Mom's check", o.calls[0].h === true && /⭐ 2 saved until Mom checks it/.test(o.html()));
  o.W.tpcJob("j1");
  ok("un-tick of a held one → bankDirectRemove takes it away", o.removed.join() === "ava:bd1" && !o.bank.ava.adjustments.bd1);
}
{
  const o = world({ data: W1(), today: "2027-01-14" });
  await o.open("ava"); const J = JOBS(); J.j6 = { t: "PAIDJOB", who: "ava", kind: "before", days: 0, stars: 3, done: "2027-01-14", bid: "bdX" }; o.load(undefined, J);
  const up = o => o, P = "trips/jobs/t1/", d = "2027-01-14";
  ok("the kid's guard: bid with its own done on a fresh job of theirs → allowed", o.T.okUp(up({ [P + "j1/done"]: d, [P + "j1/bid"]: "bd9" })));
  ok("bid without its own done → refused", !o.T.okUp({ [P + "j1/bid"]: "bd9" }) && !o.T.okUp({ [P + "j1/bid"]: null }));
  ok("bid with ANOTHER job's done → refused", !o.T.okUp({ [P + "j2/done"]: d, [P + "j1/bid"]: "bd9" }));
  ok("bid on a job that is not theirs (Ben's, Mom's) → refused, even with its done", !o.T.okUp({ [P + "j3/done"]: d, [P + "j3/bid"]: "bd9" }) && !o.T.okUp({ [P + "j4/done"]: d, [P + "j4/bid"]: "bd9" }));
  ok("a second bid on a job that already holds one → refused", !o.T.okUp({ [P + "j6/done"]: d, [P + "j6/bid"]: "bd9" }));
  ok("un-tick: bid null with done null → allowed; a NEW bid with done null → refused", o.T.okUp({ [P + "j6/done"]: null, [P + "j6/bid"]: null }) && !o.T.okUp({ [P + "j1/done"]: null, [P + "j1/bid"]: "bd9" }));
  ok("bid must be a short string", !o.T.okUp({ [P + "j1/done"]: d, [P + "j1/bid"]: 5 }) && !o.T.okUp({ [P + "j1/done"]: d, [P + "j1/bid"]: "x".repeat(60) }));
  const n = o.writes.length; o.W.tpcJob("j3");
  ok("Ben's job can't be ticked or paid from Ava's page", o.writes.length === n && o.banked === 0);
}
{
  // tripjobs.js not loaded yet: it is fetched (code only), and a tap waits for it — then runs ONCE
  const o = world({ data: W1(), today: "2027-01-14", rule: false });
  await o.open("ava"); o.load();
  const js = o.scripts.filter(s => /^tripjobs\.js/.test(s.src));
  ok("the kid's jobs showing → tripjobs.js fetched once (cache-busted); no ⭐ chip until it is here", js.length === 1 && /^tripjobs\.js\?v=\d+$/.test(js[0].src) && !/⭐ 2/.test(o.html()));
  o.W.tpcJob("j1"); o.W.tpcJob("j1");
  ok("taps before it arrives write nothing and fetch nothing more", o.writes.length === 0 && o.scripts.filter(s => /^tripjobs\.js/.test(s.src)).length === 1);
  const on0 = o.on.length, once0 = o.once.length;
  o.loadRule(); js[0].onload();
  ok("loading it reads nothing and listens to nothing", o.on.length === on0 && o.once.length === once0);
  ok("…then the tap runs ONCE: one tick, one pay", o.writes.length === 1 && o.calls.length === 1 && o.last().val["trips/jobs/t1/j1/bid"] === "bd1" && /⭐ 2 paid/.test(o.html()));
}
{
  const o = world({ data: W1(), today: "2027-01-14", rule: false });
  await o.open("ava"); o.load();
  const js = o.scripts.filter(s => /^tripjobs\.js/.test(s.src));
  o.W.tpcJob("j1"); js[0].onerror();
  ok("no internet → nothing written, a kind toast", o.writes.length === 0 && /check the internet/.test(o.toasts[o.toasts.length - 1]));
  o.fire["trips/jobs/t1"](JOBS());
  ok("…and a redraw doesn't fetch it again for a minute", o.scripts.filter(s => /^tripjobs\.js/.test(s.src)).length === 1);
  o.W.tpcJob("j1");
  ok("a tap tries again at once", o.scripts.filter(s => /^tripjobs\.js/.test(s.src)).length === 2);
}

console.log("\n# 🧳 On the trip jobs: tripjobs.js's one due-day rule, due on their day, paying once");
{
  ok("due() is tripjobs.js's tripJobDue when it is here (no maths of its own)", /window\.tripJobDue\(j,D\(d\)\)/.test(SRC));
  const o = world({ data: W1(), today: "2027-01-18" });
  await o.open("ava"); const J = JOBS(); J.j7 = { t: "Dirty clothes to the laundry bag", who: "ava", kind: "trip", days: 2, stars: 3 }; J.j8 = { t: "LATERTRIP", who: "ava", kind: "trip", days: 4 }; o.load(undefined, J);
  ok("trip day 3 (Jan 18) → today's job; day 5 → coming up", o.T.due(J.j7) === "2027-01-18" && o.T.due(J.j8) === "2027-01-20" && /Dirty clothes to the laundry bag/.test(o.html()) && /Coming up[\s\S]*LATERTRIP/.test(o.html()));
  ok("never after the trip's last day: day 30 → Jan 25", o.T.due({ kind: "trip", days: 30 }) === "2027-01-25");
  ok("the Corner's count has it (due today)", o.T.countOf({}, { j7: J.j7 }, "ava", { start: "2027-01-16", end: "2027-01-25" }) === 1);
  o.W.tpcJob("j7");
  ok("tick → pays its ⭐ 3 once, bid with its own done", o.calls.length === 1 && o.calls[0].p === 3 && JSON.stringify(o.last().val) === '{"trips/jobs/t1/j7/done":"2027-01-18","trips/jobs/t1/j7/bid":"bd1"}');
  o.fire["trips/jobs/t1"](Object.assign({}, J, { j7: Object.assign({}, J.j7, { done: "2027-01-18", bid: "bd1" }) }));
  ok("the record comes back paid: no second pay on a redraw", o.calls.length === 1 && /⭐ 3 paid/.test(o.html()));
  const w = o.W.tripJobDue; o.W.tripJobDue = () => "2027-01-18";
  ok("a change to the one rule reaches this page", o.T.due({ kind: "before", days: 9 }) === "2027-01-18"); o.W.tripJobDue = w;
}
{
  const o = world({ data: W1(), today: "2027-01-18", rule: false });
  await o.open("ava"); o.load(undefined, { j7: { t: "Dirty clothes to the laundry bag", who: "ava", kind: "trip", days: 2 } });
  const js = o.scripts.filter(s => /^tripjobs\.js/.test(s.src));
  ok("tripjobs.js not here yet: a trip job waits for it (fetched once) and doesn't show a wrong day", js.length === 1 && !/Dirty clothes/.test(o.html()));
  o.loadRule(); js[0].onload();
  ok("…then it shows on its day", /Dirty clothes to the laundry bag/.test(o.html()));
}

console.log("\n# ?dryrun=1, no database, renderTripKid's own door, money spot");
{
  const o = world({ data: W1() });
  await o.open("ava"); o.load(); o.dry = true;
  o.W.tpcTap("p01"); o.W.tpcJob("j1"); o.W.tpcJob("j1"); o.W.tpcJob("j1");
  ok("dry run: the page answers the tap, but nothing is written and no ⭐ paid or taken", o.writes.length === 0 && o.banked === 0 && o.removed.length === 0 && o.unpaid.length === 0 && /Waiting for a grown-up/.test(o.html()));
}
{
  const o = world();
  const el = { innerHTML: "x", isConnected: true };
  o.W.renderTripKid(el, { tid: "t1", trip: {}, days: {}, people: [], role: "mom", me: "mom" });
  ok("renderTripKid with any role but kid → empty, nothing read", el.innerHTML === "" && o.on.length === 0 && o.once.length === 0);
  const c = { tid: "t1", trip: { name: "Theme park" }, days: { start: "2027-01-16", end: "2027-01-25", home: "2027-01-25", n: 10 }, people: [{ id: "ava", name: "Ava", kind: "kid", band: "middle" }], role: "kid", me: "ava", redraw() {} };
  o.W.renderTripKid(el, c);
  ok("renderTripKid(el, ctx) for a kid → listens to their own two nodes only, no list read", o.on.join() === "trips/pack/t1/ava,trips/jobs/t1" && o.once.length === 0 && /id="tpc-main"/.test(el.innerHTML));
  ok("with no slot files yet it asks for each once (cache-busted), in slot order, and draws no header of its own", o.scripts.map(x => x.src.replace(/\?v=\d+$/, "")).join() === "tripmoney.js,tripdrive.js,tripbook.js"
    && o.scripts.every(x => /\?v=\d+$/.test(x.src)) && !/My money|The road/.test(el.innerHTML), o.scripts.map(x => x.src));
  let got = null; o.W.renderTripMoney = (e, x) => { got = { e, x }; };
  o.scripts[0].onload();
  ok("once loaded, renderTripMoney gets the money spot and this ctx", got && got.e === o.nodes["tpc-money"] && got.x.role === "kid" && got.x.me === "ava");
  let road = null; o.W.renderTripDrive = (e, x) => { road = { e, x }; e.innerHTML = "ROAD"; };
  o.scripts[1].onload();
  ok("🚗 the road slot: tripdrive.js's renderTripDrive gets the road spot and the kid's ctx", road && road.e === o.nodes["tpc-road"] && road.x.role === "kid" && road.x.me === "ava" && road.x.tid === "t1");
  o.scripts[2].onerror();
  ok("📓 the book file isn't there → its spot stays empty, nothing else changes", o.nodes["tpc-book"].innerHTML === "" && o.nodes["tpc-road"].innerHTML === "ROAD");
  let book = 0; o.W.renderTripBook = (e) => { book++; e.innerHTML = ""; };
  o.scripts[2].onload();
  ok("a slot that draws nothing leaves no trace", book === 1 && o.nodes["tpc-book"].innerHTML === "");
  o.W.renderTripKid(el, c);
  ok("drawn again → no file asked for twice", o.scripts.length === 3);
  let stops = []; o.W.tpmStop = () => stops.push("money"); o.W.tripDriveKidLeave = () => stops.push("road"); o.W.tripBookLeave = () => stops.push("book");
  o.W.tripKidStop();
  ok("when the page stops, each slot's own stop is called: tpmStop, tripDriveKidLeave, tripBookLeave", stops.join() === "money,road,book");
  o.W.renderTripKid(el, c); const offs0 = o.off.length;
  el.isConnected = false; o.fire["trips/pack/t1/ava"](PACK());
  ok("the element left the page → the next event stops the listeners", o.off.length === offs0 + 2);
}
{
  const o = world({ data: W1(), noDb: true });
  await o.open("ava");
  ok("no database on this device → it says so kindly", /check the internet/.test(o.page) && o.on.length === 0);
}

console.log("\n# the 🧳 Our trip tile (tripKidTile): only when a trip is really there");
{
  const vac = { id: "v1" }, data = Object.assign(W1(), { "trips/pack/t1/ava": PACK(), "trips/jobs/t1": JOBS() });
  const o = world({ data, today: "2027-01-14" });
  o.W.KID_COLOR = { ava: "#2563eb" }; o.W.kcLittle = k => k === "cora"; let bumps = 0; o.W.renderAllSoon = () => bumps++;
  ok("first draw: nothing known yet → no tile, ONE read of trips/list", o.W.tripKidTile("ava", vac) === "" && o.once.join() === "trips/list");
  await tick(); await tick();
  ok("the list arrives → the Corner is asked to draw again", bumps === 1);
  const t1 = o.W.tripKidTile("ava", vac);
  ok("a trip for this break, open to the kids, with Ava → the tile: 🧳 Our trip · 2 sleeps, her colour, opens her page", /🧳 Our trip · 2 sleeps</.test(t1) && /#2563eb/.test(t1) && /tkOpen\('ava'\)/.test(t1));
  ok("…and it reads ONLY her own list + the trip's jobs for the count", o.once.join() === "trips/list,trips/pack/t1/ava,trips/jobs/t1", o.once);
  await tick(); await tick();
  ok("the count: jobs due today or missed + rows waiting for her → · 6 to do", /2 sleeps · 6 to do</.test(o.W.tripKidTile("ava", vac)), o.W.tripKidTile("ava", vac));
  ok("drawing again within the minute reads nothing more", o.once.length === 3);
  ok("bigger for the little one", /font-size:15px/.test(o.W.tripKidTile("cora", vac)) && /font-size:13px/.test(t1));
  ok("a kid not going → no tile", o.W.tripKidTile("ben", { id: "v0" }) === "");
  o.T.age(); o.W.tripKidTile("ava", vac);
  ok("a minute later it reads the list again (once)", o.once.filter(p => p === "trips/list").length === 2);
  ok("each kid's tile read only that kid's own list — never the Family list, money or the card; no listener", o.once.every(p => /^trips\/list$|^trips\/pack\/t1\/(ava|cora)$|^trips\/jobs\/t1$/.test(p)) && o.once.indexOf("trips/pack/t1/cora") > 0 && o.on.length === 0, o.once);
  await o.open("ava"); o.load();
  o.W.tpcTap("p01");
  ok("while her page is open the count is live (one fewer after a tap)", /· 5 to do</.test(o.W.tripKidTile("ava", vac)));
}
{   // two near breaks (hub review 2026-11-30): the tile is for the SOONEST break that has a trip open to this kid
  const V = { xm: { start: "2026-12-19", end: "2027-01-03" }, v1: VACS().v1 };
  const near = [{ id: "v1", s: 30, e: 39 }, { id: "xm", s: 2, e: 17 }];   // as tkVac hands them over: any order
  const o = world({ vacs: V, today: "2026-12-17", data: { "trips/list": LIST() } });
  o.W.tripKidTile("ava", near); await tick(); await tick();
  ok("two near breaks, only the LATER has a trip → the tile is that trip's: 30 sleeps", /🧳 Our trip · 30 sleeps/.test(o.W.tripKidTile("ava", near)), o.W.tripKidTile("ava", near));
  await o.open("ava", near);
  ok("…and the page opens that trip, not 'no trip'", o.T.state().ctx && o.T.state().ctx.tid === "t1" && o.T.state().ctx.days.start === "2027-01-16");
  const L2 = Object.assign(LIST(), { tx: { name: "Snow cabin", vac: "xm", kids: true, who: { ava: true } } });
  const o2 = world({ vacs: V, today: "2026-12-17", data: { "trips/list": L2 } });
  o2.W.tripKidTile("ava", near); await tick(); await tick();
  ok("two near breaks, both with a trip → the soonest wins: 2 sleeps", /🧳 Our trip · 2 sleeps/.test(o2.W.tripKidTile("ava", near)), o2.W.tripKidTile("ava", near));
  await o2.open("ava", near);
  ok("…and the page opens the soonest trip", o2.T.state().ctx.tid === "tx" && /Snow cabin/.test(o2.html() + o2.T.body()));
  const over = [{ id: "v1", s: 30, e: 39 }, { id: "xm", s: -20, e: -5 }];
  const o3 = world({ vacs: V, today: "2026-12-17", data: { "trips/list": L2 } });
  o3.W.tripKidTile("ava", over); await tick(); await tick();
  ok("a trip just over and one coming → the coming one", /· 30 sleeps/.test(o3.W.tripKidTile("ava", over)));
}
{
  const o = world({ data: { "trips/list": { t0: LIST().t0, t9: LIST().t9 } } });
  o.W.tripKidTile("ava", { id: "v1" }); await tick(); await tick();
  ok("a break with no trip open to the kids (a plain holiday) → no tile at all", o.W.tripKidTile("ava", { id: "v1" }) === "");
}
{
  const o = world({ noDb: true });
  ok("no database → no tile", o.W.tripKidTile("ava", { id: "v1" }) === "" && o.once.length === 0);
}

console.log("\n# index.html: the TRIPKID block");
{
  const a = HTML.indexOf("// TRIPKID_START"), b = HTML.indexOf("// TRIPKID_END"), BLOCK = HTML.slice(a, b);
  const bytes = Buffer.byteLength(HTML.slice(a, HTML.indexOf("\n", b) + 1), "utf8");
  ok("one TRIPKID block, right after SEASONKID", a > 0 && b > a && HTML.indexOf("// TRIPKID_START", a + 1) < 0 && HTML.slice(HTML.lastIndexOf("\n", a - 2) + 1, a - 1) === "// SEASONKID_END");
  ok("the block is under 1.8 KB", bytes < 1800, bytes);
  ok("its comment carries her words and the date", /her ask 2026-11-30: "its own checklist for the kids"/.test(BLOCK));
  ok("tripkid.js is named only inside the block (never loaded at start)", HTML.split("tripkid.js").length - 1 === BLOCK.split("tripkid.js").length - 1 && !/<script[^>]*tripkid/.test(HTML));
  ok("the block reads nothing, listens to nothing, writes nothing", !/db\.|\.on\(|\.once\(|\.set\(|\.update\(/.test(BLOCK));
  ok("no start-up listener anywhere names trips/", !/db\.ref\(["'`]trips/.test(HTML));
  const kc = HTML.slice(HTML.indexOf("function renderKidsCorner(el){"), HTML.indexOf("\nfunction kcAddOpen"));
  ok("Kids' Corner: the page in place of the buttons; the tile after ✨ Our plans", /else if\(typeof tkOn==="function"&&tkOn\(k\)\) h\+=tripKidPageHTML\(k\);/.test(kc) && /if\(typeof tkTileHTML==="function"\) h\+=tkTileHTML\(k\);/.test(kc) && kc.indexOf("skTileHTML(k)") < kc.indexOf("tkTileHTML(k)") && kc.indexOf("tkTileHTML(k)") < kc.indexOf("kcModeBodyHTML(k)"));

  const made = []; let draws = 0, stops = 0, today = "2026-11-30", cal = { vacations: {} }, area = true; const win = {}, timers = [], tiles = [];
  const env = { calendarData: cal, _todayStr: () => today, areaOn: () => area, ROSTER: ["ava", "ben", "cora"],
    kcPlay: null, kcPlayClose() {}, renderAll() { draws++; }, scrollTo() {}, location: { hostname: "x.github.io" }, setTimeout: f => timers.push(f),
    document: { createElement: t => { const s = { tag: t }; made.push(s); return s; }, head: { appendChild() {} } }, window: win, tripKidStop: () => { stops++; },
    tripKidTile: (k, b) => win.tripKidTile(k, b), tripKidPageHTML: k => win.tripKidPageHTML(k) };
  const names = ["tkVac", "tkOn", "tkTileHTML", "tkOpen", "tkClose"];
  const F = new Function(...Object.keys(env), "tab", BLOCK.replace(/^\/\/ TRIPKID_START[^\n]*\n/, "") + "\nreturn {" + names.join(",") + ",kid:()=>tkKid,setTab:v=>{tab=v;}};")(...Object.values(env), "kids");
  const at = (t, vacs) => { today = t; cal.vacations = vacs; };
  const one = () => { const L = F.tkVac(); return L.length === 1 ? L[0] : null; };
  const near = () => { const b = one(); return b && (b.s > 0 ? b.s + " sleeps" : b.e >= 0 ? "Day " + (1 - b.s) + " of " + (b.e - b.s + 1) : "Home again"); };
  at("2026-11-30", {});
  ok("no break near → no tile, and tripkid.js is never fetched", F.tkTileHTML("ava") === "" && F.tkVac().length === 0 && made.length === 0);
  at("2027-01-04", VACS());
  ok("a break 12 days off is found from memory (the fall break, long over, is not)", one().id === "v1" && one().s === 12);
  at("2026-12-28", VACS()); ok("across the year end: Dec 28 → Jan 16 = 19", one().s === 19 && one().e === 28);
  at("2026-11-17", VACS()); ok("60 days off → near", one().s === 60);
  at("2026-11-16", VACS()); ok("61 days off → not near", F.tkVac().length === 0);
  at("2027-01-18", VACS()); ok("on the trip: the 3rd of 10 days", near() === "Day 3 of 10");
  at("2027-02-01", VACS()); ok("7 days after → still near (Home again)", near() === "Home again");
  at("2027-02-02", VACS()); ok("8 days after → not near", F.tkVac().length === 0);
  at("2027-02-01", Object.assign(VACS(), { v2: { start: "2027-02-10", end: "2027-02-12" } }));
  ok("a break just over and one coming → BOTH are handed over (tripkid.js picks)", F.tkVac().map(b => b.id).sort().join() === "v1,v2" && F.tkVac().find(b => b.id === "v2").s === 9);
  at("2027-01-04", { bad: { start: "soon" }, nul: null, v1: VACS().v1 }); ok("a broken break record is skipped", F.tkVac().map(b => b.id).join() === "v1");
  area = false; ok("Trips switched off for this household → no tile, nothing fetched", F.tkTileHTML("ava") === "" && made.length === 0); area = true;
  ok("a break near → the first draw fetches tripkid.js once (cache-busted) and shows nothing yet", F.tkTileHTML("ava") === "" && made.length === 1 && /^tripkid\.js\?v=\d+$/.test(made[0].src));
  F.tkTileHTML("ben"); ok("another draw while it loads fetches nothing more", made.length === 1);
  made[0].onerror(); F.tkTileHTML("ava");
  ok("no internet → it waits a minute before trying again", made.length === 1 && timers.length === 1 && (timers[0](), F.tkTileHTML("ava"), made.length === 2));
  win.tripKidTile = (k, b) => { tiles.push(k + ":" + b.map(x => x.id).join("+")); return "<tile:" + k + ">"; }; win.tripKidPageHTML = k => "<page:" + k + ">";
  made[1].onload();
  ok("loaded → the Corner draws again, and the tile is the file's, given the near breaks", draws === 1 && F.tkTileHTML("ava") === "<tile:ava>" && tiles.join() === "ava:v1");
  F.tkOpen("ava");
  ok("tap → the page opens for that kid", F.kid() === "ava" && F.tkOn("ava") === true && draws === 2);
  ok("another kid picked → closed and stopped", F.tkOn("ben") === false && F.kid() === null && stops === 1);
  F.tkOpen("ava"); F.setTab("today");
  ok("another tab → closed the next time the Corner asks", F.tkOn("ava") === false && stops === 2);
  F.tkOpen("zed"); ok("someone not on the roster opens nothing", F.kid() === null);
}
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
})();
