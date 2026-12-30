// 👀 PCGATE — a parent's-choice topic goes in only after a parent has SEEN its cards and said yes. Her rule 2026-12-28
// ("those should never go in unless a parent has actually seen them and said, yes, please add. And they've actually seen
// what it says" · "It doesn't need to be every card, but just the ones that need to be reviewed" · "If there's some coming
// up, there needs to be an alert so she knows to read them and the notebooks wouldn't get held up waiting").
// Made-up kids only; a pretend database that records every write. Run: node test_pcgate.js
//   1. index.html: one PCGATE block, dated, with its notes; the fixture takes it out
//   2. which stages it holds (every stage that says "a parent's choice"), and which cards are shown for a look
//   3. the gate: no start hands out a card of one without that child's yes; no button offers one
//   4. a pretend family: one topic yes, one saved for later, one no thank you; the taps; what is written
//   5. a yes given early waits and goes in by itself; changed words ask again; Dad reads, Mom answers
//   6. ＋ Add the new stages and a check-up over several stages leave these cards out
//   7. every start in the app goes through the gate; the notebooks print only cards a child holds
//   8. the four regular history cards a family may leave out: in by default, a note, Leave out / Put back
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FIX = require("./test_fixtures/pcgate_out.js");
const OLDHTML = FIX.out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const A = "// PCGATE_START", B = "// PCGATE_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const HS = "health_safety_path", SCI = "science_starters", GEO = "geography_path";

