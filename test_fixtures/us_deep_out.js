/*
 * test_fixtures/us_deep_out.js — USDEEP (🔎 the United States Path's five closer looks, Stages 11–15, 2026-12-28) taken out
 * of this tree, for a test that rebuilds "the app before" from the tree itself. In index.html it is one marked piece that sits
 * last inside the notebook block of the United States Path (USNB) plus six United States Path lines (the version and stage
 * list, the shell's stage rows, its card counts, one sentence of the description, and the record's "a side deck says so" and
 * "a parent's-choice stage says so"),
 * each put back as it was. In notebooks.js it is the NB_USDEEP piece, last inside USNB. us.js is a built file and is not
 * rebuilt here. A tree without the piece is returned as it is; a piece that is not found exactly once throws.
 *   require("./test_fixtures/us_deep_out.js").out(indexSrc)
 *   require("./test_fixtures/us_deep_out.js").nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A), b = s.indexOf(B, a);
  if (a < 0 || b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("us_deep_out: the " + who + " piece is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function swap(s, pairs) {
  pairs.forEach(([now, was]) => { if (s.split(now).length !== 2) throw new Error("us_deep_out: a changed line is not found once: " + now.slice(0, 70)); s = s.replace(now, () => was); });
  return s;
}
const US = [
  ["const US_PATH_SHIP={ver:6,stages:[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]};", "const US_PATH_SHIP={ver:5,stages:[1,2,3,4,5,6,7,8,9,10]};"],
  ["(ver 5, ＋ Add the new cards); 🔎 USDEEP added 11–15 (ver 6, ＋ Add the new stages)", "(ver 5, ＋ Add the new cards)"],
  ["  {n:10,label:\"The citizen's test\",weeklyFrom:0,readyAt:110},   // 🗳 USCIVTEST\n" +
   "  {n:11,label:\"A closer look: Reconstruction, 1865–1900\",weeklyFrom:0,readyAt:14},{n:12,label:\"A closer look: industry, cities & immigration\",weeklyFrom:0,readyAt:24},   // 🔎 USDEEP\n" +
   "  {n:13,label:\"A closer look: the Progressive years\",weeklyFrom:0,readyAt:21},{n:14,label:\"A closer look: boom, Depression & New Deal\",weeklyFrom:0,readyAt:26},\n" +
   "  {n:15,label:\"A closer look: the civil rights years\",weeklyFrom:0,readyAt:22},   // 🔎 USDEEP\n" +
   "  {n:16,label:\"Hard chapters of American history (a parent\\u2019s choice)\",weeklyFrom:0,openFrom:11,sideOnly:true}];   // 🕯 USDEEP: a parent's choice, a side stage\n",
   "  {n:10,label:\"The citizen's test\",weeklyFrom:0,readyAt:110}];   // 🗳 USCIVTEST\n"],
  ["9:32,10:124,11:21,12:34,13:30,14:36,15:31,16:8};", "9:32,10:124};"],
  ["and the citizen's test: the 2025 civics test's questions in kid words. Then, for 7th and 8th grade, five closer looks in time order: Reconstruction, industry and immigration, the Progressive years, the Depression and the New Deal, and the civil rights years, each with its events, its people and a few cards that ask why it mattered. One more stage is a parent\\u2019s choice and never starts by itself: Hard chapters of American history (the Ku Klux Klan, Wounded Knee, the killing of Emmett Till and others). It has its own button on the child\\u2019s row from Stage 11 on. A real picture",
   "and last the citizen's test: the 2025 civics test's questions in kid words. A real picture"],
  ["if(s.readyAt) t.readyAt=s.readyAt; if(s.sideOnly){ t.openFrom=s.openFrom; t.sideOnly=true; } return t; });   // 🕯 USDEEP: a parent's-choice stage says so on the record\n",
   "if(s.readyAt) t.readyAt=s.readyAt; return t; });\n"],
  ["  rec.decks=L.decks.map(d=>Object.assign({key:d.key,mode:d.mode,introCap:d.introCap,groupBy:\"family\"},d.side?{side:true}:{},{   // 🔎 USDEEP: a side deck (the why cards) says so on the record\n",
   "  rec.decks=L.decks.map(d=>({key:d.key,mode:d.mode,introCap:d.introCap,groupBy:\"family\",\n"]
];
function out(s) {
  if (s.indexOf("// USDEEP_START") < 0) return s;
  s = swap(cut(s, "// USDEEP_START", "// USDEEP_END\n", "USDEEP"), US);
  if (/USDEEP|US_WHY_DECK|US_DEEP_STAGES|usDeepStage|US_HARD_STAGE|usHardIs/.test(s)) throw new Error("us_deep_out: something of USDEEP is left");
  return s;
}
function nb(s) {
  if (s.indexOf("  // NB_USDEEP_START") < 0) return s;
  s = cut(s, "  // NB_USDEEP_START", "  // NB_USDEEP_END\n", "NB_USDEEP");
  if (/USDEEP|US_DEEP_PAGE|usDeep/.test(s)) throw new Error("us_deep_out: something of NB_USDEEP is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-28u" };
