// 🔎 USDEEP — the United States Path's five closer looks for 7th and 8th grade, Stages 11–15 (her words 2026-12-28, "let's get
// that rolling", on doing 7th–8th grade the way 3rd–4th and 5th–6th were done; piece 13 of that check's build list: "American
// history, deeper · more cards on the United States Path · Reconstruction, industry and immigration, the Progressive years, the
// Depression, civil rights"). Runs the real us.js, the real STARTER_UNITS block of index.html (UNIT_STAGES + STARTERUP) and the
// real notebooks.js. Made-up kids only.
//   1. wiring: one USDEEP piece, last inside the notebook block in index.html; one NB_USDEEP piece, last inside USNB in
//      notebooks.js; the fixture takes both out.
//   2. the cards (us.js): five stages after the ten, 160 cards, nothing the path had moved; three kinds of card with the right
//      kind of back; no name twice, none another unit's; every card has a drawing or a map, and no new photo.
//   3. the record: 15 stages, the why deck is a side deck, one new card at a time; a stage's "ready" counts the events and the
//      people, never the why cards; ➡ from Stage 10 goes to Stage 11.
//   4. a family that has the unit: ＋ Add the new stages adds 160 cards, five stages and the why deck, and touches no child.
//   6. the hardest cards are a parent's choice: Stage 16 is a side stage, never ➡'s, Mom's own button that asks first.
//   5. the notebook: one "A Closer Look" page per stage in every notebook, from the child's own cards, never a back or a
//      reason printed; Stages 1–10 and a child not on the path print what they printed.
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = f => fs.readFileSync(path.join(__dirname, f), "utf8");
const src = rd("index.html"), nbSrc = rd("notebooks.js"), usSrc = rd("us.js"), p1Src = rd("us_pics_1.js"), p2Src = rd("us_pics_2.js"), geoSrc = rd("geo.js");
const FX = require("./test_fixtures/us_deep_out.js");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const once = (s, t) => s.split(t).length === 2;
const H = "U.S. History", FA = "Famous Americans", WHY = "Why It Mattered in America", UNIT = "us_path", NEW = "kidc", TEN = "kide", DEEP = [11, 12, 13, 14, 15];

