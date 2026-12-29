// 💬 ENGVOCAB — English: vocabulary, a high school CLASS built the way Algebra 1 was (Adrienne 2026-12-29, asked whether the
// other 17 high school classes should be built the same way: "Yes, build all 17"; her rule for every class the same day: the
// drills hold only what is memorized, a how-to is taught on the class's notebook page as a short line under the box that uses
// it, no gaps on the page, Mom's answers one to a line; her rule 2026-12-18: everything on a notebook page comes from a unit
// that is on for the child; her standing rule 2026-12-24: a new unit joins every place that builds from the unit list).
// Made-up kids only.
// Run: node test_eng_vocab.js
//   1. index.html: one ENGVOCAB block, dated, with her words; it writes nothing
//   2. the class is its own unit: 11 stages, one flip deck, 278 cards, each a word (or a word part) and its meaning
//   3. earlier work counts: 24 twins, each word for word its home unit's card; no other word is any other unit's card
//   4. the class picker: the class joins by its own record, the stand-in row is gone, a tick starts stage 1
//   5. a teen who already learned the twins is not given them twice
//   6. the lists a class joins without a row of its own
//   7. the notebook: the card list is the same text in both files; the page prints only from the class's own cards
//   8. every answer on the parent guide is right (worked out again here from the card list)
//   9. the how-to lines, and nothing drawn
//  10. the fixture, and nothing changes for a child without the class (the Howe children's own notebooks print the same)
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/eng_vocab_out.js"), OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const A = "// ENGVOCAB_START", B = "// ENGVOCAB_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const NA = "  // NB_ENGVOCAB_START", NB = "  // NB_ENGVOCAB_END\n", nblk = NBSRC.slice(NBSRC.indexOf(NA), NBSRC.indexOf(NB) + NB.length);
const ID = "english_vocab_class", DECK = "English Vocabulary", PAGE = "English vocabulary", KEY = "english_vocabulary";
// the 5th–6th test's boot (its helper, read from its file so the two never drift), with the class list's block run after the units
const T56 = fs.readFileSync(path.join(__dirname, "test_grade56.js"), "utf8");
let bootSrc = T56.slice(T56.indexOf("const J ="), T56.indexOf('const A = "// GRADE56_START"'));
const HOOK = "return { STARTER_UNITS,";
if (!once(bootSrc, HOOK)) throw new Error("test_eng_vocab: the 5th–6th boot changed shape");
bootSrc = bootSrc.replace(HOOK, "${o.after || \"\"}\n    return { ev: (s) => eval(s), hsc: (typeof hscAll===\"function\") ? { hscAll, hscOf, hscOpen, hscTick, hscMix, hscSave, hscPartState, st: () => _hsc } : null, STARTER_UNITS,");
const SETW = 'set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },';
if (!once(bootSrc, SETW)) throw new Error("test_eng_vocab: the 5th–6th boot's stand-in database changed shape");
bootSrc = bootSrc.replace(SETW, SETW + ' remove() { G.writes.push(["remove", p]); return Promise.resolve(); },');
const boot0 = new Function("require", "__dirname", bootSrc + "\nreturn boot;")(require, __dirname);
const HA = "// HSCOURSES_START", HB = "// HSCOURSES_END\n", hcode = HTML.slice(HTML.indexOf(HA), HTML.indexOf(HB) + HB.length).split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const PRE = `const NB_LEVEL_CHOICES=["PreK","K","1","2","3","4","5","6","7","8"]; function keepScroll(sel,fn){ fn(); }\n`;
function boot(o) {
  o = Object.assign({}, o || {}); o.extra = PRE + (o.extra || ""); o.after = hcode;
  const w = boot0(o.src || HTML, o);
  Object.assign(w.G.grade, { nine: { key: "9", from: "family" }, ten: { key: "10", from: "family" } });
  return w;
}
const tick = () => new Promise((r) => setTimeout(r, 0));
const allCards = (w) => { const out = []; Object.keys(w.STARTER_UNITS).forEach((id) => { let u = null; try { u = w.STARTER_UNITS[id](); } catch (e) { } if (!u || !u.decks) return; u.decks.forEach((d) => (d.cards || []).forEach((c) => out.push({ unit: id, deck: d.key, name: c.name, def: c.def, stage: c.stage }))); }); return out; };
const text = (h) => h.replace(/<span style="display:inline-block;width:\d+px;height:20px[^>]*><\/span>/g, "____").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();

(async () => {
  console.log("\n1. the block");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// VOCAB78_END\n") + "// VOCAB78_END\n".length === HTML.indexOf(A), "one ENGVOCAB block, right after the 7th–8th grade vocabulary stages");
  const words = blk.replace(/\n\/\/\s*/g, " ");
  ok(/2026-12-29/.test(blk) && /"Yes, build all 17"/.test(words) && /"go on highschool"/.test(words) && /Beside their courses/.test(words) && /So have that freedom/.test(words) && /"Yes, move those 38"/.test(words) && /2026-12-18/.test(blk) && /2026-12-24/.test(blk), "dated, with her words and her rules");
  ok(HTML.indexOf("\u{1F500}") < 0, "no 🔀");
  ok(!/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS|innerHTML|document\./i.test(code), "the block writes nothing and draws nothing");
  ok(!/_path\b|_starters\b|first_vocabulary|word_roots/.test(code) && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code), "no other unit's id and no child's or family's name in its code");

  console.log("\n2. the class is its own unit");
  const w = boot(), u = w.STARTER_UNITS[ID](), cards = u.decks[0].cards, every = allCards(w), STAGES = w.ev("HVC_STAGES");
  ok(u.id === ID && u.starter === ID && u.title === "English: Vocabulary" && u.family === "words" && u.nbInsert === false && !u.gradeStart && !u.flowAfter, "its own record: titled English: Vocabulary, in the words family, with no grade start and no unit path (a class is picked, never started by a grade)");
  ok(J(u.stages.map((s) => s.label)) === J(["Catch-up: roots and word parts", "Words for study and thinking", "Words about people", "Words about feelings and moods", "Words about speaking and arguing", "Words about change and time", "Words about power and fairness", "Words about truth and trickery", "Words from other languages", "Harder words, set 1", "Harder words, set 2"]) && J(u.stages.map((s) => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]), "eleven stages in order, the first a catch-up", u.stages.map((s) => s.label));
  ok(u.decks.length === 1 && u.decks[0].key === DECK && u.decks[0].mode === "flip" && u.decks[0].introCap === 2 && u.decks[0].groupBy === "family", "one flip deck of its own, two new cards at a time");
  ok(cards.length === 278 && new Set(cards.map((c) => c.name.toLowerCase())).size === 278 && cards.every((c, i) => c.order === i + 1 && c.family && typeof c.def === "string" && c.def.length > 0), "278 cards, every front once, every one with a back", cards.length);
  ok(u.stages.every((s) => { const n = cards.filter((c) => c.stage === s.n).length; return n >= 20 && n <= 30; }) && cards.every((c, i) => !i || c.stage >= cards[i - 1].stage), "20 to 30 cards a stage, in stage order", u.stages.map((s) => cards.filter((c) => c.stage === s.n).length));
  ok(cards.every((c) => !/[.\/#$\[\]<]/.test(c.name) && !/</.test(c.def) && c.name.length <= 30), "a front is a legal key (no . / # $ [ ]) and no card has a < sign", cards.filter((c) => /[.\/#$\[\]<]/.test(c.name) || /</.test(c.def)).map((c) => c.name));
  // what is memorized, never a how-to: a front is a word, a phrase or a word part, never a question or a task
  ok(cards.every((c) => !/\?|^(How|When|Why|Which|Write|Find|Use|Choose) /.test(c.name) && c.name.split(" ").length <= 3), "every front is a word, a short phrase or a word part: nothing to work out, no how-to", cards.filter((c) => /\?/.test(c.name) || c.name.split(" ").length > 3).map((c) => c.name));
  const wordRows = []; STAGES.forEach((st) => st.fams.forEach((f, fi) => f[1].forEach((r) => { if (st.n > 1) wordRows.push({ st: st.n, fi, w: r[0], def: r[1], syn: r[2], ex: r[3], form: r[4], len: r.length }); })));
  ok(wordRows.length === 248 && wordRows.every((r) => r.len === 5 && /^[A-Z].*\.$/.test(r.def) && r.def.toLowerCase().indexOf(r.w.toLowerCase()) < 0), "248 words, each meaning a sentence that does not use the word itself", wordRows.filter((r) => r.len !== 5 || !/^[A-Z].*\.$/.test(r.def) || r.def.toLowerCase().indexOf(r.w.toLowerCase()) >= 0).map((r) => r.w));
  ok(wordRows.every((r) => r.ex.toLowerCase().split(r.w.toLowerCase()).length === 2 && /[.]$/.test(r.ex) && r.ex.length < 90), "each word has one example sentence that uses it exactly once", wordRows.filter((r) => r.ex.toLowerCase().split(r.w.toLowerCase()).length !== 2).map((r) => r.w));
  const isCard = {}; cards.forEach((c) => { isCard[c.name.toLowerCase()] = 1; });
  ok(wordRows.every((r) => r.syn.split(", ").length === 2 && r.syn.split(", ").every((s) => s.length > 1 && !isCard[s.toLowerCase()] && s.toLowerCase() !== r.w.toLowerCase())), "each word has two close words, and no close word is itself a card of the class (a choice on the page never gives another answer away)", wordRows.filter((r) => r.syn.split(", ").some((s) => isCard[s.toLowerCase()])).map((r) => r.w));
  ok(u.stages.slice(1).every((s) => { const f = {}; return wordRows.filter((r) => r.st === s.n).every((r) => { const k = r.syn.split(", ")[0]; if (f[k]) return false; f[k] = 1; return true; }); }), "within a stage no two words share their closest word");
  ok(wordRows.every((r) => r.form === "" || /^(n|v|adj):[a-z]+$/.test(r.form)) && wordRows.filter((r) => r.form).length >= 70 && wordRows.filter((r) => r.form).every((r) => r.form.split(":")[1] !== r.w && r.form.split(":")[1].slice(0, 2) === r.w.slice(0, 2)), "over 70 words carry another form of the same word (noun, verb or describing word)", wordRows.filter((r) => r.form).length);
  ok(["empirical", "status quo", "ephemeral", "gregarious", "ameliorate", "etymology"].every((n) => cards.some((c) => c.name === n)) && cards.find((c) => c.name === "ephemeral").def === "Lasting a very short time." && cards.find((c) => c.name === "bene").def === "good", "the words are there with their meanings on the back");
  const cr = u.course;
  ok(cr && cr.key === KEY && cr.name === "English: vocabulary" && cr.subject === "english" && cr.bundle === "english" && J(cr.usual) === J(["9", "10"]) && J(cr.after) === J([]) && cr.stage === 1 && cr.what.length > 20 && J(cr.needs) === J([{ own: 0, stage: 1 }]), "its course record: English, one of the four English classes, usual in 9th and 10th, after nothing, starts at stage 1, and the catch-up check asks its own catch-up stage", cr);
  ok(w.ev("typeof STARTER_HOWTO") !== "undefined" && w.ev("STARTER_HOWTO")[DECK] && /by heart/.test(w.ev("STARTER_HOWTO")[DECK].main) && /notebook/.test(w.ev("STARTER_HOWTO")[DECK].main), "the deck's how-to says: by heart here, used in the notebook");
  ok(/goes beside your own English book or class/.test(u.desc) && /answers are on the parent guide/.test(u.desc), "the unit's own words say it goes beside their course");

  console.log("\n3. earlier work counts");
  const twins = w.ev("hvcTwins()"), FROM = w.ev("HVC_FROM");
  ok(twins.length === 24 && twins.every((r) => r.length === 2 && r[1][0] === DECK && r[0][1] === r[1][1] && Object.keys(FROM).some((k) => FROM[k] === r[0][0])), "24 twins, each [the earlier deck, front] and [this deck, the same front]");
  const wrong = twins.filter((r) => { const home = every.filter((c) => c.deck === r[0][0] && c.name === r[0][1] && c.unit !== ID), mine = cards.find((c) => c.name === r[1][1]); return home.length < 1 || !mine || home.some((h) => h.def !== mine.def); });
  ok(wrong.length === 0, "each twin is word for word a card of its home unit: the same front and the same back", wrong.map((r) => r[0]));
  ok(new Set(twins.map((r) => r[0][0])).size === 2 && twins.filter((r) => r[0][0] === "Word Skills").length === 8 && twins.every((r) => cards.find((c) => c.name === r[1][1]).stage === 1), "from two earlier decks (8 word ideas, 16 roots), all in the catch-up stage");
  const TW = w.ev("SAME_TWINS"), key = w.ev("sameKey");
  ok(twins.every((r) => (TW[key(r[0][0], r[0][1])] || []).indexOf(key(DECK, r[1][1])) >= 0 && (TW[key(DECK, r[1][1])] || []).indexOf(key(r[0][0], r[0][1])) >= 0), "every twin is on the same-cards table, both ways");
  const twinName = {}; twins.forEach((r) => { twinName[r[1][1]] = 1; });
  const taken = cards.filter((c) => !twinName[c.name] && every.some((x) => x.unit !== ID && String(x.name).toLowerCase() === c.name.toLowerCase()));
  ok(taken.length === 0, "no other front of the class is the name of any other unit's card, in any deck (a back is kept by the card's name)", taken.map((c) => c.name));
  { const defs = w.ev("typeof MAST_VOCAB_DEFS!=='undefined'&&MAST_VOCAB_DEFS") || {}; const hit = cards.filter((c) => !twinName[c.name] && defs[c.name.toLowerCase()] != null);
    ok(hit.length === 0, "…and none is a word the app already keeps a meaning for", hit.map((c) => c.name)); }
  ok(u.stages.every((s) => cards.some((c) => c.stage === s.n && !twinName[c.name])) && cards.filter((c) => c.stage === 1 && !twinName[c.name]).length === 6, "every stage has cards that are new here, so a teen who knows every twin still gets cards at each stage");
  { const old = allCards(boot({ src: OLDHTML })), now = every.filter((c) => c.unit !== ID);
    ok(J(old) === J(now), "no card of any earlier unit is changed, added or taken away"); }
  const reg = w.ev("HS_CLASS_REG");
  ok(reg.ids.indexOf(ID) >= 0 && reg.ids.filter((x) => x === ID).length === 1 && reg.decks[DECK] === 1 && twins.every((r) => reg.twins.some((x) => J(x) === J(r))), "the class tells the shared lists its unit, its deck and its twins");

  console.log("\n4. the class picker");
  { const h = w.hsc, all = h.hscAll(), c = all.find((x) => x.key === KEY);
    ok(c && c.name === "English: vocabulary" && c.subject === "english" && c.parts.length === 1 && c.parts[0].id === ID && c.parts[0].stage === 1, "English: vocabulary is on the class list by its own record", c && c.parts.map((p) => p.id));
    ok(!all.some((x) => x.key === "vocabulary") && !/key:"vocabulary"/.test(hcode), "the stand-in row \"Vocabulary\" is gone");
    ok(all.every((x) => x.after.every((k) => all.some((y) => y.key === k))), "every \"usually after\" still names a class on the list");
    const G = w.G; h.hscOpen("nine"); const s0 = G.content.innerHTML;
    ok(/English: vocabulary<\/span>/.test(s0) && /usual in 9th grade/.test(s0) && /about 250 words for high school reading and college entrance tests/.test(s0), "the sheet shows it with its plain words");
    h.hscMix(); ok(h.st().pick[KEY] === true, "the usual 9th grade mix ticks it");
    h.hscOpen("ten"); h.hscMix(); ok(h.st().pick[KEY] === true, "…and the 10th grade mix too");
    h.hscOpen("nine"); h.hscTick(KEY); h.hscSave(); await tick(); await tick();
    const us = w.units()[ID], items = G.masteryData.nine || [];
    ok(us && us.enrolled.nine === true && us.kidStage.nine.stage === 1 && G.tx.length === 1 && G.tx[0][0] === "unitStudies/" + ID && G.tx[0][1] === "created", "a tick and Save adds the unit (create-only) and puts the teen on stage 1");
    ok(items.length === 2 && items.every((it) => it.subject === DECK && it.status === "introduction" && cards.some((c) => c.stage === 1 && c.name === it.prompt && c.def === it.answer)), "the first two stage 1 cards are in the teen's drills, backs and all", items.map((it) => it.prompt));
    ok(G.writes.every((x) => !/^(mastery|unitStudies|notebookSettings)$/.test(x[1]) && x[1] !== "mastery/nine_settings") && G.writes.some((x) => x[0] === "set" && x[1] === "notebookSettings/nine/courses/" + KEY), "targeted writes only", G.writes.map((x) => x[0] + " " + x[1]));
    ok(h.hscPartState("nine", h.hscAll().find((x) => x.key === KEY).parts[0]) === "in", "and a second Save would not start it again"); }

  console.log("\n5. a teen who already learned the twins");
  { const mast = { ten: twins.map((r, i) => ({ id: "t" + i, subject: r[0][0], prompt: r[0][1], status: "active", tier: "weekly" })) };
    const w2 = boot({ mastery: mast }), h = w2.hsc, G = w2.G, part = h.hscAll().find((x) => x.key === KEY).parts[0];
    ok(h.hscPartState("ten", part) === "open", "holding the earlier units' cards does not look like \"already taking this class\"");
    h.hscOpen("ten"); h.hscTick(KEY); h.hscSave(); await tick(); await tick();
    const items = G.masteryData.ten, mine = items.filter((it) => it.subject === DECK);
    ok(w2.units()[ID].kidStage.ten.stage === 1 && mine.length === 2 && mine.every((it) => !twinName[it.prompt]), "the class starts, and the two cards that come in are new ones: no twin is given twice", mine.map((it) => it.prompt));
    const bank = G.masteryData.ten_custom_items || [];
    ok(!bank.some((b) => b.cat === DECK && twinName[b.name]) && !items.some((it) => it.subject === DECK && twinName[it.prompt]), "no twin waits in the word bank either"); }

  console.log("\n6. the shared lists");
  { const AF = require("./test_fixtures/algebra1_out.js");
    ok(AF.PIECES.every((p) => once(HTML, p)) && once(NBSRC, AF.NB_LINE) && !/🎓 HSCLASS/.test(blk) && !/🎓 HSCLASS/.test(nblk), "the lines that read the classes' lists are still Algebra 1's, each there once: this class changed none of them");
    ok(/^var HS_CLASS_REG=\(typeof HS_CLASS_REG==="object"&&HS_CLASS_REG\)\|\|\{ids:\[\],decks:\{\},twins:\[\]\};$/m.test(blk) && /^  var HS_CLASS_PAGES = \(typeof HS_CLASS_PAGES === "object" && HS_CLASS_PAGES\) \|\| \[\];$/m.test(nblk), "it joins both lists with the line every class uses (the first class to run makes the list)");
    const sv = HTML.slice(HTML.indexOf("const SVM_NOSTART={"), HTML.indexOf("function svmPlain(")), pl = HTML.slice(HTML.indexOf("const PLC_NOCHECK={"), HTML.indexOf("const PLC_PATHS="));
    const r1 = new Function("HS_CLASS_REG", sv + "; return SVM_NOSTART;")(reg), r2 = new Function("HS_CLASS_REG", pl + "; return PLC_NOCHECK;")(reg);
    ok(/high school class/.test(r1["english vocab class"] || "") && /high school class/.test(r2["english vocab class"] || ""), "Set up school and the placement checks: no grade starts it and no placement check is offered, each with the reason (Mom ticks it on the class list; its check is the class list's own)", [r1["english vocab class"], r2["english vocab class"]]); }
  ok(w.ev("typeof ufamPlace") === "function" ? (w.ev("ufamPlace")(null, ID) || {}).key === "words" : u.family === "words", "Units tab: it files under Words and meaning (the survey's vocabulary row)");
  ok(w.gruGrade("nine") === "" && !w.gruRows().some((r) => r.id === ID && r.at && Object.keys(r.at).length), "the 🌱 start button and the weekly feed never start it");

  console.log("\n7. the notebook page");
  const dataOf = (src, a, b) => src.slice(src.indexOf(a), src.indexOf(b) + b.length).split("\n").map((l) => l.replace(/^\s+/, "")).join("\n");
  const D1 = dataOf(HTML, "// HVCDATA_START", "// HVCDATA_END"), D2 = dataOf(NBSRC, "// HVCDATA_START", "// HVCDATA_END");
  ok(D1.length > 30000 && D1 === D2 && once(HTML, "// HVCDATA_START") && once(NBSRC, "// HVCDATA_START"), "the card list is the same text in index.html and notebooks.js");
  ok(once(NBSRC, NA) && once(NBSRC, NB) && NBSRC.indexOf("  // NB_VOCAB78_END\n\n") + "  // NB_VOCAB78_END\n\n".length === NBSRC.indexOf(NA) && /2026-12-29/.test(nblk) && /"Yes, build all 17"/.test(nblk.replace(/\n\s*\/\/\s*/g, " ")), "one NB_ENGVOCAB block, dated, with her words");
  ok(!/db\.ref|firebase|localStorage|\.set\(|\.update\(/.test(nblk) && !/Word Skills|Greek & Latin Roots|"Vocabulary"/.test(nblk), "it writes nothing and names no other unit's deck");
  const P = new Function("lbPage", "lbEsc", "lbT", "WPD_EMOJI", nblk + "\n return { hvnBox, hvnWeek, hvnStage, hvnLbGuide, hvnLbPage, HVN_VARS, HVN_HOW, HVN_PARTS, HVN_EX, HVC_STAGES, HS_CLASS_PAGES, WPD_EMOJI };")(
    (title, sub, head, wk, dates, body) => '<div class="page">' + title + "|" + head + "|" + body + "</div>", (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"), () => ({ GM: "#0f766e", GL: "#cbd5e1" }), {});
  ok(cards.every((c) => P.hvnStage(DECK, c.name) === c.stage) && P.hvnStage(DECK, "What is the capital of France?") === 0 && P.hvnStage("Vocabulary", cards[40].name) === 0, "hvnStage reads every card's stage, and only on the class's own deck");
  ok(twins.every((r) => P.hvnStage(r[0][0], r[0][1]) === 0), "the same words on an earlier unit's deck belong to that unit: they make no page of this class");
  const it = (k, st) => cards.filter((c) => st ? c.stage === k : c.stage < k).map((c) => ({ subject: DECK, prompt: c.name, answer: c.def, status: st ? "introduction" : "active" }));
  const held = (k, n) => it(k, 0).concat(it(k, 1).slice(0, n || 2));
  ok(P.hvnWeek({ masteryItems: [] }, "week3") === null && P.hvnWeek({}, "week3") === null && P.hvnWeek({ masteryItems: twins.map((r) => ({ subject: r[0][0], prompt: r[0][1], status: "active" })) }, "week3") === null, "no card of the class → no page (an 8th grader with the earlier units' cards gets none)");
  ok(P.hvnWeek({ masteryItems: it(1, 1).slice(0, 2).map((x) => Object.assign({}, x, { status: "parked" })) }, "week3") === null, "parked cards do not count");
  { let good = true; const why = [];
    for (let k = 1; k <= 11; k++) for (let wn = 1; wn <= 12; wn++) { const wk = P.hvnWeek({ masteryItems: held(k) }, "week" + wn), st = wk.boxes.map((b) => b.stage);
      if (wk.top !== k || st.some((s) => s > k) || st[0] !== k || st[1] !== k || wk.boxes[0].v === wk.boxes[1].v || wk.boxes.length !== 3 || (k > 1 && st[2] >= k) || new Set(wk.boxes.map((b) => b.v)).size !== 3) { good = false; why.push([k, wn, st]); } }
    ok(good, "at every stage and week: three boxes of three different kinds, two from the newest stage, then one looking back, never a stage ahead of the drill", why.slice(0, 5)); }
  { const seen = {}; for (let wn = 1; wn <= 24; wn++) P.hvnWeek({ masteryItems: held(9) }, "week" + wn).boxes.slice(2).forEach((b) => { seen[b.stage] = 1; });
    ok(Object.keys(seen).length === 8, "the looking-back box takes every earlier stage in its turn", Object.keys(seen)); }
  { const a = P.hvnWeek({ masteryItems: held(7, 12) }, "week5"), b = P.hvnWeek({ masteryItems: held(7, 12) }, "week5"), c = P.hvnWeek({ masteryItems: held(7, 12) }, "week6");
    ok(J(a) === J(b) && J(a.boxes.map((x) => x.ans)) !== J(c.boxes.map((x) => x.ans)), "the same week prints the same page; the next week is a new one"); }
  { // the words already in the drills come first
    const mine = it(5, 1).slice(0, 8), names = mine.map((x) => x.prompt); let good = true, hint = 0, plain = 0;
    for (let wn = 1; wn <= 16; wn++) { const wk = P.hvnWeek({ masteryItems: it(5, 0).concat(mine) }, "week" + wn);
      wk.boxes.filter((b) => b.stage === 5 && (b.v === "a" || b.v === "b")).forEach((b) => { const ws = b.ans.split(" · ").map((x) => x.replace(/^\d\. /, "").split(":")[0]); if (!ws.every((x) => names.indexOf(x) >= 0)) good = false; }); }
    const two = it(5, 1).slice(0, 2), c2 = P.hvnBox(5, "c", 7, { [two[0].prompt]: 1, [two[1].prompt]: 1 }), c3 = P.hvnBox(5, "c", 7);
    hint = (c2.cells.join("").match(/new this week: /g) || []).length; plain = (c3.cells.join("").match(/new this week: /g) || []).length;
    ok(good && hint === 1 && plain === 0 && two.every((x) => c2.ans.indexOf(x.prompt + ":") >= 0), "a box takes the words already in the drills first; a word that is not there yet is marked new, with its meaning, where the teen must write with it", [good, hint, plain]); }
  { const wk = P.hvnWeek({ masteryItems: held(8, 10) }, "week21"), page = P.hvnLbPage({ name: "Sam", grade: "9th Grade", wn: 21, weekDates: "" }, wk), g = P.hvnLbGuide(wk);
    ok(/^<div class="page">English vocabulary — Week 21\|English vocabulary\|/.test(page) && (page.match(/class="hvn-box" data-hvn="english_vocab\.s\d+\.[abcedpu]"/g) || []).length === 3, "the page is titled English vocabulary and each box carries its concept");
    const gAns = []; wk.boxes.forEach((b, i) => b.ans.split(" · ").forEach((a) => gAns.push("<b>Box " + (i + 1) + "</b> · " + a)));
    ok(Array.isArray(g) && g[0][0] === "💬" && /^English vocabulary — /.test(g[0][1]) && /drill cards hold each word and its meaning/.test(g[0][1]) && J(g.slice(1).map((r) => r[1])) === J(gAns) && g.slice(1).every((r) => r[0] === "") && g.length >= 10, "the parent guide has every answer on a line of its own, box by box");
    ok(g.every((r) => !/<(?!\/?b>)/.test(r[1])) && wk.boxes.every((b) => !/<(?!\/?(div|span|b)\b)/.test(b.cells.join(""))), "no stray < on the page or the guide");
    ok(/flex:1 1 auto/.test(page) && /align-content:space-evenly/.test(page), "the boxes grow to fill the page: no gap at the bottom"); }
  ok(!/PT_EVERY|PT_BAND|PT_REF/.test(nblk) && P.WPD_EMOJI[PAGE] === "💬" && P.HS_CLASS_PAGES.length === 1 && P.HS_CLASS_PAGES[0].name === PAGE, "the class tells the notebook its page, and leaves pages a day to the high school notebook");
  ok(J(P.hvnBox(7, "a", 5)) === J(P.hvnBox(7, "a", 5)) && P.hvnBox(7, "a", 5).ans !== P.hvnBox(7, "a", 6).ans && P.hvnBox(7, "a", 12345).concept === "english_vocab.s7.a" && !/missed|masteryItems\.push|\.status\s*=[^=]/.test(nblk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n")), "the door for a missed problem: the same concept with a new seed is a new box; no second system is built here");

  console.log("\n8. every answer on the parent guide is right");
  const byW = {}; wordRows.forEach((r) => { byW[r.w] = r; });
  const rootDef = {}; cards.filter((c) => c.stage === 1).forEach((c) => { rootDef[c.name] = c.def; });
  const WANT = { a: 6, b: 6, c: 3, d: 4, p: 6, u: 3 };
  function checkBox(bx) {
    const parts = bx.ans.split(" · "), bad = [], cells = bx.cells.filter((c) => /hvn-cell/.test(c)), id = "s" + bx.stage + "." + bx.v;
    if (WANT[bx.v] ? parts.length !== WANT[bx.v] : parts.length < 4 || parts.length > 6) return id + ": " + parts.length + " answers";
    if (cells.length !== parts.length) return id + ": " + cells.length + " cells for " + parts.length + " answers";
    parts.forEach((p, i) => { let good = false; const cell = text(cells[i]);
      try {
        if (bx.v === "a") { const m = /^(\d)\. (.+)$/.exec(p), r = byW[m[2]], at = r.ex.toLowerCase().indexOf(r.w.toLowerCase()), want = (i + 1) + ". " + r.ex.slice(0, at) + "____" + r.ex.slice(at + r.w.length);
          good = +m[1] === i + 1 && r.st === bx.stage && cell.replace(/\s/g, "") === want.replace(/\s/g, "") && cell.toLowerCase().indexOf(r.w.toLowerCase()) < 0 && text(bx.cells[0]).split(" · ").indexOf(r.w) >= 0; }
        else if (bx.v === "b") { const m = /^(.+): (.+)$/.exec(p), r = byW[m[1]], ch = cell.split("○").slice(1).map((x) => x.trim()), mine = r.syn.split(", ");
          good = r.st === bx.stage && cell.indexOf(r.w) === 0 && ch.length === 3 && new Set(ch).size === 3 && m[2] === mine[0] && ch.filter((c) => mine.indexOf(c) >= 0).length === 1 && ch.indexOf(m[2]) >= 0 &&
            ch.filter((c) => c !== m[2]).every((c) => wordRows.some((o) => o.st === bx.stage && o.fi !== r.fi && o.syn.split(", ")[0] === c)); }
        else if (bx.v === "c") { const m = /^(.+?): (.+)\. Any sentence that shows this meaning is right$/.exec(p), r = byW[m[1]]; good = r.st === bx.stage && m[2] + "." === r.def && cell.indexOf(r.w) === 0; }
        else if (bx.v === "e") { const m = /^(.+) → (.+) \((noun|verb|describing word)\)$/.exec(p), r = byW[m[1]], f = r.form.split(":"); good = r.st === bx.stage && f[1] === m[2] && { n: "noun", v: "verb", adj: "describing word" }[f[0]] === m[3] && cell === r.w + " → " + m[3] + ": ____"; }
        else if (bx.v === "p") { const m = /^(.+): (.+) \((.+), (.+)\)$/.exec(p); good = bx.stage === 1 && rootDef[m[1]] === m[2] && m[3].indexOf(m[1]) >= 0 && m[4].indexOf(m[1]) >= 0 && cell.indexOf(m[1] + " means ____") === 0 && cell.indexOf(m[2]) < 0; }
        else if (bx.v === "d") { const row = P.HVN_PARTS.find((x) => p.indexOf(x[0] + " = ") === 0); good = bx.stage === 1 && p === row[0] + " = " + row[1] + ": " + row[2] && cell.indexOf(row[0]) === 0 && cell.indexOf(row[2]) < 0; }
        else if (bx.v === "u") { const row = P.HVN_PARTS.find((x) => p.indexOf(x[0] + ": ") === 0); good = bx.stage === 1 && p === row[0] + ": " + row[2] + " (" + row[1] + ")" && cell.replace(/\s/g, "").indexOf(row[3].replace(/\s/g, "")) === 0 && cell.indexOf(row[2]) < 0; }
      } catch (e) { good = false; }
      if (!good) bad.push(id + " #" + i + ": " + p); });
    if (new Set(parts.map((p) => p.replace(/^\d\. /, "").split(/: | = | → /)[0])).size !== parts.length) bad.push(id + ": a word twice");
    return bad.join(" | ");
  }
  { let n = 0, probs = 0; const bad = [];
    for (let s = 1; s <= 11; s++) P.HVN_VARS[s].forEach((v) => { for (let seed = 1; seed <= 2500; seed += 97) { [undefined, Object.fromEntries(cards.filter((c) => c.stage === s).slice(0, 2 + seed % 9).map((c) => [c.name, 1]))].forEach((hd) => { const bx = P.hvnBox(s, v, seed * 97 + s, hd), r = checkBox(bx); n++; probs += bx.ans.split(" · ").length; if (bx.v !== v) bad.push("kind " + s + v); if (r) bad.push(r); }); } });
    ok(n === 42 * 26 * 2 && bad.length === 0, n + " boxes, " + probs + " answers: every one checked against the card list and found right", bad.slice(0, 6));
    ok(Object.keys(P.HVN_VARS).length === 11 && Object.keys(P.HVN_VARS).every((k) => P.HVN_VARS[k].length >= 3), "every stage has at least three kinds of box"); }
  { const bx = P.hvnBox(8, "b", 77), wrongB = Object.assign({}, bx, { ans: bx.ans.replace(/: [^·]+/, ": happy ") }), ba = P.hvnBox(6, "a", 78), pa = ba.ans.split(" · "), wrongA = Object.assign({}, ba, { ans: [pa[0].slice(0, 3) + pa[1].slice(3), pa[1].slice(0, 3) + pa[0].slice(3)].concat(pa.slice(2)).join(" · ") });
    ok(checkBox(bx) === "" && checkBox(wrongB) !== "" && checkBox(ba) === "" && checkBox(wrongA) !== "", "(a wrong answer is caught: the check has teeth)"); }
  { let twice = 0; for (let seed = 1; seed < 300; seed++) { const d = P.hvnBox(1, "d", seed).ans, uu = P.hvnBox(1, "u", seed * 3 + 1).ans; P.HVN_PARTS.forEach((p) => { if (d.indexOf(p[0] + " = ") >= 0 && uu.indexOf(p[0] + ": ") >= 0) twice++; }); }
    ok(twice === 0, "the two catch-up boxes with new words never ask the same word"); }
  ok(P.HVN_PARTS.length === 24 && P.HVN_PARTS.every((p) => p.length === 5 && p[3].split(p[0]).length === 2 && p[4].length >= 1 && p[4].every((r) => P.HVN_EX[r] && rootDef[r].split(/, | or /).some((d) => p[1].indexOf(r + " (" + d + ")") >= 0)) && !isCard[p[0]] && p[2].indexOf(p[0]) < 0) && Object.keys(P.HVN_EX).length === 16 && Object.keys(P.HVN_EX).every((r) => twinName[r]), "the catch-up's 24 new words are each built from a root card of the class, with that root's own meaning, and none is a card", P.HVN_PARTS.filter((p) => !p[4].every((r) => P.HVN_EX[r] && rootDef[r].split(/, | or /).some((d) => p[1].indexOf(r + " (" + d + ")") >= 0))).map((p) => p[0]));

  console.log("\n9. the how-to lines, and nothing drawn");
  { const HOW = P.HVN_HOW, lines = [].concat(...Object.keys(HOW).map((k) => HOW[k]));
    ok(J(Object.keys(HOW).sort()) === J(["a", "b", "c", "d", "e", "p", "u"]) && lines.length === 19 && lines.every((l) => l.length > 40 && l.length < 175 && !/</.test(l) && /[.?]$/.test(l)), "19 short how-to lines for the seven kinds of box", lines.length);
    const seen = {}; for (let k = 1; k <= 11; k++) for (let wn = 1; wn <= 60; wn++) { const wk = P.hvnWeek({ masteryItems: held(k) }, "week" + wn), page = P.hvnLbPage({ name: "Sam", grade: "9th Grade", wn, weekDates: "" }, wk); wk.boxes.forEach((b) => { seen[b.how] = 1; if (page.indexOf('class="hvn-how"') < 0 || page.indexOf("💡 " + b.how) < 0 || HOW[b.v].indexOf(b.how) < 0) seen.BAD = 1; }); }
    ok(!seen.BAD && lines.every((l) => seen[l]), "every box prints its how-to line under its title, and over the weeks every line has its turn", lines.filter((l) => !seen[l]));
    ok(!cards.some((c) => /^How |\?$/.test(c.name)), "no how-to is a drill card");
    let drawn = 0; for (let s = 1; s <= 11; s++) P.HVN_VARS[s].forEach((v) => { for (let seed = 1; seed < 40; seed++) if (/<svg|\b[Dd]raw (a|an|the|it|what)\b|picture/.test(P.hvnBox(s, v, seed).cells.join("") + P.hvnBox(s, v, seed).label)) drawn++; });
    ok(drawn === 0, "no box asks for a drawing (a teen's page)"); }

  console.log("\n10. the fixture, and a child without the class");
  ok(OLDHTML.length < HTML.length && !/ENGVOCAB|hvc[A-Z]|HVC_|english_vocab/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML && /key:"vocabulary",name:"Vocabulary"/.test(OLDHTML) && FX.hsClass === true, "eng_vocab_out takes the class out of index.html and puts the stand-in row back");
  ok(OLDNB.length < NBSRC.length && !/hvn[A-Z]|HVN_|HVC_|ENGVOCAB/.test(OLDNB.split("\n").filter((l) => l.length < 5000).join("\n")) && FX.nb(OLDNB) === OLDNB, "…and out of notebooks.js");
  ok(require("./test_fixtures/control_chain.js").stripAll(HTML).indexOf("ENGVOCAB") < 0 && require("./test_fixtures/algebra1_out.js").out(HTML).indexOf("ENGVOCAB") < 0, "the control chain takes it out too, and Algebra 1's fixture takes it out before its own check");
  { const mk = (src) => { const win = { HA_FAMILY: { familyName: "Rivera Family" } }; new Function("window", "document", src)(win, undefined); return win.HoweNotebooks; };
    const N1 = mk(NBSRC), N0 = mk(OLDNB), dates = { monday: "January 11, 2027", tuesday: "January 12, 2027", wednesday: "January 13, 2027", thursday: "January 14, 2027", friday: "January 15, 2027" };
    const ctx = (type, items, grade) => ({ kidName: "Sam", nbKidName: "Sam", grade: grade, nbGrade: grade, notebookType: type, weekNum: "week20", weekDates: "January 11–15, 2027", weekData: { dates, tasks: [] }, extraPages: {}, prevSummary: {}, pace: [], units: [], masteryItems: items, nbPageTags: true });
    const names = (o) => { const out = []; o.student.replace(/data-nb-name="([^"]*)"/g, (m, n) => { out.push(n); return m; }); return out; };
    const lower = twins.map((r) => ({ subject: r[0][0], prompt: r[0][1], answer: "", status: "active" }));
    const same8 = ["lib78", "lib56", "lib34"].every((t) => { const a = N1.generate("zed", ctx(t, lower, "8th Grade")), b = N0.generate("zed", ctx(t, lower, "8th Grade")); return a.student === b.student && a.parent === b.parent && names(a).indexOf(PAGE) < 0; });
    ok(same8, "a child without the class prints exactly as before, in every library notebook, even holding all 24 earlier cards");
    const kids = ["lincoln", "ellis", "lucy", "julian"].map((k) => { try { const a = N1.generate(k, ctx("", lower, "")), b = N0.generate(k, ctx("", lower, "")); return a.student === b.student && a.parent === b.parent && a.student.length > 5000; } catch (e) { return String(e.message); } });
    ok(kids.every((x) => x === true), "the Howe children's own notebooks print exactly as before", kids);
    const o = N1.generate("zed", ctx("lib78", held(8, 10), "9th Grade")), nm = names(o);
    ok(nm.filter((n) => n === PAGE).length === 1 && nm.indexOf(PAGE) < nm.indexOf("End of week") && nm.indexOf(PAGE) > 0 && new RegExp('data-nb-day="week" data-nb-name="' + PAGE + '"').test(o.student), "a teen with the class gets one English vocabulary page, tagged for the week, before End of week", nm);
    ok(!nm.some((n) => /Word meanings|Word Play|Word Building/.test(n)), "…and no page of the earlier word units comes along with it", nm);
    ok(/English vocabulary — practice with the words of the class/.test(o.parent) && (o.parent.match(/<b>Box [123]<\/b> · /g) || []).length >= 9, "the parent guide carries its answers");
    const t = N1.generate("zed", Object.assign(ctx("lib78", held(8, 10), "9th Grade"), { pageTurns: { on: true, perDay: 3 } }));
    ok(t.pageTurns && /day$/.test(t.pageTurns.days[PAGE] || "") && t.pageTurns.waiting.indexOf(PAGE) < 0, "with pages a day on, the class page gets a school day", t.pageTurns && t.pageTurns.days); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
