/*
 * Node tests — 🏛 WRANYFAM: Word Roots for any family (2026-12-03: another family's mom picked "Word roots, prefixes and
 * suffixes" for her 7th grader; Adrienne's OK that day: "go ahead open multiple subsessions and use her answers to customize").
 *   · a kid with no Greek & Latin Roots of their own starts Word Roots like any staged starter unit — at a stage, with
 *     "already knows", or with the 🩺 check-up first — and no book plan;
 *   · the owner's two hooked-up kids behave exactly as before: their plan, their Yes, their page rows, their bank and the
 *     stock-enroll block are compared against the CONTROL (this tree with the WRANYFAM change taken out);
 *   · no kid name is left in the Word Roots code; dry run and non-Mom write nothing.
 * HOUSE RULE: the control is THIS tree with the marked block removed and each tagged line undone from a literal before/after
 * pair (each found exactly once). The two attached kids' ids are read from the code's built-in roots lines, never typed here.
 * Every other kid in this file is made up.   run: node test_word_roots_any_family.js
 */
const fs = require("fs"), path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const D = "Greek & Latin Roots";
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const J = x => JSON.stringify(x);
const cap = s => s[0].toUpperCase() + s.slice(1);
const count = (s, a) => s.split(a).length - 1;

// ── the owner's two kids, from data in the code (the built-in roots lines), not typed here ──
const lines = [];
{ const re = /"Greek & Latin Roots":(\[[^\]]*\])/g; let m;
  while ((m = re.exec(SRC))) { const head = SRC.lastIndexOf("const MAST_", m.index), mm = /^const MAST_([A-Z]+)_BANK=\{/.exec(SRC.slice(head, head + 40));
    if (mm) lines.push({ kid: mm[1].toLowerCase(), line: JSON.parse(m[1]) }); } }
ok("the code holds exactly two built-in Greek & Latin Roots lines (the owner's two kids)", lines.length === 2, lines.map(l => l.kid));

// ── CONTROL = this tree with WRANYFAM taken out ──
const BS = "// WRANYFAM_START", BE = "// WRANYFAM_END\n";
ok("the WRANYFAM block is present once, right after WRATTACH_END", count(SRC, BS) === 1 && count(SRC, BE) === 1 && SRC.indexOf("// WRATTACH_END\n" + BS) > 0);
const NOBLOCK = SRC.slice(0, SRC.indexOf(BS)) + SRC.slice(SRC.indexOf(BE) + BE.length);
// which kid's line respells a root the unit's way (design §4.3) — read with the code's own matcher
const wrMatch = new Function(NOBLOCK.slice(NOBLOCK.indexOf("function _wrKeys("), NOBLOCK.indexOf("const WR_OUR_WORDS=")) + "; return _wrMatch;")();
const unitCards = new Function(NOBLOCK.slice(NOBLOCK.indexOf("const WR_DECK="), NOBLOCK.indexOf("// Her rule 2026-10-24: \"add the small block")) + "; return _wrDecks()[0].cards;")();
const respells = l => l.line.some(n => { const c = wrMatch(n, unitCards); return !!(c && c.name !== n); });
const KA = (lines.find(l => !respells(l)) || {}).kid, KB = (lines.find(l => respells(l)) || {}).kid;   // A: names already match · B: respelled
ok("one line already matches the unit, the other spells roots its own way", KA && KB && KA !== KB, { KA, KB });
const LINE = { [KA]: lines.find(l => l.kid === KA).line, [KB]: lines.find(l => l.kid === KB).line };

