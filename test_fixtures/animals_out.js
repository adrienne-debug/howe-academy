/*
 * test_fixtures/animals_out.js — 🐾 ANIMALS (slice 8 of PLAN_health_category_2026-11-17.md, animals inside ❤️ Health; her "start those
 * other 9" 2026-12-05) taken out, for a test that rebuilds "the app before" from the tree itself. Every piece is the
 * // ANIMALSDOOR_START … _END block (index.html), the // ANIMALS_START … _END block (house.js) or an insertion marked
 * /*ANIM*​/…/*ANIM_*​/ (a whole line, or a few characters inside one), so taking them out gives back each file exactly as it was
 * (test_health_animals.js checks this byte for byte against the tree it grew from).
 *   const AO=require("./test_fixtures/animals_out.js"); AO.out(indexSrc); AO.outHouse(houseSrc)
 */
"use strict";
const MARK = /\/\*ANIM\*\/(?:(?!\/\*ANIM)[\s\S])*?\/\*ANIM_\*\//g;
const LINE = /^[ \t]*\/\*ANIM\*\/(?:(?!\/\*ANIM)[\s\S])*?\/\*ANIM_\*\/\n/gm;
function out(s) { return s.replace(/^\/\/ ANIMALSDOOR_START[\s\S]*?^\/\/ ANIMALSDOOR_END\n/gm, "").replace(LINE, "").replace(MARK, ""); }
function outHouse(s) { return s.replace(/^\/\/ ANIMALS_START[\s\S]*?^\/\/ ANIMALS_END\n/gm, "").replace(LINE, "").replace(MARK, ""); }
module.exports = { out, outHouse };
