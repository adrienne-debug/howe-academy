/* 📎 MYPAGES step 1 (2026-12-25, test_my_pages.js) taken back out of notebooks.js, for a test that compares this tree with the
 * tree before it, or that checks an older feature is the only one naming its own parts. Cuts by the marks: the MYPAGES block and
 * the two marked lines in generate(). A tree without the block comes back unchanged. */
"use strict";
const S = "  // MYPAGES_START", E = "  // MYPAGES_END\n";
function nb(s) {
  const a = s.indexOf(S), b = s.indexOf(E);
  if (a < 0 || b < a) return s;
  const out = (s.slice(0, a) + s.slice(b + E.length)).split("\n").filter((l) => !/\/\/ MYPAGES: /.test(l)).join("\n");
  if (/MYPAGES|\bmyp(Pre|Append)\b/.test(out)) throw new Error("my_pages_out.nb: something of MYPAGES is left");
  return out;
}
module.exports = { nb };
