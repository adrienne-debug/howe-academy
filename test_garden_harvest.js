// 🌱 GARDENHARVEST — the checker for the Garden's Harvest log (gardenharvest.js; PLAN_garden_2026-12-01.md §4.1, §4.10, §4.11,
// §4.13, §4.14, plan step 8). Her working answer to Q10: quick units (a count, "a bowl", pounds) and the value from a price list
// she can edit; Harvest → pantry is her tap; "dad can too"; a worked-out number says so; Remove has Undo.
// The pure parts first; then, at the end, the page itself (garden.js's GARDENHARVESTPAGE hook) in a sandbox:
//   · the record: recOk / putOk accept what the form makes and refuse everything else (no Mom or Dad, a bad id, a bad unit or
//     number, a day after today, a picker not in the family's list, a planting of another crop, an unknown field); every write
//     the file plans (log, change, remove, undo, pantry, price) passes putOk;
//   · two taps: the crop, then Save — the form's defaults (1, the unit last used, today, whoever is logged in) make a record;
//   · the crop chooser: growing now first, then the family's ticked crops, then every other crop (own crops included);
//   · the first-picking offer: offered for a planting with no first picking, never written by the file itself;
//   · the pantry: panAdd is called only on the tap, never in a dry run, never when the Kitchen isn't there, never twice; a count
//     adds that many, a bowl adds the item with no number; the pantry field is written once, after panAdd took it;
//   · this year: per crop in the units logged (a bowl never becomes pounds), "about $" only where the unit has a price, "no
//     price set" otherwise, spent shown only when handed in;
//   · the HTML: plain words, escaped names, the family's own people only, no buttons without Mom or Dad, only gdnHv handlers;
//   · purity (no clock, database, network, storage, timers), registration, one marked block, no family's names;
//   · the page: the tab bar, the file and both listeners only on 🥕 Harvest, log / change / remove / Undo, → Pantry once, a price,
//     Dad can, a kid's device nothing, dry run nothing (and no panAdd), 🥕 Picked some on Growing now, own crops by name.
//   run: node test_garden_harvest.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const FILE = path.join(__dirname, "gardenharvest.js");
const RAW = fs.readFileSync(FILE, "utf8");
const GSRC = fs.readFileSync(path.join(__dirname, "garden.js"), "utf8");
const ISRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const H = require(FILE);
const P = require(path.join(__dirname, "gardenpack_nc_central.js"));
const J = x => JSON.stringify(x);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const q = s => esc("'" + String(s).replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'");
const badge = s => '<span class="gdn-b ' + s + '">' + (s === "calc" ? "📐 worked out" : s) + "</span>";
const T = 1767000000000;   // a made-up ts
const TODAY = "2027-07-10";
// a made-up family: two kids (never a real family's names) and one own crop
const PEOPLE = [{ id: "wren", name: "Wren" }, { id: "otis", name: "Otis <b>" }];
const MY = { "my-abc123": { name: "Striped Zebra tomato", emoji: "🍅" } };
const crop = id => MY[id] || P.byId(id) || null;
const CROPS = P.crops.map(c => ({ id: c.id })).concat([{ id: "my-abc123" }]);
const PLANTINGS = () => ({
  ptom1: { crop: "tomato", year: 2027, season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2027-03-01", out: "2027-04-20" } },
  pcuc1: { crop: "cucumber", year: 2027, season: "spring", how: "seed", key: "seed-spring", did: { sown: "2027-05-01", first: "2027-06-28" } },
  pbn1: { crop: "snap-bean-bush", year: 2027, season: "spring", how: "seed", key: "seed-spring", did: { sown: "2027-05-01" } },
  pbn2: { crop: "snap-bean-bush", year: 2027, season: "spring", how: "seed", key: "seed-spring", did: { sown: "2027-05-15", out: "2027-05-15" } },
  pold: { crop: "pea-bush", year: 2027, season: "spring", how: "seed", key: "seed-spring", did: { sown: "2027-02-20", done: "2027-06-01" } }
});
const ctx0 = (o) => Object.assign({ can: true, me: "mom", today: TODAY, year: 2027, harvest: {}, prices: {}, plantings: PLANTINGS(),
  picks: { tomato: { on: true }, kale: { on: true }, "my-abc123": { on: true } }, crops: CROPS, crop, people: PEOPLE, esc, q, badge,
  form: null, msg: "", priceForm: null, priceMsg: "", offer: null, all: false, pantryOk: true }, o || {});
const rec = (o) => Object.assign({ crop: "tomato", qty: 2, unit: "bowl", iso: "2027-07-09", by: "mom", ts: T }, o || {});
const A = p => p.split("/");

console.log("\n── units and the record ──");
ok("the five plain units, in order: count · bowl · basket · pounds · bunches", J(H.UNITS.map(u => u[0])) === J(["count", "bowl", "basket", "lb", "bunch"]) && H.UNITS.every(u => u[1] && u[4]));
ok("amounts read plainly (and a bowl stays a bowl)", H.amount(1, "bowl") === "1 bowl" && H.amount(3, "bowl") === "3 bowls" && H.amount(2.5, "lb") === "2.5 pounds" && H.amount(6, "count") === "6 counted" && H.amount(1, "bunch") === "1 bunch");
ok("money: whole dollars plain, cents to two places", H.money(12) === "$12" && H.money(12.5) === "$12.50" && H.money(0.333) === "$0.33");
const C = ctx0();
ok("a plain record passes recOk", H.recOk(rec(), C));
ok("with a planting of the same crop and a pantry day it passes", H.recOk(rec({ planting: "ptom1", pantry: "2027-07-09" }), C));
[
  ["no crop", rec({ crop: "" })], ["a crop the page doesn't know", rec({ crop: "unobtainium" })], ["a crop id with capitals", rec({ crop: "Tomato" })],
  ["an unknown unit", rec({ unit: "cup" })], ["qty 0", rec({ qty: 0 })], ["qty negative", rec({ qty: -1 })], ["qty as text", rec({ qty: "2" })],
  ["a count that isn't whole", rec({ unit: "count", qty: 2.5 })], ["qty with 3 decimals", rec({ qty: 1.234 })], ["qty too big", rec({ qty: 10000 })],
  ["a day after today", rec({ iso: "2027-07-11" })], ["a day that isn't a day", rec({ iso: "2027-02-30" })], ["a picker not in the family", rec({ by: "zed" })],
  ["a picker with capitals", rec({ by: "Mom" })], ["no ts", rec({ ts: 0 })], ["a bad pantry day", rec({ pantry: true })],
  ["a planting that isn't there", rec({ planting: "pnope" })], ["a planting of another crop", rec({ planting: "pcuc1" })],
  ["an unknown field", rec({ note: "hi" })], ["a null field", rec({ planting: null })], ["an array", [1, 2]]
].forEach(([n, r]) => ok("recOk refuses " + n, !H.recOk(r, C), r));
ok("an old line keeps a picker who has since left the list (oldBy)", H.recOk(rec({ by: "kit" }), Object.assign({}, C, { oldBy: "kit" })) && !H.recOk(rec({ by: "kit" }), C));
ok("own crops are crops too", H.recOk(rec({ crop: "my-abc123" }), C));

console.log("\n── putOk: the write check garden.js will call ──");
ok("harvest/<hid>: a record, or null", H.putOk(A("garden/harvest/h-abc123"), rec(), C) && H.putOk(A("garden/harvest/h-abc123"), null, C));
ok("refused without Mom or Dad", !H.putOk(A("garden/harvest/h-abc123"), rec(), ctx0({ can: false })) && !H.putOk(A("garden/harvest/h-abc123"), null, ctx0({ can: false })));
ok("refused: a bad id (capitals, no h-, too short, a slash trick)", ["H-abc123", "abc123", "h-ab", "h-abc_12", "h-abc123/qty"].every(id => !H.putOk(A("garden/harvest/" + id), rec(), C)));
ok("refused: a bad record", !H.putOk(A("garden/harvest/h-abc123"), rec({ unit: "cup" }), C));
const C2 = ctx0({ harvest: { "h-abc123": rec() } });
ok("harvest/<hid>/pantry: a day, once, on a line that is there", H.putOk(A("garden/harvest/h-abc123/pantry"), TODAY, C2)
  && !H.putOk(A("garden/harvest/h-zzz999/pantry"), TODAY, C2)
  && !H.putOk(A("garden/harvest/h-abc123/pantry"), TODAY, ctx0({ harvest: { "h-abc123": rec({ pantry: "2027-07-09" }) } }))
  && !H.putOk(A("garden/harvest/h-abc123/pantry"), true, C2) && !H.putOk(A("garden/harvest/h-abc123/pantry"), null, C2)
  && !H.putOk(A("garden/harvest/h-abc123/pantry"), "2027-07-11", C2));
ok("no other field of a line can be written alone", ["qty", "unit", "iso", "by", "crop"].every(f => !H.putOk(A("garden/harvest/h-abc123/" + f), "x", C2)));
ok("money/prices/<crop>: {p, unit} or null", H.putOk(A("garden/money/prices/tomato"), { p: 2.5, unit: "lb" }, C) && H.putOk(A("garden/money/prices/my-abc123"), { p: 1, unit: "bowl" }, C) && H.putOk(A("garden/money/prices/tomato"), null, C));
[["p 0", { p: 0, unit: "lb" }], ["p negative", { p: -1, unit: "lb" }], ["p as text", { p: "2", unit: "lb" }], ["p over 1000", { p: 1001, unit: "lb" }],
  ["a third of a cent", { p: 2.333, unit: "lb" }], ["an unknown unit", { p: 2, unit: "kg" }], ["an extra field", { p: 2, unit: "lb", ts: T }], ["no unit", { p: 2 }]]
  .forEach(([n, v]) => ok("a price is refused: " + n, !H.putOk(A("garden/money/prices/tomato"), v, C), v));
ok("a price for a bad crop id, or without Mom or Dad, is refused", !H.putOk(A("garden/money/prices/Tomato"), { p: 2, unit: "lb" }, C) && !H.putOk(A("garden/money/prices/tomato"), { p: 2, unit: "lb" }, ctx0({ can: false })));
ok("nothing else under garden/ or money/ passes", ["garden/money/receipts/r1", "garden/money/prices", "garden/harvest", "garden/plantings/ptom1/did/first", "kitchen/pantry/x"].every(p => !H.putOk(A(p), { p: 2, unit: "lb" }, C) && !H.putOk(A(p), rec(), C)));

console.log("\n── two taps: the crop, then Save ──");
{
  const F = ctx0({ form: { hid: "new", crop: "cucumber" } });
  const html = H.pageHTML(F);
  ok("the form opens with 1, the unit last used (a bowl when none), today, and whoever is logged in", /id="gdn-hvq"[^>]*value="1"/.test(html) && /id="gdn-hvd" value="2027-07-10" max="2027-07-10"/.test(html) && /<option value="mom" selected>Mom/.test(html) && /aria-pressed="true" onclick="gdnHvUnit\(&#39;bowl&#39;\)"/.test(html), html.slice(0, 900));
  // what the page reads from those boxes, untouched: tap 2 = Save
  const r = H.savePlan(F, { crop: "cucumber", qty: "1", unit: "bowl", iso: TODAY, by: "mom" }, "h-new0001", T);
  ok("Save makes one whole record at garden/harvest/<hid>", r.path === "garden/harvest/h-new0001" && J(r.val) === J({ crop: "cucumber", qty: 1, unit: "bowl", iso: TODAY, by: "mom", ts: T, planting: "pcuc1" }) && H.putOk(A(r.path), r.val, F), r);
  ok("…its ↩ Undo removes it (no val)", r.undo.path === r.path && !("val" in r.undo) && /1 bowl of Cucumbers, Jul 10/.test(r.undo.text), r.undo);
  ok("…cucumbers already have a first picking marked: no offer", r.offer === null);
  const bare = H.savePlan(F, { qty: "1", iso: TODAY, by: "mom" }, "h-new0011", T);
  ok("no crop or unit handed in: Save uses the crop and the unit the form showed", !bare.err && bare.val.crop === "cucumber" && bare.val.unit === "bowl", bare);
  const tapped = H.savePlan(ctx0({ form: { hid: "new", crop: "cucumber", unit: "count" } }), { qty: "4", iso: TODAY, by: "mom" }, "h-new0012", T);
  ok("…and the unit chip she tapped", tapped.val.unit === "count" && tapped.val.qty === 4);
  const D = ctx0({ form: { hid: "new", crop: "cucumber" }, me: "dad" });
  ok("on Dad's link the picker defaults to Dad", /<option value="dad" selected>Dad/.test(H.pageHTML(D)));
  const L = ctx0({ form: { hid: "new", crop: "tomato" }, harvest: { "h-a00001": rec({ unit: "lb", iso: "2027-07-01" }), "h-a00002": rec({ unit: "count", qty: 4, iso: "2027-07-08" }) } });
  ok("the unit last used for that crop is chosen (newest day wins)", /aria-pressed="true" onclick="gdnHvUnit\(&#39;count&#39;\)"/.test(H.pageHTML(L)));
}
{
  const F = ctx0({ form: { hid: "new", crop: "tomato" } });
  const r = H.savePlan(F, { crop: "tomato", qty: "3", unit: "count", iso: "2027-07-09", by: "wren" }, "h-new0002", T);
  ok("one tomato planting still growing: the picking is linked to it", r.val.planting === "ptom1" && r.val.by === "wren" && r.val.qty === 3);
  ok("it has no first picking yet: the file OFFERS to mark it (path, the same day), it writes nothing", r.offer && r.offer.path === "garden/plantings/ptom1/did/first" && r.offer.val === "2027-07-09" && /first picking/.test(r.offer.text) && /Jul 9/.test(r.offer.text), r.offer);
  const html = H.pageHTML(Object.assign({}, F, { form: null, offer: r.offer }));
  ok("the offer shows Yes / Not now", /gdnHvFirstYes\(\)/.test(html) && /gdnHvFirstNo\(\)/.test(html) && /Yes, mark it/.test(html));
  ok("a finished planting gets no offer, nor a planting that has its first picking", H.firstOffer(F, rec({ crop: "pea-bush", planting: "pold" })) === null && H.firstOffer(F, rec({ crop: "cucumber", planting: "pcuc1" })) === null && H.firstOffer(F, rec()) === null);
}
{
  const F = ctx0({ form: { hid: "new", crop: "snap-bean-bush" } });
  const html = H.pageHTML(F);
  ok("two bean plantings: the form asks which, likeliest first (planted out), with \"Not one of these\"", /id="gdn-hvp"/.test(html) && html.indexOf('value="pbn2"') < html.indexOf('value="pbn1"') && /Not one of these/.test(html));
  const a = H.savePlan(F, { crop: "snap-bean-bush", qty: "1", unit: "basket", iso: TODAY, by: "otis", planting: "pbn1" }, "h-new0003", T);
  const b = H.savePlan(F, { crop: "snap-bean-bush", qty: "1", unit: "basket", iso: TODAY, by: "otis", planting: "" }, "h-new0004", T);
  const c = H.savePlan(F, { crop: "snap-bean-bush", qty: "1", unit: "basket", iso: TODAY, by: "otis" }, "h-new0005", T);
  ok("…the one chosen is kept; \"Not one of these\" links none; with no chooser and two plantings none is guessed", a.val.planting === "pbn1" && !("planting" in b.val) && !("planting" in c.val) && b.offer === null);
  const x = H.savePlan(F, { crop: "snap-bean-bush", qty: "1", unit: "basket", iso: TODAY, by: "otis", planting: "pcuc1" }, "h-new0006", T);
  ok("…a planting of another crop is refused", !!x.err, x);
  const k = H.savePlan(ctx0({ form: { hid: "new", crop: "kale" } }), { crop: "kale", qty: "2", unit: "bunch", iso: TODAY, by: "mom" }, "h-new0007", T);
  ok("a crop with no planting logs fine, with no planting and no offer", !k.err && !("planting" in k.val) && k.offer === null);
}
[
  [{ qty: "" }, /how much/], [{ qty: "abc" }, /how much/], [{ qty: "0" }, /how much/], [{ qty: "2.5", unit: "count" }, /whole number/],
  [{ qty: "1.234" }, /two numbers/], [{ qty: "10000" }, /more than/], [{ unit: "cup" }, /measured/], [{ iso: "" }, /day/],
  [{ iso: "2027-07-11" }, /hasn't come/], [{ by: "zed" }, /who picked/], [{ crop: "Bad Crop" }, /crop/], [{ crop: "unobtainium" }, /crop/]
].forEach(([v, re]) => {
  const r = H.savePlan(ctx0({ form: { hid: "new", crop: "kale" } }), Object.assign({ crop: "kale", qty: "1", unit: "bowl", iso: TODAY, by: "mom" }, v), "h-new0008", T);
  ok("Save says what's wrong, in plain words: " + J(v), r.err && re.test(r.err) && !r.path, r);
});
ok("half a bowl and 1.25 pounds are fine; \"$\" and spaces are ignored", H.fromForm({ crop: "kale", qty: "0.5", unit: "bowl", iso: TODAY, by: "mom" }, null, ctx0({ ts: T })).rec.qty === 0.5 && H.fromForm({ crop: "kale", qty: " 1.25 ", unit: "lb", iso: TODAY, by: "mom" }, null, ctx0({ ts: T })).rec.qty === 1.25);
ok("Save without Mom or Dad writes nothing", !!H.savePlan(ctx0({ can: false, form: { hid: "new", crop: "kale" } }), { crop: "kale", qty: "1", unit: "bowl", iso: TODAY, by: "mom" }, "h-new0009", T).err);
ok("Save with a bad new id, or an id already taken, writes nothing", !!H.savePlan(ctx0({ form: { hid: "new" } }), { crop: "kale", qty: "1", unit: "bowl", iso: TODAY, by: "mom" }, "bad", T).err
  && !!H.savePlan(ctx0({ form: { hid: "new" }, harvest: { "h-new0010": rec() } }), { crop: "kale", qty: "1", unit: "bowl", iso: TODAY, by: "mom" }, "h-new0010", T).err);

console.log("\n── change and remove, with Undo ──");
{
  const old = rec({ planting: "ptom1", pantry: "2027-07-09" });
  const F = ctx0({ harvest: { "h-old0001": old }, form: { hid: "h-old0001" } });
  const html = H.pageHTML(F);
  ok("✏️ Change opens the line's own form in its place, filled in", /id="gdn-hvq"[^>]*value="2"/.test(html) && /id="gdn-hvd" value="2027-07-09"/.test(html) && /aria-pressed="true" onclick="gdnHvUnit\(&#39;bowl&#39;\)"/.test(html) && !/another crop<\/button>/.test(html));
  const r = H.savePlan(F, { crop: "tomato", qty: "3", unit: "bowl", iso: "2027-07-09", by: "mom" }, "h-ignored", T + 5);
  ok("saving writes the whole record at the same path, keeping pantry and planting", r.path === "garden/harvest/h-old0001" && r.val.qty === 3 && r.val.pantry === "2027-07-09" && r.val.planting === "ptom1" && r.val.ts === T + 5 && H.putOk(A(r.path), r.val, F), r);
  ok("…its ↩ Undo puts the old record back (and that passes putOk); no first-picking offer on a change", J(r.undo.val) === J(old) && H.putOk(A(r.undo.path), r.undo.val, F) && r.offer === null);
  const kid = H.savePlan(ctx0({ harvest: { "h-old0002": rec({ by: "kit" }) }, form: { hid: "h-old0002" } }), { crop: "tomato", qty: "1", unit: "bowl", iso: "2027-07-09", by: "kit" }, "", T);
  ok("a line picked by someone no longer in the list can still be changed, keeping them", !kid.err && kid.val.by === "kit" && H.putOk(A(kid.path), kid.val, ctx0({ harvest: { "h-old0002": rec({ by: "kit" }) } })), kid);
  const gone = H.savePlan(ctx0({ form: { hid: "h-gone001" } }), { crop: "tomato", qty: "1", unit: "bowl", iso: TODAY, by: "mom" }, "", T);
  ok("changing a line that was removed elsewhere writes nothing", !!gone.err);
  const R = H.removePlan(F, "h-old0001");
  ok("🗑 Remove: the record goes; ↩ Undo puts the same record back", R.path === "garden/harvest/h-old0001" && R.val === null && J(R.undo.val) === J(old) && H.putOk(A(R.path), R.val, F) && H.putOk(A(R.undo.path), R.undo.val, F) && /Removed Tomatoes, 2 bowls on Jul 9/.test(R.undo.text), R);
  ok("Remove without Mom or Dad, or of a line that isn't there, plans nothing", H.removePlan(ctx0({ can: false, harvest: { "h-old0001": old } }), "h-old0001") === null && H.removePlan(F, "h-nope001") === null);
}

console.log("\n── the crop chooser ──");
{
  const C3 = ctx0();
  const O = H.cropOrder(C3);
  ok("growing now first (picked from, then planted out, then only started), finished ones left out", J(O.growing) === J(["cucumber", "snap-bean-bush", "tomato"]) && J(H.cropOrder(ctx0({ plantings: { pa: PLANTINGS().pbn1, pb: PLANTINGS().ptom1 } })).growing) === J(["tomato", "snap-bean-bush"]), O.growing);
  ok("then the family's ticked crops not already growing — own crops included", J(O.mine) === J(["kale", "my-abc123"]), O.mine);
  ok("then every other crop, once each (the finished peas are here, nothing repeats)", O.rest.indexOf("pea-bush") >= 0 && O.rest.indexOf("tomato") < 0 && O.rest.indexOf("kale") < 0 && new Set(O.growing.concat(O.mine, O.rest)).size === O.growing.length + O.mine.length + O.rest.length && O.rest.length === CROPS.length - 5);
  const html = H.pageHTML(C3);
  ok("on screen: 🌱 Growing now chips, Your crops chips, and an Another crop list", html.indexOf("Growing now") < html.indexOf("Your crops") && html.indexOf("Your crops") < html.indexOf("Another crop") && /gdnHvCrop\(&#39;cucumber&#39;\)/.test(html) && /<option value="pea-bush">/.test(html));
  const bare = H.pageHTML(ctx0({ plantings: {}, picks: {} }));
  ok("with nothing growing or ticked, it just asks which crop", /Which crop\?/.test(bare) && !/Growing now/.test(bare));
  ok("a planting or tick of a crop the page doesn't know is passed over", H.cropOrder(ctx0({ plantings: { px: { crop: "unobtainium", year: 2027, did: {} } }, picks: { gone: { on: true } } })).growing.length === 0);
}

console.log("\n── → Pantry: only on her tap ──");
{
  const mk = (o, H0) => ctx0(Object.assign({ harvest: H0 || { "h-cnt0001": rec({ unit: "count", qty: 4.0 }), "h-bwl0001": rec({ unit: "bowl", qty: 1.5 }), "h-bun0001": rec({ unit: "bunch", qty: 2 }) }, zoneFor: n => /Tomato/.test(n) ? "counter" : "" }, o || {}));
  const spy = () => { const s = { calls: [], writes: [] }; s.panAdd = function () { s.calls.push([].slice.call(arguments)); return "pid_" + s.calls.length; }; s.put = (p, v) => { s.writes.push([p, v]); return true; }; return s; };
  let s = spy(), r = H.pantrySend(mk(), "h-cnt0001", s);
  ok("a count: panAdd(name, the Kitchen's own place, that many, \"receipt\") — then ONE field, pantry = today", r.ok && J(s.calls) === J([["Tomatoes", "counter", 4, "receipt"]]) && J(s.writes) === J([["garden/harvest/h-cnt0001/pantry", TODAY]]) && /Tomatoes → pantry/.test(r.toast), [s, r]);
  s = spy(); r = H.pantrySend(mk(), "h-bwl0001", s);
  ok("a bowl: panAdd(name, place) with no number — a bowl is never turned into a count", r.ok && J(s.calls) === J([["Tomatoes", "counter"]]) && s.calls[0].length === 2, s.calls);
  s = spy(); H.pantrySend(mk({ zoneFor: () => "household" }), "h-bun0001", s);
  ok("bunches add that many; a place that isn't a food place falls back to produce", J(s.calls) === J([["Tomatoes", "produce", 2, "receipt"]]), s.calls);
  s = spy(); H.pantrySend(mk({ zoneFor: undefined }), "h-bwl0001", s);
  ok("no place guess from the Kitchen → produce", s.calls[0][1] === "produce");
  s = spy(); H.pantrySend(mk({}, { "h-cnt0002": rec({ unit: "count", qty: 3 }) }), "h-cnt0002", s);
  ok("a count is a whole number already (ceil keeps it)", s.calls[0][2] === 3);
  s = spy(); r = H.pantrySend(mk({ dry: true }), "h-cnt0001", s);
  ok("dry run: panAdd is NOT called (it writes kitchen/pantry whenever db is there), nothing is written, and it says so", !r.ok && s.calls.length === 0 && s.writes.length === 0 && /Dry run/.test(r.msg), r);
  s = spy(); r = H.pantrySend(mk({ pantryOk: false }), "h-cnt0001", s);
  ok("Kitchen not on this device: nothing called or written", !r.ok && s.calls.length === 0 && s.writes.length === 0, r);
  s = spy(); r = H.pantrySend(mk({ can: false }), "h-cnt0001", s);
  ok("no Mom or Dad: nothing called or written", !r.ok && s.calls.length === 0 && s.writes.length === 0);
  s = spy(); r = H.pantrySend(mk({}, { "h-sent001": rec({ pantry: "2027-07-09" }) }), "h-sent001", s);
  ok("a line already sent is never sent twice", !r.ok && s.calls.length === 0 && /already/.test(r.msg));
  s = spy(); r = H.pantrySend(mk(), "h-nope001", s);
  ok("a line that isn't there: nothing", !r.ok && s.calls.length === 0);
  s = spy(); s.panAdd = function () { s.calls.push(1); return null; }; r = H.pantrySend(mk(), "h-cnt0001", s);
  ok("panAdd didn't take it: the pantry field is not written, and it says try again", !r.ok && s.writes.length === 0 && /try again/.test(r.msg));
  s = spy(); s.panAdd = function () { throw new Error("x"); }; r = H.pantrySend(mk(), "h-cnt0001", s);
  ok("panAdd throwing is caught: nothing written", !r.ok && s.writes.length === 0);
  r = H.pantrySend(mk(), "h-cnt0001", { put: () => true });
  ok("no panAdd function handed in: nothing sent", !r.ok);
  // the page mirrors its writes at once, so a second tap sees the field
  const live = mk(); s = spy(); s.put = (p, v) => { s.writes.push([p, v]); live.harvest["h-cnt0001"].pantry = v; return true; };
  H.pantrySend(live, "h-cnt0001", s); H.pantrySend(live, "h-cnt0001", s);
  ok("two quick taps: one panAdd, one write", s.calls.length === 1 && s.writes.length === 1);
  const html = H.pageHTML(mk());
  ok("the 🥫 → Pantry button shows on a line not yet sent", (html.match(/gdnHvPantry\(/g) || []).length === 3);
  ok("…and is not shown at all when the Kitchen isn't on this device", !/gdnHvPantry\(/.test(H.pageHTML(mk({ pantryOk: false }))));
  const sent = H.pageHTML(mk({}, { "h-sent001": rec({ pantry: "2027-07-09" }) }));
  ok("a sent line says 🥫 in the pantry, with no button", /in the pantry Jul 9/.test(sent) && !/gdnHvPantry\(/.test(sent));
  { const code = RAW.replace(/\/\/[^\n]*/g, "");
  ok("pantrySend is the only caller of panAdd in the file (the one it is handed), and nothing in the file calls pantrySend", (code.match(/panAdd\(/g) || []).length === 2 && (code.match(/fns\.panAdd\(/g) || []).length === 2 && !/pantrySend\(/.test(code.replace(/function pantrySend\(/, ""))); }
}

console.log("\n── prices ──");
{
  const F = ctx0();
  const r = H.pricePlan(F, "tomato", { p: "$2.50", unit: "lb" });
  ok("a typed price ($ and all) makes {p, unit} at garden/money/prices/<crop>", r.path === "garden/money/prices/tomato" && J(r.val) === J({ p: 2.5, unit: "lb" }) && H.putOk(A(r.path), r.val, F) && !("val" in r.undo) && /\$2\.50 a pound/.test(r.undo.text), r);
  const F2 = ctx0({ prices: { tomato: { p: 2, unit: "lb" } } });
  const c = H.pricePlan(F2, "tomato", { p: "3", unit: "bowl" });
  ok("changing a price: ↩ Undo puts the old one back", J(c.undo.val) === J({ p: 2, unit: "lb" }) && H.putOk(A(c.undo.path), c.undo.val, F2));
  [[{ p: "", unit: "lb" }, /Type a price/], [{ p: "abc", unit: "lb" }, /Type a price/], [{ p: "0", unit: "lb" }, /Type a price/], [{ p: "1001", unit: "lb" }, /too big/],
    [{ p: "2.333", unit: "lb" }, /cents/], [{ p: "2", unit: "kg" }, /what the price is for/]]
    .forEach(([v, re]) => { const x = H.pricePlan(F, "tomato", v); ok("a price is explained, not saved: " + J(v), x.err && re.test(x.err) && !x.path, x); });
  ok("no price without Mom or Dad, or for a crop the page doesn't know", !!H.pricePlan(ctx0({ can: false }), "tomato", { p: "2", unit: "lb" }).err && !!H.pricePlan(F, "unobtainium", { p: "2", unit: "lb" }).err);
  const R = H.priceRemovePlan(F2, "tomato");
  ok("taking a price away: null, and ↩ Undo puts it back", R.val === null && J(R.undo.val) === J({ p: 2, unit: "lb" }) && H.putOk(A(R.path), null, F2) && H.priceRemovePlan(F, "tomato") === null);
  ok("nothing is preloaded: the file holds no price numbers for any crop", !/\bp\s*:\s*\d/.test(RAW.replace(/\/\/[^\n]*/g, "")) && !/prices\s*[:=]\s*\{/.test(RAW));
}

console.log("\n── this year so far ──");
{
  const HV = {
    "h-y000001": rec({ crop: "tomato", unit: "bowl", qty: 2, iso: "2027-07-01" }),
    "h-y000002": rec({ crop: "tomato", unit: "bowl", qty: 1, iso: "2027-07-05" }),
    "h-y000003": rec({ crop: "tomato", unit: "lb", qty: 2.5, iso: "2027-07-06" }),
    "h-y000004": rec({ crop: "cucumber", unit: "count", qty: 6, iso: "2027-07-02" }),
    "h-y000005": rec({ crop: "kale", unit: "bunch", qty: 3, iso: "2027-06-20" }),
    "h-y000006": rec({ crop: "tomato", unit: "lb", qty: 40, iso: "2026-08-01" })   // last year: not this year's sum
  };
  const F = ctx0({ harvest: HV, prices: { tomato: { p: 3, unit: "lb" }, cucumber: { p: 0.75, unit: "count" }, kale: { p: 2, unit: "lb" } } });
  const S = H.yearSum(F);
  const t = S.rows.find(r => r.crop === "tomato"), cu = S.rows.find(r => r.crop === "cucumber"), k = S.rows.find(r => r.crop === "kale");
  ok("per crop, in the units logged: tomatoes 3 bowls and 2.5 pounds (never one turned into the other)", J(t.units) === J([["bowl", 3], ["lb", 2.5]]), t);
  ok("last year's picking is not in this year's sum", t.units.find(x => x[0] === "lb")[1] === 2.5);
  ok("about $ only for the lines in the price's unit: tomatoes 2.5 lb × $3 = $7.50 (the bowls aren't counted)", t.value === 7.5 && J(t.other) === J(["bowl"]));
  ok("cucumbers 6 × $0.75 = $4.50; kale's price is per pound but it was logged in bunches → not counted", cu.value === 4.5 && k.value === null);
  ok("the total adds only what has a value: $12", S.total === 12 && S.priced === 2 && S.unpriced === 1, S);
  const html = H.sumHTML(F);
  ok("on screen: \"About $12 of food\" marked 📐 worked out, from the prices you set", /About \$12 of food/.test(html) && /📐 worked out/.test(html) && /From the prices you set; crops with no price aren't counted\./.test(html), html.slice(0, 600));
  ok("the tomato line says the bowls aren't counted, and why", /the bowls aren&#39;t counted: the price is per pound/.test(html));
  ok("kale says its price is per pound and nothing was logged that way", /\$2 a pound — nothing logged that way yet/.test(html));
  const N = H.sumHTML(ctx0({ harvest: HV }));
  ok("no prices at all: each crop says \"No price set.\" and offers 💲 Set a price; no $ total", (N.match(/No price set\./g) || []).length === 3 && (N.match(/Set a price<\/button>/g) || []).length === 3 && !/About \$/.test(N));
  ok("spent shows only when the page hands a number in", !/Spent/.test(html) && /Spent \$245 on the garden this year/.test(H.sumHTML(Object.assign({}, F, { spent: 245 }))) && !/Spent/.test(H.sumHTML(Object.assign({}, F, { spent: "245" }))) && !/Spent/.test(H.sumHTML(Object.assign({}, F, { spent: NaN }))));
  ok("the price form: $ box and a per-unit list, Save / Cancel / take away", /id="gdn-hvpp"[^>]*value="3"/.test(H.sumHTML(Object.assign({}, F, { priceForm: "tomato" }))) && /<option value="lb" selected>a pound/.test(H.sumHTML(Object.assign({}, F, { priceForm: "tomato" }))) && /gdnHvPriceRemove\(&#39;tomato&#39;\)/.test(H.sumHTML(Object.assign({}, F, { priceForm: "tomato" }))));
  ok("a new price defaults to the unit that crop was logged in most usefully (its first unit)", /<option value="count" selected>each/.test(H.sumHTML(ctx0({ harvest: HV, priceForm: "cucumber" }))));
  const list = H.listHTML(F);
  ok("the list: this year's pickings, newest first, with who picked from the family's list", list.indexOf("Jul 6") < list.indexOf("Jul 5") && list.indexOf("Jul 5") < list.indexOf("Jun 20") && !/Aug 1/.test(list) && /picked by Mom/.test(list));
  ok("earlier years are kept, and it says so", /1 picking from earlier years is kept\./.test(list));
  const many = {}; for (let i = 0; i < 15; i++) many["h-m" + String(i).padStart(5, "0")] = rec({ iso: "2027-07-0" + (1 + (i % 9)) });
  ok("more than 12 lines: the rest fold behind Show all", (H.listHTML(ctx0({ harvest: many })).match(/class="gdn-line"/g) || []).length === 12 && /Show all 15/.test(H.listHTML(ctx0({ harvest: many }))) && (H.listHTML(ctx0({ harvest: many, all: true })).match(/class="gdn-line"/g) || []).length === 15);
}

console.log("\n── the screen: plain, safe, the family's own ──");
{
  const F = ctx0({ harvest: { "h-k000001": rec({ by: "otis" }), "h-k000002": rec({ by: "kit" }) }, form: { hid: "new", crop: "my-abc123" } });
  const html = H.pageHTML(F);
  ok("a kid's name comes from the family's list, escaped", /picked by Otis &lt;b&gt;/.test(html) && /<option value="otis">Otis &lt;b&gt;/.test(html) && !/Otis <b>/.test(html));
  ok("someone no longer in the list shows as \"someone\", never an id", /picked by someone/.test(html) && !/picked by kit/.test(html));
  ok("an own crop shows by its own name", /Striped Zebra tomato/.test(html));
  ok("no developer words on screen", !/undefined|null|NaN|\[object|harvest\/|garden\/|planting id|qty|unit:|lb\b(?![^<]*<\/option)/i.test(html.replace(/gdnHv[A-Za-z]+\([^)]*\)/g, "").replace(/(id|class|value|onclick|onchange|inputmode|role|aria-[a-z]+|style|max|maxlength|placeholder)="[^"]*"/g, "")), html.slice(0, 400));
  ok("a kid's device: 🔒 Mom and Dad only, nothing else", H.pageHTML(ctx0({ can: false })) === '<div class="gdn-empty">🔒 Mom and Dad only</div>');
  ok("no Change / Remove / Pantry / price buttons without Mom or Dad (list and sums)", !/gdnHv/.test(H.listHTML(ctx0({ can: false, harvest: { "h-k000001": rec() } })) + H.sumHTML(ctx0({ can: false, harvest: { "h-k000001": rec() } }))));
  ok("🥕 Picked some on This week: a button for Mom or Dad, nothing for anyone else", /gdnHvQuick\(&#39;tomato&#39;\)">🥕 Picked some/.test(H.quickBtnHTML(ctx0(), "tomato")) && H.quickBtnHTML(ctx0({ can: false }), "tomato") === "" && H.quickBtnHTML(ctx0(), "Bad Id") === "");
  const names = new Set((RAW.match(/\bgdn[A-Z][A-Za-z]*(?=\()/g) || []));
  ok("every handler the HTML calls is in HANDLERS, and every one starts gdnHv", [...names].every(n => H.HANDLERS.indexOf(n) >= 0) && H.HANDLERS.every(n => /^gdnHv[A-Z]/.test(n)) && H.HANDLERS.every(n => names.has(n)), [...names]);
  ok("form box ids are the gdn-hv… ones the page reads", ["gdn-hvq", "gdn-hvd", "gdn-hvb", "gdn-hvp", "gdn-hvpp", "gdn-hvpu"].every(id => RAW.indexOf('id="' + id + '"') >= 0));
  ok("🥕 is Harvest's mark; 🧺 stays with Spaces (the hub's call 2026-12-03)", !/🧺/.test(RAW) && /🥕 Log a picking/.test(H.pageHTML(ctx0())));
  ok("only garden.js's own classes are used; the file styles nothing", !/<style|\.gdn-[a-z-]+\s*\{/.test(RAW));
}

console.log("\n── purity and place ──");
{
  const code = RAW.replace(/\/\/[^\n]*/g, "");
  ok("pure: no clock, database, network, storage or timers", !/Date\.now|new Date\(\)|\bdb\.|firebase|fetch\(|XMLHttpRequest|localStorage|HA_LS|setTimeout|setInterval|document\.|_todayStr/.test(code));
  ok("pure: the file puts only HA_GARDEN_HARVEST on window, and no handler", (code.match(/window\.[A-Za-z_$]+\s*=(?!=)/g) || []).join() === "window.HA_GARDEN_HARVEST =" && !/Object\.assign\(window/.test(code));
  ok("one marked block: GARDENHARVEST_START … GARDENHARVEST_END", RAW.split("GARDENHARVEST_START").length === 2 && RAW.split("GARDENHARVEST_END").length === 2 && RAW.trim().endsWith("// GARDENHARVEST_END"));
  const w = {}; vm.runInNewContext(RAW, { window: w });
  ok("in a browser it registers window.HA_GARDEN_HARVEST with the same functions", w.HA_GARDEN_HARVEST && typeof w.HA_GARDEN_HARVEST.pageHTML === "function" && w.HA_GARDEN_HARVEST.version === 1);
  // no family's names: read the roster from family-config.js here, never typed into this test
  let roster = [];
  try { const fc = fs.readFileSync(path.join(__dirname, "family-config.js"), "utf8"); roster = (fc.match(/name:"([A-Z][a-z]+)"/g) || []).map(s => s.slice(6, -1)); } catch (e) {}
  ok("no family's names in the file (the deployment roster's names are absent)", roster.length > 0 && roster.every(n => RAW.indexOf(n) < 0), roster.length);
  ok("no ZIP code, town or family id in the file", !/\b\d{5}\b/.test(RAW.replace(/1e-6|1e-9/g, "")) && !/familyId|HA_IS_HOWE/.test(RAW));
  ok("hooked (GARDENHARVESTPAGE): garden.js loads it through FILES, one marked block; index.html never names it", /harvest:\{f:"gardenharvest\.js",ok:\(\)=>!!window\.HA_GARDEN_HARVEST\}/.test(GSRC) && GSRC.split("GARDENHARVESTPAGE_START").length === 2 && GSRC.split("GARDENHARVESTPAGE_END").length === 2 && ISRC.indexOf("gardenharvest") < 0);
  ok("garden.js's put() door (GD_OK) takes exactly the three paths", (() => { const m = GSRC.match(/const GD_OK=(\/.*\/);/); const re = m && eval(m[1]); return re && re.test("garden/harvest/h-abc123") && re.test("garden/harvest/h-abc123/pantry") && re.test("garden/money/prices/tomato") && re.test("garden/money/prices/my-abc123")
    && !re.test("garden/harvest/abc123") && !re.test("garden/harvest/h-abc123/qty") && !re.test("garden/money/prices") && !re.test("garden/money/receipts/r1") && !re.test("garden/money/prices/Tomato"); })());
  ok("garden.js already accepts the first-picking field this file offers (did/first)", (() => { const m = GSRC.match(/const GD_OK=(\/.*\/);/); const re = m && eval(m[1]); return re && re.test("garden/plantings/ptom1/did/first"); })());
  ok("the Kitchen's panAdd(name, zone, qty, mode) is the one this file calls", /function panAdd\(name,zone,qty,mode\)/.test(ISRC));
  ok("size: under 40 KB", Buffer.byteLength(RAW) < 40000, Buffer.byteLength(RAW));
}


// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// THE PAGE — garden.js's GARDENHARVESTPAGE hook, driven in a sandbox (a stub db that records writes and listeners, a stub document
// that records <script>s and keeps box values). Made-up family; panAdd is a spy; the clock is never read.
console.log("\n── the page: 🥕 Harvest on the Garden page ──");
function boot(o) {
  o = o || {};
  const S = { writes: [], listens: [], fns: {}, scripts: [], pan: [], mom: o.mom !== false, kiosk: !!o.kiosk, dry: !!o.dry, today: o.today || TODAY, kitchen: o.kitchen !== false };
  const nodes = {};
  const el = id => ({ id, tagName: "DIV", innerHTML: "", value: "", style: {}, focus() {}, appendChild() {}, contains() { return false; } });
  const document = { getElementById: id => nodes[id] || (nodes[id] = el(id)), createElement: t => { const e = el(t); e.tag = t; return e; },
    head: { appendChild: e => { if (e.tag === "script") S.scripts.push(e); } }, activeElement: null };
  const db = { ref(p) { const P = p === undefined ? "" : p; return {
    set(v) { S.writes.push({ op: "set", path: P, val: JSON.parse(JSON.stringify(v)) }); }, update(v) { S.writes.push({ op: "update", path: P }); },
    remove() { S.writes.push({ op: "remove", path: P }); }, on(ev, fn) { S.listens.push(P); S.fns[P] = fn; }, once() {} }; } };
  const LS = {};
  const ctx = { console: { log() {}, warn() {} }, Date, Math, JSON, document, db, _todayStr: () => S.today, _dryRun: () => S.dry, momHere: () => S.mom, _kioskD: () => S.kiosk,
    gwShowToast() {}, giftNowRepaint() {}, HA_LS: { getItem: k => (k in LS ? LS[k] : null), setItem: (k, v) => { LS[k] = String(v); } },
    tab: "moms-plan", mpSubView: "garden", location: { hostname: "localhost" },
    ROSTER_DEF: PEOPLE.map(p => ({ id: p.id, name: p.name })),
    areaOn: k => k !== "kitchen" || S.kitchen,
    grPlaceGuess: n => /Tomato/.test(n) ? "counter" : "fridge",
    panAdd: function () { S.pan.push([].slice.call(arguments)); return "pan" + S.pan.length; } };
  if (o.noPanAdd) delete ctx.panAdd;
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(GSRC, ctx, { filename: "garden.js" });
  S.ctx = ctx; S.T = ctx._gdTest; S.root = el("content"); S.nodes = nodes;
  S.load = () => { let n = 0; S.scripts.filter(e => !e.done).forEach(e => { e.done = true; n++; const f = e.src.split("?")[0]; vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), ctx, { filename: f }); if (e.onload) e.onload(); }); return n; };
  S.files = () => S.scripts.map(e => e.src.split("?")[0]);
  S.hv = () => S.files().filter(f => f === "gardenharvest.js").length;
  S.open = role => { ctx.renderGarden(S.root, "<nav/>", role); return S.root.innerHTML; };
  S.html = () => S.root.innerHTML;
  // what the browser would hold in the form's boxes: the values the page drew (two taps = no typing)
  S.boxes = () => { const h = S.html(); [["gdn-hvq"], ["gdn-hvd"], ["gdn-hvpp"]].forEach(([id]) => { const m = h.match(new RegExp('id="' + id + '"[^>]*value="([^"]*)"')); S.nodes[id] = Object.assign(el(id), { value: m ? m[1].replace(/&#39;/g, "'") : "" }); });
    [["gdn-hvb"], ["gdn-hvp"], ["gdn-hvpu"]].forEach(([id]) => { const i = h.indexOf('id="' + id + '"'); let v = ""; if (i >= 0) { const sel = h.slice(i, h.indexOf("</select>", i)); const m = sel.match(/<option value="([^"]*)" selected>/) || sel.match(/<option value="([^"]*)"/); v = m ? m[1] : ""; } S.nodes[id] = Object.assign(el(id), { value: v }); }); };
  S.serveAll = () => ["place", "picks", "dates", "plantings", "snooze"].forEach(k => { const f = S.fns["garden/" + k]; if (f) f({ val: () => null }); });
  S.type = o => Object.keys(o).forEach(id => { S.nodes[id] = Object.assign(S.nodes[id] || el(id), { value: o[id] }); });
  return S;
}
const PG = {
  picks: { tomato: { on: true }, kale: { on: true }, "my-hv0001": { on: true } },
  mycrops: { "my-hv0001": { name: "Moon and Stars melon", ts: 1 } },
  plantings: { pt1: { crop: "tomato", year: 2027, season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2027-03-01", out: "2027-04-20" }, ts: 1 },
    pk1: { crop: "kale", year: 2027, season: "spring", how: "seed", key: "seed-spring", did: { sown: "2027-06-20" }, ts: 1 },
    pp1: { crop: "pepper", year: 2027, season: "fall", how: "indoors", key: "indoors-fall", did: { sown: "2027-07-05" }, ts: 1 } },
  harvest: { "h-old0001": rec({ crop: "my-hv0001", unit: "count", qty: 2, iso: "2027-07-08", by: "wren" }) },
  money: { prices: {} }
};
function ready(d, o) {
  const S = boot(o); S.open(o && o.role); S.load(); S.T.setData(clone2(d || PG)); S.T.reset(); S.T.draw(); S.load(); S.T.draw(); S.writes.length = 0; return S;
}
function clone2(v) { return JSON.parse(JSON.stringify(v)); }
{
  const S = boot(); S.open(); S.load(); S.serveAll(); S.load();
  ok("page opens on 📅 This week: the page's 15 listeners, no harvest node, no price node, and gardenharvest.js is not loaded", S.listens.length === 15 && S.listens.every(p => p !== "garden/harvest" && p !== "garden/money/prices") && S.hv() === 0, S.listens);
  const T = S.T.TABS.map(t => t[0]).join();
  ok("the tab bar: This week · Crops · Seeds · 🥕 Harvest · 💰 Money (GARDENMONEYHOOK 2026-12-03) · My garden", T === "week,crops,seeds,harvest,money,mine" && /📅 This week<\/button><button[^>]*>🌱 Crops<\/button><button[^>]*>🫘 Seeds<\/button><button[^>]*>🥕 Harvest<\/button><button[^>]*>💰 Money<\/button><button[^>]*>⚙ My garden<\/button><\/div>/.test(S.html()), T);
  ["crops", "seeds", "mine"].forEach(k => { S.ctx.gdnSec(k); S.load(); S.T.draw(); });
  ok("🌱 Crops, 🫘 Seeds and ⚙ My garden: gardenharvest.js is still not loaded, no harvest or price listener", S.hv() === 0 && S.listens.length === 15);
  S.ctx.gdnSec("harvest");
  ok("🥕 Harvest: listens to garden/harvest and garden/money/prices (only), asks for gardenharvest.js once, says it is opening", S.listens.length === 17 && S.listens.slice(15).sort().join() === "garden/harvest,garden/money/prices" && S.hv() === 1 && /Opening the harvest log/.test(S.html()), S.listens.slice(15));
  S.fns["garden/harvest"]({ val: () => null }); S.fns["garden/money/prices"]({ val: () => null }); S.load(); S.T.draw();
  ok("…once in, the tab draws (🥕 Log a picking) and is remembered", /🥕 Log a picking/.test(S.html()) && S.ctx.HA_LS.getItem("ha_gd_sec") === "harvest");
  S.ctx.gdnSec("week"); S.ctx.gdnSec("harvest"); S.load();
  ok("going back and forth adds no listener and loads nothing again", S.listens.length === 17 && S.hv() === 1);
  const N = boot(); N.open(); N.load(); N.T.setData(clone2(PG)); N.ctx.gardenNowLines(); N.load();
  ok("the 🔴 NOW line never loads gardenharvest.js or reads harvest or prices", N.hv() === 0 && N.listens.every(p => p !== "garden/harvest" && p !== "garden/money/prices"));
  const R = boot(); R.ctx.HA_LS.setItem("ha_gd_sec", "harvest"); R.open(); R.load(); R.serveAll(); R.load();
  ok("re-opened on a remembered 🥕 Harvest, it opens there", R.T.sec() === "harvest" && R.hv() === 1);
}
{
  const S = ready(); S.ctx.gdnSec("harvest"); S.load(); S.T.draw();
  ok("an own crop's picking shows that crop's own name (through myPack), never \"A crop\"", /Moon and Stars melon<\/b> — 2 counted/.test(S.html()) && !/A crop/.test(S.html()));
  ok("own crops are in the chooser too, by name", /gdnHvCrop\(&#39;my-hv0001&#39;\)">[^<]*Moon and Stars melon</.test(S.html()));
  ok("a kid's name comes from the family's own people list", /picked by Wren/.test(S.html()));
  // two taps: the crop, then Save
  S.ctx.gdnHvCrop("kale"); S.boxes(); S.ctx.gdnHvSave();
  const w = S.writes;
  ok("log: tap the crop, tap Save → ONE write, a whole record at garden/harvest/h-…", w.length === 1 && w[0].op === "set" && /^garden\/harvest\/h-[a-z0-9]{4,24}$/.test(w[0].path) && J(Object.assign({}, w[0].val, { ts: 1 })) === J({ crop: "kale", qty: 1, unit: "bowl", iso: TODAY, by: "mom", ts: 1, planting: "pk1" }), w);
  const hid = w[0].path.split("/")[2];
  ok("…the page sees it at once, with ↩ Undo, and offers to mark kale's first picking (nothing written for that yet)", S.T.data().harvest[hid] && /Undo/.test(S.html()) && /first picking from 🥬 Kale/.test(S.html()) && S.writes.length === 1);
  S.ctx.gdnHvFirstYes();
  ok("…Yes, mark it → one field garden/plantings/pk1/did/first = the same day", S.writes.length === 2 && S.writes[1].op === "set" && S.writes[1].path === "garden/plantings/pk1/did/first" && S.writes[1].val === TODAY);
  S.ctx.gdnUndoIt();
  ok("…its ↩ Undo removes that field", S.writes.length === 3 && S.writes[2].op === "remove" && S.writes[2].path === "garden/plantings/pk1/did/first");
  // change
  S.writes.length = 0; S.ctx.gdnHvEdit(hid); S.boxes(); S.type({ "gdn-hvq": "3" }); S.ctx.gdnHvUnit("bunch"); S.boxes(); S.ctx.gdnHvSave();
  ok("✏️ Change (a unit chip, then 3) → one whole-record write at the same path", S.writes.length === 1 && S.writes[0].path === "garden/harvest/" + hid && S.writes[0].val.qty === 3 && S.writes[0].val.unit === "bunch" && S.writes[0].val.planting === "pk1", S.writes);
  S.ctx.gdnUndoIt();
  ok("…↩ Undo puts the old record back", S.writes.length === 2 && S.writes[1].op === "set" && S.writes[1].val.qty === 1 && S.writes[1].val.unit === "bowl");
  S.writes.length = 0; S.ctx.gdnHvRemove(hid);
  ok("🗑 Remove → one remove; ↩ Undo puts the same record back", S.writes.length === 1 && S.writes[0].op === "remove" && (S.ctx.gdnUndoIt(), S.writes.length === 2 && S.writes[1].op === "set" && S.writes[1].path === "garden/harvest/" + hid && S.writes[1].val.unit === "bowl"));
  // a mistake is explained, nothing written
  S.writes.length = 0; S.ctx.gdnHvCrop("tomato"); S.boxes(); S.type({ "gdn-hvq": "" }); S.ctx.gdnHvSave();
  ok("Save with no amount: a plain message in the form, nothing written", S.writes.length === 0 && /Type how much was picked/.test(S.html()));
  // pantry
  S.ctx.gdnHvNo(); S.writes.length = 0;
  ok("🥕 → Pantry shows on a line not yet sent (the Kitchen is on)", /gdnHvPantry\(&#39;h-old0001&#39;\)/.test(S.html()));
  S.ctx.gdnHvPantry("h-old0001");
  ok("→ Pantry: panAdd called ONCE (the own crop's name, the Kitchen's place, 2, \"receipt\"), then ONE field written after it", J(S.pan) === J([["Moon and Stars melon", "fridge", 2, "receipt"]]) && S.writes.length === 1 && S.writes[0].path === "garden/harvest/h-old0001/pantry" && S.writes[0].val === TODAY, [S.pan, S.writes]);
  S.ctx.gdnHvPantry("h-old0001");
  ok("…a second tap sends nothing more, and the button is gone", S.pan.length === 1 && S.writes.length === 1 && !/gdnHvPantry\(&#39;h-old0001&#39;\)/.test(S.html()) && /in the pantry/.test(S.html()));
  // price
  S.writes.length = 0; S.ctx.gdnHvPrice("my-hv0001"); S.type({ "gdn-hvpp": "1.50", "gdn-hvpu": "count" }); S.ctx.gdnHvPriceSave();
  ok("💲 a price → ONE record garden/money/prices/<crop> {p, unit}", S.writes.length === 1 && S.writes[0].path === "garden/money/prices/my-hv0001" && J(S.writes[0].val) === J({ p: 1.5, unit: "count" }), S.writes);
  ok("…and This year so far now says about $3 of food", /About \$3 of food/.test(S.html()));
  S.ctx.gdnHvPriceRemove("my-hv0001");
  ok("taking the price away → one remove, with ↩ Undo", S.writes.length === 2 && S.writes[1].op === "remove" && S.writes[1].path === "garden/money/prices/my-hv0001" && /Undo/.test(S.html()));
}
{
  const S = ready(null, { kitchen: false }); S.ctx.gdnSec("harvest"); S.load(); S.T.draw();
  S.ctx.gdnHvPantry("h-old0001");
  ok("the Kitchen area off: no → Pantry button, and a tap sends nothing", !/gdnHvPantry\(/.test(S.html()) && S.pan.length === 0 && S.writes.length === 0);
  const Z = ready(null, { noPanAdd: true }); Z.ctx.gdnSec("harvest"); Z.load(); Z.T.draw();
  ok("no Kitchen on the device at all: no → Pantry button", !/gdnHvPantry\(/.test(Z.html()));
}
{
  const D = ready(null, { mom: false, kiosk: true, role: "dad" }); D.ctx.gdnSec("harvest"); D.load(); D.T.draw();
  D.ctx.gdnHvCrop("tomato"); D.boxes();
  ok("Dad's own link: the form picks Dad", /<option value="dad" selected>Dad/.test(D.html()));
  D.ctx.gdnHvSave(); D.ctx.gdnHvPantry("h-old0001"); D.ctx.gdnHvPrice("tomato"); D.type({ "gdn-hvpp": "3", "gdn-hvpu": "lb" }); D.ctx.gdnHvPriceSave();
  ok("Dad can: log, → Pantry, a price", D.writes.filter(x => /^garden\/harvest\/h-/.test(x.path) && x.op === "set" && x.val.by === "dad").length === 1 && D.pan.length === 1 && D.writes.some(x => x.path === "garden/money/prices/tomato"), D.writes.map(x => x.path));
}
{
  const K = boot({ mom: false }); const h = K.open();
  ["gdnHvCrop", "gdnHvSave", "gdnHvPantry", "gdnHvPriceSave", "gdnHvRemove", "gdnHvQuick", "gdnHvFirstYes"].forEach(f => { try { K.ctx[f]("h-old0001"); } catch (e) {} });
  ok("a kid's device: 🔒, nothing read, no file loaded, every Harvest button writes nothing and calls no panAdd", /Mom and Dad only/.test(h) && K.listens.length === 0 && K.scripts.length === 0 && K.writes.length === 0 && K.pan.length === 0);
  const M = ready(); M.ctx.gdnSec("harvest"); M.load(); M.T.draw(); M.mom = false;   // Mom mode goes off with the page already in
  M.ctx.gdnHvCrop("kale"); M.boxes(); M.ctx.gdnHvSave(); M.ctx.gdnHvPantry("h-old0001"); M.ctx.gdnHvRemove("h-old0001");
  ok("once Mom mode is off (file loaded, data in): nothing written, no panAdd, and put() refuses a harvest write", M.writes.length === 0 && M.pan.length === 0 && M.T.put("garden/harvest/h-new0001", rec()) === false);
}
{
  const S = ready(null, { dry: true }); S.ctx.gdnSec("harvest"); S.load(); S.T.draw();
  S.ctx.gdnHvCrop("kale"); S.boxes(); S.ctx.gdnHvSave(); S.ctx.gdnHvFirstYes(); S.ctx.gdnHvPantry("h-old0001"); S.ctx.gdnHvPrice("kale"); S.type({ "gdn-hvpp": "2", "gdn-hvpu": "bunch" }); S.ctx.gdnHvPriceSave(); S.ctx.gdnHvRemove("h-old0001");
  ok("dry run: the screen follows along, the database gets nothing, and panAdd is never called (it says so)", S.writes.length === 0 && S.pan.length === 0 && Object.keys(S.T.data().harvest).length === 1 && S.T.data().money.prices.kale.p === 2, [S.writes, S.pan]);
  const S2 = ready(null, { dry: true }); S2.ctx.gdnSec("harvest"); S2.load(); S2.T.draw(); S2.ctx.gdnHvPantry("h-old0001");
  ok("dry run → Pantry: \"Dry run — nothing is sent to the pantry.\"", /Dry run — nothing is sent to the pantry/.test(S2.html()) && S2.pan.length === 0);
}
{
  const S = boot(); S.open(); S.load(); S.T.setData(clone2(PG)); S.T.reset(); S.T.draw(); S.load(); S.T.draw(); S.load(); S.T.draw();
  const h = S.html();
  ok("📅 This week: a planted-out tomato's 🌱 Growing now line has 🥕 Picked some — drawn by garden.js, gardenharvest.js not loaded", /gdnHvQuick\(&#39;tomato&#39;\)">🥕 Picked some/.test(h) && S.hv() === 0, S.files());
  ok("…sown kale whose next step is its first picking gets it too; a pepper still indoors (not out) does not", /gdnHvQuick\(&#39;kale&#39;\)/.test(h) && /gdnChain\(&#39;pp1&#39;\)/.test(h) && !/gdnHvQuick\(&#39;pepper&#39;\)/.test(h));
  S.ctx.gdnHvQuick("tomato"); S.load(); S.T.draw(); S.load(); S.T.draw();
  ok("tapping it opens 🥕 Harvest with tomatoes chosen (one more tap is Save)", S.T.sec() === "harvest" && S.T.hvForm() && S.T.hvForm().crop === "tomato" && /id="gdn-hvq"/.test(S.html()) && /🍅 Tomatoes<\/b>/.test(S.html()));
  const K = ready(PG, { mom: false, kiosk: false });
  ok("no Picked some for anyone but Mom or Dad (the page is locked first)", !/gdnHvQuick/.test(K.html()));
}
{
  const S = boot(); S.open(); S.load(); S.T.setData(clone2(PG));
  ok("put() refuses a harvest or price write until gardenharvest.js is in (its check is the file's own putOk)", S.T.put("garden/harvest/h-new0001", rec()) === false && S.T.put("garden/money/prices/tomato", { p: 2, unit: "lb" }) === false);
  S.ctx.gdnSec("harvest"); S.load();
  ok("…and accepts them once it is, refusing a bad value", S.T.put("garden/money/prices/tomato", { p: 2, unit: "lb" }) === true && S.T.put("garden/money/prices/kale", { p: -1, unit: "lb" }) === false && S.T.put("garden/harvest/h-new0002", rec({ crop: "kale" })) === true && S.T.put("garden/harvest/h-new0003", rec({ unit: "cup" })) === false);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
