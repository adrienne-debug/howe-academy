// 🧮 MFP_NUM100 — Numbers 21–100, an EXTRA PACK beside the kid's Math Fluency Path stage (PLAN_number_sense_2026-11-25.md §1e
// B–C, §6b slice 2; her answers 2026-11-30: Q9 "Yes, to 100", and "Beside his stage"). Runs the real STARTER_UNITS block (MFP +
// UNIT_STAGES + NSSOURCE + NUMCHECKBTN + MFP_NUM100 + STARTERUP) twice: as it is, and with the feature cut out (the MFP_NUM100
// block and its one hook line = the baseline). Fixture kids are made up (no family's names).
//  · the stage line is the baseline's: same stages, same Numbers deck (20 cards), starterVer 1, ➡ 2 → 3 · More & less;
//  · the pack: 80 Numbers cards, tens 30–100 first, then 21–29 … 91–99; ends at 100; 10 and 20 not repeated; strand "numerals";
//  · nothing is written without the tap: drawing the row, Cancel on the question, a kid at the screen, a kid not on the path;
//  · the tap: this kid's Mastery only (bank + open learning slots + mode / how-to only if missing); no kidStage, enrolled, unit;
//  · pack and stage independent both ways: the tap keeps the stage; ➡ keeps every pack card and learning card;
//  · Mom and Dad both see the button, a kid does not; other units' rows are byte for byte the baseline's.
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(process.env.UNITS_SRC || path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const J = v => JSON.stringify(v);

const a = src.indexOf("// STARTER_UNITS_START"), b = src.indexOf("// STARTER_UNITS_END");
const m0 = src.indexOf("// MFP_NUM100_START"), m1 = src.indexOf("// MFP_NUM100_END");
// 🧩 NSEXTRAS (2026-12-02): the row draws every pack with ONE loop over the list of extras; this pack is the list's "num100" row.
const HOOK = '      if(typeof nsExtrasRowHtml==="function") h+=nsExtrasRowHtml(u,k,esc,btn);   // 🧩 NSEXTRAS: the extra packs beside the stage (Numbers 21–100, Quick Look, Tens and ones), one loop over the list\n';
ok("MFP_NUM100 block once, inside STARTER_UNITS, after NUMCHECKBTN; NSSOURCE still right after UNIT_STAGES_END",
  m0 > a && m1 > m0 && m1 < b && src.indexOf("// MFP_NUM100_START", m0 + 1) < 0 && src.indexOf("// NUMCHECKBTN_END") < m0
  && src.indexOf("// UNIT_STAGES_END\n// NSSOURCE_START") > 0);
ok("one hook line in the kid row (the extras loop), after 🩺 CKSTART", src.split(HOOK).length === 2 && src.indexOf(HOOK) > src.indexOf('h+=ckStartHtml(u,k,ks);') && src.indexOf(HOOK) < src.indexOf("// UNIT_STAGES_END"));
const block = src.slice(a, b);
const mBlock = src.slice(m0, m1 + "// MFP_NUM100_END\n".length);
// 🧩 NSEXTRAS (2026-12-02): every reader (the row, ROUTESEE …) reads the pack through its row in the list: that row goes with the feature.
const XROW = src.slice(src.indexOf('  { id:"num100"'), src.indexOf('  { id:"quicklook"'));
const baseBlock = block.replace(mBlock, "").replace(XROW, "");
ok("baseline = this tree minus the feature (no MFP_NUM100 left in it)", XROW.length > 100 && /mfpNum100Add/.test(XROW) && baseBlock.indexOf("MFP_NUM100") < 0 && baseBlock.indexOf("mfpNum100") < 0 && baseBlock.length < block.length);

function world(blk, o) {
  o = o || {};
  const G = { masteryData: o.mastery || {}, currData: { subjects: {} }, writes: [], dry: false, unitStudies: {}, content: { innerHTML: "" },
    mom: o.mom !== undefined ? o.mom : true, dad: !!o.dad, confirm: o.confirm, asked: [] };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },
    transaction() { return Promise.resolve({ committed: false }); } }; } };
  const api = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData; let unitStudies=G.unitStudies;
    function momHere(){ return G.mom; } function _kioskD(){ return G.dad; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    const confirm=G.confirm?(q=>{ G.asked.push(q); return G.confirm(q); }):undefined;
    function renderUnits(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function mastDefKeyOk(n){ return !/[.$#\\[\\]\\/]/.test(n); }
    function mastGateChapter(){ return null; }
    function mastIntroMaxFor(cat,s){ const o=s.cat_intro_max||{}; return (cat!=null&&o[cat]!=null)?o[cat]:s.max_intro_per_cat; }   // the app's own one-liner
    function mastFullBank(kid){ const base={}; let c=masteryData[kid+"_custom_items"]||[]; if(!Array.isArray(c)) c=Object.values(c);
      c.forEach(ci=>{ if(!ci) return; if(!base[ci.cat]) base[ci.cat]=[]; if(!base[ci.cat].includes(ci.name)) base[ci.cat].push(ci.name); }); return base; }   // no built-in bank for made-up kids
    ${blk}
    const _fn=n=>{ try{ return eval("typeof "+n+"==='function'?"+n+":null"); }catch(e){ return null; } };
    return { STARTER_UNITS, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus, unitStageMoveUp, _unitStageRowsHtml,
      _ustCards, _ustStagesWithCards, nsCardTags, STARTER_HOWTO,
      mfp: { cards:_fn("_mfpNum100Cards"), status:_fn("mfpNum100Status"), add:_fn("mfpNum100Add"), row:_fn("mfpNum100RowHtml") } };`)(G, db);
  const u = o.unit || api.STARTER_UNITS.math_fluency_path(); G.unitStudies[u.id] = u; api.u = u; api.G = G; return api;
}
const NEW = world(block), OLD = world(baseBlock);
const deckOf = (u, k) => u.decks.find(d => d.key === k);
const num = (n, st, tier) => ({ id: "k_" + n, subject: "Numbers", type: "numbers", prompt: String(n), status: st || "active", tier: tier || "monthly", placed: true, review_mode: "flash" });
const rowsOf = w => w._unitStageRowsHtml(w.u, ["kida"]);
const row = w => w.mfp.row(w.u, "kida", s => s, () => "");
const bank20 = () => Array.from({ length: 20 }, (_, i) => ({ cat: "Numbers", name: String(i + 1) }));

// ── 1. the stage line is exactly the baseline's ──
console.log("\n── the stage line ──");
ok("the unit record is byte for byte the baseline's (stages, decks, cards, starterVer)", J(NEW.u) === J(OLD.u));
ok("stages 1 … 8 with main's labels; no stage or card carries a stage 2.5", J(NEW.u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8]) && NEW.u.stages[2].label === "More & less" && !NEW.u.decks.some(d => d.cards.some(c => c.stage === 2.5)));
ok("the Numbers deck still holds 1–20 only; starterVer 1 (no ＋ Add the new stages offer)", deckOf(NEW.u, "Numbers").cards.length === 20 && NEW.u.starterVer === 1);
ok("➡ order 1 → 2 → 3 … 8", J(NEW._ustStagesWithCards(NEW.u).map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8]));
{ const mk = blk => { const w = world(blk, { mastery: { kida: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => num(n)).concat([13, 14, 15].map(n => num(n, "introduction", "daily"))), kida_custom_items: bank20(), kida_settings: {} } });
  w.u.enrolled = { kida: true }; w.u.kidStage = { kida: { stage: 2, knows: "", subject: "", map: "", ts: 1 } }; return w; };
  const wN = mk(block), wO = mk(baseBlock), sN = wN.unitStageStatus(wN.u, "kida"), sO = wO.unitStageStatus(wO.u, "kida");
  ok("a stage-2 kid: status and ➡ the same as the baseline (➡ Stage 3: More & less)", J(sN) === J(sO) && sN.next.n === 3 && /Start Stage 3: More &amp; less/.test(rowsOf(wN))); }

// ── 2. the pack's cards ──
console.log("\n── the pack ──");
const cards = NEW.mfp.cards(), names = cards.map(c => c.name);
const want = [];   // NUM100ORDER 2026-12-18: counting order, 21 … 100 (was: the tens 30–100 first)
for (let n = 21; n <= 100; n++) want.push(String(n));
ok("80 cards in counting order: 21, 22 … 29, 30, 31 … 100", J(names) === J(want) && cards.length === 80, names);
ok("families: Tens 30–100 (8), then a decade each (9)", cards.filter(c => c.family === "Tens 30–100").length === 8 && ["21–29", "31–39", "51–59", "91–99"].every(f => cards.filter(c => c.family === f).length === 9));
ok("each ten sits between its neighbours (29, 30, 31 … 89, 90, 91) and 21 is first", names[0] === "21" && [2, 3, 4, 5, 6, 7, 8].every(t => names.indexOf(t + "9") + 1 === names.indexOf((t + 1) + "0") && names.indexOf((t + 1) + "0") + 1 === names.indexOf((t + 1) + "1")));
ok("ends at 100; 10 and 20 (and all of 1–20) not repeated; no name twice", names.every(n => +n >= 21 && +n <= 100) && names.indexOf("100") >= 0 && new Set(names).size === 80
  && !names.some(n => deckOf(NEW.u, "Numbers").cards.some(c => c.name === n)));
ok("no stage number and no back on a pack card; every name a legal database key", cards.every(c => c.stage === undefined && c.def === undefined && !/[.#$\[\]\/]/.test(c.name + c.family)));
ok("strand: NSSOURCE tags every pack card \"numerals\" (by deck, no extra tagging)", cards.every(c => (NEW.nsCardTags("number", "Numbers", c) || {}).strand === "numerals"));

// ── 3. nothing is written without the tap ──
console.log("\n── nothing without the tap ──");
const kidOnPath = (o, ms) => { const w = world(block, Object.assign({ mastery: ms || { kida: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => num(n)), kida_custom_items: bank20(), kida_settings: { cat_modes: { Numbers: "flash" }, cat_instructions: { Numbers: "x" } } } }, o));
  w.u.enrolled = { kida: true }; w.u.kidStage = { kida: { stage: 2, knows: "", subject: "", map: "", ts: 1 } }; return w; };
{ const w = kidOnPath(); const h = rowsOf(w);
  ok("Mom: the row offers ＋ Add Numbers 21–100 (80 cards)", /＋ Add Numbers 21–100 \(80 cards\)/.test(h) && /mfpNum100Add\('math_fluency_path','kida'\)/.test(h));
  ok("drawing the row writes nothing", w.G.writes.length === 0); }
{ const w = kidOnPath({ confirm: () => false }); w.mfp.add("math_fluency_path", "kida");
  ok("Cancel on the question writes nothing and changes nothing in memory", w.G.writes.length === 0 && w.G.masteryData.kida.length === 10 && w.G.masteryData.kida_custom_items.length === 20 && w.G.asked.length === 1);
  ok("the question names the pack, the order and that the stage stays", /Add Numbers 21–100 for Kida\? 80 number cards/.test(w.G.asked[0]) && /in counting order from 21\./.test(w.G.asked[0]) && !/tens 30–100 first/.test(w.G.asked[0]) && /Kida stays on Numbers 11–20\./.test(w.G.asked[0]), w.G.asked[0]); }
{ const w = kidOnPath({ mom: false, dad: false }); w.mfp.add("math_fluency_path", "kida");
  ok("a kid at the screen: no button, and the tap does nothing", row(w) === "" && !/mfpNum100Add/.test(rowsOf(w)) && w.G.writes.length === 0); }
{ const w = kidOnPath(); delete w.u.kidStage.kida; delete w.u.enrolled.kida; w.mfp.add("math_fluency_path", "kida");
  ok("a kid not on the path: no button, and the tap does nothing", row(w) === "" && w.G.writes.length === 0); }
{ const w = kidOnPath(); w.G.dry = true; w.mfp.add("math_fluency_path", "kida");
  ok("?dryrun=1: nothing reaches the database", w.G.writes.length === 0); }

// ── 4. Mom and Dad both get it ──
console.log("\n── who sees it ──");
{ const wm = kidOnPath({ mom: true, dad: false }), wd = kidOnPath({ mom: false, dad: true });
  ok("Mom mode and Dad's own link both see the button", /＋ Add Numbers 21–100/.test(row(wm)) && /＋ Add Numbers 21–100/.test(row(wd)));
  wd.mfp.add("math_fluency_path", "kida");
  ok("Dad's tap adds the pack the same way", wd.G.writes.length === 1 && Object.keys(wd.G.writes[0][2]).filter(p => /^kida_custom_items\//.test(p)).length === 80); }
{ const other = OLD.STARTER_UNITS.letters_path(); const wN = world(block, { unit: other }), wO = world(baseBlock, { unit: JSON.parse(J(other)) });
  [wN, wO].forEach(w => { w.u.enrolled = { kida: true }; w.u.kidStage = { kida: { stage: 1, knows: "", subject: "", map: "", ts: 1 } }; });
  ok("another unit's kid rows are byte for byte the baseline's", rowsOf(wN) === rowsOf(wO) && !/Numbers 21–100/.test(rowsOf(wN))); }

// ── 5. the tap: exactly what is written ──
console.log("\n── the tap ──");
{ const w = kidOnPath(); w.mfp.add("math_fluency_path", "kida"); const W = w.G.writes;
  const P = W.length === 1 ? W[0][2] : {}, keys = Object.keys(P);
  ok("one targeted multi-path update under mastery/, nothing else", W.length === 1 && W[0][0] === "update" && W[0][1] === "mastery");
  ok("every path is this kid's own Mastery (bank, cards, the two settings) — no kidStage, enrolled, unit or other kid",
    keys.every(p => /^kida_custom_items\/\d+$/.test(p) || /^kida\/\d+$/.test(p) || /^kida_settings\/(cat_modes|cat_instructions|cat_instructions_kid)\/Numbers$/.test(p)));
  ok("the bank: the 80 pack cards, in pack order, at the next free spots (20 … 99)", J(keys.filter(p => /^kida_custom_items\//.test(p))) === J(want.map((_, i) => "kida_custom_items/" + (20 + i)))
    && J(want.map((_, i) => P["kida_custom_items/" + (20 + i)])) === J(want.map(n => ({ cat: "Numbers", name: n }))));
  ok("no Numbers card learning → 3 start now (21, 22, 23), daily, no back, at the next free spots", J(keys.filter(p => /^kida\/\d+$/.test(p))) === J(["kida/10", "kida/11", "kida/12"])
    && J([10, 11, 12].map(i => P["kida/" + i].prompt)) === J(["21", "22", "23"]) && [10, 11, 12].every(i => P["kida/" + i].status === "introduction" && P["kida/" + i].tier === "daily" && P["kida/" + i].answer === undefined && P["kida/" + i].subject === "Numbers"));
  ok("mode and how-to already set → not written", !keys.some(p => /_settings\//.test(p)));
  ok("kidStage and enrolled untouched (the stage stays 2)", J(w.u.kidStage.kida) === J({ stage: 2, knows: "", subject: "", map: "", ts: 1 }) && w.u.enrolled.kida === true);
  ok("memory matches the write (13 cards / 100 in the bank)", w.G.masteryData.kida.length === 13 && w.G.masteryData.kida_custom_items.length === 100);
  const h = row(w);
  ok("once added: a plain line — has it, 0 of 80 on the ladder, learning 21, 22, 23; no button", /Kida has Numbers 21–100 · 0 of 80 on the ladder · learning 21, 22, 23/.test(h) && !/＋ Add/.test(h), h);
  w.mfp.add("math_fluency_path", "kida");
  ok("a second tap writes nothing (already has all 80)", w.G.writes.length === 1); }
{ const ms = { kida: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => num(n)).concat([13, 14, 15].map(n => num(n, "introduction", "daily"))), kida_custom_items: bank20(), kida_settings: { cat_modes: { Numbers: "flash" } } };
  const w = kidOnPath({}, ms); w.mfp.add("math_fluency_path", "kida"); const P = w.G.writes[0][2];
  ok("3 Numbers cards still learning (13, 14, 15) → no pack card starts now; the 80 wait in the bank behind 16–20",
    !Object.keys(P).some(p => /^kida\/\d+$/.test(p)) && Object.keys(P).filter(p => /^kida_custom_items\//.test(p)).length === 80);
  ok("the Numbers how-to (missing) is written once, from the deck's own note", P["kida_settings/cat_instructions/Numbers"] === NEW.STARTER_HOWTO.Numbers.main && P["kida_settings/cat_instructions_kid/Numbers"] === NEW.STARTER_HOWTO.Numbers.kid && !("kida_settings/cat_modes/Numbers" in P)); }
{ const ms = { kida: [num(1)], kida_custom_items: [{ cat: "Numbers", name: "1" }, { cat: "Numbers", name: "30" }, { cat: "Numbers", name: "21" }], kida_settings: { cat_intro_max: { Numbers: 2 } } };
  const w = kidOnPath({}, ms); ok("a kid who already has some (hand-added 21, 30): the button counts only the rest", /＋ Add Numbers 21–100 \(78 of 80 cards\)/.test(row(w)));
  w.mfp.add("math_fluency_path", "kida"); const P = w.G.writes[0][2];
  ok("…writes only the 78 missing to the bank; the kid's own cap (2) starts 21 (already in his bank, not yet a card) and 22; flash mode set (was missing)", Object.keys(P).filter(p => /_custom_items\//.test(p)).length === 78
    && J(Object.keys(P).filter(p => /^kida\/\d+$/.test(p)).map(p => P[p].prompt)) === J(["21", "22"]) && P["kida_settings/cat_modes/Numbers"] === "flash"); }

// ── 6. pack and stage independent both ways ──
console.log("\n── pack and stage ──");
{ const w = kidOnPath(); w.mfp.add("math_fluency_path", "kida");
  const packBank = J(w.G.masteryData.kida_custom_items.slice(20, 100)), packCards = J(w.G.masteryData.kida.slice(10, 13));
  w.unitStageMoveUp("math_fluency_path", "kida");   // ➡ More & less (confirm() is undefined here, so "not ready" goes ahead)
  ok("➡ after the pack: stage 3 · More & less, from 2", w.u.kidStage.kida.stage === 3 && w.u.kidStage.kida.from === 2);
  ok("➡ keeps every pack bank card and every pack learning card exactly", J(w.G.masteryData.kida_custom_items.slice(20, 100)) === packBank && J(w.G.masteryData.kida.slice(10, 13)) === packCards);
  const later = w.G.writes.slice(1), idx = (p, re) => later.filter(x => x[1] === p).every(x => Object.keys(x[2]).every(k => re(+k)));
  ok("➡ writes no pack spot (its bank entries land at 100+, its cards at 13+)", later.length > 0 && idx("mastery/kida_custom_items", k => k >= 100) && idx("mastery/kida", k => k >= 13));
  ok("the line still shows after ➡ (the pack doesn't end with the stage)", /Kida has Numbers 21–100/.test(rowsOf(w))); }
{ const w = kidOnPath(); w.unitStageMoveUp("math_fluency_path", "kida"); const before = J(w.u.kidStage.kida), nW = w.G.writes.length;
  w.mfp.add("math_fluency_path", "kida");
  ok("the pack on a kid already at stage 3: stage stays 3, only Mastery paths written", w.u.kidStage.kida.stage === 3 && J(w.u.kidStage.kida) === before && w.G.writes.length === nW + 1 && w.G.writes[nW][1] === "mastery"); }
{ const wN = kidOnPath(), wO = world(baseBlock, { mastery: JSON.parse(J(wN.G.masteryData)) });
  wO.u.enrolled = { kida: true }; wO.u.kidStage = { kida: { stage: 2, knows: "", subject: "", map: "", ts: 1 } };
  wN.unitStageMoveUp("math_fluency_path", "kida"); wO.unitStageMoveUp("math_fluency_path", "kida");
  const norm = w => J(w.G.writes).replace(/"ts":\d+/g, "\"ts\":0");
  ok("➡ with no pack: the same writes as the baseline", norm(wN) === norm(wO) && wN.G.writes.length > 0); }

// ── 7. words ──
console.log("\n── words ──");
const FAM = /\b(howe|adrienne|lincoln|ellis|lucy|julian|dewalt|burris|caleb|taylor|andrew)\b/i;
ok("no family's names in the block", !FAM.test(mBlock), (FAM.exec(mBlock) || [])[0]);
{ const w = kidOnPath({ confirm: () => false }); w.mfp.add("math_fluency_path", "kida"); const w2 = kidOnPath(); w2.mfp.add("math_fluency_path", "kida");
  const shown = [w.G.asked[0], row(w), row(w2)].join(" ");
  ok("no he / him / his / she / her in what a grown-up reads", !/\b(he|him|his|she|her|hers)\b/i.test(shown), shown); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
