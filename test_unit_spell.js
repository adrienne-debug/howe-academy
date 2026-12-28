// 📝 UNITSPELL — the week's words share the unit page (Andrew's ask 2026-12-23: "science starters on lucys notebook has alot of
// wasted space on the bottom can we merge another unit into it?"). In the 1st-grade notebook the 📝 My Words page (or the real
// Spelling page) becomes a box under the unit block on the 📚 Unit Studies page whenever it fits, and no longer prints alone.
// Runs the REAL notebooks.js against a baseline = this tree with UNITSPELL taken out (test_fixtures/unit_spell_out.js).
//   1. wiring: one block, the hooks, read-only
//   2. Science Starters + sight words: one sheet fewer, the box under the block, the same words, nothing else moved
//   3. a real Spelling week shares the page the same way
//   4. every case that must not change is byte for byte the old notebook
//   5. the other notebooks never change
//   6. the formula (usBoxH) and, with Chrome, the printed heights
// Run: node test_unit_spell.js     (Chrome: CHROME_BIN, else Google Chrome on a Mac, else /usr/bin/google-chrome; NO_CHROME=1 skips)
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const nbSrc = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/unit_spell_out.js"), oldSrc = FX.nb(nbSrc);
let pass = 0, fail = 0;
const ok = (c, n, x) => { if (c) { pass++; console.log("  ✓ " + n); } else { fail++; console.log("  ✗ " + n + (x !== undefined ? "  → " + JSON.stringify(x).slice(0, 600) : "")); } };
const cnt = (h, k) => h.split(k).length - 1, J = JSON.stringify;

