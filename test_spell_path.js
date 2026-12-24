// 🐝 SPELLPATH — the Spelling Path: 3rd–4th grade spelling as a unit on the app's own "Spelling" deck (the one the Word Families
// Path's spell-it side fills), so a child's spelling is one line and a word already held is never made twice; and NB_SPELL34,
// its paper in the 📚 3rd–4th grade notebook (the Spell it page and a Word Play page). Andrew 2026-12-24, the 3rd–4th build
// list, piece 7. Made-up kids, plus the one hook-up row. Run: node test_spell_path.js   (CHROME_BIN=<chrome> to also measure
// that the pages fit; else Playwright's Chromium when there is one, else that part is skipped)
//   1. index.html: one SPELLPATH block, dated, writes nothing; the word list is the same text in notebooks.js
//   2. the words: each once, legal, short enough for the tiles; every built word comes apart the right way; the built-in
//      40-word list is all there; no word that sounds like another
//   3. the unit: the shared Spelling deck as the main deck; a kid joins; a word already held is not made twice
//   4. the hook-up row: the kid's cards are kept, not one written; the stage is where their words are
//   5. paper: Spell it + Word Play in the 3rd–4th notebook only when Spelling cards are being learned or missed; else byte for byte
//   6. the fixture: test_fixtures/spell_path_out.js takes it all out
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/spell_path_out.js");
const OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|sara|sarah|taylor|kenzie|makenzie|dewalt|burris|howe|melanie|david|zuri)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const bankOf = (who) => JSON.parse(/\n  "Spelling":(\[[^\]]*\]),\n/.exec(HTML.slice(HTML.indexOf("const MAST_" + who + "_BANK={")))[1]);
const BANK4 = bankOf("ELLIS");