const PAIRS = [
  ['function _wrEnrollLocked(u){ return !!(u&&(u.id==="word_roots"||u.starter==="word_roots")); }\n',
   'function _wrEnrollLocked(u,kid){ return !!(u&&(u.id==="word_roots"||u.starter==="word_roots"))&&(kid==null||typeof wrHeld!=="function"||wrHeld(u,kid)); }   // 🏛 WRANYFAM: per kid\n'],
  ['const WR_ATTACH_KIDS=' + J([KA, KB]) + ';   // step 4 (her decisions 10/24): ' + cap(KB) + ' works the Beginning book from Lesson 1\n',
   '// step 4 (her decisions 10/24): the second kid works the Beginning book from Lesson 1. 🏛 WRANYFAM: who hooks up = wrHeld (data), no name list\n'],
  ['const WR_RETIRE_BUILTIN=' + J([KB]) + ';\nfunction wrBuiltInRetired(kid,deck){ if(deck!==WR_DECK||WR_RETIRE_BUILTIN.indexOf(kid)<0) return false;\n  const u=((typeof unitStudies!=="undefined"&&unitStudies)||{}).word_roots; return !!(u&&(u.enrolled||{})[kid]); }\n',
   'function wrBuiltInRetired(kid,deck){ if(deck!==WR_DECK) return false;   // 🏛 WRANYFAM: retired when hooked up AND the built-in line spells a root differently\n  const u=((typeof unitStudies!=="undefined"&&unitStudies)||{}).word_roots; return !!(u&&(u.enrolled||{})[kid])&&_wrRespells(kid,u); }\n'],
  ['  if(WR_ATTACH_KIDS.indexOf(kid)<0){ P.why=cap(kid)+" hooks up in a later step."; return P; }\n',
   '  if(!wrHeld(u,kid)){ P.why=cap(kid)+" has no Greek & Latin Roots of their own to keep — start with the + "+cap(kid)+" button instead."; return P; }   // 🏛 WRANYFAM\n'],
  ['  const retire=WR_RETIRE_BUILTIN.indexOf(kid)>=0, bmap={};   // ' + cap(KB) + ': his built-in spelling → the unit card\n',
   '  const retire=_wrRespellsIn(builtIn,cards), bmap={};   // 🏛 WRANYFAM: a built-in line spelled differently → the unit card\n'],
  ["  if(_wrLock) h+='<div style=\"font-size:11.5px;color:var(--muted);font-weight:700;line-height:1.45;padding-bottom:6px\">'+esc(WR_ENROLL_NOTE)+'</div>';\n",
   "  if(_wrLock&&roster.some(k=>_wrEnrollLocked(u,k))) h+='<div style=\"font-size:11.5px;color:var(--muted);font-weight:700;line-height:1.45;padding-bottom:6px\">'+esc(WR_ENROLL_NOTE)+'</div>';   // 🏛 WRANYFAM\n"],
  ["    const ks=((u.kidStage||{})[k])||null;\n    if(ks&&_wrLock){ h+=wrHookedHtml(u,k,ks,esc); }",
   "    const ks=((u.kidStage||{})[k])||null, _wrK=_wrLock&&_wrEnrollLocked(u,k);   // 🏛 WRANYFAM: this kid held to the hook-up?\n    if(ks&&_wrK){ h+=wrHookedHtml(u,k,ks,esc); }"],
  ["    } else if(_wrLock&&typeof WR_ATTACH_KIDS!==\"undefined\"&&WR_ATTACH_KIDS.indexOf(k)>=0){\n      h+=wrAttachHtml(u,k,esc,btn);   // 🏛 WRATTACH: Hook up " + cap(KA) + " → the plan → Yes\n    } else if(_wrLock){\n      h+='<div style=\"display:flex;align-items:center;gap:8px\"><span style=\"font-size:12.5px;font-weight:800;color:#9ca3af;min-width:64px\">'+esc(cap(k))+'</span><span style=\"font-size:11px;color:var(--muted)\">not hooked up yet</span></div>';\n",
   "    } else if(_wrK){   // 🏛 WRANYFAM\n      h+=wrAttachHtml(u,k,esc,btn);   // 🏛 WRATTACH: Hook up <Kid> → the plan → Yes\n"],
  ['  if(typeof _wrEnrollLocked==="function"&&_wrEnrollLocked(u)) return null;   // 🏛 WORDROOTS: attaches through its own step\n',
   '  if(typeof _wrEnrollLocked==="function"&&_wrEnrollLocked(u,kid)) return null;   // 🏛 WORDROOTS: attaches through its own step (WRANYFAM: per kid)\n'],
  ['function unitStageFormOpen(unitId,kid){ if(!momHere()) return; const u=unitStudies[unitId]; if(!u) return;\n  if(typeof _wrEnrollLocked==="function"&&_wrEnrollLocked(u)) return;   // 🏛 WORDROOTS\n',
   'function unitStageFormOpen(unitId,kid){ if(!momHere()) return; const u=unitStudies[unitId]; if(!u) return;\n  if(typeof _wrEnrollLocked==="function"&&_wrEnrollLocked(u,kid)) return;   // 🏛 WORDROOTS (WRANYFAM: per kid)\n'],
  ['  if(!u||(u.enrolled||{})[f.kid]||!_ustCards(u,f.stage).length) return;\n  if(typeof _wrEnrollLocked==="function"&&_wrEnrollLocked(u)) return;   // 🏛 WORDROOTS\n',
   '  if(!u||(u.enrolled||{})[f.kid]||!_ustCards(u,f.stage).length) return;\n  if(typeof _wrEnrollLocked==="function"&&_wrEnrollLocked(u,f.kid)) return;   // 🏛 WORDROOTS (WRANYFAM: per kid)\n'],
  ['  if(typeof _wrEnrollLocked==="function"&&_wrEnrollLocked(u)) return;   // 🏛 WORDROOTS\n  if(book===undefined&&_umbAsks(',
   '  if(typeof _wrEnrollLocked==="function"&&_wrEnrollLocked(u,kid)) return;   // 🏛 WORDROOTS (WRANYFAM: per kid)\n  if(book===undefined&&_umbAsks('],
  ['  if(!u||(u.enrolled||{})[kid]) return;\n  if(typeof _wrEnrollLocked==="function"&&_wrEnrollLocked(u)) return;   // 🏛 WORDROOTS\n  if(typeof uaLocked==="function"&&uaLocked(u,kid)) return;   // 🔗 UNITATTACH\n  const cards=_ustCards(u,f.stage);',
   '  if(!u||(u.enrolled||{})[kid]) return;\n  if(typeof _wrEnrollLocked==="function"&&_wrEnrollLocked(u,kid)) return;   // 🏛 WORDROOTS (WRANYFAM: per kid)\n  if(typeof uaLocked==="function"&&uaLocked(u,kid)) return;   // 🔗 UNITATTACH\n  const cards=_ustCards(u,f.stage);'],
];
let CONTROL = NOBLOCK; const missing = [];
PAIRS.forEach(([before, after], i) => { if (count(CONTROL, after) !== 1) missing.push(i); else CONTROL = CONTROL.replace(after, () => before); });
ok("every tagged line is found exactly once and undone (" + PAIRS.length + " pairs)", !missing.length, missing);
ok("the control has no WRANYFAM left, and has the old name list back", CONTROL.indexOf("WRANYFAM") < 0 && CONTROL.indexOf("const WR_ATTACH_KIDS=") > 0 && CONTROL.indexOf("const WR_RETIRE_BUILTIN=") > 0);

