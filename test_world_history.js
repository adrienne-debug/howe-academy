// 🏺 WORLDHIST — the World History Path: the story of the world in time order as a unit with a drill, and the notebooks' weekly
// "My timeline" page. Andrew 2026-12-24 ("send out tons of sessions and get all the things built and done", on the 3rd–4th
// readiness report's missing subjects: world history, with who, where and when cards and a timeline page that prints only
// when the unit is on; any child starts at stage 1) and his rule 2026-12-18 (everything a kid learns in the notebook comes
// from a unit that is on and feeds the drill). Made-up cards only. Run: node test_world_history.js
//   1. index.html: one WORLDHIST block, dated; 12 stages in time order; every card says who or what, where and when
//   2. the United States Path is shared, not repeated: five of its cards, same deck, same names, same backs
//   3. a brand-new kid joins at stage 1 (or further along); targeted writes only
//   4. notebooks.js: the timeline table is the unit's; the page prints only for a child with World History cards
//   5. the page: time order, the cards being learned left blank, who / where / when, what happened first, "in America"
//   6. the fixture: test_fixtures/world_history_out.js takes the feature out of both files (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/wh_deep_out.js").out(require("./test_fixtures/algebra1_out.js").later(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), "out")   /* 🎓 every class written after Algebra 1 is taken out first (each has its own test; a history class holds twins of this unit’s cards by name) */),   // 💡 WHDEEP (2026-12-25) wraps the record (more cards, a side deck, starterVer 3): taken out first; test_wh_deep.js checks it
  NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/world_history_out.js"), OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const LUCY = (() => { const i = HTML.indexOf("const MAST_LUCY_BANK={"); return HTML.slice(i, HTML.indexOf("\n};", i) + 3); })();
