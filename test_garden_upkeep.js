/*
 * Node tests for 📋 Steps on every crop card, part 1: the preloaded upkeep (GARDENUPKEEP 2026-12-02, PLAN §4.17; her words: "Kind of
 * like the recipe cards where you can add different steps that need to be done … it would help with maintenance"; her answer "Yes,
 * in that order": preloaded upkeep and her own steps in ONE list).
 *   · one Steps list on every card: the seedling chain that was there (🌱 Started), then the upkeep from the care calendar
 *   · every line is the file's: same items, same source, same sureness — nothing added, nothing upgraded
 *   · a conflict shows both sides; an inPack fact the card already shows appears once; `unknown` pests are named, never timed
 *   · a "kind of" own crop gets its parent's upkeep; one from scratch gets none, said in plain words
 *   · gardencare_nc_central.js loads only when a crop card is drawn: never for This week alone, never for the NOW line;
 *     a place with no care file shows the chain alone, with no error; a failed load says so and the card still works
 *   · nothing is saved
 * Dates are passed in; the clock is never read.
 *   run:  node test_garden_upkeep.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 700) + ")" : "")); } }
const clone = v => v == null ? v : JSON.parse(JSON.stringify(v));
const SRC = fs.readFileSync(path.join(__dirname, "garden.js"), "utf8");
const B0 = require(path.join(__dirname, "gardenpack_nc_central.js"));
const X0 = require(path.join(__dirname, "gardenpack_nc_central_extra.js"));
const K0 = require(path.join(__dirname, "gardencare_nc_central.js"));
const PACKS = { "nc-central": B0, "nc-central-extra": X0 };

function boot(o) {
  o = o || {};
  const S = { writes: [], listens: [], fns: {}, scripts: [], mom: o.mom !== false, kiosk: !!o.kiosk, dry: !!o.dry, today: o.today || "2026-12-02", failCare: !!o.failCare };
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
  S.load = () => { S.scripts.filter(e => !e.done).forEach(e => { e.done = true; const f = e.src.split("?")[0];
    if (S.failCare && /gardencare/.test(f)) { if (e.onerror) e.onerror(); return; }
    vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), ctx, { filename: f }); if (e.onload) e.onload(); }); };
  S.files = () => S.scripts.map(e => e.src.split("?")[0]);
  S.care = () => S.files().filter(f => /gardencare/.test(f)).length;
  S.open = role => { ctx.renderGarden(S.root, "<nav/>", role); return S.root.innerHTML; };
  S.html = () => S.root.innerHTML;
  S.txt = () => S.root.innerHTML.replace(/<[^>]+>/g, " ").replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ");
  S.card = id => { ctx.gdnOpen(id); S.load(); S.load(); S.T.draw(); return S.html(); };
  S.careIds = () => (S.html().match(/data-care="([^"]+)"/g) || []).map(s => s.slice(11, -1));
  return S;
}
function ready(d, o) { const S = boot(o); S.open(o && o.role); S.load(); S.T.setData(d || {}); S.T.reset(); S.load(); S.T.draw(); S.load(); S.writes.length = 0; return S; }
const pick = (...ids) => { const o = {}; ids.forEach(id => { o[id] = { on: true, ts: 1 }; }); return o; };
const SHELF = { pack: "nc-central", has: { shelf: true } };
const CP = "my-cp0001", NEW = "my-zz0001", MU = "my-mu0001";
const KINDS = { [CP]: { name: "Cherokee Purple", base: "tomato", ts: 10 }, [NEW]: { name: "Ground cherry", ts: 12 }, [MU]: { name: "Bronze Star", base: "muscadine", ts: 13 } };
// what careFor gives, minus month tasks the card already shows from the pack (inPack "<this crop>.<field>")
function expected(id) {
  const r = K0.careFor(id, PACKS), c = r && (B0.byId(id) || X0.crops.find(x => x.id === id));
  if (!r) return null;
  const shown = k => k === "harvest" ? !!(c.harvest && c.harvest.v && c.harvest.v.text) : ["prune", "feed", "plantWhen", "win"].indexOf(k) >= 0 ? !!c[k] : false;
  const dup = e => { const m = /^([a-z0-9-]+)\.([A-Za-z]+)$/.exec(e.inPack || ""); return !!(m && m[1] === id && shown(m[2])); };
  const ids = ["prune", "feed"].filter(k => c[k] && c[k].v).map(k => "pack-" + k)
    .concat(r.feed.map(e => e.id), r.fruit.map(e => e.id), r.tasks.filter(e => !dup(e)).map(e => e.id), r.water.map(e => e.id), r.watch.map(e => e.id));
  return { ids: ids.sort(), r, c, dup: r.tasks.filter(dup).map(e => e.id) };
}

console.log("\n# loading: the care file only when a crop card is drawn");
{
  const S = boot();
  ok("loading garden.js loads nothing", S.scripts.length === 0);
  const N = boot(); N.T.setData({ picks: pick("tomato") }); N.ctx.gardenNowLines(); N.load(); N.ctx.gardenNowLines(); N.load();
  ok("the NOW line with crops picked: the care file is never loaded", N.care() === 0 && N.files().length > 0, N.files());
  const W = ready({ place: SHELF });
  ok("the page open on This week with nothing picked: no care file", W.care() === 0);
  W.ctx.gdnSec("crops"); W.ctx.gdnSec("seeds"); W.ctx.gdnSec("mine"); W.load();
  ok("… nor on Crops, Seeds or My garden", W.care() === 0);
  W.ctx.gdnOpen("tomato");
  ok("a crop card opens: the care file is asked for once, and the card says it's loading meanwhile", W.care() === 1 && /Loading the upkeep…/.test(W.txt()));
  W.load(); W.T.draw();
  ok("… once it's here the upkeep shows", /🧰 Upkeep/.test(W.txt()) && W.careIds().length > 0);
  W.card("squash-summer"); W.card(CP); W.ctx.gdnBack(); W.card("tomato");
  ok("other cards: never loaded again", W.care() === 1);
  // part 2 (GARDENOWNSTEPS): a picked crop's due upkeep shows on This week, so This week loads it once a crop is picked
  const Z = ready({ place: SHELF, picks: pick("tomato") });
  ok("This week with a crop picked: the care file loads once (a due upkeep line needs it) — part 2's rule", Z.care() === 1);
  ok("a family with nothing picked who never opens a card never loads it (every tab, the NOW line)", (() => { const Y = ready({ place: SHELF }); ["crops", "seeds", "mine", "week"].forEach(k => Y.ctx.gdnSec(k)); Y.ctx.gardenNowLines(); Y.load(); return Y.care() === 0; })());
  const F = ready({ place: SHELF, picks: pick("tomato") }, { failCare: true, today: "2027-03-01" });
  F.card("tomato");
  ok("the care file fails to load: the card says so with Try again, and the rest of the card is there", /Couldn't load the upkeep list/.test(F.txt()) && /gdnRetry\(\)/.test(F.html()) && /Plant out/.test(F.txt()) && !/Couldn't load the garden lists/.test(F.txt()));
  F.ctx.gdnSec("week");
  ok("… and This week is unharmed", !/Couldn't load the garden lists/.test(F.txt()) && /Tomatoes/.test(F.txt()) && /Start indoors under lights/.test(F.txt()));
  const P = boot(); delete P.T.CARE_FILE["nc-central"]; P.open(); P.load(); P.T.setData({ place: SHELF, picks: pick("tomato") }); P.T.reset(); P.load(); P.T.draw(); P.load();
  P.card("tomato");
  ok("a place whose pack has no care file: the chain alone — no upkeep, no load, no error", P.care() === 0 && /📋 Steps/.test(P.txt()) && !/Upkeep/.test(P.txt()) && !/Couldn't/.test(P.txt()));
}

console.log("\n# one Steps list: the seedling chain, then the upkeep");
{
  const S = ready({ place: SHELF, picks: pick("tomato"), plantings: { p1: { crop: "tomato", year: 2027, season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2027-02-20" }, ts: 1 } } }, { today: "2027-03-01" });
  const h = S.card("tomato"), t = S.txt();
  const a = h.indexOf("📋 Steps"), b = h.indexOf("🌱 Started"), c = h.indexOf("🧰 Upkeep"), g = h.indexOf('class="gdn-grid"');
  ok("the card has ONE \"📋 Steps\" list: 🌱 Started (the chain as it was) first, then 🧰 Upkeep", (h.match(/📋 Steps/g) || []).length === 1 && a >= 0 && a < b && b < c, [a, b, c]);
  ok("… the planting's next step and Every step › are still there", /Every step ›/.test(t) && /next: /.test(t));
  ok("… it sits where the Started list was, before the planting windows", c < g);
  const N = ready({ place: SHELF, picks: pick("tomato") }); N.card("tomato");
  ok("no planting yet: the chain part says when its steps come (no dates made up)", /worked out from the day you tick ✓ Started/.test(N.txt()) && !/🌱 Started/.test(N.txt()));
}

console.log("\n# every line is the file's: the same items, sources and sureness");
{
  const S = ready({ place: SHELF, picks: pick("tomato") }); S.ctx.gdnMoreToggle && S.ctx.gdnMoreToggle(); S.card("tomato"); S.load();
  const all = B0.crops.concat(X0.crops).map(c => c.id);
  const bad = [], badSure = [];
  all.forEach(id => {
    const E = expected(id), U = S.T.upkeepOf(id);
    if (!E || !U) { bad.push(id + ":none"); return; }
    const got = U.lines.map(x => x.id).sort();
    if (JSON.stringify(got) !== JSON.stringify(E.ids)) bad.push({ id, got, want: E.ids });
    U.lines.forEach(x => {
      const e = x.pack ? E.c[x.id.slice(5)] : K0.byId(x.id);
      if (!e || e.sure !== x.sure || e.src !== x.src) badSure.push(id + "/" + x.id);
    });
    if (JSON.stringify(U.unknown.map(u => u.id)) !== JSON.stringify(E.r.unknown.map(u => u.id))) bad.push(id + ":unknown");
  });
  ok("all " + all.length + " crops in both packs: exactly careFor's items (pack prune / feed, feed, fruit, month tasks, watering, watch) — none added, none dropped but the once-only ones", bad.length === 0, bad.slice(0, 3));
  ok("every line keeps the file's own source and sureness (never upgraded)", badSure.length === 0, badSure.slice(0, 5));
  const silent = all.filter(id => { const E = expected(id); return E && !E.ids.length && !E.r.unknown.length; });
  ok("crops the file and the pack are silent on get no lines (" + silent.length + " of them, sorrel among them)", silent.indexOf("sorrel") >= 0 && silent.every(id => S.T.upkeepOf(id).lines.length === 0));
  S.card("sorrel");
  ok("… and their card says the calendar has nothing more (sorrel)", /The care calendar has nothing more for Sorrel/.test(S.txt()));
  S.card("rhubarb");
  ok("rhubarb: the file has nothing, but its pack's own pruning line is there, with the pack's source", JSON.stringify(S.careIds()) === '["pack-prune"]' && /Remove flower stalks; divide every 3–4 years/.test(S.txt()));
  S.card("cabbage"); const t = S.txt();
  ok("\"quoted\" says quoted; advice for elsewhere says so; worked-out months say 📐", /Salisbury Post · quoted/.test(t) && /Sow True Seed · written for another area/.test(t) && /Imported cabbageworm · Mar–Apr · adults in early spring; 3–4 generations a year 📐 worked out/.test(t));
  ok("a pest's line: when, what to look for, what to do — the file's words", /👀 Green worms on the plants/.test(t) && /🧤 Treat at about 1 worm per plant and repeat in 5–7 days/.test(t));
  ok("the file's source codes are not shown as words (the badge names the source)", (S.card("squash-summer"), !/\((ENTO|BURKESVB)\)/.test(S.txt())) && /Burke County for the treatment timing/.test(S.txt()));
  S.card("tomato");
  ok("a guess riding on a read item keeps its own 🤔 (side-dress timing)", /Side-dress tomatoes, eggplant and okra 2–3 times a season/.test(S.txt()) && /then every 3–4 weeks 🤔 best guess/.test(S.txt()));
  ok("months read as words: Nov–Mar across New Year, Mar, Jun apart, Apr–Jun, Aug", S.T.monthWords([11, 12, 1, 2, 3]) === "Nov–Mar" && S.T.monthWords([3, 6]) === "Mar, Jun" && S.T.monthWords([4, 5, 6, 8]) === "Apr–Jun, Aug" && S.T.monthWords([1,2,3,4,5,6,7,8,9,10,11,12]) === "all year");
}

console.log("\n# both sides of a conflict; once-only; untimed pests");
{
  const S = ready({ place: SHELF, picks: pick("tomato", "muscadine") }); S.load();
  S.card("cabbage");
  ok("Harlequin bug: early spring, and the other page's \"mostly a fall problem\" beside it", /Watch for Harlequin bug · Mar–Apr/.test(S.txt()) && /↔ Another source says: another NC State page calls it mostly a fall problem/.test(S.txt()));
  S.card("tomato");
  ok("tomatoes in April: Rowan County's May 1, and NC State's calendar's April 15 beside it", /Hold off planting tomatoes until May 1/.test(S.txt()) && /↔ NC State's calendar says: young plants from April 15/.test(S.txt()));
  S.card("blueberry-southern-highbush");
  ok("highbush pruning: the Handbook's Nov–Mar and the crop list's \"late winter\", both kept", /Dormant, November–March; late winter is best/.test(S.txt()) && /↔ The crop list says: late winter/.test(S.txt()));
  ok("… and the month tasks that name ANOTHER crop's pack field still show (rabbiteye's pruning is not this card's)", S.careIds().indexOf("jan-prune-blueberries") >= 0);
  S.card("muscadine"); const ids = S.careIds();
  ok("muscadine: the pack's own pruning shows once, its Jan–Mar month task (inPack muscadine.prune) does not repeat it", ids.indexOf("pack-prune") >= 0 && ids.indexOf("jan-prune-muscadines") < 0, ids);
  ok("… the harvest task (inPack muscadine.harvest) is not repeated: the card's facts show the picking time", ids.indexOf("aug-muscadine-harvest") < 0 && /Picking time/.test(S.txt()));
  ok("… the pack's pruning keeps its own conflict, both sides", /✂️ Prune · Feb–Mar/.test(S.txt()) && /↔ Another source says: Jan–Mar/.test(S.txt()));
  ok("… the pack's feeding shows with its cut-off", /🌿 Feed · Mar, Jun/.test(S.txt()) && /Cut-off: none after early July/.test(S.txt()));
  S.card("tomato");
  ok("pests the research could not time are named once, as untimed — never a line with a time", /no time for here yet: Tomato hornworm/.test(S.txt()) && K0.unknown.every(u => S.careIds().indexOf(u.id) < 0));
}

console.log("\n# words for the gardener only: no research bookkeeping on any card (hub check 2026-12-02)");
{
  const S = ready({ place: SHELF, picks: pick("tomato", "muscadine"), mycrops: clone(KINDS) }); S.load(); S.card("muscadine"); S.load();
  const DEV = /research|\bthe pack\b|\bpack\b|this file|§|INFERRED|shorthand|appendix|PHRASES|read here as/i;
  const codes = Object.keys(K0.sources);
  const steps = () => { const h = S.html(), a = h.indexOf('class="gdn-steps"'), b = h.indexOf("🫘", a); return h.slice(a, b > a ? b : undefined).replace(/<[^>]+>/g, " ").replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " "); };
  const bad = [], codeBad = [];
  B0.crops.concat(X0.crops).map(c => c.id).concat([CP, MU]).forEach(id => {
    S.card(id); const t = steps();
    if (DEV.test(t)) bad.push(id + ": " + t.match(new RegExp(".{0,40}(" + DEV.source + ").{0,30}", "i"))[0]);
    const c = codes.filter(k => new RegExp("(^|[^A-Za-z0-9])" + k + "([^A-Za-z0-9]|$)").test(t) && !/^(NC|E|B)$/.test(k)); if (c.length) codeBad.push(id + ":" + c.join());
  });
  ok("every card in both packs (and two kinds of): the Steps list never talks about the research, the pack, this file, §, INFERRED or shorthand", bad.length === 0, bad.slice(0, 4));
  ok("… and never shows the care file's source codes as words (R1, ENTO, S5 …)", codeBad.length === 0, codeBad.slice(0, 4));
  S.card("blueberry-southern-highbush");
  ok("a note that carries a real caution keeps it, in plain words (blueberry flower buds)", /Check the Handbook page for which plants and when\./.test(S.txt()) && !/Research E cites/.test(S.txt()));
  S.card("muscadine");
  ok("… (muscadine mulch)", /Check the Handbook for what is kept clear\./.test(S.txt()));
  ok("… the pack's \"via research\" feed note is gone, the feeding itself stays", /🌿 Feed · Mar, Jun/.test(S.txt()) && !/via research/i.test(S.txt()));
  S.card("squash-summer");
  ok("plain notes stay as they are (first-detection dates; also NC State Entomology)", /The months come from first-detection dates in given years, not a fixed calendar/.test(S.txt()) && /Also NC State Entomology/.test(S.txt()) && !/files it under cucurbits/.test(S.txt()));
  ok("… the side-dress note keeps what the source says, not how it was read", /The source says beans, cabbage, peppers, potatoes, squash and sweet corn\./.test(S.txt()));
  S.card("cabbage");
  ok("a conflict's bookkeeping note is said plainly (harlequin bug: the second page is not named)", /\(The second page is not named\.\)/.test(S.txt()) && !/research E/i.test(S.txt()));
  ok("the care file itself is unchanged (its notes and facts stay; this is a page rule)", /research E's shorthand from the Handbook/.test(fs.readFileSync(path.join(__dirname, "gardencare_nc_central.js"), "utf8")));
}

console.log("\n# own crops: a kind of gets its parent's; one from scratch gets none");
{
  const S = ready({ place: SHELF, picks: pick("tomato", CP), mycrops: clone(KINDS) }); S.load();
  S.card("tomato"); const t = S.careIds();
  S.card(CP);
  ok("Cherokee Purple (a kind of Tomatoes): Tomatoes' upkeep, line for line, said to come from Tomatoes", JSON.stringify(S.careIds()) === JSON.stringify(t) && /From Tomatoes, the crop it's a kind of/.test(S.txt()));
  S.card(MU); S.load(); S.T.draw();
  ok("Bronze Star (a kind of the extra pack's muscadine): muscadine's, the once-only rule the same", (S.card("muscadine"), t !== null) && (() => { const m = S.careIds(); S.card(MU); return JSON.stringify(S.careIds()) === JSON.stringify(m); })());
  S.card(NEW);
  ok("Ground cherry (from scratch): no upkeep, said plainly, nothing guessed from its name", /No upkeep is preloaded for a crop of your own from scratch/.test(S.txt()) && S.careIds().length === 0);
}

console.log("\n# nothing is saved; who sees it");
{
  const S = ready({ place: SHELF, picks: pick("tomato"), mycrops: clone(KINDS) });
  ["tomato", "cabbage", CP, NEW].forEach(id => S.card(id));
  ok("opening cards with upkeep writes nothing", S.writes.length === 0);
  const D = ready({ place: SHELF, picks: pick("tomato") }, { mom: false, kiosk: true, role: "dad" }); D.card("tomato");
  ok("Dad's link: the same Steps list", /📋 Steps/.test(D.txt()) && /🧰 Upkeep/.test(D.txt()) && D.writes.length === 0);
  const K = boot({ mom: false }); K.open();
  ok("a kid's device: no page, nothing loaded", K.scripts.length === 0 && /Mom and Dad only/.test(K.html()));
}

console.log("\n# house rules");
{
  const a = SRC.indexOf("// GARDENUPKEEP_START"), b = SRC.indexOf("// GARDENUPKEEP_END"), blk = SRC.slice(a, b);
  ok("one marked block, GARDENUPKEEP_START … GARDENUPKEEP_END, with her words and the date", a > 0 && b > a && /Kind of like\s*\/\/ the recipe cards/.test(blk) && /2026-12-02/.test(blk));
  ok("every css class it uses starts gdn- (sm · main and the badge's read are the page's own modifiers)", (blk.match(/class="([^"]+)"/g) || []).every(c => { const L = c.slice(7, -1).split(" "); return /^gdn-/.test(L[0]) && L.every(x => /^gdn-/.test(x) || /^(sm|main|wide|read)$/.test(x)); }));
  ok("it writes nothing — no put(), no db", !/\bput\(|db\./.test(blk));
  ok("no family's names, towns or ZIPs", !/\b(Lincoln|Ellis|Lucy|Julian|Adrienne|Howe|Raleigh|Durham|Cary|Apex|2\d\d\d\d)\b/.test(blk));
  ok("no 🔀 in garden.js", SRC.indexOf("🔀") < 0);
  ok("index.html and sw.js still do not mention the care file (garden.js loads it itself)", ["index.html", "sw.js"].every(f => !/gardencare/i.test(fs.readFileSync(path.join(__dirname, f), "utf8"))));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
