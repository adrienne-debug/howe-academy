// 🏛 📐 ✂️ OLDERUNITS — paper for the units that had none past 2nd grade: Word Building (Word Roots), Lines and Angles (Shapes
// Path stages 4–6) and Word Study (Syllable Types + Sight Words, 3rd–4th grade and up) in the 📚 library notebooks. Andrew
// 2026-12-24, the 3rd–4th grade build list, piece 10 ("send out tons of sessions and get all the things built and done"); his
// rule 2026-12-18: the notebook comes from the units that are on and never runs ahead of the drill. Made-up kids only.
// Run: node test_older_units.js
//   1. notebooks.js: one OLDERUNITS block, dated, nothing written, one line in generateLibrary
//   2. byte for byte: no such cards → every notebook is the tree with the block taken out; with the cards, every notebook
//      that is not a 📚 library one is still the same
//   3. the pages print when the cards are there, in the right notebooks, each with a line in the parent guide
//   4. Word Building: parts and meanings from the app's list, never straight across, clean sums, a card the list does not know
//   5. Lines and Angles: only the kinds and the names the child has; stage 6 reads and draws on a protractor
//   6. Word Study: words never split for the child; the split and the ABC order are in the parent guide
//   7. steady: the same week prints the same page; parked cards never print; odd card names cannot break the page
const fs = require("fs"), path = require("path"), vm = require("vm");
const SRC = require("./test_fixtures/geo_vol_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));   // GEOVOL (2026-12-25): its stages are taken out first, so this test reads the tree as it was
const HTML = require("./test_fixtures/geo_vol_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // GEOVOL (2026-12-25): its stages are taken out first, so this test reads the tree as it was
const FX = require("./test_fixtures/shapes_ang_out.js");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const once = (s, a) => s.split(a).length === 2;
const NAMES = /\b(adrienne|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
function cut(a, b) { const i = HTML.indexOf(a), j = HTML.indexOf(b, i); if (i < 0 || j < 0) throw new Error("index.html: " + a); return HTML.slice(i, j); }
const LISTS = cut("const SP_STAGES=[", "function _spDecks(){") + cut("const WR_DECK=", "const WR_STAGES=") + cut("const SY_STAGES=[", "function _syDecks(){") + cut("const SW_STAGES=[", "function _swDecks(){");
// a made-up child "sam" whose notebook type is whatever the test asks for (the app's haNbTypeOf)
function load(src, lists) { const T = { type: "" }, c = { window: { haNbTypeOf: (k) => (k === "sam" ? T.type : "") }, console }; vm.createContext(c); if (lists) vm.runInContext(lists, c); vm.runInContext(src, c); const NB = c.window.HoweNotebooks; NB.__T = T; return NB; }
const NEW = load(SRC, LISTS), OLD = load(FX.nb(SRC), LISTS), BARE = load(SRC, "");
const card = (subject, prompt, status) => ({ id: subject + "_" + prompt, subject, prompt: String(prompt), status: status || "active", tier: "monthly", drop_count: 0, recentMiss: 0 });
const K = (deck) => (p) => card(deck, p), L = (deck) => (p) => card(deck, p, "introduction");
const WR = "Greek & Latin Roots";
const ctxOf = (items, wk, grade) => ({ nbKid: "sam", kidName: "Sam", grade: grade || "4th Grade", weekNum: wk || 7, weekDates: "Jan 4 – 8",
  weekData: { dates: { monday: "January 4", tuesday: "January 5", wednesday: "January 6", thursday: "January 7", friday: "January 8" }, tasks: [] }, masteryItems: items });
const LIBS = ["lib12", "lib34", "lib56", "lib78"];
const make = (NB, type, items, wk) => { NB.__T.type = type; try { return NB.generate("sam", ctxOf(items, wk)); } finally { NB.__T.type = ""; } };
const pagesOf = (out) => out.student.split('<div class="page-label">').slice(1);
const page = (out, title) => pagesOf(out).filter((p) => p.indexOf(title + " — ") === 0)[0] || "";
const text = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
const guideLine = (out, key) => { const g = text(out.parent), i = g.indexOf(key); return i < 0 ? "" : g.slice(i, i + 900); };

console.log("\n1. notebooks.js");
const A = "  // OLDERUNITS_START", B = "  // OLDERUNITS_END\n", blk = SRC.slice(SRC.indexOf(A), SRC.indexOf(B) + B.length);
ok(once(SRC, A) && once(SRC, B) && /2026-12-24/.test(blk) && /2026-12-18/.test(blk) && /NOTES_notebook_hub_blocks\.md § OLDERUNITS/.test(blk), "one OLDERUNITS block: the dated ask, the rule it follows, the notes pointer");
ok(!FB.test(blk) && !NAMES.test(blk) && !/NBLIB/.test(blk), "no Firebase or storage, no kid or family name");
ok(SRC.replace(blk, "").split("\n").filter((l) => /OLDERUNITS|ouLibPages/.test(l)).length === 1, "one line in generateLibrary, nothing else outside the block");
ok(LIBS.every((t) => make(NEW, t, [], 1).student.length > 5000 && make(OLD, t, [], 1).student.length > 5000), "the four 📚 library notebooks build in both trees");

console.log("\n2. Byte for byte");
const OTHER = [].concat(["A", "B", "C"].map(K("Letters")), ["1", "2", "3"].map(K("Numbers")), ["Circle", "Square", "Triangle", "Cube"].map(K("Shapes")), ["the", "and"].map(K("Sight Words")).slice(0, 0));
const same = (a, b) => a.student === b.student && a.parent === b.parent;
ok(LIBS.every((t) => [1, 7, 23].every((wk) => same(make(NEW, t, OTHER, wk), make(OLD, t, OTHER, wk)) && same(make(NEW, t, [], wk), make(OLD, t, [], wk)))), "a child with none of these cards (stage 1–3 shapes only): every library notebook is the same as before");
const ALLC = [].concat(["tele", "scope", "un-"].map(K(WR)), ["Side", "Corner", "Right angle", "30 degrees"].map(K("Shapes")), ["nap·kin", "Closed syllable"].map(K("Syllables")), ["about", "better", "bring"].map(K("Sight Words")));
ok(same(make(NEW, "lib12", ["about", "better"].map(K("Sight Words")).concat(["nap·kin"].map(K("Syllables"))), 7), make(OLD, "lib12", ["about", "better"].map(K("Sight Words")).concat(["nap·kin"].map(K("Syllables"))), 7)), "1st–2nd grade with only Syllables and Sight Words cards: the same as before (it has its own pages for them)");
const others = Object.keys(NEW.GENERATORS).filter((k) => LIBS.indexOf(k) < 0);
const tryBuild = (NB, k, items) => { try { const o = NB.generate(k, ctxOf(items, 7)); return (o.student || "") + "\u0000" + (o.parent || ""); } catch (e) { return "threw: " + e.message; } };
const NOSTAGE6 = ALLC.filter((c) => c.prompt !== "30 degrees");   // (a stage 6 shape of the day is SHAPESANG's own change: a drawing where the NO DRAWING box was)
ok(others.length >= 4 && others.every((k) => tryBuild(NEW, k, NOSTAGE6) === tryBuild(OLD, k, NOSTAGE6)), "with all of these cards, every notebook that is not a 📚 library one is the same as before (" + others.length + " notebooks)", others.filter((k) => tryBuild(NEW, k, NOSTAGE6) !== tryBuild(OLD, k, NOSTAGE6)));

console.log("\n3. The pages print from the cards");
const o34 = make(NEW, "lib34", ALLC, 7), n34 = pagesOf(o34).length, b34 = pagesOf(make(OLD, "lib34", ALLC, 7)).length;
ok(page(o34, "Word Building") && page(o34, "Lines and Angles") && page(o34, "Word Study") && n34 === b34 + 3, "3rd–4th grade: Word Building, Lines and Angles and Word Study, three pages more than before");
const labels = pagesOf(o34).map((p) => p.slice(0, p.indexOf(" — ")));
ok(labels.indexOf("Word Building") > labels.indexOf("Daily page") && labels.indexOf("Word Study") < labels.lastIndexOf("End of week"), "they sit with the weekly pages, before End of week");
ok(guideLine(o34, "Word building —") && guideLine(o34, "Lines and angles —") && guideLine(o34, "Word study —"), "each has its line in the parent guide");
const o12 = make(NEW, "lib12", ALLC, 7);
ok(page(o12, "Word Building") && page(o12, "Lines and Angles") && !page(o12, "Word Study") && !page(o12, "Syllables") && !page(o12, "Sight Words"), "1st–2nd grade: Word Building and the shapes page, no Word Study");
ok(["lib56", "lib78"].every((t) => { const o = make(NEW, t, ALLC, 7); return page(o, "Word Building") && page(o, "Lines and Angles") && page(o, "Word Study"); }), "5th–8th grade: all three");
ok(page(make(NEW, "lib34", ["Side", "Halves"].map(K("Shapes")), 3), "Shape Parts") && !page(make(NEW, "lib34", ["Side", "Halves"].map(K("Shapes")), 3), "Lines and Angles"), "a child on stage 4 only gets the page under the name Shape Parts");
ok(page(make(NEW, "lib34", ["nap·kin"].map(K("Syllables")), 3), "Syllables") && page(make(NEW, "lib34", ["about"].map(K("Sight Words")), 3), "Sight Words"), "Syllables alone / Sight Words alone: the page is named for what is on it");
ok(pagesOf(make(NEW, "lib34", ["tele"].map(K(WR)), 3)).length === pagesOf(make(OLD, "lib34", ["tele"].map(K(WR)), 3)).length + 1, "one unit on → one page (nothing prints for a unit that is not on)");

console.log("\n4. Word Building");
const wbItems = [].concat(["micro", "scope", "geo", "graph", "port"].map(K(WR)), ["tele", "trans-"].map(L(WR)));
const wb = page(make(NEW, "lib34", wbItems, 7), "Word Building"), wbT = text(wb), wbG = guideLine(make(NEW, "lib34", wbItems, 7), "Word building —");
ok(/match each word part/.test(wbT) && /tele/.test(wbT) && /trans-/.test(wbT), "the parts being learned (tele, trans-) are on the page");
ok(/tele = far/.test(wbG) && /trans- = across/.test(wbG) && !/tele = far/.test(wbT) && !/tele\s+far/.test(wbT), "the meanings are the app's own (WR_DATA); which meaning goes with which part is only in the parent guide");
const mm = /Match: ([0-9A-E, ]+)\./.exec(wbG);
ok(mm && mm[1].split(", ").some((x, i) => x !== (i + 1) + " " + "ABCDE".charAt(i)), "the meanings are never straight across from their parts", wbG);
ok(/tele\s*\+\s*scope/.test(wbT) && /trans\s*\+\s*port/.test(wbT), "Build a word joins two of the child's own parts when it can (tele + scope, trans + port)", wbT.slice(0, 900));
ok(/Built words: [a-z, ]*telescope/.test(wbG) && !/=\s*telescope/.test(wbT), "the built word is written by the child; the parent guide has it");
ok(/Circle\s+tele\s+in each word: telephone television telescope/.test(wbT) && /One more word with\s+tele/.test(wbT) && /Write a sentence that shows what it means/.test(wbT), "Find the part: the app's example words, one more of the child's own, a sentence");
const sumsOf = (items, wk) => { const t = page(make(NEW, "lib34", items, wk), "Word Building"); return (t.match(/<b [^>]*>([^<]+)<\/b><span>\+<\/span><b [^>]*>([^<]+)<\/b>/g) || []).map((x) => x.replace(/<[^>]+>/g, "")); };
const everyRoot = new Function(cut("const WR_DECK=", "const WR_STAGES=") + "; return WR_DATA.b.map(r=>r[1]).concat(WR_DATA.m.map(r=>r[1]));")();
let badSum = [], nSum = 0;
for (let wk = 1; wk <= 40; wk++) sumsOf(everyRoot.map(K(WR)), wk).forEach((s) => { nSum++; const ab = s.split("+"); if (ab.length !== 2 || ab[0].length < 1 || ab[1].length < 1 || /[^a-z]/.test(ab.join("")) || /i$/.test(ab[0]) && /^(ness|ful|ly)$/.test(ab[1])) badSum.push(s); });
ok(nSum >= 60 && !badSum.length, "over 40 weeks of every root with examples, each sum is two plain lower-case halves (" + nSum + " sums)", badSum);
ok(sumsOf(["hydro"].map(K(WR)), 1).join() === "hydro+plane", "the longest spelling of a part is used (hydro + plane, never hydr + oplane)", sumsOf(["hydro"].map(K(WR)), 1));
const odd = page(make(NEW, "lib34", ["my own root", "zzz<b>"].map(K(WR)), 2), "Word Building");
ok(/what does each word part mean\? Write it\./.test(text(odd)) && /Write two words with\s+my own root\s+in them/.test(text(odd)) && odd.indexOf("zzz<b>") < 0 && odd.indexOf("zzz&lt;b&gt;") > 0, "a card the app's list does not know: the child writes its meaning and two words; its name is escaped");
const bare = page(make(BARE, "lib34", wbItems, 7), "Word Building");
ok(bare && /what does each word part mean/.test(text(bare)) && !/Build a word/.test(text(bare)), "without the app's list (notebooks.js alone) the page still prints, asking only what the child can answer");
const notMeans = page(make(NEW, "lib34", ["un-", "im-", "in-", "tele"].map(K(WR)), 5), "Word Building");
ok((text(notMeans).match(/\bnot\b/g) || []).length === 1, "two parts with the same meaning (un-, im-, in- = not) never share a match box");

console.log("\n5. Lines and Angles");
const S5 = ["Line", "Line segment", "Ray", "Parallel lines", "Perpendicular lines", "Right angle", "Acute angle", "Obtuse angle", "Right triangle", "Equilateral triangle", "Isosceles triangle", "Scalene triangle", "Line of symmetry"];
const S4 = ["Side", "Corner", "Halves", "Thirds", "Fourths", "Rectangular prism", "Triangular prism"];
const S6 = ["Quarter turn", "Half turn", "Full turn", "Straight angle", "Protractor", "30 degrees", "45 degrees", "60 degrees", "90 degrees", "120 degrees", "135 degrees", "150 degrees"];
const lna = (items, wk) => { const o = make(NEW, "lib34", items, wk); return page(o, "Lines and Angles") || page(o, "Shape Parts"); };
const kindsSeen = {};
for (let wk = 1; wk <= 20; wk++) (lna(S4.concat(S5, S6).map(K("Shapes")), wk).match(/From my Shapes drill — [^<]{0,40}/g) || []).forEach((x) => { kindsSeen[x] = 1; });
ok(Object.keys(kindsSeen).length >= 12, "over 20 weeks a child with every card meets every kind of box (" + Object.keys(kindsSeen).length + " different asks)", Object.keys(kindsSeen));
ok([1, 2, 3, 4, 5, 6].every((wk) => (lna(S4.concat(S5, S6).map(K("Shapes")), wk).match(/class="ou-box"/g) || []).length === 3), "three boxes a week");
const onlyRight = text(lna(S4.map(K("Shapes")).concat([card("Shapes", "Right angle", "introduction")]), 4));
ok(/circle every RIGHT angle/.test(onlyRight) && !/acute|obtuse/i.test(onlyRight), "a child with only the Right angle card is never asked for acute or obtuse (a card being learned comes first)", onlyRight.slice(0, 500));
let ahead = [];
for (let wk = 1; wk <= 12; wk++) { const t = text(lna(["Side", "Corner", "Halves"].map(K("Shapes")), wk)); if (/thirds|fourths|faces|angle|parallel|triangle|degrees|symmetry/i.test(t)) ahead.push(wk); }
ok(!ahead.length, "Side, Corner and Halves only: 12 weeks never mention thirds, fourths, prisms, lines or angles", ahead);
let s6ahead = [];
for (let wk = 1; wk <= 12; wk++) { const t = text(lna(S5.map(K("Shapes")), wk)); if (/degrees|protractor|turn\b/i.test(t)) s6ahead.push(wk); }
ok(!s6ahead.length, "a child through stage 5 never gets protractor or turn work (stage 6 is not started)", s6ahead);
const dg = lna([card("Shapes", "30 degrees", "introduction"), card("Shapes", "45 degrees", "introduction")], 2), dgT = text(dg), dgG = guideLine(make(NEW, "lib34", [card("Shapes", "30 degrees", "introduction"), card("Shapes", "45 degrees", "introduction")], 2), "Lines and angles —");
ok(/read the protractor/.test(dgT) && /Draw an angle of \d+ degrees/.test(dgT) && (dg.match(/<svg viewBox="0 24 80 48"/g) || []).length === 6, "stage 6: three angles to read and three to draw, each on its own protractor");
const readAns = /\(1\) (\d+) · (\d+) · (\d+);/.exec(dgG);
ok(readAns && readAns.slice(1).every((n) => +n % 5 === 0 && [30, 45, 60, 90, 120, 135, 150].indexOf(+n) < 0) && !new RegExp("\\b" + readAns[1] + " degrees").test(dgT.split("Draw an angle")[0]), "the sizes to read are new ones (not the drill's cards) and only the parent guide has them", dgG);
ok(/ANSWERS|Answers, box by box/.test(guideLine(make(NEW, "lib34", S5.map(K("Shapes")), 3), "Lines and angles —")), "the answers are in the parent guide, box by box");
ok(/Circle|circle/.test(text(lna(["Parallel lines", "Perpendicular lines"].map(L("Shapes")), 1))) && /Draw a line parallel to this one/.test(text(lna(["Parallel lines", "Perpendicular lines"].map(L("Shapes")), 1))), "a kind being learned alone gets both of its boxes (look and decide, then draw)");

console.log("\n6. Word Study");
const wsItems = [].concat(["Closed syllable", "nap·kin", "pic·nic"].map(K("Syllables")), ["ro·bot"].map(L("Syllables")), ["about", "better", "bring", "carry"].map(K("Sight Words")), ["clean", "don't"].map(L("Sight Words")));
const wsO = make(NEW, "lib34", wsItems, 7), ws = page(wsO, "Word Study"), wsT = text(ws), wsG = guideLine(wsO, "Word study —");
ok(/robot/.test(wsT) && /napkin|picnic/.test(wsT) && !/[a-z]·[a-z]/.test(wsT) && !/ro bot|nap kin|sunset/.test(wsT), "syllable words are printed whole, and only the child's own word cards: the child finds the split");
ok(/ro·bot/.test(wsG) && /Closed syllable: Ends with a consonant/.test(wsG), "the split and the kind's rule are in the parent guide");
ok(wsT.indexOf("robot") < wsT.indexOf("napkin") || wsT.indexOf("robot") < wsT.indexOf("picnic"), "the word being learned comes first");
ok(/clean/.test(wsT) && /don't|don&#39;t|don’t/.test(ws) && /Put the words in ABC order/.test(wsT) && /cover it and write it again/.test(wsT), "sight words: read, write, cover and write, ABC order (a word with an apostrophe too)");
ok((ws.match(/font-size:22px;">/g) || []).length === 5 && /in ABC order: [a-z', ]+/.test(wsG), "five sight words at most (the ones being learned, then the newest); their ABC order is in the parent guide");
const abc = /in ABC order: ([a-z', ]+)\./.exec(wsG);
ok(abc && abc[1].split(", ").join() === abc[1].split(", ").slice().sort().join(), "that order is right", wsG);

console.log("\n7. Steady and safe");
const big = S4.concat(S5, S6).map(K("Shapes")).concat(wbItems, wsItems);
ok(make(NEW, "lib34", big, 9).student === make(NEW, "lib34", big, 9).student && page(make(NEW, "lib34", big, 9), "Lines and Angles") !== page(make(NEW, "lib34", big, 10), "Lines and Angles").replace(/Week 10/g, "Week 9"), "the same week always prints the same page; another week is another page");
const parked = [card(WR, "tele", "parked"), card("Shapes", "Right angle", "parked"), card("Syllables", "nap·kin", "parked"), card("Sight Words", "about", "parked")];
ok(same(make(NEW, "lib34", parked, 4), make(OLD, "lib34", parked, 4)), "parked cards print nothing");
const weird = [card(WR, "<img src=x>"), card(WR, ""), card("Shapes", "999 degrees"), card("Shapes", "right ANGLE"), card("Syllables", "no such word"), card("Sight Words", "<b>x</b>"), card("Sight Words", "42"), { subject: WR }, null];
let threw = ""; try { const o = make(NEW, "lib34", weird, 4); if (/<img src=x>|<b>x<\/b>/.test(o.student) || /NaN|undefined/.test(page(o, "Lines and Angles") + page(o, "Word Building"))) threw = "raw text or NaN on the page"; } catch (e) { threw = e.message; }
ok(!threw, "odd card names cannot break a page or put raw HTML on it", threw);
ok(/Lines and Angles/.test(page(make(NEW, "lib34", [card("Shapes", "right ANGLE")], 4), "Lines and Angles")), "a card's name is read in any letter case");
ok(pagesOf(make(NEW, "lib34", big, 9)).every((p) => !/Word Building|Lines and Angles|Word Study/.test(p.slice(0, 20)) || !FB.test(p)), "nothing on these pages touches storage");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
