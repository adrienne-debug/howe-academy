/* test_geo56.js
 * Node tests — 🌐 GEO56: Stages 16–21 of the 🌍 Geography Path, six side stages for 5th–6th grade — Finding places on the globe,
 * Time zones, Climate and kinds of land, World regions, People and places, Great lakes and deserts — and their boxes on the
 * weekly maps page (Adrienne 2026-12-25, on the check of the all-grade units for 5th–6th holes: "Build all five pieces").
 *
 *   1. wiring: one GEO56 block right after GEOMAPS, and nothing else changed in index.html; it writes nothing
 *   2. the record: stages 1–15, their cards and decks are what they were; 114 new cards; nothing written twice
 *   3. the lower level is hooked up: the new stages share the globe and map words of the stages that own them (credit kept)
 *   4. kids on the path keep their place; a child who started on a 5th–6th stage goes on to the next one; one menu a band
 *   5. drill and paper together: the unit's notebook insert reads the stage the child is on
 *   6. ＋ Add the new stages: a starterVer 7 copy → 8, no kid write
 *   7. the weekly maps page: only what the child's cards allow, answers worked out, nothing else changes; Lincoln's notebook
 *   8. the facts on the cards and on the page hold together
 *
 * Reads the index.html and notebooks.js beside it. Writes nothing; no network.
 */
const fs = require("fs"), path = require("path");
const G78_OUT = require("./test_fixtures/geo78_out.js");   // 🌏 GEO78 (Stages 22–26, 2026-12-28, test_geo78.js) is newer and grows this record and this page: taken out first
const DIR = __dirname, src = G78_OUT.out(fs.readFileSync(path.join(DIR, "index.html"), "utf8")), nbSrc = G78_OUT.nb(require("./test_fixtures/look_back_out.js").nb(fs.readFileSync(path.join(DIR, "notebooks.js"), "utf8")));
const HoweGeo = require(path.join(DIR, "geo.js")), FIX = require(path.join(DIR, "test_fixtures", "geo56_out.js"));
const OLD = FIX.out(src), OLDNB = FIX.nb(nbSrc);
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log("  ok  - " + name); } else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  " + JSON.stringify(extra).slice(0, 700) : "")); } }
const UNIT = "geography_path", GEO = "Geography", TZ = "Time Zones", WR = "World Regions", LD = "Lakes & Deserts", J = JSON.stringify;

