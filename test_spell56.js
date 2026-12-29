// 🐝 SPELL56 — the Spelling Path's 5th–6th grade stages (8–16) on the same unit and the same "Spelling" deck, so a child on the
// path keeps their place and every card; and NB_SPELL56, the paper: the Spell it and Word Play pages in the 📚 5th–6th grade
// notebook and in the built-in 6th grade notebook. Adrienne 2026-12-25, the 5th–6th grade build, piece 8. Made-up kids only.
// Run: node test_spell56.js   (CHROME_BIN=<chrome> to also measure that the pages fit; else Playwright's Chromium when there
// is one, else that part is skipped)
//   1. index.html: one SPELL56 block, dated, writes nothing; the word list is the same text in notebooks.js
//   2. the words: Stages 1–7 exactly as they were; nine new stages; each new word once, legal, short enough for the tiles;
//      every marked word is made of its two parts the way its group says; no word that sounds like another
//   3. the unit: the same record with sixteen stages; a kid keeps their place and cards; no hook-up row, no kid named
//   4. paper: Spell it + Word Play in the 5th–6th notebook and the 6th grade notebook only when Spelling cards are being
//      learned or missed; else byte for byte
//   5. the pages fit
//   6. the fixture: test_fixtures/spell56_out.js takes it all out
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const S78 = require("./test_fixtures/spell78_out.js");   // 🐝 SPELL78 (2026-12-28), the 7th–8th grade stages on top of these: taken out first, so this test sees the path as SPELL56 left it
const HTML = S78.out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));
const NBSRC = S78.nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));
const FX = require("./test_fixtures/spell56_out.js");
const OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|sara|sarah|taylor|kenzie|makenzie|dewalt|burris|howe|melanie|david|zuri)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

