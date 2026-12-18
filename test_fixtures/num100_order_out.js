/*
 * test_fixtures/num100_order_out.js — NUM100ORDER (the Numbers 21–100 pack in counting order, 21 … 100, instead of the tens
 * first; Dad's pick 2026-12-18) taken out of index.html, for the control tests that compare this tree with the tree it grew
 * from byte for byte. Two pieces: the pack's card order and the words of the "Add" question. A tree without it is returned as is.
 */
"use strict";
const NEW_LOOP = '  for(let d=20;d<=90;d+=10){ const fam=(d+1)+"\u2013"+(d+9); for(let n=d+1;n<=d+9;n++) add(n,fam); add(d+10,"Tens 30\u2013100"); }\n';
const OLD_LOOP = '  for(let t=30;t<=100;t+=10) add(t,"Tens 30\u2013100");\n  for(let d=20;d<=90;d+=10){ const fam=(d+1)+"\u2013"+(d+9); for(let n=d+1;n<=d+9;n++) add(n,fam); }\n';
const NEW_ASK = "number cards go in the Numbers deck \u2014 in counting order from 21. They start";
const OLD_ASK = "number cards go in the Numbers deck \u2014 the tens 30\u2013100 first, then 21\u201329 and on. They start";
function out(s) {
  if (s.indexOf("// NUM100ORDER") < 0) return s;
  const a = s.indexOf("  // NUM100ORDER"), b = s.indexOf(NEW_LOOP, a);
  if (a < 0 || b < a || s.split(NEW_ASK).length !== 2) throw new Error("num100_order_out: the change was not found whole");
  s = s.slice(0, a) + OLD_LOOP + s.slice(b + NEW_LOOP.length);
  s = s.replace(NEW_ASK, () => OLD_ASK);
  if (/NUM100ORDER/.test(s)) throw new Error("num100_order_out: a trace is left");
  return s;
}
module.exports = { out, controlChain: "2026-12-18b" };
