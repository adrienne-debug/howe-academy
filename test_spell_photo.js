/*
 * Node tests — 📸 SPELLPHOTO: a family adds its own spelling cards by photo, linked to the lessons in its book (Adrienne's ask
 * 2026-12-27: "take a picture on this page and it will upload it for you … link it up to the lessons in the book … this would need to
 * work and be accurate"). Every card here is MADE UP (blick, splorn …): none of the publisher's words are in the test or the code.
 * The reader itself (Claude) is not run: its answers are written by hand, wrong ones included.
 *   run:  node test_spell_photo.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), file = fs.readFileSync(path.join(__dirname, "spellphoto.js"), "utf8"), sw = fs.readFileSync(path.join(__dirname, "sw.js"), "utf8");
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const J = JSON.stringify;
function slice(name) { const i = html.indexOf("function " + name + "("); if (i < 0) throw new Error("missing " + name); let d = 0; for (let k = html.indexOf("{", i); k < html.length; k++) { if (html[k] === "{") d++; else if (html[k] === "}") { d--; if (!d) return html.slice(i, k + 1); } } }
const FNS = ["_ustCards", "_ustFamilies", "_ustFamNum", "_ustStageDef", "_ustSlug", "_ustBookCh", "_ustApply", "_ustWrite", "_wrSetLocal", "haKeyOk", "haKey", "haKeys", "_aasMultiLevel"].map(slice).join("\n") + "\nasync " + slice("ubFilesContent");
const BLOCK = file.slice(file.indexOf("// SPELLPHOTO_START"), file.indexOf("// SPELLPHOTO_END"));
const DOOR = html.slice(html.indexOf("// SPELLPHOTOBTN_START"), html.indexOf("// SPELLPHOTOBTN_END"));

function world(o) {
  o = o || {}; const LS = {}, writes = [], els = {};
  const el = id => ({ id, style: {}, innerHTML: "", scrollTop: 0, setAttribute() {}, remove() { delete els[id]; } });
  const w = { console, JSON, Object, Array, String, Number, Math, Set, Map, RegExp, Date, parseInt, parseFloat, isNaN, Promise, Error, setTimeout,
    UNIT_BOOK_MAPS: {}, ROSTER: ["ada", "ben"], cap: s => s[0].toUpperCase() + s.slice(1), masteryData: o.mastery || {}, unitStudies: o.units || {},
    currData: { subjects: { ada: { aas: { display: "All About Spelling Level 3", lessonSeq: ["Lesson 1"] } } } }, mastGateChapter: () => 7, mastFullBank: () => ({}),
    momHere: () => o.mom !== false, _dryRun: () => !!o.dry, HA_LS: { getItem: k => LS[k] == null ? null : LS[k], setItem: (k, v) => { LS[k] = String(v); }, removeItem: k => { delete LS[k]; } },
    ubCanAsk: () => o.key !== false, _cbShrinkImage: f => f.bad ? Promise.reject(new Error("Couldn't read " + f.name)) : Promise.resolve(f.name), ubPdfB64: () => Promise.reject(new Error("x")),
    URL: { createObjectURL: f => "blob:" + f.name, revokeObjectURL() {} }, asks: [], answers: o.answers || [],
    document: { createElement: () => el("new"), body: { appendChild(e) { els[e.id] = e; } }, getElementById: id => els[id] || null, querySelectorAll: () => [] } };
  w.kitCapAsk = (c, t, op) => { w.asks.push({ c, op }); const a = w.answers.shift(); return a instanceof Error ? Promise.reject(a) : Promise.resolve(typeof a === "string" ? { text: a, stop: "end_turn" } : a && a.stop ? a : { text: "Sure! " + J(a), stop: "end_turn" }); };
  const put = (p, v) => { writes.push([p, v]); };
  w.db = o.nodb ? null : { ref: p => ({ update: m => { if (w.failSave) return Promise.reject(new Error("offline")); Object.keys(m).forEach(k => put((p ? p + "/" : "") + k, m[k])); return Promise.resolve(); }, set: v => { put(p, v); return Promise.resolve(); },
    transaction: fn => { if (w.failSave) return Promise.reject(new Error("offline")); const v = fn(o.serverHas ? {} : null); if (v === undefined) return Promise.resolve({ committed: false }); put(p, v); return Promise.resolve({ committed: true }); } }) };
  vm.createContext(w); vm.runInContext(FNS + "\n" + BLOCK + "\nthis.S=()=>_spS; this.SPC_PROMPT=spcPrompt; this.BOOK=SPC_BOOK;", w); w.writes = writes; w.LS = LS; w.els = els; w.htmlNow = () => (els["spc-sheet"] || {}).innerHTML || ""; return w; }
const row = (p, n, t, l, x) => Object.assign({ p, k: "word", n, t, s: "", v: 3, l, b: false, ok: true, why: "" }, x);
const files = (n, a) => Array.from({ length: n }, (_, i) => ({ name: (a || "f") + i + ".jpg", type: "image/jpeg", lastModified: i }));
const FAKE = ["blick", "splorn", "frabble", "zunt", "quimp", "tharn", "glosk", "wembly", "drisk", "plonter"];
const photo = (rows, seen) => ({ photos: [{ p: 1, seen: seen || rows.length }], rows });

(async () => {
  console.log("── the door, the file, what is not in it ──");
  ok("the door is Mom's: a kid's device draws nothing and opens nothing", /if\(!u\|\|u\.id!=="all_about_spelling"\|\|!momHere\(\)\) return ""/.test(DOOR) && /function spellPhotoOpen\(level,kid\)\{ if\(!momHere\(\)\) return;/.test(DOOR));
  ok("two doors: the unit's page and the ready-made unit's card", html.includes("h+=spellPhotoRow(u)") && html.includes('spellPhotoBtn("Use my own cards")'));
  ok("lazy: listed, has a sentinel, an offline copy, and a flag on its last line", html.includes('spellphoto:"spellphoto.js"') && html.includes('typeof spcOpen==="function"') && /\|spellphoto\|/.test(sw) && file.trim().endsWith("window._haLazy_spellphoto=true;"));
  { const D = vm.runInNewContext(html.slice(html.indexOf("const AAS_DATA={"), html.indexOf("function _aasDecks")) + ";AAS_DATA"); const low = file.toLowerCase();
    ok("none of the program's sentences, rules or sound lists are in the file", !D.w.some(r => r[3] && low.includes(r[3].toLowerCase())) && !D.r.some(r => low.includes(r[3].toLowerCase()) || low.includes(r[2].toLowerCase())) && !D.p.some(r => r[3].length > 9 && low.includes(r[3].toLowerCase()))); }
  { const w = world(), p = w.SPC_PROMPT(4); ok("the request says copy only, names the level, and nothing about a child", /Level 4/.test(p) && /never correct the spelling/.test(p) && /Never work a lesson out/.test(p) && !/ada|ben|child/i.test(p)); }

  console.log("\n── reading ──");
  { const w = world({ answers: [photo(FAKE.slice(0, 8).map((t, i) => row(1, i + 1, t, i < 5 ? 2 : 3)))] }); w.spcOpen(3); ok("opened at a level: straight to the one question", /lesson or step number with each word/.test(w.htmlNow()) && /page 319/.test(w.htmlNow()));
    w.spcGo("guide", "cards"); await w.spcPick("cards", { files: files(1), value: "x" });
    ok("one request, through the app's own path, 16,000 long, with the picture and the words", w.asks.length === 1 && w.asks[0].op.maxTokens === 16000 && w.asks[0].op.raw && w.asks[0].c.filter(x => x.type === "image").length === 1);
    ok("eight cards, nothing to look at", w.spcGood(w.S()).length === 8 && w.spcLook(w.S()).length === 0 && /All 8 cards read/.test(w.htmlNow())); ok("nothing is written by reading", w.writes.length === 0); }
  { const w = world({ answers: [photo([row(1, 1, FAKE[0], 2)]), photo([row(1, 2, FAKE[1], 2)]), photo([row(1, 3, FAKE[2], 2)])] }); w.spcOpen(3); await w.spcPick("cards", { files: files(13) }); ok("cards go 6 pictures at a time", w.asks.map(a => a.c.filter(x => x.type === "image").length).join() === "6,6,1"); }
  { const w = world({ answers: [photo([row(1, null, FAKE[0], 2)]), photo([row(1, null, FAKE[1], 2)])] }); w.spcOpen(3); await w.spcPick("pages", { files: files(3) }); ok("book pages go 2 at a time", w.asks.map(a => a.c.filter(x => x.type === "image").length).join() === "2,1"); }
  { const w = world({ answers: [photo([row(1, 1, FAKE[0], 2)])] }); w.spcOpen(3); await w.spcPick("backs", { files: files(3).reverse() }); ok("pictures go in the order they were taken (a front, then its back)", w.asks[0].c.filter(x => x.type === "image").map(x => x.source.data).join() === "f0.jpg,f1.jpg,f2.jpg"); }
  { const w = world({ key: false }); w.spcOpen(3); ok("no Claude: said before she takes a picture", /Turn Claude on first/.test(w.htmlNow())); await w.spcPick("cards", { files: files(1) }); ok("…and nothing is sent", w.asks.length === 0); }
  { const w = world({ answers: [new Error("Failed to fetch"), photo([row(1, 1, FAKE[0], 2)]), photo([row(1, 2, FAKE[1], 2)])] }); w.spcOpen(3); await w.spcPick("cards", { files: files(7) });
    ok("a set that fails keeps its pictures and the other set's cards", /6 pictures didn\u2019t get read/.test(w.htmlNow()) && w.S().rows.length === 1); await w.spcRetry(); ok("Try again reads only those", w.asks.length === 3 && w.S().rows.length === 2 && !/didn\u2019t get read/.test(w.htmlNow())); }
  { const w = world({ answers: [{ text: "", stop: "max_tokens" }] }); w.spcOpen(3); await w.spcPick("cards", { files: files(1) }); ok("a cut-off answer is never half used", w.S().rows.length === 0 && /one at a time/.test(w.htmlNow())); }
  { const w = world({ answers: ["I can't see any cards."] }); w.spcOpen(3); await w.spcPick("cards", { files: files(1) }); ok("an answer that isn't a list is not used", w.S().rows.length === 0 && /didn\u2019t get read/.test(w.htmlNow())); }
  { const w = world({ answers: [{ photos: [{ p: 1, seen: 32 }, { p: 2, seen: 30 }], rows: [] }] }); w.spcOpen(3); await w.spcPick("pages", { files: files(2) }); ok("a chart page with only other levels on it is not an error", !/didn\u2019t get read/.test(w.htmlNow())); }

  console.log("\n── the app's own checks ──");
  const chk = (rows, lv) => { const w = world(); w.spcOpen(lv || 3); const S = w.S(); S.rows = w.spcParse(J({ rows }), [{ id: "a" }, { id: "b" }]).rows; w.spcCheck(S); return { w, S, look: w.spcLook(S), good: w.spcGood(S) }; };
  { const r = chk([row(1, 1, "blick", null, { ok: false, why: "lesson number covered by a thumb" })]); ok("no lesson: asked, never guessed, one question only", r.look.length === 1 && r.look[0].l === null && r.look[0].q.length === 1 && /Which lesson/.test(r.look[0].q[0]), r.look);
    r.w.spcSet(r.look[0].id, "l", "9"); ok("…and picking the lesson settles it", r.w.spcGood(r.S)[0].l === 9 && !r.w.spcLook(r.S).length); }
  { const r = chk([row(1, 1, "spl", 4, { ok: false, why: "right side cut off" })]); ok("a card the reader wasn't sure of waits for her", r.look.length === 1 && /right side cut off/.test(r.look[0].q.join())); r.w.spcSet(r.look[0].id, "l", "5"); ok("…picking a lesson alone doesn't pass a half-read word", r.w.spcLook(r.S).length === 1); r.w.spcSet(r.look[0].id, "t", "splorn"); r.w.spcFine(r.look[0].id); ok("…Looks right does", r.w.spcGood(r.S)[0].t === "splorn"); }
  { const r = chk([row(1, 1, "blick", 31)]); ok("a lesson the level doesn't have", /30 lessons/.test(r.look[0].q.join())); }
  { const r = chk(FAKE.map((t, i) => row(1, i + 1, t, i === 4 ? 21 : 2 + Math.floor(i / 3)))); ok("a lesson out of step with the numbered cards beside it", r.look.length === 1 && r.look[0].t === FAKE[4], r.look.map(x => [x.t, x.q])); }
  { const r = chk([row(1, 1, "blick", 2), row(2, 1, "blick", 2, { s: "A blick sat.", b: true })]); ok("the same card twice goes in once, the fuller one", r.good.length === 1 && r.good[0].s === "A blick sat." && r.good[0].b && r.S.dup === 1); }
  { const r = chk([row(1, null, "blick", 2), row(2, null, "blick", 7)]); ok("the same word with two lessons: she decides", r.look.length === 2 && /2 and 7/.test(r.look[0].q.join())); }
  { const r = chk([row(1, 1, "blick", 2), row(1, 2, "splorn", 4, { v: 2 })]); ok("a card from another level is left out, and says why", r.good.length === 1 && r.S.rows.find(x => x.out).out === "from Level 2"); r.w.spcCut(r.S.rows.find(x => x.out).id, 0); ok("…Put back brings it in", r.w.spcGood(r.S).length === 2); }
  { const r = chk([row(1, 1, "/zz/", 3, { k: "sound", s: "zz" }), row(1, 2, "/oo/", 3, { k: "sound", s: "oo, oo-e (more later: ew)" })]); ok("a red card with one spelling isn't needed; one that lists several is", r.good.length === 1 && r.good[0].t === "/oo/"); }
  { const r = chk([row(1, 1, "bl1ck", 2)]); ok("a digit in a word is shown to her", r.look.length === 1); }
  { const r = chk([1, 2, 3, 4, 5, 6, 7, 8, 10, 11].map((n, i) => row(1, n, FAKE[i], 2))); ok("a card number that never showed up is named", J(r.w.spcGaps(r.S)) === "[9]"); }
  { const w = world({ answers: [photo([row(1, 1, "blick", 2)], 3)] }); w.spcOpen(3); await w.spcPick("cards", { files: files(1) }); ok("fewer cards read than are in the picture: said, with the picture", /couldn\u2019t read at all/.test(w.htmlNow())); }
  { const r = chk(Array.from({ length: 30 }, (_, i) => row(1, null, "zz" + String.fromCharCode(97 + i % 26) + (i > 25 ? "b" : ""), null))); r.S.step = "check"; r.w.spcRender(); ok("a word list with no lesson numbers: one plain screen, not 30 questions", /no lesson numbers/.test(r.w.htmlNow()) && /Use my cards instead/.test(r.w.htmlNow()) && !/They look right/.test(r.w.htmlNow())); }
  { const r = chk([row(1, 1, "blick", null), row(1, 2, "splorn", null), row(2, 3, "zunt", null)]); r.S.step = "check"; r.S.pics = [{ id: "a", way: "cards", st: "ok", seen: 2, got: 2, url: "" }]; r.w.spcLessonAll("a", "6"); ok("one tap gives a whole picture its lesson, and only that picture", r.w.spcGood(r.S).map(x => x.l).join() === "6,6" && r.w.spcLook(r.S).length === 1); }
  { const r = chk([row(1, 1, "<img src=x onerror=1>", 2)]); r.S.step = "check"; r.w.spcRender(); ok("what's on a card is never markup", !/<img src=x/.test(r.w.htmlNow())); }

  console.log("\n── Add ──");
  const FULL = [row(1, 1, "blick", 7), row(1, 2, "Mr. Zunt", 8, { s: "Mr. Zunt ran.", b: true }), row(1, 1, "oo", 7, { k: "phonogram", s: "/oo/ as in zoop" }), row(1, 1, "The Blick Rule", 8, { k: "rule", s: "Blick comes first." }), row(1, 1, "/oo/", 8, { k: "sound", s: "oo, oo-e" })];
  const start = async (o, rows, lv) => { const w = world(Object.assign({ answers: [photo(rows || FULL)] }, o)); w.spcOpen(lv || 3); await w.spcPick("cards", { files: files(1) }); return w; };
  { const w = await start(); await w.spcSave(); const u = w.unitStudies.all_about_spelling, D = k => u.decks.find(d => d.key === k).cards;
    ok("a family without the unit: one create-only write, only her cards", w.writes.length === 1 && w.writes[0][0] === "unitStudies/all_about_spelling" && u.ownCards && !u.starter && u.decks.reduce((s, d) => s + d.cards.length, 0) === 5);
    ok("each card carries its level, lesson and extras", J(D("AAS Words")[1]) === J({ name: "Mr\u2024 Zunt", family: "Lesson 8", stage: 3, lesson: 8, sentence: "Mr. Zunt ran.", rb: true, order: 2 }), D("AAS Words")[1]);
    ok("names are safe for the database", u.decks.every(d => d.cards.every(c => !/[.#$\[\]\/]/.test(c.name))) && D("Sound Spellings")[0].name === "Ways to spell oo \u00B7 Level 3");
    ok("the shape is the ready-made unit's, so lessons, tests and notebook pages find it", u.cardLessons && u.stages.length === 7 && u.decks.find(d => d.key === "AAS Words").bankOnly && u.decks.find(d => d.key === "Phonograms").defsOnBank);
    ok("nobody's list is touched by Add", !w.writes.some(x => /^mastery/.test(x[0]))); ok("then it offers the child with that book, with the lesson", /Start Ada, now on Lesson 7/.test(w.htmlNow()) && !/Start Ben/.test(w.htmlNow()));
    ok("one tap starts the child", w.spcStartKid("ada") === true && w.writes.some(x => x[0] === "unitStudies/all_about_spelling/kidStage/ada" && x[1].subject === "aas" && x[1].stage === 3) && w.masteryData.ada_settings.cat_gate["AAS Words"].subject === "aas" && w.masteryData.ada_settings.cat_hold["AAS Words"] === true && w.masteryData.ada_custom_items.find(b => b.name === "blick").ch === 7);
    const n = w.writes.length; w.answers.push(photo(FULL.concat([row(1, 3, "splorn", 9)]))); await w.spcPick("cards", { files: files(1) }); await w.spcSave();
    ok("more pictures later: only the new card is written", J(w.writes.slice(n).filter(x => /^unitStudies.*decks/.test(x[0])).map(x => x[0])) === J(["unitStudies/all_about_spelling/decks/0/cards/2"]) && /5 cards were already there/.test(w.htmlNow()), w.writes.slice(n).map(x => x[0]));
    ok("…and a child already on the level gets it at its lesson", w.masteryData.ada_custom_items.find(b => b.name === "splorn").ch === 9 && w.unitStudies.all_about_spelling.kidStage.ada.stage === 3 && !w.writes.slice(n).some(x => x[0] === "mastery/ada_settings/cat_modes" && Object.keys(x[1]).length)); }
  { const w = await start(null, [row(1, 1, "blick", 7)]); await w.spcSave(); w.answers.push(photo([row(1, 1, "blick", 7, { s: "Is it a blick?" })])); await w.spcPick("cards", { files: files(1) }); await w.spcSave(); ok("a sentence photographed later joins the card she made", w.unitStudies.all_about_spelling.decks[0].cards[0].sentence === "Is it a blick?"); }
  { const own = { id: "all_about_spelling", starter: "all_about_spelling", starterVer: 1, cardLessons: true, stages: [{ n: 3, label: "Level 3" }, { n: 5, label: "Level 5" }], enrolled: { ben: true }, kidStage: { ben: { stage: 3, knows: "", subject: "", nbWords: "all" } }, decks: [{ key: "AAS Words", bankOnly: true, cards: [{ name: "blick", stage: 3, lesson: 7, family: "Lesson 7", order: 1 }] }] }, was = J(own);
    const w = await start({ units: { all_about_spelling: own } }, [row(1, 1, "blick", 7, { s: "New sentence." })]); await w.spcSave(); ok("a family with the ready-made cards: the same card again writes nothing at all", w.writes.length === 0 && J(own) === was, w.writes);
    w.spcClose(true); w.spcOpen(5); w.answers.push(photo([row(1, 1, "drisk", 2, { v: 5 })])); await w.spcPick("cards", { files: files(1) }); await w.spcSave();
    ok("…a level the app has no cards for (Level 5) is added beside them", J(w.writes.map(x => x[0])) === J(["unitStudies/all_about_spelling/decks/0/cards/1"]) && w.writes[0][1].stage === 5 && own.decks[0].cards[0].name === "blick", w.writes.map(x => x[0])); }
  { const w = await start({ dry: true }); w.spcSave(); ok("dry run writes nothing and says so", w.writes.length === 0 && /Dry run/.test(w.htmlNow())); }
  { const w = await start(); w.failSave = true; await w.spcSave(); ok("a save that fails keeps every card on the screen", w.writes.length === 0 && w.S().step === "check" && w.spcGood(w.S()).length === 5 && /didn\u2019t save/.test(w.htmlNow())); w.failSave = false; await w.spcSave(); ok("…and Add works the second time", w.writes.length === 1); }
  { const w = await start(null, [row(1, 1, "blick", 7), row(1, 2, "splorn", null)]); await w.spcSave(); ok("the ones still waiting stay on this device", /1 card still needs you/.test(w.htmlNow()) && JSON.parse(w.LS.ha_spc_3).length === 1); w.spcClose(true); w.spcOpen(3); ok("…and are there next time, saying the picture isn't", w.S().step === "check" && /pictures aren\u2019t kept/.test(w.htmlNow())); const id = w.S().rows[0].id; w.spcSet(id, "l", "8"); await w.spcSave(); ok("…then done", !w.LS.ha_spc_3); }
  { const w = world({ mom: false }); ok("a kid's device can't open it", w.spcOpen(3) === false); }

  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.log("  FAIL- crashed " + e.stack); process.exit(1); });
