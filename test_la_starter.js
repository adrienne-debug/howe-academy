// ✏️ LASTARTER — Language Arts as a built-in unit any family can add (2026-12-03). Runs the real STARTER_UNITS block (with the
// LASTARTER block inside it), unitEnroll, and the LAIRR + LAGROW blocks, with the real la_unit.js:
//  · la_unit.js holds the owner's unit as it stood 2026-12-03: 7 decks, 107 cards, same text and order (pinned by a hash of
//    [deck, order, front, back] per card; compared card by card with the saved copy when that file is on this Mac);
//  · before la_unit.js is here the maker is a SHELL ("107 cards", never written) and null for STARTERUP;
//  · A FAMILY THAT HAS NOTHING: 📚 Starter units lists "Language Arts"; ＋ Add fetches la_unit.js, then writes ONE create-only
//    record (title "Language Arts", no stages, no kids); after that the list leaves it out; a made-up kid starts like any plain unit;
//  · A FAMILY THAT HAS THE OWNER'S COPY (a made-up record with id language_arts, no `starter`, a kid enrolled, an edited card): the
//    list never shows it, ＋ Add writes nothing and fetches nothing, STARTERUP ignores it, and the LAIRR / LAGROW rows are byte for
//    byte what the code without LASTARTER draws;
//  · on a built-in copy LAGROW's row is hidden (no book unit to grow from), LAIRR's ＋ Irregulars works (40 create-only cards);
//  · sw.js keeps an offline copy of la_unit.js.
// Control (house rule): THIS tree with the LASTARTER block cut out and its one tagged line put back from a literal before/after pair.
const fs = require("fs"), path = require("path"), vm = require("vm"), crypto = require("crypto");
const DIR = __dirname;
const src = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const laSrc = fs.readFileSync(path.join(DIR, "la_unit.js"), "utf8");
const sw = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log("  ok  - " + name); } else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  " + JSON.stringify(extra).slice(0, 500) : "")); } }
const once = (s, t) => s.split(t).length === 2;

// ── the control: this tree without LASTARTER ──
const B0 = src.indexOf("// LASTARTER_START"), B1 = src.indexOf("// LASTARTER_END");
ok("the LASTARTER block is there once, inside STARTER_UNITS, before the NC Envirothon registers", B0 > src.indexOf("// STARTER_UNITS_START") && B1 > B0 && B1 < src.indexOf("STARTER_UNITS[ENV_UNIT_ID]=envUnitRecord;") && src.indexOf("// LASTARTER_START", B0 + 1) < 0);
const GROW_NEW = '  if(!u||u.id!==LA_UNIT_ID||u.starter||!(typeof momHere==="function"&&momHere())) return "";   // ✏️ LASTARTER: a built-in copy has no book unit to grow from';
const GROW_OLD = '  if(!u||u.id!==LA_UNIT_ID||!(typeof momHere==="function"&&momHere())) return "";';
ok("the one tagged line (laGrowHtml) is found once", once(src, GROW_NEW));
const without = (src.slice(0, B0) + src.slice(src.indexOf("\n", B1) + 1)).replace(GROW_NEW, GROW_OLD);
ok("…and the control holds no LASTARTER at all", !/LASTARTER|la_unit|laStarterRecord/.test(without));

