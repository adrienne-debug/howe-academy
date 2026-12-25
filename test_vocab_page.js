// 📚 NB_VOCABPAGE — the weekly "Word meanings" page: the child's own Vocabulary drill words (📚 First Vocabulary, index.html
// LOOSEDECKS) used a different way than the drill uses them. Andrew 2026-12-23: "are there pages that are different than the
// drills that help incorporate into the unit like we did on pre-K kindergarten?" … "make sure they are age skill appropriate
// … and research where needed"; his rule 2026-12-18 (everything in the notebook comes from a unit that is on and feeds the
// drill; the notebook does not run ahead of the drill). Made-up cards only. Run: node test_vocab_page.js
//   1. notebooks.js: one NB_VOCABPAGE block, dated, writes nothing; no index.html change; the fixture takes it out
//   2. the word table: the unit's 30 words, the drill's own meanings, every word has an example, a non-example and a starter;
//      wording short enough for a new reader
//   3. the page (Lucy's and the 1st–2nd grade library notebook): only words on the child's cards, the ones being learned
//      first, never a parked card, five words at most, every word of the week has a job, the meanings mixed up, no answer
//      marked on the child's page, the answers on the grown-up's page
//   4. a word Mom added; odd words skipped
//   5. a kid with no Vocabulary cards prints exactly as before; the other notebooks never take the page
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = require("./test_fixtures/vocab56_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));   // NB_VOCAB56 (2026-12-25) gives Lincoln's notebook this page too; test_vocab56.js checks that, so this test looks at the tree without it
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const txt = (h) => h.replace(/<[^>]+>/g, " ").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

console.log("1. The block");
const A = "  // NB_VOCABPAGE_START", B = "  // NB_VOCABPAGE_END\n\n", a = NBSRC.indexOf(A), e = NBSRC.indexOf(B);
const mine = NBSRC.slice(a, e);
ok(a > 0 && e > a && once(NBSRC, "// NB_VOCABPAGE_START") && /2026-12-23/.test(mine) && !FB.test(mine), "notebooks.js: one NB_VOCABPAGE block, dated, writes nothing");
// the notebook before: the block and its four hook-up lines (each a whole line that names vcw) taken out
const HOOK = /^    (?:var vcw = |if \(vcw\) )[^\n]*\n/gm, FIX = require("./test_fixtures/vocab_page_out.js");
const OLDNB = FIX.nb(NBSRC);
ok((NBSRC.match(HOOK) || []).length === 4 && !/var vcw|\(vcw\)|vcWeek|VC_WORDS|vcBody|NB_VOCABPAGE/.test(OLDNB), "four hook-up lines (Lucy's page and Companion, the library's page and answers); nothing else names it");
ok(OLDNB.length < NBSRC.length && FIX.nb(OLDNB) === OLDNB && require("./test_fixtures/story_words_out.js").nb(NBSRC).indexOf("NB_VOCABPAGE") < 0, "test_fixtures/vocab_page_out.js takes it out; the older pages' fixtures take it out first (through story_words_out.js)");
ok(HTML.indexOf("VOCABPAGE") < 0 && HTML.indexOf("vcWeek") < 0, "index.html is not changed (the page reads the drill cards the notebook is already given)");
ok(mine.indexOf("\u{1F500}") < 0, "no 🔀");

console.log("\n2. The word table");
const VC = new Function("return " + /var VC_WORDS = (\{[\s\S]*?\n  \});\n/.exec(mine)[1])();
const DEFS = new Function("return " + /const MAST_VOCAB_DEFS=(\{[\s\S]*?\});/.exec(HTML)[1])();
const FV = new Function(/const FV_STAGES=\[[\s\S]*?\];/.exec(HTML)[0] + "return FV_STAGES;")();
const UNIT = FV.reduce((o, st) => o.concat(st.list.split(" ")), []);
const WORDS = Object.keys(VC);
ok(UNIT.length === 30 && J(WORDS) === J(UNIT), "the 30 words of 📚 First Vocabulary, in the unit's order", WORDS);
ok(WORDS.every(w => VC[w][0] === DEFS[w]), "every meaning is the drill card's own back (MAST_VOCAB_DEFS), word for word", WORDS.filter(w => VC[w][0] !== DEFS[w]));
ok(WORDS.every(w => VC[w].length === 7 && VC[w].slice(1, 5).every(x => typeof x === "string" && x.trim() === x && x) && VC[w][2] !== VC[w][3]), "every word has an ask, an example, a different non-example and a sentence starter");
const has = (s, w) => new RegExp("\\b" + w + "\\b", "i").test(s);
ok(WORDS.every(w => has(VC[w][1] + " " + VC[w][2], w)), "the ask (or its example) uses the word", WORDS.filter(w => !has(VC[w][1] + " " + VC[w][2], w)));
ok(WORDS.every(w => has(VC[w][4], w) && !/[.?!]$/.test(VC[w][4])), "the starter has the word in it and is left open for the child to end", WORDS.filter(w => !has(VC[w][4], w)));
ok(WORDS.every(w => VC[w][5] === "" || (/^Draw /.test(VC[w][5]) && /\.$/.test(VC[w][5]) && has(VC[w][5], w))) && WORDS.filter(w => VC[w][5]).length >= 28, "what to draw says the word (a word that is hard to draw has none)", WORDS.filter(w => VC[w][5] && !has(VC[w][5], w)));
ok(WORDS.every(w => !has(VC[w][1] + VC[w][2] + VC[w][3] + VC[w][4] + VC[w][5], VC[w][0])), "nothing on the page side gives a meaning away");
{ // short and plain for a new reader: sentences of 12 words or fewer; apart from the vocabulary words no word over 9 letters
  const all = WORDS.reduce((o, w) => o.concat(VC[w].slice(1, 6).filter(Boolean)), []);
  const long = all.filter(s => s.split(/[.?!]\s*/).some(p => p.trim().split(/\s+/).length > 12));
  const big = all.join(" ").replace(/[^A-Za-z ]/g, " ").split(/\s+/).filter(x => x.length > 9 && WORDS.indexOf(x.toLowerCase()) < 0);
  ok(!long.length && !big.length, "short sentences and short words (no sentence over 12 words, no word over 9 letters but the vocabulary words)", [long, big]);
  ok(!/don't|can't|won't|isn't/.test(all.join(" ")), "no contractions in the child's lines");
}

console.log("\n3. The page");
const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
const NB = load(NBSRC), OLD = load(OLDNB);
const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const C = (w, s) => ({ subject: "Vocabulary", prompt: w, status: s || "active" });
const ctx = (kid, items, extra, wk) => Object.assign({ nbKid: kid, nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, JSON.parse(J(extra || {})));
const cut = (h, label) => { const i = h.indexOf('<div class="page-label">' + label); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
const page = (g) => cut(g.student, "Word Meanings — Week");
const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Sight Words", prompt: "the", status: "introduction" }];
const cards = (nOn, learn, parked) => other.concat(UNIT.slice(0, nOn).map(w => C(w)), (learn || []).map(w => C(w, "introduction")), (parked || []).map(w => C(w, "parked")));
// read the page back
const chips = (pg) => (pg.match(/<span class="vc-chip"[^>]*>([^<]*)<\/span>/g) || []).map(txt);
const part = (pg, cls) => { const i = pg.indexOf('<div class="' + cls + '"'); if (i < 0) return ""; const m = /\n  <div class="vc-(?:match|which|stems|draw|act)"/.exec(pg.slice(i + 10)); return m ? pg.slice(i, i + 10 + m.index) : pg.slice(i); };
const matchOf = (pg) => { const h = part(pg, "vc-match"); return { words: (h.match(/<span class="vc-mw"[^>]*>([^<]*)<\/span>/g) || []).map(txt), defs: (h.match(/<span class="vc-def"[^>]*>([^<]*)<\/span>/g) || []).map(txt) }; };
const picksOf = (pg) => part(pg, "vc-which").split('<div class="vc-q"').slice(1).map(h => (h.match(/<span class="vc-pick"[^>]*>([^<]*)<\/span>/g) || []).map(txt));
const KIDS = [["Lucy's", "lucy", {}, "Teaching Companion — Word Meanings"], ["the library's (2nd grade)", "zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }, "Parent guide — Word Meanings"]];
KIDS.forEach(([label, kid, ex, keyLabel]) => {
  const learn = ["above", "below", "between"], g = NB.generate(kid, ctx(kid, cards(12, learn, ["beside", "through"]), ex)), pg = page(g), t = txt(pg);
  const ch = chips(pg), m = matchOf(pg), pk = picksOf(pg);
  ok(pg && once(g.student, '<div class="page-label">Word Meanings — Week'), label + " notebook prints one Word Meanings page");
  ok(ch.length === 5 && J(ch.slice(0, 3)) === J(learn) && ch.slice(3).every(w => UNIT.slice(0, 12).indexOf(w) >= 0), label + ": five words, the three being learned first, then learned ones", ch);
  ok(!/\bbeside\b|\bthrough\b/.test(t) && UNIT.slice(15).every(w => !has(t, w) || /toward others/.test(t) && w === "toward"), label + ": a parked card and words not on a card are not used (the page does not run ahead of the drill)");
  ok(m.words.length === 4 && J(m.words) === J(ch.slice(0, 4)) && J(m.defs.slice().sort()) === J(m.words.map(w => VC[w][0]).sort()) && m.words.some((w, i) => m.defs[i] !== VC[w][0]) && !m.words.every((w, i) => m.defs[i] === VC[w][0]), label + ": match has four words and their four meanings, mixed up", m);
  ok(pk.length === 3 && pk.every(p => p.length === 2) && pk.every(p => WORDS.some(w => ch.indexOf(w) >= 0 && J(p.slice().sort()) === J([VC[w][2], VC[w][3]].sort()))), label + ": three Which one? asks, each with the example and the non-example", pk);
  const stemH = part(pg, "vc-stems"), drawH = part(pg, "vc-draw");
  ok(learn.slice(0, 2).every(w => txt(stemH).indexOf(VC[w][4]) >= 0) && (stemH.match(/class="vc-line"/g) || []).length === 4 && /Finish the sentence your own way/.test(stemH), label + ": the two newest words get a sentence to finish, two lines each");
  ok(ch.some(w => VC[w][5] && txt(drawH).indexOf(VC[w][5]) >= 0) && /Then tell someone about it\. Use the word\./.test(txt(drawH)), label + ": a box to draw one of the week's words, then tell about it");
  ok(ch.every(w => [m.words.join(" "), txt(part(pg, "vc-which")), txt(stemH), txt(drawH), txt(part(pg, "vc-act"))].filter(x => has(x, w)).length >= 1), label + ": every word of the week has a job");
  ok(!/right|answer|correct|✓|✔/i.test(t) && !/data-|title=/.test(pg.slice(pg.indexOf('class="vc-b"'))), label + ": the child's page marks no answer");
  const key = txt(cut(g.parent, keyLabel));
  ok(key && m.words.every(w => key.indexOf(w + " → " + VC[w][0]) >= 0) && ch.filter(w => has(txt(part(pg, "vc-which")), w)).every(w => key.indexOf(VC[w][2] + ".") >= 0) && /No one right answer/.test(key), label + ": the grown-up's page has the matches and the right choices", key.slice(0, 300));
  ok(!/Word Meanings/.test(cut(g.student, "Teaching Companion")) && g.student.indexOf("No one right answer") < 0, label + ": the answers are not in the child's notebook");
  // week by week: learned words take turns; the same week prints the same page; choices are not always in the same order
  const wk = (n) => page(NB.generate(kid, ctx(kid, cards(30), ex, "week" + n)));
  const seenW = {}, firstRight = {}; let straight = 0, bad = 0;
  for (let n = 1; n <= 40; n++) { const p = wk(n), c = chips(p), mm = matchOf(p); c.forEach(w => seenW[w] = 1); if (c.length !== 5 || mm.words.length !== 4) bad++;
    if (mm.words.every((w, i) => mm.defs[i] === VC[w][0])) straight++;
    picksOf(p).forEach(q => { const w = WORDS.find(w => q.indexOf(VC[w][2]) >= 0); firstRight[q[0] === VC[w][2]] = 1; }); }
  ok(!bad && Object.keys(seenW).length === 30, label + ": over a school year every learned word comes around", Object.keys(seenW).length);
  ok(!straight && firstRight[true] && firstRight[false], label + ": the meanings are never straight across, and the right choice is sometimes first, sometimes second");
  ok(wk(7) === wk(7) && wk(7) !== wk(8), label + ": the same week prints the same page; the next week a different one");
  { const p1 = page(NB.generate(kid, ctx(kid, cards(0, ["brave"]), ex))); ok(p1 && !part(p1, "vc-match") && picksOf(p1).length === 1 && /I was brave when I/.test(txt(p1)), label + ": a child with one word so far gets a page with no match box"); }
});

console.log("\n4. A word Mom added, and odd words");
{ const g = NB.generate("lucy", ctx("lucy", other.concat([C("gigantic", "introduction"), C("brave"), C("calm")]))), pg = page(g), m = matchOf(pg);
  ok(J(chips(pg)) === J(["gigantic", "brave", "calm"]) && J(m.words) === J(["brave", "calm"]) && /Write a sentence with the word\./.test(txt(pg)), "a word that is not in the table still gets a sentence to write; it is left out of the match (the page has no meaning for it)", [chips(pg), m]);
  const g2 = NB.generate("lucy", ctx("lucy", [C("gigantic", "introduction")])), p2 = page(g2);
  ok(p2 && !part(p2, "vc-match") && !part(p2, "vc-which") && /Draw a picture that shows the word\./.test(txt(p2)), "only words that are not in the table: a sentence and a drawing");
  const odd = NB.generate("lucy", ctx("lucy", [C('<b>x</b>'), C("What is 2+2?"), C("")]));
  ok(!page(odd), "a card that is not a plain word is skipped (no page from those alone)"); }

console.log("\n5. Nothing else changes");
{ const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }], ["zed", {}]];
  const same = (k, ex, items, a2, b2) => { let p, q; try { p = a2.generate(k, ctx(k, items, ex)); } catch (err) { p = "T" + err.message; } try { q = b2.generate(k, ctx(k, items, ex)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); };
  ok(kids.every(([k, ex]) => same(k, ex, other, NB, OLD)), "with no Vocabulary cards every notebook prints exactly as it did before the block");
  ok(kids.filter(([k, ex]) => !(k === "lucy" || ex.notebookType === "lib12")).every(([k, ex]) => same(k, ex, cards(12, ["above"]), NB, OLD)), "with Vocabulary cards the Pre-K / K notebook, Ellis's, Lincoln's, the 7th–8th library and the starter notebook print as before (the page is for 1st–2nd grade)");
  const g = NB.generate("lucy", ctx("lucy", cards(12, ["above"]))), o = OLD.generate("lucy", ctx("lucy", cards(12, ["above"])));
  const strip = (h) => { const p = cut(h, "Word Meanings — Week"), q = cut(h, "Teaching Companion — Word Meanings"); return h.replace(p, "").replace(q, ""); };
  ok(strip(g.student).replace(/\s+/g, " ") === o.student.replace(/\s+/g, " ") && strip(g.parent).replace(/\s+/g, " ") === o.parent.replace(/\s+/g, " "), "Lucy with Vocabulary cards: the one page (and its Companion page) is added and every other page is the same"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