function boot(src, o) {
  o = o || {};
  const sl = (A, B) => src.indexOf(A) < 0 ? "" : src.slice(src.indexOf(A), src.indexOf(B));
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END")) + "\n" + sl("// SPELLPATH_START", "// SPELLPATH_END") + "\n" + sl("// SPELL56_START", "// SPELL56_END");
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n");
  const G = { writes: [], masteryData: o.md || {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" }, bank: o.bank || {} };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    let masteryKid="kida"; const MAST_BANK_MAP=G.bank; const MAST_VOCAB_DEFS={};
    ${GATE}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, uaPlanAttach, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus, unitStageMoveUp,
      SPL_STAGES, splFind, splParts, SPL56_STAGES: typeof SPL56_STAGES==="undefined"?null:SPL56_STAGES, SPL56_KIN: typeof SPL56_KIN==="undefined"?null:SPL56_KIN,
      wfSpellDecks: typeof _wfSpellDecks==="function"?_wfSpellDecks:null };`)(G, db);
  w.G = G; return w;
}

// ── 1. index.html ──
console.log("\n1. index.html");
const A = "// SPELL56_START", B = "// SPELL56_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// SPELLPATH_END\n" + A) > 0, "one SPELL56 block, right after SPELLPATH (which is not touched)");
ok(/Adrienne 2026-12-25/.test(blk) && /lower levels that should have been learned/.test(blk) && /rule 2026-12-18/.test(blk) && /credit for what they have done/.test(blk) && /NOTES_app_blocks\.md § SPELL56/.test(blk) && /test_spell56\.js/.test(blk), "its header: the dated ask in her words, the rules it follows, the test, the notes pointer");
ok(!FB.test(code(blk)) && HTML.indexOf("\u{1F500}") < 0, "no Firebase or storage in the block; no shuffle emoji in index.html");
const named = code(blk).split("\n").filter((l) => NAMES.test(l));
ok(!named.length && !/UA_ATTACH|gradeStart|flowAfter/.test(code(blk)), "no kid or family is named in the code; no hook-up row, no grade start, no unit path step", named);
const shared = (s) => { const i = s.indexOf("// SPELLWORDS56_START"), j = s.indexOf("// SPELLWORDS56_END"); return i < 0 || j < 0 ? null : s.slice(i, j).split("\n").map((l) => l.trim()).join("\n"); };
ok(shared(HTML) && shared(HTML) === shared(NBSRC) && once(HTML, "// SPELLWORDS56_START") && once(NBSRC, "// SPELLWORDS56_START"), "the new word list is the same text in index.html and notebooks.js");
const notesA = fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8"), notesN = fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8");
ok(notesA.indexOf("\n## SPELL56\n") > 0 && notesA.indexOf("\n## ", notesA.indexOf("\n## SPELL56\n") + 5) > 0 && notesN.indexOf("\n## NB_SPELL56\n") > 0 && notesN.indexOf("\n## ", notesN.indexOf("\n## NB_SPELL56\n") + 5) > 0, "its sections in the two notes files, mid-file (not at the end, where every open pull request would collide)");

// ── 2. the words ──
console.log("\n2. The words");
const w = boot(HTML), old = boot(OLDHTML);
const rowsOf = (x) => { const r = []; x.SPL_STAGES.forEach((st) => st.groups.forEach((g) => g[2].split(" ").forEach((y) => r.push({ w: y, st: st.n, g: g[0], k: g[1] })))); return r; };
const rows = rowsOf(w), rowsOld = rowsOf(old), fresh = rows.filter((r) => r.st >= 8), freshW = fresh.map((r) => r.w);
ok(J(old.SPL_STAGES.map((s) => s.n)) === J([1, 2, 3, 4, 5, 6, 7]) && J(w.SPL_STAGES.slice(0, 7)) === J(old.SPL_STAGES) && J(rows.slice(0, rowsOld.length)) === J(rowsOld), "Stages 1–7: every stage, group and word exactly as before, in the same order");
ok(J(w.SPL_STAGES.map((s) => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]) && fresh.length >= 250 && fresh.length <= 320, "nine new stages, 8 to 16, " + fresh.length + " words");
ok(new Set(rows.map((r) => r.w)).size === rows.length, "every word of the whole path is there once (no new word repeats an old one)", rows.map((r) => r.w).filter((x, i, a) => a.indexOf(x) !== i));
ok(freshW.every((x) => /^[a-z][a-z']{2,11}$/.test(x)) && freshW.filter((x) => /'/.test(x)).every((x) => fresh.find((r) => r.w === x).st === 8), "small letters only (an apostrophe only in Stage 8's contractions), 12 at most: every word fits the letter tiles", freshW.filter((x) => !/^[a-z][a-z']{2,11}$/.test(x)));
const gnames = [].concat(...w.SPL_STAGES.map((s) => s.groups.map((g) => g[0])));
ok(new Set(gnames).size === gnames.length && w.SPL_STAGES.slice(7).every((s) => s.groups.length >= 2 && s.groups.every((g) => g[2].split(" ").length >= 6 && ["add2", "e2", "dbl2", "y2", ""].indexOf(g[1]) >= 0)), "every group has its own name, six or more words, and a known way of being built");
// every marked word is made of its two parts the way its group says
const built = (r) => { const p = w.splParts(r.w, r.k); if (!p) return false; const b = p.base, e = p.end;
  return r.k === "add2" ? b + e === r.w : r.k === "e2" ? /e$/.test(b) && b.slice(0, -1) + e === r.w : r.k === "y2" ? /y$/.test(b) && b.slice(0, -1) + "i" + e === r.w : r.k === "dbl2" ? b + b.slice(-1) + e === r.w : false; };
const wrong = fresh.filter((r) => r.k ? !built(r) : w.splParts(r.w, r.k) !== null).map((r) => r.w);
ok(!wrong.length && fresh.filter((r) => r.k).length >= 120, fresh.filter((r) => r.k).length + " built words: each is its two parts put together the way its group says (just joined, e dropped, letter doubled, y to i); a spelling to know is never taken apart", wrong);
const P = (x) => { const r = fresh.find((y) => y.w === x), p = r && w.splParts(x, r.k); return p ? p.base + "+" + p.end : null; };
ok(P("incorrect") === "in+correct" && P("irregular") === "ir+regular" && P("lovable") === "love+able" && P("famous") === "fame+ous" && P("reliable") === "rely+able" && P("mysterious") === "mystery+ous" && P("education") === "educate+ion" &&
  P("beginning") === "begin+ing" && P("occurred") === "occur+ed" && P("opened") === "open+ed" && P("telescope") === "tele+scope" && P("something") === "some+thing" && P("heroes") === "hero+es" && P("information") === "inform+ation" && P("rhythm") === null, "by hand: in + correct, love + able, rely + able, educate + ion, begin + ing, open + ed, tele + scope, some + thing …");
ok(rowsOld.every((r) => J(w.splParts(r.w, r.k)) === J(old.splParts(r.w, r.k)) && J(w.splFind(r.w)) === J(old.splFind(r.w))) && w.splParts("lovable", "") === null && w.splParts("zzz", "add2") === null, "splParts and splFind answer every word of Stages 1–7 as before; a marked kind never guesses (an unknown word → null)");
ok(J(w.splFind("Beginning")) === J({ stage: 12, label: "Doubling in longer words", group: "Double it: the last beat is the strong one", kind: "dbl2" }) && w.splFind("don't").stage === 8 && w.splFind("begin") === null, "splFind knows the new words by their plain name (the marks never reach a card)");
ok(fresh.every((r) => !/[+=]/.test(r.w)) && w.SPL_STAGES.slice(7).every((s) => s.groups.every((g) => !/[+=]/.test(g[2]))), "no mark is left in a word");
const wfWords = w.wfSpellDecks()[0].cards.map((c) => c.name);
ok(wfWords.length > 100 && !freshW.some((x) => wfWords.indexOf(x) >= 0), "no new word is also a Word Families spelling word");
const ALIKE = "their there they're theyre to too two your you're youre its it's hear here know no knew new right write piece peace wear where weather whether which witch whole hole would wood wait weight threw through taught taut one won sea see be bee by buy for four ate eight our hour made maid mail male meat meet road rode sale sail son sun tail tale week weak plain plane break brake great grate principal principle past passed heard herd flour flower close clothes desert dessert accept except affect effect loose lose quiet quite than then who's whose we'll he'll i'll we'd we've aloud allowed stationary stationery capital capitol council counsel patience patients presence presents cereal serial feet feat deer dear".split(" ");
ok(!freshW.some((x) => ALIKE.indexOf(x) >= 0) && /STILL LEFT OUT: words that sound alike/.test(blk), "no sound-alike word (their / there, principal / principle, who's / whose …) — the block says they are still left out");
ok(w.SPL_STAGES[7].label === "Plurals, joined words and apostrophes" && ["leaves", "heroes", "children", "something", "don't"].every((x) => w.splFind(x).stage === 8) && /L\.2\.2c/.test(blk) && /L\.3\.1b/.test(blk), "Stage 8 is the lower-level catch-up the research found: plurals that change, joined words, apostrophes");
ok(Object.keys(w.SPL56_KIN).every((k) => { const f = w.splFind(k); return f && f.stage === 13 && /^[a-z]+$/.test(w.SPL56_KIN[k]) && w.SPL56_KIN[k] !== k; }) && fresh.filter((r) => r.st === 13).every((r) => w.SPL56_KIN[r.w]), "every Stage 13 word has a word of its family for the grown-up (sign → signal), and only those");

// ── 3. the unit ──
console.log("\n3. The unit");
const u = w.STARTER_UNITS.spelling_path(), uo = old.STARTER_UNITS.spelling_path();
ok(u.id === "spelling_path" && u.starter === "spelling_path" && u.starterVer === 2 && uo.starterVer === 1 && u.title === uo.title && u.family === uo.family && u.nbInsert === false && /5th and 6th grade/.test(u.desc) && /Stage 8 catches up/.test(u.desc) && u.desc.length < 1100 && !NAMES.test(u.desc), "the same record: number 2 (a family's copy gets the stages by Mom's ＋ Add the new stages), its words about itself brought up to date");
ok(J(u.stages.slice(0, 7)) === J(uo.stages) && J(u.stages) === J(w.SPL_STAGES.map((s) => ({ n: s.n, label: s.label, weeklyFrom: 0 }))), "sixteen stages; the first seven as they were");
const D = u.decks[0], Do = uo.decks[0];
ok(u.decks.length === 1 && D.key === "Spelling" && D.mode === "spell" && D.introCap === 4 && !D.side && J(D.cards.slice(0, Do.cards.length)) === J(Do.cards), "one deck, the app's Spelling deck; every card of Stages 1–7 keeps its name, group, stage and order");
ok(J(D.cards.slice(Do.cards.length).map((c) => [c.name, c.family, c.stage])) === J(fresh.map((r) => [r.w, r.g, r.st])) && D.cards.every((c, i) => c.order === i + 1 && c.def == null && J(Object.keys(c)) === J(["name", "family", "stage", "order"])), "the new cards follow, one per word, no back (the card never spells it for them)");
ok(J(Object.keys(w.STARTER_UNITS)) === J(Object.keys(old.STARTER_UNITS)) && Object.keys(old.STARTER_UNITS).filter((k) => k !== "spelling_path").every((k) => { try { return J(w.STARTER_UNITS[k]()) === J(old.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(w.STARTER_HOWTO) === J(old.STARTER_HOWTO), "every other starter unit and every How-to is exactly as before");
ok(J(Object.keys(w.UA_ATTACH)) === J(Object.keys(old.UA_ATTACH)) && !w.UA_ATTACH.spelling_path, "no hook-up row: a child on a spelling book stays on the book (NOHOOK 2026-12-24 holds)");
{
  // a kid who finished Stage 7 on the path as it was: their place and every card stay; Stage 8 is simply next
  const card = (p, st) => ({ id: "k_" + p, subject: "Spelling", prompt: p, status: "active", tier: "weekly", tally_dots: 3 });
  const md = { kida: rowsOld.map((r) => card(r.w)), kida_custom_items: rowsOld.map((r) => ({ cat: "Spelling", name: r.w })), kida_settings: { cat_modes: { Spelling: "spell" }, cat_intro_max: { Spelling: 3 } } };
  const k = boot(HTML, { md }); k.G.unitStudies.spelling_path = Object.assign(k.STARTER_UNITS.spelling_path(), { kidStage: { kida: { stage: 7 } }, enrolled: { kida: true } });
  const before = J(md.kida);
  const st = k.unitStageStatus(k.G.unitStudies.spelling_path, "kida");
  ok(st.ready && st.next && st.next.n === 8 && J(md.kida) === before && !k.G.writes.length, "a kid at Stage 7 with every word on the ladder: ready for Stage 8, nothing of theirs changed, nothing written", st);
  k.unitStageMoveUp("spelling_path", "kida");
  const sp = md.kida.filter((i) => i.subject === "Spelling");
  ok(J(sp.slice(0, rowsOld.length)) === before && J(sp.filter((i) => i.status === "introduction").map((i) => i.prompt)) === J(["leaves", "wolves", "shelves"]) && md.kida_settings.cat_intro_max.Spelling === 3, "moved up by Mom’s ➡: the old cards are untouched, leaves / wolves / shelves start, their own “new at a time” (3) stays", [sp.length, sp.filter((i) => i.status === "introduction").map((i) => i.prompt), J(sp.slice(0, rowsOld.length)) === before, md.kida_settings.cat_intro_max]);
  ok(k.G.writes.every((x) => /^(mastery\/kida(_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/spelling_path\/(kidStage|enrolled)\/kida)$/.test(x[1])), "writes are targeted paths only (the stock stage form's own)", k.G.writes.map((x) => x[1]));
}
{
  // a new 5th grader placed at Stage 9
  const k = boot(HTML); k.G.unitStudies.spelling_path = k.STARTER_UNITS.spelling_path(); const md = k.G.masteryData;
  k.unitStageFormOpen("spelling_path", "kidb"); k.unitStageFormSet("stage", "9"); k.unitStageEnroll();
  const sp = md.kidb.filter((i) => i.subject === "Spelling");
  ok(J(sp.map((i) => i.prompt)) === J(["preview", "preheat", "prepay", "preschool"]) && sp.every((i) => i.status === "introduction" && i.answer == null) && md.kidb_settings.cat_modes.Spelling === "spell", "a new kid placed at Stage 9: preview, preheat, prepay, preschool to spell, said out loud", sp.map((i) => i.prompt));
  const mine = md.kidb_custom_items.filter((c) => c.cat === "Spelling").map((c) => c.name);
  ok(mine.indexOf("preview") >= 0 && mine.indexOf("accommodate") < 0 && mine.every((x) => w.splFind(x).stage <= 9), "the kid's list holds no word of a later stage (the drill never runs ahead)");
  // a contraction is a card like any other
  const k2 = boot(HTML); k2.G.unitStudies.spelling_path = k2.STARTER_UNITS.spelling_path();
  k2.unitStageFormOpen("spelling_path", "kidc"); k2.unitStageFormSet("stage", "8"); k2.unitStageEnroll();
  ok(k2.G.masteryData.kidc_custom_items.some((c) => c.name === "don't") && /\^\[A-Za-z\]\[A-Za-z'’\\-\]\*\$/.test(HTML.slice(HTML.indexOf("function spellPlayable("), HTML.indexOf("function spellPlayable(") + 500)), "Stage 8's contractions are in the kid's list, and the letter tiles take an apostrophe (spellPlayable)");
}

// ── 4. paper ──
console.log("\n4. Paper");
const NA = "  // NB_SPELL56_START", NBE = "  // NB_SPELL56_END\n";
const nblk = NBSRC.slice(NBSRC.indexOf(NA), NBSRC.indexOf(NBE) + NBE.length);
ok(once(NBSRC, NA) && once(NBSRC, NBE) && NBSRC.indexOf("  // NB_SPELL34_END\n\n" + NA) > 0, "one NB_SPELL56 block in notebooks.js, right after NB_SPELL34");
ok(/Adrienne 2026-12-25/.test(nblk) && /His rule 2026-12-18/.test(nblk) && /NOTES_notebook_hub_blocks\.md § NB_SPELL56/.test(nblk) && /test_spell56\.js/.test(nblk), "its header: the dated ask, the rule, the test, the notes pointer");
ok(!/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|localStorage|HA_LS|document\.|window\.|\beval\s*\(/i.test(code(nblk)) && !NAMES.test(code(nblk)) && !/\u{1F500}/u.test(nblk), "no Firebase, storage, DOM or eval; no kid or family name; no shuffle emoji");
const rest = NBSRC.replace(nblk, "").split("\n");
const hooks = rest.filter((l) => /\bs56\b/.test(l)), lnHooks = rest.filter((l) => /\bsp56ln\b/.test(l));
ok(hooks.length === 3 && hooks.every((l) => /NB_SPELL56/.test(l)) && /typeof sp56Week === "function"/.test(hooks[0]) && lnHooks.length === 2 && lnHooks.every((l) => /NB_SPELL56/.test(l)) && /typeof sp56LnWeek === "function"/.test(lnHooks[0]) && rest.filter((l) => /sp56[A-Z]|SP56_|SPL56_/.test(l)).length === 2, "three marked lines in the library builder and two in the 6th grade builder (each first one guarded by typeof); named nowhere else");

const TYPES = { b12: "lib12", b34: "lib34", b56: "lib56", b78: "lib78" };
function load(src) { const c = { window: { haNbTypeOf: (k) => TYPES[k] || "" }, console }; vm.createContext(c); vm.runInContext(src, c); return c.window.HoweNotebooks; }
const NEW = load(NBSRC), OLD = load(OLDNB), NEW0 = load(require("./test_fixtures/miss_back_out.js").nb(NBSRC));   // NEW0: 🔁 MISSBACK (2026-12-27) taken out, so only this block is compared
const DATES = { monday: "Dec 14", tuesday: "Dec 15", wednesday: "Dec 16", thursday: "Dec 17", friday: "Dec 18" };
const card = (subject, prompt, status, x) => Object.assign({ id: subject.slice(0, 3) + "_" + prompt, subject, prompt, status: status || "active", tier: status === "introduction" ? "daily" : "weekly", drop_count: 0 }, x || {});
const ctxOf = (kid, items, more) => Object.assign({ nbKid: kid, kidName: "Sam", weekNum: "week15", weekDates: "Dec 14–18, 2026", weekData: { dates: DATES, tasks: [] }, masteryItems: items, letterSounds: {}, extraPages: {}, pageTurns: null }, more || {});
const gen = (NB, kid, items, more) => NB.generate(kid, JSON.parse(J(ctxOf(kid, items, more))));
const labels = (h) => (h.match(/class="page-label">[^<]*/g) || []).map((s) => s.slice(19));
const pageOf = (h, re) => { const p = h.split('<div class="page-label">').filter((x) => re.test(x.slice(0, 60)))[0]; return p || ""; };
const PLAIN = [card("Math Facts", "6 × 7")];
const sp = (ws, status, x) => ws.map((x2) => card("Spelling", x2, status, x));
const LEARN = sp(["incorrect", "impossible", "lovable", "beginning"], "introduction"), KNOWN = sp(["preview", "preheat", "leaves"]);
const MISSED = sp(["sign", "telescope", "accommodate", "don't"], "active", { recentMiss: 1 });
const ALLSP = PLAIN.concat(KNOWN, LEARN, MISSED), BOOK = { spelling: { title: "Spelling", sections: [{ label: "Mon–Tue", words: ["cat", "hat"] }], practice: [] } };
const LN = Object.keys(NEW.GENERATORS).filter((k) => /6th|5th/.test(String((NEW.GENERATORS[k] || {}).label || "")) || k === ["l", "i", "n", "c", "o", "l", "n"].join(""))[0];

let same = 0; const diff = [];
const cmp = (kid, items, what, more) => { if (J(gen(NEW0, kid, items, more)) === J(gen(OLD, kid, items, more))) same++; else diff.push(what); };
cmp("b56", PLAIN, "5th–6th, no Spelling cards");
cmp("b56", PLAIN.concat(KNOWN), "5th–6th, Spelling cards all known, none missed");
["b12", "b78"].forEach((k) => cmp(k, ALLSP, k));
cmp("b34", PLAIN.concat(sp(["making", "taking", "hoping", "smiled"], "introduction"), sp(["running", "sitting", "believe"], "active", { recentMiss: 1 })), "3rd–4th with words of Stages 1–7");
Object.keys(NEW.GENERATORS).filter((k) => k !== LN).forEach((k) => cmp(k, ALLSP, k));
cmp(LN, PLAIN.concat(KNOWN), "6th grade notebook, nothing being learned");
cmp(LN, ALLSP, "6th grade notebook in a week its own spelling book prints a Spelling page", BOOK);
ok(LN && !diff.length && same >= 9, "no Spelling cards, nothing being learned or missed, the other bands, 3rd–4th on its own stages, every other built-in notebook, the 6th grade notebook on its spelling book: identical (" + same + ")", diff);

const out = gen(NEW, "b56", ALLSP), before = gen(OLD, "b56", ALLSP);
const lab = labels(out.student), labOld = labels(before.student), at = lab.indexOf("Spell It — Week 15");
ok(lab.length === labOld.length + 2 && at > 0 && lab[at + 1] === "Word Play — Week 15" && at + 2 === lab.length - 1, "5th–6th notebook, learning + missed words: two new pages, Spell It then Word Play, just before the last page", lab.slice(-4));
ok(J(lab.filter((x, i) => i !== at && i !== at + 1)) === J(labOld), "every other page is still there, in the same order");
const WEEK = ["incorrect", "impossible", "lovable", "beginning", "sign", "telescope", "accommodate", "don't"];
const spell = pageOf(out.student, /^Spell It/), play = pageOf(out.student, /^Word Play/);
ok(spell && !WEEK.some((x) => spell.indexOf(x) >= 0) && (spell.match(/cover it, then again/g) || []).length === 8, "Spell It: eight numbered blank lines and never a word (the app does not supply what a child must spell)");
ok(/🧩 Take it apart/.test(play) && (play.match(/class="sp34-row"/g) || []).length === 4 && /Each word is made of two parts/.test(play) && !/>correct<|>love<|>begin</.test(play) && !/ \+ correct|love \+ able/.test(play), "Word Play · Take it apart: four built words, blanks for the two parts — the answer is not on the page");
ok(/🔍 Look closely/.test(play) && />sign</.test(play) && />accommodate</.test(play) && /✏️ Build a sentence/.test(play) && play.indexOf("don't") < 0 && play.indexOf("don&#39;t") < 0, "Word Play · Look closely for the spellings to know (sign, accommodate), a sentence; the contraction stays off the boxes");
const guide = pageOf(out.parent, /^Parent guide — Week/), key = pageOf(out.parent, /^Parent guide — Word Play/);
ok(WEEK.every((x) => guide.indexOf(x) > 0) && /Spell it and Word play/.test(guide) && /giving trouble: sign, telescope, accommodate, don't/.test(guide), "the parent guide lists the words to say and the ones giving trouble");
ok(/in \+ correct \(nothing changed\)/.test(key) && /love \+ able \(the e was dropped\)/.test(key) && /begin \+ ing \(the last letter was doubled\)/.test(key) && /The part to watch: the letter that makes no sound\. A word of its family lets you hear it: signal\./.test(key) && /The part to watch: the double letters\./.test(key), "the grown-up's Word Play page: each word's two parts, what changed, the part to watch, and for sign the family word that lets it be heard");
ok(J(gen(NEW, "b56", ALLSP)) === J(out), "a reprint is identical (nothing stored)");
{
  const srt = gen(NEW, "b56", sp(["incorrect", "invisible", "impolite", "illegal", "illogical", "irregular"], "introduction")), sp2 = pageOf(srt.student, /^Word Play/), k2 = pageOf(srt.parent, /^Parent guide — Word Play/);
  ok(/🗂 Sort it/.test(sp2) && />in and im mean not</.test(sp2) && />il and ir mean not</.test(sp2) && /in and im mean not: incorrect, invisible, impolite/.test(k2), "Sort it sorts by the new groups (in / im against il / ir)");
  const o34 = gen(NEW, "b34", sp(["leaves", "heroes", "something", "children"], "introduction")), p34 = pageOf(o34.student, /^Word Play/), k34 = pageOf(o34.parent, /^Parent guide — Word Play/);
  ok(/Take it apart/.test(p34) && /hero \+ es \(nothing changed\)/.test(k34) && /some \+ thing/.test(k34) && /the f turns to v before es/.test(k34), "a 4th grader who reaches Stage 8 gets the same help on the 3rd–4th pages (heroes = hero + es; leaves: the f turns to v)");
  const kin = gen(NEW, "b56", sp(["competition"], "introduction"));
  ok(/A word of its family lets you hear it: compete\./.test(pageOf(kin.parent, /^Parent guide — Word Play/)), "competition: the grown-up is told its family word, compete");
}
{
  // the built-in 6th grade notebook
  const ln = gen(NEW, LN, ALLSP), lnOld = gen(OLD, LN, ALLSP), l = labels(ln.student), lo = labels(lnOld.student), i = l.indexOf("Spell It — Week 15");
  ok(l.length === lo.length + 2 && i > 0 && l[i + 1] === "Word Play — Week 15" && J(l.filter((x, j) => j !== i && j !== i + 1)) === J(lo), "6th grade notebook, no Spelling page from a book that week: Spell It and Word Play join; every other page as before");
  const s = pageOf(ln.student, /^Spell It/), p = pageOf(ln.student, /^Word Play/), a = pageOf(ln.parent, /^Spell It and Word Play/);
  ok((s.match(/class="sp56-row"/g) || []).length === 8 && !WEEK.some((x) => s.indexOf(x) >= 0) && /Take it apart/.test(p) && !/\{\{ln:/.test(ln.student + ln.parent), "its Spell It: eight blank lines and never a word; its Word Play in the notebook's own colours");
  ok(labels(ln.parent).length === labels(lnOld.parent).length + 1 && WEEK.every((x) => a.indexOf(x) > 0) && /not for the child/.test(a) && /love \+ able \(the e was dropped\)/.test(a) && /signal/.test(a), "the Teaching Companion gets one page: the words to say and what a right Word Play page looks like");
}

// ── 5. the pages fit (headless Chrome, when there is one) ──
(async () => {
  console.log("\n5. The pages fit");
  let chromePath = process.env.CHROME_BIN || "";
  if (!chromePath) { try { chromePath = require("playwright").chromium.executablePath(); } catch (e) { chromePath = ""; } }
  if (!chromePath || !fs.existsSync(chromePath)) console.log("  – no Chrome here: the fit check is skipped");
  else {
    const { execFileSync } = require("child_process");
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "spell56-")), f = path.join(dir, "p.html");
    const LONG = sp(["prehistoric", "irresistible", "responsible", "presentation"], "introduction").concat(sp(["electrician", "intelligent", "accommodate", "immediately"], "active", { recentMiss: 1 }));
    const probe = "<script>window.onload=function(){document.fonts.ready.then(function(){var r=[];document.querySelectorAll('.page').forEach(function(pg){var b=pg.querySelector('.body');var bad=0;pg.querySelectorAll('.wp-b > div, .wp-lk, .sp56-spell').forEach(function(d){if(d.scrollWidth>d.clientWidth+1||(d.className.indexOf('wp-sent')<0&&d.scrollHeight>d.clientHeight+1))bad++;});var s=pg.querySelector('.wp-sent, .sp56-sent');r.push([pg.scrollHeight<=pg.clientHeight+1&&(!b||b.scrollHeight<=b.clientHeight+1),bad,s?s.offsetHeight:0]);});document.title='FIT'+JSON.stringify(r);});};</script>";
    const res = [];
    [["b56", ALLSP], ["b56", LONG], [LN, ALLSP], [LN, LONG]].forEach((x) => {
      const o = gen(NEW, x[0], x[1]), pages = o.student.split('<div class="page-label">'), html = pages[0] + pages.filter((p) => /^(Spell It|Word Play)/.test(p)).map((p) => '<div class="page-label">' + p).join("\n");
      fs.writeFileSync(f, html.replace("</head>", probe + "</head>"));
      let dom = ""; try { dom = execFileSync(chromePath, ["--headless", "--no-sandbox", "--disable-gpu", "--virtual-time-budget=4000", "--dump-dom", "file://" + f], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] }); } catch (e) { dom = ""; }
      const m = /<title>FIT([^<]*)<\/title>/.exec(dom); res.push(m ? JSON.parse(m[1].replace(/&quot;/g, '"')) : null);
    });
    ok(res.every((r) => r && r.length === 2 && r.every((x) => x[0] && x[1] === 0 && (x[2] === 0 || x[2] >= 90))), "Spell It and Word Play fit the sheet in both notebooks, no box spills, long words stay on one line, the sentence box keeps its room (a usual week and a week of eight long words)", res);
  }

  // ── 6. the fixture ──
  console.log("\n6. The fixture");
  ok(!/SPELL56|SPELLWORDS56|SPL56_|_spl56Was/.test(OLDHTML) && OLDHTML.length < HTML.length && /SPELLPATH_START/.test(OLDHTML) && /SPELLWORDS_END/.test(OLDHTML), "spell56_out.out takes SPELL56 out of index.html with no trace; the Spelling Path stays");
  ok(!/NB_SPELL56|SPELLWORDS56|SPL56_|sp56|SP56_|\bs56\b/.test(OLDNB) && /NB_SPELL34_START/.test(OLDNB) && /SPELLPAGE_START/.test(OLDNB), "spell56_out.nb takes NB_SPELL56 and its five lines out of notebooks.js; NB_SPELL34 and the book's Spelling page stay");
  const SPO = require("./test_fixtures/spell_path_out.js");
  ok(!/SPELL56|SPELLPATH/.test(SPO.out(HTML)) && !/NB_SPELL56|NB_SPELL34/.test(SPO.nb(NBSRC)) && load(SPO.nb(NBSRC)), "the older fixture (spell_path_out) takes this one out first, so the tests that use it still load");
  ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("spell56_out.js") >= 0, "test_drill_pause.js takes it out (through test_fixtures/control_chain.js)");

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
