/*
 * test_fixtures/health_todo_out.js — HEALTHTODO (📝 To do and 📅 Schedule on a person's Health page, slice 2b of
 * PLAN_health_category_2026-11-17.md §4b, her "Yes, every area" 2026-11-17) taken out of index.html or health.js, for a test that
 * rebuilds "the app before" from the tree itself. Every piece is the HEALTHTODO block (health.js), its marker line (index.html) or an
 * insertion marked /*HTD*​/…/*HTD_*​/ (a whole line, or inside one), so taking them out gives back the source exactly as it was.
 *   const HTO=require("./test_fixtures/health_todo_out.js"); HTO.out(src)
 */
"use strict";
const MARK = /\/\*HTD\*\/(?:(?!\/\*HTD)[\s\S])*?\/\*HTD_\*\//g;
function out(s) {
  return s
    .replace(/^\/\/ HEALTHTODO_START[\s\S]*?^\/\/ HEALTHTODO_END\n/gm, "")
    .replace(/^\/\/ ⇢ health\.js: HEALTHTODO\n/gm, "")
    .replace(/^[ \t]*\/\*HTD\*\/(?:(?!\/\*HTD)[\s\S])*?\/\*HTD_\*\/\n/gm, "")
    .replace(/[ \t]*\/\* HEALTHTODO: a to-do is on 📝 To do, not here \*\//g, "")
    .replace(MARK, "");
}
module.exports = { out };
