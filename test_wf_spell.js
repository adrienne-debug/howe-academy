// 📝 WFSPELL — the spell-it side of the Word Families Path: the path's second deck is the app's "Spelling" deck (said, never
// shown), one card per word under the family it is read with, so a family can do spelling without owning All About Spelling.
// Andrew's go 2026-12-23 ("go on all") on the 1st–2nd readiness list. Made-up kids, plus the one hook-up row. Run: node test_wf_spell.js
//   1. index.html: one WFSPELL block, dated; the word lists (every word really ends in its family; the built-in 79 all there)
//   2. the unit: starterVer 2, the Word Families deck untouched, a side Spelling deck in the same families and stages
//   3. a kid joins: reading sets the pace — spelling starts three at a time, is never marked known, never holds the stage
//   4. the hook-up row: the kid's Spelling cards are kept, not one written; a copy without the deck says what to tap first
//   5. a family that already added the path: ＋ Add the new cards brings the deck, nothing else
//   6. paper: the notebook's My Words page prints the path's Spelling words that are learning
//   7. the fixture: test_fixtures/wf_spell_out.js takes WFSPELL out of index.html (test_drill_pause uses it)
const fs = require("fs"), path = require("path"), vm = require("vm");
const HTML = require("./test_fixtures/wh_deep_out.js").out(require("./test_fixtures/vocab34_out.js").out(require("./test_fixtures/same_card_out.js").out(require("./test_fixtures/spell_path_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")))));   // 💡 WHDEEP (2026-12-25) adds a third side deck, Why It Mattered, in its own piece: taken out as well · 🟰 SAMECARD (2026-12-24) asks ustSide by name, in its own block: taken out too ·   // VOCAB34 (2026-12-24) adds a second side deck, Word Skills, in its own block: this test reads the tree without it · 🐝 SPELLPATH (2026-12-24, test_spell_path.js) is a second unit on the Spelling deck — taken out first too, so this test reads the Word Families side alone
const OLDHTML = require("./test_fixtures/wf_spell_out.js").out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const NAMES = /\b(adrienne|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const BANK = JSON.parse(/\n  "Spelling":(\[[^\]]*\]),\n  "Science":/.exec(HTML.slice(HTML.indexOf("const MAST_LUCY_BANK={")))[1]);

