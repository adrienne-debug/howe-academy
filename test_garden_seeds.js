/*
 * Node tests for 🫘 Seeds — the Garden page's fourth tab (GARDENSEEDS 2026-12-02; her words: "Do we also have a shopping list and
 * seed storage catalog? That would be another good feature to add." · "i do freeze my seeds to help them last longer"; her yes to:
 * ONE Shopping List with 🌱 Garden lines, Full / Some / A little / Empty, Dad can do everything here, Need to buy = picked crops only;
 * and "rememeber other perople have the other things": every kind of storage place is offered).
 *   · Need to buy: none · only empty · too old (room table, failed sprout test) · cold-kept never too old · no figure never too old ·
 *     by when from the family's own date changes and what it has · what to buy from the crop table's codes · soonest first
 *   · the seed-life label by the kind of place; the sprout test settles it; the thaw line on This week; the card's read-only line
 *   · the Shopping List hand-off (stubbed grFindDup / grHaveIt / grCreate): already on the list · already have it · add anyway ·
 *     dry run · no Shopping List on this device · the line bought or removed later
 *   · the write door: garden/seeds/<id> (+ /left, /test) · seedplaces/<id> · seedneed/<crop>, nothing else; Mom and Dad yes, a kid
 *     no; one record or one field per write; ↩ Undo
 * Made-up family and crops' varieties only. Dates are passed in; the clock is never read.
 *   run:  node test_garden_seeds.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 600) + ")" : "")); } }
const clone = v => v == null ? v : JSON.parse(JSON.stringify(v));
const SRC = fs.readFileSync(path.join(__dirname, "garden.js"), "utf8");
const INDEX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const B0 = require(path.join(__dirname, "gardenpack_nc_central.js"));
const X0 = require(path.join(__dirname, "gardenpack_nc_central_extra.js"));

// a page in a sandbox: stub db (records writes), stub document (records <script>s and holds input values), stub Shopping List
function boot(o) {
  o = o || {};
  const S = { writes: [], listens: [], fns: {}, scripts: [], toasts: [], gr: [], mom: o.mom !== false, kiosk: !!o.kiosk, dry: !!o.dry, today: o.today || "2026-12-02" };
  const nodes = {};
  const el = id => ({ id, tagName: "DIV", innerHTML: "", value: "", style: {}, focus() {}, appendChild() {}, contains() { return false; } });
  const document = { getElementById: id => nodes[id] || (nodes[id] = el(id)), createElement: t => { const e = el(t); e.tag = t; return e; },
    head: { appendChild: e => { if (e.tag === "script") S.scripts.push(e); } }, activeElement: null };
  const db = { ref(p) { return { set(v) { S.writes.push({ op: "set", path: p, val: clone(v) }); }, update(v) { S.writes.push({ op: "update", path: p, val: clone(v) }); },
    remove() { S.writes.push({ op: "remove", path: p }); }, on(ev, fn) { S.listens.push(p); S.fns[p] = fn; }, once() {} }; } };
  const ctx = { console: { log() {}, warn() {} }, Date, Math, JSON, document, db, _todayStr: () => S.today, _dryRun: () => S.dry, momHere: () => S.mom, _kioskD: () => S.kiosk,
    gwShowToast: m => S.toasts.push(m), giftNowRepaint() {}, HA_LS: { getItem: () => null, setItem() {} }, tab: "moms-plan", mpSubView: "garden", location: { hostname: "localhost" } };
  // the Shopping List, as index.html has it (only what the hand-off touches)
  S.list = { items: {} }; S.have = {};
  if (!o.noList) {
    ctx.grData = S.list;
    ctx.grFindDup = n => { S.gr.push(["dup", n]); const id = Object.keys(S.list.items).find(i => S.list.items[i].name.toLowerCase() === String(n).toLowerCase()); return id ? { kind: "item", id, it: S.list.items[id] } : null; };
    ctx.grHaveIt = n => { S.gr.push(["have", n]); return S.have[String(n).toLowerCase()] || ""; };
    ctx.grCreate = (p, src, stores) => { S.gr.push(["create", p, src, stores]); const id = "g" + (Object.keys(S.list.items).length + 1); S.list.items[id] = { name: p.name, src: [src] }; return id; };
  }
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(SRC, ctx, { filename: "garden.js" });
  S.ctx = ctx; S.T = ctx._gdTest; S.root = el("content");
  S.set = (id, v) => { document.getElementById(id).value = v; };
  S.load = () => { S.scripts.filter(e => !e.done).forEach(e => { e.done = true; const f = e.src.split("?")[0]; vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), ctx, { filename: f }); if (e.onload) e.onload(); }); };
  S.open = role => { ctx.renderGarden(S.root, "<nav/>", role); return S.root.innerHTML; };
  S.html = () => S.root.innerHTML;
  S.txt = () => S.root.innerHTML.replace(/<[^>]+>/g, " ").replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");
  return S;
}
function ready(d, o) {
  const S = boot(o); S.open(o && o.role); S.load(); S.load(); S.T.setData(d || {}); S.T.reset(); S.ctx.gdnSec("seeds"); S.load(); S.T.draw(); S.writes.length = 0; S.gr.length = 0; return S;
}
const pick = (...ids) => { const o = {}; ids.forEach(id => { o[id] = { on: true, ts: 1 }; }); return o; };
const ROOM = { k1: { name: "Hall cupboard", kind: "room" } }, FRZ = { k2: { name: "Freezer box", kind: "freezer" } }, FRG = { k3: { name: "Fridge door", kind: "fridge" } }, WRM = { k4: { name: "Shed tin", kind: "warm" } };
const PLACES = Object.assign({}, ROOM, FRZ, FRG, WRM);
const pkt = (crop, year, place, more) => Object.assign({ crop, variety: "Test variety", year, left: "full", place, ts: 100 }, more || {});
const needOf = (S, id) => S.T.needList().find(n => n.crop === id);

console.log("\n# the seed-life table: the packs' own figures, matching research C §1.7's app value column");
{
  const S = ready({});
  // research_C_starting.md §1.7 "App value" (Illinois Extension + Colorado State; where they differ, the lower; lettuce 3)
  const C17 = { asparagus: 3, "snap-bean-bush": 3, "snap-bean-pole": 3, "lima-bean-bush": 3, "lima-bean-pole": 3, "dry-bean": 3, beet: 4, broccoli: 3, "brussels-sprouts": 4, cabbage: 4, "chinese-cabbage": 3,
    carrot: 3, cauliflower: 4, celeriac: 3, celery: 3, "swiss-chard": 4, radicchio: 4, collards: 5, "sweet-corn": 2, cucumber: 5, eggplant: 4, "endive-escarole": 5, "florence-fennel": 4,
    kale: 4, kohlrabi: 3, leek: 2, "lettuce-head": 3, "lettuce-leaf": 3, cantaloupe: 5, honeydew: 5, mustard: 4, okra: 2, "onion-bulb": 1, "onion-green": 1, parsley: 1, parsnip: 1,
    "pea-bush": 3, "pea-vining": 3, pepper: 2, pumpkin: 4, radish: 4, rutabaga: 4, salsify: 1, spinach: 3, "new-zealand-spinach": 3, "squash-summer": 4, "squash-winter": 4, tomato: 4, turnip: 4, watermelon: 4 };
  const bad = Object.keys(C17).filter(id => { const L = S.T.seedLife(id); return !L || +L.v !== C17[id]; });
  ok("every crop in the table has its years (" + Object.keys(C17).length + " crop ids for the 41 rows)", bad.length === 0, bad);
  ok("each figure carries its source and sureness (Illinois / Colorado State / research C)", Object.keys(C17).every(id => { const L = S.T.seedLife(id); return /^(ILL|CSU|resC)$/.test(L.src) && /^(read|calc)$/.test(L.sure); }));
  const lt = S.T.seedLife("lettuce-leaf");
  ok("lettuce: 3, and the two sources' disagreement rides along (Illinois 6 · Colorado State 1)", lt.v === 3 && /Illinois 6/.test(lt.conflict.note) && /Colorado State 1/.test(lt.conflict.note));
  ok("herbs and artichoke: no figure", ["basil", "cilantro", "dill", "chives", "artichoke-globe"].every(id => S.T.seedLife(id) === null));
}

console.log("\n# the label, by the kind of place");
{
  const S = ready({ seedplaces: PLACES });
  const L = (p, on) => S.T.seedLabel(p, on);
  ok("cool dry room, inside the years: fine, 'Should keep through about 2027' for 2024 carrot seed", L(pkt("carrot", 2025, "k1"), "2026-12-02").k === "ok" && /through about 2027/.test(L(pkt("carrot", 2025, "k1"), "2026-12-02").text));
  const old = L(pkt("carrot", 2023, "k1"), "2026-12-02");
  ok("cool dry room, past the years: 'May be too old — test 10 seeds first', not usable, sprout test offered", old.k === "old" && old.text === "May be too old — test 10 seeds first." && !old.usable && old.test);
  const frz = L(pkt("carrot", 2018, "k2"), "2026-12-02");
  ok("freezer, far past the room years: never 'too old' — 'keeps longer than the 3 years seed keeps in a room', usable, a sprout test offered", frz.k === "coldold" && frz.usable && frz.test && /Kept in the freezer — keeps longer than the 3 years/.test(frz.text) && !/too old/i.test(frz.text));
  const frzNew = L(pkt("carrot", 2026, "k2"), "2026-12-02");
  ok("freezer, still young: says it keeps longer, no test pushed", frzNew.k === "cold" && !frzNew.test && /Kept in the freezer/.test(frzNew.text));
  const frg = L(pkt("tomato", 2010, "k3"), "2026-12-02");
  ok("fridge: the same — 'Kept in the fridge', never too old", frg.k === "coldold" && /Kept in the fridge/.test(frg.text) && frg.usable);
  ok("no number of our own for cold seed: the cold label holds only the room table's years", !/\b(10|ten|doubl|twice)\b/i.test(frz.text + frg.text) && /3 years/.test(frz.text) && /4 years/.test(frg.text));
  const w = L(pkt("carrot", 2026, "k4"), "2026-12-02");
  ok("warm or damp: 'Kept warm — seed life is shorter here; test before you count on it'", w.k === "warm" && w.text === "Kept warm — seed life is shorter here; test before you count on it." && w.test);
  ok("no figure (basil, artichoke, or anything typed): no age label at all, in any place", ["k1", "k2", "k3", "k4"].every(k => L(pkt("basil", 2001, k)).k === "none" && L(pkt("basil", 2001, k)).text === "") && L(pkt("artichoke-globe", 2001, "k1")).k === "none" && L({ crop: "other", name: "Zinnias", year: 2001, left: "full", place: "k1" }).k === "none");
  ok("an empty packet: no label, not usable", L(pkt("carrot", 2026, "k1", { left: "empty" })).k === "empty" && !L(pkt("carrot", 2026, "k1", { left: "empty" })).usable);
  ok("no place set: the room table (it can still be too old)", L(pkt("carrot", 2020, "")).k === "old");
  const t10 = L(pkt("carrot", 2020, "k1", { test: { day: "2026-11-20", n: 10 } }), "2026-12-02");
  const t8 = L(pkt("carrot", 2020, "k1", { test: { day: "2026-11-20", n: 8 } }), "2026-12-02");
  const t5 = L(pkt("carrot", 2026, "k2", { test: { day: "2026-11-20", n: 5 } }), "2026-12-02");
  ok("sprout test 10 of 10 settles it: 'sow as normal', usable even though the table says too old", t10.k === "tested" && /10 of 10 came up — sow as normal/.test(t10.text) && t10.usable);
  ok("7–9: 'sow thicker'", t8.k === "tested" && /sow thicker/.test(t8.text) && t8.usable);
  ok("6 or fewer: 'time to replace it', not usable — even in the freezer", t5.k === "replace" && /replace/.test(t5.text) && !t5.usable);
  const tOld = L(pkt("carrot", 2020, "k1", { test: { day: "2025-10-01", n: 10 } }), "2026-12-02");
  ok("a test more than a year old no longer settles it", tOld.k === "old");
  ok("a December test counts for the January sowing", L(pkt("carrot", 2020, "k1", { test: { day: "2026-12-01", n: 9 } }), "2027-01-15").k === "tested");
}

console.log("\n# Need to buy: picked crops only, why, by when, what to buy, soonest first");
{
  const S = ready({ picks: pick("tomato", "carrot", "asparagus", "potato", "garlic", "basil", "onion-bulb", "pepper"), place: { pack: "nc-central", has: { shelf: true } }, seedplaces: PLACES,
    seeds: { a: pkt("carrot", 2023, "k1"), b: pkt("basil", 2001, "k1"), c: pkt("pepper", 2026, "k1", { left: "empty" }), d: pkt("cucumber", 2026, "k1") } });
  const L = S.T.needList("2026-12-02");
  const ids = L.map(n => n.crop);
  ok("one line per picked crop with no usable packet; an unpicked crop's packet asks nothing", ids.indexOf("basil") < 0 && ids.indexOf("cucumber") < 0 && ids.length === 7, ids);
  ok("why: none · only an empty packet · may be too old", needOf(S, "tomato").why === "none" && needOf(S, "pepper").why === "empty" && needOf(S, "carrot").why === "old");
  ok("basil (no seed-life figure, 2001 packet in a room): never too old, so never asked for", !needOf(S, "basil"));
  ok("what to buy: tomato started indoors → seed · asparagus → crowns · potatoes → seed potatoes · garlic → bulbs or sets", needOf(S, "tomato").word === "seed" && needOf(S, "asparagus").word === "crowns" && needOf(S, "potato").word === "seed potatoes" && needOf(S, "garlic").word === "bulbs or sets");
  ok("by when = the day the first start window opens: tomato indoors Feb 18, pepper indoors Feb 4", needOf(S, "tomato").st.s === "2027-02-18" && needOf(S, "pepper").st.s === "2027-02-04");
  ok("bulb onions (window open now, across New Year): needed now, open until Mar 31 — one whole window", needOf(S, "onion-bulb").st.open && needOf(S, "onion-bulb").st.e === "2027-03-31");
  ok("garlic (this fall's window closed Nov 30): next September", needOf(S, "garlic").st.s === "2027-09-15");
  ok("soonest first: onions (now), carrots and the Feb starts, garlic last", ids[0] === "onion-bulb" && ids[ids.length - 1] === "garlic" && ids.indexOf("pepper") < ids.indexOf("tomato"), ids);
  const t = S.txt();
  ok("on screen: 'Tomatoes seed No seed on hand Needed by Feb 18 — start indoors'", /Tomatoes seed No seed on hand Needed by Feb 18 — start indoors/.test(t), t.slice(0, 900));
  ok("… 'Only an empty packet' and 'Packet may be too old'", /Only an empty packet/.test(t) && /Packet may be too old/.test(t));
  ok("… and 'Needed now — sow in the garden is open until Mar 31' for the onions", /Onions, bulb seed .*?Needed now — sow in the garden is open until Mar 31/.test(t));
  ok("each line: 🛒 To the Shopping List and I have it — add the packet; the ＋ Something else box", (S.html().match(/🛒 To the Shopping List/g) || []).length === 7 && (S.html().match(/I have it — add the packet/g) || []).length === 7 && /＋ Something else for the garden/.test(t));
}
{
  const S = ready({ picks: pick("tomato"), place: { pack: "nc-central", has: {} } });
  ok("no light shelf: tomatoes come as plants, needed by Apr 15 (what the family has)", needOf(S, "tomato").word === "plants" && needOf(S, "tomato").st.s === "2027-04-15");
  S.T.setData({ picks: pick("tomato"), place: { pack: "nc-central", has: {} }, dates: { tomato: { "plant-spring": { from: "05-01", to: "06-30", by: "mom", ts: 1 } } } });
  ok("the family's own date change moves 'by when' (May 1)", needOf(S, "tomato").st.s === "2027-05-01");
  S.T.setData({ picks: { tomato: { on: true, fall: true, ts: 1 } }, place: { pack: "nc-central", has: {} } });
  ok("fall only: the fall window (Aug 1)", needOf(S, "tomato").st.s === "2027-08-01");
  S.T.setData({ picks: pick("spinach", "potato"), place: { pack: "nc-central", has: { gh: "unheated" } } });
  ok("a greenhouse row first (no code of its own): spinach → seed (its sowing row's S), potatoes → seed potatoes (the plant-out row's Tu)", needOf(S, "spinach").st.row.place === "gh" && needOf(S, "spinach").word === "seed" && needOf(S, "potato").st.row.place === "gh" && needOf(S, "potato").word === "seed potatoes", [needOf(S, "spinach"), needOf(S, "potato")].map(n => n && [n.word, n.st && n.st.row.place]));
}
{
  const S = ready({ picks: pick("carrot", "tatsoi", "edamame"), seedplaces: PLACES, seeds: { a: pkt("carrot", 2015, "k2") } });
  ok("a carrot packet from 2015 in the freezer: not 'too old', nothing to buy", !needOf(S, "carrot"));
  ok("extra crops (no NC State code): 'seed or plants'", needOf(S, "tatsoi") && needOf(S, "tatsoi").word === "seed or plants" && needOf(S, "edamame").word === "seed or plants");
  S.T.setData({ picks: pick("carrot"), seedplaces: PLACES, seeds: { a: pkt("carrot", 2015, "k1") } });
  ok("the same packet in a cool dry room: may be too old", needOf(S, "carrot").why === "old");
  S.T.setData({ picks: pick("carrot"), seedplaces: PLACES, seeds: { a: pkt("carrot", 2015, "k1", { test: { day: "2026-11-30", n: 7 } }) } });
  ok("… with a 7-of-10 sprout test this month: on hand (sow thicker), nothing to buy", !needOf(S, "carrot"));
  S.T.setData({ picks: pick("carrot"), seedplaces: PLACES, seeds: { a: pkt("carrot", 2026, "k4") } });
  ok("warm or damp: still counts as on hand (it says to test it)", !needOf(S, "carrot"));
  S.T.setData({});
  S.T.draw();
  ok("no picks: no need lines, a pointer to 🌱 Crops, and the ＋ box still there", S.T.needList().length === 0 && /Pick the crops you want/.test(S.txt()) && /Something else for the garden/.test(S.txt()));
}

console.log("\n# the Shopping List hand-off (the list's own door)");
{
  const S = ready({ picks: pick("tomato", "carrot"), place: { pack: "nc-central", has: { shelf: true } } });
  S.ctx.gdnSeedShop("tomato");
  const cr = S.gr.find(g => g[0] === "create");
  ok("it asks the list first (grFindDup, grHaveIt), then grCreate({name}, {k:'garden', lbl:'🌱 Garden'}, null)", S.gr[0][0] === "dup" && S.gr[1][0] === "have" && cr && cr[1].name === "Tomatoes (seed)" && cr[2].k === "garden" && cr[2].lbl === "🌱 Garden" && cr[3] === null, S.gr);
  ok("ONE garden write: garden/seedneed/tomato {gr, ts}", S.writes.length === 1 && S.writes[0].path === "garden/seedneed/tomato" && S.writes[0].val.gr === "g1" && typeof S.writes[0].val.ts === "number", S.writes);
  ok("the line now reads '🛒 On the Shopping List'", /Tomatoes seed No seed on hand.*?🛒 On the Shopping List/.test(S.txt()));
  ok("index.html shows a source it doesn't know by its lbl (so it needs no change)", /function grSrcTxt\(s\)\{[\s\S]*?return s\.lbl\|\|"";/.test(INDEX));
  S.gr.length = 0; S.writes.length = 0;
  delete S.list.items.g1;   // bought, or removed from the list
  S.T.draw();
  ok("bought or removed from the list later: 'Off the Shopping List now — bought it?' with I have it and To the list again", /Off the Shopping List now — bought it\?/.test(S.txt()) && /🛒 To the list again/.test(S.html()));
  S.ctx.gdnSeedShop("tomato");
  ok("… To the list again sends a fresh line and points the record at it", S.writes.length === 1 && S.writes[0].val.gr === "g1" && S.gr.some(g => g[0] === "create"));
  S.T.setData(Object.assign(clone(S.T.data()), { seeds: { n: pkt("tomato", 2026, "", { ts: Date.now() + 5 }) } }));
  ok("a packet added after it was sent: the crop leaves Need to buy", !needOf(S, "tomato"));
  S.T.setData(Object.assign(clone(S.T.data()), { seeds: { n: pkt("tomato", 2026, "", { ts: Date.now() + 5, left: "empty" }) } }));
  ok("… and when that packet runs out, the old record is passed over: a fresh 🛒 To the Shopping List", needOf(S, "tomato") && S.ctx._gdTest && (() => { S.T.draw(); return /Tomatoes seed Only an empty packet.*?🛒 To the Shopping List/.test(S.txt()); })());
}
{
  const S = ready({ picks: pick("tomato") , place: { pack: "nc-central", has: { shelf: true } } });
  S.list.items.g9 = { name: "Tomatoes (seed)" };
  S.ctx.gdnSeedShop("tomato");
  ok("already on the list: it asks, adds nothing, writes nothing", S.T.shopAsk() && S.T.shopAsk().why === "on" && !S.gr.some(g => g[0] === "create") && S.writes.length === 0 && /already on the Shopping List/.test(S.txt()));
  S.ctx.gdnSeedShopSame();
  ok("'It's the same one': remembers that line (seedneed gr = g9), adds nothing", S.writes.length === 1 && S.writes[0].path === "garden/seedneed/tomato" && S.writes[0].val.gr === "g9" && !S.gr.some(g => g[0] === "create"));
}
{
  const S = ready({ picks: pick("tomato"), place: { pack: "nc-central", has: { shelf: true } } });
  S.have["tomatoes (seed)"] = "🥫 in pantry";
  S.ctx.gdnSeedShop("tomato");
  ok("already have it: it asks ('The house may already have this (🥫 in pantry)'), nothing written", S.T.shopAsk().why === "have" && /may already have this \(🥫 in pantry\)/.test(S.txt()) && S.writes.length === 0 && !S.gr.some(g => g[0] === "create"));
  ok("… offering ✓ We have it — add the packet, Add it anyway, Not now", /✓ We have it — add the packet/.test(S.html()) && /Add it anyway/.test(S.html()) && /Not now/.test(S.html()));
  S.ctx.gdnSeedShop("tomato", true);
  ok("Add it anyway: one list line, one seedneed record", S.gr.filter(g => g[0] === "create").length === 1 && S.writes.length === 1 && !S.T.shopAsk());
  S.ctx.gdnSeedShopNo();
}
{
  const S = ready({ picks: pick("tomato"), place: { pack: "nc-central", has: { shelf: true } } }, { dry: true });
  S.ctx.gdnSeedShop("tomato");
  ok("dry run: grCreate is never called (it writes to the list itself), nothing written, and it says so", S.gr.length === 0 && S.writes.length === 0 && /Dry run — nothing is sent to the Shopping List/.test(S.txt()));
  S.set("gdn-so", "Seed-starting mix"); S.ctx.gdnSeedOther();
  ok("… the ＋ box too", S.gr.length === 0 && S.writes.length === 0);
}
{
  const S = ready({ picks: pick("tomato"), place: { pack: "nc-central", has: { shelf: true } } }, { noList: true });
  S.ctx.gdnSeedShop("tomato");
  ok("no Shopping List on this device: nothing sent, nothing written, 'The Shopping List isn't on this device'", S.writes.length === 0 && /The Shopping List isn't on this device, so nothing was sent/.test(S.txt()));
  ok("… and the need line still shows (no 'on the list' claim)", /🛒 To the Shopping List/.test(S.html()));
}
{
  const S = ready({});
  S.set("gdn-so", "Plant labels"); S.ctx.gdnSeedOther();
  const cr = S.gr.find(g => g[0] === "create");
  ok("＋ Something else: the typed line goes through the same checks to the same list, marked 🌱 Garden; no garden write", S.gr[0][0] === "dup" && cr && cr[1].name === "Plant labels" && cr[2].lbl === "🌱 Garden" && S.writes.length === 0);
  S.gr.length = 0; S.set("gdn-so", "plant labels"); S.ctx.gdnSeedOther();
  ok("… a second time: 'already on the list', and Add it anyway sends it", S.T.shopAsk().key === "+other" && !S.gr.some(g => g[0] === "create") && (S.ctx.gdnSeedOther(true), S.gr.some(g => g[0] === "create")));
  S.gr.length = 0; S.set("gdn-so", ""); S.ctx.gdnSeedOther();
  ok("… an empty box sends nothing", S.gr.length === 0 && /Type what to buy/.test(S.txt()));
}

console.log("\n# the catalog: add, change, how much is left, sprout test, remove + Undo");
{
  const S = ready({ seedplaces: PLACES, seeds: { old: pkt("pepper", 2025, "k2", { ts: 50 }) } });
  S.ctx.gdnSeedAdd();
  ok("＋ Add a packet: the form has the crop search over both packs, variety, year (this year), how much is left, place (the one used last)", S.T.seedForm() && /id="gdn-crops"/.test(S.html()) && S.html().indexOf('<option value="Tomatoes">') > 0 && S.html().indexOf('<option value="Tatsoi">') > 0
    && /id="gdn-py"[^>]*value="2026"/.test(S.html()) && /<option value="k2" selected>Freezer box/.test(S.html()));
  S.set("gdn-pc", "tomatoes"); S.set("gdn-pv", "Cherokee Purple"); S.set("gdn-py", "2025"); S.set("gdn-pl", "some"); S.set("gdn-pp", "k1"); S.set("gdn-pf", "seed swap"); S.set("gdn-pn", "");
  S.ctx.gdnSeedSave();
  const w = S.writes[0];
  ok("Save: ONE record at garden/seeds/<id> {crop, variety, year, left, place, from, ts}; the crop matched by name", S.writes.length === 1 && /^garden\/seeds\/s[a-z0-9]+$/.test(w.path) && w.val.crop === "tomato" && w.val.variety === "Cherokee Purple" && w.val.year === 2025 && w.val.left === "some" && w.val.place === "k1" && w.val.from === "seed swap" && !("note" in w.val) && !("name" in w.val), w);
  ok("… shown under Tomatoes, with the seed-life line and its badge", /Tomatoes 1 packet Seed keeps about 4 years in a cool, dry room/.test(S.txt()) && /Cherokee Purple · 2025 · 🏠 Hall cupboard · from seed swap/.test(S.txt()));
  const id = w.path.split("/")[2];
  S.ctx.gdnUndoIt();
  ok("↩ Undo removes exactly that record", S.writes[1].op === "remove" && S.writes[1].path === w.path);
  S.writes.length = 0;
  S.ctx.gdnSeedAdd(); S.set("gdn-pc", "Zinnias"); S.set("gdn-pv", ""); S.set("gdn-py", "1890"); S.set("gdn-pl", "full"); S.set("gdn-pp", ""); S.ctx.gdnSeedSave();
  ok("a crop not in the lists: crop 'other' with the typed name; a silly year becomes this year", S.writes[0].val.crop === "other" && S.writes[0].val.name === "Zinnias" && S.writes[0].val.year === 2026);
  S.writes.length = 0;
  S.ctx.gdnSeedAdd(); S.set("gdn-pc", "  "); S.ctx.gdnSeedSave();
  ok("no crop typed: nothing saved, 'Type which crop it is.'", S.writes.length === 0 && /Type which crop it is/.test(S.txt()));
  S.ctx.gdnSeedNo();
  S.ctx.gdnSeedLeft("old", "little");
  ok("one tap on A little: ONE field, garden/seeds/old/left = 'little'", S.writes.length === 1 && S.writes[0].path === "garden/seeds/old/left" && S.writes[0].val === "little");
  S.writes.length = 0;
  S.ctx.gdnSeedLeft("old", "half");
  ok("a value that isn't one of the four: nothing", S.writes.length === 0);
  S.ctx.gdnSeedEdit("old");
  ok("✏️ Change opens the form on that packet, filled in", S.T.seedForm().id === "old" && /value="Peppers"/.test(S.html()));
  S.set("gdn-pc", "Peppers"); S.set("gdn-pv", "Jalapeño"); S.set("gdn-py", "2025"); S.set("gdn-pl", "little"); S.set("gdn-pp", "k2"); S.set("gdn-pf", ""); S.set("gdn-pn", "Saved from the garden");
  S.ctx.gdnSeedSave();
  ok("… Save rewrites that one record, keeping when it was first added", S.writes.length === 1 && S.writes[0].path === "garden/seeds/old" && S.writes[0].val.variety === "Jalapeño" && S.writes[0].val.ts === 50 && S.writes[0].val.note === "Saved from the garden");
  S.ctx.gdnUndoIt();
  ok("… ↩ Undo puts the old record back", S.writes[1].path === "garden/seeds/old" && S.writes[1].val.variety === "Test variety");
  S.writes.length = 0;
  S.T.setData(Object.assign(clone(S.T.data()), { seeds: { old: pkt("pepper", 2020, "k1") } })); S.T.draw();
  ok("a too-old room packet offers 🌱 Sprout test", /May be too old — test 10 seeds first/.test(S.txt()) && /gdnSeedTestAsk/.test(S.html()));
  S.ctx.gdnSeedTestAsk("old");
  ok("the sprout test form says how (10 seeds, damp towel) and what the count means", /10 seeds on a damp paper towel/.test(S.txt()) && /10 → sow as normal · 7–9 → sow thicker · 6 or fewer → replace/.test(S.txt()));
  S.ctx.gdnSeedTestSave("2026-12-01", 8);
  ok("Save: ONE field, garden/seeds/old/test {day, n}", S.writes.length === 1 && S.writes[0].path === "garden/seeds/old/test" && S.writes[0].val.day === "2026-12-01" && S.writes[0].val.n === 8);
  ok("… and the label is settled: 'sow thicker'", /8 of 10 came up — sow thicker/.test(S.txt()));
  S.writes.length = 0;
  S.ctx.gdnSeedTestAsk("old"); S.ctx.gdnSeedTestSave("2027-05-01", 10);
  ok("a test day after today becomes today", S.writes[0].val.day === "2026-12-02");
  S.writes.length = 0;
  S.ctx.gdnSeedRemove("old");
  ok("🗑 Remove: ONE remove of that packet", S.writes.length === 1 && S.writes[0].op === "remove" && S.writes[0].path === "garden/seeds/old");
  S.ctx.gdnUndoIt();
  ok("… ↩ Undo puts the same record back", S.writes[1].op === "set" && S.writes[1].path === "garden/seeds/old" && S.writes[1].val.crop === "pepper" && S.writes[1].val.test.n === 10);
}
{
  const S = ready({ picks: pick("tomato"), place: { pack: "nc-central", has: { shelf: true } } });
  S.ctx.gdnSeedAdd("tomato");
  ok("'I have it — add the packet' opens the form with the crop filled in", S.T.seedForm().crop === "tomato" && /id="gdn-pc"[^>]*value="Tomatoes"/.test(S.html()));
  ok("no places yet: the form points to naming one", /Name your storage places below/.test(S.txt()));
}

console.log("\n# storage places: every kind offered, each family names its own");
{
  const S = ready({});
  S.ctx.gdnPlaceAsk();
  ok("the four kinds: Freezer · Fridge · Cool dry room · Warm or damp", ["Freezer", "Fridge", "Cool dry room", "Warm or damp (shed, greenhouse)"].every(k => S.html().indexOf(k) > 0));
  S.set("gdn-qn", "Freezer box"); S.set("gdn-qk", "freezer"); S.ctx.gdnPlaceSave();
  ok("Save: ONE record garden/seedplaces/<id> {name, kind}", S.writes.length === 1 && /^garden\/seedplaces\/k[a-z0-9]+$/.test(S.writes[0].path) && JSON.stringify(S.writes[0].val) === '{"name":"Freezer box","kind":"freezer"}');
  const pid = S.writes[0].path.split("/")[2];
  S.writes.length = 0;
  S.ctx.gdnPlaceAsk(); S.set("gdn-qn", ""); S.set("gdn-qk", "room"); S.ctx.gdnPlaceSave();
  ok("no name: nothing saved", S.writes.length === 0 && /Give the place a name/.test(S.txt()));
  S.ctx.gdnPlaceNo();
  S.T.setData(Object.assign(clone(S.T.data()), { seeds: { a: pkt("carrot", 2026, pid) } })); S.T.draw();
  S.ctx.gdnPlaceRemove(pid);
  ok("a place a packet uses can't be removed", S.writes.length === 0);
  S.T.setData(Object.assign(clone(S.T.data()), { seeds: {} })); S.T.draw();
  S.ctx.gdnPlaceRemove(pid);
  ok("an unused one can: ONE remove, with ↩ Undo", S.writes.length === 1 && S.writes[0].op === "remove" && S.T.undo() && S.T.undo().path === "garden/seedplaces/" + pid);
  ok("no place kind is preset or named for any family: nothing exists until they add it", JSON.stringify(ready({}).T.data().seedplaces) === "{}");
}

console.log("\n# the thaw line on This week, and the crop card");
{
  const d = { picks: pick("onion-bulb", "carrot"), place: { pack: "nc-central", has: { shelf: true } }, seedplaces: PLACES, seeds: { a: pkt("onion-bulb", 2026, "k2"), b: pkt("carrot", 2026, "k1") } };
  const S = ready(d, { today: "2027-02-03" });
  S.ctx.gdnSec("week");
  const t = S.txt();
  ok("a sowing line for a crop with seed in the freezer: 'Seed is in the freezer — let the jar warm to room temperature before you open it'", /Onions, bulb.{0,400}Seed is in the freezer — let the jar warm to room temperature before you open it/.test(t), t.slice(0, 1500));
  ok("a crop kept in a room gets no thaw line", (t.match(/let the jar warm/g) || []).length === (t.match(/Onions, bulb/g) || []).filter(Boolean).length && !/Carrots[^🧊]{0,200}let the jar warm/.test(t));
  S.T.setData(Object.assign(clone(d), { seeds: { a: pkt("onion-bulb", 2026, "k3") } })); S.ctx.gdnSec("week");
  ok("fridge: 'Seed is in the fridge'", /Seed is in the fridge — let the jar warm/.test(S.txt()));
  S.T.setData(Object.assign(clone(d), { seeds: { a: pkt("onion-bulb", 2026, "k2", { left: "empty" }) } })); S.ctx.gdnSec("week");
  ok("an empty freezer packet: no thaw line", !/let the jar warm/.test(S.txt()));
  S.T.setData(d); S.ctx.gdnOpen("onion-bulb");
  ok("the crop card: one read-only line 'Seeds: 1 packet ›' that jumps to the Seeds tab, and no add or edit there", /🫘 Seeds: 1 packet ›/.test(S.txt()) && /gdnSec\(&#39;seeds&#39;\)|gdnSec\('seeds'\)/.test(S.html()) && !/gdnSeedAdd|gdnSeedEdit|gdnSeedLeft|gdnSeedRemove/.test(S.html()));
  S.ctx.gdnOpen("tomato");
  ok("a crop with no packet: 'Seeds: none on hand ›'", /🫘 Seeds: none on hand ›/.test(S.txt()));
}

console.log("\n# the write door: only these paths, one record or one field, Mom or Dad, never a kid");
{
  const S = ready({ seeds: { a: pkt("carrot", 2026, "") } });
  const put = (p, v) => { S.writes.length = 0; const r = S.T.put(p, v); return r && S.writes.length === 1; };
  ok("garden/seeds/<id> · /left · /test · seedplaces/<id> · seedneed/<crop> are accepted",
    put("garden/seeds/s1", pkt("tomato", 2026, "")) && put("garden/seeds/a/left", "some") && put("garden/seeds/a/test", { day: "2026-12-01", n: 9 }) && put("garden/seedplaces/k9", { name: "Box", kind: "room" }) && put("garden/seedneed/tomato", { gr: "g1", ts: 1 }));
  const refused = [["garden/seeds", {}], ["garden/seeds/a/variety", "x"], ["garden/seeds/a/left/x", "some"], ["garden/seedplaces", {}], ["garden/seedneed", {}], ["garden/seedneed/Tomato!", { gr: "g", ts: 1 }],
    ["garden/seeds/zz/left", "some"], ["garden/seeds/a/left", "half"], ["garden/seeds/a/test", { day: "x", n: 3 }], ["garden/seeds/a/test", { day: "2026-12-01", n: 11 }], ["garden/seedplaces/k1", { name: "Box", kind: "attic" }],
    ["garden/seedplaces/k1", { name: " ", kind: "room" }], ["garden/seeds/s2", { crop: "tomato", left: "full" }], ["garden/seedneed/tomato", { ts: 1 }], ["kitchen/grocery/items/g1", { name: "x" }], ["garden", {}], ["garden/seedstuff/x", {}]];
  const let_ = refused.filter(([p, v]) => { S.writes.length = 0; return S.T.put(p, v) || S.writes.length; });
  ok("everything else is refused (whole nodes, other fields, bad values, a field on a packet that isn't there, the Shopping List's own records)", let_.length === 0, let_.map(x => x[0]));
  ok("the Mom-only paths still don't include the seed records (Dad can do everything here)", !S.T.MOM.test("garden/seeds/a") && !S.T.MOM.test("garden/seedplaces/k1") && !S.T.MOM.test("garden/seedneed/tomato"));
}
{
  const D = ready({ picks: pick("tomato"), place: { pack: "nc-central", has: { shelf: true } }, seeds: { a: pkt("carrot", 2026, "") } }, { mom: false, kiosk: true, role: "dad" });
  ok("Dad's own link: the 🫘 Seeds tab is there", D.T.role() === "dad" && /🫘 Seeds/.test(D.html()));
  D.ctx.gdnSeedLeft("a", "empty"); D.ctx.gdnSeedShop("tomato");
  D.ctx.gdnPlaceAsk(); D.set("gdn-qn", "Fridge drawer"); D.set("gdn-qk", "fridge"); D.ctx.gdnPlaceSave();
  ok("Dad changes how much is left, sends a line to the list, names a place", D.writes.map(w => w.path.split("/").slice(0, 2).join("/")).join() === "garden/seeds,garden/seedneed,garden/seedplaces" && D.gr.some(g => g[0] === "create"), D.writes);
}
{
  const K = boot({ mom: false });
  K.open();
  ok("a kid's device (or the TV): the page is locked and nothing is read", /Mom and Dad only/.test(K.html()) && K.listens.length === 0);
  K.T.setData({ seeds: { a: pkt("carrot", 2026, "") }, picks: pick("tomato") });
  const r = [K.T.put("garden/seeds/b", pkt("tomato", 2026, "")), K.T.put("garden/seeds/a/left", "empty"), K.T.put("garden/seedplaces/k1", { name: "Box", kind: "room" }), K.T.put("garden/seedneed/tomato", { gr: "g1", ts: 1 })];
  K.ctx.gdnSeedLeft("a", "empty"); K.ctx.gdnSeedShop("tomato"); K.ctx.gdnSeedAdd(); K.ctx.gdnSeedRemove("a");
  ok("… and even a direct call writes nothing and sends nothing to the list", r.every(x => x === false) && K.writes.length === 0 && K.gr.length === 0);
}
{
  const S = ready({ seeds: { a: pkt("carrot", 2026, "") } }, { dry: true });
  S.ctx.gdnSeedLeft("a", "some");
  ok("?dryrun=1: the one door answers but writes nothing", S.writes.length === 0 && S.T.data().seeds.a.left === "some");
}

console.log("\n# tabs, names, words");
{
  const S = ready({});
  const tabs = S.html().match(/class="gdn-tab[^"]*" onclick="gdnSec\(&#39;(\w+)&#39;\)"/g) || S.html().match(/gdnSec\('(\w+)'\)">[^<]+<\/button>/g);
  ok("the tab order: This week · Crops · 🫘 Seeds · (🥕 Harvest, GARDENHARVESTPAGE 2026-12-03) · (💰 Money, GARDENMONEYHOOK 2026-12-03) · ⚙ My garden", /📅 This week<\/button><button[^>]*>🌱 Crops<\/button><button[^>]*>🫘 Seeds<\/button><button[^>]*>🥕 Harvest<\/button><button[^>]*>💰 Money<\/button><button[^>]*>⚙ My garden<\/button>/.test(S.html()));
  ok("every new window name starts with gdn and every new class with gdn-", /Object\.assign\(window,\{[\s\S]*gdnSeedAdd,gdnSeedEdit[\s\S]*gdnSeedOther,/.test(SRC) && !/class="(?!gdn-)[a-z]/.test(S.html().replace(/<nav\/>/, "")));
  ok("the Seeds code is a marked block, GARDENSEEDS_START … GARDENSEEDS_END, with her words and the date", SRC.indexOf("// GARDENSEEDS_START") > 0 && SRC.indexOf("// GARDENSEEDS_END") > SRC.indexOf("// GARDENSEEDS_START") && /GARDENSEEDS_START[^\n]*2026-12-02/.test(SRC) && /i do freeze my seeds/.test(SRC));
  ok("index.html is untouched by this tab: it never names the seed records", !/garden\/seed/.test(INDEX) && !/gdnSeed/.test(INDEX));
  const seedCode = SRC.slice(SRC.indexOf("// GARDENSEEDS_START"), SRC.indexOf("// GARDENSEEDS_END"));
  ok("no family's names, towns or ZIPs in the Seeds code", !/\b(Howe|Lincoln|Ellis|Lucy|Julian|Adrienne|Spencer|Salisbury|28159|28144)\b/.test(seedCode));
  ok("the Seeds code writes only through put() — no db.ref of its own", !/db\.ref|\.set\(|\.update\(/.test(seedCode.replace(/put\(/g, "")));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
