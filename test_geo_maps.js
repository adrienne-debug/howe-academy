/* test_geo_maps.js
 * Node tests — 🧭 GEOMAPS: Stages 12–15 of the 🌍 Geography Path, four side stages for 3rd–4th grade — Map skills, Landforms,
 * US regions, My state — and the weekly "Maps and My State" notebook page (Andrew 2026-12-24, the 3rd–4th build list, piece 11;
 * the same day: "we actually need to merge these overlaps and make sure current families have credit for what they have done").
 *
 *   1. wiring: one GEOMAPS block right after GEOCOMM; it writes nothing and names no kid; every hook is guarded
 *   2. the record: stages 1–11, their cards and decks are what they were; 29 new cards; nothing written twice
 *   3. shared cards: a stage shares a card with the stage that owns it — the same card, so credit is kept both ways
 *   4. kids on the path keep their place; ➡ never goes to a side stage; one menu offers them; side → side keeps the place
 *   5. my state: the three questions for the family's own state, for any of the 50
 *   6. drill and paper together: the unit's notebook insert reads the stage the kid is on
 *   7. ＋ Add the new stages: a starterVer 6 copy → 7, no kid write
 *   8. the weekly Maps and My State page: only what the child's cards allow, answers worked out, nothing else changes
 *   9. mutation check: each rule, broken on purpose in a copy of the code, is caught
 *
 * Reads the index.html and notebooks.js beside it. Writes nothing; no network.
 */
const fs = require("fs"), path = require("path");
const DIR = __dirname, G56_OUT = require(path.join(DIR, "test_fixtures", "geo56_out.js"));   // 🌐 GEO56 (Stages 16–21, 2026-12-25) is newer and grows this record and this page: taken out first — test_geo56.js checks the two together
const src = G56_OUT.out(fs.readFileSync(path.join(DIR, "index.html"), "utf8")), nbSrc = G56_OUT.nb(require(path.join(DIR, "test_fixtures", "first_fill_low_out.js")).nb(fs.readFileSync(path.join(DIR, "notebooks.js"), "utf8")));   // ✍️ FIRSTFILL part 2 (2026-12-27, test_first_fill_low.js) adds boxes to this page in the 1st–4th grade library notebooks and names its pieces: taken out first
const HoweGeo = require(path.join(DIR, "geo.js")), FIX = require(path.join(DIR, "test_fixtures", "geo_maps_out.js"));
const OLD = FIX.out(src), OLDNB = FIX.nb(nbSrc);
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log("  ok  - " + name); } else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  " + JSON.stringify(extra).slice(0, 600) : "")); } }
const UNIT = "geography_path", TS = 1798000000000, GEO = "Geography", REG = "US Regions", MY = "My State", J = JSON.stringify;

