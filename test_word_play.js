// 🔤 Word Play — the page after My Words that USES the week's sight words and spelling words (WORDPLAY, notebooks.js; Andrew
// 2026-12-23: pages "different than the drills", "age skill appropriate"). Run: node test_word_play.js
//   (a) with the block cut out (test_fixtures/word_play_out.js) nothing else in notebooks.js changed; and with the block in, a kid
//       with no words / My Words off / a real Spelling page / every other notebook builds exactly as with it cut out
//   (b) Lucy with words: exactly one more page, right after My Words; every other page as before; one more Companion page
//   (c) the week's plan (wpWeek): only the week's own words; sort by ending / a different ending / ABC order; the word bank is
//       never in answer order; a word being missed is looked at first; the same week twice is the same page
//   (d) the child's page never carries a grown-up line (the part to know by heart, the sorted lists, the ABC answer)
//   (e) the 📚 1st–2nd grade notebook gets the page + a parent guide page; other grades do not
//   (f) page fit in real Chromium when Playwright is installed (else SKIPPED)
const fs = require("fs"), path = require("path");
const src = require("./test_fixtures/spell_path_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));   // 🐝 NB_SPELL34 (2026-12-24, test_spell_path.js) gives the 3rd–4th notebook a Word Play page of its own — taken out first, so this test reads the 1st–2nd page alone
const OUT = require("./test_fixtures/word_play_out.js");
const load = (s) => { const w = {}; new Function("window", s)(w); return w.HoweNotebooks; };
const NB = load(src), OLD = load(OUT.nb(src));
let pass = 0, fail = 0;
function ok(name, c, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d ? "  → " + d : "")); } }
const J = JSON.stringify, clone = (o) => JSON.parse(J(o));
const pagesOf = (h) => String(h).split('<div class="page-label">').slice(1).map((p) => p.replace(/\s*<\/body>[^]*$/, "").trim());
const labels = (h) => pagesOf(h).map((p) => p.slice(0, p.indexOf("</div>")));
const text = (h) => String(h).replace(/<style[^]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");

// ── fixtures (made-up decks in the live deck's shape — no family data) ──────────────────────────────────────
const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const T5 = ["📖 Morning Notebook — Morning Notebook", "📄 Dimensions Math 1A — Ch6-1", "📱 Mathseeds Lesson — Lesson 72", "🃏 Daily Drill", "📖 Closing Notebook — Closing Notebook"];
const tasks = (kid) => Object.keys(dates).flatMap((d) => T5.map((t) => ({ who: kid, day: d, title: t, time: "8:00 AM" })));
const cards = (sw, sp, miss) => sw.map((p, i) => Object.assign({ id: "s" + i, subject: "Sight Words", prompt: p, status: i < 5 ? "introduction" : "active", tier: "monthly", drop_count: 0 }, (miss || {})[p] ? { recentMiss: 2 } : {}))
  .concat(sp.map((p, i) => ({ id: "p" + i, subject: "Spelling", prompt: p, status: "introduction", tier: "monthly", drop_count: 0 })));
const ctx = (kid, sw, sp, extra) => Object.assign({ weekNum: "week15", weekDates: "Dec 14–18, 2026", weekData: { dates, tasks: tasks(kid) }, extraPages: {}, masteryItems: cards(sw, sp) }, extra || {});
const SW = ["said", "they", "have", "when", "which", "each", "how"], SP = ["cat", "hat", "sat", "can", "man", "ran"];
const gen = (N, kid, c) => N.generate(kid, clone(c));

// ── (a) the block out = the notebook before; no words → nothing ─────────────────────────────────────────────
console.log("(a) cut out cleanly; nothing changes where it should not");
const BASE = OUT.nb(src);
ok("the block is one marked block, cut out with its four hook-up lines", src.length - BASE.length > 5000 && !/wpk|WORDPLAY/.test(BASE));
ok("the block changes nothing outside itself and its hook-up lines", (() => {
  const a = src.indexOf("  // WORDPLAY_START"), b = src.indexOf("  // WORDPLAY_END\n\n") + "  // WORDPLAY_END\n\n".length;
  return (src.slice(0, a) + src.slice(b)).replace(/^    (?:var wpk = |if \(wpk\) )[^\n]*\n/gm, "") === BASE;
})());
ok("the block writes nothing and reads no saved place", (() => { const a = src.indexOf("  // WORDPLAY_START"), b = src.indexOf("  // WORDPLAY_END"); const blk = src.slice(a, b).replace(/\/\/[^\n]*/g, ""); return !/firebase|\bdb\b|localStorage|\.set\(|\.update\(|Cursor|Math\.random|Date\(/.test(blk); })());
const same = (kid, c) => J(gen(NB, kid, c)) === J(gen(OLD, kid, c));
ok("Lucy with no Sight Words deck: as before", same("lucy", ctx("lucy", [], SP)));
ok("Lucy with My Words off: as before", same("lucy", ctx("lucy", SW, SP, { extraPages: { myWords: { on: false } } })));
ok("Lucy in a week with a real Spelling page (My Words does not print): as before",
  same("lucy", ctx("lucy", SW, SP, { spelling: { title: "Spelling", sections: [{ label: "Mon–Tue", lesson: 3, words: ["cat", "hat"] }], practice: [] } })));
for (const kid of ["julian", "caleb", "ellis", "lincoln", "kid9"]) ok(kid + " with the same decks: as before", same(kid, ctx(kid, SW, SP)));

// ── (b) Lucy with words ─────────────────────────────────────────────────────────────────────────────────────
console.log("(b) Lucy's notebook");
const n1 = gen(NB, "lucy", ctx("lucy", SW, SP)), o1 = gen(OLD, "lucy", ctx("lucy", SW, SP));
const nP = pagesOf(n1.student), oP = pagesOf(o1.student), nL = labels(n1.student);
const at = nL.findIndex((l) => /^Word Play — Week 15/.test(l));
ok("exactly one more student page", nP.length === oP.length + 1, nP.length + " vs " + oP.length);
ok("it comes right after My Words", at > 0 && /^My Words — /.test(nL[at - 1]), nL[at - 1]);
ok("every other student page is as before", J(nP.filter((_, i) => i !== at)) === J(oP));
ok("the Companion gets one page of its own, the rest as before", (() => { const a = pagesOf(n1.parent), b = pagesOf(o1.parent); const i = labels(n1.parent).findIndex((l) => /Word Play/.test(l)); return a.length === b.length + 1 && i >= 0 && J(a.filter((_, k) => k !== i)) === J(b); })());
ok("everything else the notebook hands back is as before (the saved word place too)", J(Object.assign({}, n1, { student: 0, parent: 0 })) === J(Object.assign({}, o1, { student: 0, parent: 0 })));
const WP = nP[at], wpT = text(WP);
ok("four boxes: word hunt, look closely, sort it, build a sentence", ["wp-hunt", "wp-look", "wp-sort", "wp-sent"].every((c) => WP.split('class="' + c).length === 2 || WP.split('class="' + c + " ").length === 2), wpT.slice(0, 200));
ok("the word hunt has a tally box for each of the week's five sight words", (WP.match(/class="wp-tally"/g) || []).length === 5 && ["said", "they", "have", "when", "which"].every((w) => wpT.includes(w)));
ok("the same week printed twice is the same page", gen(NB, "lucy", ctx("lucy", SW, SP)).student === n1.student);
ok("no 🔀 anywhere in the block", !src.slice(src.indexOf("// WORDPLAY_START"), src.indexOf("// WORDPLAY_END")).includes("\u{1F500}"));

// ── (c) the week's plan ─────────────────────────────────────────────────────────────────────────────────────
console.log("(c) the plan");
const blk = src.slice(src.indexOf("  // WORDPLAY_START"), src.indexOf("  // WORDPLAY_END"));
const P = new Function("ucEsc", blk + "\nreturn { wpWeek: wpWeek, wpEnding: wpEnding, wpKeyList: wpKeyList, WP_TRICKY: WP_TRICKY, WP_SENT: WP_SENT };")((v) => String(v));
const wk = (sw, sp, wn, rev) => P.wpWeek({ days: sw.map((w) => ({ word: w, review: !!(rev || {})[w] })), practice: sp }, wn == null ? 15 : wn);
const w1 = wk(["said", "they", "have", "when", "which"], SP);
ok("endings: cat → at, best → est, make → ake, rain → ain; a tricky word, a 2-letter word, a whole-word match → none; tree → ee",
  J(["cat", "best", "make", "rain", "said", "at", "use", "tree"].map(P.wpEnding)) === J(["at", "est", "ake", "ain", "", "", "", "ee"]), J(["cat", "best", "make", "rain", "said", "at", "use", "tree"].map(P.wpEnding)));
ok("spelling words that come by family sort by ending (-at, -an)", w1.sort.kind === "ending" && J(w1.sort.cols.map((c) => [c.head, c.words])) === J([["-at", ["cat", "hat", "sat"]], ["-an", ["can", "man", "ran"]]]), J(w1.sort));
ok("the word bank holds exactly the sorted words, mixed (not family by family)", J(w1.sort.bank.slice().sort()) === J(SP.slice().sort()) && J(w1.sort.bank) !== J(SP));
const w2 = wk(["were", "there", "use", "your", "will"], ["bed", "red", "best"], 16);
ok("one family only → that ending and 'a different ending' (no ★ line there)", w2.sort.kind === "ending" && w2.sort.cols.length === 2 && w2.sort.cols[0].head === "-ed" && w2.sort.cols[1].other === true && w2.sort.cols[1].words.indexOf("bed") < 0, J(w2.sort));
const w3 = wk(["at", "be", "this", "from", "had"], [], 17);
ok("no shared ending → ABC order, the answer worked out", w3.sort.kind === "abc" && J(w3.sort.answer) === J(["at", "be", "from", "had", "this"]) && J(w3.sort.bank) !== J(w3.sort.answer), J(w3.sort));
ok("ABC order never hands over the answer, any week", Array.from({ length: 40 }, (_, i) => wk(["at", "be", "this", "from", "had"], [], i + 1)).every((w) => J(w.sort.bank) !== J(w.sort.answer)));
ok("two words: no sort box (too few), the rest still prints", (() => { const w = wk(["said", "at"], []); return w && w.sort === null && w.look.length === 2; })());
ok("look closely: a tricky word asks for the heart, a fair word asks for a new word", J(w3.look.map((o) => [o.word, !!o.tricky])) === J([["from", true], ["at", false]]), J(w3.look));
ok("a word being missed in drills is looked at first", wk(["at", "said", "they", "when", "which"], [], 15, { when: 1 }).look[0].word === "when");
ok("every word on the plan is one of the week's own words", [w1, w2, w3].every((w, i) => { const own = [[...["said", "they", "have", "when", "which"], ...SP], ["were", "there", "use", "your", "will", "bed", "red", "best"], ["at", "be", "this", "from", "had"]][i]; const all = w.sight.concat(w.spell, w.look.map((o) => o.word), w.sort.bank, w.sort.kind === "abc" ? w.sort.answer : [].concat(...w.sort.cols.map((c) => c.words))); return all.every((x) => own.includes(x)); }));
ok("the sentence ask turns by week, three kinds", new Set([15, 16, 17].map((n) => wk(["said"], [], n).sent[0])).size === 3 && P.WP_SENT.length === 3);
ok("the week key ('week15') and the number (15) plan the same week", J(wk(["said", "they"], SP, "week15")) === J(wk(["said", "they"], SP, 15)));
ok("no words → nothing", P.wpWeek(null, 15) === null && P.wpWeek({ days: [], practice: SP }, 15) === null);
ok("the tricky list: plain lower-case words, each with a hint; no word in it is ever sorted by ending", Object.keys(P.WP_TRICKY).length >= 40 && Object.keys(P.WP_TRICKY).every((k) => /^[a-z]+$/.test(k) && P.WP_TRICKY[k].length > 5 && P.wpEnding(k) === ""));
ok("odd cards (a number, two words, markup) are kept out of the letter boxes", (() => { const w = wk(["a", "I", "<b>", "to day", "said"], ["cat", "c4t"]); return J(w.look.map((o) => o.word)) === J(["said"]) && w.sort === null; })());

// ── (d) nothing for the grown-up on the child's page ────────────────────────────────────────────────────────
console.log("(d) the child's page");
const comp = text(pagesOf(n1.parent)[labels(n1.parent).findIndex((l) => /Word Play/.test(l))]);
ok("the part to know by heart is on the Companion only", comp.includes(P.WP_TRICKY.said) && comp.includes(P.WP_TRICKY.they) && !wpT.includes(P.WP_TRICKY.said) && !wpT.includes(P.WP_TRICKY.they));
ok("the sorted lists are on the Companion only", comp.includes("-at: cat, hat, sat") && comp.includes("-an: can, man, ran") && !/cat,? hat,? sat/.test(wpT));
const n3 = gen(NB, "lucy", ctx("lucy", ["at", "be", "this", "from", "had", "by"], [], { weekNum: "week17" }));
const wp3 = text(pagesOf(n3.student)[labels(n3.student).findIndex((l) => /^Word Play/.test(l))]);
ok("ABC order: the child's page has the words mixed and five blank lines; the answer is on the Companion", /ABC order/.test(wp3) && !wp3.includes("at from had") && text(n3.parent).includes("at, be, from, had, this."));
ok("a card with markup in it is printed as text", (() => { const o = gen(NB, "lucy", ctx("lucy", ["<i>said", "they", "have", "when", "which"], SP)); return !/<i>said/.test(o.student.replace(/&lt;i&gt;said/g, "")) ; })());

// ── (e) the 📚 library notebooks ────────────────────────────────────────────────────────────────────────────
console.log("(e) the 📚 1st–2nd grade notebook");
const lib = (kid, name, grade, extra, type) => Object.assign(ctx(kid, SW, SP, extra), { nbKidName: name, kidName: name, grade: grade, notebookType: type || "lib12" });
const b1 = gen(NB, "ben", lib("ben", "Ben", "2nd Grade")), b0 = gen(OLD, "ben", lib("ben", "Ben", "2nd Grade"));
const bL = labels(b1.student), bi = bL.findIndex((l) => /^Word Play — Week 15/.test(l));
ok("a 2nd grader on the library notebook: one more page, right after My Words; the rest as before",
  bi > 0 && /^My Words — /.test(bL[bi - 1]) && J(pagesOf(b1.student).filter((_, i) => i !== bi)) === J(pagesOf(b0.student)), bL.join(" | "));
ok("…and the parent guide: one line on the first page + one page of its own", /Word play — the week’s sight and spelling words/.test(b1.parent) && labels(b1.parent).filter((l) => /Parent guide — Word Play/.test(l)).length === 1 && pagesOf(b1.parent).length === pagesOf(b0.parent).length + 1);
ok("…in the library's own wording (no 'her')", !/of her own/.test(b1.parent));
ok("My Words off there → as before", J(gen(NB, "ben", lib("ben", "Ben", "2nd Grade", { extraPages: { myWords: { on: false } } }))) === J(gen(OLD, "ben", lib("ben", "Ben", "2nd Grade", { extraPages: { myWords: { on: false } } }))));
for (const [g, t] of [["4th Grade", "lib34"], ["6th Grade", "lib56"], ["7th Grade", "lib78"]]) ok("a " + g + " library notebook with the same decks: as before", J(gen(NB, "ben", lib("ben", "Ben", g, null, t))) === J(gen(OLD, "ben", lib("ben", "Ben", g, null, t))));
ok("the 2nd grade one really is the library notebook", /notebook · 2nd Grade/.test(b1.student));

// ── (f) page fit in real Chromium ───────────────────────────────────────────────────────────────────────────
(async () => {
  console.log("(f) page fit");
  let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { }
  if (!chromium) console.log("  – SKIPPED (Playwright is not installed)");
  else {
    const br = await chromium.launch();
    const sets = [["Lucy, two families", "lucy", ctx("lucy", SW, SP)],
      ["Lucy, nine spelling words in three families + long sight words", "lucy", ctx("lucy", ["something", "different", "beautiful", "everything", "understand"], ["cat", "hat", "sat", "can", "man", "ran", "bed", "red", "fed"])],
      ["Lucy, ABC order with six words", "lucy", ctx("lucy", ["at", "be", "this", "from", "had", "by"], ["of"], { weekNum: "week17" })],
      ["Ben (2nd, library), one family + a different ending", "ben", lib("ben", "Ben", "2nd Grade", { masteryItems: cards(["were", "there", "use", "your", "will"], ["bed", "red", "best"]) })]];
    for (const [name, kid, c] of sets) {
      const pg = await br.newPage({ viewport: { width: 900, height: 1200 } });
      await pg.setContent(gen(NB, kid, c).student, { waitUntil: "load" });
      const r = await pg.evaluate(() => {
        const l = [...document.querySelectorAll(".page-label")].find((x) => /^Word Play/.test(x.textContent)); if (!l) return null;
        const p = l.nextElementSibling, pr = p.getBoundingClientRect(), b = p.querySelector(".wp-b"), br = b.getBoundingClientRect();
        const kids = [...b.children].map((k) => k.getBoundingClientRect());
        const inside = [...b.querySelectorAll("*")].every((e) => { const q = e.getBoundingClientRect(); return q.right <= pr.right + 1 && q.bottom <= pr.bottom + 1; });
        const sent = b.querySelector(".wp-sent"), lines = b.querySelector(".wp-lines").getBoundingClientRect();
        return { h: p.scrollHeight, ph: Math.round(pr.height), stack: kids.every((k, i) => i === 0 || k.top >= kids[i - 1].bottom - 1), last: kids[kids.length - 1].bottom <= br.bottom + 1, inside: inside, cut: sent.scrollHeight - sent.clientHeight, lines: Math.round(lines.height) };
      });
      ok(name + ": the page holds everything, boxes do not overlap, the sentence box keeps two lines or more", !!r && r.h <= r.ph + 1 && r.stack && r.last && r.inside && r.cut <= 1 && r.lines >= 66, J(r));
      await pg.close();
    }
    await br.close();
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