// ── hub's proof (2026-12-03): the real constants — every MAST_BANK_MAP kid with a Greek & Latin Roots line — respell EXACTLY the
// kids the old code retired (WR_RETIRE_BUILTIN, read from the control); the kids it attached but did not retire do not respell ──
{ const map = /const MAST_BANK_MAP=\{([^}]*)\}/.exec(SRC)[1].split(",").map(p => p.split(":").map(x => x.trim())).filter(p => p.length === 2);
  const lineOfBank = cn => { const i = SRC.indexOf("const " + cn + "={"); if (i < 0) return null; const end = SRC.indexOf("\n};", i);
    const m = /"Greek & Latin Roots":(\[[^\]]*\])/.exec(SRC.slice(i, end)); return m ? JSON.parse(m[1]) : null; };
  const withLine = map.map(([kid, cn]) => ({ kid, line: lineOfBank(cn) })).filter(x => x.line);
  const realCards = new Function(SRC.slice(SRC.indexOf("// STARTER_UNITS_START"), SRC.indexOf("// STARTER_UNITS_END")).replace(/^[\s\S]*?(const WR_DECK=)/, "$1").split("// WORDROOTS_END")[0] + "; return _wrDecks()[0].cards;")();
  const resp = withLine.filter(x => x.line.some(n => { const c = wrMatch(n, realCards); return !!(c && c.name !== n); })).map(x => x.kid).sort();
  const oldRetire = JSON.parse(/const WR_RETIRE_BUILTIN=(\[[^\]]*\]);/.exec(CONTROL)[1]).slice().sort();
  const oldAttach = JSON.parse(/const WR_ATTACH_KIDS=(\[[^\]]*\]);/.exec(CONTROL)[1]);
  const diff = withLine.filter(x => (resp.indexOf(x.kid) >= 0) !== (oldRetire.indexOf(x.kid) >= 0)).map(x => ({ kid: x.kid, respelled: x.line.filter(n => { const c = wrMatch(n, realCards); return c && c.name !== n; }) }));
  ok("real MAST_BANK_MAP: " + withLine.length + " kids have a Greek & Latin Roots line; " + resp.length + " respell — exactly the old WR_RETIRE_BUILTIN (" + oldRetire.length + ")", withLine.length >= 1 && J(resp) === J(oldRetire), diff);
  const keptOld = oldAttach.filter(k => oldRetire.indexOf(k) < 0);
  ok("…the " + keptOld.length + " kid(s) the old code attached but did not retire do not respell (and have a line)", keptOld.length >= 1 && keptOld.every(k => withLine.some(x => x.kid === k) && resp.indexOf(k) < 0), keptOld);
  ok("…every kid the old code attached has a built-in line (so wrHeld holds them even before kidStage)", oldAttach.every(k => withLine.some(x => x.kid === k))); }