// ── the pieces a world runs ──
function pieces(S) {
  const sliceFn = (name) => { const s = S.indexOf("function " + name + "("); const e = S.indexOf("\n}\n", s); return S.slice(s, e + 3); };
  return {
    block: S.slice(S.indexOf("// STARTER_UNITS_START"), S.indexOf("// STARTER_UNITS_END")),
    VOCAB: S.slice(S.indexOf("const MAST_VOCAB_DEFS={"), S.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS')),
    VOCAB_GEO: (() => { const s = S.indexOf('if(typeof geoVocabDefs==="function")'); return S.slice(s, S.indexOf("\n", s)); })(),
    MATH: S.slice(S.indexOf("const MAST_MATH_ANS={"), S.indexOf("};", S.indexOf("const MAST_MATH_ANS={")) + 2),
    enroll: sliceFn("unitEnroll"),
    la: S.slice(S.indexOf('const LA_UNIT_ID="language_arts";'), S.indexOf("// LAGROW_END")),
  };
}
const PF = pieces(src), PC = pieces(without);
function world(P, o) {
  o = o || {};
  const G = { masteryData: o.mastery || {}, currData: { subjects: {} }, writes: [], dry: false, unitStudies: o.units || {}, content: { innerHTML: "" },
    window: o.window || {}, lazy: [], tab: "units", redraws: 0, dbHas: o.dbHas || {}, HA_LAZY_FILES: { us: "us.js" } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p, v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },
    remove() { G.writes.push(["remove", p]); return Promise.resolve(); },
    transaction(fn) { const cur = G.dbHas[p] || null; const v = fn(cur); if (v === undefined) { G.writes.push(["transaction-aborted", p]); return Promise.resolve({ committed: false }); }
      G.writes.push(["transaction", p, JSON.parse(JSON.stringify(v))]); return Promise.resolve({ committed: true }); } }; } };
  const api = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData; let unitStudies=G.unitStudies; let masteryKid="kid"; const tab=G.tab;
    const window=G.window; const HA_LAZY_FILES=G.HA_LAZY_FILES;
    function momHere(){ return true; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){ G.redraws++; } function _mastRe(){ G.redraws++; } const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function mastDefKeyOk(n){ return !/[.$#\\[\\]\\/]/.test(n); } function mastGateChapter(){ return null; }
    function haLazyReady(name){ return !!window["_haLazy_"+name]; }
    function haLazyLoad(name){ G.lazy.push(name); return G.lazyLoad?G.lazyLoad(name):Promise.reject(new Error("no loader")); }
    function _wrSetLocal(){}
    ${P.VOCAB}
    ${P.MATH}
    ${P.block}
    ${P.VOCAB_GEO}
    ${P.enroll}
    ${P.la}
    return { STARTER_UNITS, STARTER_LAZY, _starterUnitsHtml, starterUnitAdd, unitEnroll, suPending, suPlan,
      laStarterRecord: typeof laStarterRecord==="function"?laStarterRecord:null, LA_UNIT_ID, LA_STARTER_ID: typeof LA_STARTER_ID!=="undefined"?LA_STARTER_ID:null,
      laIrrHtml, laIrrPlan, laGrowHtml, laGrowPlan, us:()=>unitStudies };`)(G, db);
  api.G = G; return api;
}
function loadLA(win) { const ctx = { window: win, module: undefined, console }; vm.createContext(ctx); vm.runInContext(laSrc, ctx); return win; }
const tick = () => new Promise(r => setImmediate(r));
const flush = async () => { for (let i = 0; i < 8; i++) await tick(); };
const clone = x => JSON.parse(JSON.stringify(x));
const listsLA = h => h.indexOf("starterUnitAdd('language_arts')") >= 0;

// The owner's unit, as a MADE-UP fixture: her shape (id language_arts, no `starter`, flip decks, a kid enrolled) with one edited card.
function ownerCopy(L) {
  const decks = clone(L.decks); decks[0].cards[0].def = "First word of a sentence (her own wording).";
  return { id: "language_arts", title: "Language Arts — Editor in Chief", emoji: "✏️", nbInsert: false, desc: "her desc", enrolled: { kidA: true }, decks };
}

(async () => {
  const LA = loadLA({}).HoweLAUnit;
  console.log("\n── la_unit.js: the owner's unit as it stood 2026-12-03 ──");
  ok("la_unit.js parses and sets window.HoweLAUnit + its ready flag (haLazyReady('la_unit'))", !!LA && loadLA({})._haLazy_la_unit === true);
  const COUNTS = { "Capitalization": 27, "Punctuation": 30, "Articles": 9, "Nouns & Pronouns": 23, "Plural Nouns": 6, "Verb Tenses": 5, "Subject-Verb Agreement": 7 };
  ok("7 decks in her order, 107 cards: Capitalization 27 · Punctuation 30 · Articles 9 · Nouns & Pronouns 23 · Plural Nouns 6 · Verb Tenses 5 · Subject-Verb Agreement 7",
    JSON.stringify(LA.decks.map(d => [d.key, d.cards.length])) === JSON.stringify(Object.entries(COUNTS)));
  ok("every deck: flip, 2 at a time, no stage, no group, cards ordered 1…n", LA.decks.every(d => d.mode === "flip" && d.introCap === 2 && d.cards.every((c, i) => c.order === i + 1 && c.stage == null && Object.keys(c).join() === "name,def,order")));
  const rows = LA.decks.flatMap(d => d.cards.map(c => [d.key, c.order, c.name, c.def]));
  ok("same card text, byte for byte (sha256 of [deck, order, front, back] per card, taken from the saved copy 2026-12-03)",
    crypto.createHash("sha256").update(JSON.stringify(rows)).digest("hex") === "fac35123aaa646c4896c2f6b779fdac331793053e0aa4c63e510774fe4fb1e63");
  const SAVED = path.join(require("os").homedir(), "Desktop/howe-families/la_unit/howe_language_arts_unit_2026-12-03.json");
  if (fs.existsSync(SAVED)) { const S = JSON.parse(fs.readFileSync(SAVED, "utf8"));
    ok("…and card by card the same as the saved copy on this Mac", JSON.stringify(S.decks.map(d => [d.key, d.mode, d.introCap, d.cards.slice().sort((a, b) => a.order - b.order).map(c => [c.name, c.def, c.order])])) === JSON.stringify(LA.decks.map(d => [d.key, d.mode, d.introCap, d.cards.map(c => [c.name, c.def, c.order])]))); }
  else console.log("  (the saved copy isn't on this machine — the hash above stands for it)");

  console.log("\n── the record, before and after la_unit.js ──");
  { const w = world(PF);
    ok("LA_STARTER_ID is LA_UNIT_ID (language_arts) — the built-in unit shares the owner's id", w.LA_STARTER_ID === "language_arts" && w.LA_STARTER_ID === w.LA_UNIT_ID);
    ok("registered: STARTER_UNITS.language_arts, STARTER_LAZY → la_unit, HA_LAZY_FILES.la_unit = la_unit.js", w.STARTER_UNITS.language_arts === w.laStarterRecord && w.STARTER_LAZY.language_arts === "la_unit" && w.G.HA_LAZY_FILES.la_unit === "la_unit.js");
    const sh = w.STARTER_UNITS.language_arts();
    ok("before la_unit.js: a SHELL — title Language Arts, 107 cards, no decks, no stages, _shell", sh._shell === true && sh.title === "Language Arts" && sh.cardCount === 107 && sh.decks.length === 0 && !sh.stages);
    ok("…and null for STARTERUP (a family's copy given) — never “nothing to add”", w.STARTER_UNITS.language_arts({ id: "language_arts" }) === null); }
  { const w = world(PF, { window: loadLA({}) }); const r = w.STARTER_UNITS.language_arts();
    ok("after: id/starter language_arts, version 1, title “Language Arts”, ✏️, notebook pages off, her description", r.id === "language_arts" && r.starter === "language_arts" && r.starterVer === 1 && r.title === "Language Arts" && r.emoji === "✏️" && r.nbInsert === false && /example sentence on the front, the rule to recite on the back/.test(r.desc));
    ok("…7 decks / 107 cards exactly la_unit.js's; no stages, no kids, no shell flag", JSON.stringify(r.decks) === JSON.stringify(LA.decks) && !r.stages && !r.enrolled && !r._shell && !r.cardCount); }

  console.log("\n── a family that has NOTHING ──");
  { const w = world(PF); w.G.lazyLoad = name => { if (name === "la_unit") loadLA(w.G.window); return Promise.resolve(true); };
    const h = w._starterUnitsHtml();
    ok("📚 Starter units lists Language Arts — “107 cards”, ＋ Add to our family", listsLA(h) && /Language Arts/.test(h) && /107 cards/.test(h));
    w.starterUnitAdd("language_arts");
    ok("＋ Add first fetches la_unit.js (nothing written yet)", w.G.lazy.join() === "la_unit" && w.G.writes.length === 0);
    await flush();
    const T = w.G.writes.filter(x => x[0] === "transaction");
    ok("…then ONE create-only write: unitStudies/language_arts", w.G.writes.length === 1 && T.length === 1 && T[0][1] === "unitStudies/language_arts");
    const rec = T[0][2];
    ok("the written record: Language Arts, 7 decks, 107 cards, no stages, no kids, an addedTs", rec.title === "Language Arts" && rec.decks.length === 7 && rec.decks.reduce((s, d) => s + d.cards.length, 0) === 107 && !rec.stages && !rec.enrolled && rec.addedTs > 0 && !rec._shell);
    ok("…and it's the family's unit now; the starter list leaves it out", !!w.us().language_arts && !listsLA(w._starterUnitsHtml()));
    const n0 = w.G.writes.length; w.starterUnitAdd("language_arts"); await flush();
    ok("a second ＋ Add writes nothing", w.G.writes.length === n0);
    ok("STARTERUP: nothing to add (code version 1 = copy version 1)", w.suPending(w.us().language_arts) === null);
    // a made-up kid starts it like any plain unit (unitEnroll): every card in the list, 2 learning per deck, rule cards flip to their rule
    w.G.writes.length = 0; w.unitEnroll("language_arts", "kidx");
    const items = w.G.masteryData.kidx, bank = w.G.masteryData.kidx_custom_items;
    ok("Start (a made-up kid): 107 cards in the list, 2 learning in each of the 7 decks", bank.length === 107 && items.length === 14 && LA.decks.every(d => items.filter(i => i.subject === d.key).length === 2));
    ok("…the first two of each deck in card order, every one a rule card (its back is the rule)", LA.decks.every(d => JSON.stringify(items.filter(i => i.subject === d.key).map(i => i.prompt)) === JSON.stringify(d.cards.slice(0, 2).map(c => c.name)))
      && items.every(i => i.status === "introduction" && (i.review_mode === "recite" ? i.answer === LA.decks.find(d => d.key === i.subject).cards.find(c => c.name === i.prompt).def : true)));
    ok("…enrolled/kidx written", w.G.writes.some(x => x[0] === "set" && x[1] === "unitStudies/language_arts/enrolled/kidx" && x[2] === true)); }
  { const w = world(PF, { dbHas: { "unitStudies/language_arts": { id: "language_arts", title: "someone's" } } }); loadLA(w.G.window);
    w.starterUnitAdd("language_arts"); await flush();
    ok("another device added it a moment ago (the database has it): the transaction aborts, nothing written, nothing local", w.G.writes.length === 1 && w.G.writes[0][0] === "transaction-aborted" && !w.us().language_arts); }

  console.log("\n── a family that HAS the owner's copy ──");
  { const own = ownerCopy(LA); const fll = { id: "fll_4", title: "FLL 4", decks: [{ key: "First Language Lessons 4", cards: [] }] };
    const mk = (P, units) => { const w = world(P, { units: clone(units) }); w.G.lazyLoad = name => { loadLA(w.G.window); return Promise.resolve(true); }; return w; };
    for (const [lbl, units] of [["her copy alone", { language_arts: own }], ["her copy + the FLL 4 book unit", { language_arts: own, fll_4: fll }]]) {
      const w = mk(PF, units), c = mk(PC, units); const before = JSON.stringify(w.us());
      ok(lbl + ": 📚 Starter units never shows Language Arts", !listsLA(w._starterUnitsHtml()));
      w.starterUnitAdd("language_arts"); await flush();
      ok(lbl + ": ＋ Add (even called directly) writes nothing, fetches nothing, changes nothing in memory", w.G.writes.length === 0 && w.G.lazy.length === 0 && JSON.stringify(w.us()) === before);
      ok(lbl + ": STARTERUP never looks at it (no `starter`)", w.suPending(w.us().language_arts) === null && w.suPlan("language_arts").why === "Only a starter unit catches up with the code." && !w.suPlan("language_arts").writes.length);
      ok(lbl + ": the LAIRR row is byte for byte the control's", w.laIrrHtml(w.us().language_arts) === c.laIrrHtml(c.us().language_arts) && w.laIrrHtml(w.us().language_arts).length > 0);
      ok(lbl + ": the LAGROW row is byte for byte the control's", w.laGrowHtml(w.us().language_arts) === c.laGrowHtml(c.us().language_arts) && w.laGrowHtml(w.us().language_arts).length > 0);
      ok(lbl + ": the LAIRR and LAGROW plans are the control's", JSON.stringify(w.laIrrPlan("language_arts", 1)) === JSON.stringify(c.laIrrPlan("language_arts", 1)) && JSON.stringify(w.laGrowPlan("language_arts", 1, {})) === JSON.stringify(c.laGrowPlan("language_arts", 1, {})));
      ok(lbl + ": her record is untouched (kid, edited card)", w.us().language_arts.enrolled.kidA === true && w.us().language_arts.decks[0].cards[0].def === "First word of a sentence (her own wording)." && !w.us().language_arts.starter);
    } }

  console.log("\n── the owner-only rows on a BUILT-IN copy ──");
  { const w = world(PF, { window: loadLA({}) }), c = world(PC); const r = w.STARTER_UNITS.language_arts(); r.addedTs = 1;
    w.G.unitStudies.language_arts = clone(r); c.G.unitStudies.language_arts = clone(r);
    ok("LAGROW's row is hidden (no First Language Lessons 4 book unit to grow from)", w.laGrowHtml(w.us().language_arts) === "");
    ok("…where the control showed an orange “isn't in the database” line", /book unit isn’t in the database/.test(c.laGrowHtml(c.us().language_arts)));
    ok("LAIRR's ＋ Irregulars row shows as on her copy (the same code)", w.laIrrHtml(w.us().language_arts) === c.laIrrHtml(c.us().language_arts) && /Irregulars/.test(w.laIrrHtml(w.us().language_arts)));
    const P = w.laIrrPlan("language_arts", 1);
    ok("…and its plan adds the 40 irregular plurals / past tenses, create-only, after each deck's last card", P.ok && P.writes.length === 40 && P.writes.every(x => /^unitStudies\/language_arts\/decks\/[45]\/cards\/\d+$/.test(x.path)) && P.writes[0].path === "unitStudies/language_arts/decks/4/cards/6"); }

  console.log("\n── the control: without LASTARTER ──");
  { const c = world(PC); ok("no language_arts starter, nothing listed", !c.STARTER_UNITS.language_arts && !listsLA(c._starterUnitsHtml()) && c.LA_STARTER_ID === null); }

  console.log("\n── sw.js ──");
  { const m = /const lazyM = [^\n]*?\/\\\/\(([^)]*)\)\\\.js\$\//.exec(sw);
    ok("sw.js keeps an offline copy of la_unit.js (its lazy-file pattern names la_unit)", !!m && m[1].split("|").indexOf("la_unit") >= 0); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
