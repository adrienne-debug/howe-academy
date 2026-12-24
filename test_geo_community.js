/* test_geo_community.js
 * Node tests — 🏘️ GEOCOMM: Stage 11 · Maps & my community, a side stage for 1st–2nd grade on the 🌍 Geography Path
 * (Andrew 2026-12-23, "go on all", on the 1st–2nd readiness list: extend Geography/US with "maps and community" — simple map
 * skills, community helpers, needs and wants; a stage on the unit, not a new unit).
 *
 *   1. wiring: one GEOCOMM block in the STARTER_UNITS block; it writes nothing and names no kid; no 🔀
 *   2. the stage and its deck: 35 flip cards in four families, each with a back and an emoji; no name used twice in the unit
 *   3. kids on the path keep their place: stages 1–10, their cards and ➡ are what they were; ➡ never goes to Stage 11
 *   4. the stage is offered beside ➡ as its own button (next to Landmarks' early button from Stage 3), until it was given
 *   5. a new kid can START on it: 35 cards into the list, two start learning; ➡ then goes to Stage 1
 *   6. drill and paper together: on Stage 11 the notebook insert reads the Maps & Community deck (what the kid is learning and
 *      has learned); on any other stage the insert is exactly what it was; notebooks.js prints the stage's words
 *   7. ＋ Add the new stages: a starterVer 5 copy gets the deck, its emoji, Stage 11 and starterVer 6 — nothing else, no kid write
 *   8. mutation check: each rule, broken on purpose in a copy of the code, is caught
 *
 * Reads the index.html beside it. Writes nothing; no network.
 */
const fs = require("fs"), path = require("path");
const DIR = __dirname, GM_OUT = require(path.join(DIR, "test_fixtures", "geo_maps_out.js"));   // 🧭 GEOMAPS (Stages 12–15, 2026-12-24) is newer and changes this record: taken out first — test_geo_maps.js checks Stage 11 beside it
const src = GM_OUT.out(fs.readFileSync(path.join(DIR, "index.html"), "utf8")), nbSrc = GM_OUT.nb(fs.readFileSync(path.join(DIR, "notebooks.js"), "utf8"));
const HoweGeo = require(path.join(DIR, "geo.js"));
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log("  ok  - " + name); } else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  " + JSON.stringify(extra).slice(0, 500) : "")); } }
const DECK = "Maps & Community", UNIT = "geography_path", TS = 1798000000000;