// ── a world: the real STARTER_UNITS block (WORDROOTS, WRATTACH, WRANYFAM, UNIT_STAGES) + the real check-up start ──
const fnOf = (text, n) => { const i = text.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = text.indexOf("{", i); k < text.length; k++) { if (text[k] === "{") d++; else if (text[k] === "}") { d--; if (!d) return text.slice(i, k + 1); } } };
const lineOf = (text, head) => { const i = text.indexOf(head); if (i < 0) throw new Error("missing " + head); return text.slice(i, text.indexOf("\n", i)); };
function parts(text) {
  return { block: text.slice(text.indexOf("// STARTER_UNITS_START"), text.indexOf("// STARTER_UNITS_END")),
    gate: ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible"].map(n => fnOf(text, n)).join("\n"),
    vocab: text.slice(text.indexOf("const MAST_VOCAB_DEFS={"), text.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS')),
    ck: [lineOf(text, "const CK_DEFAULTS="), lineOf(text, "const CK_UNTESTED=")].concat(["ckSlug", "ckFormRowsHtml", "unitStageCheckup"].map(n => fnOf(text, n))).join("\n") };
}
const NEW = parts(SRC), OLD = parts(CONTROL);
const FIX = {}; [KA, KB].forEach(k => { const f = path.join(__dirname, "test_fixtures", "word_roots_" + k + "_2026-10-24.json"); FIX[k] = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null; });
ok("both read-only snapshots of the owner's kids are in test_fixtures", FIX[KA] && FIX[KB]);

function world(P, o) {
  o = o || {};
  const G = { writes: [], rendered: 0, content: { innerHTML: "" }, mom: o.mom !== false, dry: !!o.dry, masteryData: {}, currData: { subjects: {}, done: {} }, unitStudies: {} };
  (o.owners || []).forEach(k => { const F = FIX[k];
    G.masteryData[k] = new Array(F.itemsLength).fill(null).map((_, i) => F.cards[i] ? JSON.parse(J(F.cards[i])) : { id: "x" + i, subject: "Other", prompt: "p" + i });
    G.masteryData[k + "_custom_items"] = new Array(F.customLength).fill(null).map((_, i) => F.custom[i] ? JSON.parse(J(F.custom[i])) : { cat: "Other", name: "n" + i });
    G.masteryData[k + "_settings"] = JSON.parse(J(F.settings)); G.masteryData[k + "_bank_order"] = JSON.parse(J(F.bankOrder || {}));
    G.currData.subjects[k] = { word_roots: JSON.parse(J(F.subject)) }; G.currData.done[k] = { word_roots: JSON.parse(J(F.done || {})) }; });
  Object.assign(G.masteryData, JSON.parse(J(o.md || {})));
  const db = o.noDb ? null : { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, remove() { G.writes.push(["remove", p]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const BANK = {}; [KA, KB].forEach(k => { BANK[k] = { [D]: LINE[k] }; });
  const w = new Function("G", "db", "BANK", `
    const masteryData=G.masteryData, currData=G.currData; let unitStudies=G.unitStudies;
    function momHere(){ return G.mom; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){ G.rendered++; } const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } let masteryKid=null; const MAST_BANK_MAP=BANK; ${P.vocab}
    ${P.gate}
    ${P.block}
    ${P.ck}
    if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS,_wrSlashDefs(MAST_VOCAB_DEFS));
    return { STARTER_UNITS, _wrEnrollLocked, wrPlanAttach, wrApplyAttach, wrAttachOpen, wrBuiltInRetired, _unitStageRowsHtml, _ustApply, mastFullBank, mastBankEligible,
      unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageMoveUp, unitStageCheckup, unitStageStatus,
      setForm(f){ unitStageForm=f; }, get form(){ return unitStageForm; }, get view(){ return wrAttachView; } };`)(G, db, BANK);
  G.unitStudies.word_roots = w.STARTER_UNITS.word_roots();
  w.G = G; w.u = G.unitStudies.word_roots; return w;
}
const rows = (w, roster) => w._unitStageRowsHtml(w.u, roster);
const paths = w => w.G.writes.map(x => x[1]);
const flush = () => new Promise(r => setTimeout(r, 0));

(async () => {
  const cards = world(NEW).u.decks[0].cards, byName = {}; cards.forEach(c => { byName[c.name] = c; });
  const stage = n => cards.filter(c => c.stage === n).sort((a, b) => a.order - b.order);

  console.log("\n── another family's kid (made up: wren), no roots of her own ──");
  { const n = world(NEW), c = world(OLD), R = ["wren", "pip"];
    const hn = rows(n, R), hc = rows(c, R);
    ok("today (control): no + button, “not hooked up yet”, the hook-up note — no way to start", hc.indexOf("unitStageFormOpen(") < 0 && count(hc, "not hooked up yet") === 2 && /hooks up to each kid/.test(hc));
    ok("now: + Wren and + Pip, like any staged starter unit", /unitStageFormOpen\('word_roots','wren'\)/.test(hn) && /unitStageFormOpen\('word_roots','pip'\)/.test(hn));
    ok("…no hook-up button, no hook-up note, no “not hooked up yet”", hn.indexOf("wrAttachOpen(") < 0 && !/hooks up to each kid/.test(hn) && !/not hooked up yet/.test(hn));
    c.unitStageFormOpen("word_roots", "wren"); ok("control: + can't open the form", c.form === null);
    n.unitStageFormOpen("word_roots", "wren");
    ok("now: + opens the staged form at stage 1, “I’ll pick what they already know”", n.form && n.form.kid === "wren" && n.form.stage === 1 && n.form.how === "knows");
    const f = rows(n, R);
    ok("the form lists all six stages", [1, 2, 3, 4, 5, 6].every(s => f.indexOf('<option value="' + s + '"') > 0) && /6\. More roots/.test(f));
    ok("“Already knows” lists the Beginning lessons in order (Lesson 1, 2, … 24)", /through the Lesson 1<\/option><option value="Lesson 2"/.test(f) && /through the Lesson 24</.test(f));
    ok("the How-to-start choices are there, including 🩺 Check-up first", /I’ll pick what they already know/.test(f) && /Check-up first \(Mom checks\)/.test(f));
    ok("no book picker and no book map (no book plan)", !/Their book|Math book|Book map/.test(f));
    ok("nothing written by opening the form", n.G.writes.length === 0); }

  { // 1) start at the beginning
    const n = world(NEW); n.unitStageFormOpen("word_roots", "wren"); n.unitStageEnroll(); await flush();
    const P = paths(n), up = n.G.writes.find(x => x[1] === "mastery/wren"), bank = n.G.writes.find(x => x[1] === "mastery/wren_custom_items");
    const ks = n.G.writes.find(x => x[1] === "unitStudies/word_roots/kidStage/wren");
    ok("start at stage 1: kidStage = stage 1, nothing known, no book, no via", ks && ks[0] === "set" && ks[2].stage === 1 && ks[2].knows === "" && ks[2].subject === "" && ks[2].map === "" && !("via" in ks[2]), ks && ks[2]);
    ok("…enrolled", P.indexOf("unitStudies/word_roots/enrolled/wren") >= 0 && n.u.enrolled.wren === true);
    const items = Object.values(up[2]);
    ok("…two new cards (the deck's intro cap), the first two Lesson 1 roots, as flip cards with their backs", items.length === 2 && J(items.map(i => i.prompt)) === J(stage(1).slice(0, 2).map(c => c.name)) && items.every(i => i.status === "introduction" && i.subject === D && i.answer === byName[i.prompt].def), items.map(i => i.prompt));
    ok("…the whole Beginning stage waits in the bank — no lesson gate (no ch), no book", Object.values(bank[2]).length === stage(1).length && Object.values(bank[2]).every(b => b.cat === D && !("ch" in b)));
    ok("…deck style flip, 2 at a time", J(n.G.writes.find(x => x[1] === "mastery/wren_settings/cat_modes")[2]) === J({ [D]: "flip" }) && J(n.G.writes.find(x => x[1] === "mastery/wren_settings/cat_intro_max")[2]) === J({ [D]: 2 }));
    ok("…no cat_gate, nothing for any other kid", !P.some(p => /cat_gate/.test(p)) && P.every(p => /\/wren(_|$)|\/wren$/.test(p) || /^mastery\/wren/.test(p)), P);
    ok("…backs for names a key can hold; slash names keep theirs on the card", (() => { const d = (n.G.writes.find(x => x[1] === "mastery/wren_settings/definitions") || [])[2] || {}; return Object.keys(d).every(k => k.indexOf("/") < 0) && Object.keys(d).length > 0; })());
    const h = rows(n, ["wren"]);
    ok("…her row now shows the stock stage row (Stage 1 · Word Roots Beginning), not “Hooked up”", /Stage 1 · Word Roots Beginning/.test(h) && !/Hooked up/.test(h) && /Start Stage 2: Word Roots Level 1/.test(h), h.slice(0, 600));
    const before = n.G.writes.length; n.unitStageMoveUp("word_roots", "wren", undefined, undefined);
    ok("…and ➡ moves her up like any staged unit (stage 2 written)", n.G.writes.slice(before).some(x => x[1] === "unitStudies/word_roots/kidStage/wren" && x[2].stage === 2), n.G.writes.slice(before).map(x => x[1])); }

  { // 2) already knows through Lesson 3
    const n = world(NEW); n.unitStageFormOpen("word_roots", "wren"); n.unitStageFormSet("knows", "Lesson 3"); n.unitStageEnroll(); await flush();
    const items = Object.values(n.G.writes.find(x => x[1] === "mastery/wren")[2]);
    const known = stage(1).filter(c => c.lesson <= 3).map(c => c.name), next = stage(1).filter(c => c.lesson === 4).slice(0, 2).map(c => c.name);
    ok("“already knows through Lesson 3”: every Lesson 1–3 root goes straight to review", known.every(nm => items.some(i => i.prompt === nm && i.status === "active" && i.placed)) && items.filter(i => i.status === "active").length === known.length, items.map(i => i.prompt + ":" + i.status));
    ok("…and the first two Lesson 4 roots start learning", J(items.filter(i => i.status === "introduction").map(i => i.prompt)) === J(next));
    ok("…kidStage keeps what she knows", n.G.writes.find(x => x[1] === "unitStudies/word_roots/kidStage/wren")[2].knows === "Lesson 3"); }

  { // 3) any stage: Level 2
    const n = world(NEW); n.unitStageFormOpen("word_roots", "wren"); n.unitStageFormSet("stage", "3"); n.unitStageEnroll(); await flush();
    const bank = Object.values(n.G.writes.find(x => x[1] === "mastery/wren_custom_items")[2]);
    ok("start at stage 3 (Level 2): only Level 2 roots go into her bank", bank.length === stage(3).length && bank.every(b => byName[b.name].stage === 3));
    ok("…kidStage stage 3", n.G.writes.find(x => x[1] === "unitStudies/word_roots/kidStage/wren")[2].stage === 3); }

  { // 4) 🩺 check-up first
    const n = world(NEW); n.unitStageFormOpen("word_roots", "wren"); n.unitStageFormSet("how", "checkup"); n.unitStageFormSet("stage", "2");
    const f = rows(n, ["wren"]);
    ok("check-up form: checks a day + the rest of a passed family + “Start check-up for Wren”", /Checks a day/.test(f) && /Rest of a passed family/.test(f) && /unitStageCheckup\(\)/.test(f) && /Start check-up for Wren/.test(f));
    n.unitStageCheckup();
    const P = paths(n), sess = n.G.writes.find(x => x[1] === "mastery/wren_sessions/checkup_word_roots_2"), ks = n.G.writes.find(x => x[1] === "unitStudies/word_roots/kidStage/wren");
    ok("check-up: one session for the Level 1 stage, Mom checks", sess && sess[2].kind === "checkup" && sess[2].who === "mom" && sess[2].unit === "word_roots" && sess[2].stage === 2 && /Word Roots Level 1/.test(sess[2].name), sess && sess[2]);
    ok("…kidStage points at the check-up; enrolled; deck style flip", ks && ks[2].checkup === "checkup_word_roots_2" && ks[2].stage === 2 && P.indexOf("unitStudies/word_roots/enrolled/wren") >= 0 && J(n.G.writes.find(x => x[1] === "mastery/wren_settings/cat_modes")[2]) === J({ [D]: "flip" }));
    ok("…no cards written yet (the check-up places them)", P.indexOf("mastery/wren") < 0 && P.indexOf("mastery/wren_custom_items") < 0, P);
    const c = world(OLD); c.setForm({ unitId: "word_roots", kid: "wren", stage: 2, knows: "", subject: "", map: "", how: "checkup" }); c.unitStageCheckup();
    ok("control: the same check-up start writes nothing (locked today)", c.G.writes.length === 0); }

  { // control: a forced form writes nothing today
    const c = world(OLD); c.setForm({ unitId: "word_roots", kid: "wren", stage: 1, knows: "", subject: "", map: "", how: "knows" }); c.unitStageEnroll();
    ok("control: a forced stock start writes nothing today", c.G.writes.length === 0 && !c.u.enrolled); }

  console.log("\n── dry run and non-Mom write nothing ──");
  { const n = world(NEW, { dry: true }); n.unitStageFormOpen("word_roots", "wren"); n.unitStageEnroll();
    const m = world(NEW, { dry: true }); m.unitStageFormOpen("word_roots", "wren"); m.unitStageFormSet("knows", "Lesson 3"); m.unitStageEnroll();
    const k = world(NEW, { dry: true }); k.unitStageFormOpen("word_roots", "wren"); k.unitStageFormSet("how", "checkup"); k.unitStageCheckup(); await flush();
    ok("?dryrun=1: start, already-knows and check-up write nothing to the database", n.G.writes.length === 0 && m.G.writes.length === 0 && k.G.writes.length === 0);
    const o = world(NEW, { mom: false }); o.unitStageFormOpen("word_roots", "wren"); o.setForm({ unitId: "word_roots", kid: "wren", stage: 1, knows: "", subject: "", map: "", how: "knows" }); o.unitStageEnroll(); o.unitStageCheckup();
    ok("not Mom: no form, no writes", o.G.writes.length === 0 && !o.u.enrolled); }

  console.log("\n── a kid with Greek & Latin Roots of their own (made up: fern) stays on the hook-up ──");
  { const md = { fern: [{ id: "fer_tele", subject: D, prompt: "tele", status: "active" }], fern_settings: { cat_modes: { [D]: "flash" }, definitions: { tele: "her own back" } } };
    const n = world(NEW, { md }), h = rows(n, ["fern", "wren"]), before = J(n.G.masteryData);
    ok("her row: 🔗 Hook up, no + (the stock start would reset her deck's style and backs)", /wrAttachOpen\('fern'\)/.test(h) && !/unitStageFormOpen\('word_roots','fern'\)/.test(h) && /unitStageFormOpen\('word_roots','wren'\)/.test(h) && /hooks up to each kid/.test(h));
    n.unitStageFormOpen("word_roots", "fern"); n.setForm({ unitId: "word_roots", kid: "fern", stage: 1, knows: "", subject: "", map: "", how: "knows" }); n.unitStageEnroll(); n.unitStageCheckup();
    ok("…forced stock start and check-up write nothing; _ustApply refuses; her data untouched", n.G.writes.length === 0 && n._ustApply(n.u, "fern", 1, "", "", "") === null && J(n.G.masteryData) === before);
    const b = world(NEW, { md: { fern_custom_items: [{ cat: D, name: "geo" }] } });
    ok("…a waiting bank entry alone counts too", /wrAttachOpen\('fern'\)/.test(rows(b, ["fern"]))); }
  ok("a caller that names no kid stays locked, as before", world(NEW)._wrEnrollLocked(world(NEW).u) === true && world(NEW)._wrEnrollLocked({ id: "all_about_spelling" }, "wren") === false);

  console.log("\n── the owner's two hooked-up kids: identical to the control ──");
  const TS = 1761300000000;
  for (const K of [KA, KB]) {
    const tag = K === KA ? "kid A (names already match)" : "kid B (respelled line)";
    const n = world(NEW, { owners: [KA, KB] }), c = world(OLD, { owners: [KA, KB] });
    const pn = n.wrPlanAttach(K, TS), pc = c.wrPlanAttach(K, TS);
    ok(tag + ": the hook-up plan is byte-identical (writes, order, open now, held, summary)", pc.ok && J(pn) === J(pc), { n: pn.why, c: pc.why });
    ok(tag + ": the page is byte-identical before the hook-up (note + both kids' rows)", rows(n, [KB, KA]) === rows(c, [KB, KA]));
    n.wrAttachOpen(K); c.wrAttachOpen(K);
    ok(tag + ": the open plan panel is byte-identical", rows(n, [KB, KA]) === rows(c, [KB, KA]));
    ok(tag + ": stock + / forced start / check-up / _ustApply still refuse (no writes)", (() => { const w = world(NEW, { owners: [KA, KB] }), b = J(w.G.masteryData);
      w.unitStageFormOpen("word_roots", K); const f0 = w.form; w.setForm({ unitId: "word_roots", kid: K, stage: 1, knows: "", subject: "", map: "", how: "knows" }); w.unitStageEnroll(); w.unitStageCheckup();
      return f0 === null && w.G.writes.length === 0 && w._ustApply(w.u, K, 1, "", "", "") === null && J(w.G.masteryData) === b; })());
    ok(tag + ": built-in roots line / bank before Yes is identical", J(n.mastFullBank(K)) === J(c.mastFullBank(K)) && n.wrBuiltInRetired(K, D) === c.wrBuiltInRetired(K, D) && n.wrBuiltInRetired(K, D) === false);
    n.view.plan = n.wrPlanAttach(K, TS); c.view.plan = c.wrPlanAttach(K, TS);   // the same plan time on both sides
    n.wrApplyAttach(n.view.plan); c.wrApplyAttach(c.view.plan); await flush();
    ok(tag + ": Yes writes the identical multi-path update", n.G.writes.length === 1 && J(n.G.writes) === J(c.G.writes), { n: n.G.writes.length, c: c.G.writes.length });
    ok(tag + ": after Yes the page is byte-identical (✓ Hooked up)", rows(n, [KB, KA]) === rows(c, [KB, KA]) && /Hooked up/.test(rows(n, [K])));
    ok(tag + ": after Yes the bank, the retired line and what can start are identical", J(n.mastFullBank(K)) === J(c.mastFullBank(K)) && n.wrBuiltInRetired(K, D) === c.wrBuiltInRetired(K, D) && J(n.mastBankEligible(K, D)) === J(c.mastBankEligible(K, D)));
    ok(tag + ": " + (K === KB ? "its old line is retired once hooked up" : "its line is never retired"), n.wrBuiltInRetired(K, D) === (K === KB));
    const before = n.G.writes.length; n.unitStageMoveUp("word_roots", K); n.unitStageFormOpen("word_roots", K); n.setForm({ unitId: "word_roots", kid: K, stage: 2, knows: "", subject: "", map: "", how: "knows" }); n.unitStageEnroll();
    ok(tag + ": hooked up — ➡ move-up and the stock start still refuse", n.G.writes.length === before && n.u.kidStage[K].stage === 1 && n.u.kidStage[K].via === "wr_attach");
    ok(tag + ": a second Yes refuses the same way (“already hooked up”)", J(n.wrPlanAttach(K, TS)) === J(c.wrPlanAttach(K, TS)) && /already/.test(n.wrPlanAttach(K, TS).why));
  }
  { const n = world(NEW, { owners: [KA, KB], dry: true }), c = world(OLD, { owners: [KA, KB], dry: true });
    n.wrAttachOpen(KA); c.wrAttachOpen(KA); const rn = n.wrApplyAttach(n.view.plan), rc = c.wrApplyAttach(c.view.plan);
    ok("dry run: the hook-up's Yes writes nothing, same as the control", rn === false && rc === false && n.G.writes.length === 0 && c.G.writes.length === 0 && rows(n, [KA]) === rows(c, [KA])); }
  { // her family's page with a younger kid (made up) who has no roots: the hooked-up rows are unchanged, the new kid gets +
    const n = world(NEW, { owners: [KA, KB] }), c = world(OLD, { owners: [KA, KB] });
    [n, c].forEach(w => { w.wrAttachOpen(KA); w.wrApplyAttach(w.view.plan); });
    await flush(); [n, c].forEach(w => { w.wrAttachOpen(KB); w.wrApplyAttach(w.view.plan); }); await flush();
    const split = h => h.split('<div style="padding:8px 0;border-top:1px solid #f3f1ee">');
    const hn = split(rows(n, [KB, KA, "moss"])), hc = split(rows(c, [KB, KA, "moss"]));
    ok("both hooked up: the note and both rows are byte-identical", hn[0] === hc[0] && hn[1] === hc[1] && hn[2] === hc[2]);
    ok("…the one visible change on her page: a kid with no roots shows + Moss instead of “not hooked up yet”", /not hooked up yet/.test(hc[3]) && /unitStageFormOpen\('word_roots','moss'\)/.test(hn[3])); }

  console.log("\n── no kid name in the Word Roots code ──");
  const code = text => { const a = text.indexOf("// WORDROOTS_START"), b = text.indexOf("// WRATTACH_END"); const e = text.indexOf(BE); const blk = text.slice(a, b) + (e > 0 ? text.slice(text.indexOf(BS), e) : "");
    return blk.split("\n").map(l => /^\s*\/\//.test(l) ? "" : l.replace(/\s{2,}\/\/.*$/, "")).join("\n"); };
  const kids = Object.keys((/const MAST_BANK_MAP=\{([^}]*)\}/.exec(SRC) || [])[1] ? Object.fromEntries(/const MAST_BANK_MAP=\{([^}]*)\}/.exec(SRC)[1].split(",").map(p => [p.split(":")[0].trim(), 1])) : {});
  const hits = t => kids.filter(k => new RegExp("\\b" + k + "\\b", "i").test(code(t)));
  ok("the family's kid ids are known to the check (" + kids.length + ")", kids.length >= 2 && kids.indexOf(KA) >= 0 && kids.indexOf(KB) >= 0);
  ok("WORDROOTS + WRATTACH + WRANYFAM code (comments aside) names no kid", !hits(SRC).length, hits(SRC));
  ok("…the check bites: the control's code names both", hits(CONTROL).indexOf(KA) >= 0 && hits(CONTROL).indexOf(KB) >= 0);
  ok("WRANYFAM cites 2026-12-03 and writes nothing", /WRANYFAM_START[^\n]*2026-12-03/.test(SRC) && !/\bdb\b|\.ref\(|\.update\(|\.remove\(|\.transaction\(/.test(SRC.slice(SRC.indexOf(BS), SRC.indexOf(BE))));
  ok("no 🔀 in index.html", SRC.indexOf("\u{1F500}") < 0);

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
