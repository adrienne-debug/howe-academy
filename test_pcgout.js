// 👀 PCGOUT — a parent's-choice topic that is in can come back out, one topic and one child, and go back in with nothing lost
// (Adrienne 2026-12-29: "Let's include all the touchy topics in my notebooks so that way I'll be able to see them and decide like
// if they need to be out"). And USNBMORE — the Hard chapters page prints beside the child's own stage page after a yes.
// Made-up kids only; a pretend database that keeps what is written. Run: node test_pcgout.js
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const A = "// PCGATE_START", B = "// PCGATE_END\n", GEO = "geography_path", SCI = "science_starters";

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
  const G = { tree: { mastery: {}, unitStudies: {} }, fail: false, ls: {}, day: 50, writes: [], masteryData: {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" }, asked: [], toasts: [], mom: true, dad: false, sheet: null };
  // a pretend database that keeps what is written: update (many paths at once), set, remove and transaction
  const get = (p) => p.split("/").reduce((o, k) => (o == null ? undefined : o[k]), G.tree), put = (p, v) => { const ks = p.split("/"), l = ks.pop(); let o = G.tree; ks.forEach(k => { if (o[k] == null || typeof o[k] !== "object") o[k] = {}; o = o[k]; }); if (v === null) delete o[l]; else o[l] = JSON.parse(J(v)); };
  const db = { ref(p) { return {
    update(v) { G.writes.push(["update", p || "", v]); if (G.fail) return Promise.reject(new Error("offline")); Object.keys(v).forEach(k => put((p ? p + "/" : "") + k, v[k])); return Promise.resolve(); },
    set(v) { G.writes.push(["set", p, v]); put(p, v); return Promise.resolve(); }, remove() { G.writes.push(["remove", p]); put(p, null); return Promise.resolve(); },
    transaction(fn) { G.writes.push(["transaction", p]); if (G.fail) return Promise.reject(new Error("offline")); const v = fn(get(p) === undefined ? null : JSON.parse(J(get(p)))); if (v !== undefined) put(p, v); return Promise.resolve({ committed: true }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return G.mom; } function _kioskD(){ return G.dad; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} function renderAll(){} const HA_LS={ getItem:(k)=>G.ls[k]===undefined?null:G.ls[k], setItem:(k,v)=>{ if(k!=="ha_mastery") G.ls[k]=String(v); }, removeItem:(k)=>{ delete G.ls[k]; } };
    const document={ getElementById:(id)=>id==="pcg-sheet"?G.sheet:G.content, querySelector:()=>null, createElement:()=>({ setAttribute(){}, innerHTML:"" }), body:{ appendChild(el){ G.sheet=el; el.parentNode={ removeChild(){ G.sheet=null; } }; } } };
    function ldPin(){ return null; } function subjName(k,s){ return s; } function confirm(m){ G.asked.push(m); return true; }
    function nbLevelGrade(){ return null; } function gwShowToast(m){ G.toasts.push(m); }
    let masteryKid="kida"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={}; const ROSTER=["kida","kidb","kidc"]; let _haUnitsReady=true,_haMastReady=true;
    function ugpCardHtml(kid){ return "<i>ugp</i>"; } function mdCardKidsToday(){ return "<i>spot</i>"; }
    function mastSchoolDayNum(){ return G.day; }
    // a stand-in for the drill: a log mode, a deck of ids, marks kept on the device, all saved or thrown away at once
    let mastLogMode=false, mastLogDeck=null, mastLogScores={}, mstState=null, mstKid=null;
    function mastStartLog(){ mastLogMode=true; mastLogScores={}; mastLogDeck=G.deck.slice(); }
    function mastPersistLog(){ HA_LS.setItem("ha_mast_log_"+masteryKid,JSON.stringify({date:new Date().toISOString().slice(0,10),scores:mastLogScores})); HA_LS.setItem("ha_mast_deck_"+masteryKid,JSON.stringify({deck:mastLogDeck})); }
    function mastClearLogPersist(){ HA_LS.removeItem("ha_mast_log_"+masteryKid); HA_LS.removeItem("ha_mast_deck_"+masteryKid); }
    function mark(id,v){ mastLogScores[id]=v; mastPersistLog(); }
    function saveDrill(){ masteryData[masteryKid].forEach((i,k)=>{ if(mastLogScores[i.id]){ i.tally_dots=(i.tally_dots||0)+1; db.ref("mastery/"+masteryKid).update({[k+"/tally_dots"]:i.tally_dots}); } }); mastLogMode=false; mastLogScores={}; mastLogDeck=null; mastClearLogPersist(); }
    function mastRescueStaleLog(s){ G.rescued=Object.keys(s.scores).map(id=>(masteryData[masteryKid].find(i=>i.id===id)||{}).prompt||id); }
    function envHydrateAll(){}
    ${CMAP}
    ${["mastRemoveByIds", "mastBankRemove"].map(fnSrc).join("\n")}
    ${FT}
    ${GATE}
    ${block}
    ${mine}
    return { STARTER_UNITS, apply:(u,k,n)=>_ustApply(u,k,n,"","",""), unitStageFormOpen:(a,b)=>unitStageFormOpen(a,b), unitStageFormSet:(a,b)=>unitStageFormSet(a,b), unitStageEnroll:()=>unitStageEnroll(), unitStageStatus:(u,k)=>unitStageStatus(u,k),
      unitStageMoveUp:(a,b,c,d)=>unitStageMoveUp(a,b,c,d), sides:(u,k)=>{ const st=unitStageStatus(u,k); return geocSides(u,(u.kidStage||{})[k]||{},st.next,k,st.side).map(s=>s.n); },
      rows:(u,r)=>_unitStageRowsHtml(u,r), suPlan:(id)=>suPlan(id), span:(u,s)=>ckSpanCards(u,s), cards:(u,n)=>_ustCards(u,n), momDay:()=>saMomDayHtml(), spot:()=>mdCardKidsToday(), nbCard:(k)=>ugpCardHtml(k),
      P: (typeof pcgIs==="function") ? { is:pcgIs, title:pcgTitle, sig:pcgSig, ans:pcgAns, ok:pcgOk, topics:pcgTopics, waiting:pcgWaiting, open:pcgOpen, close:pcgClose, yes:pcgYes, no:pcgNo, undo:pcgUndo, later:pcgLaterTap, toggle:pcgToggle, more:pcgMore, laterList:pcgLaterList, sheet:()=>pcgSheet, html:()=>pcgSheetHtml(), needs:pcgNeedsLook, plain:PCG_PLAIN, cardsOf:pcgCards, held:pcgHeld, takeOut:pcgTakeOut, keepIn:pcgKeepIn, leaving:pcgLeaving, onNow:pcgOnNow, sync:pcgWorkSync, due:pcgLeaveDue, start:()=>mastStartLog(), mark, saveDrill, restart:()=>{ mastLogMode=false; mastLogScores={}; mastLogDeck=null; }, rescue:(x)=>mastRescueStaleLog(x), setUnits:(u)=>{ unitStudies=u; }, putBack:pcgPutBack, kept:pcgKept, isOut:pcgIsOut, heldN:pcgHeldN, usNb:(k,u)=>usNbCtx(k,u), optRows:pcgOptRows, leave:pcgLeave, optional:PCG_OPTIONAL, note:PCG_OPT_NOTE } : null };`)(G, db);
  w.G = G; return w;
}
const mk = (w, ids) => { ids.forEach(id => { const u = w.STARTER_UNITS[id]({}); w.G.unitStudies[id] = JSON.parse(J(u)); }); return w; };
const text = (h) => String(h).replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/\s+/g, " ").trim();

(async () => {
const sorted = (l) => l.map(x => J(x)).sort();
console.log("\n1. the code");
{ const at = HTML.indexOf("// PCGOUT_START"), blk = HTML.slice(at, HTML.indexOf("// PCGOUT_END")), code = blk.replace(/^\/\/.*$/gm, "");
  ok(once(HTML, "// PCGOUT_START") && once(HTML, "// PCGOUT_END") && at > HTML.indexOf(A) && at < HTML.indexOf(B) && /2026-12-29/.test(blk), "one PCGOUT piece inside PCGATE, dated");
  const refs = code.match(/db\.ref\([^)]*\)\.[a-z]+\(/g) || [];
  ok(J(refs) === J(["db.ref().update(", "db.ref(path).transaction(", "db.ref().update("]) && (code.match(/db&&!_dryRun\(\)/g) || []).length === 3 && /db\.ref\("unitStudies\/"\+unitId\+"\/"\+f\+"\/"\+kid\+"\/"\+s/.test(code), "its writes: one update each way for the keep and the answer, the lists only by id inside transactions, and one value of the unit at a time; none in practice mode", refs);
  ok(["pcgTakeOut", "pcgPutBack", "pcgKeepIn"].every(n => new RegExp("function " + n + "\\([^{]*\\{\\s*if\\(!pcgCanAnswer\\(\\)").test(code)), "Take out, Put back and Keep them in each ask for Mom first"); }

console.log("\n2. no other stage or ready-made unit shares a card of these topics");
{ const w = boot(HTML), mine = {}, bad = []; const U = {}; Object.keys(w.STARTER_UNITS).forEach(id => { try { const u = w.STARTER_UNITS[id]({}); if (u && Array.isArray(u.stages)) U[id] = u; } catch (e) {} });
  Object.keys(U).forEach(id => U[id].stages.filter(s => w.P.is(U[id], s.n)).forEach(s => w.P.cardsOf(U[id], s.n).forEach(c => { mine[c._dk + "|" + c.name] = id + s.n; })));
  Object.keys(U).forEach(id => { U[id].stages.forEach(s => { if (!w.P.is(U[id], s.n)) (s.also || []).forEach(x => { if (mine[x]) bad.push(x); }); }); (U[id].decks || []).forEach(d => (d.cards || []).forEach(c => { const k = d.key + "|" + c.name; if (mine[k] && mine[k] !== id + c.stage) bad.push(k); })); });
  ok(Object.keys(mine).length > 100 && !bad.length, Object.keys(mine).length + " cards looked at, none is anywhere else", bad.slice(0, 5)); }

// two children on Geography; kida has World religions with real progress
const start = () => { const w = boot(HTML); mk(w, [GEO]); const u = w.G.unitStudies[GEO]; w.G.tree.unitStudies[GEO] = JSON.parse(J(u));
  ["kida", "kidb"].forEach(k => { w.unitStageFormOpen(GEO, k); w.unitStageFormSet("stage", "22"); w.unitStageEnroll(); });
  const t = w.P.topics("kida").find(x => x.n === 27); w.P.yes(GEO, "kida", 27, t.sig); w.P.yes(GEO, "kidb", 27, t.sig);
  const it = w.G.masteryData.kida.filter(i => i.subject === "World Religions"); Object.assign(it[0], { status: "active", tier: "weekly", next_due: 53, cycle: 4, consecutive_correct: 2, tally_dots: 5, emoji: "X" });
  ["kida", "kidb"].forEach(k => { w.G.tree.mastery[k] = JSON.parse(J(w.G.masteryData[k])); w.G.tree.mastery[k + "_custom_items"] = JSON.parse(J(w.G.masteryData[k + "_custom_items"])); });
  w.G.tree.unitStudies[GEO] = JSON.parse(J(u)); w.G.writes.length = 0; return w; };
const rel = (w, k) => (w.G.masteryData[k] || []).filter(i => i.subject === "World Religions"), relB = (w, k) => (w.G.masteryData[k + "_custom_items"] || []).filter(b => b.cat === "World Religions"), T = (w, k) => w.P.topics(k).find(x => x.n === 27);

console.log("\n3. Take out");
{ const w = start(), u = w.G.unitStudies[GEO], b4 = J(rel(w, "kidb")), b4b = J(relB(w, "kidb")), mine = sorted(rel(w, "kida")), mineB = sorted(relB(w, "kida")), others = J(w.G.masteryData.kida.filter(i => i.subject !== "World Religions")), otherB = J(w.G.masteryData.kida_custom_items.filter(b => b.cat !== "World Religions")), place = J(u.kidStage);
  w.P.open("kida"); w.P.toggle(GEO, 27); if (w.P.sheet().open !== GEO + "|27") w.P.toggle(GEO, 27);
  const h0 = text(w.P.html()); ok(T(w, "kida").state === "added" && /Take out for Kida/.test(h0) && !/Put back for Kida/.test(h0) && /What Kida already did is kept/.test(h0), "an added topic has one button, Take out, and says what is kept");
  ok(mine.length === 2 && mineB.length >= 24, "the child holds the topic: 2 cards being practiced, the rest waiting", [mine.length, mineB.length]);
  ok(h0.indexOf("Take out for Kida") < h0.indexOf("Where and about when did Judaism begin?") || h0.indexOf("Take out for Kida") < h0.indexOf("The 11 cards"), "the button sits above the cards: they were read already");
  { const row = text(w.rows(u, ["kida"])), card = text(w.nbCard("kida")); ok(/A parent’s choice/.test(row) && !/wait/.test(row.slice(row.indexOf("A parent’s choice"), row.indexOf("A parent’s choice") + 40)) && /You can take a topic out again/.test(card), "the way back to it stays: the button on the child's row in Units and the Notebook tab card", [row.slice(0, 300), card]); }
  w.G.mom = false; ok(await w.P.takeOut(GEO, "kida", 27) === false && !w.G.writes.length, "not Mom: nothing happens"); w.G.mom = true;
  ok(await w.P.takeOut(GEO, "kida", 27) === true && !rel(w, "kida").length && !relB(w, "kida").length, "the cards are out of the child's practice and bank");
  ok(J(w.G.masteryData.kida) === others && J(w.G.masteryData.kida_custom_items) === otherB, "every other card of the child is untouched, in the same order");
  ok(J(rel(w, "kidb")) === b4 && J(relB(w, "kidb")) === b4b && T(w, "kidb").state === "added", "the other child keeps the topic");
  const K = w.P.kept(u, "kida", 27); ok(J(sorted(K.items)) === J(mine) && J(sorted(K.bank)) === J(mineB), "every card is kept whole: tier, dots, due day, picture");
  ok(J(w.G.writes.map(x => x[0] + " " + x[1])) === J(["update ", "transaction mastery/kida", "transaction mastery/kida_custom_items"]) && J(Object.keys(w.G.writes[0][2])) === J(["unitStudies/" + GEO + "/pcgKept/kida/s27", "unitStudies/" + GEO + "/pcgAns/kida/s27"]), "the keep is written first, then the two lists", w.G.writes.map(x => x.slice(0, 2)));
  const DB = w.G.tree; ok(J(DB.mastery.kida) === others && J(DB.mastery.kida_custom_items) === otherB && J(sorted(DB.unitStudies[GEO].pcgKept.kida.s27.items)) === J(mine), "the saved copy says the same");
  ok(J(u.kidStage) === place, "the child's place on the path has not moved");
  const h1 = text(w.P.html()); ok(T(w, "kida").state === "out" && w.P.ans(u, "kida", 27) === "" && !w.P.waiting("kida").some(t => t.n === 27) && /Taken out/.test(h1) && /Put back for Kida/.test(h1) && !/Take out for Kida|No thank you|Take my answer back/.test(h1.slice(h1.indexOf("World religions"))), "the topic reads Taken out, with Put back, and no alert asks about it", h1.slice(0, 400));
  ok(w.apply(u, "kida", 27) === null && (w.unitStageMoveUp(GEO, "kida"), !rel(w, "kida").length && !relB(w, "kida").length), "nothing hands the cards out again: no start, no next stage");
  ok(h1.indexOf("Put back for Kida") < h1.indexOf("holy book of Judaism"), "the same words as the yes: Put back is where Take out was, one tap away");
  w.G.mom = false; w.G.dad = true; const hd = text(w.P.html()); ok(/Taken out/.test(hd) && !/Put back for/.test(hd), "Dad's link reads it, without a button"); w.G.mom = true; w.G.dad = false; }

console.log("\n4. Put back");
{ const w = start(), u = w.G.unitStudies[GEO], mine = rel(w, "kida").map(x => JSON.parse(J(x))), mineB = sorted(relB(w, "kida")), n = w.G.masteryData.kida.length;
  await w.P.takeOut(GEO, "kida", 27); w.G.masteryData.kida.push({ id: "later", subject: "Geography", prompt: "added while it was out", status: "introduction" }); w.G.tree.mastery.kida.push({ id: "later", subject: "Geography", prompt: "added while it was out", status: "introduction" });
  w.G.day = 60; w.G.writes.length = 0; const sig = T(w, "kida").sig;
  ok(await w.P.putBack(GEO, "kida", 27, "old words") === false && !rel(w, "kida").length && !w.G.writes.length, "words that are not the ones on the screen: shown again, nothing goes in");
  ok(/1 taken out/.test(text(w.nbCard("kida"))), "the Notebook tab card counts it");
  ok(await w.P.putBack(GEO, "kida", 27, sig) === true, "one tap puts it back");
  const want = mine.map(i => Object.assign({}, i, typeof i.next_due === "number" ? { next_due: i.next_due + 10 } : {}));
  ok(J(sorted(rel(w, "kida"))) === J(sorted(want)) && J(sorted(relB(w, "kida"))) === J(mineB), "every card is back as it was; a due day moves on by the 10 school days it was out", rel(w, "kida"));
  ok(w.G.masteryData.kida.length === n + 1 && w.G.tree.mastery.kida.some(i => i.id === "later") && J(sorted(w.G.tree.mastery.kida)) === J(sorted(w.G.masteryData.kida)) && J(sorted(w.G.tree.mastery.kida_custom_items)) === J(sorted(w.G.masteryData.kida_custom_items)), "what came in meanwhile stays, and the saved copy says the same");
  ok(T(w, "kida").state === "added" && w.P.ans(u, "kida", 27) === "yes" && !w.P.kept(u, "kida", 27) && !((w.G.tree.unitStudies[GEO].pcgKept || {}).kida || {}).s27, "the topic reads Added again, and the keep is empty");
  for (let i = 0; i < 3; i++) { await w.P.takeOut(GEO, "kida", 27); await w.P.putBack(GEO, "kida", 27, sig); }
  ok(J(sorted(rel(w, "kida"))) === J(sorted(want)) && J(sorted(relB(w, "kida"))) === J(mineB), "out and back three more times: nothing lost, nothing doubled"); }

console.log("\n5. offline, a changed topic, practice mode");
{ const w = start(), u = w.G.unitStudies[GEO], a = J(w.G.masteryData.kida), b = J(w.G.masteryData.kida_custom_items); w.G.fail = true;
  ok(await w.P.takeOut(GEO, "kida", 27) === false && J(w.G.masteryData.kida) === a && J(w.G.masteryData.kida_custom_items) === b && T(w, "kida").state === "added" && /did not save/.test(w.G.toasts.join(" ")), "a save that fails changes nothing and says so");
  w.G.fail = false; ok(await w.P.takeOut(GEO, "kida", 27) === true, "and the next tap works"); w.G.fail = true; const sig = T(w, "kida").sig;
  ok(await w.P.putBack(GEO, "kida", 27, sig) === false && T(w, "kida").state === "out" && w.P.kept(u, "kida", 27).items.length === 2, "a put back that fails keeps the keep"); w.G.fail = false; }
{ const w = start(), u = w.G.unitStudies[GEO]; const deck = u.decks.find(d => d.key === "World Religions");
  deck.cards.push({ name: "A card added later?", def: "Yes", family: "Who", stage: 27, order: 999 }); const t = T(w, "kida");
  w.P.open("kida"); if (w.P.sheet().open !== GEO + "|27") w.P.toggle(GEO, 27); const h = text(w.P.html());
  ok(t.state === "ask" && t.held === 26 && /Take out for Kida/.test(h) && !/No thank you/.test(h) && /26 of these cards are in Kida/.test(h), "a topic whose words changed since the yes can be taken out too (in place of No thank you)", [t.state, t.held]);
  await w.P.takeOut(GEO, "kida", 27); const t2 = T(w, "kida"); ok(t2.state === "out" && t2.changed && (h => h.indexOf("A card added later") > 0 && h.indexOf("A card added later") < h.indexOf("Put back for Kida"))(text(w.P.html())), "taken out; the new card is on the screen to read, and Put back sits under it");
  await w.P.putBack(GEO, "kida", 27, t2.sig); ok(rel(w, "kida").length + relB(w, "kida").filter(b => !rel(w, "kida").some(i => i.prompt === b.name)).length === 27 && T(w, "kida").state === "added", "put back: the kept cards, and the new one"); }

console.log("\n6. a drill that is going");
const tick = () => new Promise(r => setTimeout(r, 5));
{ const w = start(), u = w.G.unitStudies[GEO], P = w.P, D = w.G.tree.unitStudies[GEO]; w.G.masteryKid = "kida"; const ids = rel(w, "kida").map(i => i.id), geo = w.G.masteryData.kida.find(i => i.subject === "Geography").id;
  w.G.deck = [geo]; P.start(); await tick(); ok(!P.onNow(u, "kida", 27) && !w.G.writes.length, "a drill without a card of the topic holds nothing up, and writes nothing"); P.saveDrill(); await tick();
  w.G.writes.length = 0; w.G.deck = [geo].concat(ids); P.start(); await tick();
  ok(P.onNow(u, "kida", 27) && w.G.writes.length === 1 && /pcgOn\/kida\/s27\/d/.test(w.G.writes[0][1]), "a drill with its cards says so, once", w.G.writes.map(x => x.slice(0, 2)));
  P.mark(ids[0], "c"); P.mark(geo, "c"); await tick(); ok(w.G.writes.length === 1, "marking cards writes nothing more");
  ok(await P.takeOut(GEO, "kida", 27) === "waits" && rel(w, "kida").length === 2 && P.leaving(u, "kida", 27) && !P.kept(u, "kida", 27), "Take out waits: every card is still there");
  P.open("kida"); if (P.sheet().open !== GEO + "|27") P.toggle(GEO, 27); const h = text(P.html()); ok(/Kida is practicing with these cards right now\. They leave as soon as that practice is finished and saved\./.test(h) && /Keep them in/.test(h) && !/Take out for Kida/.test(h) && /Leaves after this practice/.test(h), "the parent is told, in plain words");
  await P.due(); ok(rel(w, "kida").length === 2, "nothing goes while the drill is going");
  ok(P.keepIn(GEO, "kida", 27) === true && !P.leaving(u, "kida", 27) && /Take out for Kida/.test(text(P.html())), "Keep them in takes it back");
  await P.takeOut(GEO, "kida", 27); w.G.mom = false; const was = rel(w, "kida")[0].tally_dots || 0; P.saveDrill(); await tick(); await tick();
  const K = P.kept(u, "kida", 27); ok(!rel(w, "kida").length && !relB(w, "kida").length && T(w, "kida").state === "out" && K.items.find(i => i.id === ids[0]).tally_dots === was + 1, "the drill is saved, then the topic leaves by itself, on the child's own device, with the marks", K.items);
  const kinds = w.G.writes.map(x => x[1] || Object.keys(x[2])[0]); ok(kinds.findIndex(x => x === "mastery/kida") < kinds.findIndex(x => /pcgKept/.test(x)) && !P.leaving(u, "kida", 27) && !P.onNow(u, "kida", 27) && !Object.keys(((D.pcgLeave || {}).kida) || {}).length, "the marks are written first; nothing is left waiting", kinds); }
{ const w = start(), u = w.G.unitStudies[GEO], P = w.P; const ids = rel(w, "kida").map(i => i.id); w.G.deck = ids; P.start(); P.mark(ids[0], "c"); await tick(); P.restart(); P.sync(); ok(P.onNow(u, "kida", 27), "a device that restarted in a half done drill still counts: its marks are on it"); 
  await P.takeOut(GEO, "kida", 27); const day = 24 * 3600e3, o = u.pcgOn.kida.s27; Object.keys(o).forEach(k => { o[k] -= day; }); w.G.ls["ha_mast_log_kida"] = J({ date: "2020-01-01", scores: { [ids[0]]: "c" } });
  await P.due(); ok(T(w, "kida").state === "out", "a drill left from another day holds nothing up"); P.rescue({ scores: { [ids[0]]: "c" } }); ok(w.G.rescued[0] && w.G.rescued[0] !== ids[0] && !rel(w, "kida").length, "and its marks still find the card's name when they are saved to that day", w.G.rescued); }
{ const w = start(), P = w.P, u = w.G.unitStudies[GEO]; const i0 = rel(w, "kida")[0], tw = Object.assign({}, i0, { id: i0.id + "_p", dir: "prod", twinOf: i0.id, tier: "monthly" }); w.G.masteryData.kida.push(tw); w.G.tree.mastery.kida.push(JSON.parse(J(tw)));
  await P.takeOut(GEO, "kida", 27); const n = P.kept(u, "kida", 27).items.length; await P.putBack(GEO, "kida", 27, T(w, "kida").sig); ok(n === 3 && rel(w, "kida").length === 3 && rel(w, "kida").some(i => i.twinOf && i.tier === "monthly"), "a card and its other-way twin both go out and come back"); }

console.log("\n7. the Hard chapters page (USNBMORE)");
{ const at = HTML.indexOf("// USNBMORE_START"), blk = HTML.slice(at, HTML.indexOf("// USNBMORE_END")); ok(once(HTML, "// USNBMORE_START") && at > HTML.indexOf(A) && at < HTML.indexOf(B) && !/db\.ref/.test(blk) && /2026-12-29/.test(blk), "one piece inside PCGATE, dated, reads only");
  const mkCtx = (st) => { const u = { id: "us_path", enrolled: { a: true }, kidStage: { a: { stage: 11 } }, st }; const seen = [];
    const f = new Function("u", "st", "seen", `let usNbCtx=(k,x)=>{ const n=x.kidStage[k].stage; seen.push(n); return {stage:n,cards:n===16?st.cards.concat([{deck:"Presidents",name:"p",status:"learning"}]):[{deck:"U.S. History",name:"e",status:"learning"}]}; };
      const _ustStagesWithCards=()=>[{n:11},{n:12},{n:16}], pcgIs=(x,n)=>n===16, pcgOk=()=>st.yes, pcgHeld=()=>st.held;
      ${blk.replace(/^\/\/.*$/gm, "")}
      return usNbCtx("a",u);`); return f(u, st, seen); };
  const C = (s) => [{ deck: "U.S. History", name: "x", status: s }, { deck: "U.S. History", name: "y", status: "review" }];
  let x = mkCtx({ yes: true, held: true, cards: C("learning") }); ok(x.stage === 11 && x.more && x.more.length === 1 && x.more[0].stage === 16 && x.more[0].cards.length === 2, "after a yes: the child's own stage, and one more record for Stage 16");
  ok(!mkCtx({ yes: false, held: true, cards: C("learning") }).more && !mkCtx({ yes: true, held: false, cards: C("") }).more, "no yes, or no cards: nothing more");
  ok(!!mkCtx({ yes: true, held: true, cards: C("") }).more && !mkCtx({ yes: true, held: true, cards: C("review") }).more, "it prints while a card is being learned or waits its turn, and stops when all are learned"); }

console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();
