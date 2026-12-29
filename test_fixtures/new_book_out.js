/*
 * test_fixtures/new_book_out.js — NEWBOOK (a new book never takes over an old one's finished lessons, 2026-12-27) taken out of
 * this tree, for a test that rebuilds "the app before" from the tree itself: the one block, two lines in ceAddSave and three
 * changes in cbCopyTo. A tree without NEWBOOK_START is returned as it is; a change not found exactly once throws.
 *   require("./test_fixtures/new_book_out.js").out(indexSrc)
 */
"use strict";
const A = "// NEWBOOK_START", B = "// NEWBOOK_END\n";
const LINES = [
  ['  let key=name.toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"");\n', '  const key=name.toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"");\n'],
  ['  if(typeof subjTwin==="function"&&subjTwin(kid,key,name)){ alert(cap(kid)+" already has "+name+"."); return; }   // NEWBOOK\n', ''],
  ['  if(f.tracking!=="daily"&&typeof subjNewKey==="function") key=subjNewKey(kid,key);   // NEWBOOK\n', ''],
  ['  const kid=cbKid; let sk=cbSubjKey;\n  if(!kid||!sk||!db) return;\n  const src=currData.subjects[kid][sk];\n', '  const kid=cbKid, sk=cbSubjKey;\n  if(!kid||!sk||!db) return;\n  const src=currData.subjects[kid][sk];\n'],
  ['[sk]||(typeof subjTwin==="function"&&subjTwin(toKid,sk,src.display||sk))){', '[sk]){'],
  ['  if(src.tracking!=="daily"&&typeof subjNewKey==="function") sk=subjNewKey(toKid,sk);   // NEWBOOK: a class this child once had and deleted starts fresh\n', '']
];
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("new_book_out: the NEWBOOK block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  LINES.forEach(l => { if (s.split(l[0]).length !== 2) throw new Error("new_book_out: not found once: " + l[0].slice(0, 60)); s = s.replace(l[0], () => l[1]); });
  return s;
}
module.exports = { out, controlChain: "2026-12-27z" };