console.log("── 1. wiring ──");
const A = "// USDEEP_START", B = "// USDEEP_END\n", NA = "  // NB_USDEEP_START", NBE = "  // NB_USDEEP_END\n";
const blk = src.slice(src.indexOf(A), src.indexOf(B)), nblk = nbSrc.slice(nbSrc.indexOf(NA), nbSrc.indexOf(NBE));
ok("index.html: one USDEEP piece, the last thing inside the notebook block (USNB), with her words and the date", once(src, A) && once(src, B) && src.indexOf(A) > src.indexOf("// USNB_START") && src.indexOf(B) + B.length === src.indexOf("// USNB_END") && /2026-12-28/.test(blk) && /2026-12-18/.test(blk));
ok("notebooks.js: one NB_USDEEP piece, the last thing inside USNB", once(nbSrc, NA) && once(nbSrc, NBE) && nbSrc.indexOf(NA) > nbSrc.indexOf("  // USNB_START") && nbSrc.indexOf(NBE) + NBE.length === nbSrc.indexOf("  // USNB_END\n") && /2026-12-28/.test(nblk));
ok("neither piece saves anything (no database call) or names a child", !/db\.ref|\.set\(|\.update\(|\.remove\(|firebase/i.test(blk + nblk) && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|taylor)\b/i.test(blk + nblk));
const OLD = FX.out(src), OLDNB = FX.nb(nbSrc);
ok("us_deep_out.out takes the piece and the five United States Path lines out of index.html; a tree without it comes back as it is", FX.controlChain === "2026-12-28u" && !/USDEEP|US_WHY_DECK/.test(OLD) && FX.out(OLD) === OLD && OLD.length < src.length &&
  /const US_PATH_SHIP=\{ver:5,stages:\[1,2,3,4,5,6,7,8,9,10\]\};/.test(OLD) && /9:32,10:124\};/.test(OLD));
ok("us_deep_out.nb takes NB_USDEEP out of notebooks.js and nothing else", !/USDEEP|usDeep/.test(OLDNB) && FX.nb(OLDNB) === OLDNB && OLDNB.length === nbSrc.length - nblk.length - NBE.length && /USNB_END/.test(OLDNB));
ok("the World History fixture takes this piece out first (it puts the same United States Path lines back)", /require\("\.\/us_deep_out\.js"\)\.out\(s\)/.test(rd("test_fixtures/wh_deep_out.js")));

function loadAll() { const win = {}, ctx = { window: win, module: undefined, console }; vm.createContext(ctx);
  vm.runInContext(geoSrc, ctx); vm.runInContext(p1Src, ctx); vm.runInContext(p2Src, ctx); vm.runInContext(usSrc, ctx); win.HoweUS.geo = win.HoweGeo; return win; }
const WIN = loadAll(), L = WIN.HoweUS;

console.log("── 2. the cards ──");
const cards = L.cards, deep = cards.filter(c => c.stage > 10), before = cards.filter(c => c.stage <= 10);
const LABELS = { 11: "A closer look: Reconstruction, 1865–1900", 12: "A closer look: industry, cities & immigration", 13: "A closer look: the Progressive years", 14: "A closer look: boom, Depression & New Deal", 15: "A closer look: the civil rights years" };
ok("five stages after the ten, in time order, each named, then the parent's-choice stage", L.stages.length === 16 && L.stages[15].n === 16 && DEEP.every(n => (L.stages.find(s => s.n === n) || {}).label === LABELS[n]), L.stages.slice(10).map(s => s.label));
ok("nothing the path had moved: its 385 cards are the first 385, in the same order", before.length === 385 && cards.slice(0, 385).every((c, i) => c.stage <= 10 && c.order === i + 1) && deep.every(c => c.order > 385));
const N = n => [H, FA, WHY].map(d => deep.filter(c => c.stage === n && c.deck === d).length).join("·");
ok("160 new cards: events · people · why cards = 12·4·5, 20·8·6, 16·8·6, 22·8·6, 17·8·6, and 7·1·0 on the parent's-choice stage", deep.length === 160 && DEEP.concat(16).map(N).join(", ") === "12·4·5, 20·8·6, 16·8·6, 22·8·6, 17·8·6, 7·1·0" && deep.every(c => [H, FA, WHY].includes(c.deck)), DEEP.map(N));
ok("an event's back is “year — what it was” (the notebook's timeline prints the year)", deep.filter(c => c.deck === H).every(c => /^[^—]*\d[^—]* — \S/.test(c.def)), deep.filter(c => c.deck === H && !/^[^—]*\d[^—]* — \S/.test(c.def)).map(c => c.name));
ok("a person's back says what they did, with no “—” for the timeline to misread", deep.filter(c => c.deck === FA).every(c => c.def.length > 20 && !/—/.test(c.def)));
const why = deep.filter(c => c.deck === WHY);
ok("a why card's front is a name, “Why … mattered”, never a question; its back is one or two plain sentences", why.every(c => /^Why .+ mattered$/.test(c.name) && !/\?/.test(c.name) && c.def.length > 40 && c.def.length < 240 && /\.$/.test(c.def) && !/\?/.test(c.def)), why.filter(c => c.def.length >= 240).map(c => c.name));
ok("a why card's group is “Why: <the stage>”, so the drill lists them by stage", why.every(c => c.family === "Why: " + LABELS[c.stage].replace("A closer look: ", "")));
ok("the why deck is in us.js as a side deck, flip, one new card at a time, and is the last deck", (d => d && d.key === WHY && d.side === true && d.mode === "flip" && d.introCap === 1)(L.decks[L.decks.length - 1]) && L.decks.filter(d => d.side).length === 1);
const names = cards.map(c => c.name), lower = names.map(n => n.toLowerCase());
ok("no name is used twice in the unit, whatever the capitals", new Set(lower).size === names.length, lower.filter((n, i) => lower.indexOf(n) !== i));
ok("every new name is a legal database key (no . # $ [ ] /)", deep.every(c => !/[.#$\[\]\/]/.test(c.name)));
ok("what Stages 8 and 9 already teach is not taught again under the same name (Reconstruction, the New Deal, the Great Depression … stay where they are)",
  ["Reconstruction", "New Deal", "Great Depression", "Industrial Revolution", "Civil Rights Movement", "Brown v Board of Education", "Great Migration", "Ellis Island"].every(n => cards.filter(c => c.name === n).length === 1 && cards.find(c => c.name === n).stage < 10));
ok("every new card has a drawing or a map, whole, and none is a photo (the photo files are not rebuilt)", deep.every(c => /^(icon|pin):/.test(c.pic) && /^data:image\/svg\+xml;utf8,/.test(L.svg(c.deck, c.name) || "") && /<\/svg>$/.test(L.text(c.pic))), deep.filter(c => !L.svg(c.deck, c.name)).map(c => c.name));
ok("17 of them are maps (15 places, 2 routes); the rest are drawings credited to the app", deep.filter(c => /^pin:/.test(c.pic)).length === 17 && deep.filter(c => /^icon:/.test(c.pic)).every(c => L.credit(c.deck, c.name) === L.credits.drawing.line));
ok("a person's card never shows a face: it is a drawing of what they did", deep.filter(c => c.deck === FA).every(c => /^icon:/.test(c.pic)));
ok("readyAt counts events and people only, about nine in ten of them", DEEP.every(n => { const s = L.stages.find(x => x.n === n), t = deep.filter(c => c.stage === n && c.deck !== WHY).length; return s.readyAt < t && s.readyAt >= Math.floor(t * 0.85); }), DEEP.map(n => L.stages.find(x => x.n === n).readyAt));
ok("us.js is still under 250 KB", usSrc.length < 250 * 1024, usSrc.length);

// ── the app's block ──
const a0 = src.indexOf("// STARTER_UNITS_START"), b0 = src.indexOf("// STARTER_UNITS_END"), block = src.slice(a0, b0);
const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
const GATE = ["mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "mastGetDef"].map(fnSrc).join("\n");
const VOCAB = src.slice(src.indexOf("const MAST_VOCAB_DEFS={"), src.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const VOCAB_GEO = (() => { const s = src.indexOf('if(typeof geoVocabDefs==="function")'); return src.slice(s, src.indexOf("\n", s)); })();
const MATH = src.slice(src.indexOf("const MAST_MATH_ANS={"), src.indexOf("};", src.indexOf("const MAST_MATH_ANS={")) + 2);
function world(o) {
  o = o || {};
  const G = { writes: [], content: { innerHTML: "" }, mom: o.mom !== false, dry: !!o.dry, masteryData: {}, currData: { subjects: {}, done: {} }, unitStudies: {}, window: o.window || WIN, lazy: [], tab: "units" };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },
    transaction(fn) { const v = fn(null); G.writes.push(["transaction", p, JSON.parse(JSON.stringify(v))]); return Promise.resolve({ committed: true }); } }; } };
  const w = new Function("G", "db", "BANKS", `
    const masteryData=G.masteryData, currData=G.currData; let unitStudies=G.unitStudies; const window=G.window; const tab=G.tab;
    function momHere(){ return G.mom; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function _mastRe(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function haLazyReady(name){ return !!window["_haLazy_"+name]; }
    function haLazyLoad(name){ G.lazy.push(name); return Promise.reject(new Error("no loader")); }
    let masteryKid="${NEW}"; const MAST_BANK_MAP=BANKS; ${VOCAB}
    ${MATH}
    ${GATE}
    ${block}
    ${VOCAB_GEO}
    return { STARTER_UNITS, STARTER_HOWTO, US_PATH_SHIP, US_PATH_STAGES, US_PATH_STAGE_CARDS, US_WHY_DECK, US_DEEP_STAGES, US_HARD_STAGE, usDeepStage, usUnitRecord, usHydrate, usNbCtx,
      _unitStageRowsHtml, _starterUnitsHtml, unitStageStatus, unitStageMoveUp, unitStageFormOpen, unitStageFormSet, unitStageEnroll, mastFullBank, mastGetDef, ustSide,
      MAST_VOCAB_DEFS, suPending, suPlan };`)(G, db, { [NEW]: {}, [TEN]: {} });
  [NEW, TEN].forEach(k => { G.masteryData[k] = []; G.masteryData[k + "_custom_items"] = []; G.masteryData[k + "_settings"] = {}; });
  if (!o.noUnit) { const u = o.copy || w.STARTER_UNITS.us_path(); u.addedTs = 1; G.unitStudies[UNIT] = u; w.u = u; }
  w.G = G; return w;
}
const deck = (u, k) => u.decks.find(d => d.key === k);

console.log("── 3. the record ──");
const w0 = world(), U = w0.u;
ok("the code ships version 6, Stages 1–16", w0.US_PATH_SHIP.ver === 6 && w0.US_PATH_SHIP.stages.join() === "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16" && U.starterVer === 6 && U.stages.length === 16);
ok("the shell (before us.js loads) has the same five stages, names, ready numbers and counts as us.js", DEEP.every(n => { const s = w0.US_PATH_STAGES.find(x => x.n === n), t = L.stages.find(x => x.n === n);
  return s && s.label === t.label && s.readyAt === t.readyAt && w0.US_PATH_STAGE_CARDS[n] === deep.filter(c => c.stage === n).length; }) && world({ window: {}, noUnit: true }).STARTER_UNITS.us_path().cardCount === 545);
ok("the record has the why deck as a side deck (it follows the stage and never holds it back); no other deck is one", (d => d && d.side === true && d.introCap === 1 && d.mode === "flip" && d.cards.length === 29)(deck(U, WHY)) && U.decks.filter(d => d.side).length === 1 && w0.ustSide(U, WHY) && !w0.ustSide(U, H) && w0.US_WHY_DECK === WHY);
ok("usDeepStage: 11–16 only", DEEP.every(n => w0.usDeepStage(n)) && !w0.usDeepStage(10) && w0.usDeepStage(16) && !w0.usDeepStage(17) && w0.US_DEEP_STAGES.join() === "11,12,13,14,15,16");
ok("the description tells a grown-up the closer looks are for 7th and 8th grade", /for 7th and 8th grade, five closer looks/.test(U.desc) && /why it mattered/.test(U.desc));
{ const t = w0.STARTER_HOWTO[WHY];
  ok("a How-to note for the why deck, inside the 240-character box, that gives no reason away", t && t.main.length > 60 && t.main.length <= 240 && t.kid.length < 60 && why.every(c => t.main.indexOf(c.def.slice(0, 30)) < 0), t && t.main.length); }
ok("no new name is a built-in back's key (a built-in back would show in place of the card's own)", deep.every(c => w0.MAST_VOCAB_DEFS[c.name.toLowerCase()] == null), deep.filter(c => w0.MAST_VOCAB_DEFS[c.name.toLowerCase()] != null).map(c => c.name));
{ const others = {}; Object.keys(w0.STARTER_UNITS).filter(id => id !== UNIT).forEach(id => { try { const r = w0.STARTER_UNITS[id](); (r.decks || []).forEach(d => (Array.isArray(d.cards) ? d.cards : Object.values(d.cards || {})).forEach(c => { if (c && c.name) others[String(c.name).toLowerCase()] = id; })); } catch (e) {} });
  ok("no new name is another ready-made unit's card (two cards with one name would share a back)", Object.keys(others).length > 1000 && deep.every(c => !others[c.name.toLowerCase()]), deep.filter(c => others[c.name.toLowerCase()]).map(c => c.name + " in " + others[c.name.toLowerCase()])); }
{ const u = JSON.parse(JSON.stringify(U)); w0.usHydrate(u, L);
  ok("every one of the 160 gets its picture in memory; the record itself still holds none", deep.every(c => (u.visuals[c.deck + "_" + c.name] || {}).svg) && !/data:|<svg|imageUrl/.test(JSON.stringify(U))); }

console.log("── where a child starts and goes on ──");
{ const w = world(); w.unitStageFormOpen(UNIT, NEW); const form = w._unitStageRowsHtml(w.u, [NEW]);
  ok("“+ Kid” offers Stage 11, so a 7th grader can start at the first closer look", /<option value="11"[^>]*>11\. A closer look: Reconstruction, 1865–1900<\/option>/.test(form), (form.match(/<option value="11"[^>]*>[^<]*/) || [])[0]);
  w.unitStageFormSet("stage", "11"); w.unitStageEnroll();
  const it = w.G.masteryData[NEW], st = w.G.masteryData[NEW + "_settings"], by = d => it.filter(i => i.subject === d && i.status === "introduction").map(i => i.prompt);
  ok("Stage 11 starts two people, three events and one why card, the first of each", JSON.stringify(by(FA)) === JSON.stringify(deck(U, FA).cards.filter(c => c.stage === 11).slice(0, 2).map(c => c.name)) &&
    JSON.stringify(by(H)) === JSON.stringify(deck(U, H).cards.filter(c => c.stage === 11).slice(0, 3).map(c => c.name)) && JSON.stringify(by(WHY)) === JSON.stringify([deck(U, WHY).cards[0].name]), [by(FA), by(H), by(WHY)]);
  ok("the why deck is flip, one at a time, and each card's reason is saved as its back", st.cat_modes[WHY] === "flip" && st.cat_intro_max[WHY] === 1 && deck(U, WHY).cards.filter(c => c.stage === 11).every(c => st.definitions[c.name] === c.def));
  const s = w.unitStageStatus(w.u, NEW);
  ok("the child's row: Stage 11, ready at 14 of its 16 events and people (the 5 why cards are not counted), then Stage 12", s.stage === 11 && s.total === 16 && s.need === 14 && s.next && s.next.n === 12, { stage: s.stage, total: s.total, need: s.need });
  ok("every write is targeted (no whole-node set of mastery or the unit)", w.G.writes.length > 0 && w.G.writes.every(x => x[0] !== "set" || !/^mastery\/[^/]+$|^unitStudies\/us_path$/.test(x[1]))); }
{ const w = world(); w.unitStageFormOpen(UNIT, TEN); w.unitStageFormSet("stage", "10"); w.unitStageEnroll();
  const it = w.G.masteryData[TEN]; it.forEach(i => { i.status = "active"; i.tier = "weekly"; });
  (w.G.masteryData[TEN + "_custom_items"] || []).forEach((c, i) => { if (!it.some(x => x.subject === c.cat && x.prompt === c.name)) it.push({ id: "n" + i, subject: c.cat, prompt: c.name, status: "active", tier: "weekly" }); });
  const s = w.unitStageStatus(w.u, TEN);
  ok("a child who has finished the citizen's test: ➡ Start Stage 11", s.ready && s.next.n === 11 && /➡ Start Stage 11: A closer look: Reconstruction/.test(w._unitStageRowsHtml(w.u, [TEN])));
  w.unitStageMoveUp(UNIT, TEN);
  ok("➡ gives Stage 11's first cards and nothing of a later stage", w.unitStageStatus(w.u, TEN).stage === 11 && w.G.masteryData[TEN].filter(i => i.status === "introduction").every(i => (L.card(i.subject, i.prompt) || {}).stage === 11) && w.G.masteryData[TEN].filter(i => i.status === "introduction").length === 6); }
{ const w = world({ dry: true }); w.unitStageFormOpen(UNIT, NEW); w.unitStageFormSet("stage", "11"); w.unitStageEnroll(); ok("dry run: the Stage 11 start writes nothing", w.G.writes.length === 0); }
{ const w = world({ mom: false }); w.unitStageFormOpen(UNIT, NEW); w.unitStageEnroll(); ok("not Mom: no form, nothing written", w.G.writes.length === 0); }

console.log("── 4. a family that already has the unit ──");
{ const w = world({ copy: world().usUnitRecord(null, { ver: 5, stages: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }) });
  w.u.enrolled = { [NEW]: true, [TEN]: true }; w.u.kidStage = { [NEW]: { stage: 4, knows: "", ts: 1 }, [TEN]: { stage: 10, knows: "", ts: 1 } };
  ok("a version 5 copy is what the family has today: 10 stages, 385 cards, no why deck", w.u.stages.length === 10 && w.u.decks.reduce((t, d) => t + d.cards.length, 0) === 385 && !deck(w.u, WHY));
  const pend = w.suPending(w.u);
  ok("it sees “＋ Add the new stages”: 160 new cards, 6 new stages, no setting changed", pend && pend.cards === 160 && pend.stages === 6 && pend.settings === 0, pend);
  const P = w.suPlan(UNIT, 1), paths = P.writes.map(x => x.path);
  ok("the plan: the why deck whole, as a side deck; 94 events and 37 people added after the cards those decks have; Stages 11–15; the version", P.ok !== false &&
    P.writes.some(x => /^unitStudies\/us_path\/decks\/11$/.test(x.path) && x.value.key === WHY && x.value.side === true && x.value.cards.length === 29) &&
    paths.filter(p => /^unitStudies\/us_path\/decks\/\d+\/cards\/\d+$/.test(p)).length === 131 &&
    DEEP.every(n => P.writes.some(x => /^unitStudies\/us_path\/stages\/\d+$/.test(x.path) && x.value.n === n && x.value.label === LABELS[n])) &&
    P.writes.some(x => x.path === "unitStudies/us_path/starterVer" && x.value === 6), paths.filter(p => !/\/cards\//.test(p)));
  ok("a card the family has keeps its place: every added card goes after the last one in its deck", P.writes.filter(x => /\/decks\/\d+\/cards\/\d+$/.test(x.path)).every(x => { const di = +x.path.split("/")[3], ci = +x.path.split("/")[5]; return ci >= w.u.decks[di].cards.length && x.value.order > w.u.decks[di].cards.length; }));
  ok("no child is touched: no stage moved, no card given, no picture written (a child on Stage 10 gets Stage 11 with ➡)", paths.every(p => !/kidStage|enrolled|visuals|^mastery\//.test(p)), paths.filter(p => /kidStage|enrolled|visuals|^mastery\//.test(p))); }
{ const w = world(); ok("a family on the newest version sees no row", w.suPending(w.u) === null); }

console.log("── 5. the notebook ──");
const load = s => { const w = {}; (new Function("window", "document", s))(w, {}); return w.HoweNotebooks; };
const NB = load(nbSrc), NB0 = load(OLDNB);
function usRec(stage, grade, mode) {   // the record usNbCtx makes (checked against the real builder below)
  const cs = L.cards.filter(c => c.stage === stage).map(c => ({ deck: c.deck, name: c.name, family: c.family, order: c.order, def: c.def || "", status: "", img: "" }));
  const by = {}; cs.forEach(c => (by[c.deck] = by[c.deck] || []).push(c));
  Object.keys(by).forEach(d => by[d].forEach((c, i) => { c.status = mode === "none" ? "" : mode === "first" ? (d !== WHY && i < 1 ? "learning" : "") : (i < 2 ? "learning" : i < 9 ? "review" : ""); }));
  return { stage, label: (L.stages.find(s => s.n === stage) || {}).label || "", grade, cards: cs };
}
const dates = { monday: "November 16", tuesday: "November 17", wednesday: "November 18", thursday: "November 19", friday: "November 20" };
const tasks = kid => Object.keys(dates).map((d, i) => ({ id: kid + i, who: kid, day: d, title: "📖 Reading " + i, time: "10:00 AM", mom: "none" }));
const USINS = us => Object.assign({ unitId: "us_path", title: "United States Path", emoji: "🇺🇸", learning: [], learned: [], next: [], extras: [], activities: [] }, us ? { us } : {});
const mk = (kid, units, extra) => Object.assign({ weekData: { dates, tasks: tasks(kid) }, weekNum: 12, extraPages: {}, prevSummary: {}, pace: [], units, nbKidName: "Student" }, extra || {});
const pageOf = (html, n) => { const lab = "United States Path — Stage " + n + " "; const i = html.indexOf(lab); if (i < 0) return null; const j = html.indexOf('<div class="page-label">', i + 10); return html.slice(i, j < 0 ? html.length : j); };
const countPages = html => (html.match(/<div class="page-label">United States Path — Stage /g) || []).length;
const LIB78 = { kidName: "Mia", grade: "7th grade", notebookType: "lib78" }, LIB56 = { kidName: "Mia", grade: "6th grade", notebookType: "lib56" };
const GENS = [["lincoln", {}, "6th Grade"], ["ellis", {}, "4th Grade"], ["zed", LIB78, "7th grade"], ["zed", LIB56, "6th grade"], ["kidz", {}, ""]];
const TITLE = { 11: "A Closer Look: Reconstruction", 12: "A Closer Look: Industry and Immigration", 13: "A Closer Look: The Progressive Years", 14: "A Closer Look: Boom, Depression and New Deal", 15: "A Closer Look: The Civil Rights Years" };
GENS.forEach(([kid, ex, grade]) => {
  const got = DEEP.map(n => { const g = NB.generate(kid, mk(kid, [USINS(usRec(n, grade))], ex)); return countPages(g.student) === 1 && (pageOf(g.student, n) || "").indexOf(TITLE[n]) > 0; });
  ok(kid + (ex.notebookType ? " (" + ex.notebookType + ")" : "") + ": one “A Closer Look” page for each of Stages 11–15", got.every(Boolean), got);
});
{ const before = GENS.map(([kid, ex, grade]) => countPages(NB0.generate(kid, mk(kid, [USINS(usRec(11, grade))], ex)).student));
  ok("before this piece a child on Stage 11 had no stage page at all", before.every(n => n === 0), before); }
const P78 = n => pageOf(NB.generate("zed", mk("zed", [USINS(usRec(n, "7th grade"))], LIB78)).student, n);
DEEP.forEach(n => {
  const pg = P78(n), rec = usRec(n, "7th grade"), stageCards = L.cards.filter(c => c.stage === n);
  const mine = d => rec.cards.filter(c => c.deck === d && c.status), bank = (pg.match(/Word bank<\/span>(.*?)<\/div>/) || ["", ""])[1];
  const ev = mine(H).slice(0, 6);
  ok("Stage " + n + ": the timeline is six of the child's own events, the learning ones among them, in the word bank", ev.every(c => bank.indexOf(">" + c.name.replace(/&/g, "&amp;") + "<") >= 0) && (bank.match(/<span style="border/g) || []).length === 6, bank.slice(0, 200));
  const firstYears = (pg.match(/font-family:'DM Mono',monospace;font-size:10\.5px;font-weight:700[^>]*>([^<]+)</g) || []).map(x => +(x.replace(/^.*>/, "").match(/\d{4}/) || [0])[0]);
  ok("Stage " + n + ": the years on the line run in time order", firstYears.length === 6 && firstYears.every((y, i) => !i || firstYears[i - 1] <= y), firstYears);
  ok("Stage " + n + ": Who was it? names three of the child's people", mine(FA).slice(0, 3).every(c => pg.indexOf(">" + c.name + "</div>") > 0) && /Who was it\?/.test(pg));
  ok("Stage " + n + ": Why did it matter? prints the fronts of the child's two learning why cards", /Why did it matter\?/.test(pg) && mine(WHY).slice(0, 2).every(c => pg.indexOf(c.name.replace(/&/g, "&amp;")) > 0) && !/Cause and effect/.test(pg));
  ok("Stage " + n + ": Take a side asks one open question", /Take a side/.test(pg) && /<b>[^<]+\?<\/b> Write what you think, and one fact that backs you up\./.test(pg));
  const backs = stageCards.map(c => c.deck === H ? c.def.replace(/^[^—]*— /, "") : c.def);
  ok("Stage " + n + ": the page never prints a back: no event's story, no person's deed, no reason", backs.every(b => pg.indexOf(b) < 0 && pg.indexOf(b.replace(/&/g, "&amp;")) < 0 && pg.indexOf(b.slice(0, 40).replace(/&/g, "&amp;").replace(/"/g, "&quot;")) < 0), backs.filter(b => pg.indexOf(b.slice(0, 40)) >= 0).slice(0, 3));
  ok("Stage " + n + ": nothing the child has not met in the drill is on the page", rec.cards.filter(c => !c.status).every(c => pg.indexOf(">" + c.name.replace(/&/g, "&amp;") + "<") < 0), rec.cards.filter(c => !c.status && pg.indexOf(">" + c.name + "<") >= 0).map(c => c.name));
});
{ const pg = pageOf(NB.generate("zed", mk("zed", [USINS(usRec(12, "7th grade", "first"))], LIB78)).student, 12), rec = usRec(12, "7th grade", "first");
  const bankN = (((pg.match(/Word bank<\/span>(.*?)<\/div>/) || ["", ""])[1]).match(/<span style="border/g) || []).length;
  ok("the first week (one event, one person, no why card yet): the timeline fills to three from the cards the drill gives next, two people, and a Cause and effect box in place of the why box", bankN === 3 &&
    rec.cards.filter(c => c.deck === H).slice(0, 3).every(c => pg.indexOf(">" + c.name + "<") > 0) && (pg.match(/font-family:'Fraunces',serif;font-size:13\.5px/g) || []).length === 2 && /Cause and effect/.test(pg) && /What led to it\?/.test(pg) && /What changed because of it\?/.test(pg) && !/Why did it matter\?/.test(pg)); }
{ const g = NB.generate("lucy", mk("lucy", [USINS(usRec(11, "1st Grade"))], {})), pg = pageOf(g.student, 11) || "";
  ok("a child to 1st grade gets the draw-it version: the events to pick from and a box, no writing boxes", /This week(&#39;|')s story/.test(pg) && !/Who was it\?|Take a side|Why did it matter\?/.test(pg)); }
{ const g = NB.generate("ellis", mk("ellis", [USINS(usRec(13, "2nd Grade"))], {})), pg = pageOf(g.student, 13) || "";
  ok("2nd grade: the timeline, the people and the why box, but no Take a side", /Who was it\?/.test(pg) && !/Take a side/.test(pg)); }
{ const same = [];
  GENS.forEach(([kid, ex, grade]) => { [[], [USINS(null)]].concat([1, 3, 6, 8, 9, 10].map(n => [USINS(usRec(n, grade))])).forEach(units => {
    const a = NB.generate(kid, mk(kid, units, ex)), b = NB0.generate(kid, mk(kid, units, ex)); same.push(a.student === b.student && a.parent === b.parent && a.student.length > 1000); }); });
  ok("a child not on the path, and a child on Stages 1–10, print byte for byte what they printed (" + same.length + " notebooks)", same.length === 40 && same.every(Boolean), same); }
{ const mem = n => NB.generate("lincoln", mk("lincoln", [USINS(usRec(n, "6th Grade"))], {})).student;
  ok("the Memory Work page's recite line for a closer-look stage", DEEP.every(n => /This week(&#39;|')s events and their years, and why one of them mattered/.test(mem(n)))); }
{ // the real builder hands the page the same kind of record
  const w = world(); w.unitStageFormOpen(UNIT, NEW); w.unitStageFormSet("stage", "12"); w.unitStageEnroll();
  const x = w.usNbCtx(NEW, w.u), n0 = w.G.writes.length, y = w.usNbCtx(NEW, w.u);
  ok("index.html's usNbCtx for a child on Stage 12: the stage's 34 cards from three decks, the learning ones marked, read only", x && x.stage === 12 && x.label === LABELS[12] && x.cards.length === 34 && [H, FA, WHY].every(d => x.cards.some(c => c.deck === d && c.status === "learning")) &&
    x.cards.every(c => c.def) && x.map === null && w.G.writes.length === n0 && y.cards.length === 34, x && [x.stage, x.cards.length, x.map]);
  const pg = pageOf(NB.generate("zed", mk("zed", [USINS(x)], LIB78)).student, 12);
  ok("…and the 7th–8th notebook prints the page from it", !!pg && pg.indexOf(TITLE[12]) > 0 && /Word bank/.test(pg)); }


console.log("── 6. the hardest cards are a parent's choice (her words 2026-12-28: “Parent's choice for all”) ──");
const HARD = ["Assassination of Lincoln", "Ku Klux Klan", "Enforcement Acts", "Wounded Knee", "Japanese American incarceration", "Murder of Emmett Till", "Assassination of Martin Luther King Jr", "Ida B Wells"];
const hardRe = /klan|lynch|emmett|assassinat|incarcerat|wounded knee|murder/i;
ok("the eight hard cards are Stage 16's cards, and Stage 16 has no other", JSON.stringify(cards.filter(c => c.stage === 16).map(c => c.name).sort()) === JSON.stringify(HARD.slice().sort()), cards.filter(c => c.stage === 16).map(c => c.name));
ok("no card of Stages 11–15 names one of them, front or back", deep.filter(c => c.stage !== 16).every(c => !hardRe.test(c.name + " " + c.def)), deep.filter(c => c.stage !== 16 && hardRe.test(c.name + " " + c.def)).map(c => c.name));
{ const sd = U.stages.find(x => x.n === 16), ld = L.stages.find(x => x.n === 16);
  ok("Stage 16 is a side stage on the record and in us.js, offered from Stage 11, and the only one; its name says it is a parent's choice", sd && sd.sideOnly === true && sd.openFrom === 11 && ld.sideOnly === true && ld.openFrom === 11 && U.stages.filter(x => x.sideOnly || x.openFrom != null).length === 1 && /a parent’s choice\)$/.test(sd.label) && w0.US_HARD_STAGE === 16, sd);
  ok("the shell (before us.js) says the same", (x => x && x.sideOnly === true && x.openFrom === 11)(w0.US_PATH_STAGES.find(x => x.n === 16)) && w0.US_PATH_STAGE_CARDS[16] === 8); }
const learnAll = (w, kid) => { const it = w.G.masteryData[kid]; it.forEach(i => { i.status = "active"; i.tier = "weekly"; });
  (w.G.masteryData[kid + "_custom_items"] || []).forEach((c, i) => { if (!it.some(x => x.subject === c.cat && x.prompt === c.name)) it.push({ id: "h" + i + "_" + it.length, subject: c.cat, prompt: c.name, status: "active", tier: "weekly" }); }); };
const holds16 = (w, kid) => (w.G.masteryData[kid] || []).concat((w.G.masteryData[kid + "_custom_items"] || []).map(c => ({ subject: c.cat, prompt: c.name }))).filter(i => (L.card(i.subject, i.prompt) || {}).stage === 16).length;
{ const w = world(); w.unitStageFormOpen(UNIT, TEN); w.unitStageFormSet("stage", "10"); w.unitStageEnroll();
  const s = w.unitStageStatus(w.u, TEN), row = w._unitStageRowsHtml(w.u, [TEN]);
  ok("a child on Stage 10 is not offered Stage 16 (it opens from Stage 11)", !s.side && !/Stage 16/.test(row)); }
{ let walk = [], none = true; const w = world(); w.unitStageFormOpen(UNIT, NEW); w.unitStageFormSet("stage", "11"); w.unitStageEnroll();
  for (let n = 11; n <= 15; n++) { learnAll(w, NEW); const s = w.unitStageStatus(w.u, NEW); walk.push(s.next ? s.next.n : null); if (holds16(w, NEW)) none = false; if (s.next) w.unitStageMoveUp(UNIT, NEW); }
  ok("➡ walks 11 → 12 → 13 → 14 → 15 and stops: it never goes to Stage 16", JSON.stringify(walk) === "[12,13,14,15,null]" && w.unitStageStatus(w.u, NEW).stage === 15, walk);
  ok("…and a child who finishes every closer look holds none of the eight cards", none && holds16(w, NEW) === 0);
  ok("the child's row offers it as its own button, “or ➡ Stage 16: Hard chapters of American history (a parent’s choice)”", /or ➡ Stage 16: Hard chapters of American history \(a parent’s choice\)<\/button>/.test(w._unitStageRowsHtml(w.u, [NEW]))); }
{ const w = world(); w.unitStageFormOpen(UNIT, NEW); w.unitStageFormSet("stage", "14"); w.unitStageEnroll();
  U.decks.forEach(d => d.cards.filter(c => c.stage === 15).forEach((c, i) => w.G.masteryData[NEW].push({ id: "d" + d.key + i, subject: d.key, prompt: c.name, status: "active", tier: "weekly" })));
  const s = w.unitStageStatus(w.u, NEW);
  ok("a child on Stage 14 who has already done all of Stage 15: the stage passed over never lands ➡ on Stage 16", !s.next || !s.next.sideOnly, s.next); }
{ const asked = []; global.confirm = q => { asked.push(q); return true; };
  const w = world(); w.unitStageFormOpen(UNIT, NEW); w.unitStageFormSet("stage", "12"); w.unitStageEnroll(); const n0 = w.G.writes.length;
  w.G.mom = false; w.unitStageMoveUp(UNIT, NEW, undefined, 16);
  ok("not Mom: the Stage 16 button does nothing", w.G.writes.length === n0 && holds16(w, NEW) === 0 && asked.length === 0);
  w.G.mom = true; global.confirm = q => { asked.push(q); return false; }; w.unitStageMoveUp(UNIT, NEW, undefined, 16);
  ok("Mom's tap asks first, by the stage's name; “Cancel” gives nothing", asked.length === 1 && /Start Hard chapters of American history/.test(asked[0]) && w.G.writes.length === n0 && holds16(w, NEW) === 0, asked);
  global.confirm = () => true; w.unitStageMoveUp(UNIT, NEW, undefined, 16);
  const s = w.unitStageStatus(w.u, NEW);
  ok("Mom's yes starts Stage 16: its eight cards join the child's cards (they come in as Stage 12's are learned), and ➡ goes back to the path where it was left (Stage 13)", s.stage === 16 && holds16(w, NEW) === 8 && s.next && s.next.n === 13 && w.u.kidStage[NEW].from === 12, [s.stage, holds16(w, NEW), s.next && s.next.n]);
  ok("every write of that start is targeted", w.G.writes.slice(n0).length > 0 && w.G.writes.slice(n0).every(x => x[0] !== "set" || !/^mastery\/[^/]+$|^unitStudies\/us_path$/.test(x[1])));
  learnAll(w, NEW); w.unitStageMoveUp(UNIT, NEW);
  ok("…and once the child has it, it is not offered again", w.unitStageStatus(w.u, NEW).stage === 13 && !/Stage 16/.test(w._unitStageRowsHtml(w.u, [NEW])));
  delete global.confirm; }
{ const w = world(); w.unitStageFormOpen(UNIT, NEW); w.unitStageFormSet("stage", "16"); w.unitStageEnroll();
  const s = w.unitStageStatus(w.u, NEW);
  ok("a child a grown-up starts right on Stage 16 goes to Stage 11 next, not back to Stage 1", s.stage === 16 && s.next && s.next.n === 11, s.next && s.next.n); }
{ const w = world({ copy: world().usUnitRecord(null, { ver: 5, stages: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }) });
  w.u.enrolled = { [TEN]: true }; w.u.kidStage = { [TEN]: { stage: 10, knows: "", ts: 1 } };
  const P = w.suPlan(UNIT, 1);
  ok("＋ Add the new stages adds Stage 16 to a family's copy as a side stage and gives no child a card", P.writes.some(x => /^unitStudies\/us_path\/stages\/\d+$/.test(x.path) && x.value.n === 16 && x.value.sideOnly === true && x.value.openFrom === 11) && P.writes.every(x => !/kidStage|enrolled|^mastery\//.test(x.path))); }
{ const pg = P78(16) || "", stageCards = L.cards.filter(c => c.stage === 16), backs = stageCards.map(c => c.deck === H ? c.def.replace(/^[^—]*— /, "") : c.def);
  ok("Stage 16's page (only a child started on it has one): “Hard Chapters”, the timeline, Who was it?, Cause and effect, and “Talk it over” with a grown-up in place of Take a side", pg.indexOf("A Closer Look: Hard Chapters") > 0 && /Word bank/.test(pg) && /Who was it\?/.test(pg) && /Cause and effect/.test(pg) && /Talk it over/.test(pg) && /Talk about this with a grown-up\./.test(pg) && !/Take a side/.test(pg));
  ok("…and it prints no back", backs.every(b => pg.indexOf(b) < 0 && pg.indexOf(b.slice(0, 40).replace(/&/g, "&amp;")) < 0));
  ok("a child on Stages 11–15 has nothing of Stage 16 on the page", DEEP.every(n => { const p = P78(n); return HARD.every(h => p.indexOf(h) < 0) && !/Hard Chapters|Talk it over/.test(p); })); }
{ const d = w0.STARTER_UNITS.us_path().desc;
  ok("the unit's description tells a grown-up the stage is a parent's choice and never starts by itself", /parent’s choice and never starts by itself: Hard chapters of American history/.test(d)); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
