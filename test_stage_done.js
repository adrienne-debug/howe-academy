// ✓ STAGEDONE — a stage the kid has already done is skipped. Andrew 2026-12-18 (Julian's own Dinosaurs deck joining the Animals
// Path): "that would be one of those things where a path could be started in when a mom makes a custom thing. So when it would
// get to where that would start, it would show that it's already done and bypass it." Made-up cards only. Run: node test_stage_done.js
//   1. index.html: one STAGEDONE block, dated, reads only
//   2. the Animals Path's stage 5 (Dinosaurs): a kid who has all nine on the ladder (two spelled without a capital) has no ➡ to
//      it — it is named "already done, skipped"; one card still learning, parked or missing → the stage is next as before
//   3. a done stage in the middle is passed over: ➡ goes to the one after it, and starting it writes nothing for the skipped one
//   4. a kid who has done nothing ahead: every starter unit × every stage answers exactly as before
//   5. the fixture: test_fixtures/stage_done_out.js takes it out (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const OLDHTML = require("./test_fixtures/stage_done_out.js").out(require("./test_fixtures/animals_desert_out.js").out(require("./test_fixtures/same_card_out.js").out(HTML)));   // the Desert home (newer) comes out first · 🟰 SAMECARD (newer, wraps sdoneIs) before both
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
function boot(src, o) {
  o = o || {};
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n");
  const am = src.indexOf("const MAST_ANIMAL_EMOJI={"), AMAP = src.slice(am, src.indexOf("};", am) + 2);
  const G = { writes: [], masteryData: o.mastery || {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    let masteryKid="kida"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    ${AMAP}
    ${GATE}
    ${block}
    return { STARTER_UNITS, unitStageStatus, unitStageMoveUp, _ustStagesWithCards,
      sdoneIs: typeof sdoneIs==="function"?sdoneIs:null, sdoneNext: typeof sdoneNext==="function"?sdoneNext:null, sdoneRowHtml: typeof sdoneRowHtml==="function"?sdoneRowHtml:null };`)(G, db);
  w.G = G; return w;
}
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

console.log("\n1. index.html");
const A = "// STAGEDONE_START", B = "// STAGEDONE_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(B) + B.length === HTML.indexOf("function unitStageStatus(u,kid){"), "one STAGEDONE block, right above unitStageStatus");
ok(/2026-12-18/.test(blk) && /NOTES_app_blocks\.md § STAGEDONE/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; nothing in the block writes; no 🔀");
ok(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8").indexOf("\n## STAGEDONE\n") > 0, "NOTES_app_blocks.md has its section");
ok(once(HTML, 'let _sdk=null; if(typeof sdoneNext==="function"&&next&&!(ks.route&&typeof ks.route==="object")){') && once(HTML, 'if(_sd.skipped.length&&next.n===_sd.skipped[0].n){ next=_sd.next; _sdk=_sd.skipped; }') && once(HTML, 'if(typeof sdoneRowHtml==="function") h+=sdoneRowHtml(st,esc);'), "two hook lines: the stage status (only when ➡ would go to the very next stage; never for a custom path) and the kid's row");

console.log("\n2. Dinosaurs: a deck the kid already has");
const DINOS = ["T-Rex", "Brachiosaurus", "triceratops", "stegosaurus", "Velociraptor", "Ankylosaurus", "Spinosaurus", "Parasaurolophus", "Pteranodon"];
const dino = (n, i, st) => ({ id: "d" + i, subject: "Dinosaurs", prompt: n, status: st || "active", tier: "weekly", review_mode: "flash" });
function atGroups(items) {
  const w = boot(HTML, { mastery: { kida: items } }); const u = w.G.unitStudies.animals_path = w.STARTER_UNITS.animals_path();
  u.enrolled = { kida: true }; u.kidStage = { kida: { stage: 4 } }; w.u = u; return w;
}
{ const w = atGroups(DINOS.map((n, i) => dino(n, i))), st = w.unitStageStatus(w.u, "kida");
  ok(st.next === null && J((st.skipped || []).map(s => s.n + ":" + s.label)) === J(["5:Dinosaurs"]), "all nine on the ladder (triceratops and stegosaurus without a capital): no ➡ to Dinosaurs; it is listed as skipped", [st.next, st.skipped]);
  const h = w.sdoneRowHtml(st, esc);
  ok(/Already done, so it is skipped: Stage 5 · Dinosaurs/.test(h) && w.sdoneRowHtml({}, esc) === "" && w.sdoneRowHtml({ skipped: [] }, esc) === "", "the kid's row says “Already done, so it is skipped: Stage 5 · Dinosaurs”; nothing when no stage was skipped", h);
  ok(w.G.writes.length === 0, "reading the status writes nothing");
  const base = DINOS.map((n, i) => dino(n, i));
  const v = (items) => { const x = atGroups(items), s = x.unitStageStatus(x.u, "kida"); return [s.next && s.next.n, "skipped" in s]; };
  ok(J(v(base.map((c, i) => i === 3 ? Object.assign({}, c, { status: "introduction" }) : c))) === J([5, false]), "one dinosaur still learning: Dinosaurs is the next stage, as before");
  ok(J(v(base.map((c, i) => i === 3 ? Object.assign({}, c, { status: "parked" }) : c))) === J([5, false]), "one parked: next, as before");
  ok(J(v(base.slice(0, 8))) === J([5, false]) && J(v([])) === J([5, false]), "one missing, or none at all: next, as before");
  ok(J(v(base.map(c => Object.assign({}, c, { subject: "Dinos" })))) === J([5, false]), "the same names in another deck don't count");
}

console.log("\n3. A done stage in the middle");
{ const mk = (items) => { const w = boot(HTML, { mastery: { kida: items } });
    w.u = w.G.unitStudies.made_up = { id: "made_up", title: "Made up", stages: [1, 2, 3, 4].map(n => ({ n, label: "Part " + n, weeklyFrom: 0 })),
      decks: [{ key: "Made", mode: "flash", introCap: 2, groupBy: "family", cards: ["a1", "a2", "b1", "b2", "c1", "c2", "d1", "d2"].map((n, i) => ({ name: n, family: "f" + n[0], stage: "abcd".indexOf(n[0]) + 1, order: i + 1 })) }],
      enrolled: { kida: true }, kidStage: { kida: { stage: 1 } } }; return w; };
  const it = (n, st) => ({ id: n, subject: "Made", prompt: n, status: st || "active", tier: "weekly" });
  const w = mk([it("a1"), it("a2"), it("b1"), it("b2")]), st = w.unitStageStatus(w.u, "kida");
  ok(st.ready && st.next && st.next.n === 3 && J(st.skipped.map(s => s.n)) === J([2]), "stage 2 already done: ➡ goes to stage 3, and stage 2 is listed as skipped", [st.next, st.skipped]);
  const w2 = mk([it("a1"), it("a2"), it("b1"), it("b2"), it("c1"), it("c2")]), s2 = w2.unitStageStatus(w2.u, "kida");
  ok(s2.next.n === 4 && J(s2.skipped.map(s => s.n)) === J([2, 3]) && /these are skipped: Stage 2 · Part 2, Stage 3 · Part 3/.test(w2.sdoneRowHtml(s2, esc)), "two in a row done: ➡ goes to stage 4, both named");
  const w3 = mk([it("a1"), it("a2"), it("c1"), it("c2")]), s3 = w3.unitStageStatus(w3.u, "kida");
  ok(s3.next.n === 2 && !("skipped" in s3), "a done stage further on is not reached past one that isn't done: stage 2 is next");
  w.unitStageMoveUp("made_up", "kida");
  const md = w.G.masteryData.kida, paths = w.G.writes.map(x => J(x));
  ok(w.u.kidStage.kida.stage === 3 && md.filter(i => i.subject === "Made" && i.status === "introduction").map(i => i.prompt).join() === "c1,c2" && md.filter(i => /^b/.test(i.prompt)).length === 2 && md.find(i => i.prompt === "b1").status === "active", "➡ starts stage 3 (c1 and c2 start learning); the skipped stage's cards are left exactly as they were", [w.u.kidStage.kida, md.map(i => i.prompt + ":" + i.status)]);
  ok(w.G.writes.length > 0 && w.G.writes.every(x => /^(mastery\/kida(_custom_items|_settings\/[a-z_]+)?|unitStudies\/made_up\/(kidStage|enrolled)\/kida)$/.test(x[1])), "targeted writes only", w.G.writes.map(x => x[1]));
}

console.log("\n4. Nothing done ahead: exactly as before");
{ const rows = (src) => { const out = []; const w = boot(src); Object.keys(w.STARTER_UNITS).forEach(id => { let u; try { u = w.STARTER_UNITS[id](); } catch (e) { return; } if (!u || !Array.isArray(u.decks) || id === "animals_path") return;
    w._ustStagesWithCards(u).forEach(s => { [[], "some"].forEach(mode => { const cards = []; u.decks.forEach(d => (d.cards || []).forEach(c => { if (c.stage === s.n) cards.push({ id: d.key + c.name, subject: d.key, prompt: c.name, status: "active", tier: "weekly" }); }));
      w.G.masteryData.kida = mode === "some" ? cards : []; u.kidStage = { kida: { stage: s.n } }; let r; try { r = J(w.unitStageStatus(u, "kida")); } catch (e) { r = "ERR " + e.message; } out.push(id + "|" + s.n + "|" + mode + "|" + r); }); }); }); return out; };
  const now = rows(HTML), was = rows(OLDHTML);
  ok(now.length > 60 && now.length === was.length && now.every((r, i) => r === was[i]), "every starter unit × every stage, with no cards and with this stage's cards on the ladder: the same answer as before (" + now.length + " rows)", now.filter((r, i) => r !== was[i]).slice(0, 3));
}

console.log("\n5. The fixture");
ok(!/STAGEDONE|sdoneNext|sdoneIs|sdoneRowHtml|label:"Dinosaurs"/.test(OLDHTML) && OLDHTML.length < HTML.length, "test_fixtures/stage_done_out.js takes STAGEDONE and the Dinosaurs stage out");
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("stage_done_out.js") >= 0, "test_drill_pause.js takes it out (through test_fixtures/control_chain.js)");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