function boot(src, o) {
  o = o || {};
  const mine = src.indexOf("// SPELLPATH_START") < 0 ? "" : src.slice(src.indexOf("// SPELLPATH_START"), src.indexOf("// SPELLPATH_END"));
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END")) + "\n" + mine;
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
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, uaPlanAttach, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus,
      SPL_STAGES: typeof SPL_STAGES==="undefined"?null:SPL_STAGES, splFind: typeof splFind==="function"?splFind:null, splParts: typeof splParts==="function"?splParts:null,
      splHeldStage: typeof splHeldStage==="function"?splHeldStage:null, wfSpellDecks: typeof _wfSpellDecks==="function"?_wfSpellDecks:null };`)(G, db);
  w.G = G; return w;
}

// ── 1. index.html ──
console.log("\n1. index.html");
const A = "// SPELLPATH_START", B = "// SPELLPATH_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_END") && HTML.indexOf("// UNITDECKPICK_END\n" + A) > 0, "one SPELLPATH block, after STARTER_UNITS (it adds its row from outside, so the built-in list ends as before)");
ok(/2026-12-24/.test(blk) && /his rule 2026-12-18/.test(blk) && /credit for what they have done/.test(blk) && /NOTES_app_blocks\.md § SPELLPATH/.test(blk) && /test_spell_path\.js/.test(blk), "its header: the dated ask, his words on credit, the rule it follows, the test, the notes pointer");
ok(!FB.test(code(blk)) && HTML.indexOf("\u{1F500}") < 0, "no Firebase or storage in the block; no 🔀 in index.html");
const named = code(blk).split("\n").filter((l) => NAMES.test(l));
ok(named.length === 1 && /^UA_ATTACH\.spelling_path=/.test(named[0]), "a kid is named on one line only: the hook-up row", named);
const shared = (s) => { const i = s.indexOf("// SPELLWORDS_START"), j = s.indexOf("// SPELLWORDS_END"); return i < 0 || j < 0 ? null : s.slice(i, j).split("\n").map((l) => l.trim()).join("\n"); };
ok(shared(HTML) && shared(HTML) === shared(NBSRC) && once(HTML, "// SPELLWORDS_START") && once(NBSRC, "// SPELLWORDS_START"), "the word list and how a word comes apart are the same text in index.html and notebooks.js");
ok(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8").indexOf("\n## SPELLPATH\n") > 0 && fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8").indexOf("\n## NB_SPELL34\n") > 0, "its sections in the two notes files");

// ── 2. the words ──
console.log("\n2. The words");
const w = boot(HTML), old = boot(OLDHTML), u = w.STARTER_UNITS.spelling_path();
const rows = []; w.SPL_STAGES.forEach((st) => st.groups.forEach((g) => g[2].split(" ").forEach((x) => rows.push({ w: x, st: st.n, g: g[0], k: g[1] }))));
const all = rows.map((r) => r.w);
ok(J(w.SPL_STAGES.map((s) => s.n)) === J([1, 2, 3, 4, 5, 6, 7]) && all.length >= 150 && all.length <= 200 && new Set(all).size === all.length, "seven stages, " + all.length + " words, each once");
ok(all.every((x) => /^[a-z]{3,12}$/.test(x)), "small letters only, short enough for the letter tiles (12 at most)", all.filter((x) => !/^[a-z]{3,12}$/.test(x)));
const gnames = [].concat(...w.SPL_STAGES.map((s) => s.groups.map((g) => g[0])));
ok(new Set(gnames).size === gnames.length && w.SPL_STAGES.every((s) => s.groups.every((g) => g[2].split(" ").length >= 6 && ["add", "e", "dbl", "y", "pre", ""].indexOf(g[1]) >= 0)), "every group has its own name, six or more words, and a known way of being built");
// every built word, taken apart by hand
const APART = { boxes: "box+es", wishes: "wish+es", dishes: "dish+es", lunches: "lunch+es", classes: "class+es", foxes: "fox+es", brushes: "brush+es", inches: "inch+es",
  jumped: "jump+ed", jumping: "jump+ing", helped: "help+ed", played: "play+ed", walking: "walk+ing", asked: "ask+ed", looked: "look+ed", reading: "read+ing",
  making: "make+ing", taking: "take+ing", hoping: "hope+ing", riding: "ride+ing", smiling: "smile+ing", baking: "bake+ing", writing: "write+ing", coming: "come+ing",
  hoped: "hope+ed", smiled: "smile+ed", liked: "like+ed", baked: "bake+ed", used: "use+ed", closed: "close+ed", moved: "move+ed", saved: "save+ed",
  running: "run+ing", sitting: "sit+ing", hopping: "hop+ing", swimming: "swim+ing", shopping: "shop+ing", getting: "get+ing", planning: "plan+ing", stopping: "stop+ing",
  stopped: "stop+ed", planned: "plan+ed", grabbed: "grab+ed", dropped: "drop+ed", bigger: "big+er", hottest: "hot+est", winner: "win+er", biggest: "big+est",
  babies: "baby+es", cities: "city+es", stories: "story+es", families: "family+es", cried: "cry+ed", tried: "try+ed", carried: "carry+ed", studied: "study+ed",
  happier: "happy+er", easier: "easy+er", funniest: "funny+est", easiest: "easy+est", happily: "happy+ly", luckily: "lucky+ly", happiness: "happy+ness",
  playing: "play+ing", staying: "stay+ing", crying: "cry+ing", trying: "try+ing", studying: "study+ing", carrying: "carry+ing",
  unhappy: "un|happy", unlock: "un|lock", unfair: "un|fair", untie: "un|tie", redo: "re|do", rewrite: "re|write", reread: "re|read", replay: "re|play",
  dislike: "dis|like", disagree: "dis|agree", disappear: "dis|appear", disappoint: "dis|appoint", misspell: "mis|spell", misplace: "mis|place", misread: "mis|read",
  careful: "care+ful", helpful: "help+ful", thankful: "thank+ful", useful: "use+ful", careless: "care+less", useless: "use+less", hopeless: "hope+less", endless: "end+less",
  slowly: "slow+ly", quickly: "quick+ly", friendly: "friend+ly", safely: "safe+ly", really: "real+ly", kindness: "kind+ness", sadness: "sad+ness", darkness: "dark+ness" };
const wrong = [];
rows.forEach((r) => { const p = w.splParts(r.w, r.k), got = p ? (p.pre ? p.pre + "|" + p.base : p.base + "+" + p.end) : null; if ((APART[r.w] || null) !== got) wrong.push(r.w + " → " + got); });
ok(!wrong.length && rows.filter((r) => r.k).every((r) => APART[r.w]) && rows.filter((r) => !r.k).every((r) => !APART[r.w]), Object.keys(APART).length + " built words each come apart into the right smaller word and part; a spelling to know is never taken apart", wrong);
ok(J(w.splFind("Hoping")) === J({ stage: 2, label: "Drop the e", group: "Drop the e, add ing", kind: "e" }) && w.splFind("cat") === null && w.splFind("") === null && w.splFind("hop") === null, "splFind: a path word → its stage, group and kind; any other word → null");
ok(w.splParts("making", "") === null && w.splParts("cat", "add") === null && w.splParts("happier", "add") && w.splParts("played", "y") === null, "splParts never guesses: no kind, no ending or no y → null");
const miss40 = BANK4.filter((x) => all.indexOf(x) < 0);
ok(BANK4.length === 40 && !miss40.length && BANK4.every((x) => rows.find((r) => r.w === x).st >= 5), "every word of the built-in 40-word 4th grade Spelling list is a path word, in stages 5–7 (same deck + same word = the same card)", miss40);
const wfWords = w.wfSpellDecks()[0].cards.map((c) => c.name);
ok(wfWords.length > 100 && !all.some((x) => wfWords.indexOf(x) >= 0), "no word is also a Word Families spelling word: the two units fill one deck without stepping on each other");
// the card only says the word, so a word that sounds like another cannot be asked (the two the built-in list already holds stay)
const ALIKE = "their there theyre to too two your youre its hear here know no knew new right write piece peace wear where weather whether which witch whole hole would wood wait threw taught taut one won sea see be bee by buy for four ate eight our hour made maid mail male meat meet road rode sale sail son sun tail tale week weak plain plane break brake great grate principal principle past passed heard herd flour flower close clothes desert dessert accept except affect effect loose lose quiet quite than then".split(" ");
ok(!all.some((x) => ALIKE.indexOf(x) >= 0) && /LEFT OUT on purpose: words that sound alike/.test(blk), "no sound-alike word (their / there, to / too / two …) — the block says why");

// ── 3. the unit ──
console.log("\n3. The unit");
ok(u.id === "spelling_path" && u.starter === "spelling_path" && u.starterVer === 1 && u.title === "Spelling Path" && u.nbInsert === false && u.desc.length < 700 && !NAMES.test(u.title + u.desc), "the record: Spelling Path, version 1, no unit page of its own, no names");
ok(J(u.stages) === J(w.SPL_STAGES.map((s) => ({ n: s.n, label: s.label, weeklyFrom: 0 }))), "seven stages with their labels");
const D = u.decks[0], cards = D.cards;
ok(u.decks.length === 1 && D.key === "Spelling" && D.mode === "spell" && D.introCap === 4 && D.groupBy === "family" && !D.side, "one deck: the app's Spelling deck — said, never shown — four new at a time, the MAIN deck here (not a side deck)");
ok(J(cards.map((c) => [c.name, c.family, c.stage])) === J(rows.map((r) => [r.w, r.g, r.st])) && cards.every((c, i) => c.order === i + 1 && c.def == null && J(Object.keys(c)) === J(["name", "family", "stage", "order"])), "one card per word in the list's order, under its group, no back (the card never spells it for them)");
ok(J(Object.keys(w.STARTER_UNITS).filter((k) => k !== "spelling_path")) === J(Object.keys(old.STARTER_UNITS)) && !old.STARTER_UNITS.spelling_path && Object.keys(old.STARTER_UNITS).every((k) => { try { return J(w.STARTER_UNITS[k]()) === J(old.STARTER_UNITS[k]()); } catch (e) { return true; } }), "every other starter unit is exactly as before");
ok(J(w.STARTER_HOWTO) === J(old.STARTER_HOWTO) && w.STARTER_HOWTO.Spelling, "the Spelling deck's How-to is the one already there");
{
  const k = boot(HTML); k.G.unitStudies.spelling_path = k.STARTER_UNITS.spelling_path(); const md = k.G.masteryData, U = k.G.unitStudies.spelling_path;
  k.unitStageFormOpen("spelling_path", "kida"); k.unitStageFormSet("stage", "1"); k.unitStageEnroll();
  const sp = md.kida.filter((i) => i.subject === "Spelling");
  ok(J(sp.map((i) => i.prompt)) === J(["boxes", "wishes", "dishes", "lunches"]) && sp.every((i) => i.status === "introduction" && i.answer == null), "a new kid at stage 1: boxes, wishes, dishes, lunches to spell, as learning cards", sp.map((i) => i.prompt));
  ok(md.kida_settings.cat_modes.Spelling === "spell" && md.kida_settings.cat_intro_max.Spelling === 4, "the deck speaks the word (spell mode), four at a time");
  ok(J(md.kida_custom_items.filter((c) => c.cat === "Spelling").map((c) => c.name)) === J(cards.filter((c) => c.stage === 1).map((c) => c.name)), "only stage 1's words are in the kid's list");
  ok(k.G.writes.every((x) => /^(mastery\/kida(_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/spelling_path\/(kidStage|enrolled)\/kida)$/.test(x[1])), "writes are targeted paths only", k.G.writes.map((x) => x[1]));
  let st = k.unitStageStatus(U, "kida");
  ok(st.total === 16 && st.learn === 4 && !st.ready, "the stage counts its 16 spelling words: here spelling sets the pace", st);
  cards.filter((c) => c.stage === 1).forEach((c) => { const i = md.kida.find((x) => x.subject === "Spelling" && x.prompt === c.name); if (i) { i.status = "active"; i.tier = "weekly"; } else md.kida.push({ id: "k_" + c.name, subject: "Spelling", prompt: c.name, status: "active", tier: "weekly" }); });
  st = k.unitStageStatus(U, "kida");
  ok(st.ready && st.next && st.next.n === 2, "all 16 on the ladder → ready for Drop the e");
}
{
  // a kid who came up through Word Families: their Spelling cards, their own "new at a time", and a path word they already hold
  const md = { kidb: [{ id: "b1", subject: "Spelling", prompt: "cat", status: "active", tier: "monthly" }, { id: "b2", subject: "Spelling", prompt: "wishes", status: "active", tier: "weekly", tally_dots: 5, next_due: 40 }],
    kidb_custom_items: [{ cat: "Spelling", name: "cat" }, { cat: "Spelling", name: "wishes" }], kidb_settings: { cat_modes: { Spelling: "spell" }, cat_intro_max: { Spelling: 3 } } };
  const k = boot(HTML, { md }); k.G.unitStudies.spelling_path = k.STARTER_UNITS.spelling_path();
  const held = J(md.kidb[1]);
  k.unitStageFormOpen("spelling_path", "kidb"); k.unitStageFormSet("stage", "1"); k.unitStageEnroll();
  const sp = md.kidb.filter((i) => i.subject === "Spelling");
  ok(sp.filter((i) => i.prompt === "wishes").length === 1 && J(sp.find((i) => i.prompt === "wishes")) === held && md.kidb_custom_items.filter((c) => c.name === "wishes").length === 1, "a word the kid already has is the same card: not made twice, not reset, not listed twice");
  ok(md.kidb_settings.cat_intro_max.Spelling === 3 && sp.filter((i) => i.status === "introduction").length === 3 && sp.find((i) => i.prompt === "cat").tier === "monthly", "their own “new at a time” (3) stays, and their Word Families words stay where they are: one Spelling line");
}

// ── 4. the hook-up row ──
console.log("\n4. The hook-up row");
{
  const row = w.UA_ATTACH.spelling_path, kid = Object.keys(row)[0];
  ok(Object.keys(row).length === 1 && !old.UA_ATTACH.spelling_path && J(Object.keys(w.UA_ATTACH).filter((x) => x !== "spelling_path")) === J(Object.keys(old.UA_ATTACH)), "one new row for one kid; every other row as before");
  const item = (p, status, extra) => Object.assign({ id: "x_" + p, subject: "Spelling", prompt: p, status, tier: status === "introduction" ? "daily" : "weekly", tally_dots: 3, next_due: 41, consecutive_correct: 2 }, extra || {});
  const mk = () => ({ [kid]: BANK4.slice(0, 30).map((x, i) => item(x, i < 27 ? "active" : "introduction")).concat([item("rhythm", "active"), { id: "v1", subject: "Vocabulary", prompt: "abundant", status: "active" }]),
    [kid + "_custom_items"]: [{ cat: "Spelling", name: "rhythm" }], [kid + "_settings"]: { cat_modes: { Spelling: "quiz" }, cat_intro_max: { Spelling: 2 } } });
  const h = boot(HTML, { md: mk(), bank: { [kid]: { Spelling: BANK4.slice() } } }); h.G.unitStudies.spelling_path = h.STARTER_UNITS.spelling_path();
  const U = h.G.unitStudies.spelling_path, before = J(h.G.masteryData);
  ok(h.uaLocked(U, kid) && !h.uaLocked(U, "kida"), "that kid joins through the hook-up; any other kid keeps the stock ＋ Kid");
  const spec = h.UA_ATTACH.spelling_path[kid];
  ok(spec.stage === 5 && spec.fill && spec.strayOk && spec.keepLater && h.splHeldStage(U, "kida") === 1, "the row: the first stage they hold a word of (5, Beginnings and endings), fill, keep later cards, keep Mom's own words; a kid with no words → 1", spec);
  const P = h.uaPlanAttach("spelling_path", kid, 1), Sm = P.sum || {};
  const s5 = cards.filter((c) => c.stage === 5).map((c) => c.name), in5 = BANK4.filter((x) => s5.indexOf(x) >= 0), live5 = BANK4.slice(0, 30).filter((x) => s5.indexOf(x) >= 0);
  ok(P.ok && Sm.stage === 5 && Sm.liveKept === live5.length && Sm.later === 30 - live5.length && J(Sm.stray) === J(["Spelling · rhythm"]), "the plan: their stage-5 cards kept (" + live5.length + "), their " + (30 - live5.length) + " later-stage cards kept, Mom's own word left as it is", [P.why, Sm.liveKept, Sm.later, Sm.stray]);
  const paths = P.writes.map((x) => x.path);
  ok(!paths.some((p) => new RegExp("^mastery/" + kid + "/").test(p)) && !paths.some((p) => /_settings/.test(p)) && before === J(h.G.masteryData), "not one card is written, and the deck's style and start count are not touched (planning writes nothing)", paths.filter((p) => !/custom_items/.test(p)));
  ok(paths.every((p) => new RegExp("^(unitStudies/spelling_path/(enrolled|kidStage)/" + kid + "|mastery/" + kid + "_custom_items/\\d+)$").test(p)), "writes: the marker and list entries only", paths.filter((p) => !/custom_items/.test(p)));
  const added = P.writes.filter((x) => /_custom_items\//.test(x.path)).map((x) => x.value);
  ok(J(added.map((v) => v.name)) === J(s5.filter((x) => in5.indexOf(x) < 0)) && added.every((v) => v.cat === "Spelling" && J(Object.keys(v)) === J(["cat", "name"])), "adds only the stage-5 words their list lacks (" + added.length + "), after what is there");
  const fam = boot(HTML, { md: mk(), other: true }); fam.G.unitStudies.spelling_path = fam.STARTER_UNITS.spelling_path();
  ok(!fam.uaLocked(fam.G.unitStudies.spelling_path, kid), "another family's kid of the same name: no row, the stock ＋ Kid");
}

// ── 5. paper ──
console.log("\n5. Paper");
const NA = "  // NB_SPELL34_START", NBE = "  // NB_SPELL34_END\n";
const nblk = NBSRC.slice(NBSRC.indexOf(NA), NBSRC.indexOf(NBE) + NBE.length);
ok(once(NBSRC, NA) && once(NBSRC, NBE) && NBSRC.indexOf("  // WORDPLAY_END\n\n" + NA) > 0, "one NB_SPELL34 block in notebooks.js, right after WORDPLAY");
ok(/2026-12-24/.test(nblk) && /His rule 2026-12-18/.test(nblk) && /NOTES_notebook_hub_blocks\.md § NB_SPELL34/.test(nblk) && /test_spell_path\.js/.test(nblk), "its header: the dated ask, the rule, the test, the notes pointer");
ok(!/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|localStorage|HA_LS|document\.|window\.|\beval\s*\(/i.test(code(nblk)) && !NAMES.test(code(nblk)) && !/\u{1F500}/u.test(nblk), "no Firebase, storage, DOM or eval; no kid or family name; no shuffle emoji");
const gl0 = NBSRC.indexOf("  function generateLibrary("), gl1 = NBSRC.indexOf("\n  }\n", gl0);
const hooks = NBSRC.slice(gl0, gl1).split("\n").filter((l) => /\bs34\b/.test(l));
ok(hooks.length === 3 && hooks.every((l) => /NB_SPELL34/.test(l)) && /typeof sp34Week === "function"/.test(hooks[0]) && NBSRC.replace(nblk, "").split("\n").filter((l) => /\bs34\b|sp34[A-Z]/.test(l)).length === 3, "three marked lines in generateLibrary (one guarded by typeof); named nowhere else");

const TYPES = { b12: "lib12", b34: "lib34", b56: "lib56", b78: "lib78" };
function load(src) { const c = { window: { haNbTypeOf: (k) => TYPES[k] || "" }, console }; vm.createContext(c); vm.runInContext(src, c); return c.window.HoweNotebooks; }
const NEW = load(NBSRC), OLD = load(OLDNB);
const DATES = { monday: "Dec 14", tuesday: "Dec 15", wednesday: "Dec 16", thursday: "Dec 17", friday: "Dec 18" };
const card = (subject, prompt, status, x) => Object.assign({ id: subject.slice(0, 3) + "_" + prompt, subject, prompt, status: status || "active", tier: status === "introduction" ? "daily" : "weekly", drop_count: 0 }, x || {});
const ctxOf = (kid, items, wk) => ({ nbKid: kid, kidName: "Sam", weekNum: wk || "week15", weekDates: "Dec 14–18, 2026", weekData: { dates: DATES, tasks: [] }, masteryItems: items, letterSounds: {}, extraPages: {} });
const gen = (NB, kid, items, wk) => NB.generate(kid, JSON.parse(J(ctxOf(kid, items, wk))));
const labels = (h) => (h.match(/class="page-label">[^<]*/g) || []).map((s) => s.slice(19));
const pageOf = (h, re) => { const p = h.split('<div class="page-label">').filter((x) => re.test(x.slice(0, 60)))[0]; return p || ""; };
const PLAIN = [card("Math Facts", "6 × 7"), card("Vocabulary", "abundant")];
const sp = (ws, status, x) => ws.map((x2) => card("Spelling", x2, status, x));
const LEARN = sp(["making", "taking", "hoping", "smiled"], "introduction"), KNOWN = sp(["boxes", "wishes", "jumped"]);
const MISSED = sp(["running", "sitting", "believe"], "active", { recentMiss: 1 });

let same = 0; const diff = [];
const cmp = (kid, items, what) => { if (J(gen(NEW, kid, items)) === J(gen(OLD, kid, items))) same++; else diff.push(what); };
cmp("b34", PLAIN, "3rd–4th, no Spelling cards");
cmp("b34", PLAIN.concat(KNOWN), "3rd–4th, Spelling cards all known, none missed");
["b12", "b56", "b78"].forEach((k) => cmp(k, PLAIN.concat(LEARN, MISSED), k));
Object.keys(NEW.GENERATORS).forEach((k) => cmp(k, PLAIN.concat(LEARN, MISSED), k));
ok(!diff.length && same >= 6, "no Spelling cards, nothing being learned or missed, the other bands, every built-in notebook: identical (" + same + ")", diff);

const out = gen(NEW, "b34", PLAIN.concat(KNOWN, LEARN, MISSED)), before = gen(OLD, "b34", PLAIN.concat(KNOWN, LEARN, MISSED));
const lab = labels(out.student), labOld = labels(before.student), at = lab.indexOf("Spell It — Week 15");
ok(lab.length === labOld.length + 2 && at > 0 && lab[at + 1] === "Word Play — Week 15" && /^End of week|Looking back|^My week/i.test(lab[at + 2]) === /^End of week|Looking back|^My week/i.test(lab[lab.length - 1]) && at + 2 === lab.length - 1, "learning + missed words: two new pages, Spell It then Word Play, just before the last page", lab.slice(-4));
ok(J(lab.filter((x, i) => i !== at && i !== at + 1)) === J(labOld), "every other page is still there, in the same order");
const WEEK = ["making", "taking", "hoping", "smiled", "running", "sitting", "believe"];
const spell = pageOf(out.student, /^Spell It/), play = pageOf(out.student, /^Word Play/);
ok(spell && !WEEK.some((x) => new RegExp("\\b" + x + "\\b").test(spell)) && (spell.match(/cover it, then again/g) || []).length === 7, "Spell It: seven numbered blank lines and never a word (the app does not supply what a child must spell)");
ok(/sp34-sort/.test(play) && /🗂 Sort it/.test(play) && />Drop the e, add ing</.test(play) && />Double it, add ing</.test(play) && WEEK.slice(0, 2).every((x) => play.indexOf(">" + x + "</span>") > 0), "Word Play · Sort it: the words go under the rule they follow (two rules this week)");
ok(/🧩 Take it apart/.test(play) && (play.match(/class="sp34-row"/g) || []).length === 4 && !/>make<|>take<|>hope</.test(play), "Word Play · Take it apart: four built words, blanks for the smaller word and the part — the answer is not on the page");
ok(/🔍 Look closely/.test(play) && />believe</.test(play) && /✏️ Build a sentence/.test(play), "Word Play · Look closely for a spelling to know (believe), then a sentence");
const guide = pageOf(out.parent, /^Parent guide — Week/), key = pageOf(out.parent, /^Parent guide — Word Play/);
ok(WEEK.every((x) => guide.indexOf(x) > 0) && /Spell it and Word play/.test(guide) && /giving trouble: running, sitting, believe/.test(guide), "the parent guide lists the words to say and the ones giving trouble");
ok(/make \+ ing \(the e was dropped\)/.test(key) && /smile \+ ed \(the e was dropped\)/.test(key) && /The part to watch: the ie or the ei/.test(key) && /Drop the e, add ing: making, taking, hoping/.test(key) && /Double it, add ing: running, sitting/.test(key), "the grown-up's Word Play page: each word taken apart, what changed, the part to watch, the sort's answer");
ok(J(gen(NEW, "b34", PLAIN.concat(KNOWN, LEARN, MISSED))) === J(out), "a reprint is identical (nothing stored)");
{
  const many = gen(NEW, "b34", sp(["boxes", "wishes", "dishes", "lunches", "classes", "foxes", "brushes", "inches", "jumped", "helped"], "introduction"));
  ok((pageOf(many.student, /^Spell It/).match(/cover it, then again/g) || []).length === 8, "eight words at most");
  const odd = gen(NEW, "b34", sp(["cat", "rhythm", "necessary"], "introduction").concat(sp(["ice cream"], "introduction")));
  const op = pageOf(odd.student, /^Word Play/), ok2 = pageOf(odd.parent, /^Parent guide — Word Play/);
  ok(/🔡 ABC order/.test(op) && !/Take it apart/.test(op) && /ABC order<\/span><span[^>]*>cat, necessary, rhythm\./.test(ok2) && /Any part your child finds hard/.test(ok2) && !/ice cream<\/span><\/div>/.test(op.split("Build a sentence")[0].split("Look closely")[0]), "words with no shared rule (a Word Families word, Mom's own word): ABC order instead of a sort; a two-word card stays off the boxes");
  const one = gen(NEW, "b34", sp(["believe"], "introduction")), o1 = pageOf(one.student, /^Word Play/);
  ok(/Look closely/.test(o1) && !/sp34-sort/.test(o1) && /Build a sentence/.test(o1), "a single word still makes a sensible page (look closely + a sentence)");
}

// the pages fit (headless Chrome, when there is one)
(async () => {
  let chromePath = process.env.CHROME_BIN || "";
  if (!chromePath) { try { chromePath = require("playwright").chromium.executablePath(); } catch (e) { chromePath = ""; } }
  if (!chromePath || !fs.existsSync(chromePath)) console.log("  – no Chrome here: the fit check is skipped");
  else {
    const { execFileSync } = require("child_process");
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "spell34-")), f = path.join(dir, "p.html");
    const big = gen(NEW, "b34", sp(["difference", "experience", "independent", "experiment"], "introduction").concat(sp(["temperature", "environment", "disappoint", "happiness"], "active", { recentMiss: 1 })));
    const probe = "<script>window.onload=function(){document.fonts.ready.then(function(){var r=[];document.querySelectorAll('.page').forEach(function(pg){var b=pg.querySelector('.body');var bad=0;pg.querySelectorAll('.wp-b > div, .wp-lk').forEach(function(d){if(d.scrollWidth>d.clientWidth+1||(d.className.indexOf('wp-sent')<0&&d.scrollHeight>d.clientHeight+1))bad++;});var s=pg.querySelector('.wp-sent');r.push([pg.scrollHeight<=pg.clientHeight+1&&(!b||b.scrollHeight<=b.clientHeight+1),bad,s?s.offsetHeight:0]);});document.title='FIT'+JSON.stringify(r);});};</script>";
    const res = [];
    [out, big].forEach((o) => {
      const pages = o.student.split('<div class="page-label">'), html = pages[0] + pages.filter((p) => /^(Spell It|Word Play)/.test(p)).map((p) => '<div class="page-label">' + p).join("\n");
      fs.writeFileSync(f, html.replace("</head>", probe + "</head>"));
      let dom = ""; try { dom = execFileSync(chromePath, ["--headless", "--no-sandbox", "--disable-gpu", "--virtual-time-budget=4000", "--dump-dom", "file://" + f], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] }); } catch (e) { dom = ""; }
      const m = /<title>FIT([^<]*)<\/title>/.exec(dom); res.push(m ? JSON.parse(m[1].replace(/&quot;/g, '"')) : null);
    });
    ok(res.every((r) => r && r.length === 2 && r.every((x) => x[0] && x[1] === 0) && r[1][2] >= 96), "both pages fit the sheet, no box spills, long words stay on one line, the sentence box keeps its room (a usual week and a week of eight long words)", res);
  }

  // ── 6. the fixture ──
  console.log("\n6. The fixture");
  ok(!/SPELLPATH|SPELLWORDS|SPL_STAGES|spl[A-Z]|spelling_path/.test(OLDHTML) && OLDHTML.length < HTML.length && /WFSPELL_START/.test(OLDHTML), "spell_path_out.out takes SPELLPATH out of index.html with no trace; Word Families spelling stays");
  ok(!/NB_SPELL34|SPELLWORDS|SPL_STAGES|sp34|\bs34\b/.test(OLDNB) && /SPELLIT_START/.test(OLDNB) && /WORDPLAY_START/.test(OLDNB), "spell_path_out.nb takes NB_SPELL34 and its three lines out of notebooks.js; Spell it and Word Play stay");
  ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("spell_path_out.js") >= 0, "test_drill_pause.js takes it out (through test_fixtures/control_chain.js)");

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