function boot(src, o) {
  o = o || {};
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n");
  const G = { writes: [], masteryData: o.md || {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" }, bank: o.bank || {} };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    let masteryKid="kida"; const MAST_BANK_MAP=G.bank; const MAST_VOCAB_DEFS={}; ${o.other ? "const HA_IS_HOWE=false;" : ""}
    ${GATE}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, uaPlanAttach, suPlan, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus, unitStageMoveUp,
      wfWords: typeof wfWords==="function"?wfWords:null, wfSpellWords: typeof wfSpellWords==="function"?wfSpellWords:null,
      WF_STAGES: typeof WF_STAGES==="undefined"?null:WF_STAGES, WF_SPELL: typeof WF_SPELL==="undefined"?null:WF_SPELL, WF_SPELL_MORE: typeof WF_SPELL_MORE==="undefined"?null:WF_SPELL_MORE };`)(G, db);
  w.G = G; return w;
}

// ── 1. index.html ──
console.log("\n1. index.html");
const A = "// WFSPELL_START", B = "// WFSPELL_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// WORDFAMILIES_END\n" + A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END"), "one WFSPELL block, right after WORDFAMILIES, inside STARTER_UNITS");
ok(/2026-12-23/.test(blk) && /All About Spelling/.test(blk) && /his rule 2026-12-18/.test(blk) && /NOTES_app_blocks\.md § WFSPELL/.test(blk), "its header: the dated go, the gap it fills, the rule it follows, the notes pointer");
ok(!FB.test(blk) && !NAMES.test(blk) && HTML.indexOf("\u{1F500}") < 0, "no Firebase or storage, no kid or family name; no 🔀 in index.html");
const w = boot(HTML), u = w.STARTER_UNITS.word_families_path();
const rimes = []; w.WF_STAGES.forEach(st => st.fams.forEach(f => f[1].forEach(r => rimes.push(r[0]))));
ok(J(Object.keys(w.WF_SPELL)) === J(rimes), "WF_SPELL has every family of the path, in the path's order, and no other", Object.keys(w.WF_SPELL).filter(r => rimes.indexOf(r) < 0).concat(rimes.filter(r => !w.WF_SPELL[r])));
const badEnd = []; rimes.forEach(r => { const ws = w.wfSpellWords(r); if (ws.length < 2 || ws.some(x => x.slice(-r.length) !== r || !/^[a-z]+$/.test(x))) badEnd.push(r); });
ok(!badEnd.length && J(w.wfSpellWords("at family")) === J(w.wfSpellWords("-at")) && !w.wfSpellWords("zz").length, "every family has 2+ words to spell, each ends in the family's own ending, small letters only", badEnd);
const shown = {}; rimes.forEach(r => { shown[r] = w.wfWords(r + " family").map(x => x[0] + x[1]); });
const offCard = []; rimes.forEach(r => w.wfSpellWords(r).forEach(x => { if (shown[r].indexOf(x) < 0 && BANK.indexOf(x) < 0 && x !== r) offCard.push(x); }));
ok(offCard.length <= 12, "the words to spell are the reading card's own words or the built-in list's, but for a handful (" + offCard.length + ")", offCard);
const famLabels = [].concat(...w.WF_STAGES.map(st => st.fams.map(f => f[0])));
ok(Object.keys(w.WF_SPELL_MORE).every(f => famLabels.indexOf(f) >= 0), "the extra words sit under real family groups of the path");

// ── 2. the unit ──
console.log("\n2. The unit");
const old = boot(OLDHTML), uo = old.STARTER_UNITS.word_families_path();
ok(u.starterVer === 2 && uo.starterVer === 1 && /Spelling comes with it/.test(u.desc) && u.desc.indexOf(uo.desc) === 0, "starterVer 2; the description keeps its words and says spelling comes with it");
ok(u.decks.length === 2 && J(u.decks[0]) === J(uo.decks[0]) && J(u.stages) === J(uo.stages), "the Word Families deck and the six stages are exactly as before");
const S = u.decks[1], cards = S.cards, names = cards.map(c => c.name);
ok(S.key === "Spelling" && S.mode === "spell" && S.introCap === 3 && S.groupBy === "family" && S.side === true, "a second deck: the app's Spelling deck — said, never shown — three new at a time, a side deck");
ok(new Set(names).size === names.length && cards.every((c, i) => c.order === i + 1) && cards.every(c => /^[a-z]+$/.test(c.name) && c.def == null), names.length + " words, each once, in order, legal keys, no backs (the card never spells it for them)");
const readFam = {}; u.decks[0].cards.forEach(c => { readFam[c.family] = c.stage; });
ok(cards.every(c => readFam[c.family] === c.stage) && [1, 2, 3, 4, 5, 6].every(n => cards.some(c => c.stage === n)), "every word sits in a reading family group of the same stage; all six stages have words");
ok(J(cards.filter(c => c.stage === 1).slice(0, 10).map(c => c.name)) === J(["cat", "hat", "bat", "sat", "mat", "rat", "cap", "map", "tap", "nap"]), "stage 1 opens with the -at words, then -ap");
const missing = BANK.filter(x => names.indexOf(x) < 0);
ok(BANK.length === 79 && !missing.length, "every word of the built-in 79-word Spelling list is a path word (same deck + same word = the same card)", missing);
const otherSp = [].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== "word_families_path").map(k => { try { const x = w.STARTER_UNITS[k](); return ((x && x.decks) || []).filter(d => d.key === "Spelling"); } catch (e) { return []; } }));
ok(!otherSp.length, "no other starter unit has a Spelling deck");
const H = w.STARTER_HOWTO.Spelling;
ok(H && H.main.length <= 240 && H.kid.length <= 240 && !NAMES.test(H.main + H.kid) && !old.STARTER_HOWTO.Spelling, "its How-to fits the box; no names");
ok(J(Object.keys(w.STARTER_UNITS)) === J(Object.keys(old.STARTER_UNITS)) && Object.keys(w.STARTER_UNITS).filter(k => k !== "word_families_path").every(k => { try { return J(w.STARTER_UNITS[k]()) === J(old.STARTER_UNITS[k]()); } catch (e) { return true; } }), "every other starter unit is exactly as before");

// ── 3. a kid joins ──
console.log("\n3. A kid joins");
{
  const k = boot(HTML); k.G.unitStudies.word_families_path = k.STARTER_UNITS.word_families_path(); const md = k.G.masteryData, U = k.G.unitStudies.word_families_path;
  k.unitStageFormOpen("word_families_path", "kida"); k.unitStageFormSet("stage", "1"); k.unitStageEnroll();
  const sp = md.kida.filter(i => i.subject === "Spelling"), rd = md.kida.filter(i => i.subject === "Word Families");
  ok(J(rd.map(i => i.prompt)) === J(["at family", "ap family"]) && J(sp.map(i => i.prompt)) === J(["cat", "hat", "bat"]) && sp.every(i => i.status === "introduction"), "stage 1: two families to read, and cat, hat, bat to spell", sp.map(i => i.prompt));
  ok(md.kida_settings.cat_modes.Spelling === "spell" && md.kida_settings.cat_intro_max.Spelling === 3 && md.kida_settings.cat_instructions.Spelling === H.main, "the Spelling deck speaks the word (spell mode), three at a time, with its How-to");
  const bank = md.kida_custom_items.filter(c => c.cat === "Spelling").map(c => c.name);
  ok(J(bank) === J(cards.filter(c => c.stage === 1).map(c => c.name)), "only stage 1's words are in the kid's list (spelling never runs ahead of the reading stage)");
  ok(k.G.writes.every(x => /^(mastery\/kida(_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/word_families_path\/(kidStage|enrolled)\/kida)$/.test(x[1])), "writes are targeted paths only", k.G.writes.map(x => x[1]));
  let st = k.unitStageStatus(U, "kida");
  ok(st.total === 6 && st.learn === 2 && !st.ready, "the stage counts its 6 reading families only", st);
  md.kida.forEach(i => { if (i.subject === "Word Families") { i.status = "active"; i.tier = "weekly"; } });
  ["it family", "in family", "ig family", "ip family"].forEach(p => md.kida.push({ id: "k_" + p, subject: "Word Families", prompt: p, status: "active", tier: "weekly" }));
  st = k.unitStageStatus(U, "kida");
  ok(st.ready && st.next && st.next.n === 2 && md.kida.filter(i => i.subject === "Spelling").every(i => i.status === "introduction"), "all six families read → ready to move up, though the spelling words are still learning");
  k.unitStageMoveUp("word_families_path", "kida");
  const bank2 = md.kida_custom_items.filter(c => c.cat === "Spelling").map(c => c.name), s1 = cards.filter(c => c.stage === 1).length;
  ok(U.kidStage.kida.stage === 2 && J(bank2.slice(s1)) === J(cards.filter(c => c.stage === 2).map(c => c.name)) && md.kida.filter(i => i.subject === "Spelling").length === 3, "stage 2: its words join the list after stage 1's; no extra spelling card starts while three are learning");
}
{
  const k = boot(HTML); k.G.unitStudies.word_families_path = k.STARTER_UNITS.word_families_path(); const md = k.G.masteryData;
  k.unitStageFormOpen("word_families_path", "kidb"); k.unitStageFormSet("stage", "1"); k.unitStageFormSet("knows", "-ig -ip"); k.unitStageEnroll();
  const sp = md.kidb.filter(i => i.subject === "Spelling"), rd = md.kidb.filter(i => i.subject === "Word Families");
  ok(rd.length === 6 && rd.every(i => i.status === "active" && i.placed) && J(sp.map(i => i.prompt + ":" + i.status)) === J(["cat:introduction", "hat:introduction", "bat:introduction"]), "“knows through” the last family: the reading cards go on the ladder, the spelling words still start as learning", sp.map(i => i.prompt + ":" + i.status));
  ok(k.unitStageStatus(k.G.unitStudies.word_families_path, "kidb").ready, "so a reader who only needs the spelling moves through the stages while the words queue up in order");
}
ok(once(HTML, "if(fi<=kIdx&&!d.side){") && once(HTML, '&&!(typeof ustSide==="function"&&ustSide(u,c._dk)));') && (HTML.match(/side:true, cards/g) || []).length === 1 && (HTML.match(/side:true/g) || []).length === 2, "two engine lines read the side flag; the Spelling deck is the only side deck");

// ── 4. the hook-up row ──
console.log("\n4. The hook-up row");
{
  const row = w.UA_ATTACH.word_families_path, kid = Object.keys(row)[0], spec = row[kid];
  ok(Object.keys(row).length === 1 && spec.stage === 1 && spec.fill && spec.strayOk && spec.keepLater && spec.newDeckStyle && spec.needDeck === "Spelling" && !old.UA_ATTACH.word_families_path, "one row: stage 1, fill, keep later-stage cards, keep words that aren't path words, needs the Spelling deck");
  const item = (p, status, extra) => Object.assign({ id: "x_" + p, subject: "Spelling", prompt: p, status, tier: status === "introduction" ? "daily" : "weekly", tally_dots: 3, next_due: 41, consecutive_correct: 2 }, extra || {});
  const mk = () => ({ [kid]: [item("cat", "active"), item("hat", "active"), item("bat", "introduction"), item("cake", "active"), item("rain", "introduction"), item("friend", "active"), { id: "sw1", subject: "Sight Words", prompt: "the", status: "active" }],
    [kid + "_custom_items"]: [{ cat: "Spelling", name: "friend" }], [kid + "_settings"]: { cat_modes: { Spelling: "quiz" }, cat_intro_max: { Spelling: 2 } } });
  const h = boot(HTML, { md: mk(), bank: { [kid]: { Spelling: BANK.slice() } } }); h.G.unitStudies.word_families_path = h.STARTER_UNITS.word_families_path();
  const before = J(h.G.masteryData);
  ok(h.uaLocked(h.G.unitStudies.word_families_path, kid) && !h.uaLocked(h.G.unitStudies.word_families_path, "kida"), "that kid joins through the hook-up; any other kid keeps the stock ＋ Kid");
  const P = h.uaPlanAttach("word_families_path", kid, 1), Sm = P.sum || {};
  ok(P.ok && Sm.liveKept === 3 && Sm.learning === 1 && Sm.onLadder === 2 && Sm.later === 2 && J(Sm.stray) === J(["Spelling · friend"]), "the plan: 3 stage-1 Spelling cards kept, 2 later-stage cards kept, Mom's own word left as it is", [P.why, Sm.liveKept, Sm.later, Sm.stray]);
  const paths = P.writes.map(x => x.path);
  const n0 = (h.G.masteryData[kid] || []).length, st = P.writes.filter(x => new RegExp("^mastery/" + kid + "/").test(x.path));   // HOOKSTART
  ok(st.length > 0 && st.every((x, i) => x.path === "mastery/" + kid + "/" + (n0 + i) && x.value.subject === "Word Families" && x.value.status === "introduction"), "the Word Families deck is new: its first cards start, after every card there is", st);
  ok(!paths.some(p => /Spelling/.test(p) && /_settings/.test(p)) && before === J(h.G.masteryData), "not one card they have is written, and the Spelling deck's style and start count are not touched (planning writes nothing)");
  ok(paths.every(p => new RegExp("^(unitStudies/word_families_path/(enrolled|kidStage)/" + kid + "|mastery/" + kid + "/\\d+|mastery/" + kid + "_custom_items/\\d+|mastery/" + kid + "_settings/(cat_modes|cat_intro_max|cat_instructions|cat_instructions_kid)/Word Families)$").test(p)), "writes: the marker, list entries, and the new Word Families deck's style and first cards only", paths.filter(p => !/custom_items/.test(p)));
  const added = P.writes.filter(x => /_custom_items\//.test(x.path)).map(x => x.value), s1 = cards.filter(c => c.stage === 1).map(c => c.name);
  ok(J(added.filter(v => v.cat === "Spelling").map(v => v.name)) === J(s1.filter(x => BANK.indexOf(x) < 0)) && J(added.filter(v => v.cat === "Word Families").map(v => v.name)) === J(["at family", "ap family", "it family", "in family", "ig family", "ip family"]) && added.every(v => J(Object.keys(v)) === J(["cat", "name"])), "adds only the stage-1 words the list lacks (cap, map … tip) and the six families to read, after what is there");
  ok(J(Sm.next10Before.filter(x => BANK.indexOf(x) >= 0)) === J(Sm.next10After.filter(x => BANK.indexOf(x) >= 0)) && Sm.next10After.filter(x => BANK.indexOf(x) >= 0)[0] === "sat", "the next new Spelling words don't change: the list goes on from where it is (sat, mat …)", Sm.next10After);
  // a copy added before the deck existed
  const v1 = boot(HTML, { md: mk(), bank: { [kid]: { Spelling: BANK.slice() } } }); v1.G.unitStudies.word_families_path = old.STARTER_UNITS.word_families_path();
  const P1 = v1.uaPlanAttach("word_families_path", kid, 1);
  ok(!P1.ok && !P1.writes.length && /Add the new cards/.test(P1.why) && /Spelling/.test(P1.why), "a copy without the Spelling deck: no plan, it says to tap ＋ Add the new cards first", P1.why);
  const fam = boot(HTML, { md: mk(), other: true }); fam.G.unitStudies.word_families_path = fam.STARTER_UNITS.word_families_path();
  ok(!fam.uaLocked(fam.G.unitStudies.word_families_path, kid), "another family's kid of the same name: no row, the stock ＋ Kid");
}

// ── 5. a family that already added the path ──
console.log("\n5. ＋ Add the new cards");
{
  const s = boot(HTML, { md: { kida: [{ id: "a1", subject: "Word Families", prompt: "at family", status: "active" }], kida_custom_items: [{ cat: "Word Families", name: "at family" }] } });
  const copy = old.STARTER_UNITS.word_families_path(); copy.enrolled = { kida: true }; copy.kidStage = { kida: { stage: 1 } }; s.G.unitStudies.word_families_path = copy;
  const P = s.suPlan("word_families_path", 1);
  ok(P.ok && P.sum.decks.length === 1 && P.sum.decks[0].key === "Spelling" && P.sum.decks[0].isNew && P.sum.cards === cards.length && !P.sum.stages.length, "the plan adds the Spelling deck whole (" + cards.length + " cards) and no stage", P.why || P.sum.decks);
  ok(J(P.writes.map(x => x.path)) === J(["unitStudies/word_families_path/decks/1", "unitStudies/word_families_path/starterVer"]) && P.writes[0].value.side === true && P.writes[1].value === 2, "two writes: the deck and the version; no kid's cards or list are touched", P.writes.map(x => x.path));
}

// ── 6. paper ──
console.log("\n6. Paper");
{
  const c = { window: {}, console }; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"), c);
  const NB = c.window.HoweNotebooks, T = NB._test || NB;
  const find = (o, n, d) => { if (!o || d > 3) return null; if (typeof o[n] === "function") return o[n]; for (const k of Object.keys(o)) { if (o[k] && typeof o[k] === "object") { const r = find(o[k], n, d + 1); if (r) return r; } } return null; };
  const luWordsWeek = find(NB, "luWordsWeek", 0);
  const it = (subject, prompt, status) => ({ id: subject + "_" + prompt, subject, prompt, status, tier: status === "introduction" ? "daily" : "weekly", drop_count: 0 });
  const items = ["the", "of", "to", "in", "is"].map(x => it("Sight Words", x, "active")).concat([it("Spelling", "cat", "introduction"), it("Spelling", "hat", "introduction"), it("Spelling", "bat", "introduction"), it("Spelling", "sat", "active")]);
  const wk = luWordsWeek && luWordsWeek({ weekNum: "week16", masteryItems: items, extraPages: {} }, 5);
  ok(wk && J(wk.practice) === J(["cat", "hat", "bat"]), "My Words (1st–2nd notebooks): the path's Spelling words that are learning go in its practice box", wk && wk.practice);
}

// ── 7. the fixture ──
console.log("\n7. The fixture");
ok(!/WFSPELL|WF_SPELL|wfSpellWords|ustSide|needDeck|side:true/.test(OLDHTML) && OLDHTML.length < HTML.length && /WORDFAMILIES_START/.test(OLDHTML), "test_fixtures/wf_spell_out.js takes every WFSPELL change out (no trace left); Word Families stays");
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("wf_spell_out.js") >= 0, "test_drill_pause.js takes it out (through test_fixtures/control_chain.js)");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
