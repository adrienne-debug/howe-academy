// 📚 LITPERS — the high school class English: literature and persuasion, built the way Algebra 1 was (Adrienne 2026-12-29:
// "Yes, build all 17"; her rule for every class the same day, "Yes, move those 38": the drills hold only what is memorized,
// and a how-to or thinking question is taught on the class's notebook page; no gaps on the page, Mom's answers one to a line;
// her rule 2026-12-18: everything on a notebook page comes from a unit that is on for the child; her standing rule
// 2026-12-24: a new unit joins every place that builds from the unit list). Made-up kids only.
// Run: node test_lit_persuasion.js
//   1. index.html: one LITPERS block, dated, with her words; it writes nothing
//   2. the class is its own unit: 12 stages, one flip deck, 218 cards that are terms and facts only
//   3. earlier work counts: 57 twins, each word for word its home unit's card, on the same-cards table; no other name is taken
//   4. the class picker: the class joins by its own record (one of the four English classes), a tick starts stage 1
//   5. a teen who already learned the twins is not given them twice
//   6. the lists a class joins without a row of its own; no shared line is changed
//   7. the notebook: the card list is the same text in both files; the page prints only from the class's own cards
//   8. the page's content: texts, lines to name, own-book asks, how-to lines, answers one to a line
//   9. the fixture, and nothing changes for a child without the class (the Howe children's own notebooks print the same)
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/lit_persuasion_out.js"), OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const A = "// LITPERS_START", B = "// LITPERS_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const NA = "  // NB_LITPERS_START", NB = "  // NB_LITPERS_END\n", nblk = NBSRC.slice(NBSRC.indexOf(NA), NBSRC.indexOf(NB) + NB.length);
const ID = "lit_persuasion_class", DECK = "Literature and Persuasion", PAGE = "Literature and persuasion", KEY = "english_literature";
// the 5th–6th test's boot (its helper, read from its file so the two never drift), with the class list's block run after the units
const T56 = fs.readFileSync(path.join(__dirname, "test_grade56.js"), "utf8");
let bootSrc = T56.slice(T56.indexOf("const J ="), T56.indexOf('const A = "// GRADE56_START"'));
const HOOK = "return { STARTER_UNITS,";
if (!once(bootSrc, HOOK)) throw new Error("test_lit_persuasion: the 5th–6th boot changed shape");
bootSrc = bootSrc.replace(HOOK, "${o.after || \"\"}\n    return { ev: (s) => eval(s), hsc: (typeof hscAll===\"function\") ? { hscAll, hscOf, hscOpen, hscTick, hscSave, hscPartState, st: () => _hsc } : null, STARTER_UNITS,");
const SETW = 'set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },';
if (!once(bootSrc, SETW)) throw new Error("test_lit_persuasion: the 5th–6th boot's stand-in database changed shape");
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
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
// the six cards that keep the word skills deck's own plain front, so that they are one card with it
const PLAIN = ["simile", "metaphor", "personification", "hyperbole", "connotation", "denotation"];

