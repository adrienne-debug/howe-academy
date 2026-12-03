// 🌱 GARDENWORKPAGE — the checker for the Garden's Work and weeds builders (gardenworkpage.js; PLAN_garden_2026-12-01.md §4.8,
// §4.13 garden/log; plan step 10). Nothing in the app loads the file yet (garden.js's hook comes in a later turn), so this test
// drives its pure builders with a made-up family:
//   · the worked example (a 4 × 8 raised bed of tomatoes in June, bare vs straw): the summary, the card and the weeding group say
//     "about", carry 🤔, list the five parts with their sureness, and mulch lowers only the weeding;
//   · container groups: 5 bags count as 5 (gardenwork.js reads count for a container kind only; no other kind's area changes);
//   · what is missing is said, not guessed (a planting with no space, a space with no size); a put-away space is left out;
//   · weeding due: never weeded → due now; on time → due in N days; late → "N days late" and honestly how much longer; a new
//     ✓ Weeded record moves the next due date to count from that real day;
//   · the one write: ✓ Weeded's plan is ONE record of the §4.13 shape; logPutOk refuses everything else (kids, bad ids, other
//     kinds, a put-away space, a future day, odd minutes, extra fields) and lets ↩ Undo remove only a ✓ Weeded record;
//   · tuning from the family's own timed weedings moves weeding (bounded, the first record in a space skipped), never the
//     built-in table, never watering;
//   · the forecast already on the device is used only when it has all 7 past days; otherwise watering says it assumes a normal
//     month's rain;
//   · no developer words, no family names or places, no NaN/undefined on screen; numbers never more exact than an estimate;
//   · purity, one marked block, window names, and nothing loads the file yet.
//   run: node test_garden_workpage.js
"use strict";
const fs = require("fs"), path = require("path");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const FILE = path.join(__dirname, "gardenworkpage.js"), RAW = fs.readFileSync(FILE, "utf8");
const G = require(FILE), W = require(path.join(__dirname, "gardenwork.js"));
const P = require(path.join(__dirname, "gardenpack_nc_central.js")), X = require(path.join(__dirname, "gardenpack_nc_central_extra.js"));
const J = x => JSON.stringify(x), clone = x => JSON.parse(J(x));
const COEF0 = J(W.COEF);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const q = s => esc("'" + String(s).replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'");
const text = h => String(h).replace(/<summary[^>]*>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
const CROP = { tomato: { name: "Tomatoes", emoji: "🍅" }, carrot: { name: "Carrots", emoji: "🥕" }, pepper: { name: "Peppers", emoji: "🫑" } };
function mk(o) {
  G._reset();
  return Object.assign({ W, packs: [P, X], profile: { firstFrost: "10-22" }, today: "2026-06-10", can: true, by: "mom", esc, q,
    crop: id => CROP[id] || null, spaces: {}, plantings: {}, log: {} }, o || {});
}
const bed = mulch => ({ name: "Bed 1", kind: "bed", w: 4, l: 8, mulch, water: "hand", order: 1 });
const tom = { crop: "tomato", year: 2026, season: "spring", how: "plant", space: "s-bed1", did: { out: "2026-05-01" } };

console.log("── 1 · the API, purity, one marked block, names ──");
ok("exports the builders, the write plan and its check", ["summaryHTML", "cardHTML", "weedHTML", "weededPlan", "logPutOk", "view", "needed", "tuneFrom", "rainFrom", "hm"].every(k => typeof G[k] === "function"));
ok("one GARDENWORKPAGE_START … _END block, at the start and end", RAW.indexOf("// GARDENWORKPAGE_START") === 0 && RAW.trim().endsWith("// GARDENWORKPAGE_END") && RAW.split("GARDENWORKPAGE_START").length === 2);
const CODE = RAW.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
ok("pure: no clock, fetch, database, storage, timers or document in the code", !/\bDate\b|\bfetch\s*\(|\bdb\b|firebase|localStorage|HA_LS|setTimeout|setInterval|\bdocument\b|XMLHttpRequest/.test(CODE));
ok("puts nothing on window but HA_GARDEN_WORKPAGE (no Object.assign(window, …))", !/Object\.assign\(window/.test(RAW) && (RAW.match(/window\.[A-Za-z_]+\s*=/g) || []).every(m => /HA_GARDEN_WORKPAGE/.test(m)));
ok("styles no class (no css rules; bars use inline styles)", !/\.[a-z][a-z0-9-]*\s*\{[^}]*:/.test(CODE.replace(/style="[^"]*"/g, "")) && !/<style/.test(RAW));
ok("its handlers are garden.js's gdn… names", G.HANDLERS.every(n => /^gdn[A-Z]/.test(n)) && (RAW.match(/onclick="(gdn[A-Za-z]+)/g) || []).every(m => G.HANDLERS.indexOf(m.slice(9)) >= 0));
ok("no family's names, town or ZIP in the file", !/\b(Howe|28159|Salisbury|Rowan|Lincoln|Ellis|Lucy|Julian|Adrienne)\b/i.test(RAW));
ok("only garden.js loads it: index.html and sw.js do not name it", ["index.html", "sw.js"].every(f => !fs.readFileSync(path.join(__dirname, f), "utf8").includes("gardenworkpage"))
  && fs.readFileSync(path.join(__dirname, "garden.js"), "utf8").includes('f:"gardenworkpage.js"'));

console.log("── 2 · the worked example: a 4 × 8 bed of tomatoes in June, bare vs straw ──");
const bare = mk({ spaces: { "s-bed1": bed("bare") }, plantings: { p1: tom } }), Vb = G.view(bare);
const straw = mk({ spaces: { "s-bed1": bed("organic") }, plantings: { p1: tom } }), Vs = G.view(straw);
console.log("    bare : this week " + J({ t: Vb.now.total, weed: Vb.now.weed, water: Vb.now.water, care: Vb.now.care, pick: Vb.now.harvest, jobs: Vb.now.oneOff }) + "  year " + Vb.season.total + " min, busiest " + J(Vb.season.heaviest));
console.log("    straw: this week " + J({ t: Vs.now.total, weed: Vs.now.weed, water: Vs.now.water, care: Vs.now.care, pick: Vs.now.harvest, jobs: Vs.now.oneOff }) + "  year " + Vs.season.total + " min, busiest " + J(Vs.season.heaviest));
ok("straw lowers this week's weeding to about 40% of bare", Vs.now.weed > 0 && Math.abs(Vs.now.weed / Vb.now.weed - 0.4) < 0.02, [Vb.now.weed, Vs.now.weed]);
ok("…and leaves watering and looking over alone", Vs.now.water === Vb.now.water && Vs.now.care === Vb.now.care);
ok("the year is lighter with straw", Vs.season.total < Vb.season.total);
const sumB = text(G.summaryHTML(bare, Vb));
console.log("    summary: " + sumB.slice(0, 200));
ok("summary: this week, the busiest week (which week) and the year, each \"about\", marked 🤔 estimate",
  /This plan: about \d+ min this week · about [\dh min]+ in the busiest week \(the week of [A-Z][a-z]{2} \d+\) · about [\dh min]+ for 2026 🤔 estimate/.test(sumB), sumB.slice(0, 220));
ok("summary's why lists weeding, watering, looking over, picking and one-time jobs, each with its sureness",
  ["weeding", "watering", "looking over", "picking", "one-time jobs"].every(k => sumB.includes(k)) && (sumB.match(/🤔 best guess|📐 worked out|📗 a named source/g) || []).length >= 5);
ok("summary says no study measured these minutes, and how the numbers get closer", /No study has measured/.test(sumB) && /move toward your own times/.test(sumB));
const cardB = text(G.cardHTML(bare, "s-bed1", Vb)), cardS = text(G.cardHTML(straw, "s-bed1", Vs));
console.log("    card bare : " + cardB);
console.log("    card straw: " + cardS);
ok("card: this week's minutes, a bar, the parts", /This week: about \d+ min 🤔 estimate/.test(cardB) && /weeding \d+ · watering \d+ · looking over \d+ min/.test(cardB) && /width:\d+%/.test(G.cardHTML(bare, "s-bed1", Vb)));
ok("card says what drives it: bare soil vs straw, and the crop's stage", /bare soil: the most weeding/.test(cardB) && /straw or leaf mulch: less weeding than bare soil/.test(cardS) && /🍅 Tomatoes: (young|leaves shade|picking)/.test(cardB));
const young = mk({ spaces: { "s-bed1": bed("bare") }, plantings: { p1: Object.assign({}, tom, { did: { out: "2026-06-01" } }) } });
ok("a crop planted 9 days ago reads as young", /🍅 Tomatoes: young, keep it weed-free/.test(text(G.cardHTML(young, "s-bed1"))));
ok("the bar is scaled to the busiest space this week", (() => { const c = mk({ spaces: { "s-bed1": bed("bare"), "s-bed2": Object.assign(bed("organic"), { name: "Bed 2", order: 2 }) }, plantings: { p1: tom, p2: Object.assign({}, tom, { space: "s-bed2" }) } });
  const V = G.view(c); return /width:100%/.test(G.cardHTML(c, "s-bed1", V)) && !/width:100%/.test(G.cardHTML(c, "s-bed2", V)); })());

console.log("── 3 · container groups: 5 bags count as 5 ──");
{
  const one = { kind: "container", w: 1, l: 2, count: 1 }, five = { kind: "container", w: 1, l: 2, count: 5 };
  ok("spaceArea: 5 grow bags of 2 sq ft = 10 sq ft; one = 2", W.spaceArea(five) === 10 && W.spaceArea(one) === 2);
  ok("sqft containers too: 3 pots of 1.5 sq ft = 4.5", W.spaceArea({ kind: "container", sqft: 1.5, count: 3 }) === 4.5);
  ok("no count, a bad count, or a count on a bed changes nothing",
    W.spaceArea({ kind: "container", w: 1, l: 2 }) === 2 && W.spaceArea({ kind: "container", w: 1, l: 2, count: 2.5 }) === 2 && W.spaceArea({ kind: "container", w: 1, l: 2, count: 0 }) === 2
    && W.spaceArea({ kind: "bed", w: 4, l: 8, count: 5 }) === 32 && W.spaceArea({ kind: "rows", sqft: 100, count: 3 }) === 100);
  const pep = id => ({ crop: "pepper", year: 2026, season: "spring", how: "plant", space: id, did: { out: "2026-05-01" } });
  const c1 = mk({ spaces: { "s-pot1": Object.assign({ name: "Bags" }, one) }, plantings: { a: pep("s-pot1") } }), v1 = G.view(c1);
  const c5 = mk({ spaces: { "s-pot1": Object.assign({ name: "Bags" }, five) }, plantings: { a: pep("s-pot1") } }), v5 = G.view(c5);
  ok("a group of 5 bags of peppers takes more work this week than 1 bag (watering 5×)", v5.now.total > v1.now.total && Math.abs(v5.now.water / v1.now.water - 5) < 0.2, [v1.now, v5.now].map(v => [v.total, v.water]));
}

console.log("── 4 · what is missing is said, not guessed; put-away and non-growing spaces are left out ──");
{
  const c = mk({ spaces: { "s-bed1": bed("bare"), "s-bare0": { name: "New bed", kind: "bed", order: 2 }, "s-old1": Object.assign(bed("bare"), { name: "Old bed", hid: "2026-05-01", order: 3 }), "s-comp1": { name: "Heap", kind: "compost", w: 4, l: 4, order: 4 } },
    plantings: { p1: tom, p2: { crop: "carrot", year: 2026, season: "spring", how: "seed", did: { sown: "2026-04-01" } }, p3: Object.assign({}, tom, { space: "s-bare0" }), p4: Object.assign({}, tom, { space: "s-old1" }),
      p5: { crop: "carrot", year: 2025, season: "spring", how: "seed", did: { sown: "2025-04-01" } }, p6: Object.assign({}, tom, { space: "s-gone1" }) } });
  const V = G.view(c), s = text(G.summaryHTML(c, V));
  ok("a planting with no space is named, not counted", /🥕 Carrots has no space yet, so its work isn't counted/.test(s) && !V.M.plantings.some(p => p.id === "p2"));
  ok("a planting whose space was removed is named too", (s.match(/has no space yet/g) || []).length === 2 && V.M.noSpace.indexOf("p6") >= 0);
  ok("last year's planting with no space is not nagged about", V.M.noSpace.indexOf("p5") < 0);
  ok("a space with no size says so (summary and card), with no minutes", /New bed has no size yet/.test(s) && /Add its size to see about how much work/.test(text(G.cardHTML(c, "s-bare0", V))) && !/This week/.test(text(G.cardHTML(c, "s-bare0", V))));
  ok("a put-away space is left out, and the summary says one planting is left out", !V.M.spaces.some(x => x.id === "s-old1") && G.cardHTML(c, "s-old1", V) === "" && /1 planting is in a put-away space and left out/.test(s));
  ok("a compost heap gets no work and no card", !V.M.spaces.some(x => x.id === "s-comp1") && G.cardHTML(c, "s-comp1", V) === "");
  const ind = G.modelPlanting("p", { crop: "tomato", how: "indoors", year: 2026, space: "s-bed1", did: { sown: "2026-03-01" } });
  ok("a planting started indoors is not in its space until planted out (its indoor sowing day is not passed on)", !ind.did.sown && ind.how === "indoors");
  ok("…and once planted out, its day is kept; \"seed\" means sown in the space", G.modelPlanting("p", { crop: "tomato", how: "indoors", did: { sown: "2026-03-01", out: "2026-04-20" } }).did.sown === "2026-03-01"
    && G.modelPlanting("p", { crop: "carrot", how: "seed", did: { sown: "2026-04-01" } }).how === "direct");
}

console.log("── 5 · weeding due ──");
{
  const base = { spaces: { "s-bed1": bed("bare") }, plantings: { p1: tom } };
  const never = mk(base), Vn = G.view(never);
  ok("never weeded: \"not weeded yet\" with ✓ Weeded — never \"due now\" as if it were late", /Weeding: not weeded yet/.test(text(G.cardHTML(never, "s-bed1", Vn))) && /🌿 Weeding: nothing due now · 1 not weeded yet/.test(text(G.weedHTML(never, Vn)))
    && /Not weeded yet/.test(text(G.weedHTML(never, Vn))) && /✓ Weeded/.test(text(G.weedHTML(never, Vn))) && !/due now/i.test(text(G.cardHTML(never, "s-bed1", Vn))));
  ok("…and it still says how often, judged on today", /every \d+ days: /.test(text(G.weedHTML(never, Vn))));
  {
    // the "every N days" reason describes the crops as they are today: it never calls a crop young when the card doesn't, or the other way round
    const bad = [];
    ["2026-05-08", "2026-05-20", "2026-06-03", "2026-06-20", "2026-07-15", "2026-09-10"].forEach(t => {
      const c = mk({ today: t, spaces: { "s-bed1": bed("bare") }, plantings: { p1: Object.assign({}, tom, { did: { out: "2026-05-01" } }) }, log: { "l-aaaa1": { t: "weed", space: "s-bed1", iso: W.dayIso(W.isoDay(t) - 12), by: "mom" } } });
      const card = text(G.cardHTML(c, "s-bed1")), youngCard = /young, keep it weed-free/.test(card), youngWhy = /young crop/.test(text(G.weedHTML(c)));
      if (youngCard !== youngWhy) bad.push(t + " card " + youngCard + " reason " + youngWhy);
    });
    ok("the weeding reason agrees with the crop's stage on the same card (young or not), across the season", bad.length === 0, bad);
  }
  const onTime = mk(Object.assign({ log: { "l-aaaa1": { t: "weed", space: "s-bed1", iso: "2026-06-08", by: "dad", mins: 20 } } }, base)), Vo = G.view(onTime), wo = text(G.weedHTML(onTime, Vo));
  console.log("    on time: " + wo);
  ok("weeded 2 days ago: due in N days (with the day), last weeded by Dad, took 20 min", /Due in \d+ days? \([A-Z][a-z]{2} \d+\)/.test(wo) && /last weeded Jun 8 by Dad \(took 20 min\)/.test(wo) && /every \d+ days: /.test(wo));
  const late = mk(Object.assign({ log: { "l-aaaa1": { t: "weed", space: "s-bed1", iso: "2026-05-20", by: "mom" } } }, base)), Vl = G.view(late), wl = text(G.weedHTML(late, Vl));
  console.log("    late: " + wl);
  const d = Vl.due["s-bed1"];
  ok("weeded 3 weeks ago: N days late, and how much longer it takes now", d.overdueDays > 7 && new RegExp(d.overdueDays + " days late — it takes about \\d+(\\.5)?× as long now").test(wl), d);
  ok("…the late factor is never shown more exact than a half", !/\d\.\d[^5]?×/.test(wl.replace(/\d\.5×/g, "")));
  ok("…and this week's weeding includes the catch-up", Vl.now.weed > G.view(onTime).now.weed);
  ok("…which the summary says, so this week can be more than the busiest week without contradicting it",
    /this week \(late weeding adds to it\) · about [\dh min]+ in the busiest week with weeding on time/.test(text(G.summaryHTML(late, Vl))) && !/late weeding adds/.test(text(G.summaryHTML(onTime, G.view(onTime)))));
  ok("a slightly late bed (×1.3) says \"a little longer\", not a bigger number", G.times(1.3) === "a little longer" && G.times(2) === "about 2× as long" && G.times(4.8) === "about 5× as long" && G.times(1.7) === "about 1.5× as long");
  // ✓ Weeded today → the next due date counts from today
  const plan = G.weededPlan(late, "s-bed1", { id: "l-new123", mins: "" });
  const after = mk(Object.assign({}, base, { log: Object.assign({}, late.log, { "l-new123": plan.val }) })), Va = G.view(after);
  ok("after ✓ Weeded today, the next due date counts from today", Va.due["s-bed1"].dueISO === W.dayIso(W.isoDay("2026-06-10") + Va.due["s-bed1"].intervalDays) && Va.due["s-bed1"].overdueDays === 0);
  ok("a record dated after today is not used", G.view(mk(Object.assign({ log: { "l-fut01": { t: "weed", space: "s-bed1", iso: "2026-06-20", by: "mom" } } }, base))).due["s-bed1"].never === true);
  ok("late spaces come first in the group", (() => { const c = mk({ spaces: { "s-bed1": bed("bare"), "s-bed2": Object.assign(bed("bare"), { name: "Bed 2", order: 2 }) }, plantings: { p1: tom, p2: Object.assign({}, tom, { space: "s-bed2" }) },
    log: { "l-a0001": { t: "weed", space: "s-bed1", iso: "2026-06-09", by: "mom" }, "l-a0002": { t: "weed", space: "s-bed2", iso: "2026-05-15", by: "mom" } } }); const t = text(G.weedHTML(c)); return t.indexOf("Bed 2") < t.indexOf("Bed 1"); })());
  ok("an empty space that was never weeded and has no planting is not in This week's group", G.weedHTML(mk({ spaces: { "s-bed1": bed("bare") } })) === "");
  ok("an indoor shelf has no weeding line", !/Weeding/.test(text(G.cardHTML(mk({ spaces: { "s-shf1": { name: "Shelf", kind: "shelf", w: 2, l: 4, order: 1 } }, plantings: { p1: Object.assign({}, tom, { space: "s-shf1" }) } }), "s-shf1"))));
  ok("buttons: ✓ Weeded and the optional minutes box, for Mom or Dad", /onclick="gdnWkDone\(&#39;s-bed1&#39;\)"/.test(G.weedHTML(never)) && /id="gdn-wkm-s-bed1"/.test(G.weedHTML(never)));
  ok("the folds remember themselves across redraws (gdnWkFold; ctx.fold opens them)", /ontoggle="gdnWkFold\(&#39;weed&#39;|ontoggle="gdnWkFold\('weed'/.test(G.weedHTML(never)) && !/<details[^>]* open/.test(G.weedHTML(never))
    && /<details[^>]* open/.test(G.weedHTML(Object.assign({}, never, { fold: { weed: true } }))) && /<details[^>]* open[^>]*gdnWkFold\('why'/.test(G.summaryHTML(Object.assign({}, never, { fold: { why: true } }))));
  ok("not Mom or Dad: no buttons at all", !/<button|<input/.test(G.weedHTML(mk(Object.assign({ can: false }, base)))));
}

console.log("── 6 · the one write: ✓ Weeded ──");
{
  const c = mk({ spaces: { "s-bed1": bed("bare"), "s-old1": Object.assign(bed("bare"), { hid: "2026-05-01" }) }, plantings: { p1: tom } });
  const p = G.weededPlan(c, "s-bed1", { id: "l-abc123", mins: "25" });
  ok("ONE record at garden/log/<id> in the §4.13 shape {t:\"weed\", space, iso, by, mins}", p.path === "garden/log/l-abc123" && J(p.val) === J({ t: "weed", space: "s-bed1", iso: "2026-06-10", by: "mom", mins: 25 }), p);
  ok("Undo removes that record", p.undo && p.undo.path === p.path && p.undo.val === null && /✓ Weeded Bed 1 \(25 min\)/.test(p.text));
  ok("minutes are optional", !("mins" in G.weededPlan(c, "s-bed1", { id: "l-abc123", mins: " " }).val));
  ok("Dad's tap says by:\"dad\"", G.weededPlan(Object.assign({}, c, { by: "dad" }), "s-bed1", { id: "l-abc123" }).val.by === "dad");
  ok("odd minutes are refused with plain words", ["0", "-5", "2.5", "601", "abc", "1e2"].every(m => /whole number from 1 to 600/.test(G.weededPlan(c, "s-bed1", { id: "l-abc123", mins: m }).err || "")));
  ok("refused: a kid's device, a put-away space, a missing space, a bad id, no by", !!G.weededPlan(Object.assign({}, c, { can: false }), "s-bed1", { id: "l-abc123" }).err && !!G.weededPlan(c, "s-old1", { id: "l-abc123" }).err
    && !!G.weededPlan(c, "s-nope1", { id: "l-abc123" }).err && !!G.weededPlan(c, "s-bed1", { id: "L-ABC" }).err && !!G.weededPlan(c, "s-bed1", { id: "l-ab" }).err && !!G.weededPlan(Object.assign({}, c, { by: "kid" }), "s-bed1", { id: "l-abc123" }).err);
  const a = ["garden", "log", "l-abc123"], C = { can: true, spaces: c.spaces, log: {}, today: "2026-06-10" };
  ok("logPutOk: the plan's own record passes", G.logPutOk(a, p.val, C));
  const bad = [
    ["a kid's device", a, p.val, Object.assign({}, C, { can: false })],
    ["a bad id", ["garden", "log", "x1"], p.val, C], ["a nested path", ["garden", "log", "l-abc123", "mins"], 25, C],
    ["another kind (water)", a, Object.assign({}, p.val, { t: "water" }), C], ["a put-away space", a, Object.assign({}, p.val, { space: "s-old1" }), C],
    ["a space that isn't there", a, Object.assign({}, p.val, { space: "s-zzzz1" }), C], ["a day after today", a, Object.assign({}, p.val, { iso: "2026-06-11" }), C],
    ["a bad day", a, Object.assign({}, p.val, { iso: "2026-02-30x" }), C], ["by someone else", a, Object.assign({}, p.val, { by: "lucy" }), C],
    ["minutes 0", a, Object.assign({}, p.val, { mins: 0 }), C], ["minutes 2.5", a, Object.assign({}, p.val, { mins: 2.5 }), C], ["minutes \"25\"", a, Object.assign({}, p.val, { mins: "25" }), C],
    ["an extra field", a, Object.assign({}, p.val, { text: "hi" }), C], ["an array", a, [p.val], C], ["a string", a, "weed", C],
    ["removing a record that isn't there", a, null, C], ["removing a record of another kind", a, null, Object.assign({}, C, { log: { "l-abc123": { t: "note" } } })]];
  const leaks = bad.filter(b => G.logPutOk(b[1], b[2], b[3])).map(b => b[0]);
  ok("logPutOk refuses: " + bad.map(b => b[0]).join(", "), leaks.length === 0, leaks);
  ok("logPutOk lets ↩ Undo remove a ✓ Weeded record that is there", G.logPutOk(a, null, Object.assign({}, C, { log: { "l-abc123": p.val } })));
}

console.log("── 7 · tuning to the family's own times (the built-in table never changes) ──");
{
  const base = { spaces: { "s-bed1": bed("bare") }, plantings: { p1: tom } };
  const plain0 = G.view(mk(base));
  const first = mk(Object.assign({ log: { "l-a0001": { t: "weed", space: "s-bed1", iso: "2026-06-01", by: "mom", mins: 200 } } }, base)), Vf = G.view(first);
  ok("the first ✓ Weeded in a space is not used (no start to count from)", Vf.T.n === 0 && Vf.T.skipped === 1 && Vf.T.factor === 1);
  const slow = mk(Object.assign({ log: { "l-a0001": { t: "weed", space: "s-bed1", iso: "2026-05-25", by: "mom" }, "l-a0002": { t: "weed", space: "s-bed1", iso: "2026-06-01", by: "mom", mins: 200 } } }, base)), Vsl = G.view(slow);
  const fast = mk(Object.assign({ log: { "l-a0001": { t: "weed", space: "s-bed1", iso: "2026-05-25", by: "mom" }, "l-a0002": { t: "weed", space: "s-bed1", iso: "2026-06-01", by: "mom", mins: 1 } } }, base)), Vfa = G.view(fast);
  console.log("    one slow log: ×" + Vsl.T.factor + "  one fast log: ×" + Vfa.T.factor + "  weeding this week " + plain0.now.weed + " → " + Vsl.now.weed + " / " + Vfa.now.weed);
  ok("a slow timed weeding raises weeding, at most +20% from one record", Vsl.T.n === 1 && Vsl.T.factor > 1 && Vsl.T.factor <= 1.2);
  ok("a fast one lowers it, at most −10% from one record", Vfa.T.factor < 1 && Vfa.T.factor >= 0.9);
  ok("the year's weeding follows; watering does not change", Vsl.season.byKind.weed > plain0.season.byKind.weed && Vfa.season.byKind.weed < plain0.season.byKind.weed && Vsl.season.byKind.water === plain0.season.byKind.water);
  ok("the built-in table (COEF) is never changed", J(W.COEF) === COEF0);
  const many = { "l-a0000": { t: "weed", space: "s-bed1", iso: "2026-03-02", by: "mom" } };
  for (let i = 1; i <= 30; i++) many["l-a" + String(i).padStart(4, "0")] = { t: "weed", space: "s-bed1", iso: W.dayIso(W.isoDay("2026-03-02") + 3 * i), by: "dad", mins: 600 };
  const Vm = G.view(mk(Object.assign({ log: many }, base)));
  ok("many very slow records stay within ×4", Vm.T.factor <= 4 && Vm.T.factor > 2, Vm.T);
  ok("the summary says weeding is tuned, from how many timed weedings, to the nearest 10%", /Weeding is counted at about \d+0% of the starting estimate, from 1 timed weeding in your garden/.test(text(G.summaryHTML(slow, Vsl))));
  ok("a timed weeding from a put-away space or a future day is not used", G.view(mk(Object.assign({ log: { "l-a0001": { t: "weed", space: "s-bed1", iso: "2026-05-25", by: "mom" }, "l-a0002": { t: "weed", space: "s-bed1", iso: "2026-06-20", by: "mom", mins: 200 } } }, base))).T.n === 0);
}

console.log("── 8 · weather: only a forecast already on the device, and only with all 7 past days ──");
{
  const base = { spaces: { "s-bed1": bed("bare") }, plantings: { p1: tom }, today: "2026-07-08" };
  const days = n => Array.from({ length: n }, (_, i) => ({ date: W.dayIso(W.isoDay("2026-07-08") - 1 - i), rainIn: 0.3 }));
  const none = mk(base), Vn = G.view(none);
  const wet = mk(Object.assign({ forecast: { past: days(7) } }, base)), Vw = G.view(wet);
  const part = mk(Object.assign({ forecast: { past: days(4) } }, base)), Vp = G.view(part);
  ok("no forecast: watering says it assumes a normal month's rain, and that there are no rain numbers here", /Watering assumes a normal July's rain \(no rain numbers on this device\)/.test(text(G.summaryHTML(none, Vn))));
  ok("all 7 days (2.1 in): watering uses it and says so; no hose watering this week", Vw.rain.inches === 2.1 && /last 7 days' rain from the forecast on this device: 2.1 in/.test(text(G.summaryHTML(wet, Vw))) && Vw.now.water < Vn.now.water);
  ok("only 4 of 7 days: not used, and the page says why", Vp.rain.inches == null && Vp.now.water === Vn.now.water && /only 4 of the last 7 days/.test(text(G.summaryHTML(part, Vp))));
  ok("odd forecast shapes are ignored, never thrown on", [null, {}, { past: "x" }, { past: [null, { date: 5 }] }].every(f => G.rainFrom(W, f, "2026-07-08").inches == null));
  ok("the year's total is the same with or without the forecast (a normal year)", Vw.season.total === Vn.season.total);
}

console.log("── 9 · honest, plain words on every screen ──");
{
  const c = mk({ today: "2026-12-03", spaces: { "s-bed1": bed("bare"), "s-pot1": { name: "Pots <b>", kind: "container", sqft: 2, count: 4, order: 2 }, "s-bare0": { name: "New", kind: "bed", order: 3 } },
    plantings: { p1: Object.assign({}, tom, { year: 2026 }), p2: { crop: "pepper", year: 2027, season: "spring", how: "plant", space: "s-pot1" }, p3: { crop: "zzz-unknown", year: 2026, space: "s-bed1", how: "seed", did: { sown: "2026-08-01" } }, p4: Object.assign({}, tom, { space: "s-bare0" }) },
    log: { "l-a0001": { t: "weed", space: "s-bed1", iso: "2026-11-20", by: "mom", mins: 15 }, "l-a0002": { t: "weed", space: "s-bed1", iso: "2026-11-27", by: "dad", mins: 10 } } });
  const V = G.view(c), all = [G.summaryHTML(c, V), G.weedHTML(c, V)].concat(Object.keys(c.spaces).map(s => G.cardHTML(c, s, V))).join(" "), t = text(all);
  ok("no developer words, and no NaN / undefined / null on screen", !/research|\bpack\b|§|coef|model|undefined|NaN|\bnull\b|\bw0\b|COEF|fallback/i.test(t), (t.match(/research|\bpack\b|§|coef|model|undefined|NaN|\bnull\b|fallback/gi) || []).slice(0, 5));
  ok("names are escaped", all.includes("Pots &lt;b&gt;") && !all.includes("Pots <b>"));
  const bigNums = (t.match(/about \d+ h \d+ min|about \d+ min|about \d+ h/g) || []);
  ok("no decimal minutes or hours anywhere on screen", !/\d\.\d+ (min|h)\b/.test(t) && bigNums.length >= 2, bigNums);
  ok("next year's plantings get their own line", /Next year's plantings so far: about [\dh min]+ for 2027/.test(t));
  ok("hm(): under 10 whole minutes; under 2 h to 5 min; under 10 h to 10 min; more to the hour",
    G.hm(0) === "none" && G.hm(0.4) === "under a minute" && G.hm(7.4) === "about 7 min" && G.hm(12.8) === "about 15 min" && G.hm(119) === "about 2 h" && G.hm(222) === "about 3 h 40 min" && G.hm(3120.4) === "about 52 h" && G.hm(-3) === "none" && G.hm("x") === "none");
}

console.log("── 9b · a bed shared by crops with no size says so (SHAREDBED, the hub's check 2026-12-03) ──");
{
  const pep = { crop: "pepper-bell", year: 2026, season: "spring", how: "plant", space: "s-bed1", did: { out: "2026-05-01" } };
  const bas = { crop: "basil", year: 2026, season: "spring", how: "plant", space: "s-bed1", did: { out: "2026-05-01" } };
  const line = pl => { const c = mk({ spaces: { "s-bed1": bed("bare") }, plantings: pl }); return text(G.cardHTML(c, "s-bed1", G.view(c))); };
  const one = line({ p1: tom }), two = line({ p1: tom, p2: pep }), three = line({ p1: tom, p2: pep, p3: bas }), mixd = line({ p1: tom, p2: pep, p3: Object.assign({}, bas, { area: 8 }) });
  ok("one crop in the bed: no sharing line", !/share/.test(one), one);
  ok("two crops with no size: \"2 crops share this bed — counted as half each until you place them on the map\"", two.includes("2 crops share this bed — counted as half each until you place them on the map"), two);
  ok("three: \"…counted as a third each…\"", three.includes("3 crops share this bed — counted as a third each until you place them on the map"), three);
  ok("two without a size beside a sized one: \"2 crops share the rest of this bed — counted as half of it each…\"", mixd.includes("2 crops share the rest of this bed — counted as half of it each until you place them on the map"), mixd);
  const c2 = mk({ spaces: { "s-bed1": bed("bare") }, plantings: { p1: tom, p2: pep } }), V2 = G.view(c2), n2 = [V2.now.total, V2.now.weed, V2.season.total];
  const c3 = mk({ spaces: { "s-bed1": bed("bare") }, plantings: { p1: Object.assign({}, tom, { area: 16 }), p2: Object.assign({}, pep, { area: 16 }) } }), V3 = G.view(c3), n3 = [V3.now.total, V3.now.weed, V3.season.total];
  ok("the page's week for two crops with no size = the same two given 16 sq ft each (the bed's weeding counted once)", n2[0] === n3[0] && n2[1] === n3[1], [n2, n3]);
  const cel = (p, w, h) => Object.assign({}, p, { cells: { x: 0, y: 0, w, h } });
  const fullL = line({ p1: cel(tom, 4, 4), p2: cel(bas, 4, 4), p3: pep }), halfL = line({ p1: cel(tom, 2, 2), p2: pep });
  ok("two placed crops fill the bed + one not placed: \"…: no room left in this bed on the map — place it or make the others smaller\"",
    fullL.includes(": no room left in this bed on the map — place it or make the others smaller") && !/share/.test(fullL), fullL);
  ok("tomatoes placed on 2 × 2 + peppers not placed: no \"no room\" line and no \"crops share\" line", !/no room|crops share/.test(halfL), halfL);
  const rows = text(G.cardHTML(Object.assign(mk({ spaces: { r: { name: "Rows", kind: "rows", sqft: 100, order: 1 } }, plantings: { a: Object.assign({}, tom, { space: "r" }), b: Object.assign({}, pep, { space: "r" }) } })), "r"));
  ok("rows say \"these rows\"", rows.includes("2 crops share these rows"), rows);
}

console.log("── 10 · loading only when needed, and quick ──");
{
  ok("needed(): only when a space that is not put away has a planting",
    G.needed({ "s-bed1": bed("bare") }, { p1: tom }) && !G.needed({ "s-bed1": bed("bare") }, {}) && !G.needed({}, { p1: tom }) && !G.needed({ "s-bed1": Object.assign(bed("bare"), { hid: "2026-01-01" }) }, { p1: tom }) && !G.needed(null, null));
  const c = mk({ spaces: { "s-bed1": bed("bare") }, plantings: { p1: tom } }), v1 = G.view(c);
  ok("worked out once per change: the same inputs give the same answer back", G.view(c) === v1);
  ok("…a new record works it out again", G.view(Object.assign({}, c, { log: { "l-a0001": { t: "weed", space: "s-bed1", iso: "2026-06-09", by: "mom" } } })) !== v1);
  const S = {}, Pl = {}, crops = ["tomato", "carrot", "pepper", "lettuce", "bean", "squash", "cucumber", "okra", "onion", "garlic"];
  crops.forEach((cr, i) => { S["s-b" + i + "aa"] = Object.assign(bed(i % 2 ? "organic" : "bare"), { name: "Bed " + i, order: i }); Pl["p" + i] = { crop: cr, year: 2026, season: "spring", how: "plant", space: "s-b" + i + "aa", did: { out: "2026-04-20" } }; });
  const log = {}; for (let i = 0; i < 40; i++) log["l-x" + String(i).padStart(4, "0")] = { t: "weed", space: "s-b" + (i % 10) + "aa", iso: W.dayIso(W.isoDay("2026-04-01") + i * 2), by: "mom", mins: 10 + i };
  const t0 = process.hrtime.bigint(); const big = mk({ spaces: S, plantings: Pl, log }); G.summaryHTML(big); G.weedHTML(big); Object.keys(S).forEach(s => G.cardHTML(big, s));
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  console.log("    10 beds, 40 records: " + Math.round(ms) + " ms");
  ok("10 beds and 40 records are worked out in under 1.5 seconds", ms < 1500, ms);
  ok("file size under 30 KB", Buffer.byteLength(RAW) < 30 * 1024, Buffer.byteLength(RAW));
}

console.log("── 11 · on the page (garden.js's GARDENWORKHOOK, made-up family, stub database) ──");
{
  const vm = require("vm"), GSRC = fs.readFileSync(path.join(__dirname, "garden.js"), "utf8");
  function boot(o) {
    o = o || {};
    const S = { writes: [], listens: [], fns: {}, scripts: [], mom: o.mom !== false, kiosk: !!o.kiosk, dry: !!o.dry, today: o.today || "2026-06-10" };
    const nodes = {}, el = id => ({ id, tagName: "DIV", innerHTML: "", value: "", checked: false, style: {}, focus() {}, appendChild() {}, contains() { return false; } });
    const document = { getElementById: id => nodes[id] || (nodes[id] = el(id)), createElement: t => { const e = el(t); e.tag = t; return e; },
      head: { appendChild: e => { if (e.tag === "script") S.scripts.push(e); } }, activeElement: null };
    const db = { ref(p) { return { set(v) { S.writes.push({ op: "set", path: p, val: JSON.parse(J(v)) }); }, update(v) { S.writes.push({ op: "update", path: p }); },
      remove() { S.writes.push({ op: "remove", path: p }); }, push() { S.writes.push({ op: "push", path: p }); }, on(ev, fn) { S.listens.push(p); S.fns[p] = fn; }, once() { S.writes.push({ op: "once", path: p }); } }; } };
    const LS = {};
    const ctx = { console: { log() {}, warn() {} }, Date, Math, JSON, document, db, _todayStr: () => S.today, _dryRun: () => S.dry, momHere: () => S.mom, _kioskD: () => S.kiosk,
      gwShowToast() {}, giftNowRepaint() {}, HA_LS: { getItem: k => (k in LS ? LS[k] : null), setItem: (k, v) => { LS[k] = String(v); } },
      tab: "moms-plan", mpSubView: "garden", location: { hostname: "localhost" }, fetch: () => { S.net = (S.net || 0) + 1; return Promise.reject(new Error("no network in this test")); } };
    ctx.window = ctx; vm.createContext(ctx);
    vm.runInContext(GSRC, ctx, { filename: "garden.js" });
    S.ctx = ctx; S.T = ctx._gdTest; S.root = el("content"); S.doc = document;
    S.load = () => { let n = 0; for (let r = 0; r < 4; r++) S.scripts.filter(e => !e.done).forEach(e => { e.done = true; n++; const f = e.src.split("?")[0]; vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), ctx, { filename: f }); if (e.onload) e.onload(); }); return n; };
    S.files = () => S.scripts.map(e => e.src.split("?")[0]);
    S.work = () => S.files().filter(f => /^gardenwork(page)?\.js$/.test(f)).sort().join();
    S.open = role => { ctx.renderGarden(S.root, "<nav/>", role); return S.root.innerHTML; };
    S.html = () => S.root.innerHTML;
    return S;
  }
  // open the page with the data in, but on `tab` first (This week draws before any data, so nothing is loaded by that)
  function ready(d, o) {
    o = o || {};
    const S = boot(o); S.open(o.role); S.load();
    ["place", "picks", "dates", "plantings", "snooze"].forEach(k => { const f = S.fns["garden/" + k]; if (f) f({ val: () => null }); });
    S.load(); S.T.setData(d || {}); S.T.reset();
    if (o.tab) S.ctx.gdnSec(o.tab); else S.T.draw();
    S.load(); S.T.draw(); S.writes.length = 0; return S;
  }
  const FAM = { picks: { tomato: { on: true }, carrot: { on: true } }, place: { pack: "nc-central", ts: 1 },
    spaces: { "s-bed1aa": { name: "Bed 1", kind: "bed", w: 4, l: 8, mulch: "bare", water: "hand", order: 0, ts: 1 }, "s-heap01": { name: "Heap", kind: "compost", order: 1, ts: 1 } },
    plantings: { p1: { crop: "tomato", year: 2026, season: "spring", how: "plant", key: "plant-spring", did: { out: "2026-05-01" }, space: "s-bed1aa", ts: 1 } } };
  const NOPLACE = Object.assign({}, FAM, { plantings: { p1: Object.assign({}, FAM.plantings.p1, { space: null }) } });
  const OKR = new RegExp(GSRC.match(/const GD_OK=(\/.*\/);/)[1].slice(1, -1)), MOMR = new RegExp(GSRC.match(/const GD_MOM=(\/.*\/);/)[1].slice(1, -1));
  ok("GD_OK takes garden/log/l-<4–24 of a-z0-9> and nothing looser; GD_MOM leaves it out (Dad can)", OKR.test("garden/log/l-ab12") && OKR.test("garden/log/l-" + "a".repeat(24))
    && !OKR.test("garden/log/l-ab1") && !OKR.test("garden/log/l-AB12") && !OKR.test("garden/log/x-ab12") && !OKR.test("garden/log") && !OKR.test("garden/log/l-ab12/mins") && !MOMR.test("garden/log/l-ab12"));
  const B = boot(); B.open();
  ok("opening the page listens to garden/log once, and loads neither work file", B.listens.filter(p => p === "garden/log").length === 1 && B.work() === "");
  const N1 = ready(NOPLACE), N1w = N1.work(); N1.ctx.gdnSec("mine"); N1.load();
  ok("a family with no space that has a planting: neither file loads on This week or ⚙ My garden, and no work line shows", N1w === "" && N1.work() === "" && !/⏱|🌿 Weeding/.test(N1.html()));
  const N2 = ready(Object.assign({}, FAM, { spaces: { "s-bed1aa": Object.assign({}, FAM.spaces["s-bed1aa"], { hid: "2026-05-30" }) } }));
  ok("…nor when the planting's space is put away", N2.work() === "");
  const C = ready(FAM, { tab: "crops" }); const cW = C.work(); C.ctx.gdnSec("seeds"); C.load(); const sW = C.work();
  C.ctx.gdnOpen("tomato"); C.load(); const kW = C.work();
  ok("Crops, Seeds and a crop card load neither work file", cW === "" && sW === "" && kW === "", [cW, sW, kW]);
  C.ctx.gdnSec("week"); C.load(); C.T.draw();
  ok("📅 This week loads both, for a family with a space that has a planting", C.work() === "gardenwork.js,gardenworkpage.js", C.files());
  const wk = C.html(), iG = wk.indexOf("🌱 Growing now"), iW = wk.indexOf("🌿 Weeding");
  ok("…and shows 🌿 Weeding folded, right after 🌱 Growing now", iW > 0 && (iG < 0 || iG < iW) && /<details class="gdn-miss"[^>]*gdnWkFold/.test(wk) && (wk.indexOf("✅ Do now") < 0 || wk.indexOf("✅ Do now") > iW), [iG, iW]);
  ok("…a space never weeded reads \"Not weeded yet\" with ✓ Weeded", /Not weeded yet/.test(text(wk)) && /gdnWkDone\(&#39;s-bed1aa&#39;\)/.test(wk));
  const R = boot(); R.ctx.gardenNowLines(); R.load(); ["picks", "place", "dates", "plantings", "snooze"].forEach(k => { const f = R.fns["garden/" + k]; if (f) f({ val: () => clone(FAM[k] || null) }); }); R.load(); R.ctx.gardenNowLines(); R.load();
  ok("the 🔴 NOW line loads neither work file and never listens to garden/log or garden/spaces", R.work() === "" && R.listens.indexOf("garden/log") < 0 && R.listens.indexOf("garden/spaces") < 0, [R.files(), R.listens]);
  // ⚙ My garden ▸ 🧺 Spaces: the summary and each growing card's minutes
  const M = ready(FAM, { tab: "mine" }), mh = M.html(), mt = text(mh);
  ok("⚙ My garden loads both and puts \"⏱ This plan\" under the 🧺 Spaces intro, marked as an estimate", M.work() === "gardenwork.js,gardenworkpage.js" && mh.indexOf("⏱ This plan") > mh.indexOf("🧺 Spaces") && mh.indexOf("⏱ This plan") < mh.indexOf("Bed 1") && /This plan: about .* 🤔 estimate/.test(mt));
  ok("…Bed 1's card shows its minutes and its weeding; the compost heap's shows none", (() => { const b = mh.slice(mh.indexOf("Bed 1"), mh.indexOf("Heap")), hp = mh.slice(mh.indexOf("Heap")); return /⏱ This week: about \d+ min/.test(text(b)) && /Weeding: not weeded yet/.test(text(b)) && !/⏱/.test(hp); })());
  ok("…with no forecast on this device, watering says it assumes a normal month's rain", /Watering assumes a normal June's rain/.test(mt) && !M.net);
  // ✓ Weeded: one record; "took me" rides on it; Undo removes it
  const W1 = ready(FAM); W1.doc.getElementById("gdn-wkm-s-bed1aa").value = "25"; W1.ctx.gdnWkDone("s-bed1aa");
  const w = W1.writes;
  ok("✓ Weeded writes ONE record at garden/log/l-…: {t:\"weed\", space, iso: today, by:\"mom\", mins: 25}", w.length === 1 && w[0].op === "set" && /^garden\/log\/l-[a-z0-9]{4,24}$/.test(w[0].path)
    && J(w[0].val) === J({ t: "weed", space: "s-bed1aa", iso: "2026-06-10", by: "mom", mins: 25 }), w);
  ok("…the page shows ↩ Undo, and the line now counts from today (due in N days)", /↩ Undo/.test(W1.html()) && /✓ Weeded Bed 1 \(25 min\)/.test(text(W1.html())) && /Due in \d+ days?/.test(text(W1.html())));
  W1.ctx.gdnUndoIt();
  ok("↩ Undo removes that one record and nothing else", W1.writes.length === 2 && W1.writes[1].op === "remove" && W1.writes[1].path === w[0].path, W1.writes);
  const W2 = ready(FAM); W2.ctx.gdnWkDone("s-bed1aa");
  ok("no minutes typed: the record has no mins", W2.writes.length === 1 && !("mins" in W2.writes[0].val));
  const W3 = ready(FAM); W3.doc.getElementById("gdn-wkm-s-bed1aa").value = "2.5"; W3.ctx.gdnWkDone("s-bed1aa");
  ok("odd minutes: nothing written, a plain message in the open group", W3.writes.length === 0 && /whole number from 1 to 600/.test(text(W3.html())) && W3.T.wkFold().weed === true);
  const D = ready(FAM, { mom: false, kiosk: true, role: "dad" }); D.ctx.gdnWkDone("s-bed1aa");
  ok("Dad on his own link: ✓ Weeded writes the record with by:\"dad\"", D.writes.length === 1 && D.writes[0].val.by === "dad", D.writes);
  const Y = ready(FAM, { dry: true }); Y.ctx.gdnWkDone("s-bed1aa");
  ok("?dryrun=1: ✓ Weeded writes nothing to the database", Y.writes.length === 0);
  const K = boot({ mom: false }); const kh = K.open(); K.ctx.gdnWkDone("s-bed1aa"); K.ctx.gdnWkFold("weed", true);
  ok("a kid's device: locked, nothing read, no file loaded, ✓ Weeded writes nothing", /Mom and Dad only/.test(kh) && K.listens.length === 0 && K.scripts.length === 0 && K.writes.length === 0);
  const P2 = ready(FAM);
  ok("put() refuses any other log record (water, a put-away or missing space, extra fields, a future day)", [
    { t: "water", space: "s-bed1aa", iso: "2026-06-10", by: "mom" }, { t: "weed", space: "s-zzzz01", iso: "2026-06-10", by: "mom" },
    { t: "weed", space: "s-bed1aa", iso: "2026-06-10", by: "mom", text: "x" }, { t: "weed", space: "s-bed1aa", iso: "2026-06-11", by: "mom" }].every(v => P2.T.put("garden/log/l-test01", v) === false) && P2.writes.length === 0);
  const P3 = boot(); P3.open(); P3.T.setData(FAM);
  ok("…and refuses a ✓ Weeded record before the work files are loaded", P3.T.put("garden/log/l-test01", { t: "weed", space: "s-bed1aa", iso: "2026-06-10", by: "mom" }) === false && P3.writes.length === 0);
  // the family's own crops reach the work model (the hub's check 2026-12-03: a "kind of Tomatoes" read as young beside its parent)
  const OWN = Object.assign({}, FAM, {
    mycrops: { "my-cherok1": { name: "Cherokee Purple", base: "tomato", ts: 1 }, "my-gcherry": { name: "Ground cherry", mark: "🟡", ts: 1 } },
    spaces: Object.assign({}, FAM.spaces, { "s-bed2aa": Object.assign({}, FAM.spaces["s-bed1aa"], { name: "Bed 2", order: 2 }), "s-bed3aa": Object.assign({}, FAM.spaces["s-bed1aa"], { name: "Bed 3", order: 3 }),
      "s-bed4aa": Object.assign({}, FAM.spaces["s-bed1aa"], { name: "Bed 4", order: 4 }) }),
    plantings: Object.assign({}, FAM.plantings, { p2: Object.assign({}, FAM.plantings.p1, { crop: "my-cherok1", space: "s-bed2aa" }), p3: Object.assign({}, FAM.plantings.p1, { crop: "my-gcherry", space: "s-bed3aa" }),
      p4: Object.assign({}, FAM.plantings.p1, { crop: "zzz-not-a-crop", space: "s-bed4aa" }) }) });
  let O = null, thrown = null; try { O = ready(OWN, { tab: "mine" }); } catch (e) { thrown = String(e); }
  const oh = O ? O.html() : "", card = (a, b) => text(oh.slice(oh.indexOf(a), b ? oh.indexOf(b) : undefined));
  const c1 = card("Bed 1", "Bed 2"), c2 = card("Bed 2", "Bed 3"), c3 = card("Bed 3", "Bed 4"), c4 = card("Bed 4");
  const mins = c => (c.match(/This week: about (\d+) min/) || [])[1], stage = c => (c.match(/: (young, keep it weed-free|leaves shade the soil|picking season|growing|no crop numbers[^·]*)/) || [])[1];
  console.log("    own crops on the page: " + J({ tomato: [mins(c1), stage(c1)], kindOf: [mins(c2), stage(c2)], scratch: [mins(c3), stage(c3)], unknown: [mins(c4), stage(c4)] }));
  ok("a \"kind of Tomatoes\" planted the same day gets the same stage and minutes as Tomatoes", !thrown && !!mins(c1) && mins(c1) === mins(c2) && stage(c1) === stage(c2) && /Cherokee Purple/.test(c2) && !/no crop numbers/.test(c2), [c1, c2]);
  ok("a crop made from scratch says plainly it has no crop numbers and is counted as a plain planting", /🟡 Ground cherry: no crop numbers for this one — counted as a plain planting/.test(c3), c3);
  ok("a planting whose crop is found nowhere does not throw, and gets the same plain line", !thrown && /no crop numbers for this one — counted as a plain planting/.test(c4), thrown || c4);
  {
    const VO = G.view(Object.assign(mk({ spaces: OWN.spaces, plantings: OWN.plantings, packs: [P, X, { id: "mine", byId: id => id === "my-cherok1" ? Object.assign({}, P.byId("tomato"), { id: "my-cherok1", name: "Cherokee Purple", _base: "tomato" }) : null }] })));
    const r1 = VO.bySid["s-bed1aa"], r2 = VO.bySid["s-bed2aa"];
    ok("…and in the builders alone: the kind-of crop's whole week equals its parent's, part for part", J([r1.weed, r1.water, r1.care, r1.harvest, r1.oneOff]) === J([r2.weed, r2.water, r2.care, r2.harvest, r2.oneOff]) && r1.total > 0, [r1.total, r2.total]);
    ok("…and the year too", VO.season.bySpace["s-bed1aa"] === VO.season.bySpace["s-bed2aa"]);
  }
  const F = ready(FAM); F.ctx.gdnWkFold("weed", true); F.T.draw();
  ok("a fold stays open across a redraw (gdnWkFold)", /<details class="gdn-miss" open/.test(F.html()));
}
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
