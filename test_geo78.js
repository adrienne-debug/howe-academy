/* test_geo78.js
 * Node tests — 🌏 GEO78: Stages 22–26 of the 🌍 Geography Path, five side stages for 7th–8th grade, "People and the world" —
 * Population, Migration, Cities, World trade, World cultures — and their boxes on the weekly maps page (Adrienne 2026-12-28,
 * on the 7th–8th grade check: 7th–8th done the same way as 3rd–4th and 5th–6th; piece 14 of that build list).
 *
 *   1. wiring: one GEO78 block right after SIDESEQ, and nothing else changed in index.html; it writes nothing
 *   2. the record: stages 1–21, their cards and decks are what they were; 97 new cards; nothing written twice
 *   3. the lower level is hooked up: the new stages share the words of Stage 20, People and places (credit kept)
 *   4. kids on the path keep their place; a child who started on a 7th–8th stage goes through them in order; one menu a band;
 *      Stage 27, World religions, is a parent's choice (her answer 2026-12-28): never reached by ➡ or by itself, asks first
 *   5. drill and paper together: the unit's notebook insert reads the stage the child is on
 *   6. ＋ Add the new stages: a starterVer 8 copy → 9, no kid write
 *   7. the weekly maps page: only what the child's cards allow, answers worked out, nothing else changes
 *   8. the facts on the cards and on the page hold together
 *
 * Reads the index.html and notebooks.js beside it. Writes nothing; no network.
 */
const fs = require("fs"), path = require("path");
const DIR = __dirname, src = require("./test_fixtures/algebra1_out.js").later(fs.readFileSync(path.join(DIR, "index.html"), "utf8"), "out")   /* 🎓 every class written after Algebra 1 is taken out first (each has its own test; a history class holds twins of this unit’s cards by name) */, nbSrc = fs.readFileSync(path.join(DIR, "notebooks.js"), "utf8");
const HoweGeo = require(path.join(DIR, "geo.js")), FIX = require(path.join(DIR, "test_fixtures", "geo78_out.js"));
const OLD = FIX.out(src), OLDNB = FIX.nb(nbSrc);
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log("  ok  - " + name); } else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  " + JSON.stringify(extra).slice(0, 700) : "")); } }
const UNIT = "geography_path", GEO = "Geography", REL = "World Religions", J = JSON.stringify, NEW = [22, 23, 24, 25, 26], PICK = "7th\u20138th";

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
const allOn = (w, u, n, k) => { const all = w.G.masteryData[k || "kid"] || (w.G.masteryData[k || "kid"] = []); w._ustCards(u, n).forEach(c => { const it = all.find(i => i.subject === c._dk && i.prompt === c.name); if (it) { it.status = "active"; it.tier = "weekly"; } else all.push({ id: "on_" + c._dk + c.name, subject: c._dk, prompt: c.name, status: "active", tier: "weekly", answer: c.def }); }); };
const offered = (w, u, k) => { const s = w.unitStageStatus(u, k || "kid"); return w.geocSides(u, u.kidStage[k || "kid"], s.next, k || "kid", s.side).map(x => x.n).sort((a, b) => a - b); };
const names = (w, u, n) => w._ustCards(u, n).map(c => c._dk + "|" + c.name);