(async () => {
  console.log("\n1. the block");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// ALGEBRA1_END\n") && HTML.indexOf(B) < HTML.indexOf("const SVM_NOSTART={"), "one LITPERS block, after the Algebra 1 class and before the lists that read the classes");
  const words = blk.replace(/\n\/\/\s*/g, " ");
  ok(/2026-12-29/.test(blk) && /"Yes, build all 17"/.test(words) && /Beside their courses/.test(words) && /So have that freedom/.test(words) && /"Yes, move those\s+38"/.test(words) && /2026-12-18/.test(blk) && /2026-12-24/.test(blk), "dated, with her words and her rules");
  ok(HTML.indexOf("\u{1F500}") < 0, "no 🔀");
  ok(!/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS|innerHTML|document\./i.test(code), "the block writes nothing and draws nothing");
  ok(!/_path\b|_starters\b/.test(code) && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code.replace(/Abraham Lincoln|Lincoln Memorial|\["Lincoln", /g, "")), "no other unit's id and no child's or family's name in its code");
  ok(!/never called a credit[^.]*\./.test("") && !/\bcredit\b/i.test(code), "nothing in the class calls itself a credit");

  console.log("\n2. the class is its own unit");
  const w = boot(), u = w.STARTER_UNITS[ID](), cards = u.decks[0].cards, every = allCards(w);
  ok(u.id === ID && u.starter === ID && u.title === "English: Literature and Persuasion" && u.family === "stories" && u.nbInsert === false && !u.gradeStart && !u.flowAfter, "its own record, in the stories family, with no grade start and no unit path (a class is picked, never started by a grade)");
  ok(u.stages.length === 12 && J(u.stages.map((s) => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) && /^Catch-up: /.test(u.stages[0].label) && u.stages.every((s) => s.label && !/[<>]/.test(s.label)), "twelve stages in order, the first a catch-up", u.stages.map((s) => s.label));
  ok(J(u.stages.map((s) => s.label)) === J(["Catch-up: the words for stories and arguments", "Close reading and theme", "Characters", "Narrators and how a story is built", "Figurative language", "Irony, symbols and style", "Poetry", "Drama", "Persuasion: the three appeals", "Rhetorical devices", "Reasoning and fallacies", "Great speeches and documents"]), "literature first, then persuasion");
  ok(u.stages.every((s) => !/parent.s choice/i.test(s.label)), "no stage is a parent's choice");
  ok(u.decks.length === 1 && u.decks[0].key === DECK && u.decks[0].mode === "flip" && u.decks[0].introCap === 2 && u.decks[0].groupBy === "family", "one flip deck of its own, two new cards at a time");
  ok(cards.length === 218 && new Set(cards.map((c) => c.name)).size === 218 && cards.every((c, i) => c.order === i + 1 && c.family && typeof c.def === "string" && c.def.length > 0), "218 cards, every front once, every one with a back", cards.length);
  ok(u.stages.every((s) => { const n = cards.filter((c) => c.stage === s.n).length; return n >= 14 && n <= 27; }) && cards.every((c, i) => !i || c.stage >= cards[i - 1].stage), "14 to 27 cards a stage, in stage order", u.stages.map((s) => cards.filter((c) => c.stage === s.n).length));
  ok(cards.every((c) => !/[.\/#$\[\]<]/.test(c.name) && !/</.test(c.def) && c.name.length <= 110), "a front is a legal key (no . / # $ [ ]) and no card has a < sign", cards.filter((c) => /[.\/#$\[\]<]/.test(c.name) || /</.test(c.def)).map((c) => c.name));
  // her rule: words, definitions, rules and facts only. A how-to or thinking question is not a card.
  const FACT = /^(What (is|are|does|was|three)|Who |In what year|Where was|Which (speech|truth|president)|How many|How does the Gettysburg Address begin)/;
  const odd = cards.filter((c) => PLAIN.indexOf(c.name) < 0 && !(/\?$/.test(c.name) && FACT.test(c.name)));
  ok(odd.length === 0, "every front asks for a meaning or a fact (What is…, Who…, In what year…); none asks how to do something or why", odd.map((c) => c.name));
  ok(!cards.some((c) => /^(How (do |can |should |is |would )|Why|When (is|do|should)|Is |Can |Does |Find |Read |Write |Explain|Compare)/.test(c.name)) && !cards.some((c) => /\u201c/.test(c.name)), "no how-to, no why, no thinking question and no question about a passage is a card");
  ok(cards.every((c) => c.def.length <= 120), "every back is short enough to say by heart", cards.filter((c) => c.def.length > 120).map((c) => c.name));
  ok(["What is a protagonist?", "What is iambic pentameter?", "What is a soliloquy?", "What is ethos?", "What is pathos?", "What is logos?", "What is anaphora?", "What is a straw man?", "Who gave the Gettysburg Address?"].every((n) => cards.some((c) => c.name === n)), "the terms a high school English class asks by heart are there");
  const back = (n) => (cards.find((c) => c.name === n) || {}).def;
  ok(back("What are the three rhetorical appeals?") === "Ethos, pathos and logos" && back("In what year was the Gettysburg Address given?") === "1863" && back("How many years is four score and seven?") === "87" && /Aristotle/.test(back("Who first named ethos, pathos and logos?")) && /^Patrick Henry, in 1775$/.test(back("Who said: Give me liberty or give me death?")) && /Frederick Douglass, in 1852/.test(back("Who gave the speech What to the Slave Is the Fourth of July?")) && /1963/.test(back("Who wrote Letter from Birmingham Jail?")) && /1941/.test(back("Who gave the Four Freedoms speech?")) && /fourteen/.test(back("What is a sonnet?")) && back("How many acts does a play by Shakespeare have?") === "Five", "…and the facts are right");
  const cr = u.course;
  ok(cr && cr.key === KEY && cr.name === "English: literature and persuasion" && cr.subject === "english" && cr.bundle === "english" && J(cr.usual) === J(["9", "10"]) && J(cr.after) === J([]) && cr.stage === 1 && cr.what.length > 20, "its course record: one of the four English classes (bundle english), usual in 9th and 10th, after nothing, starts at stage 1", cr);
  ok(J(cr.needs) === J([{ own: 0, stage: 1 }]) && cards.filter((c) => c.stage === 1).length >= 4, "the catch-up check asks four cards of its own catch-up stage");
  ok(w.ev("typeof STARTER_HOWTO") !== "undefined" && w.ev("STARTER_HOWTO")[DECK] && /by heart/.test(w.ev("STARTER_HOWTO")[DECK].main) && /notebook/.test(w.ev("STARTER_HOWTO")[DECK].main), "the deck's how-to says: by heart here, the reading in the notebook");
  ok(/goes beside your own books or English class/.test(u.desc) && /answers are on the parent guide/.test(u.desc) && !/credit/i.test(u.desc), "the unit's own words say it goes beside their course, and never say credit");

  console.log("\n3. earlier work counts");
  const twins = w.ev("lpcTwins()"), FROM = w.ev("LPC_FROM");
  ok(twins.length === 57 && twins.every((r) => r.length === 2 && r[1][0] === DECK && r[0][1] === r[1][1] && Object.keys(FROM).some((k) => FROM[k] === r[0][0])), "57 twins, each [the earlier deck, front] and [this deck, the same front]", twins.length);
  const wrong = twins.filter((r) => { const home = every.filter((c) => c.deck === r[0][0] && c.name === r[0][1] && c.unit !== ID), mine = cards.find((c) => c.name === r[1][1]); return home.length < 1 || !mine || home.some((h) => h.def !== mine.def); });
  ok(wrong.length === 0, "each twin is word for word a card of its home unit: the same front and the same back", wrong.map((r) => r[0]));
  ok(J(Array.from(new Set(twins.map((r) => r[0][0]))).sort()) === J(["Story Words", "Word Skills"]) && J(twins.filter((r) => r[0][0] === "Word Skills").map((r) => r[0][1]).sort()) === J(PLAIN.slice().sort()), "from the reading skills deck and the word skills deck (those six keep that deck's plain front)");
  const TW = w.ev("SAME_TWINS"), key = w.ev("sameKey");
  ok(twins.every((r) => (TW[key(r[0][0], r[0][1])] || []).indexOf(key(DECK, r[1][1])) >= 0 && (TW[key(DECK, r[1][1])] || []).indexOf(key(r[0][0], r[0][1])) >= 0), "every twin is on the same-cards table, both ways");
  const twinName = {}; twins.forEach((r) => { twinName[r[1][1]] = 1; });
  const taken = cards.filter((c) => !twinName[c.name] && every.some((x) => x.unit !== ID && x.name === c.name));
  ok(taken.length === 0, "no other front of the class is the name of any other unit's card", taken.map((c) => c.name));
  ok(u.stages.every((s) => cards.filter((c) => c.stage === s.n && !twinName[c.name]).length >= 4), "every stage has at least four cards that are new here, so a teen who knows every twin still gets cards at each stage");
  const reg = w.ev("HS_CLASS_REG");
  ok(reg.ids.indexOf(ID) >= 0 && reg.decks[DECK] === 1 && reg.twins.filter((r) => r[1][0] === DECK).length === 57, "the class tells the shared lists its unit, its deck and its twins");
  { const old = allCards(boot({ src: OLDHTML })), now = every.filter((c) => c.unit !== ID);
    ok(J(old) === J(now), "no card of any other unit is changed, added or taken away"); }

  console.log("\n4. the class picker");
  { const h = w.hsc, all = h.hscAll(), c = all.find((x) => x.key === KEY);
    ok(c && c.name === "English: literature and persuasion" && c.subject === "english" && c.parts.length === 1 && c.parts[0].id === ID && c.parts[0].stage === 1, "the class is on the class list by its own record", c && c.parts.map((p) => p.id));
    ok(c.parts[0].u.course.bundle === "english", "a reader finds the English bundle on the unit's course record");
    ok(all.every((x) => x.after.every((k) => all.some((y) => y.key === k))), "every \"usually after\" on the list still names a class");
    const G = w.G; h.hscOpen("nine"); const s0 = G.content.innerHTML;
    ok(/English: literature and persuasion<\/span>/.test(s0) && /themes, characters, poetry, drama, the three appeals, rhetorical devices, fallacies, great speeches/.test(s0), "the sheet shows it with its plain words");
    h.hscTick(KEY); h.hscSave(); await tick(); await tick();
    const us = w.units()[ID], items = G.masteryData.nine || [];
    ok(us && us.enrolled.nine === true && us.kidStage.nine.stage === 1 && G.tx.length === 1 && G.tx[0][0] === "unitStudies/" + ID && G.tx[0][1] === "created", "a tick and Save adds the unit (create-only) and puts the teen on stage 1");
    ok(items.length === 2 && items.every((it) => it.subject === DECK && it.status === "introduction" && cards.some((c2) => c2.stage === 1 && c2.name === it.prompt && c2.def === it.answer)), "the first two stage 1 cards are in the teen's drills, backs and all", items.map((it) => it.prompt));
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
  ok(OLDHTML === HTML.slice(0, HTML.indexOf(A)) + HTML.slice(HTML.indexOf(B) + B.length) && OLDNB === NBSRC.slice(0, NBSRC.indexOf(NA)) + NBSRC.slice(NBSRC.indexOf(NB) + NB.length), "the class is its two blocks and nothing else: no shared line of either file is changed");
  ok((blk.match(/HS_CLASS_REG/g) || []).length === 6 && /var HS_CLASS_REG=\(typeof HS_CLASS_REG==="object"&&HS_CLASS_REG\)\|\|\{ids:\[\],decks:\{\},twins:\[\]\};/.test(blk), "it joins the classes' list with the same line every class block has");
  { const sv = HTML.slice(HTML.indexOf("const SVM_NOSTART={"), HTML.indexOf("function svmPlain(")), pl = HTML.slice(HTML.indexOf("const PLC_NOCHECK={"), HTML.indexOf("const PLC_PATHS="));
    const r1 = new Function("HS_CLASS_REG", sv + "; return SVM_NOSTART;")({ ids: [ID], decks: {}, twins: [] }), r2 = new Function("HS_CLASS_REG", pl + "; return PLC_NOCHECK;")({ ids: [ID], decks: {}, twins: [] });
    ok(/high school class/.test(r1["lit persuasion class"] || "") && /high school class/.test(r2["lit persuasion class"] || ""), "Set up school and the placement checks know it as a class: Mom ticks it on the class list; its check is the class list's own"); }
  { const lf = HTML.split("\n").find((l) => /^\s*const _learnFlip=/.test(l)) || "";
    ok(/HS_CLASS_REG&&HS_CLASS_REG\.decks\[cat\]===1/.test(lf) && reg.decks[DECK] === 1, "the drill's answer-card line takes the deck from the classes' list (a card flips to its answer)"); }
  ok(w.ev("typeof ufamPlace") === "function" ? (w.ev("ufamPlace")(null, ID) || {}).key === "stories" : u.family === "stories", "Units tab: it files under the stories family");
  ok(w.gruGrade("nine") === "" && !w.gruRows().some((r) => r.id === ID && r.at && Object.keys(r.at).length), "the 🌱 start button and the weekly feed never start it");

  console.log("\n7. the notebook page");
  const dataOf = (src, a, b) => src.slice(src.indexOf(a), src.indexOf(b) + b.length).split("\n").map((l) => l.replace(/^\s+/, "")).join("\n");
  const D1 = dataOf(HTML, "// LPCDATA_START", "// LPCDATA_END"), D2 = dataOf(NBSRC, "// LPCDATA_START", "// LPCDATA_END");
  ok(D1.length > 15000 && D1 === D2 && once(HTML, "// LPCDATA_START") && once(NBSRC, "// LPCDATA_START"), "the card list is the same text in index.html and notebooks.js");
  ok(once(NBSRC, NA) && once(NBSRC, NB) && NBSRC.indexOf(NA) > NBSRC.indexOf("  // NB_ALGEBRA1_END\n") && /2026-12-29/.test(nblk) && /"Yes, build all 17"/.test(nblk.replace(/\n\s*\/\/\s*/g, " ")) && /"Yes, move those 38"/.test(nblk.replace(/\n\s*\/\/\s*/g, " ")), "one NB_LITPERS block, dated, with her words");
  ok(!/db\.ref|firebase|localStorage|\.set\(|\.update\(/.test(nblk) && !/Story Words|Word Skills/.test(nblk.replace(/\/\/ LPCDATA_START[\s\S]*\/\/ LPCDATA_END/, "")) && !/PT_EVERY|PT_BAND|PT_REF/.test(nblk), "it writes nothing, names no other unit's deck, and leaves pages a day to the high school notebook");
  const P = new Function("lbPage", "lbEsc", "lbT", "WPD_EMOJI", nblk + "\n return { lpnBox, lpnWeek, lpnStage, lpnLbGuide, lpnLbPage, LPN_KINDS, LPN_TEXTS, LPN_LINES, LPN_OWN, LPC_STAGES, HS_CLASS_PAGES, WPD_EMOJI };")(
    (title, sub, head, wk, dates, body) => '<div class="page">' + title + "|" + head + "|" + body + "</div>", (s) => String(s), () => ({ GM: "#0f766e", GL: "#cbd5e1" }), {});
  ok(cards.every((c) => P.lpnStage(DECK, c.name) === c.stage) && P.lpnStage(DECK, "What is the capital of France?") === 0 && P.lpnStage("Vocabulary", cards[0].name) === 0, "lpnStage reads every card's stage, and only on the class's own deck");
  ok(twins.every((r) => P.lpnStage(r[0][0], r[0][1]) === 0), "the same words on an earlier unit's deck belong to that unit: they make no page of this class");
  const it = (k, st) => cards.filter((c) => st ? c.stage === k : c.stage < k).map((c) => ({ subject: DECK, prompt: c.name, answer: c.def, status: st ? "introduction" : "active" }));
  const held = (k) => it(k, 0).concat(it(k, 1).slice(0, 2));
  ok(P.lpnWeek({ masteryItems: [] }, "week3") === null && P.lpnWeek({}, "week3") === null && P.lpnWeek({ masteryItems: twins.map((r) => ({ subject: r[0][0], prompt: r[0][1], status: "active" })) }, "week3") === null, "no card of the class → no page (an 8th grader with the earlier units' cards gets none)");
  ok(P.lpnWeek({ masteryItems: it(1, 1).slice(0, 2).map((x) => Object.assign({}, x, { status: "parked" })) }, "week3") === null, "parked cards do not count");
  { let good = true; const why = [];
    for (let k = 1; k <= 12; k++) for (let wn = 1; wn <= 12; wn++) { const wk = P.lpnWeek({ masteryItems: held(k) }, "week" + wn), st = wk.boxes.map((b) => b.stage), vs = wk.boxes.map((b) => b.v);
      if (wk.top !== k || wk.boxes.length !== 3 || st.some((s) => s > k) || st[0] !== k || st[1] !== k || vs[0] !== "a" || vs[1] === "a" || (k > 1 && (st[2] >= k || vs[2] === "a")) || (k === 1 && J(vs.slice().sort()) !== J(["a", "b", "c"]))) { good = false; why.push([k, wn, st, vs]); } }
    ok(good, "at every stage and week: a text from the newest stage, its lines or its own-book asks, then one box looking back; never a stage ahead of the drill", why.slice(0, 5)); }
  { const seen = {}, kinds = {}; for (let wn = 1; wn <= 40; wn++) { const wk = P.lpnWeek({ masteryItems: held(9) }, "week" + wn); seen[wk.boxes[2].stage] = 1; kinds[wk.boxes[1].v] = 1; }
    ok(Object.keys(seen).length === 8 && kinds.b && kinds.c, "the looking-back box takes every earlier stage in its turn; the lines and the own-book asks take turns", Object.keys(seen)); }
  { const a = P.lpnWeek({ masteryItems: held(7) }, "week5"), b = P.lpnWeek({ masteryItems: held(7) }, "week5"), c = P.lpnWeek({ masteryItems: held(7) }, "week6");
    ok(J(a) === J(b) && J(a.boxes.map((x) => x.ans)) !== J(c.boxes.map((x) => x.ans)), "the same week prints the same page; the next week is a different one"); }
  { const seenT = {}; for (let k = 1; k <= 12; k++) for (let wn = 1; wn <= 12; wn++) { const bx = P.lpnWeek({ masteryItems: held(k) }, "week" + wn).boxes[0]; seenT[/\u201c(.+?)\u201d \u2014/.exec(bx.ans[0])[1]] = 1; }
    const all = [].concat(...Object.keys(P.LPN_TEXTS).map((k) => P.LPN_TEXTS[k].map((t) => t.t)));
    ok(all.length === 25 && all.every((t) => seenT[t]), "over twelve weeks at a stage every one of its texts has its turn (25 texts in all)", all.filter((t) => !seenT[t])); }
  { const wk = P.lpnWeek({ masteryItems: held(8) }, "week21"), page = P.lpnLbPage({ name: "Sam", grade: "9th Grade", wn: 21, weekDates: "" }, wk), g = P.lpnLbGuide(wk);
    ok(/^<div class="page">Literature and persuasion — Week 21\|Literature and persuasion\|/.test(page) && (page.match(/class="lpn-box" data-lpn="english_literature\.s\d+\.[abc]"/g) || []).length === 3, "the page is titled Literature and persuasion and each box carries its concept");
    ok(wk.boxes.every((b) => b.how && page.indexOf(b.how) > 0) && (page.match(/class="lpn-how"/g) || []).length === 3, "every box prints its 💡 how-to line under its title");
    ok(wk.boxes.filter((b) => b.v !== "b").every((b) => b.ans.every((a) => page.indexOf(a.replace(/^(\u201c.+?\u201d \u2014 )?\d\. /, "")) < 0)), "the page never shows an answer");
    ok(wk.boxes.filter((b) => b.v === "b").every((b) => b.cells.join("").split('class="lpn-row"').slice(1).every((row, j) => text("<" + row).toLowerCase().indexOf(b.ans[j].replace(/^\d\. /, "").replace(/ \(.*$/, "").toLowerCase()) < 0)), "…and a line to name never holds its own answer");
    const gAns = []; wk.boxes.forEach((b, i) => b.ans.forEach((a) => gAns.push("<b>Box " + (i + 1) + "</b> · " + a)));
    ok(Array.isArray(g) && g[0][0] === "📚" && /^Literature and persuasion — /.test(g[0][1]) && /drill cards hold the words and the facts/.test(g[0][1]) && J(g.slice(1).map((r) => r[1])) === J(gAns) && g.slice(1).every((r) => r[0] === "") && g.length >= 1 + 3 + 2 + 2, "the parent guide has every answer on a line of its own, box by box", g.length);
    ok(g.every((r) => !/<(?!\/?b>)/.test(r[1])) && wk.boxes.every((b) => !/<(?!\/?(div|span|b)\b)/.test(b.cells.join(""))), "no stray < on the page or the guide"); }
  ok(P.WPD_EMOJI[PAGE] === "📚" && P.HS_CLASS_PAGES.length === 1 && P.HS_CLASS_PAGES[0].name === PAGE && (nblk.match(/HS_CLASS_PAGES/g) || []).length === 4, "the class tells the notebook its page with the same line every class block has");
  ok(P.lpnBox(7, "a", 4).concept === "english_literature.s7.a" && J(P.lpnBox(7, "b", 5)) === J(P.lpnBox(7, "b", 5)) && J(P.lpnBox(7, "b", 5).ans) !== J(P.lpnBox(7, "b", 6).ans) && J(P.lpnBox(7, "a", 4).ans) !== J(P.lpnBox(7, "a", 6).ans) && !/masteryItems\.push|\.status\s*=[^=]/.test(nblk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n")), "the door for a missed ask: the same concept with a new seed is another box; no second system is built here");

  console.log("\n8. the page's content");
  { const T = P.LPN_TEXTS, L = P.LPN_LINES, O = P.LPN_OWN, st = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    ok(J(Object.keys(T).map(Number)) === J(st) && J(Object.keys(L).map(Number)) === J(st) && J(Object.keys(O).map(Number)) === J(st), "every stage has its texts, its lines to name and its own-book asks");
    const texts = [].concat(...st.map((k) => T[k]));
    ok(st.every((k) => T[k].length >= 2) && texts.every((t) => t.t && t.how && /[.?]$/.test(t.how) && t.q.length === 3 && t.q.every((q) => /\?$|\.$/.test(q[0]) && q[1].length > 3) && (t.k === "prose" ? t.x.length > 150 : t.ls.length >= 3)), "at least two texts a stage, each with its how-to line and three asks with answers");
    const len = (t) => (t.k === "prose" ? t.x : t.ls.join(" ")).split(/\s+/).length;
    ok(texts.every((t) => len(t) >= 35 && len(t) <= 125), "a text is short: 35 to 125 words", texts.filter((t) => len(t) < 35 || len(t) > 125).map((t) => [t.t, len(t)]));
    const old = texts.filter((t) => t.by), own = texts.filter((t) => !t.by);
    ok(old.length === 15 && own.length === 10 && old.every((t) => { const y = +(/(\d{4})$/.exec(t.by) || [])[1]; return y >= 1590 && y <= 1923; }), "15 pieces of works free to use, each with its author and a year no later than 1923; 10 written for this page", old.map((t) => t.by));
    ok(J(Array.from(new Set(old.map((t) => t.by.replace(/, (about |printed )?\d{4}$/, "")))).sort()) === J(["Abraham Lincoln", "Alfred, Lord Tennyson", "Charles Dickens", "Edgar Allan Poe", "Emily Dickinson", "Frederick Douglass", "Jane Austen", "Percy Bysshe Shelley", "Robert Frost", "William Shakespeare"]), "the authors");
    const all = J(T);
    ok(["Four score and seven years ago our fathers brought forth on this continent, a new nation, conceived in Liberty, and dedicated to the proposition that all men are created equal.", "With malice toward none, with charity for all, with firmness in the right as God gives us to see the right", "It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.", "It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness", "Hope is the thing with feathers", "My name is Ozymandias, king of kings:", "Nothing gold can stay.", "And like a thunderbolt he falls.", "Friends, Romans, countrymen, lend me your ears;", "To be, or not to be, that is the question:", "So long lives this, and this gives life to thee.", "solitary as an oyster", "I heard many things in hell.", "What, to the American slave, is your 4th of July?"].every((q) => all.indexOf(q) > 0), "the famous lines are as their authors wrote them (held here word for word)");
    ok(st.every((k) => L[k].pool.length >= 10 && L[k].how.length >= 1 && L[k].ask && L[k].bank && new Set(L[k].pool.map((p) => p[0])).size === L[k].pool.length), "at least ten lines to name at every stage, none twice");
    const norm = (s) => s.toLowerCase().replace(/^the /, "").replace(/ \(.*$/, "").replace(/[’']s\b/g, "");
    const off = []; st.forEach((k) => { const bank = L[k].bank.toLowerCase().replace(/[’']s\b/g, ""); L[k].pool.forEach((p) => { if (bank.indexOf(norm(p[1])) < 0 && !(k === 2 && /^[ST]$/.test(p[1]))) off.push([k, p[1]]); }); });
    ok(off.length === 0, "every line's answer is one of the words the box offers to choose from", off);
    ok(st.every((k) => O[k].pool.length >= 4 && O[k].how && O[k].pool.every((p) => /[.?]$/.test(p[0]) && p[1].length > 10)), "at least four asks about the teen's own book or writing at every stage, each with what to look for");
    ok(!/[<&]/.test(J(T).replace(/\\u003c/g, "<") + J(L) + J(O)), "no < and no & anywhere in the content");
    // a term used on the page is one the drill has reached: the words a stage's lines ask for are taught at that stage or before
    const term = {}; cards.forEach((c) => { const m = /^What (?:is|are) (?:an? |the )?(.+?)(?: in (?:a|an|the) [a-z ]+| of (?:a|an) [a-z ]+)?\?$/.exec(c.name); if (m && !(m[1].toLowerCase() in term)) term[m[1].toLowerCase()] = c.stage; }); PLAIN.forEach((n) => { term[n] = cards.find((c) => c.name === n).stage; });
    const ahead = []; st.forEach((k) => L[k].pool.forEach((p) => { const t = norm(p[1]); if (term[t] && term[t] > k) ahead.push([k, p[1], term[t]]); }));
    ok(ahead.length === 0 && Object.keys(term).length > 150, "no line asks for a word the drill teaches at a later stage", ahead);
    // every box at every stage, kind and seed
    let n = 0; const bad = [];
    st.forEach((k) => P.LPN_KINDS.forEach((v) => { for (let seed = 0; seed < 24; seed++) { const bx = P.lpnBox(k, v, seed); n++;
      const want = v === "a" ? 3 : v === "b" ? 5 : 2;
      if (bx.ans.length !== want || !bx.how || bx.stage !== k || bx.concept !== "english_literature.s" + k + "." + v || !/^📚 .+ — .+\.$/.test(bx.label) || /undefined|NaN/.test(bx.cells.join("") + bx.ans.join("")) || (v === "b" && new Set(bx.ans.map((a) => a.replace(/^\d\. /, ""))).size < 2) || (v === "c" && !bx.ans.every((a) => /^\d\. Their own answer\. Look for: /.test(a)))) bad.push([k, v, seed]); } }));
    ok(n === 12 * 3 * 24 && bad.length === 0, n + " boxes: each has its title, its how-to line and the right number of answers (3 for a text, 5 for the lines, 2 for own-book asks)", bad.slice(0, 6));
    ok(text(P.lpnBox(5, "b", 3).cells.join("")).indexOf("Choose from: ") === 0 && (P.lpnBox(3, "a", 0).cells.join("").match(/class="lpn-line"/g) || []).length >= 6 && /class="lpn-notes"/.test(P.lpnBox(3, "a", 0).cells.join("")), "lines to write on in every box, words to choose from for the naming, and room for notes under a short text (no gaps)"); }

  console.log("\n9. the fixture, and a child without the class");
  ok(OLDHTML.length < HTML.length && !/LITPERS|lpc[A-Z]|LPC_/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML && FX.hsClass === true && FX.controlChain === "2027-01-03e", "lit_persuasion_out takes the class out of index.html");
  ok(OLDNB.length < NBSRC.length && !/lpn[A-Z]|LPN_|LPC_|LITPERS/.test(OLDNB) && FX.nb(OLDNB) === OLDNB, "…and out of notebooks.js");
  ok(require("./test_fixtures/control_chain.js").stripAll(HTML).indexOf("LITPERS") < 0, "the control chain takes it out too");
  { const mk = (src) => { const win = { HA_FAMILY: { familyName: "Rivera Family" } }; new Function("window", "document", src)(win, undefined); return win.HoweNotebooks; };
    const N1 = mk(NBSRC), N0 = mk(OLDNB), dates = { monday: "January 11, 2027", tuesday: "January 12, 2027", wednesday: "January 13, 2027", thursday: "January 14, 2027", friday: "January 15, 2027" };
    const ctx = (type, items, grade) => ({ kidName: "Sam", nbKidName: "Sam", grade: grade, nbGrade: grade, notebookType: type, weekNum: "week20", weekDates: "January 11–15, 2027", weekData: { dates, tasks: [] }, extraPages: {}, prevSummary: {}, pace: [], units: [], masteryItems: items, nbPageTags: true });
    const names = (o) => { const out = []; o.student.replace(/data-nb-name="([^"]*)"/g, (m, n) => { out.push(n); return m; }); return out; };
    const lower = twins.map((r) => ({ subject: r[0][0], prompt: r[0][1], answer: "", status: "active" }));
    const same8 = ["lib78", "lib56", "lib34"].every((t) => { const a = N1.generate("zed", ctx(t, lower, "8th Grade")), b = N0.generate("zed", ctx(t, lower, "8th Grade")); return a.student === b.student && a.parent === b.parent && names(a).indexOf(PAGE) < 0; });
    ok(same8, "a child without the class prints exactly as before, in every library notebook, even holding all 57 earlier cards");
    const kids = ["lincoln", "ellis", "lucy", "julian"].map((k) => { try { const a = N1.generate(k, ctx("", lower, "")), b = N0.generate(k, ctx("", lower, "")); return a.student === b.student && a.parent === b.parent && a.student.length > 5000; } catch (e) { return String(e.message); } });
    ok(kids.every((x) => x === true), "the Howe children's own notebooks print exactly as before", kids);
    const o = N1.generate("zed", ctx("lib78", held(8), "9th Grade")), nm = names(o);
    ok(nm.filter((n) => n === PAGE).length === 1 && nm.indexOf(PAGE) === nm.indexOf("End of week") - 1 && /data-nb-day="week" data-nb-name="Literature and persuasion"/.test(o.student), "a teen with the class gets one Literature and persuasion page, tagged for the week, before End of week", nm);
    ok(!nm.some((n) => /Story words|Word meanings|Algebra 1/.test(n)), "…and no page of the earlier reading units or of another class comes along with it", nm);
    ok(/Literature and persuasion — reading and thinking on paper/.test(o.parent) && (o.parent.match(/<b>Box [123]<\/b> · /g) || []).length >= 7, "the parent guide carries its answers");
    const t = N1.generate("zed", Object.assign(ctx("lib78", held(8), "9th Grade"), { pageTurns: { on: true, perDay: 3 } }));
    ok(t.pageTurns && /day$/.test(t.pageTurns.days[PAGE] || "") && t.pageTurns.waiting.indexOf(PAGE) < 0, "with pages a day on, the class page gets a school day", t.pageTurns && t.pageTurns.days); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