console.log("\n1. wiring");
const A = "  // UNITSPELL_START", B = "  // UNITSPELL_END\n", a0 = nbSrc.indexOf(A), a1 = nbSrc.indexOf(B);
const blk = nbSrc.slice(a0, a1), code = blk.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
ok(a0 > 0 && a1 > a0 && cnt(nbSrc, A) === 1 && cnt(nbSrc, B) === 1 && a0 > nbSrc.indexOf("  // UNITPACK_END") && a0 > nbSrc.indexOf("  // SPELLPAGE_END"), "one UNITSPELL block, after the unit page packing and the Spelling page");
ok(/2026-12-23/.test(blk) && /2026-12-18/.test(blk), "dated, with his words");
ok(!/\bdb\b|\.ref\(|\.set\(|\.update\(|\.remove\(|firebase|localStorage/i.test(code) && blk.indexOf("\u{1F500}") < 0, "no database call, nothing stored; no 🔀");
ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|howe)\b/i.test(code.replace(/UNIT_INSERT_THEMES\.[a-z]+/g, "")), "no kid or family name in the block's code");
const up = nbSrc.slice(nbSrc.indexOf("  // UNITPACK_START"), nbSrc.indexOf("  // UNITPACK_END"));
ok(cnt(up, "// UNITSPELL") === 2 && /typeof usPlace === "function"/.test(up), "the packing asks for the box through two marked lines, and works without the block");
ok(cnt(nbSrc, "usOffer(ctx, words);") === 1 && cnt(nbSrc, "if (!usShared(ctx)) ") === 2, "only the 1st-grade notebook offers its words; its two word pages step aside when shared");
ok(oldSrc !== nbSrc && FX.nb(oldSrc) === oldSrc && !/UNITSPELL/.test(oldSrc), "the fixture takes all of it out");

const load = s => { const w = { haNbTypeOf: k => (k === "libk" ? "lib12" : "") }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const PEEK = "  window.__us = { H: usBoxH, html: usBoxHTML, ROOM: UP_ROOM, GAP: UP_GAP, upH: upBlockH };\n";
const wP = {}; (new Function("window", "document", nbSrc.slice(0, a1) + PEEK + nbSrc.slice(a1)))(wP, undefined);
const US = wP.__us, NB = load(nbSrc), NB0 = load(oldSrc);
ok(!!NB && !!NB0 && !!US, "the library loads, with the block and without");

const DAYS5 = ["monday", "tuesday", "wednesday", "thursday", "friday"];
const dates = { monday: "December 28", tuesday: "December 29", wednesday: "December 30", thursday: "December 31", friday: "January 1" };
const card = (n, b) => ({ name: n, group: "Plants", sub: "", bio: b, portrait: { emoji: "🌱" } });
const sci = (o) => Object.assign({ unitId: "science_starters", title: "Science Starters", emoji: "🌱", days: {},
  learning: [card("root", "the part of a plant that grows down into the soil"), card("stem", "the part that holds a plant up")],
  learned: [card("seed", "x"), card("plant", "y"), card("leaf", "z")], next: [card("flower", "a"), card("petal", "b")], extras: [] }, o || {});
const SIGHT = ["the", "of", "and", "a", "to", "in", "is", "you", "that", "it"];
const sight = (n) => SIGHT.slice(0, n == null ? 10 : n).map((w, i) => ({ subject: "Sight Words", prompt: w, status: i < 3 ? "introduction" : "active" }));
const mk = (kid, units, extra) => Object.assign({ weekData: { dates, tasks: DAYS5.map((d, i) => ({ id: kid + i, who: kid, day: d, title: "📖 Reading " + i, time: "10:00 AM", mom: "none" })) }, weekNum: "week18",
  weekDates: "Dec 28 – Jan 1", extraPages: {}, prevSummary: {}, pace: [], units: JSON.parse(J(units)), spelling: null, nbKidName: "Student", nbGrade: "1st Grade", masteryItems: sight(), reviewCap: 2 }, extra || {});
const gen = (N, kid, c) => N.generate(kid, JSON.parse(J(c)));
const pagesOf = (h) => { const i = h.indexOf('<div class="page-label">'), z = h.lastIndexOf("</body>"); return h.slice(i, z).split(/(?=<div class="page-label">)/); };
const label = (p) => (/<div class="page-label">([^<]*)</.exec(p) || [])[1] || "";
const same = (kid, c) => { const n = gen(NB, kid, c), o = gen(NB0, kid, c); return n.student === o.student && n.parent === o.parent; };
const txt = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

console.log("\n2. Science Starters + her sight words");
{
  const c = mk("lucy", [sci()]), n = gen(NB, "lucy", c), o = gen(NB0, "lucy", c), P = pagesOf(n.student), P0 = pagesOf(o.student);
  const u = P.find(p => /^Unit Studies/.test(label(p))), u0 = P0.find(p => /^Unit Studies/.test(label(p))), mw0 = P0.find(p => /^My Words/.test(label(p)));
  ok(!!mw0 && !!u0 && cnt(u0, 'data-us="1"') === 0, "before: a Unit Studies page with the block alone, and a My Words page of its own");
  ok(P.length === P0.length - 1 && !P.some(p => /^My Words/.test(label(p))), "now one sheet fewer: no My Words page by itself", [P.length, P0.length]);
  ok(!!u && cnt(u, 'data-us="1"') === 1 && cnt(u, 'data-up="1"') === 1 && u.indexOf('data-us="1"') > u.indexOf('data-up="1"'), "the words box sits under the unit block on the Unit Studies page");
  const box = u.slice(u.indexOf('<div data-us="1"'));
  const words0 = [...mw0.matchAll(/font-size:14px;font-weight:700;color:#1c1c1e;margin-bottom:1px">([^<]+)</g)].map(m => m[1]);
  const words = [...box.matchAll(/font-size:14px;font-weight:700;color:#1c1c1e;line-height:18px;[^>]*>([^<]+)</g)].map(m => m[1]);
  ok(words0.length >= 3 && J(words) === J(words0), "the same words, in the same order, each once", [words, words0]);
  ok(cnt(box, "height:17px") === 3 * words.length && /Copy it on the first line\. Cover it and write it on the next\. Check it, then write it once more\./.test(box) && /My Words/.test(txt(box)) && /This week's sight words/.test(box), "three lines for each word, the same title and instruction");
  ok(u.slice(0, u.indexOf('<div data-us="1"')) + u.slice(u.lastIndexOf("</div>\n</div>")) === u0, "the rest of the Unit Studies page is what it was, byte for byte");
  const rest = P.filter(p => p !== u).join(""), rest0 = P0.filter(p => p !== u0 && p !== mw0).join("");
  ok(rest === rest0, "every other page is byte for byte the old one, in the old order");
  ok(P.some(p => /^Word Play/.test(label(p))) === P0.some(p => /^Word Play/.test(label(p))) && P0.some(p => /^Word Play/.test(label(p))), "Word Play still prints after End of Week");
  ok(n.parent === o.parent, "the parent companion is unchanged");
  const t = gen(NB, "lucy", mk("lucy", [sci()], { nbPageTags: true })), tu = pagesOf(t.student).find(p => /^Unit Studies/.test(label(p)));
  ok(cnt(t.student, 'data-us="1"') === 1 && !/My Words — Week/.test(t.student) && /data-nb-day="week"/.test(tu), "tablet copy: the shared page is a whole-week page", (tu || "").slice(0, 300));
  const twice = gen(NB, "lucy", c).student === n.student && gen(NB, "lucy", mk("lucy", [])).student === gen(NB0, "lucy", mk("lucy", [])).student;
  ok(twice, "built again → the same notebook; a notebook built after it with no unit is not touched");
  const ng = mk("lucy", [sci()], { unitGames: { off: true } }), pn = pagesOf(gen(NB, "lucy", ng).student);
  ok(cnt(pn.join(""), 'data-us="1"') === 1 && pn.length === pagesOf(gen(NB0, "lucy", ng).student).length - 1, "games off: the lone block keeps its block shape, the words box is its page-mate");
}

console.log("\n3. a real Spelling week");
{
  const sp = { title: "Spelling", sections: [{ label: "Mon–Wed", lesson: 4, words: ["bed", "red", "<b>fed"] }, { label: "Thu–Fri", lesson: 5, words: ["best", "nest"] }], practice: ["cat", "hat", "mat", "sat"] };
  const c = mk("lucy", [sci()], { spelling: sp }), n = gen(NB, "lucy", c), o = gen(NB0, "lucy", c), P = pagesOf(n.student), P0 = pagesOf(o.student);
  const u = P.find(p => /^Unit Studies/.test(label(p))) || "", box = u.slice(u.indexOf('<div data-us="1"'));
  ok(P.length === P0.length - 1 && P0.some(p => /^Spelling/.test(label(p))) && !P.some(p => /^Spelling|^My Words/.test(label(p))), "the Spelling page's words share the unit page; no Spelling page by itself");
  ok(/Mon–Wed/.test(box) && /· Lesson 4/.test(box) && /Thu–Fri/.test(box) && /Practice Words — write each one twice/.test(box) && ["bed", "red", "best", "nest", "cat", "hat", "mat", "sat"].every(w => box.indexOf(">" + w + "<") > 0), "both lessons, their words, the Practice Words");
  ok(box.indexOf("<b>fed") < 0 && box.indexOf("&lt;b&gt;fed") > 0, "text is escaped");
  ok(P.filter(p => p !== u).join("") === P0.filter(p => !/^Unit Studies|^Spelling/.test(label(p))).join(""), "every other page as before");
}

console.log("\n4. what must not change");
{
  ok(same("lucy", mk("lucy", [])), "no unit this week");
  ok(same("lucy", mk("lucy", [sci()], { masteryItems: [], spelling: null })), "no words this week");
  ok(same("lucy", mk("lucy", [sci()], { extraPages: { myWords: { on: false } } })), "My Words switched off");
  ok(same("lucy", mk("lucy", [sci()], { spelling: { title: "Spelling", sections: [{ label: "Mon", review: true, words: ["bed", "red"] }], practice: [] } })), "a review-day Spelling week keeps its own page");
  ok(same("lucy", mk("lucy", [sci()], { spelling: { title: "Spelling", sections: [{ label: "Mon", words: [], note: "No new words in this lesson." }], practice: [] } })), "a no-new-words lesson keeps its own page");
  ok(same("lucy", mk("lucy", [sci({ days: { tuesday: true } })])), "a unit Mom ticked days for: its page stays its own");
  ok(same("lucy", mk("lucy", [sci()], { extraPages: { myWords: { on: true, days: { thursday: true } } } })), "My Words with a day Mom ticked: its page stays its own");
  const big = { title: "Spelling", sections: [0, 1, 2].map(i => ({ label: "Part " + i, words: SIGHT })), practice: SIGHT };
  ok(US.H(big) + US.GAP + US.upH(sci(), { grade: "1st Grade", weekNum: 18, seed: "Student" }) > US.ROOM && same("lucy", mk("lucy", [sci()], { spelling: big })), "words too tall for the room left: both pages as before");
}

console.log("\n5. the other notebooks");
{
  const sp = { title: "Spelling", sections: [{ label: "Mon–Wed", lesson: 4, words: ["bed", "red", "fed"] }], practice: ["cat"] };
  const bad = ["lincoln", "ellis", "julian", "caleb", "kidz", "libk"].filter(k => { try { return !same(k, mk(k, [sci()], { spelling: sp })); } catch (e) { return true; } });
  ok(!bad.length, "6th, 4th, Pre-K, K, the starter and the library notebook: byte for byte, with a unit and a Spelling page", bad);
}

console.log("\n6. the formula");
const CASES = [];
[1, 2, 3, 4, 5, 6, 7, 9, 10].forEach(n => CASES.push({ title: "My Words", sections: [{ label: "This week's sight words", words: SIGHT.slice(0, n) }], practice: [] }));
[1, 3, 4, 7, 12].forEach(n => CASES.push({ title: "Spelling", sections: [{ label: "Mon–Wed", lesson: 4, words: ["bed", "red", "fed", "wed"] }, { label: "Thu–Fri", lesson: 5, words: ["best", "nest"] }], practice: SIGHT.concat(SIGHT).slice(0, n) }));
CASES.push({ title: "Spelling", sections: [], practice: ["cat", "hat"] });
ok(US.H(CASES[4]) === 3 + 32 + 17 + 14 + 7 + (20 + 2 * 78 + 6), "five words: name bar, the instruction, two rows of cards", US.H(CASES[4]));
ok(CASES.every((c, i) => !i || i > 8 || US.H(c) >= US.H(CASES[i - 1])) && US.H(CASES[13]) > US.H(CASES[9]), "more words → never a shorter box");
ok(US.H({ title: "x", sections: [{ label: "a", words: SIGHT.concat(SIGHT) }], practice: [] }) === US.H(CASES[8]) && cnt(US.html({ title: "x", sections: [{ label: "a", words: SIGHT.concat(SIGHT) }], practice: [] }, null), "height:78px") === 10, "ten words to a list at most, as on the page");

(async function () {
  const chrome = process.env.CHROME_BIN || ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find(p => fs.existsSync(p)) || "";
  if (process.env.NO_CHROME) console.log("  Chrome measurement — SKIPPED (NO_CHROME is set)");
  else if (!chrome || !fs.existsSync(chrome)) console.log("  Chrome measurement — SKIPPED (no Chrome found; set CHROME_BIN)");
  else {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "unit-spell-")), page = path.join(dir, "m.html");
    const docs = CASES.map(sp => gen(NB, "lucy", mk("lucy", [sci()], sp.title === "My Words" ? { masteryItems: sight(sp.sections[0].words.length) } : { spelling: sp })).student);
    fs.writeFileSync(page, '<!doctype html><meta charset="utf-8"><pre id="out">PENDING</pre><script>var DOCS=' + J(docs).replace(/</g, "\\u003c") + ";\n" +
      "(async function(){var res=[];for(var h of DOCS){var f=document.createElement('iframe');f.style.cssText='position:absolute;left:0;top:0;width:1000px;height:1300px;border:0';document.body.appendChild(f);" +
      "await new Promise(function(r){f.onload=r;f.srcdoc=h;});var d=f.contentDocument;try{await Promise.race([d.fonts.ready,new Promise(function(r){setTimeout(r,6000);})]);}catch(e){}" +
      "await new Promise(function(r){setTimeout(r,30);});var b=d.querySelector('[data-us]');if(!b){res.push(null);f.remove();continue;}var pg=b.closest('.page'),bx=b.parentNode;" +
      "res.push({h:b.getBoundingClientRect().height,room:bx.getBoundingClientRect().bottom-parseFloat(getComputedStyle(bx).paddingBottom)-b.getBoundingClientRect().bottom,over:bx.scrollHeight-bx.clientHeight,pageH:pg.getBoundingClientRect().height});f.remove();}" +
      "document.getElementById('out').textContent='RESULT'+JSON.stringify(res)+'ENDRESULT';})().catch(function(e){document.getElementById('out').textContent='RESULT'+JSON.stringify({error:String(e)})+'ENDRESULT';});\n</script>");
    const r = cp.spawnSync(chrome, ["--headless=new", "--disable-gpu", "--no-sandbox", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile"), "--allow-file-access-from-files", "--virtual-time-budget=600000", "--dump-dom", "file://" + page],
      { encoding: "utf8", maxBuffer: 1 << 28, timeout: 240000, stdio: ["ignore", "pipe", "ignore"] });
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
    let res = null; try { res = JSON.parse(/RESULT([\s\S]*?)ENDRESULT/.exec(r.stdout)[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")); } catch (e) {}
    ok(Array.isArray(res) && res.length === CASES.length, "Chrome measured " + CASES.length + " notebooks", res && res.error);
    if (Array.isArray(res)) {
      const shared = res.map((m, i) => m ? i : -1).filter(i => i >= 0);
      ok(shared.length >= 12, "the box is on the unit page in most of them", shared.length);
      // a My Words week prints one word a school day, whatever the deck holds: the formula is asked about the words really printed
      const want = i => US.H(CASES[i].title === "My Words" ? { title: "My Words", sections: [{ label: "x", words: SIGHT.slice(0, cnt(docs[i], "height:78px")) }], practice: [] } : CASES[i]);
      const off = shared.filter(i => Math.abs(res[i].h - want(i)) > 1.5);
      ok(!off.length, "the printed box is as tall as the formula says (within 1.5px)", off.map(i => [i, res[i].h, want(i)]));
      const cut = shared.filter(i => res[i].room < -0.5 || res[i].over > 1);
      ok(!cut.length, "the box never runs past the page's room", cut.map(i => [i, res[i]]));
    }
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