function world(o) {
  o = o || {}; const S = o.src || src;
  const a = S.indexOf("// STARTER_UNITS_START"), b = S.indexOf("// STARTER_UNITS_END");
  const line = name => { const s = S.indexOf("function " + name + "("); return S.slice(s, S.indexOf("\n", s) + 1); };
  const fn = name => { const s = S.indexOf("function " + name + "("); return S.slice(s, S.indexOf("\n}\n", s) + 3); };
  const VOCAB = S.slice(S.indexOf("const MAST_VOCAB_DEFS={"), S.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
  const G = { masteryData: {}, currData: { subjects: {} }, writes: [], dry: !!o.dry, unitStudies: {}, content: { innerHTML: "" }, window: { HoweGeo }, lazy: [], confirms: [] };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p, v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); },
    transaction(fn) { const v = fn(null); G.writes.push(["transaction", p, v]); return Promise.resolve({ committed: true }); } }; } };
  const api = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData; let unitStudies=G.unitStudies; let masteryKid="kid"; let unitOpenId=null; const notebookSettings={};
    const window=G.window;
    function momHere(){ return true; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function confirm(t){ G.confirms.push(t); return true; }
    function renderUnits(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function mastDefKeyOk(n){ return !/[.$#\\[\\]\\/]/.test(n); } function mastGateChapter(){ return null; }
    function haLazyLoad(name){ G.lazy.push(name); return Promise.reject(new Error("no loader")); }
    function mastTierAtLeast(){ return false; } function _nbActKeys(){ return []; } function _unitActs(){ return []; } function nbUnitDays(){ return {}; }
    ${VOCAB}
    ${S.slice(a, b)}
    ${line("_unitPortrait")}
    ${line("_unitCharDeck")}
    ${fn("haBuildUnitInsight")}
    return { STARTER_UNITS, STARTER_HOWTO, geoUnitRecord, geoHydrate, GEOC_CARDS, GEOC_STAGE_DEF, geocNbDeck, geocSides, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus,
      unitStageMoveUp, _unitStageRowsHtml, _ustStagesWithCards, haBuildUnitInsight, suPlan, suPending, suApply, suOpen, suRowHtml, get view(){ return suView; } };`)(G, db);
  api.G = G; return api;
}
const clone = x => JSON.parse(JSON.stringify(x));
const fresh = w => { const u = w.STARTER_UNITS.geography_path(); w.G.unitStudies[u.id] = u; return u; };
const deck = (u, k) => u.decks.find(d => d && d.key === k);
const items = (w, k) => w.G.masteryData[k] || [];
const bank = (w, k) => w.G.masteryData[k + "_custom_items"] || [];
const startAt = (w, n) => { w.unitStageFormOpen(UNIT, "kid"); w.unitStageFormSet("stage", String(n)); w.unitStageEnroll(); };
const allOn = (w, u, n) => { const all = items(w, "kid"); u.decks.forEach(d => d.cards.filter(c => c.stage === n).forEach(c => { const it = all.find(i => i.subject === d.key && i.prompt === c.name); if (it) { it.status = "active"; it.tier = "weekly"; } else all.push({ id: "on_" + d.key + c.name, subject: d.key, prompt: c.name, status: "active", tier: "weekly" }); })); };
const offeredW = (w, u, s, k) => w.geocSides(u, u.kidStage[k || "kid"], s.next, k || "kid", s.side).map(x => x.n);

console.log("── 1. wiring ──");
const c0 = src.indexOf("// GEOCOMM_START"), c1 = src.indexOf("// GEOCOMM_END"), blk = src.slice(c0, c1), code = blk.replace(/^\/\/.*$/gm, "");
ok("one GEOCOMM block, dated, inside the STARTER_UNITS block, right after GEOEXTRA", c0 > src.indexOf("// STARTER_UNITS_START") && c1 > c0 && c1 < src.indexOf("// STARTER_UNITS_END") && src.indexOf("// GEOCOMM_START", c0 + 1) < 0 && /2026-12-23/.test(blk) && src.indexOf("// GEOEXTRA_END\n") + "// GEOEXTRA_END\n".length === c0);
ok("the block writes nothing (no db.ref / .set( / .update( / storage) and names no kid", !/db\.ref\(|\.set\(|\.update\(|\.remove\(|HA_LS|localStorage/.test(blk) && !/\b(Julian|Lincoln|Ellis|Lucy|Adrienne|Sara|Sarah|Caleb|Taylor|Andrew|Makenzie|Melanie)\b/.test(code));
ok("no 🔀 in the block; every hook outside it is guarded by typeof (the block can be taken out)", blk.indexOf("\u{1F500}") < 0 && /typeof geocNbDeck==="function"/.test(src) && src.split('(typeof geocSides==="function")?geocSides(').length === 3);
ok("the how-to note for the deck (Mom's and the kid's)", (w => w.STARTER_HOWTO[DECK] && /flip to check/.test(w.STARTER_HOWTO[DECK].main) && w.STARTER_HOWTO[DECK].kid.length < 40)(world()));

console.log("── 2. the stage and its deck ──");
{ const w = world(), u = fresh(w), d = deck(u, DECK), st = u.stages.find(s => s.n === 11);
  ok("Stage 11 · Maps & my community (1st–2nd): ready at 30 of 35, open beside any stage, side-only; it is the last stage by number", st && st.label === "Maps & my community (1st\u20132nd)" && st.readyAt === 30 && st.openFrom === 1 && st.sideOnly === true && st.weeklyFrom === 0 && u.stages[u.stages.length - 1].n === 11 && u.stages.length === 11);
  ok("stages 1–10 are what they were (number, label, ready number; only Landmarks opens early)", u.stages.slice(0, 10).map(s => s.n + ":" + s.label + ":" + (s.readyAt || "") + ":" + (s.openFrom || "") + ":" + (s.sideOnly || "")).join("|") ===
    "1:The seven continents:::|2:Oceans & globe words:16::|3:My country:22::|4:State shapes by region:57::|5:State capitals:45::|6:Countries by continent:193::|7:World capitals:175::|8:Flags:174::|9:Rivers & mountains:22::|10:Landmarks:22:3:");
  ok("one new deck, last: Maps & Community, flip, two new cards at a time, grouped by family", u.decks[u.decks.length - 1] === d && d.mode === "flip" && d.introCap === 2 && d.groupBy === "family" && u.decks.length === 12);
  const fam = {}; d.cards.forEach(c => { (fam[c.family] = fam[c.family] || []).push(c.name); });
  ok("35 cards in four families, in this order: Community helpers 14 · Where I live 5 · Map skills 6 · Needs and wants 10 — all Stage 11", d.cards.length === 35 && Object.keys(fam).map(f => f + ":" + fam[f].length).join("|") === "Community helpers:14|Where I live:5|Map skills:6|Needs and wants:10" && d.cards.every(c => c.stage === 11));
  ok("the three asks are there: map skills (map symbol, map title, route), community helpers (firefighter, mail carrier), needs and wants (need, want, goods, services)", ["map symbol", "map title", "route", "firefighter", "mail carrier", "need", "want", "goods", "services"].every(n => d.cards.some(c => c.name === n)));
  ok("every card has a back in plain kid words (short, no name of a kid), and the back never just repeats the front", d.cards.every(c => typeof c.def === "string" && c.def.length >= 10 && c.def.length <= 80 && c.def.toLowerCase().indexOf(c.name.toLowerCase() + " ") !== 0));
  ok("every name is a legal database key and a plain lower-case word or two", d.cards.every(c => /^[a-z]+( [a-z]+){0,2}$/.test(c.name)));
  const mine = d.cards.map(c => c.name), rest = new Set([].concat(...u.decks.filter(x => x !== d).map(x => x.cards.map(c => c.name.toLowerCase()))));
  ok("no new name is used twice or is a card anywhere else in the unit (a kid's backs live in one list keyed by the front) — Stage 2's map words are not repeated", new Set(mine).size === 35 && !mine.some(n => rest.has(n)) && ["map", "globe", "compass rose", "map key", "north"].every(n => rest.has(n) && mine.indexOf(n) < 0), mine.filter(n => rest.has(n)));
  const others = Object.keys(w.STARTER_UNITS).filter(id => id !== UNIT).map(id => { try { return w.STARTER_UNITS[id]({}); } catch (e) { return null; } }).filter(Boolean);
  const otherNames = new Set([].concat(...others.map(x => [].concat(...(x.decks || []).map(dd => (Array.isArray(dd.cards) ? dd.cards : []).filter(c => c && c.def != null).map(c => String(c.name).toLowerCase()))))));
  ok("…and none is a card with a back in another starter unit the code can build here (" + others.length + " units)", others.length >= 10 && !d.cards.some(c => otherNames.has(c.name)), d.cards.filter(c => otherNames.has(c.name)).map(c => c.name));
  ok("card order keeps counting after Landmarks (817…851)", d.cards.map(c => c.order).join() === Array.from({ length: 35 }, (_, i) => 817 + i).join());
  ok("each card has its emoji on the record (35 keys, short strings, never a photo) — and no 🔀", Object.keys(u.visuals).length === 35 && d.cards.every(c => typeof u.visuals[DECK + "_" + c.name] === "string" && u.visuals[DECK + "_" + c.name].length <= 6) && JSON.stringify(u.visuals).indexOf("\u{1F500}") < 0 && !/data:|imageUrl|<svg/.test(JSON.stringify(u.visuals)));
  w.geoHydrate(u, HoweGeo);
  ok("geo.js's pictures leave the emoji alone", d.cards.every(c => typeof u.visuals[DECK + "_" + c.name] === "string"));
  ok("starterVer 6; the description names the side stage", u.starterVer === 6 && /Maps & my community/.test(u.desc));
}

console.log("── 3. kids on the path keep their place ──");
{ const OLD = src.replace("return geocAdd(geoExtraAdd(geoAdoptAdd(geoStatesAdd(rec,home,o),home,o),home,o),o);", "return geoExtraAdd(geoAdoptAdd(geoStatesAdd(rec,home,o),home,o),home,o);");
  ok("(the comparison copy: the same code with Stage 11 left off the record)", OLD !== src && !deck(world({ src: OLD }).STARTER_UNITS.geography_path(), DECK));
  [1, 2, 4, 7, 9].forEach(n => {
    const A = world(), ua = fresh(A), B = world({ src: OLD }), ub = fresh(B); startAt(A, n); startAt(B, n);
    const sa = A.unitStageStatus(ua, "kid"), sb = B.unitStageStatus(ub, "kid");
    ok("a kid started on Stage " + n + ": the same cards, list, learning cards, settings and stage record as before; ➡ goes where it went", JSON.stringify(A.G.masteryData) === JSON.stringify(B.G.masteryData) && JSON.stringify(Object.assign({}, ua.kidStage.kid, { ts: 0 })) === JSON.stringify(Object.assign({}, ub.kidStage.kid, { ts: 0 })) &&
      sa.next.n === sb.next.n && sa.total === sb.total && sa.need === sb.need && !bank(A, "kid").some(c => c.cat === DECK));
  });
  const w = world(), u = fresh(w); startAt(w, 1); const seen = [1];
  for (let i = 0; i < 12; i++) { allOn(w, u, u.kidStage.kid.stage); const s = w.unitStageStatus(u, "kid"); if (!s.next) break; w.unitStageMoveUp(UNIT, "kid"); seen.push(u.kidStage.kid.stage); }
  ok("walking the path with ➡: 1 → 2 → … → 10 and it ends there — ➡ never goes to Stage 11, and no Stage 11 card is ever given", seen.join() === "1,2,3,4,5,6,7,8,9,10" && w.unitStageStatus(u, "kid").next === null && !bank(w, "kid").some(c => c.cat === DECK) && !items(w, "kid").some(i => i.subject === DECK));
}

console.log("── 4. offered beside ➡, its own button ──");
{ const w = world(), u = fresh(w); startAt(w, 2);
  let s = w.unitStageStatus(u, "kid"), h = w._unitStageRowsHtml(u, ["kid"]);
  ok("Stage 2: ➡ Stage 3 and “or ➡ Stage 11: Maps & my community (1st–2nd)” (not marked early — it is a side stage)", s.next.n === 3 && offeredW(w, u, s).join() === "11" && /or ➡ Stage 11: Maps &amp; my community \(1st\u20132nd\)<\/button>/.test(h) && /unitStageMoveUp\('geography_path','kid',undefined,11\)/.test(h) && !/Landmarks \(early\)/.test(h));
}
{ const w = world(), u = fresh(w); startAt(w, 4);
  let s = w.unitStageStatus(u, "kid"), h = w._unitStageRowsHtml(u, ["kid"]);
  ok("Stage 4 (a 2nd grader already on the path): Landmarks (early) AND Maps & my community, two buttons", s.next.n === 5 && offeredW(w, u, s).join() === "10,11" && /or ➡ Stage 10: Landmarks \(early\)<\/button>/.test(h) && /or ➡ Stage 11: Maps &amp; my community \(1st\u20132nd\)<\/button>/.test(h));
  const before = items(w, "kid").map(i => i.id + i.status).join(), b0 = bank(w, "kid").length; w.G.writes.length = 0;
  w.unitStageMoveUp(UNIT, "kid", undefined, 11);
  const added = bank(w, "kid").slice(b0);
  ok("tapping it asks first, then: the 35 cards join the list, the first two helpers start learning with their backs, flip mode; the kid is on Stage 11, from 4", w.G.confirms.length === 1 && /Start Maps & my community/.test(w.G.confirms[0]) && u.kidStage.kid.stage === 11 && u.kidStage.kid.from === 4 && added.length === 35 && added.every(c => c.cat === DECK) &&
    items(w, "kid").filter(i => i.subject === DECK).map(i => i.prompt + ":" + i.status + ":" + i.answer).join("|") === "firefighter:introduction:puts out fires and rescues people|police officer:introduction:keeps people safe and helps when there is trouble" &&
    w.G.masteryData.kid_settings.cat_modes[DECK] === "flip" && w.G.masteryData.kid_settings.cat_intro_max[DECK] === 2 && w.G.masteryData.kid_settings.definitions.route === "the way you go to get from one place to another");
  ok("…Stage 4's cards untouched (they keep reviewing)", items(w, "kid").filter(i => i.subject !== DECK).map(i => i.id + i.status).join() === before);
  ok("…only targeted writes (the kid's lists and settings leaves, kidStage, enrolled)", w.G.writes.length > 0 && w.G.writes.every(x => x[0] === "update" ? /^mastery\/kid(_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?$/.test(x[1]) : /^unitStudies\/geography_path\/(kidStage|enrolled)\/kid$/.test(x[1])));
  s = w.unitStageStatus(u, "kid");
  ok("on Stage 11: 35 cards, ready at 30; ➡ goes BACK to Stage 5 (where the path was left); Landmarks is not offered from here", s.total === 35 && s.need === 30 && s.next && s.next.n === 5 && offeredW(w, u, s).join() === "");
  allOn(w, u, 11); w.unitStageMoveUp(UNIT, "kid"); s = w.unitStageStatus(u, "kid");
  ok("➡ Stage 5 (from 11): ➡ then Stage 6; Maps & my community is not offered again, Landmarks is", u.kidStage.kid.stage === 5 && u.kidStage.kid.from === 11 && s.next.n === 6 && offeredW(w, u, s).join() === "10");
  ok("no card twice in the kid's list", (() => { const k = bank(w, "kid").map(c => c.cat + "|" + c.name), l = items(w, "kid").map(i => i.subject + "|" + i.prompt); return new Set(k).size === k.length && new Set(l).size === l.length; })());
}
{ const w = world({ dry: true }), u = fresh(w); startAt(w, 3); w.unitStageMoveUp(UNIT, "kid", undefined, 11);
  ok("?dryrun=1: starting the side stage writes nothing", w.G.writes.length === 0 && u.kidStage.kid.stage === 11);
}
{ const w = world(), u = fresh(w); startAt(w, 3); w.unitStageMoveUp(UNIT, "kid", undefined, 9);
  ok("asking for a stage that is not offered (9) still does nothing", u.kidStage.kid.stage === 3);
}

console.log("── 5. a new kid can start on it ──");
{ const w = world(), u = fresh(w); startAt(w, 11);
  let s = w.unitStageStatus(u, "kid");
  ok("Start form → Stage 11: 35 cards in the list, two learning; ➡ goes to Stage 1 · The seven continents", u.kidStage.kid.stage === 11 && u.kidStage.kid.from === undefined && bank(w, "kid").length === 35 && items(w, "kid").length === 2 && s.total === 35 && s.next && s.next.n === 1 && offeredW(w, u, s).join() === "");
  allOn(w, u, 11); s = w.unitStageStatus(u, "kid");
  ok("30 of 35 on the ladder is ready to move up", s.ready === true && s.on === 35);
  w.unitStageMoveUp(UNIT, "kid"); s = w.unitStageStatus(u, "kid");
  ok("➡: on Stage 1 with the 7 continents; ➡ then Stage 2, the ordinary path", u.kidStage.kid.stage === 1 && s.total === 7 && s.next.n === 2 && offeredW(w, u, s).join() === "");
}

console.log("── 6. drill and paper together ──");
{ const w = world(), u = fresh(w); startAt(w, 11); w.geoHydrate(u, HoweGeo);
  const all = items(w, "kid"); all.push({ id: "x1", subject: DECK, prompt: "doctor", status: "active", tier: "weekly" }, { id: "x2", subject: DECK, prompt: "nurse", status: "active", tier: "weekly" });
  const ins = w.haBuildUnitInsight("kid", u);
  ok("on Stage 11 the notebook insert reads the Maps & Community deck: learning = the two cards in the drill, each with its back and emoji", ins && ins.unitId === UNIT && ins.learning.map(m => m.name + "|" + m.group + "|" + m.bio + "|" + m.portrait.emoji).join("\n") === "firefighter|Community helpers|puts out fires and rescues people|\u{1F692}\npolice officer|Community helpers|keeps people safe and helps when there is trouble|\u{1F693}");
  ok("…learned = the cards on the ladder; coming up = the next cards of this stage; no list from another stage", ins.learned.map(m => m.name).join() === "doctor,nurse" && ins.next.map(m => m.name).join() === "dentist,veterinarian,teacher,librarian,mail carrier,farmer" && ins.extras.length === 0 && ins.extrasTitle === "");
  const cards = new Set(deck(u, DECK).cards.map(c => c.name));
  ok("…every card on the insert is a card of this stage — nothing from a stage the kid is not on", ins.learning.concat(ins.learned, ins.next).every(m => cards.has(m.name)));
  // notebooks.js prints it
  const W = { haNbTypeOf: k => ({ libk: "lib12" })[k] || "" }; (new Function("window", "document", nbSrc))(W, undefined);
  const DAYS5 = ["monday", "tuesday", "wednesday", "thursday", "friday"], dates = { monday: "January 4", tuesday: "January 5", wednesday: "January 6", thursday: "January 7", friday: "January 8" };
  const mk = units => ({ weekData: { dates, tasks: DAYS5.map((d, i) => ({ id: "t" + i, who: "libk", day: d, title: "📖 Reading " + i, time: "10:00 AM", mom: "none" })) }, weekNum: "week19", weekDates: "Jan 4–8, 2027", extraPages: {}, prevSummary: {}, pace: [],
    units: JSON.parse(JSON.stringify(units)), spelling: null, nbKidName: "Student", nbGrade: "2nd Grade", masteryItems: [], reviewCap: 2 });
  let out = null, err = ""; try { out = W.HoweNotebooks.generate("libk", mk([ins])); } catch (e) { err = String(e && e.message); }
  const none = W.HoweNotebooks.generate("libk", mk([]));
  ok("a 1st–2nd grade notebook with the unit on prints a Geography Path page with the kid's words and their meanings", out && /Geography Path/.test(out.student) && /firefighter/.test(out.student) && /puts out fires and rescues people/.test(out.student) && /police officer/.test(out.student) && out.student.length > none.student.length && !/puts out fires and rescues people|Geography Path/.test(none.student), err);
  ok("…and never a continent, an ocean or a state on it", out && !/North America|Pacific Ocean|Antarctica/.test(out.student));
}
{ const HOOKLESS = src.replace('const _gc=(typeof geocNbDeck==="function")?geocNbDeck(kid,u):null;', "const _gc=null;");
  ok("(the comparison copy: the same code with the notebook hook off)", HOOKLESS !== src);
  [1, 2, 3, 5, 8].forEach(n => { const A = world(), ua = fresh(A), B = world({ src: HOOKLESS }), ub = fresh(B); startAt(A, n); startAt(B, n);
    ok("a kid on Stage " + n + ": the notebook insert is exactly what it was", JSON.stringify(A.haBuildUnitInsight("kid", ua)) === JSON.stringify(B.haBuildUnitInsight("kid", ub)) && A.geocNbDeck("kid", ua) === null); });
  const w = world(), u = fresh(w); startAt(w, 11); allOn(w, u, 11); w.unitStageMoveUp(UNIT, "kid");
  ok("after ➡ to Stage 1 the insert goes back to the unit's usual deck (Continents)", w.geocNbDeck("kid", u) === null && w.haBuildUnitInsight("kid", u).learning.map(m => m.name).join() === "North America,Africa");
  ok("another unit, a kid with no stage, a record without the deck: the usual deck", w.geocNbDeck("kid", { id: "sharks", kidStage: { kid: { stage: 11 } }, decks: [{ key: DECK, cards: [] }] }) === null && w.geocNbDeck("nobody", u) === null && w.geocNbDeck("kid", Object.assign({}, u, { kidStage: { kid: { stage: 11 } }, decks: u.decks.filter(d => d.key !== DECK) })) === null);
}

console.log("── 7. ＋ Add the new stages: a starterVer 5 copy → 6 ──");
{ const w = world(), code = w.STARTER_UNITS.geography_path({ home: "North Carolina" });
  const u = clone(code); u.decks = u.decks.filter(d => d.key !== DECK); u.stages = u.stages.filter(s => s.n !== 11); delete u.visuals; u.starterVer = 5; u.addedTs = 1763000000000;
  u.enrolled = { kida: true, kidb: true }; u.kidStage = { kida: { stage: 2, knows: "", subject: "", map: "", ts: 1 }, kidb: { stage: 6, knows: "", subject: "", map: "", ts: 1 } };
  w.G.unitStudies[UNIT] = u;
  const give = (k, n) => { const cs = [].concat(...u.decks.map(d => d.cards.filter(c => c.stage === n).map(c => ({ cat: d.key, name: c.name })))); w.G.masteryData[k + "_custom_items"] = cs; w.G.masteryData[k] = cs.slice(0, 2).map((c, i) => ({ id: k + i, subject: c.cat, prompt: c.name, status: "introduction", tier: "daily" })); w.G.masteryData[k + "_settings"] = { definitions: {} }; };
  give("kida", 2); give("kidb", 6);
  const before = JSON.stringify(u), kids = JSON.stringify(w.G.masteryData), n0 = u.decks.length, s0 = u.stages.length;
  ok("the quiet row offers it: ＋ Add the new stages (35 new cards)", /＋ Add the new stages \(35 new cards\)/.test(w.suRowHtml(u)), w.suRowHtml(u));
  const P = w.suPlan(UNIT, TS), S = P.sum || {};
  ok("the plan: the Maps & Community deck whole at a new index, its 35 emoji, Stage 11 at a new index, starterVer 6 — 38 writes, nothing else", P.ok && P.writes.length === 38 && P.writes[0].path === "unitStudies/" + UNIT + "/decks/" + n0 && P.writes[0].value.key === DECK && P.writes[0].value.cards.length === 35 &&
    P.writes.slice(1, 36).every(x => /^unitStudies\/geography_path\/visuals\/Maps & Community_[a-z ]+$/.test(x.path) && typeof x.value === "string") && P.writes[36].path === "unitStudies/" + UNIT + "/stages/" + s0 &&
    JSON.stringify(P.writes[36].value) === JSON.stringify({ n: 11, label: "Maps & my community (1st\u20132nd)", weeklyFrom: 0, readyAt: 30, openFrom: 1, sideOnly: true }) && P.writes[37].path === "unitStudies/" + UNIT + "/starterVer" && P.writes[37].value === 6, P.writes.map(x => x.path).slice(0, 6));
  ok("no kid gets a card, a back or a stage change: nothing under mastery/, kidStage or enrolled; making the plan changed nothing", !P.writes.some(x => /^mastery\/|kidStage|enrolled/.test(x.path)) && S.kids.every(k => !Object.keys(k.added).length) && JSON.stringify(u) === before && JSON.stringify(w.G.masteryData) === kids && w.G.writes.length === 0);
  w.suOpen(UNIT); w.suApply(w.view.plan);
  setTimeout(() => {
    const up = w.G.writes.find(x => x[0] === "update" && !x[1]);
    ok("Yes: ONE update with the plan's 38 paths", w.G.writes.length === 1 && up && Object.keys(up[2]).length === 38, w.G.writes.map(x => x[1]));
    const sa = w.unitStageStatus(u, "kida"), sb = w.unitStageStatus(u, "kidb");
    ok("after: both kids are where they were (Stage 2 → ➡ 3, Stage 6 → ➡ 7), and each is now offered Maps & my community", u.starterVer === 6 && u.kidStage.kida.stage === 2 && u.kidStage.kidb.stage === 6 && sa.next.n === 3 && sb.next.n === 7 && offeredW(w, u, sa, "kida").join() === "11" && offeredW(w, u, sb, "kidb").join() === "10,11" && w.suPending(u) === null && JSON.stringify(w.G.masteryData) === kids);
    part8();
  }, 0);
}

function part8() {
  console.log("── 8. 🧪 mutation check: each rule, broken on purpose in a copy of the code, is caught ──");
  const endsAt10 = S => { const w = world({ src: S }), u = fresh(w); startAt(w, 10); return w.unitStageStatus(u, "kid").next === null; };
  const startGoesTo1 = S => { const w = world({ src: S }), u = fresh(w); startAt(w, 11); const s = w.unitStageStatus(u, "kid"); return !!(s.next && s.next.n === 1); };
  const backTo5 = S => { const w = world({ src: S }), u = fresh(w); startAt(w, 4); w.unitStageMoveUp(UNIT, "kid", undefined, 11); const s = w.unitStageStatus(u, "kid"); return u.kidStage.kid.stage === 11 && !!(s.next && s.next.n === 5); };
  const bothAt4 = S => { const w = world({ src: S }), u = fresh(w); startAt(w, 4); return offeredW(w, u, w.unitStageStatus(u, "kid")).join() === "10,11" && /Stage 11: Maps/.test(w._unitStageRowsHtml(u, ["kid"])); };
  const paperIsStage = S => { const w = world({ src: S }), u = fresh(w); startAt(w, 11); const i = w.haBuildUnitInsight("kid", u); return i.learning.length === 2 && i.learning[0].name === "firefighter" && i.next.every(m => m.name !== "North America"); };
  const notTwice = S => { const w = world({ src: S }), u = fresh(w); startAt(w, 4); w.unitStageMoveUp(UNIT, "kid", undefined, 11); w.unitStageMoveUp(UNIT, "kid"); return offeredW(w, u, w.unitStageStatus(u, "kid")).indexOf(11) < 0; };
  const ver6 = S => world({ src: S }).STARTER_UNITS.geography_path().starterVer === 6;
  const M = [["Stage 11 no longer side-only (➡ would walk into it after Landmarks)", s => s.replace("readyAt:30,openFrom:1,sideOnly:true}", "readyAt:30,openFrom:1}"), endsAt10],
    ["a kid started on Stage 11 has no ➡", s => s.replace("from=(ks.from==null&&sd.sideOnly)?0:Number(ks.from);", "from=Number(ks.from);"), startGoesTo1],
    ["Stage 11 not offered beside ➡ (openFrom removed)", s => s.replace("readyAt:30,openFrom:1,sideOnly:true}", "readyAt:30,sideOnly:true}"), backTo5],
    ["only the first side stage gets a button", s => s.replace("return side?[side].concat(all.filter(s=>s.n!==side.n)):all;", "return side?[side]:all.slice(0,1);"), bothAt4],
    ["the notebook hook taken off (paper reads Continents while the drill is on Stage 11)", s => s.replace('const _gc=(typeof geocNbDeck==="function")?geocNbDeck(kid,u):null;', "const _gc=null;"), paperIsStage],
    ["the side stage offered again after it was given", s => s.replace("&&(s.n>cur||s.sideOnly)&&!(next&&next.n===s.n)&&!_geoxGiven(u,kid,s.n));", "&&(s.n>cur||s.sideOnly)&&!(next&&next.n===s.n));").replace("&&!_geoxGiven(u,kid,s.n))||null;\n}\n// GEOEXTRA_END", ")||null;\n}\n// GEOEXTRA_END"), notTwice],
    ["starterVer left at 5 (a family's copy would never be offered the stage)", s => s.replace('starterVer:6, title:"Geography Path"', 'starterVer:5, title:"Geography Path"'), ver6]];
  M.forEach(([what, mut, rule]) => { const S2 = mut(src); let good = false, bad = true; try { good = rule(src) === true; } catch (e) { good = false; } try { bad = rule(S2) === true; } catch (e) { bad = false; }
    ok("mutant “" + what + "”: the copy differs, the real code passes the rule, the mutant fails it", S2 !== src && good && !bad); });
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}
