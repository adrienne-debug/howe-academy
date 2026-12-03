/*
 * Node tests for ✏️ Your own crops on the Garden page (GARDENOWN 2026-12-02, PLAN §4.16; her words: "I'd also like to add in the plan
 * where people could add their own type of crop and fill in all the details in its card as well. So maybe it's a more specific of
 * what's already in there." Her answers: (1) yes — a "kind of" crop follows its parent's later changes unless it has its own;
 * (2) "dad can too"; (3) yes — own crops sit under their parent, blank ones in a "My own" group).
 *   · ids: "my-…", fit the crop-id paths (picks, dates, seedneed), never a pack id now or later
 *   · ＋ Add: a kind of a crop (a full copy) or something new (only a name); one record
 *   · a kind of follows its parent — windows, numbers and the family's date changes on the parent — until she sets her own
 *   · her windows: seed, plant out, indoors, greenhouse; spring and fall; ✕ None; ↩ back to the parent's
 *   · from scratch: no window → no dates, never invented; "add a window to get reminders"
 *   · like any crop: This week, ✓ Started, the seedling steps, a seed packet, Need to buy, the NOW line
 *   · ✏️ yours on what she typed, the source on the rest
 *   · Remove with ↩ Undo; one with plantings or packets is hidden, never removed
 *   · who: Mom or Dad add and edit; picking stays Mom's; kids nothing; the write door; dry run
 * Made-up varieties only. Dates are passed in; the clock is never read.
 *   run:  node test_garden_own_crops.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 700) + ")" : "")); } }
const clone = v => v == null ? v : JSON.parse(JSON.stringify(v));
const SRC = fs.readFileSync(path.join(__dirname, "garden.js"), "utf8");
const B0 = require(path.join(__dirname, "gardenpack_nc_central.js"));
const X0 = require(path.join(__dirname, "gardenpack_nc_central_extra.js"));

function boot(o) {
  o = o || {};
  const S = { writes: [], listens: [], fns: {}, scripts: [], mom: o.mom !== false, kiosk: !!o.kiosk, dry: !!o.dry, today: o.today || "2026-12-02" };
  const nodes = {};
  const el = id => ({ id, tagName: "DIV", innerHTML: "", value: "", style: {}, focus() {}, appendChild() {}, contains() { return false; } });
  const document = { getElementById: id => nodes[id] || (nodes[id] = el(id)), createElement: t => { const e = el(t); e.tag = t; return e; },
    head: { appendChild: e => { if (e.tag === "script") S.scripts.push(e); } }, activeElement: null };
  const db = { ref(p) { return { set(v) { S.writes.push({ op: "set", path: p, val: clone(v) }); }, update(v) { S.writes.push({ op: "update", path: p, val: clone(v) }); },
    remove() { S.writes.push({ op: "remove", path: p }); }, on(ev, fn) { S.listens.push(p); S.fns[p] = fn; }, once() {} }; } };
  const ctx = { console: { log() {}, warn() {} }, Date, Math, JSON, document, db, _todayStr: () => S.today, _dryRun: () => S.dry, momHere: () => S.mom, _kioskD: () => S.kiosk,
    gwShowToast() {}, giftNowRepaint() {}, HA_LS: { getItem: () => null, setItem() {} }, tab: "moms-plan", mpSubView: "garden", location: { hostname: "localhost" } };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(SRC, ctx, { filename: "garden.js" });
  S.ctx = ctx; S.T = ctx._gdTest; S.root = el("content");
  S.set = (id, v) => { document.getElementById(id).value = v; };
  S.load = () => { S.scripts.filter(e => !e.done).forEach(e => { e.done = true; const f = e.src.split("?")[0]; vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), ctx, { filename: f }); if (e.onload) e.onload(); }); };
  S.serve = (p, v) => { const f = S.fns["garden/" + p]; if (f) f({ val: () => clone(v) }); return !!f; };
  S.open = role => { ctx.renderGarden(S.root, "<nav/>", role); return S.root.innerHTML; };
  S.html = () => S.root.innerHTML;
  S.txt = () => S.root.innerHTML.replace(/<[^>]+>/g, " ").replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ");
  S.rec = id => S.T.data().mycrops[id];
  S.newId = () => Object.keys(S.T.data().mycrops).find(k => S.writes.some(w => w.path === "garden/mycrops/" + k));
  return S;
}
function ready(d, o) {
  const S = boot(o); S.open(o && o.role); S.load(); S.T.setData(d || {}); S.T.reset(); S.load(); S.T.draw(); S.load(); S.writes.length = 0; return S;
}
const pick = (...ids) => { const o = {}; ids.forEach(id => { o[id] = { on: true, ts: 1 }; }); return o; };
const SHELF = { pack: "nc-central", has: { shelf: true } };
const row = (S, id, key) => S.T.weekRows(id).find(r => (r.ckey || r.key) === key);
const sig = rows => JSON.stringify(rows.map(r => [r.key, r.place, r.season, r.act, r.from, r.to, r.sure, r.code || "", r.late || ""]));
const CP = "my-cp0001", NEW = "my-zz0001", LT = "my-lt0001", TS = "my-ts0001";
const KINDS = { [CP]: { name: "Cherokee Purple", base: "tomato", ts: 10 }, [LT]: { name: "Red Sails", base: "lettuce-leaf", ts: 11 }, [NEW]: { name: "Ground cherry", ts: 12 } };

console.log("\n# ids: \"my-…\", the crop-id paths take them, and no pack crop can ever be one");
{
  const S = ready({});
  ok("no crop in NC State's pack or the extra pack has an id starting \"my-\" (a later pack that adds one fails here)", B0.crops.concat(X0.crops).every(c => !/^my-/.test(c.id)));
  S.ctx.gdnSec("crops"); S.ctx.gdnOwnAdd(); S.set("gdn-on", "Test Kind"); S.ctx.gdnOwnSave();
  const id = S.newId();
  ok("a new own crop's id is my- + letters and digits, and fits [a-z0-9-]+", !!id && S.T.MY_RE.test(id) && /^[a-z0-9-]+$/.test(id), id);
  ok("its picks, dates and seedneed paths pass the write door's pattern", ["garden/picks/" + id, "garden/dates/" + id + "/seed-spring", "garden/seedneed/" + id].every(p => S.T.OK.test(p)));
  const S2 = ready({ mycrops: { tomato: { name: "Fake", ts: 1 } } });
  ok("a record whose key is a pack id is never a crop: tomato is still NC State's tomato", S2.T.findCrop("tomato").pack.id === "nc-central" && S2.T.myPack().crops.length === 0);
  ok("own ids are looked up only among own crops (a pack is never asked for one)", S2.T.findCrop("my-nothere") === null);
}

console.log("\n# ＋ Add my own crop: a kind of a crop, or something new; one record");
{
  const S = ready({ place: SHELF });
  S.ctx.gdnSec("crops");
  ok("the Crops tab has \"＋ Add my own crop\" under \"✏️ Your own crops\"", /✏️ Your own crops/.test(S.txt()) && /＋ Add my own crop/.test(S.txt()));
  S.ctx.gdnOwnAdd(); S.set("gdn-on", "Cherokee Purple"); S.set("gdn-ob", "Tomatoes"); S.set("gdn-om", "🍅"); S.ctx.gdnOwnSave();
  const id = S.newId(), w = S.writes;
  ok("a kind of Tomatoes: ONE write, the record {name, mark, base, ts} — nothing else", w.length === 1 && w[0].op === "set" && w[0].path === "garden/mycrops/" + id
    && Object.keys(w[0].val).sort().join() === "base,mark,name,ts" && w[0].val.base === "tomato" && w[0].val.name === "Cherokee Purple", w);
  ok("its card opens: \"Your own kind of Tomatoes — it follows Tomatoes …\"", S.T.card() === id && /Your own kind of Tomatoes — it follows Tomatoes for everything you haven't changed/.test(S.txt()));
  S.writes.length = 0; S.ctx.gdnSec("crops"); S.ctx.gdnOwnAdd(); S.set("gdn-on", "Ground cherry"); S.set("gdn-ob", ""); S.set("gdn-om", ""); S.ctx.gdnOwnSave();
  ok("something new: only a name → {name, ts}", S.writes.length === 1 && Object.keys(S.writes[0].val).sort().join() === "name,ts");
  ok("… its card says it's your own and to add a window", /Your own crop — only what you fill in is here/.test(S.txt()) && /add a window to get reminders/.test(S.txt()));
  S.writes.length = 0; S.ctx.gdnSec("crops"); S.ctx.gdnOwnAdd(); S.load(); S.set("gdn-on", "  "); S.ctx.gdnOwnSave();
  ok("no name: nothing written, it asks for one", S.writes.length === 0 && /Give it a name first/.test(S.T.msg()));
  S.set("gdn-on", "Mystery"); S.set("gdn-ob", "Not a crop at all"); S.ctx.gdnOwnSave();
  ok("a \"kind of\" that isn't in the lists: nothing written, it says to pick one or leave it empty", S.writes.length === 0 && /Pick a crop from the list/.test(S.T.msg()));
  S.ctx.gdnSec("crops"); S.ctx.gdnOpen("tomato");
  ok("a crop's card offers \"＋ Your own kind of Tomatoes\", which opens the form with Tomatoes filled in", /＋ Your own kind of Tomatoes/.test(S.txt()) && (S.ctx.gdnOwnAdd("tomato"), S.T.ownForm().base === "tomato") && /value="Tomatoes"/.test(S.html()));
}

console.log("\n# a kind of: a full copy of its parent, and it follows the parent");
{
  const S = ready({ place: SHELF, picks: pick("tomato", CP), mycrops: clone(KINDS) });
  ok("Cherokee Purple's rows are Tomatoes' rows — every window, the worked-out indoor sowing, the sources", sig(S.T.weekRows(CP)) === sig(S.T.weekRows("tomato")), [sig(S.T.weekRows(CP)), sig(S.T.weekRows("tomato"))]);
  const c = S.T.findCrop(CP).crop, t = B0.byId("tomato");
  ok("… and its numbers: days to pick, spacing, weeks as a seedling, seed life, how to start it", JSON.stringify(c.ncs.days) === JSON.stringify(t.ncs.days) && c.ncs.space === t.ncs.space
    && JSON.stringify(c.more.weeks) === JSON.stringify(t.more.weeks) && JSON.stringify(c.more.seedYears) === JSON.stringify(t.more.seedYears) && c.more.start.v === "indoors");
  ok("the copy is built fresh, never stored: the record holds only name, base and ts", Object.keys(S.rec(CP)).sort().join() === "base,name,ts");
  S.ctx.gdnOpen(CP);
  S.ctx.gdnOpen(CP);
  ok("its windows say whose: \"Tomatoes'\" (never \"Tomatoes's\")", /Each is Tomatoes' until you set your own/.test(S.txt()) && !/Tomatoes's/.test(S.txt()));
  ok("its card shows Tomatoes' facts with their own source (✅ NC State)", /Ready to pick: 75–85 days from young plants/.test(S.txt()) && /18 inches between plants/.test(S.txt()) && /gdn-b ncs/.test(S.html()));
  // the family changes Tomatoes' plant-out date → Cherokee Purple moves with it (her answer 1)
  S.T.data().dates = { tomato: { "plant-spring": { from: "05-01", to: "06-15", by: "mom", ts: 1 } } };
  const p = row(S, CP, "plant-spring"), i = row(S, CP, "indoors-spring");
  ok("Mom changes Tomatoes' spring plant-out to May 1 – Jun 15: Cherokee Purple's plant-out follows (✏️ yours)", p.from === "05-01" && p.to === "06-15" && p.sure === "yours");
  ok("… and its indoor sowing moves with it, as Tomatoes' does", i.from === row(S, "tomato", "indoors-spring").from && i.from !== "02-18");
  // her own window wins over the parent's
  S.T.put("garden/mycrops/" + CP + "/win-plant-spring", { from: "04-20", to: "05-31" });
  const p2 = row(S, CP, "plant-spring"), i2 = row(S, CP, "indoors-spring");
  ok("her own spring plant-out (Apr 20 – May 31) wins over Tomatoes' changed one", p2.from === "04-20" && p2.to === "05-31" && p2.sure === "yours" && !p2.orig);
  ok("… her indoor sowing is worked out from HER plant-out date and Tomatoes' 5–8 weeks (📐)", i2.from === "02-23" && i2.to === "03-16" && i2.sure === "calc", i2);
  ok("… Tomatoes is untouched", row(S, "tomato", "plant-spring").from === "05-01");
  ok("… and the fall rows still follow Tomatoes", row(S, CP, "plant-fall").from === row(S, "tomato", "plant-fall").from);
  S.T.put("garden/mycrops/" + CP + "/win-plant-spring", null);
  ok("↩ back to Tomatoes': follows the parent again", row(S, CP, "plant-spring").from === "05-01");
  // weeks
  S.T.put("garden/mycrops/" + CP + "/weeks", "6");
  const i3 = row(S, CP, "indoors-spring");
  ok("her weeks from seed to planting out (6) move the indoor sowing: 6 weeks before May 1 = Mar 20", i3.from === "03-20" && i3.to === "03-20", i3);
}

console.log("\n# her windows: each place and season, ✕ None, ↩ back");
{
  const S = ready({ place: { pack: "nc-central", has: { shelf: true, gh: "unheated" } }, picks: pick(LT, CP), mycrops: clone(KINDS) });
  S.T.put("garden/mycrops/" + LT + "/win-seed-spring", { off: true });
  ok("✕ None on spring seed: Red Sails has no spring seed row; Lettuce keeps its own", !row(S, LT, "seed-spring") && !!row(S, "lettuce-leaf", "seed-spring"));
  ok("… its fall seed row is still Lettuce's", row(S, LT, "seed-fall").from === "08-01");
  S.T.put("garden/mycrops/" + LT + "/win-indoors-spring", { from: "01-10", to: "01-24" });
  const ii = row(S, LT, "indoors-spring");
  ok("her spring indoor window (Jan 10 – 24) wins over the worked-out one (✏️ yours)", ii.from === "01-10" && ii.to === "01-24" && ii.sure === "yours");
  S.T.put("garden/mycrops/" + LT + "/win-indoors-fall", { off: true });
  ok("✕ None on fall indoors: no fall indoor row, and the fall plant-out stays (plants bought)", !row(S, LT, "indoors-fall") && !!row(S, LT, "plant-fall") && !row(S, LT, "plant-fall").code);
  const ghBefore = S.T.weekRows(CP).filter(r => r.place === "gh" && r.season === "spring");
  S.T.put("garden/mycrops/" + CP + "/win-gh-spring", { from: "03-15", to: "04-10", act: "plant" });
  const gh = S.T.weekRows(CP).filter(r => r.place === "gh" && r.season === "spring");
  ok("her greenhouse window replaces that season's greenhouse rows with one (plant in it, Mar 15 – Apr 10, ✏️ yours)", ghBefore.length >= 1 && gh.length === 1 && gh[0].from === "03-15" && gh[0].act === "plant" && gh[0].sure === "yours", { ghBefore, gh });
  const S2 = ready({ place: SHELF, picks: pick(CP), mycrops: { [CP]: Object.assign(clone(KINDS[CP]), { "win-gh-spring": { from: "03-15", to: "04-10" } }) } });
  ok("… and with no greenhouse ticked it makes no reminder", !S2.T.weekRows(CP).some(r => r.place === "gh"));
  S.ctx.gdnOpen(CP); S.ctx.gdnEvery();
  const mineOnCard = Object.values(S.T.rowsOnCard(CP)).reduce((n, L) => n + L.filter(x => x.r.mine).length, 0);
  ok("\"Show every way\" on its card: her greenhouse window shows once, not once per kind of house or under frames", mineOnCard === 1, mineOnCard);
  S.ctx.gdnEvery();
  S.ctx.gdnOpen(LT);
  const t = S.txt();
  ok("the card's 🗓 Planting windows lists each place and season, hers marked, the rest \"Lettuce, leaf's\"", /🗓 Planting windows/.test(t) && /Start indoors under lights · Spring/.test(t) && /Seed in the ground · Fall/.test(t) && /In the greenhouse · Spring/.test(t) && /Lettuce, leaf's/.test(t));
  ok("… with ✏️ Change, ✕ None and ↩ back to Lettuce, leaf's", /gdnOwnWinAsk\(/.test(S.html()) && /gdnOwnWinOff\(/.test(S.html()) && /gdnOwnWinBack\(/.test(S.html()));
  S.writes.length = 0;
  S.ctx.gdnOwnWinAsk("plant", "spring"); S.set("gdn-wfm", "2"); S.set("gdn-wfd", "31"); S.set("gdn-wtm", "3"); S.set("gdn-wtd", "20"); S.ctx.gdnOwnWinSave();
  ok("✏️ Change → ONE field write, garden/mycrops/<id>/win-plant-spring {from, to}; Feb 31 becomes Feb 28", S.writes.length === 1 && S.writes[0].path === "garden/mycrops/" + LT + "/win-plant-spring"
    && JSON.stringify(S.writes[0].val) === '{"from":"02-28","to":"03-20"}', S.writes);
  S.writes.length = 0; S.ctx.gdnOwnWinBack("plant", "spring");
  ok("↩ back: ONE remove of that field", S.writes.length === 1 && S.writes[0].op === "remove" && S.writes[0].path === "garden/mycrops/" + LT + "/win-plant-spring");
  S.writes.length = 0; S.ctx.gdnOwnWinOff("plant", "fall");
  ok("✕ None on a kind of: {off:true} (so it doesn't fall back to the parent's)", S.writes.length === 1 && JSON.stringify(S.writes[0].val) === '{"off":true}');
}

console.log("\n# from scratch: no window, no dates — never invented");
{
  const S = ready({ place: SHELF, picks: pick(NEW), mycrops: clone(KINDS) });
  ok("no window: no rows at all (not even a worked-out indoor sowing)", S.T.weekRows(NEW).length === 0);
  ok("… nothing on This week for it", !S.T.weekNow("2027-04-01").all.some(it => it.crop === NEW) && !S.T.weekNow("2027-04-01").missed.some(it => it.crop === NEW));
  S.ctx.gdnOpen(NEW);
  ok("its card: \"No planting windows yet — add a window to get reminders.\"", /No planting windows yet — add a window to get reminders\./.test(S.txt()));
  const G = ready({ place: { pack: "nc-central", has: { shelf: true, gh: "unheated" } }, mycrops: clone(KINDS) }); G.ctx.gdnOpen(NEW);
  ok("… and no greenhouse notes or \"sources disagree\" for a crop nobody has numbers for", !/Where sources disagree/.test(G.txt()) && !/gdn-ghn/.test(G.html()));
  S.T.put("garden/mycrops/" + NEW + "/win-plant-spring", { from: "05-01", to: "05-31" });
  ok("a plant-out window and no weeks: that one row, no indoor sowing made up", sig(S.T.weekRows(NEW)) === sig([{ key: "plant-spring", place: "plant", season: "spring", act: "plant", from: "05-01", to: "05-31", sure: "yours" }]), S.T.weekRows(NEW));
  S.T.put("garden/mycrops/" + NEW + "/weeks", "6–8");
  const i = row(S, NEW, "indoors-spring");
  ok("… give the weeks (6–8) and the indoor sowing is worked out from them: Mar 6 – Mar 20 (📐)", i && i.from === "03-06" && i.to === "03-20" && i.sure === "calc", i);
  S.T.put("garden/mycrops/" + NEW + "/win-seed-fall", { from: "08-01", to: "08-20" });
  ok("a seed window: a seed row, ✏️ yours", row(S, NEW, "seed-fall").from === "08-01" && row(S, NEW, "seed-fall").sure === "yours");
  S.T.put("garden/mycrops/" + NEW + "/win-indoors-fall", { from: "07-01", to: "07-10" });
  ok("an indoor window with no plant-out to work from: it stands as she gave it", row(S, NEW, "indoors-fall").from === "07-01" && row(S, NEW, "indoors-fall").sure === "yours");
  S.writes.length = 0; S.ctx.gdnOwnWinOff("seed", "fall");
  ok("✕ None on a crop from scratch removes her field (nothing to fall back to)", S.writes.length === 1 && S.writes[0].op === "remove" && !row(S, NEW, "seed-fall"));
}

console.log("\n# like any crop: This week, ✓ Started, the steps, a seed packet, Need to buy, the NOW line");
{
  const S = ready({ place: SHELF, picks: pick(CP), mycrops: clone(KINDS) });
  const w = S.T.weekNow("2027-02-20");
  const it = w.all.find(x => x.crop === CP);
  ok("This week on Feb 20: \"🍅 Cherokee Purple — Start indoors under lights\" is there, now", !!it && it.row.place === "indoors" && it.status !== "later" && it.name === "Cherokee Purple" && it.emoji === "🍅", it);
  S.today = "2027-02-20"; S.ctx.gdnSec("week");
  const id = Object.keys(S.T.lines()).find(k => k.indexOf(CP + "|") === 0);
  S.writes.length = 0; S.ctx.gdnStartAsk(id); S.ctx.gdnStartSave("2027-02-20");
  const pw = S.writes.find(x => /^garden\/plantings\//.test(x.path));
  ok("✓ Started writes a planting with the own crop's id, like any crop", !!pw && pw.val.crop === CP && pw.val.key === "indoors-spring" && pw.val.did.sown === "2027-02-20", S.writes);
  S.load();
  const pid = pw.path.split("/")[2], ch = S.T.chainOf(pid, "2027-02-21");
  ok("its seedling steps come from gardenflow, like Tomatoes' (came up · potting up · harden off · plant out · first picking)", ch && ch.r && ["sprout", "harden", "plantout", "harvest"].every(s => ch.r.steps.some(x => x.step === s)), ch && ch.r && ch.r.steps.map(x => x.step));
  const pl = ch.r.steps.find(x => x.step === "plantout");
  ok("… planting out lines up with Tomatoes' window (Apr 15)", /^2027-04-1/.test(pl.from), pl);
  ok("Need to buy lists it (picked, no packet): \"Cherokee Purple — seed\"", (S.T.needList("2026-12-02").find(n => n.crop === CP) || {}).word === "seed");
  S.ctx.gdnSec("seeds"); S.ctx.gdnSeedAdd();
  ok("the packet form's crop list offers Cherokee Purple", /<option value="Cherokee Purple">/.test(S.html()));
  S.writes.length = 0; S.set("gdn-pc", "Cherokee Purple"); S.set("gdn-pv", ""); S.set("gdn-py", "2026"); S.set("gdn-pl", "full"); S.set("gdn-pp", ""); S.ctx.gdnSeedSave();
  const sw = S.writes.find(x => /^garden\/seeds\//.test(x.path));
  ok("… and a packet saved for it carries its id", !!sw && sw.val.crop === CP, S.writes);
  ok("… then it leaves Need to buy", !S.T.needList("2026-12-02").some(n => n.crop === CP));
  // the NOW line: garden/mycrops is read for it only when an own crop is picked
  const N = boot({ today: "2027-02-20" });
  N.ctx.gardenNowLines(); N.serve("picks", pick("tomato"));
  ok("NOW line, no own crop picked: garden/mycrops is not read", !N.listens.includes("garden/mycrops"));
  const M = boot({ today: "2027-02-20" });
  M.ctx.gardenNowLines(); M.serve("picks", pick(CP)); M.load();
  ok("NOW line, an own crop picked: garden/mycrops is read too", M.listens.includes("garden/mycrops"));
  ["place", "dates", "plantings", "snooze"].forEach(k => M.serve(k, k === "place" ? SHELF : null)); M.serve("mycrops", clone(KINDS)); M.load();
  const L = M.ctx.gardenNowLines();
  ok("… and its line is on it: \"🍅 Cherokee Purple: start indoors under lights now …\"", L.n >= 1 && /Cherokee Purple: start indoors under lights now/.test(L.html), L);
}

console.log("\n# ✏️ yours on what she typed; the source on the rest");
{
  const S = ready({ place: SHELF, picks: pick(CP), mycrops: clone(KINDS), plantings: { p1: { crop: CP, year: 2027, season: "spring", how: "plant", key: "plant-spring", did: { out: "2027-04-20" }, ts: 1 } } });
  S.ctx.gdnOpen(CP); S.ctx.gdnOwnEditAsk();
  ok("✏️ Change the details: the boxes show only her own values; Tomatoes' are the placeholders", /id="gdn-ed" value=""/.test(S.html()) && /placeholder="Tomatoes: 75–85 \/ 125–135"/.test(S.html()) && /placeholder="Tomatoes: 18"/.test(S.html()));
  S.set("gdn-en", "Cherokee Purple"); S.set("gdn-em", ""); S.set("gdn-eb", "Tomatoes"); S.set("gdn-ew", ""); S.set("gdn-ed", "80"); S.set("gdn-edf", "out"); S.set("gdn-es", "24"); S.set("gdn-el", "5"); S.set("gdn-ex", "Pinch the suckers.");
  S.writes.length = 0; S.ctx.gdnOwnEditSave();
  ok("Save writes one field per change — days, daysfrom, space, life, note — and nothing unchanged", S.writes.map(w => w.path.split("/").pop()).sort().join() === "days,daysfrom,life,note,space"
    && S.writes.every(w => w.op === "set" && w.path.indexOf("garden/mycrops/" + CP + "/") === 0), S.writes);
  const t = S.txt();
  ok("the card: \"Ready to pick: 80 days from planting out ✏️ yours\", \"24 inches between plants ✏️ yours\"", /Ready to pick: 80 days from planting out ✏️ yours/.test(t) && /Space: 24 inches between plants ✏️ yours/.test(t));
  ok("… \"Seed keeps about 5 years … ✏️ yours\" and her note ✏️ yours", /Seed keeps about 5 years in a cool, dry room ✏️ yours/.test(t) && /Pinch the suckers\. ✏️ yours/.test(t));
  ok("… what she left alone keeps its source: weeks as a seedling 5–8 📐 worked out (Tomatoes')", /Weeks from seed to planting out: 5–8 📐 worked out/.test(t));
  ok("… Tomatoes' own 75–85 and 18 are gone from the card (hers replace them)", !/75–85/.test(t) && !/18 inches/.test(t));
  ok("the Seeds tab's seed life reads hers (5, ✏️ yours)", S.T.seedLife(CP).v === 5 && S.T.seedLife(CP).sure === "yours");
  S.open(); S.load();
  const st = S.T.chainOf("p1", "2027-04-21").r.steps, hv = st.find(x => x.step === "harvest");
  ok("the first picking counts HER 80 days from planting out (Apr 20 + 80 = Jul 9), marked yours", hv && hv.from === "2027-07-09" && hv.num && hv.num.sure === "yours", hv);
  S.writes.length = 0; S.ctx.gdnOwnEditAsk(); S.set("gdn-en", "Cherokee Purple"); S.set("gdn-eb", "Tomatoes"); S.set("gdn-ed", "80"); S.set("gdn-edf", "out"); S.set("gdn-es", ""); S.set("gdn-el", "5"); S.set("gdn-ex", "Pinch the suckers."); S.ctx.gdnOwnEditSave();
  ok("emptying a box removes her field (back to Tomatoes'): ONE remove", S.writes.length === 1 && S.writes[0].op === "remove" && S.writes[0].path === "garden/mycrops/" + CP + "/space" && /18 inches between plants/.test(S.txt()));
  S.writes.length = 0; S.ctx.gdnOwnEditAsk(); S.set("gdn-en", "Cherokee Purple"); S.set("gdn-eb", "Tomatoes"); S.set("gdn-ew", "lots"); S.ctx.gdnOwnEditSave();
  ok("a box that isn't a number: nothing written, it says what it wants", S.writes.length === 0 && /Weeks: a number like 6/.test(S.T.msg()));
  // her spacing on a crop sown in the garden shows on the thinning step as hers
  const C2 = ready({ place: SHELF, mycrops: { "my-cr0001": { name: "Purple carrot", base: "carrot", space: "3", ts: 1 } }, plantings: { q1: { crop: "my-cr0001", year: 2027, season: "spring", how: "seed", key: "seed-spring", did: { sown: "2027-03-01" }, ts: 1 } } });
  C2.open(); C2.load();
  const th = C2.T.chainOf("q1", "2027-03-02").r.steps.find(x => x.step === "thin");
  ok("thinning on a kind of carrot with her spacing: \"Thin to about 3 inches apart (your spacing)\", marked yours", th && /Thin to about 3 inches apart \(your spacing\)/.test(th.note) && th.num.sure === "yours", th);
}

console.log("\n# the list: a kind of under its parent, from scratch in \"My own\"");
{
  const S = ready({ place: SHELF, picks: pick(CP), mycrops: clone(KINDS) });
  S.ctx.gdnSec("crops");
  const h = S.html(), ti = h.indexOf('data-n="tomatoes tomato'), cp = h.indexOf("▸ 🍅 Cherokee Purple");
  ok("\"Tomatoes ▸ 🍅 Cherokee Purple\": it sits inside Tomatoes' row (no other crop between), ticked", ti > 0 && cp > ti && h.slice(ti, cp).split('class="gdn-crow').length === 2 && /gdn-crow on gdn-own/.test(h));
  ok("searching \"cherokee\" keeps Tomatoes' row (its search words carry her kind's name)", /data-n="tomatoes tomato[^"]*cherokee purple"/.test(h));
  ok("\"🌱 My own\" holds the one from scratch (Ground cherry)", /🌱 My own/.test(S.txt()) && /🌱 Ground cherry/.test(S.txt()));
  ok("the section names each kind and its crop: Cherokee Purple (Tomatoes) · Red Sails (Lettuce, leaf)", /Cherokee Purple \(Tomatoes\)/.test(S.txt()) && /Red Sails \(Lettuce, leaf\)/.test(S.txt()));
  // a kind of an extra-pack crop: the extra pack loads to build it
  const X = boot(); X.open(); X.load(); ["place", "picks", "dates", "plantings", "snooze", "seeds", "seedplaces", "seedneed"].forEach(k => X.serve(k, null));
  X.serve("mycrops", { [TS]: { name: "Baby tatsoi", base: "tatsoi", ts: 1 } });
  ok("a kind of Tatsoi (an extra crop): the extra pack is loaded to build it", X.scripts.some(e => /gardenpack_nc_central_extra/.test(e.src)));
  X.load(); X.T.draw();
  ok("… then it follows Tatsoi's rows (from the other named source, not ✅ NC State)", sig(X.T.weekRows(TS)) === sig(X.T.weekRows("tatsoi")) && X.T.weekRows(TS).every(r => r.sure !== "ncs"));
}

console.log("\n# 🗑 Remove with ↩ Undo; one with plantings or packets is hidden, never removed");
{
  const S = ready({ place: SHELF, picks: pick(CP, NEW), mycrops: Object.assign(clone(KINDS), { [NEW]: { name: "Ground cherry", mark: "🫐", note: "Husks drop when ripe.", "win-plant-spring": { from: "05-01", to: "05-31" }, ts: 12 } }), plantings: { p1: { crop: CP, year: 2027, season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2027-02-20" }, ts: 1 } } });
  S.ctx.gdnOpen(NEW);
  ok("the card has \"🗑 Remove this crop\" and says what happens to one with history", /🗑 Remove this crop/.test(S.txt()) && /hidden instead, so their history stays/.test(S.txt()));
  const keep = clone(S.rec(NEW));
  S.ctx.gdnOwnRemove();
  ok("no plantings, no packets: ONE remove of the record; back on Crops; ↩ Undo offered", S.writes.length === 1 && S.writes[0].op === "remove" && S.writes[0].path === "garden/mycrops/" + NEW && S.T.sec() === "crops" && /Removed Ground cherry\./.test(S.txt()));
  ok("… gone from the list", !/Ground cherry/.test(S.html().replace(/Removed Ground cherry/, "")));
  S.writes.length = 0; S.ctx.gdnUndoIt();
  ok("↩ Undo puts the SAME record back — mark, note and window too — one write", S.writes.length === 1 && S.writes[0].path === "garden/mycrops/" + NEW && JSON.stringify(S.writes[0].val) === JSON.stringify(keep));
  S.writes.length = 0; S.ctx.gdnOpen(CP); S.ctx.gdnOwnRemove();
  ok("with a planting: hidden, not removed — ONE field write hid = today", S.writes.length === 1 && S.writes[0].path === "garden/mycrops/" + CP + "/hid" && S.writes[0].val === "2026-12-02" && !!S.rec(CP));
  ok("… out of the list, into \"Hidden (1)\" with ↩ Show again", !/▸ 🍅 Cherokee Purple/.test(S.html()) && /Hidden \(1\)/.test(S.txt()) && /gdnOwnShow\(/.test(S.html()));
  ok("… its planting still knows its name (the chain and Done lately)", S.T.findCrop(CP).crop.name === "Cherokee Purple");
  ok("… and while hidden it is off This week and Need to buy, though the tick is left alone", S.T.data().picks[CP].on === true && !S.T.weekNow("2027-02-20").all.some(i => i.crop === CP) && !S.T.needList("2026-12-02").some(n => n.crop === CP));
  S.writes.length = 0; S.ctx.gdnOwnShow(CP);
  ok("↩ Show again: ONE remove of hid", S.writes.length === 1 && S.writes[0].op === "remove" && S.writes[0].path === "garden/mycrops/" + CP + "/hid" && /▸ 🍅 Cherokee Purple/.test(S.html()));
  const P = ready({ mycrops: clone(KINDS), seeds: { s1: { crop: LT, variety: "", year: 2026, left: "full", place: "", ts: 1 } } });
  P.ctx.gdnOpen(LT); P.ctx.gdnOwnRemove();
  ok("with a seed packet: hidden too", P.writes.length === 1 && /\/hid$/.test(P.writes[0].path));
}

console.log("\n# who: Mom or Dad add and edit; picking stays Mom's; a kid gets nothing");
{
  const D = ready({ place: SHELF, mycrops: clone(KINDS) }, { mom: false, kiosk: true, role: "dad" });
  D.ctx.gdnSec("crops");
  ok("Dad's own link: \"＋ Add my own crop\" is there", /＋ Add my own crop/.test(D.txt()));
  D.ctx.gdnOwnAdd(); D.set("gdn-on", "Dad's pepper"); D.set("gdn-ob", "Peppers"); D.ctx.gdnOwnSave();
  ok("Dad adds a kind of Peppers: one record written", D.writes.length === 1 && /^garden\/mycrops\/my-/.test(D.writes[0].path) && D.writes[0].val.base === "pepper");
  const id = D.writes[0].path.split("/")[2];
  ok("… its card says Mom ticks \"Growing it this year\", and his tick is off", /Mom ticks "Growing it this year"/.test(D.txt()) && /<input type="checkbox" disabled onchange="gdnPick/.test(D.html()));
  D.writes.length = 0; D.ctx.gdnPick(id);
  ok("… Dad can't pick it (picking stays Mom's, as for every crop): nothing written", D.writes.length === 0);
  D.ctx.gdnOwnWinAsk("plant", "spring"); D.set("gdn-wfm", "5"); D.set("gdn-wfd", "1"); D.set("gdn-wtm", "5"); D.set("gdn-wtd", "31"); D.ctx.gdnOwnWinSave();
  ok("Dad sets its spring plant-out window: one field write", D.writes.length === 1 && D.writes[0].path === "garden/mycrops/" + id + "/win-plant-spring");
  D.writes.length = 0; D.ctx.gdnOwnRemove();
  ok("Dad removes it: one remove", D.writes.length === 1 && D.writes[0].op === "remove");
  const K = ready({ mycrops: clone(KINDS) }, { mom: false, kiosk: false });
  ok("a kid's device: the page never opens, and a direct write is refused", /Mom and Dad only/.test(K.open()) && K.T.put("garden/mycrops/my-kid00001", { name: "x", ts: 1 }) === false
    && K.T.put("garden/mycrops/" + CP + "/name", "x") === false && K.writes.length === 0);
  const Dr = ready({ mycrops: clone(KINDS) }, { dry: true });
  Dr.ctx.gdnSec("crops"); Dr.ctx.gdnOwnAdd(); Dr.set("gdn-on", "Dry"); Dr.ctx.gdnOwnSave();
  ok("?dryrun=1: nothing reaches the database (this device sees it until the page reloads)", Dr.writes.length === 0 && Object.values(Dr.T.data().mycrops).some(r => r.name === "Dry"));
}

console.log("\n# the write door: only her own crops' records and fields, only sane values");
{
  const S = ready({ mycrops: clone(KINDS) });
  const P = (p, v) => S.T.put(p, v);
  ok("refused: a pack id as an own crop (garden/mycrops/tomato)", P("garden/mycrops/tomato", { name: "x", ts: 1 }) === false);
  ok("refused: an unknown field, a deeper path, a number value", P("garden/mycrops/" + CP + "/color", "red") === false && P("garden/mycrops/" + CP + "/win-seed-spring/from", "01-01") === false && P("garden/mycrops/" + CP + "/life", 3) === false);
  ok("refused: a field on a crop that isn't there (no stub record)", P("garden/mycrops/my-none0001/name", "x") === false);
  ok("refused: no name, a blank name, removing the name", P("garden/mycrops/my-aa000001", { ts: 1 }) === false && P("garden/mycrops/my-aa000001", { name: " ", ts: 1 }) === false && P("garden/mycrops/" + CP + "/name", null) === false);
  ok("refused: a base that is an own crop, weeks 30, days \"soon\", a window Feb 30, a greenhouse act on a seed window",
    P("garden/mycrops/" + CP + "/base", "my-lt0001") === false && P("garden/mycrops/" + CP + "/weeks", "30") === false && P("garden/mycrops/" + CP + "/days", "soon") === false
    && P("garden/mycrops/" + CP + "/win-seed-spring", { from: "02-30", to: "03-10" }) === false && P("garden/mycrops/" + CP + "/win-seed-spring", { from: "02-01", to: "03-10", act: "sow" }) === false);
  ok("refused: a record carrying a field the door doesn't know", P("garden/mycrops/my-aa000002", { name: "x", ts: 1, secret: "y" }) === false);
  ok("allowed: a sane record and sane fields (weeks 6–8, days 70–80, a greenhouse window to sow in)", P("garden/mycrops/my-aa000003", { name: "Sane", base: "kale", weeks: "6–8", ts: 1 })
    && P("garden/mycrops/" + CP + "/days", "70–80") && P("garden/mycrops/" + CP + "/win-gh-fall", { from: "09-01", to: "09-30", act: "sow" }));
  ok("garden/mycrops is not Mom-only (Dad edits too)", !S.T.MOM.test("garden/mycrops/" + CP));
  ok("picks and dates stay Mom-only", S.T.MOM.test("garden/picks/" + CP) && S.T.MOM.test("garden/dates/" + CP + "/plant-spring"));
}

console.log("\n# house rules");
{
  const a = SRC.indexOf("// GARDENOWN_START"), b = SRC.indexOf("// GARDENOWN_END"), blk = SRC.slice(a, b);
  ok("one marked block, GARDENOWN_START … GARDENOWN_END, with her words and the date", a > 0 && b > a && /I'd also like to add in the plan where people could add their/.test(blk) && /2026-12-02/.test(blk) && /"dad can too"/.test(blk));
  const names = (blk.match(/function (gdn\w+)/g) || []).map(s => s.slice(9));
  ok("every button handler is gdn… and on window", names.length >= 13 && names.every(n => /^gdnOwn/.test(n) && new RegExp("\\b" + n + "\\b").test(SRC.slice(SRC.indexOf("Object.assign(window,")))), names);
  ok("every css class it uses starts gdn- (sm · main · wide are the page's own modifiers, only ever beside gdn-btn / gdn-in)", (blk.match(/class="([^"]+)"/g) || []).every(c => { const L = c.slice(7, -1).split(" "); return /^gdn-/.test(L[0]) && L.every(x => /^gdn-/.test(x) || /^(sm|main|wide)$/.test(x)); }));
  ok("it writes only through put() — no db.ref of its own", !/db\.ref/.test(blk));
  ok("no family's names, towns or ZIPs", !/\b(Lincoln|Ellis|Lucy|Julian|Adrienne|Howe|Raleigh|Durham|Cary|Apex|27\d\d\d)\b/.test(blk));
  ok("no 🔀 in garden.js", SRC.indexOf("🔀") < 0);
  ok("index.html does not mention mycrops (garden.js is the only reader and writer)", fs.readFileSync(path.join(__dirname, "index.html"), "utf8").indexOf("mycrops") < 0);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