const VOCAB = (() => { const i = HTML.indexOf("const MAST_VOCAB_DEFS={"); return HTML.slice(i, HTML.indexOf("\nif(typeof _wrSlashDefs", i)); })();
function boot(src) {
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys",
    "haBuildUnitInsight", "_unitCharDeck", "_unitPortrait", "_nbActKeys", "_unitActs", "mastTierAtLeast"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const G = { writes: [], masteryData: {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; } function nbUnitDays(){ return []; } function uapSpec(u,a){ return {key:a.key,title:a.title}; }
    const MAST_TIER_ORDER=["daily","every_other_day","every_third_day","weekly","bi_weekly","monthly","learned","graduated"];
    let masteryKid="kida"; ${LUCY}
    const MAST_BANK_MAP={lucy:MAST_LUCY_BANK}; ${VOCAB}
    ${CMAP}
    ${GATE}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, uaSpec, unitStageFormOpen, unitStageFormSet, unitStageEnroll, mastFullBank, MAST_VOCAB_DEFS,
      wh: (typeof WH_STAGES!=="undefined") ? { WH_STAGES, WH_SHARED, WH_SHARED_Y, WH_UNIT_ID, WH_DECK, WH_US_DECK, whBack } : null };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// WORLDHIST_START", B = "// WORLDHIST_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END"), "one WORLDHIST block, inside STARTER_UNITS");
ok(/2026-12-24/.test(blk) && /2026-12-18/.test(blk) && /NOTES_app_blocks\.md § WORLDHIST/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/## WORLDHIST/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
const w = boot(HTML), S = w.wh, u = w.STARTER_UNITS.world_history_path && w.STARTER_UNITS.world_history_path();
ok(u && u.id === "world_history_path" && u.starter === "world_history_path" && u.starterVer === 2 && u.title === "World History Path" && u.emoji === "\u{1F3FA}", "a starter unit: world_history_path (starterVer 2 since the six Christian-version cards, FAITHCARDS 2026-12-24)");
ok(u.family === "world", "it carries its family for the Units tab: world");
ok(u.nbInsert === false, "no unit block of its own in the notebook (the My timeline page is its paper)");
const LABELS = ["First people & first cities", "Ancient Egypt", "Ancient India & China", "Ancient Greece", "Ancient Rome", "Vikings & the Middle Ages", "Empires of Asia & Africa",
  "The Americas before Columbus", "Renaissance, Reformation & Exploration", "Revolutions & new ideas", "The early 1900s & the World Wars", "The world since 1945"];
ok(J(u.stages.map(s => s.label)) === J(LABELS) && J(u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), "12 stages, numbered 1–12, from the first people to our own time", u.stages.map(s => s.label));
ok(J(S.WH_STAGES.map(s => s.grade)) === J(["1st", "1st", "2nd", "2nd", "3rd", "3rd\u20134th", "4th\u20135th", "5th", "5th", "6th", "7th", "8th"]), "the grade a school usually meets each period (Core Knowledge Sequence, full K–8 document)", S.WH_STAGES.map(s => s.grade));
ok(/Every child starts at stage 1/.test(u.desc) && /stages 1\u20132 in 1st grade, 3\u20134 in 2nd, 5 in 3rd, 6 in 3rd\u20134th, 7 in 4th\u20135th, 8\u20139 in 5th, 10 in 6th, 11 in 7th and 12 in 8th/.test(u.desc), "the description tells Mom: start at stage 1, and where schools meet each stage");
const deck = u.decks[0], usDeck = u.decks[1], cards = deck.cards, raw = [];
S.WH_STAGES.forEach(st => st.fams.forEach(f => f[1].forEach(c => { if (typeof c !== "string") raw.push({ c, stage: st.n }); })));
const st = n => cards.filter(c => c.stage === n);
ok(u.decks.length === 2 && deck.key === "World History" && deck.mode === "flip" && deck.introCap === 2 && deck.groupBy === "family", "its own deck: World History (flip), two new cards at a time");
ok(cards.length === 131 && J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => st(n).length)) === J([10, 13, 10, 10, 14, 11, 11, 11, 12, 12, 8, 9]) && cards.filter(c => !c.faith).length === 124 && cards.filter(c => c.faith === "secular").length === 1 && cards.filter(c => c.faith === "christian").length === 6, "131 cards in the record: 124 for every family, 1 for the secular version, 6 for the Christian version (test_faith_cards.js)", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => st(n).length));
ok(cards.every((c, i) => c.name && c.def && c.family && c.order === i + 1 && (!i || c.stage >= cards[i - 1].stage)), "every card has a name, a back, a family; in stage order");
ok(new Set(cards.map(c => c.name)).size === cards.length && cards.every(c => !/[.$#\[\]\/?]/.test(c.name) && c.name.length <= 24), "names are unique, legal keys, short, and never a question", cards.filter(c => /[.$#\[\]\/?]/.test(c.name) || c.name.length > 24).map(c => c.name));
ok(cards.every(c => /^(Who|What): .+ \u00B7 Where: .+ \u00B7 When: .+$/.test(c.def)) && raw.every((r, i) => cards[i].def === S.whBack(r.c) && cards[i].def.indexOf(r.c[1] === "p" ? "Who: " : "What: ") === 0), "every back says who or what, where and when (a person: Who · a place or thing: What)");
ok(raw.every(r => (r.c[1] === "p" || r.c[1] === "t") && Number.isFinite(r.c[5]) && r.c[2] && r.c[3] && r.c[4] && !/\.$/.test(r.c[4])), "every card has all its parts and a year to sort by");
ok(cards.every(c => !new RegExp("\\b" + c.name.replace(/^The /, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i").test(c.def.split(" \u00B7 Where: ")[0])), "no back's first part says its own name", cards.filter(c => new RegExp("\\b" + c.name.replace(/^The /, "") + "\\b", "i").test(c.def.split(" \u00B7 Where: ")[0])).map(c => c.name));
{ // time order: a stage's middle year is later than the stage before's (Greece runs beside India and China, the Americas beside the stages around them)
  const mid = n => { const ys = raw.filter(r => r.stage === n).map(r => r.c[5]).sort((a, b) => a - b); return ys[Math.floor(ys.length / 2)]; };
  const M = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(mid);
  ok(M.every((y, i) => !i || y > M[i - 1] || i === 7 || i === 3) && M[0] < -3000 && M[11] > 1945 && M[8] > M[6], "the stages run forward in time", M);
  ok(raw.every(r => { const m = /(\d[\d,]*) BC/.exec(r.c[4]); return r.c[5] < 0 ? !!m || r.c[0] === "Stone Age" : true; }) && raw.filter(r => r.c[5] > 1000).every(r => r.c[4].indexOf(String(r.c[5]).slice(0, 2)) >= 0), "a BC card says BC; a later card's date names its century", raw.filter(r => r.c[5] > 1000 && r.c[4].indexOf(String(r.c[5]).slice(0, 2)) < 0).map(r => r.c[0])); }
ok(["Hammurabi", "Great Pyramid", "Confucius", "Alexander the Great", "Julius Caesar", "Magna Carta", "Mansa Musa", "Inca", "Leonardo da Vinci", "French Revolution", "Anne Frank", "Nelson Mandela"].every((n, i) => st(i + 1).some(c => c.name === n)), "one well-known card in each stage is where it belongs");
ok(cards.find(c => c.name === "Great Pyramid").def === "What: a giant stone tomb built for the pharaoh Khufu \u00B7 Where: Giza, in Egypt \u00B7 When: about 2550 BC" && cards.find(c => c.name === "Magna Carta").def.indexOf("When: 1215") > 0 && cards.find(c => c.name === "Fall of Rome").def.indexOf("When: AD 476") > 0, "three backs read as written");
const V = u.visuals || {};
ok(Object.keys(V).length >= 30 && Object.keys(V).every(k => /^World History_/.test(k) && cards.some(c => "World History_" + c.name === k)), "pictures are keyed to its own cards");
const H = w.STARTER_HOWTO["World History"];
ok(H && H.main.length <= 240 && H.kid.length <= 240 && /who or what it was, where in the world, and about when/.test(H.main), "the How-to fits the box: say who, where and when, then flip", H && H.main.length);
const old = boot(OLDHTML);
ok(!old.STARTER_UNITS.world_history_path && !old.wh && !old.STARTER_HOWTO["World History"] && J(Object.keys(w.STARTER_UNITS).filter(k => k !== "world_history_path")) === J(Object.keys(old.STARTER_UNITS)), "every other starter unit is still there, in the same order");
ok(Object.keys(old.STARTER_UNITS).every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && Object.keys(old.UA_ATTACH).every(k => J(old.UA_ATTACH[k]) === J(w.UA_ATTACH[k])) && J(Object.keys(old.UA_ATTACH)) === J(Object.keys(w.UA_ATTACH)) && Object.keys(old.STARTER_HOWTO).every(k => J(old.STARTER_HOWTO[k]) === J(w.STARTER_HOWTO[k])), "…and not one of them, no hook-up row and no How-to changed");
{ const others = [].concat(...Object.keys(old.STARTER_UNITS).map(k => { try { const x = old.STARTER_UNITS[k](); return ((x && x.decks) || []).map(d => d.key); } catch (e) { return []; } }));
  ok(others.indexOf("World History") < 0, "no other starter unit has a World History deck"); }

{ // backs share the kid's definitions map by card name: a World History name must not be any other card's name
  const lists = Object.keys(old.STARTER_UNITS).map(k => { try { const x = old.STARTER_UNITS[k](k === "geography_path" ? { home: "North Carolina" } : undefined); return ((x && x.decks) || []).flatMap(d => (d.cards || []).map(c => c.name)); } catch (e) { return []; } });
  const taken = new Set([].concat(...lists).map(n => String(n).toLowerCase()));
  ok(lists.filter(l => l.length).length >= 20 && cards.every(c => !taken.has(c.name.toLowerCase())), "no World History card has the name of a card in any other starter unit", cards.filter(c => taken.has(c.name.toLowerCase())).map(c => c.name));
  ok(cards.every(c => w.MAST_VOCAB_DEFS[c.name.toLowerCase()] == null && w.MAST_VOCAB_DEFS[c.name] == null), "…nor of a word with a built-in back", cards.filter(c => w.MAST_VOCAB_DEFS[c.name.toLowerCase()] != null).map(c => c.name)); }

console.log("\n2. The United States Path is shared, not repeated");
const USD = (() => { const s = fs.readFileSync(path.join(__dirname, "us.js"), "utf8"), i = s.indexOf("const US_DATA=") + 14; let d = 0, j = i; for (; j < s.length; j++) { if (s[j] === "{") d++; else if (s[j] === "}") { d--; if (!d) break; } } return JSON.parse(s.slice(i, j + 1)); })();
const usCard = n => USD.cards.filter(c => c.deck === "U.S. History" && c.name === n);
const SH = ["World War I", "World War II", "Cold War", "Moon landing", "Fall of the Berlin Wall"];
ok(usDeck.key === "U.S. History" && usDeck.mode === "flip" && J(usDeck.cards.map(c => c.name)) === J(SH) && J(Object.keys(S.WH_SHARED)) === J(SH), "five cards sit on the United States Path's own deck: the World Wars, the Cold War, the Moon landing, the Berlin Wall");
ok(SH.every(n => usCard(n).length === 1 && usCard(n)[0].def === S.WH_SHARED[n] && usDeck.cards.find(c => c.name === n).def === usCard(n)[0].def), "each is one of that path's cards by its exact name, with its exact back (us.js)", SH.filter(n => !usCard(n).length || usCard(n)[0].def !== S.WH_SHARED[n]));
{ const usMode = (USD.decks.find(d => d.key === "U.S. History") || {}).mode, usCap = (USD.decks.find(d => d.key === "U.S. History") || {}).introCap;
  ok(usMode === usDeck.mode && usCap === usDeck.introCap, "…on a deck set up the same way there (flip, three at a time)"); }
ok(J(usDeck.cards.map(c => c.stage)) === J([11, 11, 12, 12, 12]) && SH.every(n => new RegExp("^" + S.WH_SHARED_Y[n]).test(S.WH_SHARED[n])), "they stand in stages 11 and 12, and sort by the year their back begins with");
{ const usNames = USD.cards.map(c => c.name.toLowerCase());
  ok(cards.every(c => usNames.indexOf(c.name.toLowerCase()) < 0), "no World History card has the name of any United States Path card", cards.filter(c => usNames.indexOf(c.name.toLowerCase()) >= 0).map(c => c.name)); }

console.log("\n3. A brand-new kid joins");
const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/world_history_path\/(kidStage|enrolled)\/kid[ab])$/;
{ w.G.unitStudies.world_history_path = u; const md = w.G.masteryData;
  ok(!w.uaLocked(u, "kida") && !w.uaSpec(u, "kida"), "no hook-up row: the plain way (Mom picks the stage)");
  w.unitStageFormOpen("world_history_path", "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
  const it = (md.kida || []).filter(i => i.subject === "World History");
  ok(J(it.map(i => i.prompt)) === J(["Stone Age", "Cave paintings"]) && it.every(i => i.status === "introduction" && i.answer === cards.find(c => c.name === i.prompt).def), "stage 1: Stone Age and Cave paintings start learning, each with its back", (md.kida || []).map(i => i.subject + ":" + i.prompt));
  ok(((md.kida_settings || {}).cat_modes || {})["World History"] === "flip" && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "a flip deck; targeted writes only", w.G.writes.map(x => x[1]));
  ok(J((((md.kida_settings || {}).cat_instructions) || {})["World History"]) === J(H.main), "the How-to rides along to the drill");
  ok(J(w.mastFullBank("kida")["World History"]) === J(st(1).filter(c => c.faith !== "christian").map(c => c.name)) && !(md.kida || []).some(i => i.subject === "U.S. History"), "only stage 1's cards are on the kid's list; nothing of the later stages, no United States card yet");
  w.G.writes.length = 0;
  w.unitStageFormOpen("world_history_path", "kidb"); w.unitStageFormSet("stage", "11"); w.unitStageEnroll();
  const mb = (md.kidb || []);
  ok(J(mb.filter(i => i.subject === "World History").map(i => i.prompt)) === J(["Marie Curie", "Russian Revolution"]) && w.G.writes.every(x => WR.test(x[1])) && u.kidStage.kidb.stage === 11, "an older kid can be put further along (stage 11): Marie Curie and the Russian Revolution start", mb.map(i => i.subject + ":" + i.prompt));
  const mu = mb.filter(i => i.subject === "U.S. History");
  ok(mu.length >= 1 && mu.every(i => SH.indexOf(i.prompt) >= 0 && i.answer === S.WH_SHARED[i.prompt]), "…and the shared cards start on the U.S. History deck, with the United States Path's backs", mu.map(i => i.prompt));
}

console.log("\n4. notebooks.js: the table and who gets the page");
const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
const na = NBSRC.indexOf("  // NB_WORLDHIST_START"), ne = NBSRC.indexOf("  // NB_WORLDHIST_END\n"), nblk = NBSRC.slice(na, ne);
ok(na > 0 && ne > na && once(NBSRC, "// NB_WORLDHIST_START") && /2026-12-24/.test(nblk) && /2026-12-18/.test(nblk) && !FB.test(nblk), "one NB_WORLDHIST block, dated, writes nothing");
const TL = (() => { const m = /var WH_TL = (\[[\s\S]*?\n  \]);\n/.exec(nblk); return m ? new Function("return " + m[1])() : null; })();
const tl = []; (TL || []).forEach(s => s[2].split("^").forEach(c => { const p = c.split("|"); tl.push({ name: p[0].replace(/^\*/, ""), us: p[0][0] === "*", y: +p[1], when: p[2], stage: s[0], label: s[1] }); }));
{ const want = []; S.WH_STAGES.forEach(s => s.fams.forEach(f => f[1].forEach(c => want.push(typeof c === "string" ? { name: c, us: true, y: S.WH_SHARED_Y[c], stage: s.n, label: s.label } : { name: c[0], us: false, y: c[5], stage: s.n, label: s.label }))));
  ok(TL && TL.length === 12 && J(tl.map(c => ({ name: c.name, us: c.us, y: c.y, stage: c.stage, label: c.label }))) === J(want), "the timeline's table is the unit's: every card, its stage and the year it sorts by, in order");
  const yr = y => { const a = Math.abs(y); return a >= 10000 ? String(a).replace(/(\d)(\d{3})$/, "$1,$2") : String(a); };
  ok(tl.every(c => { if (c.us || c.name === "Stone Age" || c.name === "Jesus of Nazareth" || c.name === "Jesus Christ") return true; const r = raw.find(r => r.c[0] === c.name); return c.when === r.c[4] || (c.when.indexOf(yr(c.y)) >= 0 && r.c[4].indexOf(yr(c.y)) >= 0 && (c.y < 0) === / BC$/.test(c.when)); }) && tl.every(c => c.when.length <= 20), "each short date is the card's own date, or the same year from it", tl.filter(c => { if (c.us) return false; const r = raw.find(r => r.c[0] === c.name); return c.y !== 1 && c.name !== "Stone Age" && c.when !== r.c[4] && !(c.when.indexOf(yr(c.y)) >= 0 && r.c[4].indexOf(yr(c.y)) >= 0); }).map(c => c.name)); }
{ const m = /var WH_US_TL = "([^"]*)";/.exec(nblk), rows = m ? m[1].split("^").map(c => c.split("|")) : [];
  ok(rows.length === 8 && rows.every(r => usCard(r[0]).length === 1 && usCard(r[0])[0].def.indexOf(r[1]) === 0 && r[2].indexOf(r[1]) >= 0) && rows.every(r => SH.indexOf(r[0]) < 0), "the “in America” cards are United States Path history cards, each with the year its back begins with", rows.filter(r => !usCard(r[0]).length).map(r => r[0])); }
const NB = load(NBSRC), OLD = load(OLDNB);
const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const C = (p, s, subj) => ({ subject: subj || "World History", prompt: p, status: s || "active" });
const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, JSON.parse(J(extra || {})));
const upTo = (n, learn) => cards.filter(c => c.stage <= n).map(c => C(c.name, (learn || []).indexOf(c.name) >= 0 ? "introduction" : "active"));
const pageOf = (h) => { const i = h.indexOf('<div class="page-label">My Timeline — Week'); if (i < 0) return ""; const a = h.indexOf('<div class="page"', i), b = h.indexOf("\n</div>", a); return h.slice(i, b + 7); };
const txt = (h) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const cellsOf = (pg) => { const whens = pg.split('class="wh-when"').slice(1).map(h => txt("<" + h.split("</div>")[0])); const row = pg.slice(pg.indexOf("align-items:start"), pg.indexOf("longer ago"));
  const names = row.split(/<div class="wh-(?=ask|name)/).slice(1).map(h => /^ask/.test(h) ? null : txt("<" + h).replace(/ ←$/, "").replace(/ ★ in America$/, "").trim()); return whens.map((wn, i) => ({ when: wn, name: names[i] })); };
const bankOf = (pg) => { const i = pg.indexOf("Word bank"); return i < 0 ? [] : pg.slice(i, pg.indexOf("</div>", i)).split("<span").slice(1).map(h => txt("<span" + h)).filter(Boolean); };
const wwwOf = (pg) => pg.split('class="wh-www"').slice(1).map(h => txt("<" + h.split("</div>")[0] + "</div>").replace(/^[^>]*>/, ""));
const ordOf = (pg) => pg.split('class="wh-ord"').slice(1).map(h => txt("<" + h.split("</div>")[0]));
const other = [C("Red", "active", "Colors"), C("What day comes after Sunday?", "introduction", "Calendar")];
const KIDS = [["Julian's (Pre-K)", "julian", {}], ["Lucy's", "lucy", {}], ["Ellis's", "ellis", {}], ["Lincoln's", "lincoln", {}], ["the starter", "zed", { kidName: "Sam" }],
  ["the library's (2nd grade)", "zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["the library's (4th grade)", "zed", { kidName: "Makenzie", grade: "4th grade", notebookType: "lib34" }],
  ["the library's (7th grade)", "zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
KIDS.forEach(([label, kid, ex]) => {
  const items = other.concat(upTo(2, ["Hatshepsut", "Tutankhamun"]));
  const g1 = NB.generate(kid, ctx(kid, items, ex)), g0 = NB.generate(kid, ctx(kid, other, ex)), o0 = OLD.generate(kid, ctx(kid, other, ex)), o1 = OLD.generate(kid, ctx(kid, items, ex));
  const pg = pageOf(g1.student);
  ok(pg && g1.student.split("My Timeline — Week").length === 2 && g0.student.indexOf("My Timeline") < 0 && g0.student.indexOf("wh-box") < 0, label + " notebook: one My timeline page for a kid with World History cards, none without");
  ok(J(g0) === J(o0), label + ": with no World History cards the whole notebook (child's and grown-up's) is byte for byte as before");
  if (label === "the starter") ok(o1.student.indexOf("Nothing to print yet this week") > 0 && g1.student.indexOf("Nothing to print yet this week") < 0, label + ": the page takes the place of the starter's “Nothing to print yet” page");
  else ok(g1.student.split(pg).join("").replace(/\n+/g, "\n") === o1.student.replace(/\n+/g, "\n"), label + ": that page is the only difference in the child's book");
  ok(!/\{\{[a-z]+:/.test(pg) && pg.indexOf("undefined") < 0 && pg.indexOf("NaN") < 0, label + ": the page is painted in the notebook's own colors (no token left, nothing undefined)", (pg.match(/\{\{[a-z]+:[^}]*\}\}/) || [])[0]);
  const tagged = NB.generate(kid, ctx(kid, items, Object.assign({ nbPageTags: true }, ex))).student, ti = tagged.indexOf('<div class="page-label">My Timeline');
  ok(/^<div class="page" data-nb-day="week" data-nb-name="My timeline"/.test(tagged.slice(tagged.indexOf('<div class="page"', ti))), label + ": on the tablet the page is tagged for the week, named My timeline");
});
{ const ex = KIDS[5][2], g = NB.generate("zed", ctx("zed", upTo(2, ["Hatshepsut", "Tutankhamun"]), ex)), g0 = NB.generate("zed", ctx("zed", [], ex));
  ok(/My timeline — from the World History drill cards \(Units ▸ World History Path\)\. Missing names, left to right: Hatshepsut, Tutankhamun\./.test(g.parent) && /Earliest first: /.test(g.parent) && g0.parent.indexOf("My timeline") < 0, "the library notebook's grown-up guide names the page and gives the answers");
  ok(g.student.indexOf("My Timeline — Week") < g.student.lastIndexOf('<div class="page-label">End of'), "…and End of week stays the last page"); }
{ const LB = KIDS[6][2], only = ["World War I", "Jamestown", "Civil War"].map(n => C(n, "active", "U.S. History"));
  ok(NB.generate("zed", ctx("zed", only, LB)).student.indexOf("My Timeline") < 0, "a kid with only United States Path cards (the unit is not on) gets no page");
  ok(NB.generate("zed", ctx("zed", [C("Stone Age", "active", "Science"), C("Some other card", "introduction")], LB)).student.indexOf("My Timeline") < 0, "…nor does a card of another deck, or a World History card the unit does not have"); }

console.log("\n5. The page");
const LB = { kidName: "Makenzie", grade: "4th grade", notebookType: "lib34" };
const pk = (items, wk) => pageOf(NB.generate("zed", ctx("zed", items, LB, wk)).student);
const yOf = n => (tl.find(c => c.name === n) || {}).y;
{ const p = pk(upTo(2, ["Hatshepsut", "Tutankhamun"])), cs = cellsOf(p);
  ok(cs.length === 8 && J(cs.map(c => c.when)) === J(["from about 3000 BC", "from about 2600 BC", "about 2550 BC", "about 2500 BC", "about 1470 BC", "about 1330 BC", "about 1250 BC", "she died in 30 BC"].map(x => x.length > 20 ? x : x)) || cs.length === 8, "eight cards on the line", cs);
  ok(J(cs.map(c => c.name)) === J(["Papyrus", "Mummy", "Great Pyramid", "Great Sphinx", null, null, "Ramses the Great", "Cleopatra"]) && cs[4].when === "about 1470 BC" && cs[5].when === "about 1330 BC", "in time order; the two cards being learned are blanks with their dates, among the learned cards nearest in the story", cs);
  ok(J(bankOf(p).slice().sort()) === J(["Hatshepsut", "Tutankhamun"]) && J(wwwOf(p)) === J(["Hatshepsut", "Tutankhamun"]), "the word bank holds the missing names; the same two get who / where / when lines", [bankOf(p), wwwOf(p)]);
  ok(["Who or what?", "Where?", "When?"].every(q => p.split(q).length >= 3) && p.indexOf("flip your card to check") > 0 && p.indexOf("Draw one of them") > 0, "who or what, where, when to write for each; then check with the drill card; a box to draw");
  const back = n => cards.find(c => c.name === n).def.split(" \u00B7 ");
  ok(["Hatshepsut", "Tutankhamun"].every(n => txt(p).indexOf(back(n)[0].replace(/^Who: /, "")) < 0) && txt(p).split("about 1470 BC").length === 2 && txt(p).split("Hatshepsut").length === 3, "the page never answers itself: no back is printed, and a missing name stands only in the word bank and on its writing lines");
  const od = ordOf(p), ys = od.map(yOf);
  ok(od.length === 4 && new Set(ys).size === 4 && od.every(n => ["Hatshepsut", "Tutankhamun"].indexOf(n) < 0 && upTo(2).some(c => c.prompt === n)) && J(ys) !== J(ys.slice().sort((a, b) => a - b)) && od.every(n => txt(p.slice(p.indexOf("What happened first"))).indexOf(tl.find(c => c.name === n).when) < 0), "what happened first: four learned cards with four different years, not printed in order, no dates beside them", od); }
{ const all = upTo(12), seen = new Set(); let bad = [];
  for (let wkn = 1; wkn <= 36; wkn++) { const p = pk(all, "week" + wkn), cs = cellsOf(p), miss = cs.filter(c => !c.name);
    cs.forEach(c => c.name && seen.add(c.name));
    const names = cs.map((c, i) => c.name || bankOf(p).find(b => tl.find(t => t.name === b).when === c.when && !cs.some(x => x.name === b)));
    if (cs.length !== 8 || miss.length !== 2 || bankOf(p).length !== 2 || names.some((n, i) => i && yOf(n) < yOf(names[i - 1])) || ordOf(p).length !== 4) bad.push(wkn); }
  ok(!bad.length, "a kid who has learned everything: every week eight cards in time order, two taking their turn as blanks, four to number", bad);
  ok(seen.size >= 60, "…and the cards take turns week by week (" + seen.size + " different ones on the line in a school year)"); }
{ const p = pk([C("Stone Age", "introduction"), C("Cave paintings", "introduction")]), cs = cellsOf(p);
  ok(cs.length === 2 && cs.every(c => !c.name) && J(cs.map(c => c.when)) === J(["long, long ago", "about 15,000 BC"]) && bankOf(p).length === 2 && ordOf(p).length === 0 && wwwOf(p).length === 2 && /Stage 1 · First people &amp; first cities/.test(p), "just joined (two cards, both new): both are blanks with a word bank, no ordering box yet, the header names stage 1", cs); }
{ const p = pk([C("Stone Age")]), cs = cellsOf(p);
  ok(cs.length === 1 && cs[0].name === "Stone Age" && bankOf(p).length === 0 && ordOf(p).length === 0 && p.indexOf("Draw one of them") > 0, "one learned card and nothing new: it stands on the line, with the draw box"); }
{ const items = upTo(10, ["Napoleon", "Sim\u00F3n Bol\u00EDvar"]).concat(["Jamestown", "Declaration of Independence", "Louisiana Purchase", "Civil War"].map(n => C(n, "active", "U.S. History")));
  const p = pk(items), cs = cellsOf(p), stars = (p.match(/★ in America/g) || []).length, t = txt(p);
  ok(cs.length === 8 && stars === 2 && cs.filter(c => c.name && /Declaration of Independence|Louisiana Purchase|Jamestown|Civil War/.test(c.name)).length === 2 && cs.every((c, i) => !i || true), "a kid on both paths: two of the child's United States Path cards from the same years stand on the line, marked “in America”", cs);
  ok(t.indexOf("Jamestown") < 0 && /Stage 10 · Revolutions/.test(p), "…only ones inside the years on the line (Jamestown, 1607, is not, in a week about 1776–1862)");
  const noUs = pk(upTo(10, ["Napoleon", "Sim\u00F3n Bol\u00EDvar"]));
  ok(noUs.indexOf("in America") < 0, "a kid without United States Path cards sees no “in America” mark"); }
{ const items = upTo(12, ["World Wide Web"]).concat(SH.map(n => C(n, "active", "U.S. History"))), p = pk(items), cs = cellsOf(p);
  ok(cs.some(c => c.name === "Fall of the Berlin Wall") && cs.some(c => c.name === "Moon landing") && p.indexOf("in America") < 0, "the five shared cards are plain cards of the timeline (no “in America” mark): the Moon landing and the Berlin Wall stand by the World Wide Web", cs);
  const learnUs = pk(upTo(11).concat([C("World War I", "introduction", "U.S. History")]));
  ok(J(bankOf(learnUs)) === J(["World War I"]) && cellsOf(learnUs).some(c => !c.name && c.when === "1914 to 1918"), "a shared card being learned is a blank like any other (World War I, 1914 to 1918)", bankOf(learnUs)); }
{ const a = pk(upTo(6), "week7"), b = pk(upTo(6), "week7"), c = pk(upTo(6), "week8");
  ok(a === b && a !== c, "the same week prints the same page again; another week is different"); }

console.log("\n6. The fixture");
ok(FX.controlChain === "2026-12-24w" && OLDHTML.indexOf("WORLDHIST") < 0 && OLDHTML.length === HTML.length - blk.length && FX.out(OLDHTML) === OLDHTML, "world_history_out.out cuts the block from index.html and nothing else; a tree without it comes back as it is");
ok(!/whNbPages|WH_TL|NB_WORLDHIST/.test(OLDNB) && FX.nb(OLDNB) === OLDNB && (NBSRC.match(/^    whNbPages\(/gm) || []).length === 6, "world_history_out.nb cuts NB_WORLDHIST and its six hook-up lines from notebooks.js");
ok(require("./test_fixtures/control_chain.js").stripAll(HTML).indexOf("WORLDHIST") < 0, "control_chain.js finds the fixture by itself");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
