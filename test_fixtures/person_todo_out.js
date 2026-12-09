/*
 * test_fixtures/person_todo_out.js — 📝 PERSONTODO (house.js, her pick 2026-12-08 "Yes, show them on By person") taken out, for tests
 * that rebuild "the tree before" from the tree itself: its block and its /*PTD*​/ … /*PTD_*​/ pieces in htdPersonHTML. Taken out,
 * house.js is the tree it grew from, byte for byte (test_person_todo.js checks it while the merge base lacks it).
 *   const PTO=require("./test_fixtures/person_todo_out.js").out; PTO(houseJsSrc)
 */
"use strict";
const out = s => String(s).replace(/^\/\/ PERSONTODO_START[\s\S]*?^\/\/ PERSONTODO_END\n/m, "").replace(/\/\*PTD\*\/[\s\S]*?\/\*PTD_\*\//g, "")
  .replace("can do.</div>'+'</div>';", "can do.</div></div>';");   // the empty card's two closing tags, one string again
module.exports = { out };