function world(o) {
  o = o || {}; const S = o.src || src;
  const a = S.indexOf("// STARTER_UNITS_START"), b = S.indexOf("// STARTER_UNITS_END");
  const line = name => { const s = S.indexOf("function " + name + "("); return S.slice(s, S.indexOf("\n", s) + 1); };
  const fn = name => { const s = S.indexOf("function " + name + "("); return S.slice(s, S.indexOf("\n}\n", s) + 3); };
  const VOCAB = S.slice(S.indexOf("const MAST_VOCAB_DEFS={"), S.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
  const G = { masteryData: {}, currData: { subjects: {} }, writes: [], dry: !!o.dry, unitStudies: {}, content: { innerHTML: "" }, window: { HoweGeo }, lazy: [], confirms: [] };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p, v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); },
    transaction(f) { const v = f(null); G.writes.push(["transaction", p, v]); return Promise.resolve({ committed: true }); } }; } };
  const has = n => S.indexOf("function " + n + "(") >= 0;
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
    return { STARTER_UNITS, STARTER_HOWTO, GEO_REGIONS, GEO_STATES, geoNeighbours, geocSides, geocNbDeck, _ustCards, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus,
      unitStageMoveUp, _unitStageRowsHtml, _ustStagesWithCards, haBuildUnitInsight, suPlan, suPending, suApply, suOpen, suRowHtml, get view(){ return suView; },
      ${["geomShare", "geomNbDeck", "geomStateCards", "geomKeepPlace"].map(n => n + ":" + (has(n) ? n : "null")).join(",")} };`)(G, db);
  api.G = G; return api;
}
const clone = x => JSON.parse(J(x));
const fresh = (w, home) => { const u = w.STARTER_UNITS.geography_path(home ? { home } : undefined); w.G.unitStudies[u.id] = u; return u; };
const deck = (u, k) => u.decks.find(d => d && d.key === k);
const items = (w, k) => w.G.masteryData[k || "kid"] || [];
const bank = (w, k) => w.G.masteryData[(k || "kid") + "_custom_items"] || [];
const startAt = (w, n, k) => { w.unitStageFormOpen(UNIT, k || "kid"); w.unitStageFormSet("stage", String(n)); w.unitStageEnroll(); };
// every card of the stage the kid is on (shared ones too) goes onto the ladder
const allOn = (w, u, n, k) => { const all = items(w, k); w._ustCards(u, n).forEach(c => { const it = all.find(i => i.subject === c._dk && i.prompt === c.name); if (it) { it.status = "active"; it.tier = "weekly"; } else all.push({ id: "on_" + c._dk + c.name, subject: c._dk, prompt: c.name, status: "active", tier: "weekly", answer: c.def }); }); };
const offered = (w, u, k) => { const s = w.unitStageStatus(u, k || "kid"); return w.geocSides(u, u.kidStage[k || "kid"], s.next, k || "kid", s.side).map(x => x.n).sort((a, b) => a - b); };
const names = (w, u, n) => w._ustCards(u, n).map(c => c._dk + "|" + c.name);

console.log("── 1. wiring ──");
const c0 = src.indexOf("// GEOMAPS_START"), c1 = src.indexOf("// GEOMAPS_END"), blk = src.slice(c0, c1), code = blk.replace(/^\/\/.*$/gm, "");
ok("one GEOMAPS block, dated, inside the STARTER_UNITS block, right after GEOCOMM", c0 > src.indexOf("// STARTER_UNITS_START") && c1 > c0 && c1 < src.indexOf("// STARTER_UNITS_END") && src.indexOf("// GEOMAPS_START", c0 + 1) < 0 && /2026-12-24/.test(blk) && src.indexOf("// GEOCOMM_END\n") + "// GEOCOMM_END\n".length === c0);
ok("the block writes nothing (no db.ref / .set( / .update( / storage) and names no kid", !/db\.ref\(|\.set\(|\.update\(|\.remove\(|HA_LS|localStorage/.test(blk) && !/\b(Julian|Lincoln|Ellis|Lucy|Adrienne|Sara|Sarah|Caleb|Taylor|Andrew|Makenzie|Melanie)\b/.test(code));
ok("no 🔀 in the block or in the notebook block", blk.indexOf("\u{1F500}") < 0 && nbSrc.slice(nbSrc.indexOf("// NB_GEOMAPS_START"), nbSrc.indexOf("// NB_GEOMAPS_END")).indexOf("\u{1F500}") < 0);
ok("every hook outside the block is guarded by typeof (the block can be taken out): share, given, paper, menu, keep-place, record", ['(typeof geomShare==="function")?geomShare(u,n,out):out', 'if(typeof geomNbDeck==="function"){', 'if(typeof geomPickHtml==="function") h+=geomPickHtml(', 'if(typeof geomKeepPlace==="function") geomKeepPlace(', '((typeof geomAdd==="function")?geomAdd:(r=>r))('].every(t => src.split(t).length === 2));
ok("the fixture takes the feature out whole: no geom / GEOM_ / gmWeek left, and a tree without it is returned as it is", !/geom[A-Z]|GEOM_|GEOMAPS/.test(OLD) && !/gmWeek|GM_KINDS|NB_GEOMAPS/.test(OLDNB) && FIX.out(OLD) === OLD && FIX.nb(OLDNB) === OLDNB && OLD !== src && OLDNB !== nbSrc);
ok("the how-to notes for the two new decks (Mom's and the kid's)", (w => [REG, MY].every(k => w.STARTER_HOWTO[k] && /flip to check/.test(w.STARTER_HOWTO[k].main) && w.STARTER_HOWTO[k].kid.length < 40))(world()));

console.log("── 2. the record ──");
{ const w = world(), u = fresh(w), wo = world({ src: OLD }), uo = fresh(wo);
  ok("stages 1–11 are exactly what they were (every field); 12–15 are added after them", J(u.stages.slice(0, 11)) === J(uo.stages) && u.stages.slice(11).map(s => s.n).join() === "12,13,14,15" && uo.stages.length === 11);
  ok("Stages 12–15: Map skills · Landforms · US regions · My state (3rd–4th), each side-only, open beside any stage, in the 3rd–4th menu", u.stages.slice(11).map(s => s.label + ":" + (s.readyAt || "all") + ":" + s.openFrom + ":" + s.sideOnly + ":" + s.pick + ":" + s.weeklyFrom).join("|") ===
    "Map skills (3rd\u20134th):16:1:true:3rd\u20134th:0|Landforms (3rd\u20134th):20:1:true:3rd\u20134th:0|US regions (3rd\u20134th):16:1:true:3rd\u20134th:0|My state (3rd\u20134th):all:1:true:3rd\u20134th:0");
  ok("every old deck holds every old card unchanged, in place; only the Geography deck grew (13 new words at its end)", uo.decks.every((d, i) => { const n = u.decks[i]; return n.key === d.key && J(n.cards.slice(0, d.cards.length)) === J(d.cards) && J(Object.assign({}, n, { cards: 0 })) === J(Object.assign({}, d, { cards: 0 })) && n.cards.length === d.cards.length + (d.key === GEO ? 13 : 0); }));
  ok("two new decks, last: US Regions (13 cards) and My State (3), both flip, grouped by family", u.decks.length === uo.decks.length + 2 && u.decks.slice(-2).map(d => d.key + ":" + d.mode + ":" + d.groupBy + ":" + d.cards.length + ":" + d.introCap).join("|") === "US Regions:flip:family:13:2|My State:flip:family:3:3");
  const nw = [].concat(...u.decks.map(d => d.cards.filter(c => c.stage >= 12).map(c => Object.assign({ dk: d.key }, c))));
  ok("29 new cards: 7 map words (Stage 12) + 6 landform words (13) on the Geography deck, 13 on US Regions (14), 3 on My State (15)", nw.length === 29 && [12, 13, 14, 15].map(n => nw.filter(c => c.stage === n).length + ":" + [...new Set(nw.filter(c => c.stage === n).map(c => c.dk))].join()).join("|") === "7:Geography|6:Geography|13:US Regions|3:My State");
  ok("card order keeps counting after Stage 11's (852…880), no number twice", nw.map(c => c.order).join() === Array.from({ length: 29 }, (_, i) => 852 + i).join());
  ok("every new card has a back in plain words, never just the front again; a new word is a legal database key", nw.every(c => typeof c.def === "string" && c.def.length >= 2 && c.def.length <= 125 && c.def.toLowerCase().indexOf(c.name.toLowerCase() + " ") !== 0 && !/[.$#\[\]\/]/.test(c.name)), nw.filter(c => !(typeof c.def === "string" && c.def.length <= 125)).map(c => c.name));
  const all = [].concat(...u.decks.map(d => d.cards.map(c => c.name.toLowerCase())));
  ok("NOTHING IS WRITTEN TWICE: no new name is a card anywhere else in the unit (a kid's backs live in one list keyed by the front)", nw.every(c => all.filter(n => n === c.name.toLowerCase()).length === 1), nw.filter(c => all.filter(n => n === c.name.toLowerCase()).length !== 1).map(c => c.name));
  ok("…the words the path already taught are not new cards: map scale, lines of latitude, lines of longitude, prime meridian, peninsula, plateau, canyon, Rocky Mountains", ["map scale", "lines of latitude", "lines of longitude", "prime meridian", "peninsula", "plateau", "canyon", "rocky mountains"].every(n => all.indexOf(n) >= 0 && !nw.some(c => c.name.toLowerCase() === n)));
  const others = Object.keys(w.STARTER_UNITS).filter(id => id !== UNIT).map(id => { try { return w.STARTER_UNITS[id]({}); } catch (e) { return null; } }).filter(Boolean);
  const otherNames = new Set([].concat(...others.map(x => [].concat(...(x.decks || []).map(dd => (Array.isArray(dd.cards) ? dd.cards : []).map(c => String(c && c.name).toLowerCase()))))));
  ok("…and none is a card in another starter unit the code can build here (" + others.length + " units)", others.length >= 10 && !nw.some(c => otherNames.has(c.name.toLowerCase())), nw.filter(c => otherNames.has(c.name.toLowerCase())).map(c => c.name));
  ok("the five regions' backs agree with the app's own regions (how many states each has)", w.GEO_REGIONS.every(r => { const c = deck(u, REG).cards.find(x => x.name === r[0] + " region"), n = r[1].length; return c && (c.def.indexOf("the " + n + " states") === 0 || (n === 4 && /^four /.test(c.def))); }) && w.GEO_REGIONS.map(r => r[1].length).join() === "12,11,12,4,11");
  ok("new cards' pictures are plain emoji on the record (short strings, never a photo); Stage 11's 35 are still there", Object.keys(u.visuals).length > 35 && Object.keys(uo.visuals).every(k => u.visuals[k] === uo.visuals[k]) && Object.keys(u.visuals).every(k => typeof u.visuals[k] === "string" && u.visuals[k].length <= 6) && J(u.visuals).indexOf("\u{1F500}") < 0);
  ok("starterVer 7; the description names the four side stages; the record stays small (< 75 KB)", u.starterVer === 7 && uo.starterVer === 6 && /Map skills.*Landforms, US regions and My state/.test(u.desc) && J(u).length < 75000, J(u).length);
}

console.log("── 3. shared cards: the same card, credit kept ──");
{ const w = world(), u = fresh(w);
  const by = {}; u.decks.forEach(d => d.cards.forEach(c => { by[d.key + "|" + c.name] = c; }));
  const st = n => u.stages.find(s => s.n === n);
  ok("each stage's shares name a real card of an EARLIER stage (11 + 17 + 5 + 2), none twice", [12, 13, 14, 15].map(n => st(n).also.length).join() === "11,17,5,2" && [12, 13, 14, 15].every(n => st(n).also.every(x => by[x] && by[x].stage < 12) && new Set(st(n).also).size === st(n).also.length));
  ok("Map skills shares map scale, latitude, longitude, the prime meridian and the compass rose with Stages 2 and 4", ["map scale", "lines of latitude", "lines of longitude", "prime meridian", "compass rose", "equator"].every(n => st(12).also.indexOf(GEO + "|" + n) >= 0) && st(12).also.every(x => [2, 4].indexOf(by[x].stage) >= 0));
  ok("Landforms shares the land and water words of Stages 3, 4 and 6; US regions shares five places of Stage 3; My state shares the state's shape and capital", st(13).also.every(x => [3, 4, 6].indexOf(by[x].stage) >= 0) && st(14).also.every(x => x.indexOf("My Country|") === 0 && by[x].stage === 3) && J(st(15).also) === J(["My Country|North Carolina", "State Capitals|North Carolina"]));
  ok("a stage's cards = its shares first (their own deck, marked shared), then its own: 18 · 23 · 18 · 5", [12, 13, 14, 15].map(n => w._ustCards(u, n).length).join() === "18,23,18,5" && [12, 13, 14, 15].every(n => { const cs = w._ustCards(u, n), k = st(n).also.length; return J(cs.slice(0, k).map(c => c._dk + "|" + c.name)) === J(st(n).also) && cs.slice(0, k).every(c => c._shared && c.stage < 12 && c.def === by[c._dk + "|" + c.name].def) && cs.slice(k).every(c => !c._shared && c.stage === n); }));
  ok("the stage that owns a shared card still has it; a stage with no shares is returned as it was", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].every(n => { const wo = world({ src: OLD }), uo = fresh(wo); return J(w._ustCards(u, n)) === J(wo._ustCards(uo, n)); }));
  ok("a share whose card the record lacks is left off (never a card that is not there), and a hand-made unit is untouched", w.geomShare({ stages: [{ n: 3, also: ["A|x", "A|gone", "nope", "B|y"] }], decks: [{ key: "A", cards: [{ name: "x", stage: 1 }] }] }, 3, []).map(c => c.name).join() === "x" && w._ustCards({ stages: [{ n: 1 }], decks: [{ key: "A", cards: [{ name: "x", stage: 1, order: 1 }] }] }, 1).length === 1);
  ok("…and it reads a list the database handed back as an object", w.geomShare({ stages: [{ n: 3, also: { 0: "A|x" } }], decks: [{ key: "A", cards: { 0: { name: "x", stage: 1 } } }] }, 3, []).length === 1);
}
{ // credit one way: a kid well along the path starts Map skills
  const w = world(), u = fresh(w); startAt(w, 2); [2, 3, 4].forEach(n => { allOn(w, u, n); w.unitStageMoveUp(UNIT, "kid"); }); allOn(w, u, 5);
  const before = J(items(w)), b0 = bank(w).length; w.G.writes.length = 0;
  w.unitStageMoveUp(UNIT, "kid", undefined, 12);
  const added = bank(w).slice(b0), s = w.unitStageStatus(u, "kid");
  ok("a kid on Stage 5 who learned Stages 2 and 4 starts Map skills: only the 7 new words join the list — the 11 shared cards are already theirs", u.kidStage.kid.stage === 12 && added.length === 7 && added.every(c => c.cat === GEO) && added.map(c => c.name).join() === "Eastern Hemisphere,Western Hemisphere,coordinates,map grid,political map,physical map,border");
  ok("…credit: the 11 shared cards count as on the ladder at once (11 of 18, ready at 16) and every card they had is untouched", s.total === 18 && s.on === 11 && s.need === 16 && s.learn === 2 && J(items(w).slice(0, JSON.parse(before).length)) === before);
  ok("…only targeted writes (the kid's lists and settings leaves, kidStage, enrolled)", w.G.writes.length > 0 && w.G.writes.every(x => x[0] === "update" ? /^mastery\/kid(_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?$/.test(x[1]) : /^unitStudies\/geography_path\/(kidStage|enrolled)\/kid$/.test(x[1])));
  ok("no card twice in the kid's list", (() => { const k = bank(w).map(c => c.cat + "|" + c.name), l = items(w).map(i => i.subject + "|" + i.prompt); return new Set(k).size === k.length && new Set(l).size === l.length; })());
}
{ // credit the other way: a new 3rd grader starts on Map skills, then walks the path
  const w = world(), u = fresh(w); startAt(w, 12);
  ok("a new kid can START on Map skills: 18 cards in the list (11 shared + 7 new), the first two start learning with their backs", u.kidStage.kid.stage === 12 && bank(w).length === 18 && bank(w).every(c => c.cat === GEO) && items(w).map(i => i.prompt + ":" + i.status).join("|") === "compass rose:introduction|map key:introduction" && /north, south, east and west/.test(items(w)[0].answer));
  allOn(w, u, 12); let s = w.unitStageStatus(u, "kid");
  ok("…ready at 16 of 18; ➡ goes to Stage 1 · The seven continents (the path's start)", s.ready && s.total === 18 && s.next && s.next.n === 1);
  w.unitStageMoveUp(UNIT, "kid"); allOn(w, u, 1); const b1 = bank(w).length; w.unitStageMoveUp(UNIT, "kid"); s = w.unitStageStatus(u, "kid");
  const got = bank(w).slice(b1).map(c => c.name);
  ok("…at Stage 2 the five globe words learned on Map skills are already theirs (credit): only the other 13 cards are new, and 5 of 18 are on the ladder at once", u.kidStage.kid.stage === 2 && got.length === 13 && ["equator", "compass rose", "map key", "Northern Hemisphere"].every(n => got.indexOf(n) < 0) && s.total === 18 && s.on === 5, [got, s.total, s.on]);
  ok("no card twice in the kid's list", (() => { const k = bank(w).map(c => c.cat + "|" + c.name), l = items(w).map(i => i.subject + "|" + i.prompt); return new Set(k).size === k.length && new Set(l).size === l.length; })());
}

console.log("── 4. kids keep their place; one menu; side → side ──");
{ [1, 2, 4, 7, 9, 11].forEach(n => {
    const A = world(), ua = fresh(A), B = world({ src: OLD }), ub = fresh(B); startAt(A, n); startAt(B, n);
    const sa = A.unitStageStatus(ua, "kid"), sb = B.unitStageStatus(ub, "kid");
    ok("a kid started on Stage " + n + ": the same cards, list, learning cards, settings and stage record as before; ➡ goes where it went", J(A.G.masteryData) === J(B.G.masteryData) && J(Object.assign({}, ua.kidStage.kid, { ts: 0 })) === J(Object.assign({}, ub.kidStage.kid, { ts: 0 })) && sa.next.n === sb.next.n && sa.total === sb.total && sa.need === sb.need && sa.on === sb.on);
  });
  const w = world(), u = fresh(w); startAt(w, 1); const seen = [1];
  for (let i = 0; i < 16; i++) { allOn(w, u, u.kidStage.kid.stage); const s = w.unitStageStatus(u, "kid"); if (!s.next) break; w.unitStageMoveUp(UNIT, "kid"); seen.push(u.kidStage.kid.stage); }
  ok("walking the path with ➡: 1 → 2 → … → 10 and it ends there — ➡ never goes to Stage 11, 12, 13, 14 or 15, and no new card is ever given", seen.join() === "1,2,3,4,5,6,7,8,9,10" && w.unitStageStatus(u, "kid").next === null && !bank(w).some(c => c.cat === REG || c.cat === MY || c.name === "coordinates" || c.name === "cape"));
  ok("…a kid who finished the whole path (every shared card learned) is still offered all four side stages: a shared card does not make a stage “given”", offered(w, u).join() === "11,12,13,14,15");
}
{ const w = world(), u = fresh(w); startAt(w, 4);
  const h = w._unitStageRowsHtml(u, ["kid"]), sel = (/<select aria-label="Start a side stage"[^]*?<\/select>/.exec(h) || [""])[0];
  ok("Stage 4: Landmarks (early) and Maps & my community keep their buttons; the four 3rd–4th stages are ONE menu, not four more buttons", offered(w, u).join() === "10,11,12,13,14,15" && /or ➡ Stage 10: Landmarks \(early\)<\/button>/.test(h) && /or ➡ Stage 11: Maps &amp; my community \(1st\u20132nd\)<\/button>/.test(h) && h.split("<button").length === 4 && h.split("<select").length === 2);
  ok("the menu: “or a 3rd–4th grade side stage…” then Stage 12 Map skills, 13 Landforms, 14 US regions, 15 My state; a pick goes through ➡'s own tap", /<option value="">or a 3rd\u20134th grade side stage\u2026<\/option>/.test(sel) && (sel.match(/<option value="(\d+)">Stage \1: [^<]+<\/option>/g) || []).join("").replace(/<[^>]+>/g, "|") === "|Stage 12: Map skills (3rd\u20134th)||Stage 13: Landforms (3rd\u20134th)||Stage 14: US regions (3rd\u20134th)||Stage 15: My state (3rd\u20134th)|" && /unitStageMoveUp\('geography_path','kid',undefined,Number\(v\)\)/.test(sel));
  w.unitStageMoveUp(UNIT, "kid", undefined, 13);
  let s = w.unitStageStatus(u, "kid");
  ok("picking Landforms asks first, then: on Stage 13, from 4; ➡ goes BACK to Stage 5; the other three are still in the menu, Landforms is not", w.G.confirms.length === 1 && /Start Landforms \(3rd\u20134th\) for Kid now\?/.test(w.G.confirms[0]) && u.kidStage.kid.stage === 13 && u.kidStage.kid.from === 4 && s.next && s.next.n === 5 && s.total === 23 && s.need === 20 && offered(w, u).join() === "11,12,14,15" && (w._unitStageRowsHtml(u, ["kid"]).match(/<option value="\d+"/g) || []).join() === '<option value="12",<option value="14",<option value="15"');
  w.unitStageMoveUp(UNIT, "kid", undefined, 14); s = w.unitStageStatus(u, "kid");
  ok("SIDE → SIDE keeps the place: Landforms → US regions, and ➡ still goes back to Stage 5 (from stays 4)", u.kidStage.kid.stage === 14 && u.kidStage.kid.from === 4 && s.next && s.next.n === 5 && s.total === 18);
  w.unitStageMoveUp(UNIT, "kid", undefined, 11); w.unitStageMoveUp(UNIT, "kid", undefined, 15); s = w.unitStageStatus(u, "kid");
  ok("…through Maps & my community and on to My state too: still ➡ Stage 5", u.kidStage.kid.stage === 15 && u.kidStage.kid.from === 4 && s.next && s.next.n === 5 && s.total === 5 && s.need === 5 && offered(w, u).join() === "12");
  allOn(w, u, 15); w.unitStageMoveUp(UNIT, "kid"); s = w.unitStageStatus(u, "kid");
  ok("➡ Stage 5: back on the path (➡ then Stage 6); only Landmarks and Map skills are still offered — a stage given once is not offered again", u.kidStage.kid.stage === 5 && s.next.n === 6 && offered(w, u).join() === "10,12" && w._unitStageRowsHtml(u, ["kid"]).split("<option").length === 3);
}
{ const w = world(), u = fresh(w); startAt(w, 4); w.unitStageMoveUp(UNIT, "kid", undefined, 10); w.unitStageMoveUp(UNIT, "kid", undefined, 12);
  const s = w.unitStageStatus(u, "kid");
  ok("from Landmarks begun early (off the path, from 4) to Map skills: ➡ still goes back to Stage 5", u.kidStage.kid.stage === 12 && u.kidStage.kid.from === 4 && s.next && s.next.n === 5);
}
{ const w = world(), u = fresh(w); startAt(w, 13); w.unitStageMoveUp(UNIT, "kid", undefined, 14);
  const s = w.unitStageStatus(u, "kid");
  ok("a kid STARTED on a side stage who starts another: ➡ goes to Stage 1 (no place on the path yet)", u.kidStage.kid.stage === 14 && u.kidStage.kid.from === undefined && s.next && s.next.n === 1);
}
{ const w = world(), u = fresh(w); startAt(w, 9); allOn(w, u, 9); w.unitStageMoveUp(UNIT, "kid"); w.unitStageMoveUp(UNIT, "kid", undefined, 12);
  ok("a kid ON the path at its last stage (10, reached by ➡) who starts Map skills: from 10, and the path is finished — no ➡", u.kidStage.kid.stage === 12 && u.kidStage.kid.from === 10 && w.unitStageStatus(u, "kid").next === null);
}
{ const w = world({ dry: true }), u = fresh(w); startAt(w, 3); w.unitStageMoveUp(UNIT, "kid", undefined, 14);
  ok("?dryrun=1: starting a side stage writes nothing", w.G.writes.length === 0 && u.kidStage.kid.stage === 14);
}
{ const w = world(), u = fresh(w); startAt(w, 3); w.unitStageMoveUp(UNIT, "kid", undefined, 9); w.unitStageMoveUp(UNIT, "kid", undefined, 16);
  ok("asking for a stage that is not offered (9, 16) still does nothing", u.kidStage.kid.stage === 3);
}
{ const w = world(), u = fresh(w); startAt(w, 14);
  ok("US regions from the start: 18 cards (5 shared places + 13 region cards); the flash places keep their own deck and mode", bank(w).length === 18 && bank(w).filter(c => c.cat === "My Country").length === 5 && bank(w).filter(c => c.cat === REG).length === 13 && w.G.masteryData.kid_settings.cat_modes[REG] === "flip" && w.G.masteryData.kid_settings.cat_modes["My Country"] === "flash" && w.G.masteryData.kid_settings.definitions["Four Corners"] === "the one spot where four states meet: Utah, Colorado, New Mexico and Arizona");
}

console.log("── 5. my state ──");
{ const w = world();
  const q = h => w.geomStateCards(h).map(c => c[0] + " → " + c[1]);
  ok("North Carolina: its region, the four states that touch it, its postal letters", J(q("North Carolina")) === J(["What region is North Carolina in? → the Southeast", "Which states touch North Carolina? → Georgia, South Carolina, Tennessee and Virginia", "What are the postal letters for North Carolina? → NC"]), q("North Carolina"));
  ok("Texas, Maine (one neighbour), Hawaii and Alaska (none)", q("Texas")[1] === "Which states touch Texas? → Arkansas, Louisiana, New Mexico and Oklahoma" && q("Texas")[0].endsWith("the Southwest") && q("Texas")[2].endsWith("TX") && q("Maine")[1].endsWith("→ New Hampshire") && q("Hawaii")[1].endsWith("→ none: it does not touch any other state") && q("Alaska")[2].endsWith("AK") && q("Hawaii")[0].endsWith("the West"));
  const nb = w.geoNeighbours();
  ok("every one of the 50 states gets three questions with a back, a legal database key each, the answers from the app's own data", w.GEO_STATES.length === 50 && w.GEO_STATES.every(h => { const cs = w.geomStateCards(h); return cs.length === 3 && cs.every(c => c[0].indexOf(h) > 0 && !/[.$#\[\]\/]/.test(c[0]) && c[1]) && /^[A-Z]{2}$/.test(cs[2][1]) && nb[h].every(n => cs[1][1].indexOf(n) >= 0); }) && new Set(w.GEO_STATES.map(h => w.geomStateCards(h)[2][1])).size === 50);
  ok("a home the app does not know: no My State cards", w.geomStateCards("Narnia").length === 0);
  ["Texas", "Hawaii"].forEach(h => { const x = world(), u = fresh(x, h); startAt(x, 15);
    ok("a " + h + " family: Stage 15 is " + h + "'s shape, its capital and its three questions; 5 cards, the first three start learning", u.home === h && J(u.stages.find(s => s.n === 15).also) === J(["My Country|" + h, "State Capitals|" + h]) && names(x, u, 15).join() === ["My Country|" + h, "State Capitals|" + h, "My State|What region is " + h + " in?", "My State|Which states touch " + h + "?", "My State|What are the postal letters for " + h + "?"].join() && bank(x).length === 5 && items(x).length >= 3, names(x, u, 15)); });
}

console.log("── 6. drill and paper together: the unit's notebook insert ──");
{ const w = world(), u = fresh(w); startAt(w, 12); allOn(w, u, 12); items(w).find(i => i.prompt === "coordinates").status = "introduction";
  const ins = w.haBuildUnitInsight("kid", u), set = new Set(w._ustCards(u, 12).map(c => c.name));
  ok("on Map skills the insert reads THAT stage's cards (shared and new together): learning = coordinates with its back, learned = the other 17, nothing from another stage", ins && ins.unitId === UNIT && ins.learning.map(m => m.name + "|" + m.group + "|" + m.bio).join() === "coordinates|Finding places|the latitude and longitude numbers that tell exactly where a place is" && ins.learned.length === 17 && ins.learning.concat(ins.learned, ins.next).every(m => set.has(m.name)) && ins.extras.length === 0);
  const w2 = world(), u2 = fresh(w2); startAt(w2, 14);
  const i2 = w2.haBuildUnitInsight("kid", u2);
  ok("on US regions it reads the US Regions deck: learning = region and Northeast region; coming up = the next region cards", i2.learning.map(m => m.name).join() === "region,Northeast region" && i2.next.map(m => m.name).join() === "Southeast region,Midwest region,Southwest region,West region,New England,Great Plains" && i2.learning[1].portrait && i2.learning[1].portrait.emoji === "\u2197\uFE0F");
  const w3 = world(), u3 = fresh(w3); startAt(w3, 15);
  ok("on My state it reads the My State deck", w3.haBuildUnitInsight("kid", u3).learning.concat(w3.haBuildUnitInsight("kid", u3).next).map(m => m.name).join() === "What region is North Carolina in?,Which states touch North Carolina?,What are the postal letters for North Carolina?");
  [1, 3, 4, 6, 11].forEach(n => { const A = world(), ua = fresh(A), B = world({ src: OLD }), ub = fresh(B); startAt(A, n); startAt(B, n);
    ok("a kid on Stage " + n + ": the notebook insert is exactly what it was", J(A.haBuildUnitInsight("kid", ua)) === J(B.haBuildUnitInsight("kid", ub)) && A.geomNbDeck("kid", ua) === null); });
  ok("another unit, a kid with no stage: the usual deck", w.geomNbDeck("nobody", u) === null && w.geocNbDeck("kid", { id: "sharks", kidStage: { kid: { stage: 12 } }, decks: [] }) === null);
}

console.log("── 7. ＋ Add the new stages: a starterVer 6 copy → 7 ──");
{ const w = world(), wo = world({ src: OLD }), u = clone(wo.STARTER_UNITS.geography_path({ home: "North Carolina" }));
  u.addedTs = 1763000000000; u.enrolled = { kida: true, kidb: true, kidc: true };
  u.kidStage = { kida: { stage: 2, knows: "", subject: "", map: "", ts: 1 }, kidb: { stage: 6, knows: "", subject: "", map: "", ts: 1 }, kidc: { stage: 11, knows: "", subject: "", map: "", ts: 1, from: 4 } };
  w.G.unitStudies[UNIT] = u;
  const give = (k, ns) => { const cs = [].concat(...ns.map(n => [].concat(...u.decks.map(d => d.cards.filter(c => c.stage === n).map(c => ({ cat: d.key, name: c.name })))))); w.G.masteryData[k + "_custom_items"] = cs; w.G.masteryData[k] = cs.slice(0, 2).map((c, i) => ({ id: k + i, subject: c.cat, prompt: c.name, status: "introduction", tier: "daily" })); w.G.masteryData[k + "_settings"] = { definitions: {} }; };
  give("kida", [2]); give("kidb", [2, 3, 4, 6]); give("kidc", [2, 3, 4, 11]);
  const before = J(u), kids = J(w.G.masteryData), nd = u.decks.length, ns = u.stages.length, gi = u.decks.findIndex(d => d.key === GEO), gl = u.decks[gi].cards.length;
  ok("the quiet row offers it: ＋ Add the new stages (29 new cards)", /＋ Add the new stages \(29 new cards\)/.test(w.suRowHtml(u)), w.suRowHtml(u));
  const P = w.suPlan(UNIT, TS), S = P.sum || {}, paths = P.writes.map(x => x.path);
  const at = re => P.writes.filter(x => re.test(x.path));
  ok("the plan: 13 words appended to the Geography deck, two new decks whole, the new cards' emoji, Stages 12–15 at new indexes, starterVer 7 — nothing else", P.ok && at(new RegExp("^unitStudies/geography_path/decks/" + gi + "/cards/\\d+$")).length === 13 && at(new RegExp("^unitStudies/geography_path/decks/" + gi + "/cards/\\d+$")).map(x => Number(x.path.split("/").pop())).join() === Array.from({ length: 13 }, (_, i) => gl + i).join() &&
    J(at(/\/decks\/\d+$/).map(x => x.path.split("/").pop() + ":" + x.value.key + ":" + x.value.cards.length)) === J([nd + ":US Regions:13", (nd + 1) + ":My State:3"]) && at(/\/stages\/\d+$/).map(x => x.path.split("/").pop() + ":" + x.value.n).join() === [0, 1, 2, 3].map(i => (ns + i) + ":" + (12 + i)).join() &&
    at(/\/visuals\//).length === P.writes.length - 13 - 2 - 4 - 1 && at(/\/visuals\//).every(x => typeof x.value === "string") && paths[paths.length - 1] === "unitStudies/" + UNIT + "/starterVer" && P.writes[P.writes.length - 1].value === 7, paths.filter(p => !/visuals|cards/.test(p)));
  ok("each new stage arrives whole, with what it shares: Stage 12's 11 shares, its menu and its side-only marks", (v => v && v.label === "Map skills (3rd\u20134th)" && v.also.length === 11 && v.sideOnly === true && v.openFrom === 1 && v.pick === "3rd\u20134th" && v.readyAt === 16)((at(/\/stages\/\d+$/)[0] || {}).value));
  ok("no kid gets a card, a back or a stage change: nothing under mastery/, kidStage or enrolled; no existing card, back or stage is written; making the plan changed nothing", !P.writes.some(x => /^mastery\/|kidStage|enrolled/.test(x.path)) && S.kids.every(k => !Object.keys(k.added).length && !k.backs) && S.settings.length === 0 && J(u) === before && J(w.G.masteryData) === kids && w.G.writes.length === 0);
  w.suOpen(UNIT); w.suApply(w.view.plan);
  setTimeout(() => {
    const up = w.G.writes.find(x => x[0] === "update" && !x[1]);
    ok("Yes: ONE update with the plan's paths", w.G.writes.length === 1 && up && Object.keys(up[2]).length === P.writes.length, w.G.writes.map(x => x[1]));
    const sa = w.unitStageStatus(u, "kida"), sb = w.unitStageStatus(u, "kidb"), sc = w.unitStageStatus(u, "kidc");
    ok("after: every kid is where they were (2 → ➡ 3, 6 → ➡ 7, the kid on Stage 11 → ➡ back to 5), each is offered the four new stages, and no kid's cards changed", u.starterVer === 7 && sa.next.n === 3 && sb.next.n === 7 && sc.next.n === 5 && offered(w, u, "kida").join() === "11,12,13,14,15" && offered(w, u, "kidb").join() === "10,11,12,13,14,15" && offered(w, u, "kidc").join() === "12,13,14,15" && w.suPending(u) === null && J(w.G.masteryData) === kids);
    ok("…and the family's copy now builds the same stages as the code: 18 · 23 · 18 · 5 cards", [12, 13, 14, 15].map(n => w._ustCards(u, n).length).join() === "18,23,18,5" && J(names(w, u, 13)) === J(names(world(), fresh(world()), 13)));
    w.G.writes.length = 0; const b0 = (w.G.masteryData.kidb_custom_items || []).length; w.unitStageMoveUp(UNIT, "kidb", undefined, 13);
    ok("…the kid on Stage 6 starts Landforms there: only the 6 new landform words join the list (the 17 shared ones were given at Stages 3, 4 and 6)", u.kidStage.kidb.stage === 13 && u.kidStage.kidb.from === 6 && w.G.masteryData.kidb_custom_items.length === b0 + 6 && w.unitStageStatus(u, "kidb").next.n === 7);
    part8();
  }, 0);
}

function part8() {
  console.log("── 8. the weekly Maps and My State page ──");
  const load = s => { const win = {}; new Function("window", s)(win); return win.HoweNotebooks; };
  const NB = load(nbSrc), NB0 = load(OLDNB);
  const a = nbSrc.indexOf("  // NB_GEOMAPS_START"), e = nbSrc.indexOf("  // NB_GEOMAPS_END\n"), nblk = nbSrc.slice(a, e);
  ok("notebooks.js: one NB_GEOMAPS block, dated, writes nothing; one hook-up line, guarded, before End of week", a > 0 && e > a && nbSrc.indexOf("// NB_GEOMAPS_START", a + 5) < 0 && /2026-12-24/.test(nblk) && !/db\.ref\(|\.set\(|\.update\(|localStorage/.test(nblk) && /var gmw = \(typeof gmWeek === "function"\) \? gmWeek\(ctx, wn\) : null;/.test(nbSrc));
  ok("the block keeps clear of the words older notebook tests look for", !/MP_|lvG\(|mplay|mea-|meaWeek/.test(nblk));
  const regs = s => { const m = /var GM_REGIONS = \[([^]*?)\]\];/.exec(s); return m ? (m[1].match(/\["[A-Za-z]+", "[A-Z]+", \[[^\]]*\]/g) || []).map(r => { const p = JSON.parse(r + "]"); return [p[0], p[2]]; }) : null; };
  ok("the page's five regions are the app's own (the same states, the same order)", J(regs(nbSrc)) === J(world().GEO_REGIONS));
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const ctx = (its, wk, ex, defs) => Object.assign({ nbKidName: "Zed", kidName: "Taylor", grade: "4th grade", notebookType: "lib34", weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: its, letterSounds: defs || null, extraPages: {} }, ex || {});
  const page = h => { const i = h.indexOf('<div class="page-label">Maps and My State'); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10); return h.slice(i, j < 0 ? h.length : j); };
  const text = h => h.replace(/<svg[^]*?<\/svg>/g, " [picture] ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  const boxes = pg => pg.split('<div class="gm-box"').slice(1).map(b => text(b.slice(b.indexOf(">") + 1)));
  const kindOf = b => /compass rose/.test(b) ? "rose" : /map scale/.test(b) ? "scale" : /latitude and longitude/.test(b) ? "grid" : /landforms/.test(b) ? "land" : /US Regions drill/.test(b) ? "region" : /My State drill/.test(b) ? "state" : "?";
  const guide = g => (/Maps and my state — only[^<]*/.exec(g.parent) || [""])[0];
  // a child from the real unit: started on these stages in turn (each stage learned before the next), the last one learned or not
  const kid = (stages, learnLast, home) => { const w = world(), u = fresh(w, home); startAt(w, stages[0]); stages.slice(1).forEach(n => { allOn(w, u, u.kidStage.kid.stage); w.unitStageMoveUp(UNIT, "kid", undefined, n); }); if (learnLast) allOn(w, u, u.kidStage.kid.stage); return { items: items(w), defs: w.G.masteryData.kid_settings.definitions }; };
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Continents", prompt: "Africa", status: "active" }, { subject: GEO, prompt: "globe", status: "active", answer: "a round model of the Earth" }];
  const gen = (k, wk, ex) => NB.generate("zed", ctx(other.concat(k.items), wk, ex, k.defs));
  const g0 = NB.generate("zed", ctx(other)), gOld = NB0.generate("zed", ctx(other));
  ok("no card that feeds the page → no page, and the notebook is exactly the notebook before (child's book and grown-up's)", g0.student.indexOf("Maps and My State") < 0 && g0.student.indexOf("gm-") < 0 && J(g0) === J(gOld));
  { const k = kid([12], false), g = gen(k), bx = boxes(page(g.student));
    ok("a child who JUST started Map skills (only compass rose and map key in the drill): one box, the compass rose — no map scale, no latitude yet (never ahead of the drill)", bx.length === 1 && kindOf(bx[0]) === "rose" && /\(N, E, S, W\)/.test(bx[0]) && !/southeast/.test(bx[0]) && /the rose, clockwise from the top: N, E, S, W ·/.test(guide(g)), bx); }
  { const k = kid([12], true), g = gen(k), pg = page(g.student), bx = boxes(pg), gl = guide(g);
    ok("Map skills learned: three boxes — compass rose (now with NE, SE …), map scale, latitude and longitude — each named as from the Geography drill", bx.map(kindOf).join() === "rose,scale,grid" && bx.every(b => /^🧭 From my Geography drill/.test(b)) && /N, NE, E/.test(bx[0]) && /southeast/.test(bx[0]), bx.map(kindOf));
    ok("one page, before End of week, and it is the only difference in the child's book", g.student.split('<div class="page-label">Maps and My State').length === 2 && g.student.split(pg).join("").replace(/\n+/g, "\n") === NB.generate("zed", ctx(other, null, null, k.defs)).student.replace(/\n+/g, "\n") && g.student.indexOf("Maps and My State — Week") < g.student.lastIndexOf('<div class="page-label">End of'));
    const S = Number((/1 square = (\d+) miles/.exec(pg) || [])[1]), pl = (/<polyline points="([\d.]+),([\d.]+) ([\d.]+),[\d.]+ [\d.]+,([\d.]+)"/.exec(pg) || []).map(Number), d1 = (pl[3] - pl[1]) / 32 * S, d2 = (pl[4] - pl[2]) / 32 * S;
    ok("the map scale box: the answers are worked out from the drawn road and the scale (Home → School → Lake), and the directions are east and south", S > 0 && d1 > 0 && d2 > 0 && gl.indexOf("(2) " + d1 + " miles · " + d2 + " miles · " + (d1 + d2) + " miles · east · south") > 0, [S, pl, gl.slice(0, 400)]);
    const dots = (pg.match(/<circle cx="[\d.]+" cy="[\d.]+" r="5" fill="#1e293b"\/><text[^>]*>[ABC]</g) || []).map(t => { const m = /cx="([\d.]+)" cy="([\d.]+)"[^]*>([ABC])<$/.exec(t); return m[3] + " " + (50 - (Number(m[2]) - 16) / 30 * 10) + "°N, " + (120 - (Number(m[1]) - 44) / 44 * 10) + "°W"; });
    ok("the latitude and longitude box: three dots A, B, C on line crossings, the guide's answers are where the dots are drawn, and the star is asked at a fourth crossing", dots.length === 3 && dots.every(d => gl.indexOf(d) > 0) && (m => m && dots.every(d => d.indexOf(m[1] + "°N, " + m[2] + "°W") < 0) && gl.indexOf("★ where the " + m[1] + "°N line crosses the " + m[2] + "°W line") > 0)(/Draw a ★ at (\d+)°N, (\d+)°W/.exec(pg)), [dots, gl.slice(-300)]);
    const g2 = gen(k, "week17");
    ok("a new map each week: next week's page has other numbers", page(g2.student) !== pg && boxes(page(g2.student)).length === 3 && guide(g2) !== gl);
    ok("the parent guide has one line with the answers, box by box", /Answers, box by box: \(1\) .+; \(2\) .+; \(3\) .+\.$/.test(gl) && g0.parent.indexOf("Maps and my state") < 0, gl); }
  { const noLat = kid([12], true); noLat.items = noLat.items.filter(i => i.prompt !== "lines of longitude");
    ok("the grid waits for BOTH line cards; the scale box waits for the map scale card", boxes(page(gen(noLat).student)).map(kindOf).join() === "rose,scale" && boxes(page(gen({ items: noLat.items.filter(i => i.prompt !== "map scale"), defs: noLat.defs }).student)).map(kindOf).join() === "rose"); }
  { const k = kid([13], true), g = gen(k), bx = boxes(page(g.student)), gl = guide(g);
    const words = (bx[0].match(/(?:^| )([a-z][a-z ]+?)(?= (?:[a-z][a-z ]+ )?(?:a\. ))/) || [])[0];
    const set = new Set(k.items.filter(i => i.subject === GEO).map(i => i.prompt));
    const pairs = (gl.match(/\(1\) ([^;]*)/) || ["", ""])[1].split(" · ").slice(0, 4).map(x => { const m = /^(.*) ([abcd])$/.exec(x); return m ? [m[1], m[2]] : null; });
    ok("Landforms learned (alone): one box — four of the child's own landform words to match with their meanings, and one to draw", bx.length === 1 && kindOf(bx[0]) === "land" && pairs.length === 4 && pairs.every(p => p && set.has(p[0])) && new Set(pairs.map(p => p[1])).size === 4 && /Then draw one/.test(bx[0]) && /I drew a/.test(bx[0]), [bx, gl]);
    ok("…each meaning printed is that card's own back, under the letter the guide gives; the letters are never in the words' order", pairs.every(p => bx[0].indexOf(p[1] + ". " + k.defs[p[0]]) > 0) && pairs.map(p => p[1]).join("") !== "abcd", pairs);
    const two = { items: k.items.filter(i => ["island", "lake"].indexOf(i.prompt) >= 0), defs: k.defs }, one = { items: k.items.filter(i => i.prompt === "island"), defs: k.defs }, b2 = boxes(page(gen(two).student));
    ok("a child with only two landform words in the drill matches just those two; with one, no landform box yet (no page)", b2.length === 1 && /island/.test(b2[0]) && /lake/.test(b2[0]) && /a\. /.test(b2[0]) && /b\. /.test(b2[0]) && !/c\. /.test(b2[0]) && page(gen(one).student) === "", b2); }
  { const k = kid([14], false), g = gen(k), bx = boxes(page(g.student));
    ok("a child who JUST started US regions (the Northeast card is learning): the region box asks only Northeast states", bx.length === 1 && kindOf(bx[0]) === "region" && /Write NE\./.test(bx[0]) && (guide(g).match(/[A-Z][A-Za-z ]+ (NE|SE|MW|SW|W)\b/g) || []).length === 6 && !/ (SE|MW|SW|W)( ·|;|\.)/.test(guide(g).split("Answers")[1]), [bx, guide(g)]);
    const k2 = kid([14], true), g2 = gen(k2), R = {}; world().GEO_REGIONS.forEach(r => r[1].forEach(s => { R[s] = { Southeast: "SE", Northeast: "NE", Midwest: "MW", Southwest: "SW", West: "W" }[r[0]]; }));
    const ans = (guide(g2).split("Answers, box by box: ")[1] || "").replace(/^\(1\) /, "").replace(/\.$/, "").split(" · ").map(x => /^(.*) ([A-Z]+)$/.exec(x));
    ok("all five learned: six states to sort, every answer the app's own region for that state", boxes(page(g2.student)).map(kindOf).join() === "region" && /Write SE, NE, MW, SW or W\./.test(boxes(page(g2.student))[0]) && ans.length === 6 && ans.every(m => m && R[m[1]] === m[2]) && new Set(ans.map(m => m[1])).size === 6, guide(g2)); }
  { const k = kid([15], true), g = gen(k), bx = boxes(page(g.student)), gl = guide(g);
    ok("My state (alone on the page): the state's name read off the child's own card; they write its capital, region, neighbours and postal letters, and draw its shape", bx.length === 1 && kindOf(bx[0]) === "state" && /my state is North Carolina/.test(bx[0]) && ["Capital:", "Region:", "States that touch it:", "Postal letters:", "Draw the shape of my state"].every(t => bx[0].indexOf(t) > 0), bx);
    ok("…the answers are never printed on the child's page; the guide has them: Raleigh, the Southeast, the four states, NC", !/Raleigh|Southeast|Tennessee|\bNC\b/.test(bx[0]) && /Capital: Raleigh · Region: the Southeast · States that touch it: Georgia, South Carolina, Tennessee and Virginia · Postal letters: NC/.test(gl), gl);
    ok("…THE FAMILY FILLS IN the rest: six things to find out together (bird, flower, tree …), marked as the family's to look up", (bx[0].match(/Find out:/g) || []).length === 1 && ["My state's nickname:", "The state bird:", "The state flower:", "The state tree:", "The biggest city:", "A river or lake in my state:", "Something that is grown or made here:", "A place in my state I would like to visit:", "A famous person from my state:", "What the state flag looks like:"].filter(t => bx[0].indexOf(t) > 0).length === 6 && /these are your family's to look up together/.test(gl));
    const tx = kid([15], true, "Texas"), gt = gen(tx);
    ok("a Texas family's page says Texas and its guide says Austin, the Southwest, TX", /my state is Texas/.test(boxes(page(gt.student))[0]) && /Capital: Austin · Region: the Southwest · .*Postal letters: TX/.test(guide(gt)), guide(gt));
    const part = { items: k.items.filter(i => i.subject !== "State Capitals" && !/postal letters/.test(i.prompt)), defs: k.defs }, bs = boxes(page(gen(part).student));
    ok("the child is asked only what the drill has given (no capital card, no postal-letters card → those two lines are not printed)", bs.length === 1 && /Region:/.test(bs[0]) && /States that touch it:/.test(bs[0]) && !/Capital:|Postal letters:/.test(bs[0]), bs); }
  { const k = kid([12, 13, 14, 15], true), seen = {}, counts = [];
    for (let wk = 16; wk < 22; wk++) { const bx = boxes(page(gen(k, "week" + wk).student)); counts.push(bx.length); bx.forEach(b => { seen[kindOf(b)] = 1; }); }
    ok("all four stages learned: three boxes a week, and over six weeks every kind takes its turn (rose, scale, grid, land, region, state)", counts.every(n => n === 3) && Object.keys(seen).sort().join() === "grid,land,region,rose,scale,state", [counts, Object.keys(seen)]);
    const k2 = kid([12, 13], false), b2 = boxes(page(gen(k2).student));
    ok("the kind being learned is on the page (a child on Landforms after Map skills gets the landform box each week)", [16, 17, 18, 19].every(wk => boxes(page(gen(k2, "week" + wk).student)).map(kindOf).indexOf("land") >= 0) && b2.length === 3, b2.map(kindOf)); }
  { const k = kid([12, 13, 14, 15], true), ex = { notebookType: "lib12", grade: "2nd grade" }, ex7 = { notebookType: "lib78", grade: "7th grade" };
    ok("the other 📚 library notebooks print it too when the child holds the cards (no grade wall)", [ex, ex7].every(x => page(gen(k, null, x).student) !== ""));
    const mk = (who, its) => { try { return J(load(nbSrc).generate(who, Object.assign(ctx(its), { notebookType: undefined, kidName: undefined, grade: undefined, nbKidName: who[0].toUpperCase() + who.slice(1) }))); } catch (err) { return "T" + err.message; } };
    const mk0 = (who, its) => { try { return J(NB0.generate(who, Object.assign(ctx(its), { notebookType: undefined, kidName: undefined, grade: undefined, nbKidName: who[0].toUpperCase() + who.slice(1) }))); } catch (err) { return "T" + err.message; } };
    ok("Julian's, Lucy's, Ellis's and Lincoln's own notebooks are exactly what they were, with or without these cards", ["julian", "lucy", "ellis", "lincoln"].every(who => mk(who, k.items) === mk0(who, k.items) && mk(who, []) === mk0(who, []))); }
  { const k = kid([12], true); k.items.forEach(i => { if (i.prompt === "map scale") i.status = "parked"; });
    ok("a parked card does not count (map scale parked → no scale box)", boxes(page(gen(k).student)).map(kindOf).indexOf("scale") < 0);
    const x = gen({ items: [{ subject: GEO, prompt: "compass rose", status: "active", answer: "<b>x</b>" }], defs: {} });
    ok("a card's own words never reach the compass, scale or grid boxes (only which card it is does)", page(x.student).indexOf("<b>x</b>") < 0 && boxes(page(x.student)).length === 1); }
  part9();
}

function part9() {
  console.log("── 9. 🧪 mutation check: each rule, broken on purpose in a copy of the code, is caught ──");
  const endsAt10 = S => { const w = world({ src: S }), u = fresh(w); startAt(w, 10); return w.unitStageStatus(u, "kid").next === null; };
  const credit = S => { const w = world({ src: S }), u = fresh(w); startAt(w, 4); allOn(w, u, 4); const b0 = bank(w).length; w.unitStageMoveUp(UNIT, "kid", undefined, 12); const s = w.unitStageStatus(u, "kid"); return u.kidStage.kid.stage === 12 && s.total === 18 && s.on >= 6 && bank(w).length - b0 === 12; };
  const offeredAfterPath = S => { const w = world({ src: S }), u = fresh(w); startAt(w, 4); allOn(w, u, 4); return offered(w, u).indexOf(12) >= 0; };
  const sideToSide = S => { const w = world({ src: S }), u = fresh(w); startAt(w, 4); w.unitStageMoveUp(UNIT, "kid", undefined, 13); w.unitStageMoveUp(UNIT, "kid", undefined, 14); const s = w.unitStageStatus(u, "kid"); return u.kidStage.kid.stage === 14 && !!(s.next && s.next.n === 5); };
  const oneMenu = S => { const w = world({ src: S }), u = fresh(w); startAt(w, 4); const h = w._unitStageRowsHtml(u, ["kid"]); return h.split("<button").length === 4 && h.split("<option").length === 6; };
  const paperIsStage = S => { const w = world({ src: S }), u = fresh(w); startAt(w, 14); const i = w.haBuildUnitInsight("kid", u); return i.learning.length === 2 && i.learning[0].name === "region"; };
  const ver7 = S => world({ src: S }).STARTER_UNITS.geography_path().starterVer === 7;
  const notTwice = S => { const w = world({ src: S }), u = fresh(w); const all = [].concat(...u.decks.map(d => d.cards.map(c => c.name.toLowerCase()))); return new Set(all.filter(n => all.filter(x => x === n).length > 1)).size === new Set((() => { const wo = world({ src: OLD }), uo = fresh(wo); const a = [].concat(...uo.decks.map(d => d.cards.map(c => c.name.toLowerCase()))); return a.filter(n => a.filter(x => x === n).length > 1); })()).size; };
  const M = [["a 3rd–4th stage no longer side-only (➡ would walk into it after Landmarks)", s => s.replace('{n:12,label:"Map skills (3rd\\u20134th)",weeklyFrom:0,readyAt:16,openFrom:1,sideOnly:true,', '{n:12,label:"Map skills (3rd\\u20134th)",weeklyFrom:0,readyAt:16,openFrom:1,'), endsAt10],
    ["the share hook taken off (a kid past Stage 4 would get no credit: Map skills = 7 cards)", s => s.replace('return (typeof geomShare==="function")?geomShare(u,n,out):out; }', "return out; }"), credit],
    ["a shared card makes the stage “given” (a kid past Stage 4 is never offered Map skills)", s => s.replace("const cs=_ustCards(u,n).filter(c=>!c._shared); if(!cs.length) return false;", "const cs=_ustCards(u,n); if(!cs.length) return false;"), offeredAfterPath],
    ["side → side loses the place on the path", s => s.replace('if(typeof geomKeepPlace==="function") geomKeepPlace(u,ks,tgt,rec);', ""), sideToSide],
    ["four more buttons instead of one menu", s => s.replace("st.side):(st.side?[st.side]:[])).filter(sd=>!sd.pick).forEach((sd,si)=>", "st.side):(st.side?[st.side]:[])).forEach((sd,si)=>"), oneMenu],
    ["the notebook hook taken off (paper reads Continents while the drill is on US regions)", s => s.replace('if(typeof geomNbDeck==="function"){ const g=geomNbDeck(kid,u); if(g) return g; }', ""), paperIsStage],
    ["a word the path already teaches written again as a new card", s => s.replace('["map grid","the crossing lines on a map that help you find a place",""]', '["map scale","the crossing lines on a map that help you find a place",""]'), notTwice],
    ["starterVer left at 6 (a family's copy would never be offered the stages)", s => s.replace('starterVer:7, title:"Geography Path"', 'starterVer:6, title:"Geography Path"'), ver7]];
  M.forEach(([what, mut, rule]) => { const S2 = mut(src); let good = false, bad = true; try { good = rule(src) === true; } catch (e) { good = false; } try { bad = rule(S2) === true; } catch (e) { bad = false; }
    ok("mutant “" + what + "”: the copy differs, the real code passes the rule, the mutant fails it", S2 !== src && good && !bad, [S2 !== src, good, bad]); });
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}