// the app's unit code from the tree (the ready-made units through the health unit), the few later functions the gate wraps,
// and, when the tree has it, the gate itself
function boot(src) {
  const end = src.indexOf("// HSPATH_END");
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), end);
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys", "ftPlain", "ftIsFactCard", "ftBlank", "keepScroll", "ckSpanCards", "ckLessonOrder"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const f0 = src.indexOf("const FT_MIN_BACK"), FT = src.slice(f0, src.indexOf("// PURE: the fact as plain text"));
  const a = src.indexOf(A), mine = a < 0 ? "" : src.slice(a, src.indexOf(B));
  const G = { writes: [], masteryData: {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" }, asked: [], toasts: [], mom: true, dad: false, sheet: null };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, remove() { G.writes.push(["remove", p]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return G.mom; } function _kioskD(){ return G.dad; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} function renderAll(){} const HA_LS={ setItem(){} };
    const document={ getElementById:(id)=>id==="pcg-sheet"?G.sheet:G.content, querySelector:()=>null, createElement:()=>({ setAttribute(){}, innerHTML:"" }), body:{ appendChild(el){ G.sheet=el; el.parentNode={ removeChild(){ G.sheet=null; } }; } } };
    function ldPin(){ return null; } function subjName(k,s){ return s; } function confirm(m){ G.asked.push(m); return true; }
    function nbLevelGrade(){ return null; } function gwShowToast(m){ G.toasts.push(m); }
    let masteryKid="kida"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={}; const ROSTER=["kida","kidb","kidc"]; let _haUnitsReady=true,_haMastReady=true;
    function ugpCardHtml(kid){ return "<i>ugp</i>"; } function mdCardKidsToday(){ return "<i>spot</i>"; }
    ${CMAP}
    ${FT}
    ${GATE}
    ${block}
    ${mine}
    return { STARTER_UNITS, apply:(u,k,n)=>_ustApply(u,k,n,"","",""), unitStageFormOpen:(a,b)=>unitStageFormOpen(a,b), unitStageFormSet:(a,b)=>unitStageFormSet(a,b), unitStageEnroll:()=>unitStageEnroll(), unitStageStatus:(u,k)=>unitStageStatus(u,k),
      unitStageMoveUp:(a,b,c,d)=>unitStageMoveUp(a,b,c,d), sides:(u,k)=>{ const st=unitStageStatus(u,k); return geocSides(u,(u.kidStage||{})[k]||{},st.next,k,st.side).map(s=>s.n); },
      rows:(u,r)=>_unitStageRowsHtml(u,r), suPlan:(id)=>suPlan(id), span:(u,s)=>ckSpanCards(u,s), cards:(u,n)=>_ustCards(u,n), momDay:()=>saMomDayHtml(), spot:()=>mdCardKidsToday(), nbCard:(k)=>ugpCardHtml(k),
      P: (typeof pcgIs==="function") ? { is:pcgIs, title:pcgTitle, sig:pcgSig, ans:pcgAns, ok:pcgOk, topics:pcgTopics, waiting:pcgWaiting, open:pcgOpen, close:pcgClose, yes:pcgYes, no:pcgNo, undo:pcgUndo, later:pcgLaterTap, toggle:pcgToggle, more:pcgMore, laterList:pcgLaterList, sheet:()=>pcgSheet, html:()=>pcgSheetHtml(), needs:pcgNeedsLook, plain:PCG_PLAIN, cardsOf:pcgCards, held:pcgHeld, optRows:pcgOptRows, leave:pcgLeave, optional:PCG_OPTIONAL, note:PCG_OPT_NOTE } : null };`)(G, db);
  w.G = G; return w;
}
const mk = (w, ids) => { ids.forEach(id => { const u = w.STARTER_UNITS[id]({}); w.G.unitStudies[id] = JSON.parse(J(u)); }); return w; };
const text = (h) => String(h).replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/\s+/g, " ").trim();

console.log("\n1. index.html");
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// PLANPATH_END\n" + A) > 0, "one PCGATE block, right after PLANPATH_END");
ok(/2026-12-28/.test(blk) && /NOTES_app_blocks\.md § PCGATE/.test(blk) && /never go in unless a parent has\n?\/?\/? ?actually seen them/.test(blk.replace(/\n\/\/ /g, " ")) && HTML.indexOf("\u{1F500}") < 0, "dated, in her words, with the notes pointer; no 🔀");
ok(/## PCGATE/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
const H_US = require("./test_fixtures/us_start_out.js").out(HTML);   // 🇺🇸 USSTART asks for this block's stay-in list by name and is taken out with it
ok(H_US.slice(0, H_US.indexOf(A)) + H_US.slice(H_US.indexOf(B) + B.length) === OLDHTML && !/PCGATE|PCG_|\bpcg[A-Z]/.test(OLDHTML) && FIX.out(OLDHTML) === OLDHTML && typeof FIX.controlChain === "string", "the block is the only change to index.html; the fixture takes it out and opts in to the control chain");
{ const code = blk.replace(/^\/\/.*$/gm, ""), refs = code.match(/db\.ref\([^)]*\)\.[a-z]+\(/g) || [];
  ok(refs.length === 4 && refs.slice(0, 2).every(r => /unitStudies\/"\+unitId\+"\/pcgAns\/"\+kid\+"\/s"\+n\)\.(set|remove)\($/.test(r)) && refs.slice(2).every(r => /pcgOut\/"\+kid\+"\/"\+key\)\.(set|remove)\($/.test(r)) && (code.match(/db&&!_dryRun\(\)/g) || []).length === 3, "its own writes: a targeted set or remove of unitStudies/<unit>/pcgAns/<kid>/s<stage> and of unitStudies/<unit>/pcgOut/<kid>/<card>, each only when db && !_dryRun()", refs);
  ok(!/health_safety|science_starters|geography_path|united_states/.test(code), "no unit is named in the block: a stage is held by what its label says"); }

const w = mk(boot(HTML), [HS, SCI, GEO]), P = w.P, G = w.G, US = G.unitStudies;
const old = mk(boot(OLDHTML), [HS, SCI, GEO]);

console.log("\n2. Which stages, which cards");
const found = []; Object.keys(w.STARTER_UNITS).forEach(id => { let u = null; try { u = w.STARTER_UNITS[id]({}); } catch (e) { u = null; } if (!u || !Array.isArray(u.stages)) return; u.stages.forEach(s => { if (P.is(u, s.n)) found.push(id + ":" + s.n); if (/parent(’|')s[ -]choice/i.test(s.label || "") !== P.is(u, s.n) && s.pick !== "parent choice") found.push("MISMATCH " + id + ":" + s.n); }); });
const KNOWN = [HS + ":7", HS + ":8", HS + ":9", HS + ":15", HS + ":20", HS + ":21", SCI + ":42", SCI + ":43", GEO + ":27"];
ok(KNOWN.every(k => found.indexOf(k) >= 0) && !found.some(f => /MISMATCH/.test(f)), "every stage of every ready-made unit that says “a parent’s choice” is held: Health 7, 8, 9, 15, 20, 21 · Science 42, 43 · Geography 27 (+ any written since)", found);
ok(found.every(f => { const [id, n] = f.split(":"); const u = w.STARTER_UNITS[id]({}); return u.stages.find(s => s.n === Number(n)).sideOnly === true; }), "each is a stage the path never walks into by itself (sideOnly)");
ok(!P.is(US[HS], 16) && !P.is(US[HS], 6) && !P.is(US[GEO], 22) && !P.is(US[SCI], 41) && !P.is(US[HS], 99), "an ordinary stage is not held (Health 6 and 16, Geography 22, Science 41)");
{ const m = /\{n:16,label:"(Hard chapters of American history \(a parent\\u2019s choice\))",weeklyFrom:0,openFrom:11,sideOnly:true\}/.exec(HTML), lab = m ? JSON.parse('"' + m[1] + '"') : "";
  const fake = { id: "x", stages: [{ n: 15, label: "Civil rights years" }, { n: 16, label: lab, sideOnly: true, openFrom: 11 }], decks: [{ key: "D", cards: [{ name: "Ku Klux Klan", def: "d", stage: 16, order: 1 }, { name: "a", def: "b", stage: 15, order: 2 }] }] };
  ok(!!m && P.is(fake, 16) && !P.is(fake, 15) && w.apply(fake, "kida", 16) === null && P.needs(fake.decks[0].cards[0]) && P.title(fake, 16) === "Hard chapters of American history", "the United States Path's Stage 16, Hard chapters of American history, is held by its label, and every card of it is shown for a look", lab); }
ok(P.title(US[HS], 20) === "When someone is in real danger (7th up)" && P.title(US[HS], 7) === "My body belongs to me" && P.title(US[GEO], 27) === "World religions" && P.title(US[SCI], 43) === "Earth’s history (8th)", "a topic's name drops the “a parent’s choice” note", [P.title(US[HS], 20), P.title(US[HS], 7), P.title(US[GEO], 27), P.title(US[SCI], 43)]);
{ const all = {}; KNOWN.forEach(k => { const [id, n] = k.split(":"); P.cardsOf(US[id], Number(n)).forEach(c => { all[c.name] = k; }); });
  ok(P.plain.length === new Set(P.plain).size && P.plain.every(n => all[n]), "every card listed as ordinary is a card of a parent's-choice stage (no stale name)", P.plain.filter(n => !all[n]));
  const cnt = KNOWN.map(k => { const [id, n] = k.split(":"); const cs = P.cardsOf(US[id], Number(n)); return cs.filter(P.needs).length + "/" + cs.length; });
  ok(J(cnt) === J(["8/14", "8/10", "7/10", "8/11", "12/12", "12/12", "11/22", "12/22", "11/26"]), "cards shown for a look / cards in the topic: 8/14 · 8/10 · 7/10 · 8/11 · 12/12 · 12/12 · 11/22 · 12/22 · 11/26", cnt);
  ok(P.needs({ name: "a card written next year" }), "a card nobody has listed as ordinary is shown for a look");
  const HARD = /suicid|self-harm|sextortion|private picture|puberty|private parts|evolution|common ancestor|billion years|big bang|Son of God|prophet/i;
  const hid = []; KNOWN.forEach(k => { const [id, n] = k.split(":"); P.cardsOf(US[id], Number(n)).forEach(c => { if (!P.needs(c) && HARD.test(c.name + " " + c.def)) hid.push(c.name); }); });
  ok(!hid.length, "no ordinary card carries one of the hard words", hid); }

console.log("\n3. The gate");
const md = G.masteryData;
const start = (o, id, kid, n) => { o.unitStageFormOpen(id, kid); o.unitStageFormSet("stage", n); o.unitStageEnroll(); };
const stage = (id, kid, o) => { const ks = ((o || w).G.unitStudies[id].kidStage || {})[kid]; return ks ? ks.stage : null; };
const holds = (kid, id, n, o) => { o = o || w; const m = o.G.masteryData, have = {}; (m[kid] || []).forEach(i => { have[i.subject + "|" + i.prompt] = 1; }); (m[kid + "_custom_items"] || []).forEach(b => { have[b.cat + "|" + b.name] = 1; }); return o.cards(o.G.unitStudies[id], n).filter(c => have[c._dk + "|" + c.name]).length; };
start(w, HS, "kida", 16); start(old, HS, "kida", 16);
ok(stage(HS, "kida") === 16 && holds("kida", HS, 16) === 18, "a made-up 7th grader starts the health unit on Stage 16");
ok(J(old.sides(old.G.unitStudies[HS], "kida")) === J([7, 8, 9, 15, 20, 21]) && J(w.sides(US[HS], "kida")) === J([]), "before: six “or ➡ Stage …” buttons by name alone. Now: none is offered as a stage to start", w.sides(US[HS], "kida"));
{ const row = w.rows(US[HS], ["kida"]), row0 = old.rows(old.G.unitStudies[HS], ["kida"]);
  ok(/or \u27A1 Stage 20/.test(row0) && !/or \u27A1 Stage (7|8|9|15|20|21)\b/.test(row) && /pcgOpen\('kida'\)/.test(row) && /A parent’s choice \(6 wait\)/.test(text(row)), "the child's row on Units: the six buttons are gone, one 👀 A parent's choice (6 wait) button opens the sheet", text(row).slice(0, 400)); }
{ const before = J(md), n0 = G.writes.length; G.asked.length = 0;
  [7, 8, 9, 15, 20, 21].forEach(n => w.unitStageMoveUp(HS, "kida", undefined, n));
  ok(J(md) === before && G.writes.length === n0 && stage(HS, "kida") === 16 && !G.asked.length, "the old door (➡ to a named side stage) starts nothing and asks nothing");
  ok([7, 8, 9, 15, 20, 21].every(n => w.apply(US[HS], "kida", n) === null) && J(md) === before && w.apply(US[SCI], "kida", 42) === null && w.apply(US[GEO], "kida", 27) === null, "the unit's own start hands out no card of any of them (Health, Science, Geography)");
  old.unitStageMoveUp(HS, "kida", undefined, 20);
  ok(stage(HS, "kida", old) === 20 && holds("kida", HS, 20, old) === 12, "(the tree without the gate does start Stage 20 on that tap, so the gate is what stops it)"); }
{ G.toasts.length = 0; const n0 = G.writes.length; start(w, HS, "kidz", 7);
  ok(stage(HS, "kidz") === null && G.writes.length === n0 && G.toasts.length === 1 && /parent’s choice/.test(G.toasts[0]) && !md.kidz, "the Start form refuses to start a new child right on one, and says where its cards are", G.toasts);
  start(old, HS, "kidz", 7); ok(stage(HS, "kidz", old) === 7, "(without the gate the Start form starts it)"); }
{ G.mom = false; const n0 = G.writes.length, t = P.topics("kida").find(x => x.n === 20);
  ok(P.yes(HS, "kida", 20, t.sig) === false && G.writes.length === n0 && P.ans(US[HS], "kida", 20) === "", "a device that is not Mom's cannot say yes"); G.mom = true; }

console.log("\n4. A pretend family: one yes, one saved for later, one no thank you");
{ const T = P.topics("kida");
  ok(J(T.map(t => t.n + t.when + t.state)) === J(["7openask", "8openask", "9openask", "15openask", "20openask", "21openask"]) && T.every(t => t.unitId === HS), "Kida's topics: the six of the health unit, all open to a child on Stage 16, all waiting", T.map(t => t.n + t.when + t.state));
  const md0 = w.momDay(), tx = text(md0);
  ok(/Kida : 6 topics that are a parent’s choice wait for your look\./.test(tx.replace("Kida:", "Kida :")) && /pcgOpen\('kida'\)/.test(md0) && !/Kidb/.test(tx), "Mom's Day says so for Kida only, with one button", tx);
  let taps = 0;
  P.open("kida"); taps++;
  ok(P.sheet() && P.sheet().open === HS + "|7" && G.sheet && /pcg-box/.test(G.sheet.innerHTML), "tap 1 opens the sheet with the first waiting topic's cards already showing");
  P.toggle(HS, 20); taps++;
  const h20 = P.html(), t20 = text(h20), c20 = w.cards(US[HS], 20);
  ok(c20.every(c => t20.indexOf(c.name) >= 0 && t20.indexOf("Answer: " + c.def) >= 0) && /Every card of this topic, to read first/.test(t20), "tap 2 opens “When someone is in real danger”: all 12 cards with their answers are on the screen");
  ok(h20.indexOf(c20[11].name) < h20.indexOf("Yes, please add for Kida") && /pcgYes\('health_safety_path','kida',20,'12-[a-z0-9]+'\)/.test(h20) && (h20.match(/pcgYes\(/g) || []).length === 1, "“Yes, please add for Kida” sits under the last card, and it is the only yes on the screen (the open topic's)");
  const n0 = G.writes.length, ks0 = J(US[HS].kidStage.kida);
  ok(P.yes(HS, "kida", 20, T.find(t => t.n === 20).sig) === true, "tap 3: Yes, please add"); taps++;
  const wr = G.writes.slice(n0);
  ok(wr[0][0] === "set" && wr[0][1] === "unitStudies/" + HS + "/pcgAns/kida/s20" && wr[0][2].a === "yes" && wr[0][2].sig === P.sig(US[HS], 20) && wr[0][2].ts > 0, "the yes is saved for this child and this topic, with the fingerprint of the words she saw", wr[0]);
  ok(holds("kida", HS, 20) === 12 && (md.kida || []).filter(i => i.status === "introduction").length === 2 && (md.kida || []).filter(i => c20.some(c => c.name === i.prompt)).length === 0 && J(US[HS].kidStage.kida) === ks0 && stage(HS, "kida") === 16, "its 12 cards are Kida's now, waiting their turn behind the two cards Kida is learning (the new-cards-at-a-time number is kept), and Kida's place on the path has not moved");
  ok(wr.slice(1).every(x => /^mastery\/kida(_custom_items|_settings\/[a-z_]+)?$/.test(x[1]) || x[1] === "unitStudies/" + HS + "/kidStage/kida" || x[1] === "unitStudies/" + HS + "/enrolled/kida") && J(wr.find(x => x[1] === "unitStudies/" + HS + "/kidStage/kida")[2]) === ks0, "the other writes are the unit's own start writes for Kida; the stage record is written back as it was", wr.map(x => x[1]));
  ok([7, 8, 9, 15, 21].every(n => holds("kida", HS, n) === 0 && P.ans(US[HS], "kida", n) === ""), "one topic only: no other topic got a yes or a card");
  ok(P.sheet().open === HS + "|7", "the sheet moves on to the next waiting topic by itself");
  P.toggle(HS, 21); taps++; const n1 = G.writes.length; P.later(); taps++;
  ok(G.writes.length === n1 && P.ans(US[HS], "kida", 21) === "" && holds("kida", HS, 21) === 0 && P.topics("kida").find(t => t.n === 21).state === "ask", "“Later” on Pressure, pictures and dating saves nothing: it keeps waiting, and it stays on the alert");
  P.toggle(HS, 15); taps++; const n2 = G.writes.length;
  ok(P.no(HS, "kida", 15, P.sig(US[HS], 15)) === true, "“No thank you” on When a worry is too big"); taps++;
  ok(G.writes.length === n2 + 1 && G.writes[n2][1] === "unitStudies/" + HS + "/pcgAns/kida/s15" && G.writes[n2][2].a === "no" && holds("kida", HS, 15) === 0 && w.apply(US[HS], "kida", 15) === null, "the no is one write; no card goes in, and the gate stays shut for it");
  ok(taps === 7, "taps for the three: open the sheet 1 · yes 2 · later 2 · no thank you 2 = 7", taps);
  const S = J(P.topics("kida").map(t => t.n + t.state));
  ok(S === J(["7ask", "8ask", "9ask", "15no", "20added", "21ask"]), "after: 20 added, 15 no thank you, the rest still waiting", S);
  ok(/Kida : 4 topics/.test(text(w.momDay()).replace("Kida:", "Kida :")), "Mom's Day now counts 4 (the no is not asked again, the yes is done)", text(w.momDay()));
  const hh = text(P.html());
  ok(/Waiting for your look \(4\)/.test(hh) && /Answered \(2\)/.test(hh) && /\u2713 Added/.test(hh) && /No thank you/.test(hh), "the sheet lists 4 waiting and 2 answered");
  const card = w.nbCard("kida"), ct = text(card);
  ok(/6 topics in Kida’s units/.test(ct) && /4 wait for your look/.test(ct) && /1 yes/.test(ct) && /1 no thank you/.test(ct) && /pcgOpen\('kida'\)/.test(card) && /ugp/.test(card) && w.nbCard("kidq").replace("<i>ugp</i>", "") === "", "the Notebook tab card for Kida: 6 topics, 4 wait, 1 yes, 1 no thank you; a child with no such unit has no card", ct);
  // another child is untouched
  start(w, HS, "kidb", 16);
  ok(w.apply(US[HS], "kidb", 20) === null && holds("kidb", HS, 20) === 0 && P.topics("kidb").find(t => t.n === 20).state === "ask", "one child only: Kida's yes does nothing for Kidb");
  // take back the no
  const n3 = G.writes.length; P.undo(HS, "kida", 15);
  ok(G.writes.length === n3 + 1 && G.writes[n3][0] === "remove" && P.topics("kida").find(t => t.n === 15).state === "ask", "“Take my answer back” on the no is one remove; the topic waits again");
  const n4 = G.writes.length; P.undo(HS, "kida", 20);
  ok(G.writes.length === n4 && holds("kida", HS, 20) === 12, "a topic already added has nothing to take back (its cards are the child's)"); }
{ // the unit's path goes on by itself, never into a topic
  const st = w.unitStageStatus(US[HS], "kida");
  ok(st.next && st.next.n === 17 && !st.side, "nothing waits on a topic: ➡ for Kida is Stage 17, as it was", st.next && st.next.n); }

console.log("\n5. Early yes · changed words · Dad");
{ start(w, SCI, "kidc", 36);
  const T = P.topics("kidc");
  ok(J(T.map(t => t.n + t.when + t.state)) === J(["42soonask", "43soonask"]), "a child on Science Stage 36 (the topics open from 37): both are “coming up”", T.map(t => t.n + t.when + t.state));
  ok(/Kidc : 2 topics that are a parent’s choice wait for your look \(coming up\)/.test(text(w.momDay()).replace("Kidc:", "Kidc :")), "the alert says they are coming up", text(w.momDay()));
  P.open("kidc"); const h = text(P.html());
  ok(/The 11 cards to read first/.test(h) && h.indexOf("evolution") >= 0 && h.indexOf("common ancestor") >= 0 && h.indexOf("selective pressure") < 0 && /See the other 11 cards/.test(h), "Natural selection shows its 11 cards to read first; the 11 ordinary ones are one tap away");
  P.more(SCI, 42); ok(text(P.html()).indexOf("selective pressure") >= 0, "…and that tap shows them");
  const n0 = G.writes.length; P.yes(SCI, "kidc", 42, T[0].sig);
  ok(G.writes.length === n0 + 1 && holds("kidc", SCI, 42) === 0 && P.topics("kidc")[0].state === "yes" && /Goes in when Kidc gets there/.test(text(P.html())), "an early yes is saved and nothing goes in yet");
  w.unitStageMoveUp(SCI, "kidc");
  ok(stage(SCI, "kidc") === 37 && holds("kidc", SCI, 42) === 22 && holds("kidc", SCI, 43) === 0 && P.topics("kidc")[0].state === "added", "when Kidc moves up to Stage 37 the 22 cards go in by themselves; Earth's history (no answer) stays out", [stage(SCI, "kidc"), holds("kidc", SCI, 42), holds("kidc", SCI, 43)]);
  ok(stage(SCI, "kidc") === 37 && J(Object.keys(US[SCI].kidStage.kidc)).indexOf("from") >= 0 && US[SCI].kidStage.kidc.from === 36, "…and the place is Stage 37 (the move-up's own record)"); }
{ const sig0 = P.sig(US[HS], 21); P.yes(HS, "kidb", 21, sig0);
  ok(holds("kidb", HS, 21) === 12, "(Kidb gets a yes for Pressure, pictures and dating)");
  const t9 = P.topics("kidb").find(t => t.n === 9); P.no(HS, "kidb", 9, t9.sig);
  const c = US[HS].decks[0].cards.find(x => x.stage === 9); const was = c.def; c.def = was + " (new words)";
  ok(P.sig(US[HS], 9) !== t9.sig && P.ans(US[HS], "kidb", 9) === "" && P.topics("kidb").find(t => t.n === 9).state === "ask" && P.topics("kidb").find(t => t.n === 9).changed === true, "a card's words change: the earlier answer no longer counts and the topic asks again");
  P.open("kidb"); P.toggle(HS, 9); if (P.sheet().open !== HS + "|9") P.toggle(HS, 9);
  ok(/The words changed\. Please look again/.test(text(P.html())), "…and the sheet says the words changed");
  const n0 = G.writes.length; G.toasts.length = 0;
  ok(P.yes(HS, "kidb", 9, t9.sig) === false && G.writes.length === n0 && G.toasts.length === 1, "a yes for the OLD words (a screen left open) is refused: the new words are shown instead", G.toasts);
  c.def = was;
  US[HS].decks[0].cards.push({ name: "A brand new card about dating", def: "new", family: "Dating and respect", stage: 21, order: 999 });
  ok(P.topics("kidb").find(t => t.n === 21).state === "ask" && w.apply(US[HS], "kidb", 21) === null, "a card added to a topic a child already has: it asks again, and the new card stays out until then");
  P.yes(HS, "kidb", 21, P.sig(US[HS], 21));
  ok(holds("kidb", HS, 21) === 13 && P.topics("kidb").find(t => t.n === 21).state === "added", "after the new yes the new card goes in");
  US[HS].decks[0].cards.pop(); }
{ G.mom = false; G.dad = true;
  const sp = w.spot(), mdh = w.momDay();
  ok(/pcg-note/.test(sp) && /spot/.test(sp) && !/pcg-note/.test(mdh), "Dad's page (his link) shows the alert");
  P.open("kida"); const h = P.html();
  ok(P.sheet() && !/pcgYes\(|pcgNo\(|pcgUndo\(/.test(h) && /given on Mom’s Day/.test(text(h)), "Dad can open the sheet and read the cards; the yes and the no thank you are Mom's");
  P.close(); G.dad = false;
  ok((P.open("kida"), P.sheet()) === null && w.spot() === "<i>spot</i>", "a child's device opens nothing and sees no alert");
  G.mom = true; ok(w.spot() === "<i>spot</i>" && /pcg-note/.test(w.momDay()), "on Mom's Day the alert shows once (in the heads-up)"); }

console.log("\n6. ＋ Add the new stages · check-ups");
{ // a family's older copy: Stage 15 lacks its last card; Kidd already has Stage 15 from before the gate
  const both = [w, old].map(o => { const u = o.G.unitStudies[HS], d = u.decks[0], ix = d.cards.map(c => c.stage).lastIndexOf(15), gone = d.cards[ix];
    o.G.masteryData.kidd = []; o.G.masteryData.kidd_custom_items = d.cards.filter(c => (c.stage === 15 || c.stage === 10) && c !== gone).map(c => ({ cat: d.key, name: c.name }));
    u.kidStage = Object.assign(u.kidStage || {}, { kidd: { stage: 16, ts: 1 } }); u.enrolled = Object.assign(u.enrolled || {}, { kidd: true });
    d.cards.splice(ix, 1); u.starterVer = 2; u.starter = HS;
    const p = o.suPlan(HS); return { p, gone, give: (p.writes || []).filter(x => /^mastery\/kidd_custom_items\//.test(x.path) && x.value && x.value.name === gone.name).length, unit: (p.writes || []).filter(x => /\/decks\/0\/cards\//.test(x.path) && x.value && x.value.name === gone.name).length }; });
  ok(both[1].p.ok && both[1].give === 1 && both[1].unit === 1, "(without the gate, ＋ Add the new stages hands a new Stage 15 card straight to a child who has Stage 15)", both[1].p.why);
  ok(both[0].p.ok && both[0].give === 0 && both[0].unit === 1 && !(both[0].p.writes || []).some(x => /^mastery\/kid[a-z]_custom_items\//.test(x.path) && w.cards(w.STARTER_UNITS[HS]({}), 20).concat(w.cards(w.STARTER_UNITS[HS]({}), 21), w.cards(w.STARTER_UNITS[HS]({}), 15)).some(c => c.name === x.value.name)),
    "with it: the card is added to the unit and to no child (the topic asks the parent again instead)", [both[0].p.why, both[0].give, both[0].unit]); }
{ const u = w.STARTER_UNITS[HS]({}), u2 = old.STARTER_UNITS[HS]({});
  const a = w.span(u, { stage: 6, stageTo: 10 }), b = old.span(u2, { stage: 6, stageTo: 10 });
  ok(b.some(c => c.stage === 7) && b.some(c => c.stage === 9) && !a.some(c => [7, 8, 9].indexOf(c.stage) >= 0) && a.filter(c => c.stage === 6).length === b.filter(c => c.stage === 6).length && a.filter(c => c.stage === 10).length === b.filter(c => c.stage === 10).length,
    "a check-up from Stage 6 through 10 asked the cards of 7, 8 and 9 before; now it asks 6 and 10 only");
  ok(J(w.span(u, { stage: 6 })) === J(old.span(u2, { stage: 6 })), "a one-stage check-up is what it was"); }

console.log("\n7. Every start goes through the gate · the notebooks");
{ // 🧭 HSCATCHUP (2026-12-29) is a tenth place, read: its catch-up cards go through _ustApply too, so the gate holds them, and it also
  // reads the stage's label itself (test_hs_catchup.js §7). It is taken out here so the count below stays the nine it names.
  const code = require("./test_fixtures/hs_catchup_out.js").out(OLDHTML), calls = code.split("_ustApply(").length - 1, writers = code.split("_ustWrite(").length - 1;
  ok(calls === 10 && writers === 8, "the app has nine places that hand out a stage's cards (➡ and side buttons, the Start form, by itself, a custom path, a Geography both-ways deck, the Pre-K start, the one-tap grade start, the reading flow, unit paths), all through _ustApply, where the gate sits. A tenth must be read before this number changes", [calls, writers]);
}
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; }, NB = load(NBSRC);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const items = [], PC = [];
  [[HS, [7, 8, 9, 15, 20, 21]], [SCI, [42, 43]], [GEO, [27]]].forEach(([id, ns]) => { const u = w.STARTER_UNITS[id]({}); u.decks.forEach(d => d.cards.forEach(c => { if (ns.indexOf(c.stage) >= 0) { if (P.needs(c) && String(c.name).length > 14) PC.push(c.name); } else if (c.stage >= 10) items.push({ subject: d.key, prompt: c.name, answer: c.def || "", status: "active" }); })); });
  const ctx = (kid, extra, wk) => Object.assign({ nbKidName: "Taylor", weekNum: wk, weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, extra);
  let leaked = [], pages = 0;
  [{ kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }, { kidName: "Sam", grade: "8th grade", notebookType: "lib78" }, { kidName: "Mak", grade: "5th grade", notebookType: "lib56" }].forEach(L => { ["week16", "week17", "week18", "week19"].forEach(wk => {
    const g = NB.generate("zed", ctx("zed", L, wk)), all = text(J(g)); pages += all.length; PC.forEach(n => { if (all.indexOf(n) >= 0 && leaked.indexOf(n) < 0) leaked.push(n); }); }); });
  ok(pages > 100000 && PC.length > 60 && !leaked.length, "12 printed weeks (7th, 8th, 5th grade notebooks) for a child who holds every other card of the three units and no parent's-choice card: not one of the " + PC.length + " review cards is on a page", leaked.slice(0, 8)); }

console.log("\n8. Cards that stay unless a parent leaves one out (Jim Crow laws, the Triangle fire, the Selma march, Malcolm X)");
{ const usSrc = fs.readFileSync(path.join(__dirname, "us.js"), "utf8");
  ok(P.optional.length === 4 && P.optional.every(g => g.every(n => usSrc.indexOf(JSON.stringify(n)) >= 0)) && J(P.optional[1]) === J(["Triangle Shirtwaist fire", "Why the Triangle fire mattered"]), "the four cards (and the one why card that leans on the Triangle fire) are cards of the United States Path by these exact names", P.optional);
  ok(/suggest keeping/.test(P.note) && /leave any of them out/.test(P.note) && /put it back any time/.test(P.note), "the note says they should stay, that she may leave one out, and that she can put it back");
  const mkc = (name, stage, o) => ({ name, def: "back of " + name, family: "f", stage, order: o });
  const X = { id: "x_path", title: "Pretend History", stages: [{ n: 11, label: "Reconstruction", weeklyFrom: 0, readyAt: 3 }, { n: 13, label: "Progressive years", weeklyFrom: 0, readyAt: 2 }],
    decks: [{ key: "Hist X", mode: "flip", introCap: 9, cards: [mkc("Freedmen", 11, 1), mkc("Jim Crow laws", 11, 2), mkc("Plessy", 11, 3), mkc("Homestead", 11, 4), mkc("Triangle Shirtwaist fire", 13, 5), mkc("Muckrakers", 13, 6), mkc("Pure food law", 13, 7)] },
      { key: "Why X", mode: "flip", introCap: 9, cards: [mkc("Why the Triangle fire mattered", 13, 1), mkc("Why muckrakers mattered", 13, 2)] }] };
  US.x_path = JSON.parse(J(X)); const u = US.x_path, has = (kid, n) => (md[kid] || []).concat(md[kid + "_custom_items"] || []).some(i => (i.prompt || i.name) === n);
  start(w, "x_path", "kida", 11); start(w, "x_path", "kidb", 11);
  ok(has("kida", "Jim Crow laws") && has("kidb", "Jim Crow laws"), "no tap: a child who starts Stage 11 gets Jim Crow laws like any card");
  const R = P.optRows("kida");
  ok(J(R.map(r => r.name + "|" + r.stage + "|" + r.out + "|" + r.held)) === J(["Jim Crow laws|11|false|true", "Triangle Shirtwaist fire|13|false|false"]) && J(R[1].also) === J(["Why the Triangle fire mattered"]), "the sheet's rows for Kida: the cards of the units Kida is on (Malcolm X and Selma are not in this pretend unit)", R.map(r => r.name + "|" + r.stage + "|" + r.out + "|" + r.held));
  P.open("kida"); const h = P.html(), tx = text(h);
  ok(/Cards that stay, unless you leave one out \(2\)/.test(tx) && tx.indexOf(P.note) >= 0 && tx.indexOf("back of Triangle Shirtwaist fire") >= 0 && /Goes with it: Why the Triangle fire mattered/.test(tx) && /pcgLeave\('x_path','kida','Triangle Shirtwaist fire',true\)/.test(h) && !/pcgLeave\('x_path','kida','Jim Crow laws'/.test(h) && /In Kida’s cards/.test(tx), "the sheet shows the note, each card with its answer, and one Leave out button; a card the child already has shows “In Kida's cards” and no button");
  const n0 = G.writes.length; ok(P.leave("x_path", "kida", "Jim Crow laws", true) === false && G.writes.length === n0 && has("kida", "Jim Crow laws"), "a card already in a child's drill cannot be left out from here: nothing is taken away");
  ok(P.leave("x_path", "kida", "Triangle Shirtwaist fire", true) === true && G.writes.length === n0 + 1 && J(G.writes[n0]) === J(["set", "unitStudies/x_path/pcgOut/kida/triangle_shirtwaist_fire", true]), "one tap leaves the Triangle fire out for Kida: one write", G.writes[n0]);
  ok(/Left out for Kida/.test(text(P.html())) && /pcgLeave\('x_path','kida','Triangle Shirtwaist fire',false\)/.test(P.html()), "the row now says Left out for Kida, with Put back");
  const before = J(u.decks);
  w.unitStageMoveUp("x_path", "kida"); w.unitStageMoveUp("x_path", "kidb");
  ok(stage("x_path", "kida") === 13 && !has("kida", "Triangle Shirtwaist fire") && !has("kida", "Why the Triangle fire mattered") && has("kida", "Muckrakers") && has("kida", "Pure food law") && has("kida", "Why muckrakers mattered"), "Kida moves up to Stage 13: every card of it goes in except the Triangle fire and the why card that leans on it");
  ok(has("kidb", "Triangle Shirtwaist fire") && has("kidb", "Why the Triangle fire mattered") && J(u.decks) === before, "Kidb (no tap) gets both, and the unit itself is untouched");
  const st13 = w.unitStageStatus(u, "kida"); ok(st13.need === 2, "Kida's stage is ready at the stage's own number (2), so nothing waits on the card left out", [st13.total, st13.need]);
  const n1 = G.writes.length; ok(P.leave("x_path", "kida", "Triangle Shirtwaist fire", false) === true && J(G.writes[n1]) === J(["remove", "unitStudies/x_path/pcgOut/kida/triangle_shirtwaist_fire"]) && has("kida", "Triangle Shirtwaist fire") && has("kida", "Why the Triangle fire mattered") && stage("x_path", "kida") === 13, "Put back: one remove, and since Kida is already on Stage 13 the two cards go in at once; the place does not move");
  G.mom = false; const n2 = G.writes.length; ok(P.leave("x_path", "kidb", "Triangle Shirtwaist fire", true) === false && G.writes.length === n2, "only Mom can leave a card out"); G.mom = true;
  ok(P.leave("x_path", "kidn", "Jim Crow laws", true) === true && (start(w, "x_path", "kidn", 11), !has("kidn", "Jim Crow laws") && has("kidn", "Freedmen") && has("kidn", "Plessy")), "before a child starts the unit, Mom can leave Jim Crow laws out; the start then hands out Stage 11 without it");
  delete US.x_path;
  ok(P.optRows("kidq").length === 0 && !/pcg-leave/.test((P.open("kidc"), P.html())), "a family without these cards in its units sees no such section");
  P.close(); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
