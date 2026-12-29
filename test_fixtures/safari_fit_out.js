/*
 * test_fixtures/safari_fit_out.js — 🖨 the Safari print fit's small script (2026-12-29: a lost backslash put back, test_safari_print.js)
 * turned back to the text it was, for the tests that compare a whole notebook with a saved fingerprint. One line, nothing else: with it
 * turned back, every one of those fingerprints comes out the same. A tree without the fix is returned as it is.
 *   require("./test_fixtures/safari_fit_out.js").nb(notebooksSrc)
 */
"use strict";
const NOW = String.raw`var isSafari=/AppleWebKit\\//.test(ua)&&!/Chrome\\/|Chromium\\/|CriOS\\/|Edg\\/|OPR\\/|Android/.test(ua);`;
const WAS = String.raw`var isSafari=/Safari\//.test(ua)&&!/Chrome\/|Chromium\/|CriOS\/|Edg\/|OPR\/|Android/.test(ua);`;
function nb(s) {
  const a = s.indexOf(NOW); if (a < 0) return s;
  if (s.indexOf(NOW, a + 1) >= 0) throw new Error("safari_fit_out: the line is there more than once");
  return s.slice(0, a) + WAS + s.slice(a + NOW.length);
}
module.exports = { nb };