console.log("── 1. wiring ──");
const c0 = src.indexOf("// GEO78_START"), c1 = src.indexOf("// GEO78_END"), blk = src.slice(c0, c1), code = blk.replace(/^\/\/.*$/gm, "");
ok("one GEO78 block, dated, inside the STARTER_UNITS block, right after SIDESEQ", c0 > src.indexOf("// STARTER_UNITS_START") && c1 > c0 && c1 < src.indexOf("// STARTER_UNITS_END") && src.indexOf("// GEO78_START", c0 + 1) < 0 && /2026-12-28/.test(blk) && src.indexOf("// SIDESEQ_END\n") + "// SIDESEQ_END\n".length === c0);
ok("the block is the whole change to index.html: taken out, nothing of it is left, and a tree without it is returned as it is", !/g78[A-Z]|G78_|GEO78/.test(OLD) && FIX.out(OLD) === OLD && OLD.length === src.length - (c1 + "// GEO78_END\n".length - c0) && OLD !== src);
ok("the block writes nothing (no db.ref / .set( / .update( / storage) and names no kid", !/db\.ref\(|\.set\(|\.update\(|\.remove\(|HA_LS|localStorage/.test(blk) && !/\b(Julian|Lincoln|Ellis|Lucy|Sara|Sarah|Caleb|Taylor|Andrew|Makenzie|Melanie)\b/.test(code.split("Ellis Island").join("")));   // the island is a place on a Migration card, not a child
ok("no 🔀 in the block or in the notebook block", blk.indexOf("\u{1F500}") < 0 && nbSrc.slice(nbSrc.indexOf("// NB_GEO78_START"), nbSrc.indexOf("// NB_GEO78_END")).indexOf("\u{1F500}") < 0);
ok("it wraps the record helper, the notebook-insert helper and the menu once each, keeping the one before", ["g78AddWas=geomAdd", "g78NbWas=geomNbDeck", "g78PickWas=geomPickHtml"].every(t => code.split(t).length === 2));
ok("side_seq_out.js and geo56_out.js take this out first (the older Geography tests start there), and control_chain.js orders it ahead", (() => { const rd = f => fs.readFileSync(path.join(DIR, "test_fixtures", f), "utf8"), cc = f => require(path.join(DIR, "test_fixtures", f)).controlChain;
  return rd("side_seq_out.js").split('require("./geo78_out.js").out(s)').length === 2 && rd("geo56_out.js").split('require("./geo78_out.js").nb(s)').length === 2 && FIX.controlChain > cc("side_seq_out.js") && FIX.controlChain > cc("geo56_out.js"); })());

console.log("── 2. the record ──");
{ const w = world(), w0 = world({ src: OLD }), u = fresh(w), u0 = fresh(w0);
  ok("starterVer 8 → 9; stages 1–27 in order; the five 7th–8th ones are side-only, open from Stage 1, one pick (7th–8th)", u0.starterVer === 8 && u.starterVer === 9 && u.stages.map(s => s.n).join() === Array.from({ length: 27 }, (x, i) => i + 1).join() && u.stages.filter(s => s.n >= 22 && s.n <= 26).every(s => s.sideOnly && s.openFrom === 1 && s.pick === PICK && /\(7th\u20138th\)$/.test(s.label)));
  ok("stages 1–21 are what they were, to the letter", J(u.stages.filter(s => s.n <= 21)) === J(u0.stages));
  ok("every deck and card of stages 1–21 is what it was, and ONE deck is added (World Religions; the 7th–8th cards are on the Geography deck)", u.decks.length === u0.decks.length + 1 && deck(u, REL) && !deck(u0, REL) && deck(u, REL).mode === "flip" && deck(u, REL).introCap === 2 && u0.decks.every(d0 => { const d = deck(u, d0.key); return d && J(d.cards.filter(c => c.stage <= 21)) === J(d0.cards) && d.mode === d0.mode && d.introCap === d0.introCap; }));
  const nw = []; u.decks.forEach(d => d.cards.forEach(c => { if (c.stage >= 22) nw.push(Object.assign({ _dk: d.key }, c)); }));
  const cnt = n => nw.filter(c => c.stage === n).length;
  ok("the counts by stage: 20, 19, 19, 21, 18 (97 cards) on the Geography deck, and 26 on the World Religions deck for Stage 27", J(NEW.map(cnt)) === J([20, 19, 19, 21, 18]) && cnt(27) === 26 && nw.length === 123 && nw.every(c => c._dk === (c.stage === 27 ? REL : GEO)), NEW.map(cnt).concat(cnt(27)));
  ok("every new card has a back, a family, and a name that can be a database key (no . $ # [ ] /)", nw.every(c => c.def && String(c.def).trim() && c.family && w.mastDefKeyOk(c.name)), nw.filter(c => !c.def || !w.mastDefKeyOk(c.name)).map(c => c.name));
  const all = []; u.decks.forEach(d => d.cards.forEach(c => all.push(c.name.toLowerCase())));
  ok("NOTHING IS WRITTEN TWICE: no new name is a card anywhere else in the unit (a kid's backs live in one list keyed by the front)", nw.every(c => all.filter(n => n === c.name.toLowerCase()).length === 1), nw.filter(c => all.filter(n => n === c.name.toLowerCase()).length !== 1).map(c => c.name));
  const others = []; Object.keys(w.STARTER_UNITS).forEach(id => { if (id === UNIT) return; let r = null; try { r = w.STARTER_UNITS[id](); } catch (e) {} ((r && r.decks) || []).forEach(d => ((d && d.cards) || []).forEach(c => { if (c && c.name) others.push(String(c.name).toLowerCase()); })); });
  ok("and no new name is a card of any other ready-made unit (" + others.length + " cards looked at)", others.length > 3000 && nw.every(c => others.indexOf(c.name.toLowerCase()) < 0), nw.filter(c => others.indexOf(c.name.toLowerCase()) >= 0).map(c => c.name));
  ok("card order keeps counting after the 5th–6th cards (no order used twice)", (() => { const os = []; u.decks.forEach(d => d.cards.forEach(c => os.push(c.order))); const old = []; u.decks.forEach(d => d.cards.forEach(c => { if (c.stage <= 21) old.push(c.order); })); return new Set(os).size === os.length && Math.min.apply(null, nw.map(c => c.order)) > Math.max.apply(null, old); })());
  ok("each new card with a picture has it on the record's visuals (an emoji)", nw.filter(c => u.visuals[c._dk + "_" + c.name]).length >= 40 && Object.keys(u.visuals).every(k => typeof u.visuals[k] === "string"));
  ok("readyAt leaves a few stubborn cards and is never more than the stage holds", u.stages.filter(s => s.n >= 22).every(s => { const t = w._ustCards(u, s.n).length; return s.readyAt <= t && s.readyAt >= t - 5; }), u.stages.filter(s => s.n >= 22).map(s => [s.n, s.readyAt, w._ustCards(u, s.n).length]));
  ok("the unit's description names the five new stages", /Five side stages for 7th\u20138th grade/.test(u.desc) && /World cultures/.test(u.desc) && u.desc.indexOf(u0.desc) === 0);
  ok("a family in any state gets the same 7th–8th cards", (() => { const o = fresh(world(), "Oregon"); return J(deck(o, GEO).cards.filter(c => c.stage >= 22).concat(deck(o, REL).cards).map(c => [c.name, c.def])) === J(nw.map(c => [c.name, c.def])); })());
  ok("WORLD RELIGIONS ARE ONLY ON THE PARENT'S-CHOICE STAGE (her answer 2026-12-28): no card of stages 22–26 names a religion", !nw.filter(c => c.stage <= 26).some(c => /religion|Christian|Islam|Muslim|Hindu|Buddh|Judaism|Jewish|Sikh/i.test(c.name + " " + c.def)));
  ok("each of its cards is a plain question of where, when, who or what (a front that ends in ?), and a belief is worded as what its followers believe", nw.filter(c => c.stage === 27).every(c => /^(Where|Who|Whose|What|Which|In which) .*\?$/.test(c.name)) && /Christians believe/.test((deck(u, REL).cards.find(c => /Christianity founded on/.test(c.name)) || {}).def || "") && deck(u, REL).cards.some(c => /^Who do Muslims believe/.test(c.name))); }

console.log("── 3. the lower level is hooked up ──");
{ const w = world(), u = fresh(w);
  const own = nm => { let o = null; u.decks.forEach(d => d.cards.forEach(c => { if (d.key + "|" + c.name === nm) o = c.stage; })); return o; };
  ok("every new stage shares cards, and every shared card is a card of an EARLIER stage of this unit (taught once, credit both ways)", u.stages.filter(s => s.n >= 22 && s.n <= 26).every(s => (s.also || []).length && s.also.every(x => { const o = own(x); return o != null && o < 22; })));
  ok("Population shares population density and census; Migration shares migration of people and immigrant; Cities shares urban, rural and suburb; World trade shares imports, exports and trade; World cultures shares culture", ["population density", "census"].every(n => names(w, u, 22).indexOf(GEO + "|" + n) >= 0) && ["migration of people", "immigrant"].every(n => names(w, u, 23).indexOf(GEO + "|" + n) >= 0) && ["urban", "rural", "suburb"].every(n => names(w, u, 24).indexOf(GEO + "|" + n) >= 0) &&
    ["imports", "exports"].every(n => names(w, u, 25).indexOf(GEO + "|" + n) >= 0) && names(w, u, 25).indexOf("Maps & Community|trade") >= 0 && names(w, u, 26).indexOf(GEO + "|culture") >= 0);
  startAt(w, 22);
  const it = items(w), bk = w.G.masteryData.kid_custom_items || [];
  const got = n => it.some(i => i.subject === GEO && i.prompt === n) || bk.some(b => b.cat === GEO && b.name === n);
  ok("A NEW 7TH GRADER who starts on Stage 22 is given the Stage 20 words too (population density, census) with the new ones", ["population density", "census", "demography"].every(got), ["population density", "census", "demography"].map(got));
  const w2 = world(), u2 = fresh(w2); startAt(w2, 20); allOn(w2, u2, 20);
  const before = clone(items(w2).filter(i => i.prompt === "census"));
  w2.unitStageMoveUp(UNIT, "kid", undefined, 22);
  ok("a child who already has a shared card keeps it as it is (same card, same place on the ladder)", J(items(w2).filter(i => i.prompt === "census")) === J(before) && items(w2).filter(i => i.subject === GEO && i.prompt === "census").length === 1); }

console.log("── 4. keeping the place; the 7th–8th stages in order ──");
{ const w = world(), u = fresh(w); startAt(w, 6);
  const st = w.unitStageStatus(u, "kid");
  ok("a child on the path (Stage 6): ➡ is Stage 7, never a side stage; all five 7th–8th stages are offered beside it", st.next && st.next.n === 7 && NEW.every(n => offered(w, u).indexOf(n) >= 0));
  const html = w._unitStageRowsHtml(u, ["kid"]);
  ok("the row has ONE menu for each grade band, 3rd–4th, 5th–6th and 7th–8th (five stages), and one for the parent's choice (one stage, worded as that)", html.split("<select").length === 5 && (html.split("or a stage that is a parent\u2019s choice")[1] || "").split("</select>")[0].indexOf('value="27"') > 0 && !/parent choice/.test(html) && /or a 3rd\u20134th grade side stage/.test(html) && /or a 5th\u20136th grade side stage/.test(html) && (html.split("or a 7th\u20138th grade side stage")[1].split("</select>")[0].match(/<option value="\d+"/g) || []).length === 5, html.split("<select").length);
  w.unitStageMoveUp(UNIT, "kid", undefined, 23);
  ok("Mom starts Migration from the menu: the child is on 23 and the place on the path is kept (from = 6)", u.kidStage.kid.stage === 23 && u.kidStage.kid.from === 6);
  ok("➡ then goes BACK to the path (Stage 7), and Migration is no longer offered", w.unitStageStatus(u, "kid").next.n === 7 && offered(w, u).indexOf(23) < 0);
  const w2 = world(), u2 = fresh(w2); startAt(w2, 22);
  const seq = [22]; for (let i = 0; i < 6; i++) { const s = w2.unitStageStatus(u2, "kid"); if (!s.next) break; allOn(w2, u2, u2.kidStage.kid.stage); w2.unitStageMoveUp(UNIT, "kid"); seq.push(u2.kidStage.kid.stage); }
  ok("A CHILD WHO STARTED on Stage 22 (a new 7th grader): ➡ goes 22 → 23 → 24 → 25 → 26, then to the path (Stage 1)", seq.slice(0, 6).join() === "22,23,24,25,26,1", seq);
  const w3 = world(), u3 = fresh(w3); startAt(w3, 22);
  const seq3 = [22]; for (let i = 0; i < 6; i++) { const s = w3.unitStageStatus(u3, "kid"); if (!s.next) break; const was = Number(u3.kidStage.kid.stage); allOn(w3, u3, was); w3.unitStageMoveUp(UNIT, "kid"); u3.kidStage.kid.from = was; seq3.push(u3.kidStage.kid.stage); }
  ok("the same child when each next stage starts BY ITSELF (the move that saves the stage it came from): the same order", seq3.slice(0, 6).join() === "22,23,24,25,26,1", seq3);
  const w4 = world(), u4 = fresh(w4); startAt(w4, 16); for (let i = 0; i < 5; i++) { allOn(w4, u4, u4.kidStage.kid.stage); w4.unitStageMoveUp(UNIT, "kid"); }
  ok("a child who started on the 5th–6th stages still goes 16 → … → 21 and then to the path: the bands do not run into each other", (() => { const at = u4.kidStage.kid.stage; allOn(w4, u4, at); const nx = w4.unitStageStatus(u4, "kid").next; return at === 21 && nx && nx.n === 1; })(), u4.kidStage.kid);
  { // Stage 27, World religions: a parent's choice
    const wa = world(), ua = fresh(wa); startAt(wa, 22); const seqA = [22], held = () => items(wa).some(i => i.subject === REL) || (wa.G.masteryData.kid_custom_items || []).some(b => b.cat === REL);
    for (let i = 0; i < 9; i++) { const s = wa.unitStageStatus(ua, "kid"); if (!s.next) break; const was = Number(ua.kidStage.kid.stage); allOn(wa, ua, was); wa.unitStageMoveUp(UNIT, "kid"); ua.kidStage.kid.from = was; seqA.push(ua.kidStage.kid.stage); }
    ok("A PARENT'S CHOICE: a child who goes through the 7th–8th stages and on down the path never lands on Stage 27, and holds no World Religions card", seqA.indexOf(27) < 0 && seqA.length >= 8 && !held(), seqA);
    const wb = world(), ub = fresh(wb); startAt(wb, 10); allOn(wb, ub, 10);
    ok("a child at the end of the path (Stage 10): ➡ does not go to it either", (() => { const nx = wb.unitStageStatus(ub, "kid").next; return !nx || nx.n !== 27; })());
    const wc = world(), uc = fresh(wc); startAt(wc, 6); const asked = wc.G.confirms.length;
    ok("it is offered beside ➡ for Mom to pick, in its own menu", offered(wc, uc).indexOf(27) >= 0);
    wc.unitStageMoveUp(UNIT, "kid", undefined, 27);
    ok("Mom picks it: the app ASKS FIRST, then the child is on 27 with the place on the path kept (from = 6), and ➡ goes back to Stage 7", wc.G.confirms.length === asked + 1 && /World religions/.test(wc.G.confirms[asked]) && uc.kidStage.kid.stage === 27 && uc.kidStage.kid.from === 6 && wc.unitStageStatus(uc, "kid").next.n === 7, wc.G.confirms.slice(asked));
    ok("only then are its cards given, on their own deck with Mom's how-to note", (items(wc).some(i => i.subject === REL) || (wc.G.masteryData.kid_custom_items || []).some(b => b.cat === REL)) && wc.STARTER_HOWTO[REL] && /your own family believes/.test(wc.STARTER_HOWTO[REL].main));
    const wd = world(), ud = fresh(wd); startAt(wd, 27); allOn(wd, ud, 27);
    ok("a child STARTED on it goes to the path next (Stage 1), not into the 7th–8th stages", wd.unitStageStatus(ud, "kid").next.n === 1); }
  const w0 = world({ src: OLD }), u0 = fresh(w0), w5 = world(), u5 = fresh(w5); startAt(w0, 3); startAt(w5, 3);
  ok("for stages 1–21 ➡ is what it was", w5.unitStageStatus(u5, "kid").next.n === w0.unitStageStatus(u0, "kid").next.n); }

console.log("── 5. drill and paper together ──");
{ const dk = (n, S) => { const w1 = world(S ? { src: S } : undefined), u1 = fresh(w1); startAt(w1, n); const d = w1.geocNbDeck("kid", u1); return d ? [d.key, d.cards.length] : null; };
  ok("the notebook insert reads the stage the child is on: its Geography cards, shared and new together", J(NEW.map(n => dk(n))) === J([[GEO, 22], [GEO, 22], [GEO, 24], [GEO, 27], [GEO, 20]]), NEW.map(n => dk(n)));
  ok("a child on a 5th–6th or 3rd–4th side stage, or on the path, gets what they got before", [20, 17, 12, 6].every(n => J(dk(n)) === J(dk(n, OLD)))); }

console.log("── 6. ＋ Add the new stages ──");
{ const w0 = world({ src: OLD }), u0 = fresh(w0); startAt(w0, 4);
  const w = world(); w.G.unitStudies[UNIT] = clone(u0); w.G.masteryData.kid = clone(items(w0)); w.G.masteryData.kid_custom_items = clone(w0.G.masteryData.kid_custom_items || []); w.G.masteryData.kid_settings = clone(w0.G.masteryData.kid_settings || {});
  const pend = w.suPending(w.G.unitStudies[UNIT]), P = w.suPlan(UNIT, 1798000000000);
  ok("a family's copy from before (starterVer 8) is offered the new stages: 123 cards and 6 stages", pend && pend.cards === 123 && pend.stages === 6, pend);
  ok("the plan is card and stage writes only, under this unit: no kidStage, no mastery write (every child keeps place and credit)", P.ok !== false && P.writes.length >= 97 && P.writes.every(x => J(x).indexOf("kidStage") < 0) && !P.writes.some(x => /^mastery\//.test(String(x[1] || x.path || ""))), [P.why, P.writes.length]);
  const w9 = world(); w9.G.unitStudies[UNIT] = fresh(world());
  ok("a copy that is already at 9 is offered nothing", w9.suPending(w9.G.unitStudies[UNIT]) === null); }

console.log("── 7. the weekly maps page ──");
{ const load = s => { const win = {}; new Function("window", s)(win); return win.HoweNotebooks; };
  const NB = load(nbSrc), NB0 = load(OLDNB);
  const a = nbSrc.indexOf("  // NB_GEO78_START"), e = nbSrc.indexOf("  // NB_GEO78_END\n"), nblk = nbSrc.slice(a, e);
  ok("notebooks.js: one NB_GEO78 block right after NB_GEO56, dated, writes nothing", a > 0 && e > a && nbSrc.indexOf("// NB_GEO78_START", a + 5) < 0 && /2026-12-28/.test(nblk) && !/db\.ref\(|\.set\(|\.update\(|localStorage/.test(nblk) && nbSrc.indexOf("  // NB_GEO56_END\n") + "  // NB_GEO56_END\n".length === a);
  ok("the fixture takes it out whole, and a file without it is returned as it is", !/g78[A-Z]|G78_|NB_GEO78/.test(OLDNB) && FIX.nb(OLDNB) === OLDNB && OLDNB !== nbSrc && OLDNB.length === nbSrc.length - (e + "  // NB_GEO78_END\n".length - a));
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const ctx = (its, wk, ex, defs) => Object.assign({ nbKidName: "Zed", kidName: "Taylor", grade: "7th grade", notebookType: "lib78", weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: its, letterSounds: defs || null, extraPages: {} }, ex || {});
  const page = h => { const i = h.search(/<div class="page-label">Maps and My (State|World)/); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10); return h.slice(i, j < 0 ? h.length : j); };
  const text = h => h.replace(/<svg[^]*?<\/svg>/g, " [picture] ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  const boxes = pg => pg.split('<div class="gm-box"').slice(1).map(b => text(b.slice(b.indexOf(">") + 1)));
  const K78 = ["popdens", "pyramid", "pushpull", "cities", "trade", "tradew", "cultures"];
  const kindOf = b => /\(population\)/.test(b) ? "popdens" : /\(population pyramids\)/.test(b) ? "pyramid" : /\(migration\)/.test(b) ? "pushpull" : /\(cities\)/.test(b) ? "cities" : /\(world trade\)/.test(b) ? "trade" : /\(world trade words\)/.test(b) ? "tradew" : /\(world cultures\)/.test(b) ? "cultures" : "other";
  const guide = g => (/Maps and my (state|world) — only[^<]*/.exec(g.parent) || [""])[0];
  // a child's cards: every card of the stages given; `learn` = the stages whose cards are still being learned
  const kid = (stages, learn) => { const w = world(), u = fresh(w), its = [], defs = {};
    stages.forEach(n => w._ustCards(u, n).forEach(c => { if (!its.some(i => i.subject === c._dk && i.prompt === c.name)) its.push({ id: "i" + its.length, subject: c._dk, prompt: c.name, status: (learn || []).indexOf(n) >= 0 ? "introduction" : "active", tier: "weekly", answer: c.def }); defs[c.name] = c.def; }));
    return { items: its, defs }; };
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Continents", prompt: "Africa", status: "active" }];
  const gen = (k, wk, ex, L) => (L || NB).generate("zed", ctx(other.concat(k.items), wk, ex, k.defs));
  const weeks = [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27];
  ok("no card that feeds the page → no page, and the notebook is exactly the notebook before", gen({ items: [] }).student.indexOf("Maps and My") < 0 && J(gen({ items: [] })) === J(gen({ items: [] }, null, null, NB0)));
  { const k = kid([12, 13, 14, 15, 16, 17, 18, 19, 20, 21], [21]);
    ok("a child with only 3rd–4th and 5th–6th cards gets exactly the page as before, every week (child's book and grown-up's)", weeks.every(wk => J(gen(k, "week" + wk)) === J(gen(k, "week" + wk, null, NB0)))); }
  { const k = { items: [{ subject: GEO, prompt: "demography", status: "introduction", answer: "x" }, { subject: GEO, prompt: "population distribution", status: "introduction", answer: "y" }], defs: {} };
    ok("a child who JUST started Stage 22 (two cards in the drill): no 7th–8th box yet — never ahead of the drill", gen(k).student.indexOf("Maps and My") < 0 && J(gen(k)) === J(gen(k, null, null, NB0))); }
  { const k = kid([22], [22]), seen = {}; let pd = "", py = "", gpd = "", gpy = [];
    weeks.forEach(wk => { const g = gen(k, "week" + wk); boxes(page(g.student)).forEach(b => { seen[kindOf(b)] = 1; if (kindOf(b) === "popdens") { pd = pd || b; gpd = gpd || guide(g); } if (kindOf(b) === "pyramid") { py = py || b; gpy.push([b, guide(g)]); } }); });
    ok("Population learned: the density table and the two pyramids print, and no box of a stage the child has not reached", seen.popdens && seen.pyramid && !seen.pushpull && !seen.cities && !seen.trade && !seen.tradew && !seen.cultures, Object.keys(seen));
    ok("the density box: three places with their people and square miles, a blank for each, and the most and least crowded to name", /Place A/.test(pd) && /Place C/.test(pd) && /Square miles/.test(pd) && /most densely populated/.test(pd) && /most sparsely populated/.test(pd), pd);
    const rows = []; weeks.forEach(wk => { const g = guide(gen(k, "week" + wk)); (g.match(/[ABC] [\d,]+ ÷ \d+ = \d+/g) || []).forEach(x => { const m = /([ABC]) ([\d,]+) ÷ (\d+) = (\d+)/.exec(x); rows.push([+m[2].replace(/,/g, ""), +m[3], +m[4], g, m[1]]); }); });
    ok("EVERY density answer is right: people ÷ square miles, a whole number (" + rows.length + " rows over twelve weeks)", rows.length >= 9 && rows.every(r => r[0] / r[1] === r[2]), rows.map(r => r.slice(0, 3)));
    ok("the most and the least crowded place named in the answers are the ones with the highest and lowest density", (() => { const by = {}; rows.forEach(r => { (by[r[3]] = by[r[3]] || []).push(r); }); return Object.keys(by).every(g => { const rs = by[g], hi = rs.slice().sort((x, y) => y[2] - x[2])[0][4], lo = rs.slice().sort((x, y) => x[2] - y[2])[0][4]; return g.indexOf("most densely populated " + hi) >= 0 && g.indexOf("most sparsely populated " + lo) >= 0; }); })());
    ok("the numbers on the child's page are the ones the answers divide", (() => { const m = /[ABC] ([\d,]+) ÷ (\d+) = /.exec(gpd); return !!m && pd.indexOf(m[1]) >= 0; })(), gpd);
    ok("the pyramid box: two pyramids and three questions; the answers name the wide-bottomed place as growing faster, and it is A on some weeks and B on others", /Place A/.test(py) && /Likely growing faster/.test(py) && gpy.length >= 2 && gpy.every(x => { const m = /far more children: ([AB]) · growing faster: ([AB]) \(the wide bottom\) · biggest group in Place ([AB]): 30 to 44/.exec(x[1]); return m && m[1] === m[2] && m[3] !== m[1] && x[0].indexOf("The biggest age group in Place " + m[3]) >= 0; }) && new Set(gpy.map(x => /growing faster: ([AB])/.exec(x[1])[1])).size === 2, gpy.map(x => x[1].slice(-160)));
    const svg = (/<svg[^]*?Two population pyramids[^]*?<\/svg>/.exec(weeks.map(wk => page(gen(k, "week" + wk).student)).join("")) || [""])[0], ws = (svg.match(/<rect[^>]*width="(\d+)"/g) || []).map(x => +/width="(\d+)"/.exec(x)[1]);
    ok("the drawing agrees: one pyramid's bars widen all the way down, and the other's widest bar is the middle one (30 to 44)", ws.length === 10 && [ws.slice(0, 5), ws.slice(5)].some(p => p.every((x, i) => !i || x > p[i - 1])) && [ws.slice(0, 5), ws.slice(5)].some(p => p.indexOf(Math.max.apply(null, p)) === 2), ws);
    ok("a week with only 5th–6th and 7th–8th boxes is headed Maps and My World, and the guide names the three side-stage bands", /<div class="page-label">Maps and My World — Week 16/.test(gen(k).student) && /the 3rd–4th, 5th–6th and 7th–8th side stages/.test(guide(gen(k)))); }
  { const k = kid([23], [23]), all = weeks.map(wk => gen(k, "week" + wk)), bs = all.map(g => boxes(page(g.student)).find(b => kindOf(b) === "pushpull")).filter(Boolean), b = bs[0] || "";
    ok("Migration learned: six reasons to mark push or pull, and one line about a place the child would like to live", !!b && (b.match(/: /g) || []).length >= 6 && /Write push or pull/.test(b) && /pulls you there/.test(b), b);
    const MOVES = new Function("return " + /var G78_MOVES = (\[[^]*?\]\]);/.exec(nbSrc)[1])(), kindOfMove = {}; MOVES.forEach(m => { kindOfMove[m[0]] = m[1]; });
    const an = []; all.forEach(g => (guide(g).match(/([A-Z][^·:;()]+): (push|pull)(?= ·)/g) || []).forEach(x => an.push(x.split(": "))));
    ok("every answer is that reason's own kind, three of each a week (" + an.length + " answers); the table holds six pushes and six pulls", an.length === bs.length * 6 && an.length >= 24 && an.every(x => kindOfMove[x[0]] === x[1]) && MOVES.filter(m => m[1] === "push").length === 6 && MOVES.filter(m => m[1] === "pull").length === 6, an.filter(x => kindOfMove[x[0]] !== x[1])); }
  { const k = kid([24], [24]), g = gen(k), b = boxes(page(g.student)).find(x => kindOf(x) === "cities") || "";
    ok("Cities learned: four of the child's own city words to match with their meanings (the card backs), and the nearest big city to write about", !!b && /a\. /.test(b) && /d\. /.test(b) && /nearest big city/.test(b) && ["urbanization", "metropolitan area", "megacity", "megalopolis"].every(n => b.indexOf(n) >= 0 && b.indexOf(k.defs[n]) >= 0), b);
    const m = guide(g).match(/(urbanization|metropolitan area|megacity|megalopolis) ([abcd])/g) || [], lines = b.split(/(?= [abcd]\. )/).slice(1);
    ok("each answer letter points at that word's own meaning", m.length === 4 && m.every(x => { const r = /^(.*) ([abcd])$/.exec(x), ln = lines.find(l => l.indexOf(" " + r[2] + ". ") === 0) || ""; return ln.indexOf(k.defs[r[1]]) >= 0; }), [m, lines]); }
  { const k = kid([25], [25]), all = weeks.map(wk => gen(k, "week" + wk)), seen = {}, rows = [];
    all.forEach(g => { const pg = boxes(page(g.student)), t = pg.find(b => kindOf(b) === "trade"); pg.forEach(b => { seen[kindOf(b)] = 1; }); if (!t) return;
      const q = t.match(/Country ([ABC]): exports \$(\d+) billion, imports \$(\d+) billion/g) || [], ans = guide(g);
      q.forEach(x => { const r = /Country ([ABC]): exports \$(\d+) billion, imports \$(\d+) billion/.exec(x); rows.push([r[1], +r[2], +r[3], ans]); }); });
    ok("World trade learned: the surplus-or-deficit box and the trade words match take their turns", seen.trade && seen.tradew, Object.keys(seen));
    ok("EVERY trade answer is right: a surplus when exports are bigger, a deficit when imports are, by the difference (" + rows.length + " countries); both kinds come up, and no country trades nothing", rows.length >= 9 && rows.every(r => r[1] !== r[2] && r[1] > 0 && r[2] > 0 && r[3].indexOf(r[0] + " " + (r[1] > r[2] ? "surplus" : "deficit") + " of $" + Math.abs(r[1] - r[2]) + " billion") >= 0) && rows.some(r => r[1] > r[2]) && rows.some(r => r[1] < r[2]), rows.map(r => r.slice(0, 3)));
    const noQ = { items: k.items.filter(i => !/trade surplus or a trade deficit/.test(i.prompt)), defs: k.defs }, s2 = {}; weeks.forEach(wk => boxes(page(gen(noQ, "week" + wk).student)).forEach(b => { s2[kindOf(b)] = 1; }));
    ok("without the surplus and deficit cards there is no surplus-or-deficit box (the words match still prints)", !s2.trade && s2.tradew); }
  { const k = kid([26], [26]), g = gen(k), b = boxes(page(g.student)).find(x => kindOf(x) === "cultures") || "";
    ok("World cultures learned: four of the child's own words to match, and a food, a holiday and a saying of the child's own family", !!b && /a\. /.test(b) && /your own family/.test(b) && /the family's food, holiday and saying/.test(guide(g)), b); }
  { const k = kid([22, 23, 24, 25, 26], [22, 23, 24, 25, 26]), seen = {}, counts = [];
    for (let wk = 10; wk < 34; wk++) { const bx = boxes(page(gen(k, "week" + wk).student)); counts.push(bx.length); bx.forEach(b => { seen[kindOf(b)] = 1; }); }
    ok("all five stages being learned: three boxes a week", counts.every(n => n === 3), counts);
    const k2 = kid([22, 23, 24, 25, 26], []), seen2 = {};
    for (let wk = 10; wk < 34; wk++) boxes(page(gen(k2, "week" + wk).student)).forEach(b => { seen2[kindOf(b)] = 1; });
    ok("all five stages learned: over twenty-four weeks every 7th–8th kind takes its turn", K78.every(x => seen2[x]), Object.keys(seen2));
    ok("the page is the only difference in the child's book", (() => { const g = gen(k), pg = page(g.student); return pg !== "" && g.student.split(pg).join("").replace(/\n+/g, "\n") === gen({ items: [], defs: k.defs }).student.replace(/\n+/g, "\n"); })());
    ok("the other 📚 library notebooks print it too when the child holds the cards (no grade wall)", [{ notebookType: "lib56", grade: "6th grade" }, { notebookType: "lib34", grade: "4th grade" }].every(x => page(gen(k, null, x).student) !== ""));
    k2.items.forEach(i => { if (/population pyramid|push factor/.test(i.prompt)) i.status = "parked"; });
    const seen3 = {}; for (let wk = 10; wk < 34; wk++) boxes(page(gen(k2, "week" + wk).student)).forEach(b => { seen3[kindOf(b)] = 1; });
    ok("parked cards do not count (the pyramid and push factor cards parked → no pyramid box, no push and pull box)", !seen3.pyramid && !seen3.pushpull && seen3.popdens);
    const x = gen({ items: [{ subject: GEO, prompt: "megacity", status: "active", answer: "<b>x</b>" }, { subject: GEO, prompt: "zoning", status: "active", answer: "rules & maps" }, { subject: GEO, prompt: "commute", status: "active", answer: "to travel" }], defs: {} });
    ok("a back is printed as text, never as markup", page(x.student).indexOf("<b>x</b>") < 0 && page(x.student).indexOf("&lt;b&gt;x&lt;/b&gt;") > 0);
    const mk = (L, who, its) => { try { return L.generate(who, Object.assign(ctx(its, null, null, k.defs), { notebookType: undefined, kidName: undefined, grade: undefined, nbKidName: who[0].toUpperCase() + who.slice(1) })); } catch (err) { return { student: "THREW " + err.message }; } };
    ok("Julian's, Lucy's and Ellis's own notebooks are exactly what they were, with or without these cards", ["julian", "lucy", "ellis"].every(who => J(mk(NB, who, k.items)) === J(mk(NB0, who, k.items)) && J(mk(NB, who, [])) === J(mk(NB0, who, []))));
    const ln = mk(NB, "lincoln", k.items);
    ok("Lincoln's own notebook: with no such card it is exactly what it was; once he holds the cards his maps page carries the boxes, answers on the grown-up page", J(mk(NB, "lincoln", [])) === J(mk(NB0, "lincoln", [])) && /From my Geography drill \((population|population pyramids|migration|cities|world trade|world trade words|world cultures)\)/.test(page(ln.student)) && ln.student.indexOf("answers, not for the child") < 0 && J(ln).indexOf("Maps and My World · answers") > 0); }
  { const k = kid([27], [27]), kk = kid([22, 27], [27]);
    ok("the World Religions cards never reach the maps page: a child with only them has no page, and beside Stage 22 the page is the same with or without them", gen(k).student.indexOf("Maps and My") < 0 && J(gen(k)) === J(gen(k, null, null, NB0)) && page(gen(kk).student) === page(gen(kid([22], []), null).student) && page(gen(kk).student).indexOf("religion") < 0); }
  { const list = n => new Function("return " + new RegExp("var " + n + " = (\\[[^\\]]*\\]);").exec(nbSrc)[1])(), w = world(), u = fresh(w), g = n => deck(u, GEO).cards.find(c => c.name === n);
    const str = n => new Function("return " + new RegExp("var " + n + " = (\"[^\"]*\");").exec(nbSrc)[1])();
    ok("every word and question the page looks for is a card of the stage that teaches it (the same name, to the letter)", list("G78_CITYW").every(n => g(n) && g(n).stage === 24) && list("G78_TRADEW").every(n => g(n) && g(n).stage === 25) && list("G78_CULTW").every(n => g(n) && g(n).stage === 26) && g(str("G78_DENS_Q")).stage === 22 && g(str("G78_SURPLUS_Q")).stage === 25 && g(str("G78_DEFICIT_Q")).stage === 25 && g("population pyramid").stage === 22 && g("push factor").stage === 23 && g("pull factor").stage === 23); }
}

console.log("── 8. the facts hold together ──");
{ const w = world(), u = fresh(w), back = n => (deck(u, GEO).cards.find(c => c.name === n) || {}).def || "";
  ok("the density card says to divide people by land, as the page's table does", /Divide the number of people by the area/.test(back("How do you find the population density of a place?")));
  ok("a megacity is more than 10 million people; the world holds a little more than 8 billion; Asia has more than half", /more than 10 million/.test(back("megacity")) && /8 billion/.test(back("About how many people live on the Earth?")) && /^Asia/.test(back("Which continent has the most people?")));
  ok("push and pull are the right way round on the cards (a war pushes, better pay pulls), as on the page", back("Is a war at home a push factor or a pull factor?") === "A push factor" && back("Is better pay in another country a push factor or a pull factor?") === "A pull factor" && /leave/.test(back("push factor")) && /draws/.test(back("pull factor")));
  ok("surplus and deficit are the right way round on the cards (sells more = surplus), as on the page", back("A country sells more to other countries than it buys: is that a trade surplus or a trade deficit?") === "A trade surplus" && back("A country buys more from other countries than it sells: is that a trade surplus or a trade deficit?") === "A trade deficit");
  ok("the two canals: Panama between the Atlantic and the Pacific, Suez between the Mediterranean and the Red Sea", /Panama/.test(back("Which canal lets ships pass between the Atlantic and the Pacific without sailing around South America?")) && /Suez/.test(back("Which canal joins the Mediterranean Sea and the Red Sea?")));
  ok("the six languages of the United Nations, and Portuguese for Brazil", ["Arabic", "Chinese", "English", "French", "Russian", "Spanish"].every(l => back("What are the six official languages of the United Nations?").indexOf(l) >= 0) && back("What language do most people in Brazil speak?") === "Portuguese");
  ok("plain, kid-safe wording: no new card back is longer than 130 letters", deck(u, GEO).cards.filter(c => c.stage >= 22).every(c => String(c.def).length <= 130), deck(u, GEO).cards.filter(c => c.stage >= 22 && String(c.def).length > 130).map(c => c.name)); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
