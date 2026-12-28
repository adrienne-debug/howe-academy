/*
 * test_fixtures/nb_bb_out.js — NBLIB_BB (🧠 🎨 Brain Breaks and the Creative page in the 📚 library notebooks) and NBTYPE_WORDS
 * (🤖 the 4th-grade notebook's words for another family's child), both 2026-12-15, taken out of notebooks.js, for the older tests
 * that rebuild "the tree before" from the tree itself (nblib_mp_out.js runs it first, so everything that goes through
 * nb_skill_out.js sees the tree without them; test_nbtype.js asks for it directly). Each is one marked block plus marked
 * one-line hook-ups (two for NBLIB_BB, one for NBTYPE_WORDS); nothing else in notebooks.js changed, and index.html is not
 * touched. A tree without them is returned as it is; a block or hook-up that is no longer found the way it was written throws.
 *   require("./test_fixtures/nb_bb_out.js").nb(notebooksSrc)
 */
"use strict";
const PARTS = [
  { a: "  // NBLIB_BB_START", b: "  // NBLIB_BB_END\n", hooks: 2, hook: /^.*\/\/ 🧠 NBLIB_BB.*\n/gm, left: /NBLIB_BB|lbBbDay|lbBbAnswers|bbBreak|BB_[A-Z]/ },
  { a: "  // NBTYPE_WORDS_START", b: "  // NBTYPE_WORDS_END\n", hooks: 1, hook: /^.*\/\/ NBTYPE_WORDS:.*\n/gm, left: /NBTYPE_WORDS|elOtherWords|elFamilyWord|EL_WORDS_OTHER/ }
];
function nb(s) {
  s = require("./el_plain_out.js").nb(s);   // 📓 ELPLAIN (2026-12-28) is newer and names this block's helpers: taken out first
  s = require("./money_path_out.js").nb(s);   // 🪙 NB_MONEYPATH (2026-12-18) is newer: taken out first
  PARTS.forEach((p) => {
    const a = s.indexOf(p.a); if (a < 0) return;
    const b = s.indexOf(p.b, a);
    if (b < 0 || s.indexOf(p.a, a + 1) >= 0) throw new Error("nb_bb_out: " + p.a.trim() + " is not one marked block");
    s = s.slice(0, a) + s.slice(b + p.b.length);
    const n = (s.match(p.hook) || []).length;
    if (n !== p.hooks) throw new Error("nb_bb_out: " + p.a.trim() + " has " + n + " hook-up lines, not " + p.hooks);
    s = s.replace(p.hook, "");
    if (p.left.test(s)) throw new Error("nb_bb_out: something of " + p.a.trim() + " is left");
  });
  return s;
}
module.exports = { nb };
