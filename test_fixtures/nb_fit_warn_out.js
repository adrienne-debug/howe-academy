/*
 * test_fixtures/nb_fit_warn_out.js — NBFITWARN (📐 a Pre-K / K notebook page that runs off the paper is shrunk to fit, and Mom
 * is told only when that was not enough; Andrew 2026-12-18 and 2026-12-20) taken out of this tree, for a test that rebuilds
 * "the app before" from the tree itself: the marked block goes, and the four one-line calls in 👁 Look / 🖨 Print, 📄 PDF, Print
 * days and 📱 Send go. A tree without NBFITWARN is returned as it is; a call that is no longer found once throws (rebuild this
 * file from the diff of the NBFITWARN lines).
 *   require("./test_fixtures/nb_fit_warn_out.js").out(indexSrc)
 */
"use strict";
const LINES = [
  '    if(which!=="parent"&&typeof nbFitTell==="function") nbFitTell(kid,out);   // NBFITWARN: after it has opened, beside it\n',
  '    if(which!=="parent"&&typeof nbFitBake==="function") out.student=await nbFitBake(kid,out.student);   // NBFITWARN: the PDF is made from the fitted pages\n',
  '    if(typeof nbFitBake==="function") f.html=await nbFitBake(kid,f.html);   // NBFITWARN: the chosen days\' pages, fitted\n',
  '    if(typeof nbFitBake==="function"&&out&&out.student) out.student=await nbFitBake(kid,out.student,quiet);   // NBFITWARN: the tablet copy is saved with its pages fitted; the automatic build never pops the note\n'
];
function out(s) {
  const a = s.indexOf("// NBFITWARN_START"), END = "// NBFITWARN_END\n", b = s.indexOf(END);
  if (a < 0) return s;
  if (b < a) throw new Error("nb_fit_warn_out: the block's end is not found");
  s = s.slice(0, a) + s.slice(b + END.length);
  LINES.forEach((l, i) => { const at = s.indexOf(l); if (at < 0 || s.indexOf(l, at + 1) >= 0) throw new Error("nb_fit_warn_out: call " + i + " not found once"); s = s.slice(0, at) + s.slice(at + l.length); });
  if (/nbFit|NBFITWARN/.test(s)) throw new Error("nb_fit_warn_out: something of NBFITWARN is left");
  return s;
}
module.exports = { out, LINES, controlChain: "2026-12-20z" };
