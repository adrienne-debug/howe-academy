// 🐝 SPELL78 — the Spelling Path's 7th–8th grade stages (17–24) on the same unit and the same "Spelling" deck, so a child on the
// path keeps their place and every card; and NB_SPELL78, the paper: the Spell it and Word Play pages in the 📚 7th–8th grade
// notebook. Adrienne 2026-12-28, the 7th–8th grade build, piece 7. Made-up kids only.
// Run: node test_spell78.js   (CHROME_BIN=<chrome> to also measure that the pages fit; else Playwright's Chromium when there
// is one, else that part is skipped)
//   1. index.html: one SPELL78 block, dated, writes nothing; the word list is the same text in notebooks.js
//   2. the words: Stages 1–16 exactly as they were; eight new stages; each new word once, letters only, short enough for the
//      tiles; every marked word is its two parts; no word that sounds the same as another; every mixed-up pair is whole
//   3. the unit: the same record with twenty-four stages; a kid keeps their place and cards; no hook-up row, no kid named
//   4. paper: Spell it + Word Play in the 7th–8th notebook only when Spelling cards are being learned or missed; else byte for byte
//   5. the pages fit
//   6. the fixture: test_fixtures/spell78_out.js takes it all out
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/spell78_out.js");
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
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END")) + "\n" + sl("// SPELLPATH_START", "// SPELLPATH_END") + "\n" + sl("// SPELL56_START", "// SPELL56_END") + "\n" + sl("// SPELL78_START", "// SPELL78_END");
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
      SPL_STAGES, splFind, splParts, SPL56_STAGES: typeof SPL56_STAGES==="undefined"?null:SPL56_STAGES, SPL56_KIN: typeof SPL56_KIN==="undefined"?null:SPL56_KIN, S78: typeof SPL78_STAGES==="undefined"?null:{ FROM: SPL78_FROM, KIN: SPL78_KIN, PAIR: SPL78_PAIR },
      wfSpellDecks: typeof _wfSpellDecks==="function"?_wfSpellDecks:null };`)(G, db);
  w.G = G; return w;
}

// ── 1. index.html ──
console.log("\n1. index.html");
const A = "// SPELL78_START", B = "// SPELL78_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// SPELL56_END\n" + A) > 0, "one SPELL78 block, right after SPELL56 (which is not touched)");
ok(/Adrienne 2026-12-28/.test(blk) && /hard and confused words, words from Greek, Latin and French/.test(blk) && /rule 2026-12-18/.test(blk) && /credit for what they have done/.test(blk) && /NOTES_app_blocks\.md § SPELL78/.test(blk) && /test_spell78\.js/.test(blk), "its header: the dated ask, the rules it follows, the test, the notes pointer");
ok(!FB.test(code(blk)) && HTML.indexOf("\u{1F500}") < 0, "no Firebase or storage in the block; no shuffle emoji in index.html");
const named = code(blk).split("\n").filter((l) => NAMES.test(l));
ok(!named.length && !/UA_ATTACH|gradeStart|flowAfter/.test(code(blk)), "no kid or family is named in the code; no hook-up row, no grade start, no unit path step", named);
const shared = (s) => { const i = s.indexOf("// SPELLWORDS78_START"), j = s.indexOf("// SPELLWORDS78_END"); return i < 0 || j < 0 ? null : s.slice(i, j).split("\n").map((l) => l.trim()).join("\n"); };
ok(shared(HTML) && shared(HTML) === shared(NBSRC) && once(HTML, "// SPELLWORDS78_START") && once(NBSRC, "// SPELLWORDS78_START"), "the new word list is the same text in index.html and notebooks.js");
const notesA = fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8"), notesN = fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8");
ok(notesA.indexOf("\n## SPELL78\n") > 0 && notesA.indexOf("\n## ", notesA.indexOf("\n## SPELL78\n") + 5) > 0 && notesN.indexOf("\n## NB_SPELL78\n") > 0 && notesN.indexOf("\n## ", notesN.indexOf("\n## NB_SPELL78\n") + 5) > 0, "its sections in the two notes files, mid-file (not at the end, where every open pull request would collide)");

// ── 2. the words ──
console.log("\n2. The words");
const w = boot(HTML), old = boot(OLDHTML);
const rowsOf = (x) => { const r = []; x.SPL_STAGES.forEach((st) => st.groups.forEach((g) => g[2].split(" ").forEach((y) => r.push({ w: y, st: st.n, g: g[0], k: g[1] })))); return r; };
const rows = rowsOf(w), rowsOld = rowsOf(old), fresh = rows.filter((r) => r.st >= 17), freshW = fresh.map((r) => r.w);
const N16 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
ok(J(old.SPL_STAGES.map((s) => s.n)) === J(N16) && J(w.SPL_STAGES.slice(0, 16)) === J(old.SPL_STAGES) && J(rows.slice(0, rowsOld.length)) === J(rowsOld), "Stages 1–16: every stage, group and word exactly as before, in the same order");
ok(J(w.SPL_STAGES.map((s) => s.n)) === J(N16.concat([17, 18, 19, 20, 21, 22, 23, 24])) && fresh.length >= 320 && fresh.length <= 400, "eight new stages, 17 to 24, " + fresh.length + " words");
ok(J(w.SPL_STAGES.slice(16).map((s) => s.label)) === J(["Beginnings that blend in", "Endings that sound alike", "Letters that change in the family", "More Greek word parts", "More Latin roots", "Words from French", "Words that get mixed up", "Hardest words"]), "their names, in the order they are taught");
ok(new Set(rows.map((r) => r.w)).size === rows.length, "every word of the whole path is there once (no new word repeats an old one)", rows.map((r) => r.w).filter((x, i, a) => a.indexOf(x) !== i));
const MAXLEN = +(/SPELL_WORD_MAX=(\d+)/.exec(HTML) || [])[1];
ok(MAXLEN === 12 && freshW.every((x) => /^[a-z]{3,12}$/.test(x)), "small letters only, 12 at most (SPELL_WORD_MAX): every word fits the letter tiles", freshW.filter((x) => !/^[a-z]{3,12}$/.test(x)));
const gnames = [].concat(...w.SPL_STAGES.map((s) => s.groups.map((g) => g[0])));
ok(new Set(gnames).size === gnames.length && w.SPL_STAGES.slice(16).every((s) => s.groups.length >= 3 && s.groups.every((g) => g[0].length <= 44 && g[2].split(" ").length >= 6 && ["add2", ""].indexOf(g[1]) >= 0)), "every group has its own name (short enough for a column head), six or more words, and a known way of being built");
const wrong = fresh.filter((r) => { const p = w.splParts(r.w, r.k); return r.k ? !(p && p.base + p.end === r.w) : p !== null; }).map((r) => r.w);
ok(!wrong.length && fresh.filter((r) => r.k).length >= 20, fresh.filter((r) => r.k).length + " built words: each is its two parts put together with nothing changed; a spelling to know is never taken apart", wrong);
const P = (x) => { const r = fresh.find((y) => y.w === x), p = r && w.splParts(x, r.k); return p ? p.base + "+" + p.end : null; };
ok(P("noticeable") === "notice+able" && P("advantageous") === "advantage+ous" && P("biology") === "bio+logy" && P("geography") === "geo+graphy" && P("thermometer") === "thermo+meter" && P("diameter") === "dia+meter" && P("account") === null && P("chef") === null, "by hand: notice + able, advantage + ous, bio + logy, geo + graphy, thermo + meter, dia + meter; account and chef are spellings to know");
ok(rowsOld.every((r) => J(w.splParts(r.w, r.k)) === J(old.splParts(r.w, r.k)) && J(w.splFind(r.w)) === J(old.splFind(r.w))) && w.splParts("zzz", "add2") === null, "splParts and splFind answer every word of Stages 1–16 as before; a marked kind never guesses (an unknown word → null)");
ok(J(w.splFind("Chauffeur")) === J({ stage: 22, label: "Words from French", group: "French: ch says sh", kind: "" }) && w.splFind("noticeable").stage === 18 && w.splFind("notice") === null, "splFind knows the new words by their plain name (the marks never reach a card)");
ok(fresh.every((r) => !/[+=]/.test(r.w)) && w.SPL_STAGES.slice(16).every((s) => s.groups.every((g) => !/[+=]/.test(g[2]))), "no mark is left in a word");
const wfWords = w.wfSpellDecks()[0].cards.map((c) => c.name);
ok(wfWords.length > 100 && !freshW.some((x) => wfWords.indexOf(x) >= 0), "no new word is also a Word Families spelling word");
// words that sound the SAME as another word: the card only says the word, so these can never be told apart
const SAME = "their there they're to too two your you're its it's hear here know no knew new right write piece peace wear where weather whether which witch whole hole would wood wait weight threw through taught taut one won sea see be bee by buy for four ate eight our hour made maid mail male meat meet road rode sale sail son sun tail tale week weak plain plane break brake great grate principal principle past passed heard herd flour flower who's whose aloud allowed stationary stationery capital capitol council counsel patience patients presence presents cereal serial feet feat deer dear affect effect accept except descent dissent seize seas ceiling sealing aisle isle heir air chute shoot lightning lightening formally formerly eminent imminent allusion illusion desert dessert complement compliment cite site sight course coarse lesson lessen miner minor naval navel pedal peddle manner manor colonel kernel".split(" ");
const sameHit = freshW.filter((x) => SAME.indexOf(x) >= 0);
ok(!sameHit.length && /STILL LEFT OUT/.test(blk) && /principal \/ principle/.test(blk), "no word that sounds the same as another (their / there, principal / principle, affect / effect, pedal / peddle …) — the block says sound-alikes are still left out", sameHit);
const S = w.S78, st19 = fresh.filter((r) => r.st === 19), st23 = fresh.filter((r) => r.st === 23), all = rows.map((r) => r.w);
ok(S && J(Object.keys(S.FROM).concat(Object.keys(S.KIN)).sort()) === J(st19.map((r) => r.w).sort()) && Object.keys(S.KIN).every((k) => w.splFind(k).group === "A quiet vowel that ity lets you hear" && S.KIN[k].indexOf(k.slice(0, -2)) === 0 && /ity$/.test(S.KIN[k])) && Object.keys(S.FROM).every((k) => /^[a-z]+$/.test(S.FROM[k]) && S.FROM[k] !== k && S.FROM[k].slice(0, 2) === k.slice(0, 2)), "every Stage 19 word has the word it comes from (reception: receive) or the ity word that lets its vowel be heard (similar: similarity), and only those");
ok(J(Object.keys(S.PAIR).sort()) === J(st23.map((r) => r.w).sort()) && st23.every((r) => { const o = S.PAIR[r.w], f = w.splFind(o); return f && o !== r.w && SAME.indexOf(o) < 0 && (f.stage !== 23 || (S.PAIR[o] === r.w && f.group === r.g)); }), "every Stage 23 word has the word it gets mixed up with; the other word is on the path too, and a pair inside the stage sits in one group so the two are learned side by side", st23.filter((r) => !w.splFind(S.PAIR[r.w])).map((r) => r.w));
ok(S.PAIR.loose === "lose" && S.PAIR.advise === "advice" && S.PAIR.collage === "college" && S.PAIR.breath === "breathe" && S.PAIR.personnel === "personal" && S.PAIR.conscience === "conscious" && S.FROM.reception === "receive" && S.FROM.omission === "omit" && S.FROM.maintenance === "maintain" && S.KIN.familiar === "familiarity", "by hand: loose / lose, advise / advice, collage / college, breath / breathe; reception from receive, omission from omit, maintenance from maintain");

// ── 3. the unit ──
console.log("\n3. The unit");
const u = w.STARTER_UNITS.spelling_path(), uo = old.STARTER_UNITS.spelling_path();
ok(u.id === "spelling_path" && u.starter === "spelling_path" && u.starterVer === 3 && uo.starterVer === 2 && u.title === uo.title && u.family === uo.family && u.nbInsert === false && /3rd to 8th grade/.test(u.desc) && /Stages 17 to 24 \(7th and 8th grade\)/.test(u.desc) && u.desc.length < 1500 && !NAMES.test(u.desc), "the same record: number 3 (a family's copy gets the stages by Mom's ＋ Add the new stages), its words about itself brought up to date");
ok(J(u.stages.slice(0, 16)) === J(uo.stages) && J(u.stages) === J(w.SPL_STAGES.map((s) => ({ n: s.n, label: s.label, weeklyFrom: 0 }))), "twenty-four stages; the first sixteen as they were");
const D = u.decks[0], Do = uo.decks[0];
ok(u.decks.length === 1 && D.key === "Spelling" && D.mode === "spell" && D.introCap === 4 && !D.side && J(D.cards.slice(0, Do.cards.length)) === J(Do.cards), "one deck, the app's Spelling deck; every card of Stages 1–16 keeps its name, group, stage and order");
ok(J(D.cards.slice(Do.cards.length).map((c) => [c.name, c.family, c.stage])) === J(fresh.map((r) => [r.w, r.g, r.st])) && D.cards.every((c, i) => c.order === i + 1 && c.def == null && J(Object.keys(c)) === J(["name", "family", "stage", "order"])), "the new cards follow, one per word, no back (the card never spells it for them)");
ok(J(Object.keys(w.STARTER_UNITS)) === J(Object.keys(old.STARTER_UNITS)) && Object.keys(old.STARTER_UNITS).filter((k) => k !== "spelling_path").every((k) => { try { return J(w.STARTER_UNITS[k]()) === J(old.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(w.STARTER_HOWTO) === J(old.STARTER_HOWTO), "every other starter unit and every How-to is exactly as before");
ok(J(Object.keys(w.UA_ATTACH)) === J(Object.keys(old.UA_ATTACH)) && !w.UA_ATTACH.spelling_path, "no hook-up row: a child on a spelling book stays on the book (NOHOOK 2026-12-24 holds)");
{
  // a kid who finished Stage 16 on the path as it was: their place and every card stay; Stage 17 is simply next
  const card = (p) => ({ id: "k_" + p, subject: "Spelling", prompt: p, status: "active", tier: "weekly", tally_dots: 3 });
  const md = { kida: rowsOld.map((r) => card(r.w)), kida_custom_items: rowsOld.map((r) => ({ cat: "Spelling", name: r.w })), kida_settings: { cat_modes: { Spelling: "spell" }, cat_intro_max: { Spelling: 3 } } };
  const k = boot(HTML, { md }); k.G.unitStudies.spelling_path = Object.assign(k.STARTER_UNITS.spelling_path(), { kidStage: { kida: { stage: 16 } }, enrolled: { kida: true } });
  const before = J(md.kida);
  const st = k.unitStageStatus(k.G.unitStudies.spelling_path, "kida");
  ok(st.ready && st.next && st.next.n === 17 && J(md.kida) === before && !k.G.writes.length, "a kid at Stage 16 with every word on the ladder: ready for Stage 17, nothing of theirs changed, nothing written", st);
  k.unitStageMoveUp("spelling_path", "kida");
  const sp = md.kida.filter((i) => i.subject === "Spelling");
  ok(J(sp.slice(0, rowsOld.length)) === before && J(sp.filter((i) => i.status === "introduction").map((i) => i.prompt)) === J(["account", "accuse", "accompany"]) && md.kida_settings.cat_intro_max.Spelling === 3, "moved up by Mom’s ➡: the old cards are untouched, account / accuse / accompany start, their own “new at a time” (3) stays", [sp.length, sp.filter((i) => i.status === "introduction").map((i) => i.prompt), md.kida_settings.cat_intro_max]);
  ok(k.G.writes.every((x) => /^(mastery\/kida(_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/spelling_path\/(kidStage|enrolled)\/kida)$/.test(x[1])), "writes are targeted paths only (the stock stage form's own)", k.G.writes.map((x) => x[1]));
}
{
  // a new 8th grader placed at Stage 22
  const k = boot(HTML); k.G.unitStudies.spelling_path = k.STARTER_UNITS.spelling_path(); const md = k.G.masteryData;
  k.unitStageFormOpen("spelling_path", "kidb"); k.unitStageFormSet("stage", "22"); k.unitStageEnroll();
  const sp = md.kidb.filter((i) => i.subject === "Spelling");
  ok(J(sp.map((i) => i.prompt)) === J(["chef", "machine", "brochure", "parachute"]) && sp.every((i) => i.status === "introduction" && i.answer == null) && md.kidb_settings.cat_modes.Spelling === "spell", "a new kid placed at Stage 22: chef, machine, brochure, parachute to spell, said out loud", sp.map((i) => i.prompt));
  const mine = md.kidb_custom_items.filter((c) => c.cat === "Spelling").map((c) => c.name);
  ok(mine.indexOf("chef") >= 0 && mine.indexOf("loose") < 0 && mine.every((x) => w.splFind(x).stage <= 22), "the kid's list holds no word of a later stage (the drill never runs ahead)");
}

// ── 4. paper ──
console.log("\n4. Paper");
const NA = "  // NB_SPELL78_START", NBE = "  // NB_SPELL78_END\n";
const nblk = NBSRC.slice(NBSRC.indexOf(NA), NBSRC.indexOf(NBE) + NBE.length);
ok(once(NBSRC, NA) && once(NBSRC, NBE) && NBSRC.indexOf("  // NB_SPELL56_END\n\n" + NA) > 0, "one NB_SPELL78 block in notebooks.js, right after NB_SPELL56");
ok(/Adrienne 2026-12-28/.test(nblk) && /Her rule 2026-12-18/.test(nblk) && /NOTES_notebook_hub_blocks\.md § NB_SPELL78/.test(nblk) && /test_spell78\.js/.test(nblk) && /no new page and no new\s+\/\/\s+part on a page/.test(nblk), "its header: the dated ask, the rule, the test, the notes pointer, and that it adds no new page or part (nothing for the look to match)");
ok(!/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|localStorage|HA_LS|document\.|window\.|\beval\s*\(/i.test(code(nblk)) && !NAMES.test(code(nblk)) && !/\u{1F500}/u.test(nblk), "no Firebase, storage, DOM or eval; no kid or family name; no shuffle emoji");
const rest = NBSRC.replace(nblk, "").split("\n");
const hooks = rest.filter((l) => /\bs78\b/.test(l));
ok(hooks.length === 3 && hooks.every((l) => /NB_SPELL78/.test(l)) && /typeof sp78Week === "function"/.test(hooks[0]) && rest.filter((l) => /sp78[A-Z]|SP78_|SPL78_/.test(l)).length === 1, "three marked lines in the library builder (the first guarded by typeof); named nowhere else");

const TYPES = { b12: "lib12", b34: "lib34", b56: "lib56", b78: "lib78" };
function load(src) { const c = { window: { haNbTypeOf: (k) => TYPES[k] || "" }, console }; vm.createContext(c); vm.runInContext(src, c); return c.window.HoweNotebooks; }
const NEW = load(NBSRC), OLD = load(OLDNB);
const DATES = { monday: "Dec 14", tuesday: "Dec 15", wednesday: "Dec 16", thursday: "Dec 17", friday: "Dec 18" };
const card = (subject, prompt, status, x) => Object.assign({ id: subject.slice(0, 3) + "_" + prompt, subject, prompt, status: status || "active", tier: status === "introduction" ? "daily" : "weekly", drop_count: 0 }, x || {});
const ctxOf = (kid, items, more) => Object.assign({ nbKid: kid, kidName: "Sam", weekNum: "week15", weekDates: "Dec 14–18, 2026", weekData: { dates: DATES, tasks: [] }, masteryItems: items, letterSounds: {}, extraPages: {}, pageTurns: null }, more || {});
const gen = (NB, kid, items, more) => NB.generate(kid, JSON.parse(J(ctxOf(kid, items, more))));
const labels = (h) => (h.match(/class="page-label">[^<]*/g) || []).map((s) => s.slice(19));
const pageOf = (h, re) => { const p = h.split('<div class="page-label">').filter((x) => re.test(x.slice(0, 60)))[0]; return p || ""; };
const PLAIN = [card("Math Facts", "6 × 7")];
const sp = (ws, status, x) => ws.map((x2) => card("Spelling", x2, status, x));
const LEARN = sp(["account", "noticeable", "biology", "reception"], "introduction"), KNOWN = sp(["accuse", "official", "leaves"]);
const MISSED = sp(["similar", "loose", "chef", "weird"], "active", { recentMiss: 1 });
const ALLSP = PLAIN.concat(KNOWN, LEARN, MISSED);

let same = 0; const diff = [];
const cmp = (kid, items, what, more) => { if (J(gen(NEW, kid, items, more)) === J(gen(OLD, kid, items, more))) same++; else diff.push(what); };
cmp("b78", PLAIN, "7th–8th, no Spelling cards");
cmp("b78", PLAIN.concat(KNOWN), "7th–8th, Spelling cards all known, none missed");
cmp("b12", ALLSP, "1st–2nd");
cmp("b34", PLAIN.concat(sp(["making", "taking", "hoping", "smiled"], "introduction"), sp(["running", "sitting", "believe"], "active", { recentMiss: 1 })), "3rd–4th with words of Stages 1–7");
cmp("b56", PLAIN.concat(sp(["incorrect", "impossible", "lovable", "beginning"], "introduction"), sp(["sign", "telescope", "accommodate", "don't"], "active", { recentMiss: 1 })), "5th–6th with words of Stages 8–16");
Object.keys(NEW.GENERATORS).forEach((k) => cmp(k, PLAIN.concat(KNOWN), k));
ok(!diff.length && same >= 9, "no Spelling cards, nothing being learned or missed, the younger bands on their own stages, every built-in notebook: identical (" + same + ")", diff);

const out = gen(NEW, "b78", ALLSP), before = gen(OLD, "b78", ALLSP);
const lab = labels(out.student), labOld = labels(before.student), at = lab.indexOf("Spell It — Week 15");
ok(lab.length === labOld.length + 2 && at > 0 && lab[at + 1] === "Word Play — Week 15" && at + 2 === lab.length - 1, "7th–8th notebook, learning + missed words: two new pages, Spell It then Word Play, just before the last page", lab.slice(-4));
ok(J(lab.filter((x, i) => i !== at && i !== at + 1)) === J(labOld), "every other page is still there, in the same order");
const WEEK = ["account", "noticeable", "biology", "reception", "similar", "loose", "chef", "weird"];
const spell = pageOf(out.student, /^Spell It/), play = pageOf(out.student, /^Word Play/);
ok(spell && !WEEK.some((x) => spell.indexOf(x) >= 0), "Spell It: blank lines and never a word (the app does not supply what a child must spell)");
ok(/🧩 Take it apart/.test(play) && (play.match(/class="sp34-row"/g) || []).length === 2 && /Each word is made of two parts/.test(play) && !/>notice<|>logy<|notice \+ able|bio \+ logy/.test(play), "Word Play · Take it apart: the two built words, blanks for the two parts — the answer is not on the page");
ok(/🔍 Look closely/.test(play) && />similar</.test(play) && />loose</.test(play) && /✏️ Build a sentence/.test(play) && !/>lose<|similarity|receive/.test(play), "Word Play · Look closely for two spellings to know, the missed ones first (similar, loose); the helper words (lose, similarity, receive) are never on the child's page");
const guide = pageOf(out.parent, /^Parent guide — Week/), key = pageOf(out.parent, /^Parent guide — Word Play/);
ok(WEEK.every((x) => guide.indexOf(x) > 0) && /Spell it and Word play/.test(guide) && /giving trouble: similar, loose, chef, weird/.test(guide), "the parent guide lists the words to say and the ones giving trouble");
ok(/notice \+ able \(nothing changed\)/.test(key) && /bio \+ logy \(nothing changed\)/.test(key) && /The part to watch: the quiet vowel in the last beat\. A word of its family lets you hear it: similarity\./.test(key) && /The part to watch: the one sound that is different from the other word\. It gets mixed up with lose: say both and listen for the difference\./.test(key), "the grown-up's Word Play page: each built word's two parts, the part to watch, similar's family word, and the word loose gets mixed up with");
ok(J(gen(NEW, "b78", ALLSP)) === J(out), "a reprint is identical (nothing stored)");
{
  const srt = gen(NEW, "b78", sp(["chef", "machine", "brochure", "antique", "unique", "technique"], "introduction")), sp2 = pageOf(srt.student, /^Word Play/), k2 = pageOf(srt.parent, /^Parent guide — Word Play/);
  ok(/🗂 Sort it/.test(sp2) && />French: ch says sh</.test(sp2) && />French: que says k</.test(sp2) && /French: ch says sh: chef, machine, brochure/.test(k2), "Sort it sorts by the new groups (ch says sh against que says k)");
  const fr = gen(NEW, "b78", sp(["reception"], "introduction")), kf = pageOf(fr.parent, /^Parent guide — Word Play/);
  ok(/The part to watch: the letters in front of tion, which change from the word it comes from\. It comes from receive: look at what changed\./.test(kf), "reception: the grown-up is told the word it comes from, receive");
  const o56 = gen(NEW, "b56", sp(["biology", "noticeable", "account", "collapse"], "introduction")), k56 = pageOf(o56.parent, /^Parent guide — Word Play/);
  ok(/bio \+ logy \(nothing changed\)/.test(k56) && /ad \+ count = account/.test(k56), "a 6th grader who reaches Stage 17 gets the same help on the 5th–6th pages (bio + logy; why account has two c's)");
  const hints = fresh.filter((r) => !r.k).map((r) => r.g).filter((g, i, a) => a.indexOf(g) === i);
  const noHint = hints.filter((g) => { const o = gen(NEW, "b78", sp([fresh.find((r) => r.g === g).w], "introduction")); return !/The part to watch: /.test(pageOf(o.parent, /^Parent guide — Word Play/)); });
  ok(hints.length >= 25 && !noHint.length, "every new group of spellings to know (" + hints.length + ") tells the grown-up the part to watch", noHint);
}

// ── 5. the pages fit (headless Chrome, when there is one) ──
(async () => {
  console.log("\n5. The pages fit");
  let chromePath = process.env.CHROME_BIN || "";
  if (!chromePath) { try { chromePath = require("playwright").chromium.executablePath(); } catch (e) { chromePath = ""; } }
  if (!chromePath || !fs.existsSync(chromePath)) console.log("  – no Chrome here: the fit check is skipped");
  else {
    const { execFileSync } = require("child_process");
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "spell78-")), f = path.join(dir, "p.html");
    const LONG = sp(["prescription", "introduction", "transmission", "advantageous"], "introduction").concat(sp(["malnutrition", "entrepreneur", "perseverance", "acquaintance"], "active", { recentMiss: 1 }));
    const SORT3 = sp(["chef", "machine", "antique", "unique", "ballet", "bouquet", "picturesque", "chandelier"], "introduction");
    const probe = "<script>window.onload=function(){document.fonts.ready.then(function(){var r=[];document.querySelectorAll('.page').forEach(function(pg){var b=pg.querySelector('.body');var bad=0;pg.querySelectorAll('.wp-b > div, .wp-lk, .wp-col > div').forEach(function(d){if(d.scrollWidth>d.clientWidth+1||(d.className.indexOf('wp-sent')<0&&d.scrollHeight>d.clientHeight+1))bad++;});var s=pg.querySelector('.wp-sent');r.push([pg.scrollHeight<=pg.clientHeight+1&&(!b||b.scrollHeight<=b.clientHeight+1),bad,s?s.offsetHeight:0]);});document.title='FIT'+JSON.stringify(r);});};</script>";
    const res = [];
    [ALLSP, LONG, SORT3].forEach((x) => {
      const o = gen(NEW, "b78", x), pages = o.student.split('<div class="page-label">'), html = pages[0] + pages.filter((p) => /^(Spell It|Word Play)/.test(p)).map((p) => '<div class="page-label">' + p).join("\n");
      fs.writeFileSync(f, html.replace("</head>", probe + "</head>"));
      let dom = ""; try { dom = execFileSync(chromePath, ["--headless", "--no-sandbox", "--disable-gpu", "--virtual-time-budget=4000", "--dump-dom", "file://" + f], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] }); } catch (e) { dom = ""; }
      const m = /<title>FIT([^<]*)<\/title>/.exec(dom); res.push(m ? JSON.parse(m[1].replace(/&quot;/g, '"')) : null);
    });
    ok(res.every((r) => r && r.length === 2 && r.every((x) => x[0] && x[1] === 0 && (x[2] === 0 || x[2] >= 90))), "Spell It and Word Play fit the sheet in the 7th–8th notebook, no box spills, long words and long column heads stay inside, the sentence box keeps its room (a usual week, a week of eight 12-letter words, a three-column sort)", res);
  }

  // ── 6. the fixture ──
  console.log("\n6. The fixture");
  ok(!/SPELL78|SPELLWORDS78|SPL78_|_spl78Was/.test(OLDHTML) && OLDHTML.length < HTML.length && /SPELL56_START/.test(OLDHTML) && /SPELLWORDS56_END/.test(OLDHTML), "spell78_out.out takes SPELL78 out of index.html with no trace; SPELL56 stays");
  ok(!/NB_SPELL78|SPELLWORDS78|SPL78_|sp78|SP78_|\bs78\b/.test(OLDNB) && /NB_SPELL56_START/.test(OLDNB) && /\bs56\b/.test(OLDNB), "spell78_out.nb takes NB_SPELL78 and its three lines out of notebooks.js; NB_SPELL56 stays");
  const S56 = require("./test_fixtures/spell56_out.js"), SPO = require("./test_fixtures/spell_path_out.js");
  ok(!/SPELL78|SPELL56/.test(S56.out(HTML)) && !/NB_SPELL78|NB_SPELL56/.test(S56.nb(NBSRC)) && !/SPELL78|SPELLPATH/.test(SPO.out(HTML)) && load(SPO.nb(NBSRC)) && load(S56.nb(NBSRC)), "the older fixtures (spell56_out, spell_path_out) take this one out first, so the tests that use them still load");
  ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("spell78_out.js") >= 0, "test_drill_pause.js takes it out (through test_fixtures/control_chain.js)");

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