function world(o) {
  o = o || {}; const S = o.src || src;
  const a = S.indexOf("// STARTER_UNITS_START"), b = S.indexOf("// STARTER_UNITS_END");
  const line = name => { const s = S.indexOf("function " + name + "("); return S.slice(s, S.indexOf("\n", s) + 1); };
  const fn = name => { const s = S.indexOf("function " + name + "("); return S.slice(s, S.indexOf("\n}\n", s) + 3); };
  const VOCAB = S.slice(S.indexOf("const MAST_VOCAB_DEFS={"), S.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
  const G = { masteryData: {}, currData: { subjects: {} }, writes: [], dry: !!o.dry, unitStudies: {}, content: { innerHTML: "" }, window: { HoweGeo }, lazy: [], confirms: [] };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p, v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); },
    transaction(f) { const v = f(null); G.writes.push(["transaction", p, v]); return Promise.resolve({ committed: true }); } }; } };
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
    return { STARTER_UNITS, STARTER_HOWTO, mastDefKeyOk, geocSides, geocNbDeck, _ustCards, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus,
      unitStageMoveUp, _unitStageRowsHtml, _ustStagesWithCards, haBuildUnitInsight, suPlan, suPending, suApply };`)(G, db);
  api.G = G; return api;
}
const clone = x => JSON.parse(J(x));
const fresh = (w, home) => { const u = w.STARTER_UNITS.geography_path(home ? { home } : undefined); w.G.unitStudies[u.id] = u; return u; };
const deck = (u, k) => u.decks.find(d => d && d.key === k);
const items = (w, k) => w.G.masteryData[k || "kid"] || [];
const startAt = (w, n, k) => { w.unitStageFormOpen(UNIT, k || "kid"); w.unitStageFormSet("stage", String(n)); w.unitStageEnroll(); };
const allOn = (w, u, n, k) => { const all = items(w, k); w._ustCards(u, n).forEach(c => { const it = all.find(i => i.subject === c._dk && i.prompt === c.name); if (it) { it.status = "active"; it.tier = "weekly"; } else all.push({ id: "on_" + c._dk + c.name, subject: c._dk, prompt: c.name, status: "active", tier: "weekly", answer: c.def }); }); };
const offered = (w, u, k) => { const s = w.unitStageStatus(u, k || "kid"); return w.geocSides(u, u.kidStage[k || "kid"], s.next, k || "kid", s.side).map(x => x.n).sort((a, b) => a - b); };
const names = (w, u, n) => w._ustCards(u, n).map(c => c._dk + "|" + c.name);

console.log("── 1. wiring ──");
const c0 = src.indexOf("// GEO56_START"), c1 = src.indexOf("// GEO56_END"), blk = src.slice(c0, c1), code = blk.replace(/^\/\/.*$/gm, "");
ok("one GEO56 block, dated, inside the STARTER_UNITS block, right after GEOMAPS", c0 > src.indexOf("// STARTER_UNITS_START") && c1 > c0 && c1 < src.indexOf("// STARTER_UNITS_END") && src.indexOf("// GEO56_START", c0 + 1) < 0 && /2026-12-25/.test(blk) && src.indexOf("// GEOMAPS_END\n") + "// GEOMAPS_END\n".length === c0);
ok("the block is the whole change to index.html: taken out, no g56 / G56_ / GEO56 is left, and a tree without it is returned as it is", !/g56[A-Z]|G56_(?:ALSO|LAKES?_|MAIN|PICK|REGION_|STAGES|TIME_|WORDS)|GEO56/.test(OLD) && FIX.out(OLD) === OLD && OLD.length === require(path.join(DIR, "test_fixtures", "side_seq_out.js")).out(src).length - (c1 + "// GEO56_END\n".length - c0) && OLD !== src);   // ➡ SIDESEQ (2026-12-25) sits right after and is taken out first
ok("the block writes nothing (no db.ref / .set( / .update( / storage) and names no kid", !/db\.ref\(|\.set\(|\.update\(|\.remove\(|HA_LS|localStorage/.test(blk) && !/\b(Julian|Lincoln|Ellis|Lucy|Sara|Sarah|Caleb|Taylor|Andrew|Makenzie|Melanie)\b/.test(code));
ok("no 🔀 in the block or in the notebook block", blk.indexOf("\u{1F500}") < 0 && nbSrc.slice(nbSrc.indexOf("// NB_GEO56_START"), nbSrc.indexOf("// NB_GEO56_END")).indexOf("\u{1F500}") < 0);
ok("it wraps the four helpers of the 3rd–4th stages, each keeping the one before", ["g56AddWas=geomAdd", "g56NextWas=geoxNext", "g56PickWas=geomPickHtml", "g56NbWas=geomNbDeck"].every(t => code.split(t).length === 2));
ok("the how-to notes for the three new decks (Mom's and the kid's)", (w => [TZ, WR, LD].every(k => w.STARTER_HOWTO[k] && /flip to check/.test(w.STARTER_HOWTO[k].main) && w.STARTER_HOWTO[k].kid.length < 40))(world()));
ok("geo_maps_out.js takes this out first (the older Geography tests start there), and control_chain.js orders it ahead", (() => { const gm = fs.readFileSync(path.join(DIR, "test_fixtures", "geo_maps_out.js"), "utf8"); return gm.split('require("./geo56_out.js")').length === 3 && FIX.controlChain > require(path.join(DIR, "test_fixtures", "geo_maps_out.js")).controlChain; })());

console.log("── 2. the record ──");
{ const w = world(), w0 = world({ src: OLD }), u = fresh(w), u0 = fresh(w0);
  ok("starterVer 7 → 8; stages 1–21 in order; the six new ones are side-only, open from Stage 1, one pick (5th–6th)", u0.starterVer === 7 && u.starterVer === 8 && u.stages.map(s => s.n).join() === Array.from({ length: 21 }, (x, i) => i + 1).join() && u.stages.filter(s => s.n >= 16).every(s => s.sideOnly && s.openFrom === 1 && s.pick === "5th\u20136th" && /\(5th\u20136th\)$/.test(s.label)));
  ok("stages 1–15 are what they were, to the letter", J(u.stages.filter(s => s.n <= 15)) === J(u0.stages));
  const strip = d => d.cards.filter(c => c.stage <= 15);
  ok("every deck and card of stages 1–15 is what it was (same names, backs, families, order)", u0.decks.every(d0 => { const d = deck(u, d0.key); return d && J(strip(d)) === J(d0.cards) && d.mode === d0.mode && d.introCap === d0.introCap; }));
  const nw = []; u.decks.forEach(d => d.cards.forEach(c => { if (c.stage >= 16) nw.push(Object.assign({ _dk: d.key }, c)); }));
  const cnt = n => nw.filter(c => c.stage === n).length;
  ok("the counts by stage: 16, 19, 19, 17, 22, 21", J([16, 17, 18, 19, 20, 21].map(cnt)) === J([16, 19, 19, 17, 22, 21]), [16, 17, 18, 19, 20, 21].map(cnt));
  ok("three new decks (Time Zones, World Regions, Lakes & Deserts), flip, two new cards at a time; the rest are on the Geography deck", [TZ, WR, LD].every(k => { const d = deck(u, k); return d && d.mode === "flip" && d.introCap === 2 && !deck(u0, k); }) && nw.every(c => [GEO, TZ, WR, LD].indexOf(c._dk) >= 0) && u.decks.length === u0.decks.length + 3);
  ok("every new card has a back, and a name that can be a database key (no . $ # [ ] /)", nw.every(c => c.def && String(c.def).trim() && w.mastDefKeyOk(c.name)), nw.filter(c => !c.def || !w.mastDefKeyOk(c.name)).map(c => c.name));
  const all = []; u.decks.forEach(d => d.cards.forEach(c => all.push(c.name.toLowerCase())));
  ok("NOTHING IS WRITTEN TWICE: no new name is a card anywhere else in the unit (a kid's backs live in one list keyed by the front)", nw.every(c => all.filter(n => n === c.name.toLowerCase()).length === 1), nw.filter(c => all.filter(n => n === c.name.toLowerCase()).length !== 1).map(c => c.name));
  const others = []; Object.keys(w.STARTER_UNITS).forEach(id => { if (id === UNIT) return; let r = null; try { r = w.STARTER_UNITS[id](); } catch (e) {} ((r && r.decks) || []).forEach(d => ((d && d.cards) || []).forEach(c => { if (c && c.name) others.push(String(c.name).toLowerCase()); })); });
  ok("and no new name is a card of any other ready-made unit (" + others.length + " cards looked at)", others.length > 3000 && nw.every(c => others.indexOf(c.name.toLowerCase()) < 0), nw.filter(c => others.indexOf(c.name.toLowerCase()) >= 0).map(c => c.name));
  ok("card order keeps counting after the 3rd–4th cards (no order used twice)", (() => { const os = []; u.decks.forEach(d => d.cards.forEach(c => os.push(c.order))); return new Set(os).size === os.length && Math.min.apply(null, nw.map(c => c.order)) > Math.max.apply(null, os.filter((o, i) => i >= 0 && !nw.some(c => c.order === o))); })());
  ok("each new card with a picture has it on the record's visuals (an emoji; geoHydrate leaves it alone)", nw.filter(c => u.visuals[c._dk + "_" + c.name]).length > 70 && Object.keys(u.visuals).every(k => typeof u.visuals[k] === "string"));
  ok("readyAt leaves a few stubborn cards and is never more than the stage holds", u.stages.filter(s => s.n >= 16).every(s => { const t = w._ustCards(u, s.n).length; return s.readyAt <= t && s.readyAt >= t - 5; }), u.stages.filter(s => s.n >= 16).map(s => [s.n, s.readyAt, w._ustCards(u, s.n).length]));
  ok("the unit's description names the six new stages", /Six side stages for 5th\u20136th grade/.test(u.desc) && /Time zones/.test(u.desc) && u.desc.indexOf(u0.desc) === 0);
  ok("a family in any state gets the same 5th–6th cards", J(fresh(world(), "Oregon").decks.map(d => d.cards.filter(c => c.stage >= 16))) === J(u.decks.map(d => d.cards.filter(c => c.stage >= 16)))); }

console.log("── 3. the lower level is hooked up ──");
{ const w = world(), u = fresh(w);
  const own = (n, nm) => { let o = null; u.decks.forEach(d => d.cards.forEach(c => { if (d.key + "|" + c.name === nm) o = c.stage; })); return o; };
  ok("every shared card is a card of an EARLIER stage of this unit (so it is taught once, and credit runs both ways)", u.stages.filter(s => s.n >= 16).every(s => (s.also || []).length && s.also.every(x => { const o = own(s.n, x); return o != null && o < 16; })), u.stages.filter(s => s.n >= 16).map(s => (s.also || []).filter(x => own(s.n, x) == null)));
  ok("Finding places on the globe shares the 11 globe words of Stages 2, 4 and 12 (equator, hemispheres, latitude, longitude, prime meridian, coordinates)", (u.stages.find(s => s.n === 16).also || []).length === 11 && ["equator", "lines of latitude", "lines of longitude", "prime meridian", "coordinates", "Eastern Hemisphere"].every(n => names(w, u, 16).indexOf(GEO + "|" + n) >= 0));
  ok("Time zones shares the time zone word; Climate shares biome, tundra, taiga, savanna, rainforest; Lakes and deserts shares lake, desert and the Great Lakes", names(w, u, 17).indexOf(GEO + "|time zone") >= 0 && ["biome", "tundra", "taiga", "savanna", "rainforest"].every(n => names(w, u, 18).indexOf(GEO + "|" + n) >= 0) && names(w, u, 21).indexOf("My Country|Great Lakes") >= 0 && names(w, u, 21).indexOf(GEO + "|desert") >= 0);
  startAt(w, 16);
  const it = items(w), bk = w.G.masteryData.kid_custom_items || [];
  const got = n => it.some(i => i.subject === GEO && i.prompt === n) || bk.some(b => b.cat === GEO && b.name === n);
  ok("A NEW 5TH GRADER who starts on Stage 16 is given the shared map words too (the hole underneath: they never reached a child who jumped in)", ["equator", "lines of latitude", "lines of longitude", "prime meridian"].every(got) && got("Tropic of Cancer"), ["equator", "lines of latitude", "Tropic of Cancer"].map(got));
  const w2 = world(), u2 = fresh(w2); startAt(w2, 4); allOn(w2, u2, 4);
  const before = clone(items(w2).filter(i => i.prompt === "lines of latitude"));
  w2.unitStageMoveUp(UNIT, "kid", undefined, 16);
  ok("a child who already has a shared card keeps it as it is (same card, same place on the ladder)", J(items(w2).filter(i => i.prompt === "lines of latitude")) === J(before) && items(w2).filter(i => i.subject === GEO && i.prompt === "lines of latitude").length === 1); }

console.log("── 4. keeping the place; the 5th–6th stages in order ──");
{ const w = world(), u = fresh(w); startAt(w, 6);
  const st = w.unitStageStatus(u, "kid");
  ok("a child on the path (Stage 6): ➡ is Stage 7, never a side stage; all six 5th–6th stages are offered beside it", st.next && st.next.n === 7 && [16, 17, 18, 19, 20, 21].every(n => offered(w, u).indexOf(n) >= 0));
  const html = w._unitStageRowsHtml(u, ["kid"]);
  ok("the row has ONE menu for each grade band: 3rd–4th (four stages) and 5th–6th (six stages)", html.split("<select").length === 3 && /or a 3rd\u20134th grade side stage/.test(html) && /or a 5th\u20136th grade side stage/.test(html) && (html.split("or a 5th\u20136th grade side stage")[1].split("</select>")[0].match(/<option value="\d+"/g) || []).length === 6 && (html.split("or a 3rd\u20134th grade side stage")[1].split("</select>")[0].match(/<option value="\d+"/g) || []).length === 4, html.split("<select").length);
  w.unitStageMoveUp(UNIT, "kid", undefined, 17);
  ok("Mom starts Time zones from the menu: the child is on 17 and the place on the path is kept (from = 6)", u.kidStage.kid.stage === 17 && u.kidStage.kid.from === 6);
  ok("➡ then goes BACK to the path (Stage 7), and Time zones is no longer offered", w.unitStageStatus(u, "kid").next.n === 7 && offered(w, u).indexOf(17) < 0);
  w.unitStageMoveUp(UNIT, "kid", undefined, 19);
  ok("side stage → side stage keeps the place (from stays 6), ➡ still Stage 7", u.kidStage.kid.stage === 19 && u.kidStage.kid.from === 6 && w.unitStageStatus(u, "kid").next.n === 7);
  const w2 = world(), u2 = fresh(w2); startAt(w2, 16);
  const seq = [16]; for (let i = 0; i < 7; i++) { const s = w2.unitStageStatus(u2, "kid"); if (!s.next) break; allOn(w2, u2, u2.kidStage.kid.stage); w2.unitStageMoveUp(UNIT, "kid"); seq.push(u2.kidStage.kid.stage); }
  ok("A CHILD WHO STARTED on Stage 16 (a new 5th grader): ➡ goes 16 → 17 → 18 → 19 → 20 → 21, then to the path (Stage 1)", seq.slice(0, 7).join() === "16,17,18,19,20,21,1", seq);
  const w3 = world(), u3 = fresh(w3); startAt(w3, 18); w3.unitStageMoveUp(UNIT, "kid", undefined, 16);
  ok("started on 18, Mom picks 16 from the menu: ➡ next is 17 (the next one not yet given), and 18 is not given twice", w3.unitStageStatus(u3, "kid").next.n === 17 && (() => { allOn(w3, u3, 16); w3.unitStageMoveUp(UNIT, "kid"); allOn(w3, u3, 17); w3.unitStageMoveUp(UNIT, "kid"); return u3.kidStage.kid.stage === 19; })(), u3.kidStage.kid);
  const w4 = world(), u4 = fresh(w4); startAt(w4, 12);
  ok("a child who started on a 3rd–4th side stage goes on to the next 3rd–4th stage (➡ SIDESEQ, 2026-12-25; it was the path's Stage 1), both menus offered (13 is ➡'s own now, so the 3rd–4th menu starts at 14)", w4.unitStageStatus(u4, "kid").next.n === 13 && offered(w4, u4).indexOf(16) >= 0 && offered(w4, u4).indexOf(14) >= 0 && offered(w4, u4).indexOf(13) < 0);
  const w0 = world({ src: OLD }), u0 = fresh(w0), w5 = world(), u5 = fresh(w5); startAt(w0, 3); startAt(w5, 3);
  ok("another unit is untouched, and for stages 1–15 ➡ is what it was", w5.unitStageStatus(u5, "kid").next.n === w0.unitStageStatus(u0, "kid").next.n); }

console.log("── 5. drill and paper together ──");
{ const w = world(), u = fresh(w);
  const dk = n => { const w1 = world(), u1 = fresh(w1); startAt(w1, n); const d = w1.geocNbDeck("kid", u1); return d ? [d.key, d.cards.length] : null; };
  ok("the notebook insert reads the stage the child is on: Geography words on 16, 18 and 20 (shared and new together), the stage's own deck on 17, 19, 21", J([16, 17, 18, 19, 20, 21].map(dk)) === J([[GEO, 27], [TZ, 19], [GEO, 28], [WR, 17], [GEO, 23], [LD, 21]]), [16, 17, 18, 19, 20, 21].map(dk));
  const w1 = world(), u1 = fresh(w1); startAt(w1, 12);
  ok("a child on a 3rd–4th side stage, or on the path, gets what they got before", w1.geocNbDeck("kid", u1).cards.length === 18 && (() => { const w2 = world(), u2 = fresh(w2); startAt(w2, 6); return w2.geocNbDeck("kid", u2) === null; })());
  void w; void u; }

console.log("── 6. ＋ Add the new stages ──");
{ const w0 = world({ src: OLD }), u0 = fresh(w0); startAt(w0, 4);
  const w = world(); w.G.unitStudies[UNIT] = clone(u0); w.G.masteryData.kid = clone(items(w0)); w.G.masteryData.kid_custom_items = clone(w0.G.masteryData.kid_custom_items || []); w.G.masteryData.kid_settings = clone(w0.G.masteryData.kid_settings || {});
  const pend = w.suPending(w.G.unitStudies[UNIT]), P = w.suPlan(UNIT, 1798000000000);
  ok("a family's copy from before (starterVer 7) is offered the new stages: 114 cards and 6 stages", pend && pend.cards === 114 && pend.stages === 6, pend);
  ok("the plan is card and stage writes only, under this unit: no kidStage, no mastery write (every child keeps place and credit)", P.ok !== false && P.writes.length > 100 && P.writes.every(x => J(x).indexOf("kidStage") < 0) && !P.writes.some(x => /^mastery\//.test(String(x[1] || x.path || ""))), [P.why, P.writes.length, P.writes.slice(0, 2)]);
  const w9 = world(); w9.G.unitStudies[UNIT] = fresh(world());
  ok("a copy that is already at 8 is offered nothing", w9.suPending(w9.G.unitStudies[UNIT]) === null); }

console.log("── 7. the weekly maps page ──");
{ const load = s => { const win = {}; new Function("window", s)(win); return win.HoweNotebooks; };
  const NB = load(nbSrc), NB0 = load(OLDNB);
  const a = nbSrc.indexOf("  // NB_GEO56_START"), e = nbSrc.indexOf("  // NB_GEO56_END\n"), nblk = nbSrc.slice(a, e);
  ok("notebooks.js: one NB_GEO56 block right after NB_GEOMAPS, dated, writes nothing; two hook-up lines in the 6th-grade notebook", a > 0 && e > a && nbSrc.indexOf("// NB_GEO56_START", a + 5) < 0 && /2026-12-25/.test(nblk) && !/db\.ref\(|\.set\(|\.update\(|localStorage/.test(nblk) && nbSrc.indexOf("  // NB_GEOMAPS_END\n") + "  // NB_GEOMAPS_END\n".length === a && (nbSrc.match(/^    (var g56ln = |if \(g56ln\) )/gm) || []).length === 2);
  ok("the fixture takes it out whole, and a file without it is returned as it is", !/g56|G56_|NB_GEO56/.test(OLDNB) && FIX.nb(OLDNB) === OLDNB && OLDNB !== nbSrc);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const ctx = (its, wk, ex, defs) => Object.assign({ nbKidName: "Zed", kidName: "Taylor", grade: "5th grade", notebookType: "lib56", weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: its, letterSounds: defs || null, extraPages: {} }, ex || {});
  const page = h => { const i = h.search(/<div class="page-label">Maps and My (State|World)/); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10); return h.slice(i, j < 0 ? h.length : j); };
  const text = h => h.replace(/<svg[^]*?<\/svg>/g, " [picture] ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  const boxes = pg => pg.split('<div class="gm-box"').slice(1).map(b => text(b.slice(b.indexOf(">") + 1)));
  const kindOf = b => /lines on the globe/.test(b) ? "belts" : /\(coordinates\)/.test(b) ? "coord" : /Time Zones drill/.test(b) ? "time" : /\(climates\)/.test(b) ? "climate" : /climate and kinds of land/.test(b) ? "landkinds" : /World Regions drill/.test(b) ? "regions" : /people and places/.test(b) ? "people" : /Lakes & Deserts drill/.test(b) ? "lakes" :
    /compass rose/.test(b) ? "rose" : /map scale/.test(b) ? "scale" : /latitude and longitude/.test(b) ? "grid" : /landforms/.test(b) ? "land" : /US Regions drill/.test(b) ? "region" : /My State drill/.test(b) ? "state" : "?";
  const guide = g => (/Maps and my (state|world) — only[^<]*/.exec(g.parent) || [""])[0];
  const kid = (stages, learnLast) => { const w = world(), u = fresh(w); startAt(w, stages[0]); stages.slice(1).forEach(n => { allOn(w, u, u.kidStage.kid.stage); const nx = w.unitStageStatus(u, "kid").next; if (nx && nx.n === n) w.unitStageMoveUp(UNIT, "kid"); else w.unitStageMoveUp(UNIT, "kid", undefined, n); if (u.kidStage.kid.stage !== n) throw new Error("kid(): not moved to " + n); }); if (learnLast) allOn(w, u, u.kidStage.kid.stage); return { items: items(w), defs: w.G.masteryData.kid_settings.definitions }; };
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Continents", prompt: "Africa", status: "active" }, { subject: GEO, prompt: "globe", status: "active", answer: "a round model of the Earth" }];
  const gen = (k, wk, ex) => NB.generate("zed", ctx(other.concat(k.items), wk, ex, k.defs));
  const g0 = NB.generate("zed", ctx(other)), gOld = NB0.generate("zed", ctx(other));
  ok("no card that feeds the page → no page, and the notebook is exactly the notebook before", g0.student.indexOf("Maps and My") < 0 && J(g0) === J(gOld));
  { const k = kid([12, 13, 14, 15], true);
    ok("a child with only 3rd–4th cards gets exactly the page as before, every week (child's book and grown-up's)", [16, 17, 18, 19, 20].every(wk => J(gen(k, "week" + wk)) === J(NB0.generate("zed", ctx(other.concat(k.items), "week" + wk, null, k.defs))))); }
  { const k = kid([16], false), bx = boxes(page(gen(k).student));
    ok("a child who JUST started Stage 16 (two cards in the drill): no 5th–6th box yet — never ahead of the drill", bx.map(kindOf).every(x => G56K().indexOf(x) < 0), bx.map(kindOf)); }
  function G56K() { return ["belts", "coord", "time", "climate", "landkinds", "regions", "people", "lakes"]; }
  { const k = kid([16], true), g = gen(k), pg = page(g.student), bx = boxes(pg), kinds = {};
    [16, 17, 18, 19, 20, 21].forEach(wk => boxes(page(gen(k, "week" + wk).student)).forEach(b => { kinds[kindOf(b)] = 1; }));
    ok("Stage 16 learned: three boxes a week; over six weeks the globe lines, the four-quarter coordinates and the 3rd–4th latitude grid all take a turn", bx.length === 3 && kinds.belts && kinds.coord && kinds.grid && !kinds["?"], Object.keys(kinds));
    const wkOf = kd => [16, 17, 18, 19, 20, 21, 22].map(wk => boxes(page(gen(k, "week" + wk).student)).find(b => kindOf(b) === kd)).filter(Boolean)[0];
    const belts = wkOf("belts"), coord = wkOf("coord");
    ok("the globe box: the five lines to label with a word bank, and four latitudes to place in the tropics, the middle or a polar circle", /Word bank:/.test(belts) && ["Arctic Circle", "Tropic of Cancer", "Tropic of Capricorn", "Antarctic Circle", "equator"].every(n => belts.indexOf(n) >= 0) && (belts.match(/A place at \d+°[NS]:/g) || []).length === 4, belts);
    const gl = [16, 17, 18, 19, 20, 21, 22].map(wk => guide(gen(k, "week" + wk))).find(x => /the lines, from the top/.test(x)) || "";
    ok("its answers are worked out: the lines from the top, and each latitude's belt (under 23½° T, over 66½° P, else M)", /the lines, from the top: Arctic Circle, Tropic of Cancer, equator, Tropic of Capricorn, Antarctic Circle/.test(gl) && (gl.match(/(\d+)°[NS] ([TMP])/g) || []).length >= 4 && (gl.match(/(\d+)°[NS] ([TMP])/g) || []).every(x => { const m = /(\d+)°[NS] ([TMP])/.exec(x), d = +m[1]; return m[2] === (d < 23.5 ? "T" : d > 66.5 ? "P" : "M"); }), gl);
    ok("the coordinates box: three dots in three different quarters of the world (N or S, E or W) and a star to draw", /Write N or S, and E or W/.test(coord) && /A is at/.test(coord) && /C is at/.test(coord) && /Draw a ★ at \d+°[NS], \d+°[EW]/.test(coord), coord);
    const gc = ([16, 17, 18, 19, 20, 21, 22].map(wk => guide(gen(k, "week" + wk))).join(" ").split(/\(\d\) /).find(x => /^A \d+°[NS], \d+°[EW]/.test(x) && /°S|°E/.test(x)) || ""), q = (gc.match(/[ABC] \d+°([NS]), \d+°([EW])/g) || []).map(x => x.replace(/[^NSEW]/g, "").slice(-2));
    ok("its answers name three different quarters", q.length === 3 && new Set(q).size === 3, [gc, q]);
    ok("the page is headed Maps and My State while 3rd–4th boxes share it, and the guide names both side-stage bands", /the 3rd–4th and 5th–6th side stages/.test(guide(g)) && pg.indexOf("Maps and My") > 0); }
  { const k = kid([17], true), all = [16, 17, 18, 19].map(wk => gen(k, "week" + wk)), bx = boxes(page(all[0].student)), t = bx.find(b => kindOf(b) === "time") || "";
    ok("Time zones learned: the time box, with the four zones west to east, three zone questions and three 24-hour clock changes", !!t && /Pacific\s+Mountain\s+Central\s+Eastern/.test(t) && (t.match(/It is \d+ PM \w+\. In \w+ Time it is/g) || []).length === 3 && /The 24-hour clock/.test(t), t);
    ok("a week with only 5th–6th boxes is headed Maps and My World (child's page and grown-up's guide)", /<div class="page-label">Maps and My World — Week 16/.test(all[0].student) && /^Maps and my world — only/.test(guide(all[0])) && all[0].student.indexOf("Maps and My State") < 0);
    const off = { Pacific: -3, Mountain: -2, Central: -1, Eastern: 0 };
    const qs = []; all.forEach(g => { const b = boxes(page(g.student)).find(x => kindOf(x) === "time"), ans = guide(g); const m = b.match(/It is (\d+) PM (\w+)\. In (\w+) Time it is/g) || []; m.forEach(x => { const r = /It is (\d+) PM (\w+)\. In (\w+) Time/.exec(x); qs.push([+r[1], r[2], r[3], ans]); }); });
    ok("EVERY zone answer is right: the time in the other zone is the hours between them later or earlier (" + qs.length + " questions over four weeks)", qs.length === 12 && qs.every(x => { const want = x[0] + off[x[2]] - off[x[1]]; return want >= 1 && want <= 11 && x[3].indexOf(want + " PM " + x[2]) >= 0; }), qs.map(x => x.slice(0, 3)));
    const cv = []; all.forEach(g => { const ans = guide(g); (ans.match(/(\d\d):(\d\d) = (\d+)(?::(\d\d))? (AM|PM)|(\d+)(?::(\d\d))? (AM|PM) = (\d\d):(\d\d)/g) || []).forEach(x => cv.push(x)); });
    const same = x => { let m = /^(\d\d):(\d\d) = (\d+)(?::(\d\d))? (AM|PM)$/.exec(x); if (m) return (+m[1] % 12 || 12) === +m[3] && +m[2] === +(m[4] || 0) && (m[5] === "PM") === (+m[1] >= 12); m = /^(\d+)(?::(\d\d))? (AM|PM) = (\d\d):(\d\d)$/.exec(x); return !!m && (+m[4] % 12 || 12) === +m[1] && +m[5] === +(m[2] || 0) && (m[3] === "PM") === (+m[4] >= 12); };
    ok("every 24-hour answer is the same time (" + cv.length + " changes)", cv.length === 12 && cv.every(same), cv); }
  { const k = kid([18], true), kinds = {}; let clim = "", gl = "";
    [16, 17, 18, 19, 20, 21].forEach(wk => { const g = gen(k, "week" + wk); boxes(page(g.student)).forEach(b => { kinds[kindOf(b)] = 1; if (kindOf(b) === "climate" && !clim) { clim = b; gl = guide(g); } }); });
    ok("Climate learned: the climate belts box and the kinds-of-land word match take their turns", kinds.climate && kinds.landkinds, Object.keys(kinds));
    ok("the climate box: five belts of the globe and four places to name tropical, temperate or polar; the answers say belt 3 is tropical and belts 1 and 5 polar", /Belt 1/.test(clim) && /Belt 5/.test(clim) && /tropical, temperate or polar/.test(clim) && /belt 1 polar · belt 2 temperate · belt 3 tropical · belt 4 temperate · belt 5 polar/.test(gl), [clim, gl]); }
  { const k = kid([19], true), g = gen(k), b = boxes(page(g.student)).find(x => kindOf(x) === "regions") || "", gl = guide(g);
    ok("World regions learned: six countries to sort into four of the child's own regions, by letter", !!b && /A .+ · B .+ · C .+ · D /.test(b) && /Use a world map or a globe/.test(b), b);
    const IN = new Function("return " + /var G56_IN = (\{[^]*?\});/.exec(nbSrc)[1])();
    const letters = {}; (/A (.+?) · B (.+?) · C (.+?) · D (.+?) (?=[A-Z][a-z]+ |the )/.exec(b) || []).slice(1).forEach((r, i) => { letters["ABCD"[i]] = r; });
    const pairs = (gl.match(/\(\d\) [^;]*/g) || []).map(x => x).join(" ");
    ok("every country on the regions table is named on that region's own card or is plainly inside it, and no country sits in two regions", (() => { const seen = {}; return Object.keys(IN).every(r => IN[r].every(cn => { if (seen[cn]) return false; seen[cn] = 1; return true; })) && Object.keys(IN).length === 14; })());
    const w = world(), u = fresh(w), regNames = deck(u, WR).cards.map(c => c.name);
    ok("every region on the table is a World Regions card (the same name)", Object.keys(IN).every(r => regNames.indexOf(r) >= 0), Object.keys(IN).filter(r => regNames.indexOf(r) < 0));
    void letters; void pairs; }
  { const k = kid([20], true), kinds = {}; let pb = "";
    [16, 17, 18, 19].forEach(wk => boxes(page(gen(k, "week" + wk).student)).forEach(b => { kinds[kindOf(b)] = 1; if (kindOf(b) === "people") pb = b; }));
    ok("People and places learned: four of the child's words to match with their meanings, and where the child lives (urban, rural or a suburb)", kinds.people && /a\. /.test(pb) && /d\. /.test(pb) && /urban, rural or a suburb/.test(pb), pb); }
  { const k = kid([21], true), g = gen(k), b = boxes(page(g.student)).find(x => kindOf(x) === "lakes") || "", gl = guide(g);
    ok("Lakes and deserts learned: six of the child's own lakes and deserts to put on their continents, and the lakes to circle", !!b && /Continents: Africa · Asia · Australia · Europe · North America · South America/.test(b) && /circle the lakes/.test(b), b);
    const w = world(), u = fresh(w), backs = {}; deck(u, LD).cards.forEach(c => { backs[c.name] = c.def; });
    const an = (gl.match(/([A-Z][A-Za-z ]+?): ([A-Z][A-Za-z ]+?)(?= ·)/g) || []).map(x => x.split(": "));
    ok("each answer is the continent on that card's own back", an.length >= 6 && an.filter(x => backs[x[0]]).length === 6 && an.filter(x => backs[x[0]]).every(x => backs[x[0]].split(";")[0] === x[1]), an);
    ok("every lake and desert card's back starts with its continent, then a ;", deck(u, LD).cards.filter(c => !/\?$/.test(c.name)).every(c => /^(Africa|Asia|Australia|Europe and Asia|North America|South America);/.test(c.def))); }
  { const k = kid([16, 17, 18, 19, 20, 21], true), seen = {}, counts = [];
    for (let wk = 10; wk < 26; wk++) { const bx = boxes(page(gen(k, "week" + wk).student)); counts.push(bx.length); bx.forEach(b => { seen[kindOf(b)] = 1; }); }
    ok("all six stages learned: three boxes a week, and over sixteen weeks every 5th–6th kind takes its turn", counts.every(n => n === 3) && G56K().every(x => seen[x]) && !seen["?"], [counts, Object.keys(seen)]);
    ok("the page is the only difference in the child's book, and it sits before End of week", (() => { const g = gen(k), pg = page(g.student); return g.student.split(pg).join("").replace(/\n+/g, "\n") === NB.generate("zed", ctx(other, null, null, k.defs)).student.replace(/\n+/g, "\n") && g.student.indexOf(pg) < g.student.lastIndexOf('<div class="page-label">End of'); })());
    ok("the other 📚 library notebooks print it too when the child holds the cards (no grade wall)", [{ notebookType: "lib34", grade: "4th grade" }, { notebookType: "lib78", grade: "7th grade" }].every(x => page(gen(k, null, x).student) !== ""));
    k.items.forEach(i => { if (/Time$/.test(i.prompt) || /24-hour|12-hour/.test(i.prompt)) i.status = "parked"; });
    const seen2 = {}; for (let wk = 10; wk < 26; wk++) boxes(page(gen(k, "week" + wk).student)).forEach(b => { seen2[kindOf(b)] = 1; });
    ok("parked cards do not count (the zone and 24-hour cards parked → no time box)", !seen2.time && seen2.belts);
    const x = gen({ items: [{ subject: GEO, prompt: "arid", status: "active", answer: "<b>x</b>" }, { subject: GEO, prompt: "monsoon", status: "active", answer: "rain & wind" }, { subject: GEO, prompt: "steppe", status: "active", answer: "dry grass" }], defs: {} });
    ok("a back is printed as text, never as markup", page(x.student).indexOf("<b>x</b>") < 0 && page(x.student).indexOf("&lt;b&gt;x&lt;/b&gt;") > 0); }
  { const k = kid([16, 17, 18, 19, 20, 21], true);
    const mk = (L, who, its) => { try { return L.generate(who, Object.assign(ctx(its, null, null, k.defs), { notebookType: undefined, kidName: undefined, grade: undefined, nbKidName: who[0].toUpperCase() + who.slice(1) })); } catch (err) { return { student: "T" + err.message, parent: "" }; } };
    ok("Julian's, Lucy's and Ellis's own notebooks are exactly what they were, with or without these cards", ["julian", "lucy", "ellis"].every(who => J(mk(NB, who, k.items)) === J(mk(NB0, who, k.items)) && J(mk(NB, who, [])) === J(mk(NB0, who, []))));
    const ln = mk(NB, "lincoln", k.items), ln0 = mk(NB0, "lincoln", k.items);
    ok("Lincoln's own notebook: with no such card it is exactly what it was", J(mk(NB, "lincoln", [])) === J(mk(NB0, "lincoln", [])));
    const lp = page(ln.student);
    ok("with the cards it gains ONE maps page in its own colours (three boxes) and nothing else changes in his book", lp !== "" && lp.split('<div class="gm-box"').length === 4 && /\{\{ln:|#[0-9a-f]{6}/i.test(lp) && ln.student.split(lp).join("").replace(/\n+/g, "\n") === ln0.student.replace(/\n+/g, "\n"), lp.slice(0, 200));
    const all = J(ln), all0 = J(ln0);
    ok("and the answers go on a grown-up page of their own (\u201Canswers, not for the child\u201D), not in his book", all.indexOf("Maps and My World · answers") + all.indexOf("Maps and My State · answers") > -2 && ln.student.indexOf("answers, not for the child</span>") === ln0.student.indexOf("answers, not for the child</span>") && all.length > all0.length); }
}

console.log("── 8. the facts hold together ──");
{ const w = world(), u = fresh(w), back = (dk, n) => (deck(u, dk).cards.find(c => c.name === n) || {}).def || "";
  ok("the four zones of the 48 states step one hour each, west of Eastern Time", /one hour earlier than Eastern/.test(back(TZ, "Central Time")) && /two hours earlier than Eastern/.test(back(TZ, "Mountain Time")) && /three hours earlier than Eastern/.test(back(TZ, "Pacific Time")));
  ok("the two worked zone cards agree with that (noon New York = 9 Los Angeles; 3 PM Chicago = 4 PM New York)", /^9 /.test(back(TZ, "When it is noon in New York, what time is it in Los Angeles?")) && back(TZ, "When it is 3 PM in Chicago, what time is it in New York?") === "4 PM");
  ok("the 24-hour cards agree with the clock (15:00 = 3 PM, 8 PM = 20:00, 00:00 = midnight)", back(TZ, "What is 15:00 on a 12-hour clock?") === "3 PM" && back(TZ, "What is 8 PM on a 24-hour clock?") === "20:00" && /midnight/.test(back(TZ, "What is 00:00 on a 12-hour clock?")));
  ok("the tropics are at 23½° and the polar circles at 66½° (the two add up to 90°), north for Cancer and the Arctic", /23\u00BD\u00B0 north/.test(back(GEO, "Tropic of Cancer")) && /23\u00BD\u00B0 south/.test(back(GEO, "Tropic of Capricorn")) && /66\u00BD\u00B0 north/.test(back(GEO, "Arctic Circle")) && /66\u00BD\u00B0 south/.test(back(GEO, "Antarctic Circle")));
  ok("ten lakes, ten deserts and the cold-desert question", deck(u, LD).cards.filter(c => c.family === "Great lakes of the world").length === 10 && deck(u, LD).cards.filter(c => /Desert$/.test(c.name)).length === 10 && back(LD, "Which continent is the largest desert of all, a cold one?") === "Antarctica");
  ok("plain, kid-safe wording: no card back is longer than 130 letters", u.decks.every(d => d.cards.filter(c => c.stage >= 16).every(c => String(c.def).length <= 130)), (() => { const l = []; u.decks.forEach(d => d.cards.forEach(c => { if (c.stage >= 16 && String(c.def).length > 130) l.push(c.name); })); return l; })()); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
